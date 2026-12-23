/* Site totals (plans/stats-and-profiles.md, section 4; release 19, 13
   November 2026): what everyone has typed together, on the public page
   /totals/.

   Where the numbers come from. At the end of a run, and when a run is
   begun again before its end, the browser may send a short record to the
   account service (workers/api, POST /totals/run): how the run ended,
   its mode, word list language and layout, its characters, keys and
   seconds, and its speed and accuracy rounded into bands; for one of
   the site's own texts typed to its end, which one (release 51, below);
   for a personal best, that it was one (release 52, below); and for a
   timed or word test on one of the site's frequency lists, the one word
   of that list the run mistyped most (release 53, engine/missed-words.js);
   for a run of the site's book, its chapter (release 64, engine/site-book.js).
   No id of a person or a run, no cookie, nothing typed. The service adds it to the day's counters at
   once and keeps nothing of it on its own; the day is the service's own
   UTC date. Nothing is sent when Count my visits is off, or when the
   browser asks not to be tracked (Do Not Track, Global Privacy Control),
   or from a build without accounts, which talks to no service at all.

   Every figure is the true one, whatever its size: a count of one run
   shows as one (the owner, 22 November 2026, who ended the rule of
   12 November 2026 that left out a figure from fewer than ten runs).
   The shares and the spread of speed and accuracy are a day behind:
   they leave today out, so a run just typed cannot be picked out by
   watching the page change.

   This file has no imports from the page: the Worker uses it to check a
   record and to build the page's answer (workers/api/src/totals), the
   page to make the record, and scripts/check-site-totals.mjs to test
   both in node. */

import { isMissWord } from "./missed-words.js";
import { isBookKey } from "./site-book.js";

export const OUTCOMES = ["done", "early", "restart", "piece", "time"];
/* Release 311 (engine/active-time.js, one measure of time typing):
   every record may carry `ta`, the run's ACTIVE seconds (a gap between
   keys counted as one second at most, a pause as nothing), and the
   service adds it to the day's "typed" counter, beside the old "secs",
   which stays. Two kinds of record are new:
     piece  a half hour or so of a long run that is still going: its
            characters, keys, seconds and active seconds, and no run, so
            a run of hours is counted as it goes and never dropped;
     time   the active seconds of a run that counts as no run: one left
            when the page was closed, or one that failed its lesson's
            minimum.
   A restart may carry its active seconds too. */
const PIECE_SECS = 2400;
const WORD = /^[a-z0-9][a-z0-9-]{0,31}$/;

/* The speed bands, in wpm, by their floor: 0, 10, ... 150. */
export function wpmBand(wpm) {
  const v = Math.max(0, Math.min(150, Math.floor((Number(wpm) || 0) / 10) * 10));
  return String(v);
}
/* The accuracy bands, by their floor: under 80, then 80, 85, 90, 92, 94,
   95, 96, 97, 98, 99. */
export const ACC_FLOORS = [0, 80, 85, 90, 92, 94, 95, 96, 97, 98, 99];
export function accBand(acc) {
  const v = Number(acc) || 0;
  let f = 0;
  for (const x of ACC_FLOORS) if (v >= x) f = x;
  return String(f);
}

/* The record a finished or restarted run sends, or null when there is
   nothing to send. */
