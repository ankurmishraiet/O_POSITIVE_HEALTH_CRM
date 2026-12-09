const User = require("../models/User");
const { MANAGER_ROLES, ADMIN_ROLES } = require("../config/leadOptions");

const isManager = (user) => ADMIN_ROLES.includes(user.role) || MANAGER_ROLES.includes(user.role);

const managerExists = async () => !!(await User.exists({ role: { $in: MANAGER_ROLES }, isActive: { $ne: false } }));

// Everyone can view Team Performance until the first manager is created, then only managers and admins
const getTeamAccess = async (user) => {
  const hasManager = await managerExists();
  return { canView: isManager(user) || !hasManager, canSetTargets: isManager(user), managerExists: hasManager };
};

const deny = (res, next) => {
  res.status(403);
  next(new Error("Only managers can do this"));
};

const allowTeamView = async (req, res, next) => {
  try {
    const { canView } = await getTeamAccess(req.user);
    return canView ? next() : deny(res, next);
  } catch (error) {
    next(error);
  }
};

const allowTargetEdit = (req, res, next) => (isManager(req.user) ? next() : deny(res, next));

module.exports = { getTeamAccess, allowTeamView, allowTargetEdit };
