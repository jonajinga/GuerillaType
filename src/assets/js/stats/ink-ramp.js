/* One ink ramp for every chart on /stats/ and /analytics/.

   The visual system is monochrome: ink on paper, no chromatic accent.
   Before this, each d3 chart carried its own hard-coded sage -> amber
   -> coral gradient (seven copies of four hex literals), which is both
   the old palette and invisible to a theme switch -- a dark theme kept
   painting light-theme coral.

   So a ramp returns a CSS `color-mix()` string built from the theme's
   own custom properties. The browser resolves `var(--fg-0)` against
   the element it lands on, so one string is correct in light, dark and
   every bundled preset, and it keeps being correct after the theme
   toggle without a re-render.

   `from`/`to` are percentages of ink mixed into --bg-2:
     0   = the inset paper tone (no data / lowest value)
     100 = full ink (worst / densest)
   Nothing uses 100 by default: key caps and grid cells carry labels
   and hover rings that need to stay readable. */

export const inkMix = (pct) =>
  `color-mix(in oklab, var(--fg-0) ${Math.max(0, Math.min(100, pct)).toFixed(1)}%, var(--bg-2))`;

/* Returns value -> css-colour, linear between `from` and `to` percent
   ink across [min, max]. Out-of-range values clamp. A zero-width
   domain maps everything to `from` rather than dividing by zero. */
export function inkRamp(min, max, from = 10, to = 85) {
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) ? max : 0;
  const span = hi - lo;
  return (v) => {
    const t = span > 0 ? Math.max(0, Math.min(1, (v - lo) / span)) : 0;
    return inkMix(from + t * (to - from));
  };
}
