/* How a picture behind the page is dimmed, blurred and filtered, and the
 * text colors that keep every word readable over it.
 *
 * Kept apart from the lists of pictures (backgrounds.js, which hands all
 * of this on), so a page that shows a picture by its file's name, as a
 * daily picture is shown (daily-picture.js), reads this and not the lists.
 *
 * Runs in the browser and in Node: no window or document at the top level. */

/* How much of the page's own color lies over the picture. The dimmed
   choices start at 82 percent: the most the picture may show while the
   contrast plan below can keep every kind of text readable on every
   theme with only a small change to its colors. None shows the picture
   at full strength; the plan cannot hold the ratios over a picture with
   nothing between, so under None backdrop.js leaves the colors alone
   and gives the text a thin edge of the page color instead
   (components/backdrop.css). */
export const DIM_LEVELS = [
  { id: "strong", name: "Strong", value: 0.94 },
  { id: "medium", name: "Medium", value: 0.88 },
  { id: "light", name: "Light", value: 0.82 },
  { id: "none", name: "None", value: 0 },
];
export const DEFAULT_DIM = "medium";
export const BLUR_LEVELS = [
  { id: "off", name: "None", px: 0 },
  { id: "soft", name: "Soft", px: 6 },
  { id: "strong", name: "Strong", px: 18 },
];
export const DEFAULT_BLUR = "off";
/* The picture's brightness, saturation and opacity, in percent, for any
   picture (preferences.backgroundBrightness, backgroundSaturation and
   backgroundOpacity). 100 is the picture as it is. Opacity lets the page
   color through the picture itself, before the dimming goes over it. */
export const BRIGHTNESS_LEVELS = [
  { value: 50, name: "50%, much darker" },
  { value: 75, name: "75%, darker" },
  { value: 100, name: "100%, as it is" },
  { value: 125, name: "125%, brighter" },
  { value: 150, name: "150%, much brighter" },
];
export const SATURATION_LEVELS = [
  { value: 0, name: "0%, gray" },
  { value: 50, name: "50%, softer" },
  { value: 100, name: "100%, as it is" },
  { value: 150, name: "150%, richer" },
  { value: 200, name: "200%, much richer" },
];
export const OPACITY_LEVELS = [
  { value: 100, name: "100%, solid" },
  { value: 75, name: "75%" },
  { value: 50, name: "50%" },
  { value: 25, name: "25%, faintest" },
];
const levelOf = (list, v) => { const n = Number(v); return list.some((l) => l.value === n) ? n : 100; };
/* One tolerant read of the three: anything not offered is 100. */
export function pictureFilters(prefs) {
  const p = prefs || {};
  return {
    brightness: levelOf(BRIGHTNESS_LEVELS, p.backgroundBrightness),
    saturation: levelOf(SATURATION_LEVELS, p.backgroundSaturation),
    opacity: levelOf(OPACITY_LEVELS, p.backgroundOpacity),
  };
}
export const dimValue = (id) => (DIM_LEVELS.find((d) => d.id === id) || DIM_LEVELS.find((d) => d.id === DEFAULT_DIM)).value;
export const blurPx = (id) => (BLUR_LEVELS.find((d) => d.id === id) || BLUR_LEVELS[0]).px;

/* ---------- keeping text readable ----------

   The layer over the picture is the page color at `dim` opacity, so a
   point of the page shows dim * paper + (1 - dim) * picture, mixed in
   sRGB the way a browser mixes an opaque color over a picture. The
   picture can hold anything from black to white, so the plan assumes
   it does: each color below must reach its ratio against the paper
   mixed with white and against the paper mixed with black. These are
   the colors and ratios check-themes.mjs holds every theme to on the
   plain paper.

   A theme tunes its faint text close to 4.5:1, so most themes need
   their text colors moved a little away from the paper while a picture
   is behind them. contrastPlan() moves each one the least that will do,
   toward white on a dark paper and black on a light one; a color that
   already passes is left alone. If even pure white or black would not
   pass, the dimming is raised for that theme until it does. */
export const CHECKED_TOKENS = [
  ["fg-0", 4.5], ["fg-1", 4.5], ["fg-2", 4.5], ["fg-3", 4.5],
  ["accent", 3], ["bad", 3], ["good", 3], ["warn", 3], ["focus", 3], ["rule", 3], ["secondary", 3],
];

export function parseColor(str) {
  const s = String(str || "").trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) return m[1].split("").map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(s);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
  if (m) return [m[1], m[2], m[3]].map((v) => Math.round(Number(v)));
  return null;
}
const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
export const toHex = (c) => "#" + c.map(hex2).join("");
const lin = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
export const luminance = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* `t` of the way from a to b. */
export const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const WHITE = [255, 255, 255], BLACK = [0, 0, 0];

