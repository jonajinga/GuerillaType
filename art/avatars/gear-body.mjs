/* Belts and sashes, held things and capes for the apes' new bodies
   (batch D16b). Each item is { id, name, grade, slot, wear } where wear
   is { draw: { belt | held | cape } } for body.mjs's svg(name, { wear }).

   Frames (see body.mjs):
   - belt and cape are drawn in the torso's frame (hip or seat at the
     origin, the slab rising up -y). ctx.up is true when upright. A cape
     is drawn behind the torso, a belt over the torso and the G board.
   - held is drawn in the near hand's frame (wrist at the origin, the
     hand pointing down +y). Each held thing is drawn the right way up
     in its own frame (grip at the origin, up is -y) and turned to stand
     up in the world whichever way the hand points. A fist closes over
     the grip. Nothing is drawn for a knuckle or typing hand.

   Colors: every one is a CSS variable. The materials are the quarters
   kit's (--vb-<material>, -hi, -lo, art/quarters/kit.mjs). One variable
   is added here, because no kit color keeps 3:1 against both pages:
     --gb-edge   the outline of every silhouette: #7C776E in light and
                 dark (3.9:1 on #f4f1ea, 3.6:1 on #1d1c1a). GEAR_VARS.
   Light: upper left. Tier: a base, a lo and a hi tone, as the kit. */

import { HANDS, POSES } from "./body.mjs";

export const GEAR_VARS = { "gb-edge": ["#7C776E", "#7C776E"] };
const E = "var(--gb-edge)";
const N = (x) => Math.round(x * 10) / 10;
const TONE = ["", "-hi", "-lo"];
const V = (m, t = 0) => `var(--vb-${m}${TONE[t]})`;
const INK = "var(--ink-c)", PAPER = "var(--paper-c)", BODY = "var(--body-c, var(--ink-c))";
let uid = 0;