export function makeRecord(run) {
  const r = run || {};
  const o = OUTCOMES.includes(r.outcome) ? r.outcome : null;
  if (!o) return null;
  const ta = Math.max(0, Math.round(Number(r.active) || 0));
  if (o === "restart") return ta > 0 ? { o, ta } : { o };
  if (o === "time") return ta > 0 ? { o, ta } : null;
  const clean = (x) => (typeof x === "string" && WORD.test(x.toLowerCase()) ? x.toLowerCase() : "other");
  const rec = {
    o,
    m: clean(r.mode),
    l: clean(r.lang),
    k: clean(r.layout),
    c: Math.max(0, Math.round(Number(r.chars) || 0)),
    x: Math.max(0, Math.round(Number(r.keys) || 0)),
    s: Math.max(0, Math.round(Number(r.seconds) || 0)),
    w: wpmBand(r.wpm),
    a: accBand(r.acc),
  };
  if (ta > 0) rec.ta = Math.min(ta, rec.s + 1);
  if (o === "piece") {
    delete rec.w; delete rec.a;
    return ta > 0 ? rec : null;
  }
  /* Releases 51 and 52 (below): which of the site's texts a finished
     run typed, and that it set a personal best. Nothing else of either.
     Release 53 (engine/missed-words.js): on a timed or word test, the
     one word of the site's list the run mistyped most, which the page
     picks (runMissedWord) and the service checks against the list. */
  if (o === "done" && isTextKey(r.text)) rec.t = r.text;
  if (o === "done" && r.pb === true) rec.p = 1;
  if (o === "done" && (rec.m === "time" || rec.m === "words") && isMissWord(r.miss)) rec.v = r.miss;
  /* Release 64 (engine/site-book.js): a run of the site's book, finished
     or ended early, names the book and its chapter, and nothing else of
     it; the page passes the key only for the season's book. */
  if (rec.m === "book" && isBookKey(r.book)) rec.b = r.book;
  return rec;
}

/* The counter rows a record adds to, [key, amount], or null when the
   record is not one the browser could have sent. The limits keep one
   forged record from moving a total much: a run of two hours at most,
   at a speed a person can type. */
export function recordRows(rec) {
  const r = rec && typeof rec === "object" ? rec : null;
  if (!r || !OUTCOMES.includes(r.o)) return null;
  /* Active seconds (release 311): a whole number, no more than a piece
     of a run can hold on its own, and never more than its seconds. */
  const okTa = (v, cap) => Number.isInteger(v) && v >= 1 && v <= cap;
  if (r.o === "restart") {
    const keys = Object.keys(r);
    if (keys.length === 1) return [["run:restart", 1]];
    if (keys.length === 2 && okTa(r.ta, PIECE_SECS)) return [["run:restart", 1], ["typed", r.ta]];
    return null;
  }
  if (r.o === "time") return Object.keys(r).length === 2 && okTa(r.ta, PIECE_SECS) ? [["typed", r.ta]] : null;
  if (r.o === "piece") {
    const keys = Object.keys(r).sort().join(",");
    if (keys !== "c,k,l,m,o,s,ta,x") return null;
    for (const f of ["m", "l", "k"]) if (typeof r[f] !== "string" || !WORD.test(r[f])) return null;
    for (const f of ["c", "x", "s"]) if (!Number.isInteger(r[f]) || r[f] < 0) return null;
    if (r.s > PIECE_SECS || !okTa(r.ta, r.s + 1) || r.c > 60000 || r.x > 80000) return null;
    if (r.s > 0 && r.c / r.s > 25) return null;
    return [["chars", r.c], ["keys", r.x], ["secs", r.s], ["typed", r.ta]];
  }
  /* The nine fields every finished run has, and the three a finished
     run may add: a site text's key (release 51), the flag of a personal
     best (release 52), which is 1 or absent, and on a timed or word test
     one word (release 53), which counts only if it is in the site's list
     (engine/missed-words.js, missedWordOf). */
  const keys = Object.keys(r);
  if (BASE_FIELDS.some((f) => !keys.includes(f))) return null;
  for (const f of keys) {
    if (BASE_FIELDS.includes(f)) continue;
    /* The site's book (release 64): a run of a book, finished or ended
       early, may name a book and chapter; it adds no counter here, and
       engine/site-book.js (bookCount) decides whether it counts. */
    if (f === "b" && r.m === "book" && isBookKey(r.b)) continue;
    /* Active seconds (release 311), on a finished or early run. */
    if (f === "ta" && okTa(r.ta, Number(r.s) + 1)) continue;
    if (r.o !== "done") return null;
    if (f === "t" && isTextKey(r.t)) continue;
    if (f === "p" && r.p === 1) continue;
    if (f === "v" && isMissWord(r.v) && (r.m === "time" || r.m === "words")) continue;
    return null;
  }
  for (const f of ["m", "l", "k"]) if (typeof r[f] !== "string" || !WORD.test(r[f])) return null;
  for (const f of ["c", "x", "s"]) if (!Number.isInteger(r[f]) || r[f] < 0) return null;
  if (r.s > 7200 || r.c > 60000 || r.x > 80000) return null;
  /* 25 characters a second is 300 wpm: a little room over FLAG_WPM
     (engine/limits.js, 285 wpm, 1,425 characters a minute). */
  if (r.s > 0 && r.c / r.s > 25) return null;
  if (r.s === 0 && r.c > 50) return null;
  if (typeof r.w !== "string" || r.w !== wpmBand(Number(r.w)) || typeof r.a !== "string" || !ACC_FLOORS.map(String).includes(r.a)) return null;
  return [
    [`run:${r.o}`, 1],
    ["chars", r.c],
    ["keys", r.x],
    ["secs", r.s],
    [`mode:${r.m}`, 1],
    [`lang:${r.l}`, 1],
    [`layout:${r.k}`, 1],
    [`wpm:${r.w}`, 1],
    [`acc:${r.a}`, 1],
    ...(r.p === 1 ? [["pb", 1]] : []),
    /* Time typed, by the one measure (release 311): the run's active
       seconds, or its seconds from a page that sends none. */
    ["typed", r.ta !== undefined ? r.ta : r.s],
  ];
}
const BASE_FIELDS = ["a", "c", "k", "l", "m", "o", "s", "w", "x"];

