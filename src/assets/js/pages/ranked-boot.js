/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3, and the owner's "More ranked runs" of 14
   November 2026; release 202; the owner's design of December 1, 2026,
   "Boards, Redesigned", built as drawn in release 508). The page's
   links work without this script; it draws the cards' figures and the
   choice of Another run.

   - A card for each run: the Daily; the Weekly challenge, 60 seconds,
     15 seconds, 50 words; the Text of the year; and Another run, whose
     choice (the test, its length or, for code, the language, and
     punctuation and numbers where a ranked run offers it) reaches every
     other run. A card has the run's name, how long its board has left,
     what the run is, your best run of the period (from this device's
     saved runs, or the service's speed), your place when the service
     gives it, what the next place takes, a button that starts the run,
     named for the goal ("Try for 22nd", "Get ranked", "Try again"), and
     See the board.
   - What the next place takes ("0.84 wpm from 11th, 3.10 wpm from the
     top ten.") needs the places around yours, so each board you have a
     place on is asked for once (GET /lb/:board?near=1), after the cards
     are drawn, one after another. A board that cannot be read shows no
     such line.
   - The shared run that needs you today is marked in words, signed in:
     the Daily until you have run it today, then the Weekly challenge
     this week, then the Text of the year this year (lb/standing.js
     needsYou).
   - The runs with a board in each language are typed in the language
     last chosen on the leaderboards (tt:lb-lang; release 31). Quotes,
     code, the Weekly challenge and the text of the year are English.
   - Signed in, one request asks for your places (GET /lb/mine; an
     account service from before release 31 has none, and the five
     boards it has are asked for one by one).
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage); the first
     button reads Sign in, and one line says a ranked run needs an
     account.
   - The last choice is kept in this browser (tt:ranked-choice), as a
     convenience that the page works without. */

import { ordinal, boardName } from "../lb/boards.js";
import { boardFor, periodEnd, periodOf } from "../engine/ranked.js";
import { kindById, languageName, isLanguage, optionName } from "../lb/picker.js";
import { leftShort } from "../lb/picker-ui.js";
import { goalLabel, gapLine, gapFigures, needsYou } from "../lb/standing.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { getActive } from "../profiles.js";

const $ = (id) => document.getElementById(id);
const cards = new Map([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r]));
const el = {
  test: $("ranked-test"),
  length: $("ranked-length"),
  lengthName: $("ranked-length-name"),
  pnRow: $("ranked-pn-row"),
  pn: $("ranked-pn"),
  note: $("ranked-lang-note"),
  signedOut: $("ranked-signed-out"),
};
const UNIT = speedUnit();
const OLD = ["time-15", "time-60", "words-50", "daily", "year"];
const CHOICE_KEY = "tt:ranked-choice";
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms, once it has answered
let mine = null;    // { got: { <board>: { wpm, rank, total, period } } } once the service has answered
const around = new Map(); // "<board> <period>" -> the places around yours, once asked for

/* The tests of the choice and their lengths: Time and Words as the
   leaderboards list them (60 seconds with punctuation and numbers is
   the switch, not a length), the quotes, and the code word lists. */
const TESTS = [
  { id: "time", name: "Time", lengths: kindById("timed").tests.filter((t) => t !== "time-60-pn"), label: "Length" },
  { id: "words", name: "Words", lengths: kindById("words").tests, label: "Number of words" },
  { id: "quote", name: "Quote", lengths: kindById("quotes").tests, label: "Length" },
  { id: "dialogue", name: "Dialogue", lengths: kindById("dialogue").tests, label: "Length" },
  { id: "fact", name: "Long facts", lengths: kindById("longfacts").tests, label: "Topic" },
  { id: "song", name: "Songs", lengths: kindById("songs").tests, label: "Length" },
  { id: "code", name: "Code", lengths: kindById("code").tests, label: "Language" },
];
const PN_LENGTH = "time-60";
const state = { test: "time", length: "time-120", pn: false };
try {
  const s = JSON.parse(localStorage.getItem(CHOICE_KEY) || "null");
  const t = s && TESTS.find((x) => x.id === s.test);
  if (t && t.lengths.includes(s.length)) { state.test = t.id; state.length = s.length; state.pn = !!s.pn; }
} catch {}

