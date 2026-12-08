const express = require("express");
const {
  getSummary,
  getQueue,
  getSchedule,
  getUpcoming,
  getRecentNotes,
  getRiskAlerts,
  getReminders,
  getCalendar,
  getCrmSummary,
} = require("../controllers/dashboardController");

const router = express.Router();

router.get("/summary", getSummary);
router.get("/queue", getQueue);
router.get("/schedule", getSchedule);
router.get("/upcoming", getUpcoming);
router.get("/recent-notes", getRecentNotes);
router.get("/risk-alerts", getRiskAlerts);
router.get("/reminders", getReminders);
router.get("/calendar", getCalendar);
router.get("/crm", getCrmSummary);

module.exports = router;