/* ── The page's answer ───────────────────────────────────────────────
   `rows` are the stored counters, { day, k, n }; `today` is the UTC date
   "YYYY-MM-DD". Returns:
     { today, week, year, all }  each { done, early, restarts, chars,
                                 keys, secs, typed }, the true counts, 0
                                 for none; typed is time typed by the
                                 one measure (release 311)
     perDay                      [{ day, runs }] for the last 30 days
                                 before today
     modes, langs, layouts       [{ id, share }] from every day before
                                 today, every one with a run
     wpm, acc                    [{ band, share }], the same rule
     since                       the first day counted, or null */
const RUN_KEYS = ["run:done", "run:early"];
/* The figures of summed counters, each the true count, 0 for none. */
function figuresOf(t, typed) {
  const n = (k) => Number(t[k]) || 0;
  return { done: n("run:done"), early: n("run:early"), restarts: n("run:restart"), chars: n("chars"), keys: n("keys"), secs: n("secs"), typed: typed === undefined ? n("typed") : typed };
}
/* Time typed in seconds over some rows (release 311): each day's
   "typed" counter, the one measure, and for a day from before it was
   counted, that day's "secs". */
function typedOf(rows) {
  const days = new Map();
  for (const r of rows) {
    if (!r || (r.k !== "typed" && r.k !== "secs")) continue;
    const d = days.get(r.day) || { typed: null, secs: 0 };
    if (r.k === "typed") d.typed = (d.typed || 0) + (Number(r.n) || 0);
    else d.secs += Number(r.n) || 0;
    days.set(r.day, d);
  }
  let s = 0;
  for (const d of days.values()) s += d.typed !== null ? d.typed : d.secs;
  return s;
}
/* Each id's share of the counters under `prefix`, most first; none when
   nothing is counted. */
