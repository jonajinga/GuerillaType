/* Item pictures: for every piece of gear, a tight, centered drawing of the
   item itself, for the shop's list rows (34 to 56 px) and item sheets
   (about 190 px). itemPicture(id, size) returns an SVG string.

   Why. Cropped from the whole figure a belt, a held thing or a wrist item
   is a few pixels of color. The picture is drawn from the same data and
   colors as the worn item (it calls the item's own draw functions and
   reads its own cape, belt and held-thing tables), posed to show its shape:
     gloves     a pair, fingers up, cuffs down, one mirrored
     footwear   a pair, side view, the far one a step behind and higher
     wrist      the band on a short stub of arm
     belts      laid in a gentle curve, the buckle in front at the middle
                (the straight drawing bent in narrow slices along an arc)
     held       the thing alone at a natural angle, no hand
     capes      spread from a hanger, seen from the front, drawn twice
                mirrored from the worn cape's own cloth, trim and pattern

   Sizes. The drawing's silhouette is fitted so its longer side fills the
   square with a margin of a pixel and a half. The outline keeps its weight
   in pixels, not in units: the keyline (var(--ink-c) on the gloves, boots
   and wrist things, var(--gb-edge) on the rest) is widened until it shows
   at least 1.4 px at 34 px, 1.7 at 56 px and 3 px at 190 px, and the
   extremity items pick their detail tier by size (wearFor). Colors are
   every one a CSS variable: the kit's --vb-*, --ink-c, --paper-c and
   --gb-edge (GEAR_VARS). Pass { ink, paper } to set the page's ink and
   paper on the picture itself.

   Ids inside a picture are renumbered in order, so the same call returns
   the same string. The board is gear-items-board.mjs; the check is
   gear-items-check.mjs. */
import { readFileSync } from "node:fs";
import { ITEMS as BODY_ITEMS, PARTS, GEAR_VARS } from "./gear-body.mjs";
import { GEAR_EXTREMITIES, wearFor } from "./gear-extremities.mjs";
import { FOOT } from "./body.mjs";

export { GEAR_VARS };
export const ALL_ITEMS = [...BODY_ITEMS, ...GEAR_EXTREMITIES];
export const KINDS = { hands: "Gloves", feet: "Footwear", wrist: "Wrist items", belt: "Belts and sashes", held: "Held things", cape: "Capes and cloaks" };
export const itemById = (id) => ALL_ITEMS.find((i) => i.id === id);
/* [x, y, w, h] of each drawing's shapes before its keyline, measured in a browser by gear-items-check.mjs --measure */
let BOX = JSON.parse(readFileSync(new URL("./gear-items-box.json", import.meta.url), "utf8"));

/* the check measures the drawings afresh and uses them in the same run */
export const setBoxes = (b) => { BOX = b; };

const { CAPES, lanternBody, band4, fl, bd, ln, lo, el, rr, star, V, E, N } = PARTS;
const INK = "var(--ink-c)", BODYC = "var(--body-c, var(--ink-c))";
const rot = (a, s) => `<g transform="rotate(${a})">${s}</g>`;
const at = (x, y, s, extra = "") => `<g transform="translate(${x} ${y})${extra}">${s}</g>`;

/* ---- gloves: a pair, fingers up ------------------------------------- */
function gloves(it, tier) {
  const one = () => it.wear.draw.hand({ hand: "open", tier, gripped: false });
  return at(-46, 8, rot(166, `<g transform="scale(-1 1)">${one()}</g>`)) + at(46, 8, rot(194, one()));
}

/* ---- footwear: a pair, the far one behind and a step up ------------- */
const FD = FOOT.parts[0];
function shoes(it, tier) {
  const w = it.wear, one = () => (w.feet && w.feet.noSlits === false ? `<path d="${FD}" fill="${BODYC}" stroke="${INK}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"/>` : "") + w.draw.foot({ tier });
  return at(34, -30, one()) + one();
}

/* ---- wrist things: the band on a short stub of arm ------------------ */
function wrists(it, tier) {
  const stub = `<rect x="-25" y="-80" width="50" height="92" rx="16" fill="${BODYC}" stroke="${INK}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"/>`;
  return stub + it.wear.draw.wrist({ tier });
}

/* ---- belts: coiled, with the loose end beside it ------------------- */
/* The belt is rolled into a ring (the band only, bent in narrow slices
   round a circle, the buckle at the front), and beside it lies the loose
   end: the stretch of the straight drawing with the buckle and its pouch,
   hammer, canteen or bow, cut between two features so each cut shows as a
   belt end. win is that stretch along the belt, bh the band's half width.
   A sash is a loop, tied: the ring with its knot and tails outside it. */
