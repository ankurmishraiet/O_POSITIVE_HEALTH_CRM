import { request } from "./api";

export const messageService = {
  getConversations: () => request("/messages/conversations"),

  getMessages: (id) => request("/messages/conversations/" + id),

  sendMessage: (id, text) =>
    request("/messages/conversations/" + id, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),

  searchContacts: (search) =>
    request("/messages/contacts?search=" + encodeURIComponent(search)),

  startConversation: (userId) =>
    request("/messages/conversations", {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),
};