function sharesOf(t, prefix) {
  const items = Object.entries(t).filter(([k]) => k.startsWith(prefix)).map(([k, n]) => ({ id: k.slice(prefix.length), n: Number(n) || 0 })).filter((x) => x.n > 0);
  const total = items.reduce((s, x) => s + x.n, 0);
  if (!total) return [];
  return items.sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)).map((x) => ({ id: x.id, share: x.n / total }));
}
export function summarize(rows, today) {
  const sum = (pred) => {
    const t = {};
    for (const r of rows) if (pred(r.day)) t[r.k] = (t[r.k] || 0) + (Number(r.n) || 0);
    return t;
  };
  const day0 = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const t0 = day0(today);
  const weekStart = new Date(t0 - 6 * 86400000).toISOString().slice(0, 10);
  const block = (t, pred) => figuresOf(t, typedOf(rows.filter((r) => pred(r.day))));
  const shares = sharesOf;
  const before = sum((d) => d < today);
  const perDay = [];
  for (let i = 30; i >= 1; i--) {
    const d = new Date(t0 - i * 86400000).toISOString().slice(0, 10);
    const runs = rows.filter((r) => r.day === d && RUN_KEYS.includes(r.k)).reduce((s, r) => s + (Number(r.n) || 0), 0);
    perDay.push({ day: d, runs });
  }
  const days = rows.map((r) => r.day).filter(Boolean).sort();
  return {
    today: block(sum((d) => d === today), (d) => d === today),
    week: block(sum((d) => d >= weekStart && d <= today), (d) => d >= weekStart && d <= today),
    year: block(sum((d) => d.slice(0, 4) === today.slice(0, 4)), (d) => d.slice(0, 4) === today.slice(0, 4)),
    all: block(sum(() => true), () => true),
    perDay,
    modes: shares(before, "mode:"),
    langs: shares(before, "lang:"),
    layouts: shares(before, "layout:"),
    wpm: shares(before, "wpm:").map((x) => ({ band: x.id, share: x.share })).sort((a, b) => Number(a.band) - Number(b.band)),
    acc: shares(before, "acc:").map((x) => ({ band: x.id, share: x.share })).sort((a, b) => Number(a.band) - Number(b.band)),
    since: days[0] || null,
  };
}

/* ── By period (Site totals by period, 22 November 2026) ─────────────
   Every chart of the page for one span of UTC days, from `from` to `to`
   with both ends counted. The page asks for a period by its name, and
   the service works the span out from its own date, or for two dates
   the reader chose. A period is the days that end today:

     day    today
     week   the 7 days to today
     month  the 30 days to today
     year   the 365 days to today
     all    every day counted

   The same rules hold in every span: every figure is the true count,
   and the shares and the spread leave today out, so a run just typed
   never shows on its own there. A span of today alone has no
   shares until tomorrow (sharesTo is null). */
export const PERIODS = ["day", "week", "month", "year", "all"];
const PERIOD_DAYS = { day: 1, week: 7, month: 30, year: 365 };
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const dayMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
/* A real calendar date "YYYY-MM-DD", or false. */
export function isDay(d) {
  return typeof d === "string" && DAY_RE.test(d) && dayOf(dayMs(d)) === d;
}
/* The span a period names, { from, to }; `since` is the first day
   counted, for all time (today when nothing is counted yet). */
/** @param {string | null} [since] */
export function periodSpan(period, today, since = null) {
  if (period === "all") return { from: since && since < today ? since : today, to: today };
  const n = PERIOD_DAYS[period];
  if (!n || !isDay(today)) return null;
  return { from: dayOf(dayMs(today) - (n - 1) * 86400000), to: today };
}
/* The span a question asks for: `period`, or `from` and `to`. A day
   after today becomes today, since nothing is counted there; a span
   that ends before it starts, or a date that is not one, is null. */
/** @param {string | null} [since] */
export function askedSpan(q, today, since = null) {
  const get = (k) => (q && typeof q.get === "function" ? q.get(k) : q ? q[k] : null);
  const period = get("period");
  if (period != null && period !== "") return PERIODS.includes(period) ? { period, ...periodSpan(period, today, since) } : null;
  const from = get("from"), to = get("to");
  if (!isDay(from) || !isDay(to) || from > to) return null;
  const end = to > today ? today : to;
  if (from > end) return null;
  /* Nothing is counted before the first day, so a span starts there at
     the earliest, and the chart never draws years of empty bars. */
  const start = !since ? end : from < since ? (since < end ? since : end) : from;
  return { period: null, from: start, to: end };
}
/* How the runs chart is cut: a bar a day up to 31 days, a bar a week
   up to 366 days (53 bars at most), and a bar a month beyond. */
