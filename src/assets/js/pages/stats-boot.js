/* Stats page boot. Renders all viz, achievements, and per-mode bests.

   mountStats() draws the page's markup wherever it is: on /stats/
   (main.js calls it once), and in the Stats dialog that opens over any
   other page (panels.js), which puts a fresh copy of the same markup in
   the dialog each time it opens and calls it again, so the numbers
   include a run typed since. What it starts outside that markup, a
   listener on the document, ends when `signal` aborts, as the dialog
   closes. Its body is kept at the left margin, where it was when this
   file ran it at load, so its history lines up. */

import { reducedMotion } from "../util/motion.js";
import { keepsPlain, listsParts } from "../keyboards/build.js";
import { barHtml, barTile, capHtml, unitHtml, pairHtml } from "../util/figures.js";
import { nowSummary, monthMoves, progressSeries, progressCut, periodLabel, bestHistories } from "../stats/now-view.js";
import { quietSubs, tipOn, headingOf } from "../stats/quiet-subs.js";
import { setCount, countWords } from "../util/short-count.js";
import { monthKey, yearKey, monthProgress, yearProgress, goalText, amountText, endsText, monthEnd, yearEnd } from "../engine/periodic.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { themedName, wordsFor } from "../engine/themed-lists.js";
import { ownListName } from "../engine/own-lists.js";
import { mixLists } from "../engine/list-mix.js";
import { mixName } from "../word-mixes.js";
import { Analytics } from "../analytics.js";
import { listLessonPinned } from "../engine/custom-text.js";
import { ACHIEVEMENTS, accountsBuild } from "../engine/achievements.js";
import { writePreference } from "../util/pref-write.js";
import { localDayIso } from "../util/format.js";
import { graphsFromZero, wholeAccuracy, hasConsistency, CONSISTENCY_NONE } from "../util/number-look.js";
import { currentStreak } from "../engine/public-summary.js";
import { $, htmlEscape, mark, toast } from "../util/dom.js";
import { accuracySummary, totalsOf, fmtPct, fmtShare, fmtRate, timeText, MIN_FIX_ERRORS } from "../stats/accuracy-view.js";
import { speedUnit, speedValue, speedText, inUnit, fillUnitLabels, ruleText, runWpm, runRaw } from "../util/speed-unit.js";
import { slowScore, usualRatio } from "../engine/slow-words.js";
import { confirmModal } from "../util/modal.js";
import { partFailed } from "../stats/part-error.js";
/* A past run, turned back into the link the results card would have
   offered for it. Every rule about what may be in one lives there and
   in share/result-link.js; this page only draws the button. */
import { shortLinkForSession, linkForSession } from "../share/session-link.js";
/* Download PNG on a result typed from a text of your own draws the
   card in this browser, because this site has never seen the words.
   The results card does the same; these are the two halves of that
   one feature and they must not drift. */
import { setLocalCard } from "../share/share.js";
import { excerptOf } from "../share/result-link.js";
/* Read directly, and only to answer one question: is a write from a
   run that has just finished still in the air? See settleReplays(). */
import { get as getReplay, list as listReplays, idbSupported, KEEP as REPLAYS_KEPT } from "../engine/replay-store.js";
import { prefsFromMask, storedMask } from "../share/codec.js";
import { localeForList } from "../engine/case-fold.js";
import { parseTestKey, parseQuoteKey, quoteBestWords, setupWords, QUOTE_LENGTHS, lifetimeBest } from "../engine/test-rules.js";
import { ZEN_BESTS, cleanZenBests, zenTimeText } from "../engine/zen-bests.js";
import { goneQuoteIds } from "../engine/gone-quotes.js";
import { mountGoalLine } from "../engine/daily-goal.js";
import { mountViews } from "../stats/views.js";
import { statsIcon } from "../stats/icons.js";
import { FLAG_WPM, MISSED_WORDS_CAP } from "../engine/limits.js";
import { shownAccuracy } from "../util/number-look.js";
import { capNote } from "../stats/kept-range.js";
import { weakestKeys, listKeys } from "../engine/weak-keys.js";
import { RETIRED_LESSONS } from "../engine/course.js";
import { tagLabel } from "../engine/social.js";
import { noteOf } from "../engine/run-note.js";


/* ── The parts, loaded so that one can fail alone ────────────────────
   The charts and reports are each their own module, fetched when Stats
   opens rather than as imports of this file. Imports would make the
   whole page one download: a single file that did not arrive (a phone
   between two masts, a server that answered once with an error) and
   the browser keeps the failure for the life of the page, so Stats
   stayed empty until a reload, over any page and as a page of its own.
   Fetched here, each is asked for once more at once if it fails, and
   again under a new address when Try again is pressed, and a part
   whose code never came says so in its own place while the rest of
   the page is drawn (part, below). */
const VQ = typeof window !== "undefined" && window.__cssVersion ? "v=" + window.__cssVersion : "";
const PARTS = {
  "../stats/viz-keyboard.js": ["renderKeyboard", "layoutLetters"],
  "../stats/viz-trend-d3.js": ["renderTrendD3"],
  "../stats/viz-contribution.js": ["renderDayStrip"],
  "../stats/viz-month.js": ["renderMonth"],
  "../stats/line-chart.js": ["lineChart"],
  "../stats/summary-view.js": ["rangeSummary", "rangeWords", "longestStreak", "slowestKeys", "gameRounds"],
  "../stats/achievements-view.js": ["renderAchievements"],
  "../stats/viz-per-finger.js": ["summarizePerFinger"],
  "../stats/viz-per-finger-d3.js": ["renderPerFingerD3", "fingerTableHtml"],
  "../stats/viz-character-table.js": ["renderCharacterTable"],
  "../stats/viz-character-table-d3.js": ["renderCharacterTableD3"],
  "../stats/viz-missed-words-d3.js": ["renderMissedWordsD3"],
  "../stats/history.js": ["mountHistory", "applyPresetChange", "buildRows", "storyName"],
  "../stats/viz-lesson-trends.js": ["renderLessonTrends"],
  "../stats/key-numbers.js": ["keyNumbers", "letterKeys", "keyName", "keyCapHtml", "keyMastery"],
  "../stats/mode-names.js": ["modeName"],
  "../stats/skill-view.js": ["paintSkill"],
  "../stats/games-view.js": ["renderGames"],
  "../stats/reports-paint.js": ["mountReports"],
  "../stats/works-view.js": ["mountWorks"],
  "../stats/endurance-view.js": ["mountEndurance"],
  "../stats/training-view.js": ["mountTraining"],
  "../stats/mission-log-view.js": ["paintMissionLog"],
  /* Release 311: Service. */
  "../stats/service-view.js": ["paintService"],
  /* Release 256: measured speed, the slowest pairs, key hesitation and
     the keys typed instead. */
  "../stats/measured-view.js": ["measuredReadings", "measuredSeries", "trendOf", "trendLine"],
  "../stats/slow-pairs.js": ["slowPairs", "pairTriples"],
  "../stats/key-hesitation.js": ["hesitationText"],
  "../engine/typed-instead.js": ["typedFor", "typedText"],
  /* Release 260: the pairs of keys you mix up, and their drill. */
  "../engine/confusions.js": ["confusionPairs", "pairsForKey", "drillHref", "mixedWay"],
};
const loaded = new Map();
const tries = new Map();
function fetchPart(path) {
  const n = tries.get(path) || 0;
  const q = [VQ, n ? `retry=${n}` : ""].filter(Boolean).join("&");
  return import(path + (q ? "?" + q : "")).then((m) => { loaded.set(path, m); return m; }, (e) => { tries.set(path, n + 1); throw e; });
}
/* Every part not yet in hand, each tried twice. Never rejects. */
export function loadParts() {
  return Promise.all(Object.keys(PARTS).filter((p) => !loaded.has(p)).map((p) => fetchPart(p).catch(() => fetchPart(p)).catch((e) => console.warn("[stats] part did not load:", p, e))));
}
/* The parts' code, as functions that look it up when they are called,
   so a part that arrives on Try again is used from then on. */
class PartMissing extends Error {}
const lazy = (path, name) => (...args) => {
  const m = loaded.get(path);
  if (!m) throw new PartMissing(`${path} did not load`);
  return m[name](...args);
};
const renderKeyboard = lazy("../stats/viz-keyboard.js", "renderKeyboard");
const layoutLetters = lazy("../stats/viz-keyboard.js", "layoutLetters");
const renderTrendD3 = lazy("../stats/viz-trend-d3.js", "renderTrendD3");
const renderDayStrip = lazy("../stats/viz-contribution.js", "renderDayStrip");
const renderMonth = lazy("../stats/viz-month.js", "renderMonth");
const lineChart = lazy("../stats/line-chart.js", "lineChart");
const rangeSummary = lazy("../stats/summary-view.js", "rangeSummary");
const rangeWords = lazy("../stats/summary-view.js", "rangeWords");
const longestStreak = lazy("../stats/summary-view.js", "longestStreak");
const slowestKeys = lazy("../stats/summary-view.js", "slowestKeys");
const gameRounds = lazy("../stats/summary-view.js", "gameRounds");
const renderAchievements = lazy("../stats/achievements-view.js", "renderAchievements");
const summarizePerFinger = lazy("../stats/viz-per-finger.js", "summarizePerFinger");
const renderPerFingerD3 = lazy("../stats/viz-per-finger-d3.js", "renderPerFingerD3");
const fingerTableHtml = lazy("../stats/viz-per-finger-d3.js", "fingerTableHtml");
const renderCharacterTable = lazy("../stats/viz-character-table.js", "renderCharacterTable");
const renderCharacterTableD3 = lazy("../stats/viz-character-table-d3.js", "renderCharacterTableD3");
const renderMissedWordsD3 = lazy("../stats/viz-missed-words-d3.js", "renderMissedWordsD3");
const mountHistory = lazy("../stats/history.js", "mountHistory");
const applyPresetChange = lazy("../stats/history.js", "applyPresetChange");
const buildRows = lazy("../stats/history.js", "buildRows");
const storyName = lazy("../stats/history.js", "storyName");
const renderLessonTrends = lazy("../stats/viz-lesson-trends.js", "renderLessonTrends");
const keyNumbers = lazy("../stats/key-numbers.js", "keyNumbers");
const letterKeys = lazy("../stats/key-numbers.js", "letterKeys");
const keyName = lazy("../stats/key-numbers.js", "keyName");
const keyCapHtml = lazy("../stats/key-numbers.js", "keyCapHtml");
const keyMastery = lazy("../stats/key-numbers.js", "keyMastery");
const modeName = lazy("../stats/mode-names.js", "modeName");
const paintSkill = lazy("../stats/skill-view.js", "paintSkill");
const renderGames = lazy("../stats/games-view.js", "renderGames");
const mountReports = lazy("../stats/reports-paint.js", "mountReports");
const mountWorks = lazy("../stats/works-view.js", "mountWorks");
const mountEndurance = lazy("../stats/endurance-view.js", "mountEndurance");
const mountTraining = lazy("../stats/training-view.js", "mountTraining");
const paintMissionLog = lazy("../stats/mission-log-view.js", "paintMissionLog");
const paintService = lazy("../stats/service-view.js", "paintService");
const measuredReadings = lazy("../stats/measured-view.js", "measuredReadings");
const measuredSeries = lazy("../stats/measured-view.js", "measuredSeries");
const trendOf = lazy("../stats/measured-view.js", "trendOf");
const trendLine = lazy("../stats/measured-view.js", "trendLine");
const slowPairs = lazy("../stats/slow-pairs.js", "slowPairs");
const pairTriples = lazy("../stats/slow-pairs.js", "pairTriples");
const hesitationText = lazy("../stats/key-hesitation.js", "hesitationText");
const typedFor = lazy("../engine/typed-instead.js", "typedFor");
const typedText = lazy("../engine/typed-instead.js", "typedText");
const confusionPairs = lazy("../engine/confusions.js", "confusionPairs");
const pairsForKey = lazy("../engine/confusions.js", "pairsForKey");
const drillHref = lazy("../engine/confusions.js", "drillHref");
const mixedWay = lazy("../engine/confusions.js", "mixedWay");

/* Draw one part of the page; if it throws (its code did not arrive, or
   it met data it did not expect), a short line in its own section says
   so, with Try again, and the rest of the page is drawn all the same. */
/* A part whose box sits in a report not shown waits (release 395): the
   report on screen is drawn first, and the others one part at a time
   when the browser is idle, or at once when one is opened or the page
   is printed. Drawing every report before the first one showed was most
   of the second Stats took to open with a year of runs. A part that
   writes its report's figure into the list of reports (onPreview) is
   drawn at once, so that list does not move. Only while draw() runs. */
let waiting = null;
function viewOf(sel) {
  const host = typeof sel === "string" ? document.querySelector(sel) : sel;
  return host && host.closest ? host.closest("[data-stats-view]") : null;
}
/* A part of the report shown that starts a screen or more below the top
   waits too: it is drawn just after, while idle, and being below the
   screen it moves nothing a person sees. Measured before anything is
   drawn, when the report is at its shortest, so a part counted below
   stays below. */
