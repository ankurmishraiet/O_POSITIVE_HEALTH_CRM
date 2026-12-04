const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const TreatmentPlan = require("../models/TreatmentPlan");
const Invoice = require("../models/Invoice");
const asyncHandler = require("../utils/asyncHandler");

const MIN_LENGTH = 2;
const LIMIT = 5;
const PATIENT_FIELDS = "name";

// Typed text may contain symbols like ( or *, so make it safe for a regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Joins the parts that are not empty: "Fever · Pending"
const join = (...parts) => parts.filter(Boolean).join(" · ");

const patientName = (item) => (item.patient ? item.patient.name : "Unknown");

// GET /api/search?q=arjun  (header search bar)
const search = asyncHandler(async (req, res) => {
  const text = (req.query.q || "").trim();

  if (text.length < MIN_LENGTH) {
    return res.json({ query: text, total: 0, results: {} });
  }

  const regex = new RegExp(escapeRegex(text), "i");

  // Patients whose name matches. Their records are searched too.
  const matchedPatients = await Patient.find({ name: regex }).select("_id").limit(20);
  const patientIds = matchedPatients.map((p) => p._id);

  const [patients, appointments, prescriptions, labReports, plans, invoices] = await Promise.all([
    Patient.find({ $or: [{ name: regex }, { phone: regex }, { conditions: regex }] }).limit(LIMIT),
    Appointment.find({ patient: { $in: patientIds } }).populate("patient", PATIENT_FIELDS).sort({ date: -1 }).limit(LIMIT),
    Prescription.find({ $or: [{ medicine: regex }, { patient: { $in: patientIds } }] }).populate("patient", PATIENT_FIELDS).sort({ createdAt: -1 }).limit(LIMIT),
    LabReport.find({ $or: [{ testName: regex }, { patient: { $in: patientIds } }] }).populate("patient", PATIENT_FIELDS).sort({ createdAt: -1 }).limit(LIMIT),
    TreatmentPlan.find({ $or: [{ title: regex }, { patient: { $in: patientIds } }] }).populate("patient", PATIENT_FIELDS).sort({ createdAt: -1 }).limit(LIMIT),
    Invoice.find({ $or: [{ description: regex }, { patient: { $in: patientIds } }] }).populate("patient", PATIENT_FIELDS).sort({ createdAt: -1 }).limit(LIMIT),
  ]);

  // Every result has the same shape so the frontend can show them in one list
  const results = {
    patients: patients.map((p) => ({
      _id: p._id,
      title: p.name,
      subtitle: join(p.age && `${p.age} yrs`, p.gender, p.conditions),
      link: "/patients",
    })),
    appointments: appointments.map((a) => ({
      _id: a._id,
      title: patientName(a),
      subtitle: join(a.date.toISOString().slice(0, 10), a.time, a.type),
      link: `/appointments?date=${a.date.toISOString().slice(0, 10)}`,
    })),
    prescriptions: prescriptions.map((p) => ({
      _id: p._id,
      title: p.medicine,
      subtitle: join(patientName(p), p.status),
      link: "/prescriptions",
    })),
    labReports: labReports.map((l) => ({
      _id: l._id,
      title: l.testName,
      subtitle: join(patientName(l), l.status),
      link: "/lab-reports",
    })),
    treatmentPlans: plans.map((t) => ({
      _id: t._id,
      title: t.title,
      subtitle: join(patientName(t), t.status),
      link: "/treatment-plans",
    })),
    invoices: invoices.map((i) => ({
      _id: i._id,
      title: i.description || "Invoice",
      subtitle: join(patientName(i), `₹${i.amount}`, i.status),
      link: "/billing",
    })),
  };

  const total = Object.values(results).reduce((sum, list) => sum + list.length, 0);

  res.json({ query: text, total, results });
});

module.exports = { search };