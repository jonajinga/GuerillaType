/* /leaderboards/?board=<id>: one board, painted from GET /lb/:board,
   with where you stand on it, your boards, and every board in three
   choices (release 275; the owner's design of December 1, 2026, "Boards,
   Redesigned", which follows release 202).

   From the top of the page:
   - Where you stand on the board shown, signed in (lb/standing.js):
     "12th of 1,204 this week · 60 seconds · English", the gap to the
     next place and to the top ten with exact speeds, and one button
     that starts that ranked run ("Try for 11th", "Get ranked"). Beside
     it the reset, for everyone, and how the period before finished.
   - Your boards, signed in: up to four, from your own runs and pins,
     each with your place, the gap, Start and Board.
   - Every board, in three choices (lb/picker.js, lb/picker-ui.js):
     What, Which and Language, rows of chips that never wrap; a box that
     finds a board by words; and the boards of the What chosen, the ones
     with typists first, then the empty ones, marked Open, with Take 1st
     place.
   - The board, a real table: the top ten, the places far from yours
     folded into one row that opens, and the places around yours. The
     period is a row of tabs over it.

   Every choice is kept in this browser (tt:lb-choice, and the word list
   in tt:lb-lang, which the Ranked runs page reads too) and in the
   address, so a board can be shared. The address wins over the browser.

   Who asks for what, which is the part of this page that matters most:

   - The board loads on open, for everyone (plans/quiet.md, section 7,
     answer 2), and so do the figures of the list in Change board's
     sheet (GET /lb/hub: each board's count, first place and, signed
     in, your place) and the period before the one shown (how it
     finished). Signed out, each is the public answer, the same for
     everyone, with no cookie, and the service keeps nothing about the
     request (the privacy page, "Looking at the boards").

   - A signed-in person's board is personal: their own row and rank
     even outside the top 100, the five places either side of it, the
     people they blocked left out, and a friends filter. Your boards are
     worked out in the browser and ask for nothing.

   Nothing on the page is free text from anyone: a row is a generated
   handle, numbers and a date. Report has three fixed reasons and no box
   to type in, Block takes one press. Every action that changes anything
   is a request the person made by pressing its button.

   Play (the owner, 14 November 2026): one filled button under the
   board starts a ranked run of the board on screen, by the Ranked runs
   page's address, always on the person's own keyboard layout setting.
   When More filters shows another layout's board, the label says which
   layout the run will use ("Play on QWERTY (US)"). Signed out it reads
   "Sign in to play". It shows only once the service has answered for
   the board on screen, so Play is never a dead button. */

import { fillDisc } from "../social/person.js";
import { setCodename, rankFor, flagFor, PROVEN } from "../social/rank-tag.js";
import { flagNode } from "../social/name-flags.js";
import { rankByNo } from "../engine/rank.js";
import { kindById, kindOfBoard, boardOfChoice, isLanguage, periodTabs, optionName, hasWordList } from "../lb/picker.js";
import { mountSearch } from "../lb/search-ui.js";
import { mountPicker, leftShort, links } from "../lb/picker-ui.js";
import { myPicture } from "../social/my-picture.js";
import { forgetOwn } from "../lb/percentile.js";
import { boardName, isBoard, FIRST_DAY, errorText, watchUrl, ordinal, longDate, periodName, periodPhrase } from "../lb/boards.js";
import { setCount } from "../util/count.js";
import { placeLine, gapLine, gapFigures, goalLabel, foldBoard, foldText, yourBoards, periodWords, fieldOf } from "../lb/standing.js";
import { mountFinder } from "../lb/finder.js";
import { mountFindField, matchIndex } from "../lb/find-field.js";
import { whenText, tick } from "../lb/countdown.js";
import { boardFor, boardSpec, boardTest, boardLang, periodOf, periodStart, windowOf, shiftPeriod, layoutName, isRankedLayout, testHasLanguages, QUOTE_BOARD_RE } from "../engine/ranked.js";
import { confirmModal } from "../util/modal.js";
import { getActive } from "../profiles.js";
import { pinsOf } from "../engine/pins.js";
import { speedUnit, speedValue, speedText, fillUnitLabels } from "../util/speed-unit.js";
import { swipeToClose } from "../util/sheet-swipe.js";
import { icon } from "../util/icons.js";
import { shownAccuracy } from "../util/number-look.js";
import { exactTime } from "../util/exact-time.js";
import { isRatedBoard } from "../engine/rating.js";
import { verifiedMark } from "../lb/verified.js";

const $ = (id) => document.getElementById(id);
const el = {
  status: $("lb-status"),
  boardBox: $("lb-board"),
  heading: $("lb-heading"),
  caption: $("lb-caption"),
  summary: $("lb-summary"),
  reset: $("lb-reset"),
  resetSaid: $("lb-reset-said"),
  open: $("lb-filters-open"),
  controls: $("lb-controls"),
  link: $("lb-link"),
  linkA: $("lb-link-a"),
  linkName: $("lb-link-name"),
  play: $("lb-play"),
  win: $("lb-window"),
  prev: $("lb-prev"),
  next: $("lb-next"),
  period: $("lb-period"),
  near: $("lb-near"),
  me: $("lb-me"),
  rows: $("lb-rows"),
  empty: $("lb-empty"),
  moreOpen: $("lb-more-open"),
  more: $("lb-more"),
  remove: $("lb-remove"),
  report: $("lb-report"),
  reportWho: $("lb-report-who"),
  entry: $("lb-entry"),
  /* Where you stand (release 275). */
  stand: $("lb-stand"),
  standMain: $("lb-stand-main"),
  standPlace: $("lb-stand-place"),
  standGap: $("lb-stand-gap"),
  standFigs: $("lb-stand-figs"),
  standGo: $("lb-stand-go"),
  standTitle: $("lb-stand-title"),
  standWhen: $("lb-stand-when"),
  press: $("lb-press"),
  standLast: $("lb-stand-last"),
  /* Your boards and the list. */
  yours: $("lb-yours"),
  yoursList: $("lb-yours-list"),
  list: $("lb-list"),
};
/* The Filters sheet, "More filters" since release 275. */
const f = {
  sheet: $("lb-filters"),
  win: $("lb-window-pick"),
  winField: $("lb-window-field"),
  layout: $("lb-layout"),
  layoutField: $("lb-layout-field"),
  who: $("lb-who"),
  whoField: $("lb-who-field"),
};
/* The parts of a row's sheet. */
const sheet = {
  disc: $("lb-entry-disc"),
  title: $("lb-entry-title"),
  place: $("lb-entry-place"),
  speed: $("lb-entry-speed"),
  acc: $("lb-entry-acc"),
  con: $("lb-entry-con"),
  time: $("lb-entry-time"),
  timeRow: $("lb-entry-time-row"),
  layoutRow: $("lb-entry-layout-row"),
  layout: $("lb-entry-layout"),
  date: $("lb-entry-date"),
  beatRow: $("lb-entry-beat-row"),
  beat: $("lb-entry-beat"),
  watch: $("lb-entry-watch"),
  race: $("lb-entry-race"),
  follow: $("lb-entry-follow"),
  note: $("lb-entry-note"),
  more: $("lb-entry-more"),
  profile: $("lb-entry-profile"),
  report: $("lb-entry-report"),
  block: $("lb-entry-block"),
  close: $("lb-entry-close"),
};