export function stepOf(from, to) {
  const days = (dayMs(to) - dayMs(from)) / 86400000 + 1;
  return days <= 31 ? "day" : days <= 366 ? "week" : "month";
}
/* The chart's bars, [{ from, to }], each a day, a week counted from the
   span's first day (the last one may be shorter), or a calendar month
   (the first and last cut to the span). */
export function barsOf(from, to, step) {
  const out = [];
  if (step === "month") {
    let y = +from.slice(0, 4), m = +from.slice(5, 7) - 1;
    for (;;) {
      const start = dayOf(Date.UTC(y, m, 1));
      const end = dayOf(Date.UTC(y, m + 1, 0));
      if (start > to) break;
      out.push({ from: start < from ? from : start, to: end > to ? to : end });
      m++; if (m > 11) { m = 0; y++; }
    }
    return out;
  }
  const n = step === "week" ? 7 : 1;
  for (let t = dayMs(from); dayOf(t) <= to; t += n * 86400000) {
    const end = dayOf(t + (n - 1) * 86400000);
    out.push({ from: dayOf(t), to: end > to ? to : end });
  }
  return out;
}

/* The answer for one span. `rows` are the stored counters, { day, k, n },
   of the span's days at least; `since` is the first day counted. Returns
     { from, to, period, step, sharesTo,
       figures   { done, early, restarts, chars, keys, secs }, the
                 true counts
       runs      [{ from, to, runs }], a bar a step
       modes, langs, layouts  [{ id, share }]
       wpm, acc  [{ band, share }], from the span's days before today
       since }  */
/** @param {string | null} [since] */
export function summarizeSpan(rows, span, today, since = null) {
  const { from, to } = span;
  const inSpan = rows.filter((r) => r && typeof r.day === "string" && r.day >= from && r.day <= to);
  const sum = (list) => {
    const t = {};
    for (const r of list) t[r.k] = (t[r.k] || 0) + (Number(r.n) || 0);
    return t;
  };
  const figures = figuresOf(sum(inSpan), typedOf(inSpan));
  const step = stepOf(from, to);
  const bars = barsOf(from, to, step).map((b) => {
    const n = inSpan.filter((r) => r.day >= b.from && r.day <= b.to && RUN_KEYS.includes(r.k)).reduce((s, r) => s + (Number(r.n) || 0), 0);
    return { from: b.from, to: b.to, runs: n };
  });
  const yesterday = dayOf(dayMs(today) - 86400000);
  const sharesTo = to < today ? to : yesterday >= from ? yesterday : null;
  const before = sharesTo ? sum(inSpan.filter((r) => r.day <= sharesTo)) : {};
  const shares = (prefix) => sharesOf(before, prefix);
  const bands = (prefix) => shares(prefix).map((x) => ({ band: x.id, share: x.share })).sort((a, b) => Number(a.band) - Number(b.band));
  return {
    from, to, period: span.period ?? null, step, sharesTo,
    figures, runs: bars,
    modes: shares("mode:"), langs: shares("lang:"), layouts: shares("layout:"),
    wpm: bands("wpm:"), acc: bands("acc:"),
    since: since || null,
  };
}

/* ── Release 51: the typical typist ─────────────────────────────────
   (plans/social.md, section 6; plans/boards.md, "Release 51").

   The record of a finished run may carry one field more, `t`: which of
   the site's own texts it typed, as a key: "q:" for a quote, "po:" a
   poem, "pa:" a parable, "id:" an idiom, then the text's id from the
   site's data. The page sends it only for a run typed from the start
   of the text to its end with no modifiers. A person's own texts have
   no key, so they are never named. The service adds the run's speed
   band to that text's counts: one row a text and band, for all time
   (text_speeds), and nothing else.

   The typical typist is the middle speed of a text's runs, from its
   first run on: with none, the service says nothing, and no ghost
   runs. The practice page asks for it once a page visit, so the
   ghost keeps the speed it had when the test began (the owner's
   answer 51.3). */
