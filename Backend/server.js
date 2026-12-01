const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const { protect } = require("./middleware/authMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const crudRoutes = require("./routes/crudRoutes");

const Prescription = require("./models/Prescription");
const LabReport = require("./models/LabReport");
const TreatmentPlan = require("./models/TreatmentPlan");
const Invoice = require("./models/Invoice");
const medicalRecordsRoutes = require("./routes/medicalRecordsRoutes");
const aiDiagnosisRoutes = require("./routes/aiDiagnosisRoutes");
const Message = require("./models/Message");
const Task = require("./models/Task");
const InventoryItem = require("./models/InventoryItem");
const Notification = require("./models/Notification");

const app = express();

// Middlewares
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(morgan("dev"));

// Test route
app.get("/", (req, res) => {
  res.json({ message: "MediCore AI backend is running" });
});

// Login and register (public)
app.use("/api/auth", require("./routes/authRoutes"));

// Everything below needs a logged in doctor
app.use("/api/dashboard", protect, require("./routes/dashboardRoutes"));
app.use("/api/patients", protect, require("./routes/patientRoutes"));
app.use("/api/appointments", protect, require("./routes/appointmentRoutes"));
app.use("/api/ai", protect, require("./routes/aiRoutes"));
app.use("/api/prescriptions", protect, crudRoutes(Prescription, "patient"));
app.use("/api/lab-reports", protect, crudRoutes(LabReport, "patient"));
app.use("/api/treatment-plans", protect, crudRoutes(TreatmentPlan, "patient"));
app.use("/api/invoices", protect, crudRoutes(Invoice, "patient"));
app.use("/api/medical-records", medicalRecordsRoutes);
app.use("/api/ai-diagnosis", aiDiagnosisRoutes);
app.use("/api/messages", protect, crudRoutes(Message));
app.use("/api/tasks", protect, crudRoutes(Task));
app.use("/api/inventory", protect, crudRoutes(InventoryItem));
app.use("/api/notifications", protect, crudRoutes(Notification));

// Error handling (keep these at the end)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log("Server running on port " + PORT));
});
