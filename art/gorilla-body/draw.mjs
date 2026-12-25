/* Puts a head, with what is worn, on a body from rig.mjs. For the boards.

   A board shows hundreds of figures, so a head and each worn thing is
   written once (defs) and every figure points at them. Fur and paper are
   the custom properties --f and --p, set by the panel a figure stands in. */
import { outfitSvg } from "../../lib/og/outfit.js";
import { key } from "./live.mjs";
export { whole, bodyDefs, BACK } from "./live.mjs";

const strip = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect fill="[^"]*" x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"\/>/, "");
function lift(svg, slot) {
  const out = []; let rest = svg, from = 0;
  for (;;) { const i = rest.indexOf(`<g data-gear="${slot}`, from); if (i < 0) break; let depth = 0, j = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[0] === "</g>" ? -1 : 1; if (!depth) { j = m.index + 4; break; } } if (j <= i) { from = i + 1; continue; } out.push(rest.slice(i, j)); rest = rest.slice(0, i) + rest.slice(j); from = i; }
  return [rest, out];
}
const FUR = "var(--ink-c)", PAPER = "var(--p)";
const headOf = (o) => strip(outfitSvg({ who: o.who || "gorilla", face: o.face || "original", band: o.band || "red", worn: o.worn || [], size: 200, ink: FUR, paper: PAPER, cut: "head", seed: o.seed || "gb" }));

/* The heads and worn things a board uses, each written once. */
export function defs(heads, items) {
  let s = "";
  for (const h of heads) s += `<g id="${key(h)}">${headOf(h)}</g>`;
  for (const id of items) { if (id.startsWith("band-")) { s += `<g id="h-${id}">${headOf({ worn: [id], seed: id })}</g>`; continue; } const [, g] = lift(headOf({ worn: [id], seed: id }), id); if (g.length) s += `<g id="w-${id}">${g.join("")}</g>`; }
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${s}</defs></svg>`;
}