const chosen = () => TESTS.find((t) => t.id === state.test);

/* A run's board in the language last chosen. */
function language() {
  let l = null;
  try { l = localStorage.getItem("tt:lb-lang"); } catch {}
  return isLanguage(l) ? l : "en";
}
const resolve = (b) => boardFor(b, language());

/* The test Another run starts, and its board. */
const choiceTest = () => (state.test === "time" && state.length === PN_LENGTH && state.pn ? "time-60-pn" : state.length);
const chosenBoard = () => resolve(choiceTest());
/* The test a card stands for: its own, or Another run's choice. */
const testOf = (id) => (id === "choice" ? choiceTest() : id);

function fill(select, options, value) {
  select.replaceChildren(...options.map((o) => new Option(o.name, o.value)));
  select.value = value;
}
function words(select) {
  const t = select.closest(".pop").querySelector(".pop__text");
  const o = select.options[select.selectedIndex];
  t.textContent = o ? o.textContent : "";
}

const handle = () => {
  const a = account && account.getAccount();
  return a && a.user ? a.user.handle : null;
};
/* Signed out, once the account module has answered: one Sign in stands
   over the cards in place of their buttons. Before it answers they start
   the run. */
const signedOut = () => !!account && !handle();

function paintChoice() {
  const t = chosen();
  fill(el.test, TESTS.map((x) => ({ value: x.id, name: x.name })), t.id);
  words(el.test);
  el.lengthName.textContent = t.label;
  fill(el.length, t.lengths.map((x) => ({ value: x, name: optionName(x) })), state.length);
  words(el.length);
  /* Songs has one board, so there is no length to choose; Long facts has
     one a topic, and shows the choice once it has two. */
  const lenRow = el.length.closest(".glist__row");
  if (lenRow) lenRow.hidden = t.lengths.length < 2;
  const pn = t.id === "time" && state.length === PN_LENGTH;
  el.pnRow.hidden = !pn;
  el.pn.checked = pn && state.pn;
  paintCards();
}

/* The cards (release 235, release 275, then release 508): each run in
   the language chosen. A card has its name; how long its board has
   left; what the run is; your best run of the period, from this
   device's saved runs (engine/session-recorder.js keeps a ranked run's
   board as `rb`) or the service's speed; your place on the period's
   board when the service gives it; what the next place takes; and two
   buttons, the run ("Try for 22nd", "Get ranked", "Try again") and its
   board. Signed out the cards have no such button: one Sign in stands
   above them all. One button on the page is black, the run that needs
   you today, or the Daily's (CLAUDE.md, "One black button on a page"). */
const WIN = { daily: "day", weekly: "week", year: "year" };
const whole = (n) => Number(n).toLocaleString("en-US");
const WHEN = { day: "today", week: "this week", year: "this year" };

/* Your best saved run on `board` in `period` of window `win`, or null. */
function bestOnDevice(board, win, period) {
  let best = null;
  let runs = [];
  try { const p = getActive(); runs = (p && Array.isArray(p.sessions)) ? p.sessions : []; } catch {}
  for (const s of runs) {
    if (!s || s.rb !== board || !(Number(s.wpm) > 0)) continue;
    const at = Date.parse(s.at);
    if (!Number.isFinite(at) || periodOf(win, at) !== period) continue;
    if (!best || Number(s.wpm) > Number(best.wpm)) best = s;
  }
  return best;
}

/* "Resets in 16 h 51 min", by the board's own period. */
function resetText(win, now) {
  const left = periodEnd(periodOf(win, now)) - now;
  return left > 0 ? `Resets in ${leftShort(left)}` : "";
}

function setText(node, text) {
  if (!node) return;
  node.textContent = text || "";
  if (node.hasAttribute("data-ranked-next") || node.hasAttribute("data-ranked-reset")) node.hidden = !text;
}