/* Where Add friend sends a visitor who is not signed in (P3). */
const SIGN_IN = "/settings/#account-card";
/* The language of the boards, remembered in this browser, as the
   Ranked runs page and Compete read it. */
const LANG_KEY = "tt:lb-lang";
/* Every other choice (release 275): { kind, test, win, layout }. */
const CHOICE_KEY = "tt:lb-choice";
/* The boards an account service from before release 31 has: all time
   for the three tests, a day for the daily boards, the year. */
const OLD_TESTS = new Set(["time-15", "time-60", "words-50", "daily", "year"]);
/* The places a board shows before the first fold. */
const TOP = 10;

const params = new URLSearchParams(location.search);
const kept = (() => { try { return JSON.parse(localStorage.getItem(CHOICE_KEY) || "null") || {}; } catch { return {}; } })();
/* The word list the page opens in: the one chosen last on this device
   (the Ranked runs page reads it too); before any choice, the language
   of the person's word list setting when it has boards; else English. */
function startLang() {
  try {
    const l = localStorage.getItem(LANG_KEY);
    if (isLanguage(l)) return l;
  } catch {}
  try {
    const p = getActive();
    const l = String((p && p.settings && p.settings.language) || "").split("-")[0];
    if (isLanguage(l)) return l;
  } catch {}
  return "en";
}
let lang = startLang();
/* It opens on the board chosen last on this device, or 60 seconds. */
let kind = "timed";
let test = "time-60";
{
  const k = kindById(kept.kind);
  if (k && k.tests && !k.own && k.tests.includes(kept.test)) { kind = k.id; test = kept.test; }
}
/* A game or a group of endless runs, which has its boards on a page of
   its own: the one the second choice names. */
let link = null;
{
  const b = params.get("board");
  if (isBoard(b)) {
    test = boardTest(b);
    kind = kindOfBoard(b) || kind;
    if (testHasLanguages(test)) lang = boardLang(b);
  } else {
    const k = params.get("kind") || location.hash.slice(1);
    if (k === "games" || k === "endless" || k === "service") { kind = k; link = params.get("pick") || ""; }
  }
}
/* The window of a test's board, and the period on screen: null is the
   one that is running now (this week, today, this year). A board opens
   on this week (L2), or the window chosen last. */
let win = ["week", "month", "season", "all"].includes(kept.win) && !params.get("board") ? kept.win : "week";
let period = null;
{
  const p = params.get("period");
  const w = windowOf(p);
  const spec = boardSpec(boardFor(test, lang));
  if (spec && spec.windowed && (w === "week" || w === "month" || w === "season" || w === "all")) { win = w; period = p; }
  if (spec && !spec.windowed && w && w === fixedWindow(spec)) period = p;
  /* Only a period that has begun and is over; the one running now is null. */
  if (period && period !== "all") {
    const start = periodStart(period);
    if (start == null || start > Date.now() || period === periodOf(windowOf(period), Date.now())) period = null;
  }
  if (period === "all") period = null;
}
let layout = isRankedLayout(params.get("layout")) ? params.get("layout") : !params.get("board") && isRankedLayout(kept.layout) ? kept.layout : "";
let friends = false;
/* An account service from before release 31: no windows, languages for
   the daily boards only, no layouts, no near me. Found out from its
   first answer, and the page then shows what it has. */
let legacy = false;
/* A quote's own board (release 37; plans/boards.md, Q1): the quote's
   id, when the address names one the service has a board for. Its board
   is kept for all time, with no windows and no languages. It is reached
   from the quote itself, not from the three choices. */
let quote = null;
const QUOTE_OPTION = "quote";
let account = null;         // the account module
let api = null;             // net/lb-api.js
let addFriend = null;       // social/add-friend.js
let standing = new Map();   // where this person stands with each handle asked about (release 83)
let seq = 0;                // the newest board request; older answers are dropped
let current = null;         // the board on screen, as the server sent it
let nearRows = null;        // the five places either side of yours, when yours is past the top
let last = null;            // the period before the one shown, as the server sent it
let shown = null;           // the entry in the open sheet
let skew = 0;               // the service's clock minus this device's, in ms
let asked = null;           // the board, period and layout last asked for: Find a codename asks for the same
let openFolds = new Set();  // the folded places opened on this board
const hubs = new Map();     // GET /lb/hub by language: each board's count, first place and your place

function fixedWindow(spec) {
  return spec.daily ? "day" : spec.weekly ? "week" : spec.yearly ? "year" : spec.windowed ? null : "all";
}
const board = () => quote || boardFor(test, testHasLanguages(test) ? lang : "en");
const spec = () => boardSpec(board());
const now = () => Date.now() + skew;
/* The window of the board on screen, and the period that is running in it. */
const winNow = () => (spec().windowed ? win : fixedWindow(spec()));
const periodNow = () => (winNow() === "all" ? "all" : periodOf(winNow(), now()));
const shownPeriod = () => period || periodNow();

const signedIn = () => !!(account && account.getAccount());
const myHandle = () => (signedIn() ? account.getAccount().user.handle : null);

function say(text) {
  el.status.textContent = text || "";
  el.status.hidden = !text;
}

const whole = (n) => Number(n).toLocaleString("en-US");
/* Each reader sees the boards in their own speed unit
   (util/speed-unit.js), to two places as every speed is (release 257),
   which is all a board keeps. The boards keep wpm. */
const UNIT = speedUnit();
fillUnitLabels(document, UNIT);

/* The run of a board, by the Ranked runs page's address; a quote's
   board types the quote. */
const runHref = (b) => (QUOTE_BOARD_RE.test(b) ? `/practice/?${new URLSearchParams({ mode: "quote", quote: "id", qid: b })}` : `/practice/?${new URLSearchParams({ ranked: b })}`);
const boardHref = (b) => `/leaderboards/?board=${encodeURIComponent(b)}`;

/* The address says which board, window and layout is on screen, so a
   link to a board opens that board, and this browser keeps the choice.
   replaceState, not pushState: a filter is not a navigation worth a
   Back press each. */
function writeAddress() {
  const q = new URLSearchParams();
  if (linkKind()) {
    q.set("kind", kind);
    if (link) q.set("pick", link);
    try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
    return;
  }
  q.set("board", board());
  if (spec().windowed ? (win !== "week" || period) : period) q.set("period", shownPeriod());
  if (layout) q.set("layout", layout);
  try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
  if (!quote) {
    try { localStorage.setItem(CHOICE_KEY, JSON.stringify({ kind, test, win, layout })); } catch {}
  }
}

const linkKind = () => { const k = kindById(kind) || {}; return !!(k.link || k.href); };
/* The rows a link kind leads to: a game or a group's page each, or
   Service (release 311), one page. */
const linkRows = (id) => {
  const k = kindById(id) || {};
  if (k.href) return [{ id: k.id, title: "Service board", href: k.href, whole: true }];
  return links()[id] || [];
};
const linkName = (g) => (g.whole ? g.title : `${g.title} boards`);

/* The three choices and the period's tabs show the board on screen; the
   More filters sheet shows what applies to it. */
