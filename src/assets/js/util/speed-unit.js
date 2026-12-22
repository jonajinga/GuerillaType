/* Speed units (plans/options.md, section 4, the owner's decision):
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

   Rounding (release 257, the owner, December 1, 2026: "Show exact
   speeds to two decimal places"). Every speed shown to a person takes
   the exact value, converts it to the person's unit, and rounds once,
   in speedFigure below and nowhere else: to two decimal places
   ("39.47 wpm", "197.35 cpm", "0.66 wps", "2,368.20 wph"), or, with
   Settings > After a run > Show decimals off, to a whole number, rounded
   once from the same exact value. Before, a speed was rounded to the
   tenth the record keeps and then again to a whole number, so 39.47 wpm
   showed as 40. A run saved since release 241 keeps its characters and
   time (nc, rk, ms), so history and stats show it exactly too; an older
   run has only its tenth, and shows that to two places, "39.40".
   check-speed-units scans the source so no speed is rounded by hand.

   The unit lives in profile.preferences.speedUnit, so it syncs like any
   setting. A copy is kept in localStorage under tt:speed-unit, for the
   inline script in base.njk that puts the unit on the page's own HTML
   before anything paints. */

import { getActive } from "../profiles.js";
import { belowPair, showDecimals } from "./number-look.js";
import { speedFigure, speedFigureDown } from "./speed-figure.js";

export const SPEED_UNITS = ["wpm", "cpm", "wps", "cps", "wph"];
export const DEFAULT_UNIT = "wpm";
export const UNIT_KEY = "tt:speed-unit";
/* A copy of Show decimals for the first paint (base.njk), kept only
   when it is off: "1". On, the default, stores nothing. */
export const WHOLE_KEY = "tt:speed-whole";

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
  if (!profile) { rememberUnit(u); rememberPlaces(speedPlacesOf(p && p.preferences)); }
  return u;
}

/* The places a speed is shown to: 2, or 0 with Show decimals off
   (util/number-look.js showDecimals, on by default). */
export const speedPlacesOf = (prefs) => (showDecimals(prefs) ? 2 : 0);
let placesNow = null;
/* The places for a profile, or for the active profile: read from the
   profile when one is given, else from the last read of the active
   profile in this page (speedUnit() keeps it), else from the copy the
   first paint reads. */
export function speedPlaces(profile) {
  if (profile) return speedPlacesOf(profile.preferences);
  if (placesNow != null) return placesNow;
  try { return localStorage.getItem(WHOLE_KEY) === "1" ? 0 : 2; } catch { return 2; }
}
/* Keep this page's places and the first paint's copy in step with the
   setting: called by speedUnit(), which every save of the profiles
   (profiles.js, gt:profiles-saved) calls again below. */
export function rememberPlaces(places) {
  placesNow = places === 0 ? 0 : 2;
  try {
    const had = localStorage.getItem(WHOLE_KEY);
    if (placesNow === 2) { if (had != null) localStorage.removeItem(WHOLE_KEY); }
    else if (had !== "1") localStorage.setItem(WHOLE_KEY, "1");
  } catch {}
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

/* The decimals a speed INPUT takes in a unit (the pace cursor, the
   minimums): a tenth for wps and cps, whole otherwise. Inputs only;
   a speed shown is speedFigure's. */
const INPUT_DECIMALS = { wpm: 0, cpm: 0, wps: 1, cps: 1, wph: 0 };
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("gt:profiles-saved", () => { placesNow = null; try { speedUnit(); } catch {} });
}

export const unitDecimals = (unit) => INPUT_DECIMALS[speedUnitOf(unit)];

/* wpm into a unit, unrounded. */
export const toUnit = (wpm, unit) => (Number(wpm) || 0) * PER_WPM[speedUnitOf(unit)];
/* A value in a unit back into wpm, unrounded: for the inputs that take
   a speed (the pace cursor, the minimums). */
export const fromUnit = (v, unit) => (Number(v) || 0) / PER_WPM[speedUnitOf(unit)];

/* The one rounding of a speed shown (release 257) lives in
   util/speed-figure.js, which has no imports, so the worker's shared
   files and lib/og can use it too. */
