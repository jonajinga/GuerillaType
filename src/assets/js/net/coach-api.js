/* The coach's route of the account API (plans/coach.md, section 5;
   workers/api/src/coach/ask.ts), as a function. The call goes through
   apiFetch in net/api.js. Only the build with accounts loads this.

   The question is counted under the account when signed in, and under
   the browser's random number otherwise (gt:browser, the number Ask the
   guide and the contact form keep; messages/api.js). */
import { apiFetch } from "./api.js";
import { browserNumber } from "../messages/api.js";

/* { found, answer, practice, sources } for a question, with the tab's last
   turns and the summary the person has seen (engine/coach/ask.js). */
export const askCoach = (q, history, summary) => apiFetch("/coach/ask", {
  method: "POST",
  quiet: true,
  body: JSON.stringify({ q, history, summary, browser: browserNumber() }),
});