function belowScreen(sel) {
  const host = typeof sel === "string" ? document.querySelector(sel) : sel;
  const box = host && host.closest ? host.closest(".stats-section, .stats-category") || host : null;
  if (!box || typeof innerHeight !== "number" || document.querySelector("dialog[open] [data-stats]")) return false;
  /* An address that names a part, not a whole report, goes to it. */
  let named = null;
  try { named = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch {}
  if (location.hash.length > 1 && !(named && named.matches("[data-stats-view]"))) return false;
  return box.getBoundingClientRect().top > innerHeight * 1.25 && scrollY === 0;
}
function part(sel, fn, { now = false } = {}) {
  if (waiting && !now) {
    const v = viewOf(sel);
    if (v && (v.hasAttribute("data-off") || belowScreen(sel))) { waiting.push({ view: v, run: () => drawPart(sel, fn) }); return; }
  }
  drawPart(sel, fn);
}
/* The parts left waiting by draw(): the ones of a report, or all. */
function runWaiting(list, view) {
  for (let i = 0; i < list.length;) {
    if (view && list[i].view !== view) { i++; continue; }
    const [w] = list.splice(i, 1);
    w.run();
  }
}
/* As many parts as fit in each idle moment, and at least one: a page
   that keeps the browser busy (Stats open over the typing test) still
   gets one part every 150 ms. */
function drainWaiting(list, signal) {
  const idle = typeof requestIdleCallback === "function"
    ? (f) => requestIdleCallback(f, { timeout: 150 })
    : (f) => setTimeout(() => f(null), 16);
  const step = (deadline) => {
    if (signal && signal.aborted) { list.length = 0; return; }
    do {
      const w = list.shift();
      if (!w) return;
      w.run();
    } while (list.length && deadline && !deadline.didTimeout && deadline.timeRemaining() > 8);
    if (list.length) idle(step);
  };
  if (list.length) idle(step);
}
function drawPart(sel, fn) {
  const fail = (e) => {
    const host = typeof sel === "string" ? document.querySelector(sel) : sel;
    const box = host && (host.closest(".stats-section, .stats-category") || host.parentElement);
    if (box && box.hidden) box.hidden = false;
    partFailed(box, {
      text: "This part of Stats could not be drawn.",
      error: e,
      retry: async () => { await loadParts(); await fn(); },
    });
  };
  try {
    const r = fn();
    if (r && typeof r.then === "function") r.catch(fail);
  } catch (e) { fail(e); }
}

export async function mountStats(opts = {}) {
  await loadParts();
  try { return draw(opts); } finally { waiting = null; document.documentElement.removeAttribute("data-stats-drawing"); }
}

/* Accuracy and totals (stats/accuracy-view.js). Both sections stay
   hidden until there is a counted run. */
function paintAccuracy(a, unit) {
  const sec = document.getElementById("accuracy");
  if (!sec || !a.runs) return;
  const set = (k, v) => { const el = sec.querySelector(`[data-acc="${k}"]`); if (el) el.textContent = v; };
  /* The runs the figures are from, counted: 30 once there are, and
     fewer before (release 242). */
  const last = `Last ${a.runs === 1 ? "run" : `${a.runs.toLocaleString("en-US")} runs`}`;
  const note = document.getElementById("accuracy-note");
  if (note) note.textContent = last;
  set("average", a.average == null ? "None yet" : `${shownAccuracy(a.average, true)}%`);
  /* "Last 18 runs" is at the heading's right already. */
  set("averageSub", a.change == null ? "" : `${a.change >= 0 ? "Up" : "Down"} ${Math.abs(a.change).toFixed(1)} points.`);
  set("clean", fmtShare(a.clean));
  set("errors", fmtRate(a.errorsRecent));
  set("errorsSub", a.errorsAll == null ? "" : `${fmtRate(a.errorsAll)} over all runs kept.`);
  /* Each bar out of 100%. */
  const bar = (k, v) => { const el = sec.querySelector(`[data-bar="${k}"]`); if (el) el.innerHTML = v == null ? "" : barHtml(v, 100); };
  set("fast", fmtPct(a.fast));
  set("slow", fmtPct(a.slow));
  bar("fast", a.fast);
  bar("slow", a.slow);
  bar("clean", a.clean == null ? null : a.clean * 100);
  bar("fixed", a.fixed ? a.fixed.share * 100 : null);
  set("fastSub", a.fast == null ? "Needs six runs." : "Your runs at your middle speed or faster.");
  /* Mistakes fixed against left in (release 256). */
  const f = a.fixed;
  set("fixed", f ? fmtShare(f.share) : "None yet");
  set("fixedSub", f ? `${f.fixed.toLocaleString("en-US")} fixed, ${f.left.toLocaleString("en-US")} left in.` : `Needs ${MIN_FIX_ERRORS} mistakes.`);
}
/* This month against last month: the figures, and how they moved unless
   Settings turns that off (stats/now-view.js). */
function paintNow(p, UNIT) {
  const sec = document.getElementById("now");
  if (!sec) return;
  const set = (k, v) => { const el = sec.querySelector(`[data-now="${k}"]`); if (el && el.textContent !== v) el.textContent = v; };
  const sp = (w) => speedText(w, UNIT);
  const n = nowSummary(p);
  const m = n.month, l = n.last;
  /* The calendar month by name (release 242), so it is not taken for the
     summary's 30 days. */
  const head = document.getElementById("now-title");
  const month = new Date().toLocaleDateString("en-US", { month: "long" });
  if (head && head.textContent !== `This month (${month})`) head.textContent = `This month (${month})`;
  const fmt = (x) => Math.floor(x).toLocaleString("en-US");
  const hrs = (h) => timeText(h * 3600000);
  const wpmEl = sec.querySelector('[data-now="wpm"]');
  if (wpmEl) wpmEl.innerHTML = m.wpm == null ? "None yet" : unitHtml(sp(m.wpm));
  /* Last month's figure is the row's tooltip; with none, the row says
     nothing, since its value already reads none (the declutter,
     December 9, 2026). */
  set("wpmSub", l.wpm == null ? "" : `Last month: ${sp(l.wpm)}.`);
  set("acc", m.acc == null ? "None yet" : `${m.acc.toFixed(1)}%`);
  set("accSub", l.acc == null ? "" : `Last month: ${l.acc.toFixed(1)}%.`);
  set("hours", hrs(m.hours));
  set("hoursSub", l.hours > 0 ? `Last month: ${hrs(l.hours)}.` : "");
  set("words", fmt(m.words));
  set("wordsSub", l.words > 0 ? `Last month: ${fmt(l.words)}.` : "");
  set("days", fmt(m.days));
  set("daysSub", l.days > 0 ? `Last month: ${fmt(l.days)}.` : "");
  /* Each figure as a bar, with a tick at last month's: every bar is on a
     scale of its own, just past the larger of the two. */
  let marked = false;
  for (const [k, v, was] of [["wpm", m.wpm, l.wpm], ["acc", m.acc, l.acc], ["hours", m.hours, l.hours], ["words", m.words, l.words], ["days", m.days, l.days]]) {
    const el = sec.querySelector(`[data-bar="${k}"]`), had = Number(was) > 0;
    if (!el) continue;
    marked = marked || had;
    el.innerHTML = Number(v) > 0 || had ? barHtml(Number(v) || 0, Math.max(Number(v) || 0, had ? was : 0) * 1.04, { usual: had ? was : null }) : "";
  }
  const mark = document.getElementById("now-mark");
  if (mark) mark.hidden = !marked;
  const on = p.preferences && p.preferences.statsSummary === true;
  const moves = on ? monthMoves(p, n) : { wpm: null, acc: null, key: null };
  /* An arrow and how far, before the figure; a screen reader hears it
     after the row's name, in words. */
  const move = (k, by, shown, said) => {
    const el = sec.querySelector(`[data-now="${k}"]`);
    if (!el || by == null) return;
    const up = by > 0;
    el.insertAdjacentHTML("afterbegin", `<span class="stats-move" data-dir="${up ? "up" : "down"}"><span aria-hidden="true">${statsIcon(up ? "arrow-up" : "arrow-down")}${htmlEscape(shown)}</span><span class="visually-hidden">${htmlEscape(said)} ${up ? "higher" : "lower"} than last month, at </span></span>`);
  };
  if (moves.wpm != null) move("wpm", moves.wpm, sp(Math.abs(moves.wpm)).replace(/\s.*$/, ""), sp(Math.abs(moves.wpm)));
  if (moves.acc != null) move("acc", moves.acc, Math.abs(moves.acc).toFixed(1), `${Math.abs(moves.acc).toFixed(1)} points`);
  const row = document.getElementById("now-key");
  if (row) {
    row.hidden = !moves.key;
    if (moves.key) row.querySelector("[data-now=key]").innerHTML = `${capHtml(moves.key.key)} ${Math.round(moves.key.rate * 100)}%`;
  }
}

/* Speed in Progress (release 256): your measured speed, the default once
   there is a reading, or All runs (stats/measured-view.js). Measured is
   a line of each day's reading, averaged over a week either side, in a
   band of one standard error, with one sentence on the trend; the same
   as a table. */
let speedKind = null;
function paintSpeed(p, UNIT) {
  const reading = measuredReadings(p);
  if (speedKind == null) speedKind = reading.points.length ? "measured" : "runs";
  /* Before the first reading there is one choice, so no switch. */
  const kindBox = document.getElementById("speed-kind");
  if (kindBox) kindBox.hidden = !reading.points.length;
  document.querySelectorAll("#speed-kind [data-kind]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kind === speedKind)));
  const mBox = document.getElementById("speed-measured"), rBox = document.getElementById("speed-runs");
  if (mBox) mBox.hidden = speedKind !== "measured";
  if (rBox) rBox.hidden = speedKind === "measured";
  if (speedKind !== "measured") return paintProgress(p, UNIT);
  const svg = document.getElementById("measured-svg"), rows = document.getElementById("measured-rows");
  const line = document.getElementById("measured-line"), note = document.getElementById("speed-note");
  if (!svg || !rows) return;
  const series = measuredSeries(reading.points);
  const short = (k) => { const [yy, mm, dd] = k.split("-").map(Number); return new Date(yy, mm - 1, dd).toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  const spv = (w) => (w == null ? null : speedValue(w, UNIT));
  lineChart(svg, series.map((d) => ({ v: spv(d.v), lo: spv(d.lo), hi: spv(d.hi), label: short(d.key) })), { fromZero: graphsFromZero(p.preferences), band: true, empty: "Your measured speed shows after a few runs of 30 seconds or more." });
  const days = series.filter((d) => d.w != null);
  if (note) note.textContent = series.length ? `Last ${series.length === 1 ? "day" : `${series.length} days`}` : "";
  rows.innerHTML = days.slice().reverse().map((d) => `<tr><td>${htmlEscape(periodLabel(d.key, "day"))}</td><td>${htmlEscape(speedText(d.w, UNIT))}</td></tr>`).join("");
  const track = reading.track && p.skill && p.skill.tracks && p.skill.tracks[reading.track];
  const cur = track && track.cur;
  const text = cur ? trendLine(trendOf(reading.points), cur.w, cur.l, { rise: (x) => speedText(x, UNIT) }) : "";
  if (line) { line.textContent = text; line.hidden = !text; }
}

/* All runs: by run (the last runs, stats/viz-trend-d3.js), or
   the average of each day, week, or month (stats/now-view.js) as a line
   with a ring where a test set a new best, and the same as a table. The
   choice is this report's own (plans/quiet.md, T5). */
let progressUnit = "week";
function paintProgress(p, UNIT) {
  const svg = document.getElementById("progress-svg");
  const rows = document.getElementById("progress-rows");
  if (!svg || !rows) return;
  const byRun = progressUnit === "run";
  document.querySelectorAll("#speed-by [data-unit]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.unit === progressUnit)));
  const runBox = document.getElementById("speed-run"), timeBox = document.getElementById("progress-time");
  if (runBox) runBox.hidden = !byRun;
  if (timeBox) timeBox.hidden = byRun;
  const note = document.getElementById("speed-note");
  if (byRun) { if (note) note.textContent = ""; return; }
  const max = progressUnit === "day" ? 30 : progressUnit === "week" ? 26 : 24;
  const series = progressSeries(p, progressUnit, max);
  const sp = (w) => speedText(w, UNIT);
  /* The window as drawn: every period of it, empty ones too, from the
     first with a run (release 242). */
  const span = series.length ? `Last ${series.length === 1 ? progressUnit : `${series.length} ${progressUnit}s`}` : "";
  if (note) note.textContent = span && progressCut(p, progressUnit, max) ? `${span}. ${capNote(p)}` : span;
  const short = (k) => { const [yy, mm, dd] = k.split("-").map(Number); return progressUnit === "month" ? new Date(yy, mm - 1, 1).toLocaleDateString("en-US", { month: "short", year: "2-digit" }) : new Date(yy, mm - 1, dd).toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  lineChart(svg, series.map((x) => ({ v: x.wpm == null ? null : speedValue(x.wpm, UNIT), label: short(x.key), best: x.best })), { fromZero: graphsFromZero(p.preferences), rings: true });
  rows.innerHTML = series.filter((s) => s.runs > 0).reverse().map((s) => `<tr><td>${htmlEscape(periodLabel(s.key, progressUnit))}</td><td>${s.runs.toLocaleString("en-US")}</td><td>${htmlEscape(sp(s.wpm))}</td><td>${s.acc == null ? "None yet" : `${shownAccuracy(s.acc, true)}%`}</td><td>${s.best ? "Yes" : ""}</td></tr>`).join("");
}

/* This month and this year (engine/periodic.js). */
function paintYear(p) {
  const sec = document.getElementById("this-year");
  if (!sec) return;
  const set = (k, v) => { const el = sec.querySelector(`[data-year="${k}"]`); if (el && el.textContent !== v) el.textContent = v; };
  const now = new Date();
  const m = monthProgress(p, monthKey(now));
  const shown = (kind, n) => (kind === "hours" && n < 10 ? (Math.floor(n * 10) / 10).toLocaleString("en-US") : Math.floor(n).toLocaleString("en-US"));
  set("monthGoal", `This month: ${goalText(m.goal).replace(/^./, (c) => c.toLowerCase())}`);
  if (m.met) set("month", "Met");
  else { const el = sec.querySelector('[data-year="month"]'); if (el) setCount(el, shown(m.goal.kind, m.done), Math.floor(m.goal.amount).toLocaleString("en-US")); }
  set("monthSub", endsText(monthEnd(now), now));
  for (const l of yearProgress(p, yearKey(now)).ladders) {
    set(l.kind, shown(l.kind, l.done));
    set(`${l.kind}Sub`, l.next == null ? `Every tier reached. ${endsText(yearEnd(now), now)}` : `Next tier: ${amountText(l.kind, l.next)}. ${countWords(l.reached, l.tiers.length)} reached.`);
  }
}
function paintTotals(t) {
  const sec = document.getElementById("totals");
  if (!sec) return;
  const set = (k, v) => { const el = sec.querySelector(`[data-total="${k}"]`); if (el) el.textContent = v; };
  set("chars", t.chars.toLocaleString());
  set("time", timeText(t.ms));
  set("started", t.started.toLocaleString());
  set("finished", t.finished.toLocaleString());
  set("restarts", t.restarts.toLocaleString());
}

function draw({ root = document.body, signal } = {}) {
Analytics.statsViewed({});
const profile = getActive();
/* The summary or one report at a time (stats/views.js). First, so that
   moving about works even if a part below fails. */
const later = [];
waiting = later;
const views = mountViews(root, { signal, onShow: (id) => runWaiting(later, document.getElementById(id)) });
addEventListener("beforeprint", () => runWaiting(later), { signal });
/* A figure's second line is its row's tooltip (stats/quiet-subs.js). */
{ const fl = document.getElementById("totals-flagged"); if (fl) tipOn(headingOf(fl), fl.textContent.trim()); }
{ const host = root.querySelector(".stats-views") || root; if (!host._quiet) host._quiet = quietSubs(host); else host._quiet(); }
/* Your rank's patch on your picture beside the heading (23 November
   2026); the picture is drawn before the first paint. */
import("../stats/you-picture.js").then((m) => m.mountStatsPicture(root.querySelector("[data-stats-you-patch]"))).catch(() => {});
/* The speed charts start at zero unless Settings > After a run > Charts
   start at zero is off (util/number-look.js). */
const fromZero = graphsFromZero(profile.preferences);
/* The one figure on a report's row; a report that is empty has none, and
   its row is left out until it has something to show (the declutter,
   December 9, 2026: an empty report is hidden until it has data). */
/* A report's one line, with its figure in bold (the owner, December 12,
   2026: "a figure that should be bold"): "Up 1.67 wpm", the gain in the
   good color; "Best: 95.20 wpm" and "Slowest: 5, comma" after their
   label; "300 missed words" by its count. The words are unchanged. One
   span holds the line, since its place lays its children out in a
   column. */
const previewHtml = (text) => {
  const t = String(text || "");
  let m = /^(Up|Down) (.+)$/.exec(t);
  if (m) return `${m[1]} <b class="stats-line__fig${m[1] === "Up" ? " stats-line__fig--up" : ""}">${htmlEscape(m[2])}</b>`;
  m = /^([^:]+: )(.+)$/.exec(t);
  if (m) return `${htmlEscape(m[1])}<b class="stats-line__fig">${htmlEscape(m[2])}</b>`;
  m = /^([\d,.]+)( .+)$/.exec(t);
  if (m) return `<b class="stats-line__fig">${htmlEscape(m[1])}</b>${htmlEscape(m[2])}`;
  return htmlEscape(t);
};
/* On a phone each report is a tile, and `draw` is what it shows in place
   of the line, which stays for a screen reader and for the sidebar. A
   null text leaves the line as it is. */
/* `early`: a figure that only says there is little to say yet. It fills a
   phone's tile; the sidebar's row is a name in a list and needs none. */
const preview = (id, text, draw = "", early = false) => {
  root.querySelectorAll(`[data-preview="${id}"]`).forEach((el) => {
    if (text != null) el.innerHTML = `<span class="stats-line${early ? " stats-line--early" : ""}">${previewHtml(text)}</span>`;
    let at = el.nextElementSibling;
    if (!(at && at.matches(".stats-draw"))) { if (!draw) return; at = document.createElement("span"); at.className = "stats-draw"; at.setAttribute("aria-hidden", "true"); el.after(at); }
    at.innerHTML = draw;
    at.hidden = !draw;
  });
  if (text == null) return;
  root.querySelectorAll(`[data-report-row="${id}"]`).forEach((el) => { el.hidden = !text; });
};
const lt = profile.lifetime || {};
const sessionCount = lt.sessions || 0;

// Print-cover personalization. Date renders in the user's locale,
// profile name escapes any HTML the user might have set on themselves.
const printDateEl = document.getElementById("stats-print-date");
if (printDateEl) {
  printDateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}
const printProfileEl = document.getElementById("stats-print-profile");
if (printProfileEl && profile.name) {
  printProfileEl.textContent = `Profile: ${profile.name}`;
}

// Tiles
$('[data-tile="sessions"]').textContent = sessionCount;
/* The fastest counted test, and the best accuracy of one
   (engine/test-rules.js); schema 7 removed the old lifetime bests. */
/* Every speed on this page is in the person's unit (util/speed-unit.js),
   rounded as the results card rounds it, so the two always agree. */
const UNIT = speedUnit(profile);
const spv = (wpm) => speedValue(wpm, UNIT);
const sp = (wpm) => speedText(wpm, UNIT);
fillUnitLabels(document, UNIT);
/* The best counted test's speed, exact where its record keeps the
   run's characters (release 257): the fastest of the setups' bests,
   which the card and Personal bests show the same way. The lifetime
   best stands in only when no best record says more. It has kept
   hundredths since release 346 (tenths before), so the exact best is
   compared at hundredths: compared at tenths, a run of 13.0949 cps
   lost to its own lifetime 157.14 wpm (13.095 cps) and the tile read
   13.10 beside the card's 13.09. */
function bestTestSpeed(p) {
  const life = Number(lifetimeBest(p).wpm) || 0;
  let top = 0;
  for (const [k, b] of Object.entries((p && p.testBests) || {})) if (b && !k.startsWith("qid:")) top = Math.max(top, runWpm(b));
  return Math.round(top * 100) / 100 >= life ? top : life;
}
$('[data-tile="bestWpm"]').textContent = spv(bestTestSpeed(profile));
const acc = accuracySummary(profile.sessions);
/* Over the last 30 runs, as the Accuracy section has it, and to the
   same one decimal (release 242): the label says which runs. */
$('[data-tile="avgAcc"]').textContent = acc.average == null ? "None yet" : `${shownAccuracy(acc.average, true)}%`;
{
  const label = document.getElementById("totals-acc-label");
  if (label && acc.runs) label.textContent = `Accuracy, last ${acc.runs === 1 ? "run" : `${acc.runs.toLocaleString("en-US")} runs`}`;
  const days = Object.values(profile.daily || {}).filter((b) => b && Number(b.sessions) > 0).length;
  const el = document.querySelector('[data-tile="days"]');
  if (el) el.textContent = days.toLocaleString("en-US");
}
paintAccuracy(acc, UNIT);
paintTotals(totalsOf(lt));
paintYear(profile);
part("#mission-log-tiles", () => paintMissionLog(profile));
part("#service-tiles", () => paintService(profile));
paintNow(profile, UNIT);
part("#progress-svg", () => paintSpeed(profile, UNIT));
document.querySelectorAll("#speed-by [data-unit]").forEach((b) => b.addEventListener("click", () => { progressUnit = b.dataset.unit; part("#progress-svg", () => paintProgress(getActive(), UNIT)); }, { signal }));
document.querySelectorAll("#speed-kind [data-kind]").forEach((b) => b.addEventListener("click", () => {
  speedKind = b.dataset.kind;
  part("#progress-svg", () => paintSpeed(getActive(), UNIT));
  /* By run, drawn again once its box shows, at its width. */
  if (speedKind === "runs" && progressUnit === "run") part("#trend-svg", paintTrend);
}, { signal }));
/* The streak as of today: lifetime.streakDays is only rewritten when a
   run is saved, so a streak that ended a week ago would still show. */
{
  const st = currentStreak(profile);
  $('[data-tile="streak"]').textContent = `${st} ${st === 1 ? "day" : "days"}`;
}

/* Level and XP (engine/skill.js): a measure of skill, not of practice.
   Shown once there is a run; the section says what a level needs when
   no track has one yet. */
if (sessionCount > 0) {
  part("#level [data-xp=detail]", () => paintSkill(document.getElementById("level"), profile));
}

/* The line over the totals. With no runs it is empty: the summary says
   what to do (stats.njk, .stats-first). */
const summary = $("#stats-summary");
if (sessionCount === 0) {
  summary.textContent = "";
} else {
  const totalMin = Math.floor((lt.totalMs || 0) / 60_000);
  const time = totalMin < 1 ? "under a minute" : `${totalMin.toLocaleString()} ${totalMin === 1 ? "minute" : "minutes"}`;
  summary.textContent = `${sessionCount} ${sessionCount === 1 ? "run" : "runs"} · ${(lt.chars || 0).toLocaleString()} characters typed · ${time} in all.`;
}

/* With no runs yet the summary is one line and one button. */
root.classList.toggle("stats-empty-mode", sessionCount === 0);
/* The page's first guess (stats.njk) marks <main> before this runs; the
   count read here is the one to trust, so it settles <main> too. */
const mainEl = document.getElementById("main");
if (mainEl && mainEl !== root) mainEl.classList.toggle("stats-empty-mode", sessionCount === 0);

/* The daily goal (engine/daily-goal.js): today's count against it, or
   where to set one. */
{
  const off = document.getElementById("stats-goal-off");
  try { mountGoalLine(document.getElementById("stats-goal"), {}); } catch (e) { console.warn("[daily goal]", e); }
  const syncOff = () => { const on = document.getElementById("stats-goal"); if (off && on) off.hidden = !on.hidden; };
  syncOff();
  addEventListener("gt:profiles-saved", () => requestAnimationFrame(syncOff));
}

// Activity: a month of days; a day opens a panel with its hourly strip
// and its runs.
const contribHost = document.getElementById("contrib-month");
const detailPanel = document.getElementById("contrib-detail");
const detailTitle = document.getElementById("contrib-detail-title");
const detailSessions = document.getElementById("contrib-detail-sessions");
const daySvg = document.getElementById("contrib-day-svg");

function paintContrib() {
  /* The note beside the calendar counts the month it shows (release
     242); the days of all time are in Totals. */
  const sum = document.getElementById("contrib-summary");
  const onMonth = ({ days, current, title }) => {
    if (!sum) return;
    const n = `${days.toLocaleString("en-US")} ${days === 1 ? "day" : "days"}`;
    sum.textContent = !days ? "" : current ? `${n} this month` : `${n} in ${title}`;
  };
  renderMonth(contribHost, profile.daily || {}, { onDay: openDay, onMonth });
}

/* A day of the calendar (the owner's request of 1 November 2026): the
   day's hourly strip, a line that sums the day up, and each run as a
   row that opens into its card: every number the run kept, the chart
   of each second and the speed of each word when this browser still
   has its keystrokes, and Share, the same button the recent runs carry. */
const detailSum = document.getElementById("contrib-detail-sum");

function openDay(iso) {
  if (!detailPanel) return;
  detailPanel.hidden = false;
  detailTitle.textContent = humanDate(iso);
  renderDayStrip(daySvg, profile.hourly || {}, iso);
  // The contribution grid + hourly heatmap key off the LOCAL date
  // (see localDayIso) -- a session typed at 11 PM local on May 8 lands
  // in the May-8 column even when its `at` ISO string starts with
  // "2026-05-09". Slicing s.at to compare against `iso` would miss
  // those sessions; convert each session's timestamp to the local
  // date before filtering.
  const sessions = (profile.sessions || []).filter((s) => {
    if (!s || !s.at) return false;
    try { return localDayIso(new Date(s.at)) === iso; }
    catch { return false; }
  }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!sessions.length) {
    /* A day the calendar counts runs on whose runs are past the ones kept
       (release 242). */
    const b = (profile.daily || {})[iso];
    const gone = b && Number(b.sessions) > 0;
    if (detailSum) detailSum.textContent = "";
    detailSessions.innerHTML = `<li class="muted" style="padding:.5rem 0">${gone ? "Runs from this day are no longer kept in detail." : "No runs that day."}</li>`;
    detailPanel.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "nearest" });
    return;
  }
  const rows = new Map(buildRows(sessions).map((r) => [r.id, r]));
  /* A flagged run is listed, marked, and left out of the day's figures,
     as the calendar leaves it out (release 242). */
  const counts = sessions.filter((s) => !s.suspect);
  const ms = counts.reduce((t, s) => t + (Number(s.ms) || 0), 0);
  const chars = counts.reduce((t, s) => t + (Number(s.chars) || 0), 0);
  const best = counts.length ? Math.max(...counts.map((s) => Number(s.wpm) || 0)) : 0;
  const accs = counts.map((s) => Number(s.acc)).filter(Number.isFinite);
  const acc = accs.length ? accs.reduce((t, a) => t + a, 0) / accs.length : null;
  if (detailSum) {
    detailSum.textContent = counts.length ? [
      `${counts.length} ${counts.length === 1 ? "run" : "runs"}`,
      `${chars.toLocaleString()} characters`,
      ms >= 60000 ? `${Math.round(ms / 60000)} min` : null,
      `best ${sp(best)}`,
      acc == null ? null : `${shownAccuracy(acc, false)}% accuracy on average`,
    ].filter(Boolean).join(", ") : "";
  }
  detailSessions.innerHTML = sessions.map((s) => dayRunHtml(s, rows.get(s.id))).join("");
  detailSessions.querySelectorAll(".day-run__details").forEach((d) => {
    d.addEventListener("toggle", () => { if (d.open) mountDayRun(d.closest(".day-run")); });
  });
  wireRowShare(detailSessions);
  detailPanel.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "nearest" });
}

function dayRunHtml(s, r) {
  let hhmm = "";
  try { hhmm = new Date(s.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); } catch {}
  const kind = [r && r.story ? storyName(r.story) || modeName(s.mode) : modeName(s.mode), r && r.lenLabel].filter(Boolean).join(" · ");
  const fact = (k, v) => (v === "" || v == null ? "" : `<div class="day-run__fact"><dt>${htmlEscape(k)}</dt><dd>${htmlEscape(v)}</dd></div>`);
  const cs = r && r.cs ? `${r.cs[0]} correct, ${r.cs[1]} incorrect, ${r.cs[2]} extra, ${r.cs[3]} missed` : "";
  const secs = Number(s.ms) > 0 ? `${Math.round(Number(s.ms) / 100) / 10} s` : "";
  const facts = [
    fact("speed", sp(runWpm(s))),
    fact("raw", Number(s.raw) > 0 ? sp(runRaw(s)) : ""),
    fact("accuracy", `${wholeAccuracy(Number(s.acc) || 0)}%`),
    fact("consistency", hasConsistency(s.cons) ? `${Math.round(Number(s.cons))}%` : s.cons === null ? CONSISTENCY_NONE.toLowerCase() : ""),
    fact("time", secs),
    fact("characters", cs || (Number(s.chars) > 0 ? String(s.chars) : "")),
    fact("word list", r && LIST_MODE_SET.has(s.mode) ? mixName(r.lang, { whole: true }) || r.lang : ""),
    fact("tags", r && r.tags.length ? r.tags.map(tagLabel).join(", ") : ""),
    fact("note", s.suspect ? `Over ${ruleText(FLAG_WPM, UNIT)}, so it counts toward nothing.` : ""),
  ].join("");
  return `
    <li class="day-run" data-session-id="${htmlEscape(s.id || "")}">
      <details class="day-run__details">
        <summary class="day-run__summary">
          <span class="day-run__time">${htmlEscape(hhmm)}</span>
          <span class="day-run__kind">${htmlEscape(kind)}${noteOf(s) ? ` <span class="day-run__noted">Note</span>` : ""}</span>
          <span class="day-run__wpm tabular"><strong>${spv(runWpm(s))}</strong> ${UNIT}</span>
          <span class="day-run__acc tabular">${wholeAccuracy(Number(s.acc) || 0)}%</span>
        </summary>
        <div class="day-run__body">
          <dl class="day-run__facts">${facts}</dl>
          <div data-day-run-note></div>
          <div class="day-run__detail" data-day-run-detail></div>
          <div class="day-run__actions" data-share-slot></div>
        </div>
      </details>
    </li>`;
}
const LIST_MODE_SET = new Set(["time", "words", "zen", "adaptive", "letters", "tape", "tape-zen"]);

/* The chart and the word strip need the run's keystrokes and its text,
   which the replay store keeps for the last REPLAYS_KEPT runs; drawn the
   first time the row is opened, not for every row of the day. */
async function mountDayRun(li) {
  if (!li || li.dataset.mounted) return;
  li.dataset.mounted = "1";
  const host = li.querySelector("[data-day-run-detail]");
  const s = sessionsById.get(li.getAttribute("data-session-id") || "");
  if (!host || !s) return;
  import("../run-note-ui.js").then((m) => m.mountRunNote(li.querySelector("[data-day-run-note]"), s.id)).catch((err) => console.warn("[stats] note", err));
  let replay = null;
  try { replay = await getReplay(s.id); } catch { replay = null; }
  const th = s.link && s.link.th;
  const trusted = replay && !(th && replay.textHash && replay.textHash !== th);
  if (trusted && Array.isArray(replay.keylog) && replay.keylog.length && typeof replay.text === "string" && replay.text) {
    try {
      const { mountRunDetail } = await import("../stats/run-detail.js");
      const { runChoices, keepRunChoices } = await import("../util/chart-choices.js");
      const drawn = mountRunDetail(host, {
        keylog: replay.keylog,
        target: replay.text,
        ms: Number(s.ms) || undefined,
        prefs: s.link && s.link.prefs != null ? prefsFromMask(storedMask(s.link.prefs)) : {},
        locale: localeForList(s.lang),
        unit: UNIT,
        fromZero,
        mode: s.mode,
        choices: runChoices(),
        onChoice: keepRunChoices,
      });
      if (drawn !== null) return;
    } catch (err) { console.warn("[stats] run detail", err); }
  }
  host.hidden = false;
  host.innerHTML = `<p class="muted day-run__gone">The chart of each second and the speed of each word need the run's keystrokes, which this browser keeps for its last ${REPLAYS_KEPT} runs.</p>`;
}

const closeBtn = document.getElementById("contrib-detail-close");
if (closeBtn) closeBtn.addEventListener("click", () => { detailPanel.hidden = true; });
part("#contrib-month", paintContrib);

/* One run, from its address (release 349; the Pay book and the Service
   book link here): /stats/?run=<id> opens Activity at the run's day, and
   the run's row, open, in view, with its chart and words when this
   browser still keeps its keystrokes (the last REPLAYS_KEPT runs), or
   the one line that says they are not kept. A run no longer kept at all
   says so in the day's place. It waits for the module to finish
   loading, since opening a day mounts its rows' Share buttons, which
   read sessionsById, declared further down. */
setTimeout(() => part("#contrib-detail", () => {
  /* A later paint (a sync, a save) opens it again, until the person
     moves about the page. */
  if ((signal && signal.aborted) || draw.runLeft) return;
  let id = "";
  try { id = new URLSearchParams(location.search).get("run") || ""; } catch {}
  if (!id || !detailPanel) return;
  const s = (profile.sessions || []).find((r) => r && r.id === id && r.at);
  if (!s) {
    detailPanel.hidden = false;
    detailTitle.textContent = "This run";
    if (detailSum) detailSum.textContent = "";
    if (daySvg) daySvg.innerHTML = "";
    detailSessions.innerHTML = `<li class="muted" style="padding:.5rem 0">This run is no longer kept in this browser.</li>`;
    if (views) views.reveal(detailPanel);
    return;
  }
  openDay(localDayIso(new Date(s.at)));
  const li = [...detailSessions.querySelectorAll(".day-run")].find((x) => x.getAttribute("data-session-id") === id);
  const d = li && li.querySelector(".day-run__details");
  if (!d) return;
  d.open = true;
  li.setAttribute("data-run-here", "");
  const sum = d.querySelector("summary");
  if (views) views.show(sum, { scroll: false });
  /* The report fills in as it shows (charts that load move the row), so
     the row is brought into view again a few times, until the person
     scrolls. */
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(type, () => { draw.runLeft = true; }, { once: true, passive: true, capture: true });
  const go = () => { if (!draw.runLeft && li.isConnected) li.scrollIntoView({ block: "center" }); };
  go();
  for (const ms of [150, 500, 1000, 1800]) setTimeout(go, ms);
  try { sum.focus({ preventScroll: true }); } catch {}
}), 0);

function humanDate(iso) {
  // Parse as a LOCAL midnight, not UTC midnight, so the displayed
  // weekday matches the date the user clicked (the contribution grid's
  // dates are local). toUTCString on a local-midnight date would walk
  // back into the previous day for users east of UTC.
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}
function escapeText(s) {
  return String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c]));
}

