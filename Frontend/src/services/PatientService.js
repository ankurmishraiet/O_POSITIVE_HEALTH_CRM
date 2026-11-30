import { request } from "./api";

// { search: "arjun", riskLevel: "" } becomes "search=arjun" (empty values are skipped)
function toQuery(filters) {
  const params = new URLSearchParams();
  for (const key in filters) {
    if (filters[key]) params.append(key, filters[key]);
  }
  return params.toString();
}

export const getPatients = (filters = {}) => request("/patients?" + toQuery(filters));

export const getPatientStats = () => request("/patients/stats");

export const createPatient = (data) =>
  request("/patients", { method: "POST", body: JSON.stringify(data) });

export const updatePatient = (id, data) =>
  request("/patients/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deletePatient = (id) => request("/patients/" + id, { method: "DELETE" });