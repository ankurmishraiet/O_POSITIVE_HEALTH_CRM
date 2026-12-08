const express = require("express");
const {
  getLeads,
  getLeadStats,
  getLeadAssignees,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  assignLeads,
  convertLead,
  importLeads,
} = require("../controllers/leadController");

const router = express.Router();

router.route("/").get(getLeads).post(createLead);
router.get("/stats", getLeadStats);
router.get("/assignees", getLeadAssignees);
router.post("/assign", assignLeads);
router.post("/import", importLeads);
router.post("/:id/convert", convertLead);
router.route("/:id").get(getLead).put(updateLead).delete(deleteLead);

module.exports = router;
