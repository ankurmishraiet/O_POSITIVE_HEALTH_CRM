const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },

    // "staff" = sent from the CRM, "patient" = reply that came in from outside (SMS/WhatsApp later)
    sender: { type: String, enum: ["staff", "patient"], required: true },

    // Which logged-in staff member wrote it
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    text: { type: String, required: true, trim: true, maxlength: 2000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);