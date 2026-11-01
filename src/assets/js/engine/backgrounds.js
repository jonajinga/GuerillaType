/* Background pictures (plans/parity.md, section 10).
 *
 * Ten paintings and prints from the Cleveland Museum of Art's open
 * access collection, every one marked CC0 by the museum (its API's
 * share_license_status and the artwork's own page; checked 1 November
 * 2026, recorded in THIRD-PARTY-NOTICES.md under "Background
 * pictures"). scripts/fetch-backgrounds.mjs downloads each one from the
 * museum, trims the paper or cloth around it (`trim`, fractions of each
 * side), crops it around `focus` (fractions across and down) and writes
 * four files into src/assets/img/backgrounds/: AVIF and JPEG, 1920 by
 * 1200 for a computer and 900 by 1600 for a phone. They are served from
 * this site, and look.js asks for one only when a background is on.
 *
 * `v` is part of every file name. The files are cached for a year
 * (src/_headers), so a re-cut picture gets the next number rather than
 * new bytes at an old address.
 *
 * This file runs in the browser (look.js, settings) and in Node
 * (src/_data/backgrounds.js, the fetch script, the gate): no window or
 * document at the top level. */

export const BACKGROUNDS = [
  { id: "twilight", title: "Twilight in the Wilderness", artist: "Frederic Edwin Church", year: "1860",
    accession: "1965.233", trim: [0.006, 0.006, 0.006, 0.006], focus: [0.5, 0.5], v: 1 },
  { id: "water-lilies", title: "Water Lilies (Agapanthus)", artist: "Claude Monet", year: "about 1915 to 1926",
    accession: "1960.81", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.5, 0.5], v: 1 },
  { id: "plane-trees", title: "The Large Plane Trees", artist: "Vincent van Gogh", year: "1889",
    accession: "1947.209", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.45, 0.5], v: 1 },
  { id: "red-fuji", title: "South Wind, Clear Sky", artist: "Katsushika Hokusai", year: "early 1830s",
    accession: "1930.189", trim: [0.03, 0.03, 0.03, 0.03], focus: [0.6, 0.5], v: 1 },
  { id: "storm-at-sea", title: "Early Morning After a Storm at Sea", artist: "Winslow Homer", year: "1900 to 1903",
    accession: "1924.195", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.5, 0.5], v: 1 },
  { id: "parliament-fire", title: "The Burning of the Houses of Lords and Commons", artist: "J. M. W. Turner", year: "1835",
    accession: "1942.647", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.45, 0.45], v: 1 },
  { id: "strawberry-thief", title: "Strawberry Thief", artist: "William Morris", year: "designed 1883, printed about 1936",
    accession: "1937.696", trim: [0.03, 0.075, 0.03, 0.06], focus: [0.5, 0.5], v: 1 },
  { id: "alps", title: "Panoramic View of the Alps, Les Dents du Midi", artist: "Gustave Courbet", year: "1877",
    accession: "1964.420", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.5, 0.45], v: 1 },
  { id: "vesuvius", title: "Mount Vesuvius at Midnight", artist: "Albert Bierstadt", year: "1868",
    accession: "1949.541", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.42, 0.5], v: 1 },
  { id: "schroon-mountain", title: "View of Schroon Mountain, After a Storm", artist: "Thomas Cole", year: "1838",
    accession: "1917.1335", trim: [0.004, 0.004, 0.004, 0.004], focus: [0.4, 0.5], v: 1 },
];

export const backgroundById = (id) => BACKGROUNDS.find((b) => b.id === id) || null;

/* Every museum page and image is addressed by accession number. */
export const museumPage = (b) => `https://clevelandart.org/art/${b.accession}`;
export const museumImage = (b) => `https://openaccess-cdn.clevelandart.org/${b.accession}/${b.accession}_print.jpg`;

/* The four files of one picture, as served by this site. */
export const SIZES = { wide: [1920, 1200], tall: [900, 1600] };
export function backgroundFiles(b) {
  const base = `/assets/img/backgrounds/${b.id}-${b.v}`;
  return {
    wideAvif: `${base}-wide.avif`, wideJpg: `${base}-wide.jpg`,
    tallAvif: `${base}-tall.avif`, tallJpg: `${base}-tall.jpg`,
  };
}

/* How much of the page's own color lies over the picture. The least is
   the most the picture may show while the contrast plan below can
   still keep every kind of text readable on every theme with only a
   small change to its colors. */
export const DIM_LEVELS = [
  { id: "strong", name: "Strong", value: 0.94 },
  { id: "medium", name: "Medium", value: 0.88 },
  { id: "light", name: "Light", value: 0.82 },
];
export const DEFAULT_DIM = "medium";
export const BLUR_LEVELS = [
  { id: "off", name: "None", px: 0 },
  { id: "soft", name: "Soft", px: 6 },
  { id: "strong", name: "Strong", px: 18 },
];
export const DEFAULT_BLUR = "off";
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

/* The two worst backgrounds a token can meet at this dimming. */
export function worstBackgrounds(paper, dim) {
  return [mixRgb(WHITE, paper, dim), mixRgb(BLACK, paper, dim)];
}

/* tokens: { "bg-0": "#14161e", "fg-0": ..., ... } (strings).
   Returns { dim, overrides: { "fg-2": "#hex", ... } } where dim is the
   user's dimming or the least higher one that works. */
export function contrastPlan(tokens, dim) {
  const paper = parseColor(tokens["bg-0"]);
  if (!paper) return { dim, overrides: {} };
  const away = luminance(paper) < 0.18 ? WHITE : BLACK;
  for (let d = dim; d <= 1.0001; d += 0.01) {
    const worst = worstBackgrounds(paper, Math.min(1, d));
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