function paintControls() {
  const s = spec();
  const tabs = linkKind() || legacy ? [] : quote ? [{ id: "all", name: "All time" }] : periodTabs(s, s.yearly ? (period || periodNow()) : null);
  picker.paint({
    kind, test, quote: !!quote, lang, link,
    win: period ? "" : s.windowed ? win : fixedWindow(s),
    periods: tabs,
  });
  f.win.value = win;
  f.winField.hidden = !s.windowed || legacy;
  f.layout.value = layout;
  f.layoutField.hidden = legacy;
  f.who.value = friends ? "friends" : "";
  f.whoField.hidden = !signedIn();
  /* More, with Remove my entries, is there only signed in (the owner's
     look-round of 15 November 2026). */
  el.moreOpen.hidden = !signedIn();
  if (!signedIn() && el.more.open) el.more.close();
  el.controls.hidden = false;
  /* The board's name, before its rows come: Change board sits beside
     it, so a choice can be made whether the board loads or not. */
  if (!linkKind() && (!current || current.board !== board())) { el.heading.textContent = boardName(board()); paintVerified(board()); }
  if (finder) finder.show();
  paintLink();
  paintYoursMark();
  paintMirrors();
}

/* The filters on the page (release 508): Test, Language, Layout and
   Who, each a pop-up button beside the period's tabs. Each copies the
   list of its select in a sheet (Which and Language in Change board,
   Layout and Who in More filters), and a choice here is made there, so
   there is one of each to keep. One that does not apply to the board
   on screen is not shown. */