export { speedFigure, speedFigureDown };
const plain = (t) => Number(String(t).replace(/,/g, ""));

/* The number as shown, a Number: the exact speed in the unit, rounded
   once to the person's places. */
export function speedNumber(wpm, unit, places = speedPlaces()) {
  return plain(speedFigure(toUnit(wpm, unit), places));
}

/* The number as text: "54.30", "271.50", "0.91", "4.53", "3,258.00";
   whole with Show decimals off: "54", "272", "1", "5", "3,258". */
export const speedValue = (wpm, unit, places = speedPlaces()) => speedFigure(toUnit(wpm, unit), places);

/* A saved run's speed in wpm, exact where the run allows. A run saved
   since release 241 keeps its net characters (`nc`), raw characters
   (`rk`) and time (`ms`), so its speed is worked out from those
   exactly, as the card does; a run from before has only the tenth, and
   uses it ("39.40"). The unit is no longer needed and is ignored. */
function exactFrom(chars, ms) {
  if (chars == null || chars === "") return null;
  const c = Number(chars), t = Number(ms);
  return Number.isFinite(c) && c >= 0 && t > 0 ? (c / 5) / (t / 60000) : null;
}
export function runWpm(run) {
  if (!run) return 0;
  const x = exactFrom(run.nc, run.ms);
  return x == null ? Number(run.wpm) || 0 : x;
}
export function runRaw(run) {
  if (!run) return 0;
  const x = exactFrom(run.rk, run.ms);
  return x == null ? Number(run.raw) || 0 : x;
}

/* The number and its unit: "54.30 wpm", "4.53 cps", "3,258.00 wph". */
export const speedText = (wpm, unit, places = speedPlaces()) => `${speedValue(wpm, unit, places)} ${speedUnitOf(unit)}`;

/* A speed a rule sets, not a speed measured: a rank's start, a goal, a
   minimum, a speed written in a sentence. Rounded once to two places
   by speedFigure, with the zeros after the point left off, so 30 wpm
   reads "30 wpm", 90 wpm in wps "1.5 wps" and 35 wpm in cps
   "2.92 cps". */
export function ruleValue(wpm, unit) {
  const t = speedFigure(toUnit(wpm, unit), 2);
  return t.replace(/\.?0+$/, "");
}
export const ruleText = (wpm, unit) => `${ruleValue(wpm, unit)} ${speedUnitOf(unit)}`;

/* A measured speed beside the speed where a rank begins (release 243):
   to the person's places, but never rounded up, so 29.996 wpm reads
   29.99 and never 30.00 beside "Scout begins at 30 wpm", where Scout
   has not begun. */
export const floorValue = (wpm, unit, places = speedPlaces()) => speedFigureDown(Math.max(0, toUnit(wpm, unit)), places);
export const floorText = (wpm, unit, places = speedPlaces()) => `${floorValue(wpm, unit, places)} ${speedUnitOf(unit)}`;
/* The speed where a rank begins, as a rule's speed (ruleText). */
export const thresholdText = (wpm, unit) => ruleText(wpm, unit);
/* How far a measured speed is short of a threshold, from the two
   numbers as floorText and thresholdText show them, so the sentence
   adds up: at 29.6 wpm, 30 wpm is "0.40 wpm" to go. Empty once the
   speed has reached it. */
export function gapText(wpm, target, unit, places = speedPlaces()) {
  const u = speedUnitOf(unit);
  const t = ruleValue(target, u);
  const q = Math.max(places, (t.split(".")[1] || "").length);
  const shown = plain(speedFigureDown(Math.max(0, toUnit(wpm, u)), places));
  const gap = speedFigure(plain(t) - shown, q);
  return plain(gap) > 0 ? `${gap} ${u}` : "";
}
/* A speed under a minimum or a goal, in the person's unit, so the
   sentence never contradicts itself: [value, limit] as text, each with
   the unit. The value is rounded down; where it would read the same as
   the limit it gets a decimal more ("49.996 wpm, under your 50 wpm
   minimum", "0.832 wps, under 0.833 wps"). util/number-look.js belowPair does the arithmetic. */