export const TEXT_KINDS = { quote: "q", poem: "po", parable: "pa", idiom: "id" };
const TEXT_KEY = /^(q|po|pa|id):[a-z0-9][a-z0-9-]{0,79}$/;
export const isTextKey = (k) => typeof k === "string" && TEXT_KEY.test(k);

/* A site text's key from its kind and id, or null for anything else. */
export function siteTextKey(kind, id) {
  const prefix = Object.prototype.hasOwnProperty.call(TEXT_KINDS, kind) ? TEXT_KINDS[kind] : null;
  if (!prefix || typeof id !== "string") return null;
  const key = `${prefix}:${id}`;
  return isTextKey(key) ? key : null;
}

/* The text and speed band a record adds to, [key, band], or null. */
export function textSpeed(rec) {
  if (!recordRows(rec) || !isTextKey(rec.t)) return null;
  return [rec.t, Number(rec.w)];
}

/* The middle speed of a text's runs from its counts, [[band, n], ...]:
   { runs, wpm }, both null with no run. Inside the middle band
   the runs are taken as spread evenly, so the speed is a whole wpm and
   not only a band's floor; in the top band (150 and over) it is 150. */
const BAND = 10, TOP_BAND = 150;
export function typicalOf(bands) {
  const rows = (Array.isArray(bands) ? bands : [])
    .map((b) => [Number(b && b[0]), Math.floor(Number(b && b[1]) || 0)])
    .filter(([b, n]) => Number.isInteger(b) && b >= 0 && b <= TOP_BAND && b % BAND === 0 && n > 0)
    .sort((a, b) => a[0] - b[0]);
  const runs = rows.reduce((s, r) => s + r[1], 0);
  if (runs < 1) return { runs: null, wpm: null };
  const half = runs / 2;
  let before = 0;
  for (const [b, n] of rows) {
    if (before + n >= half) {
      const wpm = b >= TOP_BAND ? TOP_BAND : b + ((half - before) / n) * BAND;
      return { runs, wpm: Math.max(1, wpm) };
    }
    before += n;
  }
  return { runs: null, wpm: null };
}

/* The service's origin, from the page's gt-api meta tag, or null in a
   build without accounts. */
function apiOf(w, opts) {
  if (opts && opts.api) return opts.api;
  const meta = w && w.document && w.document.querySelector('meta[name="gt-api"]');
  return (meta && meta.getAttribute("content")) || null;
}
const GET = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer" };
/* An answer that never comes leaves nothing waiting on it. */
const withTimeout = (init) => (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? { ...init, signal: AbortSignal.timeout(5000) } : init);

/* The typical typist's speed for a site text, in wpm, or null: none
   yet (no run), no service, or no answer. One question a
   text for each page visit, so Repeat and Next race the same speed. */
const typicalAsked = new Map();
export function typicalSpeed(key, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api || !isTextKey(key)) return Promise.resolve(null);
    if (!typicalAsked.has(key)) {
      typicalAsked.set(key, w.fetch(`${api}/totals/text/${encodeURIComponent(key)}`, withTimeout(GET))
        .then((r) => (r && r.ok ? r.json() : null))
        .then((j) => (j && Number.isInteger(j.runs) && j.runs >= 1 && Number.isFinite(j.wpm) && j.wpm > 0 ? j.wpm : null))
        .catch(() => null));
    }
    return typicalAsked.get(key);
  } catch { return Promise.resolve(null); }
}

