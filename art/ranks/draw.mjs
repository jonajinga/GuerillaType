// Draws the twelve rank insignia, their patches and the preview page.
// Run: node draw.mjs (writes the SVGs and preview.html beside this file).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
export const BRASS = "#A27A0C"; // the one fixed color

const f = (n) => +n.toFixed(2);

/* ---- shapes, on a 24 box ---------------------------------------- */

/* A chevron pointing up: apex at (12, y), arms out to x 3 and 21. */
const CH = { h: 5.2, t: 3.1, pitch: 5.6, x0: 3, x1: 21 };
function chevron(y, cls = "ink") {
  const { h, t, x0, x1 } = CH;
  const pts = [[12, y], [x1, y + h], [x1, y + h + t], [12, y + t], [x0, y + h + t], [x0, y + h]];
  return `<path class="${cls}" d="M${pts.map((p) => p.map(f).join(",")).join(" L")} Z"/>`;
}
function chevrons(n, top) {
  let s = "";
  for (let i = 0; i < n; i++) s += chevron(top + i * CH.pitch);
  return s;
}
const chevH = (n) => CH.h + CH.t + (n - 1) * CH.pitch;

/* A bar of brass under the chevrons. */
const BAR = { t: 3.2, gap: 2.2 };
const bar = (y) => `<rect class="brass" x="3" y="${f(y)}" width="18" height="${BAR.t}" rx="0.6"/>`;

/* A key cap: an ink cap with a brass face, the face set high as on a key. */
function key(x, y, k) {
  const e = Math.max(1.5, k * 0.15), b = Math.max(2.1, k * 0.22);
  return `<rect class="ink" x="${f(x)}" y="${f(y)}" width="${f(k)}" height="${f(k)}" rx="${f(k * 0.2)}"/>`
    + `<rect class="brass" x="${f(x + e)}" y="${f(y + e * 0.85)}" width="${f(k - 2 * e)}" height="${f(k - e * 0.85 - b)}" rx="${f(k * 0.1)}"/>`;
}

/* A five-point star. */
function star(cx, cy, R, ratio = 0.48, cls = "brass") {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? R * ratio : R;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return `<path class="${cls}" d="M${pts.map((p) => p.map(f).join(",")).join(" L")} Z"/>`;
}

