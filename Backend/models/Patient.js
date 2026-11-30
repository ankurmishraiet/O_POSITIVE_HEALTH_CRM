const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Patient name is required"], trim: true },
    age: {
      type: Number,
      min: [0, "Age cannot be less than 0"],
      max: [120, "Age cannot be more than 120"],
    },
    gender: { type: String, enum: ["", "Male", "Female", "Other"], default: "" },
    phone: {
      type: String,
      default: "",
      trim: true,
      match: [/^$|^\d{10}$/, "Phone number must be 10 digits"],
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      match: [/^$|^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    address: { type: String, default: "", trim: true },
    bloodGroup: {
      type: String,
      enum: ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      default: "",
    },
    conditions: { type: String, default: "", trim: true },
    riskLevel: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },
    riskNote: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);