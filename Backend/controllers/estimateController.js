const Estimate = require("../models/Estimate");
const Lead = require("../models/Lead");
const asyncHandler = require("../utils/asyncHandler");
const { ESTIMATE_STATUSES } = require("../config/leadOptions");

const EDITABLE_FIELDS = ["treatment", "items", "discount", "validUntil", "notes"];
const LOCKED_STATUSES = ["Accepted", "Rejected"];
const DUPLICATE_KEY = 11000;
const MAX_NUMBER_TRIES = 3;

const fail = (res, code, message) => {
  res.status(code);
  throw new Error(message);
};

const pickFields = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

const escapeRegex = (text) => text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const populateEstimate = (query) => query.populate("lead", "name phone treatment status").populate("createdBy", "name");

const findEstimateOr404 = async (res, id) => {
  const estimate = await Estimate.findById(id);
  if (!estimate) fail(res, 404, "Estimate not found");
  return estimate;
};

// EST-2026-0001, numbered again from 1 every year
const nextEstimateNo = async () => {
  const prefix = `EST-${new Date().getFullYear()}-`;
  const last = await Estimate.findOne({ estimateNo: { $regex: `^${prefix}` } }).sort({ estimateNo: -1 }).select("estimateNo");
  const next = last ? Number(last.estimateNo.slice(prefix.length)) + 1 : 1;
  return prefix + String(next).padStart(4, "0");
};

// GET /api/estimates?search=&status=&lead=
const getEstimates = asyncHandler(async (req, res) => {
  const { search, status, lead } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (lead) filter.lead = lead;

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    const leads = await Lead.find({ $or: [{ name: regex }, { phone: regex }] }).select("_id");
    filter.$or = [{ estimateNo: regex }, { treatment: regex }, { lead: { $in: leads.map((l) => l._id) } }];
  }

  res.json(await populateEstimate(Estimate.find(filter)).sort({ createdAt: -1 }).lean());
});

// GET /api/estimates/stats
const getEstimateStats = asyncHandler(async (req, res) => {
  const rows = await Estimate.aggregate([{ $group: { _id: "$status", count: { $sum: 1 }, value: { $sum: "$total" } } }]);
  const byStatus = Object.fromEntries(
    ESTIMATE_STATUSES.map((status) => {
      const row = rows.find((r) => r._id === status);
      return [status, { count: row?.count || 0, value: row?.value || 0 }];
    })
  );

  const decided = byStatus.Accepted.count + byStatus.Rejected.count;
  res.json({
    total: rows.reduce((sum, row) => sum + row.count, 0),
    byStatus,
    acceptanceRate: decided ? Math.round((byStatus.Accepted.count / decided) * 100) : 0,
  });
});

// GET /api/estimates/:id
const getEstimate = asyncHandler(async (req, res) => {
  const estimate = await populateEstimate(Estimate.findById(req.params.id)).lean();
  if (!estimate) fail(res, 404, "Estimate not found");
  res.json(estimate);
});

// POST /api/estimates
const createEstimate = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.body.lead).select("_id");
  if (!lead) fail(res, 404, "Lead not found");

  const data = { ...pickFields(req.body), lead: lead._id, createdBy: req.user._id };

  // Two estimates saved at the same moment can get the same number, so try again
  for (let attempt = 1; ; attempt++) {
    try {
      const estimate = await Estimate.create({ ...data, estimateNo: await nextEstimateNo() });
      return res.status(201).json(await populateEstimate(Estimate.findById(estimate._id)));
    } catch (error) {
      if (error.code !== DUPLICATE_KEY || attempt === MAX_NUMBER_TRIES) throw error;
    }
  }
});

// PUT /api/estimates/:id
const updateEstimate = asyncHandler(async (req, res) => {
  const estimate = await findEstimateOr404(res, req.params.id);
  if (LOCKED_STATUSES.includes(estimate.status)) fail(res, 400, `${estimate.status} estimates cannot be edited`);

  estimate.set(pickFields(req.body));
  await estimate.save();
  res.json(await populateEstimate(Estimate.findById(estimate._id)));
});

// PATCH /api/estimates/:id/status   { status }
// Accepting an estimate updates the lead's expected revenue
const updateEstimateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ESTIMATE_STATUSES.includes(status)) fail(res, 400, "Choose a valid status");

  const estimate = await findEstimateOr404(res, req.params.id);
  if (estimate.status === status) return res.json(await populateEstimate(Estimate.findById(estimate._id)));

  estimate.status = status;
  if (status === "Sent") estimate.sentAt = new Date();
  if (LOCKED_STATUSES.includes(status)) estimate.respondedAt = new Date();
  await estimate.save();

  if (status === "Accepted") {
    const lead = await Lead.findById(estimate.lead);
    if (lead) {
      lead.expectedRevenue = estimate.total;
      if (["New", "Contacted"].includes(lead.status)) lead.status = "Interested";
      await lead.save();
    }
  }

  res.json(await populateEstimate(Estimate.findById(estimate._id)));
});

// DELETE /api/estimates/:id
const deleteEstimate = asyncHandler(async (req, res) => {
  const estimate = await Estimate.findByIdAndDelete(req.params.id);
  if (!estimate) fail(res, 404, "Estimate not found");
  res.json({ message: "Estimate deleted" });
});

module.exports = {
  getEstimates,
  getEstimateStats,
  getEstimate,
  createEstimate,
  updateEstimate,
  updateEstimateStatus,
  deleteEstimate,
};
