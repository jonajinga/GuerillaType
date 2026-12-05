/* /leaderboards/?board=<id>: one board, painted from GET /lb/:board.
   With no board in the address the page opens on a board all the same
   (release 202; the owner's approval of November 28, 2026): This week,
   60 seconds, in the word list chosen last. The kind, the length and
   the word list are three pop-up buttons (lb/picker.js, lb/picker-ui.js);
   the board is the top five, a gap, and your own row below them. The
   hub this page was from release 81 is gone.

   Who asks for what, which is the part of this page that matters most:

   - The board loads on open, for everyone (plans/quiet.md, section 7,
     answer 2). This page is the one place a signed-out visit asks the
     account service for something on its own: the board on screen, the
     public, cached one, the same for everyone. No session exists, so no
     cookie goes with it, and the service keeps nothing about the
     request (the privacy page, "Looking at the boards").

   - A signed-in person's board is personal: their own row and rank
     even outside the top 100, the people they blocked left out, and a
     friends filter.

   Nothing on the page is free text from anyone: a row is a generated
   handle, numbers and a date. Report has three fixed reasons and no box
   to type in, Block takes one press. Every action that changes anything
   is a request the person made by pressing its button.

   The quiet redesign (plans/quiet.md, P4 to P6): one table for both
   sizes, the first three as plain rows with their number on a medal's
   color, a disc with the handle's first letter, the person's own row
   first above the list, and one sheet for a row, which holds the run's
   details and Watch, Add friend, Report and Block. The sheet never opens
   another: Report and Block close it first.

   Play (the owner, 14 November 2026): one filled button beside the
   board's name starts a ranked run of the board on screen, by the
   Ranked runs page's address, always on the person's own keyboard
   layout setting. When Filters shows another layout's board, the
   label says which layout the run will use ("Play on QWERTY (US)"), and the
   run goes on that layout's board. Signed out it reads "Sign in to
   play". It shows only once the
   service has answered for the board on screen: the service the site
   falls back to (an older one) never has a board on screen that it did
   not answer for, so Play is never a dead button. */

import { fillDisc } from "../social/person.js";
import { setCodename, rankFor, flagFor } from "../social/rank-tag.js";
import { flagNode } from "../social/name-flags.js";
import { rankByNo } from "../engine/rank.js";
import { kindById, kindOfBoard, boardOfChoice, isLanguage } from "../lb/picker.js";
import { mountPicker, leftShort, links } from "../lb/picker-ui.js";
import { myPicture } from "../social/my-picture.js";
import { boardName, isBoard, FIRST_DAY, errorText, watchUrl, ordinal, longDate, periodName, periodPhrase } from "../lb/boards.js";
import { whenText, tick } from "../lb/countdown.js";
import { boardFor, boardSpec, boardTest, boardLang, periodOf, periodStart, windowOf, shiftPeriod, layoutName, isRankedLayout, testHasLanguages, QUOTE_BOARD_RE } from "../engine/ranked.js";
import { confirmModal } from "../util/modal.js";
import { getActive } from "../profiles.js";
import { speedUnit, speedUnitOf, speedValue, speedText, fillUnitLabels } from "../util/speed-unit.js";
import { swipeToClose } from "../util/sheet-swipe.js";

const $ = (id) => document.getElementById(id);
const el = {
  status: $("lb-status"),
  boardBox: $("lb-board"),
  heading: $("lb-heading"),
  summary: $("lb-summary"),
  reset: $("lb-reset"),
  resetSaid: $("lb-reset-said"),
  open: $("lb-filters-open"),
  controls: $("lb-controls"),
  link: $("lb-link"),
  linkA: $("lb-link-a"),
  linkName: $("lb-link-name"),
  all: $("lb-all"),
  allP: $("lb-all-p"),
  play: $("lb-play"),
  win: $("lb-window"),
  prev: $("lb-prev"),
  next: $("lb-next"),
  period: $("lb-period"),
  near: $("lb-near"),
  top: $("lb-top"),
  me: $("lb-me"),
  rows: $("lb-rows"),
  empty: $("lb-empty"),
  moreOpen: $("lb-more-open"),
  more: $("lb-more"),
  remove: $("lb-remove"),
  report: $("lb-report"),
  reportWho: $("lb-report-who"),
  entry: $("lb-entry"),
};
/* The Filters sheet. */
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
/* The boards an account service from before release 31 has: all time
   for the three tests, a day for the daily boards, the year. */
