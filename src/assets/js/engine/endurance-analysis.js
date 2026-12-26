/* Reading a long run (plans/endurance.md, sections 3 and 4; release 33,
   plans/boards.md, E1 to E9). Pure: numbers in, numbers out, so the
   gate checks them against runs worked by hand
   (scripts/check-endurance.mjs).

   FATIGUE   How much speed fell from the first quarter of the run's
             minutes to the last, as a share of the first. A rise is a
             second wind. Needs four minutes.
   STEADIEST The longest run of minutes within 5% of the run's average.
   BARS      One bar a minute up to an hour, then 5, 15, 30 or 60
             minutes a bar, so a run of a day still has at most 60 (E5).
   KEYS      Each key's time (the gap before it was pressed) in the
             first minutes of the run against the last, up to ten
             minutes each: the five keys that slowed most (E4). A gap
             over two seconds is a hesitation or a break, not the key's
             time, and is left out. Only the first and the last ten
             minutes are held while the run goes, so a day's run stays
             light.
   KEPT      With the run (E6): its minutes, grouped 5 or 15 to a split
             past 240 of them, and the tired keys, about 100
             characters (engine/session-recorder.js, `sp` and `en`).
   CURVE     The best average speed held for 1, 5, 10, 20, 30, and 60
             minutes (E8), from any counted run (E9): a timed test of
             that length, or the best stretch of a long run's minutes. */

export const CURVE_MINUTES = [1, 5, 10, 20, 30, 60];
export const BAR_WIDTHS = [1, 5, 15, 30, 60];
export const MAX_BARS = 60;
export const KEEP_SPLITS = 240;
export const KEY_WINDOW = 10;
export const KEY_GAP_MS = 2000;
export const KEY_MIN_PRESSES = 5;
export const TIRED_KEYS = 5;
export const STEADY_BAND = 0.05;

const num = (x) => Number(x) || 0;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const r1 = (x) => Math.round(x * 10) / 10;
const wOf = (s) => (Array.isArray(s) ? num(s[0]) : num(s && s.wpm));
const aOf = (s) => (Array.isArray(s) ? num(s[1]) : num(s && s.acc));

/* A stored run's minutes: { splits: [{ wpm, acc }], spm } where spm is
   the minutes each split holds (1 unless the run passed 240 minutes). */
export function readSplits(entry) {
  const sp = entry && Array.isArray(entry.sp) ? entry.sp : [];
  const k = entry && entry.en && [1, 5, 15].includes(Number(entry.en.spm)) ? Number(entry.en.spm) : 1;
  return { splits: sp.map((s) => ({ wpm: wOf(s), acc: aOf(s) })), spm: k };
}

/* The minutes as kept: one split a minute, or 5 or 15 to a split when
   there are more than 240 (a day's run is 1,440). Every minute is
   passed in, so a run of more than four hours keeps its later minutes,
   five or fifteen to a split. `partial`: the last minute given was only
   part of one. `partial` in the answer: the last split kept holds less
   than its minutes, either that part minute or a short last group. */
export function packSplits(splits, { partial = false } = {}) {
  const list = Array.isArray(splits) ? splits : [];
  const spm = [1, 5, 15].find((k) => Math.ceil(list.length / k) <= KEEP_SPLITS) || 15;
  const out = [];
  let short = false;
  for (let i = 0; i < list.length && out.length < KEEP_SPLITS; i += spm) {
    const g = list.slice(i, i + spm);
    out.push([r1(mean(g.map(wOf))), r1(mean(g.map(aOf)))]);
    short = g.length < spm || (partial && i + spm >= list.length);
  }
  return { sp: out, spm, partial: out.length > 0 && short };
}

/* A stored run's whole splits for the best stretches: the last one is
   left out when it holds less than its minutes (`en.pl`, release 242),
   so 35 seconds never stand for a minute. */
function wholeSplits(entry) {
  const r = readSplits(entry);
  const pl = !!(entry && entry.en && Number(entry.en.pl) === 1);
  return { ...r, splits: pl ? r.splits.slice(0, -1) : r.splits };
}

/* Second half faster than the first: a negative split. */
export function negativeSplit(splits) {
  if (!Array.isArray(splits) || splits.length < 2) return false;
  const h = Math.floor(splits.length / 2);
  const avg = (a) => mean(a.map(wOf));
  return avg(splits.slice(splits.length - h)) > avg(splits.slice(0, h));
}

/* { first, last, pct }: pct above 0 when speed fell, below 0 when it
   rose. Null under four splits, or with no speed at the start. A run
   under 10 minutes leaves out a last minute it did not fill (the
   owner's answer of 14 November 2026): in so short a run one part
   minute would swing the last quarter. `typedMs` is the run's typing
   time, `minuteMs` the length of a minute (shorter in the gate). */
