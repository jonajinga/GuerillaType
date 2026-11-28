/* The art's tokens (art/STANDARD.md, section 6), taken from
   art/vector-best/tokens.mjs and extended with the material colors the
   standard names: canvas, olive, leather, brass, steel, wood and the fur
   tones.

   Every color a drawing uses comes from here. A drawing asks for a theme
   (theme("light"), theme("dark-swap") or theme("dark-drawn")) and gets
   resolved colors back, so the same drawing can be measured (art/check.mjs)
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

/* The grounds a drawing sits on: the site's page and its picture disc. */
export const GROUNDS = {
  light: { page: "#FFFFFF", disc: "#EBEBE9", card: "#F4F4F3" },
  dark: { page: "#111111", disc: "#262626", card: "#1A1A1A" },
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
  /* The fur tones: the gorilla's dark fur, and the silver of a back. */
  fur: ["#2A2927", "#7C766D"],
  silver: ["#8E8A83", "#9C978F"],
  skin: ["#F3EFE6", "#D8D1C3"],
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

/* The eye, built for each ground (E1, option b): in light a pale white,
   a brown iris and a dark pupil; built for dark, the white goes dark so
   the eye stays an eye, the iris is lit (a warm amber), and the
   catchlight carries it. */
export const EYES = {
  light: { white: "#FBF9F4", iris: "#6A4A2C", pupil: "#0B0A09", glint: "#FFFFFF", shade: "#D9D2C4", ring: "#3A2A1A" },
  dark: { white: "#1C1B19", iris: "#D9A24A", pupil: "#0B0A09", glint: "#FFFFFF", shade: "#0E0D0C", ring: "#8A5E22" },
};

/* The themes. Each gives the mark's flat colors (ink: the fur, the
   nose, the mouth and the keys; paper: the face, the ear, the band line
   and the keyboard) and, for the finished sizes, the three tones of each.

   light: today's rule. dark-swap: treatment 1, today's dark rule, ink
   and paper swapped, with only the eye built for dark. dark-drawn:
   treatment 2, drawn for dark: the fur stays darker than the face, a
   rim light on the edges toward the light, a ground-tinted inner shadow
   on the side away from it (kept off the very edge by a hair of the
   base tone, the light the ground bounces back), the eye built for
   dark. */
export function theme(name = "light") {
  if (name === "light") {
    const ink = "#111111", paper = "#FFFFFF";
    return {
      name, dark: false, ground: GROUNDS.light.page, disc: GROUNDS.light.disc,
      ink, paper, fur: tones(ink), face: tones("#F7F5F0", ink), feature: ink,
      keyCase: tones("#F7F5F0", ink), key: tones("#1C1C1C"), eye: EYES.light,
      contact: "rgba(0,0,0,.18)", rim: null, inner: null, bounce: false,
    };
  }
  if (name === "dark-swap") {
    const ink = "#EDEDED", paper = "#111111";
    return {
      name, dark: true, ground: GROUNDS.dark.page, disc: GROUNDS.dark.disc,
      ink, paper, fur: tones(ink), face: tones("#1A1A1A"), feature: ink,
      keyCase: tones("#1A1A1A"), key: tones("#E4E4E4"), eye: EYES.dark,
      contact: "rgba(0,0,0,.40)", rim: null, inner: null, bounce: false,
    };
  }
  const tint = "#1E242C";                     // the dark ground, a little cool: the inner shadow's ink
  const fur = "#7C766D", face = "#E2DCCF";
  return {
    name, dark: true, ground: GROUNDS.dark.page, disc: GROUNDS.dark.disc,
    ink: fur, paper: face, fur: [mix(fur, PAPER, 0.18), fur, mix(fur, tint, 0.22)], face: tones(face, tint), feature: "#161514",
    keyCase: tones(face, tint), key: tones("#2A2826"), eye: EYES.dark,
    contact: "rgba(0,0,0,.34)",
    rim: mix(fur, "#FFF4DE", 0.62),           // the rim light, on the edges toward the light
    inner: mix(fur, tint, 0.22),              // the ground-tinted inner shadow
    bounce: true,
  };
}
export const THEMES = ["light", "dark-swap", "dark-drawn"];

/* The standard's palette, for the board's swatches. */
export const SWATCHES = [
  ["Ink", "#111111"], ["Paper", "#FFFFFF"],
  ...Object.entries(MATERIALS).map(([k, [l]]) => [k[0].toUpperCase() + k.slice(1), l]),
  ["Bandana red", FIXED.bandana.red], ["Orangutan", FIXED.orangutan], ["Beret red", FIXED.beret.red], ["Beret gold", FIXED.beret.gold], ["Rank brass", FIXED.rankBrass],
];
