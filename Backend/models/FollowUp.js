const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: [true, "Lead is required"] },
    dueDate: { type: Date, required: [true, "Follow-up date is required"] },
    type: { type: String, enum: ["Call", "WhatsApp", "Visit", "Email"], default: "Call" },
    note: { type: String, default: "", trim: true },
    status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
    outcome: { type: String, default: "", trim: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

followUpSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model("FollowUp", followUpSchema);