export const PART_MINUTE_UNDER = 10;
export function fatigueOf(splits, typedMs = 0, minuteMs = 60000) {
  let list = Array.isArray(splits) ? splits : [];
  const ms = num(typedMs);
  if (ms > 0 && ms < PART_MINUTE_UNDER * minuteMs && list.length > Math.floor(ms / minuteMs)) list = list.slice(0, -1);
  if (list.length < 4) return null;
  const q = Math.floor(list.length / 4);
  const first = mean(list.slice(0, q).map(wOf));
  const last = mean(list.slice(list.length - q).map(wOf));
  if (!(first > 0)) return null;
  return { first, last, pct: Math.round(((first - last) / first) * 100) };
}

/* The figure and its line (E2, E3): "Fatigue", "6%", "Speed fell 6%,
   from 74 to 68 wpm." `val` gives a speed's number in the person's
   unit, `text` the number and the unit. */
export function fatigueWords(f, val, text) {
  if (!f) return null;
  const a = val(f.first), b = text(f.last);
  if (f.pct > 0) return { label: "Fatigue", value: `${f.pct}%`, line: `Speed fell ${f.pct}%, from ${a} to ${b}.` };
  if (f.pct < 0) return { label: "Second wind", value: `${-f.pct}%`, line: `Speed rose ${-f.pct}%, from ${a} to ${b}.` };
  return { label: "Fatigue", value: "0%", line: `Speed held at ${b}.` };
}

/* { from, to, minutes }, minutes counted from 1. Null under two splits. */
export function steadiestOf(splits, spm = 1) {
  const list = Array.isArray(splits) ? splits : [];
  if (list.length < 2) return null;
  const avg = mean(list.map(wOf));
  if (!(avg > 0)) return null;
  let best = null, start = -1;
  for (let i = 0; i <= list.length; i++) {
    const ok = i < list.length && Math.abs(wOf(list[i]) - avg) <= avg * STEADY_BAND;
    if (ok && start < 0) start = i;
    if (!ok && start >= 0) {
      if (!best || i - start > best.n) best = { i: start, n: i - start };
      start = -1;
    }
  }
  if (!best) return null;
  return { from: best.i * spm + 1, to: (best.i + best.n) * spm, minutes: best.n * spm };
}

/* The bars of E5: { width, bars: [{ wpm, from, to }] }, minutes from 1. */
export function barsOf(splits, spm = 1) {
  const list = Array.isArray(splits) ? splits : [];
  const minutes = list.length * spm;
  const width = BAR_WIDTHS.find((w) => w >= spm && w % spm === 0 && Math.ceil(minutes / w) <= MAX_BARS) || 60;
  const per = width / spm;
  const bars = [];
  for (let i = 0; i < list.length; i += per) {
    const g = list.slice(i, i + per);
    bars.push({ wpm: mean(g.map(wOf)), acc: mean(g.map(aOf)), from: i * spm + 1, to: Math.min(minutes, (i + per) * spm) });
  }
  return { width, bars };
}

/* ── The keys that tired first ─────────────────────────────────────── */

/* The clock that walks the keystroke log as the run goes: `pos` is the
   typing time so far, `min` each minute's keys, { minute: { key: [ms,
   presses] } }, holding only the first ten minutes and the last ten. */
export const keyClock = (from) => ({ pos: num(from && from.pos), min: from && from.min && typeof from.min === "object" ? { ...from.min } : {} });

/* Reads log entries [key, ms since the one before] from `start`, and
   returns where it stopped. */
export function feedKeys(clock, log, start, minuteMs) {
  const list = Array.isArray(log) ? log : [];
  let i = Math.max(0, start | 0);
  for (; i < list.length; i++) {
    const e = list[i];
    if (!Array.isArray(e)) continue;
    const d = num(e[1]);
    clock.pos += d;
    const op = e[0];
    if (typeof op !== "string" || op.length !== 1 || op.charCodeAt(0) <= 32) continue;
    if (!(d > 0) || d > KEY_GAP_MS) continue;
    const m = Math.floor(clock.pos / minuteMs);
    const ch = op.toLowerCase();
    const row = clock.min[m] || (clock.min[m] = {});
    const c = row[ch] || (row[ch] = [0, 0]);
    c[0] += d;
    c[1] += 1;
  }
  /* Only the first ten minutes and the last ten are ever read (eleven
     at the end: the minute going on may be too short to count). */
  const now = Math.floor(clock.pos / minuteMs);
  for (const k of Object.keys(clock.min)) { const m = Number(k); if (m >= KEY_WINDOW && m < now - KEY_WINDOW) delete clock.min[k]; }
  return i;
}

/* { w, keys: [[key, early ms, late ms]] }: `w` minutes at each end, half
   the run's minutes at most, so the two never overlap; the five keys
   whose time grew most, each pressed five times or more at each end. */
