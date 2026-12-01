import { request } from "./api";

export const getInvoices = () => request("/invoices");

export const createInvoice = (data) =>
  request("/invoices", { method: "POST", body: JSON.stringify(data) });

export const updateInvoice = (id, data) =>
  request("/invoices/" + id, { method: "PUT", body: JSON.stringify(data) });

export const deleteInvoice = (id) => request("/invoices/" + id, { method: "DELETE" });
