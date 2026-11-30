/* /ranked/: the Ranked runs page (src/ranked.njk; plans/quiet.md,
   section 7, answer 3, and the owner's "More ranked runs" of 14
   November 2026; redesigned in release 202 with the owner's approval of
   November 28, 2026). The page's links work without this script; it
   draws the choice and the figures.

   - Three cards start the runs everyone types the same: the Daily, the
     Weekly challenge and the Text of the year. Each says when its board
     resets, by this device's clock until the service has answered:
     midnight UTC, Monday's for the week, January 1 for the year. Once
     you have run one in its period, it says Done, your best run, and
     your place when the service gives it (release 235).
   - One choice, then one button: the test (Time, Words, Quote, Code),
     its length (for code, the language of the code), and punctuation and
     numbers where a ranked run offers it (60 seconds). The button names
     the choice, "Start a ranked 60 seconds", and begins the run.
     Every ranked run there is is one of these choices or a card.
   - The runs with a board in each language are typed in the language
     last chosen on the leaderboards (tt:lb-lang; release 31). Quotes,
     code, the Weekly challenge and the text of the year are English.
     A note under the button says the language when it is not English.
   - Signed in, one line of three figures: your rating's tier, your place
     this week on the board chosen, and your best speed this week. One
     request asks for your places (GET /lb/mine; an account service from
     before release 31 has none, and the five boards it has are asked for
     one by one), one for your rating. A figure the service does not
     give is left out.
   - Signed out, nothing is asked of the account service (account.js
     answers "signed out" from this browser's own storage); there is no
     standing line, the button and the cards read Sign in, and one line
     says a ranked run needs an account.
   - The last choice is kept in this browser (tt:ranked-choice), as a
     convenience that the page works without. */

import { ordinal, boardName } from "../lb/boards.js";
import { boardFor, periodEnd, periodOf } from "../engine/ranked.js";
import { kindById, languageName, isLanguage, optionName } from "../lb/picker.js";
import { leftShort } from "../lb/picker-ui.js";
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
let mine = null;    // { got: { <board>: { wpm, rank, period } } } once the service has answered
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
const state = { test: "time", length: "time-60", pn: false };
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

/* The board the choice starts. */
function chosenBoard() {
  const base = state.test === "time" && state.length === PN_LENGTH && state.pn ? "time-60-pn" : state.length;
  return resolve(base);
}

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
/* Signed out, once the account module has answered: the button and the
   cards read Sign in. Before it answers they start the run. */
const signedOut = () => !!account && !handle();

/* The button names the choice: "Start a ranked 60 seconds". */
function startText() {
  const t = chosen();
  const n = optionName(state.length);
  if (t.id === "quote") return `Start a ranked ${n.toLowerCase()}`;
  if (t.id === "code") return `Start a ranked ${n} run`;
  return `Start a ranked ${n}`;
}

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
  paintStart();
  paintStanding();
}

function paintStart() {
  const out = signedOut();
  el.start.textContent = out ? "Sign in" : startText();
  el.start.setAttribute("href", out ? "/you/account/" : `/practice/?ranked=${encodeURIComponent(chosenBoard())}`);
  el.signedOut.hidden = !out;
  const l = language();
  const note = l !== "en" && boardFor(state.length, l) !== state.length
    ? `In ${languageName(l)}, the word list chosen on the leaderboards page.`
    : "";
  el.note.textContent = note;
  el.note.hidden = !note;
}

/* The cards (release 235, the owner's note of November 30, 2026): each
   run in the language chosen; Done beside its period once you have run
   it in this period (the Daily today, the Weekly this week, the Text of
   the year this year, each by the board's own UTC period); your best run
   of the period, its accuracy rounded down so that 100% means no
   error, from this device's saved runs (engine/session-
   recorder.js keeps a ranked run's board as `rb`), with the service's
   speed when only the service has it; your place on the period's board,
   when the service gives it; when the board resets; and Start, Try
   again once run (a board keeps your fastest run of the period, so
   another can only help), or Sign in when signed out. */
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

