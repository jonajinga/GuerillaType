// New base characters for member pictures, beside the mark's gorilla.
// Drawn fresh in the mark's own manner (src/assets/img/mark/mark.svg):
// one ink silhouette, paper for the bare skin that catches the light,
// the mark's bandana at the same place on every head, and the mark's
// ten faces moved onto each head by a small transform.
// Run: node draw.mjs (writes one SVG per character beside this file).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MARK_HEAD, MARK_BANDANA, MARK_FACE, faceParts, BANDANAS, APE_PALE, APE_DARK } from "../../lib/og/picture.js";
import { HEADGEAR, FRAMES, STYLE as DEPOT_STYLE } from "../depot/draw.mjs";
import { RANKS, patchSvg } from "../ranks/draw.mjs";
import { eyesSvg as eyeSvg, EYE_STATES } from "./eyes.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +(+n).toFixed(2);

/* The warm tint for the orangutan's hair: offered only as an exception,
   kept fixed like a bandana's color. It stands about 4.6:1 from white
   paper and 3.9:1 from the dark theme's paper. */
export const WARM = "#B0521F";

/* The bust's lower edge, shared by every head: the shoulders run off
   the bottom of the round picture, so only the outline above y 250
   is ever seen. */
const BUST_FOOT = "V330 H98 V226 C98,208 103,199 114,191 L146,170 C149,167 152,166 156,166";

/* ---------------------------------------------------------------- *
 * The characters. Parts are [id, class, d]: class is ink, paper,    *
 * hair (ink unless the warm tint is chosen) or skin (always ink).   *
 * eyeAt and mouthAt move the mark's expression lines: the eye is    *
 * drawn about (389, 155) and the mouth about (376, 196), so          *
 * [dx, dy, scale] puts them on another head.                        *
 * ---------------------------------------------------------------- */
const gorillaFace = MARK_FACE.filter(([id]) => !["eye", "smile", "lip"].includes(id));

export const CHARACTERS = {
  gorilla: {
    name: "Gorilla (the mark)",
    head: MARK_HEAD,
    face: gorillaFace,
    eyeAt: [0, 0, 1], mouthAt: [0, 0, 1],
  },

  /* A female gorilla: a lower, rounder crown with no sagittal crest,
     a lighter brow ridge, a smaller muzzle and jaw, a slimmer neck. */
  "gorilla-female": {
    name: "Gorilla, female",
    head: [
      ["body", "hair", `M200,226 C232,219 260,210 278,198 C290,189 295,178 294,166 C293,153 284,143 275,134 L276,117 C281,104 290,94 301,88 C312,82 324,80 336,80.5 C350,81.5 363,87 373,95 C380,101 386,106 390,112 C394,120 398,127 400.5,134 C402.5,140 403.5,146 404,153 L405.5,166 C407,175 409.5,183 410.5,191 C411.5,200 409.5,207 406.5,212 C400.5,222 392.5,229 382.5,233 C374.5,236 366,237 359,237 L358,246 C372,252 386,262 394,277 C399,288 401,300 401,312 V330 H130 V240 C146,234 172,230 200,226 Z`],
      MARK_HEAD[1],
    ],
    face: [
      ["brow", "paper", "M340,155 C340,146 346,138 355,137.5 C363,137.5 370,140 377,143 C384,142 391,141 395,143 C396.5,145.5 397,147.5 397,150 L392,147 L388,149 L385,150.5 L382,149 L378,150.5 L374,149 C366,145 358,144 352,145.5 C346,147 342,151 340,155 Z"],
      ["cheek", "paper", "M335,164 C339,160 344,157 351,156 C357,156 362,157 366,158.5 C361,160 358,161 355,162.5 C349,163 342,163.5 335,164 Z"],
      ["muzzle", "paper", "M339,180 C340,176 342,173 344,172 C349,168 354,166 357,163 L365,161.5 L378,160.5 L384,163.5 L390,162 L396,162 C398.5,165 399.5,170 399.5,175 C402,180 403.5,186 403.5,191 C403.5,204 395,216 381,221 C376,222.5 369,222.5 364,220.5 C351,216 341,205 339,193 C338.5,188 338.5,184 339,180 Z"],
      ["nose", "ink", "M366,158.5 C362.5,164 362.5,171.5 368,177 L372.5,177 C369,171.5 368,166 371,160 Z"],
      ["nostril-left", "ink", "M374,167 C375,164.5 379.5,165 382.5,167.5 C385.5,170 385.5,173.5 383.5,174 C380.5,174 377,171.5 375,169.5 C374,168.5 374,168 374,167 Z"],
      ["nostril-right", "ink", "M389.5,169 C389.5,166 392.5,165.5 395,166.5 C397.5,168 399,171 398.5,174.5 C396,173.5 392.5,172.5 391,171.5 C390,171 389.5,170 389.5,169 Z"],
      ["crease", "ink", "M388.5,179.5 L391,179.5 L394,188.5 L392,188.5 Z"],
    ],
    eyeAt: [0, 0.5, 1], mouthAt: [-1.5, -2.5, 0.92],
  },
};

