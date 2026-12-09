const FollowUp = require("../models/FollowUp");
const Lead = require("../models/Lead");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");

const LEAD_FIELDS = "name phone status treatment";

const fail = (res, code, message) => {
  res.status(code);
  throw new Error(message);
};

// Missed, today and upcoming are worked out from the due date, so nothing has to update them daily
const viewFilter = (view) => {
  const { start, end } = dayRange();
  const filters = {
    today: { status: "Pending", dueDate: { $gte: start, $lt: end } },
    upcoming: { status: "Pending", dueDate: { $gte: end } },
    missed: { status: "Pending", dueDate: { $lt: start } },
    pending: { status: "Pending" },
    completed: { status: "Completed" },
  };
  return filters[view] || {};
};

const populate = (query) => query.populate("lead", LEAD_FIELDS).populate("assignedTo", "name");

// GET /api/follow-ups?view=today|upcoming|missed|pending|completed&lead=<id>
const getFollowUps = asyncHandler(async (req, res) => {
  const filter = viewFilter(req.query.view);
  if (req.query.lead) filter.lead = req.query.lead;

  const sort = req.query.view === "completed" ? { completedAt: -1 } : { dueDate: 1 };
  res.json(await populate(FollowUp.find(filter)).sort(sort));
});

// GET /api/follow-ups/stats
const getFollowUpStats = asyncHandler(async (req, res) => {
  const views = ["today", "upcoming", "missed", "pending", "completed"];
  const counts = await Promise.all(views.map((view) => FollowUp.countDocuments(viewFilter(view))));
  res.json(Object.fromEntries(views.map((view, i) => [view, counts[i]])));
});

// POST /api/follow-ups   the lead's owner is used when assignedTo is not sent
const createFollowUp = asyncHandler(async (req, res) => {
  const { lead: leadId, dueDate, type, note, assignedTo } = req.body;

  const lead = await Lead.findById(leadId).select("assignedTo");
  if (!lead) fail(res, 404, "Lead not found");

  const followUp = await FollowUp.create({
    lead: lead._id,
    dueDate,
    type,
    note,
    assignedTo: assignedTo || lead.assignedTo,
  });

  res.status(201).json(await populate(FollowUp.findById(followUp._id)));
});

// PUT /api/follow-ups/:id   reschedule or edit
const updateFollowUp = asyncHandler(async (req, res) => {
  const { dueDate, type, note, assignedTo } = req.body;

  const followUp = await populate(
    FollowUp.findByIdAndUpdate(req.params.id, { dueDate, type, note, assignedTo }, { new: true, runValidators: true })
  );
  if (!followUp) fail(res, 404, "Follow-up not found");

  res.json(followUp);
});

// PATCH /api/follow-ups/:id/complete   { outcome, leadStatus?, nextDate? }
const completeFollowUp = asyncHandler(async (req, res) => {
  const { outcome, leadStatus, nextDate } = req.body;

  const followUp = await FollowUp.findById(req.params.id);
  if (!followUp) fail(res, 404, "Follow-up not found");
  if (followUp.status === "Completed") fail(res, 400, "This follow-up is already completed");
  if (!outcome?.trim()) fail(res, 400, "Write what happened in this follow-up");

  followUp.set({ status: "Completed", outcome, completedAt: new Date() });
  await followUp.save();

  // Statuses that need extra details (Lost, Converted) are changed from the lead page instead
  if (["Contacted", "Interested", "Not Interested"].includes(leadStatus)) {
    await Lead.findByIdAndUpdate(followUp.lead, { status: leadStatus });
  }

  if (nextDate) {
    await FollowUp.create({
      lead: followUp.lead,
      dueDate: nextDate,
      type: followUp.type,
      note: "Next follow-up after: " + outcome,
      assignedTo: followUp.assignedTo,
    });
  }

  res.json(await populate(FollowUp.findById(followUp._id)));
});

// DELETE /api/follow-ups/:id
const deleteFollowUp = asyncHandler(async (req, res) => {
  const followUp = await FollowUp.findByIdAndDelete(req.params.id);
  if (!followUp) fail(res, 404, "Follow-up not found");
  res.json({ message: "Follow-up deleted" });
});

module.exports = {
  getFollowUps,
  getFollowUpStats,
  createFollowUp,
  updateFollowUp,
  completeFollowUp,
  deleteFollowUp,
};
