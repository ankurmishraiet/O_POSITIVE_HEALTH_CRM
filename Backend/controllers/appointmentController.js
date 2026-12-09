const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange } = require("../utils/dateHelpers");

const PATIENT_FIELDS = "name age gender phone";

// One time slot can hold only one appointment that is not cancelled
const isSlotTaken = async ({ date, time, status }, ignoreId) => {
  if (!date || !time || status === "Cancelled") return false;

  const { start, end } = dayRange(date);
  const filter = { date: { $gte: start, $lt: end }, time, status: { $ne: "Cancelled" } };
  if (ignoreId) filter._id = { $ne: ignoreId };

  return !!(await Appointment.exists(filter));
};

// GET /api/appointments?search=arjun&status=Pending&type=Follow-up&date=2026-12-01
const getAppointments = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.patient) {
    filter.patient = req.query.patient;
  } else if (req.query.search) {
    // Escape special characters so the search text is treated as plain text
    const text = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patients = await Patient.find({ name: { $regex: text, $options: "i" } }).select("_id");
    filter.patient = { $in: patients.map((p) => p._id) };
  }

  if (req.query.status) filter.status = req.query.status;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.date) {
    const { start, end } = dayRange(req.query.date);
    filter.date = { $gte: start, $lt: end };
  }

  const appointments = await Appointment.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .sort({ date: -1, time: 1 });

  res.json(appointments);
});

// GET /api/appointments/stats
const getAppointmentStats = asyncHandler(async (req, res) => {
  const { start, end } = dayRange();

  const [total, today, confirmed, pending, cancelled] = await Promise.all([
    Appointment.countDocuments(),
    Appointment.countDocuments({ date: { $gte: start, $lt: end } }),
    Appointment.countDocuments({ status: "Confirmed" }),
    Appointment.countDocuments({ status: "Pending" }),
    Appointment.countDocuments({ status: "Cancelled" }),
  ]);

  res.json({ total, today, confirmed, pending, cancelled });
});

// GET /api/appointments/:id
const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate("patient", PATIENT_FIELDS);

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment not found");
  }
  res.json(appointment);
});

// POST /api/appointments
const createAppointment = asyncHandler(async (req, res) => {
  if (await isSlotTaken(req.body)) {
    res.status(400);
    throw new Error("This time slot is already booked");
  }

  const appointment = await Appointment.create(req.body);
  res.status(201).json(await appointment.populate("patient", PATIENT_FIELDS));
});

// PUT /api/appointments/:id
const updateAppointment = asyncHandler(async (req, res) => {
  const existing = await Appointment.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Appointment not found");
  }

  const slot = {
    date: req.body.date || existing.date,
    time: req.body.time || existing.time,
    status: req.body.status || existing.status,
  };
  if (await isSlotTaken(slot, existing._id)) {
    res.status(400);
    throw new Error("This time slot is already booked");
  }

  const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient", PATIENT_FIELDS);

  res.json(appointment);
});

// DELETE /api/appointments/:id
const deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment not found");
  }
  res.json({ message: "Appointment deleted" });
});

module.exports = {
  getAppointments,
  getAppointmentStats,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  isSlotTaken,
};