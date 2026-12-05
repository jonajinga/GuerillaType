// The rank insignia design board, phase 1 of plans/ranks-and-honors.md.
// Two directions, each drawn for its size (art/STANDARD.md, section 4):
//   A, the keycap system (leads)     B, a refined military set (for comparison)
// plus pips, ribbons, a rack and service stripes. Pure functions that write SVG.
// Run: node draw-board.mjs   (writes svg/ files; build-board.mjs makes the board)
//
// Tiers. L (96 to 128 px) and M (24 to 64 px) are drawn on the 24 box; their
// outline is 0.75 and 1.0 units (the standard's 3 at 96 and 2 at 48). S (16 px)
// is drawn on a 16 box, one unit to the pixel, so edges land on whole pixels.
// Colors: ink and paper follow the theme (--ink, --paper); rank brass is the one
// fixed color. Brass keycaps also use its shade and light (tones() rule).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mix, contrast, MATERIALS, ribbonCanvas, FIXED } from "../../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
export const BRASS = FIXED.rankBrass;
export const BRASS_LO = mix(BRASS, "#000000", 0.22);
export const BRASS_HI = mix(BRASS, "#FFFFFF", 0.18);
const f = (n) => +n.toFixed(2);
const P = (a) => "M" + a.map((p) => p.map(f).join(",")).join(" L") + " Z";

export const CSS = `svg{--ink-c:var(--ink,#111111);--paper-c:var(--paper,#FFFFFF)}
.i{fill:var(--ink-c)}.p{fill:var(--paper-c)}.b{fill:${BRASS}}.bl{fill:${BRASS_LO}}
.is{fill:none;stroke:var(--ink-c);stroke-linejoin:round;stroke-linecap:round}
.ps{fill:none;stroke:var(--paper-c)}
.bs{fill:none;stroke:${BRASS};stroke-linejoin:round}
.ip{fill:var(--paper-c);stroke:var(--ink-c);stroke-linejoin:round}
.ci{fill:var(--ink-c);stroke:var(--ink-c);stroke-linejoin:round}`;

/* ---- the ranks ------------------------------------------------------ */
export const RANKS = [
  ["recruit", "Recruit", 1, 4], ["lookout", "Lookout", 5, 2], ["scout", "Scout", 7, 2],
  ["courier", "Courier", 9, 2], ["fighter", "Fighter", 11, 2], ["marksman", "Marksman", 13, 2],
  ["squad-leader", "Squad Leader", 15, 2], ["platoon-leader", "Platoon Leader", 17, 2],
  ["column-leader", "Column Leader", 19, 3], ["field-commander", "Field Commander", 22, 4],
  ["commander", "Commander", 26, 6], ["legend", "Legend", 32, 0],
].map(([id, name, from, bands], i) => ({ n: i + 1, id, name, from, bands, wpm: (from - 1) * 5, grade: 0 }));
const GRADES = ["I", "II", "III", "IV", "V"].map((g, i) => ({ n: 12, id: `legend-${i + 1}`, name: `Legend ${g}`, from: 32, bands: 0, wpm: 155, grade: i + 1 }));
export const ITEMS = [...RANKS, ...GRADES];

const TIER = (px) => (px <= 24 ? "S" : px <= 64 ? "M" : "L");
const el = (tag, a, extra = "") => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${typeof v === "number" ? f(v) : v}"`).join(" ")}${extra}/>`;
const rect = (x, y, w, h, r, cls, more = {}) => el("rect", { x, y, width: w, height: h, ...(r ? { rx: r } : {}), class: cls, ...more });
const circ = (cx, cy, r, cls, more = {}) => el("circle", { cx, cy, r, class: cls, ...more });
const path = (d, cls, more = {}) => el("path", { d, class: cls, ...(/^(is|bs|ps)$/.test(cls) ? { fill: "none" } : {}), ...more });

