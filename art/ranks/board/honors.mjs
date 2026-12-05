// Honors beside rank (plans/ranks-and-honors.md, "Honors, expanded"): 24 ribbons with
// tier devices and campaign ribbons, racks, eight medals and their miniatures, and
// embroidered patches. Pure functions that write SVG. Colors: ink, paper, rank brass
// (with its shade and light) and the material tokens only.
import { mix, MATERIALS } from "../../tokens.mjs";
import { BRASS, BRASS_LO, BRASS_HI, CSS, rect, circ, path, star, P, f, uid, matColor, ribbonRoles, brassKey, inkKeyStar } from "./draw-board.mjs";

const FONT = 'font-family="Inter,system-ui,sans-serif" font-weight="700"';
const svgWrap = (vb, w, body, inline = true, title = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb[0]} ${vb[1]}" width="${w}" height="${f((w * vb[1]) / vb[0])}"${inline ? ' aria-hidden="true"' : ""}>${inline ? "" : `<title>${title}</title><style>${CSS}</style>`}${body}</svg>`;

/* =============== 24 ribbons ======================================= */
/* Stripes only. The material and the edge stripes mark the group; the centre
   stripes mark the family. Skill is olive, practice canvas, reading leather,
   play and tests steel. */
const GROUPS = {
  skill: { name: "Skill", mat: "olive", edge: (A) => [2.2, 28].map((x) => rect(x, 1, 1.8, 10, 0, A)).join("") },
  practice: { name: "Practice", mat: "canvas", edge: (A) => [2, 3.9, 27.1, 29].map((x) => rect(x, 1, 1.1, 10, 0, A)).join("") },
  reading: { name: "Reading", mat: "leather", edge: (A) => [2, 27].map((x) => rect(x, 1, 3, 10, 0, A)).join("") },
  play: { name: "Play and tests", mat: "steel", edge: (A) => [1.8, 3.4, 5, 26, 27.6, 29.2].map((x) => rect(x, 1, 1, 10, 0, A)).join("") },
};
const vs = (list, A, y = 1, h = 10) => list.map(([x, w]) => rect(x, y, w, h, 0, A)).join("");
const dg = (x, w, sl = 3.2) => P([[x + sl, 1], [x + sl + w, 1], [x + w, 11], [x, 11]]);
const seq = (widths, gap, cx = 16) => { const tot = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1); let x = cx - tot / 2; return widths.map((w) => { const r = [x, w]; x += w + gap; return r; }); };
const PATS = {
  thin3: (A) => vs([[9.1, 1.8], [15.1, 1.8], [21.1, 1.8]], A),
  widesplit: (A, B) => rect(12, 1, 8, 10, 0, A) + rect(15.4, 1, 1.2, 10, 0, B),
  thin5: (A) => vs([9, 12.5, 16, 19.5, 23].map((x) => [x - 0.6, 1.2]), A),
  wide3: (A) => vs([[8.5, 3], [14.5, 3], [20.5, 3]], A),
  up: (A) => vs(seq([1, 1.8, 2.6, 3.4], 1.8), A),
  diag3: (A) => [9, 15, 21].map((x) => path(dg(x - 1.6, 1.8, 2.4), A)).join(""),
  diag2: (A) => [8, 16].map((x) => path(dg(x, 3.4, 3.4), A)).join(""),
  pairs: (A) => vs([[9, 1.2], [11.2, 1.2], [19.6, 1.2], [21.8, 1.2]], A),
  one: (A) => vs([[15.3, 1.4]], A),
  down: (A) => vs(seq([3.4, 2.6, 1.8, 1], 1.8), A),
  diagsplit: (A, B) => path(dg(11, 5.6, 3.4), A) + path(dg(13.2, 1.2, 3.4), B),
  widethin: (A) => vs([[8.4, 3.6], [13, 1.2], [15.6, 3.6], [20.2, 1.2]], A),
  hwide: (A) => rect(8, 4, 16, 4, 0, A),
  h2: (A) => rect(8, 2.6, 16, 2, 0, A) + rect(8, 7.4, 16, 2, 0, A),
  stage: (A) => vs([[8.5, 1.2], [11, 1.2], [13.5, 5.4]], A),
  twowide: (A) => vs([[10, 4], [18, 4]], A),
  books: (A) => vs(seq([2.6, 1, 2.6, 1, 2.6, 1, 2.6], 1.2), A),
  thin2: (A) => vs([[12.2, 1.3], [18.6, 1.3]], A),
  twosplit: (A, B) => rect(9, 1, 4.6, 10, 0, A) + rect(10.9, 1, 1, 10, 0, B) + rect(18.4, 1, 4.6, 10, 0, A) + rect(20.2, 1, 1, 10, 0, B),
  h3: (A) => [2.6, 5.2, 7.8].map((y) => rect(8, y, 16, 1.4, 0, A)).join(""),
  flank: (A) => vs([[9.4, 1.2], [13.5, 5], [21.4, 1.2]], A),
  diag5: (A) => [7, 10.4, 13.8, 17.2, 20.6].map((x) => path(dg(x - 1.8, 1.4, 2.6), A)).join(""),
  wtw: (A) => vs([[8.5, 4.2], [14.7, 1.2], [17.8, 4.2]], A),
  diag1: (A) => path(dg(11, 5, 4.2), A),
};
export const RIBBONS = [
  ["speed", "Speed", "skill", "thin3"], ["accuracy", "Accuracy", "skill", "widesplit"], ["consistency", "Consistency", "skill", "thin5"],
  ["recovery", "Recovery", "skill", "wide3"], ["variety", "Variety", "skill", "up"], ["layouts", "Layouts", "skill", "diag3"], ["languages", "Languages", "skill", "diag2"],
  ["streaks", "Streaks", "practice", "pairs"], ["time", "Time", "practice", "one"], ["volume", "Volume", "practice", "down"], ["endurance", "Endurance", "practice", "diagsplit"],
  ["rituals", "Rituals", "practice", "widethin"], ["timeofday", "Time of day", "practice", "hwide"], ["lessons", "Lessons", "practice", "h2"], ["stages", "Course stages", "practice", "stage"],
  ["library", "Library", "reading", "twowide"], ["books", "Books", "reading", "books"], ["poems", "Poems", "reading", "thin2"], ["myths", "Myths", "reading", "twosplit"],
  ["recipes", "Recipes", "reading", "h3"], ["encyclopedia", "Encyclopedia", "reading", "flank"],
  ["games", "Games", "play", "diag5"], ["challenges", "Challenges", "play", "wtw"], ["drills", "Drills", "play", "diag1"],
].map(([id, name, group, pat]) => ({ id, name, group, mat: GROUPS[group].mat, pat }));
export const GROUP_LIST = Object.entries(GROUPS).map(([id, g]) => ({ id, name: g.name, mat: g.mat }));

