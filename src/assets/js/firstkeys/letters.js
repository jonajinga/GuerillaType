/* The letters a child is shown in First keys, in the shapes a school
   teaches (the coordinating session, December 26, 2026). The site's face
   draws a small l as a plain bar, which a child who cannot read yet sees as
   a one or a capital I; its capital I is the same bar; and its small a has
   two storeys. These three are our own drawings: an I with its two bars, an
   l with a tail, and an a of one storey. Every other letter is the site's
   face, where g and q already have the plain shapes, and 1 its flag.

   A shape is drawn in a square of 100 with its foot at 84, as wide as
   `w`, in strokes of the weight of the bold face. */

const SHAPES = {
  I: { w: 56, d: "M28 19V77M9 19H47M9 77H47", cap: "butt" },
  l: { w: 40, d: "M14 10V66Q14 77 28 77", cap: "round" },
  a: { w: 62, d: "M47 57A18 18 0 1 1 46.99 56.9M47 34V78", cap: "butt" },
};
const WEIGHT = 14;
export const hasShape = (ch) => Object.prototype.hasOwnProperty.call(SHAPES, ch);
const path = (s) => `<path d="${s.d}" fill="none" stroke="currentColor" stroke-width="${WEIGHT}" stroke-linecap="${s.cap}" stroke-linejoin="round"/>`;

/* For a page: the letter as text, which a screen reader and a gate read, and its drawing where it has one. */
export function letterHtml(ch) {
  const s = SHAPES[ch], safe = String(ch).replace(/[&<>"]/g, "");
  if (!s) return safe;
  return `<span class="fk__as"><span class="fk__as-t">${safe}</span><svg aria-hidden="true" viewBox="0 0 ${s.w} 100" style="width:${s.w / 100}em">${path(s)}</svg></span>`;
}
export function putLetter(el, ch) { if (hasShape(ch)) el.innerHTML = letterHtml(ch); else el.textContent = ch; }

/* For a drawing: the letter with its middle at x 0 and its foot at `foot`, as tall as `size` would set it in the face. */
export function letterSvg(ch, foot, size, ink = "#1B2340") {
  const s = SHAPES[ch], k = size / 100;
  if (!s) return `<text y="${foot}" font-size="${size}" style="fill:${ink}">${String(ch).replace(/[&<>"]/g, "")}</text>`;
  return `<g transform="translate(${(-s.w / 2 * k).toFixed(2)} ${(foot - 77 * k).toFixed(2)}) scale(${k.toFixed(4)})" style="color:${ink}">${path(s)}<title>${ch}</title></g>`;
}
