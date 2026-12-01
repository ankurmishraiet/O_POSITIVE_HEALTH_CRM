// routes/medicalRecordsRoutes.js
// Connects each URL to a function in the controller.
// All of these start with /api/medical-records (set in server.js).

const express = require("express");
const upload = require("../middleware/upload");
const {
  getRecords,
  getStats,
  getDoctors,
  getRecordById,
  downloadFile,
  uploadRecord,
  deleteRecord,
} = require("../controllers/medicalRecordsController");

const router = express.Router();

router.get("/", getRecords);          // all records
router.get("/stats", getStats);       // numbers for the cards
router.get("/doctors", getDoctors);   // doctor names

// IMPORTANT: "/stats" and "/doctors" must stay ABOVE "/:id".
// Otherwise the server thinks "stats" is an id.
router.get("/:id", getRecordById);          // one record
router.get("/:id/download", downloadFile);  // download its file

router.post("/", upload.single("file"), uploadRecord); // add a record ("file" is the field name)
router.delete("/:id", deleteRecord);                   // delete a record

module.exports = router;