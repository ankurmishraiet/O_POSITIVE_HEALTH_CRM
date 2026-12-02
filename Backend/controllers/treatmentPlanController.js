const TreatmentPlan = require("../models/TreatmentPlan");
const Patient = require("../models/Patient");
const asyncHandler = require("../utils/asyncHandler");

const PATIENT_FIELDS = "name age gender phone";

// A patient cannot have two Active plans with the same title
const isDuplicateActive = async ({ patient, title, status }, ignoreId) => {
  if (!patient || !title || status !== "Active") return false;

  const filter = { patient, status: "Active", title: { $regex: "^" + escape(title.trim()) + "$", $options: "i" } };
  if (ignoreId) filter._id = { $ne: ignoreId };

  return !!(await TreatmentPlan.exists(filter));
};

// Escape special characters so the text is treated as plain text
function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/treatment-plans?search=cardiac&status=Active&patient=<id>
const getTreatmentPlans = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.patient) filter.patient = req.query.patient;
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    const text = escape(req.query.search.trim());
    const patients = await Patient.find({ name: { $regex: text, $options: "i" } }).select("_id");

    filter.$or = [
      { title: { $regex: text, $options: "i" } },
      { patient: { $in: patients.map((p) => p._id) } },
    ];
  }

  const plans = await TreatmentPlan.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .sort({ createdAt: -1 });

  res.json(plans);
});

// GET /api/treatment-plans/stats
const getTreatmentPlanStats = asyncHandler(async (req, res) => {
  const [total, active, onHold, completed] = await Promise.all([
    TreatmentPlan.countDocuments(),
    TreatmentPlan.countDocuments({ status: "Active" }),
    TreatmentPlan.countDocuments({ status: "On Hold" }),
    TreatmentPlan.countDocuments({ status: "Completed" }),
  ]);

  res.json({ total, active, onHold, completed });
});

// GET /api/treatment-plans/:id
const getTreatmentPlan = asyncHandler(async (req, res) => {
  const plan = await TreatmentPlan.findById(req.params.id).populate("patient", PATIENT_FIELDS);

  if (!plan) {
    res.status(404);
    throw new Error("Treatment plan not found");
  }
  res.json(plan);
});

// POST /api/treatment-plans
const createTreatmentPlan = asyncHandler(async (req, res) => {
  const { patient, title } = req.body;
  const status = req.body.status || "Active";

  if (await isDuplicateActive({ patient, title, status })) {
    res.status(400);
    throw new Error("This patient already has an active plan with this title");
  }

  const plan = await TreatmentPlan.create(req.body);
  res.status(201).json(await plan.populate("patient", PATIENT_FIELDS));
});

// PUT /api/treatment-plans/:id
const updateTreatmentPlan = asyncHandler(async (req, res) => {
  const existing = await TreatmentPlan.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Treatment plan not found");
  }

  const merged = {
    patient: req.body.patient || existing.patient,
    title: req.body.title || existing.title,
    status: req.body.status || existing.status,
  };
  if (await isDuplicateActive(merged, existing._id)) {
    res.status(400);
    throw new Error("This patient already has an active plan with this title");
  }

  const plan = await TreatmentPlan.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient", PATIENT_FIELDS);

  res.json(plan);
});

// DELETE /api/treatment-plans/:id
const deleteTreatmentPlan = asyncHandler(async (req, res) => {
  const plan = await TreatmentPlan.findByIdAndDelete(req.params.id);

  if (!plan) {
    res.status(404);
    throw new Error("Treatment plan not found");
  }
  res.json({ message: "Treatment plan deleted" });
});

module.exports = {
  getTreatmentPlans,
  getTreatmentPlanStats,
  getTreatmentPlan,
  createTreatmentPlan,
  updateTreatmentPlan,
  deleteTreatmentPlan,
};