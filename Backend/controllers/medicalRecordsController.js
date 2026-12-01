// controllers/medicalRecordsController.js
// Each function here does ONE job, for example "get all records".
//   req = what the frontend sent to us
//   res = what we send back

const MedicalRecord = require("../models/MedicalRecord");
const cloudinary = require("../config/cloudinary");

const RECORD_TYPES = [
  "Lab Report",
  "Imaging",
  "Prescription",
  "Discharge Summary",
  "ECG",
  "Consultation Note",
];

const FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

// Turns 420000 into "410 KB"
const makeSizeText = (bytes) => {
  if (bytes < 1024 * 1024) {
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
};

// Sends a file to Cloudinary and gives back the result.
// type "authenticated" means: the file is PRIVATE. Nobody can open it without our signed link.
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "medicore/medical-records",
        resource_type: "auto",
        type: "authenticated",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// ---------------------------------------------------------
// 1. GET ALL RECORDS (with search and filters)
//    GET /api/medical-records?search=arjun&status=Reviewed
// ---------------------------------------------------------
const getRecords = async (req, res) => {
  try {
    const { search, recordType, status, doctorName, dateFrom, dateTo } = req.query;

    // Get every record, newest first
    let records = await MedicalRecord.find().sort({ date: -1 });

    // Then remove the ones that do not match what the user chose
    if (recordType) records = records.filter((r) => r.recordType === recordType);
    if (status) records = records.filter((r) => r.status === status);
    if (doctorName) records = records.filter((r) => r.doctorName === doctorName);
    if (dateFrom) records = records.filter((r) => r.date >= dateFrom);
    if (dateTo) records = records.filter((r) => r.date <= dateTo);

    if (search) {
      const text = search.toLowerCase();
      records = records.filter(
        (r) =>
          r.patientName.toLowerCase().includes(text) ||
          r.patientId.toLowerCase().includes(text) ||
          r.recordType.toLowerCase().includes(text)
      );
    }

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------------
// 2. NUMBERS FOR THE 4 CARDS
//    GET /api/medical-records/stats
// ---------------------------------------------------------
const getStats = async (req, res) => {
  try {
    const records = await MedicalRecord.find();

    // the date 7 days ago, written like "2026-05-13"
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const lastWeek = sevenDaysAgo.toISOString().slice(0, 10);

    res.json({
      total: records.length,
      pendingReview: records.filter((r) => r.status === "Pending Review").length,
      recentUploads: records.filter((r) => r.date >= lastWeek).length,
      archived: records.filter((r) => r.status === "Archived").length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------------
// 3. DOCTOR NAMES (for the filter dropdown)
//    GET /api/medical-records/doctors
// ---------------------------------------------------------
const getDoctors = async (req, res) => {
  try {
    const records = await MedicalRecord.find();
    const names = records.map((r) => r.doctorName);

    // "new Set" removes names that appear twice
    const uniqueNames = [...new Set(names)];

    res.json(uniqueNames.sort());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------------
// 4. GET ONE RECORD
//    GET /api/medical-records/:id
// ---------------------------------------------------------
const getRecordById = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    res.json(record);
  } catch (error) {
    res.status(404).json({ message: "Record not found" });
  }
};

// ---------------------------------------------------------
// 5. SAVE A NEW RECORD
//    POST /api/medical-records
//    multer has already read the file for us. We find it in req.file.
// ---------------------------------------------------------
const uploadRecord = async (req, res) => {
  try {
    // Is there a file?
    if (!req.file) {
      return res.status(400).json({ message: "Please attach a file" });
    }

    const { patientId, patientName, recordType, doctorName, date, notes } = req.body;

    // Check everything. "problem" stays empty if all is fine.
    let problem = "";

    if (!patientId || !patientName || !doctorName || !date) {
      problem = "Please fill in all required fields";
    } else if (!RECORD_TYPES.includes(recordType)) {
      problem = "Invalid record type";
    } else if (!FILE_TYPES.includes(req.file.mimetype)) {
      problem = "Only PDF, JPG or PNG files are allowed";
    }

    if (problem) {
      return res.status(400).json({ message: problem });
    }

    // Step 1: send the file to Cloudinary
    const uploaded = await uploadToCloudinary(req.file.buffer);

    // Step 2: save the record in MongoDB (with the info to find the file later)
    const record = await MedicalRecord.create({
      patientId,
      patientName,
      recordType,
      doctorName,
      date,
      notes,
      fileName: req.file.originalname,
      fileSize: makeSizeText(req.file.size),
      publicId: uploaded.public_id,
      resourceType: uploaded.resource_type,
      fileFormat: uploaded.format,
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------------
// 6. DOWNLOAD THE FILE
//    GET /api/medical-records/:id/download
//    The file is private, so we make a signed link and send it to the frontend.
// ---------------------------------------------------------
const downloadFile = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    const link = cloudinary.url(record.publicId, {
      resource_type: record.resourceType,
      type: "authenticated",
      sign_url: true,
      secure: true,
      format: record.fileFormat,
      flags: "attachment", // download the file instead of opening it
    });

    res.json({ url: link });
  } catch (error) {
    res.status(404).json({ message: "Record not found" });
  }
};

// ---------------------------------------------------------
// 7. DELETE A RECORD
//    DELETE /api/medical-records/:id
// ---------------------------------------------------------
const deleteRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    // Delete the file from Cloudinary, but only if this record has one.
    // If Cloudinary fails, we still delete the record (we just print a warning).
    if (record.publicId) {
      try {
        await cloudinary.uploader.destroy(record.publicId, {
          resource_type: record.resourceType || "image",
          type: "authenticated",
        });
      } catch (cloudError) {
        console.log("Cloudinary delete failed:", cloudError.message);
      }
    }

    // Delete the record from MongoDB
    await record.deleteOne();

    res.json({ message: "Record deleted" });
  } catch (error) {
    console.log("Delete failed:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRecords,
  getStats,
  getDoctors,
  getRecordById,
  uploadRecord,
  downloadFile,
  deleteRecord,
};