/* The picture's lightest and darkest points, [light, dark], as the
   browser draws them through brightness() and saturate() (CSS filter
   functions work in sRGB, and clamp after each step).

   A picture from the list can hold anything from black to white, so
   for it the two are white and black, with white dimmed by a brightness
   under 100 (raised again, to be safe, by a saturation over 100, which
   can push one channel of a dark color up). Your own picture was
   sampled when it was chosen (own-picture.js): `sample` holds its
   pixels, three bytes each, and the two are the lightest and darkest of
   them after the filters, so the plan below fits that picture rather
   than every picture. A blur only ever brings the two closer, so it is
   left out, to be safe. */
const clamp255 = (v) => Math.max(0, Math.min(255, v));
export function filterRgb(c, filters) {
  const b = (filters && filters.brightness != null ? filters.brightness : 100) / 100;
  const s = (filters && filters.saturation != null ? filters.saturation : 100) / 100;
  const [r, g, bl] = c.map((v) => clamp255(v * b));
  return [
    clamp255((0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * bl),
    clamp255((0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * bl),
    clamp255((0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * bl),
  ];
}
export function pictureExtremes(sample, filters) {
  const f = filters || {};
  if (!sample || sample.length < 3) {
    const k = Math.min(1, ((f.brightness != null ? f.brightness : 100) / 100) * Math.max(1, (f.saturation != null ? f.saturation : 100) / 100));
    return [WHITE.map((v) => v * k), BLACK.slice()];
  }
  let light = null, dark = null, lo = Infinity, hi = -Infinity;
  for (let i = 0; i + 2 < sample.length; i += 3) {
    const c = filterRgb([sample[i], sample[i + 1], sample[i + 2]], f);
    const l = luminance(c);
    if (l > hi) { hi = l; light = c; }
    if (l < lo) { lo = l; dark = c; }
  }
  return [light, dark];
}

/* The two worst backgrounds a token can meet at this dimming: the
   picture's lightest and darkest points (white and black unless told
   otherwise), seen through its opacity over the paper (0 to 1, 1 when
   not given), then under the layer of paper at `dim`. */
export function worstBackgrounds(paper, dim, extremes, opacity = 1) {
  const ends = extremes || [WHITE, BLACK];
  return ends.map((e) => mixRgb(mixRgb(paper, e, opacity), paper, dim));
}

/* tokens: { "bg-0": "#14161e", "fg-0": ..., ... } (strings).
   picture (optional): { extremes: [light, dark], opacity: 0 to 1 }, from
   pictureExtremes() and the picture's opacity; without it, the plan
   holds over any picture at all.
   Returns { dim, overrides: { "fg-2": "#hex", ... } } where dim is the
   user's dimming or the least higher one that works. A dimming of 0
   (None) comes back as it went in, with no colors moved. */
export function contrastPlan(tokens, dim, picture) {
  /* None: the picture as it is, nothing raised and nothing moved. */
  if (!(dim > 0)) return { dim: 0, overrides: {} };
  const paper = parseColor(tokens["bg-0"]);
  if (!paper) return { dim, overrides: {} };
  const extremes = picture && picture.extremes;
  const opacity = picture && picture.opacity >= 0 && picture.opacity <= 1 ? picture.opacity : 1;
  const away = luminance(paper) < 0.18 ? WHITE : BLACK;
  for (let d = dim; d <= 1.0001; d += 0.01) {
    const worst = worstBackgrounds(paper, Math.min(1, d), extremes, opacity);
    const passes = (c, min) => worst.every((w) => ratio(c, w) >= min) && ratio(c, paper) >= min;
    const overrides = {};
    let ok = true;
    for (const [name, min] of CHECKED_TOKENS) {
      const c = parseColor(tokens[name]);
      if (!c) continue;
      if (passes(c, min)) continue;
      if (!passes(away, min)) { ok = false; break; }
      /* The least move toward white or black that passes, to 1/256. */
      let lo = 0, hi = 1;
      for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (passes(mixRgb(c, away, m), min)) hi = m; else lo = m; }
      let out = mixRgb(c, away, hi).map((v) => Math.round(v));
      /* Rounding to whole numbers can land a hair short; step on. */
      for (let k = 0; k < 8 && !passes(out, min); k++) out = mixRgb(out, away, 0.02).map((v) => Math.round(v));
      overrides[name] = toHex(out);
    }
    if (ok) return { dim: Math.min(1, Math.round(d * 100) / 100), overrides };
  }
  return { dim: 1, overrides: {} };
}
