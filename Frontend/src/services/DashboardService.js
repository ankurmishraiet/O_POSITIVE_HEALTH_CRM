import { request } from "./api";

export const getDashboardSummary = () => request("/dashboard/summary");

export const getDashboardQueue = () => request("/dashboard/queue");

export const getDashboardSchedule = () => request("/dashboard/schedule");

export const getDashboardUpcoming = () => request("/dashboard/upcoming");

export const getDashboardNotes = () => request("/dashboard/recent-notes");

export const getDashboardRisks = () => request("/dashboard/risk-alerts");

export const getDashboardReminders = () => request("/dashboard/reminders");

export const getDashboardNotifications = () => request("/notifications");
export const getDashboardCalendar = (year, month) => request(`/dashboard/calendar?year=${year}&month=${month}`);

export const getDashboardCrm = () => request("/dashboard/crm");
