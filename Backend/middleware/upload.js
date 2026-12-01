// middleware/upload.js
// Reads the file the user sent and keeps it in memory (req.file).
// We do NOT save it on our computer. The controller sends it to Cloudinary.
// "10 * 1024 * 1024" means 10 MB, the biggest file we allow.

const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = upload;