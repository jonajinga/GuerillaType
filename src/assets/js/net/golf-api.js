/* The routes of a golf match (workers/api/src/play/golf.ts, whose top says
   what each answers). Every call goes through apiFetch. */
import { apiFetch } from "./api.js";

const at = (code, what) => `/golf/${encodeURIComponent(code)}/${what}`;
const post = (path, body, more) => apiFetch(path, { method: "POST", body: JSON.stringify(body), ...more });

export const makeMatch = (body) => post("/golf", body, { quiet: true });
export const myMatches = () => apiFetch("/golf", { quiet: true });
export const askToMatch = (code, friend) => post(at(code, "ask"), { friend });
export const startMatch = (code, body) => post(at(code, "start"), body, { quiet: true });
export const sendCard = (code, body) => post(at(code, "card"), body, { quiet: true });
export const seeMatch = (code, token) => post(at(code, "see"), { token }, { quiet: true });
export const leaveMatch = (code, token) => post(at(code, "leave"), token ? { token } : {});
