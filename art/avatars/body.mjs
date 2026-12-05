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
const NECK = [318, 236]; // where the head sits on the body, in head units

/* ---- the G board (the mark's keyboard), centered on its middle ------- */
const G_CASE = "M149,202 C149,192.6 156.6,185 166,185 H250 C289,186 323.5,215 323.5,250 H359 V354 C359,363.4 351.4,371 342,371 H166 C156.6,371 149,363.4 149,354 Z";
const G_BAR = "M267,249 H360 V289 H267 C265,289 264,288 264,286 V252 C264,250 265,249 267,249 Z";
const G_KEYS = [[177, 214, 24, 24], [212, 214, 24, 24], [247, 214, 24, 24], [283, 214, 24, 24], [177, 249, 38, 24], [227, 249, 24, 24], [177, 284, 57, 24], [247, 284, 32, 24], [177, 319, 24, 24], [212, 318, 119, 25]];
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
  shoulderFar: [50, -198],
  hipNear: [44, -14],
  hipFar: [8, -18],
  board: [-6, -118],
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
const LEG = { thigh: 42, shin: 38, w: [74, 64, 60] };

/* Hands and feet, drawn at the wrist or ankle, pointing down, palm
   toward +x (the way the figure faces). */
const HANDS = {
  // on the knuckles: a broad fist with three paper slits between fingers
  knuckle: { ink: "M-34,-6 C-34,-14 -27,-18 -18,-18 H22 C30,-18 36,-12 36,-4 V22 C36,32 28,38 18,38 H-22 C-30,38 -36,32 -36,24 Z", slits: ["M-14,20 V38", "M2,20 V38", "M18,20 V38"] },
  // open, fingers spread (wave, cheer, stretch)
  open: { ink: "M-26,-8 C-26,-16 -20,-20 -12,-20 H14 C22,-20 28,-15 28,-7 V18 L40,6 C45,1 52,4 50,11 L34,40 C32,44 30,46 26,46 L26,74 C26,80 18,80 17,74 L15,52 L10,82 C9,88 1,88 1,82 L1,52 L-6,80 C-7,86 -15,86 -15,80 L-12,50 L-20,72 C-22,78 -30,77 -28,71 L-24,44 C-26,40 -26,34 -26,28 Z", slits: [] },
  // over the keys: curved fingers whose tips land at (0, 40)
  type: { ink: "M-30,-8 C-30,-16 -24,-20 -16,-20 H18 C26,-20 32,-15 32,-7 V20 C32,28 30,34 26,40 L22,44 C20,47 16,47 15,44 L14,38 L8,46 C6,49 2,49 1,46 L0,38 L-6,46 C-8,49 -12,49 -13,46 L-14,38 L-20,44 C-22,47 -26,46 -27,43 C-30,36 -30,28 -30,20 Z", slits: [] },
  // holding: a rounded cup open to +x
  hold: { ink: "M-30,-8 C-30,-16 -24,-20 -16,-20 H16 C24,-20 30,-15 30,-7 V26 C30,36 22,42 12,42 H-12 C-22,42 -30,36 -30,26 Z", slits: ["M30,6 H12", "M30,20 H12"] },
};
const FOOT = "M-30,-6 C-30,-14 -24,-18 -16,-18 H18 C38,-18 54,-8 60,2 C63,8 60,14 52,14 H-24 C-28,14 -30,10 -30,6 Z";
const TOES = ["M34,4 V14", "M46,4 V14"];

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
const BOOK = `<path d="M-62,-40 L0,-30 L62,-40 V36 L0,46 L-62,36 Z" fill="${"var(--ink-c)"}"/><path d="M-54,-32 L-4,-24 V36 L-54,28 Z M4,-24 L54,-32 V28 L4,36 Z" fill="${"var(--paper-c)"}"/><path d="M-44,-14 L-14,-9 M-44,0 L-14,5 M-44,14 L-20,18 M14,-9 L44,-14 M14,5 L44,0" stroke="${"var(--ink-c)"}" stroke-width="4" stroke-linecap="round"/>`;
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
  const L = kind === "arm" ? ARM : LEG;
  const k0 = kind === "arm" ? (o.armScale ?? 1) : 1;
  const l1 = (kind === "arm" ? L.up : L.thigh) * k0, l2 = (kind === "arm" ? L.fore : L.shin) * k0;
  const k = ik(pivot, target, l1, l2, bend);
  const s1 = slab(l1, L.w[0], L.w[1]), s2 = slab(l2, L.w[1], L.w[2]);
  const t1 = `translate(${P(pivot)}) rotate(${r1(k.a1)})`;
  const t2 = `translate(${P(k.j)}) rotate(${r1(k.a2)})`;
  const endA = o.endAngle ?? (kind === "arm" ? k.a2 : 0);
  const tEnd = `translate(${P(k.end)}) rotate(${r1(endA)})${o.flip ? " scale(-1,1)" : ""}`;
  const end = kind === "arm" ? HANDS[handKind] : { ink: FOOT, slits: TOES };
  let out = "";
  if (near) out += keyline(s1, t1) + keyline(s2, t2) + keyline(end.ink, tEnd);
  out += `<path d="${s1}" transform="${t1}" fill="${BODY}"/><path d="${s2}" transform="${t2}" fill="${BODY}"/>`;
  out += `<path d="${end.ink}" transform="${tEnd}" fill="${BODY}"/>`;
  for (const sl of end.slits) out += `<path d="${sl}" transform="${tEnd}" stroke="${PAPER}" stroke-width="3.2" stroke-linecap="round"/>`;
  return out;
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
  const neck = W(A.neck), shN = W(A.shoulderNear), shF = W(A.shoulderFar);
  const hpN = W(A.hipNear), hpF = W(A.hipFar), bd = W(A.board);
  const torsoTf = `translate(${P(hip)}) rotate(${r1(-pitch)})${o.torso ? ` scale(${o.torso[0]},${o.torso[1]})` : ""}`;
  const headTf = `translate(${P(neck)}) rotate(${r1(pose.head ?? 0)}) translate(${-NECK[0]},${-NECK[1]})`;
  const bs = pose.board ?? (pose.up ? 0.84 : 1);
  const boardTf = `translate(${P(bd)}) scale(${r1(bs * 100) / 100}) translate(${-G_MID[0]},${-G_MID[1]})`;
  const eye = pose.eyes === "shut" ? EYE_SHUT : EYE_OPEN;
  const hands = pose.hands;
  // far side first: far arm and far leg behind the torso
  let s = "";
  s += limb("leg", hpF, pose.feet[1], 1, null, false);
  s += limb("arm", shF, hands[1].at, hands[1].bend ?? -1, hands[1].kind, false, { ...hands[1], armScale: o.armScale });
  // the legs come from under the body, as the mark's do
  s += limb("leg", hpN, pose.feet[0], 1, null, true);
  if (hands[0].behind) s += limb("arm", shN, hands[0].at, hands[0].bend ?? -1, hands[0].kind, false, { ...hands[0], armScale: o.armScale });
  s += `<path d="${TD}" transform="${torsoTf}" fill="${BODY}"/>`;
  if (!o.headSvg) s += `<path d="${HEAD_D}" transform="${headTf}" fill="${BODY}"/>`;
  if (pose.boardOn !== false) {
    s += `<g transform="${boardTf}"><path d="${G_CASE}" fill="${PAPER}"/><path d="${G_BAR}" fill="${INK}"/>${G_KEYS.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${INK}"/>`).join("")}</g>`;
  }
  if (pose.prop === "book") s += `<g transform="translate(${P([hands[0].at[0] + 6, hands[0].at[1] - 34])}) rotate(-16) scale(1.35)">${BOOK}</g>`;
  if (!hands[0].behind) s += limb("arm", shN, hands[0].at, hands[0].bend ?? -1, hands[0].kind, true, { ...hands[0], armScale: o.armScale });
  if (o.headSvg) { s += o.headSvg(headTf, { back: o.back, eyes: pose.eyes }); return s; }
  // From behind the face is hidden: the ear, the bandana and its knot remain.
  const face = o.back ? "" : `${FACE_PAPER.map((d) => `<path d="${d}" fill="${PAPER}"/>`).join("")}<path d="${eye}" fill="${PAPER}" class="eye"/>${FACE_INK.map((d) => `<path d="${d}" fill="${INK}"/>`).join("")}`;
  s += g(headTf, `<path d="${EAR}" fill="${PAPER}"/>${BAND.map((d) => `<path d="${d}" fill="var(--band-c)" class="tail"/>`).join("")}<path d="${BAND_LINE}" fill="${PAPER}"/>${face}`);
  return s;
}

/* Where worn gear attaches, in world units, for a pose: the hat on the
   crown, glasses at the eye, a scarf at the neck, a pack on the back,
   a garment over the torso, and the near hand for a held thing. Each
   gives a point and the angle of the part it rides on. */
export function sockets(pose) {
  const pitch = pose.pitch ?? 0, hip = pose.hip;
  const A = pose.up ? U : T;
  const W = (pt) => { const q = rot(pt, -pitch); return [r1(hip[0] + q[0]), r1(hip[1] + q[1])]; };
  const neck = W(A.neck), head = pose.head ?? 0;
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

/* The eight poses (walk has two steps). Ground at y = 450. */
export const POSES = {
  idle: { hip: [160, 380], feet: [[192, 436], [144, 434]], hands: [{ at: [384, 412], kind: "knuckle", bend: 1 }, { at: [352, 410], kind: "knuckle", bend: 1 }] },
  walk1: { pitch: 2, hip: [160, 378], head: -2, feet: [[214, 436], [124, 434]], hands: [{ at: [356, 412], kind: "knuckle", bend: 1 }, { at: [404, 410], kind: "knuckle", bend: 1 }] },
  walk2: { pitch: -2, hip: [160, 382], head: 2, feet: [[170, 436], [184, 434]], hands: [{ at: [406, 412], kind: "knuckle", bend: 1 }, { at: [360, 410], kind: "knuckle", bend: 1 }] },
  type: { up: true, hip: [170, 438], head: 10, feet: [[286, 428], [268, 426]], hands: [{ at: [404, 322], kind: "type", bend: -1, endAngle: -6 }, { at: [380, 318], kind: "type", bend: -1, endAngle: -6 }] },
  read: { up: true, prop: "book", hip: [170, 438], head: 18, feet: [[286, 428], [268, 426]], hands: [{ at: [368, 300], kind: "hold", bend: -1, endAngle: -80 }, { at: [352, 306], kind: "hold", bend: -1, endAngle: -80 }] },
  stretch: { up: true, hip: [200, 368], head: -14, feet: [[246, 436], [196, 434]], hands: [{ at: [250, -50], kind: "open", bend: 1, endAngle: 180, behind: true }, { at: [196, -56], kind: "open", bend: 1, endAngle: 185 }] },
  wave: { up: true, hip: [200, 368], head: -4, feet: [[246, 436], [196, 434]], hands: [{ at: [430, 40], kind: "open", bend: 1, endAngle: 160 }, { at: [290, 412], kind: "knuckle", bend: 1 }] },
  cheer: { up: true, hip: [200, 368], head: -10, feet: [[258, 436], [188, 434]], hands: [{ at: [420, 10], kind: "open", bend: 1, endAngle: 150 }, { at: [160, -30], kind: "open", bend: -1, endAngle: 205 }] },
  sleep: { up: true, hip: [170, 438], head: 26, eyes: "shut", feet: [[286, 428], [268, 426]], hands: [{ at: [320, 392], kind: "hold", bend: -1, endAngle: -40 }, { at: [304, 396], kind: "hold", bend: -1, endAngle: -40 }] },
};

/* A whole figure as an SVG, with its own colors. */
export function svg(name, { size = 192, ink = "#111", paper = "#fff", band = "#C8372D", view = [-20, -110, 520, 580], mirror = false, eyes, extra = "", under = "", pose, back = false, headSvg, hair, coat, torso, armScale } = {}) {
  const p = { ...(pose || POSES[name]) };
  if (eyes) p.eyes = eyes;
  const body = figure(p, { back, headSvg, torso, armScale });
  const tf = mirror ? `transform="translate(${view[0] * 2 + view[2]},0) scale(-1,1)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${size}" height="${r1((size * view[3]) / view[2])}" style="--ink-c:${ink};--paper-c:${paper};--band-c:${band}${hair ? `;--hair:${hair}` : ""}${coat ? `;--body-c:${coat}` : ""}"><g ${tf}>${under}${body}${extra}</g></svg>`;
}
