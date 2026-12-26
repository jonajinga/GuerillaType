/* /rating/: the Rating page (src/rating.njk; release 37, plans/boards.md,
   Q6 to Q10; rebuilt in release 578, plans/rating-and-competition.md,
   P1). Built only with accounts.

   - Signed in, the first group is your own rating, place and runs for
     this season (GET /rating/me), with a row for each kind of run that
     counts, seen by you alone, and whether Show my rating is on; its row
     opens Your public page, where the switch is.
   - For everyone, the season's list (GET /rating): only the people who
     have Show my rating on (it starts on), ranked by rating.
   - Signed out, nothing personal is asked for, and one line says a
     rating needs an account.

   The rules live in engine/rating.js, shared with the account service;
   every number here is the service's own. */

import { ordinal, boardName } from "../lb/boards.js";
import { placeLabel } from "../lb/place-cell.js";
import { verifiedMark } from "../lb/verified.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { mountFindField, matchIndex } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const mine = $("rating-mine");
const list = $("rating-entries");
const status = $("rating-status");
const signedOut = $("rating-signed-out");
let account = null;

const whole = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const set = (el, text) => { if (el) el.textContent = text; };
const runs = (n) => `${whole(n)} ${n === 1 ? "run" : "runs"}`;
/* "12th of 19" or "top 8%", from the service, as a line of its own. */
const sentence = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

/* A row for each kind of run that counts, after Runs that count, drawn
   again on each paint. */
function paintKinds(kinds) {
  const rows = $("rating-rows");
  if (!rows) return;
  rows.querySelectorAll("[data-rating-kind]").forEach((x) => x.remove());
  const after = $("rating-runs") && $("rating-runs").closest("li");
  let at = after;
  for (const k of Array.isArray(kinds) ? kinds : []) {
    if (!k || typeof k.name !== "string") continue;
    const li = document.createElement("li");
    li.dataset.ratingKind = String(k.id || "");
    const row = document.createElement("div");
    row.className = "glist__row";
    const label = document.createElement("span");
    label.className = "glist__label";
    label.textContent = k.name;
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = runs(k.runs);
    row.append(label, value);
    li.append(row);
    if (at) at.after(li); else rows.prepend(li);
    at = li;
  }
}

/* Your best runs, from GET /rating/me. Each is rated and was replayed by
   the server, so Verified is drawn once at the head of the list and each
   row's spoken label ends ", verified". */
function paintBest(best) {
  const box = $("rating-best");
  const ol = $("rating-best-list");
  if (!box || !ol) return;
  const rows = (Array.isArray(best) ? best : []).filter((b) => b && typeof b.board === "string");
  box.hidden = !rows.length;
  const head = $("rating-best-h");
  if (head) {
    head.querySelector(".ranked-result__verified")?.remove();
    if (rows.length) head.append(" ", verifiedMark());
  }
  ol.replaceChildren(...rows.map((b) => {
    const li = document.createElement("li");
    const row = document.createElement("div");
    row.className = "glist__row";
    const label = document.createElement("span");
    label.className = "glist__label";
    label.append(boardName(String(b.board).split("~")[0]));
    const said = document.createElement("span");
    said.className = "visually-hidden";
    said.textContent = ", verified";
    label.append(said);
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = `${(Math.round(Number(b.points) * 10) / 10).toLocaleString("en-US")} points`;
    row.append(label, value);
    li.append(row);
    return li;
  }));
}

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};

/* The season shown: this one (null), or the last, once one has closed
   (release 580). A closed season is frozen, with its places kept. */
let season = null;
let previous = null;

async function paintMine(lb) {
  const who = handle();
  if (signedOut) signedOut.hidden = !!who;
  if (mine) mine.hidden = true;
  if (!who) return;
  let d;
  try { d = await lb.getMyRating(season || undefined); } catch { return; }
  set($("rating-mine-h"), season ? "Your rating last season" : "Your rating this season");
  /* The figure large (the Apple way, family E), the place under it. */
  set($("rating-points"), whole(d.points));
  const place = $("rating-place");
  if (place) {
    place.textContent = sentence(d.placeText);
    place.hidden = !d.placeText;
  }
  set($("rating-runs"), `${whole(d.runs)} of ${whole(d.full)}`);
  paintKinds(d.kinds);
  paintBest(d.best);
  set($("rating-shown"), d.public ? "On" : "Off");
  const priv = $("rating-private");
  if (priv) priv.hidden = !!d.public;
  if (mine) mine.hidden = false;
}

