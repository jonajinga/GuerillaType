/* The rules of color, in the data (plans/avatar-engine.md, 2.4 and
   section 8; the owner, December 13, 2026: measured palettes for each
   part, and further colors as items).

   Until now a color was checked after the fact, in a gate. Here the
   rules a color must keep are data, and one small set of functions
   measures any color against them, in both themes, when a palette is
   made and wherever one is offered:

     minContrast  the least a color must stand from a role beside it (the
                  theme's ink, for a bandana on a head), as a contrast
                  ratio, in the light theme and in the dark.
     apartFrom    the least it must stand from a color that changes with
                  the person (the fur of a coat), below which the two run
                  together.
     notNear      how near it may come, as a difference the eye sees, to
                  another color offered and to a color kept for one use
                  (RESERVED): the rank's brass, the coin's brass, the
                  beret's red and gold, the orangutans' hair.

   The free palette of a part is exempt from notNear: its colors were
   approved as they are (the bandana's gold stands near the rank's brass).

   Nothing here draws, and nothing is offered because of it yet: it is the
   ground the colors' release stands on. Plain ESM, no imports, nothing of
   the browser. */

/* The theme's ink and paper, as the site's tokens have them. */
export const THEME = Object.freeze({
  light: Object.freeze({ ink: "#111111", paper: "#FFFFFF" }),
  dark: Object.freeze({ ink: "#EDEDED", paper: "#111111" }),
});
export const THEMES = Object.freeze(["light", "dark"]);

/* Colors kept for one use each, and never offered. */
export const RESERVED = Object.freeze([
  Object.freeze({ id: "rank-brass", color: "#A27A0C" }),
  Object.freeze({ id: "coin-brass", color: "#CFA032" }),
  Object.freeze({ id: "beret-red", color: "#B8282E" }),
  Object.freeze({ id: "beret-gold", color: "#E2B227" }),
  Object.freeze({ id: "orangutan-hair", color: "#B0521F" }),
]);

/* The rules, by the part that takes color. */
export const COLOR_RULES = Object.freeze({
  band: Object.freeze({
    minContrast: Object.freeze([Object.freeze({ to: "ink", ratio: 2.5 })]),
    apartFrom: Object.freeze([Object.freeze({ from: "fur", ratio: 1.25 })]),
    notNear: Object.freeze({ reserved: 10, others: 12 }),
  }),
});

const rgb = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(String(h || "")); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
/* Relative luminance and the contrast of two colors (WCAG 2). */
export const lum = (h) => { const c = rgb(h); return c ? 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]) : 0; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* How unlike two colors look: their distance in CIE L*a*b* (D65). About
   2 is just seen; 10 and more is another color at a glance. */
function lab(h) {
  const c = rgb(h); if (!c) return [0, 0, 0];
  const [r, g, b] = c.map(lin);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
export const unlike = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

const round = (n) => Math.round(n * 100) / 100;

/* Measure a color against a part's rules.

     color:  "#RRGGBB"
     rule:   COLOR_RULES.band, say
     about:  { fur: { light, dark } }   the colors that change with the
             person, each for both themes; left out, that rule is not
             asked. `others`: colors already offered; `free`: true for a
             color of the part's free palette, exempt from notNear.

   Returns { ok, faults, least }: the faults as plain sentences, and the
   least ratio found for each role, for both themes. */
export function judgeColor(color, rule, about = {}) {
  const faults = [], least = {};
  if (!rgb(color)) return { ok: false, faults: ["It is not a color written as #RRGGBB."], least };
  for (const { to, ratio } of rule.minContrast || []) {
    least[to] = {};
    for (const t of THEMES) { const r = contrast(color, THEME[t][to]); least[to][t] = round(r); if (r < ratio) faults.push(`It stands ${round(r)} to 1 from the ${t} theme's ${to}, under ${ratio}.`); }
  }
  for (const { from, ratio } of rule.apartFrom || []) {
    const other = about[from];
    if (!other) continue;
    least[from] = {};
    for (const t of THEMES) { if (!rgb(other[t])) continue; const r = contrast(color, other[t]); least[from][t] = round(r); if (r < ratio) faults.push(`It runs together with the ${from} in the ${t} theme: ${round(r)} to 1, under ${ratio}.`); }
  }
  if (rule.notNear && !about.free) {
    for (const r of RESERVED) { const d = unlike(color, r.color); if (d < rule.notNear.reserved) faults.push(`It is too near ${r.id}, a color kept for one use (${round(d)}, under ${rule.notNear.reserved}).`); }
    for (const o of about.others || []) { if (o === color) continue; const d = unlike(color, o); if (d < rule.notNear.others) faults.push(`It is too near ${o}, a color already offered (${round(d)}, under ${rule.notNear.others}).`); }
  }
  return { ok: !faults.length, faults, least };
}

/* The colors of a palette that keep a part's rules for this person. */
export const offered = (colors, rule, about = {}) => colors.filter((c) => judgeColor(c, rule, about).ok);
