const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    medicine: { type: String, required: [true, "Medicine name is required"] },
    dosage: { type: String, default: "" },
    duration: { type: String, default: "" },
    status: { type: String, enum: ["Pending", "Issued"], default: "Pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prescription", prescriptionSchema);