/* The tuft: three short locks on the crown, the same female otherwise. */
CHARACTERS["gorilla-female-tuft"] = {
  ...CHARACTERS["gorilla-female"],
  name: "Gorilla, female, with a tuft",
  head: [
    ...CHARACTERS["gorilla-female"].head,
    ["tuft", "hair", "M316,86 C315,79 317,72 323,68 C325,73 327,76 330,78 C331,72 335,68 341,66 C339,71 339,76 341,81 C344,78 348,77 352,78 C348,81 346,85 346,89 Z"],
  ],
};

/* Hair that hangs, as shingles: points run tip, notch, tip, notch...
   Each tip-to-notch side is a lock's long outer edge, curved out a
   little; each notch-to-tip side is the short underside of the next. */
function locks(pts, bulge = 0.18) {
  let d = "";
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
    const dx = x1 - x0, dy = y1 - y0;
    const long = k % 2 === 1;
    const b = long ? bulge : -0.12;
    const c1 = [f(x0 + dx * 0.25 + dy * b), f(y0 + dy * 0.25 - dx * b)];
    const c2 = [f(x0 + dx * 0.7 + dy * b), f(y0 + dy * 0.7 - dx * b)];
    d += ` C${c1} ${c2} ${x1},${y1}`;
  }
  return d;
}

/* The orangutan: a high dome with a few hairs standing, little brow,
   small eyes, a broad pale muzzle that juts with flat nostrils, no ear
   to be seen, and long hair hanging in locks behind the head and under
   the chin. */
const ORANG_BACK = [[236,252], [298,192], [264,206], [300,162], [258,176], [300,136], [262,146], [292,122], [283,118]];
const ORANG_FRONT = (flanged) => flanged
  ? "C392,108 398,114 405,117 C415,122 421,132 421.5,145 C422,156 417,163 410,167 C415,177 418.5,189 418,200 C417.5,211 412.5,219 404,225"
  : "C392,110 396,120 397,130 C399,136 399.5,142 399,148 C400,156 403.5,163 408.5,171 C414.5,181 418,193 417.5,203 C417,213 412,220 404,225";
const ORANG_BEARD = [[404,225], [394,240], [388,228], [376,246], [370,233], [356,250], [352,238], [338,254]];
const ORANG_TOP = " C285,108 291,96 300,89 C299,82 296,76 291,72 C299,73 305,77 309,83 C310,76 312,70 318,66 C318,72 320,77 323,81 C326,75 331,71 338,69 C335,74 335,79 336,83 C356,84 372,90 384,99 ";
const orangBody = (flanged) => `M150,330 V272 C188,266 220,260 244,252` + locks(ORANG_BACK) + ORANG_TOP
  + ORANG_FRONT(flanged) + locks(ORANG_BEARD, 0.16) + ` L340,330 Z`;
/* The bare face, ink in every build: only the warm tint shows it. */
const orangSkin = (flanged) => flanged
  ? "M352,121 C372,117 392,116 405,119 C415,124 419,133 419,145 C419,155 415,161 408,166 C413,176 416,188 415.5,199 C415,210 410,218 401,223 C388,231 365,231 350,222 C338,206 334,186 334,166 C334,147 340,131 352,121 Z"
  : "M356,126 C374,123 388,124 395,129 C397,136 397.5,142 397,148 C398,157 401.5,164 406.5,172 C412,182 415.5,193 415,203 C414.5,212 410,219 402,223 C388,230 366,230 352,221 C341,206 337,188 338,170 C339,152 345,136 356,126 Z";
