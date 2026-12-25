/* A person's whole figure: their own body (body.js) with their picture's
   head and what it wears laid on (plans/gorilla-body.md).

     bodyFigureSvgWith(headOf, { who, face, band, worn, body, size, ink, paper, label })

   headOf: the function that draws a head with what is worn, as
           lib/og/figure.js takes it (outfitSvg, or the lazy one).
   body:   the person's body as its value ("b1:oak:...") or as parseBody
           gave it. Left out, it is the plain body: the person's own kind
           in Oak.
   It returns { svg, box, points }, as figure.js does: the box is
   [x, y, width, height] in the drawing's own units, and points are head,
   hand, and feet in the same units.

   WHAT IS WORN. Things on the head, on the face, and at the neck ride on
   the head's drawing, unchanged, so they fit every body. A thing worn on
   the back has a place on a body by one row here (BACK): behind a
   shoulder, at the hip, or on the chest. One with no row stays beside the
   head, where it is drawn today.

   COLOR. Ink and paper follow the viewer's theme, as for every picture.
   The far arm and leg are a step toward the paper, the second tone the
   owner allowed for a person's own character on December 25, 2026. The
   orangutans keep their hair's color, with its own second tones. */
import { body, paint, HEAD } from "./body.js";
import { parseBody, bodyOptions, DEFAULT_BODY } from "./body-record.js";

export const BACK = Object.freeze({
  "back-rucksack": ["shoulder", 248, 172], "back-radio": ["shoulder", 240, 205], "back-maptube": ["shoulder", 256, 150],
  "back-canteen": ["hip", 236, 232], "back-gloves": ["hip", 238, 205],
  "back-strap-olive": ["strap", 301, 215], "back-strap-coyote": ["strap", 301, 215],
});
const strip = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect fill="[^"]*" x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"\/>/, "");
/* Take every worn piece whose id starts with a word out of a head's drawing. */
function lift(svg, start) {
  const out = []; let rest = svg, from = 0;
  for (;;) { const i = rest.indexOf(`<g data-gear="${start}`, from); if (i < 0) break; let depth = 0, j = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[0] === "</g>" ? -1 : 1; if (!depth) { j = m.index + 4; break; } } if (j <= i) { from = i + 1; continue; } out.push(rest.slice(i, j)); rest = rest.slice(0, i) + rest.slice(j); from = i; }
  return [rest, out];
}
let n = 0;

export function bodyFigureSvgWith(headOf, opts = {}) {
  const who = opts.who || "gorilla", rec = typeof opts.body === "string" ? parseBody(opts.body) : opts.body, b = rec || DEFAULT_BODY;
  const ink = opts.ink || "var(--pic-ink, #111)", paper = opts.paper || "var(--pic-paper, #fff)", size = Math.max(8, Math.round(Number(opts.size) || 200));
  const fig = body(b.build, b.stance, bodyOptions(b, who)), [bx, by, bw, bh] = fig.box, H = fig.head, hs = H.s, id = `bf${n++}`;
  const worn = size < 40 ? [] : Array.isArray(opts.worn) ? opts.worn : [];
  let head = strip(headOf({ who, face: opts.face, band: opts.band, worn, size: 200, ink, paper, cut: "head", seed: opts.seed || id }));
  const tf = (q, cx = HEAD.cx, cy = HEAD.cy) => `transform="translate(${(q[0] - cx * hs).toFixed(1)} ${(q[1] - cy * hs).toFixed(1)}) scale(${hs})"`, hp = [H.x, H.y];
  let behind = "", onTrunk = "", pieces;
  [head, pieces] = lift(head, "flag-"); for (const g of pieces) behind += `<g ${tf(hp)}>${g}</g>`;
  [head, pieces] = lift(head, "back-");
  for (const g of pieces) { const w = (g.match(/data-gear="([^"]+)"/) || [])[1], r = BACK[w];
    if (!r) behind += `<g ${tf(hp)}>${g}</g>`;
    else if (r[0] === "shoulder") behind += `<g ${tf(fig.slots.shoulder, r[1], r[2])}>${g}</g>`;
    else onTrunk += `<g ${tf(fig.slots[r[0]], r[1], r[2])} filter="url(#${id}-rim)">${g}</g>`; }
  /* What hangs at the neck lies on the chest's fur too. */
  let neck = ""; [head, pieces] = lift(head, "neck-"); for (const g of pieces) neck += `<g ${tf(hp)} filter="url(#${id}-rim)">${g}</g>`;
  /* A rim of paper round each thing that lies on fur, so that it stands
     out from any coat (scripts/check-body-worn.mjs measures it). */
  const rim = onTrunk || neck ? `<filter id="${id}-rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${(3.6 / hs).toFixed(1)}" result="wide"/><feFlood style="flood-color:${paper}"/><feComposite operator="in" in2="wide"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : "";
  /* The coat's colors. A kind with hair of its own keeps it; every other follows the theme. */
  const F = fig.fur, colors = F ? { fur: F.base, paper, far: F.far, nl: F.nl, ns: F.ns, shade: F.shade } : { fur: ink, paper, far: `color-mix(in srgb, ${ink} 86%, ${paper})` };
  const shapes = paint(fig.ops, { colors, id, size, unit: bh / size, slots: { trunk: onTrunk } });
  const a11y = opts.label ? `role="img" aria-label="${String(opts.label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : `aria-hidden="true" focusable="false"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${Math.round((size * bw) / bh)}" height="${size}" data-figure="body" data-build="${b.build}" ${a11y}>${rim}${behind}${shapes}<g data-part="head"${H.rot ? ` transform="rotate(${H.rot} ${H.x} ${H.y + 60})"` : ""}><g ${tf(hp)}>${head}</g>${neck}</g></svg>`;
  return { svg, box: fig.box, points: { head: fig.points.head, hand: fig.points.hands[0], hands: fig.points.hands, feet: fig.points.feet } };
}