const mirrors = [...document.querySelectorAll("select[data-lb-mirror]")].map((m) => ({ m, src: $(m.dataset.lbMirror), field: m.closest(".lb-filter") }));
function paintMirrors() {
  for (const { m, src, field } of mirrors) {
    const gone = !src || !src.options.length || !!src.closest("[hidden]") || linkKind();
    if (field) field.hidden = gone;
    if (gone) continue;
    m.replaceChildren(...[...src.options].map((o) => new Option(o.textContent, o.value)));
    m.value = src.value;
    const t = field && field.querySelector(".pop__text");
    if (t) t.textContent = m.selectedIndex >= 0 ? m.options[m.selectedIndex].textContent : "";
  }
}
for (const { m, src } of mirrors) {
  m.addEventListener("change", () => {
    if (!src) return;
    src.value = m.value;
    src.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

/* Your boards: the one on screen is marked. */
function paintYoursMark() {
  const on = quote || linkKind() ? null : board();
  for (const b of el.yoursList.querySelectorAll("[data-board]")) {
    if (b.dataset.board === on) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  }
}

/* Games and Endless: the choice leads to the page of the game or the
   group, which has its boards. */
function paintLink() {
  const on = linkKind();
  el.link.hidden = !on;
  if (!on) return;
  seq++;
  current = null;
  el.boardBox.hidden = true;
  el.stand.hidden = true; el.stand.setAttribute("data-painted", "");
  say("");
  const list = linkRows(kind);
  const one = list.find((x) => x.id === link) || list[0];
  if (!one) { el.link.hidden = true; return; }
  link = one.id;
  el.linkA.href = one.href;
  el.linkName.textContent = linkName(one);
  el.heading.textContent = (kindById(kind) || {}).name || "Leaderboard";
  paintVerified(null);
  picker.paint({ kind, test, quote: false, lang, link, win: "", periods: "none" });
  paintList();
}

/* The window's name between its arrows, and how far they go: back to
   the first period with an entry, forward to the one running now. */
function paintWindow(data) {
  const w = winNow();
  const p = data ? data.period : shownPeriod();
  el.win.hidden = w === "all" || legacy && w !== "day";
  el.period.textContent = periodName(p, now());
  const word = w === "day" ? "day" : w === "year" ? "year" : w;
  el.prev.setAttribute("aria-label", `The ${word} before`);
  el.next.setAttribute("aria-label", `The ${word} after`);
  const before = shiftPeriod(p, -1);
  const first = data && data.first ? data.first : null;
  const floor = w === "day" ? FIRST_DAY : w === "year" ? "2026" : first;
  el.prev.disabled = !before || !floor || before < floor || (first != null && before < first && w !== "day");
  el.next.disabled = !period;
}

async function loadApi() {
  if (!api) api = await import("../net/lb-api.js");
  return api;
}

async function load() {
  const mine = ++seq;
  say("Loading the board…");
  try {
    const lb = await loadApi();
    const s = spec();
    const opts = {
      period: legacy ? (s.windowed ? undefined : period || undefined) : shownPeriod(),
      layout: legacy ? undefined : layout || undefined,
      friends: signedIn() && friends,
    };
    asked = { board: board(), period: opts.period, layout: opts.layout };
    const data = await lb.getBoard(board(), opts);
    if (mine !== seq) return;
    /* An older service answers a board it knows without `version`. */
    if (!legacy && !data.version) { legacy = true; paintControls(); }
    current = data;
    nearRows = null;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    render(data);
    /* Yours past the top: the five places either side of it. */
    const me = data.me;
    if (!legacy && !friends && me && me.rank > TOP + 5 && !(data.entries || []).some((e) => e.rank === me.rank - 1)) {
      try {
        const n = await lb.getBoard(board(), { ...opts, friends: false, near: true });
        if (mine !== seq) return;
        if (n && n.near && Array.isArray(n.entries)) { nearRows = n.entries; render(current); }
      } catch { /* the board stands without them */ }
    }
    loadLast(mine);
  } catch (err) {
    if (mine !== seq) return;
    /* A closed period the service will not give (a link from before
       its first): the one running now. */
    if (err && err.code === "bad_period" && period) { period = null; go(); return; }
    /* An older service does not know this board, window or layout:
       show its own board of the same kind, quietly. */
    if (!legacy && err && /^(bad_period|no_board|bad_layout)$/.test(err.code || "")) {
      legacy = true;
      quote = null;
      if (!OLD_TESTS.has(test)) { test = "time-15"; kind = "timed"; }
      if (test !== "daily") lang = "en";
      win = "all"; period = null; layout = "";
      writeAddress();
      paintControls();
      load();
      return;
    }
    el.boardBox.hidden = true;
    el.stand.hidden = true; el.stand.setAttribute("data-painted", "");
    el.play.hidden = true;
    say(err && err.offline ? "The boards could not be reached. Check the connection and try again." : errorText(err));
  }
}

/* How the period before the one shown finished: your place on it, or,
   when you were not on it, its first place. Not for all time, a closed
   period or the friends filter. */
async function loadLast(mine) {
  last = null;
  paintLast();
  if (legacy || friends || period || !current || current.period === "all") return;
  const before = shiftPeriod(current.period, -1);
  if (!before) return;
  try {
    const lb = await loadApi();
    const d = await lb.getBoard(board(), { period: before, layout: layout || undefined });
    if (mine !== seq) return;
    last = d;
    paintLast();
  } catch { /* a period the service will not give shows nothing */ }
}
function paintLast() {
  const d = last;
  let text = "";
  if (d && d.period) {
    const w = windowOf(d.period);
    const name = w === "day" ? "Yesterday" : w === "year" ? d.period : `Last ${w}`;
    const top = (d.entries || []).find((e) => e.rank === 1);
    if (d.me && d.me.rank > 0) text = `${name}: you finished ${ordinal(d.me.rank)}${Number(d.total) >= d.me.rank ? ` of ${whole(d.total)}` : ""}, ${speedText(d.me.wpm, UNIT)}.`;
    else if (top) text = `${name}: ${top.handle} finished first, ${speedText(top.wpm, UNIT)}.`;
  }
  el.standLast.textContent = text;
  el.standLast.hidden = !text;
}

/* A change of test, window, language, layout or who: the address, the
   controls, and the board again. */
function go() {
  openFolds = new Set();
  el.play.hidden = true;
  writeAddress();
  paintControls();
  load();
  paintList();
}

/* "Resets in 4 h 12 min 09 s", by the service's clock, ticking each
   second (release 93). The ticking words are hidden from screen
   readers, which read "Resets at 7:00 PM your time." beside them,
   changed only when the reset does; the same words are the title. */
let saidAt = 0;
const WINDOW_SAID = { day: "Today", week: "This week", month: "This month", season: "This season", year: "This year" };
function paintReset() {
  const at = current && Date.parse(current.resetsAt);
  /* A window that has closed has no reset: its name stands there. */
  if (current && period && current.period === period) {
    const name = periodName(period, now());
    el.reset.textContent = name;
    if (el.standWhen) el.standWhen.hidden = true;
    el.reset.title = "";
    el.reset.hidden = false;
    if (el.resetSaid) el.resetSaid.textContent = name;
    saidAt = 0;
    return;
  }
  if (!Number.isFinite(at) || (current && current.period === "all")) { el.reset.textContent = ""; el.reset.hidden = true; if (el.standWhen) el.standWhen.hidden = true; if (el.resetSaid) el.resetSaid.textContent = ""; saidAt = 0; return; }
  const left = at - now();
  if (left <= 0) { el.reset.hidden = true; period = null; load(); return; }
  el.reset.textContent = `Resets in ${leftShort(left)}`;
  const leftNow = document.getElementById("lb-stand-left");
  if (leftNow && leftNow.textContent !== leftShort(left)) leftNow.textContent = leftShort(left);
  if (el.standWhen) { el.standWhen.textContent = WINDOW_SAID[winNow()] || ""; el.standWhen.hidden = !el.standWhen.textContent; }
  if (saidAt !== at) {
    const when = whenText(at, now());
    const said = `Resets ${when}.`;
    el.reset.title = said;
    if (el.resetSaid) el.resetSaid.textContent = said;
    saidAt = at;
  }
  el.reset.hidden = false;
}
tick(() => { if (current) paintReset(); });

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const closed = data.period !== "all" && data.period !== periodNow() && !(legacy && !data.resetsAt && spec().windowed);
  el.heading.textContent = boardName(data.board);
  paintVerified(data.board);
  paintWindow(data);
  paintReset();
  const total = friends ? entries.length : Number(data.total) || entries.length;
  /* The table's caption, on the page (release 508): the period, what
     the board is, the layout when one is chosen, who is shown, and how
     many are on it: "This week · 60 seconds · English · everyone ·
     1,204 typists". The line under the table that said how many is
     gone, since the caption says it. */
  const parts = [periodName(data.period, now()), fieldOf(data.board) || boardName(data.board)];
  if (data.layout && layoutName(data.layout)) parts.push(layoutName(data.layout));
  parts.push(friends ? "friends" : "everyone");
  if (total) parts.push(`${whole(total)} ${total === 1 ? "typist" : "typists"}`);
  el.caption.textContent = parts.join(" · ");
  el.summary.textContent = "";
  if (el.press) el.press.hidden = !entries.length;
  el.near.hidden = true;

  paintRows(data, entries);
  el.empty.hidden = entries.length > 0;
  $("lb-empty-text").textContent = friends
    ? "None of your friends is on this board yet."
    : closed ? "Nobody was on this board." : "Nobody is on this board yet.";
  paintMe(data);
  paintStand(data, closed);
  paintPlay();
  paintControls();
  el.boardBox.hidden = false;
}

/* Where you stand (the owner's design): your place and its field, the
   gap in plain words, and one button for that run. The reset beside it
   is there for everyone. */
function paintStand(data, closed) {
  el.stand.hidden = false; el.stand.setAttribute("data-painted", "");
  const on = signedIn() && !friends && !closed && !legacy;
  el.standMain.hidden = !on;
  if (!on) { el.stand.removeAttribute("data-figs"); return; }
  const me = data.me && data.me.rank > 0 ? data.me : null;
  const stand = { rank: me ? me.rank : 0, total: data.total, period: data.period, board: data.board, now: now() };
  /* The card's small line names the board and its period ("Your place
     this week · 60 seconds · English"); the large one is the place and
     its field ("12th of 1,204"), or that you are not on it yet. */
  const when = periodWords(data.period, now());
  el.standTitle.textContent = `Your place${when === "all time" ? "" : ` ${when}`} · ${fieldOf(data.board)}`;
  el.standPlace.textContent = "";
  if (me) {
    el.standPlace.append(ordinal(me.rank));
    if (Number(data.total) >= me.rank) el.standPlace.append(" ", span("lb-stand__of", `of ${whole(data.total)}`));
  } else el.standPlace.textContent = "Not on it yet";
  void placeLine; void stand; void setCount;
  const rows = [...(data.entries || []), ...(nearRows || [])];
  el.standGap.textContent = gapLine({ me, rows, unit: UNIT, total: data.total });
  el.standGap.hidden = !el.standGap.textContent;
  const gaps = gapFigures({ me, rows, unit: UNIT }).map((g) => [`To ${g.to}`, g.by, g.unit]);
  const ends = Date.parse(data.resetsAt) - now();
  if (gaps.length && data.period !== "all" && ends > 0) gaps.push(["Time left", leftShort(ends), when, "lb-stand-left"]);
  el.standFigs.replaceChildren(...gaps.map(([name, value, small, id]) => {
    const box = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), v = span("", value), s = document.createElement("small");
    dt.textContent = name;
    if (id) v.id = id;
    s.textContent = small;
    dd.append(v, " ", s);
    box.append(dt, dd);
    return box;
  }));
  el.standFigs.hidden = !gaps.length;
  el.standGap.classList.toggle("visually-hidden", gaps.length > 0);
  el.stand.toggleAttribute("data-figs", gaps.length > 0 && gaps.at(-1)[0] === "Time left");
  el.standGo.textContent = goalLabel(me);
  el.standGo.href = runHref(data.board);
}

/* Verified (rating plan, P3): on a rated board every row is a run the
   server replayed, so the mark is drawn once beside the heading and each
   row's spoken label ends ", verified". A layout board is its base's. */
function ratedHere(b) { return !!b && isRatedBoard(String(b).split("~")[0]); }
function paintVerified(b) {
  el.heading.parentElement.querySelector(".ranked-result__verified")?.remove();
  if (ratedHere(b)) el.heading.after(verifiedMark({ link: false }));
}

/* The board: the top ten, then the places far from yours folded into
   one row that opens, then the places around yours (lb/standing.js
   foldBoard). Friends lists everyone the service sent. */
function paintRows(data, entries) {
  const me = myHandle();
  const mine = me && data.me ? data.me : null;
  /* Your own row joins the places around it when the top 100 does not
     hold it. */
  const near = mine && !entries.some((e) => e.handle === me) ? [...(nearRows || []), mine] : nearRows;
  const items = friends ? entries : foldBoard({ rows: entries, near, mine: mine ? mine.rank : 0, top: TOP, open: openFolds });
  el.rows.textContent = "";
  for (const x of items) el.rows.appendChild(x.fold ? foldRow(x) : row(x, me, mine));
}

/* "31 places between": a press opens the places it holds. Past the top
   100 the service sends none, so it is a line with nothing to press. */
function foldRow(x) {
  const tr = document.createElement("tr");
  tr.className = "lb__fold";
  const td = document.createElement("td");
  td.colSpan = 6;
  if (x.rows.length) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lb__fold-btn";
    b.setAttribute("aria-expanded", "false");
    b.textContent = foldText(x);
    b.addEventListener("click", () => {
      openFolds.add(x.id);
      render(current);
      const first = el.rows.querySelector(`tr[data-rank="${x.from}"] .lb__open`);
      if (first) { try { first.focus({ preventScroll: true }); } catch {} }
    });
    td.appendChild(b);
  } else {
    td.appendChild(span("lb__fold-text", foldText(x)));
  }
  tr.appendChild(td);
  return tr;
}