const ORANG_FACE = [
  ["brow", "paper", "M364,143 C370,137 378,134.5 386,134.5 C392,134.5 396,136.5 397.5,139.5 L397,144 C392,141.5 384,141 377,142 C372,142.8 368,143.6 364,143 Z"],
  ["muzzle", "paper", "M347,192 C347,177 355,166 368,163 C376,161.5 386,161 394,161.5 C399,162 402,164.5 404.5,168.5 C408.5,176 411,184 411.5,193 C412,206 404,217 391,221 C381,224 368,223 358,217 C351,211 347,202 347,192 Z"],
  ["nostril-left", "ink", "M382,167.5 C384.5,165.6 389,165.6 391.5,167.4 C390,170 384.6,170.4 382,167.5 Z"],
  ["nostril-right", "ink", "M395.6,167.4 C397.6,166 400.6,166.2 402.4,167.8 C401,170.2 397.4,170.2 395.6,167.4 Z"],
];

/* Small and soft: a paper almond in the dark hollow under the brow,
   the lid resting a little low, the back corner drooping. */
const ORANG_EYES = [
  { cx: 376, cy: 152, w: 19.5, ht: 6.2, hb: 5, r: 3.4, ground: "ink", lid: 0.2, tilt: -5, stroke: 3.8, lidLine: 2.4 },
  /* the far eye, past the bridge of the nose */
  { cx: 393, cy: 151.4, w: 8.4, ht: 5.4, hb: 4.4, r: 2.4, ground: "ink", lid: 0.2, tilt: -2, stroke: 3, lidLine: 2 },
];

export const ORANGUTANS = {
  orangutan: {
    name: "Orangutan",
    head: [["body", "hair", orangBody(false)], ["skin", "skin", orangSkin(false)]],
    face: ORANG_FACE,
    eyeAt: [-2, -2, 1.15], mouthAt: [1, 4, 0.92], eyes: ORANG_EYES, pale: true,
  },
  "orangutan-flanged": {
    name: "Orangutan, flanged",
    head: [
      ["body", "hair", orangBody(true)],
      ["skin", "skin", orangSkin(true)],
      ["flange", "paper", "M348,120 C326,124 309,144 308,170 C307,198 322,220 344,232 C337,216 333,196 333.5,174 C334,152 338,134 348,120 Z"],
    ],
    face: ORANG_FACE,
    eyeAt: [-2, -2, 1.15], mouthAt: [1, 4, 0.92], eyes: ORANG_EYES, pale: true,
  },
};
for (const [k, v] of Object.entries(ORANGUTANS)) {
  CHARACTERS[k] = v;
  CHARACTERS[`${k}-warm`] = { ...v, name: `${v.name}, warm hair`, warm: true };
}

/* The chimpanzee: big round ears that stand out from the head, a flat
   low crown, a pale face from the brow to the chin, a brow ridge that
   juts, and a long upper lip and wide mouth pushed forward. */
