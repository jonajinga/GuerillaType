/* The gorilla's whole body for the quarters, drawn in the mark's own
   language (src/assets/img/mark/mark.svg): flat ink and paper, bold
   rounded slabs, limbs parted from the body by slits of the ground,
   the G board on the flank, the head exactly the mark's head.

   The rig works in the mark's 512-unit grid, ground at y = 450, facing
   +x. The torso is the mark's back slab; its pitch runs from 0 (on all
   fours, as the mark stands) to 90 (upright, sitting or standing). The
   head and the G board stay level whatever the pitch, as a gorilla holds
   its head and as the G must read. Arms and legs are two-bone limbs set
   by their end points (inverse kinematics), so a knuckle meets the
   ground, a finger meets a key and a heel meets the floor exactly.

   Colors: --ink, --paper and --bandana, as the mark's file uses them;
   a person's chosen colors are set the same way. */

const r1 = (v) => Math.round(v * 10) / 10;
const rad = (d) => (d * Math.PI) / 180;
const rot = ([x, y], a, [cx, cy] = [0, 0]) => {
  const c = Math.cos(rad(a)), s = Math.sin(rad(a));
  const dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};

/* ---- the mark's head, its face and its bandana, in mark units ------- */
const HEAD_D = "M266,205 C263,186 265,152 270,132 L278,112 C285,98 290,86 296,78 C303,68 314,62 328,62 C342,62 353,70 362,79 C372,89 384,101 390,112 L396,128 C400,131 404,135 405.5,140 L406.5,150 L408,166 C410,176 413,184 415,192 C416,202 414,209 411,215 C404,226 396,236 384,240 C374,243 362,243 355,243 L354,252 C334,262 296,262 280,246 C271,236 267,220 266,205 Z";
const EAR = "M315,141 C316,135 312,131 306,131 C300,131 297,137 297,143 C297,149 300,154 305,158 C303,151 302,145 304,141 C306,137 310,136 315,141 Z";
const BAND = [
  "M281,110 C276,101 270,94 262,90 C254,86 245,84 236,82 C239,92 244,101 251,106 C257,110 264,111 281,111 Z",
  "M281,113 C268,113 256,113 249,116 L233,128 C240,133 252,135 260,132 C266,129 271,124 279,115 Z",
  "M276,111 C278,106 284,104 292,103 L372,95 C378,96 381,99 384,104 L394,125 C380,121 340,118 300,118 L282,117 C277,116 275,114 276,111 Z",
];
const BAND_LINE = "M300,106 L373,98 L383,121 L350,117 L310,114.5 L345,111.5 L330,108.5 Z";
const FACE_PAPER = [
  "M337,155 C336,142 343,128 355,127 C364,127 371,132 378,137 C384,136 392,134 396,137 C398,141 398,145 398,149 L392,145 L388,147 L385,149 L382,147 L378,149 L374,147 C366,142 358,140 352,142 C345,144 339,150 337,155 Z",
  "M333,164 C337,160 342,155 350,153 C357,153 362,155 367,157 C362,159 359,160 356,162 C350,162.5 342,163 333,164 Z",
  "M336,180 C337,176 339,173 341,172 C346,168 352,166 356,162 L364,161 L378,160 L384,163.5 L390,162 L397,162 C400,165 401,170 401,175 C404,180 406,186 406,192 C406,206 396,222 380,228 C375,229.5 367,229.5 362,227 C348,222 337,208 335,194 C335,189 335,184 336,180 Z",
];
const EYE_OPEN = "M383,157.5 C386,155 390,153 395,152.5 C392,156 388,158 383,157.5 Z";
const EYE_SHUT = "M382,156 C386,158.5 391,158.5 396,155 L396.5,157 C391,160.5 386,160.5 381.5,158 Z";
const FACE_INK = [
  "M366,158 C362,164 362,172 368,178 L373,178 C369,172 368,166 371,160 Z",
  "M374,167 C375,164.5 380,165 383,167.5 C386,170 386,174 384,174.5 C381,174.5 377,172 375,170 C374,169 374,168 374,167 Z",
  "M390,169 C390,166 393,165.5 396,166.5 C399,168 401,171 400,175 C397,174 393,173 391,172 C390,171 390,170 390,169 Z",
  "M389,180 L391.5,180 L395,190 L393,190 Z",
  "M342,187 C344,182 347,177 352,175 L355,177 C352,179 351,182 352,184 C358,190 366,194 378,195.5 C390,195 400,191 406,189 L408,194 C400,197 390,200 378,200.5 C366,201 356,196 352,190 C350,187 346,186 342,187 Z",
  "M372,207.5 C384,206 394,203 402,201 C398,205 392,208.5 384,208.5 C380,208.5 376,208 372,207.5 Z",
];
// a small, relaxed smile for a sleeper (pose.mouth "soft"), in place of the wide grin
const MOUTH_SOFT = "M360,192 C367,195.5 376,197 385,196.5 C391,196 396,195 400,193.5 L401.5,197.5 C396,199.5 390,200.5 384.5,201 C376,201.3 367,199.5 360,196 Z";
const NECK = [318, 236]; // where the head sits on the body, in head units

/* ---- the G board (the mark's keyboard), centered on its middle ------- */
export const G_CASE = "M149,202 C149,192.6 156.6,185 166,185 H250 C289,186 323.5,215 323.5,250 H359 V354 C359,363.4 351.4,371 342,371 H166 C156.6,371 149,363.4 149,354 Z";
const G_BAR = "M267,249 H360 V289 H267 C265,289 264,288 264,286 V252 C264,250 265,249 267,249 Z";
export const G_KEYS = [[177, 214, 24, 24], [212, 214, 24, 24], [247, 214, 24, 24], [283, 214, 24, 24], [177, 249, 38, 24], [227, 249, 24, 24], [177, 284, 57, 24], [247, 284, 32, 24], [177, 319, 24, 24], [212, 318, 119, 25]];
const G_MID = [254, 278];

/* ---- the back slab, in torso units: hip pivot at the origin, the
   shoulders up and forward at pitch 0 (the mark's own block), the slab
   running from the rump (x -62) to the chest (x 249) ------------------ */
