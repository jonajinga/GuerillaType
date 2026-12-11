/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3, and the owner's "More ranked runs" of 14
   November 2026; release 202; a row per run since release 275, the
   owner's design of December 1, 2026, "Boards, Redesigned"). The page's
   links work without this script; it draws the rows' figures and the
   choice of Another run.

   - The runs, grouped by when their boards start again (Today, This
     week, This year), each group's title with how long is left: the
     Daily; the Weekly challenge, 60 seconds, 15 seconds, 50 words and
     Another run, whose choice (the test, its length or, for code, the
     language, and punctuation and numbers where a ranked run offers it)
     reaches every other run; and the Text of the year. A run is one
     row, which is its button: its name, one line (Done, then your
     place when the service gives it, or else your best run of the
     period from this device's saved runs), and the goal ("Try for 22nd", "Get ranked", "Try again").
   - The shared run that needs you today is marked in words, signed in:
     the Daily until you have run it today, then the Weekly challenge
     this week, then the Text of the year this year (lb/standing.js
     needsYou).
   - The runs with a board in each language are typed in the language
     last chosen on the leaderboards (tt:lb-lang; release 31). Quotes,
     code, the Weekly challenge and the text of the year are English.
   - Signed in, one line of three figures: your rating's tier, your place
     this week on the run chosen in Another run, and your best speed this
     week. One request asks for your places (GET /lb/mine; an account
     service from before release 31 has none, and the five boards it has
     are asked for one by one), and one for your rating. A
     figure the service does not give is left out.
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage); there is no
     standing line, the buttons read Sign in, and one line says a ranked
     run needs an account.
   - The last choice is kept in this browser (tt:ranked-choice), as a
     convenience that the page works without. */

import { ordinal, boardName } from "../lb/boards.js";
import { boardFor, periodEnd, periodOf } from "../engine/ranked.js";
import { kindById, languageName, isLanguage, optionName } from "../lb/picker.js";
import { leftShort } from "../lb/picker-ui.js";
import { goalLabel, needsYou } from "../lb/standing.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { getActive } from "../profiles.js";

const $ = (id) => document.getElementById(id);
const cards = new Map([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r]));
const el = {
  standing: $("ranked-standing"),
  test: $("ranked-test"),
  length: $("ranked-length"),
  lengthName: $("ranked-length-name"),
  pnRow: $("ranked-pn-row"),
  pn: $("ranked-pn"),
  start: $("ranked-start"),
  note: $("ranked-lang-note"),
  signedOut: $("ranked-signed-out"),
};
const UNIT = speedUnit();
const OLD = ["time-15", "time-60", "words-50", "daily", "year"];
const CHOICE_KEY = "tt:ranked-choice";
const WEEK_RE = /-W\d{2}$/;
let account = null;
let skew = 0;       // the service's clock minus this device's, in ms, once it has answered
let mine = null;    // { got: { <board>: { wpm, rank, total, period } } } once the service has answered
let rating = null;  // the tier's name, once the service has answered

/* The tests of the choice and their lengths: Time and Words as the
   leaderboards list them (60 seconds with punctuation and numbers is
   the switch, not a length), the quotes, and the code word lists. */