CHARACTERS.chimpanzee = {
  name: "Chimpanzee",
  head: [
    ["body", "hair", "M150,330 V258 C198,250 236,236 258,218 C274,205 284,194 290,182 C294,168 293,150 292,130 C289,110 296,94 310,87 C324,80 342,79 357,83 C371,87 383,97 392,110 C398,118 404,125 407,131 C409,136 408,141 403,144 C399,147 397,152 398,158 C401,164 407,170 412,176 C417,183 420,191 419.5,198 C419,205 416,210 411,214 C406,219 399,223 392,226 C383,230 373,233 364,234 L360,246 C370,256 378,270 382,290 L382,330 Z"],
    ["ear", "hair", "M300,128 C314,128 323,141 322,158 C321,176 311,188 297,188 C283,188 273,176 274,158 C275,140 286,128 300,128 Z"],
    ["ear-inner", "paper", "M299,135.5 C309,135.5 315.5,145 315,158 C314.5,171 307.5,180.5 298,180.5 C288.5,180.5 281,171 281.5,158 C282,145 289,135.5 299,135.5 Z"],
    ["ear-fold", "ink", "M305,147 C300,143 293,145 290,151 C287,158 289,167 295,171 C292,165 292,157 295,152 C297,149 301,148 305,147 Z"],
  ],
  face: [
    ["brow", "paper", "M338,152 C338,141 347,133 360,131 C374,129 391,128.5 402,131 C404,134.5 403.5,138.5 400,141.5 C391,140.5 383,140.5 375,142 C362,144 348,147.5 338,152 Z"],
    ["mask", "paper", "M336,180 C335,166 338,156 346,152 C356,149.5 368,148 380,147.5 C387,147.3 392,147.5 395,148.5 C394,152.5 394,157 396,161 C399,165.5 404,170.5 408,175.5 C413.5,182 413.5,190 413,197 C412.5,204 409,209.5 403.5,213.5 C397,218 389.5,220.5 381,221 C366,222.5 350,214 342,202 C338,195 336,188 336,180 Z"],
    ["nostril-left", "ink", "M388,170 C389,167.5 393,167 395.5,169 C396.5,171 394.5,173 391.5,173 C389.5,173 388,172 388,170 Z"],
    ["nostril-right", "ink", "M400,169.5 C401,167.5 404,167.5 405.5,169.5 C406,171.5 404.5,173 402.5,173 C401,173 400,171.5 400,169.5 Z"],
  ],
  eyeAt: [-1, 0, 1.2], mouthAt: [2, 7, 0.95],
  /* In the pale mask: an ink rim whose heavy top is the upper lid, a fold
     above it, a small dark iris with a glint. */
  eyes: [
    { cx: 374, cy: 155, w: 15.5, ht: 4.8, hb: 4, r: 3, ground: "paper", tilt: -4, stroke: 3.6, crease: true },
    { cx: 389.6, cy: 154.4, w: 7, ht: 4.4, hb: 3.6, r: 2.2, ground: "paper", tilt: -2, stroke: 2.8, rim: 0.6 },
  ],
};

/* A mandrill: a long, deep muzzle running forward and a little down
   from under a heavy brow to a broad nose; two thin grooves along its
   length; a narrow ridge down its top; a pale pointed beard; a small
   crest on the crown behind the bandana; small eyes under the brow.
   The colored version keeps the mandrill's own red, blue and gold as
   fixed accents, an exception like the warm orangutan's hair. */
export const MANDRILL_COLORS = { red: "#C2352F", blue: "#3E7CC7", gold: "#C9971C" };
const MANDRILL_BODY = `M238,166 C250,158 262,146 270,132 L278,112 C282,100 290,92 302,88 C306,84 309,80 312,76 C316,79 318,82 320,85 C322,80 324,76 326,72 C330,76 333,80 334,83 C336,79 338,76 340,73 C344,77 346,81 348,85 C364,88 376,94 384,100 C391,108 395,116 397,124 C400,127 403,130 405,134 C406,137 406,139 405,141 L417,157 C421,160 423.5,165 423.5,171 C423.5,177 421,182 416.5,185 C415,189 414.5,194 414,198.5 C412.5,200 409,204 403,207.5 C397,211 392,213 389,215 L380,233 C376,237 365,242 356,248 C372,254 390,264 400,280 C406,290 409,300 409,312 ${BUST_FOOT} Z`;
const M_BROW = ["brow", "paper", "M342,148 C341,136 350,127 362,126 C372,125.5 380,129 386,133 C392,132 398,132 402,134 C404,137 404,140 402,143 L397,140.5 L393,142.5 L389,144.5 L385,142.5 L381,144.5 L377,142.5 L373,144 C366,140 358,139.5 352,141 C347,142.5 344,145 342,148 Z"];
const M_MUZZLE = ["muzzle", "paper", "M342,165 C350,160.4 361,158.6 372,158 L398,155.5 C402,155.5 405,157 407,159.5 L412,165 C410.8,170 410.5,175 410.8,180 C410.6,183 409.6,185.6 407.4,187.6 C400,195 390,201 378,204 C368,206 359.5,204 354,198.5 C348,192.5 344,180 342,165 Z"];
/* The colored mandrill's own muzzle, as the animal's: a long red ridge runs
   along the top of the snout from under the brow into the red nose; below
   it the blue cheek swells along the side and tapers toward the back; three
   grooves follow its curve. The grooves are dark on the blue on both pages
   (a fixed dark here, the page's own dark in art/avatars/apes.mjs, which
   takes these parts from here). The pale muzzle below stays as the lip. */