const TORSO = "M-62,-154 C-62,-172 -57,-181 -46,-189 L-14,-210 C-11,-213 -8,-214 -4,-214 H110 C150,-216 186,-206 212,-182 C236,-160 249,-128 249,-96 V-26 C249,-9 238,6 220,6 H-36 C-51,6 -62,-5 -62,-20 Z";
const T = {
  neck: [176, -150],       // where the head's NECK lands
  shoulderNear: [212, -112],
  shoulderFar: [186, -122],
  hipNear: [30, -8],
  hipFar: [-14, -12],
  board: [96, -102],       // where the G board's middle sits
};

/* ---- the upright slab, for sitting and standing: the seat at the
   origin, the back of the slab at x -110, the chest at x 124, the
   shoulders 248 up. The top-back corner is cut on the slant, as the
   mark's back is. ------------------------------------------------------ */
const TORSO_UP = "M-110,-30 V-188 C-110,-203 -105,-212 -95,-219 L-64,-242 C-60,-245 -56,-247 -51,-247 H58 C98,-247 126,-220 126,-182 V-30 C126,-12 114,0 96,0 H-80 C-97,0 -110,-13 -110,-30 Z";
const U = {
  neck: [52, -232],
  shoulderNear: [78, -186],
  // with the arm raised, the shoulder turns back under the ear
  shoulderRaised: [40, -190],
  shoulderFar: [50, -198],
  hipNear: [44, -14],
  hipFar: [8, -18],
  board: [-20, -108],
};

/* ---- limbs: each a tapered slab with round ends, drawn pointing down
   from its pivot. w0 at the top, w1 at the bottom, len between centers. */
function slab(len, w0, w1) {
  const a = w0 / 2, b = w1 / 2;
  return `M${-a},0 A${a},${a} 0 0 1 ${a},0 L${b},${len} A${b},${b} 0 0 1 ${-b},${len} Z`;
}
/* Gorilla proportions in mark units: long, heavy arms with the forearm
   as thick as the upper arm; short, bowed legs. */
const ARM = { up: 86, fore: 82, w: [80, 66, 70] };
const LEG = { thigh: 42, shin: 38, w: [74, 62, 46] };
/* Sitting on a seat or standing, the legs show their length: a thigh and
   a shin long enough for a knee and an ankle to read (a pose sets
   pose.legs to this). On all fours the short legs stay tucked. */
const LEG_LONG = { thigh: 62, shin: 58, w: [74, 58, 44] };
/* The shin ends flat at the ankle, inside the foot, so no round end
   shows under the sole; its keyline stops short of the ankle. */
function shin(len, w0, w1, cut = 0) {
  const a = w0 / 2, b = w1 / 2;
  return `M${-a},0 A${a},${a} 0 0 1 ${a},0 L${b},${len - cut} H${-b} Z`;
}

/* Hands and feet, drawn at the wrist or ankle, pointing down, palm
   toward +x (the way the figure faces). */
/* Shapes for hands and feet: rounded slabs and capsules, the mark's own
   vocabulary. Each part is its own path, so a near hand's keyline parts
   the fingers with the same slit of the page as the limbs. */
const rr = (x, y, w, h, r) => `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
function cap([x1, y1], [x2, y2], w) {
  const r = w / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M${r1(x1 + nx)},${r1(y1 + ny)} L${r1(x2 + nx)},${r1(y2 + ny)} A${r},${r} 0 0 0 ${r1(x2 - nx)},${r1(y2 - ny)} L${r1(x1 - nx)},${r1(y1 - ny)} A${r},${r} 0 0 0 ${r1(x1 + nx)},${r1(y1 + ny)} Z`;
}
/* Hands are drawn at the wrist, pointing down (+y), the front of the
   figure toward +x. A gorilla's hand is broad and its fingers thick and
   short, the thumb small and set apart. */
/* Every open hand shows five digits: four fingers and a thumb (the
   owner, December 5, 2026). A hand seen from the thumb's far side hides
   it, as a real one would: the knuckle-walking hand, whose thumb stays
   free on the inner side, and a fist gripping a thing. body-check counts
   them. */