// Trend -- D3 version (richer rendering: rolling mean, area fill,
// per-point hover). Lazy-loads d3 (served from this site) on first call. The
// legacy renderTrend fallback fires inside renderTrendD3 if D3
// fails to load (offline, blocked CDN, etc.).
const paintTrend = () => {
  /* As many runs as the heading names (site.trendRuns, put on the svg by
     the template), and a line saying which runs were left out. */
  const trendSvg = document.getElementById("trend-svg");
  return renderTrendD3(trendSvg, profile.sessions || [], {
    n: Number(trendSvg && trendSvg.dataset.runs) || undefined,
    noteEl: document.getElementById("trend-note"),
    rowsEl: document.getElementById("trend-rows"),
    fromZero,
  });
};
part("#trend-svg", paintTrend);
/* By run: drawn again once its box is shown, at the box's width. */
document.querySelectorAll('#speed-by [data-unit="run"]').forEach((b) => b.addEventListener("click", () => part("#trend-svg", paintTrend), { signal }));

/* Samples, errors and press time for each key, from the lifetime sums
   (stats/key-numbers.js). The heatmap, Slowest keys, the character
   report and the keystroke count below all read this one map, so they
   agree with each other and with Keys at a glance. */
let keyStatsMemo = null;
const keyStats = () => (keyStatsMemo || (keyStatsMemo = keyNumbers(profile.perCharDetail, profile.perKey)));
/* The same map with a letter's two cases added together: the heatmap
   draws keys, and Z is the z key with Shift (release 238). */