export const MANDRILL_MUZZLE = [
  ["cheek", "blue", "M352,163.4 C360,160 368,158.4 376,157.8 L398,155.4 C402.6,155.2 406,156.8 408.4,159.6 L412.6,164.8 C411.4,168.4 411,171.6 411,174.6 C404,178.6 394,181.6 382,182.6 C371,183.4 361,181.6 355,177.4 C350.6,174.2 349,168.4 352,163.4 Z"],
  ["ridge-top", "red", "M350,161.6 C358,158.6 366,157.6 374,157.2 L398,154.8 C402,154.8 405.5,156.4 407.5,159 L413,165 C412,167 411.4,169 411.2,171 C408,166.6 403.6,164.6 398.4,164.4 L376,164 C366,163.8 357,163.2 350,161.6 Z"],
];
export const MANDRILL_GROOVES = "M357,168.4 C370,167.6 390,168.2 407.6,171.4 M358.8,173.8 C372,174 391,174.4 408.6,175.2 M365,179.2 C376,180 389,179.6 400,178";
export const GROOVE_DARK = "#1B1B1B";
const M_GROOVES = [
  ["groove-1", "ink", "M356,164.6 C372,160.8 392,160.8 407.8,164.4 C392,162.9 372,163.8 356.4,166.6 C355.4,166.2 355.4,165 356,164.6 Z"],
  ["groove-2", "ink", "M360,177 C376,171.4 394,168.6 409.8,169.6 C394,170.8 376,174.2 360.6,179.2 C359.6,178.8 359.4,177.4 360,177 Z"],
];
const M_BEARD = (cls) => ["beard", cls, "M362,211 C370,212 378,211 385.5,208.5 C384,214.5 381,220.5 377.5,226 C374,220 369,215 362,211 Z"];
const mandrill = (color) => ({
  name: color ? "Mandrill, in its colors" : "Mandrill",
  head: [["body", "hair", MANDRILL_BODY]],
  face: [
    M_BROW,
    M_MUZZLE,
    ...(color ? MANDRILL_MUZZLE : M_GROOVES),
    color
      ? ["ridge", "red", "M399.5,146.5 L412.8,163 L416,160.5 L403,143.5 Z"]
      : ["ridge", "paper", "M400.5,146 L413.6,162 L415.4,160.8 L402.4,144.6 Z"],
    ...(color ? [["nose", "red", "M412.8,163.5 C416.5,160.5 421,162 422.2,167.5 C423.2,173 421.6,179 417,182.5 C414.8,184 412.6,183.4 411.8,180.5 C410.8,175 410.8,168.5 412.8,163.5 Z"]] : []),
    ["nostril", color ? "ink" : "paper", "M414.5,178.5 C416.5,177 419.5,177.3 420.5,179 C418.5,180.6 416,180.4 414.5,178.5 Z"],
    ...(color ? [["grooves", "groove", MANDRILL_GROOVES]] : []),
    M_BEARD(color ? "gold" : "paper"),
  ],
  accents: color, pale: true,
  eyeAt: [-14, -4, 1], mouthAt: [4, -6, 0.64, -9],
  eyes: [
    { cx: 375, cy: 151, w: 17, ht: 5, hb: 4.2, r: 2.9, ground: "ink", tilt: -3, stroke: 3.6, lidLine: 2.3 },
    { cx: 395.5, cy: 150, w: 8, ht: 4.6, hb: 3.8, r: 2.1, ground: "ink", tilt: 4, stroke: 2.8, lidLine: 1.9 },
  ],
});
CHARACTERS.mandrill = mandrill(false);
CHARACTERS["mandrill-color"] = mandrill(true);

/* ---------------------------------------------------------------- *
 * The picture.                                                      *
 * ---------------------------------------------------------------- */
const C = { cx: 338, cy: 158, r: 88 };
const EYE0 = [389, 155], MOUTH0 = [376, 196];
const moveTo = ([x0, y0], [dx, dy, s, rot = 0]) => `translate(${f(x0 + dx)} ${f(y0 + dy)})${rot ? ` rotate(${rot})` : ""} scale(${s}) translate(${-x0} ${-y0})`;
const EYE_IDS = new Set(["eye"]);
const MOUTH_IDS = new Set(["smile", "lip", "mouth", "teeth"]);
/* The orangutans and the mandrills keep pale skin around the mouth on the
   dark page, with a dark smile and dark mouth lines, as their body drawings
   do (art/avatars/apes.mjs; owner, 5 December 2026). Swapped, the pale
   muzzle would turn black and the smile light, a scream. So the muzzle and
   the lines on it, and the mouth, are class "muzzle" (pale) and "feature"
   (dark): paper and ink on a light page, two fixed tones on a dark one. */
