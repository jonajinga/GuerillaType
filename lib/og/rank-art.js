/* The rank insignia (plans/ranks-and-honors.md; the owner's choice of
   December 7, 2026, direction C of the design board's fifth round):
   keycap patches for ranks 1 to 6, brass bars in a shield for 7 to 9,
   a round badge for 10 and 11 (the second with a coin edge), and a
   wreath for Legend and its five grades. Drawn here by code, fresh.

   Plain ESM with no imports and nothing of the browser, like
   picture.js beside it: the pages (copied to /assets/js/og/), the share
   cards, the account service's pages and the gates draw from it. The
   names and levels are src/assets/js/engine/rank.js's; the names are
   here as well only so a share card can write one, and check-ranks
   holds the two lists equal.

   Four drawings, each made for its size and never a scaled blur
   (art/STANDARD.md, section 4). S16 (16 px and under, beside a
   codename) and S24 (up to 24 px) are laid on the pixel grid, with
   straight edges on whole pixels and whole-pixel strokes. M is the 24
   box at 48 px, and L the same box at 128 px with depth added: a rim
   light on the skirt, three tones of brass, a faint dish curve. The
   pips of a rank's grade sit under M and L only.

   Colors (CLAUDE.md): ink and paper follow the viewer's theme, through
   the custom properties --rank-ink and --rank-paper the page sets
   (components/social.css); a share card passes its own. Brass #A27A0C
   is the one fixed color, in the lighter and darker tone the art
   standard allows. */

export const BRASS = "#A27A0C";
const mix = (a, b, t) => {
  const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
};
export const BRASS_LO = mix(BRASS, "#000000", 0.22);
export const BRASS_HI = mix(BRASS, "#FFFFFF", 0.18);

const NAMES = ["Recruit", "Lookout", "Scout", "Courier", "Fighter", "Marksman", "Squad Leader", "Platoon Leader", "Column Leader", "Field Commander", "Commander", "Legend", "Legend I", "Legend II", "Legend III", "Legend IV", "Legend V"];
const IDS = ["recruit", "lookout", "scout", "courier", "fighter", "marksman", "squad-leader", "platoon-leader", "column-leader", "field-commander", "commander", "legend", "legend-1", "legend-2", "legend-3", "legend-4", "legend-5"];

/* Each rank: its number, id and name. A Legend grade (13 to 17) is
   Legend's wreath with one to five notches on the rim. */
export const RANK_ART = Object.freeze(NAMES.map((name, i) => Object.freeze({ n: i + 1, id: IDS[i], name, grade: Math.max(0, i - 11) })));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const artOf = (n) => RANK_ART[Number(n) - 1] || null;

/* ---- drawing parts ---------------------------------------------------- */
const f = (n) => +n.toFixed(2);
const P = (a) => "M" + a.map((p) => p.map(f).join(",")).join(" L") + " Z";
let gid = 0;
let owner = 1;
const uid = (p) => `${p}${owner}-${++gid}`;
const el = (tag, a) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${typeof v === "number" ? f(v) : v}"`).join(" ")}/>`;
const rect = (x, y, w, h, r, cls, more = {}) => el("rect", { x, y, width: w, height: h, ...(r ? { rx: r } : {}), class: cls, ...more });
const circ = (cx, cy, r, cls, more = {}) => el("circle", { cx, cy, r, class: cls, ...more });
const path = (d, cls, more = {}) => el("path", { d, class: cls, ...more });
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const paperStroke = (w) => ({ style: `stroke:var(--paper-c);stroke-width:${w};stroke-linejoin:round` });

