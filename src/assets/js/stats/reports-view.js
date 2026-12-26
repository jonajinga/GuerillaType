/* The four reports of release 30 (plans/stats-and-profiles.md, section 2;
   the owner's answers S1 to S9 of 14 November 2026, plans/boards.md):
   Errors, Habits, By kind of typing and Library. Pure functions of the
   profile, so scripts/check-stats-reports.mjs can test them in node;
   stats/reports-paint.js draws what they return.

   A range is "7", "30", "365" or "all", as the summary's
   (stats/kept-range.js). Each report counts the runs the profile keeps
   (up to 1,000) whose end falls in it, a flagged run left out as
   everywhere; a range that reaches past them is cut (reportCut), and the
   page says the report is from the runs kept. Every figure here is computed from those runs or from the
   library's marks; a figure that needs more runs than there are is null,
   and the row or line that would show it shows nothing. */

import { KINDS, runKinds } from "../engine/error-kinds.js";
import { themedTag } from "../engine/themed-lists.js";
import { mixLists } from "../engine/list-mix.js";
import { modeName } from "./mode-names.js";
import { rangeStart, rangeCut, counted } from "./kept-range.js";

const num = (x) => Number(x) || 0;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/* The first moment of the range, counted back by calendar days
   (stats/kept-range.js), or -Infinity for all time. */
export { rangeStart };
export function runsIn(profile, range, now = new Date()) {
  const from = rangeStart(range, now);
  return ((profile && profile.sessions) || []).filter((s) => counted(s) && Date.parse(s.at) >= from);
}
/* Whether the range reaches past the runs kept, so a report of it
   counts only the runs kept (release 242). */
export const reportCut = (profile, range, now = new Date()) => rangeCut(profile, rangeStart(range, now));
const avg = (runs) => ({ runs: runs.length, wpm: mean(runs.map((s) => Number(s.wpm))), acc: mean(runs.map((s) => Number(s.acc)).filter(Number.isFinite)) });

/* ── Errors (S3) ──────────────────────────────────────────────────── */

/* Early and late in a run reads speed from this many runs (release 256). */
export const MIN_PACE_RUNS = 5;
/* Within this share, the two halves read as the same pace. */
export const PACE_SAME = 0.02;
/* "5% slower in the second half", "3% faster", or "The same pace". */
export function paceText(pace) {
  if (pace == null) return "None yet";
  if (Math.abs(pace) < PACE_SAME) return "The same pace";
  return `${Math.round(Math.abs(pace) * 100)}% ${pace < 0 ? "slower" : "faster"}`;
}

/* What each kind is called, and its line under the name. */
export const KIND_NAMES = {
  next: ["Next key", "A key beside the right one"],
  missed: ["Missed key", "A letter left out"],
  extra: ["Extra key", "A letter added"],
  swapped: ["Swapped letters", "Two letters in the wrong order"],
  doubled: ["Doubled letter", "One letter typed twice"],
  case: ["Wrong case", "A capital missed or added"],
  other: ["Other", "None of these"],
};

/* { runs, total, kinds: [{ key, n, share, pairs }], halves, top }.
   `runs` is how many runs in the range kept their wrong keys; `kinds`
   holds the six, most first, and Other after them when there is any;
   `share` is out of every wrong key counted; `pairs` are the mistakes a
   kind is made of, most first, as { a, b, n } (the text's character,
   the key typed). `halves` is errors per 1,000 keys in the first and
   the second half of the runs' time, or null with too few keys. */
