const Lead = require("../models/Lead");
const User = require("../models/User");
const { LEAD_ASSIGNEE_ROLES } = require("../config/leadOptions");

const OPEN_STATUSES = ["New", "Contacted", "Interested"];

const getAssignees = () =>
  User.find({ isActive: { $ne: false }, role: { $in: LEAD_ASSIGNEE_ROLES } }).select("name email role").sort({ name: 1 });

// Round robin continues from the user who got the last round robin lead
const roundRobin = async (users, count) => {
  const [last] = await Lead.aggregate([
    { $unwind: "$assignmentHistory" },
    { $match: { "assignmentHistory.method": "Round Robin" } },
    { $sort: { "assignmentHistory.at": -1 } },
    { $limit: 1 },
    { $project: { to: "$assignmentHistory.to" } },
  ]);

  const start = last ? users.findIndex((u) => u._id.equals(last.to)) + 1 : 0;
  return Array.from({ length: count }, (_, i) => users[(start + i) % users.length]._id);
};

// Automatic gives each lead to whoever has the fewest open leads right now
const leastBusy = async (users, count) => {
  const counts = await Lead.aggregate([
    { $match: { assignedTo: { $in: users.map((u) => u._id) }, status: { $in: OPEN_STATUSES } } },
    { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
  ]);

  const load = {};
  users.forEach((u) => (load[u._id] = 0));
  counts.forEach((c) => (load[c._id] = c.count));

  return Array.from({ length: count }, () => {
    const user = users.reduce((best, u) => (load[u._id] < load[best._id] ? u : best));
    load[user._id] += 1;
    return user._id;
  });
};

// Returns one user id per lead, or an empty array when there is nobody to assign to
const planAssignees = async (method, count, userId) => {
  if (method === "Manual") return Array(count).fill(userId);

  const users = await getAssignees();
  if (!users.length) return [];

  return method === "Round Robin" ? roundRobin(users, count) : leastBusy(users, count);
};

const historyEntry = (from, to, by, method) => ({ from: from || null, to, by: by || null, method, at: new Date() });

module.exports = { getAssignees, planAssignees, historyEntry };
