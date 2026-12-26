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

   HOW IT HEARS. Each asking is a call to the service, and those are
   counted by the day, so it asks sparingly. It asks the Inbox's count
   (GET /inbox/count, which the dot on You asks for at most once every
   two minutes) once a minute, and only in a tab in view where a key or
   a pointer has moved in the last five minutes; at once when the tab
   comes back into view; and once when a run ends, if a minute has
   passed. The count's answer carries the newest fresh ask with it
   (?ask=1), so the Inbox itself is never read for this. Nothing is
   asked during a run, in a tab out of view, on a page that holds a
   socket for a room or a race, or signed out. An ask stands for 90
   seconds, so that a person who is there sees it in time.

   A SCREEN READER hears the line politely, once, when it comes: the
   place for it is on the page from the start, as a status, and nothing
   takes the focus.

   The Race page and the page of open duels show an ask in their own
   list (social/online-now.js), and the Inbox is where it lies, so the
   line stays off those three. */

import { readSession } from "../auth/session.js";
import { childsPlace } from "../room.js";

const EVERY_MS = 60_000;
/* A person who has not touched a key or a pointer for this long is not asked for. */
const HERE_MS = 5 * 60_000;
/* The least time between two askings, when a tab comes back into view again and again. */
const FLOOR_MS = 10_000;
export const FRESH_MS = 90_000;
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
  /* A page with a socket for a room or a race is in that room, and asks nothing. */
  if (!uid || !main || childsPlace() || OWN_PAGES.has(document.body.dataset.page) || /[?&](live|room|watch)=/.test(location.search)) return;
  try { const p = ((await import("../profiles.js")).getActive() || {}).preferences || {}; if (p.raceAskLine === false) return; } catch { return; }

  const box = document.createElement("div");
  box.className = "ask-line";
  box.setAttribute("role", "status");
  box.setAttribute("aria-live", "polite");
  box.hidden = true;
  main.prepend(box);

  const running = () => document.body.hasAttribute("data-running");
  let waiting = null, shown = null, gone = 0;
  /* The line goes. During a run it only goes out of sight and keeps its
     room, so that the text being typed does not move; the room is given
     back when the run ends. */
  let empty = false;
  const clear = () => {
    clearTimeout(gone); shown = null;
    if (running() && !box.hidden) { box.style.visibility = "hidden"; box.setAttribute("aria-hidden", "true"); empty = true; return; }
    empty = false; box.style.visibility = ""; box.removeAttribute("aria-hidden"); box.replaceChildren(); box.hidden = true;
  };
  function show(ask) {
    if (shown || quiet(ask.from)) return;
    const left = FRESH_MS - (Date.now() - Date.parse(ask.at));
    if (!(left > 0)) return;
    if (running()) { waiting = ask; return; }
    if (empty) clear();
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

  let touched = Date.now(), asked = 0;
  const touch = () => { touched = Date.now(); };
  for (const t of ["keydown", "pointerdown", "pointermove"]) window.addEventListener(t, touch, { passive: true, capture: true });
  async function look(back = false) {
    const now = Date.now();
    if (document.hidden || running() || shown || now - touched > HERE_MS || now - asked < (back ? FLOOR_MS : EVERY_MS - 2000)) return;
    asked = now;
    try {
      const api = await import("../net/inbox-api.js");
      const c = await api.getNoticeCountAndAsk();
      const n = Number(c && c.unseen);
      if (Number.isFinite(n)) import("./notice-dot.js").then((m) => m.setNoticeCount(n, uid, c && Number.isInteger(c.desk) ? c.desk : undefined)).catch(() => {});
      /* The count's own answer carries the newest fresh ask, so the inbox
         is not read, and a second ask from one person is not missed. */
      const ask = freshAsk(c && c.ask ? [{ kind: "live_duel", seen: false, ...c.ask }] : []);
      if (ask) show(ask);
    } catch { /* nothing shows */ }
  }

  /* A run ends: an ask that came during it shows now, if it is fresh; the count is asked for once, since none was asked during the run. */
  new MutationObserver(() => { if (running()) return; if (empty) clear(); if (waiting) { const a = waiting; waiting = null; show(a); } else look(); }).observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  let timer = 0;
  const start = (back) => { clearInterval(timer); look(back); timer = setInterval(look, EVERY_MS); };
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : start(true)));
  if (!document.hidden) start(true);
}
