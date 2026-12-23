/* When a summary of somebody's typing goes to the account service: a
   member's week for their camps, a pupil's for a class, a member's for a
   family (plans/groups.md, "Cost").

   A run asks for one with soon(). It goes FIRST_MS after the last run,
   and then at most once in GAP_MS, however many runs come between, since
   each says the whole of the week and not the run. What is still owed
   goes when the page is closed or put away; a page that only leads to
   another page of the site leaves it to that page, or every lesson in a
   row would send one. What is owed and when each last went are kept in
   this browser, for each profile (KEY), so a tab that was closed too fast
   sends it on the next visit.

   A sender is { name, load, send }: load() fetches what sending needs, as
   soon as something is owed, because a page being closed can fetch
   nothing more; send(keepalive) sends and resolves when it is received.
   `now: true` sends without waiting for the gap (the work that was set is
   done, which a teacher waits to see). */
import { getActiveId } from "../profiles.js";

export const KEY = "tt:owed";
export const FIRST_MS = 4_000;
export const GAP_MS = 5 * 60_000;
/* Between two sends of a page that is only put aside and taken up again. */
export const ASIDE_MS = 60_000;

const senders = new Map(), timers = new Map(), busy = new Map();
let wired = false, inside = false;

/* { "<name>|<profile>": { owed: ms or 0, sent: ms or 0 } } */
function read() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
function write(name, part, who = getActiveId()) {
  try {
    const all = read(), id = `${name}|${who}`;
    all[id] = { owed: 0, sent: 0, ...all[id], ...part };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* no storage: this page still sends on its own timer */ }
}
const mark = (name, who = getActiveId()) => ({ owed: 0, sent: 0, ...read()[`${name}|${who}`] });

/* How long to wait for the next send, from when the last one went. A
   clock set back never makes anyone wait longer than one gap. */
export const waitFor = (sent, now) => Math.max(FIRST_MS, Math.min(GAP_MS, (Number(sent) || 0) + GAP_MS - now));

function start(name, ms) {
  clearTimeout(timers.get(name));
  timers.set(name, setTimeout(() => go(name), ms));
}

/* Sends what is owed. A failure leaves it owed for the next run or visit. */
function go(name, keepalive = false) {
  const s = senders.get(name);
  clearTimeout(timers.get(name));
  timers.delete(name);
  if (!s || busy.get(name)) return busy.get(name) || Promise.resolve(false);
  /* Another profile may be open by the time the answer is here. */
  const who = getActiveId(), owed = mark(name, who).owed;
  if (!owed) return Promise.resolve(false);
  const p = Promise.resolve().then(() => s.send(keepalive)).then(() => {
    /* A run that ended while this was on its way is still owed. */
    const later = mark(name, who).owed > owed;
    write(name, { sent: Date.now(), ...(later ? {} : { owed: 0 }) }, who);
    if (later) start(name, GAP_MS);
    return true;
  }, () => false).finally(() => busy.delete(name));
  busy.set(name, p);
  return p;
}

function wire() {
  if (wired) return;
  wired = true;
  /* Whether the page is left for another of the site's own. */
  try {
    self.navigation.addEventListener("navigate", (e) => { inside = !e.hashChange && !e.downloadRequest && new URL(e.destination.url).origin === location.origin; });
    self.navigation.addEventListener("navigateerror", () => { inside = false; });
  } catch { /* an older browser: every page left sends what is owed */ }
  addEventListener("pagehide", () => { if (!inside) for (const n of senders.keys()) go(n, true); });
  addEventListener("pageshow", () => { inside = false; });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden" || inside) return;
    for (const n of senders.keys()) if (Date.now() - mark(n).sent > ASIDE_MS) go(n, true);
  });
}

/* Says what can be sent from this page, and takes up what an earlier page
   left owed. */
export function sender(s) {
  senders.set(s.name, s);
  wire();
  const m = mark(s.name);
  if (m.owed) { Promise.resolve(s.load && s.load()).catch(() => {}); start(s.name, waitFor(m.sent, Date.now())); }
}

/* A run was recorded: its summary is owed. */
export function soon(name, { now = false } = {}) {
  const s = senders.get(name);
  if (!s) return;
  Promise.resolve(s.load && s.load()).catch(() => {});
  write(name, { owed: Math.max(Date.now(), mark(name).owed + 1) });
  start(name, now ? 0 : waitFor(mark(name).sent, Date.now()));
}
/* It has just gone some other way (a page that sends when it opens). The
   next run still goes soon: a pupil who has just joined types their first
   run then, and the teacher waits to see it. */
export const wentNow = (name) => { clearTimeout(timers.get(name)); timers.delete(name); write(name, { owed: 0 }); };
