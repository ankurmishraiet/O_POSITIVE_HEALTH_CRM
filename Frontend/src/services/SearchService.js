import { request } from "./api";

export const searchAll = (text) => request(`/search?q=${encodeURIComponent(text)}`);