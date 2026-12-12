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

   A passage (release 488) is a minute of the text's own words from a place
   not yet typed, typed on the practice page as a timed test of the word
   test's kind (?mode=custom&custom=<id>&cm=p). Its run says so in its
   link (`via: "passage"`), and counts for the text and for no chapter:
   it is typing this text, but it is not a chapter's run, and it moves no
   place.

     p.textMissed { "<id>": { "<word>": { n, last, k? } } }
                  the words missed in a text of one's own, for each text:
                  how many runs missed it, when last (ms), and how many
                  runs have typed it cleanly since (k). Hard words reads
                  it. It is capped (limits.js, TEXT_MISSED_PER_TEXT and
                  TEXT_MISSED_TOTAL), and a word typed cleanly
                  MISSED_CLEAN_TO_RETIRE times leaves it, the rule the
                  site's missed words follow (engine/session-recorder.js).
                  Like the totals it stays on this device (not in toBlob,
                  not in ADDITIVE, dropped by comparable(), put back by
                  mergeSnapshot with mergeTextMissed).

   Pure apart from what it is handed: no storage, no DOM, so node runs
   it (scripts/check-book-stats.mjs reads it). */

import { TEXT_CHAPTERS_CAP, TEXT_MISSED_PER_TEXT, TEXT_MISSED_TOTAL } from "./limits.js";
import { isCustomBookSlug, customBookId, bookStructureSig } from "./book-structure.js";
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

/* { id, ch } for a run's link, or null. A text read as a book, or a
   passage of one (a run of the text's own words, which counts for the
   text and for no chapter). */
export function textOf(link) {
  const l = obj(link);
  if (isCustomBookSlug(l.bookSlug)) {
    const id = customBookId(l.bookSlug);
    return ID.test(id) ? { id, ch: chOf(l.bookCh) } : null;
  }
  if (l.via === "passage" && typeof l.customId === "string" && ID.test(l.customId)) return { id: l.customId, ch: null };
  return null;
}

/* The text whose words a run missed: the text read as a book, or a word
   test, a passage or Hard words drawn from it. Null for anything else. */
