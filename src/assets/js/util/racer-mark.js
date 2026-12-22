/* A mark for each racer: a small shape in a color, by seat (release RR3;
   plans/race-results.md, section 3). It tells racers apart wherever they
   show: the lobby, the cursors, the lists, the track and the chart. The
   shape decides and the color helps, so nothing is told by color alone,
   and the shape's name goes in the row's label.

   You are always the first mark, the filled circle in the theme's own ink.
   The others take the filled square, triangle and diamond, then the same
   four shapes hollow, so eight people have eight marks. More shapes were
   tried and cannot be told apart at 13 px.

   A mark is a drawing, not an icon. Its colors are --mark-1 to --mark-7,
   mixed toward the theme's ink in css/partials/pages/racer-mark.css,
   and scripts/check-racer-marks.mjs measures them on every built-in theme.

   This module knows nothing of races: a game that needs to tell players
   apart can use it as it is. */

const SHAPES = {
  circle: '<circle cx="8" cy="8" r="6"/>',
  square: '<rect x="2.5" y="2.5" width="11" height="11" rx="1"/>',
  triangle: '<path d="M8 2 14.5 13.5h-13z"/>',
  diamond: '<path d="M8 1.2 14.8 8 8 14.8 1.2 8z"/>',
};
const ORDER = ["circle", "square", "triangle", "diamond"];
export const MARKS = 8;
const at = (k) => ((Math.floor(Number(k) || 0) % MARKS) + MARKS) % MARKS;

/* A mark's name, for a label: "square", "hollow triangle". */
export const markName = (k) => `${at(k) >= ORDER.length ? "hollow " : ""}${ORDER[at(k) % ORDER.length]}`;
/* Its color, as a CSS value. */
export const markColor = (k) => (at(k) === 0 ? "var(--fg-0)" : `var(--mark-${at(k)})`);
/* The drawing inside a 16 by 16 box, for an SVG that already stands (the
   chart's line ends). A hollow one is filled with the page, so a line
   behind it does not show through. */
export const markShape = (k) => {
  const hollow = at(k) >= ORDER.length;
  return `<g fill="${hollow ? "var(--bg-0)" : "currentColor"}" stroke="currentColor" stroke-width="${hollow ? 2.4 : 1}" stroke-linejoin="round">${SHAPES[ORDER[at(k) % ORDER.length]]}</g>`;
};
/* The mark as an element, hidden from a screen reader: the label says it. */
export function markNode(k, cls = "") {
  const s = document.createElement("span");
  s.className = `racer-mark${cls ? ` ${cls}` : ""}`;
  s.dataset.mark = String(at(k));
  s.setAttribute("aria-hidden", "true");
  s.style.color = markColor(k);
  s.innerHTML = `<svg viewBox="0 0 16 16" focusable="false">${markShape(k)}</svg>`;
  return s;
}

/* Each seat's mark: { n -> k }. `you` is your own seat and takes the
   circle; the rest take the lowest free one, in the order they are given.
   `had` is the marks given before: a seat keeps its own while it is there,
   so nobody's changes when another comes or goes. With nobody as you
   (someone watching), the first seat takes the circle. */
export function marksFor(ns, you = null, had = new Map()) {
  const out = new Map();
  const mine = you !== null && ns.includes(you);
  if (mine) out.set(you, 0);
  const used = new Set(out.values());
  for (const n of ns) {
    const k = had.get(n);
    if (!out.has(n) && k !== undefined && !used.has(k)) { out.set(n, k); used.add(k); }
  }
  for (const n of ns) {
    if (out.has(n)) continue;
    let k = 0;
    while (used.has(k) && k < MARKS) k++;
    out.set(n, k % MARKS);
    used.add(k);
  }
  return out;
}
