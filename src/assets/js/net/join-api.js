/* The one code box's route (workers/api/src/social/join.ts), with no
   account: only the code is sent, and no cookie. */
import { apiFetch } from "./api.js";

/* POST /join/find { code } -> { kind: "class" | "family", name } */
export const findCode = (code) => apiFetch("/join/find", { quiet: true, anonymous: true, method: "POST", body: JSON.stringify({ code }) });

export function joinErrorText(err) {
  if (err && err.offline) return "You are offline, or the service cannot be reached. Try again when you are connected.";
  if (err && err.code === "rate_limited") return "Too many requests just now. Wait a minute and try again.";
  if (err && err.code === "no_code") return "No class or family has that code. Check it with whoever gave it to you.";
  return "The code could not be looked up. Try again.";
}
