const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    date: { type: Date, required: [true, "Date is required"] },
    time: { type: String, required: [true, "Time is required"] }, // example: "09:30"
    type: { type: String, default: "Consultation" }, // Follow-up, Consultation, ECG Review
    status: { type: String, enum: ["Confirmed", "Pending", "Cancelled"], default: "Pending" },
    queueStatus: {
      type: String,
      enum: ["Waiting", "In Consultation", "Completed", "No Show"],
      default: "Waiting",
    },
    waitMinutes: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
