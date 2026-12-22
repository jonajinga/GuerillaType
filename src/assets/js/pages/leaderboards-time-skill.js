/* /leaderboards/?board=time-typed and ?board=skill (or skill-<lang>):
   the two boards of release 88 (plans/boards.md, "Release 88, Time typed
   and skill boards"; engine/time-skill.js has the rules). Loaded by
   leaderboards-boot.js in place of a test's board, it paints the same
   head, Filters and pinned row, with a table of its own.

   - Time typed: the time typed in runs the server replayed (ranked
     runs, duels and group races), in the window chosen in Filters:
     Today, This week (where it opens), This month or This year, each as
     it runs now, with "Resets in" by the service's clock.
   - Skill: measured speed from replayed ranked runs, in the language and the
     layout chosen in Filters ("All layouts" shows each person's best).
   - Who asks for what is as on any board: signed out, one public
     request with no cookie; signed in, with the session, for your own
     place and the people you blocked.
   - A row is a place, a generated handle and a number. It has nothing
     to press, as on Most improved: there is no run to watch. Your own
     row is first above the list, large, or one line says why you are not on
     the board yet.
   - An account service from before release 88 answers 404: the page
     says the board is not ready yet, and shows nothing else. */

import { fillDisc } from "../social/person.js";
import { codenameNode, PROVEN } from "../social/rank-tag.js";
import { myPicture } from "../social/my-picture.js";
import { ordinal, errorText } from "../lb/boards.js";
import { boardFor, layoutName, isRankedLayout, periodOf, windowOf } from "../engine/ranked.js";
import { RANKED_LANG_NAMES } from "../engine/ranked-words/langs.js";
import {
  TIME_BOARD, TIME_WINDOWS, TIME_WINDOW_NAMES, TIME_OPENS_ON, SKILL_MIN_RUNS, SKILL_MIN_KEYS,
  skillBoardFor, skillLangOf, timeText,
} from "../engine/time-skill.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { swipeToClose } from "../util/sheet-swipe.js";
import { kindById, boardOfChoice, isLanguage } from "../lb/picker.js";
import { mountPicker, leftShort } from "../lb/picker-ui.js";
import { mountSearch } from "../lb/search-ui.js";
import { mountFinder } from "../lb/finder.js";
import { mountFindField, matchIndex } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  status: $("lb-status"), boardBox: $("lb-board"), heading: $("lb-heading"), summary: $("lb-summary"), reset: $("lb-reset"),
  open: $("lb-filters-open"), play: $("lb-play"), win: $("lb-window"), near: $("lb-near"), table: $("lb-table"),
  tsTable: $("lb-ts-table"), rows: $("lb-ts-rows"), value: $("lb-ts-value"), detail: $("lb-ts-detail"), controls: $("lb-controls"),
  allP: $("lb-all-p"), empty: $("lb-empty"), emptyText: $("lb-empty-text"), me: $("lb-me"), more: $("lb-more-open"), note: $("lb-ts-note"),
};
const f = {
  sheet: $("lb-filters"), winField: $("lb-window-field"),
  span: $("lb-span-pick"), spanField: $("lb-span-field"),
  layout: $("lb-layout"), layoutField: $("lb-layout-field"), whoField: $("lb-who-field"),
};

const SIGN_IN = "/settings/#account-card";
const LANG_KEY = "tt:lb-lang";
const UNIT = speedUnit();
const params = new URLSearchParams(location.search);
const asked = params.get("board") || "";
const kind = asked === TIME_BOARD ? "time" : "skill";
let lang = kind === "skill" ? (skillLangOf(asked) || "en") : "en";
let span = TIME_OPENS_ON;
{
  const w = windowOf(params.get("period"));
  if (kind === "time" && TIME_WINDOWS.includes(w)) span = w;
}
let layout = isRankedLayout(params.get("layout")) ? params.get("layout") : "";
let account = null;
let current = null;
let skew = 0;
let seq = 0;

const signedIn = () => !!(account && account.getAccount());
const myHandle = () => (signedIn() ? account.getAccount().user.handle : null);
const now = () => Date.now() + skew;
const board = () => (kind === "time" ? TIME_BOARD : skillBoardFor(lang));
const langName = () => (lang === "en" ? "English" : RANKED_LANG_NAMES[lang] || "English");

function say(text) {
  el.status.textContent = text || "";
  el.status.hidden = !text;
}

/* The address says which board, window, language and layout is on
   screen, so a link opens what was shown. */