const MUZZLE_IDS = new Set(["muzzle"]);
const FEATURE_IDS = new Set(["nostril-left", "nostril-right", "groove-1", "groove-2"]);
const toneClass = (ch, [id, cls], mouth) => !ch.pale ? cls
  : mouth ? (cls === "ink" ? "feature" : cls === "paper" ? "muzzle" : cls)
  : MUZZLE_IDS.has(id) ? "muzzle" : FEATURE_IDS.has(id) ? "feature" : cls;
const TONES = { muzzle: `light-dark(var(--paper-c), ${APE_PALE})`, feature: `light-dark(var(--ink-c), ${APE_DARK})` };

export const STYLE = DEPOT_STYLE.replace("</style>", `  .hair { fill: var(--hair, var(--ink-c)); }\n  </style>`);
const GROOVE_STYLE = `fill:none;stroke:${GROOVE_DARK};stroke-width:2;stroke-linecap:round`;
let uid = 0;

/* o: who (a CHARACTERS key), face, markEyes (the mark's eye moved
   onto the head, as first drawn, for comparison), band (a color or null for the mark's
   own), warm (the orangutan's tint), hat, frame, rank, size, file. */
export function picture(o = {}) {
  const ch = CHARACTERS[o.who || "gorilla"];
  const seed = (o.seed || "p") + ++uid;
  const size = o.size || 120;
  const ink = "var(--ink-c)", paper = "var(--paper-c)";
  const bandFill = o.band || ink;
  const hair = (o.warm ?? ch.warm) ? WARM : ink;
  const fill = (cls) => ({ ink, skin: ink, hair, paper, "band-line": paper, band: bandFill, ...MANDRILL_COLORS })[cls];
  const path = ([id, cls0, d], extra = "", mouth = false) => {
    const cls = toneClass(ch, [id, cls0], mouth);
    return `<path data-part="${id}" style="${cls === "groove" ? GROOVE_STYLE : `fill:${TONES[cls] ?? fill(cls)}`}"${extra} d="${d}"/>`;
  };
  const fparts = faceParts(o.face || "original").filter(([id]) => EYE_IDS.has(id) || MOUTH_IDS.has(id));
  const eye = fparts.filter(([id]) => EYE_IDS.has(id)).map((p) => path(p)).join("");
  const mouth = fparts.filter(([id]) => MOUTH_IDS.has(id)).map((p) => path(p, "", true)).join("");
  const body = ch.head.map((p) => path(p)).join("")
    + (ch.under || []).map((p) => path(p)).join("")
    + MARK_BANDANA.map((p) => path(p)).join("")
    + ch.face.map((p) => path(p)).join("")
    + (ch.eyes && !o.markEyes
      ? `<g data-part="eyes">${eyeSvg(ch.eyes, o.face || "original", seed, { ink, paper })}</g>`
      : `<g data-part="eye-at" transform="${moveTo(EYE0, ch.eyeAt)}">${eye}</g>`)
    + `<g data-part="mouth-at" transform="${moveTo(MOUTH0, ch.mouthAt)}">${mouth}</g>`
    + (ch.over || []).map((p) => path(p)).join("");
  const fr = o.frame && FRAMES[o.frame];
  let s = `<defs><clipPath id="clip-${seed}"><circle cx="${C.cx}" cy="${C.cy}" r="${C.r}"/></clipPath>${fr && fr.defs ? fr.defs(seed) : ""}</defs>`
    + `<circle class="disc" cx="${C.cx}" cy="${C.cy}" r="${C.r}"/>`
    + `<g clip-path="url(#clip-${seed})">${body}</g>`;
  if (fr) s += fr.draw(seed);
  if (o.hat) s += HEADGEAR[o.hat].draw();
  if (o.rank) {
    const pw = 62;
    s += patchSvg(RANKS.find((r) => r.id === o.rank), { width: pw, inline: true }).replace('class="halo"', 'class="halo-r"')
      .replace("<svg ", `<svg x="${C.cx - C.r - 16}" y="${C.cy + C.r + 18 - f(pw * 34 / 30)}" `);
  }
  const gear = o.hat || o.frame || o.rank;
  const vb = gear ? "204 20 268 268" : `${C.cx - C.r} ${C.cy - C.r} ${2 * C.r} ${2 * C.r}`;
  const head = o.file ? `\n  <title>${o.title || ch.name}</title>\n  ${STYLE}\n  ` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" aria-hidden="true">${head}${s}</svg>`;
}

