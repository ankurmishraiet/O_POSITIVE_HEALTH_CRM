import { request } from "./api";

const send = (path, method, data) => request(path, { method, body: JSON.stringify(data) });

export const getReminders = (view = "", type = "") =>
  request("/reminders?" + new URLSearchParams({ view, type }).toString());

export const getReminderStats = () => request("/reminders/stats");

export const createReminder = (data) => send("/reminders", "POST", data);

export const updateReminder = (id, data) => send("/reminders/" + id, "PUT", data);

export const markReminderDone = (id) => request(`/reminders/${id}/done`, { method: "PATCH" });

export const sendReminderWhatsApp = (id) => request(`/reminders/${id}/whatsapp`, { method: "POST" });

export const runReminderCheck = () => request("/reminders/run", { method: "POST" });

export const deleteReminder = (id) => request("/reminders/" + id, { method: "DELETE" });
