// Five candidate drawings for the achievements mark, each at 16, 24, 48 and 96 px, and the board that shows them.
// Run: node art/honor-mark/draw.mjs   (writes honor-<name>-<size>.svg, board.html and board.png)
// Method as art/xp/draw.mjs: SVG written by script, one drawing per size (48 and 96 share a 48 grid, 96 adds
// detail). The family is the planned medals (art/ranks/board/honors.mjs): an olive drape with a sand stripe, a
// suspension bar and a three-tone rank-brass piece. Colors are fixed so the mark reads on light and dark paper.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mix, FIXED } from "../tokens.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +n.toFixed(2);
const BRASS = "#A27A0C", BRASS_LO = mix(BRASS, "#000000", 0.22), BRASS_HI = mix(BRASS, "#FFFFFF", 0.18);
const OLIVE = "#5F6B3A", OLIVE_LO = mix(OLIVE, "#000000", 0.22), OLIVE_HI = mix(OLIVE, "#FFFFFF", 0.18);
const SAND = "#C9B67A", DARK = "#3A2E12", SHINE = mix(BRASS, "#FFFFFF", 0.42);
const P = (pts) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const star = (cx, cy, R, r) => P(starPts(cx, cy, R, r));
const circ = (cx, cy, r, a) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${a}/>`;
const line = (w, c) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;

/* The three-tone brass of the medals: a lit-to-shade diagonal on the rim and the reverse on the face. */
const grads = (k) => {
  const g = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  return { rim: `url(#${k}a)`, face: `url(#${k}b)`, defs: `<defs>${g(`${k}a`, BRASS_HI, BRASS, BRASS_LO)}${g(`${k}b`, BRASS_LO, BRASS, BRASS_HI)}</defs>` };
};

/* The drape: olive, a sand centre stripe, narrowing to the bar. At 48 a lit left half and a shaded right half
   give it the medals' fold; at 96 two thin sand edge stripes join the centre one. */
function drape(s, L) {
  const { t, b, y0, y1, st, sb } = L, c = L.cx;
  const strap = P([[c - t, y0], [c + t, y0], [c + b, y1], [c - b, y1]]);
  let o = `<path d="${strap}" fill="${OLIVE}"/>`;
  if (s >= 48) o += `<path d="${P([[c, y0], [c + t, y0], [c + b, y1], [c, y1]])}" fill="${OLIVE_LO}"/><path d="${P([[c - t + 1.2, y0], [c - t + 3.4, y0], [c - b + 2, y1], [c - b + .8, y1]])}" fill="${OLIVE_HI}"/>`;
  if (s === 96) for (const sg of [-1, 1]) o += `<path d="${P([[c + sg * (t - 2.6), y0], [c + sg * (t - 1.6), y0], [c + sg * (b - 1.4), y1], [c + sg * (b - 2.1), y1]])}" fill="${SAND}"/>`;
  o += `<path d="${P([[c - st, y0], [c + st, y0], [c + sb, y1], [c - sb, y1]])}" fill="${SAND}"/>`;
  if (s >= 48) o += `<path d="${P([[c, y0], [c + st, y0], [c + sb, y1], [c, y1]])}" fill="${mix(SAND, "#000000", 0.14)}"/>`;
  return o + `<path d="${strap}" fill="none" ${line(L.w, DARK)}/>`;
}
const bar = (L, fill) => `<rect x="${f(L.cx - L.bw / 2)}" y="${f(L.by)}" width="${L.bw}" height="${L.bh}" rx="${f(L.bh / 2.4)}" fill="${fill}" ${line(L.w, DARK)}/>`
  + (L.shine ? `<path d="M${f(L.cx - L.bw / 2 + 1.6)} ${f(L.by + L.bh * .35)}H${f(L.cx + L.bw / 2 - 2.4)}" stroke="${BRASS_HI}" stroke-width="${f(L.bh * .26)}" stroke-linecap="round"/>` : "");