/* A figure and its small word: "101.30" and "wpm", "13th" and "of 41". */
function setFigure(node, text) {
  if (!node) return;
  /* "None yet" and "Not ranked" are words, not a figure and its unit. */
  const none = !/\d/.test(text);
  node.classList.toggle("is-none", none);
  if (none) { node.textContent = text; return; }
  const at = text.indexOf(" "), small = document.createElement("small");
  small.textContent = at < 0 ? "" : text.slice(at + 1);
  node.replaceChildren(at < 0 ? text : `${text.slice(0, at)} `, ...(at < 0 ? [] : [small]));
}

function paintCards() {
  const now = Date.now() + skew;
  const out = signedOut();
  const done = {};
  const next = new Map();
  for (const [id, card] of cards) {
    const test = testOf(id);
    const b = resolve(test);
    const win = WIN[id] || "week";
    const period = periodOf(win, now);
    const local = bestOnDevice(b, win, period);
    const svc = mine && mine.got[b] && mine.got[b].period === period ? mine.got[b] : null;
    const ran = !!(local || svc);
    if (WIN[id]) done[id] = ran;
    const me = svc && Number(svc.rank) > 0 ? { rank: Number(svc.rank), wpm: Number(svc.wpm), total: Number(svc.total) } : null;
    /* "Daily 50 words", "60 seconds"; in another language "Daily,
       Polish", "60 seconds, Polish"; Another run, the run chosen. */
    const nameText = b === test ? boardName(test, WIN[id] ? "long" : "short") : `${boardName(test, "short")}, ${languageName(language())}`;
    setText(card.querySelector("[data-ranked-name]"), nameText);
    setText(card.querySelector("[data-ranked-reset]"), resetText(win, now));
    /* Your best: this device's best run of the period, or the speed
       the service has. Your place: the service's, for this period. */
    const bestWpm = Math.max(local ? Number(local.wpm) : 0, svc && Number(svc.wpm) > 0 ? Number(svc.wpm) : 0);
    setFigure(card.querySelector("[data-ranked-best]"), bestWpm > 0 ? speedText(bestWpm, UNIT) : "None yet");
    setFigure(card.querySelector("[data-ranked-place]"), me ? (me.total >= me.rank ? `${ordinal(me.rank)} of ${whole(me.total)}` : ordinal(me.rank)) : "Not ranked");
    /* What the next place takes, once the places around yours are in;
       not run yet, that one run puts you on the board. */
    const rows = around.get(`${b} ${period}`);
    let line = "";
    if (out) line = "";
    else if (me && me.rank === 1) line = "You are first.";
    else if (me && rows) line = gapLine({ me, rows, unit: UNIT, total: me.total });
    else if (!ran) line = WIN[id] ? `Not typed ${WHEN[win]}. One run puts you on the board.` : "One run puts you on the board.";
    next.set(id, line);
    const far = !out && me && rows ? gapFigures({ me, rows, unit: UNIT })[0] : null;
    const box = card.querySelector("[data-ranked-gap]");
    if (box) {
      box.hidden = !far;
      if (far) { box.firstElementChild.textContent = `To ${far.to}`; setFigure(box.lastElementChild, `${far.by} ${far.unit}`); }
    }
    /* Signed out with no run here, the figures would say None and Not. */
    const figs = card.querySelector(".rk-run__figs");
    if (figs) figs.hidden = out && !(bestWpm > 0);
    const go = card.querySelector("[data-ranked-go]");
    const goalText = me ? goalLabel(me) : ran ? "Try again" : "Get ranked";
    if (go) {
      go.textContent = goalText;
      go.setAttribute("href", `/practice/?ranked=${encodeURIComponent(b)}`);
      go.hidden = out;
    }
    const board = card.querySelector("[data-ranked-board]");
    if (board) board.setAttribute("href", `/leaderboards/?board=${encodeURIComponent(b)}`);
  }
  /* The one that needs you today, marked in words, signed in. */
  const need = out ? null : needsYou(done);
  for (const [id, card] of cards) {
    const on = id === need;
    card.classList.toggle("is-needed", on);
    const go = card.querySelector("[data-ranked-go]");
    if (go) go.classList.toggle("btn--primary", !out && id === (need || "daily"));
    const line = next.get(id) || "";
    setText(card.querySelector("[data-ranked-next]"), on ? `Needs you today. ${line}`.trim() : line);
  }
  el.signedOut.hidden = !out;
  const l = language();
  const note = l !== "en" && boardFor(choiceTest(), l) !== choiceTest()
    ? `In ${languageName(l)}, the word list chosen on the leaderboards page.`
    : "";
  el.note.textContent = note;
  el.note.hidden = !note;
}