// a point drawn level (forward +X, down +Y) in the hand's own frame,
// which points down +y with its front toward +x
const lv = ([X, Y]) => [-Y, X];
export const HANDS = {
  // knuckle-walking: the back of the hand, and the curled fingers as a
  // pad on the ground, notched at the knuckles
  knuckle: {
    parts: [rr(-36, -18, 72, 42, 18), rr(-30, 6, 80, 32, 15)],
    slits: ["M-4,26 V35", "M14,26 V35", "M32,26 V35"],
  },
  // open, palm to the viewer: four thick fingers and a thumb set low
  open: {
    parts: [rr(-36, -16, 72, 56, 22), cap([-27, 30], [-28, 66], 15), cap([-9, 32], [-9, 76], 15), cap([9, 32], [10, 74], 15), cap([27, 30], [29, 62], 15), cap([-30, 8], [-52, 30], 17)],
    slits: ["M-18,40 V70", "M0,42 V80", "M18.5,40 V70"],
  },
  // over the keys, seen from the side: the back of the hand reaches
  // forward from the wrist (the pose turns it to lie nearly level), the
  // four fingers curl down to the keytops one behind another, and the
  // thumb drops toward the space bar under the wrist
  type: {
    // drawn level (forward +X, down +Y) and turned into the hand's frame
    parts: [cap(lv([0, 0]), lv([50, 8]), 34), cap(lv([10, 12]), lv([24, 38]), 13), cap(lv([30, 10]), lv([40, 44]), 12), cap(lv([41, 11]), lv([51, 46]), 12), cap(lv([52, 12]), lv([62, 46]), 12), cap(lv([63, 12]), lv([74, 43]), 12)],
    slits: [[[36, 26], [46, 50]], [[47, 27], [57, 51]], [[58, 27], [69, 50]], [[18, 24], [28, 44]]].map(([a, b]) => `M${lv(a).join(",")} L${lv(b).join(",")}`),
  },
  // a hand at rest, seen from the side, palm down: the back of the hand is
  // a flat paddle, the four fingers lie together along it and their tips
  // curl down over whatever it rests on (a knee, a dog's head), and the
  // thumb is hidden on the far side. Drawn level and turned into the
  // hand's frame, as the typing hand is; a pose sets endAngle -90 to lay
  // it flat, or a little less to follow a slope. The first two parts are
  // its underside, the flat the hand rests on (contact).
  rest: {
    contact: 2,
    parts: [cap(lv([0, 0]), lv([56, 2]), 46), cap(lv([48, 3]), lv([90, 8]), 38), cap(lv([88, 11]), lv([96, 38]), 30)],
    slits: [[[66, -6], [84, 14]], [[78, 2], [96, 24]], [[58, 8], [72, 26]]].map(([a, b]) => `M${lv(a).join(",")} L${lv(b).join(",")}`),
  },
  // a closed fist round a small ball: four fingers curl over it, and the
  // thumb is hidden behind, as in any gripping fist. The ball is drawn
  // under the fingers (a paper ball with an ink edge and a seam).
  ball: {
    under: `<circle cx="52" cy="18" r="27" fill="var(--paper-c)" stroke="var(--ink-c)" stroke-width="5"/><path d="M58,-2 C68,8 68,28 58,38" fill="none" stroke="var(--ink-c)" stroke-width="3.5" stroke-linecap="round"/>`,
    parts: [rr(-34, -16, 62, 56, 20), cap([18, -2], [40, 2], 13), cap([18, 11], [42, 14], 13), cap([18, 24], [41, 27], 13), cap([16, 36], [34, 38], 12)],
    slits: ["M24,4.5 L46,8", "M24,17.5 L47,20.5", "M24,30 L42,33"],
  },
  // holding a book: the fingers wrap forward round its edge
  hold: {
    parts: [rr(-32, -16, 60, 52, 18), cap([16, -2], [42, 3], 13), cap([16, 11], [44, 15], 13), cap([16, 24], [42, 28], 13), cap([14, 36], [36, 39], 12), cap([-12, -10], [12, -26], 16)],
    slits: ["M24,4.5 L50,9", "M24,17.5 L49,21.5", "M24,30 L45,33.5"],
  },
};
/* The foot, at the ankle: a long heavy sole with a rounded heel and
   short broad toes, notched apart. The sole sits on y 14. */
export const FOOT = {
  // the keyline: the sole grown by the slit, flat on the ground line, so
  // nothing of it shows below the foot
  key: "M-45,14 V-2 C-45,-21 -31,-35 -12,-35 H8 C28,-35 41,-29 48,-20 C54,-22 61,-21 67,-15 C76,-8 78,5 74,12 L73,14 Z",
  parts: ["M-38,-2 C-38,-17 -27,-28 -12,-28 H8 C26,-28 38,-21 45,-12 C50,-15 57,-15 62,-10 C69,-5 71,4 68,9 C66,13 62,14 58,14 H-30 C-35,14 -38,10 -38,4 Z"],
  slits: ["M46,-12 L49,6", "M57,-10 L59,6"],
};

/* Two-bone inverse kinematics: from p to target t with bones a and b;
   bend +1 bends the joint toward +x (a knee), -1 toward -x (an elbow
   reaching down and forward bends back). Returns the two bones' angles
   in degrees, measured from straight down, counterclockwise in screen
   space (SVG's rotate), and the joint. */
function ik(p, t, a, b, bend) {
  let dx = t[0] - p[0], dy = t[1] - p[1];
  let d = Math.hypot(dx, dy);
  const max = a + b - 0.01, min = Math.abs(a - b) + 0.01;
  const dd = Math.min(max, Math.max(min, d));
  const base = Math.atan2(dx, dy); // angle from straight down toward +x
  const cosA = (a * a + dd * dd - b * b) / (2 * a * dd);
  const A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const up = base + bend * A; // first bone, from down, toward +x positive
  const j = [p[0] + a * Math.sin(up), p[1] + a * Math.cos(up)];
  const lo = Math.atan2(t[0] - j[0], t[1] - j[1]);
  // SVG rotate(deg) turns a down-pointing slab toward -x for positive deg
  return { a1: -(up * 180) / Math.PI, a2: -(lo * 180) / Math.PI, j, end: [j[0] + b * Math.sin(lo), j[1] + b * Math.cos(lo)] };
}

/* An open book, held up to read: ink boards, paper pages, a gutter. */
const BOOK = `<path d="M-62,-40 L0,-30 L62,-40 V36 L0,46 L-62,36 Z" fill="${"var(--ink-c)"}"/><path d="M-54,-32 L-4,-24 V36 L-54,28 Z M4,-24 L54,-32 V28 L4,36 Z" fill="${"var(--paper-c)"}"/><path d="M-44,-14 L-14,-9 M-34,1.7 L-14,5 M-44,14 L-20,18 M14,-9 L44,-14 M14,5 L44,0" stroke="${"var(--ink-c)"}" stroke-width="4" stroke-linecap="round"/>`;
/* A keyboard on the desk, seen from the side and a little above: an ink
   case with a row of paper keytops along its top, sloping up toward the
   back. The fingertips meet its top at y 0. */
const KEYS = `<path d="M-10,0 L120,-8 L126,16 L-6,26 Z" fill="var(--ink-c)"/><path d="M-2,4 L18,2.8 L19,8.6 L-1,10 Z M24,2.4 L44,1.2 L45,7 L25,8.2 Z M50,0.8 L70,-0.4 L71,5.4 L51,6.6 Z M76,-0.8 L96,-2 L97,3.8 L77,5 Z M102,-2.4 L114,-3.1 L115,2.6 L103,3.4 Z" fill="var(--paper-c)"/>`;
const P = (pt) => `${r1(pt[0])},${r1(pt[1])}`;
const g = (tf, body) => `<g transform="${tf}">${body}</g>`;
const INK = "var(--ink-c)", PAPER = "var(--paper-c)";
/* The body's fill: ink, unless a character colors its whole coat (the
   orangutan's warm hair sets --body-c). Faces stay in ink. */
