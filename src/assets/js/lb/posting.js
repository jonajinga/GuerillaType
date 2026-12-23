/* Post my runs to the boards (24 November 2026; plans/boards.md, "Post
   my runs to the boards").

   On unless turned off, like every switch since 23 November 2026
   (notes/defaults.md). The account service keeps the choice
   (workers/api/src/lb/posting.ts, an opt_outs row) and refuses every
   run from an account that turned it off, from any device. This browser
   keeps a copy, by account, so a card knows at once whether to send a
   run: nothing stored reads as on.

   The copy is set by the switch, by every ticket's answer (it says
   `posting`), and by a refusal for posting_off. A card that finds the
   copy off asks the service once a page before saying so, so a switch
   turned on on another device is heard.

   Accounts-on builds only: the callers load this after the gt-api tag
   is found. */

import { speaksNot, notText, SPEAKS_HREF } from "../social/speaks.js";

const KEY = "gt:lb-post";

/* Where the switch is, for the card's link. */
export const SWITCH_HREF = "/you/account/#post-runs";

/* The card's line when a run was not sent because the switch is off. */
export const OFF_TEXT = "Not posted: posting to the boards is off.";
export const offHtml = (esc = (s) => s) => (speaksNot()
  ? `Not posted: ${esc(notText())} <a href="${SPEAKS_HREF}" data-speaks-link>Change this</a>`
  : `${esc(OFF_TEXT)} <a href="${SWITCH_HREF}" data-post-runs-link>Turn it on</a>`);

function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    return s && typeof s === "object" ? s : null;
  } catch { return null; }
}

/* The copy for this account: true unless it says off, or the open
   profile does not speak for the account (social/speaks.js). */
export function postingOn(userId) {
  if (speaksNot()) return false;
  const s = read();
  return !(s && userId && s.u === userId && s.on === false);
}

export function rememberPosting(userId, on) {
  if (!userId) return;
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ u: userId, on: false }));
  } catch {}
}

/* The service's answer, once a page; null when it gave none. */
let asked = null;
export function checkPosting(userId) {
  if (!asked) {
    asked = import("../net/api.js")
      .then(({ apiFetch }) => apiFetch("/lb/posting", { quiet: true }))
      .then((d) => {
        if (!d || typeof d.on !== "boolean") return null;
        rememberPosting(userId, d.on);
        return d.on;
      })
      .catch(() => { asked = null; return null; });
  }
  return asked;
}

/* Is posting on for this account? The copy when it says on; when it
   says off, the service's word, or the copy if the service is silent. */
export async function postingNow(userId) {
  if (postingOn(userId)) return true;
  if (speaksNot()) return false;
  const said = await checkPosting(userId);
  return said === null ? postingOn(userId) : said;
}

/* The switch itself: GET and PUT /lb/posting. */
export async function getPosting() {
  const { apiFetch } = await import("../net/api.js");
  return apiFetch("/lb/posting", { quiet: true });
}
export async function setPosting(on) {
  const { apiFetch } = await import("../net/api.js");
  asked = null;
  return apiFetch("/lb/posting", { method: "PUT", body: JSON.stringify({ on: !!on }) });
}
