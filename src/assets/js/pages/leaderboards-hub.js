/* /leaderboards/ with no board in the address: the hub (release 81;
   plans/boards.md, "Release 81, the leaderboards hub").

   Every board is already in the markup, in its group, in English, with
   a placeholder where its figures go (src/leaderboards.njk). This
   script points the rows at the language chosen, asks for every figure
   at once, and writes them into the room held for them, so nothing
   moves when they arrive.

   - The language: the one chosen last on this device, in the hub's own
     control or in a board's Filters (tt:lb-lang, which the Ranked runs
     page reads too); before any choice, the language of the person's
     word list setting when it has boards; else English. Choosing one
     here remembers it. Only the boards that have languages change; the
     footnote then says which stay English.
   - One request, GET /lb/hub?lang=. Signed out it goes without
     credentials: the public answer, the same for everyone and cached
     for a minute, as a board's is (the privacy page, "Looking at the
     boards"). Signed in it carries the session, for your own place and
     the people you blocked.
   - A figure is the service's or nothing. A board nobody has typed in
     its period says so ("No runs yet this week. Be the first."), and
     the press on it opens the board, whose Play starts a run. An older
     service, which does not know the hub (404), leaves each row its
     name, and nothing says anything is wrong. Any other failure leaves
     the names too, with one line saying what happened.
   - Nothing on the page is anyone's words: a leader is a generated
     handle and a speed, or, on Time typed and Skill (release 88), the
     time typed or the skill XP. */

import { RANKED_LANGS } from "../engine/ranked.js";
import { codenameNode } from "../social/rank-tag.js";
import { ordinal, noRunsText, hubBoardFor, hubName } from "../lb/boards.js";
import { fillDisc } from "../social/person.js";
import { myPicture } from "../social/my-picture.js";
import { timeText, xpText } from "../engine/time-skill.js";
import { getActive } from "../profiles.js";
import { hubLines, tick, clockText, nextReset } from "../lb/countdown.js";
import { starredBoards } from "../lb/stars.js";
import { icon } from "../util/icons.js";
import { boardName, isBoard } from "../lb/boards.js";
import { boardSpec } from "../engine/ranked.js";
import { speedUnit, preciseText } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const LANG_KEY = "tt:lb-lang";
const UNIT = speedUnit();
const pick = $("lb-hub-lang");
const english = $("lb-hub-english");
const status = $("lb-status");
const rows = [...document.querySelectorAll("[data-hub-test]")].map((a) => ({
  a,
  test: a.dataset.hubTest,
  lead: a.querySelector("[data-hub-lead]"),
  figs: a.querySelector("[data-hub-figs]"),
  count: a.querySelector("[data-hub-count]"),
  me: a.querySelector("[data-hub-me]"),
}));

const isLang = (l) => l === "en" || RANKED_LANGS.includes(l);

/* The language the hub opens in. */
function startLang() {
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (isLang(s)) return s;
  } catch {}
  try {
    const p = getActive();
    const l = String((p && p.settings && p.settings.language) || "").split("-")[0];
    if (isLang(l)) return l;
  } catch {}
  return "en";
}

let lang = startLang();
let account = null;
let seq = 0;

const signedIn = () => !!(account && account.getAccount());

function say(text) {
  status.textContent = text || "";
  status.hidden = !text;
}

function placeholder(short) {
  const s = document.createElement("span");
  s.className = short ? "lb-hub__ph lb-hub__ph--short" : "lb-hub__ph";
  s.setAttribute("aria-hidden", "true");
  return s;
}

function span(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}

/* Each row to its board in the language chosen; the footnote's second
   sentence only with another language than English. */
function paintLanguage() {
  if (pick) pick.value = lang;
  if (english) english.hidden = lang === "en";
  for (const r of rows) r.a.setAttribute("href", `/leaderboards/?board=${encodeURIComponent(hubBoardFor(r.test, lang))}`);
}

/* While the figures are on their way: the placeholders, in the room
   the figures will take. */
function waiting() {
  for (const r of rows) {
    r.lead.hidden = false;
    r.figs.hidden = false;
    r.lead.replaceChildren(placeholder(false));
    r.count.replaceChildren(placeholder(true));
    r.me.textContent = "";
  }
}

/* No figures to show: each row its name alone. */
function namesOnly() {
  for (const r of rows) {
    r.lead.replaceChildren();
    r.count.replaceChildren();
    r.me.textContent = "";
    r.lead.hidden = true;
    r.figs.hidden = true;
  }
}

/* A leader's figure: a speed in the reader's unit, the time typed, or
   the skill XP (release 88). */
const figure = (l) => (Number.isFinite(l.ms) ? timeText(l.ms) : Number.isFinite(l.xp) ? xpText(l.xp) : preciseText(l.wpm, UNIT));