const star = (cx, cy, R, ratio, cls = "b") => {
  const pts = [];
  for (let i = 0; i < 10; i++) { const r = i % 2 ? R * ratio : R, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return path(P(pts), cls);
};
const chevron = (cx, y, hw, d, t, cls = "ci", sw = 0.4) =>
  path(P([[cx, y], [cx + hw, y + d], [cx + hw, y + d + t], [cx, y + t], [cx - hw, y + d + t], [cx - hw, y + d]]), cls, { "stroke-width": sw });

/* A brass keycap: a darker skirt, a lighter dished face. */
function brassKey(x, y, k, T) {
  const s = k * 0.13, top = s * 0.8, bot = s * 1.9, fx = x + s, fy = y + top, fw = k - 2 * s, fh = k - top - bot;
  let o = rect(x, y, k, k, k * 0.22, "bl");
  if (T === "L") {
    const id = uid("g");
    o += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${BRASS_HI}"/><stop offset="1" stop-color="${BRASS}"/></linearGradient></defs>`;
    o += rect(fx, fy, fw, fh, k * 0.15, "b", { style: `fill:url(#${id})` });
    o += path(`M${f(fx + k * 0.1)},${f(fy + fh * 0.62)} V${f(fy + k * 0.2)} Q${f(fx + k * 0.1)},${f(fy + k * 0.1)} ${f(fx + k * 0.22)},${f(fy + k * 0.1)} H${f(fx + fw * 0.55)}`, "bs", { style: `stroke:${BRASS_HI}`, "stroke-width": 0.3, "stroke-linecap": "round" });
  } else o += rect(fx, fy, fw, fh, k * 0.15, "b");
  return o;
}
/* An ink keycap holding a brass star (commander ranks). */
function inkKeyStar(x, y, k, T, R) {
  const s = k * 0.12, top = s * 0.8, bot = s * 1.8, fx = x + s, fy = y + top, fw = k - 2 * s, fh = k - top - bot;
  let o = rect(x, y, k, k, k * 0.22, "i") + rect(fx, fy, fw, fh, k * 0.15, "p");
  if (T === "L") o += rect(fx + 0.6, fy + 0.6, fw - 1.2, fh - 1.2, k * 0.11, "is", { "stroke-width": 0.3 });
  return o + starIn(fx, fy, fw, fh, R, T === "L" ? 1.2 : 0.7, 0.5, "b");
}
/* A star fitted inside a key's face with a clear margin on every side,
   centred by its drawn height (a five-point star sits low of its centre). */
function starIn(fx, fy, fw, fh, R, m, ratio, cls) {
  const r = Math.min(R, (fw - 2 * m) / (2 * Math.sin((72 * Math.PI) / 180)), (fh - 2 * m) / (1 + Math.cos(Math.PI / 5)));
  return star(fx + fw / 2, fy + fh / 2 + (r * (1 - Math.cos(Math.PI / 5))) / 2, r, ratio, cls);
}
/* A coin's edge: N teeth, notches d deep, the outer radius R. */
function gearD(cx, cy, R, d, N) {
  const step = 360 / N, h = step * 0.27, pts = [];
  for (let k = 0; k < N; k++) { const a = k * step; pts.push(polar(cx, cy, R - d, a - h), polar(cx, cy, R, a - h), polar(cx, cy, R, a + h), polar(cx, cy, R - d, a + h)); }
  return P(pts);
}

/* ---- ranks 1 to 6: the keycap patch ----------------------------------- */
function lipFill(T) {
  if (T !== "L") return rect(3, 19.3, 18, 4, 0, "b");
  const id = uid("lg");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BRASS_HI}"/><stop offset="0.45" stop-color="${BRASS}"/><stop offset="1" stop-color="${BRASS_LO}"/></linearGradient></defs>` + rect(3, 19.3, 18, 4, 0, "b", { style: `fill:url(#${id})` });
}
function patchC(it, T) {
  const n = ((it.n - 1) % 3) + 1, bar = it.n >= 4;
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
  if (bar) { const id = uid("lc"); s += `<clipPath id="${id}"><rect x="3.3" y="2.3" width="17.4" height="19.4" rx="3.8"/></clipPath><g clip-path="url(#${id})" transform="translate(0 ${f(FB - 19.6)})">${lipFill(T)}</g>`; }
  if (L) s += path("M3.3,11.5 V6.6 Q3.3,2.3 7.8,2.3 H14 Q9,3.4 6.4,6 Q4.6,8 4.2,11.5 Z", "p", { style: "fill-opacity:0.2" });
  s += path(`M6.8,4.1 H17.2 L18.8,${f(FB - 0.8)} H5.2 Z`, "p", paperStroke(1.6));
  if (L) s += path(`M5.4,${f(FB - 2.4)} Q12,${f(FB - 0.8)} 18.6,${f(FB - 2.4)} L18.8,${f(FB - 0.8)} H5.2 Z`, "i", { style: "fill-opacity:0.1" });
  for (let i = 0; i < n; i++) s += chevron(12, top + i * p, hw, d, t);
  return s;
}

