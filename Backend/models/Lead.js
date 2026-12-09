const mongoose = require("mongoose");
const { LEAD_STATUSES, LEAD_SOURCES, LEAD_STAGES, ASSIGN_METHODS } = require("../config/leadOptions");

const assignmentSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  by: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  method: { type: String, enum: ASSIGN_METHODS, default: "Manual" },
  at: { type: Date, default: Date.now },
});

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Lead name is required"], trim: true },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^\d{10}$/, "Phone number must be 10 digits"],
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      match: [/^$|^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    age: { type: Number, min: [0, "Age cannot be less than 0"], max: [120, "Age cannot be more than 120"] },
    gender: { type: String, enum: ["", "Male", "Female", "Other"], default: "" },
    city: { type: String, default: "", trim: true },
    treatment: { type: String, default: "", trim: true },
    source: { type: String, enum: LEAD_SOURCES, default: "Walk-in" },
    status: { type: String, enum: LEAD_STATUSES, default: "New" },
    stage: { type: String, enum: LEAD_STAGES, default: "Lead" },
    expectedRevenue: { type: Number, default: 0, min: [0, "Expected revenue cannot be negative"] },
    lostReason: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    assignmentHistory: [assignmentSchema],
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", default: null },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
    convertedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

leadSchema.index({ phone: 1 });
leadSchema.index({ status: 1, source: 1, stage: 1 });

module.exports = mongoose.model("Lead", leadSchema);
