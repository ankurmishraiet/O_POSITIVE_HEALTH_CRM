const mongoose = require("mongoose");

const labReportSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: [true, "Patient is required"] },
    testName: { type: String, required: [true, "Test name is required"], trim: true },
    result: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: { values: ["Pending Review", "Reviewed"], message: "Status must be Pending Review or Reviewed" },
      default: "Pending Review",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LabReport", labReportSchema);