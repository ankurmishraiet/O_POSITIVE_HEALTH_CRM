const mongoose = require("mongoose");

const treatmentPlanSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    title: { type: String, required: [true, "Title is required"] },
    description: { type: String, default: "" },
    status: { type: String, enum: ["Active", "Completed", "On Hold"], default: "Active" },
    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TreatmentPlan", treatmentPlanSchema);
