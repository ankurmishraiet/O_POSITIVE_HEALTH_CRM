import { request } from "./api";

export const getLeadSuggestion = (leadId) => request(`/crm-ai/leads/${leadId}/suggestion`);

export const askAssistant = (message, history) =>
  request("/crm-ai/chat", { method: "POST", body: JSON.stringify({ message, history }) });
