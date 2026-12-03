const express = require("express");
const {
  getPrescriptions,
  getPrescriptionStats,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
} = require("../controllers/prescriptionController");

const router = express.Router();

router.route("/").get(getPrescriptions).post(createPrescription);
router.get("/stats", getPrescriptionStats);
router.route("/:id").get(getPrescription).put(updatePrescription).delete(deletePrescription);

module.exports = router;