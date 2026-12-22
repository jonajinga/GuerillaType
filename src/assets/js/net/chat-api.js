/* Talk with the founder's routes of the account API (plans/live-help.md,
   L2; workers/api/src/chat/routes.ts), as functions, through apiFetch
   in net/api.js. Only the build with accounts has the panel that loads
   this.

   A conversation belongs to the account when signed in, and otherwise to
   the browser's random number (gt:browser, the number the contact form
   already keeps; messages/api.js). On a socket that number travels as
   the first message, never in the address. */
import { apiFetch } from "./api.js";
import { browserNumber } from "../messages/api.js";

/* { id }: a conversation, while the founder is here. `guide` is the
   guide's turns the visitor chose to bring. */
export const startChat = (body, guide) => apiFetch("/help/chat/start", {
  method: "POST",
  quiet: true,
  body: JSON.stringify({ body, page: location.pathname, guide: guide || [], browser: browserNumber() }),
});

/* { ok }: the conversation deleted, for good. */
export const deleteChat = (id) => apiFetch("/help/chat/delete", {
  method: "POST",
  quiet: true,
  body: JSON.stringify({ id, browser: browserNumber() }),
});

/* The socket's address: the hub to watch, or a conversation's room. */
export function chatSocketUrl(id) {
  const meta = document.querySelector('meta[name="gt-api"]');
  const base = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws");
  return base + "/help/chat" + (id ? `?c=${encodeURIComponent(id)}` : "");
}

export { browserNumber };
