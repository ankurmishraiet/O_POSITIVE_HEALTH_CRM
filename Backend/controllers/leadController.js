const Lead = require("../models/Lead");
const FollowUp = require("../models/FollowUp");
const Patient = require("../models/Patient");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { getAssignees, planAssignees, historyEntry } = require("../utils/leadAssigner");
const { withScores } = require("../utils/leadScoring");
const { LEAD_STATUSES, LEAD_SOURCES, LEAD_STAGES, ASSIGN_METHODS } = require("../config/leadOptions");

const USER_FIELDS = "name email role";
const MAX_IMPORT_ROWS = 1000;
const EDITABLE_FIELDS = [
  "name", "phone", "email", "age", "gender", "city", "treatment",
  "source", "status", "stage", "expectedRevenue", "lostReason", "notes",
];

const pickFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((key) => {
    if (body[key] !== undefined && body[key] !== null) data[key] = body[key];
  });
  if (data.age === "") delete data.age;
  return data;
};

const escapeRegex = (text) => text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const fail = (res, code, message) => {
  res.status(code);
  throw new Error(message);
};

const findLeadOr404 = async (res, id) => {
  const lead = await Lead.findById(id);
  if (!lead) fail(res, 404, "Lead not found");
  return lead;
};

const checkDuplicatePhone = async (res, phone, excludeId) => {
  const existing = await Lead.findOne({ phone, _id: { $ne: excludeId } }).select("name");
  if (existing) fail(res, 409, `A lead with this phone already exists (${existing.name})`);
};

const checkStatusRules = (res, data, lead = {}) => {
  const status = data.status || lead.status;
  if (status === "Lost" && !(data.lostReason ?? lead.lostReason)?.trim()) {
    fail(res, 400, "Add a reason when marking the lead as Lost");
  }
  if (status === "Converted" && !lead.patient) {
    fail(res, 400, "Use Convert to Patient to mark this lead as Converted");
  }
};

const checkAssignRequest = async (res, method, userId) => {
  if (!ASSIGN_METHODS.includes(method)) fail(res, 400, "Choose a valid assignment method");
  if (method === "Manual") {
    if (!userId) fail(res, 400, "Select a user to assign");
    const user = await User.findById(userId).select("_id");
    if (!user) fail(res, 404, "Selected user not found");
  }
};

const populateLead = (query) =>
  query
    .populate("assignedTo", USER_FIELDS)
    .populate("assignmentHistory.from assignmentHistory.to assignmentHistory.by", "name")
    .populate("patient", "name phone");

// GET /api/leads?search=&status=&source=&stage=&assignedTo=<id|unassigned>&score=Hot|Warm|Cold
const getLeads = asyncHandler(async (req, res) => {
  const { search, status, source, stage, assignedTo, score } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (source) filter.source = source;
  if (stage) filter.stage = stage;
  if (assignedTo) filter.assignedTo = assignedTo === "unassigned" ? null : assignedTo;

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { phone: regex }, { email: regex }, { treatment: regex }, { city: regex }];
  }

  const leads = await Lead.find(filter)
    .select("-assignmentHistory")
    .populate("assignedTo", USER_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  const scored = await withScores(leads);
  res.json(score ? scored.filter((lead) => lead.scoreLabel === score) : scored);
});

// GET /api/leads/stats
const getLeadStats = asyncHandler(async (req, res) => {
  const countBy = (field) => Lead.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const [total, byStatus, bySource, byStage] = await Promise.all([
    Lead.countDocuments(),
    countBy("status"),
    countBy("source"),
    countBy("stage"),
  ]);

  // Every option is returned, even when its count is 0
  const toMap = (options, rows) =>
    Object.fromEntries(options.map((option) => [option, rows.find((r) => r._id === option)?.count || 0]));

  const status = toMap(LEAD_STATUSES, byStatus);

  res.json({
    total,
    status,
    source: toMap(LEAD_SOURCES, bySource),
    stage: toMap(LEAD_STAGES, byStage),
    conversionRatio: total ? Math.round((status.Converted / total) * 100) : 0,
  });
});

// GET /api/leads/assignees
const getLeadAssignees = asyncHandler(async (req, res) => {
  res.json(await getAssignees());
});

// GET /api/leads/:id
const getLead = asyncHandler(async (req, res) => {
  const lead = await populateLead(Lead.findById(req.params.id)).lean();
  if (!lead) fail(res, 404, "Lead not found");

  const [scored] = await withScores([lead]);
  res.json(scored);
});

// POST /api/leads   body can include assignMethod + assignedTo
const createLead = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);
  const { assignMethod, assignedTo } = req.body;

  checkStatusRules(res, data);
  await checkDuplicatePhone(res, data.phone);

  if (assignMethod) {
    await checkAssignRequest(res, assignMethod, assignedTo);
    const [userId] = await planAssignees(assignMethod, 1, assignedTo);
    if (userId) {
      data.assignedTo = userId;
      data.assignmentHistory = [historyEntry(null, userId, req.user._id, assignMethod)];
    }
  }

  const lead = await Lead.create(data);
  res.status(201).json(await populateLead(Lead.findById(lead._id)));
});