/* One to four small brass keycaps on a clear centre band: tiers 2 to 5. The band
   interrupts the family's stripes; the keys never sit on a pattern. */
function devices(n, field) {
  const k = 2.8, bw = 3.6, gap = 0.3, tot = n * bw + (n - 1) * gap, x0 = 16 - tot / 2;
  let o = rect(7.4, 3.3, 17.2, 5.4, 0, "", { style: `fill:${field}` });
  for (let i = 0; i < n; i++) { const x = x0 + i * (bw + gap); o += rect(x, 6 - bw / 2, bw, bw, 0.7, "i") + brassKey(x + (bw - k) / 2, 6 - k / 2, k, "M"); }
  return o;
}
export function ribbonBody(fam, dark, dev = 0) {
  const r = ribbonRoles(fam, dark), id = uid("rc");
  return rect(0, 0, 32, 12, 1.2, "b") + `<clipPath id="${id}"><rect x="1" y="1" width="30" height="10"/></clipPath>` + rect(1, 1, 30, 10, 0, "", { style: `fill:${r.field}` })
    + `<g clip-path="url(#${id})">${GROUPS[fam.group].edge(r.A)}${PATS[fam.pat](r.A, r.B)}${dev ? devices(dev, r.field) : ""}</g>`;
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
const FLAME = `M0,-6.6 C1.2,-3.4 4.6,-2.4 4.6,1.8 C4.6,4.8 2.5,6.6 0,6.6 C-2.5,6.6 -4.6,4.8 -4.6,1.8 C-4.6,0 -3.6,-1 -2.8,-2.2 C-2.5,-.6 -1.6,.4 -.9,.6 C-1.1,-2.6 -.8,-4.6 0,-6.6 Z M0,2.6 C1.4,3.6 1.7,4.8 0,5.6 C-1.7,4.8 -1.4,3.6 0,2.6 Z`;
/* Emblems are lists of [path, transform]. Two crossed keycaps for challenges, a flame for streaks. */
const EMB = {
  speed: [[`M-7.25,-6 H-3.25 L1.75,0 L-3.25,6 H-7.25 L-2.25,0 Z`], [`M-1.75,-6 H2.25 L7.25,0 L2.25,6 H-1.75 L3.25,0 Z`]],
  accuracy: [[ringD(7, 4.4)], [dot(0, 0, 1.9)]],
  endurance: [[P([[-8.5, 6], [-2.5, -5], [2.5, 3], [5.5, -1], [8.5, 6]])]],
  streaks: [[FLAME]],
  library: ["-10,-5,6,1.1", "-10,-1.6,6,1.1", "-10,1.8,6,1.1", "4,-5,6,1.1", "4,-1.6,6,1.1", "4,1.8,6,1.1"].map((s) => { const [x, y, w, h] = s.split(",").map(Number); return [`M${x},${y} h${w} v${h} h${-w} Z`]; }),
  games: [[ringD(5.4, 3.5, true)], [dot(-1.8, -1.8, 0.95)], [dot(0, 0, 0.95)], [dot(1.8, 1.8, 0.95)]],
  lessons: [[P([[3.5, -7], [6.5, -4], [-2, 5.5], [-5.8, 7], [-4.2, 3.2]])]],
  challenges: [[ringD(6, 4.1, true), "translate(-3 0) rotate(-26)"], [ringD(6, 4.1, true), "translate(3 0) rotate(26)", "M-6,-6 H6 V6 H-6 Z"]],
};
const MINI = {
  speed: [[`M-1.8,-2.6 H0 L2.2,0 L0,2.6 H-1.8 L.3,0 Z`]],
  accuracy: [[ringD(2.9, 1.4)]],
  endurance: [[P([[-2.6, 2.4], [0, -2.5], [2.6, 2.4]])]],
  streaks: [[`M0,-2.8 C.6,-1.4 2,-1 2,.8 C2,2 1.1,2.8 0,2.8 C-1.1,2.8 -2,2 -2,.8 C-2,0 -1.6,-.4 -1.2,-1 C-1,-.3 -.7,.1 -.4,.3 C-.5,-1.1 -.4,-2 0,-2.8 Z`]],
  library: [[`M-.45,-2.6 h.9 v5.2 h-.9 Z`], [`M-2.7,-1.4 h1.5 v.7 h-1.5 Z`], [`M1.2,-1.4 h1.5 v.7 h-1.5 Z`]],
  games: [[ringD(3.1, 1.9, true)], [dot(-.85, -.85, 0.6)], [dot(.85, .85, 0.6)]],
  lessons: [[P([[1.8, -2.8], [3, -1.6], [-.6, 2.4], [-2, 2.8], [-1.5, 1.4]])]],
  challenges: [[ringD(2.5, 1.45, true), "translate(-1.15 0) rotate(-26)"], [ringD(2.5, 1.45, true), "translate(1.15 0) rotate(26)", "M-2.5,-2.5 H2.5 V2.5 H-2.5 Z"]],
};
/* Each medal hangs from its family's ribbon, so its group and material come from there. */
export const MEDALS = [
  ["speed", "Speed", "round"], ["accuracy", "Accuracy", "keycap"], ["endurance", "Endurance", "hex"],
  ["streaks", "Streaks", "star"], ["library", "Library", "book"], ["games", "Games", "octagon"],
  ["lessons", "Lessons", "plaque"], ["challenges", "Challenges", "shield"],
].map(([id, name, shape]) => ({ id, name, shape, ...RIBBONS.find((r) => r.id === id), name2: name })).map((m) => ({ ...m, name: m.name2 }));

/* The drape: the family's ribbon, narrowed to a strap, hanging from a bar. A
   crease across the strap and a lighter and darker half give it a fold; a flat
   darker band under the bar is its shadow. Flat tones only. */
function drape(m, dark) {
  const r = ribbonRoles(m, dark), id = uid("dc"), fg = uid("df"), lo = mix(r.field, "#000000", 0.5);
  // a tapered strap: 19 wide at the top, 11 wide at the bar; the stripes are drawn in
  // thin slices so they narrow with it, and one soft shadow crosses it as a fold
  const wAt = (y) => 19 - (8 * y) / 16.4;
  // every stripe is straight-edged, so its corners are mapped to the taper exactly
  const tp = ([x, y]) => { const Y = (y - 1) * 1.7; return `${f(16 + ((x - 16) * wAt(Y)) / 32)},${f(Y)}`; };
  const rectTo = (str) => str.replace(/<rect ([^>]*?)\/>/g, (_, at) => { const g = (k) => +new RegExp(`(?:^| )${k}="([^"]+)"`).exec(at)[1], x = g("x"), y = g("y"), w = g("width"), h = g("height"), cl = /class="([^"]*)"/.exec(at)[1]; return `<path d="M${tp([x, y])} L${tp([x + w, y])} L${tp([x + w, y + h])} L${tp([x, y + h])} Z" class="${cl}"/>`; });
  const pathTo = (str) => str.replace(/<path d="([^"]+)" class="([^"]*)"[^>]*\/>/g, (_, d, cl) => `<path d="${d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (__, X, Y) => tp([+X, +Y]))}" class="${cl}"/>`);
  const taper = (str) => rectTo(pathTo(str));
  let o = `<clipPath id="${id}"><path d="M6.5,0 H25.5 L21.5,16.4 L19,15.4 L16,16.6 L13,15.4 L10.5,16.4 Z"/></clipPath>`
    + `<linearGradient id="${fg}" x1="0" y1="0" x2="0.18" y2="1"><stop offset="0.3" stop-color="${lo}" stop-opacity="0"/><stop offset="0.5" stop-color="${lo}" stop-opacity="0.42"/><stop offset="0.7" stop-color="${lo}" stop-opacity="0"/></linearGradient>`;
  o += `<g clip-path="url(#${id})">${rect(6, 0, 20, 18, 0, "", { style: `fill:${r.field}` })}`;
  o += taper(GROUPS[m.group].edge(r.A) + PATS[m.pat](r.A, r.B));
  o += rect(6, 0, 20, 17, 0, "", { style: `fill:url(#${fg})` }) + `</g>`;
  o += path("M6.5,0 L10.5,16.4 L13,15.4 L16,16.6 L19,15.4 L21.5,16.4 L25.5,0", "", { fill: "none", style: `fill:none;stroke:${BRASS};stroke-width:0.6;stroke-linejoin:round` });
  return o;
}
function brassGrads() {
  const g1 = uid("mg"), g2 = uid("mg"), g3 = uid("mg");
  const grad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  return { g1, g2, g3, defs: `<defs>${grad(g1, BRASS_HI, BRASS, BRASS_LO)}${grad(g2, BRASS_LO, BRASS, BRASS_HI)}${grad(g3, BRASS_HI, BRASS, BRASS_LO)}</defs>` };
}
const embG = (m, tf, dx, cls, sc) => `<g transform="${tf} translate(${dx} ${dx}) scale(${sc})">${EMB[m.id].map(([d, t, cv]) => (cv ? `<path d="${cv}" transform="${t}" style="fill:${cls === BRASS_LO ? BRASS_LO : BRASS};stroke:${cls === BRASS_LO ? BRASS_LO : BRASS};stroke-width:1.2;stroke-linejoin:round"/>` : "") + `<path d="${d}"${t ? ` transform="${t}"` : ""} fill-rule="evenodd" style="fill:${cls};stroke:${cls};stroke-width:0.45;stroke-linejoin:round"/>`).join("")}</g>`;
/* A full medal: the drape, a suspension bar, a link and a three-tone brass piece.
   32 by 52 box. */
const TOP = { round: 23.8, keycap: 23.8, hex: 23.5, star: 25.3, book: 24.9, octagon: 24.4, plaque: 24, shield: 24.9 };
export function medalBody(m, dark) {
  const G = brassGrads();
  let o = G.defs + drape(m, dark);
  const top = TOP[m.shape], lugY = top - 0.5, ringTop = 19.3, ringBot = lugY + 0.6, ry = (ringBot - ringTop) / 2, bs = `fill:${BRASS};stroke:${BRASS_LO};stroke-width:0.35`;
  const eye = (cy) => `<path d="M14.2,${f(cy)} a1.8,1.8 0 1 0 3.6,0 a1.8,1.8 0 1 0 -3.6,0 Z M15.2,${f(cy)} a0.8,0.8 0 1 1 1.6,0 a0.8,0.8 0 1 1 -1.6,0 Z" fill-rule="evenodd" style="${bs}"/>`;
  o += rect(8, 15.8, 16, 2.8, 1.3, "b", { style: `fill:url(#${G.g3});stroke:${BRASS};stroke-width:0.4` }) + eye(19.4);
  const c = 'transform="translate(16 36.3)"', c2 = 'transform="translate(16 36.3) scale(0.8)"', sc = m.shape === "star" ? 0.8 : 0.95;
  o += `<g ${c}>${SHAPES[m.shape](`style="fill:url(#${G.g1});stroke:${BRASS};stroke-width:0.5;stroke-linejoin:round"`)}</g>`;
  o += `<g ${c2}>${SHAPES[m.shape](`style="fill:url(#${G.g2})"`)}</g>`;
  o += embG(m, "translate(16 36.3)", 0.5, BRASS_LO, sc) + embG(m, "translate(16 36.3)", 0, mix(BRASS, "#FFFFFF", 0.4), sc);
  o += eye(lugY) + `<ellipse cx="16" cy="${f((ringTop + ringBot) / 2)}" rx="1.35" ry="${f(ry)}" fill="none" style="stroke:${BRASS_HI};stroke-width:0.8"/><ellipse cx="16" cy="${f((ringTop + ringBot) / 2)}" rx="1.35" ry="${f(ry)}" fill="none" style="stroke:${BRASS_LO};stroke-width:0.25"/>`;
  return o;
}
export const medalSvg = (m, dark, w = 64) => svgWrap([32, 52], w, medalBody(m, dark));

/* The back of a medal: the same piece, engraved with a codename and a date. 60 by 64 box. */
export function reverseBody(m, name, date) {
  const G = brassGrads(), ink = mix(BRASS, "#000000", 0.62), lit = mix(BRASS, "#FFFFFF", 0.45);
  let o = G.defs, c = 'transform="translate(30 32) scale(2.2)"', c2 = 'transform="translate(30 32) scale(1.78)"';
  o += `<g ${c}>${SHAPES[m.shape](`style="fill:url(#${G.g1});stroke:${BRASS};stroke-width:0.25;stroke-linejoin:round"`)}</g><g ${c2}>${SHAPES[m.shape](`style="fill:url(#${G.g2})"`)}</g>`;
  const t = (txt, y, size, dy) => `<text x="30" y="${y + dy}" text-anchor="middle" font-size="${size}" ${FONT} style="fill:${dy ? lit : ink}">${txt}</text>`;
  const eng = (txt, y, size) => t(txt, y, size, 0.35) + t(txt, y, size, 0);
  o += `<g transform="translate(30 17.5) scale(0.5)">${EMB[m.id].map(([d, tf]) => `<path d="${d}"${tf ? ` transform="${tf}"` : ""} fill-rule="evenodd" style="fill:${ink};stroke:${ink};stroke-width:0.6;stroke-linejoin:round"/>`).join("")}</g>`;
  o += rect(14, 22.4, 32, 0.5, 0, "", { style: `fill:${ink}` });
  o += eng(name, 31.5, 5.1) + eng("Earned", 38.6, 3.3) + eng(date, 43.4, 3.3);
  return o;
}
export const reverseSvg = (m, name, date, w = 160) => svgWrap([60, 64], w, reverseBody(m, name, date));

/* A miniature, a third of the size and drawn for it: a strap, a flat brass piece
   with a thin ink edge and one bold ink mark. 12 by 20 box. */
export function miniBody(m, dark) {
  const r = ribbonRoles(m, dark), s = 0.4;
  let o = path("M2.6,0 H9.4 L8.1,7.4 H3.9 Z", "b") + path("M3.2,0 H8.8 L7.7,6.8 H4.3 Z", "", { style: `fill:${r.field}` }) + path("M5.3,0 H6.7 L6.5,6.8 H5.5 Z", r.A);
  o += rect(5.1, 6.4, 1.8, 3.2, 0.6, "b", { style: `stroke:var(--ink-c);stroke-width:0.35` });
  o += `<g transform="translate(6 13.4) scale(${s})">${SHAPES[m.shape](`style="fill:${BRASS};stroke:var(--ink-c);stroke-width:${f(0.7 / s)};stroke-linejoin:round"`)}</g>`;
  return o + `<g transform="translate(6 13.4)">${MINI[m.id].map(([d, t, cv]) => (cv ? `<path d="${cv}" transform="${t}" style="fill:${BRASS};stroke:${BRASS};stroke-width:0.9;stroke-linejoin:round"/>` : "") + `<path d="${d}"${t ? ` transform="${t}"` : ""} class="i" fill-rule="evenodd"/>`).join("")}</g>`;
}
export const miniSvg = (m, dark, w = 12) => svgWrap([12, 20], w, miniBody(m, dark));

/* =============== patches, drawn as embroidery ====================== */
const circleD = (cx, cy, r) => `M${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy} Z`;
const SH = {
  circle: circleD(32, 32, 29.7),
  rrect: "M13,3.5 H51 Q60.5,3.5 60.5,13 V51 Q60.5,60.5 51,60.5 H13 Q3.5,60.5 3.5,51 V13 Q3.5,3.5 13,3.5 Z",
  portrait: "M18,3.5 H46 Q55,3.5 55,12.5 V51.5 Q55,60.5 46,60.5 H18 Q9,60.5 9,51.5 V12.5 Q9,3.5 18,3.5 Z",
  shield: "M7,6.5 Q7,3.5 10,3.5 H54 Q57,3.5 57,6.5 V32 Q57,51 32,60.5 Q7,51 7,32 Z",
  hex: P([0, 1, 2, 3, 4, 5].map((k) => [32 + 28.5 * Math.cos(((-90 + 60 * k) * Math.PI) / 180), 32.5 + 28.5 * Math.sin(((-90 + 60 * k) * Math.PI) / 180)])),
  tab: "M3,11 Q32,-3 61,11 L61,23 Q32,9 3,23 Z",
};
const arcText = (id, text, size) => `<text ${FONT} font-size="${size}" text-anchor="middle" class="@A"><textPath href="#${id}" startOffset="50%">${text}</textPath></text>`;
const topArc = (id) => `<path id="${id}" d="M11.5,32 A20.5,20.5 0 0 1 52.5,32" fill="none"/>`;
const chk = (A, d, w) => path(d, A === "i" ? "is" : "ps", { "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });
const ln = (A, d, w = 2.2) => path(d, A === "i" ? "is" : "ps", { "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });
const bookPath = (s, cx, cy) => `<path d="M0,-9.5 Q-7,-13.5 -13,-11.5 V10.5 Q-7,8.5 0,12.5 Q7,8.5 13,10.5 V-11.5 Q7,-13.5 0,-9.5 Z" transform="translate(${cx} ${cy}) scale(${s})" class="@A"/>`;
const tabP = (id, name, mat, size) => ({ id, name, kind: "Tab", shape: "tab", vb: [64, 28], mat, W: 2.4, defs: (i) => `<path id="${i}" d="M7,19.2 Q32,5.2 57,19.2" fill="none"/>`, body: (A, B, i) => arcText(i, name, size) });

/* Twelve monthly emblems, each simple and drawn in the patch's two colors,
   inside a box about 26 wide from x 19 and 22 high from y 22. */
const ell = (cx, cy, rx, ry, A) => path(`M${cx - rx},${cy} A${rx},${ry} 0 1 1 ${cx + rx},${cy} A${rx},${ry} 0 1 1 ${cx - rx},${cy} Z`, A);
const MONTHS = [
  ["January", (A, B) => [0, 60, 120].map((d) => `<g transform="rotate(${d} 32 33)">${ln(A, "M32,22 V44", 2)}${ln(A, "M29,25 L32,28 L35,25 M29,41 L32,38 L35,41", 1.5)}</g>`).join("")],
  ["February", (A, B) => path("M32,45 C20,37 20,26 27,26 C30,26 32,28 32,30 C32,28 34,26 37,26 C44,26 44,37 32,45 Z", A) + ln(B, "M25.5,30 Q26.5,28.5 28,28.5", 1.3)],
  ["March", (A, B) => ln(A, "M32,45 V31", 2.4) + path("M32,35 C24,36 21,31 21,26 C27,26 32,29 32,35 Z", A) + path("M32,32 C40,33 43,28 43,23 C37,23 32,26 32,32 Z", A)],
  ["April", (A, B) => path("M19,35 A13,12 0 0 1 45,35 Q41.5,32 38.5,35 Q35.5,32 32,35 Q28.5,32 25.5,35 Q22,32 19,35 Z", A) + ln(A, "M32,35 V43 Q32,46 29,46", 2) + ln(B, "M32,25 V35", 1.1)],
  ["May", (A, B) => [0, 72, 144, 216, 288].map((d) => `<g transform="rotate(${d} 32 33)">${ell(32, 26.2, 3.3, 4, A)}</g>`).join("") + circ(32, 33, 3.2, B)],
  ["June", (A, B) => circ(32, 33, 6, A) + [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<g transform="rotate(${d} 32 33)">${ln(A, "M32,22.5 V25.6", 2)}</g>`).join("")],
  ["July", (A, B) => ln(A, "M31.5,21.5 V41", 1.6) + path(P([[33,22.5], [44,40], [33,40]]), A) + path(P([[30,27], [30,40], [20.5,40]]), B) + path("M18,42 H46 L42,46.5 H22 Z", A)],
  ["August", (A, B) => ln(A, "M20,29 Q23.5,24 27,29 T34,29 T41,29 T48,29", 2).replace("T48,29", "T44,29") + ln(A, "M20,36 Q23.5,31 27,36 T34,36 T41,36 T44,36", 2) + ln(A, "M20,43 Q23.5,38 27,43 T34,43 T41,43 T44,43", 2)],
  ["September", (A, B) => path("M32,28.5 C27,24.5 20.5,27.5 20.5,35 C20.5,41.5 25,46 29,46 Q32,44.8 35,46 C39,46 43.5,41.5 43.5,35 C43.5,27.5 37,24.5 32,28.5 Z", A) + ln(A, "M32,28 Q32,24 34,22.5", 1.8) + path("M34,25 C37,21.5 41,22 42.5,23 C41,26.5 37.5,27 34,25 Z", A)],
  ["October", (A, B) => `<g transform="rotate(28 32 34)">` + path("M32,21 C42,26 43,37 32,46 C21,37 22,26 32,21 Z", A) + ln(B, "M32,25 V45", 1.3) + ln(B, "M32,32 L37,28.5 M32,32 L27,28.5 M32,38 L36.5,35 M32,38 L27.5,35", 1) + ln(A, "M32,46 V49.5", 1.8) + `</g>`],
  ["November", (A, B) => path("M32,46 C25.5,41 22,35 22,30.5 H42 C42,35 38.5,41 32,46 Z", A) + path("M20.5,31 C20.5,24 24.5,23 32,23 C39.5,23 43.5,24 43.5,31 Z", A) + rect(30.8, 19.5, 2.4, 4, 0.8, A) + ln(B, "M25.5,34.5 Q28,40 32,43", 1.2)],
  ["December", (A, B) => path(P([[32, 21.5], [39, 31], [35, 31], [42, 40], [22, 40], [29, 31], [25, 31]]), A) + rect(29.6, 40, 4.8, 5.4, 0, A) + circ(32, 33, 1.3, B) + circ(30.2, 38, 1.1, B) + circ(34.4, 37.5, 1.1, B)],
];
const monthP = (i, nm, fn) => ({ id: `month-${i + 1}`, name: nm, kind: "Month", shape: "circle", vb: [64, 64], mat: ["steel", "leather", "olive", "steel", "olive", "canvas", "leather", "steel", "leather", "canvas", "olive", "steel"][i], year: 2027, defs: topArc, body: (A, B, id) => arcText(id, nm, nm.length > 7 ? 5.4 : 6.2) + fn(A, B) + YEARBAR(), month: true });
const YEARBAR = () => rect(23, 47, 18, 6.2, 1, "b", { style: "stroke:var(--ink-c);stroke-width:0.45" }) + `<text x="32" y="51.9" text-anchor="middle" font-size="4.6" ${FONT} class="i">2027</text>`;

/* Game patches: one for each game and one for each Boss Battle boss, each drawn
   from its own game's world. */
const sword = (A, B, rot) => `<g transform="rotate(${rot} 32 34)">` + path(P([[32, 14.5], [35, 19], [35, 38], [29, 38], [29, 19]]), A) + rect(31.4, 19, 1.2, 17, 0, B) + rect(24, 38, 16, 3, 1.2, A) + rect(30.4, 41, 3.2, 6, 0, A) + circ(32, 48.4, 2.1, A) + `</g>`;
const GAMES = [
  { id: "game-catch", name: "Catch the Word", game: "Catch the Word", shape: "portrait", mat: "canvas", body: (A, B) => [27, 37].map((x) => ln(A, `M${x},13 V19`, 1.6)).join("") + rect(16, 22.5, 32, 14, 3.5, A) + `<text x="32" y="32.6" text-anchor="middle" font-size="8.4" ${FONT} class="${B}">word</text>` + path("M26,43 L32,50 L38,43", "is".replace("is", A === "i" ? "is" : "ps"), { "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }) },
  { id: "game-race", name: "Typing Race", game: "Typing Race", shape: "rrect", mat: "olive", body: (A, B) => path(P([[22, 36], [27, 27], [39, 27], [45, 36]]), A) + path(P([[26, 35], [29, 29.4], [32, 29.4], [32, 35]]), B) + path(P([[34, 35], [34, 29.4], [38, 29.4], [41.4, 35]]), B) + rect(13, 35, 40, 9, 3, A) + circ(23, 46, 4.6, A) + circ(43, 46, 4.6, A) + circ(23, 46, 1.7, B) + circ(43, 46, 1.7, B) + ln(A, "M8,30 H15 M6,35 H12", 1.6) + rect(48, 18, 1.4, 8.5, 0, A) + rect(49.4, 18, 6, 4.2, 0, A) },
  { id: "game-boss", name: "Boss Battle", game: "Boss Battle", shape: "shield", mat: "leather", body: (A, B) => sword(A, B, -38) + sword(A, B, 38) },
  { id: "game-typo", name: "The Typo", game: "Boss Battle", shape: "rrect", mat: "steel", body: (A, B) => ell(32, 37, 10.5, 12.5, A) + circ(32, 22.5, 5.2, A) + ln(B, "M32,27 V47", 1.4) + circ(29.7, 22, 1.1, B) + circ(34.3, 22, 1.1, B)
      + ln(A, "M29,18 Q27,14.5 24,14.5 M35,18 Q37,14.5 40,14.5", 1.6) + [29, 36, 43].map((y, k) => ln(A, `M22,${y} L15.5,${y - 4 + k * 3.5}`, 1.8) + ln(A, `M42,${y} L48.5,${y - 4 + k * 3.5}`, 1.8)).join("") },
  { id: "game-slowkey", name: "The Slow Key", game: "Boss Battle", shape: "hex", mat: "olive", body: (A, B) => rect(17, 26, 28, 20, 8, A) + rect(21.5, 29.5, 19, 11, 4, B) + circ(49.5, 36.5, 4.6, A) + circ(50.8, 35.4, 0.9, B) + rect(20, 45, 6, 5.5, 1.5, A) + rect(36, 45, 6, 5.5, 1.5, A) + path(P([[17, 38], [11, 41], [17, 43]]), A) },
  { id: "game-shift", name: "The Stuck Shift", game: "Boss Battle", shape: "shield", mat: "steel", body: (A, B) => path(P([[32, 15], [47, 31], [38.5, 31], [38.5, 45], [25.5, 45], [25.5, 31], [17, 31]]), A) + ln(B, "M30,36 L33.5,40 M34.5,31 L31,34", 1.5) + rect(21, 48, 22, 3, 1, A) },
  { id: "game-backspace", name: "The Backspace", game: "Boss Battle", shape: "hex", mat: "leather", body: (A, B) => path(P([[12, 33], [23, 21.5], [50, 21.5], [50, 44.5], [23, 44.5]]), A) + ln(B, "M31,28.5 L42,38.5 M42,28.5 L31,38.5", 2.4) },
  { id: "game-deadline", name: "The Deadline", game: "Boss Battle", shape: "circle", mat: "canvas", body: (A, B) => circ(21.5, 20.5, 5.2, A) + circ(42.5, 20.5, 5.2, A) + circ(32, 34.5, 13.2, A) + circ(32, 34.5, 10.4, B) + ln(A, "M32,34.5 V27 M32,34.5 L38,38", 2) + ln(A, "M22,46 L19,51 M42,46 L45,51", 2) },
  { id: "game-storm", name: "Punctuation Storm", game: "Punctuation Storm", shape: "circle", mat: "steel", body: (A, B) => circ(24, 29, 6.2, A) + circ(33, 24.5, 8.4, A) + circ(42, 29.5, 6, A) + rect(24, 29, 18, 6.6, 0, A) + ln(A, "M26,40.5 V45.5", 2.2) + circ(26, 49, 1.3, A) + circ(34, 44, 1.5, A) + ln(A, "M34,45 Q34,48.5 31.5,49.5", 1.7) + ln(A, "M42,40.5 V44.5", 2.2) + circ(42, 48.5, 1.3, A) },
  { id: "game-stars", name: "Star Shooter", game: "Star Shooter", shape: "hex", mat: "olive", body: (A, B) => star(32, 24, 8.2, 0.45, A) + ln(B, "M32,35 V41", 1.8) + ln(A, "M20,24 H14.5 M50,24 H44.5", 1.4) + path(P([[32, 38], [39, 51], [32, 47.5], [25, 51]]), A) },
  { id: "game-golf", name: "Typing Golf", game: "Typing Golf", shape: "circle", mat: "canvas", body: (A, B) => rect(35.2, 17, 1.8, 28, 0, A) + path(P([[37, 17], [48, 22], [37, 27.5]]), A) + ell(32, 47, 14, 3.6, A) + ell(32, 46.6, 6.6, 1.8, B) + circ(26, 43, 3.1, A) },
  { id: "game-skyline", name: "Skyline Guard", game: "Skyline Guard", shape: "portrait", mat: "leather", body: (A, B) => ln(A, "M16,34 Q32,13 48,34", 2.6) + rect(17, 42, 6.5, 12, 0, A) + rect(24.5, 36, 7, 18, 0, A) + rect(33, 40, 6, 14, 0, A) + rect(40.5, 33, 6.5, 21, 0, A) + [[26, 40], [26, 45], [42.2, 37], [42.2, 42], [42.2, 47]].map(([x, y]) => rect(x, y, 2.4, 2, 0, B)).join("") + rect(14, 54, 36, 2, 0, A) },
  { id: "game-ciphers", name: "Ciphers", game: "Ciphers", shape: "rrect", mat: "steel", body: (A, B) => circ(23, 33, 9.2, A) + circ(23, 33, 3.6, B) + rect(30, 31.2, 22, 3.8, 0, A) + rect(42, 35, 3.4, 6, 0, A) + rect(48, 35, 3.4, 8.5, 0, A) },
].map((g) => ({ ...g, kind: "Game", vb: [64, 64] }));

/* The camp patch builder: six emblems, four borders and four materials. */
const CAMP_EMB = {
  pine: (A, B) => path(P([[32, 24], [39, 34], [25, 34]]), A) + path(P([[32, 30], [42, 43], [22, 43]]), A) + rect(29.8, 43, 4.4, 6, 0, A),
  tent: (A, B) => path(P([[32, 24], [46, 49], [18, 49]]), A) + path(P([[32, 36], [37, 49], [27, 49]]), B) + rect(31.2, 20.5, 1.6, 4, 0, A),
  fire: (A, B) => path("M32,23 C34,29 40,31 40,39 C40,45 36.5,49 32,49 C27.5,49 24,45 24,39 C24,35.5 26,33.5 27.5,31.5 C28,34 29.5,35.5 31,36 C30.5,31 30.5,27 32,23 Z", A) + path("M32,40 C34.5,42 35,44.5 32,46.5 C29,44.5 29.5,42 32,40 Z", B),
  mountain: (A, B) => path(P([[17, 49], [28, 29], [34, 39], [38, 33], [48, 49]]), A) + path(P([[28, 29], [31.5, 35], [28, 34], [24.8, 35.5]]), B),
  wave: (A, B) => ln(A, "M17,32 Q21,27 25,32 T33,32 T41,32 T47,32", 2.6) + ln(A, "M17,40 Q21,35 25,40 T33,40 T41,40 T47,40", 2.6) + ln(A, "M17,48 Q21,43 25,48 T33,48 T41,48 T47,48", 2.6),
  lantern: (A, B) => ln(A, "M26,28 Q26,21 32,21 Q38,21 38,28", 1.8) + rect(24, 28, 16, 3, 1, A) + rect(25.5, 31, 13, 15, 2, A) + rect(29, 34, 6, 9, 2, B) + rect(24, 46, 16, 3, 1, A),
};
export const CAMP_EMBLEMS = [["pine", "Pine"], ["tent", "Tent"], ["fire", "Fire"], ["mountain", "Mountain"], ["wave", "Wave"], ["lantern", "Lantern"]];
export const CAMP_BORDERS = [["circle", "Round"], ["rrect", "Square"], ["shield", "Shield"], ["hex", "Hexagon"]];
export const campPatch = (name, emb, shape, mat) => {
  const round = shape === "circle", sz = name.length > 12 ? 4.6 : 5.2;
  return { id: `camp-${name}`, name, kind: "Camp", shape, vb: [64, 64], mat, defs: round ? topArc : (i) => `<path id="${i}" d="M13,31 A19,16 0 0 1 51,31" fill="none"/>`,
    body: (A, B, i) => (round ? arcText(i, name, name.length > 12 ? 5.2 : 6) + CAMP_EMB[emb](A, B) : arcText(i, name, sz) + `<g transform="translate(32 41.5) scale(0.78) translate(-32 -36)">${CAMP_EMB[emb](A, B)}</g>`) };
};
export const CAMPS = [campPatch("Northern Pines", "pine", "circle", "canvas"), campPatch("Kettle Hollow", "fire", "hex", "olive"), campPatch("Quiet Lake", "wave", "rrect", "steel"), campPatch("Tall Fern Ridge", "mountain", "shield", "leather")];
export const campBlank = (shape, mat) => ({ id: "blank", name: shape, kind: "Camp", shape, vb: [64, 64], mat, body: () => "" });
export const campEmblemOnly = (emb, mat) => ({ id: "emb", name: emb, kind: "Camp", shape: "circle", vb: [64, 64], mat, body: (A, B) => CAMP_EMB[emb](A, B) });

export const PATCHES = [
  tabP("tab-touch", "Touch typist", "olive", 5.8), tabP("tab-dvorak", "Dvorak", "leather", 7.4), tabP("tab-marathon", "Marathon", "steel", 7), tabP("tab-spanish", "Spanish", "canvas", 7.2),
  ...MONTHS.map(([nm, fn], i) => monthP(i, nm, fn)),
  ...GAMES,
  { id: "lib-book", name: "Book finished", kind: "Library", shape: "portrait", vb: [64, 64], mat: "canvas", body: (A, B) => bookPath(1.2, 32, 27) + rect(31.3, 14.6, 1.4, 25.6, 0, B) + circ(32, 49.5, 6.2, A) + chk(B, "M29,49.5 L31.3,52 L35.4,47", 1.7) },
  { id: "lib-set", name: "Collection complete", kind: "Library", shape: "portrait", vb: [64, 64], mat: "olive", body: (A, B) => rect(14.5, 36, 8, 18, 0.8, A) + rect(24.5, 31, 9, 23, 0.8, A) + rect(35.5, 34, 7, 20, 0.8, A) + rect(44, 38, 6, 16, 0.8, A) + [41, 40, 43.5].map((y, k) => rect([14.5, 24.5, 35.5][k], y, [8, 9, 7][k], 1.5, 0, B)).join("") + rect(12, 55, 40, 2, 0, A) },
  ...CAMPS,
];
/* The thread: a faint sheen on the stitched border, two stops, light at the top left. */
export function patchBody(p, dark) {
  const field = matColor(p.mat, dark), r = ribbonRoles(p, dark), A = r.A, B = r.B, W = p.W || 3.4;
  const wv = uid("wv"), tp = uid("tp"), sh = uid("sh"), weave = mix(field, dark ? "#FFFFFF" : "#000000", 0.18), d = SH[p.shape];
  const inner = (p.body(A, B, tp) || "").replace(/@A/g, A);
  let o = `<defs><pattern id="${wv}" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><path d="M0,0.8 H1.6 M0.8,0 V1.6" fill="none" stroke="${weave}" stroke-width="0.22"/></pattern><linearGradient id="${sh}" gradientUnits="userSpaceOnUse" x1="8" y1="2" x2="56" y2="62"><stop offset="0" stop-color="${BRASS_HI}"/><stop offset="1" stop-color="${BRASS}"/></linearGradient>${p.defs ? p.defs(tp) : ""}</defs>`;
  o += path(d, "", { style: `fill:${field}` }) + path(d, "", { style: `fill:url(#${wv})` }) + inner;
  o += path(d, "bs", { style: `stroke:${BRASS_LO};stroke-linejoin:round`, "stroke-width": W }) + path(d, "bs", { style: `stroke:url(#${sh});stroke-linejoin:round`, "stroke-width": W, "stroke-dasharray": "1.1 0.55" });
  return o;
}
export const patchSvg = (p, dark, w = 64) => svgWrap(p.vb, w, patchBody(p, dark));
export const patchById = (id) => PATCHES.find((p) => p.id === id);
export const patchRoles = (p, dark) => ribbonRoles(p, dark);

/* A jacket sleeve, canvas by default, 160 by 240 box: the camp patch on top, tabs
   above the rank, and no more than three patches. rankSvg is the rank's inline svg. */
export function sleeveBody(dark, rankSvg = "", mat = "canvas") {
  const field = matColor(mat, dark), lo = mix(field, "#000000", 0.22), hi = mix(field, "#FFFFFF", 0.14), weave = mix(field, dark ? "#FFFFFF" : "#000000", 0.14), w = uid("wv");
  const body = "M45,10 Q80,0 115,10 L140,222 Q80,236 20,222 Z";
  let o = `<defs><pattern id="${w}" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><path d="M0,0.8 H1.6 M0.8,0 V1.6" fill="none" stroke="${weave}" stroke-width="0.22"/></pattern></defs>`;
  o += path(body, "", { style: `fill:${field};stroke:var(--ink-c);stroke-width:1.4;stroke-linejoin:round` }) + path(body, "", { style: `fill:url(#${w})` });
  o += path("M22.6,200 Q80,213 137.4,200 L140,222 Q80,236 20,222 Z", "", { style: `fill:${lo}` }) + path("M23.5,205 Q80,218 136.5,205", "ps", { "stroke-width": 0.8, "stroke-dasharray": "2.4 1.6", style: `stroke:${hi}` });
  o += path("M45,10 Q80,0 115,10", "bs", { "stroke-width": 1.2, style: `stroke:${hi}` });
  const put = (p, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${patchBody(p, dark)}</g>`;
  o += put(CAMPS[0], 50, 18, 1) + put(patchById("tab-touch"), 46, 90, 1.08) + put(patchById("tab-marathon"), 46, 118, 1.08);
  return o + rankSvg;
}
export const sleeveSvg = (dark, rankSvg, w = 200, mat = "canvas") => svgWrap([160, 240], w, sleeveBody(dark, rankSvg, mat));

export { matColor, MATERIALS };
