/* Typing totals per work (the owner, 23 November 2026: "Should be able to
   track accuracy, wpm and other stats per book/work as well").

   A WORK is a text of the site with a name of its own: a book, a short
   story, a speech, a play, a Wikipedia article, a song, a rhyme, a tongue
   twister, a self-talk line, a fact, a quote, an idiom, a poem or a
   parable. Its key says which, in the form the reading marks already use
   (sync/merge.js, READ_KEY):

     book:<slug>          a book, a story, a speech, or a play (one list of
                          slugs, /data/books/<slug>/); a first or last
                          line and a dialogue passage count toward the
                          text they come from
     wiki:<lang>:<id>     a Wikipedia article
     song:<id>, rhyme:<id>, twister:<id>, selftalk:<id>, fact:<id>
     quote:<id>, idiom:<id>, poem:<id>, parable:<id>

   A text of your own is never a work here: what is typed from it stays
   on the device (sync/merge.js, toBlob), and its totals would travel.
   Its totals are engine/text-stats.js, which uses this file's sums.

   Three places hold the totals, all of them sums, never lists:

     p.works         { key: { n, ms, ch, er, ws, as, b, d0, d1 } }
                     runs, time typed (ms), characters, mistakes, the
                     sum of the runs' speeds and accuracies, each times
                     ten and whole (so two devices' sums add exactly), the
                     best speed times ten, and the first and last day
                     typed as a number, 20261123.
     p.workCh        { "key#chapter": { n, ms, ws, as, d1 } }
                     the same for each chapter of a book-like work, for
                     its speed by chapter.
     p.worksPast     { key: { ...the above, c: { chapter: [n, ms, ws, as] } } }
                     taken ONCE from the runs the profile kept before
                     these totals existed (backfill below), and never
                     added to again.

   p.works and p.workCh are additive across devices (sync/merge.js, rule
   1): each device uploads only its own part, as for daily activity. A
   run counted in them is marked on its record, `wk: 1`, so the backfill
   of a device that updates later never counts it a second time. The
   backfill is not additive: every device that has the runs would count
   the same runs, so the fold keeps, per work, the record with more runs
   (rule 3).

   Caps (engine/limits.js): WORKS_LONG_CAP books and articles,
   WORKS_SHORT_CAP short pieces and WORK_CHAPTERS_CAP chapters, the
   oldest by last day going first. A flagged run counts toward nothing,
   here as in the lifetime totals. Pure apart from what it is handed:
   no storage, no DOM, so node runs it (scripts/check-book-stats.mjs). */

import { WORKS_LONG_CAP, WORKS_SHORT_CAP, WORK_CHAPTERS_CAP } from "./limits.js";
import { localDayIso } from "../util/format.js";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const whole = (v) => Math.max(0, Math.round(num(Number(v))));

/* ---------------- which work a run came from ---------------- */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ITEM_ID = /^[A-Za-z0-9._-]{1,120}$/;
const ITEM_KINDS = ["quote", "idiom", "poem", "parable"];
const PIECE_KINDS = ["song", "rhyme", "twister", "selftalk", "fact"];

/* Every key a work can have; anything else is dropped by the fold. */
export const WORK_KEY = /^(?:book:[a-z0-9]+(?:-[a-z0-9]+)*|wiki:[a-z]{2,3}:[1-9]\d{0,11}|(?:song|rhyme|twister|selftalk|fact):[a-z0-9]+(?:-[a-z0-9]+)*|(?:quote|idiom|poem|parable):[A-Za-z0-9._-]{1,120})$/;
export const isWorkKey = (k) => typeof k === "string" && k.length <= 130 && WORK_KEY.test(k);
const CH_KEY = /^(.+)#(\d{1,4})$/;
export const chapterKey = (key, ch) => `${key}#${ch}`;
export function parseChapterKey(k) {
  const m = typeof k === "string" ? CH_KEY.exec(k) : null;
  return m && isWorkKey(m[1]) ? { key: m[1], ch: Number(m[2]) } : null;
}

/* The work's kind, from its key: "book" (a book, story, speech or play;
   which of them the outline says), "wiki", or the piece's own. */
export const kindOfKey = (key) => String(key || "").slice(0, String(key || "").indexOf(":"));
export const idOfKey = (key) => String(key || "").slice(String(key || "").indexOf(":") + 1);
/* Books and articles have chapters and a cap of their own. */
export const isLongKey = (key) => /^(?:book|wiki):/.test(String(key || ""));

