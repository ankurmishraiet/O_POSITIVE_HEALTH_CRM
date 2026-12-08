// Main Dashboard page. It loads the data and places the boxes on the screen.
// Each box is its own file inside the "components" folder.
// The sidebar and header come from layouts/MainLayout.

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { stats as statCards } from "./data/dashboardData";
import {
  getDashboardSummary,
  getDashboardQueue,
  getDashboardSchedule,
  getDashboardUpcoming,
  getDashboardNotes,
  getDashboardRisks,
  getDashboardReminders,
  getDashboardNotifications,
  getDashboardCrm,
} from "../../services/DashboardService";
import WelcomeBanner from "./components/WelcomeBanner";
import StatsCard from "./components/StatsCard";
import AppointmentOverview from "./components/AppointmentOverview";
import QuickLinks from "./components/QuickLinks";
import PatientQueue from "./components/PatientQueue";
import UpcomingConsultations from "./components/UpcomingConsultations";
import RecentPatientNotes from "./components/RecentPatientNotes";
import AiRiskAlerts from "./components/AiRiskAlerts";
import SmartReminders from "./components/SmartReminders";
import CalendarCard from "./components/CalendarCard";
import TodaySchedule from "./components/TodaySchedule";
import NotificationsCard from "./components/NotificationsCard";
import AiAssistantChat from "./components/AiAssistantChat";
import CrmOverview from "./components/CrmOverview";

// Asks the backend for everything the Dashboard needs, all at the same time
async function loadDashboard() {
  const [summary, queue, schedule, upcoming, notes, risks, reminders, notifications, crm] = await Promise.all([
    getDashboardSummary(),
    getDashboardQueue(),
    getDashboardSchedule(),
    getDashboardUpcoming(),
    getDashboardNotes(),
    getDashboardRisks(),
    getDashboardReminders(),
    getDashboardNotifications(),
    getDashboardCrm(),
  ]);

  return { summary, queue, schedule, upcoming, notes, risks, reminders, notifications, crm };
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = () => {
    setError("");
    loadDashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadDashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="p-5">
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={reload} className="font-medium underline hover:text-red-900">
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Grey boxes while the data is loading
  if (!data) {
    return (
      <div className="space-y-5 p-5">
        <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  // Same order as the cards in dashboardData.js
  const { summary } = data;
  const cardValues = [
    summary.totalPatientsToday,
    summary.pendingPrescriptions,
    summary.labReportsToReview,
    summary.followUpPatients,
    summary.emergencyAlerts,
  ];

  return (
    <div className="p-5">
      {/* Two columns on big screens: main content (left) and a narrow column (right) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* ===== Left side ===== */}
        <div className="min-w-0 space-y-5">
          {/* Greeting and AI assistant box */}
          <WelcomeBanner />

          <CrmOverview crm={data.crm} />

          {/* 5 number cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
            {statCards.map((item, index) => (
              <StatsCard
                key={item.id}
                label={item.label}
                value={cardValues[index].count}
                change={cardValues[index].change}
                linkText={item.linkText}
                to={item.to}
                icon={item.icon}
                color={item.color}
              />
            ))}
          </div>

          {/* Appointments, quick links and queue chart */}
          {/* On small screens Quick Links goes below and takes full width */}
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            <AppointmentOverview appointments={data.schedule} />
            <QuickLinks className="md:order-3 md:col-span-2 2xl:order-none 2xl:col-span-1" />
            <PatientQueue queue={data.queue} />
          </div>

          {/* Bottom row of 4 boxes */}
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
            <UpcomingConsultations items={data.upcoming} />
            <RecentPatientNotes items={data.notes} />
            <AiRiskAlerts items={data.risks} />
            <SmartReminders reminders={data.reminders} />
          </div>
        </div>

        {/* ===== Right side ===== */}
        <div className="space-y-5">
          <CalendarCard />
          <TodaySchedule appointments={data.schedule} />
          <NotificationsCard items={data.notifications} />
          <AiAssistantChat />
        </div>
      </div>
    </div>
  );
}