let gid = 0;
const star = (cx, cy, R, ratio, cls = "b") => {
  const pts = [];
  for (let i = 0; i < 10; i++) { const r = i % 2 ? R * ratio : R, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return path(P(pts), cls);
};
const chevron = (cx, y, hw, d, t, cls = "ci", sw = 0.4) =>
  path(P([[cx, y], [cx + hw, y + d], [cx + hw, y + d + t], [cx, y + t], [cx - hw, y + d + t], [cx - hw, y + d]]), cls, { "stroke-width": sw });

/* A brass keycap (shield ranks): a darker skirt, a lighter dished face. */
function brassKey(x, y, k, T) {
  const s = k * 0.13, top = s * 0.8, bot = s * 1.9, fx = x + s, fy = y + top, fw = k - 2 * s, fh = k - top - bot;
  let o = rect(x, y, k, k, k * 0.22, "bl");
  if (T === "L") {
    const id = `g${++gid}`;
    o += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${mix(BRASS, "#FFFFFF", 0.3)}"/><stop offset="1" stop-color="${BRASS}"/></linearGradient></defs>`;
    o += rect(fx, fy, fw, fh, k * 0.15, "b", { style: `fill:url(#${id})` });
    o += path(`M${f(fx + k * 0.1)},${f(fy + fh * 0.62)} V${f(fy + k * 0.2)} Q${f(fx + k * 0.1)},${f(fy + k * 0.1)} ${f(fx + k * 0.22)},${f(fy + k * 0.1)} H${f(fx + fw * 0.55)}`, "bs", { style: `stroke:${BRASS_HI}`, "stroke-width": 0.3, "stroke-linecap": "round" });
  } else o += rect(fx, fy, fw, fh, k * 0.15, "b");
  return o;
}
/* An ink keycap holding a brass star (commander ranks): ink skirt, paper dished face. */
function inkKeyStar(x, y, k, T, R) {
  const s = k * 0.12, top = s * 0.8, bot = s * 1.8, fx = x + s, fy = y + top, fw = k - 2 * s, fh = k - top - bot;
  let o = rect(x, y, k, k, k * 0.22, "i") + rect(fx, fy, fw, fh, k * 0.15, "p");
  if (T === "L") o += rect(fx + 0.6, fy + 0.6, fw - 1.2, fh - 1.2, k * 0.11, "is", { "stroke-width": 0.3 });
  return o + starIn(fx, fy, fw, fh, R, T === "L" ? 1.2 : 0.7, 0.5, "b");
}
/* A star fitted inside a key's face with a clear margin on every side, and
   centred by its drawn height (a five-point star sits low of its centre). */
function starIn(fx, fy, fw, fh, R, m, ratio, cls) {
  const r = Math.min(R, (fw - 2 * m) / (2 * Math.sin((72 * Math.PI) / 180)), (fh - 2 * m) / (1 + Math.cos(Math.PI / 5)));
  return star(fx + fw / 2, fy + fh / 2 + (r * (1 - Math.cos(Math.PI / 5))) / 2, r, ratio, cls);
}

/* ---- the laurel and the grade ticks --------------------------------- */
function laurel(T, cy, R, leaves) {
  let o = "";
  for (const side of [-1, 1]) {
    const X = (x) => (side < 0 ? x : 24 - x), pt = (deg, r = R) => { const a = (deg * Math.PI) / 180; return [12 + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const [sx, sy] = pt(112), [ex, ey] = pt(214);
    o += path(`M${f(X(sx))},${f(sy)} A${R},${R} 0 0 ${side < 0 ? 1 : 0} ${f(X(ex))},${f(ey)}`, "is", { "stroke-width": T === "L" ? 0.9 : 1.1 });
    leaves.forEach((deg, k) => {
      const out = k % 2 === 0, [lx, ly] = pt(deg, R + (out ? 0.6 : -0.4)), tang = deg + 90 + (out ? -24 : 24);
      const rot = side < 0 ? tang : 180 - tang;
      const lw = 2.1, lh = 1.0;
      o += path(`M${-lw},0 Q0,${-lh * 2} ${lw},0 Q0,${lh * 2} ${-lw},0 Z`, "i", { transform: `translate(${f(X(lx))} ${f(ly)}) rotate(${f(rot)})` });
    });
  }
  return o;
}
/* Grades I to V: one to five small brass stars in an arc along the top of the rim. */
const gradeStars = (n) => {
  let o = "";
  for (let i = 0; i < n; i++) { const a = ((-90 + (i - (n - 1) / 2) * 17) * Math.PI) / 180; o += star(12 + 7.3 * Math.cos(a), 12 + 7.3 * Math.sin(a), 1.25, 0.5); }
  return o;
};

/* =============== Direction A: the keycap system ====================== */
function patchA(it, T) {
  // The patch is a keycap seen from the front: an ink skirt, a dished face set
  // high and narrower at the top, and a lower lip (brass from Courier up).
  const bar = it.n >= 4, n = ((it.n - 1) % 3) + 1, lip = bar ? "b" : "i";
  const faceStyle = (w) => ({ style: `stroke:var(--paper-c);stroke-width:${w};stroke-linejoin:round` });
  if (T === "S") {
    let o = rect(2, 1, 12, 14, 3, "i") + (bar ? rect(3, 12.5, 10, 1.5, 0, "b") : "");
    o += path("M4.5,2.5 H11.5 L12.5,12 H3.5 Z", "p", faceStyle(1));
    const t = 1.5, d = 2.2, p = 2.8, H = d + t + (n - 1) * p, top = Math.round((2 + (10.5 - H) / 2) * 2) / 2;
    for (let i = 0; i < n; i++) o += chevron(8, top + i * p, 3.5, d, t, "ci", 0);
    return o;
  }
  const hw = 5.6, d = 3.6, t = 2.1, p = 3.5, H = d + t + (n - 1) * p, FB = [19.6, 19.6, 19.6, 19.6, 19.4, 19.2][it.n - 1], top = (3.3 + FB) / 2 + 0.2 - H / 2;
  let o = rect(2.5, 1.5, 19, 21, 4.5, "i");
  if (bar) { const id = `lc${++gid}`; o += `<clipPath id="${id}"><rect x="3.3" y="2.3" width="17.4" height="19.4" rx="3.8"/></clipPath>` + rect(3, FB - 0.3, 18, 4, 0, "b", { "clip-path": `url(#${id})` }); }
  o += path(`M6.8,4.1 H17.2 L18.8,${f(FB - 0.8)} H5.2 Z`, "p", faceStyle(1.6));
  for (let i = 0; i < n; i++) o += chevron(12, top + i * p, hw, d, t);
  return o;
}
function shieldA(it, T) {
  const n = it.n - 6;
  if (T === "S") {
    let o = path("M2.5,1.5 H13.5 V8.5 L8,14 L2.5,8.5 Z", "ip", { "stroke-width": 1, style: "stroke-linejoin:miter" });
    const k = (x, y, s) => rect(x, y, s, s, 0, "bl") + rect(x, y, s - 1, s - 1, 0, "b");
    if (n === 1) o += k(5, 3.5, 6); else if (n === 2) o += k(4, 4, 3) + k(9, 4, 3); else o += k(4, 3, 3) + k(9, 3, 3) + k(6.5, 6.5, 3);
    return o;
  }
  const w = T === "L" ? 0.75 : 1.0;
  let o = path("M3,2.2 H21 V12.8 L12,22 L3,12.8 Z", "ip", { "stroke-width": w, style: "stroke-linejoin:miter" });
  o += path("M5.1,4.3 H18.9 V11.9 L12,18.8 L5.1,11.9 Z", "bs", { "stroke-width": 0.5, style: "stroke-linejoin:miter" });
  if (n === 1) o += brassKey(8.2, 5.8, 7.6, T);
  else if (n === 2) o += brassKey(6.3, 6.9, 5.2, T) + brassKey(12.5, 6.9, 5.2, T);
  else o += brassKey(6.95, 5.6, 4.6, T) + brassKey(12.45, 5.6, 4.6, T) + brassKey(9.7, 11.1, 4.6, T);
  return o;
}
function roundA(it, T) {
  const n = it.n - 9;
  if (T === "S") {
    let o = circ(8, 8, 7, "ip", { "stroke-width": 1 }) + circ(8, 8, 6, "bs", { "stroke-width": 1 });
    if (n === 1) { o += rect(4, 4, 8, 8, 2, "i") + rect(5, 5, 6, 5, 1, "p") + star(8, 7.6, 2.5, 0.5); }
    else o += star(5, 8.3, 3.1, 0.5) + star(11, 8.3, 3.1, 0.5);
    return o;
  }
  const w = T === "L" ? 0.75 : 1.0;
  let o = circ(12, 12, 10.8, "ip", { "stroke-width": w }) + circ(12, 12, 9.85, "bs", { "stroke-width": n === 1 ? 0.8 : 1.1 });
  if (n === 1) o += inkKeyStar(6.7, 6.7, 10.6, T, 3.1);
  else o += inkKeyStar(3.6, 8.3, 7.8, T, 2.2) + inkKeyStar(12.6, 8.3, 7.8, T, 2.2);
  return o;
}
const legendS = (center) => {
  let o = circ(8, 8, 7, "ip", { "stroke-width": 1 }) + circ(8, 8, 6, "bs", { "stroke-width": 1 });
  o += path("M5.49,11.29 A3.9,3.9 0 0 1 4.81,6.06", "bs", { "stroke-width": 1.6, "stroke-linecap": "round" }) + path("M10.51,11.29 A3.9,3.9 0 0 0 11.19,6.06", "bs", { "stroke-width": 1.6, "stroke-linecap": "round" });
  return o + center;
};
function legendA(it, T) {
  if (T === "S") return legendS(rect(6, 6.5, 4, 4, 0, "bl") + rect(6, 6.5, 3, 3, 0, "b") + rect(7, 7.5, 1, 1, 0, "p"));
  const w = T === "L" ? 0.75 : 1.0;
  let o = circ(12, 12, 10.8, "ip", { "stroke-width": w }) + circ(12, 12, 9.5, "bs", { "stroke-width": 1.6 });
  o += laurel(T, 13, 6.4, T === "L" ? [128, 148, 168, 188, 207] : [125, 155, 190]);
  o += brassKey(8.5, 9.5, 7, T);
  { const k = 7, sk = k * 0.13, fy = 9.5 + sk * 0.8; o += starIn(8.5 + sk, fy, k - 2 * sk, k - sk * 0.8 - sk * 1.9, 2.3, 0.7, 0.5, "p"); }
  return o + gradeStars(it.grade);
}

/* =============== Direction B: a refined military set ================= */
const rocker = (cx, y, hw, t, sag) => path(`M${f(cx - hw)},${f(y)} Q${cx},${f(y + 2 * sag)} ${f(cx + hw)},${f(y)} L${f(cx + hw)},${f(y + t)} Q${cx},${f(y + 2 * sag + t)} ${f(cx - hw)},${f(y + t)} Z`, "b");
function patchB(it, T) {
  const bar = it.n >= 4, n = ((it.n - 1) % 3) + 1;
  if (T === "S") {
    let o = rect(2.5, 1.5, 11, 13, 2.5, "ip", { "stroke-width": 1 });
    const t = 1.5, d = 2.4, p = bar ? 2.7 : 3, H = d + t + (n - 1) * p + (bar ? 3.2 : 0), top = Math.round((2 + (12 - H) / 2) * 2) / 2;
    for (let i = 0; i < n; i++) o += chevron(8, top + i * p, 4, d, t, "ci", 0);
    if (bar) o += rocker(8, top + H - 2.4, 4, 1.1, 0.7);
    return o;
  }
  const L = T === "L", w = L ? 0.75 : 1.0, hw = 6.4, d = 3.6, t = 2.0, p = 3.3, H = d + t + (n - 1) * p + (bar ? 1.2 + 2.9 : 0), top = 12 - H / 2;
  let o = rect(2.5, 1.5, 19, 21, 4.5, "ip", { "stroke-width": w });
  if (L) o += rect(3.8, 2.8, 16.4, 18.4, 3.4, it.n === 6 ? "bs" : "is", { "stroke-width": 0.3, "stroke-dasharray": "1.1 0.8", ...(it.n === 6 ? {} : {}) });
  for (let i = 0; i < n; i++) o += chevron(12, top + i * p, hw, d, t, "ci", 0.3);
  if (bar) o += rocker(12, top + H - 2.9, hw, 1.9, 0.5);
  return o;
}
function shieldB(it, T) {
  const n = it.n - 6;
  if (T === "S") {
    let o = path("M2.5,1.5 H13.5 V8.5 L8,14 L2.5,8.5 Z", "ip", { "stroke-width": 1, style: "stroke-linejoin:miter" });
    const rows = [[3, 8], [6, 8], [9, 3]].slice(0, n === 3 ? 3 : n);
    const pos = n === 1 ? [[4.5, 5, 7, 2.5]] : n === 2 ? [[4, 4, 8, 2], [4, 7.5, 8, 2]] : rows.map(([y, w]) => [8 - w / 2, y, w, 2]);
    for (const [x, y, w, h] of pos) o += rect(x, y, w, h, 0, "b");
    return o;
  }
  const w = T === "L" ? 0.75 : 1.0;
  let o = path("M3,2.2 H21 V12.8 L12,22 L3,12.8 Z", "ip", { "stroke-width": w, style: "stroke-linejoin:miter" });
  o += path("M5.1,4.3 H18.9 V11.9 L12,18.8 L5.1,11.9 Z", "bs", { "stroke-width": 0.5, style: "stroke-linejoin:miter" });
  const th = n === 1 ? 2.6 : n === 2 ? 2.2 : 2.0, gap = n === 2 ? 1.4 : 1.3, H = n * th + (n - 1) * gap, y0 = 9.4 - H / 2;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * (th + gap), yb = y + th, half = 6.9 - Math.max(0, yb - 11.9), bw = Math.min(12.4, 2 * half - 1.6), sl = 1.1, x0 = 12 - bw / 2;
    o += path(P([[x0 + sl, y], [x0 + bw, y], [x0 + bw - sl, yb], [x0, yb]]), "b");
  }
  return o;
}
function roundB(it, T) {
  const n = it.n - 9;
  if (T === "S") {
    let o = circ(8, 8, 7, "ip", { "stroke-width": 1 }) + circ(8, 8, 6, "bs", { "stroke-width": 1 });
    return o + (n === 1 ? star(8, 8.3, 4, 0.45) : star(5.3, 8.3, 2.4, 0.45) + star(10.7, 8.3, 2.4, 0.45));
  }
  const w = T === "L" ? 0.75 : 1.0;
  let o = circ(12, 12, 10.8, "ip", { "stroke-width": w }) + circ(12, 12, 9.3, "bs", { "stroke-width": n === 1 ? 0.9 : 1.2 });
  return o + (n === 1 ? star(12, 12.3, 6.3, 0.42) : star(7.9, 12.2, 4.0, 0.42) + star(16.1, 12.2, 4.0, 0.42));
}
function legendB(it, T) {
  if (T === "S") return legendS(star(8, 8.5, 2.6, 0.45));
  const w = T === "L" ? 0.75 : 1.0;
  let o = circ(12, 12, 10.8, "ip", { "stroke-width": w }) + circ(12, 12, 9.5, "bs", { "stroke-width": 1.6 });
  o += laurel(T, 13, 6.4, T === "L" ? [128, 148, 168, 188, 207] : [125, 155, 190]);
  return o + star(12, 13, 4.7, 0.42) + gradeStars(it.grade);
}

// C is the owner's choice: A's keycap patches, commander badges and Legend, with B's brass bars in the shields.
const FAMILY = { A: [patchA, shieldA, roundA, legendA], B: [patchB, shieldB, roundB, legendB] };
const familyOf = (n) => (n <= 6 ? 0 : n <= 9 ? 1 : n <= 11 ? 2 : 3);
export const insigniaBody = (dir, it, T) => FAMILY[dir][familyOf(it.n)](it, T);

/* ---- pips: the level inside the rank, under the insignia (24 box) --- */
export function pipsBody(n, filled, T) {
  let o = ""; const pitch = 3.6, r = 1.25, sw = T === "L" ? 0.55 : 0.8;
  for (let i = 0; i < n; i++) {
    const cx = 12 + (i - (n - 1) / 2) * pitch;
    o += i < filled ? circ(cx, 26.7, r, "i") : circ(cx, 26.7, r - sw / 2, "p", { style: "stroke:var(--ink-c)", "stroke-width": sw });
  }
  return o;
}
/* Service stripes: short slanted bars, one for each six months (24 box, brass). */
export function stripesBody(n, y = 0) {
  const w = 1.3, h = 4.6, sl = 1.5, pitch = 2.6, tot = (n - 1) * pitch + w + sl, x0 = 12 - tot / 2;
  let o = "";
  for (let i = 0; i < n; i++) { const x = x0 + i * pitch; o += path(P([[x + sl, y], [x + sl + w, y], [x + w, y + h], [x, y + h]]), "b"); }
  return o;
}

/* ---- the whole svg ---------------------------------------------------
   size: the width of the insignia in px. Pips and stripes only from 48 up. */
export function insigniaSvg(dir, it, size, { inline = false, pips = null, stripes = 0, label = true } = {}) {
  const isC = dir === "C", T = isC ? TIER4(size) : TIER(size), small = T === "S" || T === "S16" || T === "S24";
  let body = isC ? insigniaC(it, T) : insigniaBody(dir, it, T), vb = T === "S" || T === "S16" ? [16, 16] : [24, 24];
  if (!small && (pips || stripes)) {
    if (pips) body += pipsBody(pips.n, pips.filled, T);
    if (stripes) body += stripesBody(stripes, pips ? 29.8 : 26.4);
    vb = [24, stripes ? (pips ? 35 : 31.6) : 29.2];
  }
  const h = f((size * vb[1]) / vb[0]);
  const head = inline ? "" : `<title>${it.name}</title><!-- GuerillaType rank design board, direction ${dir}. Ink and paper follow the theme; brass ${BRASS} is the one fixed color. -->\n<style>${CSS}</style>\n`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb[0]} ${vb[1]}" width="${size}" height="${h}"${inline ? ' aria-hidden="true"' : ""}>${head}${body}</svg>`;
}

/* ---- ribbons: 32 by 12, a brass edge, a field and a stripe pattern ---- */
export const FAMILIES = [
  { id: "speed", name: "Speed", mat: "olive" }, { id: "accuracy", name: "Accuracy", mat: "canvas" },
  { id: "endurance", name: "Endurance", mat: "leather" }, { id: "streaks", name: "Streaks", mat: "steel" },
  { id: "library", name: "Library", mat: "leather" }, { id: "games", name: "Games", mat: "steel" },
  { id: "lessons", name: "Lessons", mat: "canvas" }, { id: "challenges", name: "Challenges", mat: "olive" },
];
export const matColor = (mat, dark) => (mat === "canvas" ? ribbonCanvas : MATERIALS[mat])[dark ? 1 : 0];
/* Stripe colors by role: A is whichever of ink and paper reads best on the
   field (3:1 or more), B is the other and only ever sits on A. */
const THEME_INK = { light: ["#111111", "#FFFFFF"], dark: ["#EDEDED", "#111111"] };
export function ribbonRoles(fam, dark) {
  const [ink, paper] = THEME_INK[dark ? "dark" : "light"], field = matColor(fam.mat, dark);
  const inkWins = contrast(ink, field) >= contrast(paper, field);
  return { field, A: inkWins ? "i" : "p", B: inkWins ? "p" : "i", Acol: inkWins ? ink : paper, Bcol: inkWins ? paper : ink };
}
export function ribbonBody(fam, dark) {
  const r = ribbonRoles(fam, dark), id = `rc${++gid}`, A = r.A, B = r.B;
  let o = rect(0, 0, 32, 12, 1.2, "b") + `<clipPath id="${id}"><rect x="1" y="1" width="30" height="10"/></clipPath>` + rect(1, 1, 30, 10, 0, "", { style: `fill:${r.field}` });
  let s = "";
  switch (fam.id) {
    case "speed": for (const x of [7, 15, 23]) s += rect(x, 1, 2, 10, 0, A); break;
    case "accuracy": s += rect(11, 1, 10, 10, 0, A) + rect(14.5, 1, 3, 10, 0, B); break;
    case "endurance": for (const x of [-2, 6, 14, 22, 30]) s += path(P([[x + 3, 1], [x + 5.2, 1], [x + 2.2, 11], [x, 11]]), A); break;
    case "streaks": for (let i = 0; i < 10; i++) s += rect(2.2 + i * 3, 1, 1.6, 10, 0, A); break;
    case "library": s += rect(5, 2, 22, 8, 0.6, A) + rect(15.4, 2.8, 1.2, 6.4, 0, B); break;
    case "games": s += rect(3, 2, 26, 8, 0, A); for (let r2 = 0; r2 < 2; r2++) for (let c = 0; c < 6; c++) if ((r2 + c) % 2) s += rect(4 + c * 4, 3 + r2 * 3.5, 4, 3.5, 0, B); break;
    case "lessons": s += rect(1, 2.6, 30, 1.6, 0, A) + rect(1, 5.2, 30, 1.6, 0, A) + rect(1, 7.8, 30, 1.6, 0, A); break;
    case "challenges": s += path(P([[16, 1.5], [24, 6], [16, 10.5], [8, 6]]), A) + path(P([[16, 3.6], [20.2, 6], [16, 8.4], [11.8, 6]]), B); break;
  }
  return o + `<g clip-path="url(#${id})">${s}</g>`;
}
export function ribbonSvg(fam, dark, w = 32, inline = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 12" width="${w}" height="${f((w * 12) / 32)}"${inline ? ' aria-hidden="true"' : ""}>${inline ? "" : `<title>${fam.name}</title><style>${CSS}</style>`}${ribbonBody(fam, dark)}</svg>`;
}
export const RACK = ["streaks", "speed", "library", "accuracy", "games", "lessons"];
export function rackSvg(dark, w = 98, inline = true) {
  let o = "";
  RACK.forEach((id, i) => { const fam = FAMILIES.find((x) => x.id === id), x = (i % 3) * 33, y = Math.floor(i / 3) * 13; o += `<g transform="translate(${x} ${y})">${ribbonBody(fam, dark)}</g>`; });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 98 25" width="${w}" height="${f((w * 25) / 98)}"${inline ? ' aria-hidden="true"' : ""}>${inline ? "" : `<style>${CSS}</style>`}${o}</svg>`;
}

/* ---- write the files ---------------------------------------------------- */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(join(OUT, "svg"), { recursive: true });
  let n = 0;
  for (const dir of ["A", "B"]) for (const it of ITEMS) for (const size of [16, 48, 128]) {
    const name = `${dir.toLowerCase()}-${String(ITEMS.indexOf(it) + 1).padStart(2, "0")}-${it.id}-${size}.svg`;
    writeFileSync(join(OUT, "svg", name), insigniaSvg(dir, it, size, { pips: size > 24 && it.bands ? { n: it.bands, filled: Math.ceil(it.bands / 2) } : null }) + "\n"); n++;
  }
  for (const fam of FAMILIES) { writeFileSync(join(OUT, "svg", `ribbon-${fam.id}.svg`), ribbonSvg(fam, false, 96, false) + "\n"); n++; }
  writeFileSync(join(OUT, "svg", "rack.svg"), rackSvg(false, 294, false) + "\n"); n++;
  console.log("wrote", n, "svgs");
}