/* The keyboard layout setting of the profile in use: every run is
   typed on it, whatever the board on screen is filtered to. */
function ownLayout() {
  try {
    const p = getActive();
    const id = p && p.settings && p.settings.layout;
    return isRankedLayout(id) ? id : "qwerty";
  } catch {
    return "qwerty";
  }
}

/* Play: the board the service answered for, on your own layout; when
   the board shown is another layout's, the label says which layout the
   run uses. Signed out, the way to sign in. */
function paintPlay() {
  if (!current) { el.play.hidden = true; return; }
  /* A quote's board: Play types the quote, for anyone; the run can be
     sent to the board from its card afterwards (Q2). */
  if (quote && current.board === quote) {
    el.play.href = `/practice/?${new URLSearchParams({ mode: "quote", quote: "id", qid: quote })}`;
    el.play.textContent = "Play";
  } else if (signedIn()) {
    const mine = ownLayout();
    const shownLayout = legacy ? "" : current.layout || layout;
    el.play.href = `/practice/?${new URLSearchParams({ ranked: current.board })}`;
    el.play.textContent = isRankedLayout(shownLayout) && shownLayout !== mine ? `Play on ${layoutName(mine)}` : "Play";
  } else {
    el.play.href = SIGN_IN;
    el.play.textContent = "Sign in to play";
  }
  el.play.hidden = false;
}

/* A run of yours waiting for review (release 246), seen by you alone.
   Not being on the board is said at the top, in Your place. */
function paintMe(data) {
  el.me.textContent = "";
  const wait = signedIn() && !friends && Array.isArray(data.pending) && data.pending.length ? data.pending[0] : null;
  el.me.hidden = !wait;
  if (wait) {
    const p = document.createElement("p");
    p.className = "lb__me-none";
    p.dataset.pending = "1";
    p.textContent = `Your run of ${speedText(wait.wpm, UNIT)} is waiting for review. It goes on the board once it is checked.`;
    el.me.appendChild(p);
  }
}

/* The disc that stands for a person (P4): their picture (release 38),
   which the board sends only while their profile is public (A10), or
   the first letter of the handle. Your own row shows the picture you
   chose, on your own screen, whether or not your profile is public. */
const picOf = (e) => (e && myHandle() && e.handle === myHandle() ? myPicture() : (e && e.pic) || "");
/* `patch: false` where the rank is written beside it with its insignia
   (the sheet), so the person shows one insignia (release 252). */
const paintDisc = (node, e, opts) => fillDisc(node, e && e.handle, picOf(e), e && e.rankNo, undefined, { ...opts, proven: true });

function cell(text, cls, tag = "td") {
  const td = document.createElement(tag);
  if (cls) td.className = cls;
  if (text != null) td.textContent = text;
  return td;
}

function span(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}

/* "Nov 28", or "Nov 28, 2025" from another year: when a run was typed,
   in the reader's own time. */
function shortDate(v) {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const other = d.getFullYear() !== new Date(now()).getFullYear();
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(other ? { year: "numeric" } : {}) });
}

/* A row's action (the owner's design): Try again on your own row, Race
   on the place just above yours, Watch on any other run with a replay.
   Its words show from 640 px; under that the icon stands, and the words
   are still its name. */
function actionCell(e, mine) {
  const td = cell(null, "lb__act");
  const isMe = mine && e.handle === mine.handle;
  if (isMe && !quote && current) {
    const a = document.createElement("a");
    a.className = "btn btn--quiet btn--small lb__act-btn";
    a.href = runHref(current.board);
    a.addEventListener("click", (ev) => ev.stopPropagation());
    a.innerHTML = icon("rotate-ccw");
    a.appendChild(span("lb__act-word", "Try again"));
    td.appendChild(a);
    return td;
  }
  if (!e.proof) return td;
  const race = !!(mine && mine.rank > 1 && e.rank === mine.rank - 1);
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--quiet btn--small lb__act-btn";
  b.innerHTML = icon(race ? "flag" : "play");
  const word = race ? "Race" : "Watch";
  b.appendChild(span("lb__act-word", word));
  b.setAttribute("aria-label", `${word} ${e.handle}, ${ordinal(e.rank)}`);
  b.addEventListener("click", (ev) => { ev.stopPropagation(); openProof(b, word, race, e); });
  td.appendChild(b);
  return td;
}

function row(e, me, mine) {
  const tr = document.createElement("tr");
  tr.dataset.handle = e.handle;
  tr.dataset.rank = String(e.rank);
  const isMe = me && e.handle === me;
  if (isMe) { tr.classList.add("is-me"); tr.setAttribute("aria-current", "true"); }

  /* The first three are plain rows; their number sits on a medal's
     color (P5). */
  const rank = cell(null, "lb__rank");
  rank.appendChild(span(e.rank <= 3 ? `lb__n lb__medal lb__medal--${e.rank}` : "lb__n", String(e.rank)));
  tr.appendChild(rank);

  /* The typist is the row's header. The handle is the row's one
     control: it opens the sheet. The row itself takes the press too
     (release 250); a press on the button bubbles here, so the sheet
     opens once; the keyboard and a screen reader still have the
     button. */
  tr.classList.add("lb__row");
  tr.addEventListener("click", () => openEntry(e));
  const who = cell(null, "lb__who", "th");
  who.setAttribute("scope", "row");
  const disc = span("lb__disc", "");
  disc.setAttribute("aria-hidden", "true");
  paintDisc(disc, e);
  /* The name, the flag and "(you)" in one line that wraps (release
     250): each keeps its own room, so none is drawn over another. */
  const line = span("lb__who-line", "");
  const said = ratedHere(current && current.board) ? span("visually-hidden", ", verified") : null;
  const open = document.createElement("button");
  open.type = "button";
  open.className = "lb__open";
  open.setAttribute("aria-haspopup", "dialog");
  const name = span("codename", String(e.handle || ""));
  const flag = flagNode(flagFor(e.handle));
  /* A space before the flag, in a text node of its own: a long name
     breaks there, so the name itself is never split to keep the flag
     beside it, and the name's own text stays the handle. */
  if (flag) name.append(" ", flag);
  open.append(name);
  const r = rankByNo(rankFor(e.handle, e.rankNo, PROVEN));
  if (r) open.append(" ", span("lb__rk", r.name));
  line.appendChild(open);
  if (said) line.appendChild(said);
  /* Yours is marked in words as well as by its color. */
  if (isMe) line.appendChild(span("lb__you", "(you)"));
  /* The place just above yours is the one to beat, and says so. */
  if (mine && mine.rank > 1 && e.rank === mine.rank - 1 && !isMe) line.appendChild(span("lb__target", "your target"));
  who.append(disc, line);
  /* On a phone Accuracy and When leave their columns and stand under
     the name, drawn only there; the cells keep them for a screen
     reader (leaderboards.css). */
  const detail = span("lb__detail", [`${shownAccuracy(e.acc, true)}%`, shortDate(e.at)].filter(Boolean).join(" · "));
  detail.setAttribute("aria-hidden", "true");
  who.append(detail);
  tr.appendChild(who);

  tr.appendChild(cell(speedValue(e.wpm, UNIT), "lb__num lb__wpm"));
  tr.appendChild(cell(`${shownAccuracy(e.acc, true)}%`, "lb__num lb__acc"));
  tr.appendChild(cell(shortDate(e.at), "lb__when"));
  tr.appendChild(actionCell(e, mine));
  return tr;
}

