const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: [true, "Patient is required"] },
    medicine: { type: String, required: [true, "Medicine name is required"], trim: true },
    dosage: { type: String, default: "", trim: true },
    duration: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: { values: ["Pending", "Issued"], message: "Status must be Pending or Issued" },
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prescription", prescriptionSchema);