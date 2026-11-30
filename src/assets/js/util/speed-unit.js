/* Speed units (plans/parity.md, section 4, the owner's decision):
   Settings > While you type > Speed unit. Five units, wpm the default:

     wpm  words per minute       (a word is 5 characters)
     cpm  characters per minute  (wpm x 5)
     wps  words per second       (wpm / 60)
     cps  characters per second  (wpm x 5 / 60)
     wph  words per hour         (wpm x 60)

   Display only. Every run, best, goal and setting is kept in wpm, as it
   always was, and turned into the person's unit where it is shown, so a
   change of unit changes nothing recorded. The ready-made link-preview
   images and the run video stay in wpm, since they are made once and
   seen by anyone.

   Rounding. A speed in wpm is rounded to the tenth of a wpm the record
   keeps (session-recorder.js), then to a whole number: the results
   card's old shownWhole(), so the card, the live bar, history and stats
   always show one number for one run. Any other unit is converted from
   the value it is given, unrounded, and rounded once to the unit's own
   precision (release 241): whole numbers for cpm and wph (wph with a
   comma between the thousands, "3,600 wph"), one decimal for wps and
   cps. Before, it was converted from the tenth, so 271 characters in
   59.93 seconds (271.3 cpm) showed as 272. The card hands over the
   run's unrounded speed for this; history and stats have only the
   tenth the record keeps, so there a cpm figure can differ from the
   card's by one.

   The unit lives in profile.preferences.speedUnit, so it syncs like any
   setting. A copy is kept in localStorage under tt:speed-unit, for the
   inline script in base.njk that puts the unit on the page's own HTML
   before anything paints. */

import { getActive } from "../profiles.js";
import { belowPair } from "./number-look.js";

export const SPEED_UNITS = ["wpm", "cpm", "wps", "cps", "wph"];
export const DEFAULT_UNIT = "wpm";
export const UNIT_KEY = "tt:speed-unit";

/* Each unit's long name, for Settings, tips and screen readers. */
export const UNIT_NAMES = {
  wpm: "words per minute",
  cpm: "characters per minute",
  wps: "words per second",
  cps: "characters per second",
  wph: "words per hour",
};

const PER_WPM = { wpm: 1, cpm: 5, wps: 1 / 60, cps: 5 / 60, wph: 60 };
const DECIMALS = { wpm: 0, cpm: 0, wps: 1, cps: 1, wph: 0 };

/* Any stored value, read tolerantly: anything unknown is wpm. */
export const speedUnitOf = (v) => (SPEED_UNITS.indexOf(v) !== -1 ? v : DEFAULT_UNIT);

/* The unit of a profile, or of the active profile. Keeps the copy the
   first paint reads in step with it. */
export function speedUnit(profile) {
  let p = profile;
  if (!p) { try { p = getActive(); } catch { p = null; } }
  const u = speedUnitOf(p && p.preferences && p.preferences.speedUnit);
  if (!profile) rememberUnit(u);
  return u;
}

/* The copy in localStorage: written only when it changes, and removed
   for wpm, so a person who never chooses a unit stores nothing. */
export function rememberUnit(unit) {
  try {
    const u = speedUnitOf(unit);
    const had = localStorage.getItem(UNIT_KEY);
    if (u === DEFAULT_UNIT) { if (had != null) localStorage.removeItem(UNIT_KEY); }
    else if (had !== u) localStorage.setItem(UNIT_KEY, u);
  } catch {}
}

export const unitDecimals = (unit) => DECIMALS[speedUnitOf(unit)];

/* wpm into a unit, unrounded. */
export const toUnit = (wpm, unit) => (Number(wpm) || 0) * PER_WPM[speedUnitOf(unit)];
/* A value in a unit back into wpm, unrounded: for the inputs that take
   a speed (the pace cursor, the minimums). */
export const fromUnit = (v, unit) => (Number(v) || 0) / PER_WPM[speedUnitOf(unit)];

/* The number as shown, a Number. wpm: its tenth, then whole. Any other
   unit: converted from the value given, then rounded once to the unit's
   precision. The 1e6 step keeps 54.3 x 5 from landing a hair under
   271.5. */
export function speedNumber(wpm, unit) {
  const u = speedUnitOf(unit);
  const n = Number(wpm) || 0;
  const v = u === "wpm" ? Math.round(n * 10) / 10 : Math.round(n * PER_WPM[u] * 1e6) / 1e6;
  const k = Math.pow(10, DECIMALS[u]);
  return Math.round(v * k) / k;
}

const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* The number as text: "54", "272", "0.9", "4.5", "3,258". */
export function speedValue(wpm, unit) {
  const u = speedUnitOf(unit);
  const n = speedNumber(wpm, u);
  if (DECIMALS[u]) return n.toFixed(DECIMALS[u]);
  return u === "wph" ? group(String(n)) : String(n);
}

