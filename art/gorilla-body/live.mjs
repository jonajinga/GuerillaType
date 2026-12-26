/* A whole figure as SVG markup: a body from the rig, with the head and what
   is worn laid on by reference. Plain ESM with nothing of Node or of the
   browser, so the boards' builder and the boards' own page both use it. The
   head and each worn thing must be on the page already, written once by
   draw.mjs (defs): "#h-<who>-<face>-<band>" and "#w-<item id>".
   Fur and paper are the custom properties --f and --p of the place a
   figure stands in. */
import { front, body as body3, paint, HEAD, COATS, coatTones } from "./rig.mjs";
import { side } from "./side.mjs";

/* Where a thing worn on the back goes on a whole body, and the point of its
   own drawing that is put there. One row an item; an item with no row stays
   where it is beside the head (an antenna, a string of flags, wings). */
export const BACK = {
  "back-rucksack": ["shoulder", 248, 172], "back-radio": ["shoulder", 240, 205], "back-maptube": ["shoulder", 256, 150],
  "back-canteen": ["hip", 236, 232], "back-gloves": ["hip", 238, 205],
  "back-strap-olive": ["strap", 301, 215], "back-strap-coyote": ["strap", 301, 215],
};
const layerOf = (id) => (id.startsWith("flag-") ? "pole" : id.startsWith("back-") ? (BACK[id] ? BACK[id][0] : "behind") : "head");
export const key = (o) => `h-${o.who || "gorilla"}-${o.face || "original"}-${o.band || "red"}`;

/* Ids made on a page must not meet those the builder wrote into it. */
const PRE = typeof document === "undefined" ? "gb" : "gl" + Math.random().toString(36).slice(2, 6);
let n = 0;
/* o: build, stance, wear (garments), cloth, worn (item ids), who, face, band,
   size (height in px), slant, label, inline (write the head out in full). */
export function whole(o = {}) {
  /* What is carried on the back or at the hip: the body draws its straps and makes its place. */
  const back = (o.size || 400) < 40 ? [] : (o.worn || []).filter((w) => BACK[w]);
  const fig = o.view === "side" ? side(o.build, o.pose || "stand", { kind: o.who, t: o.t || 0, lean: o.lean, wear: o.wear, shape: o.shape, own: o.own, back }) : (o.first ? front : body3)(o.build, o.stance, { wear: o.wear, slant: o.slant, kind: o.who, shape: o.shape, own: o.own, back }), th = o.theme === "dark" ? "dark" : "light", ct = o.coat && COATS[o.coat] && !fig.fur ? coatTones(COATS[o.coat][th]) : fig.fur, c2 = o.own && o.own.second && COATS[o.own.second] ? COATS[o.own.second][th] : "", id = PRE + n++, [bx, by, bw, bh] = fig.box, size = o.size || 400;
  const H = fig.head, hp = [H.x, H.y], hs = H.s, tf = (q, cx = HEAD.cx, cy = HEAD.cy) => `transform="translate(${(q[0] - cx * hs).toFixed(1)} ${(q[1] - cy * hs).toFixed(1)}) scale(${hs})"`;
  const worn = size < 40 ? [] : o.worn || [];
  let behind = "", onTrunk = "", onHead = "";
  { const band = worn.find((w) => w.startsWith("band-")); onHead = `<use href="#${band ? "h-" + band : key(o)}" ${tf(hp)}/>`; for (const w of worn) if (w !== band) place(w, `<use href="#w-${w}"/>`); }
  function place(w, piece) { const L = layerOf(w), r = BACK[w];
    if (L === "head") onHead += `<g ${tf(hp)}>${piece}</g>`;
    else if (L === "pole" || L === "behind") behind += `<g ${tf(hp)}>${piece}</g>`;
    /* From the side a pack is seen on the back, over the cloth, narrower than from the front. */
    else if (L === "shoulder" && fig.slots.pack) { const q = fig.slots.pack; onTrunk = `<g transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.rot.toFixed(1)}) scale(${(hs * 0.72).toFixed(3)} ${hs}) translate(${-r[1]} ${-r[2]})">${piece}</g>` + onTrunk; }
    /* On a back that leans well over, what hangs at the hip turns with it, so that its own strap lies along the back. */
    else if (L === "hip" && fig.slots.hipRot) onTrunk += `<g transform="rotate(${fig.slots.hipRot.toFixed(1)} ${fig.slots.hip[0].toFixed(1)} ${fig.slots.hip[1].toFixed(1)})"><g ${tf(fig.slots[L], r[1], r[2])}>${piece}</g></g>`;
    else { const g = `<g ${tf(fig.slots[L], r[1], r[2])}>${piece}</g>`; if (L === "shoulder") behind += g; else onTrunk += g; } }
  const cut = fig.ops.findIndex((p) => p.slot === "trunk"), sk = `${typeof o.build === "string" ? o.build : "x"}-${o.shared}`;
  const body = o.shared ? `<use href="#b-${sk}-a"/>${onTrunk}<use href="#b-${sk}-b"/>` : paint(fig.ops, { cloth: o.cloth, id, size, unit: bh / size, slots: { trunk: onTrunk }, vars: true, planes: o.planes });
  if (o.parts) return { a: paint(fig.ops.slice(0, cut), { id: "b-" + sk, size, unit: bh / size, vars: true }), b: paint(fig.ops.slice(cut + 1), { id: "b-" + sk + "x", size, unit: bh / size, vars: true }), sk };
  /* A theme named by the caller also picks the outline of dark cloth (paint()'s --wd); with none named, the panel's own --wd stands. */
  const wd = o.theme ? `--wd:${th === "dark" ? 1 : 0};` : "";
  const styleAttr = `${ct || c2 || wd ? ` style="${wd}${ct ? `--f:${ct.base};--f-far:${ct.far};--f-shade:${ct.shade};--f-lit:${ct.lit};--f-nl:${ct.nl};--f-ns:${ct.ns};` : ""}${ct && !fig.fur ? `--ink-c:${ct.base};` : ""}${c2 ? `--f2:${c2}` : ""}"` : ""}`, inner = `${behind}${body}<g transform="rotate(${H.rot} ${H.x} ${H.y + 60})">${onHead}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"${styleAttr} viewBox="${bx} ${by} ${bw} ${bh}" width="${Math.round((size * bw) / bh)}" height="${size}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
  /* inner and styleAttr let a moving scene lay the same figure into a <g> of its own. */
  return { svg, fig, inner, styleAttr, box: fig.box };
}

/* A bare body for each build at one size, written once: a board of many
   small figures points at these (whole({ shared: size })). */
export function bodyDefs(builds, size) {
  let s = "";
  for (const b of builds) { const p = whole({ build: b, size, shared: size, parts: true }); s += `<g id="b-${p.sk}-a">${p.a}</g><g id="b-${p.sk}-b">${p.b}</g>`; }
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${s}</defs></svg>`;
}
