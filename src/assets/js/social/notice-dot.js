/* The dot on You (release 35; plans/boards.md, R1 and R2): a notice
   waiting in the inbox shows as a dot on the You tab and on the
   header's You button, and as a count beside Inbox on the You page and
   in You's panel.

   Loaded by main.js in builds with accounts, and only while the session
   cache says somebody is signed in, so a visitor sends nothing. The
   count is asked for at most once every two minutes per tab
   (sessionStorage), and the Inbox page writes it as it marks the inbox
   seen (setNoticeCount). An account service from before release 35
   answers 404: then nothing shows and nothing is asked again for half
   an hour. Any other failure shows nothing. */

import { readSession } from "../auth/session.js";
import { setInGroup } from "./in-group.js";

const KEY = "gt:notice-count";
const FRESH_MS = 2 * 60 * 1000;
const ABSENT_MS = 30 * 60 * 1000;
export const NOTICE_EVENT = "gt:notices";

function read() {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { return null; }
}
function write(v) {
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

export function paintNoticeCount(n) {
  const count = Number(n) > 0 ? Math.floor(Number(n)) : 0;
  for (const dot of document.querySelectorAll("[data-notice-dot]")) {
    dot.hidden = !count;
    const owner = dot.closest("[data-you-button], [data-you-tab]");
    if (!owner) continue;
    /* The dot is drawn, so its meaning is said in the name too. */
    if (owner.hasAttribute("data-you-button")) owner.setAttribute("aria-label", count ? "You, new in your inbox" : "You");
    else if (count) owner.setAttribute("aria-label", "You, new in your inbox");
    else owner.removeAttribute("aria-label");
  }
  for (const el of document.querySelectorAll("[data-notice-count]")) {
    el.textContent = count ? count.toLocaleString() + " new" : "";
    el.hidden = !count;
  }
}

/* The Inbox page, once it has the answer. */
export function setNoticeCount(n, uid) {
  const s = readSession();
  write({ n: Number(n) || 0, at: Date.now(), uid: uid || (s && s.user && s.user.id) || null });
  paintNoticeCount(n);
}

export async function bootNoticeDot() {
  const s = readSession();
  const uid = s && s.user && s.user.id;
  if (!uid || !document.querySelector("[data-notice-dot], [data-notice-count]")) return;
  const cached = read();
  if (cached && cached.uid === uid) {
    if (cached.absent && Date.now() - cached.at < ABSENT_MS) return;
    if (!cached.absent) paintNoticeCount(cached.n);
    if (!cached.absent && Date.now() - cached.at < FRESH_MS) return;
  }
  try {
    const api = await import("../net/inbox-api.js");
    const r = await api.getNoticeCount();
    setNoticeCount(r && r.unseen, uid);
    /* How many groups you are in (release 41e), for the Group race row.
       An account service from before it says nothing, and what this
       browser knew stays. */
    if (r && typeof r.groups === "number") setInGroup(uid, r.groups);
  } catch (e) {
    if (e && e.status === 404) write({ absent: true, at: Date.now(), uid });
    paintNoticeCount(0);
  }
}

window.addEventListener(NOTICE_EVENT, (e) => paintNoticeCount(e.detail));