/* =============== C: the chosen set =====================================
   The keycap runs through the ladder: a heavy ink skirt, a dished face set high
   and narrower at the top, a lip below it (brass from Courier up). Ranks 7 to 9
   keep B's brass bars inside a shield with a keycap's rounded shoulders; 10 and 11
   are a plain circle and a circle with a coin-notched rim; Legend is a wreath
   that breaks the circle. Four drawings: S16 and S24 are laid on the pixel grid
   (straight edges on whole pixels, whole-pixel strokes), M is the 24 box at 48 px
   and L the same box at 128 px with the depth added: a rim light on the skirt's
   upper left, three tones of brass on the lip, a faint dish curve. */
const TIER4 = (px) => (px <= 16 ? "S16" : px <= 24 ? "S24" : px <= 64 ? "M" : "L");
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
/* A coin's edge: N teeth, notches d deep, the outer radius R. */
function gearD(cx, cy, R, d, N) {
  const step = 360 / N, h = step * 0.27, pts = [];
  for (let k = 0; k < N; k++) { const a = k * step; pts.push(polar(cx, cy, R - d, a - h), polar(cx, cy, R, a - h), polar(cx, cy, R, a + h), polar(cx, cy, R - d, a + h)); }
  return P(pts);
}
const paperStroke = (w) => ({ style: `stroke:var(--paper-c);stroke-width:${w};stroke-linejoin:round` });
function lipFill(T, mode) {
  if (mode === "dark") return rect(3, 19.3, 18, 4, 0, "bl");
  if (mode === "bright") return rect(3, 19.3, 18, 4, 0, "b", { style: `fill:${BRASS_HI}` });
  if (T !== "L") return rect(3, 19.3, 18, 4, 0, "b");
  const id = uid("lg");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BRASS_HI}"/><stop offset="0.45" stop-color="${BRASS}"/><stop offset="1" stop-color="${BRASS_LO}"/></linearGradient></defs>` + rect(3, 19.3, 18, 4, 0, "b", { style: `fill:url(#${id})` });
}
function patchC(it, T, o = {}) {
  const n = ((it.n - 1) % 3) + 1, mode = o.lip || (it.n >= 4 ? "base" : "ink"), bar = mode !== "ink";
  if (T === "S16") {
    let s = rect(1, 1, 14, 14, 3, "i") + (bar ? rect(3, 13, 10, 1, 0, "b") : "") + path("M4,2 H12 L13,3 V13 H3 V3 Z", "p");
    const d = 2, t = 2, p = 3, H = d + t + (n - 1) * p, top = Math.round(2 + (11 - H) / 2);
    for (let i = 0; i < n; i++) s += chevron(8, top + i * p, 4, d, t, "ci", 0);
    return s;
  }
  if (T === "S24") {
    let s = rect(2, 1, 20, 22, 4, "i") + (bar ? rect(4, 19, 16, 2, 0, "b") : "") + path("M7,4 H17 L19,18 H5 Z", "p", paperStroke(2));
    const d = 3, t = 2, p = 4, H = d + t + (n - 1) * p, top = Math.round(3 + (16 - H) / 2);
    for (let i = 0; i < n; i++) s += chevron(12, top + i * p, 6, d, t, "ci", 0);
    return s;
  }
  const L = T === "L", FB = [19.6, 19.6, 19.6, 19.6, 19.4, 19.2][it.n - 1], hw = 5.6, d = 3.6, t = 2.1, p = 3.5, H = d + t + (n - 1) * p, top = 10.9 - H / 2;
  let s = rect(2.5, 1.5, 19, 21, 4.5, "i");
  if (bar) { const id = uid("lc"); s += `<clipPath id="${id}"><rect x="3.3" y="2.3" width="17.4" height="19.4" rx="3.8"/></clipPath><g clip-path="url(#${id})" transform="translate(0 ${f(FB - 19.6)})">${lipFill(T, mode)}</g>`; }
  if (L) s += path("M3.3,11.5 V6.6 Q3.3,2.3 7.8,2.3 H14 Q9,3.4 6.4,6 Q4.6,8 4.2,11.5 Z", "p", { style: "fill-opacity:0.2" });
  s += path(`M6.8,4.1 H17.2 L18.8,${f(FB - 0.8)} H5.2 Z`, "p", paperStroke(1.6));
  if (L) s += path(`M5.4,${f(FB - 2.4)} Q12,${f(FB - 0.8)} 18.6,${f(FB - 2.4)} L18.8,${f(FB - 0.8)} H5.2 Z`, "i", { style: "fill-opacity:0.1" });
  for (let i = 0; i < n; i++) s += chevron(12, top + i * p, hw, d, t);
  return s;
}
function shieldC(it, T) {
  const n = it.n - 6, bars = (list, cls = "b") => list.map(([x, y, w, h, sl]) => path(P([[x + sl, y], [x + w, y], [x + w - sl, y + h], [x, y + h]]), cls)).join("");
  if (T === "S16") {
    let o = path("M1,5 Q1,1 5,1 H11 Q15,1 15,5 V9 L8,16 L1,9 Z", "i") + path("M3,5.5 Q3,3 5.5,3 H10.5 Q13,3 13,5.5 V8.2 L8,13.2 L3,8.2 Z", "p");
    o += n === 1 ? bars([[5, 5, 6, 3, 0]]) : n === 2 ? bars([[5, 4, 6, 2, 0], [5, 7, 6, 2, 0]]) : bars([[5, 4, 6, 2, 0], [5, 7, 6, 2, 0], [6, 10, 4, 1, 0]]);
    return o;
  }
  if (T === "S24") {
    let o = path("M2,6 Q2,1 7,1 H17 Q22,1 22,6 V14 L12,24 L2,14 Z", "i") + path("M4,7 Q4,3 8,3 H16 Q20,3 20,7 V13 L12,21 L4,13 Z", "p");
    o += n === 1 ? bars([[6, 7, 12, 3, 1]]) : n === 2 ? bars([[6, 6, 12, 2, 1], [6, 10, 12, 2, 1]]) : bars([[6, 5, 12, 2, 1], [6, 8, 12, 2, 1], [7, 11, 10, 2, 1]]);
    return o;
  }
  const L = T === "L";
  let o = path("M2.5,6 Q2.5,1.5 7,1.5 H17 Q21.5,1.5 21.5,6 V13 L12,22.5 L2.5,13 Z", "i") + path("M4.5,6.4 Q4.5,3.3 7.6,3.3 H16.4 Q19.5,3.3 19.5,6.4 V12.2 L12,19.7 L4.5,12.2 Z", "p");
  if (L) o += path("M3.3,11.5 V6.6 Q3.3,2.3 7.8,2.3 H14 Q9,3.4 6.4,6 Q4.6,8 4.2,11.5 Z", "p", { style: "fill-opacity:0.2" });
  o += path("M5.6,6.6 Q5.6,4.3 7.9,4.3 H16.1 Q18.4,4.3 18.4,6.6 V11.8 L12,18.2 L5.6,11.8 Z", "bs", { "stroke-width": 0.4, style: "stroke-linejoin:miter" });
  const th = n === 1 ? 2.6 : n === 2 ? 2.2 : 2.0, gap = n === 2 ? 1.4 : 1.3, H = n * th + (n - 1) * gap, y0 = 9.6 - H / 2, list = [];
  for (let i = 0; i < n; i++) { const y = y0 + i * (th + gap), yb = y + th, half = 7.4 - Math.max(0, yb - 12.2), bw = Math.min(11.2, 2 * half - 2); list.push([12 - bw / 2, y, bw, th, 1.1]); }
  return o + bars(list);
}
function roundC(it, T) {
  const n = it.n - 9;
  if (T === "S16") {
    if (n === 1) return roundA(it, "S");
    return path(gearD(8, 8, 7.7, 0.8, 16), "i") + circ(8, 8, 6.4, "p") + circ(8, 8, 5.9, "bs", { "stroke-width": 1 }) + star(5, 8.3, 3.1, 0.5) + star(11, 8.3, 3.1, 0.5);
  }
  if (T === "S24") {
    if (n === 1) {
      let o = circ(12, 12, 10, "ip", { "stroke-width": 2 }) + circ(12, 12, 8.5, "bs", { "stroke-width": 1 }) + rect(7, 7, 10, 10, 2, "i") + rect(8, 8, 8, 7, 1, "p");
      return o + starIn(8, 8, 8, 7, 3.2, 1, 0.5, "b");
    }
    return path(gearD(12, 12, 11.3, 1, 16), "i") + circ(12, 12, 9.3, "p") + circ(12, 12, 8.8, "bs", { "stroke-width": 1 }) + star(7.4, 12.6, 3.8, 0.5) + star(16.6, 12.6, 3.8, 0.5);
  }
  if (n === 1) return roundA(it, T);
  return path(gearD(12, 12, 11.2, 0.6, 24), "i") + circ(12, 12, 9.9, "p") + circ(12, 12, 9.35, "bs", { "stroke-width": 1.1 }) + inkKeyStar(3.6, 8.3, 7.8, T, 2.2) + inkKeyStar(12.6, 8.3, 7.8, T, 2.2);
}
/* A wreath: a branch with pointed leaves, both sides, open at the top. */
function wreath(cx, cy, R, a0, a1, leafAngles, { lw, lh, sw, leafCls = "i", branchCls = "is", out = 0.6, inn = 0.5 }) {
  let o = "";
  for (const side of [-1, 1]) {
    const X = (x) => (side < 0 ? x : 2 * cx - x), pt = (deg, r = R) => polar(cx, cy, r, deg);
    const [sx, sy] = pt(a0), [ex, ey] = pt(a1);
    o += path(`M${f(X(sx))},${f(sy)} A${R},${R} 0 0 ${side < 0 ? 1 : 0} ${f(X(ex))},${f(ey)}`, branchCls, { "stroke-width": sw });
    leafAngles.forEach((deg, k) => {
      const isOut = k % 2 === 0, [lx, ly] = pt(deg, R + (isOut ? out : -inn)), tang = deg + 90 + (isOut ? -28 : 28), rot = side < 0 ? tang : 180 - tang;
      o += path(`M${-lw},0 Q0,${-lh * 2} ${lw},0 Q0,${lh * 2} ${-lw},0 Z`, leafCls, { transform: `translate(${f(X(lx))} ${f(ly)}) rotate(${f(rot)})` });
    });
  }
  return o;
}
const notches = (cx, cy, r, n, w, h) => { let o = ""; for (let i = 0; i < n; i++) { const a = -90 + (i - (n - 1) / 2) * 16, [x, y] = polar(cx, cy, r, a); o += rect(-w / 2, -h / 2, w, h, 0, "p", { transform: `translate(${f(x)} ${f(y)}) rotate(${f(a + 90)})` }); } return o; };
function legendC(it, T) {
  if (T === "S16") {
    let o = wreath(8, 8, 6.3, 105, 238, [112, 135, 158, 181, 204, 227], { lw: 1.5, lh: 0.65, sw: 1.2, leafCls: "b", branchCls: "bs", out: 0.5, inn: 0.5 });
    o += circ(8, 8, 4.4, "ip", { "stroke-width": 1 }) + rect(6, 6, 4, 4, 0, "bl") + rect(6, 6, 3, 3, 0, "b") + rect(7, 7, 1, 1, 0, "p");
    return o;
  }
  if (T === "S24") {
    let o = wreath(12, 12, 8.8, 105, 238, [112, 135, 158, 181, 204, 227], { lw: 2.0, lh: 0.85, sw: 1, out: 0.7, inn: 0.6 });
    o += circ(12, 12, 6.5, "ip", { "stroke-width": 1 }) + circ(12, 12, 4.9, "bs", { "stroke-width": 1.6 }) + notches(12, 12, 4.9, it.grade, 1, 1.8);
    return o + rect(10, 10, 4, 4, 0, "bl") + rect(10, 10, 3, 3, 0, "b") + rect(11, 11, 1, 1, 0, "p");
  }
  const L = T === "L", w = L ? 0.75 : 1.0, k = 6.2, kx = 8.9, ky = 9.3, sk = k * 0.13;
  let o = wreath(12, 12, 10.2, 100, 238, [106, 124, 142, 160, 178, 196, 214], { lw: 2.0, lh: 0.95, sw: L ? 0.8 : 1.0 });
  o += circ(12, 12, 8.2, "ip", { "stroke-width": w }) + circ(12, 12, 6.9, "bs", { "stroke-width": 2 }) + notches(12, 12, 6.9, it.grade, 0.9, 2);
  o += brassKey(kx, ky, k, T) + starIn(kx + sk, ky + sk * 0.8, k - 2 * sk, k - sk * 0.8 - sk * 1.9, 2.1, 0.6, 0.5, "p");
  return o;
}
const FAMILY_C = [patchC, shieldC, roundC, legendC];
export const insigniaC = (it, T, o = {}) => FAMILY_C[familyOf(it.n)](it, T, o);
export const patchCBody = patchC;

/* Parts shared with honors.mjs. */
export const uid = (p = "g") => p + ++gid;
export { rect, circ, path, star, starIn, brassKey, inkKeyStar, P, f, el };
