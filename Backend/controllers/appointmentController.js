const Appointment = require("../models/Appointment");
const asyncHandler = require("../utils/asyncHandler");
const makeCrud = require("../utils/crudController");
const { dayRange } = require("../utils/dateHelpers");

// getOne, create, update and remove come from the common CRUD helper
const crud = makeCrud(Appointment, "patient");

// GET /api/appointments?date=2026-05-20&status=Pending&patient=<id>
const getAppointments = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.date) {
    const { start, end } = dayRange(req.query.date);
    filter.date = { $gte: start, $lt: end };
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.patient) filter.patient = req.query.patient;

  const appointments = await Appointment.find(filter)
    .populate("patient", "name")
    .sort({ date: 1, time: 1 });

  res.json(appointments);
});

module.exports = { ...crud, getAll: getAppointments };