let boardStatsMemo = null;
const boardStats = () => (boardStatsMemo || (boardStatsMemo = letterKeys(keyStats())));

// Keyboard heatmap: the keys colored by errors, by speed or by mastery,
// one layer at a time on a phone (stats/viz-keyboard.js), and the
// figures of the key pressed, pointed at or focused in a card under it.
// Each key is a stop for the arrow keys, one of them for Tab, and its
// name says its figures (release 255; the gaps audit, part A and C2).
const kbSvg = document.getElementById("kb-svg");
const kbSum = document.getElementById("kb-summary");
const kbDetail = document.getElementById("kb-detail");
const kbLegend = document.getElementById("kb-legend");
const kbLayerBox = document.getElementById("kb-layer");
let kbMetric = "errorRate";
let kbLayer = "abc";
let kbKey = null;
const keySpeed = (k) => (k && k.avgMs > 0 ? sp(12000 / k.avgMs) : "None yet");
const keyWord = (ch) => (ch === " " ? "space" : ch);
/* "2 days ago", from a time in ms. */
const agoWords = (t) => {
  const d = Math.max(0, Date.now() - t);
  const n = (v, w) => `${v} ${w}${v === 1 ? "" : "s"} ago`;
  if (d < 60000) return "just now";
  if (d < 3600000) return n(Math.round(d / 60000), "minute");
  if (d < 86400000) return n(Math.round(d / 3600000), "hour");
  return n(Math.round(d / 86400000), "day");
};
const kbGroups = () => (kbSvg ? [...kbSvg.querySelectorAll(".kb__keygroup")] : []);
const kbGroupOf = (ch) => kbGroups().find((g) => g.getAttribute("data-ch") === ch) || null;
function paintKbDetail() {
  if (!kbDetail) return;
  const keys = boardStats();
  if (kbKey == null || !kbGroupOf(kbKey)) {
    /* The key to look at first: the worst by the measure chosen. */
    kbKey = Object.keys(keys).filter((ch) => ch !== " " && keys[ch].n >= 5 && kbGroupOf(ch)).sort((a, b) => (kbMetric === "avgMs" ? keys[b].avgMs - keys[a].avgMs : keys[b].errorRate - keys[a].errorRate))[0] || null;
  }
  kbSvg.querySelectorAll(".kb__key--on").forEach((r) => r.classList.remove("kb__key--on"));
  const g = kbKey != null ? kbGroupOf(kbKey) : null;
  kbDetail.hidden = !g;
  if (!g) return;
  const on = g.querySelector("rect[data-ch]");
  if (on) on.classList.add("kb__key--on");
  const k = keys[kbKey] || null;
  const status = g.getAttribute("data-status");
  /* The key's color says its status, and none says no errors: no sentence for either. */
  const more = [status && status !== "untyped" ? `${status[0].toUpperCase()}${status.slice(1)}.` : "", k && k.lastError ? `Last error ${agoWords(k.lastError)}.` : ""].filter(Boolean).join(" ");
  kbDetail.innerHTML = `<kbd class="key-cap key-cap--big">${htmlEscape(keyWord(kbKey))}</kbd>`
    + (k
      ? `<dl class="kb-detail__figs"><div><dt>Speed</dt><dd>${htmlEscape(keySpeed(k))}</dd></div><div><dt>Errors</dt><dd>${(k.errorRate * 100).toFixed(1)}%</dd></div><div><dt>Presses</dt><dd>${k.n.toLocaleString("en-US")}</dd></div></dl>`
      : `<p class="kb-detail__split">No presses yet.</p>`)
    + (k && k.cases ? `<p class="kb-detail__split">${[[kbKey, k.cases.lower], [`${kbKey.toUpperCase()} with Shift`, k.cases.upper]].map(([label, c]) => `${htmlEscape(label)}: ${htmlEscape(keySpeed(c))}, ${(c ? c.n : 0).toLocaleString("en-US")} ${c && c.n === 1 ? "press" : "presses"}`).join("<br>")}</p>` : "")
    + (more ? `<p class="kb-detail__split">${htmlEscape(more)}</p>` : "")
    + keyMoreHtml(kbKey, k);
}
/* Two lines more for a key (release 256): how it holds you up (stats/
   key-hesitation.js) and what you type in its place (engine/
   typed-instead.js), each only once there is enough of it. */
function keyMoreHtml(ch, k) {
  const out = [];
  const hes = k && k.hist ? hesitationText(k.hist) : "";
  if (hes) out.push(`<p class="kb-detail__more" data-key-hesitation>${htmlEscape(hes.charAt(0).toUpperCase() + hes.slice(1))}.</p>`);
  const up = ch && ch.toUpperCase() !== ch && Array.from(ch.toUpperCase()).length === 1 ? ch.toUpperCase() : null;
  /* A letter key is both its cases, as the heatmap draws it. */
  const t = typedFor(profile.typedInstead, ch, { also: up });
  if (t.rows.length) out.push(`<p class="kb-detail__more" data-key-typed>Typed instead: ${htmlEscape(typedText(t.rows))}.</p>`);
  /* A drill of the key against the key you mix it up with most
     (release 260; engine/confusions.js), once the pair is at the floor. */
  const pair = ch ? pairsForKey(profile.typedInstead, ch, { layout: profile.settings.layout, last: profile.typedInsteadDay, max: 1 })[0] : null;
  if (pair) {
    const me = pair.a === ch.toLowerCase() ? pair.a : pair.b, other = me === pair.a ? pair.b : pair.a;
    out.push(`<p class="kb-detail__more"><a class="btn btn--small" data-key-confusion href="${htmlEscape(drillHref([pair]))}">Practice ${htmlEscape(me)} against ${htmlEscape(other)}</a></p>`);
  }
  return out.join("");
}
/* Each key's name: its figures, as the card gives them. */
function nameKbKeys() {
  const keys = boardStats();
  for (const g of kbGroups()) {
    const ch = g.getAttribute("data-ch");
    const k = keys[ch];
    const status = g.getAttribute("data-status");
    const figs = k ? `${keySpeed(k)}, ${(k.errorRate * 100).toFixed(1)}% errors, ${k.n.toLocaleString("en-US")} ${k.n === 1 ? "press" : "presses"}` : "no presses yet";
    g.setAttribute("aria-label", `${keyWord(ch)}: ${figs}${status ? `, ${status}` : ""}`);
  }
}
/* The legend says what the colors mean, in words, for the coloring
   chosen: a scale for speed and errors, three tones with their counts
   for mastery. A space between the parts, so a screen reader and a
   copy read "Fewer errors More errors", not one run-together word. */