/* A saved run's speed, as the number to hand to speedValue in `unit`.
   A run saved since release 241 keeps its net characters (`nc`), raw
   characters (`rk`) and time (`ms`), so a unit other than wpm is
   worked out from those exactly, as the card does; wpm keeps the
   record's tenth, so history and the card agree. A run from before
   has only the tenth, and uses it. */
function exactFrom(chars, ms) {
  if (chars == null || chars === "") return null;
  const c = Number(chars), t = Number(ms);
  return Number.isFinite(c) && c >= 0 && t > 0 ? (c / 5) / (t / 60000) : null;
}
export function runWpm(run, unit) {
  if (!run) return 0;
  const x = speedUnitOf(unit) === "wpm" ? null : exactFrom(run.nc, run.ms);
  return x == null ? Number(run.wpm) || 0 : x;
}
export function runRaw(run, unit) {
  if (!run) return 0;
  const x = speedUnitOf(unit) === "wpm" ? null : exactFrom(run.rk, run.ms);
  return x == null ? Number(run.raw) || 0 : x;
}

/* The number and its unit: "54 wpm", "4.5 cps", "3,258 wph". */
export const speedText = (wpm, unit) => `${speedValue(wpm, unit)} ${speedUnitOf(unit)}`;

/* A speed to one more place than speedValue, where ties must show:
   the leaderboards (one decimal of wpm, as they always had). */
const PRECISE = { wpm: 1, cpm: 1, wps: 2, cps: 2, wph: 0 };
export function preciseValue(wpm, unit) {
  const u = speedUnitOf(unit);
  const k = Math.pow(10, PRECISE[u]);
  const n = Math.round(Math.round(toUnit(wpm, u) * 1e6) / 1e6 * k) / k;
  return u === "wph" ? group(String(n)) : n.toFixed(PRECISE[u]);
}
export const preciseText = (wpm, unit) => `${preciseValue(wpm, unit)} ${speedUnitOf(unit)}`;

/* A measured speed beside the speed where a rank begins (release 243):
   to the place preciseValue shows, but never rounded up, so 29.96 wpm
   reads 29.9 and never 30 beside "Scout begins at 30 wpm", where
   Scout has not begun. The steps are tenths or hundredths of the unit. */
const preciseK = (u) => Math.pow(10, PRECISE[u]);
const floorSteps = (wpm, u) => Math.floor(Math.round(toUnit(wpm, u) * preciseK(u) * 1e6) / 1e6 + 1e-9);
const nearSteps = (wpm, u) => Math.round(Math.round(toUnit(wpm, u) * preciseK(u) * 1e6) / 1e6);
const stepsText = (steps, u) => {
  const n = steps / preciseK(u);
  return u === "wph" ? group(String(n)) : n.toFixed(PRECISE[u]);
};
export function floorText(wpm, unit) {
  const u = speedUnitOf(unit);
  return `${stepsText(Math.max(0, floorSteps(wpm, u)), u)} ${u}`;
}
/* The speed where a rank begins: as speedText writes it when that is
   exact ("30 wpm", "0.5 wps"), else to the place floorText shows
   ("2.92 cps" for 35 wpm), so the two read side by side. */
export function thresholdText(wpm, unit) {
  const u = speedUnitOf(unit);
  const exact = Math.abs(speedNumber(wpm, u) - toUnit(wpm, u)) < 1e-9;
  return exact ? speedText(wpm, u) : `${stepsText(nearSteps(wpm, u), u)} ${u}`;
}
/* How far a measured speed is short of a threshold, from the two
   numbers as floorText and thresholdText show them, so the sentence
   adds up: at 29.6 wpm, 30 wpm is "0.4 wpm" to go. Empty once the
   speed has reached it. */
export function gapText(wpm, target, unit) {
  const u = speedUnitOf(unit);
  const gap = nearSteps(target, u) - floorSteps(wpm, u);
  return gap > 0 ? `${stepsText(gap, u)} ${u}` : "";
}
/* A speed as the account service stores it (release 250): a board entry
   keeps its wpm to the hundredth (workers/api/src/lb/routes.ts, round2),
   and the run's own sheet shows all of it, "83.84". Converted from that
   value before rounding (release 241): cpm and wph stay exact at two
   places and one; wps and cps, a sixtieth, keep three. */
const EXACT = { wpm: 2, cpm: 2, wps: 3, cps: 3, wph: 1 };
export function exactValue(wpm, unit) {
  const u = speedUnitOf(unit);
  const k = Math.pow(10, EXACT[u]);
  const n = Math.round(Math.round(toUnit(wpm, u) * 1e6) / 1e6 * k) / k;
  const s = n.toFixed(EXACT[u]);
  return u === "wph" ? s.replace(/^(\d+)/, (m) => group(m)) : s;
}
export const exactText = (wpm, unit) => `${exactValue(wpm, unit)} ${speedUnitOf(unit)}`;
/* A speed under a minimum or a goal, in the person's unit, so the
   sentence never contradicts itself: [value, limit] as text, each with
   the unit. The value is rounded down; where it would read the same as
   the limit it gets a decimal more ("49.6 wpm, under your 50 wpm
   minimum"). util/number-look.js belowPair does the arithmetic. */
