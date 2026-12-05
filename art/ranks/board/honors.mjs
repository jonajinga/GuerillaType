// Honors beside rank (plans/ranks-and-honors.md, "Honors, expanded"): 24 ribbons with
// tier devices and campaign ribbons, racks, eight medals and their miniatures, and
// embroidered patches. Pure functions that write SVG. Colors: ink, paper, rank brass
// (with its shade and light) and the material tokens only.
import { mix, MATERIALS } from "../../tokens.mjs";
import { BRASS, BRASS_LO, BRASS_HI, CSS, rect, circ, path, star, P, f, uid, matColor, ribbonRoles, brassKey, inkKeyStar } from "./draw-board.mjs";

const FONT = 'font-family="Inter,system-ui,sans-serif" font-weight="700"';
const svgWrap = (vb, w, body, inline = true, title = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb[0]} ${vb[1]}" width="${w}" height="${f((w * vb[1]) / vb[0])}"${inline ? ' aria-hidden="true"' : ""}>${inline ? "" : `<title>${title}</title><style>${CSS}</style>`}${body}</svg>`;

/* =============== 24 ribbons ======================================= */
const PATS = {
  stripes3: (A) => [7, 15, 23].map((x) => rect(x, 1, 2, 10, 0, A)).join(""),
  band: (A, B) => rect(11, 1, 10, 10, 0, A) + rect(14.5, 1, 3, 10, 0, B),
  diag: (A) => [-2, 6, 14, 22, 30].map((x) => path(P([[x + 3, 1], [x + 5.2, 1], [x + 2.2, 11], [x, 11]]), A)).join(""),
  dense: (A) => Array.from({ length: 10 }, (_, i) => rect(2.2 + i * 3, 1, 1.6, 10, 0, A)).join(""),
  steps: (A) => [3, 4.5, 6, 7.5, 9].map((h, i) => rect(5 + i * 5.2, 11 - h, 3.2, h, 0, A)).join(""),
  ring: (A, B) => circ(16, 6, 4.5, A) + circ(16, 6, 2.8, B) + circ(16, 6, 1.2, A),
  lines3: (A) => [2.6, 5.2, 7.8].map((y) => rect(1, y, 30, 1.6, 0, A)).join(""),
  diamonds3: (A) => [8, 16, 24].map((x) => path(P([[x, 3], [x + 3.4, 6], [x, 9], [x - 3.4, 6]]), A)).join(""),
  diamond: (A, B) => path(P([[16, 1.5], [24, 6], [16, 10.5], [8, 6]]), A) + path(P([[16, 3.6], [20.2, 6], [16, 8.4], [11.8, 6]]), B),
  wide: (A) => rect(12.5, 1, 7, 10, 0, A),
  checker: (A, B) => { let s = rect(3, 2, 26, 8, 0, A); for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2) s += rect(4 + c * 4, 3 + r * 3.5, 4, 3.5, 0, B); return s; },
  book: (A, B) => rect(5, 2, 22, 8, 0.6, A) + rect(15.4, 2.8, 1.2, 6.4, 0, B),
  spines: (A) => { let x = 4.5, s = ""; [3, 1.2, 3, 1.2, 3, 1.2, 3, 1.2, 3].forEach((w, i) => { s += rect(x, i % 2 ? 2.5 : 1.8, w, i % 2 ? 7 : 8.4, 0, A); x += w + 1.4; }); return s; },
  dots: (A) => [6, 11, 16, 21, 26].map((x) => circ(x, 6, 1.8, A)).join(""),
  star: (A) => star(16, 6.4, 4.9, 0.5, A),
  frame: (A, B) => rect(4, 2, 24, 8, 0.8, A) + rect(6.2, 4, 19.6, 4, 0.4, B),
  rails: (A) => [5, 10.5, 16, 21.5, 27].map((x) => rect(x - 0.7, 1, 1.4, 10, 0, A)).join(""),
  vdiag2: (A) => [8, 20].map((x) => path(P([[x + 3, 1], [x + 8, 1], [x + 5, 11], [x, 11]]), A)).join(""),
  chev: (A) => [6, 13, 20].map((x) => path(P([[x, 2], [x + 3, 2], [x + 7, 6], [x + 3, 10], [x, 10], [x + 4, 6]]), A)).join(""),
  dashes: (A) => [0, 1].map((r) => Array.from({ length: 5 }, (_, i) => rect(3 + i * 5.6, 3.2 + r * 4, 3.6, 1.8, 0, A)).join("")).join(""),
  keysgrid: (A) => [0, 1].map((r) => Array.from({ length: 6 }, (_, c) => rect(4.4 + c * 4.2, 2.6 + r * 4, 3, 3, 0.6, A)).join("")).join(""),
  shapes: (A) => rect(5.5, 4, 4, 4, 0, A) + circ(16, 6, 2.4, A) + path(P([[24, 3.4], [26.6, 6], [24, 8.6], [21.4, 6]]), A),
  plus: (A) => rect(13.5, 2, 5, 8, 0, A) + rect(10.5, 4.2, 11, 3.6, 0, A),
  half: (A, B) => rect(1, 1, 15, 10, 0, A) + circ(8.5, 6, 2.7, B),
};
export const RIBBONS = [
  ["speed", "Speed", "olive", "stripes3"], ["accuracy", "Accuracy", "canvas", "band"], ["endurance", "Endurance", "leather", "diag"],
  ["streaks", "Streaks", "steel", "dense"], ["volume", "Volume", "steel", "steps"], ["time", "Time", "canvas", "ring"],
  ["lessons", "Lessons", "canvas", "lines3"], ["stages", "Course stages", "olive", "diamonds3"], ["challenges", "Challenges", "olive", "diamond"],
  ["drills", "Drills", "olive", "wide"], ["games", "Games", "steel", "checker"], ["library", "Library", "leather", "book"],
  ["books", "Books", "canvas", "spines"], ["poems", "Poems", "steel", "dots"], ["myths", "Myths", "leather", "star"],
  ["recipes", "Recipes", "leather", "frame"], ["encyclopedia", "Encyclopedia", "steel", "rails"], ["languages", "Languages", "steel", "vdiag2"],
  ["layouts", "Layouts", "canvas", "keysgrid"], ["rituals", "Rituals", "olive", "chev"], ["timeofday", "Time of day", "leather", "half"],
  ["variety", "Variety", "canvas", "shapes"], ["consistency", "Consistency", "olive", "dashes"], ["recovery", "Recovery", "leather", "plus"],
].map(([id, name, mat, pat]) => ({ id, name, mat, pat }));

