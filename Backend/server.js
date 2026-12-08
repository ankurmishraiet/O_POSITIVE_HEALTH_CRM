// const dns = require("dns");
// dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const { startReminderScheduler } = require("./utils/reminderScheduler");
const { protect } = require("./middleware/authMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const crudRoutes = require("./routes/crudRoutes");
const messageRoutes = require("./routes/messageRoutes");
const medicalRecordsRoutes = require("./routes/medicalRecordsRoutes");

const aiDiagnosisRoutes = require("./routes/aiDiagnosisRoutes");


const app = express();

// Middlewares
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
}));
// app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Test route
app.get("/", (req, res) => {
  res.json({ message: "MediCore AI backend is running" });
});

// Login and register (public)
app.use("/api/auth", require("./routes/authRoutes"));

// Everything below needs a logged in doctor
app.use("/api/dashboard", protect, require("./routes/dashboardRoutes"));
app.use("/api/search", protect, require("./routes/searchRoutes"));
app.use("/api/patients", protect, require("./routes/patientRoutes"));
app.use("/api/appointments", protect, require("./routes/appointmentRoutes"));
app.use("/api/ai", protect, require("./routes/aiRoutes"));
app.use("/api/analytics", protect, require("./routes/analyticsRoutes")); 
app.use("/api/lab-reports", protect, require("./routes/labReportRoutes"));
app.use("/api/treatment-plans", protect, require("./routes/treatmentPlanRoutes"));
app.use("/api/invoices", protect, require("./routes/invoiceRoutes"));
app.use("/api/prescriptions", protect, require("./routes/prescriptionRoutes"));

// Medical Records, Inventory and Tasks use the shared request() on the frontend,
// so they send the login token. That means they can be protected.
app.use("/api/medical-records", protect, medicalRecordsRoutes);
app.use("/api/inventory", protect, require("./routes/inventoryRoutes"));
app.use("/api/tasks", protect, require("./routes/taskRoutes"));

// TODO: add "protect" to these two once their frontend services use request()
app.use("/api/ai-diagnosis", aiDiagnosisRoutes);
app.use("/api/messages", messageRoutes);

app.use("/api/notifications", protect, require("./routes/notificationRoutes"));
app.use("/api/leads", protect, require("./routes/leadRoutes"));
app.use("/api/follow-ups", protect, require("./routes/followUpRoutes"));
app.use("/api/reminders", protect, require("./routes/reminderRoutes"));
app.use("/api/crm-ai", protect, require("./routes/crmAiRoutes"));
app.use("/api/crm-reports", protect, require("./routes/crmReportRoutes"));

// Error handling (keep these at the end)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// connectDB().then(() => {
//   app.listen(PORT, () => console.log("Server running on port " + PORT));
// });

connectDB()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
    startReminderScheduler();
  })
  .catch((error) => {
    console.error("Backend startup failed:", error);
  });