const TESTS = [
  { id: "time", name: "Time", lengths: kindById("timed").tests.filter((t) => t !== "time-60-pn"), label: "Length" },
  { id: "words", name: "Words", lengths: kindById("words").tests, label: "Number of words" },
  { id: "quote", name: "Quote", lengths: kindById("quotes").tests, label: "Length" },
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
/* Signed out, once the account module has answered: the buttons read
   Sign in. Before it answers they start the run. */
const signedOut = () => !!account && !handle();

function paintChoice() {
  const t = chosen();
  fill(el.test, TESTS.map((x) => ({ value: x.id, name: x.name })), t.id);
  words(el.test);
  el.lengthName.textContent = t.label;
  fill(el.length, t.lengths.map((x) => ({ value: x, name: optionName(x) })), state.length);
  words(el.length);
  const pn = t.id === "time" && state.length === PN_LENGTH;
  el.pnRow.hidden = !pn;
  el.pn.checked = pn && state.pn;
  paintCards();
  paintStanding();
}

/* The rows (release 235, then release 275): each run in the language
   chosen, grouped by when its board starts again, each group's title
   with how long its boards have left. A row is the run's one button:
   its name; one line with Done once you have run it in this period (by
   the board's own UTC period), then your place on the period's board
   when the service gives it, or else your best run of the period from
   this device's saved runs (engine/session-recorder.js keeps a ranked
   run's board as `rb`) or the service's speed; and the goal ("Try for 22nd", "Get ranked", "Try again"). Signed
   out a row leads to Sign in, and the line above the groups says why. */
const WIN = { daily: "day", weekly: "week", year: "year" };
const whole = (n) => Number(n).toLocaleString("en-US");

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

/* "16 h 51 min left", by the board's own period. */
function leftText(win, now) {
  const left = periodEnd(periodOf(win, now)) - now;
  return left > 0 ? `${leftShort(left)} left` : "";
}

function paintCards() {
  const now = Date.now() + skew;
  const out = signedOut();
  const done = {};
  for (const g of document.querySelectorAll("[data-ranked-group]")) {
    const r = g.querySelector("[data-ranked-reset]");
    const t = leftText(g.dataset.rankedGroup, now);
    if (r) { r.textContent = t; r.hidden = !t; }
    const when = g.querySelector("[data-ranked-when]");
    if (when && g.dataset.rankedGroup === "year") when.textContent = periodOf("year", now);
  }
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
    const name = card.querySelector("[data-ranked-name]");
    if (name) name.textContent = nameText;
    /* The one line: Done, then your place, or your best when the
       service has no place. */
    const parts = [];
    if (ran) parts.push("Done");
    if (me) parts.push(me.total >= me.rank ? `${ordinal(me.rank)} of ${whole(me.total)}` : ordinal(me.rank));
    else if (local) parts.push(`best ${speedText(Number(local.wpm), UNIT)}`);
    else if (svc && Number(svc.wpm) > 0) parts.push(`best ${speedText(Number(svc.wpm), UNIT)}`);
    const line = card.querySelector("[data-ranked-line]");
    if (line) { line.textContent = parts.join(" · "); line.hidden = !parts.length; }
    const go = card.querySelector("[data-ranked-go]");
    const goal = card.querySelector("[data-ranked-goal]");
    const goalText = out ? "" : me ? goalLabel(me) : ran ? "Try again" : "Get ranked";
    if (goal) { goal.textContent = goalText; goal.hidden = !goalText; }
    if (go) {
      go.setAttribute("href", out ? "/you/account/" : `/practice/?ranked=${encodeURIComponent(b)}`);
      if (out) go.setAttribute("aria-label", `${nameText}: Sign in`);
      else go.removeAttribute("aria-label");
    }
  }
  /* The one that needs you today, marked in words, signed in. */
  const need = out ? null : needsYou(done);
  for (const [id, card] of cards) {
    const on = id === need;
    card.classList.toggle("is-needed", on);
    const line = card.querySelector("[data-ranked-line]");
    if (on && line) { line.textContent = line.textContent ? `Needs you today · ${line.textContent}` : "Needs you today"; line.hidden = false; }
  }
  el.signedOut.hidden = !out;
  const l = language();
  const note = l !== "en" && boardFor(choiceTest(), l) !== choiceTest()
    ? `In ${languageName(l)}, the word list chosen on the leaderboards page.`
    : "";
  el.note.textContent = note;
  el.note.hidden = !note;
}

/* Your standing, signed in: each figure only when the service gave it. */
function paintStanding() {
  if (!el.standing) return;
  const figs = { rating: "", place: "", best: "" };
  if (handle()) {
    if (rating) figs.rating = rating;
    if (mine) {
      const m = mine.got[chosenBoard()];
      figs.place = m ? ordinal(m.rank) : "Not entered";
      const week = Object.values(mine.got).filter((e) => e && Number.isFinite(Number(e.wpm)) && WEEK_RE.test(String(e.period || "")));
      if (week.length) figs.best = speedText(Math.max(...week.map((e) => Number(e.wpm))), UNIT);
    }
  }
  let any = false;
  for (const box of el.standing.querySelectorAll("[data-stand]")) {
    const v = figs[box.dataset.stand];
    box.hidden = !v;
    box.querySelector("dd").textContent = v || "";
    if (v) any = true;
  }
  el.standing.hidden = !any;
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
  rating = null;
  paintCards();
  paintStanding();
  /* Signed in, the standing keeps its room until the service has
     answered (leaderboards.css, data-painted; release 435). */
  if (!who) { settleStanding(); return; }
  const lb = await import("../net/lb-api.js");
  const [p, r] = await Promise.allSettled([places(), lb.getMyRating()]);
  if (handle() !== who) return;
  if (p.status === "fulfilled") mine = p.value;
  if (r.status === "fulfilled" && r.value && r.value.tier) rating = r.value.tier.name;
  paintCards();
  paintStanding();
  settleStanding();
}
const settleStanding = () => { if (el.standing) el.standing.setAttribute("data-painted", ""); };

function remember() {
  try { localStorage.setItem(CHOICE_KEY, JSON.stringify(state)); } catch {}
}

/* A new choice in Another run: its row. */
function chose() {
  remember();
  paintChoice();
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
  window.addEventListener("storage", () => { paintCards(); paintStanding(); });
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
