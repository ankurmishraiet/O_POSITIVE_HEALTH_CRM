const mongoose = require("mongoose");

const labReportSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    testName: { type: String, required: [true, "Test name is required"] },
    result: { type: String, default: "" },
    status: { type: String, enum: ["Pending Review", "Reviewed"], default: "Pending Review" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LabReport", labReportSchema);