export function errorsReport(profile, range = "30", now = new Date()) {
  const kept = runsIn(profile, range, now).map(runKinds).filter(Boolean);
  const counts = KINDS.map(() => 0);
  const pairs = KINDS.map(() => new Map());
  const h = [0, 0, 0, 0];
  for (const r of kept) {
    r.ek.forEach((n, i) => { counts[i] += n; });
    r.eh.forEach((n, i) => { h[i] += n; });
    for (const [k, a, b] of r.ex) {
      const key = a + "\u0000" + b;
      pairs[k].set(key, (pairs[k].get(key) || 0) + 1);
    }
  }
  const total = counts.reduce((a, b) => a + b, 0);
  const kinds = KINDS.map((key, i) => ({
    key, n: counts[i], share: total ? counts[i] / total : 0,
    pairs: [...pairs[i].entries()].map(([k, n]) => { const [a, b] = k.split("\u0000"); return { a, b, n }; }).sort((x, y) => y.n - x.n || (x.a + x.b < y.a + y.b ? -1 : 1)).slice(0, 5),
  }));
  const six = kinds.slice(0, 6).sort((x, y) => y.n - x.n || KINDS.indexOf(x.key) - KINDS.indexOf(y.key));
  const other = kinds[6];
  const halves = h[0] >= 200 && h[2] >= 200 ? { early: (h[1] / h[0]) * 1000, late: (h[3] / h[2]) * 1000 } : null;
  /* Pace (release 256): the keys of the second half of each run's time
     against the first, as a change. The halves are equal in time, so
     this is the change in raw speed, from MIN_PACE_RUNS runs and the
     same 200 keys a half as the errors. */
  const pace = halves && kept.length >= MIN_PACE_RUNS ? h[2] / h[0] - 1 : null;
  return { runs: kept.length, total, kinds: other.n ? [...six, other] : six, halves, pace, top: total && six[0].n ? six[0].key : null };
}

/* ── Habits (S4, S5) ──────────────────────────────────────────────── */

/* At least this many runs before a day can be the fastest. */
export const MIN_RUNS = 3;
/* An hour is named the fastest only with this many runs in it, and this
   much faster than the next fastest hour of as many (release 242): with
   24 hours to choose from, 3 runs and a tenth of a wpm named one by
   chance. */
export const HOUR_RUNS = 10;
export const HOUR_MARGIN = 1;
/* Runs less than this far apart are one sitting (S5). */
export const SITTING_GAP = 10 * 60000;
/* A sitting's first eight runs are drawn. */
export const SITTING_RUNS = 8;

export const hourWords = (h) => (h === 0 ? "midnight" : h === 12 ? "noon" : `${h % 12} ${h < 12 ? "am" : "pm"}`);
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function fastest(rows, min = MIN_RUNS, margin = 0) {
  const ok = rows.map((r, i) => ({ i, wpm: r.wpm, runs: r.runs })).filter((r) => r.runs >= min).sort((a, b) => b.wpm - a.wpm || a.i - b.i);
  /* A fastest needs another to be faster than, by the margin. */
  if (ok.length < 2 || ok[0].wpm - ok[1].wpm < margin) return null;
  return ok[0];
}

/* Where each run of the range stands in its sitting: 1 for the first. */
function sittings(runs) {
  const asc = runs.slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const out = [];
  let cur = null, lastEnd = -Infinity;
  for (const s of asc) {
    const end = Date.parse(s.at);
    const start = end - Math.max(0, num(s.ms));
    if (!cur || start - lastEnd >= SITTING_GAP) { cur = []; out.push(cur); }
    cur.push(s);
    lastEnd = end;
  }
  return out;
}

/* { runs, hours: [24 × { runs, wpm }], fastestHour, days: [7 × { runs,
   wpm }] from Monday, fastestDay, sitting: { points: [{ n, wpm, count }],
   sittings, line } }. Hours and days are the browser's own clock. */
export function habitsReport(profile, range = "30", now = new Date()) {
  const runs = runsIn(profile, range, now);
  const hours = Array.from({ length: 24 }, () => []);
  const days = Array.from({ length: 7 }, () => []);
  for (const s of runs) {
    const d = new Date(s.at);
    hours[d.getHours()].push(s);
    days[(d.getDay() + 6) % 7].push(s);
  }
  const H = hours.map(avg), D = days.map(avg);
  const all = sittings(runs);
  const long = all.filter((x) => x.length >= 2);
  const points = [];
  for (let n = 1; n <= SITTING_RUNS; n++) {
    const at = long.filter((x) => x.length >= n).map((x) => Number(x[n - 1].wpm));
    if (at.length < MIN_RUNS) break;
    points.push({ n, wpm: mean(at), count: at.length });
  }
  return { runs: runs.length, hours: H, fastestHour: fastest(H, HOUR_RUNS, HOUR_MARGIN), days: D, fastestDay: fastest(D), sitting: { points, sittings: long.length, line: sittingLine(points) } };
}

const ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
/* The sentence over the chart (S5), from its points; null with fewer
   than two. Speeds within 1 wpm are the same. */