export function speedBelow(wpm, limitWpm, unit, places = speedPlaces()) {
  const u = speedUnitOf(unit);
  const [v, l] = belowPair(toUnit(wpm, u), toUnit(limitWpm, u), places);
  /* Each as belowPair writes it, with commas, and the limit, a rule's
     speed, with no zeros after the point ("50 wpm", "0.833 wps"). */
  const g = (t) => speedFigure(plain(t), (String(t).split(".")[1] || "").length);
  return [`${g(v)} ${u}`, `${g(l).replace(/\.0+$|(\.\d*?)0+$/, "$1")} ${u}`];
}

/* A number already in a unit as text: a chart's axis tick, or a point
   of a chart. Rounded once, as any speed is. */
export const unitValueText = (v, unit, places = speedPlaces()) => speedFigure(v, places);
/* An axis tick, a mark on a chart's scale rather than a speed anyone
   typed: whole from 10 up, else the places it needs ("0.25"). */
export const tickText = (v) => (Math.abs(Number(v) || 0) >= 10 ? speedFigure(v, 0) : speedFigure(v, 2).replace(/\.?0+$/, ""));

/* A sentence written in wpm, in another unit: every "50 wpm", "90+ wpm"
   or "250 wpm" becomes "250 cpm", "1.5+ wps", and so on. For text kept
   in wpm in the code, such as an achievement's description or a
   challenge's goal. */
export function inUnit(text, unit) {
  const u = speedUnitOf(unit);
  const s = String(text == null ? "" : text);
  if (u === DEFAULT_UNIT) return s;
  return s.replace(/(\d[\d,]*(?:\.\d+)?)(\+?) wpm\b/g, (m, n, plus) => `${ruleValue(Number(n.replace(/,/g, "")), u)}${plus} ${u}`);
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
   test-bar.css): three digits of wpm is the most anyone types, with
   the two places a speed shows, or none with Show decimals off. */
export const RESERVE = { wpm: "000", cpm: "0,000", wps: "0", cps: "00", wph: "00,000" };
export const unitReserve = (unit, places = speedPlaces()) => RESERVE[speedUnitOf(unit)] + (places ? ".00" : "");

/* The value a number input shows for a speed kept in wpm (no commas,
   which a number input cannot take), and its bounds and step in the
   unit, from bounds in wpm: to the input's own decimals. */
const inputNumber = (wpm, u) => plain(speedFigure(toUnit(wpm, u), INPUT_DECIMALS[u]));
export const inputValue = (wpm, unit) => String(inputNumber(wpm, speedUnitOf(unit)));
export function setSpeedInput(el, unit, minWpm, maxWpm) {
  if (!el) return;
  const u = speedUnitOf(unit);
  el.min = String(inputNumber(minWpm, u));
  el.max = String(inputNumber(maxWpm, u));
  el.step = INPUT_DECIMALS[u] ? "0.1" : "1";
  el.inputMode = INPUT_DECIMALS[u] ? "decimal" : "numeric";
}
/* What a speed input holds, in wpm, to the tenth the records keep. */
export const inputWpm = (v, unit) => Math.round(fromUnit(v, unit) * 10) / 10;

/* Put the unit on the page's own markup, which is written in wpm:
     [data-speed-unit]      the unit alone ("cpm")
     [data-speed-wpm="40"]  a rule's speed (ruleText): "200 cpm", or "200" with data-speed-bare
     [data-speed-reserve]   a readout's room (data-reserve) for its widest number
     [data-speed-reserve-text]  the same room, as text
   The inline script in base.njk does the same before the first
   paint, from tt:speed-unit and tt:speed-whole; this is for a change of unit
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
    const t = el.hasAttribute("data-speed-bare") ? ruleValue(w, u) : ruleText(w, u);
    if (el.textContent !== t) el.textContent = t;
  });
  r.querySelectorAll("[data-speed-reserve]").forEach((el) => el.setAttribute("data-reserve", unitReserve(u)));
  r.querySelectorAll("[data-speed-reserve-text]").forEach((el) => { el.textContent = unitReserve(u); });
}
