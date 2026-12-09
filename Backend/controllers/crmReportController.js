const Lead = require("../models/Lead");
const FollowUp = require("../models/FollowUp");
const Invoice = require("../models/Invoice");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");
const { LEAD_SOURCES, LEAD_STATUSES, LEAD_STAGES } = require("../config/leadOptions");

const DEFAULT_MONTHS = 6;

const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);

// Defaults to the last 6 months, including today
const getRange = ({ from, to }) => {
  const end = dayRange(to || undefined).end;
  const start = from ? dayRange(from).start : new Date(end.getFullYear(), end.getMonth() - DEFAULT_MONTHS + 1, 1);
  return { start, end };
};

const groupCount = (match, field) =>
  Lead.aggregate([
    { $match: match },
    { $group: { _id: `$${field}`, total: { $sum: 1 }, converted: { $sum: { $cond: [{ $eq: ["$status", "Converted"] }, 1, 0] } } } },
  ]);

// Every option appears, even with 0 leads
const fillOptions = (options, rows, key) =>
  options.map((option) => {
    const row = rows.find((r) => r._id === option) || { total: 0, converted: 0 };
    return { [key]: option, total: row.total, converted: row.converted, conversion: percent(row.converted, row.total) };
  });

// GET /api/crm-reports?from=YYYY-MM-DD&to=YYYY-MM-DD
const getCrmReport = asyncHandler(async (req, res) => {
  const { start, end } = getRange(req.query);
  if (start >= end) {
    res.status(400);
    throw new Error("From date must be before To date");
  }

  const inRange = { createdAt: { $gte: start, $lt: end } };
  const today = dayRange().start;

  const [bySource, byStatus, byStage, trend, team, followUps, leadValue, patientIds, collected] = await Promise.all([
    groupCount(inRange, "source"),
    groupCount(inRange, "status"),
    groupCount(inRange, "stage"),
    Lead.aggregate([
      { $match: inRange },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          leads: { $sum: 1 },
          converted: { $sum: { $cond: [{ $eq: ["$status", "Converted"] }, 1, 0] } },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Lead.aggregate([
      { $match: { ...inRange, assignedTo: { $ne: null } } },
      { $group: { _id: "$assignedTo", total: { $sum: 1 }, converted: { $sum: { $cond: [{ $eq: ["$status", "Converted"] }, 1, 0] } } } },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
      { $lookup: { from: "followups", localField: "_id", foreignField: "assignedTo", as: "followUps" } },
      {
        $project: {
          name: { $ifNull: [{ $first: "$user.name" }, "Removed user"] },
          total: 1,
          converted: 1,
          followUpsDone: { $size: { $filter: { input: "$followUps", cond: { $eq: ["$$this.status", "Completed"] } } } },
          followUpsMissed: {
            $size: { $filter: { input: "$followUps", cond: { $and: [{ $eq: ["$$this.status", "Pending"] }, { $lt: ["$$this.dueDate", today] }] } } },
          },
        },
      },
      { $sort: { converted: -1, total: -1 } },
    ]),
    FollowUp.aggregate([
      { $match: { dueDate: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: null,
          completed: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
          missed: { $sum: { $cond: [{ $and: [{ $eq: ["$status", "Pending"] }, { $lt: ["$dueDate", today] }] }, 1, 0] } },
        },
      },
    ]),
    Lead.aggregate([
      { $match: { ...inRange, status: { $nin: ["Lost", "Not Interested"] } } },
      { $group: { _id: null, total: { $sum: "$expectedRevenue" } } },
    ]),
    Lead.distinct("patient", { ...inRange, patient: { $ne: null } }),
    Invoice.aggregate([{ $match: { status: "Paid", createdAt: { $gte: start, $lt: end } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);

  const leadRevenue = patientIds.length
    ? (await Invoice.aggregate([{ $match: { status: "Paid", patient: { $in: patientIds } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]))[0]?.total || 0
    : 0;

  const totalLeads = byStatus.reduce((sum, row) => sum + row.total, 0);
  const converted = byStatus.find((row) => row._id === "Converted")?.total || 0;

  res.json({
    range: { from: start, to: new Date(end - 1) },
    summary: {
      totalLeads,
      converted,
      conversionRatio: percent(converted, totalLeads),
      expectedRevenue: leadValue[0]?.total || 0,
      collectedRevenue: collected[0]?.total || 0,
      leadRevenue,
      followUpsCompleted: followUps[0]?.completed || 0,
      followUpsMissed: followUps[0]?.missed || 0,
    },
    bySource: fillOptions(LEAD_SOURCES, bySource, "source"),
    byStatus: fillOptions(LEAD_STATUSES, byStatus, "status").map(({ status, total }) => ({ status, total })),
    byStage: fillOptions(LEAD_STAGES, byStage, "stage").map(({ stage, total }) => ({ stage, total })),
    trend: trend.map((row) => ({
      month: new Date(row._id.year, row._id.month - 1).toLocaleString("en-IN", { month: "short", year: "numeric" }),
      leads: row.leads,
      converted: row.converted,
    })),
    team: team.map((row) => ({ ...row, conversion: percent(row.converted, row.total) })),
  });
});

module.exports = { getCrmReport };