const BODY = "var(--body-c, var(--ink-c))";
// A part in front of the body is parted from it by a slit of the ground.
const SLIT = 7;
const keyline = (d, tf) => `<path d="${d}" transform="${tf}" fill="none" stroke="${PAPER}" stroke-width="${SLIT * 2}" stroke-linejoin="round"/>`;

function limb(kind, pivot, target, bend, handKind, near, o = {}) {
  const L = kind === "arm" ? ARM : (o.legs ?? LEG);
  const k0 = kind === "arm" ? (o.armScale ?? 1) : 1;
  const l1 = (kind === "arm" ? L.up : L.thigh) * k0, l2 = (kind === "arm" ? L.fore : L.shin) * k0;
  const k = ik(pivot, target, l1, l2, bend);
  // limbW thins or thickens the whole limb (a lighter build); 1 leaves it as drawn
  const lw = o.limbW ?? 1, W3 = L.w.map((v) => v * lw);
  const s1 = slab(l1, W3[0], W3[1]);
  // a shin ends flat inside the foot; a forearm ends round under the hand
  const s2 = kind === "arm" ? slab(l2, W3[1], W3[2]) : shin(l2, W3[1], W3[2]);
  const t1 = `translate(${P(pivot)}) rotate(${r1(k.a1)})`;
  const t2 = `translate(${P(k.j)}) rotate(${r1(k.a2)})`;
  const endA = o.endAngle ?? (kind === "arm" && handKind !== "knuckle" ? k.a2 : 0);
  const tEnd = `translate(${P(k.end)}) rotate(${r1(endA)})${o.flip ? " scale(-1,1)" : ""}`;
  const end = kind === "arm" ? HANDS[handKind] : FOOT;
  // Worn on the hand or foot: a glove takes the hand's own shape in its
  // material, with a cuff at the wrist (fingerless leaves the fingers
  // bare); a shoe takes the foot's shape, with a sole and, for a boot,
  // a shaft round the ankle.
  const w = kind === "arm" ? o.wear?.hands : o.wear?.feet;
  // Gear drawn by its own module in the hand's or foot's frame (wrist at
  // the origin, the hand pointing down +y, the front toward +x): a flare
  // for a gauntlet, a flipper's blade, a watch or a band on the wrist,
  // and in the near hand, a held thing.
  const D = o.wear?.draw ?? {};
  // angle: how far the hand's frame is turned in the world, so a held thing
  // can stand upright; glove: the worn gloves, so a fist matches them; both:
  // both hands are busy (typing or holding a book), so nothing else is held.
  const ctx = { kind, hand: handKind, near, pose: o.poseName, angle: endA, glove: kind === "arm" ? o.wear?.hands : undefined, both: handKind === "type" || handKind === "hold", held: o.held };
  // A held thing brings its own fist, thumb and fingers: the open hand
  // under it is not drawn, so no thumb or finger shows beside the grip.
  const held = kind === "arm" && near && D.held ? D.held(ctx) : "";
  if (held) ctx.gripped = true;
  let out = "", endOut = "";
  if (near && !o.tiny) out += keyline(s1, t1) + keyline(kind === "arm" ? s2 : shin(l2, W3[1], W3[2], 18), t2);
  if ((near || o.split) && !held && !o.tiny) endOut += kind === "arm"
    ? `<g transform="${tEnd}" fill="none" stroke="${PAPER}" stroke-width="${SLIT * 2}" stroke-linejoin="round">${end.parts.map((d) => `<path d="${d}"/>`).join("")}</g>`
    : `<path d="${FOOT.key}" transform="${tEnd}" fill="${PAPER}"/>`;
  out += `<path d="${s1}" transform="${t1}" fill="${BODY}"/><path d="${s2}" transform="${t2}" fill="${BODY}"/>`;
  // a character's own hair on the limb (the orangutan's locks), in world units
  if (o.fur?.limb) out += o.fur.limb({ kind, pivot, k, l1, l2, near, hand: handKind, w: W3 });
  const fillOf = (n) => (w && !(w.fingerless && n > 0) ? w.fill : BODY);
  endOut += `<g transform="${tEnd}">`;
  if (w && kind === "leg" && w.shaft) endOut += `<path d="${rr(-30, -58, 58, 40, 12)}" fill="${w.fill}"/>`;
  if (!held && end.under) endOut += end.under;
  if (!held) endOut += end.parts.map((d, n) => `<path d="${d}" fill="${fillOf(n)}"/>`).join("");
  if (w && kind === "leg") endOut += `<path d="${rr(-40, 6, 112, 11, 5)}" fill="${w.sole ?? INK}"/>`;
  if (w && kind === "leg" && w.laces) endOut += `<path d="M2,-22 L14,-12 M12,-25 L24,-15 M22,-26 L33,-17" stroke="${w.laces}" stroke-width="4" stroke-linecap="round"/>`;
  if (w && kind === "arm" && !held) endOut += `<path d="${rr(-40, -28, 80, 18, 8)}" fill="${w.cuff ?? w.fill}"/>`;
  if (kind === "arm" && D.hand) endOut += D.hand(ctx);
  if (kind === "leg" && D.foot) endOut += D.foot(ctx);
  if (kind === "arm" && D.wrist) endOut += D.wrist(ctx);
  endOut += held;
  // fingers and toes are notched apart by a cut of the page, as the
  // mark's legs are parted from its body; small figures drop them
  // (art/STANDARD.md, section 4)
  if (!w?.noSlits && !held && !o.flat) for (const sl of end.slits) endOut += `<path d="${sl}" stroke="${PAPER}" stroke-width="5" stroke-linecap="round"/>`;
  endOut += `</g>`;
  if (o.split) return [out, endOut];
  return out + endOut;
}

/* The seat: a low floor cushion, its top at the seat (y 0) and its foot on
   the ground (y h), wider than the slab so it shows on both sides. Paper
   with an ink edge and a seam, so it reads on both pages; at small sizes
   (flat) the seam drops. */
