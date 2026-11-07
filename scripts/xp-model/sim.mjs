/* A synthetic typist, for the prototype in model.mjs.

   No real profile export is kept in the repository, so the notes run the
   model on made-up histories whose truth is known: a typist whose time
   for each pair of keys comes from where the keys sit on the layout,
   scaled by a skill factor that the persona moves over time. Because
   the truth is known, the tables can show how close the model gets to
   it, how fast it follows a change and how far a bad run moves it.

   Seeded, so every number in notes/xp-model.md comes out the same on
   every machine. */

import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import * as M from "./model.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const site = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

export const { keyCellFor } = await site("src/assets/js/engine/layouts.js");
export const { consistency } = await site("src/assets/js/engine/metrics.js");
import { xpBreakdown, levelFor as oldLevelFor } from "./old-xp.mjs";
export { xpBreakdown, oldLevelFor };
export const { localDayIso } = await site("src/assets/js/util/format.js");

export const words = (id) => JSON.parse(readFileSync(resolve(ROOT, `src/data/words/${id}.json`), "utf8"));

/* mulberry32: a small seeded generator. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normal(r) {
  const u = Math.max(1e-12, r()), v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ------------------------------------------------------------------ */
/* The typist's true times. */

/* Base time and miss rate for a key at skill factor 1: home row fastest,
   the number row slowest, pinkies slower, punctuation a little slower
   than letters. A pair typed with one finger costs more; a pair that
   alternates hands costs less. */
export function truth(layout = "qwerty", { rightBias = 1 } = {}) {
  const cell = (c) => keyCellFor(c, layout);
  const base = (c) => {
    if (c === " ") return { ms: 120, err: 0.008 };
    const k = cell(c);
    if (!k) return { ms: 260, err: 0.05 };
    const pinky = k.finger === 1 || k.finger === 8;
    let ms = 150 * (1 + 0.18 * Math.abs(k.row - 2) + (pinky ? 0.2 : 0) + (k.row === 0 ? 0.35 : 0));
    if (!/\p{L}/u.test(c)) ms *= 1.25;
    const err = 0.012 * (1 + 0.6 * Math.abs(k.row - 2)) * (pinky ? 1.3 : 1);
    return { ms, err, finger: k.finger };
  };
  const cache = new Map();
  return (a, b, s, e, handS = 1) => {
    const key = (a || "") + b;
    let t = cache.get(key);
    if (!t) {
      const kb = base(b);
      let ms = kb.ms;
      if (a) {
        const ka = base(a);
        if (ka.finger && kb.finger && ka.finger === kb.finger && a !== b) ms *= 1.35;
        else if (ka.finger && kb.finger && (ka.finger <= 4) !== (kb.finger <= 4)) ms *= 0.88;
      }
      t = { ms, err: kb.err, right: kb.finger >= 5 && kb.finger <= 8 };
      cache.set(key, t);
    }
    /* rightBias < 1 means the right hand's skill factor moves further
       than the left's: used to show the breakdown sentences. */
    const hs = t.right ? Math.pow(s, rightBias) : s;
    return { ms: t.ms * hs * handS, err: Math.min(0.5, t.err * e) };
  };
}

/* The true effective speed of a typist on a reference, computed from the
   true times exactly: what the model is trying to measure. */
export function trueEffective(tr, ref, s, e, P = M.PARAMS) {
  let ms = 0, err = 0;
  for (const [ab, p] of ref.pairs) {
    const t = tr(ab[0], ab[1], s, e);
    ms += p * t.ms; err += p * t.err;
  }
  return 12000 / (ms * (1 + P.LAMBDA * err));
}

/* The skill factor that gives a target effective speed at miss factor e. */
export function factorFor(tr, ref, wpm, e) {
  return trueEffective(tr, ref, 1, e) / wpm;
}

/* ------------------------------------------------------------------ */
/* Texts. */

export function zipfPicker(list, r) {
  const cum = [];
  let t = 0;
  list.forEach((_, i) => { t += 1 / (i + 1); cum.push(t); });
  return () => {
    const x = r() * t;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < x) lo = mid + 1; else hi = mid; }
    return list[lo];
  };
}

/* One run of `seconds`, typed by the typist at factor s, miss factor e
   and a day factor `day` (ordinary days vary about 5%). Returns the run
   the model takes and the result the site's recorder would see. */