function writeAddress() {
  const q = new URLSearchParams();
  q.set("board", board());
  if (kind === "time" && span !== TIME_OPENS_ON) q.set("period", periodOf(span, now()));
  if (kind === "skill" && layout) q.set("layout", layout);
  try { history.replaceState(history.state, "", `${location.pathname}?${q}`); } catch {}
}

/* The two lines of choices show this board (lb/picker-ui.js); what the
   page shows of a test's board is put away, and the Filters sheet shows
   only what applies here. */
const pickerKind = () => (kind === "time" ? "time-typed" : "skill");
function paintControls() {
  el.table.hidden = true;
  el.win.hidden = true;
  el.near.hidden = true;
  el.more.hidden = true;
  if (el.allP) el.allP.hidden = true;
  f.winField.hidden = true;
  f.whoField.hidden = true;
  f.spanField.hidden = kind !== "time";
  f.layoutField.hidden = kind !== "skill";
  f.span.value = span;
  f.layout.value = layout;
  picker.paint({ kind: pickerKind(), test: pickerKind(), quote: false, lang, win: "", periods: "none" });
  el.controls.hidden = false;
  finder.show();
}

/* Change board (lb/finder.js): the three choices, in one sheet. */
const finder = mountFinder();

/* The kinds that are not this page's own are the other script's: the
   board of the choice opens, in the word list chosen last. */
const picker = mountPicker({
  onKind(id) {
    if (id === pickerKind()) return;
    const k = kindById(id);
    let chosen = "en";
    try { const l = localStorage.getItem(LANG_KEY); if (isLanguage(l)) chosen = l; } catch {}
    location.assign(k.link || k.href ? `/leaderboards/?kind=${id}` : `/leaderboards/?board=${encodeURIComponent(boardOfChoice(id, k.first, chosen))}`);
  },
  onTest() {},
  onLang(v) {
    lang = skillLangOf(skillBoardFor(v)) || "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    go();
  },
  onWin() {},
  onLink() {},
});

/* The box that finds a board (release 275): a board found opens by its
   address, which leaderboards-boot.js shows. */
mountSearch({ lang: () => lang, onPick: (b) => location.assign(`/leaderboards/?board=${encodeURIComponent(b)}`) });

/* The reset sits in the band at the top of the page (release 275),
   whose place and gap are a speed board's: here only its reset shows. */
function paintReset() {
  const band = $("lb-stand");
  if (band) { band.hidden = false; band.setAttribute("data-painted", ""); }
  const at = current && Date.parse(current.resetsAt);
  if (!Number.isFinite(at)) { el.reset.textContent = ""; el.reset.hidden = true; return; }
  const left = at - now();
  if (left <= 0) { el.reset.hidden = true; load(); return; }
  el.reset.textContent = `Resets in ${leftShort(left)}`;
  el.reset.hidden = false;
}
setInterval(() => { if (!document.hidden && current) paintReset(); }, 60000);

async function load() {
  const mine = ++seq;
  say("Loading the board…");
  try {
    const lb = await import("../net/lb-api.js");
    const anonymous = !signedIn();
    const data = kind === "time"
      ? await lb.getTimeTyped(span === TIME_OPENS_ON ? "" : periodOf(span, now()), { anonymous })
      : await lb.getSkill(lang, layout, { anonymous });
    if (mine !== seq) return;
    current = data;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    render(data);
  } catch (err) {
    if (mine !== seq) return;
    /* A window that ended while the page was open: the one running now. */
    if (err && err.code === "bad_period" && span !== TIME_OPENS_ON) { span = TIME_OPENS_ON; go(); return; }
    el.boardBox.hidden = true;
    el.play.hidden = true;
    say(err && (err.status === 404 || err.code === "no_board")
      ? `${kind === "time" ? "Time typed" : "Skill"} is not ready yet. Try again later.`
      : err && err.offline ? "The boards could not be reached. Check the connection and try again." : errorText(err));
  }
}

function go() {
  writeAddress();
  paintControls();
  load();
}

const picOf = (e) => (e && myHandle() && e.handle === myHandle() ? myPicture() : (e && e.pic) || "");

function span_(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}
function cell(cls, text) {
  const td = document.createElement("td");
  td.setAttribute("role", "cell");
  td.className = cls;
  if (text != null) td.textContent = text;
  return td;
}

