// routes/analyticsRoutes.js
// Connects the URL to the controller. The URL starts with /api/analytics (set in server.js).
// Login is checked in server.js with "protect", like for the other modules.

const express = require("express");
const { getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

router.get("/", getAnalytics); // GET /api/analytics?range=year

module.exports = router;