/* The places around yours on each board you have a place on, asked for
   once each, one after another, so a card can say what the next place
   takes. A board that cannot be read is left without the line. */
let asking = false;
async function loadAround() {
  if (asking || !mine || !handle()) return;
  asking = true;
  const who = handle();
  try {
    const lb = await import("../net/lb-api.js");
    for (;;) {
      const now = Date.now() + skew;
      let want = null;
      for (const [id] of cards) {
        const b = resolve(testOf(id));
        const period = periodOf(WIN[id] || "week", now);
        const svc = mine && mine.got[b];
        if (!svc || svc.period !== period || !(Number(svc.rank) > 1) || around.has(`${b} ${period}`)) continue;
        want = { b, period };
        break;
      }
      if (!want || handle() !== who) break;
      let rows = null;
      try {
        const d = await lb.getBoard(want.b, { period: want.period, near: true });
        rows = Array.isArray(d && d.entries) ? d.entries : null;
      } catch { rows = null; }
      around.set(`${want.b} ${want.period}`, rows || []);
      paintCards();
    }
  } finally { asking = false; }
}

/* { <board>: { wpm, rank, total, period } } for the boards you are on. */
async function places() {
  const lb = await import("../net/lb-api.js");
  try {
    const d = await lb.getMine();
    const t = Date.parse(d.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    return { got: Object.fromEntries((d.entries || []).map((e) => [e.board, e])) };
  } catch (err) {
    if (!err || (err.code !== "no_board" && err.status !== 404)) throw err;
  }
  const got = {};
  await Promise.all(OLD.map(async (id) => {
    try {
      const b = resolve(id);
      const d = await lb.getBoard(b);
      if (d.me) got[b] = { ...d.me, total: d.total, period: d.period };
    } catch { /* a board that could not be read shows no figure */ }
  }));
  return { got };
}

async function paintPlaces() {
  const who = handle();
  mine = null;
  around.clear();
  paintCards();
  if (!who) return;
  let got = null;
  try { got = await places(); } catch { got = null; }
  if (handle() !== who) return;
  mine = got;
  paintCards();
  loadAround();
}

function remember() {
  try { localStorage.setItem(CHOICE_KEY, JSON.stringify(state)); } catch {}
}

/* A new choice in Another run: its row. */
function chose() {
  remember();
  paintChoice();
  loadAround();
}

function wire() {
  el.test.addEventListener("change", () => {
    const t = TESTS.find((x) => x.id === el.test.value) || TESTS[0];
    state.test = t.id;
    if (!t.lengths.includes(state.length)) state.length = t.id === "time" ? "time-120" : t.id === "words" ? "words-100" : t.lengths[0];
    chose();
  });
  el.length.addEventListener("change", () => { state.length = el.length.value; chose(); });
  el.pn.addEventListener("change", () => { state.pn = el.pn.checked; chose(); });
  window.addEventListener("storage", () => { paintCards(); });
}

async function boot() {
  wire();
  paintChoice();
  setInterval(() => { if (!document.hidden) paintCards(); }, 60000);
  if (!document.querySelector('meta[name="gt-api"]')) return;
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = handle();
    account.onAccountChange(() => {
      if (handle() === who) return;
      who = handle();
      paintPlaces();
    });
  } catch {
    account = null;
  }
  paintPlaces();
}

boot();
