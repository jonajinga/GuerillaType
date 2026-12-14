/* Zen bests (release 520; the owner, December 14, 2026).

   Zen stays practice: it never sets a test's personal best and never
   reaches a board (engine/test-rules.js, noBestReason). It keeps bests
   of its own, apart, called zen bests, and "personal best" stays the
   word for tests alone:

     long    the longest zen run, in typing time: active time only
             (engine/active-time.js, as Stats counts it), so a run left
             open counts none of its idle time
     words   the most words in a zen run: its correct characters over
             five, the site's measure of a word (Stats' words typed)
     s5 s15 s30 s60
             the fastest zen run that reached at least 5, 15, 30 or 60
             minutes of typing time; nothing under 5 minutes holds one
     acc     the best accuracy in a zen run of 5 minutes or more
     cons    the steadiest zen run (consistency), 5 minutes or more

   Any zen run that is saved counts toward `long` and `words` (a zen run
   is saved once it has 20 keystrokes and 5 seconds); a flagged run
   counts toward none. A record is { v, id, at }: the value, and the run
   that set it, which Stats links to (/stats/?run=<id>). A higher value
   replaces a record; a tie stays with the earlier run, as the sync fold
   has it (sync/merge.js, maxByField on `v`).

   The profile keeps them as `zenBests`. A profile that has none yet
   takes them once from the zen runs it still lists (ensureZenBests;
   storage.js at load, and the recorder before a run joins the list).

   Pure: no DOM, no storage. scripts/check-zen-bests.mjs holds it. */

/* A run's exact speed, as util/speed-unit.js runWpm reads it: its net
   characters over its whole length where the record keeps them, else
   its stored speed. Written out here so this file imports nothing
   (storage.js loads it, and speed-unit.js loads the profiles). */
function runWpm(run) {
  const c = Number(run.nc), t = Number(run.ms);
  if (run.nc != null && run.nc !== "" && Number.isFinite(c) && c >= 0 && t > 0) return (c / 5) / (t / 60000);
  return Number(run.wpm) || 0;
}

export const ZEN_FLOOR_MS = 5 * 60 * 1000;
export const ZEN_SPEED_MINUTES = Object.freeze([5, 15, 30, 60]);

/* Every zen best, in the order Stats lists them and the card names
   them. `kind` says how its value reads. */
export const ZEN_BESTS = Object.freeze([
  { key: "long", label: "Longest zen run", kind: "time" },
  { key: "words", label: "Most words in a zen run", kind: "words" },
  ...ZEN_SPEED_MINUTES.map((m) => ({ key: `s${m}`, label: m === 60 ? "Fastest zen run of an hour or more" : `Fastest zen run of ${m} minutes or more`, kind: "speed", minutes: m })),
  { key: "acc", label: "Best zen accuracy", kind: "pct" },
  { key: "cons", label: "Steadiest zen run", kind: "pct" },
]);
export const ZEN_BEST_KEYS = Object.freeze(ZEN_BESTS.map((b) => b.key));

const num = (v) => (v === null || v === undefined || v === "" ? NaN : Number(v));
const round2 = (v) => Math.round(v * 100) / 100;

/* A run's typing time: its active time where the record keeps one
   (`am`, written when it differs from the whole length), else its
   length. */
export function zenTypedMs(run) {
  const am = num(run && run.am);
  if (Number.isFinite(am) && am >= 0) return am;
  const ms = num(run && run.ms);
  return Number.isFinite(ms) && ms > 0 ? ms : 0;
}

/* A run's words: correct characters over five, whole. */
export function zenWords(run) {
  const c = num(run && run.correctChars);
  return Number.isFinite(c) && c > 0 ? Math.floor(c / 5) : 0;
}

/* Does a saved run count toward the zen bests at all? */
export function isZenRun(run) {
  return !!run && typeof run === "object" && run.mode === "zen" && !run.suspect && typeof run.id === "string" && !!run.id && typeof run.at === "string" && !isNaN(Date.parse(run.at));
}

