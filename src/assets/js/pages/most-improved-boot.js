/* /most-improved/: the Most improved page (src/most-improved.njk; release
   54, plans/boards.md, "Release 54"). Built only with accounts.

   - For everyone, the board of the test on screen (GET /lb/improved):
     the top 20 this week by gain over their own average of the four
     weeks before, handles and gains only.
   - Signed in, Your gain: your place, gain, best and average, seen by
     you alone; until you have enough runs, what is missing and your
     runs in each period, with Start a ranked run.
   - Filters chooses the test and its language. The language is the
     one the leaderboards remember (tt:lb-lang); the address carries
     the board, so a link opens it.
   - An account service from before release 54 answers 404: one line
     says the board is not ready, and nothing else shows.

   The rules are in engine/improved.js, shared with the account service;
   every number here is the service's own. */

import { marksHtml } from "../util/figures.js";
import { boardName, isBoard, ordinal, resetText } from "../lb/boards.js";
import { placeLabel } from "../lb/place-cell.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { setCount } from "../util/count.js";
import { gainText, mineView, failText } from "../lb/improved.js";
import { boardFor, boardLang, boardTest, testHasLanguages } from "../engine/ranked.js";
import { isImprovedBoard } from "../engine/improved.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { mountFindField } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  head: $("mi-head"),
  heading: $("mi-heading"),
  reset: $("mi-reset"),
  open: $("mi-filters-open"),
  status: $("mi-status"),
  mine: $("mi-mine"),
  missing: $("mi-missing"),
  mineRows: $("mi-mine-rows"),
  play: $("mi-play"),
  board: $("mi-board"),
  entries: $("mi-entries"),
  find: $("mi-find"),
  empty: $("mi-empty"),
  signedOut: $("mi-signed-out"),
};
const f = {
  sheet: $("mi-filters"),
  test: $("mi-test"),
  lang: $("mi-lang"),
  langField: $("mi-lang-field"),
};

/* The language of the boards, remembered in this browser, as the
   leaderboards and the Ranked runs page read it. */
const LANG_KEY = "tt:lb-lang";
const DEFAULT_TEST = "time-60";
const UNIT = speedUnit();
const speed = (wpm) => speedText(wpm, UNIT);

let lang = "en";
try { lang = localStorage.getItem(LANG_KEY) || "en"; } catch {}
let test = DEFAULT_TEST;
{
  const b = new URLSearchParams(location.search).get("board");
  if (isBoard(b) && isImprovedBoard(b)) { test = boardTest(b); lang = boardLang(b); }
}
let account = null;
let api = null;
let seq = 0;
let current = null;
let skew = 0;

const board = () => boardFor(test, testHasLanguages(test) ? lang : "en");
const signedIn = () => !!(account && account.getAccount());
const set = (node, text) => { if (node) node.textContent = text; };

function say(text) {
  el.status.textContent = text || "";
  el.status.hidden = !text;
}

function writeAddress() {
  try { history.replaceState(history.state, "", `${location.pathname}?board=${encodeURIComponent(board())}`); } catch {}
}

function paintControls() {
  f.test.value = test;
  f.lang.value = lang;
  f.langField.hidden = !testHasLanguages(test);
  set(el.heading, boardName(board()));
  el.play.href = `/practice/?ranked=${encodeURIComponent(board())}`;
}

/* "Resets in 3 days", by the service's clock. */
function paintReset() {
  const at = current && Date.parse(current.resetsAt);
  if (!Number.isFinite(at)) { el.reset.hidden = true; return; }
  const left = at - (Date.now() + skew);
  if (left <= 0) { el.reset.hidden = true; load(); return; }
  el.reset.textContent = resetText(left);
  el.reset.hidden = false;
}
setInterval(() => { if (!document.hidden && current) paintReset(); }, 60000);