/* One to four small brass keycaps centred on a ribbon: tiers 2 to 5. */
function devices(n) {
  const k = 3.6, bw = k + 1, gap = 0.4, tot = n * bw + (n - 1) * gap, x0 = 16 - tot / 2;
  let o = "";
  for (let i = 0; i < n; i++) { const x = x0 + i * (bw + gap); o += rect(x, 6 - bw / 2, bw, bw, 0.9, "i") + brassKey(x + 0.5, 6 - k / 2, k, "M"); }
  return o;
}
export function ribbonBody(fam, dark, dev = 0) {
  const r = ribbonRoles(fam, dark), id = uid("rc");
  return rect(0, 0, 32, 12, 1.2, "b") + `<clipPath id="${id}"><rect x="1" y="1" width="30" height="10"/></clipPath>` + rect(1, 1, 30, 10, 0, "", { style: `fill:${r.field}` })
    + `<g clip-path="url(#${id})">${PATS[fam.pat](r.A, r.B)}</g>` + (dev ? devices(dev) : "");
}
export const ribbonSvg = (fam, dark, w = 32, dev = 0, inline = true) => svgWrap([32, 12], w, ribbonBody(fam, dark, dev), inline, fam.name);

/* Campaign ribbons: a dated brass bar on a field, one field for each year. */
const YEARS = { 2026: "olive", 2027: "canvas", 2028: "leather" };
export function campaignBody(year, dark) {
  const fam = { mat: YEARS[year] }, r = ribbonRoles(fam, dark), id = uid("rc");
  return rect(0, 0, 32, 12, 1.2, "b") + `<clipPath id="${id}"><rect x="1" y="1" width="30" height="10"/></clipPath>` + rect(1, 1, 30, 10, 0, "", { style: `fill:${r.field}` })
    + `<g clip-path="url(#${id})">${rect(2.5, 1, 2.2, 10, 0, r.A)}${rect(5.8, 1, 0.9, 10, 0, r.A)}${rect(27.3, 1, 2.2, 10, 0, r.A)}${rect(25.3, 1, 0.9, 10, 0, r.A)}</g>`
    + rect(9.5, 3.8, 13, 4.4, 0.7, "b", { style: "stroke:var(--ink-c);stroke-width:0.35" })
    + `<text x="16" y="7.15" text-anchor="middle" font-size="3.3" ${FONT} class="i">${year}</text>`;
}
export const campaignSvg = (year, dark, w = 32) => svgWrap([32, 12], w, campaignBody(year, dark));