const OLD_TESTS = new Set(["time-15", "time-60", "words-50", "daily", "year"]);

const params = new URLSearchParams(location.search);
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
/* It opens on a board: 60 seconds, this week (release 202). */
let kind = "timed";
let test = "time-60";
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
    if (k === "games" || k === "endless") { kind = k; link = params.get("pick") || ""; }
  }
}
/* The window of a test's board, and the period on screen: null is the
   one that is running now (this week, today, this year). A board opens
   on this week (L2). */
let win = "week";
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
let layout = isRankedLayout(params.get("layout")) ? params.get("layout") : "";
let friends = false;
let near = false;
/* An account service from before release 31: no windows, languages for
   the daily boards only, no layouts, no near me. Found out from its
   first answer, and the page then shows what it has. */
let legacy = false;
/* A quote's own board (release 37; plans/boards.md, Q1): the quote's
   id, when the address names one the service has a board for. Its board
   is kept for all time, with no windows and no languages. */
let quote = null;
const QUOTE_OPTION = "quote";
let account = null;         // the account module
let api = null;             // net/lb-api.js
let addFriend = null;       // social/add-friend.js
let standing = new Map();   // where this person stands with each handle asked about (release 83)
let seq = 0;                // the newest board request; older answers are dropped
let current = null;         // the board on screen, as the server sent it
let shown = null;           // the entry in the open sheet
let skew = 0;               // the service's clock minus this device's, in ms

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

const fmt1 = (n) => (Math.round(Number(n) * 10) / 10).toFixed(1);
/* Each reader sees the boards in their own speed unit
   (util/speed-unit.js), to two places as every speed is (release 257),
   which is all a board keeps. The boards keep wpm. */
const UNIT = speedUnit();
fillUnitLabels(document, UNIT);

/* The address says which board, window and layout is on screen, so a
   link to a board opens that board. replaceState, not pushState: a
   filter is not a navigation worth a Back press each. */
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
}

const linkKind = () => !!(kindById(kind) || {}).link;

/* The pop-up buttons and the period control show the board on screen;
   the Filters sheet shows what applies to it. */