const BELT = { L: 196, uB: 100, h: 11, from: -8, to: 204, n: 36, ov: 3 };
const BELT_VIEW = {
  canvas: { win: [42, 158], bh: 11 }, tool: { win: [12, 160], bh: 11 }, rope: { win: [56, 146], bh: 6.5 }, leather: { win: [52, 150], bh: 11 },
  utility: { win: [4, 126], bh: 11 }, sash: { loop: true, bh: 13 }, ribbon: { win: [50, 150], bh: 6.5 }, champion: { win: [14, 148], bh: 12 },
};
function belts(it) {
  const { L, uB, h, from, to, n, ov } = BELT, key = { "sash-rank": "sash", "sash-ribbon": "ribbon" }[it.id] ?? it.id.replace(/^belt-/, ""), V = BELT_VIEW[key];
  const draw = it.wear.draw.belt.spec.draw({ up: false, L, uB, uP: uB, h });
  const R = (to - from) / (2 * Math.PI), w = (to - from) / n, v0 = -V.bh - 5, v1 = V.loop ? 44 : V.bh + 5;
  let out = `<defs><g id="b">${draw}</g>${Array.from({ length: n }, (_, i) => `<clipPath id="s${i}"><rect x="${N(from + i * w - ov)}" y="${v0}" width="${N(w + 2 * ov)}" height="${v1 - v0}"/></clipPath>`).join("")}${Array.from({ length: n }, (_, i) => `<clipPath id="t${i}"><rect x="${N(from + (i + 0.5) * w - ov)}" y="${v0}" width="${N(w + 2 * ov)}" height="${v1 - v0}"/></clipPath>`).join("")}</defs>`;
  // two passes, the second turned half a slice, laid under the first: a seam of one shows the other's body
  const ring = (cx, cy) => {
    let r = "";
    for (const off of [0.5, 0]) for (let i = 0; i < n; i++) {
      const j = (i + off) % n, uc = from + (j + 0.5) * w - (off ? 0 : 0), t = (uc - uB) / R, x = R * Math.sin(t), y = R * Math.cos(t);
      r += `<g transform="translate(${N(cx + x)} ${N(cy + y)}) rotate(${N((-t * 180) / Math.PI)}) translate(${-N(uc)} 0)"><use href="#b" clip-path="url(#${off ? "t" : "s"}${i})"/></g>`;
    }
    return r;
  };
  if (V.loop) return `<g class="gb">${out}${ring(0, 0)}</g>`;
  const [u0, u1] = V.win, mid = (u0 + u1) / 2, bh = V.bh;
  const cut = (u) => `<path d="M${u},${-bh}V${bh}" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`;
  const strip = `<defs><clipPath id="sw"><rect x="${u0}" y="-34" width="${u1 - u0}" height="100"/></clipPath></defs><g clip-path="url(#sw)"><use href="#b"/></g>${cut(u0 + 0.6)}${cut(u1 - 0.6)}`;
  return `<g class="gb">${out}<g transform="translate(8 38) rotate(-5) translate(${-N(mid)} 0)">${strip}</g>${ring(-38, -30)}</g>`;
}

/* ---- held things: alone, at a natural angle ------------------------- */
const HELD_POSE = { mug: 0, lantern: 0, flag: 32, map: 38, treat: -10, umbrella: 8, net: 34, trophy: 0, balloon: 8, book: 8 };
function helds(it) {
  const key = it.id.replace("held-", "");
  const thing = key === "lantern" ? at(0, 146, lanternBody()) : it.wear.draw.held.draw(false, true);
  return `<g class="gb">${rot(HELD_POSE[key], thing)}</g>`;
}