export { BANDANAS };

/* One character as a file in the manner of mark.svg: the head cut in
   its disc, the layers head, bandana and face, the mark's own bandana,
   and the expression lines in two groups whose transforms place the
   mark's ten faces (lib/og/picture.js) on this head. */
export function fileSvg(who) {
  const ch = CHARACTERS[who];
  const warm = !!ch.warm;
  const p = ([id, cls, d], mouth = false) => `    <path id="${id}" class="${toneClass(ch, [id, cls], mouth)}" d="${d}" />`;
  const fp = faceParts("original");
  const eye = fp.filter(([id]) => EYE_IDS.has(id)), mouth = fp.filter(([id]) => MOUTH_IDS.has(id));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${C.cx - C.r} ${C.cy - C.r} ${2 * C.r} ${2 * C.r}" width="512" height="512">
  <title>${ch.name}</title>
  <!-- A base character for member pictures, drawn fresh in the mark's manner
       (src/assets/img/mark/mark.svg), in the mark's 512 units, cut as the head picture
       (circle 338, 158, r 88). Colors: the custom properties ink, paper and bandana, as in the mark.${warm ? `
       The hair is the fixed warm tint ${WARM}, an exception for the owner to approve;
       the bare face stays ink.` : ""}${ch.accents ? `
       The red ridge and nose, blue grooved cheeks and gold beard are fixed accents, an
       exception for the owner to approve.` : ""}
       The bandana is the mark's own, path for path, so every Depot hat and bandana fits.
       ${ch.eyes ? "The eyes are drawn for this head: one group per face (#eye-original shows; the\n       others are hidden until chosen). " : "#eye-at moves the mark's eye onto this head. "}#mouth-at moves the mark's smile, lip,
       mouth and teeth onto this head for any of the ten faces, unchanged. -->
  <style>
    svg { --ink-c: var(--ink, #111); --paper-c: var(--paper, #fff); }
    .ink, .skin { fill: var(--ink-c); }
    .hair { fill: ${warm ? WARM : "var(--ink-c)"}; }
    .paper, .band-line, .disc { fill: var(--paper-c); }
    .band { fill: var(--bandana, var(--ink-c)); }${ch.pale ? `
    .muzzle { fill: ${TONES.muzzle}; }
    .feature { fill: ${TONES.feature}; }` : ""}${ch.accents ? `
    .red { fill: ${MANDRILL_COLORS.red}; } .blue { fill: ${MANDRILL_COLORS.blue}; } .gold { fill: ${MANDRILL_COLORS.gold}; }
    .groove { fill: none; stroke: ${GROOVE_DARK}; stroke-width: 2; stroke-linecap: round; }` : ""}
  </style>
  <clipPath id="cut"><circle cx="${C.cx}" cy="${C.cy}" r="${C.r}" /></clipPath>
  <circle class="disc" cx="${C.cx}" cy="${C.cy}" r="${C.r}" />
  <g clip-path="url(#cut)">
  <g id="head">
${ch.head.map((x) => p(x)).join("\n")}
  </g>
  <g id="bandana">
${MARK_BANDANA.map((x) => p(x)).join("\n")}
  </g>
  <g id="face">
${ch.face.map((x) => p(x)).join("\n")}
${ch.eyes
    ? EYE_STATES.map((st) => `    <g id="eye-${st}"${st === "original" ? "" : ' display="none"'}>${eyeSvg(ch.eyes, st, st, { ink: "var(--ink-c)", paper: "var(--paper-c)" })}</g>`).join("\n")
    : `    <g id="eye-at" transform="${moveTo(EYE0, ch.eyeAt)}">\n${eye.map((x) => p(x)).join("\n")}\n    </g>`}
    <g id="mouth-at" transform="${moveTo(MOUTH0, ch.mouthAt)}">
${mouth.map((x) => p(x, true)).join("\n")}
    </g>
  </g>
  </g>
</svg>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const keys = Object.keys(CHARACTERS).filter((k) => k !== "gorilla");
  for (const k of keys) writeFileSync(join(OUT, `${k}.svg`), fileSvg(k));
  console.log("wrote", keys.length);
}
