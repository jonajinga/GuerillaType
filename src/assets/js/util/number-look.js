/* How the numbers look (plans/parity.md, section 12, item 9: the look
   extras the owner decided on 2 November 2026).

   - The timer and the live numbers above the text, while a run is
     going: their color (the theme's accent, text or faint color) and
     how strongly they show (100, 75, 50 or 25 percent). Read by the
     practice page (practice-boot.js applies them on <body>), by Settings
     and Quick settings, and by the first paint (tt:first-test lc and lo,
     util/text-look.js firstPaintLook, read back by the inline script in
     partials/practice/live-stats.njk).
   - The results card: whole numbers, or one decimal.
   - The speed charts on the card and on the stats page: from zero, or
     fitted to the numbers they draw.

   Every one is display only. None changes what is measured, recorded or
   shared. Unknown values (an old backup, a hand-edited file) read as the
   defaults, which are the site as it was before these existed: the
   accent at full strength, whole numbers, and charts from zero.

   The strength has one more part. While a run goes, the quiet screen
   (pages/practice.css, release "family H") shows the timer and the live
   numbers at half strength, but only for a person who has never chosen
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
   which also turns off the quiet half strength while typing. Never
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

export const showDecimals = (prefs) => !!(prefs && prefs.showDecimals === true);

/* A speed or a share as the card shows it. The record keeps one decimal
   (engine/session-recorder.js, round1), so the card rounds that, not the
   raw measure: whole, 189.47 is kept as 189.5 and shows as 190, here and
   on the stats page; with decimals on, the card shows the 189.5 the
   record keeps. */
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
