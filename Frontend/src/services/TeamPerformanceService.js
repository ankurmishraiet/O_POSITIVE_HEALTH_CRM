import { request } from "./api";

export const getTeamAccess = () => request("/team-performance/access");

export const getTeamPerformance = (month) => request("/team-performance?month=" + month);

export const setTarget = (data) => request("/team-performance/targets", { method: "PUT", body: JSON.stringify(data) });
