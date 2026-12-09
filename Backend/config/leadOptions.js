// Shared by the Lead model and controllers. Keep in sync with Frontend/src/pages/Leads/leadHelpers.js
const LEAD_STATUSES = ["New", "Contacted", "Interested", "Not Interested", "Converted", "Lost"];
const LEAD_SOURCES = ["Facebook", "Instagram", "Google", "Website", "Referral", "Walk-in", "Other"];
const LEAD_STAGES = ["Lead", "OPD", "IPD", "Treatment Completed"];
const ASSIGN_METHODS = ["Manual", "Automatic", "Round Robin"];

// Only these roles can be given leads and appear in Team Performance
const LEAD_ASSIGNEE_ROLES = ["sales_manager", "team_leader", "counsellor", "receptionist", "bd_executive"];

// Team Performance is open to everyone until a user with a manager role exists
const MANAGER_ROLES = ["sales_manager"];
const ADMIN_ROLES = ["super_admin", "hospital_owner", "hospital_admin", "branch_manager"];

const ESTIMATE_STATUSES = ["Draft", "Sent", "Accepted", "Rejected"];

module.exports = {
  LEAD_STATUSES,
  LEAD_SOURCES,
  LEAD_STAGES,
  ASSIGN_METHODS,
  LEAD_ASSIGNEE_ROLES,
  MANAGER_ROLES,
  ADMIN_ROLES,
  ESTIMATE_STATUSES,
};