const chOf = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Math.round(Number(v));
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : null;
};

/* { key, ch } for a run's link record (session-recorder.js linkRecord,
   or the link the practice page hands it), or null. A text of your own
   is none. */
export function workOf(link) {
  const l = obj(link);
  if (l.own || l.customId || l.mode === "custom") return null;
  const slug = typeof l.bookSlug === "string" ? l.bookSlug : "";
  if (slug) {
    if (slug.length <= 120 && SLUG.test(slug)) return { key: `book:${slug}`, ch: chOf(l.bookCh) };
    if (/^wiki:[a-z]{2,3}:[1-9]\d{0,11}$/.test(slug)) return { key: slug, ch: chOf(l.bookCh) };
    const i = slug.indexOf(":");
    if (i > 0 && PIECE_KINDS.includes(slug.slice(0, i)) && slug.length - i - 1 <= 80 && SLUG.test(slug.slice(i + 1))) return { key: slug, ch: null };
    return null;
  }
  if (ITEM_KINDS.includes(l.kind) && typeof l.sourceId === "string" && ITEM_ID.test(l.sourceId)) return { key: `${l.kind}:${l.sourceId}`, ch: null };
  /* A dialogue passage counts toward the book or story it is from. */
  if (l.kind === "dialogue" && typeof l.workSlug === "string" && l.workSlug.length <= 120 && SLUG.test(l.workSlug)) return { key: `book:${l.workSlug}`, ch: chOf(l.workCh) };
  return null;
}

/* 20261123 for a moment, on this device's calendar. */
export function dayNumber(at) {
  const d = at instanceof Date ? at : new Date(at);
  if (!Number.isFinite(d.getTime())) return 0;
  return Number(localDayIso(d).replace(/-/g, ""));
}

/* ---------------- adding a run ---------------- */

/* What one run adds: [n, ms, ch, er, ws, as, b]. The time is the run's
   own; a record from before `ms` was kept has it worked out from its
   correct characters and its speed, which is how its speed was worked
   out. */
export function runFigures(s) {
  const wpm = num(Number(s.wpm)), acc = num(Number(s.acc));
  let ms = num(Number(s.ms));
  if (!(ms > 0) && wpm > 0 && num(s.correctChars) > 0) ms = (num(s.correctChars) / 5 / wpm) * 60000;
  return { ms: whole(ms), ch: whole(s.chars), er: whole(s.errors), w10: whole(wpm * 10), a10: whole(acc * 10) };
}

export function addTo(rec, f, day) {
  const r = rec || { n: 0, ms: 0, ch: 0, er: 0, ws: 0, as: 0, b: null, d0: null, d1: null };
  r.n = num(r.n) + 1;
  r.ms = num(r.ms) + f.ms;
  r.ch = num(r.ch) + f.ch;
  r.er = num(r.er) + f.er;
  r.ws = num(r.ws) + f.w10;
  r.as = num(r.as) + f.a10;
  if (f.w10 > num(r.b)) r.b = f.w10;
  if (day) {
    if (!(num(r.d0) > 0) || day < r.d0) r.d0 = day;
    if (day > num(r.d1)) r.d1 = day;
  }
  return r;
}
export function addChapter(rec, f, day) {
  const r = rec || { n: 0, ms: 0, ws: 0, as: 0, d1: null };
  r.n = num(r.n) + 1;
  r.ms = num(r.ms) + f.ms;
  r.ws = num(r.ws) + f.w10;
  r.as = num(r.as) + f.a10;
  if (day > num(r.d1)) r.d1 = day;
  return r;
}

/* Count a finished run toward its work: called by the recorder inside
   its save, with the run's record (`entry`) and the link it was handed.
   Marks the record `wk: 1` when it counted. A flagged run counts toward
   nothing. Returns the work's key, or null. */
export function addRun(p, entry, link, now = new Date()) {
  if (!entry || entry.suspect) return null;
  const w = workOf(link);
  if (!w) return null;
  const f = runFigures(entry);
  const day = dayNumber(now);
  p.works = obj(p.works);
  p.works[w.key] = addTo(p.works[w.key], f, day);
  if (w.ch != null && isLongKey(w.key)) {
    p.workCh = obj(p.workCh);
    const ck = chapterKey(w.key, w.ch);
    p.workCh[ck] = addChapter(p.workCh[ck], f, day);
  }
  entry.wk = 1;
  const capped = capWorks(p.works, p.workCh);
  p.works = capped.works;
  if (p.workCh) p.workCh = capped.workCh;
  return w.key;
}

