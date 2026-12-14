/* The Shop's portrait kit (plans/shop-items.md, section 5; art/STANDARD.md,
   section 11). Every portrait is written from these parts, so a fix to a
   part reaches every portrait that uses it.

   A portrait is the item alone, as a thing: drawn on a 48 grid (96 and
   112 px show that grid larger; 24 px is a drawing of its own on a 24
   grid), in fixed colors of its own, with the family's dark warm outline,
   three tones to a form and one light from the top left. The same
   drawing sits on paper and on ink.

   A drawing function returns { s, s24, body, rim }: the 48 grid's markup,
   the 24 grid's, the color that fills most of it, and, when that color is
   lost on a dark card, the rim light it carries. Ids inside a drawing
   start with the seed it is given, so a page can make each copy's its
   own. Plain ESM with one import, so the site runs the same code. */
import { mix, contrast, GROUNDS } from "../tokens.mjs";

export { mix, contrast };
export const EDGE = "#3A2E12";
/* The outline's width on each grid, and the inner line's. */
export const LINE = { 48: 2, 24: 1.5 };
export const INNER = 1.2;
export const f = (n) => +(+n).toFixed(2);

/* The three tones of a form, and the rim light of a dark one. */
export const hi = (c) => mix(c, "#FFF8EC", 0.18);
export const lo = (c) => mix(c, "#1A0E06", 0.22);
export const rimOf = (c) => mix(c, "#FFFFFF", 0.5);
/* A body under 3:1 against the dark card is lost there, outline and all. */
export const isDark = (c) => contrast(c, GROUNDS.dark.card) < 3;

export const ol = (w = 2) => `stroke="${EDGE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra ? " " + extra : ""}/>`;
export const line = (d, c, w, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? " " + extra : ""}/>`;
export const circ = (cx, cy, r, a) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${a}/>`;
export const rect = (x, y, w, h, r, a) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${f(r)}"` : ""} ${a}/>`;
export const tilt = (deg, s, cx = 24, cy = 24) => `<g transform="rotate(${deg} ${cx} ${cy})">${s}</g>`;
export const star = (cx, cy, R, r = R * 0.42, rot = -90) => "M" + Array.from({ length: 10 }, (_, i) => { const a = (rot + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return `${f(cx + q * Math.cos(a))} ${f(cy + q * Math.sin(a))}`; }).join("L") + "Z";
/* A rounded box as a path, for a form that takes tones over it. */
export function box(x, y, w, h, r = 0) {
  if (!r) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  /* A side as long as its two corners has no straight part to write. */
  const run = (c, n) => (Math.abs(n) > 0.005 ? `${c}${f(n)}` : "");
  return `M${f(x + r)} ${f(y)}${run("h", w - 2 * r)}q${f(r)} 0 ${f(r)} ${f(r)}${run("v", h - 2 * r)}q0 ${f(r)} ${f(-r)} ${f(r)}${run("h", 2 * r - w)}q${f(-r)} 0 ${f(-r)} ${f(-r)}${run("v", 2 * r - h)}q0 ${f(-r)} ${f(r)} ${f(-r)}Z`;
}

/* The rim light of a dark form (plans/shop-items.md, "A dark thing carries
   a rim light"): a line of the body mixed toward white, just inside the
   outline. It is drawn wide along the form's edge and cut to the form's
   own shape, so none of it shows outside. Nothing is drawn for a form
   that reads on the dark card without it. The clip's id is made from the
   shape, so the same drawing always writes the same ids. */
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
export function rimLine(d, c, w = 2) {
  if (!isDark(c)) return "";
  const id = `§r${hash(d + w)}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + line(d, rimOf(c), w < 2 ? 4.8 : 3.8, `clip-path="url(#${id})"`);
}
/* Marks kept inside a shape: a pattern on cloth, a scene in a frame. */
export function inside(d, marks) {
  if (!marks) return "";
  const id = `§c${hash(d)}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${marks}</g>`;
}
/* A filled form in the family's line, with its rim light when it is dark. */
export const form = (d, fill, w = 2) => p(d, fill) + rimLine(d, fill, w) + p(d, "none", ol(w));
/* A cord, a wire or a rim: the color over a wider dark line, so it is
   outlined on both sides; a dark cord carries its rim between the two. */
export const cord = (d, c, w = 1.8, edge = 2) => line(d, EDGE, w + edge) + (isDark(c) ? line(d, rimOf(c), w) + line(d, c, Math.max(0.5, w - 1.3)) : line(d, c, w));

/* A two or three stop gradient, only inside metal and glass. */
export const grad = (id, stops, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>`;
export const metal = (id, c) => grad(id, [hi(c), c, lo(c)]);

/* What a drawing declares for the gate: its body, and the rim it carries
   when the body is dark. */
export const declare = (body) => ({ body, rim: isDark(body) ? rimOf(body) : null });

/* The materials the Shop's things are made of, beside those in the tokens. */
export const BRASS = "#CFA032", STEEL = "#8C949B", WOOD = "#A47A48", LEATHER = "#7A4E2D", OLIVE = "#68763F", SAND = "#C9B67A", CREAM = "#F1E6C8";

/* The whole drawing at a size: 24 px and under is the small drawing on its
   own grid. `seed` goes into every id. */
export function svgOf(art, size, seed = "s", attrs = "") {
  const small = size <= 24, box = small ? 24 : 48;
  const inner = (small ? art.s24 : art.s).split("§").join(seed);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" width="${size}" height="${size}"${attrs ? " " + attrs : ""}>${inner}</svg>`;
}
