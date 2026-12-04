const express = require("express");
const {
  getNotifications,
  getUnreadCount,
  createNotification,
  markRead,
  markAllRead,
  deleteNotification,
} = require("../controllers/notificationController");

const router = express.Router();

// Fixed paths must come before "/:id"
router.get("/unread-count", getUnreadCount);
router.patch("/read-all", markAllRead);

router.route("/").get(getNotifications).post(createNotification);
router.patch("/:id/read", markRead);
router.delete("/:id", deleteNotification);

module.exports = router;