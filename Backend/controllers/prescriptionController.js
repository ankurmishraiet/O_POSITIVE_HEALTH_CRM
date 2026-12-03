const Prescription = require("../models/Prescription");
const Patient = require("../models/Patient");
const asyncHandler = require("../utils/asyncHandler");

const PATIENT_FIELDS = "name age gender phone";

// Escape special characters so the text is treated as plain text
const escapeText = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A patient cannot have two Pending prescriptions for the same medicine
const isDuplicatePending = async ({ patient, medicine, status }, ignoreId) => {
  if (!patient || !medicine || status !== "Pending") return false;

  const filter = {
    patient,
    status: "Pending",
    medicine: { $regex: "^" + escapeText(medicine.trim()) + "$", $options: "i" },
  };
  if (ignoreId) filter._id = { $ne: ignoreId };

  return !!(await Prescription.exists(filter));
};

// GET /api/prescriptions?search=paracetamol&status=Pending&patient=<id>
const getPrescriptions = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.patient) filter.patient = req.query.patient;
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    const text = escapeText(req.query.search.trim());
    const patients = await Patient.find({ name: { $regex: text, $options: "i" } }).select("_id");

    filter.$or = [
      { medicine: { $regex: text, $options: "i" } },
      { patient: { $in: patients.map((p) => p._id) } },
    ];
  }

  const prescriptions = await Prescription.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .sort({ createdAt: -1 });

  res.json(prescriptions);
});

// GET /api/prescriptions/stats
const getPrescriptionStats = asyncHandler(async (req, res) => {
  const [total, pending, issued] = await Promise.all([
    Prescription.countDocuments(),
    Prescription.countDocuments({ status: "Pending" }),
    Prescription.countDocuments({ status: "Issued" }),
  ]);

  res.json({ total, pending, issued });
});

// GET /api/prescriptions/:id
const getPrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id).populate("patient", PATIENT_FIELDS);

  if (!prescription) {
    res.status(404);
    throw new Error("Prescription not found");
  }
  res.json(prescription);
});

// POST /api/prescriptions
const createPrescription = asyncHandler(async (req, res) => {
  const status = req.body.status || "Pending";

  if (await isDuplicatePending({ ...req.body, status })) {
    res.status(400);
    throw new Error("This patient already has a pending prescription for this medicine");
  }

  const prescription = await Prescription.create(req.body);
  res.status(201).json(await prescription.populate("patient", PATIENT_FIELDS));
});

// PUT /api/prescriptions/:id
const updatePrescription = asyncHandler(async (req, res) => {
  const existing = await Prescription.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Prescription not found");
  }

  const merged = {
    patient: req.body.patient || existing.patient,
    medicine: req.body.medicine || existing.medicine,
    status: req.body.status || existing.status,
  };
  if (await isDuplicatePending(merged, existing._id)) {
    res.status(400);
    throw new Error("This patient already has a pending prescription for this medicine");
  }

  const prescription = await Prescription.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient", PATIENT_FIELDS);

  res.json(prescription);
});

// DELETE /api/prescriptions/:id
const deletePrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findByIdAndDelete(req.params.id);

  if (!prescription) {
    res.status(404);
    throw new Error("Prescription not found");
  }
  res.json({ message: "Prescription deleted" });
});

module.exports = {
  getPrescriptions,
  getPrescriptionStats,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
};