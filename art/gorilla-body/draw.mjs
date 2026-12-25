/* Puts a head, with what is worn, on a body from rig.mjs. For the boards.

   A board shows hundreds of figures, so a head and each worn thing is
   written once (defs) and every figure points at them. Fur and paper are
   the custom properties --f and --p, set by the panel a figure stands in. */
import { outfitSvg } from "../../lib/og/outfit.js";
import { front, body as body3, paint, HEAD } from "./rig.mjs";

const strip = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect fill="[^"]*" x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"\/>/, "");
function lift(svg, slot) {
  const out = []; let rest = svg, from = 0;
  for (;;) { const i = rest.indexOf(`<g data-gear="${slot}`, from); if (i < 0) break; let depth = 0, j = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[0] === "</g>" ? -1 : 1; if (!depth) { j = m.index + 4; break; } } if (j <= i) { from = i + 1; continue; } out.push(rest.slice(i, j)); rest = rest.slice(0, i) + rest.slice(j); from = i; }
  return [rest, out];
}
const FUR = "var(--ink-c)", PAPER = "var(--p)";
const headOf = (o) => strip(outfitSvg({ who: o.who || "gorilla", face: o.face || "original", band: o.band || "red", worn: o.worn || [], size: 200, ink: FUR, paper: PAPER, cut: "head", seed: o.seed || "gb" }));

/* Where a thing worn on the back goes on a whole body, and the point of its
   own drawing that is put there. One row an item; an item with no row stays
   where it is beside the head (an antenna, a string of flags, wings). */
export const BACK = {
  "back-rucksack": ["shoulder", 248, 172], "back-radio": ["shoulder", 240, 205], "back-maptube": ["shoulder", 256, 150],
  "back-canteen": ["hip", 236, 232], "back-gloves": ["hip", 238, 205],
  "back-strap-olive": ["strap", 301, 215], "back-strap-coyote": ["strap", 301, 215],
};
const layerOf = (id) => (id.startsWith("flag-") ? "pole" : id.startsWith("back-") ? (BACK[id] ? BACK[id][0] : "behind") : "head");
const key = (o) => `h-${o.who || "gorilla"}-${o.face || "original"}-${o.band || "red"}`;

/* The heads and worn things a board uses, each written once. */
export function defs(heads, items) {
  let s = "";
  for (const h of heads) s += `<g id="${key(h)}">${headOf(h)}</g>`;
  for (const id of items) { if (id.startsWith("band-")) { s += `<g id="h-${id}">${headOf({ worn: [id], seed: id })}</g>`; continue; } const [, g] = lift(headOf({ worn: [id], seed: id }), id); if (g.length) s += `<g id="w-${id}">${g.join("")}</g>`; }
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${s}</defs></svg>`;
}

let n = 0;
/* o: build, stance, wear (garments), cloth, worn (item ids), who, face, band,
   size (height in px), slant, label, inline (write the head out in full). */
export function whole(o = {}) {
  const fig = (o.first ? front : body3)(o.build, o.stance, { wear: o.wear, slant: o.slant, kind: o.who, shape: o.shape, own: o.own }), id = "gb" + n++, [bx, by, bw, bh] = fig.box, size = o.size || 400;
  const H = fig.head, hp = [H.x, H.y], hs = H.s, tf = (q, cx = HEAD.cx, cy = HEAD.cy) => `transform="translate(${(q[0] - cx * hs).toFixed(1)} ${(q[1] - cy * hs).toFixed(1)}) scale(${hs})"`;
  const worn = size < 40 ? [] : o.worn || [];
  let behind = "", onTrunk = "", onHead = "";
  if (o.inline) { let head = headOf({ ...o, worn }), g; for (const w of worn) { [head, g] = lift(head, w); place(w, g.join("")); } onHead = `<g ${tf(hp)}>${head}</g>` + onHead; }
  else { const band = worn.find((w) => w.startsWith("band-")); onHead = `<use href="#${band ? "h-" + band : key(o)}" ${tf(hp)}/>`; for (const w of worn) if (w !== band) place(w, `<use href="#w-${w}"/>`); }
  function place(w, piece) { const L = layerOf(w), r = BACK[w];
    if (L === "head") onHead += `<g ${tf(hp)}>${piece}</g>`;
    else if (L === "pole" || L === "behind") behind += `<g ${tf(hp)}>${piece}</g>`;
    else { const g = `<g ${tf(fig.slots[L], r[1], r[2])}>${piece}</g>`; if (L === "shoulder") behind += g; else onTrunk += g; } }
  const cut = fig.ops.findIndex((p) => p.slot === "trunk"), sk = `${typeof o.build === "string" ? o.build : "x"}-${o.shared}`;
  const body = o.shared ? `<use href="#b-${sk}-a"/>${onTrunk}<use href="#b-${sk}-b"/>` : paint(fig.ops, { cloth: o.cloth, id, size, unit: bh / size, slots: { trunk: onTrunk }, vars: true, planes: o.planes });
  if (o.parts) return { a: paint(fig.ops.slice(0, cut), { id: "b-" + sk, size, unit: bh / size, vars: true }), b: paint(fig.ops.slice(cut + 1), { id: "b-" + sk + "x", size, unit: bh / size, vars: true }), sk };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"${fig.fur ? ` style="--f:${fig.fur.base};--f-far:${fig.fur.far};--f-shade:${fig.fur.shade};--f-lit:${fig.fur.lit};--f-nl:${fig.fur.nl};--f-ns:${fig.fur.ns}"` : ""} viewBox="${bx} ${by} ${bw} ${bh}" width="${Math.round((size * bw) / bh)}" height="${size}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}>${behind}${body}<g transform="rotate(${H.rot} ${H.x} ${H.y + 60})">${onHead}</g></svg>`;
  return { svg, fig };
}

/* A bare body for each build at one size, written once: a board of many
   small figures points at these (whole({ shared: size })). */
export function bodyDefs(builds, size) {
  let s = "";
  for (const b of builds) { const p = whole({ build: b, size, shared: size, parts: true }); s += `<g id="b-${p.sk}-a">${p.a}</g><g id="b-${p.sk}-b">${p.b}</g>`; }
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${s}</defs></svg>`;
}
