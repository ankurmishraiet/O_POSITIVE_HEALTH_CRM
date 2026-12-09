// Shared by the Lead model and controllers. Keep in sync with Frontend/src/pages/Leads/leadHelpers.js
const LEAD_STATUSES = ["New", "Contacted", "Interested", "Not Interested", "Converted", "Lost"];
const LEAD_SOURCES = ["Facebook", "Instagram", "Google", "Website", "Referral", "Walk-in", "Other"];
const LEAD_STAGES = ["Lead", "OPD", "IPD", "Treatment Completed"];
const ASSIGN_METHODS = ["Manual", "Automatic", "Round Robin"];

module.exports = { LEAD_STATUSES, LEAD_SOURCES, LEAD_STAGES, ASSIGN_METHODS };