function seat(h, flat) {
  const t = -8, x0 = -126, x1 = 104;
  h -= 3; // the ink edge ends on the ground line
  const d = `M${x0 + 10},${t} H${x1 - 10} C${x1 - 2},${t} ${x1 + 4},${t + 6} ${x1 + 4},${r1(t + h * 0.45)} C${x1 + 4},${h - 8} ${x1 - 2},${h} ${x1 - 10},${h} H${x0 + 10} C${x0 + 2},${h} ${x0 - 4},${h - 8} ${x0 - 4},${r1(t + h * 0.45)} C${x0 - 4},${t + 6} ${x0 + 2},${t} ${x0 + 10},${t} Z`;
  const seam = flat ? "" : `<path d="M${x0 + 4},${r1(h * 0.5)} C${x0 + 60},${r1(h * 0.5 + 4)} ${x1 - 60},${r1(h * 0.5 + 4)} ${x1},${r1(h * 0.5)}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
  return `<path d="${d}" fill="${PAPER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${seam}`;
}

const footAngleOf = (pose, i) => (Array.isArray(pose.footAngle) ? pose.footAngle[i] : pose.footAngle); // [near, far] or one for both
const PILLOW0 = 160;
const headLift = (pose) => (pose.pillow == null ? 0 : pose.pillow - PILLOW0);
/* The pillow: a plump paper slab with an ink edge and a seam, its top
   `top` units above the ground (y 450) under the head, wider than the
   head. at: [dx, dy] moves it from the neck. */
