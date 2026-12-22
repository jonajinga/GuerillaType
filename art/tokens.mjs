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
/* Gold, earned and never sold (release K8): the caps for clearing every lesson of the course. */
Object.assign(COLORWAYS, {
  gold: { name: "Gold", colors: { case: "#6E5514", alphas: "#E2C05A", mods: "#B48B24", accent: "#F6DE92", legend: "#2B2208", modLegend: "#1D1705", accentLegend: "#2B2208" } },
});
export const CW_ALL = ["ink", "olive", "navy", "retro", "white", "bumble", "matcha", "lavender", "carbon", "gold"];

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

/* The Supply Depot's item materials (phase 2, the families that do not
   touch a face; art/depot/items1/). Each is a base in light and in dark;
   kit.mjs makes the three tones and the edge line from it. An item keeps
   its hue in dark; where a base would sink into the dark ground (under
   3:1 against #111) it keeps its value instead of dropping a step, so the
   item still reads (the standard, section 6: contrast before value). */
export const ITEM_MATERIALS = {
  khaki: ["#B9A06A", "#9C8654"], sand: ["#D9C08C", "#B9A170"], kraft: ["#E3CFA2", "#C9B587"],
  rope: ["#C49A5C", "#A88148"], bamboo: ["#8FAE52", "#7C9A44"], leaf: ["#4F8A3A", "#5C9A44"],
  bronze: ["#A8652E", "#A0622E"], navy: ["#2F4A7A", "#4C6AA2"], signal: ["#D8402A", "#E24C32"],
  ember: ["#F08A2A", "#F4963A"], flame: ["#F6C64A", "#F8D264"], glass: ["#8FBFCB", "#86B8C6"],
  bedroll: ["#9C3A2E", "#B44A3A"], ribbonRed: ["#C0302B", "#D23C34"], ribbonBlack: ["#1F2436", "#3A4260"],
  plum: ["#4A3460", "#6E5290"], teal: ["#1F8585", "#2B9C9C"], cream: ["#F2EAD6", "#E4D9BE"],
  aurGreen: ["#3FBF7F", "#55D990"], aurTeal: ["#2FA8B0", "#47C4CB"], aurViolet: ["#7A5CC8", "#977BE2"],
  firefly: ["#E4F07A", "#EEF79A"], marigold: ["#E89A2A", "#F0A63A"], denim: ["#3C5E8C", "#5478AA"],
  // the nameplates and the words on them: a made thing with words on it, so
  // each keeps one color in both themes, chosen so that its words read at
  // 4.5:1 or better at their worst point (scripts/check-nameplate-fit.mjs)
  plateBrass: ["#CFA032", "#CFA032"], plateIron: ["#7F93AA", "#7F93AA"], plateWood: ["#A47A48", "#A47A48"], plateTeal: ["#156262", "#156262"],
  plateOlive: ["#4B552E", "#4B552E"], plateTape: ["#B9A06A", "#B9A06A"], plateSlip: ["#F2EAD6", "#F2EAD6"],
  cutBrass: ["#1F1604", "#1F1604"], cutLight: ["#EBCF85", "#EBCF85"], cutIron: ["#111820", "#111820"], burnt: ["#1A0E06", "#1A0E06"],
  chalk: ["#F7F1E3", "#F7F1E3"], chalkSand: ["#E9DBB4", "#E9DBB4"], penBlack: ["#10131F", "#10131F"], penBrown: ["#2A1A10", "#2A1A10"],
  typeInk: ["#1F2436", "#1F2436"], typeRed: ["#A3221E", "#A3221E"],
  // the depot's metal: a blued steel, so its shade never turns gray
  iron: ["#7F93AA", "#7489A2"],
  // personal best smoke, in its four colors
  smokeRed: ["#E2826F", "#D06A56"], smokeGreen: ["#86C28C", "#6AAA72"], smokeWhite: ["#E6E0D0", "#D2CBB8"], smokeViolet: ["#AB90DC", "#9378C8"],
  // the holiday sets' own colors
  holly: ["#2E7A3C", "#3E9050"], pink: ["#EE8FB0", "#E98AAB"], heart: ["#C8243F", "#D63A55"],
  leafRed: ["#B83A26", "#C64A32"], leafOrange: ["#D2691E", "#DC7A2C"], leafGold: ["#E3A72F", "#E8B240"], leafBrown: ["#8C4A22", "#A25A2C"],
  sprinkleY: ["#F7D14A", "#F7D45A"], sprinkleB: ["#7CC4EE", "#86CBF0"], snow: ["#D6E7F3", "#CFE2F0"], glow: ["#B8F06A", "#C6FF7A"], moon: ["#F2E3AE", "#EADBA4"],
  spooky: ["#3B2A55", "#5A4580"], gold: ["#D9B13C", "#D2AA36"], plaidA: ["#B5542A", "#BE5E32"], plaidB: ["#5A2A16", "#6E361E"], plaidC: ["#E9B864", "#E9BC6C"],
  shemaghA: ["#E3D6B0", "#DACDA6"], shemaghB: ["#2A2A3A", "#3A3A52"], shemaghC: ["#8C3A2E", "#A04636"],
  // the five fabrics' own colors
  desertA: ["#D8C190", "#C6AE7C"], desertB: ["#B89564", "#A88554"], desertC: ["#8E6C45", "#86663F"],
  checkA: ["#F1E9D6", "#E6DCC4"], checkB: ["#7C9CC6", "#7393BE"], checkC: ["#2E4F86", "#3A5D96"],
  ochre: ["#C08A1E", "#C8922A"], paisleyA: ["#2E3F78", "#3A4C88"], paisleyB: ["#E9DDBF", "#E2D5B4"], paisleyC: ["#C9662E", "#D2703A"],
  keysA: ["#1E6E6A", "#27807B"], keysB: ["#EDE6D2", "#E3DBC4"], keysC: ["#E2B227", "#E8BA34"],
  // the existing four fabrics, redrawn
  woodA: ["#7C8A4E", "#7A8850"], woodB: ["#3A5230", "#46603A"], woodC: ["#6E4D2C", "#7A5634"], woodD: ["#1B2614", "#2A3820"],
  tigerA: ["#D08A2C", "#D69434"], tigerB: ["#1C1712", "#2A231C"], starsA: ["#1E3264", "#2B4280"], starsB: ["#F7F3E6", "#EFE9D8"],
  nightA: ["#5E6E8E", "#6A7A9A"], nightB: ["#141B30", "#20294A"], nightC: ["#97A6C6", "#A3B2D0"], nightD: ["#37445F", "#425070"],
};

/* The backgrounds' hues. A background is quiet (plans/quiet.md): every
   color in it is one of these hues mixed far toward the theme's ground,
   so a scene never fights the words over it. kit.mjs does the mixing. */
export const SCENE_HUES = {
  sky: "#8FB4CF", night: "#2B3A63", hill: "#6F8F5A", ridge: "#3B6E48", snow: "#B4D4EE", stone: "#A88C6C",
  wood: "#A47A48", woodDark: "#6C4F31", desk: "#8A5E36", paperSheet: "#EBD8A8", metal: "#4F6A8A",
  crate: "#B08A55", stencil: "#4A3A22", tarp: "#6B7442", dusk: "#C98A6A", duskHigh: "#7A6AA0", firefly: "#E4E07A",
  lantern: "#D8402A", lanternGlow: "#F2B24A", street: "#8A6A4A", roof: "#5A3E72", harvest: "#E8A23A", field: "#C9A45A", moon: "#F2E3B0",
  leaf: "#4F8A3A", rain: "#4A7FB0", fire: "#E88A2E", tent: "#7C8650", map: "#C9A574", river: "#4A86B8", contour: "#8A6034", radio: "#55602F",
};
