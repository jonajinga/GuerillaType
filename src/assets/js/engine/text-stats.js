/* Typing totals for each text of your own (release 484, plans/your-texts.md,
   release 5: "Runs carry the text's id"). A text of yours is read as a
   book (?book=custom:<id>), so a finished run of it already carries the
   text in its link: link.bookSlug is "custom:<id>" and link.bookCh the
   chapter. This file keeps what those runs add up to, the way
   engine/work-stats.js does for the library's works, with the same
   fields and the same arithmetic (it uses that file's sums), and
   answers in the same shape, so one drawing serves both
   (pages/work-typing.js).

     p.textStats  { "<id>": { n, ms, ch, er, ws, as, b, d0, d1 } }
                  runs, time typed (ms), characters, mistakes, the sums
                  of the runs' speeds and accuracies (times ten, whole),
                  the best speed times ten, the first and last day.
     p.textCh     { "<id>#<chapter>": { n, ms, ws, as, d1 } }
                  the same for each chapter, for speed by chapter.
     p.textStatsAt  when the runs the profile kept before this release
                  were folded in, once (ensureTextStats).

   A run counted here is marked `tx: 1` on its record, so the one fold
   never counts it twice. Only reading the text counts: the word test
   (?mode=custom&cm=1) and a quote or poem kept as a text have no
   bookSlug and are not counted. A flagged run counts toward nothing.

   NOTHING HERE LEAVES THIS DEVICE in this release. These fields are
   not in sync/merge.js's toBlob (an allowlist), not in its ADDITIVE
   list, and comparable() drops them, as it drops `pins` and `modelAt`.
   mergeSnapshot puts them back by hand (mergeTextTotals, below), so a
   profile backup file restored on the same browser keeps them. What an
   account keeps of a text is release 11 of the plan.

   Start over does not clear them: it clears the place only. Deleting a
   text drops its totals (dropText), as it drops its place.

   Pure apart from what it is handed: no storage, no DOM, so node runs
   it (scripts/check-book-stats.mjs reads it). */

import { TEXT_CHAPTERS_CAP } from "./limits.js";
import { isCustomBookSlug, customBookId } from "./book-structure.js";
import { runFigures, addTo, addChapter, dayNumber, newer, shapeTotals } from "./work-stats.js";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

const ID = /^[A-Za-z0-9_-]{1,40}$/;
const CH_KEY = /^([A-Za-z0-9_-]{1,40})#(\d{1,4})$/;
export const textChapterKey = (id, ch) => `${id}#${ch}`;

const chOf = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Math.round(Number(v));
  return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : null;
};

/* { id, ch } for a run's link, or null. Only a text read as a book. */
export function textOf(link) {
  const l = obj(link);
  if (!isCustomBookSlug(l.bookSlug)) return null;
  const id = customBookId(l.bookSlug);
  return ID.test(id) ? { id, ch: chOf(l.bookCh) } : null;
}

/* Count a finished run toward its text: called by the recorder inside
   its save. Marks the record `tx: 1` when it counted. Returns the text's
   id, or null. */
export function addTextRun(p, entry, link, now = new Date()) {
  if (!entry || entry.suspect) return null;
  const t = textOf(link);
  if (!t) return null;
  const f = runFigures(entry);
  const day = dayNumber(now);
  p.textStats = obj(p.textStats);
  p.textStats[t.id] = addTo(p.textStats[t.id], f, day);
  if (t.ch != null) {
    p.textCh = obj(p.textCh);
    const k = textChapterKey(t.id, t.ch);
    p.textCh[k] = addChapter(p.textCh[k], f, day);
  }
  entry.tx = 1;
  p.textCh = capChapters(p.textCh);
  return t.id;
}

/* At most TEXT_CHAPTERS_CAP chapter records, the oldest last day first
   to go. A new object when anything was cut. */
export function capChapters(textCh) {
  const c = obj(textCh);
  const keys = Object.keys(c);
  if (keys.length <= TEXT_CHAPTERS_CAP) return c;
  const keep = new Set(keys.sort(newer(c)).slice(0, TEXT_CHAPTERS_CAP));
  const out = {};
  for (const k of Object.keys(c)) if (keep.has(k)) out[k] = c[k];
  return out;
}

/* ---------------- the runs kept before ---------------- */

/* The totals of the runs a profile already keeps: each that is not
   flagged, not marked `tx`, and names a text. */