export function sittingLine(points) {
  if (!points || points.length < 2) return null;
  let peak = 0;
  points.forEach((p, i) => { if (p.wpm > points[peak].wpm) peak = i; });
  const first = points[0].wpm, top = points[peak].wpm, last = points[points.length - 1].wpm;
  if (top - first < 1) return last < first - 1 ? "Your first run of a sitting is your fastest; your speed falls after it." : "Your speed holds steady through a sitting.";
  if (peak === points.length - 1) return `Your speed rises through a sitting, to your ${ORD[peak]} run.`;
  const runsWord = peak === 1 ? "your first two runs" : `your first ${["", "", "three", "four", "five", "six", "seven", "eight"][peak]} runs`;
  return `Your speed rises over ${runsWord}, then ${top - last >= 2 ? "falls" : "holds"}.`;
}

/* ── By kind of typing (S6) ───────────────────────────────────────── */

const WORD_LIST_MODES = new Set(["time", "words", "zen", "tape", "tape-zen"]);
const TEXT_KINDS = [
  ["lists", "Word lists"], ["code", "Code"], ["quotes", "Quotes"], ["books", "Books and stories"], ["speeches", "Speeches"],
  ["poems", "Poems"], ["parables", "Parables"], ["idioms", "Idioms"], ["songs", "Songs and rhymes"], ["short", "Self-talk and facts"],
  ["wikipedia", "Wikipedia"], ["custom", "Your texts"], ["lessons", "Lessons"], ["training", "Training"], ["challenges", "Challenges"],
  ["stories", "Picture stories"], ["subjects", "Subjects"],
];
const TEXT_NAMES = Object.fromEntries(TEXT_KINDS);
const fromList = (s) => WORD_LIST_MODES.has(s.mode);
export function textKindOf(s) {
  const m = s.mode;
  /* A text of your own is read as a book, so its runs say mode "book";
     the text in the link says whose they are (release 487). */
  if (s.link && typeof s.link.bookSlug === "string" && s.link.bookSlug.startsWith("custom:")) return "custom";
  if (fromList(s)) return /^code-/.test(s.lang || "") ? "code" : "lists";
  return ({
    quote: "quotes", book: "books", speech: "speeches", poem: "poems", parable: "parables", idiom: "idioms",
    song: "songs", rhyme: "songs", twister: "songs", selftalk: "short", fact: "short", wikipedia: "wikipedia",
    custom: "custom", lesson: "lessons", adaptive: "training", drill: "training", letters: "training", challenge: "challenges",
    story: "stories", subject: "subjects",
  })[m] || null;
}
/* The mode, by the name Stats gives it everywhere (stats/mode-names.js);
   a dictation and an endurance run by their own. */
export const modeOf = (s) => (s.vs === "live" ? "Live races" : s.vs === "race" ? "Races" : s.vs === "duel" ? "Duels" : s.dict ? "Dictation" : Array.isArray(s.sp) && s.sp.length ? "Endurance" : modeName(s.mode));

/* `names`: { langs: { listId: languageCode }, layouts: { id: name },
   language: (code) => name }. A run's language is its word list's, so
   only a run from a word list has one. */
function keyOf(view, s, names) {
  if (view === "mode") return modeOf(s);
  if (view === "text") { const k = textKindOf(s); return k ? TEXT_NAMES[k] : null; }
  if (view === "language") {
    if (!(fromList(s) || s.mode === "adaptive" || s.mode === "letters" || s.dict)) return null;
    /* A mix counts for a language when all its lists are in it. */
    const codes = new Set(mixLists(s.lang).map((id) => (names.langs && names.langs[id]) || themedTag(id)));
    const code = codes.size === 1 ? [...codes][0] : "";
    return code ? (names.language ? names.language(code) : code) : null;
  }
  if (view === "layout") return s.layout ? (names.layouts && names.layouts[s.layout]) || s.layout : null;
  return null;
}

/* Which views to offer: Mode and Text always, Language and Layout only
   for someone with runs in more than one, over every run kept. */
export function kindViews(profile, names = {}) {
  const runs = runsIn(profile, "all");
  const many = (view) => new Set(runs.map((s) => keyOf(view, s, names)).filter(Boolean)).size > 1;
  return ["mode", "text", ...(many("language") ? ["language"] : []), ...(many("layout") ? ["layout"] : [])];
}

/* { runs, rows: [{ label, runs, wpm, acc }], most runs first, then the
   faster }. */
