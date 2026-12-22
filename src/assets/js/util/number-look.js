/* How the numbers look (plans/options.md, section 12, item 9: the look
   extras the owner decided on 2 November 2026).

   - The timer and the live numbers above the text, while a run is
     going: their color (the theme's accent, text or faint color) and
     how strongly they show (100, 75, 50 or 25 percent). Read by the
     practice page (practice-boot.js applies them on <body>), by Settings
     and Quick settings, and by the first paint (tt:first-test lc and lo,
     util/text-look.js firstPaintLook, read back by the inline script in
     partials/practice/live-stats.njk).
   - Show decimals: every speed to two decimal places, and the results
     card's accuracy and consistency to one; or whole numbers. On by
     default since release 257.
   - The speed charts on the card and on the stats page: from zero, or
     fitted to the numbers they draw.

   Every one is display only. None changes what is measured, recorded or
   shared. Unknown values (an old backup, a hand-edited file) read as the
   defaults: the accent at full strength, decimals shown, and charts
   from zero.

   The strength has one more part. While a run goes, the quiet screen
   (pages/practice.css, release "family H") shows the timer and the live
   numbers at three quarters strength, but only for a person who has never chosen
   a strength: a strength the person chose always applies, 100% included.
   liveFadeChosen (profiles.js, set by updateActive whenever liveFade
   changes) says which; a strength under 100 stored before it existed
   was chosen too. */

export const LIVE_COLORS = ["accent", "text", "faint"];
export const LIVE_FADES = [100, 75, 50, 25];

export function liveLook(prefs) {
  const p = prefs || {};
  const color = LIVE_COLORS.includes(p.liveColor) ? p.liveColor : "accent";
  const n = Number(p.liveFade);
  const fade = LIVE_FADES.includes(n) ? n : 100;
  const chosen = p.liveFadeChosen === true || fade !== 100;
  return { color, fade, chosen };
}

/* On <body>: data-live-color for text or faint, data-live-fade for a
   strength the person chose, 100 included (components/live-stats.css),
   which also turns off the quieter strength while typing. Never
   chosen, neither is set, and the quiet screen applies. */
export function applyLiveLook(el, look) {
  if (!el) return;
  if (look.color === "accent") el.removeAttribute("data-live-color");
  else el.setAttribute("data-live-color", look.color);
  if (!look.chosen) el.removeAttribute("data-live-fade");
  else el.setAttribute("data-live-fade", String(look.fade));
}

/* What the first paint needs: lc, the color when it is not the accent;
   lo, the strength when the person chose one (100 included). */
export function firstPaintLive(prefs) {
  const l = liveLook(prefs);
  const out = {};
  if (l.color !== "accent") out.lc = l.color;
  if (l.chosen) out.lo = l.fade;
  return out;
}

/* ---- the results card ---- */

/* Show decimals: on unless turned off (release 257; profiles.js
   ON_BY_DEFAULT). On, every speed shows two decimal places and the
   card's accuracy and consistency one; off, whole numbers. Speeds are
   util/speed-unit.js speedFigure's. */
export const showDecimals = (prefs) => !(prefs && prefs.showDecimals === false);

/* A share as the card shows it (consistency): the record keeps one
   decimal (engine/session-recorder.js, round1), shown whole or to that
   decimal. Never a speed: a speed is util/speed-unit.js speedFigure's. */
export const keptValue = (n) => Math.round((Number(n) || 0) * 10) / 10;
export function shownNumber(n, decimals) {
  const kept = keptValue(n);
  return decimals ? kept.toFixed(1) : String(Math.round(kept));
}

/* Accuracy as the card shows it: rounded down, never up, so the card
   never shows more than was typed. A ranked run needs 95%, and 94.6%
   shown as "95%" beside "accuracy was under 95%" read as a contradiction
   (the owner, 24 November 2026). Whole, 94.6 shows as 94; with decimals,
   94.96 shows as 94.9. The tiny allowance keeps 95 from reading as 94.99. */
export function shownAccuracy(n, decimals) {
  const v = Number(n) || 0;
  return decimals ? (Math.floor(v * 10 + 1e-6) / 10).toFixed(1) : String(Math.floor(v + 1e-6));
}

/* Every accuracy shown to a whole percent, anywhere on the site (the
   card, the live bar, history, Stats, the screen reader line), goes
   through shownAccuracy, so 99.6% never shows as 100% in one place and
   99% in another (release 241). */
export const wholeAccuracy = (n) => shownAccuracy(n, false);

/* Consistency as shown: a percent, or null for a run with fewer than
   two finished words (util/stats-math.js consistency), which shows as
   a dash with CONSISTENCY_NONE as its tip. */
export const CONSISTENCY_NONE = "Needs two finished words";
export function hasConsistency(n) {
  return n !== null && n !== undefined && n !== "" && Number.isFinite(Number(n));
}
export function shownConsistency(n, decimals) {
  return hasConsistency(n) ? shownNumber(n, decimals) : null;
}
/* As HTML: "87%", or a dash a screen reader reads as the tip's words. */
export function consistencyHtml(n, decimals) {
  const v = shownConsistency(n, decimals);
  if (v !== null) return `${v}%`;
  return `<span data-tip="${CONSISTENCY_NONE}"><span aria-hidden="true">\u2013</span><span class="sr-only">${CONSISTENCY_NONE}</span></span>`;
}

/* A value under a limit, in one unit, as two pieces of text that never
   contradict each other: the value rounded down at `decimals` places,
   or, where the two would read the same when rounded ("50 under 50"),
   with a decimal more, rounded down (49.6 under 50). The limit keeps
   its own places when it is exact at `decimals`. For "speed fell to
   49.6 wpm, under your 50 wpm minimum" and "94.6% accuracy, below 95%". */
export function belowPair(value, limit, decimals = 0) {
  const v = Number(value) || 0, l = Number(limit) || 0;
  const at = (x, q) => Math.round(x * 10 ** q) / 10 ** q;
  const down = (q) => Math.floor(v * 10 ** q + 1e-6) / 10 ** q;
  const exact = Math.abs(at(l, decimals) - l) < 1e-9;
  const pair = (q) => [down(q).toFixed(q), at(l, exact ? decimals : q).toFixed(exact ? decimals : q)];
  if (at(v, decimals) < at(l, decimals)) return pair(decimals);
  for (let q = decimals + 1; q < decimals + 3; q++) if (down(q) < at(l, q)) return pair(q);
  return pair(decimals + 3);
}

/* ---- the speed charts ---- */

export const graphsFromZero = (prefs) => !(prefs && prefs.graphsFromZero === false);

/* The bottom of a speed chart's axis: zero, or a little under the
   slowest value drawn, on a multiple of five, so the line fills the
   chart. Never below zero. */
export function axisFloor(values, fromZero) {
  if (fromZero) return 0;
  const vs = (values || []).map(Number).filter(Number.isFinite);
  if (!vs.length) return 0;
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const room = Math.max(hi - lo, 10) * 0.1;
  return Math.max(0, Math.floor((lo - room) / 5) * 5);
}
