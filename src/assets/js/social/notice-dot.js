/* The dot on You (release 35; plans/boards.md, R1 and R2): a notice
   waiting in the inbox shows as a dot on the header's You button and,
   since release 125, when You's links moved into the phone menu, on
   the Menu button (it was on the You tab before); since 23 November
   2026 a phone draws it on your picture beside Menu instead
   (navigation.css), and as a count
   beside Inbox on the You page, in the phone menu and in You's panel.

   Loaded by main.js in builds with accounts, and only while the session
   cache says somebody is signed in, so a visitor sends nothing. The
   count is asked for here at most once every two minutes per tab
   (sessionStorage); social/ask-line.js asks it again once a minute
   while the page is in view, in use, and no run is on, and the Inbox page writes it as it marks the inbox
   seen (setNoticeCount). An account service from before release 35
   answers 404: then nothing shows and nothing is asked again for half
   an hour. Any other failure shows nothing.

   The owner's account (release 77): the same answer carries `desk`, the
   threads new on the desk, for the account in OWNER_ACCOUNT alone, and
   desk-row.js draws a Desk row under You with it. It is kept with the
   count, so a fresh page draws it from what this tab last heard. */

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

/* The field reports not seen yet (engine/field-report.js), which this
   browser writes itself and the account service never counts: added to
   the service's count wherever it shows. */
let local = 0;
let served = 0;
export function setLocalNotices(n) {
  local = Number(n) > 0 ? Math.floor(Number(n)) : 0;
  paintNoticeCount(served);
}

export function paintNoticeCount(n) {
  served = Number(n) > 0 ? Math.floor(Number(n)) : 0;
  const count = served + local;
  for (const dot of document.querySelectorAll("[data-notice-dot]")) {
    dot.hidden = !count;
    const owner = dot.closest("[data-you-button], [data-you-tab], [data-you-phone], [data-menu-button]");
    if (!owner) continue;
    /* The dot is drawn, so its meaning is said in the name too. */
    if (!owner.hasAttribute("data-menu-button")) owner.setAttribute("aria-label", count ? "You, new in your inbox" : "You");
    else owner.setAttribute("aria-label", count ? "Menu, new in your inbox" : "Menu");
  }
  for (const el of document.querySelectorAll("[data-notice-count]")) {
    el.textContent = count ? count.toLocaleString() + " new" : "";
    el.hidden = !count;
  }
}

/* The Desk row, for the owner (release 77): `desk` is a number for the
   owner and undefined for anyone else, which takes any row away. */
function paintDesk(desk) {
  if (!Number.isInteger(desk) && !document.querySelector("[data-desk-row]")) return;
  import("../desk-row.js").then((m) => m.paintDeskRow(Number.isInteger(desk) ? desk : null)).catch(() => {});
}

/* The Inbox page, once it has the answer. The desk's count stays as
   last heard. */
export function setNoticeCount(n, uid, desk) {
  const s = readSession();
  const who = uid || (s && s.user && s.user.id) || null;
  const before = read();
  const keep = desk !== undefined ? desk : before && before.uid === who ? before.desk : undefined;
  write({ n: Number(n) || 0, at: Date.now(), uid: who, ...(Number.isInteger(keep) ? { desk: keep } : {}) });
  paintNoticeCount(n);
}

export async function bootNoticeDot() {
  const s = readSession();
  const uid = s && s.user && s.user.id;
  if (!uid || !document.querySelector("[data-notice-dot], [data-notice-count]")) return;
  /* The field reports, from the open profile, without waiting on the
     account service. */
  try {
    const [{ getActive }, { unseenReports }] = await Promise.all([import("../profiles.js"), import("../engine/field-report.js")]);
    local = unseenReports(getActive());
  } catch { local = 0; }
  const cached = read();
  if (cached && cached.uid === uid) {
    if (cached.absent && Date.now() - cached.at < ABSENT_MS) return;
    if (!cached.absent) { paintNoticeCount(cached.n); paintDesk(cached.desk); }
    if (!cached.absent && Date.now() - cached.at < FRESH_MS) return;
  }
  try {
    const api = await import("../net/inbox-api.js");
    const r = await api.getNoticeCount();
    const desk = r && Number.isInteger(r.desk) ? r.desk : null;
    setNoticeCount(r && r.unseen, uid, desk);
    paintDesk(desk ?? undefined);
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
