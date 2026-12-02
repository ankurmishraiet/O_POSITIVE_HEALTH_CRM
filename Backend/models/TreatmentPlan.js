const mongoose = require("mongoose");

const treatmentPlanSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: [true, "Patient is required"] },
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: { values: ["Active", "Completed", "On Hold"], message: "Status must be Active, On Hold or Completed" },
      default: "Active",
    },
    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TreatmentPlan", treatmentPlanSchema);