export function kindsReport(profile, range = "30", view = "text", names = {}, now = new Date()) {
  const runs = runsIn(profile, range, now);
  const by = new Map();
  for (const s of runs) {
    const k = keyOf(view, s, names);
    if (!k) continue;
    (by.get(k) || by.set(k, []).get(k)).push(s);
  }
  const rows = [...by.entries()].map(([label, list]) => ({ label, ...avg(list) })).sort((a, b) => b.runs - a.runs || b.wpm - a.wpm || (a.label < b.label ? -1 : 1));
  /* The average of every run in a row, whatever its row. */
  return { runs: runs.length, rows, wpm: avg([...by.values()].flat()).wpm };
}

/* The row's figure (S2): the fastest kind of text with enough runs to
   say so, when there are two such kinds to compare. */
export function fastestText(profile, range = "30", now = new Date()) {
  const rows = kindsReport(profile, range, "text", {}, now).rows.filter((r) => r.runs >= MIN_RUNS);
  if (rows.length < 2) return null;
  return rows.reduce((a, b) => (b.wpm > a.wpm ? b : a)).label;
}

/* ── Library (S7, S8) ─────────────────────────────────────────────── */

const stamp = (t) => (typeof t === "number" ? t : Date.parse(t && t.at) || 0);
const LIB_MODES = new Set(["book", "poem"]);

/* Texts typed to their end only (S7): a book or a story whose every
   paragraph has its typed mark, and a poem typed through (the practice
   page marks one only then, engine/stale-marks.js). Reading is never
   counted.

   `lists`: { books: Map(slug -> { title, author, paras, words, cover }),
   stories: Map(slug -> same), speeches: Set(slug), poems: Map(id ->
   { title, author }), outlines: Map(slug -> [{ n, pages }] by chapter) }.
   A text the lists do not know is left out, as the profile page does.

   { books, stories, poems, paras, pages, ms, longest: { title, words } |
   null, finished: [{ kind, id, title, author, at, cover }] newest first }.
   `gone` names each book with a mark that has been withdrawn from the
   library (its entry in lists.books says gone: true): its paragraphs and
   its finish still count, its pages cannot, since its outline left too.
   A text counts in the range it was finished in: the day of its last
   paragraph's mark. Paragraphs count by their own marks, in a book, a
   story or a speech. A page (engine/book-structure.js pageStarts, kept
   in each text's outline) counts once every paragraph on it has its mark,
   in the range of its last one (the owner's answer of 14 November): a
   story or a speech of one page is one page when whole. No page is
   stored; it is read from the paragraph marks. Time is the runs kept of
   a book, a story or a poem. */
export function libraryReport(profile, range = "all", lists = {}, now = new Date()) {
  const p = profile || {};
  const from = rangeStart(range, now);
  const finished = [], gone = [];
  let paras = 0, pages = 0;
  for (const [slug, bp] of Object.entries(p.bookProgress || {})) {
    const typed = bp && bp.typed && typeof bp.typed === "object" ? bp.typed : {};
    const marks = Object.values(typed);
    if (!marks.length) continue;
    const kind = lists.books && lists.books.has(slug) ? "book" : lists.stories && lists.stories.has(slug) ? "story" : lists.speeches && lists.speeches.has(slug) ? "speech" : null;
    if (!kind) continue;
    paras += marks.filter((t) => stamp(t) >= from).length;
    pages += pagesTyped(typed, lists.outlines && lists.outlines.get(slug), from);
    if (kind === "speech") continue;
    const meta = (kind === "book" ? lists.books : lists.stories).get(slug);
    if (meta.gone) gone.push({ id: slug, title: meta.title, paras: marks.length });
    const at = marks.reduce((m, t) => Math.max(m, stamp(t)), 0);
    if (meta.paras > 0 && marks.length >= meta.paras && at >= from) finished.push({ kind, id: slug, title: meta.title, author: meta.author, at, words: meta.words || 0, cover: meta.cover || null, ...(meta.gone ? { gone: true } : {}) });
  }
  for (const [id, r] of Object.entries(((p.corpusProgress || {}).poem) || {})) {
    const meta = lists.poems && lists.poems.get(id);
    const at = stamp(r);
    if (meta && at >= from) finished.push({ kind: "poem", id, title: meta.title, author: meta.author, at, words: 0, cover: null });
  }
  finished.sort((a, b) => b.at - a.at || (a.title < b.title ? -1 : 1));
  const ms = runsIn(p, range, now).filter((s) => LIB_MODES.has(s.mode)).reduce((t, s) => t + Math.max(0, num(s.ms)), 0);
  const books = finished.filter((x) => x.kind === "book");
  const longest = books.length ? books.reduce((a, b) => (b.words > a.words ? b : a)) : null;
  return {
    books: books.length, stories: finished.filter((x) => x.kind === "story").length, poems: finished.filter((x) => x.kind === "poem").length,
    paras, pages, ms, longest: longest && longest.words > 0 ? { title: longest.title, words: longest.words } : null, finished, gone,
  };
}

