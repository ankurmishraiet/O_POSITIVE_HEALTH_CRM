const Lead = require("../models/Lead");
const FollowUp = require("../models/FollowUp");
const Estimate = require("../models/Estimate");
const Target = require("../models/Target");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");
const { getTeamAccess } = require("../utils/teamAccess");
const { LEAD_ASSIGNEE_ROLES } = require("../config/leadOptions");

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const TARGET_KEYS = ["conversions", "followUps", "revenue"];

const fail = (res, code, message) => {
  res.status(code);
  throw new Error(message);
};

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const monthRange = (month) => {
  const [year, monthNo] = month.split("-").map(Number);
  return { start: new Date(year, monthNo - 1, 1), end: new Date(year, monthNo, 1) };
};

const percent = (part, total) => (total ? Math.min(Math.round((part / total) * 100), 100) : 0);

const toMap = (rows) => new Map(rows.map((row) => [String(row._id), row]));

// GET /api/team-performance/access
const getAccess = asyncHandler(async (req, res) => {
  res.json(await getTeamAccess(req.user));
});

// GET /api/team-performance?month=2026-12
const getPerformance = asyncHandler(async (req, res) => {
  const month = req.query.month || currentMonth();
  if (!MONTH_PATTERN.test(month)) fail(res, 400, "Month must be like 2026-12");

  const { start, end } = monthRange(month);
  const missedBefore = new Date(Math.min(end, dayRange().start));
  const inMonth = { $gte: start, $lt: end };

  const [assigned, converted, followUps, estimates, targets] = await Promise.all([
    Lead.aggregate([
      { $match: { assignedTo: { $ne: null }, createdAt: inMonth } },
      { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
    ]),
    Lead.aggregate([
      { $match: { assignedTo: { $ne: null }, convertedAt: inMonth } },
      { $group: { _id: "$assignedTo", count: { $sum: 1 }, revenue: { $sum: "$expectedRevenue" } } },
    ]),
    FollowUp.aggregate([
      {
        $match: {
          assignedTo: { $ne: null },
          $or: [{ status: "Completed", completedAt: inMonth }, { status: "Pending", dueDate: { $gte: start, $lt: missedBefore } }],
        },
      },
      {
        $group: {
          _id: "$assignedTo",
          done: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
          missed: { $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] } },
        },
      },
    ]),
    Estimate.aggregate([
      { $match: { createdBy: { $ne: null }, createdAt: inMonth } },
      {
        $group: {
          _id: "$createdBy",
          sent: { $sum: { $cond: [{ $ne: ["$status", "Draft"] }, 1, 0] } },
          accepted: { $sum: { $cond: [{ $eq: ["$status", "Accepted"] }, 1, 0] } },
        },
      },
    ]),
    Target.find({ month }).lean(),
  ]);

  const maps = { assigned: toMap(assigned), converted: toMap(converted), followUps: toMap(followUps), estimates: toMap(estimates) };
  const targetMap = new Map(targets.map((t) => [String(t.user), t]));

  // Sales team members, plus anyone else who has work or a target this month
  const activeIds = [...assigned, ...converted, ...followUps, ...estimates].map((row) => row._id).concat(targets.map((t) => t.user));
  const users = await User.find({
    $or: [{ role: { $in: LEAD_ASSIGNEE_ROLES }, isActive: { $ne: false } }, { _id: { $in: activeIds } }],
  })
    .select("name role")
    .lean();

  const team = users.map((user) => {
    const id = String(user._id);
    const target = targetMap.get(id);
    const actual = {
      conversions: maps.converted.get(id)?.count || 0,
      followUps: maps.followUps.get(id)?.done || 0,
      revenue: maps.converted.get(id)?.revenue || 0,
    };

    const setKeys = target ? TARGET_KEYS.filter((key) => target[key] > 0) : [];
    const progress = Object.fromEntries(setKeys.map((key) => [key, percent(actual[key], target[key])]));
    const score = setKeys.length ? Math.round(setKeys.reduce((sum, key) => sum + progress[key], 0) / setKeys.length) : null;

    return {
      _id: user._id,
      name: user.name,
      role: user.role,
      inSalesTeam: LEAD_ASSIGNEE_ROLES.includes(user.role),
      leadsAssigned: maps.assigned.get(id)?.count || 0,
      ...actual,
      followUpsMissed: maps.followUps.get(id)?.missed || 0,
      estimatesSent: maps.estimates.get(id)?.sent || 0,
      estimatesAccepted: maps.estimates.get(id)?.accepted || 0,
      target: target ? Object.fromEntries(TARGET_KEYS.map((key) => [key, target[key]])) : null,
      progress,
      score,
    };
  });

  team.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.conversions - a.conversions || b.revenue - a.revenue);
  team.forEach((member, index) => (member.rank = index + 1));

  const sum = (pick) => team.reduce((total, member) => total + pick(member), 0);
  const totals = {
    members: team.length,
    leadsAssigned: sum((m) => m.leadsAssigned),
    followUpsMissed: sum((m) => m.followUpsMissed),
    estimatesSent: sum((m) => m.estimatesSent),
  };
  TARGET_KEYS.forEach((key) => {
    totals[key] = sum((m) => m[key]);
    totals[`${key}Target`] = sum((m) => m.target?.[key] || 0);
    // Progress counts only the work of members who have this target
    totals[`${key}Achieved`] = sum((m) => (m.target?.[key] > 0 ? m[key] : 0));
  });

  res.json({ month, team, totals });
});

// PUT /api/team-performance/targets   { user, month, conversions, followUps, revenue }
const setTarget = asyncHandler(async (req, res) => {
  const { user: userId, month } = req.body;
  if (!MONTH_PATTERN.test(month || "")) fail(res, 400, "Month must be like 2026-12");

  const user = await User.findById(userId).select("role");
  if (!user) fail(res, 404, "User not found");
  if (!LEAD_ASSIGNEE_ROLES.includes(user.role)) fail(res, 400, "Targets can be set only for the sales team");

  const values = Object.fromEntries(TARGET_KEYS.map((key) => [key, Number(req.body[key]) || 0]));

  const target = await Target.findOneAndUpdate(
    { user: user._id, month },
    { ...values, setBy: req.user._id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(target);
});

module.exports = { getAccess, getPerformance, setTarget };
