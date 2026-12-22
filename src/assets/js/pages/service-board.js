/* /leaderboards/service/: Service, the effort board (src/leaderboards-
   service.njk; engine/service.js; release 311, rebuilt with Today in
   December 2026). Built only with accounts.

   - Your card, from the profile (profile.service, profile.serviceLast),
     so it shows signed out too: your last run's points and breakdown in
     plain words, your week, and the next milestone with its bar. Signed
     in, your place on the board beside them.
   - The board (GET /service?window=): the top 100 by service points, a
     place, a generated handle, the points and the time typed, under a
     caption that says the window, when it resets and how many typists.
     Signed out the request goes without a cookie: the public board.
   - Today, This week, Last week or All time; the address carries the
     window (week is the default, no parameter).
   - An account service that does not know Service answers 404, and one
     that does not know Today answers 400: one line says so.

   Every number on the board is the service's own; every number of your
   card is your profile's. */

import { totalsOf, nextMilestone, breakdownText, pointsText, typedText, SERVICE_WINDOWS, SERVICE_WINDOW_NAMES } from "../engine/service.js";
import { nextText } from "../stats/service-view.js";
import { getActive } from "../profiles.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { ordinal } from "../lb/game-post.js";
import { leftShort } from "../lb/reset-text.js";
import { mountFindField, matchIndex } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  seg: $("svc-win"), big: $("svc-big"), place: $("svc-place"), last: $("svc-last"), next: $("svc-next"),
  status: $("svc-status"), board: $("svc-board"), heading: $("svc-heading"), caption: $("svc-caption"), rows: $("svc-rows"), empty: $("svc-empty"),
};
let win = (() => { const w = new URLSearchParams(location.search).get("window"); return SERVICE_WINDOWS.includes(w) ? w : "week"; })();
let account = null;
let seq = 0;
/* This week's place: undefined until the service has said, null when
   signed in and not on the board. The day's answer, for its own line. */
let weekMe;
let weekTotal = 0;
let dayData = null;

const signedIn = () => !!(account && account.getAccount());
const num = (v) => Math.round(Number(v) || 0).toLocaleString("en-US");
function say(text) { el.status.textContent = text || ""; el.status.hidden = !text; }
const dd = (cls, text) => { const e = document.createElement("dd"); if (cls) e.className = cls; e.textContent = text; return e; };