// PUT /api/leads/:id   changing assignedTo here counts as a transfer
const updateLead = asyncHandler(async (req, res) => {
  const lead = await findLeadOr404(res, req.params.id);
  const data = pickFields(req.body);

  checkStatusRules(res, data, lead);
  if (data.phone && data.phone !== lead.phone) await checkDuplicatePhone(res, data.phone, lead._id);

  const newOwner = req.body.assignedTo;
  if (newOwner !== undefined && String(newOwner || "") !== String(lead.assignedTo || "")) {
    if (newOwner) {
      await checkAssignRequest(res, "Manual", newOwner);
      lead.assignmentHistory.push(historyEntry(lead.assignedTo, newOwner, req.user._id, "Manual"));
    }
    lead.assignedTo = newOwner || null;
  }

  lead.set(data);
  await lead.save();
  res.json(await populateLead(Lead.findById(lead._id)));
});

// DELETE /api/leads/:id
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) fail(res, 404, "Lead not found");

  await FollowUp.deleteMany({ lead: lead._id });
  res.json({ message: "Lead deleted" });
});

// POST /api/leads/assign   { leadIds: [], method: "Manual" | "Automatic" | "Round Robin", userId }
const assignLeads = asyncHandler(async (req, res) => {
  const { leadIds, method, userId } = req.body;

  if (!Array.isArray(leadIds) || !leadIds.length) fail(res, 400, "Select at least one lead");
  await checkAssignRequest(res, method, userId);

  const leads = await Lead.find({ _id: { $in: leadIds } }).select("assignedTo");
  const plan = await planAssignees(method, leads.length, userId);
  if (!plan.length) fail(res, 400, "No active users available for assignment");

  await Lead.bulkWrite(
    leads.map((lead, i) => ({
      updateOne: {
        filter: { _id: lead._id },
        update: {
          $set: { assignedTo: plan[i] },
          $push: { assignmentHistory: historyEntry(lead.assignedTo, plan[i], req.user._id, method) },
        },
      },
    }))
  );

  res.json({ message: `${leads.length} leads assigned`, updated: leads.length });
});

// POST /api/leads/:id/convert   creates (or links) a patient and moves the lead to OPD
const convertLead = asyncHandler(async (req, res) => {
  const lead = await findLeadOr404(res, req.params.id);
  if (lead.patient) fail(res, 400, "This lead is already converted");

  const patient =
    (await Patient.findOne({ phone: lead.phone })) ||
    (await Patient.create({
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      age: lead.age,
      gender: lead.gender,
      address: lead.city,
      conditions: lead.treatment,
    }));

  lead.set({ patient: patient._id, status: "Converted", stage: "OPD", convertedAt: new Date() });
  await lead.save();
  res.json(await populateLead(Lead.findById(lead._id)));
});

// POST /api/leads/import   { leads: [rows from CSV], assignMethod? }
const importLeads = asyncHandler(async (req, res) => {
  const { leads: rows, assignMethod } = req.body;

  if (!Array.isArray(rows) || !rows.length) fail(res, 400, "The file has no leads");
  if (rows.length > MAX_IMPORT_ROWS) fail(res, 400, `You can import up to ${MAX_IMPORT_ROWS} leads at a time`);
  if (assignMethod && !["Automatic", "Round Robin"].includes(assignMethod)) {
    fail(res, 400, "Imported leads can be assigned Automatic or Round Robin only");
  }

  const phones = rows.map((row) => String(row.phone || "").trim());
  const existing = new Set((await Lead.find({ phone: { $in: phones } }).select("phone")).map((l) => l.phone));

  const valid = [];
  const failed = [];
  let duplicates = 0;

  rows.forEach((row, index) => {
    const data = pickFields(row);
    data.phone = String(data.phone || "").trim();
    delete data.status;
    delete data.stage;

    if (existing.has(data.phone)) {
      duplicates += 1;
      return;
    }

    const error = new Lead(data).validateSync();
    if (error) {
      failed.push({ row: index + 2, message: Object.values(error.errors)[0].message });
      return;
    }

    existing.add(data.phone);
    valid.push(data);
  });

  if (assignMethod && valid.length) {
    const plan = await planAssignees(assignMethod, valid.length);
    plan.forEach((userId, i) => {
      valid[i].assignedTo = userId;
      valid[i].assignmentHistory = [historyEntry(null, userId, req.user._id, assignMethod)];
    });
  }

  if (valid.length) await Lead.insertMany(valid);

  res.status(201).json({ imported: valid.length, duplicates, failed });
});

module.exports = {
  getLeads,
  getLeadStats,
  getLeadAssignees,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  assignLeads,
  convertLead,
  importLeads,
};