function pillow(neck, top, at = [-70, 0]) {
  const h = top, x0 = neck[0] + at[0] - 125, x1 = neck[0] + at[0] + 125, y1 = 447, y0 = y1 - h + at[1];
  const d = `M${x0 + 28},${y0} H${x1 - 28} C${x1 - 8},${y0} ${x1 + 2},${y0 + 12} ${x1 + 2},${r1(y0 + h / 2)} C${x1 + 2},${y1 - 12} ${x1 - 8},${y1} ${x1 - 28},${y1} H${x0 + 28} C${x0 + 8},${y1} ${x0 - 2},${y1 - 12} ${x0 - 2},${r1(y0 + h / 2)} C${x0 - 2},${y0 + 12} ${x0 + 8},${y0} ${x0 + 28},${y0} Z`;
  return `<path d="${d}" fill="${PAPER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${x0 + 16},${r1(y0 + h * 0.5)} C${x0 + 70},${r1(y0 + h * 0.5 + 5)} ${x1 - 70},${r1(y0 + h * 0.5 + 5)} ${x1 - 16},${r1(y0 + h * 0.5)}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
}

/* A pose: where the hip is, the torso's pitch, the head's tilt, and the
   four ends: hands (with their kind) and feet, each [x, y] in the world.
   bends: elbows usually -1 (they point back), knees +1 (forward). */
export function figure(pose, o = {}) {
  const pitch = pose.pitch ?? 0;
  const hip = pose.hip;
  const A = pose.up ? U : T, TD = pose.up ? TORSO_UP : TORSO;
  const [tsx, tsy] = o.torso ?? [1, 1];
  const W = (pt) => { const q = rot([pt[0] * tsx, pt[1] * tsy], -pitch); return [hip[0] + q[0], hip[1] + q[1]]; };
  // pose.pillow is the height of a pillow under a sleeper's head, its top
  // that many units above the floor. The head rests on it: a pillow of
  // PILLOW0 units holds the head where the slab puts it, a lower one lets
  // it down and a higher one lifts it.
  const lift = headLift(pose);
  const neck = ((n) => [n[0] + (pose.headAt?.[0] ?? 0), n[1] - lift + (pose.headAt?.[1] ?? 0)])(W(A.neck)), shN = W(pose.raised ? A.shoulderRaised : A.shoulderNear), shF = W(A.shoulderFar);
  const hu = pose.hipUp ?? 0; // legs set higher on the slab, for a seat on the floor
  const hx = pose.hipX ?? 0; // and set forward (or back) along the slab
  const hpN = W([A.hipNear[0] + hx, A.hipNear[1] - hu]), hpF = W([A.hipFar[0] + hx, A.hipFar[1] - hu]), bd = W(A.board);
  const torsoTf = `translate(${P(hip)}) rotate(${r1(-pitch)})${o.torso ? ` scale(${o.torso[0]},${o.torso[1]})` : ""}`;
  const headTf = `translate(${P(neck)}) rotate(${r1(pose.head ?? 0)}) translate(${-NECK[0]},${-NECK[1]})`;
  const bs = pose.board ?? (pose.up ? 0.8 : 1);
  const boardTf = `translate(${P(bd)}) scale(${r1(bs * 100) / 100}) translate(${-G_MID[0]},${-G_MID[1]})`;
  const eye = pose.eyes === "shut" ? EYE_SHUT : EYE_OPEN;
  const hands = pose.hands;
  // far side first: far arm and far leg behind the torso
  let s = "";
  const legs = pose.legs ? LEG_LONG : LEG, flat = !!o.flat || !!o.tiny, tiny = !!o.tiny;
  const [farLeg, farFoot] = limb("leg", hpF, pose.feet[1], 1, null, false, { endAngle: footAngleOf(pose, 1), split: true, limbW: o.limbW, wear: o.wear, legs, flat, tiny });
  // the pillow lies behind everything, under the head and the far arm
  if (pose.pillow && o.pillow !== false) s += pillow(neck, pose.pillow, pose.pillowAt);
  s += farLeg;
  s += limb("arm", shF, hands[1].at, hands[1].bend ?? -1, hands[1].kind, false, { ...hands[1], armScale: o.armScale, limbW: o.limbW, fur: o.fur, wear: o.wear, flat, tiny });
  // A seat the body rests on, behind the near leg and under the slab:
  // a floor cushion in paper with an ink edge. pose.seat turns it on for
  // the sitting poses; o.seat false leaves it to a room's own chair.
  if (pose.seat === true && o.seat !== false) s += `<g transform="translate(${P(hip)})">${seat(450 - hip[1], flat)}</g>`;
  // the pillow under a sleeper's head (pose.pillow, its lift in units);
  // o.pillow false leaves it to a room's own bed
  // the legs come from under the body, as the mark's do
  const [nearLeg, nearFoot] = limb("leg", hpN, pose.feet[0], 1, null, true, { endAngle: footAngleOf(pose, 0), split: true, limbW: o.limbW, wear: o.wear, legs, flat, tiny });
  // standing, the legs come from under the slab; sitting, the near thigh
  // rises in front of it to the knee
  if (!pose.seat) s += nearLeg;
  // A cape hangs from the shoulders behind the body, drawn in the
  // torso's frame; a belt or sash rides over it, in the same frame.
  // ground: where the floor is, in the torso's frame, for a thing set down.
  const Dw = o.wear?.draw ?? {}, tctx = { up: !!pose.up, pitch, back: !!o.back, neck: A.neck, shoulder: A.shoulderNear, board: A.board, hip: A.hipNear, ground: r1((450 - hip[1]) / tsy) };
  // (a sleeper lying down has shed it: pose.cape false)
  if (Dw.cape && pose.cape !== false) s += `<g transform="${torsoTf}">${Dw.cape(tctx)}</g>`;
  // A thing set down while both hands are busy (typing, reading, asleep):
  // leaned or slung behind the back, in the torso's frame, behind the body.
  if (Dw.stow && (pose.stow ?? (hands[0].kind === "type" || hands[0].kind === "hold"))) s += `<g transform="${torsoTf}">${Dw.stow(tctx)}</g>`;
  // hair or a tail that stands out past the slab's edge, in the torso's frame, behind it
  if (o.fur?.torso) s += `<g transform="${torsoTf}">${o.fur.torso({ up: !!pose.up, pitch, ground: r1((450 - hip[1]) / tsy) })}</g>`;
  s += `<path d="${TD}" transform="${torsoTf}" fill="${BODY}"/>`;
  if (pose.seat) s += nearLeg;
  // the feet stand in front of the body's foot, so their toes read
  s += farFoot + nearFoot;
  if (!o.headSvg) s += `<path d="${HEAD_D}" transform="${headTf}" fill="${BODY}"/>`;
  if (pose.boardOn !== false) {
    s += `<g transform="${boardTf}"><path d="${G_CASE}" fill="${PAPER}"/><path d="${G_BAR}" fill="${INK}"/>${(o.tiny ? [] : G_KEYS).map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${INK}"/>`).join("")}</g>`;
  }
  if (Dw.belt) s += `<g transform="${torsoTf}">${Dw.belt(tctx)}</g>`;
  // From behind, a cape lies over the back: in front of the belt and the G.
  if (Dw.capeFront && o.back && pose.cape !== false) s += `<g transform="${torsoTf}">${Dw.capeFront(tctx)}</g>`;
  // the keyboard rests on a small desk, so it never hovers; a room turns
  // the desk off (pose.desk false) and uses its own
  if (pose.prop === "keys") {
    const kx = hands[0].at[0] - 24, ky = hands[0].at[1] + 50;
    if (pose.desk !== false) s += `<path d="M${kx - 40},${ky + 20} H${kx + 156} V${ky + 42} H${kx - 40} Z M${kx + 122},${ky + 42} H${kx + 144} V438 H${kx + 122} Z" fill="${INK}" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<g transform="translate(${P([kx, ky])})">${KEYS}</g>`;
  }
  if (pose.prop === "book") s += `<g transform="translate(${P([hands[0].at[0] + 6, hands[0].at[1] - 34])}) rotate(-16) scale(1.35)">${BOOK}</g>`;
  // The whole head, face included, is drawn before the near arm: the arm
  // nearest the viewer is always in front of everything else, so a hand
  // that crosses the face covers it, as it would. Poses keep the near
  // hand off the face (body-check.mjs measures it).
  if (o.headSvg) s += o.headSvg(headTf, { back: o.back, eyes: pose.eyes });
  else {
    // From behind the face is hidden: the ear, the bandana and its knot remain.
    const face = o.back ? "" : `${FACE_PAPER.map((d) => `<path d="${d}" fill="${PAPER}"/>`).join("")}<path d="${eye}" fill="${PAPER}" class="eye"/>${FACE_INK.map((d, i) => `<path d="${i === 4 && pose.mouth === "soft" ? MOUTH_SOFT : d}" fill="${INK}"/>`).join("")}`;
    s += g(headTf, `<path d="${EAR}" fill="${PAPER}"/>${BAND.map((d) => `<path d="${d}" fill="var(--band-c)" class="tail"/>`).join("")}<path d="${BAND_LINE}" fill="${PAPER}"/>${face}`);
  }
  s += limb("arm", shN, hands[0].at, hands[0].bend ?? -1, hands[0].kind, true, { ...hands[0], held: pose.held, armScale: o.armScale, limbW: o.limbW, fur: o.fur, wear: o.wear, flat, tiny });
  return s;
}

/* Where the near arm runs and where the face is, in world units, so a
   check can prove the arm never crosses the face. */