/* "Resets in 16 h 51 min" for the Daily and the Weekly; the year's
   board, months away, says the day: "Resets on December 31". */
function resetText(win, now) {
  const at = periodEnd(periodOf(win, now));
  const left = at - now;
  if (!(left > 0)) return "";
  if (win !== "year" || left < 7 * 86400000) return `Resets in ${leftShort(left)}`;
  return `Resets on ${new Date(at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}`;
}

function paintCards() {
  const now = Date.now() + skew;
  const out = signedOut();
  for (const [id, card] of cards) {
    const b = resolve(id);
    const win = WIN[id];
    const period = periodOf(win, now);
    const local = bestOnDevice(b, win, period);
    const svc = mine && mine.got[b] && mine.got[b].period === period ? mine.got[b] : null;
    const done = !!(local || svc);
    card.setAttribute("href", out ? "/you/account/" : `/practice/?ranked=${encodeURIComponent(b)}`);
    const set = (sel, text) => {
      const n = card.querySelector(sel);
      if (!n) return;
      n.textContent = text || "";
      n.hidden = !text;
    };
    const name = card.querySelector("[data-ranked-name]");
    if (name) name.textContent = b === id ? boardName(id) : `${boardName(id, "short")}, ${languageName(language())}`;
    const top = card.querySelector("[data-ranked-period]");
    if (top && id === "year") top.textContent = period;
    const tick = card.querySelector("[data-ranked-done]");
    if (tick) tick.hidden = !done;
    set("[data-ranked-mine]", local
      ? `${speedText(Number(local.wpm), UNIT)}, ${Math.floor(Number(local.acc) || 0)}% accuracy`
      : svc && Number(svc.wpm) > 0 ? speedText(Number(svc.wpm), UNIT) : "");
    set("[data-ranked-place]", svc && Number(svc.rank) > 0
      ? (Number(svc.total) >= Number(svc.rank) ? `${ordinal(Number(svc.rank))} of ${whole(svc.total)}` : ordinal(Number(svc.rank)))
      : "");
    set("[data-ranked-reset]", resetText(win, now));
    const go = card.querySelector("[data-ranked-go]");
    if (go) go.textContent = out ? "Sign in" : done ? "Try again" : "Start";
  }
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

/* { <board>: { wpm, rank, period } } for the boards you are on. */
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
      if (d.me) got[b] = { ...d.me, period: d.period };
    } catch { /* a board that could not be read shows no figure */ }
  }));
  return { got };
}

async function paintPlaces() {
  const who = handle();
  mine = null;
  rating = null;
  paintCards();
  paintStart();
  paintStanding();
  if (!who) return;
  const lb = await import("../net/lb-api.js");
  const [p, r] = await Promise.allSettled([places(), lb.getMyRating()]);
  if (handle() !== who) return;
  if (p.status === "fulfilled") mine = p.value;
  if (r.status === "fulfilled" && r.value && r.value.tier) rating = r.value.tier.name;
  paintCards();
  paintStanding();
}

function remember() {
  try { localStorage.setItem(CHOICE_KEY, JSON.stringify(state)); } catch {}
}

function wire() {
  el.test.addEventListener("change", () => {
    const t = TESTS.find((x) => x.id === el.test.value) || TESTS[0];
    state.test = t.id;
    if (!t.lengths.includes(state.length)) state.length = t.id === "time" ? "time-60" : t.id === "words" ? "words-50" : t.lengths[0];
    remember();
    paintChoice();
  });
  el.length.addEventListener("change", () => { state.length = el.length.value; remember(); paintChoice(); });
  el.pn.addEventListener("change", () => { state.pn = el.pn.checked; remember(); paintStart(); paintStanding(); });
  window.addEventListener("storage", () => { paintCards(); paintStart(); paintStanding(); });
}

async function boot() {
  wire();
  paintChoice();
  paintCards();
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
