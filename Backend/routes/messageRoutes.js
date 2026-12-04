const express = require("express");
const { protect } = require("../middleware/authMiddleware"); // adjust to your auth file
const {
  getConversations,
  getContacts,
  startConversation,
  getMessages,
  sendMessage,
} = require("../controllers/messageController");

const router = express.Router();

// Every messages route needs a logged-in user
router.use(protect);

router.get("/conversations", getConversations);
router.post("/conversations", startConversation);
router.get("/conversations/:id", getMessages);
router.post("/conversations/:id", sendMessage);
router.get("/contacts", getContacts);

module.exports = router;