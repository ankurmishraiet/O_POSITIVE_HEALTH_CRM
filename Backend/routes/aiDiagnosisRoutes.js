const express = require("express");
const { analyzePatient } = require("../controllers/aiDiagnosisController");

const router = express.Router();

// POST /api/ai-diagnosis/analyze
router.post("/analyze", analyzePatient);

module.exports = router;