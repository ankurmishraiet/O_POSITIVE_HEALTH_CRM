const FollowUp = require("../models/FollowUp");
const { dayRange } = require("./dateHelpers");

const SOURCE_POINTS = { Referral: 25, "Walk-in": 20, Website: 15, Google: 15, Facebook: 10, Instagram: 10, Other: 5 };
const STATUS_POINTS = { New: 5, Contacted: 10, Interested: 25, Converted: 30 };
const RECENT_DAYS = 7;
const HOT_SCORE = 70;
const WARM_SCORE = 40;

// Completed and missed follow-up counts for many leads in one query
const getFollowUpStats = async (leadIds) => {
  const { start } = dayRange();
  const rows = await FollowUp.aggregate([
    { $match: { lead: { $in: leadIds } } },
    {
      $group: {
        _id: "$lead",
        completed: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
        missed: {
          $sum: { $cond: [{ $and: [{ $eq: ["$status", "Pending"] }, { $lt: ["$dueDate", start] }] }, 1, 0] },
        },
      },
    },
  ]);

  return Object.fromEntries(rows.map((row) => [String(row._id), row]));
};

// Score out of 100 with the reasons behind it, so the team knows why a lead is Hot or Cold
const scoreLead = (lead, stats = {}) => {
  if (["Lost", "Not Interested"].includes(lead.status)) {
    return { score: 0, label: "Cold", reasons: [`Marked as ${lead.status}`] };
  }

  const reasons = [];
  let score = 0;
  const add = (points, reason) => {
    score += points;
    if (reason) reasons.push(reason);
  };

  add(SOURCE_POINTS[lead.source] || 0, `${lead.source} lead`);
  add(STATUS_POINTS[lead.status] || 0, `Status: ${lead.status}`);

  if (lead.expectedRevenue >= 100000) add(15, "High value treatment");
  else if (lead.expectedRevenue >= 25000) add(10, "Good value treatment");
  else if (lead.expectedRevenue > 0) add(5);

  if (lead.treatment) add(10, "Treatment is known");
  if (lead.email) add(5);

  const daysOld = (Date.now() - new Date(lead.createdAt)) / 86400000;
  if (daysOld <= RECENT_DAYS) add(10, "Recent enquiry");

  if (stats.completed) add(Math.min(stats.completed * 5, 15), `${stats.completed} follow-up(s) done`);
  if (stats.missed) add(-10 * stats.missed, `${stats.missed} follow-up(s) missed`);

  score = Math.max(0, Math.min(100, score));
  const label = score >= HOT_SCORE ? "Hot" : score >= WARM_SCORE ? "Warm" : "Cold";
  return { score, label, reasons };
};

// Adds score, scoreLabel and scoreReasons to plain lead objects
const withScores = async (leads) => {
  const stats = await getFollowUpStats(leads.map((lead) => lead._id));
  return leads.map((lead) => {
    const { score, label, reasons } = scoreLead(lead, stats[String(lead._id)]);
    return { ...lead, score, scoreLabel: label, scoreReasons: reasons };
  });
};

module.exports = { scoreLead, withScores };
