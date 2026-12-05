/* The great apes on the gorilla's new body: the orangutan (unflanged and
   flanged), the chimpanzee and the mandrill. Each head is the head drawn
   for the member pictures (art/primates/draw.mjs), cut free of its bust
   by a clip and set on the body the way the mark's own head is: through
   the headSvg option of body.mjs, in the mark's 512 grid, NECK at
   [318, 236]. Where the animal differs, apeSvg changes the pose or the
   torso from outside, since body.mjs takes no such options yet (see the
   notes in the report; the places are marked WRAPPER below).
   Colors: --ink-c, --paper-c, --band-c as body.mjs; --hair for the
   orangutan's warm hair (fixed #B0521F, a choice); the bare face is always ink, so it stays ink on a warm body. */
import { MARK_BANDANA, faceParts } from "../../lib/og/picture.js";
import { eyesSvg as eyeSvg } from "../primates/eyes.mjs";
import { CHARACTERS, MANDRILL_COLORS, WARM } from "../primates/draw.mjs";
import { svg, POSES } from "./body.mjs";

export { WARM, MANDRILL_COLORS };
const f = (n) => +(+n).toFixed(2);
const INK = "var(--ink-c)", PAPER = "var(--paper-c)", HAIR = "var(--hair, var(--ink-c))", BAND = "var(--band-c)";
/* The mandrill's gold, darkened here so it reads on the body in both themes. */
export const MANDRILL_GOLD = "#A27A0C";
const FILL = { ink: INK, skin: INK, hair: HAIR, paper: PAPER, band: BAND, "band-line": PAPER, ...MANDRILL_COLORS, gold: MANDRILL_GOLD };
const part = ([id, cls, d]) => `<path fill="${FILL[cls]}" d="${d}"/>`;

const MOUTH0 = [376, 196];
const moveTo = ([x0, y0], [dx, dy, s, rot = 0]) => `translate(${f(x0 + dx)} ${f(y0 + dy)})${rot ? ` rotate(${rot})` : ""} scale(${s}) translate(${-x0} ${-y0})`;
const MOUTH_IDS = new Set(["smile", "lip", "mouth", "teeth"]);
const mouthParts = faceParts("original").filter(([id]) => MOUTH_IDS.has(id));

/* The cut: everything above a line that runs under the jaw, in head
   units. L is the left edge (past the hair at the back), B the depth at
   the back. The bust's neck and shoulders fall outside it; the body's
   own slab takes over from the jaw down. Per-head so each keeps its
   hair or beard. */
const cut = (L, B, front = [[440, 236], [400, 250], [356, 257]]) =>
  `M${L},0 H470 V${front[0][1]} L${front.map((p) => p.join(",")).join(" L")} C336,266 298,${B} ${L},${B} Z`;
/* the mark's own skull and nape (HEAD_D), a little outside it */
const SKULL = (x1, y1, x2, y2, x3, y3) => `M262,0 H470 V${y1 - 12} L${x1},${y1} L${x2},${y2} L${x3},${y3} C336,266 298,266 280,250 C270,238 262,222 260,205 C258,186 262,152 266,132 L262,108 Z`;
const CUTS = {
  orangutan: cut(280, 206),
  "orangutan-flanged": cut(280, 206, [[440, 236], [410, 238], [370, 252]]),
  chimpanzee: SKULL(440, 240, 420, 250, 366, 258),
  /* the mandrill's bust has a square back: follow the mark's own skull instead */
  mandrill: SKULL(420, 226, 380, 246, 356, 257),
  "mandrill-color": SKULL(420, 226, 380, 246, 356, 257),
};
let uid = 0;

/* The mandrill in its colors, on the body: the muzzle as the animal's. A
   long red ridge runs along the top of the snout from under the brow into
   the red nose; below it the blue cheek swells along the side, ridged by
   three grooves that follow its curve; the pale lip and the mouth below.
   (The member picture in art/primates/draw.mjs still has the flat blue
   band; this replaces it here only.) */
/* the grooves are dark on the blue on both pages (see MUZZLE below) */
const FEATURE_ = "var(--ape-feature, var(--ink-c))";
const MANDRILL_MUZZLE = [
  ["cheek", "blue", "M352,163.4 C360,160 368,158.4 376,157.8 L398,155.4 C402.6,155.2 406,156.8 408.4,159.6 L412.6,164.8 C411.4,168.4 411,171.6 411,174.6 C404,178.6 394,181.6 382,182.6 C371,183.4 361,181.6 355,177.4 C350.6,174.2 349,168.4 352,163.4 Z"],
  ["ridge-top", "red", "M350,161.6 C358,158.6 366,157.6 374,157.2 L398,154.8 C402,154.8 405.5,156.4 407.5,159 L413,165 C412,167 411.4,169 411.2,171 C408,166.6 403.6,164.6 398.4,164.4 L376,164 C366,163.8 357,163.2 350,161.6 Z"],
];
const MANDRILL_GROOVES = `<path d="M357,168.4 C370,167.6 390,168.2 407.6,171.4 M358.8,173.8 C372,174 391,174.4 408.6,175.2 M365,179.2 C376,180 389,179.6 400,178" fill="none" stroke="${FEATURE_}" stroke-width="2" stroke-linecap="round"/>`;
/* The pale muzzle of the orangutan and the mandrill, drawn for dark (art/STANDARD.md, section
   6): inverted, a dark oval with a light smile in it reads as a mouth
   open in a scream. On a dark page the muzzle stays pale (the ink, a
   quarter toward the paper) and the mouth and nostrils turn dark, so the
   smile reads calm on both pages. apeSvg sets the two variables when the
   paper is darker than the ink; a theme's CSS may set them instead. */