export function speedBelow(wpm, limitWpm, unit) {
  const u = speedUnitOf(unit);
  const [v, l] = belowPair(toUnit(wpm, u), toUnit(limitWpm, u), DECIMALS[u]);
  const g = (t) => (u === "wph" ? t.replace(/^\d+/, (m) => group(m)) : t);
  return [`${g(v)} ${u}`, `${g(l)} ${u}`];
}

/* A number already in a unit (a chart's axis tick) as text. */
export function unitValueText(v, unit) {
  const u = speedUnitOf(unit);
  const n = Number(v) || 0;
  if (DECIMALS[u]) return (Math.round(n * 10) / 10).toFixed(DECIMALS[u]);
  return u === "wph" ? group(String(Math.round(n))) : String(Math.round(n));
}

/* A sentence written in wpm, in another unit: every "50 wpm", "90+ wpm"
   or "250 wpm" becomes "250 cpm", "1.5+ wps", and so on. For text kept
   in wpm in the code, such as an achievement's description or a
   challenge's goal. */
export function inUnit(text, unit) {
  const u = speedUnitOf(unit);
  const s = String(text == null ? "" : text);
  if (u === DEFAULT_UNIT) return s;
  return s.replace(/(\d[\d,]*(?:\.\d+)?)(\+?) wpm\b/g, (m, n, plus) => `${speedValue(Number(n.replace(/,/g, "")), u)}${plus} ${u}`);
}

/* How a unit is measured, for the tip on a speed. */
export function unitTip(unit) {
  const u = speedUnitOf(unit);
  if (u === "wpm") return "Your speed: correct characters, divided by 5, per minute. Five characters count as a word, the usual measure of typing speed.";
  if (u === "cpm") return "Your speed: correct characters per minute.";
  if (u === "cps") return "Your speed: correct characters per second.";
  if (u === "wps") return "Your speed: correct characters, divided by 5, per second. Five characters count as a word.";
  return "Your speed: correct characters, divided by 5, per hour. Five characters count as a word.";
}

/* The room a readout keeps for its widest number (data-reserve in
   test-bar.css): three digits of wpm is the most anyone types. */
export const RESERVE = { wpm: "000", cpm: "0000", wps: "0.0", cps: "00.0", wph: "00,000" };
export const unitReserve = (unit) => RESERVE[speedUnitOf(unit)];

/* The value a number input shows for a speed kept in wpm (no commas,
   which a number input cannot take), and its bounds and step in the
   unit, from bounds in wpm. */
export const inputValue = (wpm, unit) => String(speedNumber(wpm, unit));
export function setSpeedInput(el, unit, minWpm, maxWpm) {
  if (!el) return;
  const u = speedUnitOf(unit);
  el.min = String(speedNumber(minWpm, u));
  el.max = String(speedNumber(maxWpm, u));
  el.step = DECIMALS[u] ? "0.1" : "1";
  el.inputMode = DECIMALS[u] ? "decimal" : "numeric";
}
/* What a speed input holds, in wpm, to the tenth the records keep. */
export const inputWpm = (v, unit) => Math.round(fromUnit(v, unit) * 10) / 10;

/* Put the unit on the page's own markup, which is written in wpm:
     [data-speed-unit]      the unit alone ("cpm")
     [data-speed-wpm="40"]  a speed: "200 cpm", or "200" with data-speed-bare
     [data-speed-reserve]   a readout's room (data-reserve) for its widest number
     [data-speed-reserve-text]  the same room, as text
   The inline script in base.njk does the same before the first
   paint, from tt:speed-unit; this is for a change of unit
   while the page is open, and for markup a script adds. */
export function fillUnitLabels(root, unit) {
  const u = speedUnitOf(unit || speedUnit());
  const r = root || (typeof document !== "undefined" ? document : null);
  if (!r) return;
  r.querySelectorAll("[data-speed-unit]").forEach((el) => {
    if (el.textContent !== u) el.textContent = u;
  });
  r.querySelectorAll("[data-speed-wpm]").forEach((el) => {
    const w = Number(el.getAttribute("data-speed-wpm"));
    const t = el.hasAttribute("data-speed-bare") ? speedValue(w, u) : speedText(w, u);
    if (el.textContent !== t) el.textContent = t;
  });
  r.querySelectorAll("[data-speed-reserve]").forEach((el) => el.setAttribute("data-reserve", unitReserve(u)));
  r.querySelectorAll("[data-speed-reserve-text]").forEach((el) => { el.textContent = unitReserve(u); });
}