/* ---- shapes ---------------------------------------------------------- */
const rr = (x, y, w, h, r = 2) => `M${N(x + r)},${N(y)}H${N(x + w - r)}A${r},${r} 0 0 1 ${N(x + w)},${N(y + r)}V${N(y + h - r)}A${r},${r} 0 0 1 ${N(x + w - r)},${N(y + h)}H${N(x + r)}A${r},${r} 0 0 1 ${N(x)},${N(y + h - r)}V${N(y + r)}A${r},${r} 0 0 1 ${N(x + r)},${N(y)}Z`;
const el = (cx, cy, rx, ry = rx) => `M${N(cx - rx)},${N(cy)}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0Z`;
const poly = (pts) => "M" + pts.map((p) => p.map(N).join(",")).join("L") + "Z";
const star = (cx, cy, R, r = R * 0.45) => poly(Array.from({ length: 10 }, (_, i) => { const a = ((-90 + i * 36) * Math.PI) / 180, q = i % 2 ? r : R; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
/* a part with no outline, a part with the outline, a line, a line with its outline */
const fl = (d, m, t = 0) => `<path d="${d}" fill="${V(m, t)}"/>`;
const bd = (d, m, w = 3, t = 0) => `<path d="${d}" fill="${V(m, t)}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ln = (d, m, w, t = 0, x = "") => `<path d="${d}" fill="none" stroke="${V(m, t)}" stroke-width="${w}" stroke-linecap="round"${x}/>`;
const lo = (d, m, w, t = 0) => `<path d="${d}" fill="none" stroke="${E}" stroke-width="${w + 5}" stroke-linecap="round"/>` + ln(d, m, w, t);
/* a union of parts outlined only on the outside */
const un = (d, m, w = 3) => `<path d="${d}" fill="${E}" stroke="${E}" stroke-width="${w * 2}" stroke-linejoin="round"/>${fl(d, m)}`;
const gb = (s, c = "") => `<g class="gb${c ? " " + c : ""}">${s}</g>`;

const TORSO = "M-62,-154 C-62,-172 -57,-181 -46,-189 L-14,-210 C-11,-213 -8,-214 -4,-214 H110 C150,-216 186,-206 212,-182 C236,-160 249,-128 249,-96 V-26 C249,-9 238,6 220,6 H-36 C-51,6 -62,-5 -62,-20 Z";
const TORSO_UP = "M-110,-30 V-188 C-110,-203 -105,-212 -95,-219 L-64,-242 C-60,-245 -56,-247 -51,-247 H58 C98,-247 126,-220 126,-182 V-30 C126,-12 114,0 96,0 H-80 C-97,0 -110,-13 -110,-30 Z";

/* ---- belts and sashes ----------------------------------------------- */
/* A belt is drawn along its own length: u runs along it, v across, 0 at
   the middle. Upright it lies under the G (its top at y -38, the board's
   lower edge at -40) and runs the width of the slab, clipped to it; on
   all fours it wraps the rear of the slab as a strip, behind the G.
   uB is where the front is: upright, the chest; on all fours, up the
   strip. Things that hang go to v +26 at most. */
/* On all fours the belt cannot wrap the slab without reading as a strap on
   the G board, so only the underside shows, between the hind leg and the
   forearm: A hides the band and shows what hangs from it; B shows the band
   across the belly with what hangs from it. ctx.fours picks one;
   FOURS_DEFAULT is the choice (see the board). */
export const FOURS_DEFAULT = "B";
function beltOf(spec) {
  const f = (ctx) => {
    const id = `gbk${++uid}`, up = ctx.up, L = up ? 236 : 196, uB = up ? 190 : 100, uP = up ? 190 : 100, h = up ? 10 : 11, mode = ctx.fours ?? FOURS_DEFAULT;
    const draw = spec.draw({ up, L, uB, uP, h });
    if (up) return gb(`<clipPath id="${id}"><path d="${TORSO_UP}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(8 ${spec.y ?? -28}) rotate(${spec.tilt ?? 0}) translate(-118 0)">${draw}</g></g>`);
    // the window: x 66 to 218 (past the hind leg, short of the forearm); A cuts it
    // below the slab's own bottom edge (y 6) so only the hanging parts show
    const A = mode === "A", y0 = A ? -4 : 7;
    return gb(`<clipPath id="${id}"><path d="${rr(66, A ? 7 : -26, 152, 80, 0)}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(34 ${y0}) scale(1.5)">${draw}</g></g>`);
  };
  f.spec = spec; // the item pictures (gear-items.mjs) draw the belt along its own length
  return f;
}
const band = (L, h, m, w = 2.5) => bd(rr(-8, -h, L + 16, 2 * h, 3), m, w);
const stitch = (L, h, m = "cream") => ln(`M0,${-h + 3.5}H${L}M0,${h - 3.5}H${L}`, m, 1.8, 0, ' stroke-dasharray="5 4"');
const dots = (us, v, m, r = 2) => us.map((u) => fl(el(u, v, r), m, 2)).join("");

const pouch = (u) => bd(rr(u - 15, 6, 30, 20, 4), "olive", 2.5) + fl(rr(u - 15, 6, 30, 9, 4), "olive", 1) + fl(el(u, 15, 2.8), "gold") + fl(rr(u - 15, 13, 30, 2, 0), "olive", 2);
const BELTS = {
  canvas: beltOf({ draw: ({ up, L, uB, h }) => band(L, h, "canvas") + stitch(L, h, "cork") + (up ? [30, 70, 110] : [24, 60, 140, 176]).map(pouch).join("") + bd(rr(uB - 10, -12, 20, 24, 4), "brass", 2.5) + fl(rr(uB - 5, -6, 10, 12, 2), "canvas", 2) }),
  tool: beltOf({
    draw: ({ up, L, uB, h }) => `<g>` + band(L, h, "leather") + stitch(L, h, "cork") + dots([14, 118, 160], 0, "brass", 2.6)
      // hammer lying along the belt, handle and a steel head
      + bd(rr(18, 10, 52, 9, 3), "wood", 2.5) + bd(rr(62, 5, 14, 22, 3), "steel", 2.5) + fl(rr(65, 7, 4, 16, 2), "steel", 1)
      // tape measure: a yellow case, a black tab
      + `<g transform="translate(${up ? 0 : 30})">` + bd(el(106, 17, 11), "marigold", 2.5) + fl(el(106, 17, 5), "iron") + fl(rr(112, 21, 14, 5, 2), "iron")
      // tool pouch
      + bd(rr(136, 6, 30, 22, 4), "cork", 2.5) + fl(rr(136, 6, 30, 9, 4), "cork", 1) + dots([145, 157], 15, "brass", 2.2) + "</g>"
      + bd(rr(uB - 11, -12, 22, 24, 4), "brass", 2.5) + fl(rr(uB - 6, -7, 12, 14, 2), "leather") + `</g>`,
  }),
  rope: beltOf({
    draw: ({ L, uB }) => bd(rr(-8, -6.5, L + 16, 13, 6), "rope", 2.5)
      + ln(Array.from({ length: Math.floor(L / 10) }, (_, i) => `M${i * 10 + 2},-6.5l6,13`).join(""), "rope", 2.4, 2)
      + bd(poly([[uB - 7, 4], [uB + 5, 6], [uB + 9, 26], [uB - 2, 27]]), "rope", 2.5) + bd(poly([[uB, 4], [uB + 12, 3], [uB + 26, 20], [uB + 18, 24]]), "rope", 2.5)
      + ln(`M${uB - 2},27l-1,5M${uB + 3},27l1,4M${uB + 20},24l3,4`, "rope", 2.6, 2)
      + bd(el(uB, 0, 10, 9), "rope", 2.5) + ln(`M${uB - 6},-5l12,10M${uB - 7},1l9,7`, "rope", 2.2, 2),
  }),
  leather: beltOf({
    draw: ({ L, uB, h }) => band(L, h, "leather") + stitch(L, h, "cork") + dots([uB + 24, uB + 33], 0, "iron", 2.2)
      + `<path d="${rr(uB - 18, -15, 36, 30, 8)}${rr(uB - 10, -8, 20, 16, 4)}" fill-rule="evenodd" fill="${V("brass")}" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/>`
      + fl(rr(uB - 14, -2.5, 28, 5, 2.5), "brass", 2) + fl(rr(uB - 15, -13, 22, 4, 2), "brass", 1),
  }),
  utility: beltOf({
    draw: ({ up, L, uB, h }) => band(L, h, "olive") + ln(Array.from({ length: Math.floor(L / 14) }, (_, i) => `M${i * 14 + 6},-10v20`).join(""), "olive", 1.6, 2) + `<g transform="translate(${up ? 0 : -48})">`
      // canteen: a steel flask in a felt cover, a cork, a strap
      + bd(rr(66, -11, 8, 18, 2), "olive", 2, 2) + bd(rr(66, -2, 8, 6, 2), "cork", 2) + bd(el(70, 14, 13, 13), "steel", 2.5) + fl(el(70, 15, 9.5, 9.5), "olive", 1) + fl(el(67, 11, 3, 4), "olive", 1)
      + bd(rr(104, 6, 34, 20, 3), "moss", 2.5) + fl(rr(104, 6, 34, 8, 3), "moss", 1) + fl(rr(118, 10, 6, 7, 1), "gold")
      + "</g>" + ln(`M${up ? 154 : 162},12a6,8 0 1 0 0.1,0`, "steel", 3)
      + bd(rr(uB - 12, -9, 24, 18, 3), "iron", 2.5) + fl(rr(uB - 5, -3, 10, 6, 1), "steel"),
  }),
  sash: beltOf({
    y: -22, tilt: -7, tiltF: 10, cy: -96,
    draw: ({ L, uB }) => band(L, 13, "blue") + ln(`M0,-9H${L}M0,9H${L}`, "gold", 2.4) + ln(`M0,-12H${L}`, "blue", 1.6, 1)
      + [0, 1, 2].map((k) => ln(`M${uB - 98 + k * 16},-7L${uB - 90 + k * 16},0L${uB - 98 + k * 16},7`, "gold", 3.6)).join("")
      + bd(star(uB - 44, 0, 10), "gold", 2.2)
      + bd(poly([[uB - 11, 10], [uB + 3, 10], [uB + 4, 33], [uB - 3, 27], [uB - 12, 33]]), "blue", 2.5) + fl(rr(uB - 11, 24, 15, 3, 0), "gold")
      + `<g transform="rotate(-16 ${uB} 9)">` + bd(poly([[uB - 5, 10], [uB + 9, 10], [uB + 10, 33], [uB + 3, 27], [uB - 6, 33]]), "blue", 2.5) + fl(rr(uB - 5, 24, 15, 3, 0), "gold") + "</g>"
      + bd(rr(uB - 9, -13, 18, 26, 5), "blue", 2.5) + fl(rr(uB - 9, -13, 18, 8, 4), "blue", 1) + fl(star(uB, 0, 5), "gold"),
  }),
  ribbon: beltOf({
    y: -24, tilt: -6, tiltF: 8, cy: -96,
    draw: ({ L, uB }) => band(L, 6.5, "rose", 2.4) + ln(`M0,-3H${L}`, "rose", 1.8, 1)
      + bd(poly([[uB - 8, 6], [uB + 1, 7], [uB - 3, 30], [uB - 9, 25], [uB - 16, 30]]), "rose", 2.4)
      + `<g transform="rotate(-18 ${uB} 6)">` + bd(poly([[uB - 2, 6], [uB + 8, 6], [uB + 14, 30], [uB + 6, 25], [uB, 30]]), "rose", 2.4) + "</g>"
      + bd(`M${uB},0C${uB - 12},-26 ${uB - 42},-20 ${uB - 40},0C${uB - 42},20 ${uB - 12},26 ${uB},0Z`, "rose", 2.6) + fl(`M${uB - 6},-3C${uB - 12},-14 ${uB - 28},-14 ${uB - 32},-3C${uB - 26},-8 ${uB - 14},-8 ${uB - 6},-3Z`, "rose", 1)
      + bd(`M${uB},0C${uB + 12},-26 ${uB + 42},-20 ${uB + 40},0C${uB + 42},20 ${uB + 12},26 ${uB},0Z`, "rose", 2.6) + fl(`M${uB + 6},-3C${uB + 12},-14 ${uB + 28},-14 ${uB + 32},-3C${uB + 26},-8 ${uB + 14},-8 ${uB + 6},-3Z`, "rose", 1)
      + bd(rr(uB - 7, -8, 14, 16, 4), "rose", 2.4, 2),
  }),
  champion: beltOf({
    draw: ({ up, L, uP, h }) => band(L, h + 1, "iron") + stitch(L, h + 1, "cream")
      + bd(rr(uP - 76, -12, 28, 24, 6), "gold", 2.5) + dots([uP - 68, uP - 56], 0, "gold", 2.4)
      + bd(el(uP, 0, 41, up ? 23 : 20), "gold", 3) + ln(el(uP, 0, 32, up ? 15 : 12), "gold", 2.4, 2) + fl(el(uP, 0, 29, up ? 12 : 9), "gold", 1)
      + ln(`M${uP - 30},-9Q${uP - 22},-17 ${uP - 8},-18`, "gold", 3, 1)
      + bd(el(uP, 0, 11), "red", 2.5) + fl(el(uP - 3, -3, 4, 3.4), "red", 1) + fl(star(uP - 25, 0, 4.4), "red") + fl(star(uP + 25, 0, 4.4), "red"),
  }),
};

/* ---- held things ----------------------------------------------------- */
/* A real grip, in three layers in the hand's own frame (wrist at the
   origin, fingers toward +y): the back of the hand and palm (hb), the
   thing (hi), then the four curled fingers and the thumb over it (hf), each
   finger parted by a slit of the page, as the other hands are. The grip
   point is the middle of the fist, hand (0, 34); every thing passes
   through it, so a pole shows a butt below the little finger and its length
   above. The thing is drawn the right way up in its own frame (grip at the
   origin, up is -y) and turned by the hand's angle (ctx.angle) to stand
   upright in the world; the layers keep the hand's own turn.
   Grips: flag, umbrella, net and trophy: a pole or stem through the fist;
   mug: the handle held in the fingers, the mug standing off to the side;
   lantern: its bail held, the lantern hanging below and behind the hand;
   balloon: the string through the fist; map: one edge pinched, the sheet
   tilted out behind the hand; treat: across the palm, both ends showing;
   book: the lower part of its cover gripped. */
const capP = ([x1, y1], [x2, y2], w) => { const r = w / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * r, ny = (dx / L) * r; return `M${N(x1 + nx)},${N(y1 + ny)}L${N(x2 + nx)},${N(y2 + ny)}A${r},${r} 0 0 0 ${N(x2 - nx)},${N(y2 - ny)}L${N(x1 - nx)},${N(y1 - ny)}A${r},${r} 0 0 0 ${N(x1 + nx)},${N(y1 + ny)}Z`; };
const backLayer = (fill) => `<g class="hb"><path d="${rr(-38, -9, 76, 89, 26)}" fill="none" stroke="${PAPER}" stroke-width="12" stroke-linejoin="round"/><path d="${rr(-38, -9, 76, 89, 26)}" fill="${fill}"/></g>`;
const frontLayer = (fill) => `<g class="hf">${[12, 28, 44, 60].map((y, i) => `<path d="${capP([-30, y], [i % 2 ? 32 : 35, y + 1], 14)}" fill="${fill}" stroke="${PAPER}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>`).join("")}</g>`; // no thumb: it wraps round the far side of the pole and is hidden
/* Only an open hand carries a thing. Typing and reading hands (ctx.both)
   and a pose with held: false show nothing; the item's stow draws it set
   down behind the back instead, or not at all. The grip takes a glove's
   color (ctx.glove). */
const heldOf = (draw, k = 1.25) => Object.assign((ctx) => {
  if (ctx.hand !== "open" || ctx.both || ctx.held === false) return "";
  const c = ctx.held === "carry", kk = typeof k === "function" ? k(c) : k;
  const a = ctx.angle ?? 180, gl = ctx.glove, fill = gl && !gl.fingerless ? gl.fill : BODY;
  const item = `<g class="hi" transform="translate(0 34) rotate(${N(-a)}) scale(${kk})">${draw(c)}</g>`;
  return gb((ctx.noFist ? "" : backLayer(fill)) + item + (ctx.noFist ? "" : frontLayer(fill)), "hh");
}, { draw }); // the item pictures draw the thing alone
const lanternBody = () => lo(el(0, -146, 9), "iron", 4.6)
  + bd(rr(-23, -116, 46, 68, 8), "lit") + fl(`M0,-102C11,-90 13,-76 0,-66C-13,-76 -11,-90 0,-102Z`, "pumpkin") + fl(`M0,-92C5,-85 6,-79 0,-75C-6,-79 -5,-85 0,-92Z`, "lit", 1)
  + ln("M-12,-114V-50M12,-114V-50", "iron", 3.4)
  + bd(poly([[-31, -114], [31, -114], [19, -134], [-19, -134]]), "iron") + bd(rr(-29, -54, 58, 14, 4), "iron");
/* The map, rolled: a baton of paper through the fist, both ends showing
   with the spiral of the paper's edge, a red cord tied round above the
   fist, and the outer sheet curling out a little below it, with a hint of
   the map's lines and the red mark. Grip at the origin, up is -y. */
const scroll = () => {
  const T = -74, B = 72, W = 16;
  const spiral = (y, d) => ln(`M${-W + 4},${y}C${-W + 4},${y - 3.6 * d} ${W - 4},${y - 3.6 * d} ${W - 4},${y}C${W - 4},${y + 2.6 * d} ${-W + 9},${y + 2.6 * d} ${-W + 9},${y - 0.4 * d}C${-W + 9},${y - 2 * d} ${W - 9},${y - 2 * d} ${W - 9},${y - 0.2 * d}`, "leather", 1.8);
  return bd(el(0, B, W, 6), "cream", 2.5, 2)
    + bd(`M${-W},${T}V${B}A${W},6 0 0 0 ${W},${B}V${T}Z`, "cream") + fl(`M${-W + 1},${T}H${-W + 7}V${B}H${-W + 1}Z`, "cream", 2)
    + spiral(B + 1, -1)
    + bd(el(0, T, W, 6), "cream", 2.5, 1) + spiral(T, 1)
    // the cord, with its knot and two tails
    + lo(`M${-W - 1},-46C-6,-40 6,-40 ${W + 1},-46`, "red", 6) + lo("M8,-42C6,-32 0,-26 -2,-18M8,-42C12,-34 18,-30 20,-24", "red", 3.2) + bd(el(8, -42, 5), "red", 2)
    // the outer sheet, curling away from the roll below the fist
    + bd("M15,36C34,36 42,52 34,66C28,62 22,58 15,58Z", "cream", 2.2, 1) + ln("M20,43C28,44 32,50 28,58", "water", 2) + ln("M21,50l7,-4M21,46l7,4", "red", 2.2)
    // a hint of the map on the roll itself
    + ln("M-10,-62C-4,-58 2,-66 9,-60", "water", 2.2) + ln("M-9,-52l7,-5M-9,-57l7,5", "red", 2.4);
};
/* The map, opened, in the read pose (in place of the book, which it
   covers): three panels folded along two creases, the middle one a little
   higher, the whole sheet sagging between the hands, held at its two lower
   corners with the fingers over the edge. Drawn in the book's own frame. */
const OPEN = "M-68,-42L-22,-35H22L68,-42V48L22,56H-22L-68,48Z";
const openMap = (ctx) => {
  const gl = ctx.glove, fill = gl && !gl.fingerless ? gl.fill : BODY, parts = HANDS.hold.parts;
  const sheet = un(OPEN, "cream", 2.6) + fl("M-22,-35H22V56H-22Z", "cream", 1)
    + ln("M-22,-35V56M22,-35V56", "cream", 1.8, 2)
    + ln("M-58,-30C-48,-18 -36,-30 -28,-8C-24,2 -34,12 -30,28", "water", 3.4) + ln("M-14,-26C-4,-14 8,-26 16,-6C22,6 8,20 14,38", "water", 3.4)
    + ln("M26,36L38,18L50,26L60,0", "red", 2.8, 0, ' stroke-dasharray="6 5"') + ln("M30,-24l14,-14M44,-24l-14,-14", "red", 4);
  const id = `gbh${++uid}`, d = parts.join("");
  const hand = `<path id="${id}" d="${d}" fill="${fill}" stroke="${PAPER}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/>`;
  return gb(`<g class="hi" transform="rotate(${N(-(ctx.angle ?? -80))}) translate(6 -34) rotate(-16) scale(1.35)">${sheet}</g><g class="hf">${hand}</g>`, "hh om");
};
const HELD = {
  mug: () => lo("M44,-34C-2,-44 -2,24 44,12", "red", 8, 2) + ln("M60,-66C50,-76 70,-80 60,-92M82,-66C72,-76 92,-80 82,-92", "steel", 4.4).replace(V("steel"), E)
    + bd(rr(40, -62, 70, 86, 9), "red") + fl(rr(40, -62, 70, 12, 6), "cream") + fl(rr(40, 18, 70, 4, 0), "red", 2) + fl(rr(46, -52, 6, 50, 3), "red", 1),
  // carried, the lantern hangs straight down from its bail, a little way below the fist
  lantern: (c) => c ? lo("M0,0V34", "iron", 3.4) + `<g transform="translate(0 123) scale(.6)">` + lanternBody() + "</g>"
    : lo("M0,0C-18,4 -40,16 -46,44", "iron", 3.4) + `<g transform="translate(-46 196) scale(.9)">` + lanternBody() + "</g>",
  // carried, the flag leans a little forward
  // pic: the shorter pole of the item picture, with an iron tip
  flag: (c, pic) => `<g transform="rotate(${c ? 7 : 0})">` + bd(rr(-3.5, -190, 7, pic ? 150 : 232, 3), "wood", 2.5) + (pic ? bd(rr(-5, -50, 10, 14, 3), "iron", 2.2) : "") + bd(el(0, -196, 6.5), "gold", 2.2)
    + bd("M3,-186C26,-196 44,-176 78,-186V-132C44,-122 26,-142 3,-132Z", "red") + fl(star(41, -159, 11), "cream") + ln("M8,-182C26,-189 40,-175 66,-180", "red", 3, 1) + "</g>",
  map: () => scroll(),
  treat: (c) => `<g transform="rotate(${c ? -6 : -20}) scale(1.5)">` + un(rr(-42, -8, 84, 16, 6) + el(-48, -9, 10) + el(-48, 9, 10) + el(48, -9, 10) + el(48, 9, 10), "straw") + dots([-26, -10, 10, 26], 0, "cork", 1.8) + dots([-48, 48], -9, "straw", 3).replace(/var\(--vb-straw-lo\)/g, V("straw", 1)) + `</g>`,
  // carried, the umbrella rests over the shoulder: the shaft runs up and back behind the head and the canopy, sized to shelter the head, opens above and behind it
  umbrella: (c, pic) => { const x = c ? 80 : 0, z = c ? 1.05 : 1, sh = pic ? 46 : 0; return `<g transform="rotate(${c ? -48 : 0})">` + bd(rr(-3, -138 - x, 6, 176 + x - sh, 3), "iron", 2.2) + lo(`M0,${34 - sh}C0,${56 - sh} -20,${56 - sh} -20,${40 - sh}`, "wood", 6) + `<g transform="translate(0 ${-x - 120}) scale(${z}) translate(0 120)">`
    + bd("M-88,-120C-88,-178 88,-178 88,-120Q66,-134 44,-120Q22,-134 0,-120Q-22,-134 -44,-120Q-66,-134 -88,-120Z", "blue")
    + fl("M0,-166L-44,-121Q-22,-130 0,-121Z", "cream") + fl("M0,-166L44,-121Q22,-130 0,-121Z", "cream", 2)
    + ln("M0,-168L-44,-121M0,-168L44,-121M0,-168V-121", "blue", 2.4, 2) + bd(el(0, -170, 4.5), "gold", 2) + "</g></g>"; },
  net: (c, pic) => `<g transform="rotate(${c ? 22 : 12})">` + bd(rr(-3.5, -134, 7, pic ? 104 : 176, 3), "bamboo", 2.5) + (pic ? bd(rr(-5, -40, 10, 14, 3), "iron", 2.2) : "")
    + fl(el(0, -164, 32, 28), "cream") + ln("M-24,-178H24M-30,-164H30M-24,-150H24M-14,-188V-140M0,-192V-136M14,-188V-140", "cloth", 1.8, 2) + lo(el(0, -164, 33, 29), "woodDark", 5)
    + fl(el(2, -165, 8, 6.5), "pumpkin") + fl(el(14, -165, 8, 6.5), "pumpkin") + fl(el(3, -156, 6, 5), "marigold") + fl(el(13, -156, 6, 5), "marigold") + fl(rr(7, -170, 3, 18, 1.5), "iron") + `</g>`,
  trophy: () => lo("M-26,-124C-52,-126 -50,-96 -23,-92", "gold", 6) + lo("M26,-124C52,-126 50,-96 23,-92", "gold", 6)
    + bd(rr(-5, -76, 10, 110, 2), "gold", 2.5) + bd(rr(-28, 30, 56, 14, 3), "wood") + fl(rr(-14, 33, 28, 8, 1), "gold")
    + bd("M-30,-138H30C30,-102 18,-82 0,-76C-18,-82 -30,-102 -30,-138Z", "gold") + fl("M-24,-132C-24,-108 -16,-92 -8,-85C-18,-98 -19,-114 -17,-132Z", "gold", 1) + fl(star(2, -108, 11), "cream"),
  // carried, a long string rises from the fist to a balloon floating above the head
  balloon: (c) => { const x = c ? 276 : 0, dx = c ? -26 : 0; return ln(c ? "M0,30C-8,-120 14,-260 -22,-368" : "M0,30C-12,-30 12,-60 2,-92", "steel", 3).replace(V("steel"), E)
    + `<g transform="translate(${dx} ${-x})">` + bd(el(4, -136, 35, 43), "rose") + fl(el(-8, -152, 7, 13), "rose", 1) + bd(poly([[4, -92], [-3, -84], [11, -84]]), "rose", 2) + fl("M26,-120C34,-136 28,-156 12,-166C34,-160 40,-136 28,-114Z", "rose", 2) + "</g>"; },
  book: () => `<g transform="rotate(-6)">` + bd(rr(-34, -100, 68, 130, 5), "blue") + fl(rr(-34, -100, 12, 130, 5), "blue", 2) + bd(rr(34, -96, 7, 120, 2), "cream", 2.2)
    + fl(rr(-14, -82, 36, 13, 3), "gold") + ln("M-10,-54H20M-10,-42H14M-10,-30H18", "cream", 3.4) + `</g>`,
};

/* ---- set down: where a held thing goes while both hands are busy ----- */
/* Drawn in the torso's frame behind the body (body.mjs's stow hook), when
   the hands type, read or sleep: leaned against the back, tied to it or
   hung from it. A thing not listed here is not shown in those poses. */
/* Ground at y 450 is y +12 in the torso's frame (the seat is at y 438 in
   all three poses that stow). A stowed thing stands with its foot on the
   ground and its top leaning against the back, partly behind the slab
   (x -110, and a little inside it for the narrower ape), or is tied to it. */
const lean = (g, inner, x = -160, a = 19.6) => `<g transform="translate(${x} ${g}) rotate(${a})">${inner}</g>`;
const STOW = {
  umbrella: (c) => lean(c.ground, bd(rr(-3, -214, 6, 214), "iron", 2.2) + bd("M0,-136C11,-120 15,-62 9,-14H-9C-15,-62 -11,-120 0,-136Z", "blue") + fl("M-3,-124C-9,-96 -10,-50 -7,-18H-3Z", "blue", 1) + bd(rr(-11, -100, 22, 7, 2), "gold", 2) + bd(rr(-2.5, -10, 5, 10, 1), "iron", 1.5) + lo("M0,-206C0,-228 17,-228 17,-212", "wood", 5.5)),
  flag: (c) => lean(c.ground, bd(rr(-3.5, -214, 7, 214), "wood", 2.5) + bd(el(0, -218, 6.5), "gold", 2.2) + bd("M-3,-208C-26,-218 -44,-198 -80,-208V-160C-44,-150 -26,-170 -3,-160Z", "red") + fl(star(-42, -184, 10), "cream")),
  net: (c) => lean(c.ground, bd(rr(-3.5, -210, 7, 210), "bamboo", 2.5) + fl(el(0, -240, 29, 31), "cream") + ln("M-20,-252H20M-26,-240H26M-20,-228H20M-12,-264V-216M0,-270V-210M12,-264V-216", "cloth", 1.8, 2) + lo(el(0, -240, 30, 32), "woodDark", 5), -176, 18.4),
  balloon: () => ln("M-95,-96C-108,-150 -84,-200 -118,-262", "steel", 3).replace(V("steel"), E) + bd(el(-118, -306, 34, 42), "rose") + fl(el(-130, -322, 7, 13), "rose", 1) + bd(poly([[-118, -263], [-125, -255], [-111, -255]]), "rose", 2) + bd(el(-95, -96, 4.5), "rose", 2),
  lantern: (c) => `<g transform="translate(-150 ${c.ground + 28}) scale(.7)">` + lanternBody() + "</g>",
  // the rolled map stands on the ground, leaning on the back like the umbrella
  map: (c) => lean(c.ground, `<g transform="translate(0 -125) scale(1.6)">` + scroll() + "</g>", -150, 16),
};

/* ---- capes and cloaks ------------------------------------------------ */
/* A cape hangs from the shoulders behind the body, so only an edge shows:
   a rise above the back and the nape, and a flare out behind and below the
   slab. T is how far the flare reaches past the slab, R the rise, H how far
   it hangs below. sway turns it a few degrees about the nape. The same
   outline is the fill, the clip for its patterns and the trim. */
const PIVOT = { up: [-50, -240], on4: [50, -215] };
function outline(up, { T, R, H }) {
  if (up) return `M40,${-247 - R}C10,${-250 - R} -40,${-250 - R} -85,${N(-236 - R * 0.6)}C${N(-110 - T * 0.35)},-215 ${N(-110 - T * 0.75)},-120 ${-110 - T},${H - 8}Q${N(-110 - T * 0.55)},${H + 4} -75,${H}L-40,-4L60,-30Z`;
  const h = H - 4;
  return `M150,${-210 - R}C118,${-224 - R} 70,${-226 - R} 0,${-222 - R}C-40,${-218 - R} ${N(-62 - T * 0.3)},-196 ${N(-62 - T * 0.35)},-165C${N(-62 - T * 0.5)},-120 ${-62 - T},-40 ${-62 - T},${h - 6}Q${N(-62 - T * 0.5)},${h + 4} -58,${h - 4}L-30,-10L150,-60Z`;
}
/* a point on the tail: u down it (0 at the nape, 1 at the hem), v across (0 at the body, 1 at the outer edge) */
function uvOf(up, { T, H }) {
  const I0 = up ? [-100, -222] : [-30, -200], I1 = up ? [-80, -4] : [-48, -2];
  const O0 = up ? [-110 - T * 0.35, -215] : [-62 - T * 0.3, -178], O1 = up ? [-110 - T, H - 8] : [-62 - T, H - 10];
  return (u, v) => { const a = [I0[0] + (I1[0] - I0[0]) * u, I0[1] + (I1[1] - I0[1]) * u], b = [O0[0] + (O1[0] - O0[0]) * u, O0[1] + (O1[1] - O0[1]) * u]; return [N(a[0] + (b[0] - a[0]) * v), N(a[1] + (b[1] - a[1]) * v)]; };
}
const P = (f, pts) => pts.map(([u, v], i) => (i ? "L" : "M") + f(u, v).join(",")).join("");
const curve = (f, a, b, c, d) => `M${f(...a)}C${f(...b)} ${f(...c)} ${f(...d)}`;
const quad = (f, pts) => pts.map(([u, v]) => f(u, v).join(",")).join("L");
const band4 = (f, u0, u1) => `M${quad(f, [[u0, -0.2], [u0, 1.4], [u1, 1.4], [u1, -0.2]])}Z`;

const CAPES = {
  field: { m: "olive", T: 62, R: 12, H: 10, deco: (f) => fl(band4(f, 0.86, 1.3), "olive", 2) + ln(curve(f, [0.06, 0.4], [0.3, 0.55], [0.6, 0.45], [0.95, 0.6]), "olive", 4, 2) + ln(curve(f, [0.06, 0.75], [0.3, 0.88], [0.6, 0.8], [0.95, 0.92]), "olive", 4, 2) + ln(curve(f, [0.04, 0.2], [0.3, 0.3], [0.6, 0.25], [0.9, 0.3]), "olive", 3, 1) },
  red: { m: "red", T: 92, R: 17, H: 14, trim: "gold", deco: (f) => ln(curve(f, [0.06, 0.45], [0.3, 0.6], [0.6, 0.5], [0.95, 0.65]), "red", 4.5, 2) + ln(curve(f, [0.06, 0.8], [0.3, 0.92], [0.6, 0.85], [0.95, 0.95]), "red", 4.5, 2) + ln(curve(f, [0.05, 0.25], [0.3, 0.3], [0.6, 0.28], [0.9, 0.34]), "red", 3.4, 1), clasp: true },
  poncho: { m: "marigold", T: 104, R: 25, H: 18, deco: (f) => ln(P(f, [[0.05, 0.4], [0.5, 0.45], [1, 0.5]]) + P(f, [[0.05, 0.7], [0.5, 0.78], [1, 0.85]]), "marigold", 3.4, 2) + fl(band4(f, 0.93, 1.3), "marigold", 2) + [0.2, 0.4, 0.6].map((u) => fl(el(...f(u, 0.3), 3.6), "steel")).join("") },
  oilskin: { m: "cork", T: 54, R: 12, H: 28, deco: (f) => fl(band4(f, 0.1, 0.2), "leather") + fl(band4(f, 0.9, 1.3), "cork", 2) + ln(P(f, [[0.28, -0.1], [0.28, 1.2]]) + P(f, [[0.6, -0.1], [0.6, 1.2]]), "cork", 3, 2) + ln(P(f, [[0.2, 0.2], [0.9, 0.2]]), "cork", 1.8, 1, ' stroke-dasharray="5 4"') + [0.38, 0.5, 0.74].map((u) => fl(el(...f(u, 0.2), 3.4), "brass")).join("") },
  starry: { m: "night", T: 100, R: 18, H: 16, trim: "blue", stars: [[0.12, 0.62, 9], [0.3, 0.9, 7], [0.42, 0.55, 11], [0.58, 0.85, 8], [0.7, 0.45, 9], [0.82, 0.78, 10], [0.94, 0.5, 6.5], [0.22, 0.3, 6]] },
  shawl: { m: "brick", T: 36, R: 21, H: 6, fringe: true, deco: (f) => fl(band4(f, 0.5, 0.58), "cream") + fl(band4(f, 0.64, 0.68), "gold") + fl(band4(f, 0.8, 0.88), "cream") + fl(band4(f, 0.92, 0.96), "gold") },
};
function capeOf(key) {
  const c = CAPES[key];
  return Object.assign((ctx) => {
    const up = ctx.up, id = ++uid, a = `gba${id}`, k = `gbc${id}`, sway = ctx.sway ?? 0;
    const f = uvOf(up, c), d = outline(up, c), pv = up ? PIVOT.up : PIVOT.on4;
    let deco = c.deco ? c.deco(f) : "";
    if (c.stars) deco += c.stars.map(([u, v, r]) => fl(star(...f(u, v), r), "lit")).join("");
    if (c.trim) deco += `<use href="#${a}" fill="none" stroke="${V(c.trim, c.trim === "gold" ? 0 : 1)}" stroke-width="${c.trim === "gold" ? 9 : 7}"/>`;
    let out = `<defs><path id="${a}" d="${d}"/><clipPath id="${k}"><use href="#${a}"/></clipPath></defs><use href="#${a}" fill="${V(c.m)}" stroke="${E}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#${k})">${deco}</g>`;
    if (c.clasp) out += up ? bd(el(-64, -244, 13), "gold", 2.5) + fl(el(-64, -244, 5.5), "red") : bd(el(70, -216, 13), "gold", 2.5) + fl(el(70, -216, 5.5), "red");
    if (c.fringe) {
      const [x0, y0] = f(1, 1), [x1, y1] = up ? [-75, c.H] : [-58, c.H - 8];
      out += ln(Array.from({ length: 6 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 5 + 2, y = y0 + ((y1 - y0) * i) / 5 + 2; return `M${N(x)},${N(y)}l-1.5,8`; }).join(""), "cream", 0).replace(`stroke="${V("cream")}"`, `stroke="${E}"`).replace('stroke-width="0"', 'stroke-width="2.8"');
    }
    return gb(sway ? `<g transform="rotate(${sway} ${pv.join(" ")})">${out}</g>` : out);
  }, { key });
}

/* From behind a cape lies over the back, the G and the belt: the slab's
   own shape in the cape's cloth, with folds, a hem band and the cape's own
   trim, stars or stripes (body.mjs's capeFront hook, drawn only when
   ctx.back). */
function capeFrontOf(key) {
  const c = CAPES[key];
  return (ctx) => {
    const up = ctx.up, id = ++uid, d = up ? TORSO_UP : TORSO, B = up ? [-110, -247, 126, 0] : [-62, -214, 249, 6], w = B[2] - B[0];
    let deco = [0.18, 0.4, 0.62, 0.84].map((t) => ln(`M${N(B[0] + w * t)},${B[1] - 4}C${N(B[0] + w * t + 8)},${B[1] + 80} ${N(B[0] + w * t - 8)},${B[1] + 160} ${N(B[0] + w * t)},${B[3] + 4}`, c.m, 4.5, 2)).join("");
    deco += fl(rr(B[0] - 4, B[3] - 34, w + 8, 40, 0), c.m, 2);
    if (c.stars) deco += c.stars.map(([u, v, r], i) => fl(star(N(B[0] + w * (0.1 + 0.8 * ((u * 5 + v * 3) % 1))), N(B[1] + 20 + (B[3] - B[1] - 70) * ((v * 7 + i * 0.37) % 1)), r * 1.15), "lit")).join("");
    if (c.deco && key === "shawl") deco += fl(rr(B[0] - 4, B[1] + 60, w + 8, 12, 0), "cream") + fl(rr(B[0] - 4, B[1] + 80, w + 8, 5, 0), "gold") + fl(rr(B[0] - 4, B[3] - 70, w + 8, 12, 0), "cream");
    if (key === "poncho") deco += ln(`M${N(B[0] + w * 0.5)},${B[1]}V${B[3]}`, c.m, 3, 2) + [0.35, 0.5, 0.65].map((t) => fl(el(N(B[0] + w * 0.5), N(B[1] + 30 + t * 40), 3.6), "steel")).join("");
    if (key === "oilskin") deco += fl(rr(B[0] - 4, B[1] + 20, w + 8, 22, 0), "leather") + [0.4, 0.55, 0.7].map((t) => fl(el(N(B[0] + w * t), N(B[1] + 90), 3.6), "brass")).join("");
    deco += `<use href="#gbf${id}" fill="none" stroke="${V(c.trim || c.m, c.trim === "gold" ? 0 : 2)}" stroke-width="9"/>`;
    if (c.clasp) deco += bd(el(N(B[0] + w * 0.5), N(B[1] + 16), 13), "gold", 2.5) + fl(el(N(B[0] + w * 0.5), N(B[1] + 16), 5.5), "red");
    return gb(`<defs><path id="gbf${id}" d="${d}"/><clipPath id="gbq${id}"><use href="#gbf${id}"/></clipPath></defs><use href="#gbf${id}" fill="${V(c.m)}" stroke="${E}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#gbq${id})">${deco}</g>`);
  };
}
/* The parts the item pictures (gear-items.mjs) draw from, so a picture and
   the worn item are made of the same data. */
export const PARTS = { CAPES, lanternBody, band4, fl, bd, ln, lo, el, rr, star, poly, V, E, N, P };
/* the same belt with its all-fours form A or B */
export const foursAs = (item, mode) => item.slot !== "belt" ? item : { ...item, wear: { draw: { ...item.wear.draw, belt: (ctx) => item.wear.draw.belt({ ...ctx, fours: mode }) } } };
/* the same item with its cape swaying */
export const swayed = (item, deg) => item.slot !== "cape" ? item : { ...item, wear: { draw: { ...item.wear.draw, cape: (ctx) => item.wear.draw.cape({ ...ctx, sway: deg }) } } };

/* ---- the items ------------------------------------------------------- */
const item = (id, name, grade, slot, key, fn, more = {}) => ({ id, name, grade, slot, wear: { draw: { [slot]: fn, ...(slot === "cape" ? { capeFront: capeFrontOf(key) } : {}), ...(slot === "held" && STOW[key] ? { stow: gb0(STOW[key], key) } : {}), ...more } } });
/* The map is shown open in the read pose, in place of the book, so its
   rolled copy stands down there. The stow hook runs before the hands are
   drawn and cannot know the pose, so the open map's hook hides it with a
   rule for its id (a stow that is told the book is in use, ctx.prop ===
   "book", draws nothing instead). */
let lastStow = 0;
const gb0 = (f, key) => (ctx) => {
  if (key === "map") { if (ctx.prop === "book") return ""; lastStow = ++uid; }
  return `<g class="gb st"${key === "map" ? ` id="gbs${lastStow}"` : ""}>${f(ctx)}</g>`;
};
const mapHand = (ctx) => {
  if (!ctx.near || ctx.hand !== "hold" || (ctx.angle ?? 0) > -70) return "";
  const hide = lastStow ? `<style>#gbs${lastStow}{display:none}</style>` : "";
  lastStow = 0;
  return hide + openMap(ctx);
};
export const ITEMS = [
  item("belt-canvas", "Canvas belt with pouches", "standard", "belt", "canvas", BELTS.canvas),
  item("belt-tool", "Tool belt with hammer and tape", "standard", "belt", "tool", BELTS.tool),
  item("belt-rope", "Rope belt", "standard", "belt", "rope", BELTS.rope),
  item("belt-leather", "Leather belt with a brass buckle", "standard", "belt", "leather", BELTS.leather),
  item("belt-utility", "Utility belt with a canteen", "standard", "belt", "utility", BELTS.utility),
  item("sash-rank", "Rank sash", "standard", "belt", "sash", BELTS.sash),
  item("sash-ribbon", "Ribbon sash", "standard", "belt", "ribbon", BELTS.ribbon),
  item("belt-champion", "Championship belt", "rare", "belt", "champion", BELTS.champion),
  item("held-mug", "Mug", "standard", "held", "mug", heldOf(HELD.mug)),
  item("held-lantern", "Lantern, lit", "standard", "held", "lantern", heldOf(HELD.lantern, (c) => (c ? 1 : 1.25))),
  item("held-flag", "Flag on a stick", "standard", "held", "flag", heldOf(HELD.flag)),
  item("held-map", "Paper map", "standard", "held", "map", heldOf(HELD.map, 1.6), { hand: mapHand }),
  item("held-treat", "Pet treat", "standard", "held", "treat", heldOf(HELD.treat)),
  item("held-umbrella", "Umbrella", "standard", "held", "umbrella", heldOf(HELD.umbrella)),
  item("held-net", "Butterfly net", "standard", "held", "net", heldOf(HELD.net)),
  item("held-trophy", "Small trophy", "rare", "held", "trophy", heldOf(HELD.trophy)),
  item("held-balloon", "Balloon on a string", "standard", "held", "balloon", heldOf(HELD.balloon)),
  item("held-book", "Book", "standard", "held", "book", heldOf(HELD.book)),
  item("cape-field", "Field cloak", "standard", "cape", "field", capeOf("field")),
  item("cape-red", "Red cape with a gold clasp", "rare", "cape", "red", capeOf("red")),
  item("cape-poncho", "Rain poncho", "standard", "cape", "poncho", capeOf("poncho")),
  item("cape-oilskin", "Explorer's oilskin", "standard", "cape", "oilskin", capeOf("oilskin")),
  item("cape-starry", "Starry night cape", "unique", "cape", "starry", capeOf("starry")),
  item("cape-shawl", "Woolen shawl", "standard", "cape", "shawl", capeOf("shawl")),
];

/* ---- carry poses ----------------------------------------------------- */
/* Each held thing has its own way to be carried, a pose object for
   body.mjs's svg(null, { pose }) built on the standing torso with the
   near arm lowered (raised: false), the far hand hanging behind. held:
   "carry" tells the thing it is carried (a longer shaft, a longer string,
   a shorter hang) and not raised in a wave. The hands are chosen so the
   arm never crosses the face or the G board's keys: the elbow tucks back
   against the ribs (bend -1) and the fist is out in front of the chest. */
const STAND = { up: true, legs: true, hip: [200, 332], head: 0, feet: [[248, 436], [196, 436]], held: "carry" };
const FAR = { at: [240, 222], kind: "open", bend: -1, endAngle: 0 };
const carry = (at, endAngle) => ({ ...STAND, hands: [{ at, kind: "open", bend: -1, endAngle }, FAR] });
export const CARRY = {
  // fist in front of the chest, the shaft upright, the canopy over the head
  umbrella: carry([338, 202], -90),
  // the handle in a fist at chest height, the mug upright
  mug: carry([330, 232], -90),
  // the arm hangs relaxed and a little forward, the lantern from its bail at hip height
  lantern: carry([326, 292], -12),
  // raised high, with a slight lean
  flag: { ...POSES.wave, held: "carry" },
  // the arm lowered to the waist, the string up to a balloon above the head
  balloon: carry([350, 288], -70),
  // held at the shoulder, angled forward
  net: carry([330, 205], -90),
  // offered forward at waist height
  treat: carry([365, 278], -80),
  // raised, as in a wave
  trophy: { ...POSES.wave, held: "carry" },
  // the rolled map at chest height
  map: carry([335, 215], -90),
};
export const carryOf = (it) => CARRY[it.id.replace("held-", "")];
