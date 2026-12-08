const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const Invoice = require("../models/Invoice");
const MedicalRecord = require("../models/MedicalRecord");
const Lead = require("../models/Lead");
const FollowUp = require("../models/FollowUp");
const asyncHandler = require("../utils/asyncHandler");
const { dayRange, previousDayRange, percentChange } = require("../utils/dateHelpers");

// GET /api/dashboard/summary  (the 5 cards at the top)
const getSummary = asyncHandler(async (req, res) => {
  const today = dayRange();
  const yesterday = previousDayRange(today.start);

  const countAppointments = (range, extra = {}) =>
    Appointment.countDocuments({ date: { $gte: range.start, $lt: range.end }, ...extra });

  const totalToday = await countAppointments(today);
  const totalYesterday = await countAppointments(yesterday);
  const followUpsToday = await countAppointments(today, { type: "Follow-up" });
  const followUpsYesterday = await countAppointments(yesterday, { type: "Follow-up" });

  const pendingPrescriptions = await Prescription.countDocuments({ status: "Pending" });
  const labReportsToReview = await LabReport.countDocuments({ status: "Pending Review" });
  const emergencyAlerts = await Patient.countDocuments({ riskLevel: "High" });

  res.json({
    totalPatientsToday: { count: totalToday, change: percentChange(totalToday, totalYesterday) },
    pendingPrescriptions: { count: pendingPrescriptions },
    labReportsToReview: { count: labReportsToReview },
    followUpPatients: { count: followUpsToday, change: percentChange(followUpsToday, followUpsYesterday) },
    emergencyAlerts: { count: emergencyAlerts },
  });
});

// GET /api/dashboard/queue  (Patient Queue Status donut chart)
const getQueue = asyncHandler(async (req, res) => {
  const { start, end } = dayRange();
  const appointments = await Appointment.find({ date: { $gte: start, $lt: end } });

  const total = appointments.length;
  const statuses = ["Waiting", "In Consultation", "Completed", "No Show"];

  const breakdown = statuses.map((status) => {
    const count = appointments.filter((a) => a.queueStatus === status).length;
    return { status, count, percent: total ? Math.round((count / total) * 100) : 0 };
  });

  const waits = appointments.map((a) => a.waitMinutes).filter((w) => w > 0);
  const averageWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0;
  const longestWait = waits.length ? Math.max(...waits) : 0;

  res.json({ total, breakdown, averageWait, longestWait });
});

// GET /api/dashboard/schedule?date=2026-05-20  (Today's Schedule / Appointments)
const getSchedule = asyncHandler(async (req, res) => {
  const { start, end } = dayRange(req.query.date);

  const appointments = await Appointment.find({ date: { $gte: start, $lt: end } })
    .populate("patient", "name")
    .sort({ time: 1 });

  res.json(
    appointments.map((a) => ({
      _id: a._id,
      time: a.time,
      patientName: a.patient ? a.patient.name : "Unknown",
      type: a.type,
      status: a.status,
    }))
  );
});

// GET /api/dashboard/upcoming  (Upcoming Consultations)
const getUpcoming = asyncHandler(async (req, res) => {
  const { start, end } = dayRange();
  const now = new Date();
  const currentTime = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

  const appointments = await Appointment.find({
    date: { $gte: start, $lt: end },
    queueStatus: { $in: ["Waiting", "In Consultation"] },
    time: { $gte: currentTime },
  })
    .populate("patient", "name")
    .sort({ time: 1 })
    .limit(3);

  res.json(
    appointments.map((a) => ({
      _id: a._id,
      time: a.time,
      patientName: a.patient ? a.patient.name : "Unknown",
      type: a.type,
    }))
  );
});

// GET /api/dashboard/recent-notes
const getRecentNotes = asyncHandler(async (req, res) => {
  const notes = await MedicalRecord.find({ notes: { $ne: "" } }).sort({ createdAt: -1 }).limit(5);

  res.json(
    notes.map((n) => ({
      _id: n._id,
      patientName: n.patientName,
      note: n.notes,
      createdAt: n.createdAt,
    }))
  );
});

// GET /api/dashboard/risk-alerts  (AI Patient Risk Alerts)
const getRiskAlerts = asyncHandler(async (req, res) => {
  const patients = await Patient.find({ riskLevel: { $in: ["High", "Medium"] } });

  // High risk first
  patients.sort((a, b) => (a.riskLevel === "High" ? -1 : 1) - (b.riskLevel === "High" ? -1 : 1));

  res.json(
    patients.map((p) => ({
      _id: p._id,
      name: p.name,
      riskLevel: p.riskLevel,
      riskNote: p.riskNote,
    }))
  );
});

// GET /api/dashboard/reminders  (Smart Reminders)
const getReminders = asyncHandler(async (req, res) => {
  const { start, end } = dayRange();
  const todayFilter = { date: { $gte: start, $lt: end } };

  res.json({
    followUpsDueToday: await Appointment.countDocuments({ ...todayFilter, type: "Follow-up" }),
    labReportsPendingReview: await LabReport.countDocuments({ status: "Pending Review" }),
    prescriptionsPending: await Prescription.countDocuments({ status: "Pending" }),
    unpaidInvoices: await Invoice.countDocuments({ status: "Unpaid" }),
    appointmentsNeedConfirmation: await Appointment.countDocuments({ ...todayFilter, status: "Pending" }),
  });
});

// GET /api/dashboard/calendar?year=2026&month=5  (number of appointments on each day)
const getCalendar = asyncHandler(async (req, res) => {
  const now = new Date();
  const year = Number(req.query.year) || now.getFullYear();
  const month = Number(req.query.month) || now.getMonth() + 1;

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const appointments = await Appointment.find({ date: { $gte: start, $lt: end } });

  const days = {};
  appointments.forEach((a) => {
    const day = new Date(a.date).getDate();
    days[day] = (days[day] || 0) + 1;
  });

  res.json({ year, month, days });
});

// GET /api/dashboard/crm  (CRM overview: leads, OPD, IPD, revenue, follow-ups, conversion)
const getCrmSummary = asyncHandler(async (req, res) => {
  const today = dayRange();
  const sum = (Model, match, field) =>
    Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: `$${field}` } } }]).then(
      ([row]) => row?.total || 0
    );

  const [totalLeads, newToday, converted, opd, ipd, pendingFollowUps, missedFollowUps, expectedRevenue, collectedRevenue] =
    await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: today.start, $lt: today.end } }),
      Lead.countDocuments({ status: "Converted" }),
      Lead.countDocuments({ stage: "OPD" }),
      Lead.countDocuments({ stage: "IPD" }),
      FollowUp.countDocuments({ status: "Pending" }),
      FollowUp.countDocuments({ status: "Pending", dueDate: { $lt: today.start } }),
      sum(Lead, { status: { $nin: ["Lost", "Not Interested"] } }, "expectedRevenue"),
      sum(Invoice, { status: "Paid" }, "amount"),
    ]);

  res.json({
    totalLeads,
    newToday,
    opd,
    ipd,
    pendingFollowUps,
    missedFollowUps,
    expectedRevenue,
    collectedRevenue,
    conversionRatio: totalLeads ? Math.round((converted / totalLeads) * 100) : 0,
  });
});

module.exports = {
  getCrmSummary,
  getSummary,
  getQueue,
  getSchedule,
  getUpcoming,
  getRecentNotes,
  getRiskAlerts,
  getReminders,
  getCalendar,
};