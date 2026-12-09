// src/routes/AppRoutes.jsx
// Connects every URL to a page.
// /login is public. Everything else needs a logged-in user, and is
// shown inside MainLayout (sidebar + header), which is built by your teammate.

import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import Login from "../pages/login/Login"; // change to "../pages/Login/Login" if your Login lives in its own folder

// ===== Teammate's pages (modules 1 to 7) =====
import Dashboard from "../pages/Dashboard/Dashboard";
import Patients from "../pages/Patients/Patients";
import Appointments from "../pages/Appointments/Appointments";
import Prescriptions from "../pages/Prescriptions/Prescriptions";
import LabReports from "../pages/LabReports/LabReports";
import TreatmentPlans from "../pages/TreatmentPlans/TreatmentPlans";
import Billing from "../pages/Billing/Billing";

// ===== Your pages (modules 8 to 14) =====
import MedicalRecords from "../pages/MedicalRecords/MedicalRecords";
import AIDiagnosis from "../pages/AIDiagnosis/AIDiagnosis";
import Messages from "../pages/Messages/Messages";
import Tasks from "../pages/Tasks/Tasks";
import Analytics from "../pages/Analytics/Analytics";
import Inventory from "../pages/Inventory/Inventory";
import Settings from "../pages/Settings/Settings";

// ===== CRM =====
import Leads from "../pages/Leads/Leads";
import FollowUps from "../pages/FollowUps/FollowUps";
import Reminders from "../pages/Reminders/Reminders";
import CrmReports from "../pages/CrmReports/CrmReports";
import Estimates from "../pages/Estimates/Estimates";
import TeamPerformance from "../pages/TeamPerformance/TeamPerformance";

function NotFound() {
  return (
    <div className="p-10 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">
        Check the address or use the menu on the left.
      </p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public: anyone can open the login page */}
      <Route path="/login" element={<Login />} />

      {/* Everything below needs login (ProtectedRoute sends visitors to /login) */}
      <Route element={<ProtectedRoute />}>
        {/* Every route inside this one is shown inside MainLayout */}
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* ===== Teammate (1 to 7) ===== */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/prescriptions" element={<Prescriptions />} />
          <Route path="/lab-reports" element={<LabReports />} />
          <Route path="/treatment-plans" element={<TreatmentPlans />} />
          <Route path="/billing" element={<Billing />} />

          {/* ===== You (8 to 14) ===== */}
          <Route path="/medical-records" element={<MedicalRecords />} />
          <Route path="/ai-diagnosis" element={<AIDiagnosis />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/settings" element={<Settings />} />

          {/* ===== CRM ===== */}
          <Route path="/leads" element={<Leads />} />
          <Route path="/follow-ups" element={<FollowUps />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/crm-reports" element={<CrmReports />} />
          <Route path="/estimates" element={<Estimates />} />
          <Route path="/team-performance" element={<TeamPerformance />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}