/* ── Every board, in three choices: the list (release 275) ──────────
   The boards of the What chosen, in the language chosen: the ones with
   typists this period first (how many, first place, your place, Start),
   then the empty ones, marked Open, with Take 1st place, which starts
   that run. The figures are GET /lb/hub's, one request a language; an
   older service without it lists the boards with no figures. */
async function hubFor(l) {
  if (!hubs.has(l)) {
    const p = (async () => {
      const lb = await loadApi();
      const signed = signedIn();
      const d = await lb.getHub(l, { anonymous: !signed });
      return new Map((d.boards || []).map((b) => [b.board, b]));
    })();
    p.catch(() => hubs.delete(l));
    hubs.set(l, p);
  }
  return hubs.get(l);
}

let listSeq = 0;
async function paintList() {
  const k = kindById(kind);
  const mineSeq = ++listSeq;
  if (!k || k.own) { el.list.hidden = true; return; }
  if (k.link || k.href) {
    /* A game or a group of endless runs: a row each, to its page. */
    const items = linkRows(kind).map((g) => listItem({ name: linkName(g), href: g.href }));
    el.list.replaceChildren(...items);
    el.list.hidden = !items.length;
    return;
  }
  const many = hasWordList(kind, k.first);
  const l = many ? lang : "en";
  const boards = k.tests.map((t) => ({ test: t, board: boardOfChoice(kind, t, l) })).filter((x) => boardSpec(x.board));
  let figs = null;
  if (document.querySelector('meta[name="gt-api"]')) {
    try { figs = await hubFor(l); } catch { figs = null; }
  }
  if (mineSeq !== listSeq) return;
  const row = (x) => {
    const h = figs ? figs.get(x.board) : null;
    return { ...x, total: h ? Number(h.total) || 0 : null, leader: h && h.leader, me: h && h.me };
  };
  const all = boards.map(row);
  /* Typists first, most first; then the open boards, in the order of
     the choice. With no figures, the order of the choice. */
  const busy = all.filter((x) => x.total > 0).sort((a, b) => b.total - a.total);
  const open = all.filter((x) => !(x.total > 0));
  const items = [...busy, ...open].map((x) => listItem({
    name: k.tests.length > 1 ? optionName(x.test) : boardName(x.board),
    board: x.board, total: x.total, leader: x.leader, me: x.me, figs: !!figs,
  }));
  el.list.replaceChildren(...items);
  el.list.hidden = !items.length;
}

function listItem({ name, href, board: b, total, leader, me, figs }) {
  const li = document.createElement("li");
  li.className = "lb-list__item";
  if (b && b === board() && !quote) li.classList.add("is-shown");
  const main = document.createElement("div");
  main.className = "lb-list__main";
  const title = document.createElement(href ? "a" : "button");
  title.className = "lb-list__name";
  if (href) title.href = href;
  else {
    title.type = "button";
    title.addEventListener("click", () => chooseBoard(b));
    if (b === board() && !quote) title.setAttribute("aria-current", "true");
  }
  title.textContent = name;
  main.appendChild(title);
  const facts = [];
  if (b && figs) {
    if (total > 0) {
      facts.push(`${whole(total)} ${total === 1 ? "typist" : "typists"} ${periodWords(periodOf(fixedWindow(boardSpec(b)) || "week", now()), now())}`);
      if (leader) facts.push(`1st ${leader.handle}, ${speedText(leader.wpm, UNIT)}`);
      if (me && me.rank > 0) facts.push(`you ${ordinal(me.rank)}`);
    } else {
      facts.push("Open");
    }
  }
  if (facts.length) {
    const p = document.createElement("p");
    p.className = "lb-list__facts";
    p.textContent = facts.join(" · ");
    main.appendChild(p);
  }
  li.appendChild(main);
  if (b) {
    const go = document.createElement("a");
    const empty = figs && !(total > 0);
    go.className = `btn ${empty ? "btn--primary" : ""} btn--small lb-list__go`.replace(/\s+/g, " ");
    go.href = runHref(b);
    go.textContent = empty ? "Take 1st place" : "Type";
    go.setAttribute("aria-label", `${empty ? "Take 1st place" : "Type"}: ${boardName(b)}`);
    li.appendChild(go);
  }
  return li;
}

/* A board chosen from the list, a card or the search: the choices
   follow it, and the board shows. */
function chooseBoard(b) {
  if (!isBoard(b)) return;
  quote = null;
  test = boardTest(b);
  kind = kindOfBoard(b) || kind;
  if (testHasLanguages(test)) { lang = boardLang(b); try { localStorage.setItem(LANG_KEY, lang); } catch {} }
  link = null;
  period = null;
  if (finder) finder.close();
  go();
}

/* ── Your boards (release 275) ──────────────────────────────────────
   Signed in: one line of up to four buttons (lb/standing.js
   yourBoards), each naming a board, such as "60 seconds · English"; a
   press shows it here, and the one on screen is marked. Nothing is
   asked of the service for them: your place is in Your place, on the
   board itself. */
function paintYours() {
  if (!signedIn()) { el.yours.hidden = true; return; }
  let p = null;
  try { p = getActive(); } catch {}
  const picks = yourBoards({ runs: (p && Array.isArray(p.sessions)) ? p.sessions : [], pins: pinsOf(p), lang });
  if (!picks.length) { el.yours.hidden = true; return; }
  const on = quote || linkKind() ? null : board();
  el.yoursList.replaceChildren(...picks.map(({ board: b }) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--small lb-yours__btn";
    btn.dataset.board = b;
    btn.textContent = fieldOf(b);
    if (b === on) btn.setAttribute("aria-current", "true");
    btn.addEventListener("click", () => chooseBoard(b));
    li.appendChild(btn);
    return li;
  }));
  el.yours.hidden = false;
}

/* ── A row's sheet ─────────────────────────────────────────────── */
function note(text) {
  sheet.note.textContent = text || "";
  sheet.note.hidden = !text;
}

/* Add friend (release 83), in Follow's place. Signed out it reads "Sign
   in to add friends", on a line of its own, and leads to Sign in (P3).
   Signed in it says where you stand with the row's person once the
   service has said (social/add-friend.js), and is not there for anyone
   either of you has blocked. */
function paintFollow() {
  const b = sheet.follow;
  if (!signedIn()) {
    b.textContent = "Sign in to add friends";
    b.removeAttribute("aria-label");
    b.removeAttribute("aria-disabled");
    b.dataset.friendState = "out";
    return;
  }
  const e = shown;
  const state = e ? standing.get(e.handle) : undefined;
  /* Not known yet: hidden until the answer comes. Known as nothing:
     blocked either way, so no button. */
  b.hidden = !e || e.handle === myHandle() || !state;
  if (state && addFriend) addFriend.paintFriendButton(b, e.handle, state);
}

/* Where this person stands with the row's person, asked when its sheet
   opens, once for each handle. */
