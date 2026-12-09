const CLINICAL = ["hospital_owner", "hospital_admin", "branch_manager", "doctor", "receptionist"];

// Which roles can open which page. "all" = every logged in user.
// Keep this in sync with the authorize() lists in server.js
export const MENU_ACCESS = {
  "/dashboard": "all",
  "/patients": [...CLINICAL, "counsellor", "team_leader", "sales_manager"],
  "/appointments": [...CLINICAL, "counsellor", "team_leader", "patient"],
  "/prescriptions": [...CLINICAL, "patient"],
  "/lab-reports": [...CLINICAL, "patient"],
  "/treatment-plans": [...CLINICAL, "patient"],
  "/billing": ["hospital_owner", "hospital_admin", "branch_manager", "accountant", "tpa_executive", "receptionist", "patient"],
  "/medical-records": [...CLINICAL, "patient"],
  "/ai-diagnosis": ["hospital_owner", "hospital_admin", "doctor"],
  "/messages": "all",
  "/tasks": "all",
  "/analytics": ["hospital_owner", "hospital_admin", "branch_manager", "sales_manager", "marketing_executive", "bd_executive", "accountant"],
  "/inventory": ["hospital_owner", "hospital_admin", "branch_manager", "accountant"],
  "/settings": "all",
};

export const canAccess = (role, path) => {
  if (role === "super_admin") return true;
  const rule = MENU_ACCESS[path];
  return rule === "all" || (Array.isArray(rule) && rule.includes(role));
};