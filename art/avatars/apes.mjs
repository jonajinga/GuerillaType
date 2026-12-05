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
import { CHARACTERS, MANDRILL_COLORS, MANDRILL_GROOVES, WARM } from "../primates/draw.mjs";
import { svg, POSES, layout } from "./body.mjs";
import { RESTING } from "./body-contact.mjs";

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

/* The mandrill in its colors, on the body: the muzzle is the one drawn for
   the member picture (MANDRILL_MUZZLE and MANDRILL_GROOVES, art/primates/
   draw.mjs). Here the grooves are the page's own dark on both pages (see
   MUZZLE below) and are drawn last, over the face. */
const FEATURE_ = "var(--ape-feature, var(--ink-c))";
const MANDRILL_GROOVES_SVG = `<path d="${MANDRILL_GROOVES}" fill="none" stroke="${FEATURE_}" stroke-width="2" stroke-linecap="round"/>`;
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
  "mandrill-color": (face) => face.filter(([id]) => id !== "grooves"),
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
      if (key === "mandrill-color") s += MANDRILL_GROOVES_SVG;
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
   limbW thins or thickens every limb, coat colors the whole body with the
   hair, and fur adds what stands out past an edge: the orangutan's shaggy
   locks, the mandrill's short tail. poses holds what one ape's
   proportions change in one pose (see APE_POSES below). */
const tuft = ([bx, by], [dx, dy], len, wd, bend = 0.12) => {
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, h = wd / 2;
  const tip = [bx + ux * len, by + uy * len], c = len * 0.55;
  const p1 = [bx + nx * h, by + ny * h], p2 = [bx - nx * h, by - ny * h];
  const q = (p, k) => `${f(p[0] + ux * c + nx * len * bend * k)},${f(p[1] + uy * c + ny * len * bend * k)}`;
  return `M${f(p1[0])},${f(p1[1])} Q${q(p1, 1)} ${f(tip[0])},${f(tip[1])} Q${q(p2, 1)} ${f(p2[0])},${f(p2[1])} Z`;
};
const HAIR_FILL = "var(--body-c, var(--ink-c))";
const fur = (list) => `<path fill="${HAIR_FILL}" d="${list.map((t) => tuft(...t)).join("")}"/>`;
/* Hair on the torso's back, in the torso's frame. Standing or sitting
   upright the long locks hang from the back edge and the rump; on all
   fours they hang from the rump and the belly; lying down, the back is on
   the floor, so the locks stand along the top of the slab instead. */
const ORANG_TORSO = ({ up, pitch, ground }) => {
  // a lock hangs no lower than the floor (ground, in this frame), whatever its length
  const L = (list) => fur(list.map(([b, d, len, wd, bend]) => [b, d, d[1] > 0.2 ? Math.min(len, (ground - 6 - b[1]) / d[1]) : len, wd, bend]).filter((t) => t[2] >= 12));
  if (pitch >= 60) return fur([[[118, -150], [1, -0.1], 22, 14], [[118, -112], [1, 0.1], 26, 15], [[118, -74], [1, 0.1], 22, 14], [[118, -40], [1, 0.2], 18, 12]]);
  if (up) return L([[[-100, -196], [-0.55, 0.84], 40, 22, 0.1], [[-102, -154], [-0.5, 0.87], 50, 24, 0.1], [[-102, -110], [-0.45, 0.89], 56, 26, 0.1], [[-100, -66], [-0.4, 0.92], 54, 24, 0.1], [[-92, -26], [-0.3, 0.95], 44, 22, 0.1], [[-62, -240], [-0.4, -0.9], 22, 12], [[-26, -245], [-0.15, -1], 18, 10]]);
  return L([[[-52, -150], [-0.55, 0.84], 40, 22, 0.1], [[-54, -112], [-0.5, 0.87], 50, 24, 0.1], [[-54, -72], [-0.45, 0.89], 54, 24, 0.1], [[-46, -30], [-0.35, 0.94], 44, 22, 0.1], [[-34, -204], [-0.4, -0.92], 22, 12], [[8, -210], [-0.15, -1], 18, 10], [[60, -213], [0.1, -1], 16, 9]]);
};
/* Locks that hang from the lower edge of each bone of an arm, straight
   down in the world, longer toward the elbow. Each is rooted inside the
   arm, so it is one shape with it. */
const ORANG_LIMB = ({ kind, pivot, k, l1, l2, w, hand }) => {
  // (the hand on the keys or the book keeps its forearm clean, so they read)
  if (kind !== "arm" || hand === "type" || hand === "hold") return "";
  const bones = [[pivot, k.j, w[0] / 2, w[1] / 2, [0.3, 0.62]], [k.j, k.end, w[1] / 2, w[2] / 2, [0.12, 0.4, 0.68]]];
  const list = [];
  for (const [a, b, ra, rb, ts] of bones) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    // the side that faces down; a bone that runs nearly straight up or down keeps the side that faces back
    if (Math.abs(ny) > 0.35 ? ny < 0 : nx > 0) { nx = -nx; ny = -ny; }
    for (const t of ts) {
      const r = ra + (rb - ra) * t, p = [a[0] + dx * t + nx * (r - 7), a[1] + dy * t + ny * (r - 7)];
      // a lock never hangs below the floor: it ends a little above it
      const len = Math.min(26 + 14 * (1 - t), 446 - p[1]);
      if (len >= 12) list.push([p, [nx * 0.3, 1], len, 15, nx * 0.15]);
    }
  }
  return fur(list);
};
/* The mandrill's short tail, raised: a stub, thick at the root and round
   at the tip, standing out past the rump (none when it lies on its back). */