/* A row's figure and the line under it (beside it on a computer). */
const valueOf = (e) => (kind === "time" ? timeText(e.ms) : `${speedText(e.wpm, UNIT)} measured speed`);
const detailOf = (e) => (kind === "time"
  ? `${e.runs} ${e.runs === 1 ? "run" : "runs"}`
  : `Level ${e.level}`);

function row(e, me) {
  const tr = document.createElement("tr");
  tr.setAttribute("role", "row");
  tr.dataset.handle = e.handle;
  tr.dataset.rank = String(e.rank);
  const mine = me && e.handle === me;
  if (mine) tr.classList.add("is-me");
  const rank = cell("lb__rank");
  rank.appendChild(span_(e.rank <= 3 ? `lb__n lb__medal lb__medal--${e.rank}` : "lb__n", String(e.rank)));
  const disc = span_("lb__disc", "");
  disc.setAttribute("aria-hidden", "true");
  /* The rank and its insignia are written before the codename: no patch (release 252). */
  fillDisc(disc, e.handle, picOf(e), e.rankNo, undefined, { patch: false, proven: true });
  rank.appendChild(disc);
  tr.appendChild(rank);
  const who = cell("lb__who");
  who.appendChild(codenameNode(e.handle, e.rankNo, "lb-ts__name", PROVEN));
  if (mine) who.appendChild(span_("lb__you", " (you)"));
  tr.appendChild(who);
  tr.appendChild(cell("lb__num lb__wpm", valueOf(e)));
  tr.appendChild(cell("lb__num lb__acc", detailOf(e)));
  return tr;
}

function render(data) {
  const entries = Array.isArray(data.entries) ? data.entries : [];
  el.heading.textContent = kind === "time" ? "Time typed" : `Skill, ${langName()}`;
  const total = Number(data.total) || 0;
  const parts = [kind === "time" ? TIME_WINDOW_NAMES[span] : layout ? layoutName(layout) : "All layouts"];
  if (total) parts.push(`${total.toLocaleString("en-US")} ${total === 1 ? "person" : "people"}`);
  el.summary.textContent = parts.join(" · ");
  paintReset();
  el.value.textContent = kind === "time" ? "Time" : "Skill";
  el.detail.textContent = kind === "time" ? "Runs" : "Level and speed";
  const me = myHandle();
  el.rows.textContent = "";
  for (const e of entries) el.rows.appendChild(row(e, me));
  el.tsTable.hidden = false;
  el.empty.hidden = entries.length > 0;
  el.emptyText.textContent = kind === "time"
    ? `No time typed yet ${span === "day" ? "today" : `this ${span}`}. Be the first.`
    : "Nobody is on this board yet.";
  paintMe(data, entries);
  el.note.textContent = kind === "time"
    ? "Time typed counts ranked runs, duels and camp races the server replayed, at 95% accuracy or better, with a gap between keys counting one second at most. A run that overlaps one already counted counts nothing."
    : `Skill ranks measured speed, worked out by the server from each person's last ranked runs of 30 seconds or more on timed and word tests in ${langName()}, on the layout chosen in Settings, so it can differ from the measured speed on your Stats.`;
  el.note.hidden = false;
  paintPlay();
  el.boardBox.hidden = false;
}

/* Your own row, or one line saying why you are not on the board yet. */
function paintMe(data, entries) {
  el.me.textContent = "";
  el.me.hidden = !signedIn();
  if (!signedIn()) return;
  const m = data.me;
  if (!m) {
    const p = document.createElement("p");
    p.className = "lb__me-none";
    p.id = "lb-me-why";
    p.textContent = whyLine(data);
    el.me.appendChild(p);
    return;
  }
  const above = m.rank > 1 ? entries.find((x) => x.rank === m.rank - 1) : null;
  const b = document.createElement("div");
  b.className = "lb__me-row lb__me-row--still";
  b.innerHTML = `<span class="lb__disc lb__disc--me" aria-hidden="true"></span><span class="lb__me-who"><span class="lb__me-name">You</span><span class="lb__me-place"><span class="lb__n"></span><span class="lb__me-th"></span></span><span class="lb__me-sub"></span></span><span class="lb__me-speed"><span class="lb__num lb__wpm"></span></span>`;
  b.querySelector(".lb__n").textContent = String(m.rank);
  b.querySelector(".lb__me-th").textContent = ordinal(m.rank).slice(String(m.rank).length);
  fillDisc(b.querySelector(".lb__disc"), myHandle(), myPicture());
  const gap = above ? (kind === "time" ? timeText(Math.max(0, above.ms - m.ms)) : speedText(Math.max(0, above.wpm - m.wpm), UNIT)) : "";
  b.querySelector(".lb__me-sub").textContent = above ? `${gap} to ${ordinal(m.rank - 1)}` : `${ordinal(m.rank)} of ${(Number(data.total) || 1).toLocaleString("en-US")}`;
  b.querySelector(".lb__wpm").textContent = valueOf(m);
  b.setAttribute("aria-label", `You, ${ordinal(m.rank)}, ${valueOf(m)}`);
  el.me.appendChild(b);
}

