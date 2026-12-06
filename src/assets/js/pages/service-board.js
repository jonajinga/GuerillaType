/* /leaderboards/service/: Service, the effort board (src/leaderboards-
   service.njk; engine/service.js; release 311). Built only with accounts.

   - Your week, from the profile (profile.service), so it shows signed
     out too: your service points this week, your last run's breakdown in
     plain words, and the next milestone with its bar. Signed in, your
     place on the board beside them.
   - The board (GET /service?window=): the top 100 by service points, a
     place, a generated handle, the points and the time typed. Signed out
     the request goes without a cookie: the public board.
   - This week, Last week or All time; the address carries the window.
   - An account service that does not know Service answers 404: one line
     says the board is not open yet.

   Every number on the board is the service's own; every number of your
   week is your profile's. */

import { totalsOf, nextMilestone, breakdownText, pointsText, typedText, SERVICE_WINDOWS, SERVICE_WINDOW_NAMES } from "../engine/service.js";
import { nextText } from "../stats/service-view.js";
import { getActive } from "../profiles.js";
import { codenameBits } from "../social/rank-tag.js";
import { ordinal } from "../lb/game-post.js";

const $ = (id) => document.getElementById(id);
const el = {
  seg: $("svc-win"), big: $("svc-big"), place: $("svc-place"), last: $("svc-last"), next: $("svc-next"),
  status: $("svc-status"), board: $("svc-board"), heading: $("svc-heading"), rows: $("svc-rows"), empty: $("svc-empty"),
};
let win = (() => { const w = new URLSearchParams(location.search).get("window"); return SERVICE_WINDOWS.includes(w) ? w : "week"; })();
let account = null;
let seq = 0;
let me = null;

const signedIn = () => !!(account && account.getAccount());
function say(text) { el.status.textContent = text || ""; el.status.hidden = !text; }

/* Your week, from the profile. */
function paintMine() {
  const p = getActive();
  const t = totalsOf(p);
  el.big.textContent = pointsText(t.week.pts);
  const last = p && p.serviceLast;
  el.last.textContent = last ? `Your last run: ${breakdownText(last)}` : "Type anything, and your last run's points show here.";
  const m = nextMilestone(t.week.pts);
  const text = el.next.querySelector("[data-svc-next]");
  if (text) text.textContent = nextText(t.week.pts);
  el.next.style.setProperty("--goal-share", String(m.pct / 100));
  el.next.toggleAttribute("data-met", m.capped);
  if (!signedIn()) el.place.textContent = "Signed in, your points go on the board too.";
  else if (me && win === "week") el.place.textContent = `${ordinal(me.rank)} on the board this week, with ${typedText(me.ms)} typed.`;
  else if (win === "week") el.place.textContent = "Not on this week's board yet. A run with a point on it puts you there.";
  else el.place.textContent = "";
}

function paintSeg() {
  for (const b of el.seg.querySelectorAll("[data-win]")) b.setAttribute("aria-pressed", String(b.dataset.win === win));
  el.heading.textContent = SERVICE_WINDOW_NAMES[win];
  try { history.replaceState(history.state, "", `${location.pathname}${win !== "week" ? `?window=${win}` : ""}`); } catch {}
}

function cell(cls, ...content) {
  const td = document.createElement("td");
  td.className = cls;
  td.append(...content);
  return td;
}
function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  el.rows.replaceChildren(...entries.map((e) => {
    const tr = document.createElement("tr");
    if (data.me && e.rank === data.me.rank) tr.className = "is-me";
    tr.append(
      cell("lb__rank", ordinal(e.rank)),
      cell("lb__who", codenameBits(e.handle, e.rankNo)),
      cell("lb__num lb__wpm", Math.round(Number(e.points) || 0).toLocaleString("en-US")),
      cell("lb__num", typedText(e.ms)),
    );
    return tr;
  }));
  el.empty.textContent = win === "all" ? "Nobody is on this board yet." : win === "last" ? "Nobody was on last week's board." : "Nobody is on this week's board yet. Be the first.";
  el.empty.hidden = entries.length > 0;
  el.board.hidden = false;
  const n = Number(data.total) || 0;
  el.heading.textContent = `${SERVICE_WINDOW_NAMES[win]}${n ? `, ${n.toLocaleString("en-US")} ${n === 1 ? "typist" : "typists"}` : ""}`;
  if (win === "week") me = data.me || null;
}

async function load() {
  const mine = ++seq;
  paintSeg();
  paintMine();
  if (!document.querySelector('meta[name="gt-api"]')) return;
  say("Loading the board…");
  try {
    const api = await import("../net/service-api.js");
    const data = await api.getServiceBoard(win, { anonymous: !signedIn() });
    if (mine !== seq) return;
    say("");
    render(data || {});
    paintMine();
  } catch (err) {
    if (mine !== seq) return;
    el.board.hidden = true;
    say(err && err.status === 404
      ? "The Service board is not open yet. Your points are kept, and go on it when it opens."
      : err && err.offline
        ? "The board could not be reached. Check the connection and try again."
        : err && err.code === "rate_limited"
          ? "Too many requests just now. Wait a minute and try again."
          : "The board could not be loaded. Try again in a minute.");
  }
}

async function boot() {
  el.seg.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-win]");
    if (!b || !SERVICE_WINDOWS.includes(b.dataset.win) || b.dataset.win === win) return;
    win = b.dataset.win;
    load();
  });
  window.addEventListener("gt:profiles-saved", paintMine);
  if (document.querySelector('meta[name="gt-api"]')) {
    try {
      account = await import("../account.js");
      await account.bootAccount();
    } catch { account = null; }
  }
  load();
}

boot();
