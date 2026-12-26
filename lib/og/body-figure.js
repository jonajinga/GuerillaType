/* A person's whole figure: their own body (body.js) with their picture's
   head and what it wears laid on (plans/gorilla-body.md).

     bodyFigureSvgWith(headOf, { who, face, band, worn, body, size, ink, paper, dark, label })

   headOf: the function that draws a head with what is worn, as
           lib/og/figure.js takes it (outfitSvg, or the lazy one).
   body:   the person's body as its value ("b1:oak:...") or as parseBody
           gave it. Left out, it is the plain body: the person's own kind
           in Oak.
   dark:   whether the ground is a dark one. A coat is two furs of one
           hue, a deep one for a light ground and a pale one for a dark
           (COATS in body.js), and this says which to draw. It matters
           only when the body has a coat other than the theme's own ink.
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
   orangutans keep their hair's color, with its own second tones, and
   take no coat. A coat colors the head's fur too; the face stays paper. */
import { body, paint, HEAD, COATS, coatTones, POSES3 } from "./body.js";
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
  /* pose: what a game asks for in place of the person's stance ("throw"). */
  /* rig: another view's drawing of the same body, handed in by whoever
     loaded it (body-side.js, `side`), so that a page which shows only the
     front never carries it. It takes the build, the pose, and the body's
     options, and returns what body() returns. */
  const fig = typeof opts.rig === "function" ? opts.rig(b.build, opts.pose || "sit", { ...bodyOptions(b, who), t: Number(opts.t) || 0 }) : body(b.build, POSES3[opts.pose] ? opts.pose : b.stance, bodyOptions(b, who)), [bx, by, bw, bh] = fig.box, H = fig.head, hs = H.s, id = `bf${n++}`;
  const worn = size < 40 ? [] : Array.isArray(opts.worn) ? opts.worn : [];
  /* The coat: the fur for this ground, unless the kind keeps hair of its own. */
  const F = fig.fur, tone = opts.dark ? "dark" : "light", coat = !F && COATS[b.coat] ? coatTones(COATS[b.coat][tone]) : null, second = COATS[b.second] ? COATS[b.second][tone] : "";
  let head = strip(headOf({ who, face: opts.face, band: opts.band, worn, size: 200, ink: coat ? coat.base : ink, paper, cut: "head", seed: opts.seed || id }));
  const tf = (q, cx = HEAD.cx, cy = HEAD.cy) => `transform="translate(${(q[0] - cx * hs).toFixed(1)} ${(q[1] - cy * hs).toFixed(1)}) scale(${hs})"`, hp = [H.x, H.y];
  let behind = "", onTrunk = "", pieces;
  const rimmed = `filter="url(#${id}-rim)"`;
  /* A flag keeps its hand (lib/og/figure.js, SLOTS): where a game turns the
     whole figure to the left by mirroring it, what bears a flag or letters
     is mirrored back about the head, and marked, so it never reads backwards. */
  [head, pieces] = lift(head, "flag-"); for (const g of pieces) behind += `<g ${tf(hp)} ${rimmed}>${opts.turned ? `<g data-unmirrored="" transform="translate(${HEAD.cx * 2} 0) scale(-1 1)">${g}</g>` : g}</g>`;
  [head, pieces] = lift(head, "back-");
  for (const g of pieces) { const w = (g.match(/data-gear="([^"]+)"/) || [])[1], r = BACK[w];
    if (!r) behind += `<g ${tf(hp)} ${rimmed}>${g}</g>`;
    else if (r[0] === "shoulder") behind += `<g ${tf(fig.slots.shoulder, r[1], r[2])} ${rimmed}>${g}</g>`;
    else onTrunk += `<g ${tf(fig.slots[r[0]], r[1], r[2])} filter="url(#${id}-rim)">${g}</g>`; }
  /* What hangs at the neck lies on the chest's fur too. */
  let neck = ""; [head, pieces] = lift(head, "neck-"); for (const g of pieces) neck += `<g ${tf(hp)} filter="url(#${id}-rim)">${g}</g>`;
  /* What is worn on the head and the face, the same way: a coat colors the
     head's fur too, and a hat must stand out from it. On the face the rim
     is paper on paper and does not show. */
  let onHead = ""; [head, pieces] = lift(head, ""); for (const g of pieces) onHead += `<g ${tf(hp)} ${rimmed}>${g}</g>`;
  /* A rim of paper round each thing worn, so that it stands out from any
     coat (scripts/check-body-worn.mjs measures it). */
  const rim = onTrunk || neck || onHead || behind ? `<filter id="${id}-rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${(3.6 / hs).toFixed(1)}" result="wide"/><feFlood style="flood-color:${paper}"/><feComposite operator="in" in2="wide"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : "";
  /* The coat's colors. A kind with hair of its own keeps it; every other follows the theme. */
  const colors = F ? { fur: F.base, paper, far: F.far, nl: F.nl, ns: F.ns, shade: F.shade, second: second || F.base } : coat ? { fur: coat.base, paper, far: coat.far, nl: coat.nl, ns: coat.ns, shade: coat.shade, second: second || coat.base } : { fur: ink, paper, far: `color-mix(in srgb, ${ink} 86%, ${paper})`, second: second || ink };
  /* Where the body passes in front of a thing, behind it or on the trunk,
     a line of paper along the body's outline, and the board's, parts it from the thing.
     The line is cut to the thing's own shape, so it shows nowhere else:
     not on the body, and not round it on a ground that is not paper. */
  const solid = (p) => p.d && !p.slot && (["fur", "far", "second", "shade", "nshade", "nlit"].includes(p.fill) || p.tone === "far" || p.part === "board");
  const lines = (list) => list.filter(solid).map((p) => `<path d="${p.d}"${p.t ? ` transform="${p.t}"` : ""}/>`).join("");
  const cut = (name, inner) => `<mask id="${id}-${name}m" maskUnits="userSpaceOnUse" x="${bx}" y="${by}" width="${bw}" height="${bh}"><use href="#${id}-${name}" filter="url(#${id}-wh)"/></mask><g mask="url(#${id}-${name}m)" fill="none" stroke="${paper}" stroke-width="10" stroke-linejoin="round">${inner}</g>`;
  const white = behind || onTrunk ? `<filter id="${id}-wh"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>` : "";
  const at = fig.ops.findIndex((p) => p.slot === "trunk");
  if (onTrunk) onTrunk = `<g id="${id}-tr">${onTrunk}</g>${cut("tr", lines(fig.ops.slice(at + 1)))}`;
  const shapes = paint(fig.ops, { colors, id, size, unit: bh / size, slots: { trunk: onTrunk } });
  const edge = behind ? cut("bh", `${lines(fig.ops)}<circle cx="${H.x.toFixed(1)}" cy="${H.y.toFixed(1)}" r="${(82 * hs).toFixed(1)}" stroke-width="${(14 * hs).toFixed(1)}"${H.rot ? ` transform="rotate(${H.rot} ${H.x} ${H.y + 60})"` : ""}/>`) : "";
  if (behind) behind = `<g id="${id}-bh">${behind}</g>`;
  const a11y = opts.label ? `role="img" aria-label="${String(opts.label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : `aria-hidden="true" focusable="false"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${Math.round((size * bw) / bh)}" height="${size}" data-figure="body" data-build="${b.build}" data-coat="${coat ? b.coat : "ink"}" data-stance="${b.stance}" ${a11y}>${rim}${white}${behind}${edge}${shapes}<g data-part="head"${H.rot ? ` transform="rotate(${H.rot} ${H.x} ${H.y + 60})"` : ""}><g ${tf(hp)}>${head}</g>${onHead}${neck}</g></svg>`;
  return { svg, box: fig.box, points: { head: fig.points.head, hand: fig.points.hands[0], hands: fig.points.hands, feet: fig.points.feet } };
}