/* ---------------- the caps ---------------- */

/* Newest last day first; between equals, more runs, then the key, so
   every device cuts the same ones. */
export const newer = (map) => (a, b) => num(obj(map[b]).d1) - num(obj(map[a]).d1) || num(obj(map[b]).n) - num(obj(map[a]).n) || (a < b ? -1 : a > b ? 1 : 0);

/* The works and chapters within the caps, as new objects when anything
   was cut. A chapter of a work that was cut goes with it. */
export function capWorks(works, workCh) {
  const w = obj(works), c = obj(workCh);
  const keys = Object.keys(w);
  const long = keys.filter(isLongKey), short = keys.filter((k) => !isLongKey(k));
  let outW = w;
  if (long.length > WORKS_LONG_CAP || short.length > WORKS_SHORT_CAP) {
    const keep = new Set([...long.sort(newer(w)).slice(0, WORKS_LONG_CAP), ...short.sort(newer(w)).slice(0, WORKS_SHORT_CAP)]);
    outW = {};
    for (const k of keys) if (keep.has(k)) outW[k] = w[k];
  }
  let outC = c;
  const ck = Object.keys(c);
  const orphan = outW !== w && ck.some((k) => { const pk = parseChapterKey(k); return !pk || !(pk.key in outW); });
  if (orphan || ck.length > WORK_CHAPTERS_CAP) {
    const live = ck.filter((k) => { const pk = parseChapterKey(k); return pk && (outW === w || pk.key in outW); });
    const keep = new Set(live.sort(newer(c)).slice(0, WORK_CHAPTERS_CAP));
    outC = {};
    for (const k of ck) if (keep.has(k)) outC[k] = c[k];
  }
  return { works: outW, workCh: outC };
}

/* ---------------- the backfill ---------------- */

/* The totals of the runs a profile kept from before, by work: each
   record that is not flagged, was not counted already (`wk`), and has a
   link that names a work. Chapters are kept in the record, at most 100
   for one work, the most typed first. Capped as the live totals are. */
const PAST_CHAPTERS = 100;
export function backfill(sessions) {
  const out = {};
  for (const s of Array.isArray(sessions) ? sessions : []) {
    if (!s || typeof s !== "object" || s.suspect || s.wk) continue;
    const w = workOf(s.link);
    if (!w) continue;
    const f = runFigures(s);
    const day = dayNumber(s.at);
    const r = (out[w.key] = addTo(out[w.key], f, day));
    if (w.ch != null && isLongKey(w.key)) {
      r.c = r.c || {};
      const c = r.c[w.ch] || [0, 0, 0, 0];
      r.c[w.ch] = [c[0] + 1, c[1] + f.ms, c[2] + f.w10, c[3] + f.a10];
    }
  }
  for (const r of Object.values(out)) {
    if (r.c && Object.keys(r.c).length > PAST_CHAPTERS) {
      r.c = Object.fromEntries(Object.entries(r.c).sort((a, b) => b[1][0] - a[1][0] || Number(a[0]) - Number(b[0])).slice(0, PAST_CHAPTERS));
    }
  }
  return capWorks(out, {}).works;
}

/* Take the backfill once, when the profile has none yet. True when it
   changed the profile. A new profile starts with an empty one. */
export function ensureWorks(p) {
  if (!p || typeof p !== "object") return false;
  if (p.worksPast && typeof p.worksPast === "object" && !Array.isArray(p.worksPast)) return false;
  p.worksPast = backfill(p.sessions);
  return true;
}

/* Two backfills of one profile: per work, the record of more runs, then
   the later last day, then a stable comparison, so the order the copies
   arrive in never matters. Keys that are not a work's are dropped. */