/* ---- ranks 7 to 9: brass bars in a shield ------------------------------ */
function shieldC(it, T) {
  const n = it.n - 6, bars = (list, cls = "b") => list.map(([x, y, w, h, sl]) => path(P([[x + sl, y], [x + w, y], [x + w - sl, y + h], [x, y + h]]), cls)).join("");
  if (T === "S16") {
    const o = path("M1,5 Q1,1 5,1 H11 Q15,1 15,5 V9 L8,16 L1,9 Z", "i") + path("M3,5.5 Q3,3 5.5,3 H10.5 Q13,3 13,5.5 V8.2 L8,13.2 L3,8.2 Z", "p");
    return o + (n === 1 ? bars([[5, 5, 6, 3, 0]]) : n === 2 ? bars([[5, 4, 6, 2, 0], [5, 7, 6, 2, 0]]) : bars([[5, 4, 6, 2, 0], [5, 7, 6, 2, 0], [6, 10, 4, 1, 0]]));
  }
  if (T === "S24") {
    const o = path("M2,6 Q2,1 7,1 H17 Q22,1 22,6 V14 L12,24 L2,14 Z", "i") + path("M4,7 Q4,3 8,3 H16 Q20,3 20,7 V13 L12,21 L4,13 Z", "p");
    return o + (n === 1 ? bars([[6, 7, 12, 3, 1]]) : n === 2 ? bars([[6, 6, 12, 2, 1], [6, 10, 12, 2, 1]]) : bars([[6, 5, 12, 2, 1], [6, 8, 12, 2, 1], [7, 11, 10, 2, 1]]));
  }
  const L = T === "L";
  let o = path("M2.5,6 Q2.5,1.5 7,1.5 H17 Q21.5,1.5 21.5,6 V13 L12,22.5 L2.5,13 Z", "i") + path("M4.5,6.4 Q4.5,3.3 7.6,3.3 H16.4 Q19.5,3.3 19.5,6.4 V12.2 L12,19.7 L4.5,12.2 Z", "p");
  if (L) o += path("M3.3,11.5 V6.6 Q3.3,2.3 7.8,2.3 H14 Q9,3.4 6.4,6 Q4.6,8 4.2,11.5 Z", "p", { style: "fill-opacity:0.2" });
  o += path("M5.6,6.6 Q5.6,4.3 7.9,4.3 H16.1 Q18.4,4.3 18.4,6.6 V11.8 L12,18.2 L5.6,11.8 Z", "bs", { "stroke-width": 0.4, style: "stroke-linejoin:miter" });
  const th = n === 1 ? 2.6 : n === 2 ? 2.2 : 2.0, gap = n === 2 ? 1.4 : 1.3, H = n * th + (n - 1) * gap, y0 = 9.6 - H / 2, list = [];
  for (let i = 0; i < n; i++) { const y = y0 + i * (th + gap), yb = y + th, half = 7.4 - Math.max(0, yb - 12.2), bw = Math.min(11.2, 2 * half - 2); list.push([12 - bw / 2, y, bw, th, 1.1]); }
  return o + bars(list);
}

