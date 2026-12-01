import { request } from "./api";

export const getPrescriptions = () => request("/prescriptions");

export const createPrescription = (data) =>
  request("/prescriptions", { method: "POST", body: JSON.stringify(data) });

export const updatePrescription = (id, data) =>
  request("/prescriptions/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deletePrescription = (id) => request("/prescriptions/" + id, { method: "DELETE" });