/* A speed board's leader in full, on its own line under the codename
   (the owner, 24 November 2026: the speed no longer wraps beside the
   name, and the run's exact accuracy and time sit with it): "80.7 wpm",
   "96.4%" (heard as "96.4% accuracy"), "38.2s", each kept whole. Accuracy rounds down, as
   the results card's does; the time is to a tenth of a second. A Time
   typed or skill board shows its one figure. An older service sends no
   accuracy or time, and the line is the speed alone. */
function runParts(l) {
  if (Number.isFinite(l.ms) || Number.isFinite(l.xp)) return [figure(l)];
  const parts = [preciseText(l.wpm, UNIT)];
  const acc = Number(l.acc);
  if (Number.isFinite(acc) && l.acc != null) parts.push([`${(Math.floor(acc * 10 + 1e-6) / 10).toFixed(1)}%`, " accuracy"]);
  const ms = Number(l.runMs);
  if (Number.isFinite(ms) && ms > 0) {
    const secs = Math.round(ms / 100) / 10;
    parts.push(secs < 60 ? `${secs.toFixed(1)}s` : `${Math.floor(secs / 60)}:${(secs % 60).toFixed(1).padStart(4, "0")}`);
  }
  return parts;
}
function runLine(l) {
  const line = span("lb-hub__run", "");
  /* A part may carry words for a screen reader only: the accuracy shows
     as "96.4%", so the line fits a phone's row on one line, and is
     heard as "96.4% accuracy". */
  runParts(l).forEach((t, i) => {
    if (i) line.append(document.createTextNode(" · "));
    const [shown, heard] = Array.isArray(t) ? t : [t, ""];
    const s = span("lb-hub__speed", shown);
    if (heard) s.append(span("visually-hidden", heard));
    line.append(s);
  });
  return line;
}

function fill(data) {
  const by = new Map(data.boards.map((b) => [b.board, b]));
  for (const r of rows) {
    const b = by.get(hubBoardFor(r.test, lang));
    if (!b) {
      r.lead.replaceChildren();
      r.count.replaceChildren();
      r.me.textContent = "";
      r.lead.hidden = r.figs.hidden = true;
      continue;
    }
    r.lead.hidden = r.figs.hidden = false;
    const l = b.leader;
    if (l && l.handle) {
      const rank = Number(l.rank) || 1;
      const mark = span(rank <= 3 ? `lb__medal lb__medal--${rank}` : "lb-hub__place", String(rank));
      mark.setAttribute("aria-hidden", "true");
      r.lead.replaceChildren(mark, span("visually-hidden", `${ordinal(rank)}: `), codenameNode(l.handle, l.rankNo, "lb-hub__who"), span("visually-hidden", ", "), runLine(l));
    } else {
      r.lead.replaceChildren(document.createTextNode(noRunsText(r.test)));
    }
    const n = Number(b.total) || 0;
    r.count.textContent = n ? `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}` : "";
    r.me.textContent = b.me && b.me.rank ? `You: ${ordinal(b.me.rank)}` : "";
    /* An empty board's line has the row's whole width, so it stays on
       one line, as its placeholder did. */
    r.figs.hidden = !n && !r.me.textContent;
  }
}

/* Your best place this week (the Apple way, family E; the owner's
   answer of 23 November 2026): of the speed boards open on this week,
   the one where your place is highest, its board named under it. The
   room is held from the first paint whenever this browser holds a
   session (html[data-signed-in]); an answer without `me`, as signed
   out, closes it. With no place this week, it says so and offers a
   ranked run, which posts itself (release 149). */
const you = {
  box: $("lb-you"), disc: $("lb-you-disc"), name: $("lb-you-name"),
  place: $("lb-you-place"), line: $("lb-you-line"), go: $("lb-you-go"),
};
const WEEK_RE = /-W\d{2}$/;
function paintYou(data) {
  if (!you.box) return;
  const boards = (data && data.boards) || [];
  const signed = signedIn() && boards.some((b) => "me" in b);
  you.box.hidden = !signed;
  if (!signed) return;
  const user = account.getAccount().user;
  fillDisc(you.disc, user.handle, myPicture(), user.rankNo);
  you.name.replaceChildren(codenameNode(user.handle, user.rankNo));
  const by = new Map(boards.map((b) => [b.board, b]));
  let best = null;
  for (const r of rows) {
    const b = by.get(hubBoardFor(r.test, lang));
    const m = b && b.me;
    if (!m || !(m.rank > 0) || !Number.isFinite(m.wpm) || !WEEK_RE.test(String(b.period || ""))) continue;
    if (!best || m.rank < best.m.rank || (m.rank === best.m.rank && m.wpm > best.m.wpm)) best = { r, b, m };
  }
  if (best) {
    you.place.textContent = ordinal(best.m.rank);
    you.line.textContent = `${hubName(best.r.test)}, at ${preciseText(best.m.wpm, UNIT)}`;
    you.go.textContent = "Open the board";
    you.go.href = best.r.a.getAttribute("href");
  } else {
    you.place.textContent = "None yet";
    you.line.textContent = "A ranked run puts you on its board this week.";
    you.go.textContent = "Start a ranked run";
    you.go.href = "/ranked/";
  }
  you.go.hidden = false;
}
/* No answer to show (an older service, or none reached): the card
   steps aside rather than claim anything. */