/* The pages of one text whose every paragraph is marked, the last mark
   in the range. `typed` is its marks, keyed "<chapter>:p<index>";
   `outline` its chapters, each { n, pages: [first paragraph of each
   page] }. */
export function pagesTyped(typed, outline, from = -Infinity) {
  if (!Array.isArray(outline)) return 0;
  let n = 0;
  outline.forEach((c, ch) => {
    const size = Math.max(0, num(c && c.n));
    const starts = Array.isArray(c && c.pages) && c.pages.length ? c.pages : [0];
    starts.forEach((a, k) => {
      const b = k + 1 < starts.length ? starts[k + 1] : size;
      if (!(b > a)) return;
      let last = -Infinity;
      for (let i = a; i < b; i++) {
        const m = typed[`${ch}:p${i}`];
        if (!m) return;
        last = Math.max(last, stamp(m));
      }
      if (last >= from) n++;
    });
  });
  return n;
}

/* Whether the profile has anything the Library report needs a list for:
   a book or story with a typed mark, or a poem typed through. */
export function libraryWanted(profile) {
  const p = profile || {};
  const books = Object.values(p.bookProgress || {}).some((bp) => bp && bp.typed && Object.keys(bp.typed).length);
  const poems = Object.keys(((p.corpusProgress || {}).poem) || {}).length > 0;
  return { books, poems };
}

/* ── The rows' figures (S2) ───────────────────────────────────────── */

const count = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
/* The four findings, each over its report's own opening range (S9), or
   over all time for somebody with no run in it. From the first run each
   says something true, before there is enough to compare: a tile with
   only a name on it looked broken. */
export function reportPreviews(profile, library, now = new Date()) {
  const over = runsIn(profile, "30", now).length ? "30" : "all";
  let e = errorsReport(profile, over, now);
  if (!e.runs) e = errorsReport(profile, "all", now);
  const h = habitsReport(profile, over, now);
  const t = fastestText(profile, over, now);
  const kinds = kindsReport(profile, over, "text", {}, now).rows;
  const out = {
    errors: e.top ? `Most: ${KIND_NAMES[e.top][0].toLowerCase()}` : e.runs ? "0 wrong keys" : "",
    habits: h.fastestHour ? `Fastest at ${hourWords(h.fastestHour.i)}` : h.runs ? `${h.days.filter((d) => d.runs).length} of 7 days` : "",
    kinds: t ? `Fastest: ${t.toLowerCase()}` : kinds.length > 1 ? `${kinds.length} kinds` : kinds.length ? kinds[0].label : "",
    library: "",
  };
  /* Which of them only say there is little to say yet. */
  out.early = { errors: !e.top, habits: !h.fastestHour, kinds: !t };
  /* What each tile draws on a phone: the commonest error's share, the
     runs on each day of the week, each kind's speed, and the speed of
     each day with a run. */
  const speeds = kinds.map((r) => r.wpm), byDay = new Map();
  for (const x of runsIn(profile, over, now)) { const d = new Date(x.at).setHours(0, 0, 0, 0); (byDay.get(d) || byDay.set(d, []).get(d)).push(Number(x.wpm)); }
  out.draw = {
    errors: e.top ? e.kinds.find((k) => k.key === e.top).share : null,
    habits: h.runs ? h.days.map((d) => d.runs) : null,
    kinds: speeds.length > 1 ? speeds : null,
    progress: byDay.size > 2 ? [...byDay].sort((a, b) => a[0] - b[0]).map(([, v]) => mean(v)) : null,
  };
  if (library) {
    out.library = library.books ? `${count(library.books, "book", "books")} typed`
      : library.stories ? `${count(library.stories, "story", "stories")} typed`
      : library.poems ? `${count(library.poems, "poem", "poems")} typed`
      : library.paras ? `${count(library.paras, "paragraph", "paragraphs")} typed` : "";
  }
  return out;
}
