const express = require("express");
const { getAccess, getPerformance, setTarget } = require("../controllers/teamPerformanceController");
const { allowTeamView, allowTargetEdit } = require("../utils/teamAccess");

const router = express.Router();

router.get("/access", getAccess);
router.get("/", allowTeamView, getPerformance);
router.put("/targets", allowTargetEdit, setTarget);

module.exports = router;