async function loadStanding(handle) {
  if (!signedIn() || standing.has(handle)) { paintFollow(); return; }
  try {
    if (!addFriend) addFriend = await import("../social/add-friend.js");
    const s = await addFriend.friendStates([handle]);
    /* No answer: offer the request; a press says what is wrong. */
    standing.set(handle, s ? (s.get(handle) || "") : "none");
  } catch {
    standing.set(handle, "none");
  }
  paintFollow();
}

function openEntry(e, total) {
  if (!current || !el.entry || typeof el.entry.showModal !== "function") return;
  shown = e;
  const mine = e.handle === myHandle();
  const n = Number(total) || Number(current.total) || 0;
  paintDisc(sheet.disc, e, { patch: false });
  setCodename(sheet.title, e.handle, e.rankNo, PROVEN);
  if (mine) sheet.title.append(" (you)");
  sheet.place.textContent = friends ? `${ordinal(e.rank)} among your friends` : `${ordinal(e.rank)} on ${periodPhrase(current.period, now())}`;
  /* The run's speed as the service keeps it, to the hundredth (release
     250); the row keeps one decimal. */
  sheet.speed.textContent = speedValue(e.wpm, UNIT);
  sheet.acc.textContent = `${shownAccuracy(e.acc, true)}%`;
  sheet.con.textContent = `${Math.round(Number(e.consistency) || 0)}%`;
  /* The exact time, where the board's test has no clock of its own: the
     board is ordered by speed, so the time is said only here. */
  sheet.timeRow.hidden = !(Number(e.ms) > 0) || !!(spec() || {}).duration;
  sheet.time.textContent = sheet.timeRow.hidden ? "" : exactTime(e.ms);
  /* The layout the run was typed on, as its typist's setting said
     (L5). The server cannot check it, and older runs have none. */
  sheet.layoutRow.hidden = !layoutName(e.layout);
  sheet.layout.textContent = layoutName(e.layout);
  sheet.date.textContent = longDate(e.at);
  /* For your own entry: the share of the board you are faster than. */
  const beat = mine && !friends && n > 1 ? Math.round(((n - e.rank) / (n - 1)) * 100) : null;
  sheet.beatRow.hidden = beat == null;
  sheet.beat.textContent = beat == null ? "" : `${beat}% of this board`;
  sheet.watch.hidden = !e.proof;
  sheet.watch.disabled = false;
  sheet.watch.querySelector("span").textContent = "Watch";
  if (sheet.race) {
    sheet.race.hidden = !e.proof;
    sheet.race.disabled = false;
    sheet.race.querySelector("span").textContent = "Race";
  }
  sheet.follow.hidden = mine;
  sheet.follow.disabled = false;
  paintFollow();
  if (!mine) loadStanding(e.handle);
  /* A handle leads to its owner's public profile only when they chose
     to have one; otherwise nothing says whether a profile exists. */
  sheet.profile.hidden = !e.public;
  sheet.profile.href = `/u/${encodeURIComponent(e.handle)}`;
  sheet.report.hidden = sheet.block.hidden = !signedIn() || mine;
  sheet.more.hidden = sheet.profile.hidden && sheet.report.hidden;
  note("");
  el.entry.showModal();
}

function closeEntry() {
  if (el.entry.open) el.entry.close();
}

/* Add friend: one press sends the request, or accepts theirs. Request
   sent and Friends do nothing when pressed. Signed out it leads to Sign
   in (P3). */
async function follow() {
  const e = shown;
  if (!e) return;
  if (!signedIn()) { location.assign(SIGN_IN); return; }
  const state = standing.get(e.handle);
  if (state === "asked" || state === "friends" || sheet.follow.dataset.busy) return;
  sheet.follow.dataset.busy = "1";
  try {
    if (!addFriend) addFriend = await import("../social/add-friend.js");
    const social = await import("../net/social-api.js");
    const r = await social.askFriend(e.handle);
    const now = r && r.state === "friends" ? "friends" : "asked";
    standing.set(e.handle, now);
    note(now === "friends" ? `You and ${e.handle} are friends.` : `Request sent. ${e.handle} finds it in their inbox.`);
  } catch (err) {
    note(addFriend ? addFriend.explain(err) : errorText(err));
  }
  delete sheet.follow.dataset.busy;
  if (shown === e) paintFollow();
}

/* Watch: fetch the proof and open it on /r/, built the way a shared run
   is (lb/boards.js watchUrl), so the /r/ page plays it with nothing
   new. The proof is public, which is why it may go in a link. Race
   (release 37; plans/boards.md, Q4) opens the same page and starts its
   Type this test at once: the same text, with this entry's run as a
   second, fainter cursor. A race is practice (Q5): /r/ sends nothing to
   any board. */
async function openProof(btn, word, race = false, e = shown) {
  if (!current || !e || !btn) return;
  const label = btn.querySelector("span");
  btn.disabled = true;
  label.textContent = "Opening…";
  try {
    const lb = await loadApi();
    const proof = await lb.getProof(current.board, e.handle, current.period, current.layout || undefined);
    const url = (await watchUrl(proof, location.origin)).replace("/r/?", race ? "/r/?race=1&" : "/r/?");
    btn.dataset.url = url;
    location.assign(url);
  } catch (err) {
    note(errorText(err));
    btn.disabled = false;
    label.textContent = word;
  }
}
const watch = () => openProof(sheet.watch, "Watch");
const race = () => openProof(sheet.race, "Race", true);

function report() {
  const e = shown;
  if (!current || !e || !el.report || typeof el.report.showModal !== "function") return;
  closeEntry();
  const period = current.period;
  const boardId = current.board;
  el.reportWho.textContent = `${e.handle}, ${ordinal(e.rank)}, ${speedText(e.wpm, UNIT)} on ${periodPhrase(period, now())}, ${boardName(boardId).replace(/^./, (c) => c.toLowerCase())}.`;
  const form = el.report.querySelector("form");
  form.reset();
  el.report.returnValue = "";
  el.report.addEventListener("close", async function onClose() {
    el.report.removeEventListener("close", onClose);
    if (el.report.returnValue !== "send") return;
    const reason = (form.querySelector("input[name=reason]:checked") || {}).value || "other";
    try {
      const lb = await loadApi();
      await lb.reportEntry({ board: boardId, period, handle: e.handle, reason });
      say(`Thank you. The report about ${e.handle} is with the site's owner.`);
    } catch (err) {
      say(errorText(err));
    }
  });
  el.report.showModal();
}

async function block() {
  const e = shown;
  if (!e) return;
  closeEntry();
  const ok = await confirmModal({
    title: `Block ${e.handle}?`,
    message: "Their entries disappear from every board you look at, and any follow between you ends, both ways. They are not told. Your entries stay where they are.",
    confirmLabel: "Block",
    danger: true,
  });
  if (!ok) return;
  try {
    const lb = await loadApi();
    await lb.blockHandle(e.handle);
    standing.delete(e.handle);
    await load();
    say(`${e.handle} is blocked.`);
  } catch (err) {
    say(errorText(err));
  }
}

/* More: a sheet of one row. Remove my entries closes it before its
   confirmation opens, since one dialog never opens over another. */
function openMore() {
  try { el.more.showModal(); } catch { el.more.setAttribute("open", ""); }
}
function closeMore() {
  if (el.more.open) el.more.close();
}