/* A laurel: two ink branches curving up from the foot, three leaves each. */
function laurel() {
  const cx = 12, cy = 12, r = 8.4;
  const P = (deg, rr = r) => { const a = (deg * Math.PI) / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
  let s = "";
  for (const side of [-1, 1]) {
    const X = (x) => (side < 0 ? x : 24 - x);
    const [sx, sy] = P(100), [ex, ey] = P(206);
    s += `<path class="ink-line" d="M${f(X(sx))},${f(sy)} A${r},${r} 0 0 ${side < 0 ? 1 : 0} ${f(X(ex))},${f(ey)}"/>`;
    for (const deg of [122, 154, 186, 216]) {
      const [lx, ly] = P(deg, r + 0.4);
      const a = (deg * Math.PI) / 180;
      let ang = (Math.atan2(Math.cos(a), -Math.sin(a)) * 180) / Math.PI + 8;
      if (side > 0) ang = 180 - ang;
      s += `<ellipse class="ink" cx="${f(X(lx))}" cy="${f(ly)}" rx="2.8" ry="1.5" transform="rotate(${f(ang)} ${f(X(lx))} ${f(ly)})"/>`;
    }
  }
  return s;
}

/* ---- the twelve -------------------------------------------------- */

function centerChevrons(n, withBar) {
  const h = chevH(n) + (withBar ? BAR.gap + BAR.t : 0);
  const top = (24 - h) / 2;
  return chevrons(n, top) + (withBar ? bar(top + chevH(n) + BAR.gap) : "");
}

function keys(n) {
  const g = 1.3;
  if (n === 1) { const k = 15; return key(12 - k / 2, 12 - k / 2, k); }
  if (n === 2) { const k = 10.3; return key(12 - k - g / 2, 12 - k / 2, k) + key(12 + g / 2, 12 - k / 2, k); }
  const k = 10.4, top = (24 - (2 * k + g)) / 2;
  return key(12 - k / 2, top, k) + key(12 - k - g / 2, top + k + g, k) + key(12 + g / 2, top + k + g, k);
}

export const RANKS = [
  { n: 1, id: "recruit", name: "Recruit", levels: "1 to 4", body: () => centerChevrons(1) },
  { n: 2, id: "lookout", name: "Lookout", levels: "5 to 6", body: () => centerChevrons(2) },
  { n: 3, id: "scout", name: "Scout", levels: "7 to 8", body: () => centerChevrons(3) },
  { n: 4, id: "courier", name: "Courier", levels: "9 to 10", body: () => centerChevrons(1, true) },
  { n: 5, id: "fighter", name: "Fighter", levels: "11 to 12", body: () => centerChevrons(2, true) },
  { n: 6, id: "marksman", name: "Marksman", levels: "13 to 14", body: () => centerChevrons(3, true) },
  { n: 7, id: "squad-leader", name: "Squad Leader", levels: "15 to 16", body: () => keys(1) },
  { n: 8, id: "platoon-leader", name: "Platoon Leader", levels: "17 to 18", body: () => keys(2) },
  { n: 9, id: "column-leader", name: "Column Leader", levels: "19 to 21", body: () => keys(3) },
  { n: 10, id: "field-commander", name: "Field Commander", levels: "22 to 25", body: () => star(12, 12.8, 9.6, 0.5) },
  { n: 11, id: "commander", name: "Commander", levels: "26 to 31", body: () => star(6.1, 12.6, 5.8, 0.5) + star(17.9, 12.6, 5.8, 0.5) },
  { n: 12, id: "legend", name: "Legend", levels: "32 and up", body: () => laurel() + star(12, 12.3, 7, 0.5) },
];

const STYLE = `<style>
    svg { --ink-c: var(--ink, #111); --paper-c: var(--paper, #fff); }
    .ink { fill: var(--ink-c); }
    .ink-line { fill: none; stroke: var(--ink-c); stroke-width: 1.6; stroke-linecap: round; }
    .paper { fill: var(--paper-c); }
    .patch { fill: var(--paper-c); stroke: var(--ink-c); stroke-width: 2.2; stroke-linejoin: round; }
    .halo { fill: none; stroke: var(--paper-c); stroke-width: 5.6; stroke-linejoin: round; }
    .brass { fill: ${BRASS}; }
  </style>`;

const fileBase = (r) => `rank-${String(r.n).padStart(2, "0")}-${r.id}`;

export function insigniaSvg(r, { size = 24, inline = false } = {}) {
  const head = inline ? "" : `\n  <title>${r.name}</title>\n  <!-- GuerillaType rank ${r.n} of 12, levels ${r.levels}. Ink and paper follow the theme
       (--ink, --paper); brass ${BRASS} is the one fixed color. 24 box; reads at 16 and 48 px. -->\n  ${STYLE}\n  `;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}"${inline ? ' aria-hidden="true"' : ""}>${head}${r.body()}${inline ? "" : "\n"}</svg>`;
}

/* The patch: an arch-topped shoulder patch, paper with an ink edge and a
   paper halo that parts it from the picture under it. 30 by 34 box. */
const PATCH_D = "M3,13 C3,6 9,3 15,3 C21,3 27,6 27,13 V27.5 C27,29.5 25.5,31 23.5,31 H6.5 C4.5,31 3,29.5 3,27.5 Z";
export function patchSvg(r, { width = 30, inline = false } = {}) {
  const h = f((width * 34) / 30);
  const head = inline ? "" : `\n  <title>${r.name}</title>\n  <!-- The patch for rank ${r.n}: the insignia on a shoulder patch, set at the lower left
       of a member's round picture. Ink and paper follow the theme; brass ${BRASS}. -->\n  ${STYLE}\n  `;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 34" width="${width}" height="${h}"${inline ? ' aria-hidden="true"' : ""}>${head}`
    + `<path class="halo" d="${PATCH_D}"/><path class="patch" d="${PATCH_D}"/>`
    + `<g transform="translate(5.4 9.2) scale(0.8)">${r.body()}</g>${inline ? "" : "\n"}</svg>`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const r of RANKS) {
    writeFileSync(join(OUT, `${fileBase(r)}.svg`), insigniaSvg(r));
    writeFileSync(join(OUT, `${fileBase(r)}-patch.svg`), patchSvg(r));
  }
  console.log("wrote", RANKS.length * 2, "svgs");
}
export { fileBase, STYLE };
