/* Ask the guide's routes of the account API (plans/live-help.md, L1;
   workers/api/src/help/guide.ts), as functions. Every call goes through
   apiFetch in net/api.js. Only the build with accounts has the button
   that loads this.

   The question is counted under the account when signed in, and under
   the browser's random number otherwise (gt:browser, the number the
   contact form already keeps; messages/api.js). */
import { apiFetch } from "./api.js";
import { browserNumber } from "../messages/api.js";

/* { guide }: whether the guide can answer now. No cookie is sent. */
export const getPresence = () => apiFetch("/help/presence", { quiet: true, anonymous: true });

/* { found, answer, sources } for a question, with the tab's last turns. */
export const askGuide = (q, history) => apiFetch("/help/ask", {
  method: "POST",
  quiet: true,
  body: JSON.stringify({ q, history, page: location.pathname, browser: browserNumber() }),
});