/* A place on the season's list: its rank and codename, and the points. */
function boardRow(e) {
  const li = document.createElement("li");
  li.dataset.handle = e.handle;
  if (handle() && e.handle === handle()) li.classList.add("is-me");
  const row = document.createElement("div");
  row.className = "glist__row";
  const label = document.createElement("span");
  label.className = "glist__label";
  placeLabel(label, e.rank, `${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo, PROVEN));
  const value = document.createElement("span");
  value.className = "glist__value";
  value.textContent = whole(e.points);
  row.append(label, value);
  li.append(row);
  return li;
}

async function paintBoard(lb) {
  let d;
  try {
    d = await lb.getRatingBoard(season || undefined);
  } catch {
    set(status, "This did not load. Try again later.");
    return;
  }
  if (!season && d.previous) previous = d.previous;
  const seg = $("rating-season");
  if (seg) seg.hidden = !previous;
  set($("rating-board-h"), season ? "Last season" : "This season");
  list.replaceChildren(...d.entries.map(boardRow));
  if (d.entries.length) {
    status.hidden = true;
  } else {
    status.hidden = false;
    set(status, season ? "Nobody showed a rating last season." : "Nobody shows a rating this season yet.");
  }
}

async function boot() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  const lb = await import("../net/lb-api.js");
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = handle();
    account.onAccountChange(() => {
      if (handle() === who) return;
      who = handle();
      paintMine(lb);
    });
  } catch {
    account = null;
  }
  const seg = $("rating-season");
  if (seg) {
    seg.addEventListener("click", (ev) => {
      const b = ev.target instanceof Element ? ev.target.closest("[data-season]") : null;
      if (!b) return;
      const want = b.getAttribute("data-season") === "last" ? previous : null;
      if (want === season) return;
      season = want;
      for (const x of seg.querySelectorAll("[data-season]")) x.setAttribute("aria-pressed", String(x === b));
      paintMine(lb);
      paintBoard(lb);
    });
  }
  mountFindField({
    host: $("rating-find"),
    watch: list,
    mine: () => list.querySelector(".is-me"),
    find: (name) => lb.find("rating", name, { period: season || undefined }),
    draw: (d, into) => {
      const ol = document.createElement("ol");
      ol.className = "glist__rows";
      ol.setAttribute("aria-label", "Found codename and the places around it");
      const rows = d.entries.map(boardRow);
      ol.append(...rows);
      into.append(ol);
      return rows[matchIndex(d.entries, d.handle)] || null;
    },
  });
  paintMine(lb);
  paintBoard(lb);
}

/* This season and This week (plans/competing.md, release 4). The weekly
   league is the rating's week, so it is this page's second part: the
   switch shows one or the other, /rating/#week opens on the week, and
   the week's own script (pages/leagues-boot.js) is loaded when the week
   is first shown. The page's own inline script has already put the
   right part in view, so nothing moves when this runs. */
function views() {
  const seg = $("rating-view"), week = $("wl"), season = $("rating-season-view");
  if (!seg || !week || !season) return;
  let loaded = false;
  /* The information button opens the guide for the part in view. */
  const info = $("rating-info");
  const guide = info ? { href: "/guide/rating/", label: "How the rating works", weekHref: info.dataset.weekHref, weekLabel: info.dataset.weekLabel } : null;
  const show = (view, write = true) => {
    const w = view === "week";
    week.hidden = !w;
    season.hidden = w;
    if (guide) { info.setAttribute("href", w ? guide.weekHref : guide.href); info.setAttribute("aria-label", w ? guide.weekLabel : guide.label); }
    for (const b of seg.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", String((b.dataset.view === "week") === w));
    if (w && !loaded) { loaded = true; import("./leagues-boot.js"); }
    if (write) { try { history.replaceState(history.state, "", location.pathname + location.search + (w ? "#week" : "")); } catch { /* the address stays */ } }
  };
  seg.addEventListener("click", (ev) => {
    const b = ev.target instanceof Element ? ev.target.closest("[data-view]") : null;
    if (b) show(b.dataset.view);
  });
  window.addEventListener("hashchange", () => show(location.hash === "#week" ? "week" : "season", false));
  show(location.hash === "#week" ? "week" : "season", false);
}

views();
boot();