export function missesOf(link) {
  const l = obj(link);
  if (isCustomBookSlug(l.bookSlug)) {
    const id = customBookId(l.bookSlug);
    return ID.test(id) ? id : null;
  }
  if ((l.via === "passage" || l.via === "hard" || l.via === "words") && typeof l.customId === "string" && ID.test(l.customId)) return l.customId;
  return null;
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

/* A deleted text takes its totals, and its hard words, with it. Start
   over does not call this: it clears the place only. True when something
   was removed. */
export function dropText(p, id) {
  if (!p || typeof p !== "object") return false;
  let gone = false;
  if (p.textMissed && id in p.textMissed) { delete p.textMissed[id]; gone = true; }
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

/* ---------------- the words missed in a text ---------------- */

const WORD = (w) => typeof w === "string" && w.length >= 2 && w.length <= 64;

/* Cut every text to TEXT_MISSED_PER_TEXT words and all of them to
   TEXT_MISSED_TOTAL: the least missed go first, and of those the oldest.
   The same object when nothing was cut. */
export function capMisses(tm) {
  const all = obj(tm);
  let total = 0, over = false;
  for (const id of Object.keys(all)) {
    const n = Object.keys(obj(all[id])).length;
    total += n;
    if (n > TEXT_MISSED_PER_TEXT) over = true;
  }
  if (!over && total <= TEXT_MISSED_TOTAL) return all;
  const rank = (a, b) => (num(b[1].n) - num(a[1].n)) || (num(b[1].last) - num(a[1].last)) || (a[0] < b[0] ? -1 : 1);
  const keep = [];
  for (const id of Object.keys(all)) {
    const words = Object.entries(obj(all[id])).filter(([w, r]) => WORD(w) && num(obj(r).n) > 0).sort(rank);
    for (const [w, r] of words.slice(0, TEXT_MISSED_PER_TEXT)) keep.push([id, w, r]);
  }
  keep.sort((a, b) => rank([a[1], a[2]], [b[1], b[2]]));
  const out = {};
  for (const [id, w, r] of keep.slice(0, TEXT_MISSED_TOTAL)) (out[id] = out[id] || {})[w] = r;
  return out;
}

/* A run of a text added to its tally. `missed` are the words the run
   missed and `clean` the words it typed through with no wrong key, both
   as the missed words keep them (lowercase, the marks at either end
   gone). A miss counts, and starts the clean runs again; a clean typing of
   a word on the list counts one, and at `retireAfter` the word leaves.
   True when the tally changed. */
export function addTextMisses(p, id, missed, clean, retireAfter, now = Date.now()) {
  if (!p || typeof p !== "object" || !ID.test(String(id))) return false;
  const miss = (Array.isArray(missed) ? missed : []).filter(WORD);
  const cleanList = Array.isArray(clean) ? clean : [];
  const tm = obj(p.textMissed);
  const mine = obj(tm[id]);
  let changed = false;
  for (const w of miss) {
    const cur = obj(mine[w]);
    const next = { n: num(cur.n) + 1, last: now };
    mine[w] = next;
    changed = true;
  }
  if (Object.keys(mine).length) {
    const missSet = new Set(miss);
    for (const w of cleanList) {
      if (missSet.has(w) || !WORD(w)) continue;
      const cur = mine[w];
      if (!cur) continue;
      const k = num(cur.k) + 1;
      changed = true;
      if (k >= retireAfter) delete mine[w];
      else mine[w] = { ...cur, k };
    }
  }
  if (!changed) return false;
  if (Object.keys(mine).length) tm[id] = mine; else delete tm[id];
  const capped = capMisses(tm);
  if (Object.keys(capped).length) p.textMissed = capped; else delete p.textMissed;
  return true;
}

/* The words missed in one text, most missed first (then the later miss,
   then the word): [{ word, n }]. */
export function hardWords(profile, id) {
  const mine = obj(obj(obj(profile).textMissed)[id]);
  return Object.entries(mine)
    .filter(([w, r]) => WORD(w) && num(obj(r).n) > 0)
    .sort((a, b) => (num(b[1].n) - num(a[1].n)) || (num(b[1].last) - num(a[1].last)) || (a[0] < b[0] ? -1 : 1))
    .map(([word, r]) => ({ word, n: num(r.n) }));
}

/* Two copies of one profile's tallies (this browser's and a backup
   file's): per text and word the record of more misses, then the later
   one, then the fewer clean typings, so the order never matters. For
   sync/merge.js, mergeSnapshot. */
export function mergeTextMissed(a, b) {
  const x = obj(a), y = obj(b);
  const out = {};
  for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!ID.test(id)) continue;
    const r = obj(x[id]), s = obj(y[id]);
    for (const w of new Set([...Object.keys(r), ...Object.keys(s)])) {
      if (!WORD(w)) continue;
      const u = obj(r[w]), v = obj(s[w]);
      const uOk = num(u.n) > 0, vOk = num(v.n) > 0;
      let pick = null;
      if (uOk && vOk) {
        pick = num(u.n) !== num(v.n) ? (num(u.n) > num(v.n) ? u : v)
          : num(u.last) !== num(v.last) ? (num(u.last) > num(v.last) ? u : v)
          : num(u.k) <= num(v.k) ? u : v;
      } else if (uOk) pick = u; else if (vOk) pick = v;
      if (!pick) continue;
      const rec = { n: num(pick.n), last: num(pick.last) };
      if (num(pick.k) > 0) rec.k = num(pick.k);
      (out[id] = out[id] || {})[w] = rec;
    }
  }
  return capMisses(out);
}

/* ---------------- where a passage starts ---------------- */

/* The first paragraph of a text not yet typed, counted from 0 over every
   paragraph; 0 when none is typed, and 0 when all are (a passage then
   starts at the beginning). `bp` is the text's bookProgress record, whose
   marks are "<chapter>:<paragraph id>"; marks made against another
   structure of the text count for nothing, as everywhere else. */
export function firstUntyped(chapters, bp) {
  const list = Array.isArray(chapters) ? chapters : [];
  const sig = bookStructureSig(list);
  const typed = bp && typeof bp === "object" && (!bp.sig || bp.sig === sig) ? obj(bp.typed) : {};
  let at = 0;
  for (let ch = 0; ch < list.length; ch++) {
    const paras = (list[ch] && list[ch].paragraphs) || [];
    for (let p = 0; p < paras.length; p++) {
      const id = paras[p] && paras[p].id != null ? paras[p].id : `p${p}`;
      if (!typed[`${ch}:${id}`]) return at + p;
    }
    at += paras.length;
  }
  return 0;
}
