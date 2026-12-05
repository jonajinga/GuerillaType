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
      s += ch.face.map(part).join("");
      s += eyeSvg(ch.eyes, eyes === "shut" ? "calm" : "original", id, F);
      s += `<g transform="${moveTo(MOUTH0, ch.mouthAt)}">${mouthParts.map(part).join("")}</g>`;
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
  return svg(name, { ...opts, pose: apePose(kind, name), headSvg: HEADS[kind], hair: warm ? WARM : undefined, coat: warm && b.warmCoat ? WARM : undefined, torso: b.torso, armScale: b.armScale });
}