/* ---- capes: spread from a hanger, from the front -------------------- */
function capes(it) {
  const key = it.id.replace("cape-", ""), c = CAPES[key], n = 24, W = Math.round(58 + c.T * 0.9), H = 200;
  const mx = (p) => [-p[0], p[1]];
  // the right half of the outline from the neck to the hem's middle, as cubics; the left half is the same, mirrored and run back
  const cub = [[[n + 20, 26], [W * 0.62, H * 0.42], [W, H - 14]], [[W, H - 4], [W * 0.88, H + 5], [W * 0.6, H + 2]], [[W * 0.32, H], [W * 0.16, H + 6], [0, H + 6]]];
  const starts = [[n, 0], cub[0][2], cub[1][2]];
  let d = `M${-n},-2Q0,-9 ${n},-2L${n},0` + cub.map((q) => "C" + q.map((p) => p.join(",")).join(" ")).join("");
  for (let k = cub.length - 1; k >= 0; k--) d += `C${mx(cub[k][1]).join(",")} ${mx(cub[k][0]).join(",")} ${mx(starts[k]).join(",")}`;
  d += "Z";
  const half = (sign) => (u, v) => { const ix = 0, iy = H * u, ox = n + 4 + (W - n - 4) * u, oy = 6 + (H - 6) * u; return [N(sign * (ix + (ox - ix) * v)), N(iy + (oy - iy) * v)]; };
  const fr = half(1), fl_ = half(-1);
  let deco = "";
  if (c.deco) deco += c.deco(fr) + c.deco(fl_);
  if (c.stars) deco += c.stars.map(([u, v, r]) => fl(star(...fr(u, v), r), "lit") + fl(star(...fl_(u, v), r), "lit")).join("");
  if (c.trim) deco += `<use href="#cp" fill="none" stroke="${V(c.trim, c.trim === "gold" ? 0 : 1)}" stroke-width="${c.trim === "gold" ? 9 : 7}"/>`;
  let out = `<defs><path id="cp" d="${d}"/><clipPath id="cc"><use href="#cp"/></clipPath></defs><use href="#cp" fill="${V(c.m)}" stroke="${E}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#cc)">${deco}</g>`;
  if (c.fringe) out += ln(Array.from({ length: 11 }, (_, i) => { const x = -W * 0.9 + (W * 1.8 * i) / 10; return `M${N(x)},${H + 4}l-1,9`; }).join(""), "cream", 0).replace(`stroke="${V("cream")}"`, `stroke="${E}"`).replace('stroke-width="0"', 'stroke-width="2.8"');
  if (c.clasp) out += bd(el(0, 10, 13), "gold", 2.5) + fl(el(0, 10, 5.5), "red");
  // the hanger: a wooden bar across the shoulders and a hook
  const hanger = lo(`M${-n - 26},10L0,-12L${n + 26},10`, "wood", 5) + lo("M0,-12V-24C0,-36 15,-36 15,-26", "wood", 4);
  return `<g class="gb">${out}${hanger}</g>`;
}

/* ---- the pieces of every item, before fitting ----------------------- */
const tierFor = (size) => (size < 48 ? 0 : size < 96 ? 1 : 2);
export function itemParts(id, size = 48) {
  const it = itemById(id);
  if (!it) throw new Error(`no gear item ${id}`);
  const tier = tierFor(size);
  return { hands: gloves, feet: shoes, wrist: wrists, belt: belts, held: helds, cape: capes }[it.slot](it, tier);
}

/* the keyline's weight in pixels at a size */
const LINE_PX = (size) => Math.min(3.2, 1.1 + size * 0.011);
/* Every keyline (a tag stroked in the ink or the edge color) is raised to
   that weight as shown, never lowered. A keyline drawn under its fill with
   paint-order, or as a stroked <use> under a filled one, shows half its
   width. */
const raiseLines = (g, px) => g.replace(/<(?:g|use|path)\b[^>]*>/g, (tag) => {
  if (!/stroke="var\(--(?:ink-c|gb-edge)\)"/.test(tag)) return tag;
  const half = /paint-order="stroke"/.test(tag) || (/^<use\b/.test(tag) && /fill="none"/.test(tag)) ? 0.5 : 1;
  return tag.replace(/stroke-width="([\d.]+)"/, (m, w) => `stroke-width="${N(Math.max(+w, px / half))}"`);
});

/* ids inside a picture, in order of first use, so a call is repeatable and two pictures on a page never share one */
function renumber(s, pre) {
  const ids = [...new Set([...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))];
  const map = new Map(ids.map((x, i) => [x, `${pre}${i}`]));
  return s.replace(/\bid="([^"]+)"/g, (_, x) => `id="${map.get(x)}"`).replace(/(href="#|url\(#)([^")]+)/g, (m, a, x) => (map.has(x) ? a + map.get(x) : m));
}

export function itemPicture(id, size = 48, { ink, paper, label } = {}) {
  const it = itemById(id), box = BOX[id];
  if (!it) throw new Error(`no gear item ${id}`);
  if (!box) throw new Error(`no measured box for ${id}: run gear-items-check.mjs --measure`);
  const [bx, by, bw, bh] = box, big = Math.max(bw, bh);
  const margin = 1 + LINE_PX(size), s = (size - 2 * margin) / big; // pixels per unit
  const g = raiseLines(itemParts(id, size), LINE_PX(size) / s);
  const side = size / s, vx = bx + bw / 2 - side / 2, vy = by + bh / 2 - side / 2;
  const style = ink || paper ? ` style="${[ink && `--ink-c:${ink}`, paper && `--paper-c:${paper}`].filter(Boolean).join(";")}"` : "";
  const pre = `ip${id.replace(/[^a-z0-9]/g, "")}${size}-`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${N(vx)} ${N(vy)} ${N(side)} ${N(side)}" width="${size}" height="${size}" role="img" aria-label="${(label ?? it.name).replace(/"/g, "&quot;")}"${style}>${renumber(g, pre)}</svg>`;
}
