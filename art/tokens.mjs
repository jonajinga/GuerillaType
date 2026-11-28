/* The art's tokens (art/STANDARD.md, section 6), taken from
   art/vector-best/tokens.mjs and extended with the material colors the
   standard names: canvas, olive, leather, brass, steel and wood. Faces and fur are the
   theme's ink and paper only (the owner, November 28, 2026: no grays).

   Every color a drawing uses comes from here. A drawing asks for a theme
   (theme("light") or theme("dark")) and gets resolved colors back, so the same drawing can be measured (art/check.mjs)
   and printed in any renderer.

   The three tones of a form (section 3): the base; a shadow, the base
   mixed 22 percent toward ink; a highlight, the base mixed 18 percent
   toward paper. tones() makes them, so no tone is typed by hand. */

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };

/* Relative luminance and contrast (WCAG 2). */
export const lum = (h) => { const c = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* The ends every tone is mixed toward. */
export const INK = "#000000";
export const PAPER = "#FFFFFF";
/* [hi, base, lo] from a base: the standard's rule. */
export const tones = (base, ink = INK, paper = PAPER) => [mix(base, paper, 0.18), base, mix(base, ink, 0.22)];

/* The grounds a drawing sits on: the site's page and a card on it. */
export const GROUNDS = {
  light: { page: "#FFFFFF", card: "#F4F4F3" },
  dark: { page: "#111111", card: "#1A1A1A" },
};

/* The materials, by base color (light, dark). The hi and lo are made by
   tones(); a material keeps its hue in dark and drops a step in value. */
export const MATERIALS = {
  canvas: ["#98A257", "#565F33"],
  olive: ["#5F6B3A", "#4B552E"],
  leather: ["#7A4E2D", "#5E3B22"],
  brass: ["#CFA032", "#B08A25"],
  steel: ["#8C949B", "#6B737A"],
  wood: ["#A47A48", "#735638"],
};

/* The colors that keep their color (CLAUDE.md): only these. */
export const FIXED = {
  bandana: { red: "#C8372D", orange: "#C9661C", gold: "#B08A12", green: "#3E8E4F", teal: "#1F8585", blue: "#2F6FD0", purple: "#8350C8", pink: "#C94C78" },
  orangutan: "#B0521F",
  beret: { red: "#B8282E", gold: "#E2B227" },
  coinBrass: "#CFA032",
  rankBrass: "#A27A0C",
};
/* A fixed color's three tones keep its hue: lit toward warm white, shade
   toward a deep warm brown. */
export const fixedTones = (c) => [mix(c, "#FFF8EC", 0.18), c, mix(c, "#1A0E06", 0.22)];

/* The themes (the owner, November 28, 2026: "no grey, just black and
   white logos/faces/models etc."). The mark, every face and every
   character are two values: the theme's ink and paper. light: ink on
   paper. dark: the site's rule, ink and paper swapped; the eye is built
   for dark by its shapes (eye.mjs), never by a color. No grays, no
   tints, no rim light. */
export function theme(name = "light") {
  const dark = name !== "light";
  const ink = dark ? "#EDEDED" : "#111111", paper = dark ? "#111111" : "#FFFFFF";
  const g = dark ? GROUNDS.dark : GROUNDS.light;
  return { name: dark ? "dark" : "light", dark, ground: g.page, card: g.card, ink, paper };
}
export const THEMES = ["light", "dark"];

/* The standard's palette, for the board's swatches. */
export const SWATCHES = [
  ["Ink", "#111111"], ["Paper", "#FFFFFF"],
  ...Object.entries(MATERIALS).map(([k, [l]]) => [k[0].toUpperCase() + k.slice(1), l]),
  ["Bandana red", FIXED.bandana.red], ["Orangutan", FIXED.orangutan], ["Beret red", FIXED.beret.red], ["Beret gold", FIXED.beret.gold], ["Rank brass", FIXED.rankBrass],
];

/* Keyboards (the owner, November 28, 2026: "It has to be so good we can
   offer customizable keyboards on the logo/user profile pics"). A
   keyboard is an object, so a person's may keep material colors; the
   gorilla stays ink and paper, and the logo's own keyboard is the
   theme's ink and paper (null below). Each colorway: the case, the alpha
   keys, the modifiers, the accent keys (escape, enter and, where named,
   the spacebar) and the legends. */
export const COLORWAYS = {
  ink: { name: "Ink and paper", colors: null },
  olive: { name: "Olive and sand", colors: { case: "#55602F", alphas: "#DCCB9C", mods: "#B5A574", accent: "#6E7D2C", legend: "#2F3318", accentLegend: "#F1EAD2" } },
  navy: { name: "Navy and brass", colors: { case: "#1C2A47", alphas: "#3A5286", mods: "#2B3F6A", accent: "#CFA032", legend: "#E9D9A8", accentLegend: "#1C2A47" } },
  retro: { name: "Retro beige", colors: { case: "#D9D0BC", alphas: "#ECE5D2", mods: "#9B9A94", accent: "#C8372D", legend: "#33322E", modLegend: "#22211E", accentLegend: "#F8F2E6" } },
  white: { name: "White with one accent", colors: { case: "#F1F0EC", alphas: "#FCFCFA", mods: "#E2E1DC", accent: "#1F8585", legend: "#2A2A28", accentLegend: "#FFFFFF" } },
  bumble: { name: "Black and yellow", colors: { case: "#161616", alphas: "#343434", mods: "#2A2A2A", accent: "#F2C230", legend: "#F2C230", accentLegend: "#161616" } },
};
/* The artisan key's own colors: a banana's yellow, the resin's clear blue. */
export const ARTISAN = { banana: ["#F6D24A", "#7A5A12"], resin: "#9CC9D6" };

/* Three more keycap sets for the full keyboard (a Supply Depot item). */
Object.assign(COLORWAYS, {
  matcha: { name: "Matcha", colors: { case: "#E9E4D4", alphas: "#F3EEDF", mods: "#8FA070", accent: "#5E7A3A", legend: "#3C4A28", modLegend: "#F6F3E8", accentLegend: "#F6F3E8" } },
  lavender: { name: "Lavender", colors: { case: "#CFC6E6", alphas: "#EEEAF7", mods: "#A99CCB", accent: "#6B55A8", legend: "#3B3260", modLegend: "#211B38", accentLegend: "#F4F1FB" } },
  carbon: { name: "Carbon and orange", colors: { case: "#3A3D42", alphas: "#4A4E55", mods: "#2E3136", accent: "#E5762A", legend: "#ECEDEF", accentLegend: "#1C1D20" } },
});
export const CW_ALL = ["ink", "olive", "navy", "retro", "white", "bumble", "matcha", "lavender", "carbon"];

/* The full keyboard's add-ons: its materials keep their colors. */
export const CASES = {
  silver: { name: "Anodized silver", kind: "metal", color: "#B9BEC4" },
  graphite: { name: "Anodized graphite", kind: "metal", color: "#4A4E54" },
  red: { name: "Anodized red", kind: "metal", color: "#A8322B" },
  blue: { name: "Anodized blue", kind: "metal", color: "#2F5C9A" },
  walnut: { name: "Walnut, dovetailed", kind: "wood", color: "#7A5233", grain: "#5E3D24", end: "#C49A6C" },
  acrylic: { name: "Clear acrylic", kind: "acrylic", color: "#DCEBF0" },
};
export const CABLES = { red: "#C8372D", teal: "#1F8585", cream: "#EDE4CC", black: "#2A2A2A" };
export const RESTS = { walnut: { name: "Walnut", color: "#7A5233", grain: "#5E3D24" }, leather: { name: "Leather", color: "#7A4E2D", stitch: "#D9B98C" } };