/* Racks: rows of three, one pixel apart. */
export function rackSvg(items, dark, w = 98) {
  const rows = Math.ceil(items.length / 3), H = rows * 13 - 1;
  let o = "";
  items.forEach((it, i) => {
    const x = (i % 3) * 33, y = Math.floor(i / 3) * 13;
    o += `<g transform="translate(${x} ${y})">${it.year ? campaignBody(it.year, dark) : ribbonBody(it.fam, dark, it.dev || 0)}</g>`;
  });
  return svgWrap([98, H], w, o);
}
/* The order of precedence shown in the racks: some with devices to show depth. */
export const rackItems = (n) => RIBBONS.slice(0, n).map((fam, i) => ({ fam, dev: [3, 0, 1, 0, 2, 0, 0, 4, 1, 0, 0, 2][i % 12] }));

/* =============== medals =========================================== */
const SHAPES = {
  round: (a) => `<circle r="12.5" ${a}/>`,
  keycap: (a) => `<rect x="-12.5" y="-12.5" width="25" height="25" rx="5" ${a}/>`,
  hex: (a) => `<path d="${P([0, 1, 2, 3, 4, 5].map((k) => [13.5 * Math.cos(((-90 + 60 * k) * Math.PI) / 180), 13.5 * Math.sin(((-90 + 60 * k) * Math.PI) / 180)]))}" ${a}/>`,
  star: (a) => `<path d="${P(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 7.4 : 14.8, t = -Math.PI / 2 + (i * Math.PI) / 5; return [r * Math.cos(t), r * Math.sin(t) + 1]; }))}" ${a}/>`,
  book: (a) => `<path d="M0,-9.5 Q-7,-13.5 -13,-11.5 V10.5 Q-7,8.5 0,12.5 Q7,8.5 13,10.5 V-11.5 Q7,-13.5 0,-9.5 Z" ${a}/>`,
  octagon: (a) => `<path d="${P(Array.from({ length: 8 }, (_, k) => [13.5 * Math.cos(((22.5 + 45 * k) * Math.PI) / 180), 13.5 * Math.sin(((22.5 + 45 * k) * Math.PI) / 180)]))}" ${a}/>`,
  plaque: (a) => `<rect x="-9.5" y="-13" width="19" height="26" rx="3" ${a}/>`,
  shield: (a) => `<path d="M-11,-12 H11 V1 Q11,9 0,14 Q-11,9 -11,1 Z" ${a}/>`,
};
const ringD = (r, h, sq) => sq ? `M${-r},${-r} H${r} V${r} H${-r} Z M${-h},${-h} V${h} H${h} V${-h} Z` : `M${-r},0 a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z M${-h},0 a${h},${h} 0 1 1 ${2 * h},0 a${h},${h} 0 1 1 ${-2 * h},0 Z`;
const dot = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`;
/* Struck designs, drawn around the medal's centre, full size and miniature. */
const EMB = {
  speed: [`M-7.25,-6 H-3.25 L1.75,0 L-3.25,6 H-7.25 L-2.25,0 Z`, `M-1.75,-6 H2.25 L7.25,0 L2.25,6 H-1.75 L3.25,0 Z`],
  accuracy: [ringD(7, 4.4), dot(0, 0, 1.9)],
  endurance: [P([[-8.5, 6], [-2.5, -5], [2.5, 3], [5.5, -1], [8.5, 6]])],
  streaks: [`M0,-5.4 Q4.4,-.5 3.2,3.2 Q2,5.4 0,5.4 Q-2,5.4 -3.2,3.2 Q-4.4,-.5 0,-5.4 Z`],
  library: ["-10,-5,6,1.1", "-10,-1.6,6,1.1", "-10,1.8,6,1.1", "4,-5,6,1.1", "4,-1.6,6,1.1", "4,1.8,6,1.1"].map((s) => { const [x, y, w, h] = s.split(",").map(Number); return `M${x},${y} h${w} v${h} h${-w} Z`; }),
  games: [ringD(5.4, 3.5, true), dot(-1.8, -1.8, 0.95), dot(0, 0, 0.95), dot(1.8, 1.8, 0.95)],
  lessons: [P([[3.5, -7], [6.5, -4], [-2, 5.5], [-5.8, 7], [-4.2, 3.2]])],
  challenges: [`M0,-7.5 L6.5,0 L0,7.5 L-6.5,0 Z M0,-3.6 L-3.3,0 L0,3.6 L3.3,0 Z`],
};
const MINI = {
  speed: [`M-1.8,-2.6 H0 L2.2,0 L0,2.6 H-1.8 L.3,0 Z`],
  accuracy: [ringD(2.9, 1.4)],
  endurance: [P([[-2.6, 2.4], [0, -2.5], [2.6, 2.4]])],
  streaks: [`M0,-2.7 Q2.3,-.4 1.7,1.6 Q1.1,2.7 0,2.7 Q-1.1,2.7 -1.7,1.6 Q-2.3,-.4 0,-2.7 Z`],
  library: [`M-.45,-2.6 h.9 v5.2 h-.9 Z`, `M-2.7,-1.4 h1.5 v.7 h-1.5 Z`, `M1.2,-1.4 h1.5 v.7 h-1.5 Z`],
  games: [dot(-1.5, -1.5, 0.8), dot(0, 0, 0.8), dot(1.5, 1.5, 0.8)],
  lessons: [P([[1.8, -2.8], [3, -1.6], [-.6, 2.4], [-2, 2.8], [-1.5, 1.4]])],
  challenges: [`M0,-2.9 L2.9,0 L0,2.9 L-2.9,0 Z M0,-1.2 L-1.2,0 L0,1.2 L1.2,0 Z`],
};
export const MEDALS = [
  ["speed", "Speed", "round", "olive"], ["accuracy", "Accuracy", "keycap", "canvas"], ["endurance", "Endurance", "hex", "leather"],
  ["streaks", "Streaks", "star", "steel"], ["library", "Library", "book", "leather"], ["games", "Games", "octagon", "steel"],
  ["lessons", "Lessons", "plaque", "canvas"], ["challenges", "Challenges", "shield", "olive"],
].map(([id, name, shape, mat]) => ({ id, name, shape, mat }));

/* A full medal: a drape in the family's colors, a suspension bar, a link and a
   three-tone brass piece (rim lit from the top left, a face turned the other way,
   the design struck in relief). 32 by 52 box. */
export function medalBody(m, dark) {
  const r = ribbonRoles(m, dark), g1 = uid("mg"), g2 = uid("mg"), g3 = uid("mg");
  const grad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  let o = `<defs>${grad(g1, BRASS_HI, BRASS, BRASS_LO)}${grad(g2, BRASS_LO, BRASS, BRASS_HI)}${grad(g3, BRASS_HI, BRASS, BRASS_LO)}</defs>`;
  o += path(P([[4, 0], [28, 0], [20.5, 17], [11.5, 17]]), "", { style: `fill:${r.field};stroke:${BRASS};stroke-width:0.8;stroke-linejoin:round` });
  o += path(P([[14, 0], [18, 0], [17.5, 17], [14.5, 17]]), r.A);
  o += rect(9, 15.8, 14, 2.8, 1.3, "b", { style: `fill:url(#${g3});stroke:${BRASS};stroke-width:0.4` }) + `<circle cx="16" cy="21" r="1.7" fill="none" style="stroke:${BRASS};stroke-width:0.8"/>`;
  const c = 'transform="translate(16 36.3)"', c2 = 'transform="translate(16 36.3) scale(0.8)"';
  o += `<g ${c}>${SHAPES[m.shape](`style="fill:url(#${g1});stroke:${BRASS};stroke-width:0.5;stroke-linejoin:round"`)}</g>`;
  o += `<g ${c2}>${SHAPES[m.shape](`style="fill:url(#${g2})"`)}</g>`;
  const emb = (cls, dx) => `<g transform="translate(${16 + dx} ${36.3 + dx}) scale(${m.shape === "star" ? 0.8 : 0.95})">${EMB[m.id].map((d) => `<path d="${d}" fill-rule="evenodd" style="fill:${cls}"/>`).join("")}</g>`;
  return o + emb(BRASS_LO, 0.5) + emb(mix(BRASS, "#FFFFFF", 0.4), 0);
}
export const medalSvg = (m, dark, w = 64) => svgWrap([32, 52], w, medalBody(m, dark));