const MANDRILL_TORSO = ({ up, pitch }) => {
  if (pitch >= 60) return "";
  const [a, b] = up ? [[-96, -62], [-132, -96]] : [[-48, -140], [-82, -176]], ra = 15, rb = 10;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const P = (p, n, r) => `${f(p[0] + nx * n * r)},${f(p[1] + ny * n * r)}`;
  return `<path fill="${HAIR_FILL}" d="M${P(a, 1, ra)} L${P(b, 1, rb)} A${rb},${rb} 0 0 0 ${P(b, -1, rb)} L${P(a, -1, ra)} Z"/>`;
};
export const BODIES = {
  orangutan: { reach: 1.1, armScale: 1.14, warmCoat: true, fur: { torso: ORANG_TORSO, limb: ORANG_LIMB } },
  "orangutan-flanged": { reach: 1.1, armScale: 1.14, warmCoat: true, fur: { torso: ORANG_TORSO, limb: ORANG_LIMB } },
  chimpanzee: { torso: [0.92, 0.95], limbW: 0.9 },
  mandrill: { limbW: 1.02, fur: { torso: MANDRILL_TORSO } },
  "mandrill-color": { limbW: 1.02, fur: { torso: MANDRILL_TORSO } },
};
/* One ape's changes to one pose, where its proportions break the
   gorilla's data (the gorilla's own poses are never touched). Anything a
   pose sets may be replaced; hands is a list of changes to each hand. */
const ORANG_POSES = {
  // hands that sit on the keys, the book or the lap stay where the gorilla's are: the longer arm folds more
  type: { reach: 1 },
  read: { reach: 1 },
  sleep: { reach: 1 },
  // the near arm is tucked under the head: drawn at the gorilla's length, so it lies along the flank
  // and not across the G's keys
  lie: { armScale: 1 },
};
const APE_POSES = {
  orangutan: ORANG_POSES,
  "orangutan-flanged": ORANG_POSES,
  // the slimmer slab sits lower, so a hand on the thigh comes down to meet it
  // and the raised hand steps a little back, off the bandana's tail
  chimpanzee: { pet: { hands: [{ dy: 4.9 }] }, sitChair: { hands: [{ dy: 6.3 }] }, wave: { hands: [{ dx: -4 }] }, dance1: { hands: [{ dx: -4 }] } },
  mandrill: {},
  "mandrill-color": {},
};

/* Every ape's options for the figure and for layout(): what body.mjs takes. */
export const apeOpts = (kind, name) => { const b = BODIES[kind]; return { torso: b.torso, armScale: APE_POSES[kind]?.[name]?.armScale ?? b.armScale, limbW: b.limbW, fur: b.fur }; };

export function apePose(kind, name) {
  const b = BODIES[kind], g = POSES[name], p = { ...g }, adj = APE_POSES[kind]?.[name] ?? {};
  const resting = (i) => (RESTING[name] ?? []).some((r) => r.hand === i);
  const reach = adj.reach ?? b.reach;
  const gor = layout(g);
  const { hands, reach: _r, armScale: _a, ...rest } = adj;
  // A hand on a surface keeps its place, where the gorilla's hand really
  // ends (its own arm may fall a little short of the mark it names), since
  // the surface does not move; a knuckle on the floor stays on it and only
  // reaches farther forward; any other hand reaches farther.
  p.hands = g.hands.map((h, i) => {
    if (resting(i)) {
      const end = i === 0 ? gor.arm[1][1] : gor.far.end;
      return { ...h, at: [f(end[0]), f(end[1])] };
    }
    if (!reach) return h;
    const [hx, hy] = g.hip;
    return { ...h, at: [f(hx + (h.at[0] - hx) * reach), h.kind === "knuckle" && h.at[1] >= 408 ? h.at[1] : f(hy + (h.at[1] - hy) * reach)] };
  });
  Object.assign(p, rest);
  // a change to a hand: dx and dy nudge its place, anything else replaces what it names
  if (hands) p.hands = p.hands.map((h, i) => { const { dx = 0, dy = 0, ...c } = hands[i] ?? {}; return { ...h, ...c, at: [f(h.at[0] + dx), f(h.at[1] + dy)] }; });
  return p;
}

/* A whole ape: kind is a key of HEADS; opts as body.mjs svg, plus warm. */
export function apeSvg(kind, name, { warm = false, ...opts } = {}) {
  const b = BODIES[kind];
  const ink = opts.ink ?? "#111", paper = opts.paper ?? "#fff";
  const o = { ...opts, pose: apePose(kind, name), headSvg: HEADS[kind], hair: warm ? WARM : undefined, coat: warm && b.warmCoat ? WARM : undefined, ...apeOpts(kind, name) };
  const s = svg(name, o);
  if ((kind.startsWith("orangutan") || kind.startsWith("mandrill")) && hexLum(paper) < hexLum(ink)) return s.replace('style="', `style="--ape-muzzle:${mixHex(ink, paper, 0.25)};--ape-feature:${paper};`);
  return s;
}