/* ---- ranks 10 and 11: the round badge ---------------------------------- */
function fieldCommander(T) {
  if (T === "S16") return circ(8, 8, 7, "ip", { "stroke-width": 1 }) + circ(8, 8, 6, "bs", { "stroke-width": 1 }) + rect(4, 4, 8, 8, 2, "i") + rect(5, 5, 6, 5, 1, "p") + star(8, 7.6, 2.5, 0.5);
  const w = T === "L" ? 0.75 : 1.0;
  return circ(12, 12, 10.8, "ip", { "stroke-width": w }) + circ(12, 12, 9.85, "bs", { "stroke-width": 0.8 }) + inkKeyStar(6.7, 6.7, 10.6, T, 3.1);
}
function roundC(it, T) {
  const n = it.n - 9;
  if (T === "S16") {
    if (n === 1) return fieldCommander(T);
    return path(gearD(8, 8, 7.7, 0.8, 16), "i") + circ(8, 8, 6.4, "p") + circ(8, 8, 5.9, "bs", { "stroke-width": 1 }) + star(5, 8.3, 3.1, 0.5) + star(11, 8.3, 3.1, 0.5);
  }
  if (T === "S24") {
    if (n === 1) return circ(12, 12, 10, "ip", { "stroke-width": 2 }) + circ(12, 12, 8.5, "bs", { "stroke-width": 1 }) + rect(7, 7, 10, 10, 2, "i") + rect(8, 8, 8, 7, 1, "p") + starIn(8, 8, 8, 7, 3.2, 1, 0.5, "b");
    return path(gearD(12, 12, 11.3, 1, 16), "i") + circ(12, 12, 9.3, "p") + circ(12, 12, 8.8, "bs", { "stroke-width": 1 }) + star(7.4, 12.6, 3.8, 0.5) + star(16.6, 12.6, 3.8, 0.5);
  }
  if (n === 1) return fieldCommander(T);
  return path(gearD(12, 12, 11.2, 0.6, 24), "i") + circ(12, 12, 9.9, "p") + circ(12, 12, 9.35, "bs", { "stroke-width": 1.1 }) + inkKeyStar(3.6, 8.3, 7.8, T, 2.2) + inkKeyStar(12.6, 8.3, 7.8, T, 2.2);
}

/* ---- Legend and its grades: a wreath ----------------------------------- */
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
    return wreath(8, 8, 6.3, 105, 238, [112, 135, 158, 181, 204, 227], { lw: 1.5, lh: 0.65, sw: 1.2, leafCls: "b", branchCls: "bs", out: 0.5, inn: 0.5 })
      + circ(8, 8, 4.4, "ip", { "stroke-width": 1 }) + rect(6, 6, 4, 4, 0, "bl") + rect(6, 6, 3, 3, 0, "b") + rect(7, 7, 1, 1, 0, "p");
  }
  if (T === "S24") {
    return wreath(12, 12, 8.8, 105, 238, [112, 135, 158, 181, 204, 227], { lw: 2.0, lh: 0.85, sw: 1, out: 0.7, inn: 0.6 })
      + circ(12, 12, 6.5, "ip", { "stroke-width": 1 }) + circ(12, 12, 4.9, "bs", { "stroke-width": 1.6 }) + notches(12, 12, 4.9, it.grade, 1, 1.8)
      + rect(10, 10, 4, 4, 0, "bl") + rect(10, 10, 3, 3, 0, "b") + rect(11, 11, 1, 1, 0, "p");
  }
  const L = T === "L", w = L ? 0.75 : 1.0, k = 6.2, kx = 8.9, ky = 9.3, sk = k * 0.13;
  return wreath(12, 12, 10.2, 100, 238, [106, 124, 142, 160, 178, 196, 214], { lw: 2.0, lh: 0.95, sw: L ? 0.8 : 1.0 })
    + circ(12, 12, 8.2, "ip", { "stroke-width": w }) + circ(12, 12, 6.9, "bs", { "stroke-width": 2 }) + notches(12, 12, 6.9, it.grade, 0.9, 2)
    + brassKey(kx, ky, k, T) + starIn(kx + sk, ky + sk * 0.8, k - 2 * sk, k - sk * 0.8 - sk * 1.9, 2.1, 0.6, 0.5, "p");
}

/* ---- pips: the level inside the rank, under the insignia (24 box) ------ */
function pipsBody(count, filled, T) {
  let o = ""; const pitch = 3.6, r = 1.25, sw = T === "L" ? 0.55 : 0.8;
  for (let i = 0; i < count; i++) {
    const cx = 12 + (i - (count - 1) / 2) * pitch;
    o += i < filled ? circ(cx, 26.7, r, "i") : circ(cx, 26.7, r - sw / 2, "p", { style: `stroke:var(--ink-c);stroke-width:${sw}` });
  }
  return o;
}

