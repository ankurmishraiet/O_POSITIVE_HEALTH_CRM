// src/routes/AppRoutes.jsx
// Connects every URL to a page. All pages are shown inside MainLayout
// (sidebar + header), which is built by your teammate.

import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";

// ===== Teammate's pages (modules 1 to 7) =====
// When a page is ready, un-comment its import and use it in the <Route> below.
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

// Temporary page for modules that are not built yet
function Placeholder({ title }) {
  return (
    <div className="flex min-h-full items-center justify-center bg-slate-50 p-6">
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">This module is not built yet.</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="p-10 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">Check the address or use the menu on the left.</p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}