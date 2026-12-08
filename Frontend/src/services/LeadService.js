import { request } from "./api";

const toQuery = (filters) =>
  new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();

const send = (path, method, data) => request(path, { method, body: JSON.stringify(data) });

export const getLeads = (filters = {}) => request("/leads?" + toQuery(filters));

export const getLeadStats = () => request("/leads/stats");

export const getLead = (id) => request("/leads/" + id);

export const getAssignees = () => request("/leads/assignees");

export const createLead = (data) => send("/leads", "POST", data);

export const updateLead = (id, data) => send("/leads/" + id, "PUT", data);

export const deleteLead = (id) => request("/leads/" + id, { method: "DELETE" });

export const assignLeads = (data) => send("/leads/assign", "POST", data);

export const convertLead = (id) => request(`/leads/${id}/convert`, { method: "POST" });

export const importLeads = (data) => send("/leads/import", "POST", data);
