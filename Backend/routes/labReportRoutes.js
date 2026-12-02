const express = require("express");
const {
  getLabReports,
  getLabReportStats,
  getLabReport,
  createLabReport,
  updateLabReport,
  deleteLabReport,
} = require("../controllers/labReportController");

const router = express.Router();

router.route("/").get(getLabReports).post(createLabReport);
router.get("/stats", getLabReportStats);
router.route("/:id").get(getLabReport).put(updateLabReport).delete(deleteLabReport);

module.exports = router;