const FAMILY = [patchC, shieldC, roundC, legendC];
const familyOf = (n) => (n <= 6 ? 0 : n <= 9 ? 1 : n <= 11 ? 2 : 3);

/* The drawing made for a size: 16 px and under, up to 24 px, up to 64 px
   (the 48 px card), and the large one (128 px). */
export const tierOf = (px) => (px <= 16 ? "S16" : px <= 24 ? "S24" : px <= 64 ? "M" : "L");

/* A drawing's classes as attributes, so many can share one page with no
   stylesheet of their own. */
function paint(body, ink, paper) {
  const cls = {
    i: `fill="${ink}"`, p: `fill="${paper}"`, b: `fill="${BRASS}"`, bl: `fill="${BRASS_LO}"`,
    is: `fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round"`,
    bs: `fill="none" stroke="${BRASS}" stroke-linejoin="round"`,
    ip: `fill="${paper}" stroke="${ink}" stroke-linejoin="round"`,
    ci: `fill="${ink}" stroke="${ink}" stroke-linejoin="round"`,
  };
  return body.replace(/class="(\w+)"/g, (_, c) => cls[c]).replace(/var\(--paper-c\)/g, paper).replace(/var\(--ink-c\)/g, ink);
}
const INK = "var(--rank-ink, #111)";
const PAPER = "var(--rank-paper, #fff)";

/* A rank's drawing body for a tier, in its box (16 for S16, else 24). */
function bodyOf(a, T, pips) {
  owner = a.n; gid = 0;
  let body = FAMILY[familyOf(a.n)](a, T);
  if (pips && pips.pips > 0 && (T === "M" || T === "L")) body += pipsBody(pips.pips, Math.max(0, Math.min(pips.pips, pips.filled)), T);
  return body;
}

/* The insignia as an SVG string, `size` px wide (16 beside a codename,
   24 on a card's line, 48 for your own rank, 128 on the Ranks page and
   a share card). `pips` ({ pips, filled }, engine/rank.js gradeOf) adds
   the grade under the insignia from 48 px up, making it taller than
   wide. Hidden from a screen reader unless `label` is given: the rank's
   name is always written beside it. */
export function insigniaSvg(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const size = Math.max(8, Math.round(Number(opts.size) || 16)), T = tierOf(size);
  const withPips = !!(opts.pips && opts.pips.pips > 0 && (T === "M" || T === "L"));
  const box = T === "S16" ? [16, 16] : [24, withPips ? 29.2 : 24];
  const h = f((size * box[1]) / box[0]);
  const a11y = opts.label ? `role="img" aria-label="${esc(opts.label)}"` : `aria-hidden="true" focusable="false"`;
  const body = paint(bodyOf(a, T, withPips ? opts.pips : null), opts.ink || INK, opts.paper || PAPER);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box[0]} ${box[1]}" width="${size}" height="${h}" ${a11y} data-rank="${a.id}">${body}</svg>`;
}

/* The patch for a picture's lower left: the insignia (the 48 px drawing)
   with a paper halo that parts it from the picture, in a 28 box. */
export const PATCH_BOX = 28;
export function patchBody(n, opts = {}) {
  const a = artOf(n);
  if (!a) return "";
  const ink = opts.ink || INK, paper = opts.paper || PAPER;
  return `<rect x="1" y="1" width="26" height="26" rx="8" fill="${paper}" stroke="${paper}" stroke-width="2" stroke-linejoin="round"/>`
    + `<g transform="translate(2 2)">${paint(bodyOf(a, "M", null), ink, paper)}</g>`;
}

/* The patch as an SVG string, `width` px wide and square. */
export function patchSvg(n, opts = {}) {
  const body = patchBody(n, opts);
  if (!body) return "";
  const w = Math.max(8, Math.round(Number(opts.width) || 30));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PATCH_BOX} ${PATCH_BOX}" width="${w}" height="${w}" aria-hidden="true" focusable="false" data-rank-patch="${artOf(n).id}">${body}</svg>`;
}

/* The patch's share of a picture's width, and the smallest picture that
   carries one (32 px; under it the patch would be a smudge). */
export const PATCH_SHARE = 0.42;
export const PATCH_MIN_PX = 32;
