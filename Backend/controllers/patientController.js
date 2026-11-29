const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const TreatmentPlan = require("../models/TreatmentPlan");
const Invoice = require("../models/Invoice");
const MedicalRecord = require("../models/MedicalRecord");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/patients?search=arjun&riskLevel=High
const getPatients = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.search) {
    filter.name = { $regex: req.query.search, $options: "i" };
  }
  if (req.query.riskLevel) {
    filter.riskLevel = req.query.riskLevel;
  }

  const patients = await Patient.find(filter).sort({ createdAt: -1 });
  res.json(patients);
});

// GET /api/patients/:id
const getPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    res.status(404);
    throw new Error("Patient not found");
  }
  res.json(patient);
});

// POST /api/patients
const createPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
});

// PUT /api/patients/:id
const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!patient) {
    res.status(404);
    throw new Error("Patient not found");
  }
  res.json(patient);
});

// DELETE /api/patients/:id (also deletes everything linked to this patient)
const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);

  if (!patient) {
    res.status(404);
    throw new Error("Patient not found");
  }

  const filter = { patient: patient._id };
  await Appointment.deleteMany(filter);
  await Prescription.deleteMany(filter);
  await LabReport.deleteMany(filter);
  await TreatmentPlan.deleteMany(filter);
  await Invoice.deleteMany(filter);
  await MedicalRecord.deleteMany(filter);

  res.json({ message: "Patient deleted successfully" });
});

module.exports = { getPatients, getPatient, createPatient, updatePatient, deletePatient };