function whyLine(data) {
  if (kind === "time") {
    if (data.why === "no_entry") return "You are not on this board yet. Your time counts from your first run on a board.";
    return `You are not on this board yet. Ranked runs, duels and camp races you type ${span === "day" ? "today" : `this ${span}`} count here.`;
  }
  const have = data.mine || { runs: 0, keys: 0 };
  const runs = Math.min(SKILL_MIN_RUNS, Number(have.runs) || 0);
  return `You are not on this board yet. You need ${SKILL_MIN_RUNS} ranked runs of 30 seconds or more in ${langName()}, timed or word tests, with ${SKILL_MIN_KEYS.toLocaleString("en-US")} keystrokes in all. You have ${runs} of ${SKILL_MIN_RUNS}.`;
}

/* Play: Time typed opens Ranked runs, where every run counts; Skill
   starts a 60-second ranked run in its language. Signed out, the way to
   sign in. */
function paintPlay() {
  if (!current) { el.play.hidden = true; return; }
  if (signedIn()) {
    el.play.href = kind === "time" ? "/ranked/" : `/practice/?${new URLSearchParams({ ranked: boardFor("time-60", lang) })}`;
    el.play.textContent = "Play";
  } else {
    el.play.href = SIGN_IN;
    el.play.textContent = "Sign in to play";
  }
  el.play.hidden = false;
}

function openFilters() {
  paintControls();
  try { f.sheet.showModal(); } catch { f.sheet.setAttribute("open", ""); }
  try { $("lb-filters-title").focus({ preventScroll: true }); } catch {}
}
function closeFilters() {
  if (f.sheet.open) f.sheet.close();
}

function wire() {
  el.open.addEventListener("click", openFilters);
  f.sheet.addEventListener("click", (ev) => {
    if (ev.target === f.sheet || ev.target.closest("[data-lb-close]")) closeFilters();
  });
  f.sheet.addEventListener("close", () => { try { el.open.focus({ preventScroll: true }); } catch {} });
  swipeToClose(f.sheet, closeFilters);
  f.span.addEventListener("change", () => { span = TIME_WINDOWS.includes(f.span.value) ? f.span.value : TIME_OPENS_ON; go(); });
  f.layout.addEventListener("change", () => { layout = isRankedLayout(f.layout.value) ? f.layout.value : ""; go(); });
}

/* Find a codename (lb/find-field.js): the place found and the two either
   side, drawn with this page's own rows. */
function mountFind() {
  mountFindField({
    host: $("lb-findname"),
    watch: el.rows,
    mine: () => el.rows.querySelector("tr.is-me"),
    find: async (name) => {
      const lb = await import("../net/lb-api.js");
      return lb.find(board(), name, {
        period: kind === "time" && span !== TIME_OPENS_ON ? periodOf(span, now()) : undefined,
        layout: kind === "skill" ? layout || undefined : undefined,
        anonymous: !signedIn(),
      });
    },
    draw: (d, into) => {
      const me = myHandle();
      const table = document.createElement("table");
      table.className = "lb__table lb-ts__table";
      table.setAttribute("role", "table");
      const cap = document.createElement("caption");
      cap.className = "visually-hidden";
      cap.textContent = "Found codename and the places around it";
      const head = el.tsTable.querySelector("thead").cloneNode(true);
      for (const n of head.querySelectorAll("[id]")) n.removeAttribute("id");
      const body = document.createElement("tbody");
      body.setAttribute("role", "rowgroup");
      const rows = d.entries.map((e) => row(e, me));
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

async function boot() {
  mountFind();
  wire();
  writeAddress();
  paintControls();
  if (!document.querySelector('meta[name="gt-api"]')) {
    say("Leaderboards are not available on this version of the site.");
    return;
  }
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = myHandle();
    account.onAccountChange(() => {
      if (myHandle() === who) return;
      who = myHandle();
      load();
    });
  } catch {
    account = null;
  }
  load();
}

boot();
