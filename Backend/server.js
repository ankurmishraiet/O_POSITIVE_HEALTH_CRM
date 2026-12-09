// const dns = require("dns");
// dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const { startReminderScheduler } = require("./utils/reminderScheduler");
const { protect, authorize } = require("./middleware/authMiddleware");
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
  process.env.FRONTEND_URL,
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

// Role groups (super_admin is always allowed by authorize)
const CLINICAL = ["hospital_owner", "hospital_admin", "branch_manager", "doctor", "receptionist"];
const FINANCE = ["hospital_owner", "hospital_admin", "branch_manager", "accountant", "tpa_executive", "receptionist"];
const MGMT = ["hospital_owner", "hospital_admin", "branch_manager", "sales_manager", "marketing_executive", "bd_executive"];
const CRM = ["hospital_owner", "hospital_admin", "branch_manager", "sales_manager", "team_leader", "counsellor", "receptionist", "marketing_executive", "bd_executive"];

// Test route
app.get("/", (req, res) => {
  res.json({ message: "MediCore AI backend is running" });
});

// Login (public), register / change password / reset password (protected inside the routes)
app.use("/api/auth", require("./routes/authRoutes"));

// Open to every logged in user
app.use("/api/dashboard", protect, require("./routes/dashboardRoutes"));
app.use("/api/search", protect, require("./routes/searchRoutes"));
app.use("/api/ai", protect, require("./routes/aiRoutes"));
app.use("/api/tasks", protect, require("./routes/taskRoutes"));
app.use("/api/notifications", protect, require("./routes/notificationRoutes"));
app.use("/api/leads", protect, require("./routes/leadRoutes"));
app.use("/api/follow-ups", protect, require("./routes/followUpRoutes"));
app.use("/api/reminders", protect, require("./routes/reminderRoutes"));
app.use("/api/crm-ai", protect, require("./routes/crmAiRoutes"));
app.use("/api/crm-reports", protect, require("./routes/crmReportRoutes"));
app.use("/api/estimates", protect, authorize(...CRM), require("./routes/estimateRoutes"));
// Access is checked inside: open to all until a sales manager exists
app.use("/api/team-performance", protect, require("./routes/teamPerformanceRoutes"));

// Role restricted
app.use("/api/patients", protect, authorize(...CLINICAL, "counsellor", "team_leader", "sales_manager"), require("./routes/patientRoutes"));
app.use("/api/appointments", protect, authorize(...CLINICAL, "counsellor", "team_leader", "patient"), require("./routes/appointmentRoutes"));
app.use("/api/prescriptions", protect, authorize(...CLINICAL, "patient"), require("./routes/prescriptionRoutes"));
app.use("/api/lab-reports", protect, authorize(...CLINICAL, "patient"), require("./routes/labReportRoutes"));
app.use("/api/treatment-plans", protect, authorize(...CLINICAL, "patient"), require("./routes/treatmentPlanRoutes"));
app.use("/api/medical-records", protect, authorize(...CLINICAL, "patient"), medicalRecordsRoutes);
app.use("/api/invoices", protect, authorize(...FINANCE, "patient"), require("./routes/invoiceRoutes"));
app.use("/api/analytics", protect, authorize(...MGMT, "accountant"), require("./routes/analyticsRoutes"));
app.use("/api/inventory", protect, authorize("hospital_owner", "hospital_admin", "branch_manager", "accountant"), require("./routes/inventoryRoutes"));

// These two were unprotected before. They are protected now, so their frontend
// service files must use request() from services/api.js (not plain fetch).
app.use("/api/ai-diagnosis", protect, authorize("hospital_owner", "hospital_admin", "doctor"), aiDiagnosisRoutes);
app.use("/api/messages", protect, messageRoutes);

// Error handling (keep these at the end)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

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