function paintKbLegend() {
  if (!kbLegend) return;
  if (kbMetric === "mastery") {
    const n = (k) => Number(kbSvg.dataset[k] || 0);
    kbLegend.innerHTML = ["mastered", "learning", "untyped"].map((k) => `<span class="kb-legend__item"><span class="kb-legend__swatch" data-status="${k}" aria-hidden="true"></span>${k[0].toUpperCase()}${k.slice(1)} (${n(k)})</span>`).join(" ");
  } else {
    const [lo, hi] = kbMetric === "avgMs" ? ["Faster", "Slower"] : ["Fewer errors", "More errors"];
    kbLegend.innerHTML = `<span class="kb-legend__lbl">${lo}</span> <span class="kb-legend__bar" aria-hidden="true"></span> <span class="kb-legend__lbl">${hi}</span>`;
  }
}
/* The land (stats/key-land.js): the same press times as ground, drawn when it is opened. */
const landBox = document.getElementById("key-land");
if (landBox) landBox.addEventListener("toggle", async () => {
  if (!landBox.open) return;
  const host = document.getElementById("key-land-host");
  try { const [m, { motionAllowed }] = await Promise.all([import("../stats/key-land.js"), import("../util/motion.js")]); m.mountLand(host, { keys: boardStats(), months: (profile.preferences || {}).keyMonths, layout: profile.settings.layout, still: !motionAllowed() }); }
  catch { host.textContent = "That could not be drawn. Check your connection and open it again."; }
});
let kbSkin = null;
let kbForm = "";   // how the build's board is drawn, or "" for the plain keyboard
function paintKb() {
  renderKeyboard(kbSvg, boardStats(), { layout: profile.settings.layout, metric: kbMetric, layer: kbLayer, focusKey: kbKey, skin: kbSkin, form: kbForm });
  /* A layout with no letter keys (the number pad) has no mastery to
     show: the choice is not offered, and Errors is drawn in its place
     (the owner, November 30, 2026). */
  const masteryBtn = document.querySelector('.kb-toggle__btn[data-metric="mastery"]');
  const lettered = Number(kbSvg.dataset.letters || 0) > 0;
  if (masteryBtn) masteryBtn.hidden = !lettered;
  if (!lettered && kbMetric === "mastery") {
    kbMetric = "errorRate";
    document.querySelectorAll(".kb-toggle__btn").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.metric === kbMetric)));
    renderKeyboard(kbSvg, boardStats(), { layout: profile.settings.layout, metric: kbMetric, layer: kbLayer, focusKey: kbKey, skin: kbSkin, form: kbForm });
  }
  if (kbLayerBox) kbLayerBox.hidden = !kbSvg.dataset.layered;
  const formNote = document.getElementById("kb-form-note");
  if (formNote) formNote.hidden = !kbSvg.dataset.form;
  if (kbSum) {
    const total = parseInt(kbSvg.dataset.totalSamples || "0", 10);
    const keys = parseInt(kbSvg.dataset.keysWithData || "0", 10);
    /* Said in the heading's tooltip (the declutter, December 9, 2026). */
    kbSum.textContent = "";
    tipOn(headingOf(kbSum), total === 0 ? "" : keys === 0
      ? `${total.toLocaleString()} keystrokes so far. Type a few more, so that each key has enough to measure.`
      : `${total.toLocaleString()} keystrokes across ${keys} keys with enough samples to score.`);
  }
  nameKbKeys();
  paintKbLegend();
  paintKbDetail();
  /* The key Tab reaches is the one the card shows. */
  const shown = kbKey != null ? kbGroupOf(kbKey) : null;
  if (shown) for (const g of kbGroups()) g.setAttribute("tabindex", g === shown ? "0" : "-1");
}
/* Your board gives the key map its form, its case, and its keycap
   rims (release 306; keyboards/skin.js, stats/viz-keyboard.js). The skin
   kept at the last visit paints with the board at once; the module then
   checks it against the desk and the "Use the plain keyboard" switch, and
   the board is drawn again only if the answer differs. */