function paintControls() {
  const s = spec();
  /* A quote's own board is "This quote" in the second choice while it
     is on screen (picker-ui.js). */
  picker.paint({
    kind, test, quote: !!quote, lang, link,
    win: win === "all" ? "all" : win === "week" && !period ? "week" : "",
    periods: !linkKind() && s.windowed && !legacy && !quote ? "both" : "none",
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
  paintLink();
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
  say("");
  const list = (links()[kind] || []);
  const one = list.find((x) => x.id === link) || list[0];
  if (!one) { el.link.hidden = true; return; }
  link = one.id;
  el.linkA.href = one.href;
  el.linkName.textContent = `${one.title} boards`;
  picker.paint({ kind, test, quote: false, lang, link, win: "", periods: "none" });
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
    const data = await lb.getBoard(board(), {
      period: legacy ? (s.windowed ? undefined : period || undefined) : shownPeriod(),
      layout: legacy ? undefined : layout || undefined,
      friends: signedIn() && friends,
      near: !legacy && near && signedIn() && !friends,
    });
    if (mine !== seq) return;
    /* An older service answers a board it knows without `version`. */
    if (!legacy && !data.version) { legacy = true; paintControls(); }
    current = data;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    render(data);
  } catch (err) {
    if (mine !== seq) return;
    /* An older service does not know this board, window or layout:
       show its own board of the same kind, quietly. */
    /* A closed period the service will not give (a link from before
       its first): the one running now. */
    if (err && err.code === "bad_period" && period) { period = null; go(); return; }
    if (!legacy && err && /^(bad_period|no_board|bad_layout)$/.test(err.code || "")) {
      legacy = true;
      quote = null;
      if (!OLD_TESTS.has(test)) { test = "time-15"; kind = "timed"; }
      if (test !== "daily") lang = "en";
      win = "all"; period = null; layout = ""; near = false;
      writeAddress();
      paintControls();
      load();
      return;
    }
    el.boardBox.hidden = true;
    el.play.hidden = true;
    say(err && err.offline ? "The boards could not be reached. Check the connection and try again." : errorText(err));
  }
}

/* A change of test, window, language, layout or who: the address, the
   controls, and the board again. */
function go() {
  near = false;
  showAll = false;
  el.play.hidden = true;
  writeAddress();
  paintControls();
  load();
}

/* "Resets in 4 h 12 min 09 s", by the service's clock, ticking each
   second (release 93). The ticking words are hidden from screen
   readers, which read "Resets at 7:00 PM your time." beside them,
   changed only when the reset does; the same words are the title. */
let saidAt = 0;
function paintReset() {
  const at = current && Date.parse(current.resetsAt);
  /* A window that has closed has no reset: its name stands there. */
  if (current && period && current.period === period) {
    const name = periodName(period, now());
    el.reset.textContent = name;
    el.reset.title = "";
    el.reset.hidden = false;
    if (el.resetSaid) el.resetSaid.textContent = name;
    saidAt = 0;
    return;
  }
  if (!Number.isFinite(at) || (current && current.period === "all")) { el.reset.textContent = ""; el.reset.hidden = true; if (el.resetSaid) el.resetSaid.textContent = ""; saidAt = 0; return; }
  const left = at - now();
  if (left <= 0) { el.reset.hidden = true; period = null; load(); return; }
  el.reset.textContent = `Resets in ${leftShort(left)}`;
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
  paintWindow(data);
  paintReset();
  const total = friends ? entries.length : Number(data.total) || entries.length;
  const parts = [];
  if (data.layout && layoutName(data.layout)) parts.push(layoutName(data.layout));
  if (friends) parts.push("Friends");
  if (total) parts.push(`${total.toLocaleString("en-US")} ${total === 1 ? "person" : "people"}`);
  el.summary.textContent = parts.join(" · ");
  el.near.hidden = !near;

  paintRows(data, entries, total);
  el.empty.hidden = entries.length > 0;
  $("lb-empty-text").textContent = friends
    ? "None of your friends is on this board yet."
    : closed ? "Nobody was on this board." : "Nobody is on this board yet.";
  paintMe(data, closed);
  paintPlay();
  paintControls();
  el.boardBox.hidden = false;
}

/* The board: the top five, then a gap and your own row when you are on
   the board and below them (release 202). The rest of the top 100 is
   one press away, and near me (the five places above yours and the five
   below) is the press on the gap. Near me and Friends list what the
   service sent. */
let showAll = false;
function paintRows(data, entries, total) {
  const me = myHandle();
  const whole = near || friends || showAll;
  const shown = whole ? entries : entries.filter((e) => e.rank <= 5);
  el.rows.textContent = "";
  for (const e of shown) el.rows.appendChild(row(e, me));
  const m = data.me;
  if (me && m && !near && !friends && !shown.some((e) => e.handle === me)) {
    const last = shown.length ? shown[shown.length - 1].rank : 0;
    const mine = entries.find((e) => e.handle === me) || m;
    if (mine.rank > last + 1) el.rows.appendChild(gapRow(m, total));
    el.rows.appendChild(row(mine, me));
  }
  const more = !near && !friends && entries.length > 5;
  el.allP.hidden = !more;
  el.all.textContent = showAll ? "Show the top 5" : `Show the top ${entries.length}`;
  el.all.setAttribute("aria-expanded", String(showAll));
}

/* The gap between the top and your row: a press shows the places
   around yours. */
function gapRow(m, total) {
  const tr = document.createElement("tr");
  tr.setAttribute("role", "row");
  tr.className = "lb__gap";
  const td = cell(null, "");
  td.colSpan = 4;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "lb__gap-btn";
  b.setAttribute("aria-label", "Show the places near you");
  b.textContent = "\u00B7 \u00B7 \u00B7";
  b.addEventListener("click", () => openNear(m, total));
  td.appendChild(b);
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

/* Your own row is in the list. Not on the board, one plain line says
   so, and how to get on. */
function paintMe(data, closed) {
  el.me.textContent = "";
  const none = signedIn() && !near && !friends && !data.me;
  /* A run of yours waiting for review (release 246), seen by you alone. */
  const wait = signedIn() && !friends && Array.isArray(data.pending) && data.pending.length ? data.pending[0] : null;
  el.me.hidden = !none && !wait;
  if (none) {
    const p = document.createElement("p");
    p.className = "lb__me-none";
    p.textContent = closed ? "You have no entry on this board." : "You are not on this board yet.";
    el.me.appendChild(p);
  }
  if (wait) {
    const p = document.createElement("p");
    p.className = "lb__me-none";
    p.dataset.pending = "1";
    p.textContent = `Your run of ${speedText(wait.wpm, UNIT)} is waiting for review. It goes on the board once it is checked.`;
    el.me.appendChild(p);
  }
}

/* Near me: the five places above yours and the five below. From an
   older service, which cannot list them, near me is worked out from
   the top 100 when you are in it, and otherwise your row's sheet
   opens as before. */
function openNear(m, total) {
  if (friends) { openEntry(m, total); return; }
  if (legacy) {
    const list = (current.entries || []).filter((e) => Math.abs(e.rank - m.rank) <= 5);
    if (!list.some((e) => e.rank === m.rank)) { openEntry(m, total); return; }
    near = true;
    render({ ...current, entries: list });
    focusMine();
    return;
  }
  near = true;
  load().then(focusMine);
}
function focusMine() {
  const mine = el.rows.querySelector("tr.is-me .lb__open");
  if (mine) { try { mine.focus({ preventScroll: false }); } catch {} }
}

/* The disc that stands for a person (P4): their picture (release 38),
   which the board sends only while their profile is public (A10), or
   the first letter of the handle. Your own row shows the picture you
   chose, on your own screen, whether or not your profile is public. */
const picOf = (e) => (e && myHandle() && e.handle === myHandle() ? myPicture() : (e && e.pic) || "");
/* `patch: false` where the rank is written beside it with its insignia
   (the sheet), so the person shows one insignia (release 252). */
const paintDisc = (node, e, opts) => fillDisc(node, e && e.handle, picOf(e), e && e.rankNo, undefined, opts);

function cell(text, cls) {
  const td = document.createElement("td");
  td.setAttribute("role", "cell");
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

function row(e, me) {
  const tr = document.createElement("tr");
  tr.setAttribute("role", "row");
  tr.dataset.handle = e.handle;
  tr.dataset.rank = String(e.rank);
  const mine = me && e.handle === me;
  if (mine) tr.classList.add("is-me");

  /* The first three are plain rows; their number sits on a medal's
     color (P5). */
  const rank = cell(null, "lb__rank");
  rank.appendChild(span(e.rank <= 3 ? `lb__n lb__medal lb__medal--${e.rank}` : "lb__n", String(e.rank)));
  const disc = span("lb__disc", "");
  disc.setAttribute("aria-hidden", "true");
  paintDisc(disc, e);
  rank.appendChild(disc);
  tr.appendChild(rank);

  /* The handle is the row's one control: it opens the sheet, and its
     target is the whole row. The codename, then the rank's name in
     quieter type (release 202): rank, picture, name and speed stay on
     one line, and below 400 px the rank's name and the accuracy go.
     The row itself takes the press (release 250). Until then a layer
     drawn over the button stood for the row, placed by the row's
     position: relative, which Safari does not honor on a table row: on
     an iPhone the layer covered the whole page, and Play, Filters, Pin,
     More, the pop-up buttons, the switch and the white space all opened
     the run. A press on the button bubbles here too, so the sheet opens
     once; the keyboard and a screen reader still have the button. */
  tr.classList.add("lb__row");
  tr.addEventListener("click", () => openEntry(e));
  const who = cell(null, "lb__who");
  /* The name, the flag and "(you)" in one line that wraps (release
     250): each keeps its own room, so none is drawn over another. */
  const line = span("lb__who-line", "");
  const open = document.createElement("button");
  open.type = "button";
  open.className = "lb__open";
  open.setAttribute("aria-haspopup", "dialog");
  const name = span("codename", String(e.handle || ""));
  const flag = flagNode(flagFor(e.handle));
  if (flag) name.append(flag);
  open.append(name);
  const r = rankByNo(rankFor(e.handle, e.rankNo));
  if (r) open.append(" ", span("lb__rk", r.name));
  line.appendChild(open);
  if (mine) line.appendChild(span("lb__you", "(you)"));
  who.appendChild(line);
  tr.appendChild(who);

  tr.appendChild(cell(speedValue(e.wpm, UNIT), "lb__num lb__wpm"));
  tr.appendChild(cell(`${fmt1(e.acc)}%`, "lb__num lb__acc"));
  return tr;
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
  setCodename(sheet.title, e.handle, e.rankNo);
  if (mine) sheet.title.append(" (you)");
  sheet.place.textContent = friends ? `${ordinal(e.rank)} among your friends` : `${ordinal(e.rank)} on ${periodPhrase(current.period, now())}`;
  /* The run's speed as the service keeps it, to the hundredth (release
     250); the row keeps one decimal. */
  sheet.speed.textContent = speedValue(e.wpm, UNIT);
  sheet.acc.textContent = `${fmt1(e.acc)}%`;
  sheet.con.textContent = `${Math.round(Number(e.consistency) || 0)}%`;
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
    note(now === "friends" ? `You and ${e.handle} are friends.` : `Request sent. ${e.handle} finds it in their Field Post.`);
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
async function openProof(btn, word, race = false) {
  const e = shown;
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

/* The three pop-up buttons and This week | All time. A kind with a
   board of its own kind (Skill, Time typed) is another script's page,
   so choosing one opens it. */
let picker = null;
const pickerHandlers = ({
  onKind(id) {
    if (id === kind) return;
    const k = kindById(id);
    /* Service (release 276) has its own page. */
    if (k.href) { location.assign(k.href); return; }
    if (k.own) { location.assign(`/leaderboards/?board=${encodeURIComponent(boardOfChoice(id, null, lang))}`); return; }
    kind = id;
    quote = null;
    period = null;
    if (k.link) { link = null; near = false; writeAddress(); paintControls(); return; }
    link = null;
    test = k.first;
    go();
  },
  onTest(v) {
    if (v === QUOTE_OPTION) return;
    quote = null;
    test = v;
    period = null;
    go();
  },
  onLang(v) {
    lang = v;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    period = null;
    go();
  },
  onWin(w) {
    win = w === "all" ? "all" : "week";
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
  el.all.addEventListener("click", () => { showAll = !showAll; if (current) render(current); });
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
  el.top.addEventListener("click", () => { near = false; load(); });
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
}

async function boot() {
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
      if (!signedIn()) friends = false;
      closeEntry();
      paintControls();
      paintPlay();
      load();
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
  paintControls();
  load();
}

/* Release 88: Time typed and Skill are boards of another kind, painted
   by leaderboards-time-skill.js in the same page; every other address,
   with or without a board, is this script's (release 202). */
const TIME_SKILL_RE = /^(time-typed|skill(-[a-z]{2,3})?)$/;
if (TIME_SKILL_RE.test(params.get("board") || "")) import("./leaderboards-time-skill.js");
else boot();