async function removeMine() {
  closeMore();
  const ok = await confirmModal({
    title: "Remove your entries?",
    message: "Every entry and every replay of yours comes off every board, now. Your runs in this browser are not touched. A run you post later goes on the board again.",
    confirmLabel: "Remove my entries",
    danger: true,
    typed: "remove",
  });
  if (!ok) return;
  try {
    const lb = await loadApi();
    const res = await lb.removeMyEntries();
    forgetOwn();
    const n = (res && res.removed) || 0;
    await load();
    say(n === 1 ? "Removed 1 entry." : `Removed ${n} entries.`);
  } catch (err) {
    say(errorText(err));
  }
}

function openFilters() {
  paintControls();
  try { f.sheet.showModal(); } catch { f.sheet.setAttribute("open", ""); }
  try { $("lb-filters-title").focus({ preventScroll: true }); } catch {}
}
function closeFilters() {
  if (f.sheet.open) f.sheet.close();
}

/* The three choices and the period's tabs. A kind with a board of its
   own kind (Skill, Time typed) is another script's page, so choosing
   one opens it. */
let picker = null;
const pickerHandlers = ({
  onKind(id) {
    if (id === kind && !quote) return;
    const k = kindById(id);
    if (k.own) { location.assign(`/leaderboards/?board=${encodeURIComponent(boardOfChoice(id, null, lang))}`); return; }
    kind = id;
    quote = null;
    period = null;
    if (k.link || k.href) { link = null; writeAddress(); paintControls(); return; }
    link = null;
    test = k.first;
    go();
  },
  onTest(v) {
    if (v === QUOTE_OPTION) return;
    quote = null;
    test = v;
    period = null;
    /* Which is the choice of a board: the sheet closes on it. */
    if (finder) finder.close();
    go();
  },
  onLang(v) {
    lang = v;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    period = null;
    go();
  },
  onWin(w) {
    if (!spec().windowed) return;
    win = ["week", "month", "season", "all"].includes(w) ? w : "week";
    period = null;
    go();
  },
  onLink(k, id) {
    link = id;
    writeAddress();
    paintControls();
  },
});

function wire() {
  el.open.addEventListener("click", openFilters);
  f.sheet.addEventListener("click", (ev) => {
    if (ev.target === f.sheet || ev.target.closest("[data-lb-close]")) closeFilters();
  });
  f.sheet.addEventListener("close", () => { try { el.open.focus({ preventScroll: true }); } catch {} });
  swipeToClose(f.sheet, closeFilters);
  f.win.addEventListener("change", () => { win = f.win.value; period = null; go(); });
  f.layout.addEventListener("change", () => { layout = isRankedLayout(f.layout.value) ? f.layout.value : ""; go(); });
  f.who.addEventListener("change", () => { friends = f.who.value === "friends" && signedIn(); go(); });
  /* The period before the one shown, the one after, and back to the
     one running now from near the end. */
  el.prev.addEventListener("click", () => {
    const p = shiftPeriod(shownPeriod(), -1);
    if (!p) return;
    period = p;
    go();
  });
  el.next.addEventListener("click", () => {
    if (!period) return;
    const p = shiftPeriod(period, 1);
    period = !p || p >= periodNow() ? null : p;
    go();
  });
  el.moreOpen.addEventListener("click", openMore);
  el.more.addEventListener("click", (ev) => {
    if (ev.target.closest && ev.target.closest("[data-lb-more-close]")) { closeMore(); return; }
    /* A press on the dimmed page behind lands on the dialog itself,
       outside its box. */
    if (ev.target !== el.more) return;
    const r = el.more.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) closeMore();
  });
  el.more.addEventListener("close", () => { try { el.moreOpen.focus({ preventScroll: true }); } catch {} });
  el.remove.addEventListener("click", removeMine);
  /* A new layout setting, here or in another tab: Play's label follows. */
  window.addEventListener("gt:settings-changed", paintPlay);
  window.addEventListener("storage", paintPlay);
  sheet.close.addEventListener("click", closeEntry);
  /* A press on the dimmed page behind closes the sheet. */
  el.entry.addEventListener("click", (ev) => { if (ev.target === el.entry) closeEntry(); });
  sheet.watch.addEventListener("click", watch);
  if (sheet.race) sheet.race.addEventListener("click", race);
  sheet.follow.addEventListener("click", follow);
  sheet.report.addEventListener("click", report);
  sheet.block.addEventListener("click", block);
  /* Search (lb/search-ui.js): a board found shows here. */
  mountSearch({ lang: () => lang, onPick: chooseBoard });
}

/* Find a codename (lb/find-field.js): the place found and the two either
   side, drawn with this page's own rows in a table of their own. */
function mountFind() {
  mountFindField({
    host: $("lb-findname"),
    watch: el.rows,
    mine: () => el.rows.querySelector("tr.is-me"),
    find: async (name) => {
      const lb = await loadApi();
      return lb.find(asked ? asked.board : board(), name, { period: asked && asked.period, layout: asked && asked.layout });
    },
    draw: (d, into) => {
      const me = myHandle();
      const table = document.createElement("table");
      table.className = "lb__table lb-grid";
      const cap = document.createElement("caption");
      cap.className = "visually-hidden";
      cap.textContent = "Found codename and the places around it";
      const head = $("lb-table").querySelector("thead").cloneNode(true);
      const body = document.createElement("tbody");
      const rows = d.entries.map((e) => row(e, me, current && current.me ? current.me : null));
      body.append(...rows);
      table.append(cap, head, body);
      const card = document.createElement("div");
      card.className = "lb__card";
      card.append(table);
      into.append(card);
      return rows[matchIndex(d.entries, d.handle)] || null;
    },
  });
}

let finder = null;
async function boot() {
  finder = mountFinder();
  mountFind();
  picker = mountPicker(pickerHandlers);
  wire();
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) {
    // Not reachable in a real build (the page is only built with
    // accounts), but a page with no service must not ask it.
    say("Leaderboards are not available on this version of the site.");
    el.controls.hidden = true;
    return;
  }
  try {
    account = await import("../account.js");
    await account.bootAccount();
    /* Signing in or out in another tab: follow it, with the board
       asked for again as the person now is. */
    let who = myHandle();
    account.onAccountChange(() => {
      // The same person confirmed again (a background check) is not a change.
      if (myHandle() === who) return;
      who = myHandle();
      standing = new Map();
      hubs.clear();
      if (!signedIn()) friends = false;
      closeEntry();
      paintControls();
      paintPlay();
      load();
      paintList();
      paintYours();
    });
  } catch {
    account = null;
  }
  /* A quote's board, named by the address: its quote must be one of the
     frozen list's, loaded only for it. */
  const asked = params.get("board");
  if (QUOTE_BOARD_RE.test(asked || "")) {
    try {
      const m = await import("../lb/quote-board.js");
      if ((await m.loadQuoteBoards()) && isBoard(asked)) { quote = asked; kind = "quotes"; test = "quote-short"; }
    } catch {}
  }
  writeAddress();
  paintControls();
  load();
  paintList();
  paintYours();
}

/* Release 88: Time typed and Skill are boards of another kind, painted
   by leaderboards-time-skill.js in the same page; every other address,
   with or without a board, is this script's (release 202). */
const TIME_SKILL_RE = /^(time-typed|skill(-[a-z]{2,3})?)$/;
if (TIME_SKILL_RE.test(params.get("board") || "")) import("./leaderboards-time-skill.js");
else boot();