export function mergePast(a, b) {
  const x = obj(a), y = obj(b);
  const out = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!isWorkKey(k)) continue;
    const r = obj(x[k]), s = obj(y[k]);
    const rOk = num(r.n) > 0, sOk = num(s.n) > 0;
    if (!rOk && !sOk) continue;
    if (!sOk) { out[k] = r; continue; }
    if (!rOk) { out[k] = s; continue; }
    const pick = num(r.n) !== num(s.n) ? (num(r.n) > num(s.n) ? r : s)
      : num(r.d1) !== num(s.d1) ? (num(r.d1) > num(s.d1) ? r : s)
      : JSON.stringify(r) <= JSON.stringify(s) ? r : s;
    out[k] = pick;
  }
  return capWorks(out, {}).works;
}

/* ---------------- reading the totals ---------------- */

const day = (n) => {
  const s = String(Math.round(num(n)));
  return /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : null;
};

/* Everything known of one work, the backfill and the live totals
   together, or null when it was never typed:
   { key, kind, id, runs, ms, chars, errors, wpm, best, acc, first, last,
     chapters: [{ ch, runs, ms, wpm, acc }] by chapter }.
   `wpm` and `acc` are the averages over its runs; `first` and `last`
   are days, "2026-11-23". With no profile's backfill taken yet, the
   runs kept are read as it would be. */
export function workTotals(profile, key) {
  const p = obj(profile);
  const past = p.worksPast && typeof p.worksPast === "object" ? obj(p.worksPast) : backfill(p.sessions);
  const a = obj(past[key]), b = obj(obj(p.works)[key]);
  if (!(num(a.n) + num(b.n) > 0)) return null;
  const chapters = new Map();
  for (const [ch, c] of Object.entries(obj(a.c))) {
    if (!Array.isArray(c)) continue;
    chapters.set(Number(ch), { n: num(c[0]), ms: num(c[1]), ws: num(c[2]), as: num(c[3]) });
  }
  const prefix = `${key}#`;
  for (const [k, c] of Object.entries(obj(p.workCh))) {
    if (!k.startsWith(prefix)) continue;
    const ch = Number(k.slice(prefix.length));
    if (!Number.isInteger(ch)) continue;
    const cur = chapters.get(ch) || { n: 0, ms: 0, ws: 0, as: 0 };
    chapters.set(ch, { n: cur.n + num(c.n), ms: cur.ms + num(c.ms), ws: cur.ws + num(c.ws), as: cur.as + num(c.as) });
  }
  return { key, kind: kindOfKey(key), id: idOfKey(key), ...shapeTotals([a, b], chapters) };
}

/* The shape both workTotals and engine/text-stats.js textTotals give:
   `recs` are two records of { n, ms, ch, er, ws, as, b, d0, d1 } to be
   added (the backfill and the live one), `chapters` a Map of chapter
   number to { n, ms, ws, as }. */
export function shapeTotals(recs, chapters) {
  const [a, b] = [obj(recs[0]), obj(recs[1])];
  const n = num(a.n) + num(b.n);
  const firsts = [num(a.d0), num(b.d0)].filter((d) => d > 0);
  return {
    runs: n,
    ms: num(a.ms) + num(b.ms),
    chars: num(a.ch) + num(b.ch),
    errors: num(a.er) + num(b.er),
    wpm: (num(a.ws) + num(b.ws)) / n / 10,
    acc: (num(a.as) + num(b.as)) / n / 10,
    best: Math.max(num(a.b), num(b.b)) / 10,
    first: day(firsts.length ? Math.min(...firsts) : 0),
    last: day(Math.max(num(a.d1), num(b.d1))),
    chapters: [...chapters.entries()].filter(([, c]) => c.n > 0).sort((x, y) => x[0] - y[0]).map(([ch, c]) => ({ ch, runs: c.n, ms: c.ms, wpm: c.ws / c.n / 10, acc: c.as / c.n / 10 })),
  };
}

/* Every work typed, as workTotals gives each, the last typed first. */
export function allWorkTotals(profile) {
  const p = obj(profile);
  const past = p.worksPast && typeof p.worksPast === "object" ? obj(p.worksPast) : backfill(p.sessions);
  const keys = new Set([...Object.keys(past), ...Object.keys(obj(p.works))].filter(isWorkKey));
  const pp = { ...p, worksPast: past };
  return [...keys].map((k) => workTotals(pp, k)).filter(Boolean)
    .sort((x, y) => (x.last < y.last ? 1 : x.last > y.last ? -1 : 0) || y.runs - x.runs || (x.key < y.key ? -1 : 1));
}
