import { request } from "./api";

// { search: "arjun", status: "" } becomes "search=arjun" (empty values are skipped)
function toQuery(filters) {
  const params = new URLSearchParams();
  for (const key in filters) {
    if (filters[key]) params.append(key, filters[key]);
  }
  return params.toString();
}

export const getAppointments = (filters = {}) => request("/appointments?" + toQuery(filters));

export const getAppointmentStats = () => request("/appointments/stats");

export const createAppointment = (data) =>
  request("/appointments", { method: "POST", body: JSON.stringify(data) });

export const updateAppointment = (id, data) =>
  request("/appointments/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteAppointment = (id) => request("/appointments/" + id, { method: "DELETE" });