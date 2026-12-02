const LabReport = require("../models/LabReport");
const Patient = require("../models/Patient");
const asyncHandler = require("../utils/asyncHandler");

const PATIENT_FIELDS = "name age gender phone";

// A report can be marked Reviewed only after the result is written
const checkReviewed = (res, status, result) => {
  if (status === "Reviewed" && !(result && result.trim())) {
    res.status(400);
    throw new Error("Add the result before marking the report as Reviewed");
  }
};

// GET /api/lab-reports?search=lipid&status=Reviewed&patient=<id>
const getLabReports = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.patient) filter.patient = req.query.patient;
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    // Escape special characters so the search text is treated as plain text
    const text = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patients = await Patient.find({ name: { $regex: text, $options: "i" } }).select("_id");

    filter.$or = [
      { testName: { $regex: text, $options: "i" } },
      { patient: { $in: patients.map((p) => p._id) } },
    ];
  }

  const reports = await LabReport.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .sort({ createdAt: -1 });

  res.json(reports);
});

// GET /api/lab-reports/stats
const getLabReportStats = asyncHandler(async (req, res) => {
  const [total, pending, reviewed] = await Promise.all([
    LabReport.countDocuments(),
    LabReport.countDocuments({ status: "Pending Review" }),
    LabReport.countDocuments({ status: "Reviewed" }),
  ]);

  res.json({ total, pending, reviewed });
});

// GET /api/lab-reports/:id
const getLabReport = asyncHandler(async (req, res) => {
  const report = await LabReport.findById(req.params.id).populate("patient", PATIENT_FIELDS);

  if (!report) {
    res.status(404);
    throw new Error("Lab report not found");
  }
  res.json(report);
});

// POST /api/lab-reports
const createLabReport = asyncHandler(async (req, res) => {
  checkReviewed(res, req.body.status, req.body.result);

  const report = await LabReport.create(req.body);
  res.status(201).json(await report.populate("patient", PATIENT_FIELDS));
});

// PUT /api/lab-reports/:id
const updateLabReport = asyncHandler(async (req, res) => {
  const existing = await LabReport.findById(req.params.id);

  if (!existing) {
    res.status(404);
    throw new Error("Lab report not found");
  }

  checkReviewed(
    res,
    req.body.status || existing.status,
    req.body.result !== undefined ? req.body.result : existing.result
  );

  const report = await LabReport.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient", PATIENT_FIELDS);

  res.json(report);
});

// DELETE /api/lab-reports/:id
const deleteLabReport = asyncHandler(async (req, res) => {
  const report = await LabReport.findByIdAndDelete(req.params.id);

  if (!report) {
    res.status(404);
    throw new Error("Lab report not found");
  }
  res.json({ message: "Lab report deleted" });
});

module.exports = {
  getLabReports,
  getLabReportStats,
  getLabReport,
  createLabReport,
  updateLabReport,
  deleteLabReport,
};