/* ── Release 52: you are not alone ──────────────────────────────────
   (plans/social.md, section 6; plans/boards.md, "Release 52").

   The record of a finished run that set a personal best carries `p: 1`
   and nothing about the best. The service adds it to the day's counter
   "pb" (site_totals; the day is the service's UTC date) and answers
   GET /totals/pb with that count, the true one.

   After a personal best the card says "N others set a personal best
   today": the day's count, less the person's own when their flag was
   sent (the owner's answer 52.2), at any size from one (the owner,
   22 November 2026, ended 52.3's floor of ten). With no one else, the
   card says nothing. */
export const pbCount = (n) => (Number.isInteger(n) && n >= 0 ? n : null);

/* The card's line after a personal best, or null. `total` is the day's
   count from the service; `counted` says this run's flag was sent, so
   it is in the total and is taken out of it. */
export function othersLine(total, counted) {
  const t = Number(total);
  if (total === null || total === undefined || !Number.isInteger(t)) return null;
  const others = t - (counted ? 1 : 0);
  if (others < 1) return null;
  return others === 1 ? "1 other typist set a personal best today." : `${others.toLocaleString("en-US")} others set a personal best today.`;
}

/* The day's count of personal bests, or null: no service, or no
   answer. Asked only after a personal best, and fresh,
   so the run just sent is in it. */
export function pbToday(opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api) return Promise.resolve(null);
    return w.fetch(`${api}/totals/pb`, withTimeout({ ...GET, cache: "no-store" }))
      .then((r) => (r && r.ok ? r.json() : null))
      .then((j) => pbCount(j && j.pb))
      .catch(() => null);
  } catch { return Promise.resolve(null); }
}

/* May this browser send the record? Count my visits on (Settings,
   Privacy), and neither Do Not Track nor Global Privacy Control. A child's
   place (html[data-child]; room.js) is counted nowhere. */
export function mayCount(win) {
  const w = win || (typeof window !== "undefined" ? window : null);
  if (!w) return false;
  if (w.document?.documentElement?.hasAttribute?.("data-child")) return false;
  try { if (w.localStorage.getItem("tt:count-visits") === "0") return false; } catch {}
  const n = w.navigator || {};
  if (n.globalPrivacyControl === true) return false;
  if (n.doNotTrack === "1" || n.doNotTrack === "yes" || w.doNotTrack === "1") return false;
  return true;
}

/* Send a record to the service, without credentials, and never wait for
   it. `api` is the service's origin (the page's gt-api meta tag), absent
   in a build without accounts. A record that names the site's book
   (release 64) hands the service's answer about it, { added, ch, open,
   pct }, to `opts.onBook` when there is one; nothing waits for it. */
export function sendRecord(run, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    if (!w || !mayCount(w)) return false;
    const api = apiOf(w, opts);
    if (!api) return false;
    const rec = makeRecord(run);
    if (!rec) return false;
    const sent = w.fetch(`${api}/totals/run`, { method: "POST", body: JSON.stringify(rec), headers: { "Content-Type": "text/plain" }, credentials: "omit", keepalive: true, mode: "cors", referrerPolicy: "no-referrer" });
    if (rec.b && typeof opts.onBook === "function") {
      Promise.resolve(sent).then((r) => (r && r.ok ? r.json() : null))
        .then((j) => { if (j && j.book && typeof j.book === "object") opts.onBook(j.book); })
        .catch(() => {});
    } else Promise.resolve(sent).catch(() => {});
    return true;
  } catch { return false; }
}

/* Time typed outside the typing page's runs (release 311): a game's
   round, a race against a shared run, a call in the dispatcher. Each
   sends only its active seconds, as "time" records of half an hour at
   most, so a long one is never refused for its length. */
export const TIME_RECORD_SECS = 1800;
export function sendTypedTime(activeMs, opts = {}) {
  let left = Math.max(0, Math.round((Number(activeMs) || 0) / 1000));
  let sent = false;
  while (left >= 1) {
    const ta = Math.min(TIME_RECORD_SECS, left);
    sent = sendRecord({ outcome: "time", active: ta }, opts) || sent;
    left -= ta;
  }
  return sent;
}