export function layout(pose, o = {}) {
  const pitch = pose.pitch ?? 0, hip = pose.hip;
  const A = pose.up ? U : T;
  const [tsx, tsy] = o.torso ?? [1, 1];
  const W = (pt) => { const q = rot([pt[0] * tsx, pt[1] * tsy], -pitch); return [hip[0] + q[0], hip[1] + q[1]]; };
  const neck = ((n) => [n[0] + (pose.headAt?.[0] ?? 0), n[1] - headLift(pose) + (pose.headAt?.[1] ?? 0)])(W(A.neck)), head = pose.head ?? 0;
  const H = (pt) => { const q = rot([pt[0] - NECK[0], pt[1] - NECK[1]], head); return [neck[0] + q[0], neck[1] + q[1]]; };
  const k0 = o.armScale ?? 1, sh = W(pose.raised ? A.shoulderRaised : A.shoulderNear), h = pose.hands[0];
  const k = ik(sh, h.at, ARM.up * k0, ARM.fore * k0, h.bend ?? -1);
  // the face: brow, cheek and muzzle, the eye and the mouth (head units)
  const face = [[335, 127], [406, 127], [408, 200], [400, 222], [362, 230], [335, 200]].map(H);
  const bs = pose.board ?? (pose.up ? 0.8 : 1), bd = W(A.board);
  const keys = G_KEYS.map(([x, y, w, hh]) => [bd[0] + (x + w / 2 - G_MID[0]) * bs, bd[1] + (y + hh / 2 - G_MID[1]) * bs]);
  // the legs, as hip, knee and ankle in world units, with the thigh's width
  // at each end, so a check can find the knee and the top of the lap
  const L = pose.legs ? LEG_LONG : LEG, hu = pose.hipUp ?? 0, hxs = pose.hipX ?? 0;
  const legOf = (hipPt, foot) => { const hp = W([hipPt[0] + hxs, hipPt[1] - hu]), q = ik(hp, foot, L.thigh, L.shin, 1); return { hip: hp, knee: q.j, ankle: q.end, w: [L.w[0] * (o.limbW ?? 1), L.w[1] * (o.limbW ?? 1)] }; };
  const legs = { near: legOf(A.hipNear, pose.feet[0]), far: legOf(A.hipFar, pose.feet[1]) };
  const far = pose.hands[1], shF = W(A.shoulderFar), kf = ik(shF, far.at, ARM.up * k0, ARM.fore * k0, far.bend ?? -1);
  const lw = o.limbW ?? 1;
  return { arm: [[sh, k.j, (ARM.w[0] * lw) / 2, (ARM.w[1] * lw) / 2], [k.j, k.end, (ARM.w[1] * lw) / 2, (ARM.w[2] * lw) / 2]], hand: [k.end, 46], face, keys, legs, far: { end: kf.end, elbow: kf.j } };
}

/* Where worn gear attaches, in world units, for a pose: the hat on the
   crown, glasses at the eye, a scarf at the neck, a pack on the back,
   a garment over the torso, and the near hand for a held thing. Each
   gives a point and the angle of the part it rides on. */
export function sockets(pose) {
  const pitch = pose.pitch ?? 0, hip = pose.hip;
  const A = pose.up ? U : T;
  const W = (pt) => { const q = rot(pt, -pitch); return [r1(hip[0] + q[0]), r1(hip[1] + q[1])]; };
  const neck = ((n) => [n[0] + (pose.headAt?.[0] ?? 0), n[1] - headLift(pose) + (pose.headAt?.[1] ?? 0)])(W(A.neck)), head = pose.head ?? 0;
  const H = (pt) => { const q = rot([pt[0] - NECK[0], pt[1] - NECK[1]], head); return [r1(neck[0] + q[0]), r1(neck[1] + q[1])]; };
  return {
    head: { at: H([330, 70]), angle: head },
    face: { at: H([389, 155]), angle: head },
    neck: { at: neck, angle: -pitch },
    back: { at: W(pose.up ? [-80, -150] : [40, -200]), angle: -pitch },
    torso: { at: W(A.board), angle: 0, scale: pose.up ? 0.84 : 1 },
    hand: { at: pose.hands[0].at, angle: pose.hands[0].endAngle ?? 0 },
  };
}

/* The eight poses (walk has two steps). Ground at y = 450. Sitting poses
   rest on a seat (pose.seat) with the hip a cushion's height off the
   floor; standing poses stand on long legs (pose.legs) with a knee and
   an ankle. Feet stand flat: the ankle at y 436 puts the sole on y 450.
   In wave the far hand hangs behind the slab, wholly hidden. */
