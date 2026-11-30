// src/pages/Dashboard/Dashboard.jsx
// Main Dashboard page. It only places the boxes on the screen.
// Each box is its own file inside the "components" folder.
// The sidebar and header come from layouts/MainLayout.

import { stats } from "./data/dashboardData";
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

export default function Dashboard() {
  return (
    <div className="p-5">
      {/* Two columns on big screens: main content (left) and a narrow column (right) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* ===== Left side ===== */}
        <div className="min-w-0 space-y-5">
          {/* Greeting and AI assistant box */}
          <WelcomeBanner />

          {/* 5 number cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
            {stats.map((item) => (
              <StatsCard
                key={item.id}
                label={item.label}
                value={item.value}
                change={item.change}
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
            <AppointmentOverview />
            <QuickLinks className="md:order-3 md:col-span-2 2xl:order-none 2xl:col-span-1" />
            <PatientQueue />
          </div>

          {/* Bottom row of 4 boxes */}
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
            <UpcomingConsultations />
            <RecentPatientNotes />
            <AiRiskAlerts />
            <SmartReminders />
          </div>
        </div>

        {/* ===== Right side ===== */}
        <div className="space-y-5">
          <CalendarCard />
          <TodaySchedule />
          <NotificationsCard />
          <AiAssistantChat />
        </div>
      </div>
    </div>
  );
}