/* The values a run offers, by key: only those it qualifies for. */
export function zenValues(run) {
  const out = {};
  if (!isZenRun(run)) return out;
  const t = zenTypedMs(run);
  if (t > 0) out.long = Math.round(t);
  const w = zenWords(run);
  if (w > 0) out.words = w;
  if (t >= ZEN_FLOOR_MS) {
    const wpm = runWpm(run);
    if (Number.isFinite(wpm) && wpm > 0) for (const m of ZEN_SPEED_MINUTES) if (t >= m * 60000) out[`s${m}`] = round2(wpm);
    const acc = num(run.acc);
    if (Number.isFinite(acc) && acc >= 0) out.acc = acc;
    const cons = num(run.cons);
    if (Number.isFinite(cons) && cons >= 0) out.cons = cons;
  }
  return out;
}

/* The bests as stored, cleaned: known keys, records with a value. */
export function cleanZenBests(b) {
  const out = {};
  if (!b || typeof b !== "object" || Array.isArray(b)) return out;
  for (const k of ZEN_BEST_KEYS) {
    const r = b[k];
    if (r && typeof r === "object" && Number.isFinite(num(r.v))) out[k] = r;
  }
  return out;
}

/* One run against the bests, in place. Returns what it set, in
   ZEN_BESTS order: [{ key, v, prev }], `prev` null for a first. */
export function applyZenRun(bests, run) {
  const set = [];
  if (!bests || typeof bests !== "object") return set;
  const vals = zenValues(run);
  for (const k of ZEN_BEST_KEYS) {
    if (!(k in vals)) continue;
    const cur = bests[k];
    const prev = cur && Number.isFinite(num(cur.v)) ? num(cur.v) : null;
    if (prev === null || vals[k] > prev) {
      bests[k] = { v: vals[k], id: run.id, at: run.at };
      set.push({ key: k, v: vals[k], prev });
    }
  }
  return set;
}

/* The bests the runs kept hold, oldest run first, so a tie stays with
   the earlier run. */
export function zenBestsFromRuns(runs) {
  const list = (Array.isArray(runs) ? runs : []).filter(isZenRun).slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const out = {};
  for (const r of list) applyZenRun(out, r);
  return out;
}

/* Once for a profile that has none: from the zen runs it still lists.
   True when it wrote them. */
export function ensureZenBests(p) {
  if (!p || typeof p !== "object") return false;
  if (p.zenBests && typeof p.zenBests === "object" && !Array.isArray(p.zenBests)) return false;
  p.zenBests = zenBestsFromRuns(p.sessions);
  return true;
}

/* A typing time in words: "45 seconds", "42 minutes", "1 hour 5
   minutes". */
export function zenTimeText(ms) {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  if (s < 60) return `${s} ${s === 1 ? "second" : "seconds"}`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const hours = h ? `${h} ${h === 1 ? "hour" : "hours"}` : "";
  const mins = m || !h ? `${m} ${m === 1 ? "minute" : "minutes"}` : "";
  return [hours, mins].filter(Boolean).join(" ");
}

/* A best's value in words. `speed` is the page's own speed text (the
   person's unit and places, util/speed-unit.js), which every caller
   gives: a speed is never shown here in a unit of its own. */
export function zenValueText(key, v, speed) {
  const b = ZEN_BESTS.find((x) => x.key === key);
  if (!b) return "";
  if (b.kind === "time") return zenTimeText(v);
  if (b.kind === "words") return `${Math.round(v).toLocaleString("en-US")} ${Math.round(v) === 1 ? "word" : "words"}`;
  if (b.kind === "speed") return speed(v);
  return `${Math.floor(Number(v))}%`;
}

/* "Longest zen run: 42 minutes". */
export function zenBestLine(key, v, speed) {
  const b = ZEN_BESTS.find((x) => x.key === key);
  return b ? `${b.label}: ${zenValueText(key, v, speed)}` : "";
}
