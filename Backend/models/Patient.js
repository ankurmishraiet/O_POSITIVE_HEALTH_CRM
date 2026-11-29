const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Patient name is required"] },
    age: { type: Number },
    gender: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    bloodGroup: { type: String, default: "" },
    conditions: { type: String, default: "" },
    riskLevel: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },
    riskNote: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);
