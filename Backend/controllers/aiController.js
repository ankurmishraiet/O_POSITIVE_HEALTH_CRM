const Patient = require("../models/Patient");
const Prescription = require("../models/Prescription");
const LabReport = require("../models/LabReport");
const MedicalRecord = require("../models/MedicalRecord");
const asyncHandler = require("../utils/asyncHandler");

// NOTE: These are simple rule based helpers (no real AI model yet).
// Later you can call a real AI API inside these functions.
const DISCLAIMER = "This is a demo helper and not medical advice.";

// Small list of known drug pairs (demo data)
const interactions = [
  { drugs: ["aspirin", "warfarin"], warning: "Higher risk of bleeding." },
  { drugs: ["ibuprofen", "aspirin"], warning: "Can upset the stomach and reduce aspirin effect." },
  { drugs: ["metformin", "alcohol"], warning: "Higher risk of lactic acidosis." },
  { drugs: ["amlodipine", "simvastatin"], warning: "Simvastatin levels may rise." },
];

// Small keyword list for symptom suggestions (demo data)
const symptomMap = [
  { keywords: ["chest pain", "breathless"], suggestion: "Possible cardiac issue - advise ECG and cardiology review." },
  { keywords: ["fever", "cough"], suggestion: "Possible respiratory infection - advise chest check and basic blood tests." },
  { keywords: ["thirst", "frequent urination"], suggestion: "Possible diabetes - advise blood sugar tests." },
  { keywords: ["headache", "dizzy"], suggestion: "Possible high blood pressure - check BP." },
];

// Builds a short summary text for one patient
const buildSummary = async (patientId) => {
  const patient = await Patient.findById(patientId);
  if (!patient) return null;

  const notes = await MedicalRecord.find({ patient: patientId }).sort({ createdAt: -1 }).limit(3);
  const pendingMeds = await Prescription.find({ patient: patientId, status: "Pending" });
  const pendingLabs = await LabReport.find({ patient: patientId, status: "Pending Review" });

  let text = patient.name + ", " + (patient.age || "age unknown") + " years, " + (patient.gender || "gender not set") + ". ";
  text += "Risk level: " + patient.riskLevel + (patient.riskNote ? " (" + patient.riskNote + "). " : ". ");
  if (patient.conditions) text += "Conditions: " + patient.conditions + ". ";
  if (notes.length) text += "Latest note: " + notes[0].note + " ";
  text += pendingMeds.length + " prescription(s) and " + pendingLabs.length + " lab report(s) are pending.";

  return text;
};

// GET /api/ai/patient-summary/:patientId
const patientSummary = asyncHandler(async (req, res) => {
  const summary = await buildSummary(req.params.patientId);

  if (!summary) {
    res.status(404);
    throw new Error("Patient not found");
  }
  res.json({ summary, disclaimer: DISCLAIMER });
});

// POST /api/ai/drug-interaction   body: { "drugs": ["aspirin", "warfarin"] }
const drugInteraction = asyncHandler(async (req, res) => {
  const drugs = (req.body.drugs || []).map((d) => d.toLowerCase().trim());

  const found = interactions.filter((item) => item.drugs.every((d) => drugs.includes(d)));

  res.json({
    drugs,
    warnings: found.map((f) => f.drugs.join(" + ") + ": " + f.warning),
    disclaimer: DISCLAIMER,
  });
});

// POST /api/ai/suggest-diagnosis   body: { "symptoms": "chest pain and fever" }
const suggestDiagnosis = asyncHandler(async (req, res) => {
  const symptoms = (req.body.symptoms || "").toLowerCase();

  const suggestions = symptomMap
    .filter((item) => item.keywords.some((k) => symptoms.includes(k)))
    .map((item) => item.suggestion);

  res.json({ suggestions, disclaimer: DISCLAIMER });
});

// POST /api/ai/chat   body: { "message": "check drug interaction aspirin warfarin" }
const chat = asyncHandler(async (req, res) => {
  const message = (req.body.message || "").toLowerCase();
  let reply = "I can help with: summarize patient, suggest diagnosis, check drug interaction.";

  if (message.includes("summar")) {
    // Find a patient whose name appears in the message
    const patients = await Patient.find();
    const match = patients.find((p) => message.includes(p.name.toLowerCase().split(" ")[0]));
    reply = match ? await buildSummary(match._id) : "Tell me the patient name, for example: summarize Arjun.";
  } else if (message.includes("interaction")) {
    const names = ["aspirin", "warfarin", "ibuprofen", "metformin", "alcohol", "amlodipine", "simvastatin"];
    const drugs = names.filter((n) => message.includes(n));
    const found = interactions.filter((item) => item.drugs.every((d) => drugs.includes(d)));
    reply = found.length ? found.map((f) => f.drugs.join(" + ") + ": " + f.warning).join(" ") : "No known interaction found in demo data.";
  } else if (message.includes("diagnos")) {
    const found = symptomMap.filter((item) => item.keywords.some((k) => message.includes(k)));
    reply = found.length ? found.map((f) => f.suggestion).join(" ") : "Please tell me the symptoms.";
  }

  res.json({ reply, disclaimer: DISCLAIMER });
});

module.exports = { patientSummary, drugInteraction, suggestDiagnosis, chat };
