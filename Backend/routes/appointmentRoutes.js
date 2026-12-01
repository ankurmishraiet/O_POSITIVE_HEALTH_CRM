const express = require("express");
const {
  getAppointments,
  getAppointmentStats,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();

router.route("/").get(getAppointments).post(createAppointment);
router.get("/stats", getAppointmentStats);
router.route("/:id").get(getAppointment).put(updateAppointment).delete(deleteAppointment);

module.exports = router;