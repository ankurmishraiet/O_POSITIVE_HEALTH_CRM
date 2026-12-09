import { request } from "./api";

const toQuery = (filters) =>
  new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();

const send = (path, method, data) => request(path, { method, body: JSON.stringify(data) });

export const getEstimates = (filters = {}) => request("/estimates?" + toQuery(filters));

export const getEstimateStats = () => request("/estimates/stats");

export const createEstimate = (data) => send("/estimates", "POST", data);

export const updateEstimate = (id, data) => send("/estimates/" + id, "PUT", data);

export const updateEstimateStatus = (id, status) => send(`/estimates/${id}/status`, "PATCH", { status });

export const deleteEstimate = (id) => request("/estimates/" + id, { method: "DELETE" });