export const POSES = {
  idle: { hip: [160, 380], feet: [[192, 436], [144, 436]], hands: [{ at: [384, 412], kind: "knuckle", bend: 1 }, { at: [388, 412], kind: "knuckle", bend: 1 }] },
  walk1: { pitch: 2, hip: [160, 378], head: -2, feet: [[214, 436], [124, 436]], hands: [{ at: [356, 412], kind: "knuckle", bend: 1 }, { at: [404, 410], kind: "knuckle", bend: 1 }] },
  walk2: { pitch: -2, hip: [160, 382], head: 2, feet: [[170, 436], [140, 436]], hands: [{ at: [406, 412], kind: "knuckle", bend: 1 }, { at: [410, 412], kind: "knuckle", bend: 1 }] },
  type: { up: true, seat: true, legs: true, prop: "keys", hip: [170, 402], head: 10, feet: [[300, 436], [280, 436]], hands: [{ at: [384, 294], kind: "type", bend: -1, endAngle: -86 }, { at: [358, 290], kind: "type", bend: -1, endAngle: -86 }] },
  read: { up: true, seat: true, legs: true, prop: "book", hip: [170, 402], head: 18, feet: [[300, 436], [280, 436]], hands: [{ at: [368, 264], kind: "hold", bend: -1, endAngle: -80 }, { at: [362, 266], kind: "hold", bend: -1, endAngle: -80 }] },
  stretch: { up: true, legs: true, raised: true, hip: [200, 332], head: 10, feet: [[248, 436], [196, 436]], hands: [{ at: [168, -60], kind: "open", bend: 1, endAngle: 195 }, { at: [340, -110], kind: "open", bend: -1, endAngle: 155 }] },
  wave: { up: true, legs: true, raised: true, hip: [200, 332], head: 0, feet: [[248, 436], [196, 436]], hands: [{ at: [172, -152], kind: "open", bend: 1, endAngle: 172 }, { at: [240, 222], kind: "open", bend: -1, endAngle: 0 }] },
  cheer: { up: true, legs: true, raised: true, hip: [200, 332], head: 6, feet: [[260, 436], [188, 436]], hands: [{ at: [188, -154], kind: "open", bend: 1, endAngle: 168 }, { at: [96, -106], kind: "open", bend: 1, endAngle: 215 }] },
  // lying asleep, head to the left on a pillow (pose.pillow, its lift),
  // knees drawn up a little, the near arm tucked under the head
  lie: { view: [-80, 150, 700, 320], bottom: 450, up: true, seat: "lie", stow: true, held: false, cape: false, legs: true, pitch: 90, pillow: 100, headAt: [-98, 0], pillowAt: [-30, 0], hipX: -60, hip: [420, 340], head: -14, mouth: "soft", eyes: "shut", feet: [[486, 436], [496, 436]], hands: [{ at: [158, 412.7], kind: "knuckle", bend: 1 }, { at: [150, 300], kind: "knuckle", bend: 1 }] },
  // sitting on the floor, legs forward, hands on the knees
  sitFloor: { up: true, seat: "floor", held: false, stow: true, legs: true, hipUp: 30, hipX: 60, footAngle: -72, hip: [130, 448], head: 4, feet: [[340, 412], [318, 412]], hands: [{ at: [184, 412], kind: "knuckle", bend: 1 }, { at: [150, 412], kind: "knuckle", bend: 1 }] },
  // crouched, the near hand reaching forward and down to a dog's head
  pet: { up: true, seat: "crouch", legs: true, held: false, stow: true, pitch: -12, hip: [200, 410], head: 12, feet: [[306, 436], [272, 436]], hands: [{ at: [302, 307.9], kind: "knuckle", bend: 1, endAngle: 0 }, { at: [412, 352.9], kind: "rest", bend: 1, endAngle: -80 }] },
  // winding up: the near fist, with the ball, swung back; the far arm forward
  throw: { up: true, stow: true, legs: true, raised: true, pitch: 14, hip: [200, 334], head: -2, feet: [[296, 436], [160, 436]], hands: [{ at: [86, 62], kind: "ball", bend: 1, endAngle: -122 }, { at: [410, 160], kind: "rest", bend: -1, endAngle: -98 }] },
  // the follow-through: the near hand open, forward, the ball gone
  throw2: { up: true, stow: true, held: false, legs: true, pitch: -14, hip: [214, 338], footAngle: [0, 34], head: 6, feet: [[292, 436], [150, 404]], hands: [{ at: [398, 252], kind: "rest", bend: -1, endAngle: -62 }, { at: [112, 232], kind: "rest", bend: -1, endAngle: 70 }] },
  // a simple sway, arms at different heights
  dance1: { up: true, stow: true, held: false, legs: true, raised: true, pitch: 5, hip: [196, 334], head: 8, feet: [[252, 436], [190, 436]], hands: [{ at: [172, -12], kind: "open", bend: 1, endAngle: 172 }, { at: [330, 236], kind: "rest", bend: -1, endAngle: -55 }] },
  dance2: { up: true, stow: true, held: false, legs: true, pitch: -5, hip: [204, 334], head: -6, feet: [[262, 436], [200, 436]], hands: [{ at: [326, 238], kind: "rest", bend: -1, endAngle: -55 }, { at: [140, 6], kind: "open", bend: 1, endAngle: 168 }] },
  // seated in an armchair (a seat 85 units high), feet flat, hands in the lap
  sitChair: { up: true, seat: true, held: false, stow: true, legs: true, head: 6, hip: [170, 365], feet: [[290, 436], [270, 436]], hands: [{ at: [228, 321.9], kind: "rest", bend: 1, endAngle: -90 }, { at: [214, 326], kind: "rest", bend: -1, endAngle: -90 }] },
  sleep: { up: true, stow: true, seat: true, legs: true, hip: [170, 402], head: 16, eyes: "shut", feet: [[300, 436], [280, 436]], hands: [{ at: [300, 352], kind: "knuckle", bend: -1, endAngle: 0 }, { at: [284, 350], kind: "knuckle", bend: -1, endAngle: 0 }] },
};

/* A whole figure as an SVG, with its own colors. */
/* The view a board shows a figure in: room above the raised hand of the
   tallest pose on the longest-armed ape, and room for the seat and the
   feet below. svg's own default view is kept as it was for callers that
   pass none. */
export const VIEW = [-30, -190, 550, 670];

/* The view that shows one pose whole: the tall view, except for a pose
   that lies down, which is long and low and brings its own (pose.view). */
/* Where the lowest point of a pose lies, as y in the world: the ground
   line (450) for all, and for a pose lying down the bottom of the slab
   and the pillow, which a scene sets on a mattress line. */
export const bottomOf = (name) => (POSES[name] ?? name).bottom ?? 450;
export const viewOf = (name) => (POSES[name] ?? name).view ?? VIEW;

/* A tight view for a small picture (16 and 32 px), by the pose's family:
   on all fours, sitting, or standing with a hand raised. */
export function fit(name) {
  const p = POSES[name] ?? name;
  return p.view ? p.view : p.raised ? [60, -175, 360, 640] : p.up ? [10, -60, 500, 520] : [70, 30, 445, 440];
}

/* flat: the small figure of the detail ladder (art/STANDARD.md, section
   4), on by default at 32 px and under: the slits between fingers and
   toes and the seat's seam drop. tiny, on at 20 px and under: the keys
   of the G and the paper keylines (under 1 px there) drop too, so the
   silhouette, the face, the G's bar and the bandana carry it. seat:
   false leaves the seat out. */
export function svg(name, { size = 192, ink = "#111", paper = "#fff", band = "#C8372D", view = [-20, -110, 520, 580], mirror = false, eyes, extra = "", under = "", pose, back = false, headSvg, hair, coat, torso, armScale, limbW, fur, wear, flat = size <= 32, tiny = size <= 20, seat } = {}) {
  const p = { ...(pose || POSES[name]) };
  if (eyes) p.eyes = eyes;
  const body = figure(p, { back, headSvg, torso, armScale, limbW, fur, wear, flat, tiny, seat });
  const tf = mirror ? `transform="translate(${view[0] * 2 + view[2]},0) scale(-1,1)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${size}" height="${r1((size * view[3]) / view[2])}" style="--ink-c:${ink};--paper-c:${paper};--band-c:${band}${hair ? `;--hair:${hair}` : ""}${coat ? `;--body-c:${coat}` : ""}"><g ${tf}>${under}${body}${extra}</g></svg>`;
}