export function typeRun({ tr, pick, s, e, seconds, r, day = 1, dayErr = 1, extras = 0, at = 0 }) {
  const presses = [];
  let elapsed = 0, prev = null, correct = 0, total = 0;
  const perWord = [];
  let wordMs = 0, wordLen = 0;
  while (elapsed < seconds * 1000) {
    let w = pick();
    if (extras && r() < extras) w = r() < 0.5 ? w + (r() < 0.5 ? "," : ".") : String(Math.floor(r() * 9000) + 10);
    for (const ch of w + " ") {
      const t = tr(prev, ch, s, e * dayErr);
      const ms = prev == null ? NaN : t.ms * day * Math.exp(0.35 * normal(r) - 0.06125);
      const ok = r() >= t.err;
      presses.push({ prev, ch, ok, ms });
      if (Number.isFinite(ms)) { elapsed += ms; wordMs += ms; }
      total++; if (ok) correct++;
      wordLen++;
      prev = ch;
      if (elapsed >= seconds * 1000) break;
    }
    if (wordMs > 0 && wordLen > 1) perWord.push((wordLen / 5) / (wordMs / 60000));
    wordMs = 0; wordLen = 0;
  }
  const minutes = elapsed / 60000;
  return {
    keys: presses, seconds: elapsed / 1000, at,
    cons: consistency(perWord),
    wpm: (correct / 5) / minutes, accuracy: (correct / total) * 100, correctChars: correct,
  };
}

/* ------------------------------------------------------------------ */
/* Today's XP, run the way session-recorder.js runs it, for comparison:
   the real xpBreakdown from engine/xp.js, with the day bucket and the
   streak kept the way the recorder keeps them. */
export function oldXpLedger() {
  const p = { lifetime: { xp: 0, streakDays: 0, lastDay: null }, daily: {} };
  return {
    add(result, now) {
      const b = xpBreakdown(result, p, now);
      p.lifetime.xp += b.xp;
      const today = localDayIso(now);
      const d = p.daily[today] || (p.daily[today] = {});
      if (b.xp > 0) d.xp = (d.xp || 0) + b.xp;
      const y = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
      if (p.lifetime.lastDay !== today) p.lifetime.streakDays = p.lifetime.lastDay === y ? p.lifetime.streakDays + 1 : 1;
      p.lifetime.lastDay = today;
      return b.xp;
    },
    get xp() { return p.lifetime.xp; },
    get level() { return oldLevelFor(p.lifetime.xp).level; },
  };
}

/* ------------------------------------------------------------------ */
/* A persona: a plan of runs, played through the model and through
   today's XP. `plan(i)` gives run i its { wpm, e, day, dayErr, seconds,
   gapDays, text, extras }. Returns one row per run. */
export function play({ runs, plan, seed = 1, layout = "qwerty", list = "en-1k", runsPerDay = 4, P = M.PARAMS, rightBias = 1, every = 0, start = new Date(2026, 0, 5, 9, 0, 0) }) {
  const r = rng(seed);
  const tr = truth(layout, { rightBias });
  const listWords = words(list);
  const ref = M.buildReference(listWords);
  const honest = zipfPicker(listWords, r);
  let track = M.newTrack();
  const ledger = oldXpLedger();
  let dayIndex = 0, level = 0;
  const rows = [];
  let prevXp = null;
  for (let i = 0; i < runs; i++) {
    const p = plan(i);
    if (p.gapDays) dayIndex += p.gapDays;
    if (i > 0 && i % runsPerDay === 0) dayIndex++;
    const now = new Date(start.getFullYear(), start.getMonth(), start.getDate() + dayIndex, 9 + (i % runsPerDay), 0, 0);
    const s = factorFor(tr, ref, p.wpm, p.e);
    const pick = p.text ? (() => { const t = p.text; return () => t[Math.floor(r() * t.length)]; })() : honest;
    const run = typeRun({ tr, pick, s, e: p.e, seconds: p.seconds || 60, r, day: (p.day || 1) * Math.exp(0.05 * normal(r)), dayErr: p.dayErr || 1, extras: p.extras || 0, at: now.getTime() });
    if (p.flags) Object.assign(run, p.flags);
    const fed = M.feedRun(track, run, P);
    track = fed.track;
    const oldGain = ledger.add({ correctChars: run.correctChars, accuracy: run.accuracy, suspect: !!run.suspect }, now);
    const row = { i: i + 1, day: dayIndex + 1, trueWpm: trueEffective(tr, ref, s, p.e, P), runWpm: run.wpm, runAcc: run.accuracy, used: fed.used, w: fed.w, z: fed.z, oldGain, oldXp: ledger.xp, oldLevel: ledger.level, track };
    if (!every || (i + 1) % every === 0 || p.report || i === runs - 1) {
      const sk = M.skill(track, ref, listWords, P, { prevLevel: level });
      if (!sk.provisional) level = sk.level;
      Object.assign(row, { sk, xp: sk.xp, level: sk.level, gain: prevXp == null ? null : sk.xp - prevXp });
      prevXp = sk.xp;
    }
    rows.push(row);
  }
  return { rows, ref, listWords, tr, track };
}
