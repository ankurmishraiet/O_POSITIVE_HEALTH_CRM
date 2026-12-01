// models/MedicalRecord.js
// Tells MongoDB what ONE medical record looks like.
// Think of it like the columns of a table.

const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema(
  {
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    recordType: { type: String, required: true },   // Lab Report, ECG, Imaging...
    doctorName: { type: String, required: true },
    date: { type: String, required: true },         // written like "2026-05-20"
    status: { type: String, default: "Pending Review" },
    notes: { type: String, default: "" },

    // The uploaded file
    fileName: { type: String, required: true },     // name the user gave, "cbc-report.pdf"
    fileSize: { type: String, default: "" },        // text like "420 KB"

    // These 3 are how we find the file again on Cloudinary
    publicId: { type: String, required: true },
    resourceType: { type: String, required: true },
    fileFormat: { type: String, default: "" },
  },
  { timestamps: true } // MongoDB adds createdAt and updatedAt for us
);

// This sends "id" to the frontend, and hides the fields the frontend does not need.
medicalRecordSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.publicId;
    delete ret.resourceType;
    delete ret.fileFormat;
    return ret;
  },
});

module.exports = mongoose.model("MedicalRecord", medicalRecordSchema);