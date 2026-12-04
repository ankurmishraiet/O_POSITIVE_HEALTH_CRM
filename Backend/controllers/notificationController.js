const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const findOrFail = async (id, res) => {
  const notification = await Notification.findById(id);
  if (!notification) {
    res.status(404);
    throw new Error("Notification not found");
  }
  return notification;
};

// GET /api/notifications?unread=true&limit=10  (newest first)
const getNotifications = asyncHandler(async (req, res) => {
  const filter = req.query.unread === "true" ? { isRead: false } : {};
  const limit = Math.min(Number(req.query.limit) || DEFAULT_LIMIT, MAX_LIMIT);

  res.json(await Notification.find(filter).sort({ createdAt: -1 }).limit(limit));
});

// GET /api/notifications/unread-count  (red dot on the bell)
const getUnreadCount = asyncHandler(async (req, res) => {
  res.json({ count: await Notification.countDocuments({ isRead: false }) });
});

// POST /api/notifications
const createNotification = asyncHandler(async (req, res) => {
  const { title, message, link } = req.body;
  const notification = await Notification.create({ title, message, link });
  res.status(201).json(notification);
});

// PATCH /api/notifications/:id/read
const markRead = asyncHandler(async (req, res) => {
  const notification = await findOrFail(req.params.id, res);
  notification.isRead = true;
  res.json(await notification.save());
});

// PATCH /api/notifications/read-all
const markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany({ isRead: false }, { isRead: true });
  res.json({ updated: result.modifiedCount });
});

// DELETE /api/notifications/:id
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await findOrFail(req.params.id, res);
  await notification.deleteOne();
  res.json({ message: "Notification deleted" });
});

module.exports = {
  getNotifications,
  getUnreadCount,
  createNotification,
  markRead,
  markAllRead,
  deleteNotification,
};