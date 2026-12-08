const express = require("express");
const {
  getFollowUps,
  getFollowUpStats,
  createFollowUp,
  updateFollowUp,
  completeFollowUp,
  deleteFollowUp,
} = require("../controllers/followUpController");

const router = express.Router();

router.route("/").get(getFollowUps).post(createFollowUp);
router.get("/stats", getFollowUpStats);
router.patch("/:id/complete", completeFollowUp);
router.route("/:id").put(updateFollowUp).delete(deleteFollowUp);

module.exports = router;
