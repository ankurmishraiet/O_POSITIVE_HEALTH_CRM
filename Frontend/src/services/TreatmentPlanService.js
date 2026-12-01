import { request } from "./api";

export const getTreatmentPlans = () => request("/treatment-plans");

export const createTreatmentPlan = (data) =>
  request("/treatment-plans", { method: "POST", body: JSON.stringify(data) });

export const updateTreatmentPlan = (id, data) =>
  request("/treatment-plans/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteTreatmentPlan = (id) => request("/treatment-plans/" + id, { method: "DELETE" });
