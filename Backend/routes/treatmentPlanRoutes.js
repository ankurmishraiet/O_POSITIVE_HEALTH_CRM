const express = require("express");
const {
  getTreatmentPlans,
  getTreatmentPlanStats,
  getTreatmentPlan,
  createTreatmentPlan,
  updateTreatmentPlan,
  deleteTreatmentPlan,
} = require("../controllers/treatmentPlanController");

const router = express.Router();

router.route("/").get(getTreatmentPlans).post(createTreatmentPlan);
router.get("/stats", getTreatmentPlanStats);
router.route("/:id").get(getTreatmentPlan).put(updateTreatmentPlan).delete(deleteTreatmentPlan);

module.exports = router;