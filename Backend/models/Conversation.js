const mongoose = require("mongoose");

// One conversation per patient record.
// Patients do not log in, so the chat is a staff-side log of messages to that patient.
const conversationSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true, unique: true },

    // Saved here so the sidebar can show a preview without loading messages
    lastMessage: { type: String, default: "" },
    lastMessageBy: { type: String, enum: ["staff", "patient", ""], default: "" },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Conversation", conversationSchema);