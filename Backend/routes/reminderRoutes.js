const express = require("express");
const {
  getReminders,
  getReminderStats,
  createReminder,
  updateReminder,
  markReminderDone,
  sendReminderWhatsApp,
  runReminderCheck,
  deleteReminder,
} = require("../controllers/reminderController");

const router = express.Router();

router.route("/").get(getReminders).post(createReminder);
router.get("/stats", getReminderStats);
router.post("/run", runReminderCheck);
router.patch("/:id/done", markReminderDone);
router.post("/:id/whatsapp", sendReminderWhatsApp);
router.route("/:id").put(updateReminder).delete(deleteReminder);

module.exports = router;