function row(label, value) {
  const li = document.createElement("li");
  const r = document.createElement("div");
  r.className = "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  /* A label is words, or a place, how it is read, and a codename. */
  if (Array.isArray(label)) placeLabel(l, ...label); else l.textContent = label;
  const v = document.createElement("span");
  v.className = "glist__value";
  /* A short count is marks (util/figures.js), with its words for a screen
     reader. */
  const m = value && typeof value === "object" ? /^(\d+)\/(\d+)$/.exec(value.short) : null;
  if (m && Number(m[2]) <= 7) v.innerHTML = marksHtml(Number(m[1]), Number(m[2]), { words: value.words });
  else if (value && typeof value === "object") setCount(v, value.short, value.words); else v.textContent = value;
  r.append(l, v);
  li.append(r);
  return li;
}

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const me = signedIn() ? account.getAccount().user.handle : null;
  el.entries.replaceChildren(...entries.map((e) => {
    const li = row([e.rank, `${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo, PROVEN)], gainText(e.gain));
    li.dataset.handle = e.handle;
    if (me && e.handle === me) li.classList.add("is-me");
    return li;
  }));
  el.find.hidden = !entries.length;
  el.empty.hidden = entries.length > 0;
  el.board.hidden = false;
  if (data.me && signedIn()) {
    const v = mineView(data.me, data.need, speed);
    set(el.missing, v.note);
    el.missing.hidden = !v.note;
    el.mineRows.replaceChildren(...v.rows.map(([l, x]) => row(l, x)));
    /* The gain large, your place under it, once you are on the board. */
    const listed = !!(data.me.listed && data.me.rank) && Number(data.me.gain) >= 1;
    const big = $("mi-big"), line = $("mi-big-line");
    set(big, listed ? gainText(data.me.gain) : "");
    set(line, listed ? `${ordinal(data.me.rank)} this week` : "");
    big.hidden = line.hidden = !listed;
    el.mine.hidden = false;
  } else {
    el.mine.hidden = true;
  }
  el.signedOut.hidden = signedIn();
}

async function load() {
  const mine = ++seq;
  say("Loading the board…");
  try {
    if (!api) api = await import("../net/lb-api.js");
    const data = await api.getImproved(board());
    if (mine !== seq) return;
    current = data;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    el.head.hidden = false;
    paintReset();
    render(data);
  } catch (err) {
    if (mine !== seq) return;
    current = null;
    el.reset.hidden = true;
    el.board.hidden = true;
    el.mine.hidden = true;
    el.signedOut.hidden = true;
    /* Not ready: nothing to choose either. */
    el.head.hidden = !!(err && err.status === 404);
    say(failText(err));
  }
}

function go() {
  writeAddress();
  paintControls();
  load();
}

function openFilters() {
  paintControls();
  try { f.sheet.showModal(); } catch { f.sheet.setAttribute("open", ""); }
  try { $("mi-filters-title").focus({ preventScroll: true }); } catch {}
}
function closeFilters() {
  if (f.sheet.open) f.sheet.close();
}

function wire() {
  el.open.addEventListener("click", openFilters);
  f.sheet.addEventListener("click", (ev) => {
    if (ev.target === f.sheet || ev.target.closest("[data-mi-close]")) closeFilters();
  });
  f.sheet.addEventListener("close", () => { try { el.open.focus({ preventScroll: true }); } catch {} });
  f.test.addEventListener("change", () => {
    if (isImprovedBoard(f.test.value)) test = f.test.value;
    go();
  });
  f.lang.addEventListener("change", () => {
    lang = f.lang.value;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    go();
  });
}

async function boot() {
  mountFindField({ host: el.find, watch: el.entries, local: () => [...el.entries.querySelectorAll("li[data-handle]")] });
  wire();
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) {
    // Not reachable in a real build (the page is only built with
    // accounts), but a page with no service must not ask it.
    say(failText({ status: 404 }));
    el.head.hidden = true;
    return;
  }
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = signedIn() ? account.getAccount().user.handle : null;
    account.onAccountChange(() => {
      const now = signedIn() ? account.getAccount().user.handle : null;
      if (now === who) return;
      who = now;
      load();
    });
  } catch {
    account = null;
  }
  load();
}

boot();