export function tiredKeys(clock, minutes) {
  const n = Math.max(0, minutes | 0);
  const w = Math.min(KEY_WINDOW, Math.floor(n / 2));
  if (!clock || w < 1) return null;
  const sum = (from, to) => {
    const t = {};
    for (let m = from; m < to; m++) {
      const row = clock.min[m];
      if (!row) continue;
      for (const [ch, c] of Object.entries(row)) { const x = t[ch] || (t[ch] = [0, 0]); x[0] += num(c[0]); x[1] += num(c[1]); }
    }
    return t;
  };
  const early = sum(0, w), late = sum(n - w, n);
  const keys = [];
  for (const [ch, e] of Object.entries(early)) {
    const l = late[ch];
    if (!l || e[1] < KEY_MIN_PRESSES || l[1] < KEY_MIN_PRESSES) continue;
    const a = e[0] / e[1], b = l[0] / l[1];
    if (b > a) keys.push([ch, Math.round(a), Math.round(b), b / a]);
  }
  keys.sort((x, y) => y[3] - x[3] || (x[0] < y[0] ? -1 : 1));
  return { w, keys: keys.slice(0, TIRED_KEYS).map((k) => k.slice(0, 3)) };
}

/* A kept key row, checked: [key, early ms, late ms]. */
export function keptKeys(en) {
  const list = en && Array.isArray(en.tk) ? en.tk : [];
  return list.filter((k) => Array.isArray(k) && typeof k[0] === "string" && k[0].length >= 1 && k[0].length <= 2 && num(k[1]) > 0 && num(k[2]) > 0).slice(0, TIRED_KEYS);
}
export const slowedBy = (k) => Math.round(((num(k[2]) - num(k[1])) / num(k[1])) * 100);

/* ── The speed-duration curve ──────────────────────────────────────── */

const SKIP = new Set(["repeat", "link", "ranked", "modified", "practice"]);
/* A long run's minutes count, breaks and an early end included (the
   owner's decision of 13 November 2026); never a flagged run, one with
   modifiers, or a repeat. */
const longCounts = (s) => !s.suspect && !s.mods && !SKIP.has(s.noBest) && Array.isArray(s.sp) && s.sp.length > 0;
/* A timed test of one of the six lengths that counted for a best. */
const testCounts = (s) => !s.suspect && !s.mods && s.mode === "time" && typeof s.rule === "string" && !s.noBest && !(Array.isArray(s.sp) && s.sp.length);

/* Each length's best: [{ minutes, wpm, at, id, long }], wpm null when
   none. `from` is the first moment counted (a time), or -Infinity. */
export function speedByLength(sessions, from = -Infinity) {
  const best = CURVE_MINUTES.map((m) => ({ minutes: m, wpm: null, at: null, id: null, long: false }));
  const put = (i, wpm, s, long) => {
    const b = best[i];
    const t = Date.parse(s.at) || 0;
    if (b.wpm == null || wpm > b.wpm || (wpm === b.wpm && t < (Date.parse(b.at) || 0))) Object.assign(b, { wpm, at: s.at, id: s.id || null, long });
  };
  for (const s of Array.isArray(sessions) ? sessions : []) {
    if (!s || !s.at || !((Date.parse(s.at) || 0) >= from)) continue;
    if (testCounts(s)) {
      const i = CURVE_MINUTES.indexOf(num(s.duration) / 60);
      if (i >= 0 && num(s.wpm) > 0) put(i, num(s.wpm), s, false);
    } else if (longCounts(s)) {
      const { splits, spm } = wholeSplits(s);
      const w = splits.map(wOf);
      CURVE_MINUTES.forEach((m, i) => {
        if (m % spm) return;
        const k = m / spm;
        if (k > w.length) return;
        let run = 0;
        for (let j = 0; j < k; j++) run += w[j];
        let top = run;
        for (let j = k; j < w.length; j++) { run += w[j] - w[j - k]; if (run > top) top = run; }
        if (top > 0) put(i, r1(top / k), s, true);
      });
    }
  }
  return best;
}

/* The long runs, newest first. */
export function longRuns(sessions, from = -Infinity) {
  return (Array.isArray(sessions) ? sessions : []).filter((s) => s && Array.isArray(s.sp) && s.sp.length && (Date.parse(s.at) || 0) >= from)
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
}

/* "1 minute", "5 minutes", "1 hour". */
export const minutesName = (m) => (m === 60 ? "1 hour" : `${m} ${m === 1 ? "minute" : "minutes"}`);

/* The Stats row's figure: the longest length with a best. */
export function curvePreview(points, text) {
  const p = [...(points || [])].reverse().find((x) => x.wpm != null);
  if (!p) return "";
  const name = p.minutes === 60 ? "hour" : p.minutes === 1 ? "minute" : `${p.minutes} minutes`;
  return `Best ${name}: ${text(p.wpm)}`;
}
