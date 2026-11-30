const express = require("express");
const {
  getPatients,
  getPatientStats,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
} = require("../controllers/patientController");

const router = express.Router();

router.route("/").get(getPatients).post(createPatient);

// Must be above "/:id", otherwise "stats" is read as an id
router.get("/stats", getPatientStats);

router.route("/:id").get(getPatient).put(updatePatient).delete(deletePatient);

module.exports = router;