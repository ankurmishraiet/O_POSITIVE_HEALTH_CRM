const express = require("express");
const {
  patientSummary,
  drugInteraction,
  suggestDiagnosis,
  chat,
} = require("../controllers/aiController");

const router = express.Router();

router.get("/patient-summary/:patientId", patientSummary);
router.post("/drug-interaction", drugInteraction);
router.post("/suggest-diagnosis", suggestDiagnosis);
router.post("/chat", chat);

module.exports = router;
