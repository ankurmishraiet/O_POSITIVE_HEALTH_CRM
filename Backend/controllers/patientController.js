// const Patient = require("../models/Patient");
// const Appointment = require("../models/Appointment");
// const Prescription = require("../models/Prescription");
// const LabReport = require("../models/LabReport");
// const TreatmentPlan = require("../models/TreatmentPlan");
// const Invoice = require("../models/Invoice");
// const MedicalRecord = require("../models/MedicalRecord");
// const asyncHandler = require("../utils/asyncHandler");

// // GET /api/patients?search=arjun&riskLevel=High&gender=Male
// const getPatients = asyncHandler(async (req, res) => {
//   const filter = {};

//   if (req.query.search) {
//     // Escape special characters so the search text is treated as plain text
//     const text = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
//     filter.$or = [
//       { name: { $regex: text, $options: "i" } },
//       { phone: { $regex: text, $options: "i" } },
//       { email: { $regex: text, $options: "i" } },
//     ];
//   }
//   if (req.query.riskLevel) {
//     filter.riskLevel = req.query.riskLevel;
//   }
//   if (req.query.gender) {
//     filter.gender = req.query.gender;
//   }

//   const patients = await Patient.find(filter).sort({ createdAt: -1 });
//   res.json(patients);
// });

// // GET /api/patients/stats
// const getPatientStats = asyncHandler(async (req, res) => {
//   const startOfMonth = new Date();
//   startOfMonth.setDate(1);
//   startOfMonth.setHours(0, 0, 0, 0);

//   const [total, high, medium, low, newThisMonth] = await Promise.all([
//     Patient.countDocuments(),
//     Patient.countDocuments({ riskLevel: "High" }),
//     Patient.countDocuments({ riskLevel: "Medium" }),
//     Patient.countDocuments({ riskLevel: "Low" }),
//     Patient.countDocuments({ createdAt: { $gte: startOfMonth } }),
//   ]);

//   res.json({ total, high, medium, low, newThisMonth });
// });

// // GET /api/patients/:id
// const getPatient = asyncHandler(async (req, res) => {
//   const patient = await Patient.findById(req.params.id);

//   if (!patient) {
//     res.status(404);
//     throw new Error("Patient not found");
//   }
//   res.json(patient);
// });

// // POST /api/patients
// const createPatient = asyncHandler(async (req, res) => {
//   const patient = await Patient.create(req.body);
//   res.status(201).json(patient);
// });

// // PUT /api/patients/:id
// const updatePatient = asyncHandler(async (req, res) => {
//   const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
//     new: true,
//     runValidators: true,
//   });

//   if (!patient) {
//     res.status(404);
//     throw new Error("Patient not found");
//   }
//   res.json(patient);
// });

// // DELETE /api/patients/:id (also deletes everything linked to this patient)
// const deletePatient = asyncHandler(async (req, res) => {
//   const patient = await Patient.findByIdAndDelete(req.params.id);

//   if (!patient) {
//     res.status(404);
//     throw new Error("Patient not found");
//   }

//   const filter = { patient: patient._id };
//   await Appointment.deleteMany(filter);
//   await Prescription.deleteMany(filter);
//   await LabReport.deleteMany(filter);
//   await TreatmentPlan.deleteMany(filter);
//   await Invoice.deleteMany(filter);
//   await MedicalRecord.deleteMany(filter);

//   res.json({ message: "Patient deleted successfully" });
// });

// module.exports = { getPatients, getPatientStats, getPatient, createPatient, updatePatient, deletePatient };

























const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const TreatmentPlan = require("../models/TreatmentPlan");
const Invoice = require("../models/Invoice");
const MedicalRecord = require("../models/MedicalRecord");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/patients?search=arjun&riskLevel=High&gender=Male
const getPatients = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.search) {
    // Escape special characters so the search text is treated as plain text
    const text = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: text, $options: "i" } },
      { phone: { $regex: text, $options: "i" } },
      { email: { $regex: text, $options: "i" } },
    ];
  }
  if (req.query.riskLevel) {
    filter.riskLevel = req.query.riskLevel;
  }
  if (req.query.gender) {
    filter.gender = req.query.gender;
  }

  const patients = await Patient.find(filter).sort({ createdAt: -1 });
  res.json(patients);
});

// GET /api/patients/stats
const getPatientStats = asyncHandler(async (req, res) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [total, high, medium, low, newThisMonth] = await Promise.all([
    Patient.countDocuments(),
    Patient.countDocuments({ riskLevel: "High" }),
    Patient.countDocuments({ riskLevel: "Medium" }),
    Patient.countDocuments({ riskLevel: "Low" }),
    Patient.countDocuments({ createdAt: { $gte: startOfMonth } }),
  ]);

  res.json({ total, high, medium, low, newThisMonth });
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

  // Delete this patient's chat and all its messages
  // (messages are linked to the conversation, not directly to the patient)
  const conversation = await Conversation.findOne({ patient: patient._id });
  if (conversation) {
    await Message.deleteMany({ conversation: conversation._id });
    await Conversation.deleteOne({ _id: conversation._id });
  }

  res.json({ message: "Patient deleted successfully" });
});

module.exports = { getPatients, getPatientStats, getPatient, createPatient, updatePatient, deletePatient };