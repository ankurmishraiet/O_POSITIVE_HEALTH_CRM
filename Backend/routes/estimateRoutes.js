const express = require("express");
const {
  getEstimates,
  getEstimateStats,
  getEstimate,
  createEstimate,
  updateEstimate,
  updateEstimateStatus,
  deleteEstimate,
} = require("../controllers/estimateController");

const router = express.Router();

router.route("/").get(getEstimates).post(createEstimate);
router.get("/stats", getEstimateStats);
router.patch("/:id/status", updateEstimateStatus);
router.route("/:id").get(getEstimate).put(updateEstimate).delete(deleteEstimate);

module.exports = router;