/* A miniature, a third of the size and drawn for it: a strap, a flat brass piece
   with a thin ink edge and one bold ink mark. 12 by 20 box. */
export function miniBody(m, dark) {
  const r = ribbonRoles(m, dark), s = 0.4;
  let o = rect(3, 0, 6, 7.4, 0, "b") + rect(3.6, 0, 4.8, 6.8, 0, "", { style: `fill:${r.field}` }) + rect(5.4, 0, 1.2, 6.8, 0, r.A);
  o += `<g transform="translate(6 13.4) scale(${s})">${SHAPES[m.shape](`style="fill:${BRASS};stroke:var(--ink-c);stroke-width:${f(0.7 / s)};stroke-linejoin:round"`)}</g>`;
  return o + `<g transform="translate(6 13.4)">${MINI[m.id].map((d) => `<path d="${d}" class="i" fill-rule="evenodd"/>`).join("")}</g>`;
}
export const miniSvg = (m, dark, w = 12) => svgWrap([12, 20], w, miniBody(m, dark));

/* =============== patches, drawn as embroidery ====================== */
const circleD = (cx, cy, r) => `M${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy} Z`;
const SH = {
  circle: circleD(32, 32, 29.7),
  rrect: "M13,3.5 H51 Q60.5,3.5 60.5,13 V51 Q60.5,60.5 51,60.5 H13 Q3.5,60.5 3.5,51 V13 Q3.5,3.5 13,3.5 Z",
  portrait: "M18,3.5 H46 Q55,3.5 55,12.5 V51.5 Q55,60.5 46,60.5 H18 Q9,60.5 9,51.5 V12.5 Q9,3.5 18,3.5 Z",
  shield: "M7,5 H57 V32 Q57,51 32,60 Q7,51 7,32 Z",
  hex: P([0, 1, 2, 3, 4, 5].map((k) => [32 + 28.5 * Math.cos(((-90 + 60 * k) * Math.PI) / 180), 32.5 + 28.5 * Math.sin(((-90 + 60 * k) * Math.PI) / 180)])),
  tab: "M3,11 Q32,-3 61,11 L61,23 Q32,9 3,23 Z",
};
const arcText = (id, text, size) => `<text ${FONT} font-size="${size}" text-anchor="middle" class="@A"><textPath href="#${id}" startOffset="50%">${text}</textPath></text>`;
const topArc = (id) => `<path id="${id}" d="M11.5,32 A20.5,20.5 0 0 1 52.5,32" fill="none"/>`;
const chk = (A, d, w) => path(d, A === "i" ? "is" : "ps", { "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });
const bookPath = (s, cx, cy) => `<path d="M0,-9.5 Q-7,-13.5 -13,-11.5 V10.5 Q-7,8.5 0,12.5 Q7,8.5 13,10.5 V-11.5 Q7,-13.5 0,-9.5 Z" transform="translate(${cx} ${cy}) scale(${s})" class="@A"/>`;
export const PATCHES = [
  // tabs
  { id: "tab-touch", name: "Touch typist", kind: "Tab", shape: "tab", vb: [64, 28], mat: "olive", W: 2.4, defs: (i) => `<path id="${i}" d="M7,19.2 Q32,5.2 57,19.2" fill="none"/>`, body: (A, B, i) => arcText(i, "Touch typist", 5.8) },
  { id: "tab-dvorak", name: "Dvorak", kind: "Tab", shape: "tab", vb: [64, 28], mat: "leather", W: 2.4, defs: (i) => `<path id="${i}" d="M7,19.2 Q32,5.2 57,19.2" fill="none"/>`, body: (A, B, i) => arcText(i, "Dvorak", 7.4) },
  { id: "tab-marathon", name: "Marathon", kind: "Tab", shape: "tab", vb: [64, 28], mat: "steel", W: 2.4, defs: (i) => `<path id="${i}" d="M7,19.2 Q32,5.2 57,19.2" fill="none"/>`, body: (A, B, i) => arcText(i, "Marathon", 7) },
  { id: "tab-spanish", name: "Spanish", kind: "Tab", shape: "tab", vb: [64, 28], mat: "canvas", W: 2.4, defs: (i) => `<path id="${i}" d="M7,19.2 Q32,5.2 57,19.2" fill="none"/>`, body: (A, B, i) => arcText(i, "Spanish", 7.2) },
  // missions
  { id: "mission-dec", name: "December 2026", kind: "Mission", shape: "circle", vb: [64, 64], mat: "olive", defs: topArc, body: (A, B, i) => arcText(i, "December 2026", 5.8) + inkKeyStar(23.5, 31, 17, "M", 6) },
  { id: "mission-field", name: "Field report", kind: "Mission", shape: "circle", vb: [64, 64], mat: "steel", defs: topArc, body: (A, B, i) => arcText(i, "Field report", 6.6) + rect(22, 31, 20, 22, 2, A) + [35.5, 40, 44.5].map((y) => rect(25, y, 14, 1.8, 0, B)).join("") },
  { id: "mission-campaign", name: "Campaign", kind: "Mission", shape: "circle", vb: [64, 64], mat: "leather", defs: topArc, body: (A, B, i) => arcText(i, "Campaign", 7) + rect(24, 29, 2.2, 25, 0, A) + path(P([[26.2, 29.5], [44, 35], [26.2, 41]]), A) + rect(20.5, 52, 11, 2.4, 0.8, A) },
  // games
  { id: "game-boss", name: "Boss defeated", kind: "Game", shape: "shield", vb: [64, 64], mat: "olive", body: (A, B) => path(P([[18, 43], [16.5, 24], [25.5, 33], [32, 21], [38.5, 33], [47.5, 24], [46, 43]]), A) + rect(18, 45.5, 28, 4.2, 1, A) + circ(32, 38.5, 1.9, B) + circ(24, 39, 1.3, B) + circ(40, 39, 1.3, B) },
  { id: "game-score", name: "Top score", kind: "Game", shape: "hex", vb: [64, 64], mat: "leather", body: (A, B) => star(32, 33.5, 17, 0.5, A) + star(32, 35, 7.2, 0.5, B) },
  { id: "game-perfect", name: "Perfect run", kind: "Game", shape: "rrect", vb: [64, 64], mat: "canvas", body: (A, B) => chk(A, "M19,33 L28.5,42.5 L46,22.5", 5.5) },
  // library
  { id: "lib-book", name: "Book finished", kind: "Library", shape: "portrait", vb: [64, 64], mat: "canvas", body: (A, B) => bookPath(1.2, 32, 27) + rect(31.3, 14.6, 1.4, 25.6, 0, B) + circ(32, 49.5, 6.2, A) + chk(B, "M29,49.5 L31.3,52 L35.4,47", 1.7) },
  { id: "lib-set", name: "Collection complete", kind: "Library", shape: "portrait", vb: [64, 64], mat: "olive", body: (A, B) => star(32, 21, 8.5, 0.5, A) + rect(14.5, 36, 8, 18, 0.8, A) + rect(24.5, 31, 9, 23, 0.8, A) + rect(35.5, 34, 7, 20, 0.8, A) + rect(44, 38, 6, 16, 0.8, A) + [41, 40, 43.5].map((y, k) => rect([14.5, 24.5, 35.5][k], y, [8, 9, 7][k], 1.5, 0, B)).join("") + rect(12, 55, 40, 2, 0, A) },
  // a camp
  { id: "camp", name: "Northern Pines", kind: "Camp", shape: "circle", vb: [64, 64], mat: "canvas", defs: topArc, body: (A, B, i) => arcText(i, "Northern Pines", 6) + path(P([[32, 25], [40, 37], [24, 37]]), A) + path(P([[32, 31], [43, 46], [21, 46]]), A) + rect(29.8, 46, 4.4, 6, 0, A) },
];
export function patchBody(p, dark) {
  const field = matColor(p.mat, dark), r = ribbonRoles(p, dark), A = r.A, B = r.B, W = p.W || 3.4;
  const wv = uid("wv"), tp = uid("tp"), weave = mix(field, dark ? "#FFFFFF" : "#000000", 0.18), d = SH[p.shape];
  const inner = (p.body(A, B, tp) || "").replace(/@A/g, A);
  let o = `<defs><pattern id="${wv}" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><path d="M0,0.8 H1.6 M0.8,0 V1.6" fill="none" stroke="${weave}" stroke-width="0.22"/></pattern>${p.defs ? p.defs(tp) : ""}</defs>`;
  o += path(d, "", { style: `fill:${field}` }) + path(d, "", { style: `fill:url(#${wv})` }) + inner;
  o += path(d, "bs", { style: `stroke:${BRASS_LO};stroke-linejoin:round`, "stroke-width": W }) + path(d, "bs", { "stroke-width": W, "stroke-dasharray": "1.1 0.55" });
  return o;
}
export const patchSvg = (p, dark, w = 64) => svgWrap(p.vb, w, patchBody(p, dark));
export const patchById = (id) => PATCHES.find((p) => p.id === id);
export const patchRoles = (p, dark) => ribbonRoles(p, dark);

/* A jacket sleeve with three patches (canvas or olive), 160 by 240 box. */
export function sleeveBody(dark, mat = "olive") {
  const field = matColor(mat, dark), lo = mix(field, "#000000", 0.22), hi = mix(field, dark ? "#FFFFFF" : "#FFFFFF", 0.14), weave = mix(field, dark ? "#FFFFFF" : "#000000", 0.14), w = uid("wv");
  const body = "M45,10 Q80,0 115,10 L140,222 Q80,236 20,222 Z";
  let o = `<defs><pattern id="${w}" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><path d="M0,0.8 H1.6 M0.8,0 V1.6" fill="none" stroke="${weave}" stroke-width="0.22"/></pattern></defs>`;
  o += path(body, "", { style: `fill:${field};stroke:var(--ink-c);stroke-width:1.4;stroke-linejoin:round` }) + path(body, "", { style: `fill:url(#${w})` });
  o += path("M22.6,200 Q80,213 137.4,200 L140,222 Q80,236 20,222 Z", "", { style: `fill:${lo}` }) + path("M23.5,205 Q80,218 136.5,205", "ps", { "stroke-width": 0.8, "stroke-dasharray": "2.4 1.6" });
  o += path("M45,10 Q80,0 115,10", "bs", { "stroke-width": 1.2, style: `stroke:${hi}` });
  const put = (id, x, y, s) => { const p = patchById(id); return `<g transform="translate(${x} ${y}) scale(${s})">${patchBody(p, dark)}</g>`; };
  o += put("tab-touch", 44, 20, 1.1) + put("mission-dec", 55, 54, 0.8) + put("game-boss", 58, 110, 0.74) + put("lib-book", 61, 158, 0.52);
  return o;
}
export const sleeveSvg = (dark, w = 200, mat = "olive") => svgWrap([160, 240], w, sleeveBody(dark, mat));

export { matColor, MATERIALS };
