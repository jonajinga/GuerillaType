/* An ask to race, wherever you are (plans/racing.md, Asking).

   When somebody asks you to race now, the notice reaches the Inbox, as
   it always has. This puts the same sentence before you as one line at
   the top of the page you are on, with Join and Not now, so that the
   one who asked is not left waiting for you to look in the Inbox.

   WHEN IT SHOWS. Signed in, in your own place (never a child's), with
   Tell me when someone asks me to race on, which it is from the start.
   Never during a run: body[data-running] (util/run-state.js) holds it
   back, and it shows when the run ends if the ask is still fresh. One
   line at a time. Not now is remembered for an hour for that person,
   whose asks then reach the Inbox alone; and a line from one person is
   shown once in ten minutes at most, whatever was answered.

   HOW IT HEARS. It asks the Inbox's count (GET /inbox/count, which the
   dot on You asks for already) every half minute while the page is in
   view and no run is on, and reads the Inbox only when the count has
   risen. Nothing is asked while you type, in a tab out of view, or
   signed out.

   A SCREEN READER hears the line politely, once, when it comes: the
   place for it is on the page from the start, as a status, and nothing
   takes the focus.

   The Race page and the page of open duels show an ask in their own
   list (social/online-now.js), and the Inbox is where it lies, so the
   line stays off those three. */

import { readSession } from "../auth/session.js";
import { childsPlace } from "../room.js";

const EVERY_MS = 30_000;
const FRESH_MS = 2 * 60_000;
export const NOT_NOW_MS = 60 * 60_000;
export const ONCE_MS = 10 * 60_000;
const CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const KEY = "gt:ask-line";
const OWN_PAGES = new Set(["race", "open-duel", "you-inbox"]);

const readKept = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
const keep = (who, until) => {
  const now = Date.now(), all = readKept();
  for (const k of Object.keys(all)) if (!(all[k] > now)) delete all[k];
  all[who] = Math.max(all[who] || 0, until);
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* a line may then show again */ }
};
const quiet = (who) => readKept()[who] > Date.now();

/* The newest ask to race that is unseen, fresh, and not from a person
   whose line is being held back. */
export function freshAsk(notices, now = Date.now(), held = quiet) {
  return (Array.isArray(notices) ? notices : [])
    .filter((x) => x && x.kind === "live_duel" && !x.seen && typeof x.liveDuel === "string" && CODE.test(x.liveDuel) && typeof x.from === "string" && x.from && now - Date.parse(x.at) < FRESH_MS && !held(x.from))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0] || null;
}

export async function bootAskLine() {
  const s = readSession();
  const uid = s && s.user && s.user.id;
  const main = document.getElementById("main");
  if (!uid || !main || childsPlace() || OWN_PAGES.has(document.body.dataset.page)) return;
  try { const p = ((await import("../profiles.js")).getActive() || {}).preferences || {}; if (p.raceAskLine === false) return; } catch { return; }

  const box = document.createElement("div");
  box.className = "ask-line";
  box.setAttribute("role", "status");
  box.setAttribute("aria-live", "polite");
  box.hidden = true;
  main.prepend(box);

  const running = () => document.body.hasAttribute("data-running");
  let waiting = null, shown = null, gone = 0, last = -1;
  const clear = () => { clearTimeout(gone); shown = null; box.replaceChildren(); box.hidden = true; };
  function show(ask) {
    if (shown || quiet(ask.from)) return;
    const left = FRESH_MS - (Date.now() - Date.parse(ask.at));
    if (!(left > 0)) return;
    if (running()) { waiting = ask; return; }
    waiting = null; shown = ask;
    keep(ask.from, Date.now() + ONCE_MS);
    const line = document.createElement("p");
    line.className = "ask-line__say";
    line.textContent = `${ask.from} asks you to race now.`;
    const join = document.createElement("a");
    join.className = "btn btn--primary";
    join.textContent = "Join";
    join.href = `/practice/?live=${encodeURIComponent(ask.liveDuel)}`;
    const no = document.createElement("button");
    no.type = "button";
    no.className = "btn";
    no.textContent = "Not now";
    no.addEventListener("click", () => { keep(ask.from, Date.now() + NOT_NOW_MS); clear(); import("../net/live-api.js").then((m) => (m.declineRace ? m.declineRace(ask.liveDuel) : null)).catch(() => {}); });
    const acts = document.createElement("div");
    acts.className = "ask-line__acts";
    acts.append(join, no);
    box.replaceChildren(line, acts);
    box.hidden = false;
    gone = setTimeout(clear, left);
  }

  async function look() {
    if (document.hidden || running() || shown) return;
    let n = -1;
    try {
      const api = await import("../net/inbox-api.js");
      const c = await api.getNoticeCount();
      n = Number(c && c.unseen);
      if (!Number.isFinite(n)) return;
      import("./notice-dot.js").then((m) => m.setNoticeCount(n, uid, c && Number.isInteger(c.desk) ? c.desk : undefined)).catch(() => {});
      const rose = last >= 0 ? n > last : n > 0;
      last = n;
      if (!rose) return;
      const r = await api.getInbox();
      const ask = freshAsk(r && r.notices);
      if (ask) show(ask);
    } catch { /* nothing shows */ }
  }

  /* A run ends: an ask that came during it shows now, if it is fresh; the count is asked for once, since none was asked during the run. */
  new MutationObserver(() => { if (running()) return; if (waiting) { const a = waiting; waiting = null; show(a); } else look(); }).observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  let timer = 0;
  const start = () => { clearInterval(timer); look(); timer = setInterval(look, EVERY_MS); };
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : start()));
  if (!document.hidden) start();
}
