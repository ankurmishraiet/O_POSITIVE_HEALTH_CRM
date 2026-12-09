const mongoose = require("mongoose");

const targetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: [true, "User is required"] },
    month: { type: String, required: [true, "Month is required"], match: [/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be like 2026-12"] },
    conversions: { type: Number, default: 0, min: [0, "Target cannot be negative"] },
    followUps: { type: Number, default: 0, min: [0, "Target cannot be negative"] },
    revenue: { type: Number, default: 0, min: [0, "Target cannot be negative"] },
    setBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

targetSchema.index({ user: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Target", targetSchema);
