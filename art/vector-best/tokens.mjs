/* The vector sample's tones (art/vector-best, the owner's request of 24
   November 2026). Every material has three tones: -hi, the plane that
   faces the light; the base; and -lo, the plane turned away. The light
   comes from the upper left in both themes, so the dark theme has tones
   of its own, not the light theme's turned over.

   Ink and paper follow the theme (CLAUDE.md): in light the fur is ink and
   the muzzle paper; in dark they swap, and each keeps its own hi and lo.
   A bandana's color, the orangutan's hair and fire keep their color in
   both themes (bandTones below makes their hi and lo from the one color).
   Things in a scene keep their hue in both themes; the dark theme lowers
   their value one step, so a room at night is the same room. */

export const MATERIALS = {
  // the characters: ink and paper, the theme's own
  ink:      { light: ["#57554F", "#242424", "#070707"], dark: ["#FFFFFF", "#E2E1DC", "#A9A7A0"] },
  paper:    { light: ["#FFFFFF", "#F6F3EC", "#D9D3C6"], dark: ["#3C3B37", "#222221", "#0B0B0B"] },
  // the scenes
  wall:     { light: ["#EAD7B6", "#DCC49C", "#C3A67C"], dark: ["#54442F", "#433626", "#30261A"] },
  floor:    { light: ["#CDA373", "#B88D5B", "#97703F"], dark: ["#5A452C", "#473622", "#302418"] },
  wood:     { light: ["#C99A63", "#A47A48", "#7A5630"], dark: ["#94724A", "#735638", "#4C3824"] },
  woodDark: { light: ["#8E6A42", "#6C4F31", "#4A341E"], dark: ["#6E5236", "#523C27", "#33251A"] },
  brass:    { light: ["#F2D374", "#CFA032", "#957019"], dark: ["#E0BD5A", "#B08A25", "#715713"] },
  sky:      { light: ["#EEF7FA", "#CBE4EE", "#A6CDDD"], dark: ["#B4D2DF", "#8DB5C7", "#6A93A6"] },
  leaf:     { light: ["#9CC466", "#6B9E3D", "#467427"], dark: ["#5F8442", "#45692C", "#2C4A1C"] },
  canvas:   { light: ["#C4C98A", "#98A257", "#6C7535"], dark: ["#737D46", "#565F33", "#383F21"] },
  grass:    { light: ["#BFD893", "#A2C273", "#80A055"], dark: ["#435934", "#344728", "#24321C"] },
  dirt:     { light: ["#E6D3AE", "#D5BD90", "#B69B6C"], dark: ["#544634", "#433829", "#2E271D"] },
  campSky:  { light: ["#F6FAFB", "#E3EFF3", "#CFE1E8"], dark: ["#26334A", "#1B263A", "#121A29"] },
  stone:    { light: ["#D2CEC5", "#ADA89D", "#86817A"], dark: ["#77736B", "#5C5953", "#3F3D39"] },
  page:     { light: ["#FFFFFF", "#F7F2E6", "#DED5C0"], dark: ["#EDE7D7", "#D9D1BC", "#ADA48E"] },
  hole:     { light: ["#3A342C", "#2A251F", "#1A1612"], dark: ["#1A1712", "#0F0D0A", "#060504"] },
  // the second pass: the orangutan's cheek pads, a warm light skin
  pad:      { light: ["#F6DDBB", "#E7C197", "#C99A6C"], dark: ["#D8B48A", "#B9946C", "#8C6A48"] },
};

/* Single values: light, then dark. */
export const SINGLES = {
  disc: ["#EBEBE9", "#262626"],             // a picture's disc: the site's --bg-2
  "flat-ink": ["#111111", "#EDEDED"],       // the small tier: today's ink and paper exactly
  "flat-paper": ["#FFFFFF", "#111111"],
  shaft: ["rgba(255,246,220,.55)", "rgba(255,232,170,.13)"],   // window light
  glow: ["rgba(255,214,110,.30)", "rgba(255,200,90,.34)"],     // lamp and fire light
  steam: ["rgba(255,255,255,.8)", "rgba(226,230,236,.62)"],     // a hot drink's steam
  shadow: ["rgba(40,28,12,.22)", "rgba(0,0,0,.42)"],           // contact shadows
  star: ["rgba(255,255,255,0)", "rgba(255,248,226,.9)"],       // stars: only at night
  sun: ["#FFF6D8", "#F2EBD3"],                                 // the sun, or the moon in dark
  rain: ["rgba(70,100,120,.55)", "rgba(200,225,240,.55)"],
  "text-line": ["rgba(30,30,30,.32)", "rgba(30,30,30,.36)"],
  // the second pass: the eye, built for each theme (option b in dark),
  // and the rim light at the crown and the shoulder
  "eye-white": ["#FBF9F4", "#262523"],
  "eye-iris": ["#5A4A3B", "#C4BCAD"],
  "eye-pupil": ["#0B0A09", "#0B0A09"],
  "eye-glint": ["#FFFFFF", "#FFFFFF"],
  "eye-shade": ["#D6CFC1", "#121211"],
  rim: ["rgba(255,255,255,.14)", "rgba(255,255,255,.95)"],
  hollow: [".95", ".5"],                                       // how deep the eye's hollow and the brow's shadow go
};
/* Option a in dark: the eye keeps light whites and a dark pupil, as a
   bandana keeps its color. It needs the owner's word, since ink and
   paper follow the theme. */
export const EYES_A_DARK = { "eye-white": "#EFEBE2", "eye-iris": "#5A4A3B", "eye-pupil": "#0B0A09", "eye-glint": "#FFFFFF", "eye-shade": "#BDB6A8" };
const eyesA = () => Object.entries(EYES_A_DARK).map(([k, v]) => `--vb-${k}:${v}`).join(";");

/* The fixed colors: hex mixing, so a tone is the same in every renderer
   (a share card is drawn by resvg, which has no color-mix). */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
/* A fixed color's three tones: lit toward warm white, shade toward a
   deep warm brown rather than black, so the shade keeps the hue. */
export const bandTones = (c) => [mix(c, "#FFF8EC", 0.24), c, mix(c, "#1A0E06", 0.3)];

export const WARM = "#B0521F";        // the orangutan's hair (lib/og/characters.js)
export const FIRE = ["#FFE58F", "#F4A23A", "#D95F27"];
export const SPINES = ["#7A3029", "#2F5272", "#5A6630", "#8A6A12", "#4E3D63", "#21625F", "#94412F", "#41403C", "#2D6A43", "#6A2D4C"];

/* The tokens as CSS: on .vb (light), .vb--dark and the site's dark theme. */
function block(mode) {
  const out = [];
  for (const [k, v] of Object.entries(MATERIALS)) {
    const [hi, b, lo] = v[mode];
    out.push(`--vb-${k}-hi:${hi};--vb-${k}:${b};--vb-${k}-lo:${lo}`);
  }
  for (const [k, v] of Object.entries(SINGLES)) out.push(`--vb-${k}:${v[mode === "light" ? 0 : 1]}`);
  return out.join(";");
}
export const TOKENS_CSS = `.vb,:root{${block("light")}}\n`
  + `.vb--dark,[data-theme="dark"],[data-theme="dark"] .vb{${block("dark")}}\n`
  + `.vb--dark .eyes-a,.vb--dark.eyes-a,[data-theme="dark"] .eyes-a{${eyesA()}}\n`
  + `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${block("dark")}}}\n`;

/* For a standalone .svg file: the same tokens in a style element. */
export const svgStyle = () => `<style>svg{${block("light")}}@media (prefers-color-scheme:dark){svg{${block("dark")}}}</style>`;
