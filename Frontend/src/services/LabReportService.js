import { request } from "./api";

export const getLabReports = () => request("/lab-reports");

export const createLabReport = (data) =>
  request("/lab-reports", { method: "POST", body: JSON.stringify(data) });

export const updateLabReport = (id, data) =>
  request("/lab-reports/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteLabReport = (id) => request("/lab-reports/" + id, { method: "DELETE" });