const MUZZLE = "var(--ape-muzzle, var(--paper-c))", FEATURE = "var(--ape-feature, var(--ink-c))";
const ORANG_FILL = { muzzle: MUZZLE, "nostril-left": FEATURE, "nostril-right": FEATURE, "groove-1": FEATURE, "groove-2": FEATURE };
const orangPart = ([id, cls, d]) => `<path fill="${ORANG_FILL[id] ?? FILL[cls]}" d="${d}"/>`;
const hexLum = (hex) => {
  const h = hex.replace("#", ""), f6 = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return f6.match(/../g).map((v) => parseInt(v, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
};
const mixHex = (a, b, t) => {
  const p = (h) => { const x = h.replace("#", ""); return (x.length === 3 ? [...x].map((c) => c + c).join("") : x).match(/../g).map((v) => parseInt(v, 16)); };
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const FACES = {
  "mandrill-color": (face) => [...face.filter(([id]) => !["side", "groove-1", "groove-2"].includes(id)).flatMap((p) => (p[0] === "muzzle" ? [p, ...MANDRILL_MUZZLE] : [p]))],
};

function headFor(key, o = {}) {
  const ch = CHARACTERS[key];
  return (headTf, { back, eyes } = {}) => {
    const id = `ape${++uid}`;
    const F = { ink: INK, paper: PAPER };
    let s = `<g transform="${headTf}"><clipPath id="${id}"><path d="${CUTS[key]}"/></clipPath>`;
    /* from behind: hair, ear and bandana only; the bare face stays hidden */
    const heads = back ? ch.head.filter(([pid]) => !["skin", "flange"].includes(pid)) : ch.head;
    s += `<g clip-path="url(#${id})">${heads.map(part).join("")}</g>`;
    s += MARK_BANDANA.map(part).join("");
    if (!back) {
      // the orangutans and the mandrills keep a pale muzzle on both pages
      const orang = key.startsWith("orangutan") || key.startsWith("mandrill");
      s += (FACES[key] ? FACES[key](ch.face) : ch.face).map(orang ? orangPart : part).join("");
      if (key === "mandrill-color") s += MANDRILL_GROOVES;
      s += eyeSvg(ch.eyes, eyes === "shut" ? "calm" : "original", id, F);
      s += `<g transform="${moveTo(MOUTH0, ch.mouthAt)}">${mouthParts.map(orang ? ([i, , d]) => `<path fill="${FEATURE}" d="${d}"/>` : part).join("")}</g>`;
    }
    return s + "</g>";
  };
}

export const HEADS = {
  orangutan: headFor("orangutan"),
  "orangutan-flanged": headFor("orangutan-flanged"),
  chimpanzee: headFor("chimpanzee"),
  mandrill: headFor("mandrill"),
  /* its own red, blue and gold as fixed accents, a choice like the warm hair */
  "mandrill-color": headFor("mandrill-color"),
};

/* What differs in the body, as options of body.mjs: armScale lengthens
   the arms (hands set out to match by reach), torso scales the slab,
   coat colors the whole body with the hair. */
export const BODIES = {
  orangutan: { reach: 1.1, armScale: 1.14, warmCoat: true },
  "orangutan-flanged": { reach: 1.1, armScale: 1.14, warmCoat: true },
  chimpanzee: { torso: [0.92, 0.95] },
  mandrill: {},
  "mandrill-color": {},
};

export function apePose(kind, name) {
  const b = BODIES[kind], p = { ...POSES[name] };
  if (b.reach) {
    const [hx, hy] = p.hip;
    p.hands = p.hands.map((h) => ({ ...h, at: [f(hx + (h.at[0] - hx) * b.reach), f(hy + (h.at[1] - hy) * b.reach)] }));
  }
  return p;
}

/* A whole ape: kind is a key of HEADS; opts as body.mjs svg, plus warm. */
export function apeSvg(kind, name, { warm = false, ...opts } = {}) {
  const b = BODIES[kind];
  const ink = opts.ink ?? "#111", paper = opts.paper ?? "#fff";
  if ((kind.startsWith("orangutan") || kind.startsWith("mandrill")) && hexLum(paper) < hexLum(ink)) {
    const s = svg(name, { ...opts, pose: apePose(kind, name), headSvg: HEADS[kind], hair: warm ? WARM : undefined, coat: warm && b.warmCoat ? WARM : undefined, torso: b.torso, armScale: b.armScale });
    return s.replace('style="', `style="--ape-muzzle:${mixHex(ink, paper, 0.25)};--ape-feature:${paper};`);
  }
  return svg(name, { ...opts, pose: apePose(kind, name), headSvg: HEADS[kind], hair: warm ? WARM : undefined, coat: warm && b.warmCoat ? WARM : undefined, torso: b.torso, armScale: b.armScale });
}