function fold(sessions, mark) {
  const stats = {}, chs = {};
  for (const s of Array.isArray(sessions) ? sessions : []) {
    if (!s || typeof s !== "object" || s.suspect || s.tx) continue;
    const t = textOf(s.link);
    if (!t) continue;
    const f = runFigures(s);
    const day = dayNumber(s.at);
    stats[t.id] = addTo(stats[t.id], f, day);
    if (t.ch != null) {
      const k = textChapterKey(t.id, t.ch);
      chs[k] = addChapter(chs[k], f, day);
    }
    if (mark) s.tx = 1;
  }
  return { stats, chs };
}

/* Fold the runs the profile keeps into its totals, once (the mark is
   p.textStatsAt), so a person who typed texts before this release sees
   numbers at once. True when it changed the profile. */
export function ensureTextStats(p, now = new Date()) {
  if (!p || typeof p !== "object") return false;
  if (typeof p.textStatsAt === "string" && p.textStatsAt) return false;
  const { stats, chs } = fold(p.sessions, true);
  if (Object.keys(stats).length) {
    p.textStats = sumTotals(p.textStats, stats);
    p.textCh = capChapters(sumTotals(p.textCh, chs));
  }
  p.textStatsAt = new Date(now).toISOString();
  return true;
}

/* ---------------- reading the totals ---------------- */

/* Everything known of one text, in the shape workTotals gives, or null
   when none of its runs was counted: { runs, ms, chars, errors, wpm,
   best, acc, first, last, chapters: [{ ch, runs, ms, wpm, acc }] }. A
   profile that has not folded its runs in yet is read as it would be. */
export function textTotals(profile, id) {
  const p = obj(profile);
  let stats = obj(p.textStats), chs = obj(p.textCh);
  if (!p.textStatsAt) {
    const past = fold(p.sessions, false);
    stats = sumTotals(stats, past.stats);
    chs = sumTotals(chs, past.chs);
  }
  const a = obj(stats[id]);
  if (!(num(a.n) > 0)) return null;
  const chapters = new Map();
  const prefix = `${id}#`;
  for (const [k, c] of Object.entries(chs)) {
    if (!k.startsWith(prefix)) continue;
    const ch = Number(k.slice(prefix.length));
    if (!Number.isInteger(ch)) continue;
    chapters.set(ch, { n: num(c.n), ms: num(c.ms), ws: num(c.ws), as: num(c.as) });
  }
  return { id, ...shapeTotals([a, {}], chapters) };
}

/* A deleted text takes its totals with it. Start over does not call
   this: it clears the place only. True when something was removed. */
export function dropText(p, id) {
  if (!p || typeof p !== "object") return false;
  let gone = false;
  if (p.textStats && id in p.textStats) { delete p.textStats[id]; gone = true; }
  if (p.textCh) {
    const prefix = `${id}#`;
    for (const k of Object.keys(p.textCh)) if (k.startsWith(prefix)) { delete p.textCh[k]; gone = true; }
  }
  return gone;
}

/* ---------------- putting two copies together ---------------- */

/* Two maps of records added key by key: the live totals and the runs
   kept from before (each run is in one of them, never both). */
function sumTotals(a, b) {
  const out = { ...obj(a) };
  for (const [k, r] of Object.entries(obj(b))) {
    const x = obj(out[k]);
    const s = { ...x };
    for (const f of ["n", "ms", "ch", "er", "ws", "as"]) if (f in x || f in r) s[f] = num(x[f]) + num(r[f]);
    if ("b" in x || "b" in r) s.b = Math.max(num(x.b), num(r.b)) || null;
    if ("d0" in x || "d0" in r) { const d = [num(x.d0), num(r.d0)].filter((v) => v > 0); s.d0 = d.length ? Math.min(...d) : null; }
    if ("d1" in x || "d1" in r) s.d1 = Math.max(num(x.d1), num(r.d1)) || null;
    out[k] = s;
  }
  return out;
}

/* Two copies of one profile's totals (this browser's and a backup
   file's): per key the record of more runs, then the later last day, so
   the order never matters. For sync/merge.js, mergeSnapshot. */
export function mergeTextTotals(a, b) {
  const x = obj(a), y = obj(b);
  const out = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!ID.test(k.split("#")[0]) || (k.includes("#") && !CH_KEY.test(k))) continue;
    const r = obj(x[k]), s = obj(y[k]);
    const rOk = num(r.n) > 0, sOk = num(s.n) > 0;
    if (!rOk && !sOk) continue;
    if (!sOk) out[k] = r;
    else if (!rOk) out[k] = s;
    else out[k] = num(r.n) !== num(s.n) ? (num(r.n) > num(s.n) ? r : s)
      : num(r.d1) !== num(s.d1) ? (num(r.d1) > num(s.d1) ? r : s)
      : JSON.stringify(r) <= JSON.stringify(s) ? r : s;
  }
  return out;
}
