// services/analyticsService.js
// Gets the numbers for the Analytics page from the backend.
// We use the shared request() function, so the login token is added for us.

import { request } from "./api";

// Makes sure every part exists, so the page never crashes on a missing field
function fixStat(stat) {
  const change = stat && stat.change !== undefined && stat.change !== null ? Number(stat.change) : null;
  return { value: Number(stat && stat.value) || 0, change };
}

function fixAnalytics(data) {
  const info = data || {};
  const stats = info.stats || {};

  return {
    range: info.range || "year",
    periodLabel: info.periodLabel || "",
    missing: Array.isArray(info.missing) ? info.missing : [],
    newPatients: Number(info.newPatients) || 0,
    stats: {
      totalPatients: fixStat(stats.totalPatients),
      appointments: fixStat(stats.appointments),
      revenue: fixStat(stats.revenue),
      completionRate: fixStat(stats.completionRate),
    },
    patientGrowth: Array.isArray(info.patientGrowth) ? info.patientGrowth : [],
    revenueTrend: Array.isArray(info.revenueTrend) ? info.revenueTrend : [],
    appointmentStatus: Array.isArray(info.appointmentStatus) ? info.appointmentStatus : [],
    departments: Array.isArray(info.departments) ? info.departments : [],
    activities: Array.isArray(info.activities) ? info.activities : [],
  };
}

// range is "week", "month", "3months" or "year"
export async function getAnalytics(range) {
  const data = await request(`/analytics?range=${range}`);

  console.log("ANALYTICS FROM BACKEND:", data); // temporary, remove after testing
  return fixAnalytics(data);
}