/* Layouts per size: 16 and 24 are drawn on their own grids; 48 and 96 share the 48 grid. */
const DR = {
  16: { cx: 8, y0: .7, y1: 6.4, t: 4.3, b: 2.6, st: 1.25, sb: .85, w: 1, bw: 7.4, bh: 1.9, by: 5.2 },
  24: { cx: 12, y0: 1, y1: 9.6, t: 6.2, b: 3.9, st: 1.7, sb: 1.15, w: 1.3, bw: 10.4, bh: 2.6, by: 8.2 },
  48: { cx: 24, y0: 1.5, y1: 18.8, t: 12, b: 7.6, st: 3.2, sb: 2.1, w: 2, bw: 20, bh: 4.6, by: 16.2, shine: 1 },
};
const L = (s) => DR[s === 96 ? 48 : s];

/* A round medal under the drape; the emblem is drawn by `mark` on its face. */
/* With `enamel`, the face inside the rim is olive enamel, its inner edge darker so it sits below the rim; at 48 and
   96 a ring of raised brass beads runs round the rim. */
function medal(s, k, mark, o = {}) {
  const l = L(s), G = grads(k), en = o.enamel;
  const face = (cx, cy, r, edge) => (en ? circ(cx, cy, r, `fill="${OLIVE}"`) + circ(cx, cy, r - edge / 2, `fill="none" stroke="${OLIVE_LO}" stroke-width="${edge}"`) : circ(cx, cy, r, `fill="${G.face}"`));
  if (s === 16) return (en ? G.defs : "") + drape(s, l) + bar(l, BRASS) + circ(8, 11.1, 4.45, `fill="${BRASS}" ${line(1, DARK)}`) + (en ? circ(8, 11.1, 3.45, `fill="${OLIVE}"`) : "") + mark(s, 8, 11.1, k);
  if (s === 24) return G.defs + drape(s, l) + bar(l, G.rim) + circ(12, 16.7, 6.6, `fill="${G.rim}" ${line(1.3, DARK)}`) + face(12, 16.7, 5.1, .8) + mark(s, 12, 16.7, k);
  const d = s === 96, cy = 33.6, nb = d ? 28 : 20, br = d ? .5 : .62;
  const beads = en ? Array.from({ length: nb }, (_, i) => { const a = (i / nb) * 2 * Math.PI; return circ(24 + 11.6 * Math.cos(a), cy + 11.6 * Math.sin(a), br, `fill="${BRASS_HI}" stroke="${BRASS_LO}" stroke-width=".25"`); }).join("") : "";
  return G.defs + drape(s, l) + (d ? `<rect x="22" y="19.8" width="4" height="3.4" rx="1.2" fill="${BRASS_LO}"/>` : "") + bar(l, G.rim)
    + circ(24, cy, 13, `fill="${G.rim}" ${line(2, DARK)}`) + face(24, cy, 10.2, 1.3)
    + (en ? beads : (d ? circ(24, cy, 11.6, `fill="none" stroke="${BRASS_LO}" stroke-width=".7" stroke-dasharray="1.1 .9"`) : "")
      + `<path d="M14.4 27.4A11.4 11.4 0 0 1 20.6 22.6" fill="none" stroke="${SHINE}" stroke-width="${d ? 1.3 : 1.6}" stroke-linecap="round"/>`) + mark(s, 24, cy, k);
}
/* The raised star: a shade cast down and right, the lit star on it. */
const starMark = (s, cx, cy) => {
  if (s === 16) return `<path d="${star(cx, cy + .1, 2.9, 1.2)}" fill="${BRASS_HI}" ${line(.7, DARK)}/>`;
  if (s === 24) return `<path d="${star(cx + .45, cy + .5, 3.6, 1.5)}" fill="${BRASS_LO}"/><path d="${star(cx, cy + .1, 3.6, 1.5)}" fill="${SHINE}" ${line(.45, BRASS_LO)}/>`;
  return `<path d="${star(cx + .9, cy + 1, 7, 2.9)}" fill="${BRASS_LO}"/><path d="${star(cx, cy + .2, 7, 2.9)}" fill="${SHINE}" ${line(.8, BRASS_LO)}/>`
    + (s === 96 ? `<path d="${P([[cx, cy + .2], ...starPts(cx, cy + .2, 7, 2.9).slice(0, 2)])}" fill="${BRASS_HI}"/><path d="${P([[cx, cy + .2], ...starPts(cx, cy + .2, 7, 2.9).slice(9), starPts(cx, cy + .2, 7, 2.9)[0]])}" fill="#FFFFFF" fill-opacity=".35"/>` : "");
};
/* A capital G, drawn as a stroke so it never depends on a font. */
const gPath = (cx, cy, r) => { const a = -50 * Math.PI / 180; return `M${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy + r * .12)}H${f(cx + r * .05)}`; };
const gMark = (s, cx, cy) => {
  const g = (dx, dy, r, w, c) => `<path d="${gPath(cx + dx, cy + dy, r)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;
  if (s === 16) return g(0, 0, 2.2, 1.35, DARK);
  if (s === 24) return g(.45, .5, 2.9, 1.6, BRASS_LO) + g(0, 0, 2.9, 1.6, SHINE);
  return g(.9, 1, 5.6, 3, BRASS_LO) + g(0, 0, 5.6, 3, SHINE) + (s === 96 ? `<path d="${gPath(cx - .5, cy - .5, 5.6)}" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="0 9 12 40"/>` : "");
};

/* The site's gorilla head, redrawn from the mark (src/assets/img/gt-icon-512.png) in the coordinates of the coin's
   tracing (art/depot/items/coin.svg), and struck in brass: a darker brass shadow under a dark-brass head, the face
   and brow in light brass, eyes, nostrils and smile cut in deep brass. Each size has its own simplification. */
const HEAD = "M270 132L278 112C285 98 290 86 296 78C303 68 314 62 328 62C342 62 353 70 362 79C372 89 384 101 390 112L396 128C400 131 404 135 405.5 140L406.5 150L408 166C410 176 413 184 415 192C416 202 414 209 411 215C404 226 396 236 384 240C374 243 362 243 355 243C330 242 300 230 285 210C274 195 268 170 268 150Z";
const TAILS = "M281 110C276 101 270 94 262 90C254 86 245 84 236 82C239 92 244 101 251 106C257 110 264 111 281 111ZM281 113C268 113 256 113 249 116L233 128C240 133 252 135 260 132C266 129 271 124 279 115Z";
const BAND = "M276 111C278 106 284 104 292 103L372 95C378 96 381 99 384 104L394 125C380 121 340 118 300 118L282 117C277 116 275 114 276 111Z";
const BROW = "M337 155C336 142 343 128 355 127C364 127 371 132 378 137C384 136 392 134 396 137C398 141 398 145 398 149L392 145L388 147L385 149L382 147L378 149L374 147C366 142 358 140 352 142C345 144 339 150 337 155Z";
const MUZZLE = "M336 180C337 176 339 173 341 172C346 168 352 166 356 162L364 161L378 160L384 163.5L390 162L397 162C400 165 401 170 401 175C404 180 406 186 406 192C406 206 396 222 380 228C375 229.5 367 229.5 362 227C348 222 337 208 335 194C335 189 335 184 336 180Z";
const EYES = "M374 167C375 164.5 380 165 383 167.5C386 170 386 174 384 174.5C381 174.5 377 172 375 170C374 169 374 168 374 167ZM390 169C390 166 393 165.5 396 166.5C399 168 401 171 400 175C397 174 393 173 391 172C390 171 390 170 390 169Z";
const SMILE = "M342 187C344 182 347 177 352 175L355 177C352 179 351 182 352 184C358 190 366 194 378 195.5C390 195 400 191 406 189L408 194C400 197 390 200 378 200.5C366 201 356 196 352 190C350 187 346 186 342 187Z";
const NOSE = "M389 180L391.5 180L395 190L393 190ZM366 158C362 164 362 172 368 178L373 178C369 172 368 166 371 160Z";
/* Small sizes: one simplified silhouette with the bandana tail, and features drawn bigger than life so they survive. */
const HEAD_S = "M268 150C268 104 294 62 330 62C366 62 390 98 398 128C406 142 408 162 413 186C418 220 394 243 358 243C318 243 268 208 268 150ZM279 106L232 80L250 112L230 132L279 120Z";
const DEEP = mix(BRASS, "#000000", 0.5);
const HEAD_SB = "M268 150C268 104 294 62 330 62C366 62 390 98 398 128C406 142 408 162 413 186C418 220 394 243 358 243C318 243 268 208 268 150Z", HEAD_ST = "M279 106L232 80L250 112L230 132L279 120Z";
const BAND_S = "M278 113L370 99L388 122L282 121Z";
const RED = FIXED.bandana.red, LIGHT = mix(BRASS, "#FFFFFF", 0.58);
/* The head, by style: "brass" (dark brass head on the brass face, the chosen candidate) or "enamel" (a bright brass
   head on olive enamel). `red` puts the bandana, band and knot, in the mascot's red. `box` is the head's size at
   16, 24 and 48. */
const makeHead = ({ box: BOX = [7, 7.8, 15.6], style = "brass", red = false } = {}) => (s, cx, cy, k = "") => {
  const box = s === 16 ? BOX[0] : s === 24 ? BOX[1] : BOX[2], vb = "226 56 196 196", en = style === "enamel";
  const at = (body) => `<svg x="${f(cx - box / 2 - (s === 16 ? 0.2 : 0.3) * box / 9)}" y="${f(cy - box / 2)}" width="${box}" height="${box}" viewBox="${vb}" overflow="visible">${body}</svg>`;
  const sh = s === 16 ? 0 : s === 24 ? 12 : 10;
  const C = en ? { shadow: BRASS_LO, head: s === 16 ? BRASS_HI : `url(#${k}h)`, band: red ? RED : BRASS_LO, tail: red ? RED : (s === 16 ? BRASS_HI : `url(#${k}h)`), light: LIGHT, cut: DEEP }
    : { shadow: DEEP, head: BRASS_LO, band: DEEP, tail: BRASS_LO, light: SHINE, cut: DEEP };
  const defs = en && s !== 16 ? `<defs><linearGradient id="${k}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRASS_HI}"/><stop offset="1" stop-color="${BRASS}"/></linearGradient></defs>` : "";
  const CUT16 = "M340 152Q372 124 406 138L406 154Q372 142 340 168ZM356 178a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM386 176a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z";
  if (s === 16) return at(`<path d="${HEAD_SB}${CUT16}" fill-rule="evenodd" fill="${en ? C.head : DEEP}"/><path d="${HEAD_ST}" fill="${en ? C.tail : DEEP}"/>` + (red ? `<path d="${BAND_S}" fill="${RED}"/>` : ""));
  if (s === 24) return defs + at(`<path d="${HEAD_SB}${HEAD_ST}" transform="translate(${sh} ${sh})" fill="${C.shadow}"/><path d="${HEAD_SB}" fill="${C.head}"/><path d="${HEAD_ST}" fill="${C.tail}"/>` + (en ? `<path d="${BAND_S}" fill="${C.band}"/>` : "")
    + `<path d="${MUZZLE}" fill="${C.light}"/><path d="M336 150C336 136 346 124 360 126L398 134L400 152L360 146Z" fill="${C.light}"/>`
    + `<path d="M366 170a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM388 170a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill="${C.cut}"/><path d="M346 190Q376 208 408 190" fill="none" stroke="${C.cut}" stroke-width="10" stroke-linecap="round"/>`);
  return defs + at(`<g transform="translate(${sh} ${sh})" fill="${C.shadow}"><path d="${HEAD}"/><path d="${TAILS}"/></g><path d="${HEAD}" fill="${C.head}"/><path d="${TAILS}" fill="${C.tail}"/><path d="${BAND}" fill="${C.band}"/>`
    + (s === 96 ? `<path d="M300 106L373 98L383 121L350 117L310 114.5L345 111.5L330 108.5Z" fill="${red ? mix(RED, "#FFFFFF", 0.25) : BRASS}"/><path d="M315 141C316 135 312 131 306 131C300 131 297 137 297 143C297 149 300 154 305 158C303 151 302 145 304 141C306 137 310 136 315 141Z" fill="${en ? LIGHT : BRASS}"/>` : "")
    + `<path d="${BROW}" fill="${C.light}"/><path d="${MUZZLE}" fill="${C.light}"/><path d="${EYES}${NOSE}${SMILE}" fill="${C.cut}"/>`);
};
const headMark = makeHead();

/* 3. A campaign star: a faceted brass star hung from the drape, each point lit on one side and shaded on the other. */
function starMedal(s, k) {
  const l = L(s);
  const facets = (cx, cy, R, r, edge) => { const p = starPts(cx, cy, R, r); let o = `<path d="${P(p)}" fill="${BRASS}" ${line(edge, DARK)}/>`;
    for (let i = 0; i < 10; i++) { const a = p[i], b = p[(i + 1) % 10], lit = (i % 2 === 0) === (i < 5 || i === 9); o += `<path d="${P([[cx, cy], a, b])}" fill="${lit ? BRASS_HI : BRASS_LO}"/>`; }
    return o + `<path d="${P(p)}" fill="none" ${line(edge, DARK)}/>`; };
  if (s === 16) return drape(s, l) + bar(l, BRASS) + `<path d="${star(8, 11.2, 5.2, 2.3)}" fill="${BRASS}" ${line(1, DARK)}/><path d="${P([[8, 11.2], ...starPts(8, 11.2, 5.2, 2.3).slice(0, 2)])}" fill="${BRASS_HI}"/><path d="${P([[8, 11.2], ...starPts(8, 11.2, 5.2, 2.3).slice(5, 8)])}" fill="${BRASS_LO}"/><path d="${star(8, 11.2, 5.2, 2.3)}" fill="none" ${line(1, DARK)}/>`;
  if (s === 24) return drape(s, l) + bar(l, BRASS) + facets(12, 16.4, 7.6, 3.3, 1.3);
  const d = s === 96, G = grads(k);
  return G.defs + drape(s, l) + bar(l, G.rim) + facets(24, 32.8, 15, 6.4, 2)
    + (d ? circ(24, 32.8, 3, `fill="${G.rim}" ${line(.8, BRASS_LO)}`) + circ(24, 32.8, 1.4, `fill="${G.face}"`) : circ(24, 32.8, 2.4, `fill="${BRASS}" ${line(.9, BRASS_LO)}`));
}

/* 4. A rosette: a pleated olive ribbon with a sand ring, two notched tails, a brass disc in the middle. */
function rosette(s, k) {
  const g = s === 96 ? 48 : s, u = g / 24, cx = g / 2, cy = (s === 16 ? 6.9 : 9.9 * u);
  const R = s === 16 ? 6.3 : 9.3 * u, n = s === 16 ? 12 : s === 24 ? 16 : 20, notch = s === 16 ? .82 : .86, w = s === 16 ? 1 : s === 24 ? 1.3 : 2;
  const tail = (sg) => { const x0 = cx + sg * 1.2 * u, yb = g - .6 * u, xo = cx + sg * (s === 16 ? 6.6 : 7.6 * u), xi = cx + sg * (s === 16 ? 2.2 : 3.2 * u);
    return P([[x0 - sg * 1.6 * u, cy], [x0 + sg * 2.4 * u, cy], [xo, yb - (s === 16 ? 1.6 : 2 * u)], [(xo + xi) / 2, yb - (s === 16 ? 3 : 3.6 * u)], [xi, yb]]); };
  let o = "";
  for (const sg of [-1, 1]) o += `<path d="${tail(sg)}" fill="${OLIVE}" ${line(w, DARK)}/>`;
  if (s !== 16) for (const sg of [-1, 1]) { const a = [cx + sg * 2.3 * u, cy + 6 * u], b = [cx + sg * 5.3 * u, g - 3.2 * u]; o += `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${SAND}" stroke-width="${f(1.3 * u)}" stroke-linecap="butt"/>`; }
  else for (const sg of [-1, 1]) o += `<path d="M${f(cx + sg * 2.2)} ${f(cy + 4)}L${f(cx + sg * 3.9)} ${f(12.4)}" stroke="${SAND}" stroke-width="1" stroke-linecap="butt"/>`;
  const pts = Array.from({ length: 2 * n }, (_, i) => { const a = (-90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? R * notch : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
  o += `<path d="${P(pts)}" fill="${OLIVE}" ${line(w, DARK)}/>`;
  if (s !== 16) for (let i = 1; i < 2 * n; i += 2) { const a = (-90 + i * 180 / n) * Math.PI / 180; o += `<path d="M${f(cx + R * notch * Math.cos(a))} ${f(cy + R * notch * Math.sin(a))}L${f(cx + R * .6 * Math.cos(a))} ${f(cy + R * .6 * Math.sin(a))}" stroke="${OLIVE_LO}" stroke-width="${f(.7 * u)}"/>`; }
  if (s >= 48) for (let i = 0; i < 2 * n; i += 2) if (i > n * 1.2 || i < n * .3) { const a = (-90 + i * 180 / n) * Math.PI / 180; o += `<path d="M${f(cx + R * .96 * Math.cos(a))} ${f(cy + R * .96 * Math.sin(a))}L${f(cx + R * .66 * Math.cos(a))} ${f(cy + R * .66 * Math.sin(a))}" stroke="${OLIVE_HI}" stroke-width=".9" stroke-linecap="round"/>`; }
  if (s === 16) return o + circ(cx, cy, 3.9, `fill="${SAND}"`) + circ(cx, cy, 3, `fill="${BRASS}" ${line(1, DARK)}`) + `<path d="M${f(cx - 1.6)} ${f(cy - .4)}A1.7 1.7 0 0 1 ${f(cx - .3)} ${f(cy - 1.7)}" fill="none" stroke="${SHINE}" stroke-width=".9" stroke-linecap="round"/>`;
  const G = grads(k), d = s === 96;
  return G.defs + o + circ(cx, cy, 6.4 * u, `fill="${SAND}" ${line(.6 * u, DARK)}`) + circ(cx, cy, 4.9 * u, `fill="${G.rim}" ${line(w * .9, DARK)}`)
    + circ(cx, cy, 3.7 * u, `fill="${G.face}"`) + (d ? circ(cx, cy, 4.3 * u, `fill="none" stroke="${BRASS_LO}" stroke-width=".7" stroke-dasharray="1 .8"`) : "")
    + `<path d="M${f(cx - 3.4 * u)} ${f(cy - .8 * u)}A3.5 3.5 0 0 1 ${f(cx - .8 * u)} ${f(cy - 3.4 * u)}" fill="none" stroke="${SHINE}" stroke-width="${f(.9 * u)}" stroke-linecap="round"/>`;
}

const CANDS = [
  { id: "medal", name: "Medal with a star", note: "A round brass medal on a short olive drape with a sand stripe; a small raised star on its plain face.", fn: (s, k) => medal(s, k, starMark) },
  { id: "medal-g", name: "Medal with a G", note: "The same medal, its face bearing a raised capital G.", fn: (s, k) => medal(s, k, gMark) },
  { id: "medal-face", name: "Medal with the gorilla", note: "The same medal, its face bearing the site's gorilla head in raised brass: a darker brass shadow and lighter brass highlights, no other colors.", fn: (s, k) => medal(s, k, headMark) },
  { id: "star-medal", name: "Campaign star", note: "A faceted brass star hung from the same short drape, with no emblem.", fn: starMedal },
  { id: "rosette", name: "Rosette", note: "A brass disc on a pleated olive rosette with a sand ring and two notched tails: the stock icon's idea in the site's brass and olive.", fn: rosette },
];
const grid = (s) => (s === 96 ? 48 : s);
const svg = (c, s, k = `hm-${c.id}-${s}-`) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid(s)} ${grid(s)}" width="${s}" height="${s}" aria-hidden="true"><title>Achievements</title>${c.fn(s, k)}</svg>`;
const sizes = [16, 24, 48, 96];
for (const c of CANDS) for (const s of sizes) writeFileSync(join(OUT, `honor-${c.id}-${s}.svg`), svg(c, s) + "\n");

/* The gorilla medal, chosen by the owner, and its variants. */
const B15 = [7, 7.8, 15.6], B25 = [6.15, 6.9, 13.8];
const boss = (s, cx, cy) => (s === 16 ? circ(cx, cy, 1.4, `fill="${BRASS_HI}" ${line(.6, DARK)}`) : circ(cx + .3, cy + .35, 1.9, `fill="${BRASS_LO}"`) + circ(cx, cy, 1.9, `fill="${BRASS_HI}" ${line(.5, BRASS_LO)}`));
const VARIANTS = [
  { id: "brass-15", name: "Brass, head 15 percent smaller", note: "The chosen medal as it stands: a dark brass head struck on the brass face.", fn: (s, k) => medal(s, k, makeHead({ box: B15 })) },
  { id: "enamel-15", name: "Olive enamel, head 15 percent smaller", note: "The face filled with the drape's olive enamel, sunk below the rim; the head struck in bright brass; beads round the rim at 48 and 96.", fn: (s, k) => medal(s, k, makeHead({ box: B15, style: "enamel" }), { enamel: 1 }) },
  { id: "enamel-25", name: "Olive enamel, head 25 percent smaller", note: "The same, with a smaller head and more enamel round it.", fn: (s, k) => medal(s, k, makeHead({ box: B25, style: "enamel" }), { enamel: 1 }) },
  { id: "enamel-red-15", name: "Olive enamel with the red bandana, head 15 percent smaller", note: "The enamel medal with the mascot's red on the bandana only.", fn: (s, k) => medal(s, k, makeHead({ box: B15, style: "enamel", red: true }), { enamel: 1 }) },
  { id: "enamel-red-25", name: "Olive enamel with the red bandana, head 25 percent smaller", note: "The same, with the smaller head.", fn: (s, k) => medal(s, k, makeHead({ box: B25, style: "enamel", red: true }), { enamel: 1 }) },
  { id: "plain-small", name: "Plain face at small sizes", note: "No head: olive enamel with a small brass boss, at 16 and 24 only, to set beside the headed small versions.", sizes: [16, 24], fn: (s, k) => medal(s, k, boss, { enamel: 1 }) },
];
for (const v of VARIANTS) for (const s of v.sizes || sizes) writeFileSync(join(OUT, `honor-gorilla-${v.id}-${s}.svg`), svg(v, s, `hg-${v.id}-${s}-`) + "\n");

/* The board. Inline copies get their own gradient ids. */
let n = 0;
const inl = (c, art, px) => svg(c, art, `b${++n}-`).replace(/width="\d+" height="\d+"/, `width="${px}" height="${px}"`);
const ph = {
  coin: (px) => `<svg viewBox="0 0 16 16" width="${px}" height="${px}" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#CFA032" stroke="${DARK}" stroke-width="1"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="${mix("#CFA032", "#000000", .25)}" stroke-width="1"/></svg>`,
  compass: (px) => `<svg viewBox="0 0 16 16" width="${px}" height="${px}" aria-hidden="true"><circle cx="8" cy="9" r="6.4" fill="#CFA032" stroke="${DARK}" stroke-width="1.1"/><circle cx="8" cy="9" r="4.2" fill="#EFE6C4"/><path d="M8 5.6L9.2 9H6.8Z" fill="#B23A2E"/><path d="M8 12.4L9.2 9H6.8Z" fill="${DARK}"/><rect x="6.8" y=".8" width="2.4" height="2.4" rx=".8" fill="#CFA032" stroke="${DARK}" stroke-width=".9"/></svg>`,
  logbook: (px) => `<svg viewBox="0 0 16 16" width="${px}" height="${px}" aria-hidden="true"><rect x="3.5" y="1.5" width="9" height="13" rx="1" fill="#68763F" stroke="${DARK}" stroke-width="1"/><path d="M8.7 14V11H12V14Z" fill="#CFA032"/></svg>`,
};
const g = (mark, num, label) => `<span class="g">${label ? `<span class="ph">${mark}<small>${label}</small></span>` : mark}<b>${num}</b></span>`;
const earned = (c, art, theme) => `<div class="earned ${theme}">${g(ph.coin(18), 34, "coin")}${g(ph.compass(18), 48, "compass")}${g(ph.logbook(18), 12, "logbook")}${g(inl(c, art, 18), 2)}<i>${art} px drawing at 18 px</i></div>`;
const row = (c, theme) => `<div class="cell ${theme}">${(c.sizes || sizes).map((s) => `<figure>${inl(c, s, s)}<figcaption>${s}</figcaption></figure>`).join("")}</div>`;
const page = (title, intro, list) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
body{margin:0;background:#fff;color:#111;font:16px/1.45 system-ui,sans-serif}main{max-width:1320px;margin:0 auto;padding:28px 36px 48px;box-sizing:border-box}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:26px 0 2px;border-top:2px solid #ddd;padding-top:14px}p{margin:4px 0;color:#555;max-width:900px}
.light{background:#F7F4EC;color:#1C1B19;--line:#E2DDCF}.dark{background:#1C1B19;color:#F2EFE6;--line:#38352F}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px}
.cell{display:flex;align-items:flex-end;gap:28px;padding:16px 22px;border:1px solid var(--line);border-radius:8px}
figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}figcaption{font-size:12px;opacity:.7}
.rows{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.earned{display:flex;align-items:center;gap:20px;padding:14px 18px 22px;border:1px solid var(--line);border-radius:8px;font-size:16px;line-height:1;font-variant-numeric:tabular-nums}
.earned .g{display:inline-flex;align-items:center;gap:5px}.earned svg{display:block}.earned b{font-weight:600}
.ph{position:relative;display:block}.ph small{position:absolute;top:21px;left:50%;transform:translateX(-50%);font-size:9px;opacity:.55;white-space:nowrap}
.earned i{margin-left:auto;font-size:12px;opacity:.6;font-style:normal}
</style></head><body><main><h1>${title}</h1>
<p>${intro}</p>
${list.map((c, i) => `<h2>${i + 1}. ${c.name}</h2><p>${c.note}</p><div class="grid">${row(c, "light")}${row(c, "dark")}</div><div class="rows">${[16, 24].map((a) => earned(c, a, "light")).join("")}${[16, 24].map((a) => earned(c, a, "dark")).join("")}</div>`).join("")}
</main></body></html>`;
const html = page("Achievements mark: five candidates", "The earned row on the results card reads coin, compass, logbook, achievements. Each candidate is drawn at 16, 24, 48 and 96 px on light and dark paper, then in a mock earned row at 16 px text with 18 px marks (coin, compass and logbook are placeholders). The row is shown twice: the 16 px drawing and the 24 px drawing, each at 18 px.", CANDS);
writeFileSync(join(OUT, "board.html"), html);
writeFileSync(join(OUT, "gorilla-board.html"), page("Gorilla medal: variants", "The owner chose the gorilla medal. These are its variants at 16, 24, 48 and 96 px on light and dark paper, each followed by a mock earned row at 16 px text with 18 px marks (coin, compass and logbook are placeholders), once with the 16 px drawing and once with the 24 px drawing.", VARIANTS));

const { chromium } = createRequire("/home/user/GuerillaType/package.json")("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const p = await b.newPage({ viewport: { width: 1320, height: 900 }, deviceScaleFactor: 2 });
await p.goto("file://" + join(OUT, "board.html"));
await p.screenshot({ path: join(OUT, "board.png"), fullPage: true });
await p.goto("file://" + join(OUT, "gorilla-board.html"));
await p.screenshot({ path: join(OUT, "gorilla-board.png"), fullPage: true });
await b.close();