function youUnknown() {
  if (you.box) you.box.hidden = true;
}

/* When the boards reset (release 93), by the service's clock once the
   hub has answered. A reset that passes loads the figures again. */
let skew = 0;
const resetRows = [...document.querySelectorAll("[data-hub-reset]")].map((p) => ({
  id: p.dataset.hubReset, live: p.querySelector("[data-live]"), when: p.querySelector("[data-when]"), said: p.querySelector("[data-said]"), at: 0,
}));
/* Your boards (release 95): each starred board, its reset to the second
   and, signed in, your place in its period, or that you have not run it
   yet. A row opens its board. */
const mineBox = $("lb-hub-mine");
const mineRows = $("lb-hub-mine-rows");
let mine = [];
const windowOf = (b) => { const s = boardSpec(b) || {}; return s.daily ? "day" : s.yearly ? "year" : s.weekly || s.windowed ? "week" : null; };
const PERIOD_WORD = { day: "today", week: "this week", year: "this year" };
function drawMine(data) {
  if (!mineBox) return;
  const ids = starredBoards().filter(isBoard);
  mineBox.hidden = !ids.length;
  const by = new Map(((data && data.boards) || []).map((b) => [b.board, b]));
  const signedIn = !!(data && data.boards && data.boards.some((b) => "me" in b));
  mineRows.replaceChildren();
  mine = ids.map((id) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "glist__row lb-hub__row";
    a.href = `/leaderboards/?board=${encodeURIComponent(id)}`;
    a.dataset.hubMine = id;
    const label = span("glist__label", "");
    label.append(span("lb-hub__name", boardName(id)));
    const left = span("glist__sub lb-hub__left", "");
    left.setAttribute("aria-hidden", "true");
    label.append(left);
    const b = by.get(id);
    const win = windowOf(id);
    const me = b && b.me && b.me.rank ? `You: ${ordinal(b.me.rank)}` : signedIn && win ? `Not run yet ${PERIOD_WORD[win]}` : "";
    a.append(label, span("glist__value", me));
    const ch = span("glist__chevron", "");
    ch.setAttribute("aria-hidden", "true");
    ch.innerHTML = icon("chevron-right");
    a.append(ch);
    li.append(a);
    mineRows.append(li);
    return { id, win, left };
  });
  paintMine();
}
function paintMine() {
  const now = Date.now() + skew;
  for (const r of mine) {
    if (!r.win) { r.left.textContent = ""; continue; }
    r.left.textContent = `Resets in ${clockText(nextReset(r.win, now) - now)}`;
  }
}

function paintResets() {
  paintMine();
  const lines = new Map(hubLines(Date.now() + skew).map((l) => [l.id, l]));
  let passed = false;
  for (const r of resetRows) {
    const l = lines.get(r.id);
    if (!l) continue;
    if (r.at && l.at !== r.at) passed = true;
    if (l.at !== r.at) { r.said.textContent = l.said; if (r.when) r.when.textContent = l.when; }
    r.at = l.at;
    r.live.textContent = l.clock;
  }
  if (passed) load();
}

async function load() {
  const mine = ++seq;
  say("");
  if (!document.querySelector('meta[name="gt-api"]')) { namesOnly(); return; }
  waiting();
  try {
    const lb = await import("../net/lb-api.js");
    const data = await lb.getHub(lang, { anonymous: !signedIn() });
    if (mine !== seq) return;
    if (!data || !Array.isArray(data.boards)) { namesOnly(); youUnknown(); return; }
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    fill(data);
    paintYou(data);
    drawMine(data);
  } catch (err) {
    if (mine !== seq) return;
    namesOnly();
    youUnknown();
    /* An older service does not know the hub: the names are the page. */
    if (err && (err.status === 404 || err.code === "no_board")) return;
    say(err && err.offline
      ? "The boards could not be reached. Check the connection and try again."
      : err && err.code === "rate_limited"
        ? "Too many requests just now. Wait a minute and try again."
        : "The boards could not be loaded. Try again in a minute.");
  }
}

async function boot() {
  paintLanguage();
  if (pick) {
    pick.addEventListener("change", () => {
      lang = isLang(pick.value) ? pick.value : "en";
      try { localStorage.setItem(LANG_KEY, lang); } catch {}
      paintLanguage();
      load();
    });
  }
  if (document.querySelector('meta[name="gt-api"]')) {
    try {
      account = await import("../account.js");
      await account.bootAccount();
      let who = signedIn() ? account.getAccount().user.handle : null;
      /* Signing in or out in another tab: the figures again, as the
         person now is. */
      account.onAccountChange(() => {
        const now = signedIn() ? account.getAccount().user.handle : null;
        if (now === who) return;
        who = now;
        load();
      });
    } catch {
      account = null;
    }
  }
  drawMine(null);
  tick(paintResets);
  load();
}

boot();