/* Your card, from the profile. */
function paintMine() {
  const p = getActive();
  const t = totalsOf(p);
  const last = p && p.serviceLast;
  el.big.textContent = last && last.points > 0 ? `+${num(last.points)}` : "0";
  if (last && !last.why) {
    const list = document.createElement("dl");
    list.className = "svc__rows";
    const row = (term, value) => { const dt = document.createElement("dt"); dt.textContent = term; list.append(dt, dd("", value)); };
    row("time typing", `+${num(last.time)}`);
    if (last.off > 0) row(`accuracy, ${num(last.acc)}%`, `\u2212${num(last.off)}`);
    el.last.replaceChildren(list);
  } else {
    const note = document.createElement("p");
    note.className = "svc__none";
    note.textContent = last ? breakdownText(last) : "Type anything, and your last run's points show here.";
    el.last.replaceChildren(note);
  }
  const m = nextMilestone(t.week.pts);
  const text = el.next.querySelector("[data-svc-next]");
  if (text) text.textContent = nextText(t.week.pts);
  el.next.style.setProperty("--goal-share", String(m.pct / 100));
  el.next.toggleAttribute("data-met", m.capped);

  const parts = [];
  const dm = win === "day" && dayData && dayData.mine;
  if (dm) parts.push(`Today: ${pointsText(dm.points)}${dayData.me ? `, ${ordinal(dayData.me.rank)} of ${num(dayData.total)}` : ""}.`);
  parts.push(`This week: ${pointsText(t.week.pts)}${signedIn() && weekMe ? `, ${ordinal(weekMe.rank)} of ${num(weekTotal)}` : ""}.`);
  if (!signedIn()) parts.push("Signed in, your points go on the board too.");
  else if (weekMe === null) parts.push("A run with a point on it puts you on the board.");
  el.place.textContent = parts.join(" ");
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
function captionText(data) {
  const name = SERVICE_WINDOW_NAMES[win];
  const left = leftShort(Date.parse(data.resetsAt) - Date.parse(data.now));
  const when = win === "day" ? "resets 00:00 UTC" : win === "week" ? "resets Monday 00:00 UTC" : "";
  let out = name;
  if (when && data.resetsAt) out += ` \u00b7 ${when}${left ? `, in ${left}` : ""}`;
  const n = Number(data.total) || 0;
  if (n > 0) out += ` \u00b7 ${num(n)} ${n === 1 ? "typist" : "typists"}`;
  return out;
}
/* A place on the board; `mine` marks your own. */
function boardRow(e, mine) {
  const tr = document.createElement("tr");
  tr.dataset.handle = e.handle;
  const who = cell("lb__who", codenameBits(e.handle, e.rankNo, PROVEN));
  if (mine) {
    tr.className = "is-me";
    tr.setAttribute("aria-current", "true");
    const you = document.createElement("span");
    you.className = "lb__you";
    you.textContent = " (you)";
    who.append(you);
  }
  /* On a phone the time typed goes under the codename, in place of its
     own column (owner, December 16, 2026), so the row fits the screen. */
  const sub = document.createElement("span");
  sub.className = "svc__sub";
  sub.textContent = `${typedText(e.ms)} typed`;
  who.append(sub);
  tr.append(
    cell("lb__rank", ordinal(e.rank)),
    who,
    cell("lb__num lb__wpm", num(e.points)),
    cell("lb__num", typedText(e.ms)),
  );
  return tr;
}
function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  el.rows.replaceChildren(...entries.map((e) => boardRow(e, !!(data.me && e.rank === data.me.rank))));
  el.empty.textContent = win === "all" ? "Nobody is on this board yet." : win === "last" ? "Nobody was on last week's board." : win === "day" ? "Nobody is on today's board yet. Be the first." : "Nobody is on this week's board yet. Be the first.";
  el.empty.hidden = entries.length > 0;
  el.board.hidden = false;
  el.heading.textContent = SERVICE_WINDOW_NAMES[win];
  el.caption.textContent = captionText(data);
  if (win === "week") { weekMe = data.me || null; weekTotal = Number(data.total) || 0; }
  dayData = win === "day" ? data : null;
}

/* Signed in on another window first: this week's place is still wanted
   for the card, so ask for it once, quietly. */
async function learnWeek(api, mine) {
  if (weekMe !== undefined || !signedIn() || win === "week") return;
  try {
    const w = await api.getServiceBoard("week", { anonymous: false });
    if (mine !== seq || weekMe !== undefined) return;
    weekMe = (w && w.me) || null;
    weekTotal = Number(w && w.total) || 0;
  } catch {}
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
    await learnWeek(api, mine);
    if (mine === seq) paintMine();
  } catch (err) {
    if (mine !== seq) return;
    el.board.hidden = true;
    dayData = null;
    say(err && err.status === 404
      ? "The Service board is not open yet. Your points are kept, and go on it when it opens."
      : err && err.status === 400 && win === "day"
        ? "Today's board is not open yet. Your points are kept."
        : err && err.offline
          ? "The board could not be reached. Check the connection and try again."
          : err && err.code === "rate_limited"
            ? "Too many requests just now. Wait a minute and try again."
            : "The board could not be loaded. Try again in a minute.");
    paintMine();
  }
}

/* Find a codename (lb/find-field.js). */
function mountFind() {
  mountFindField({
    host: $("svc-find"),
    watch: el.rows,
    mine: () => el.rows.querySelector("tr.is-me"),
    find: async (name) => {
      const api = await import("../net/lb-api.js");
      return api.find("service", name, { period: win, anonymous: !signedIn() });
    },
    draw: (d, into) => {
      const table = document.createElement("table");
      table.className = "lb__table";
      const cap = document.createElement("caption");
      cap.className = "visually-hidden";
      cap.textContent = "Found codename and the places around it";
      const head = $("svc-table").querySelector("thead").cloneNode(true);
      const body = document.createElement("tbody");
      const rows = d.entries.map((e) => boardRow(e, !!(account && account.getAccount() && e.handle === account.getAccount().user.handle)));
      body.append(...rows);
      table.append(cap, head, body);
      into.append(table);
      return rows[matchIndex(d.entries, d.handle)] || null;
    },
  });
}

async function boot() {
  mountFind();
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
