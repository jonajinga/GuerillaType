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
     p.textStatsAt  when the runs the profile kept before were taken
                  into textPast, once (ensureTextStats).

   A run counted here is marked on its record (`tx`), so the one rebuild
   of the past never counts it twice. Only reading the text counts: the word test
   (?mode=custom&cm=1) and a quote or poem kept as a text have no
   bookSlug and are not counted. A flagged run counts toward nothing.

   WHAT TRAVELS (release 490). An account's other devices get a text's
   numbers the way they get the library works' (engine/work-stats.js):
   p.textStats and p.textCh are ADDITIVE in sync/merge.js (rule 1), each
   device uploading only its own part, so folding the same copy twice
   changes nothing and the order never matters. A rebuild from the runs
   that already sync would be simpler, and is not sound: a profile keeps
   at most SESSIONS_CAP runs, so the oldest runs of a text typed over
   months would drop out of a rebuild.

     p.textPast   { "<id>": { n, ms, ch, er, ws, as, b, d0, d1,
                  c: { "<chapter>": [n, ms, ws, as] } } }
                  taken ONCE from the runs the profile kept before its
                  totals were additive (pastFrom), and never added to
                  again. Not a sum: every device that has those runs
                  would count the same ones, so the fold keeps, per text,
                  the record of more runs (mergeTextPast).

   A run counted live is marked `tx: 2` on its record, so the one
   rebuild never counts it a second time; a run marked `tx: 1` was
   counted by a profile from before this release, in a total that is now
   the past, and is rebuilt like one with no mark. A device on an older
   page does not send these fields and does not read them: its own
   numbers stay as they were.

   textStatsAt (the time the past was taken) and textMissed stay on this
   device: comparable() drops them. Hard words are not part of what
   travels.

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
/* The keys the fold keeps (sync/merge.js): a text's id, and a chapter's
   key. */
export const isTextId = (k) => typeof k === "string" && ID.test(k);
export const isTextChKey = (k) => typeof k === "string" && CH_KEY.test(k);
/* At most this many texts keep their numbers, the oldest last day first to
   go. The account holds 500 texts at most (workers/api/src/sync/keep.ts). */
export const TEXTS_PAST_CAP = 500;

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
  /* 2: counted live, and so in no rebuild of the past (see above). */
  entry.tx = 2;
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

const PAST_CHAPTERS = 100;

/* The totals of the runs a profile kept before its totals were additive:
   each that is not flagged, was not counted live (`tx: 2`), and names a
   text. A chapter's part is [n, ms, ws, as], at most PAST_CHAPTERS for a
   text, the most typed first. */
export function pastFrom(sessions) {
  const out = {};
  for (const s of Array.isArray(sessions) ? sessions : []) {
    if (!s || typeof s !== "object" || s.suspect || s.tx === 2) continue;
    const t = textOf(s.link);
    if (!t) continue;
    const f = runFigures(s);
    const r = (out[t.id] = addTo(out[t.id], f, dayNumber(s.at)));
    if (t.ch != null) {
      r.c = r.c || {};
      const c = r.c[t.ch] || [0, 0, 0, 0];
      r.c[t.ch] = [c[0] + 1, c[1] + f.ms, c[2] + f.w10, c[3] + f.a10];
    }
  }
  return capPast(out);
}

/* A past within its caps: PAST_CHAPTERS chapters a text, TEXTS_PAST_CAP
   texts. A new object. */
function capPast(past) {
  const x = obj(past);
  const keys = Object.keys(x).filter(isTextId);
  const keep = keys.length > TEXTS_PAST_CAP ? new Set(keys.sort(newer(x)).slice(0, TEXTS_PAST_CAP)) : new Set(keys);
  const out = {};
  for (const k of keys) {
    if (!keep.has(k)) continue;
    const r = { ...obj(x[k]) };
    if (r.c && typeof r.c === "object" && !Array.isArray(r.c)) {
      let c = Object.entries(r.c).filter(([ch, v]) => /^\d{1,4}$/.test(ch) && Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === "number" && Number.isFinite(n)));
      if (c.length > PAST_CHAPTERS) c = c.sort((a, b) => b[1][0] - a[1][0] || Number(a[0]) - Number(b[0])).slice(0, PAST_CHAPTERS);
      if (c.length) r.c = Object.fromEntries(c); else delete r.c;
    } else delete r.c;
    out[k] = r;
  }
  return out;
}

/* A profile from before this release counted these runs in textStats and
   textCh (the past and the live ones together). Read as a past. */
function legacyPast(p) {
  const out = {};
  for (const [id, r] of Object.entries(obj(p.textStats))) if (isTextId(id) && num(obj(r).n) > 0) out[id] = { ...obj(r) };
  for (const [k, c] of Object.entries(obj(p.textCh))) {
    const m = CH_KEY.exec(k);
    if (!m || !out[m[1]] || !(num(obj(c).n) > 0)) continue;
    (out[m[1]].c = out[m[1]].c || {})[m[2]] = [num(c.n), num(c.ms), num(c.ws), num(c.as)];
  }
  return out;
}

/* Take the past once, on the first load that has runs or numbers to
   take (the mark is p.textPast), so a person who typed texts before
   sees numbers at once, and trimming the oldest runs later takes
   nothing from them. A profile from before this release (it has
   textStatsAt) keeps what it counted, as a past: the record of more runs
   between that and a rebuild of the runs it still has, and its live
   totals begin again from nothing. True when it changed the profile. */
