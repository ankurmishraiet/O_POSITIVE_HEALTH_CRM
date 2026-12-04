const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: [100, "Title is too long"] },
    message: { type: String, default: "", trim: true, maxlength: [300, "Message is too long"] },
    // Page that opens when the notification is clicked, like "/lab-reports"
    link: { type: String, default: "", trim: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);