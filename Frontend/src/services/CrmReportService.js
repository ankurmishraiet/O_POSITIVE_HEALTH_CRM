import { request } from "./api";

export const getCrmReport = (from = "", to = "") =>
  request("/crm-reports?" + new URLSearchParams(Object.entries({ from, to }).filter(([, v]) => v)).toString());
