import { request } from "./api";

const send = (path, method, data) => request(path, { method, body: JSON.stringify(data) });

export const getFollowUps = (view = "", lead = "") =>
  request("/follow-ups?" + new URLSearchParams({ view, lead }).toString());

export const getFollowUpStats = () => request("/follow-ups/stats");

export const createFollowUp = (data) => send("/follow-ups", "POST", data);

export const updateFollowUp = (id, data) => send("/follow-ups/" + id, "PUT", data);

export const completeFollowUp = (id, data) => send(`/follow-ups/${id}/complete`, "PATCH", data);

export const deleteFollowUp = (id) => request("/follow-ups/" + id, { method: "DELETE" });
