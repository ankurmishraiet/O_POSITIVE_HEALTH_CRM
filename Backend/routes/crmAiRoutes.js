const express = require("express");
const { getLeadSuggestion, chat } = require("../controllers/crmAiController");

const router = express.Router();

router.post("/chat", chat);
router.get("/leads/:id/suggestion", getLeadSuggestion);

module.exports = router;