try {
  const kept = JSON.parse(localStorage.getItem("tt:kb-skin") || "null");
  if (kept && kept.v === 3 && kept.vars && Object.keys(kept.vars).length && typeof kept.id === "string" && (!keepsPlain((getActive() || {}).preferences || {}) || listsParts((getActive() || {}).preferences || {}))) { kbSkin = kept; kbForm = typeof kept.form === "string" ? kept.form : ""; }
} catch { /* none kept */ }
import("../keyboards/skin.js").then(async (m) => {
  const p = getActive();
  const s = m.skinNow(p) || (await m.skinLater(p));
  const form = m.boardFormOf(p);
  if ((s ? s.id : "") !== (kbSkin ? kbSkin.id : "") || form !== kbForm) { kbSkin = s; kbForm = form; part("#kb-svg", paintKb); }
}).catch(() => { /* the key map stays plain */ });
part("#kb-svg", paintKb);
document.querySelectorAll(".kb-toggle__btn").forEach((b) => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".kb-toggle__btn").forEach((x) => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    kbMetric = b.dataset.metric;
    kbKey = null;
    part("#kb-svg", paintKb);
  });
});
if (kbLayerBox) kbLayerBox.querySelectorAll("[data-layer]").forEach((b) => {
  b.addEventListener("click", () => {
    kbLayerBox.querySelectorAll("[data-layer]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    kbLayer = b.dataset.layer;
    kbKey = null;
    part("#kb-svg", paintKb);
  });
});
if (kbSvg) {
  const choose = (g) => {
    if (!g) return;
    kbKey = g.getAttribute("data-ch");
    for (const x of kbGroups()) x.setAttribute("tabindex", x === g ? "0" : "-1");
    paintKbDetail();
  };
  const pick = (e) => choose(e.target.closest && e.target.closest(".kb__keygroup"));
  kbSvg.addEventListener("click", pick);
  kbSvg.addEventListener("pointerover", pick);
  /* The card follows focus, however it came. */
  kbSvg.addEventListener("focusin", pick);
  /* The arrow keys: left and right along a row, up and down to the
     nearest key of the row above or below, Home and End to the row's
     ends. */
  const box = (g) => { const r = g.querySelector("rect[data-ch]"); const x = Number(r.getAttribute("x")), y = Number(r.getAttribute("y")); return { g, cx: x + Number(r.getAttribute("width")) / 2, y }; };
  kbSvg.addEventListener("keydown", (e) => {
    const from = e.target.closest && e.target.closest(".kb__keygroup");
    if (!from || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    const all = kbGroups().map(box);
    const here = all.find((b) => b.g === from);
    const rowYs = [...new Set(all.map((b) => b.y))].sort((a, b) => a - b);
    const row = (y) => all.filter((b) => b.y === y).sort((a, b) => a.cx - b.cx);
    const mine = row(here.y);
    const at = mine.indexOf(here);
    let to = null;
    if (e.key === "ArrowLeft") to = mine[at - 1];
    else if (e.key === "ArrowRight") to = mine[at + 1];
    else if (e.key === "Home") to = mine[0];
    else if (e.key === "End") to = mine[mine.length - 1];
    else {
      const y = rowYs[rowYs.indexOf(here.y) + (e.key === "ArrowUp" ? -1 : 1)];
      if (y != null) to = row(y).reduce((best, b) => (!best || Math.abs(b.cx - here.cx) < Math.abs(best.cx - here.cx) ? b : best), null);
    }
    e.preventDefault();
    if (!to) return;
    choose(to.g);
    to.g.focus();
  });
}

// Slowest keys: a ranked list, each key's speed as a bar against the
// slowest and the fastest of them, with a mark at the average.
part("#perkey-list", () => {
  const host = document.getElementById("perkey-list");
  const sec = document.getElementById("slowest-keys");
  const note = document.getElementById("perkey-note");
  const { rows, total, average } = slowestKeys(keyStats());
  /* The average press of every key, for all time: not the Summary's
     average speed, which is the runs of the period chosen, pauses and
     mistakes and all (release 238). */
  if (note) note.innerHTML = average ? `<span class="stats-section__nobreak">Average key: ${htmlEscape(sp(average))},</span> <span class="stats-section__nobreak">all time</span>` : "";
  const go = sec && sec.querySelector(".slow-keys__go");
  if (go) go.hidden = !rows.length;
  if (!rows.length) {
    host.classList.add("stats-empty");
    host.textContent = "Type a few tests and the stats for each key appear here.";
    return;
  }
  host.classList.remove("stats-empty");
  const top = Math.max(...rows.map((r) => r.wpm), average || 0) * 1.05;
  const FIRST = 6;
  const keys = keyStats();
  const tip = (r) => { const k = keys[r.ch]; return `${k.n.toLocaleString("en-US")} ${k.n === 1 ? "sample" : "samples"} · ${(k.errorRate * 100).toFixed(1)}% errors · ${k.avgMs} ms on average`; };
  /* The samples and the error rate were in the tooltip alone, on a row
     nothing could focus (release 255; the gaps audit, part A). A row is
     now a stop for Tab, which opens the tooltip (tooltips.js), and its
     words carry the same figures out of sight, after the speed, for a
     screen reader. */
  const said = (r) => { const k = keys[r.ch]; return `, ${k.n.toLocaleString("en-US")} ${k.n === 1 ? "sample" : "samples"}, ${(k.errorRate * 100).toFixed(1)}% errors, ${k.avgMs} ms on average`; };
  const row = (r, i) => `<li class="slow-keys__row" tabindex="0" data-ch="${htmlEscape(r.ch)}" data-tip="${htmlEscape(tip(r))}"${i >= FIRST ? " data-more hidden" : ""}><span class="slow-keys__rank">${i + 1}</span>${keyCapHtml(r.ch, htmlEscape)}<span class="slow-keys__bar" aria-hidden="true"><span style="width:${((r.wpm / top) * 100).toFixed(1)}%"></span>${average ? `<i style="left:${((average / top) * 100).toFixed(1)}%"></i>` : ""}</span><span class="slow-keys__value">${htmlEscape(sp(r.wpm))}</span><span class="visually-hidden">${htmlEscape(said(r))}</span></li>`;
  host.innerHTML = `<ol class="slow-keys__list">${rows.map(row).join("")}</ol>`
    + (rows.length > FIRST ? `<button type="button" class="glist__row slow-keys__all" aria-expanded="false"><span class="glist__label">Show all ${rows.length}</span><span class="glist__chevron">${statsIcon("chevron-down")}</span></button>` : "");
  const all = host.querySelector(".slow-keys__all");
  if (all) all.addEventListener("click", () => {
    host.querySelectorAll("[data-more]").forEach((li) => { li.hidden = false; });
    all.remove();
    const first = host.querySelector("[data-more]");
    if (first) first.focus();
  });
  host.dataset.total = String(total);
});

// Fingers, the characters table and the lessons.
part("#perfinger-svg", () => {
  const rowsEl = document.getElementById("perfinger-rows");
  if (rowsEl) rowsEl.innerHTML = fingerTableHtml(profile.perFinger || {});
  const drawn = renderPerFingerD3(document.getElementById("perfinger-svg"), profile.perFinger || {});
  const sum = summarizePerFinger(profile.perFinger || {});
  const target = document.getElementById("perfinger-summary");
  if (target && sum) target.textContent = sum.message;
  return drawn;
});
// The characters table, the keyboard's "Show as a table" (release 255,
// C2): each character's numbers, and a letter's mastery, as the
// keyboard colors it. Falls back to the legacy table if d3 fails.
part("#char-table-host", async () => {
  const host = document.getElementById("char-table-host");
  if (!host) return;
  const mastery = keyMastery(boardStats(), layoutLetters(profile.settings.layout));
  /* Each row's keys typed instead (release 256), as words. */
  const typed = (ch) => typedText(typedFor(profile.typedInstead, ch).rows);
  const ok = await renderCharacterTableD3(host, keyStats(), { mastery, typed });
  if (!ok) renderCharacterTable(host, keyStats(), { typed });
});
part("#lesson-trends-list", async () => {
  // Titles for any custom text pinned as a lesson, so its row reads as
  // the book rather than as "Lesson custom:c_ab7f".
  const labels = {}, numbers = {};
  for (const it of listLessonPinned()) labels["custom:" + it.id] = it.title;
  /* A course lesson is named by its number in the course (lesson.n,
     engine/course.js), the number the lessons page prints, not by its
     id: lesson id 10 is Lesson 175. */
  const list = document.getElementById("lesson-trends-list");
  try {
    const res = await fetch("/data/lessons.json", { cache: "default" });
    if (res.ok) for (const l of await res.json()) if (l.n) { numbers[l.id] = l.n; labels[l.id] = `Lesson ${l.n}`; }
  } catch {}
  /* A lesson that left the course keeps its results, under the title it
     had (engine/course.js, RETIRED_LESSONS; release 247). */
  for (const [id, title] of Object.entries(RETIRED_LESSONS)) if (!labels[id]) labels[id] = `${title} (retired)`;
  /* The Stats dialog may have closed while the list was on its way. */
  if (!list || !list.isConnected) return;
  renderLessonTrends({
    list,
    rows: document.getElementById("lesson-trends-rows"),
    box: document.getElementById("lesson-trends-box"),
    table: document.getElementById("lesson-trends-table"),
    empty: document.getElementById("lesson-trends-empty"),
    section: document.getElementById("lesson-trends"),
  }, profile.lessonResults || [], { labels, numbers, bests: profile.lessonBests || {} });
});

/* Slowest letter pairs (release 256; stats/slow-pairs.js): a list, the
   slowest first, each pair with its speed and how many presses that is
   from; pressing a pair opens the triples that end in it. */
part("#slow-pairs", () => {
  const host = document.getElementById("slow-pairs");
  const note = document.getElementById("pairs-note");
  if (!host) return;
  const { rows, usual } = slowPairs(profile.perBigram || {});
  if (note) note.textContent = rows.length ? "Last 100 presses of each" : "";
  if (!rows.length) {
    host.innerHTML = `<p class="stats-section__note">Type a few tests and your letter pairs appear here.</p>`;
    return;
  }
  const presses = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "press" : "presses"}`;
  /* A bar for each pair's speed, with a tick at the usual pair's, as in
     Slowest keys. A press on a pair opens its presses, its errors and the
     three-letter runs that end in it. Six show, and a button has the rest. */
  const shown = rows.slice(0, 10), usualWpm = 12000 / usual, top = Math.max(usualWpm, ...shown.map((r) => 12000 / r.shrunkMs)) * 1.05;
  host.innerHTML = `<div class="fig-card"><ol class="slow-pairs__list">${shown.map((r, i) => {
    const tri = pairTriples(profile.perTrigram || {}, r.ab), v = 12000 / r.shrunkMs, id = `pair-more-${i}`;
    return `<li${i >= 6 ? " hidden" : ""}><button type="button" class="slow-pairs__row" aria-expanded="false" aria-controls="${id}"><span class="slow-pairs__pair">${Array.from(r.ab).map((c) => capHtml(c)).join("")}</span><span class="fig-bar fig-bar--track" aria-hidden="true">${barHtml(v, top, { usual: usualWpm })}</span><span class="fig-row__fig">${unitHtml(sp(v))}</span></button>`
      + `<div class="slow-pairs__more" id="${id}" hidden><p>${presses(r.timed)}, ${(r.errorRate * 100).toFixed(1)}% errors</p>${tri.length ? `<ul class="slow-pairs__triples" aria-label="${htmlEscape(r.ab)} after each key, slowest first">${tri.map((t) => `<li><kbd class="key-cap">${htmlEscape(t.abc)}</kbd> ${htmlEscape(sp(12000 / t.ms))}, ${presses(t.n)}</li>`).join("")}</ul>` : ""}</div></li>`;
  }).join("")}</ol><p class="fig-key"><i></i>Your usual pair, ${htmlEscape(sp(usualWpm))}</p></div>
  <div class="slow-pairs__acts"><a class="btn" href="/practice/?drill=you-pairs">Practice these pairs</a>${shown.length > 6 ? `<button type="button" class="btn" data-pairs-rest>Show ${shown.length - 6} more</button>` : ""}</div>`;
  const rest = host.querySelector("[data-pairs-rest]");
  if (rest) rest.addEventListener("click", () => {
    const more = [...host.querySelectorAll(".slow-pairs__list > li[hidden]")];
    for (const li of more) li.hidden = false;
    rest.remove();
    if (more[0]) more[0].querySelector("button").focus();
  });
  host.querySelectorAll(".slow-pairs__row").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", String(open));
    const list = document.getElementById(b.getAttribute("aria-controls"));
    if (list) list.hidden = !open;
  }));
  host.dataset.usual = String(Math.round(usual));
});

// ── Missed words (stats/viz-missed-words-d3.js) ──────────────────
/* A list of the words, sorted as chosen, in a box that scrolls; the
   line beside the heading says how many it holds. */
function renderMissedWords() {
  const map = profile.missedWords || {};
  const summary = document.getElementById("missed-words-summary");
  const listEl = document.getElementById("missed-words-list");
  if (!summary || !listEl) return;
  return (async () => {
    await renderMissedWordsD3(listEl, map);
    const total = Object.keys(map).length;
    summary.textContent = total > 0
      ? `${missedCount(total)} · sortable, scroll for more`
      : "";
    /* No missed word: the section waits until there is one. */
    const mwSec = document.getElementById("missed-words-section");
    if (mwSec) mwSec.hidden = total === 0;
  })();
}
/* How many missed words the list holds. At the cap (engine/limits.js) it
   is a choice of them, not a count: "Your 500 most-missed words"
   (release 242). */
function missedCount(total) {
  if (total >= MISSED_WORDS_CAP) return `Your ${MISSED_WORDS_CAP.toLocaleString("en-US")} most-missed words`;
  return `${total.toLocaleString("en-US")} ${total === 1 ? "word" : "words"} tracked`;
}
part("#missed-words-list", renderMissedWords);

/* Slow words (release 256; engine/slow-words.js): the words you pause
   before, as a plain list, behind the Missed and Slow switch, with the
   same Practice these and Clear. */
const SLOW_SHOWN = 20;
let wordKind = "missed";
function renderSlowWords() {
  const listEl = document.getElementById("slow-words-list");
  if (!listEl) return;
  const now = Date.now();
  const rows = Object.entries(profile.slowWords || {}).filter(([, e]) => e && Number(e.n) > 0)
    .sort((a, b) => (slowScore(b[1], now) - slowScore(a[1], now)) || (a[0] < b[0] ? -1 : 1));
  listEl.innerHTML = rows.slice(0, SLOW_SHOWN).map(([w, e]) => {
    const r = usualRatio(e);
    const n = Number(e.n) || 0;
    return `<li class="glist__row slow-words__row"><span class="glist__label"><span class="slow-words__word">${htmlEscape(w)}</span>${r ? `<span class="glist__sub">${r.toLocaleString("en-US")} times your usual pause</span>` : ""}</span><span class="glist__value">${n.toLocaleString("en-US")} ${n === 1 ? "run" : "runs"}</span></li>`;
  }).join("");
  listEl.dataset.total = String(rows.length);
}
function slowSummary() {
  const n = Object.keys(profile.slowWords || {}).length;
  if (!n) return "No slow words yet. A word you pause before for twice your usual time shows here.";
  return n > SLOW_SHOWN ? `Your ${SLOW_SHOWN} slowest of ${n.toLocaleString("en-US")} words` : `${n.toLocaleString("en-US")} ${n === 1 ? "word" : "words"} tracked`;
}
function paintWordKind() {
  /* Before the first slow word there is one list, so no switch. */
  const kindBox = document.getElementById("word-list-kind");
  const anySlow = Object.keys(profile.slowWords || {}).length > 0;
  if (kindBox) kindBox.hidden = !anySlow && wordKind !== "slow";
  const slow = wordKind === "slow";
  document.querySelectorAll("#word-list-kind [data-words]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.words === wordKind)));
  const missedList = document.getElementById("missed-words-list"), box = document.getElementById("slow-words-box");
  if (missedList) missedList.hidden = slow;
  if (box) box.hidden = !slow;
  const go = document.getElementById("word-list-practice");
  const has = slow ? Object.keys(profile.slowWords || {}).length > 0 : true;
  if (go) { go.href = slow ? "/practice/?practice=slow" : "/practice/?mode=words&words=25&lang=missed"; go.hidden = !has; }
  const clear = document.getElementById("missed-words-reset");
  if (clear) clear.hidden = !has;
  if (slow) {
    part("#slow-words-list", renderSlowWords);
    const summary = document.getElementById("missed-words-summary");
    if (summary) summary.textContent = slowSummary();
  } else part("#missed-words-list", renderMissedWords);
}
document.querySelectorAll("#word-list-kind [data-words]").forEach((b) => b.addEventListener("click", () => { wordKind = b.dataset.words; paintWordKind(); }, { signal }));
{ const kindBox = document.getElementById("word-list-kind"); if (kindBox) kindBox.hidden = !Object.keys(profile.slowWords || {}).length; }

const resetMissedBtn = document.getElementById("missed-words-reset");
if (resetMissedBtn) {
  resetMissedBtn.addEventListener("click", async () => {
    const slow = wordKind === "slow";
    try {
      const ok = await confirmModal({
        title: slow ? "Clear your slow words?" : "Clear your missed words?",
        confirmLabel: "Clear the list",
        danger: true,
        typed: "clear",
      });
      if (!ok) return;
    } catch {
      return;
    }
    if (slow) {
      updateActive((p) => { p.slowWords = {}; return markReset(p, "slow"); });
      profile.slowWords = {};
    } else {
      updateActive((p) => { p.missedWords = {}; return markReset(p, "missed"); });
      profile.missedWords = {};
    }
    paintWordKind();
  });
}

// ── Achievements (stats/achievements-view.js) ────────────────────
/* One entry for each id of the catalog. Each id is defined once (check-
   achievements G); the dedupe stays as a guard. A profile may hold ids
   the catalog has since dropped or folded into another (ALIASES), which
   are kept but not shown. */
const catalog = [...new Map(ACHIEVEMENTS.map((a) => [a.id, a])).values()];
let achCount = null;
part("#achievements-grid", () => {
  achCount = renderAchievements({
    grid: $("#achievements-grid"),
    count: $("#achievements-count"),
    bar: document.getElementById("achievements-bar"),
    next: document.getElementById("achievements-next"),
    groups: document.getElementById("achievements-groups"),
  }, catalog, profile, UNIT);
  /* Its row's figure in the list of reports: written here, since this
     part may be drawn after the summary (release 395). */
  preview("achievements", achCount ? `${achCount.earned} of ${achCount.total}` : "", achCount ? barTile(achCount.earned / achCount.total, achCount.earned) : "");
  /* Ribbons and what is worn (honors/ribbons-view.js), drawn after the
     families, whose rows hold a slot for each ribbon. */
  if (document.getElementById("achievements-ribbons")) {
    import("../honors/ribbons-view.js" + (VQ ? "?" + VQ : "")).then(({ renderRibbons }) => {
      renderRibbons({
        ribbons: document.getElementById("achievements-ribbons"),
        ribbonsGrid: document.getElementById("achievements-ribbons-grid"),
        ribbonsCount: document.getElementById("achievements-ribbons-count"),
        wornRack: document.getElementById("achievements-worn-rack"),
        dress: document.getElementById("achievements-dress"),
        medals: document.getElementById("achievements-medals"),
        medalsGrid: document.getElementById("achievements-medals-grid"),
        medalsCount: document.getElementById("achievements-medals-count"),
        choose: document.getElementById("achievements-worn-choose"),
        families: $("#achievements-grid"),
      }, catalog, profile, { accounts: accountsBuild(), save: (pref) => writePreference("honors", pref) });
    }).catch(() => {});
  }
});
/* Achievements together (release 62; stats/together-view.js): only in
   the build with accounts, whose markup has it, so a build without
   accounts loads none of it and asks no service. */
if (document.getElementById("achievements-together")) {
  part("#achievements-together", async () => (await import("../stats/together-view.js" + (VQ ? "?" + VQ : ""))).mountTogether());
}

// ── Personal bests ──────────────────────────────────────────────
/* One for each setup a counted test was typed under (profile.testBests,
   engine/test-rules.js), grouped by kind and ordered by length (15
   seconds before 120), each named in words: "60 seconds · English 1k ·
   punctuation · assisted". Under Quotes come the bests of single
   quotes too (keys "qid:..."), each named by its first words and its
   author, since a quote's best is about that text. The layout is named
   only when the bests are on more than one. The old mode bests were
   removed for everyone in schema 7 and are not read. */
part("#mode-bests", () => {
  const mb = $("#mode-bests");
  let names = { lists: {}, layouts: {} };
  try { names = JSON.parse(document.getElementById("mode-bests-names").textContent) || names; } catch {}
  const valid = (b) => b && typeof b === "object" && Number.isFinite(Number(b.wpm));
  const entries = Object.entries(profile.testBests || {});
  const rows = entries
    .map(([key, b]) => ({ key, b, s: parseTestKey(key) }))
    .filter((r) => r.s && valid(r.b));
  const qrows = entries
    .map(([key, b]) => ({ key, b, s: parseQuoteKey(key) }))
    .filter((r) => r.s && valid(r.b));
  /* Zen's own bests (release 520; engine/zen-bests.js), a group of their
     own after the tests': zen is practice, so they are not personal
     bests, and each links to the run that set it. */
  const zenKept = cleanZenBests(profile.zenBests);
  const zrows = ZEN_BESTS.filter((z) => zenKept[z.key]).map((z) => ({ ...z, b: zenKept[z.key] }));
  if (!rows.length && !qrows.length && !zrows.length) {
    /* Nothing yet: the section is left out until a best is set (the
       declutter, December 9, 2026), with no sentence in its place. */
    mb.classList.remove("stats-empty");
    mb.textContent = "";
    const sec = mb.closest(".stats-section");
    if (sec) sec.hidden = true;
  } else {
    const sec = mb.closest(".stats-section");
    if (sec) sec.hidden = false;
    const twoLayouts = new Set([...rows, ...qrows].map((r) => r.s.layout)).size > 1;
    const layoutName = (id) => (names.layouts && names.layouts[id]) || id;
    const label = (s) => setupWords(s, {
      listName: (id) => (names.lists && names.lists[id]) || themedName(id) || ownListName(id) || mixName(id, { whole: true, names: names.lists || {} }) || id,
      layout: twoLayouts,
      layoutName,
    });
    const size = (s) => (s.mode === "quote" ? QUOTE_LENGTHS.indexOf(s.length) : (s.mode === "dialogue" || s.mode === "dictionary") ? ["short", "medium", "long"].indexOf(s.length) : Number(s.length));
    const num = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : null);
    /* Each best's own history (release 255, C3; stats/now-view.js): the
       runs kept that set a new best of its setup, newest first, closed
       until it is opened. It took the place of the Records timeline. */
    const histories = bestHistories(profile);
    const longDay = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const history = (key) => {
      const list = histories.get(key) || [];
      if (!list.length) return "";
      return `<details class="mode-best__history"><summary><span>Its history</span> <span class="mode-best__history-n">${list.length} ${list.length === 1 ? "best" : "bests"}</span></summary>`
        + `<ol class="mode-best__steps">${list.map((h) => `<li><time datetime="${htmlEscape(h.at)}">${htmlEscape(longDay(h.at))}</time><span>${h.first ? "First best" : "New best"}: <strong>${htmlEscape(sp(h.wpm))}</strong> at ${wholeAccuracy(h.acc)}%</span></li>`).join("")}</ol></details>`;
    };
    const card = ({ key, b, name }) => {
      const more = [num(b.raw) != null ? `raw ${sp(runRaw(b))}` : "", hasConsistency(b.cons) ? `consistency ${num(b.cons)}%` : ""].filter(Boolean).join(" · ");
      const when = b.at && !isNaN(Date.parse(b.at)) ? new Date(b.at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
      return `
        <div class="mode-best" data-best-key="${htmlEscape(key)}">
          <div class="mode-best__label">${htmlEscape(name)}</div>
          <div class="mode-best__values">
            <span class="mode-best__wpm">${spv(runWpm(b))}<small>${UNIT}</small></span>
            <span class="mode-best__acc">${num(b.acc)}<small>%</small></span>
          </div>
          ${more ? `<div class="mode-best__more">${more}</div>` : ""}
          ${when ? `<div class="mode-best__date">${htmlEscape(when)}</div>` : ""}
          ${history(key)}
        </div>`;
    };
    const byQuote = qrows
      .map((r) => ({ ...r, name: quoteBestWords(r.b, r.s, { layout: twoLayouts, layoutName }) }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
    const KINDS = [["time", "Timed tests"], ["words", "Word tests"], ["quote", "Quotes"], ["dialogue", "Dialogue"], ["dictionary", "Dictionary"]];
    mb.innerHTML = KINDS.map(([mode, title]) => {
      const group = rows.filter((r) => r.s.mode === mode)
        .map((r) => ({ ...r, name: label(r.s) }))
        .sort((a, b) => size(a.s) - size(b.s) || a.name.localeCompare(b.name));
      const quotes = mode === "quote" ? byQuote : [];
      if (!group.length && !quotes.length) return "";
      return `<div class="mode-bests__group" data-kind="${mode}"><h4 class="mode-bests__kind">${title}</h4>`
        + (group.length ? `<div class="mode-bests__list">${group.map(card).join("")}</div>` : "")
        + (quotes.length ? `<h5 class="mode-bests__sub">By quote</h5><div class="mode-bests__list" data-by="quote">${quotes.map(card).join("")}</div>` : "")
        + `</div>`;
    }).join("") + zenGroup(zrows);
    /* A best set on a quote since taken off the site keeps its place,
       and says the quote is gone (engine/gone-quotes.js). */
    if (qrows.length) {
      goneQuoteIds().then((gone) => {
        for (const el of mb.querySelectorAll('[data-by="quote"] .mode-best')) {
          const s = parseQuoteKey(el.dataset.bestKey);
          if (s && gone.has(s.id) && !el.querySelector(".mode-best__gone")) el.insertAdjacentHTML("beforeend", '<div class="mode-best__more mode-best__gone">No longer on the site</div>');
        }
      });
    }
  }
});

/* The Zen group of Personal bests: "Your zen bests", one card for each
   that is set, its value, its day and a link to its run. */
function zenGroup(zrows) {
  if (!zrows.length) return "";
  const value = (z) => {
    const v = Number(z.b.v);
    if (z.kind === "speed") return `<span class="mode-best__wpm">${spv(v)}<small>${UNIT}</small></span>`;
    if (z.kind === "pct") return `<span class="mode-best__wpm">${Math.floor(v)}<small>%</small></span>`;
    if (z.kind === "words") return `<span class="mode-best__wpm">${Math.round(v).toLocaleString("en-US")}<small>${Math.round(v) === 1 ? "word" : "words"}</small></span>`;
    return `<span class="mode-best__wpm mode-best__wpm--time">${htmlEscape(zenTimeText(v))}</span>`;
  };
  const card = (z) => {
    const when = z.b.at && !isNaN(Date.parse(z.b.at)) ? new Date(z.b.at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
    return `
        <div class="mode-best" data-zen-best="${htmlEscape(z.key)}">
          <div class="mode-best__label">${htmlEscape(z.label)}</div>
          <div class="mode-best__values">${value(z)}</div>
          ${when ? `<div class="mode-best__date">${htmlEscape(when)}</div>` : ""}
          ${z.b.id ? `<a class="mode-best__run" href="/stats/?run=${encodeURIComponent(z.b.id)}">See this run</a>` : ""}
        </div>`;
  };
  return `<div class="mode-bests__group" data-kind="zen"><h4 class="mode-bests__kind">Your zen bests</h4><div class="mode-bests__list">${zrows.map(card).join("")}</div></div>`;
}

// ── Games ────────────────────────────────────────────────────────
/* Each game's modes, from gameStats.byMode (stats/games-view.js), named
   from the games' entries the page carries (stats.njk). */
part("#game-stats-root", () => {
  const games = JSON.parse(document.getElementById("game-stats-names").textContent);
  renderGames($("#game-stats-root"), profile, {
    games, unit: UNIT, ruleText,
    dateText: (iso) => new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
  });
  /* Opened by its address with nothing to show, the report says so. */
  $("#game-stats-none").hidden = !!$("#game-stats-root").firstElementChild;
});

// ── A past run's Share button, in History's rows and the day's runs ──
/* Recent runs, which carried these until release 255, became part of
   History: each History row hangs its Share in its last cell. */
const sessions = profile.sessions || [];

/* ── Share a past run ─────────────────────────────────────────────
   The same button the results card carries, on every row that the
   site can still build a valid link for: a button[data-share] with
   data-share-* attributes, opening the same sheet through the
   delegated listener share.js installed once in main.js. Nothing
   here knows what a link may contain -- share/session-link.js
   answers that, and answers null for a row with no link, which is
   the only reason a row has no button.

   Two passes, for the reason wireResultShare() takes two: the
   query-only link is written as the row is drawn, so a Share clicked
   in the first second still shares something correct, and the
   fragment (the text and the keystroke replay, which need a database
   read and a compressor) upgrades data-share-url a moment later.
   data-share-ready marks a button whose upgrade has been through. */
/* What the button does, and no more (release 41a, part 2): the sheet
   says who can open the link, and the privacy page where it is kept. */
const SHARE_TIP = "Share this run.";
const SHARE_ICON = mark("share", "session-row__share-icon");
const sessionsById = new Map();
for (const s of sessions) if (s && s.id) sessionsById.set(String(s.id), s);

/* The excerpt for the card the browser draws, one entry per button.

   share.js holds ONE local card at a time -- it was written for the
   results page, where there is one result on screen. A list has sixty
   rows, so the row that was wired last would otherwise own the slot
   and row 3's Download PNG would draw row 7's words. The slot is
   therefore filled at click time, from this map, by a listener in the
   CAPTURE phase: share.js's own listener is a bubbling one on the
   document, so capture always runs first.

   A WeakMap and not an attribute, for the reason result-link gives:
   everything in a button's dataset is one careless template away from
   an intent url. */
const localCards = new WeakMap();
document.addEventListener("click", (e) => {
  const btn = e.target.closest && e.target.closest("button[data-share]");
  if (!btn) return;
  /* Cleared for every share, so a public row cannot download the
     previous private row's picture. */
  setLocalCard(localCards.get(btn) || null);
}, { capture: true, signal });

function shareButtonFor(session) {
  const short = shortLinkForSession(session);
  /* No valid link, no button. That is a record with no numbers a
     card could be drawn from, or one the validator in lib/og refuses
     for any other reason -- not a judgement made here. */
  if (!short) return null;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn--small session-row__share";
  btn.setAttribute("data-share", "");
  btn.setAttribute("data-share-kind", "result");
  btn.setAttribute("data-share-surface", "stats");
  /* A run of your own (release 41b): the sheet may name you. */
  btn.setAttribute("data-share-own", "1");
  btn.setAttribute("data-share-mode", short.mode || "");
  btn.setAttribute("data-share-title", short.title);
  btn.setAttribute("data-share-text", short.text);
  btn.setAttribute("data-share-short-url", short.shortUrl);
  btn.setAttribute("data-share-url", short.shortUrl);
  btn.setAttribute("data-share-image", short.imageUrl);
  btn.setAttribute("data-tip", SHARE_TIP);
  /* A real <button>, so Enter and Space work with no key handling of
     our own. The label is visible text AND the accessible name; the
     icon is decorative. */
  btn.setAttribute("aria-label", "Share");
  btn.innerHTML = `${SHARE_ICON}<span class="session-row__share-label">Share</span>`;
  return btn;
}

/* ── the write that may still be in the air ───────────────────────
   practice-boot awaits the replay write before it draws the results
   card, so by the time anybody can click "View stats" the record is
   normally already filed. Normally. That await has a ceiling, a user
   can open /stats/ in a second tab while the first one is still
   finishing, and an IndexedDB write on a cold profile is not always
   instant. In all three cases the symptom is the same and it is
   silent: the newest row builds its link from a store that does not
   have the run yet, so it shares numbers only, and looks permanent
   until the page is loaded again.

   What can be observed from here is cheap: the profile's newest
   session, and the newest record the store holds. If the session is
   newer than the record, a write is either in flight or was never
   going to happen, and the two are indistinguishable from here. So
   the wait is small and hard-capped, and it only starts when the
   newest session is FRESH -- a run from yesterday is not a write in
   flight, and a run with no keystrokes to file (Esc before typing a
   single character) never writes at all. Without the freshness test a
   browser with IndexedDB turned off would pay the full cap on every
   single load, forever. */
const REPLAY_SETTLE_MS = 1000;   // the cap the whole wait lives under
const REPLAY_POLL_MS = 60;       // how often to look while waiting
const RUN_IS_FRESH_MS = 20000;   // older than this is not a pending write

async function settleReplays() {
  if (!idbSupported()) return "no store";
  /* The latest run by its stamp, not by its position. recordSession
     unshifts, so index 0 is normally the newest -- but a record
     imported or repaired by hand is not obliged to be, and a
     freshness test that reads the wrong row either waits for nothing
     or skips a wait it needed. */
  let newest = null;
  for (const s of sessions || []) {
    if (!s || !s.id || !s.at) continue;
    if (!newest || String(s.at) > String(newest.at)) newest = s;
  }
  if (!newest) return "no runs";
  /* Read before the freshness test, not after it. list() is also
     where engine/replay-store.js catches up with records written
     before its text cap existed, and a /stats/ visit is the one
     moment a profile that has finished no run since then passes
     through the store at all. */
  let rows = [];
  try { rows = await listReplays(); } catch { return "store unreadable"; }
  const age = Date.now() - Date.parse(newest.at);
  if (!(age >= 0 && age < RUN_IS_FRESH_MS)) return "newest run is not fresh";
  /* list() is newest first. String compare is right for the ISO
     stamps both sides write, and a record whose stamp is not older
     than the run is either this run's or newer than it; either way
     nothing is pending. */
  if (rows.length && String(rows[0].at) >= String(newest.at)) return "already landed";
  const until = Date.now() + REPLAY_SETTLE_MS;
  for (;;) {
    let rec = null;
    try { rec = await getReplay(newest.id); } catch { rec = null; }
    if (rec) return "waited for the write";
    if (Date.now() >= until) return "gave up waiting";
    await new Promise((go) => setTimeout(go, REPLAY_POLL_MS));
  }
}

/* Once per page load, however many times the rows are redrawn. The
   verdict is left on window in the same spirit as /r/'s
   window.__ttReplay: a wait nobody can see is a wait nobody can hold
   to its cap. */
let settling = null;
const replaysSettled = () => (settling || (settling = settleReplays()
  .catch(() => "failed")
  .then((why) => { try { window.__ttReplaySettle = why; } catch {} return why; })));

async function wireRowShare(root) {
  if (!root) return;
  const pending = [];
  root.querySelectorAll("[data-session-id]").forEach((row) => {
    const id = row.getAttribute("data-session-id");
    if (!id || row.querySelector("button[data-share]")) return;
    const session = sessionsById.get(id);
    if (!session) return;
    const btn = shareButtonFor(session);
    if (!btn) return;
    const host = row.querySelector(".session-row__head") || row.querySelector("[data-share-slot]") || row;
    host.appendChild(btn);
    pending.push([btn, session]);
  });
  if (!pending.length) return;
  /* Before any link is built: let a write that is still in the air
     land, or give up on it. Only the second pass waits -- every
     button already carries its query-only link from the first. */
  await replaysSettled();
  /* One row at a time. Sixty rows is sixty reads out of IndexedDB and
     sixty trips through the compressor; doing them in a queue keeps
     the page responsive while they land. */
  for (const [btn, session] of pending) {
    let link = null;
    try { link = await linkForSession(session); } catch (err) { console.warn("[stats] share link", err); }
    if (!document.contains(btn)) continue;
    if (link) {
      btn.setAttribute("data-share-url", link.fullUrl);
      btn.setAttribute("data-share-short-url", link.shortUrl);
      if (link.dropped && link.dropped.length) btn.setAttribute("data-share-dropped", link.dropped.join(","));
      /* A text of your own, with no public id: the one kind of result
         this site can never draw a picture of. data-share-image stays
         the pre-rendered grid card, which is what a crawler is given
         and must not show the words; Download PNG renders the real
         card from the same query instead. The predicate and the
         excerpt are the ones wireResultShare() uses on the results
         card -- same rule, same 600 characters, one definition.

         Only when the words are actually in hand: a run whose text
         this browser no longer has (deleted, or evicted with its
         replay) keeps the grid card, because there is nothing to draw
         with. */
      if (link.private && link.target) {
        localCards.set(btn, { text: excerptOf({ target: link.target }), stats: link.query });
        btn.setAttribute("data-share-private", "1");
      } else {
        localCards.delete(btn);
        btn.removeAttribute("data-share-private");
      }
      /* A run of a public text may be kept on the site for a short link
         (share/short-link.js); session-link.js says which, by the same
         rule as the results card. The id is the profile's own, so the
         link can be found again for Delete link below. */
      if (link.shorten) {
        btn.setAttribute("data-share-shorten", "1");
        if (session.id) btn.setAttribute("data-share-run", String(session.id));
      } else {
        btn.removeAttribute("data-share-shorten");
        btn.removeAttribute("data-share-run");
      }
    }
    btn.setAttribute("data-share-ready", "1");
  }
  paintShortLinks(root);
}

/* ── A run's short link, and Delete link ──────────────────────────
   Under a row whose run this browser made a short link for: the link,
   when it stops working, and a button that deletes it from the site.
   The list lives in localStorage ("tt:short-links", written only when a
   link is made or deleted), so a stats visit that finds no list loads
   nothing for it. share.js announces every change with a document
   event, and the rows follow. */
const SHORT_LINKS_KEY = "tt:short-links";
const TRASH_ICON = mark("trash");
let shortLinksMod = null;
const loadShortLinks = () => (shortLinksMod || (shortLinksMod = import("../share/short-link.js").catch((e) => { shortLinksMod = null; throw e; })));
const lineCodes = new WeakMap();
const shortListExists = () => { try { return !!localStorage.getItem(SHORT_LINKS_KEY); } catch { return false; } };

async function paintShortLinks(root) {
  if (!root) return;
  if (!shortListExists() && !root.querySelector(".session-row__link")) return;
  let m;
  try { m = await loadShortLinks(); } catch { return; }
  root.querySelectorAll("[data-session-id]").forEach((row) => {
    const id = row.getAttribute("data-session-id");
    const btn = row.querySelector("button[data-share]");
    const link = id && btn ? m.findShortLink({ run: id, longUrl: btn.getAttribute("data-share-url") || "" }) : null;
    let line = row.querySelector(".session-row__link");
    if (!link) { if (line) line.remove(); return; }
    if (!line) {
      line = document.createElement("div");
      line.className = "session-row__link";
      const slot = row.querySelector("[data-share-slot]");
      (slot || row).appendChild(line);
    }
    if (lineCodes.get(line) === link.code) return;
    lineCodes.set(line, link.code);
    line.innerHTML = `<span class="session-row__link-label">Short link</span>
      <span class="session-row__link-url">${htmlEscape(link.url.replace(/^https?:\/\//, ""))}</span>
      <span class="session-row__link-until">until ${htmlEscape(m.expiryLabel(link.expires))}</span>
      <button type="button" class="btn btn--small session-row__unlink" aria-label="Delete this run's short link">${TRASH_ICON}<span>Delete link</span></button>`;
  });
}

document.addEventListener("tt:short-links", () => { paintShortLinks(document.getElementById("history-root")); }, { signal });
document.addEventListener("click", async (e) => {
  const btn = e.target.closest && e.target.closest(".session-row__unlink");
  if (!btn) return;
  const line = btn.closest(".session-row__link");
  const code = line && lineCodes.get(line);
  if (!code) return;
  const ok = await confirmModal({
    title: "Delete this link?",
    message: "The run is deleted from this site and the link stops working, everywhere within a minute. The run stays in your stats. This cannot be undone.",
    confirmLabel: "Delete link",
    danger: true,
    typed: "delete",
  });
  if (!ok) { try { btn.focus(); } catch {} return; }
  btn.disabled = true;
  /* The line and its button go once the link does; focus moves to the
     row's Share button rather than falling to the top of the page. */
  const share = btn.closest("[data-session-id]") && btn.closest("[data-session-id]").querySelector("button[data-share]");
  let res = { ok: false };
  try { res = await (await loadShortLinks()).deleteShortLink(code); } catch { res = { ok: false }; }
  btn.disabled = false;
  if (res.ok) {
    toast("Link deleted.");
    if (share && document.contains(share)) { try { share.focus(); } catch {} }
  } else {
    toast("The link could not be deleted. Check your connection and try again.", "bad");
    try { btn.focus(); } catch {}
  }
}, { signal });

// ── The summary (stats/summary-view.js; plans/quiet.md, T1) ─────────
/* A few figures for the range chosen, one speed chart, and the keys to
   work on. The range is the summary's own; each report keeps its own. */
let sumRange = "30";
const sumEl = (k) => root.querySelector(`[data-sum="${k}"]`);
/* A number's words in smaller type beside it ("2 h 14 min", "96.8%",
   "5 days"), each number kept on one line with its word; the words read
   the same. */
const withUnits = (text) => htmlEscape(text).replace(/([\d.,]+)(\s?)([^\d\s.,]+)/g, '<span class="ap-tile__pair">$1$2<span class="ap-tile__unit">$3</span></span>');
const delta = (d, text) => `<span class="stats-delta stats-delta--${d > 0 ? "up" : "down"}">${statsIcon(d > 0 ? "arrow-up" : "arrow-down")}<span class="visually-hidden">${d > 0 ? "Up" : "Down"} </span>${htmlEscape(text)}</span>`;
function paintSummary() {
  const s = rangeSummary(profile, sumRange);
  const words = rangeWords(sumRange);
  root.querySelectorAll("#stats-range [data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.range === sumRange)));
  /* A time with no runs shows "None yet" for speed, as for accuracy,
     without its unit (release 242). */
  sumEl("speed").textContent = s.speed == null ? "None yet" : String(spv(s.speed));
  const unitEl = sumEl("speed").parentElement && sumEl("speed").parentElement.querySelector("[data-speed-unit]");
  if (unitEl) unitEl.hidden = s.speed == null;
  /* Past the runs kept and their sums, the figures say what they are
     from (release 242). */
  sumEl("speedChange").innerHTML = s.speed == null ? "No runs in this time."
    : s.cut ? htmlEscape(capNote(profile))
    : s.speedChange == null ? "&nbsp;"
    : Math.abs(s.speedChange) < 0.5 ? `The same as the ${words} before`
    : `${delta(s.speedChange, sp(Math.abs(s.speedChange)))} against the ${words} before`;
  sumEl("acc").innerHTML = s.acc == null ? "None yet" : withUnits(`${shownAccuracy(s.acc, true)}%`);
  /* The change in accuracy is in points, a difference of percentages. */
  sumEl("accChange").innerHTML = s.accChange == null || Math.abs(s.accChange) < 0.05 ? "&nbsp;" : delta(s.accChange, `${Math.abs(s.accChange).toFixed(1)} points`);
  sumEl("time").innerHTML = /\d/.test(timeText(s.ms)) ? withUnits(timeText(s.ms)) : htmlEscape(timeText(s.ms));
  sumEl("runs").textContent = `${s.runs.toLocaleString("en-US")} ${s.runs === 1 ? "run" : "runs"}`;
  /* The chart's title names the points it draws: a day each for a week
     or a month, a week each for a year, and for all time whichever fits. */
  sumEl("chartTitle").textContent = `Speed by ${s.unit}`;
  lineChart(document.getElementById("summary-svg"), s.series.map((x) => ({ v: x.wpm == null ? null : spv(x.wpm), label: x.label })), { fromZero, empty: "No runs in this time." });
  countSummary();
}
/* The four numbers count up as they appear and at each change of
   period (fx/count-up.js: never with reduced motion, and the true
   number is in the page throughout). A count that cannot load leaves
   the numbers as they are. */
function countSummary() {
  const els = [...root.querySelectorAll("#summary .ap-tile__value")];
  import("../fx/count-up.js" + (VQ ? "?" + VQ : "")).then((m) => m.countUp(els)).catch(() => {});
}
part("#summary-svg", () => {
  paintSummary();
  const streakEl = root.querySelector('#summary [data-tile="streak"]');
  if (streakEl && /\d/.test(streakEl.textContent)) streakEl.innerHTML = withUnits(streakEl.textContent);
  const longest = longestStreak(profile);
  sumEl("longest").textContent = `Longest: ${longest.toLocaleString("en-US")}`;
  const slow = slowestKeys(keyStats()).rows.slice(0, 3);
  /* Work on next: the three weakest keys by the one ranking that
     adaptive practice uses (engine/weak-keys.js), from recent typing,
     and only keys the word list that Practice these keys opens can give
     (release 247). Lowercase letters until the list has loaded. */
  const paintNext = (allowed) => {
    const weak = weakestKeys(profile.perKey, { allowed, layout: (profile.settings || {}).layout, max: 3 });
    const next = root.querySelector(".stats-next");
    if (next) next.hidden = !weak.length;
    sumEl("keys").innerHTML = weak.map((r) => keyCapHtml(r.ch, htmlEscape)).join("");
    const nextRow = root.querySelector(".stats-next__row");
    if (nextRow && weak.length) nextRow.setAttribute("aria-label", `Work on next: the keys ${weak.map((r) => keyName(r.ch)).join(", ")}`);
  };
  paintNext("abcdefghijklmnopqrstuvwxyz");
  {
    const lang = String(((profile.settings || {}).language) || "en-1k");
    const lists = mixLists(lang).filter((id) => /^[a-z0-9-]+$/.test(id));
    Promise.all(lists.map((id) => fetch(`/data/words/${wordsFor(id).file}.json`, { cache: "default" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (Array.isArray(j) ? j : j && Array.isArray(j.words) ? j.words : []))
      .catch(() => [])))
      .then((all) => { const w = all.flat(); if (w.length) paintNext(listKeys(w)); });
  }

  /* The one figure on each report's row. */
  const pv = preview;
  const month = rangeSummary(profile, "30"), m = month.speed == null ? rangeSummary(profile, "all") : month;
  pv("progress", m.speedChange == null ? (m.speed == null ? "" : sp(m.speed)) : Math.abs(m.speedChange) < 0.5 ? "No change" : `${m.speedChange > 0 ? "Up" : "Down"} ${sp(Math.abs(m.speedChange))}`);
  const typedKeys = Object.keys(profile.perKey || {}).length;
  pv("keys-and-fingers", slow.length ? `Slowest: ${slow.map((r) => keyName(r.ch)).join(", ")}` : typedKeys ? `${typedKeys} ${typedKeys === 1 ? "key" : "keys"} typed` : "", slow.map((r) => capHtml(r.ch)).join(""), !slow.length);
  const missed = Object.keys(profile.missedWords || {}).length;
  pv("letters-and-words", missed >= MISSED_WORDS_CAP ? `Your ${MISSED_WORDS_CAP.toLocaleString("en-US")} most-missed words` : `${missed.toLocaleString("en-US")} missed ${missed === 1 ? "word" : "words"}`, `<b>${missed.toLocaleString("en-US")}</b><small>missed</small>`, !missed);
  const best = bestTestSpeed(profile);
  pv("runs-and-bests", best > 0 ? `Best: ${sp(best)}` : `${sessionCount.toLocaleString("en-US")} ${sessionCount === 1 ? "run" : "runs"}`, best > 0 ? `<b>${unitHtml(sp(best))}</b>` : "", !(best > 0));
  const rounds = gameRounds(profile);
  pv("games", rounds ? `${rounds.toLocaleString("en-US")} ${rounds === 1 ? "round" : "rounds"}` : "");
  if (achCount) pv("achievements", `${achCount.earned} of ${achCount.total}`);
});
/* Keys you mix up (release 260; engine/confusions.js): the pairs worth a
   drill, most first, each a link to its drill. From every run since
   release 256 began counting, so it does not follow the report's range;
   each pair's count fades with the time since it last slipped (release
   272), and the name says the raw count, which is true. */
part("#mix-ups", () => {
  const host = document.getElementById("mix-ups");
  if (!host) return;
  const pairs = confusionPairs(profile.typedInstead, { layout: profile.settings.layout, last: profile.typedInsteadDay, max: 3 });
  host.hidden = !pairs.length;
  /* Each pair the way round it is made most, the most first, a link to
     its own drill; with more than one, a button that drills them all. */
  const ways = pairs.map((p) => ({ ...p, ...mixedWay(profile.typedInstead, p) })).sort((x, y) => y.n - x.n);
  const times = (n) => (n === 1 ? "once" : `${n.toLocaleString("en-US")} times`);
  host.innerHTML = pairs.length
    ? `<h3 class="mix-ups__label">Keys you mix up</h3><div class="fig-pairs mix-ups__pairs">${ways.map((p) => `<a class="fig-pair" data-pair="${htmlEscape(p.a)} and ${htmlEscape(p.b)}" href="${htmlEscape(drillHref([p]))}" aria-label="Practice ${htmlEscape(p.a)} and ${htmlEscape(p.b)}. You pressed ${htmlEscape(p.typed)} for ${htmlEscape(p.want)} ${times(p.n)}.">${pairHtml(p)}</a>`).join("")}</div>${ways.length > 1 ? `<a class="btn mix-ups__all" href="${htmlEscape(drillHref(pairs))}">Practice these keys</a>` : ""}`
    : "";
});
/* The reports of release 30: Errors, Habits, By kind of typing and
   Library (stats/reports-paint.js), each with its own range, and the
   figure on each one's row. */
part("#error-kinds-list", () => mountReports({
  root, profile, sp, spv, fromZero, signal,
  onPreview: preview,
}), { now: true });
/* By work (stats/works-view.js): every work typed, with its speed,
   accuracy and time, sorted and narrowed by kind, and its row's count. */
part("#by-work-list", () => mountWorks({
  root, profile, sp, signal,
  onPreview: preview,
}), { now: true });
/* Endurance (release 33; stats/endurance-view.js): the speed by
   length and the long runs, with its own range, and its row's figure. */
part("#endurance-lengths", () => mountEndurance({
  root, profile, sp, spv, signal,
  onPreview: preview,
}), { now: true });
/* Training (release 40, P8; stats/training-view.js): Training's letters
   and their confidence over the days, with its own range. Its row
   shows, with its figure, once there is a Training lesson. */
part("#training-svg", () => mountTraining({
  root, profile, signal,
  onPreview: preview,
}), { now: true });
/* People like you (release 61; stats/people-view.js): only in the build
   with accounts, whose markup has it, so a build without accounts loads
   none of it and asks no service. Its row's figure is your own starting
   band. */
if (root.querySelector("#people-svg")) {
  part("#people-svg", async () => (await import("../stats/people-view.js" + (VQ ? "?" + VQ : ""))).mountPeople({
    root, profile, unit: UNIT, fromZero, signal,
    onPreview: preview,
  }), { now: true });
}
root.querySelectorAll("#stats-range [data-range]").forEach((b) => b.addEventListener("click", () => {
  sumRange = b.dataset.range;
  Analytics.statsTabSwitched({ tab: "summary", view: sumRange });
  part("#summary-svg", paintSummary);
}, { signal }));

// ── History: every stored session, filtered, sorted, exported ─────
/* The presets are the one thing the table writes back, and they go
   through updateActive like everything else that belongs to the
   person: one preference, one plain JSON list, so sync can carry it
   as a field. */
part("#history-root", () => {
  const historyRoot = $("#history-root");
  const all = profile.sessions || [];
  if (historyRoot && all.length) {
    historyRoot.classList.remove("stats-empty");
    {
      mountHistory(historyRoot, all, {
        unit: UNIT,
        tag: new URLSearchParams(location.search).get("tag") || "",
        /* After every drawing of the rows: each run's Share button, and
           the short link under it (wireRowShare, above). */
        onRows: (tbody) => { wireRowShare(tbody); },
        presets: (profile.preferences || {}).historyPresets,
        /* The change is applied to the presets as they are stored at
           this moment, not to the list this page read when it loaded,
           so a preset saved in another tab since is kept. Returns the
           list that was saved, or null when the browser refused it. */
        onPresetChange: (op) => {
          const saved = updateActive((p) => {
            p.preferences = p.preferences || {};
            p.preferences.historyPresets = applyPresetChange(p.preferences.historyPresets, op);
            return p;
          });
          return saved ? (saved.preferences || {}).historyPresets || [] : null;
        },
      });
    }
  }
});

/* The report shown is drawn: show it (stats.njk, data-stats-drawing). */
document.documentElement.removeAttribute("data-stats-drawing");
/* The reports not shown, drawn while the browser is idle. */
waiting = null;
drainWaiting(later, signal);

/* What panels.js asks, to go to the part an address names. */
return { page: { reveal: (el) => { if (views) views.reveal(el); } } };
}
