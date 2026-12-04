const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: [true, "Patient is required"] },
    date: { type: Date, required: [true, "Date is required"] },
    time: {
      type: String,
      required: [true, "Time is required"],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be like 09:30"],
    },
    type: {
      type: String,
      enum: ["Consultation", "Follow-up", "ECG Review", "Check-up"],
      default: "Consultation",
    },
    status: { type: String, enum: ["Confirmed", "Pending", "Cancelled"], default: "Pending" },
    queueStatus: {
      type: String,
      enum: ["Waiting", "In Consultation", "Completed", "No Show"],
      default: "Waiting",
    },
      waitMinutes: { type: Number, default: 0, min: [0, "Wait time cannot be negative"] },
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);