export function ensureTextStats(p, now = new Date()) {
  if (!p || typeof p !== "object") return false;
  if (p.textPast && typeof p.textPast === "object" && !Array.isArray(p.textPast)) return false;
  const rebuilt = pastFrom(p.sessions);
  const legacy = typeof p.textStatsAt === "string" && !!p.textStatsAt;
  p.textPast = legacy ? mergeTextPast(legacyPast(p), rebuilt) : rebuilt;
  if (legacy) { p.textStats = {}; p.textCh = {}; }
  if (!legacy) p.textStatsAt = new Date(now).toISOString();
  return true;
}

/* ---------------- reading the totals ---------------- */

/* Everything known of one text, in the shape workTotals gives, or null
   when none of its runs was counted: { runs, ms, chars, errors, wpm,
   best, acc, first, last, chapters: [{ ch, runs, ms, wpm, acc }] }. The
   past and the live totals together; a profile that has not taken its
   past yet is read as it would be. */
export function textTotals(profile, id) {
  const p = obj(profile);
  const past = p.textPast && typeof p.textPast === "object" ? obj(p.textPast) : pastFrom(p.sessions);
  const a = obj(past[id]), b = obj(obj(p.textStats)[id]);
  if (!(num(a.n) + num(b.n) > 0)) return null;
  const chapters = new Map();
  for (const [ch, c] of Object.entries(obj(a.c))) {
    if (!Array.isArray(c)) continue;
    chapters.set(Number(ch), { n: num(c[0]), ms: num(c[1]), ws: num(c[2]), as: num(c[3]) });
  }
  const prefix = `${id}#`;
  for (const [k, c] of Object.entries(obj(p.textCh))) {
    if (!k.startsWith(prefix)) continue;
    const ch = Number(k.slice(prefix.length));
    if (!Number.isInteger(ch)) continue;
    const cur = chapters.get(ch) || { n: 0, ms: 0, ws: 0, as: 0 };
    chapters.set(ch, { n: cur.n + num(c.n), ms: cur.ms + num(c.ms), ws: cur.ws + num(c.ws), as: cur.as + num(c.as) });
  }
  return { id, ...shapeTotals([a, b], chapters) };
}

/* A deleted text takes its totals, and its hard words, with it, here and
   in what this device last folded in from the others (so what it uploads
   as its own is never more than it has). Start over does not call this:
   it clears the place only. True when something was removed. */
export function dropText(p, id) {
  if (!p || typeof p !== "object") return false;
  let gone = false;
  if (p.textMissed && id in p.textMissed) { delete p.textMissed[id]; gone = true; }
  if (p.textStats && id in p.textStats) { delete p.textStats[id]; gone = true; }
  if (p.textPast && id in p.textPast) { delete p.textPast[id]; gone = true; }
  const prefix = `${id}#`;
  const maps = [p.textCh, p.sync && p.sync.base && p.sync.base.textCh];
  for (const m of maps) {
    if (!m || typeof m !== "object") continue;
    for (const k of Object.keys(m)) if (k.startsWith(prefix)) { delete m[k]; gone = true; }
  }
  const base = p.sync && p.sync.base && p.sync.base.textStats;
  if (base && typeof base === "object" && id in base) delete base[id];
  return gone;
}

/* A text's chapters were renumbered (an edit): the chapter's numbers
   follow it, in the live totals, in what was folded in from the other
   devices' (the base, so this device's own part stays its own) and in the
   past. `map` takes an old chapter number to its new one, or to nothing
   when the chapter is gone. */
export function remapTextChapters(p, id, map) {
  if (!p || typeof p !== "object") return;
  const prefix = `${id}#`;
  for (const m of [p.textCh, p.sync && p.sync.base && p.sync.base.textCh]) {
    if (!m || typeof m !== "object") continue;
    const keep = {};
    for (const k of Object.keys(m)) {
      if (!k.startsWith(prefix)) continue;
      const ch = Number(k.slice(prefix.length));
      const to = Number.isInteger(ch) ? map[ch] : null;
      if (to !== null && to !== undefined) keep[`${prefix}${to}`] = m[k];
      delete m[k];
    }
    Object.assign(m, keep);
  }
  const rec = p.textPast && p.textPast[id];
  if (rec && rec.c && typeof rec.c === "object") {
    const c = {};
    for (const ch of Object.keys(rec.c)) {
      const to = map[Number(ch)];
      if (to !== null && to !== undefined) c[to] = rec.c[ch];
    }
    if (Object.keys(c).length) rec.c = c; else delete rec.c;
  }
}

/* ---------------- putting two copies together ---------------- */

/* Two pasts (this device's and another's, or a backup file's): per text,
   the record of more runs, then the later last day, then a stable
   comparison, so the order the copies arrive in never matters. For
   sync/merge.js. */
export function mergeTextPast(a, b) {
  const x = obj(a), y = obj(b);
  const out = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    if (!isTextId(k)) continue;
    const r = obj(x[k]), s = obj(y[k]);
    const rOk = num(r.n) > 0, sOk = num(s.n) > 0;
    if (!rOk && !sOk) continue;
    if (!sOk) out[k] = r;
    else if (!rOk) out[k] = s;
    else out[k] = num(r.n) !== num(s.n) ? (num(r.n) > num(s.n) ? r : s)
      : num(r.d1) !== num(s.d1) ? (num(r.d1) > num(s.d1) ? r : s)
      : JSON.stringify(r) <= JSON.stringify(s) ? r : s;
  }
  return capPast(out);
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
