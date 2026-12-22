/* The pets of the Pets board (art/pets/board.html), drawn to the standard
   (art/STANDARD.md) from the quarters kit (art/quarters/kit.mjs).

   Every animal is the theme's ink and paper, flat, as the characters are:
   no grays, no tints, nothing faded. Ink is the coat, paper is what the
   coat shows of the face, the eyes and the markings; the dark theme swaps
   the two, as it does for the gorilla. Coat variations (spots, stripes,
   patches) are shapes in paper on the ink, never a third tone.

   The face follows the two-eye language the owner approved for the mark
   (L2, art/phase1/heads.mjs): both eyes on one line, about an eye's width
   apart, the nose below and between them, the left eye a little smaller.

   Each pet is drawn on the 48-unit item square, standing on y 44.
   pet(id, o) returns the drawing; o:
     coat     a coat id from the pet's COATS (default its first)
     state    "awake", "asleep", "perk" (a new best), "back" (you came back)
     small    the 32 px drawing: the same drawing with detail removed
              (toe lines, whiskers, scutes, glints), and eyes a little
              larger, so they read at a pixel and a half
     collar   true to wear the collar, in --cl (the collar's color), with
              its tag in brass and the initial in --tag (a letter)
     initial  the name's first letter, on the tag
     band     the gorilla pup's bandana, a bandana id
   Motion: the parts carry classes (wag, tilt, bob, breathe, swim, sway,
   blink, poke, zz) the board's CSS turns into short loops; with less
   motion asked for, the drawing as drawn is the still. */

import { fl, ln, ell, rect, poly, smooth, r2, inside, within, C, INK, PAPER, star, heart, bandTones, bandHex } from "../quarters/kit.mjs";

/* ---- ink and paper -------------------------------------------------- */
const ink = (d, extra = "") => `<path d="${d}" fill="${INK}"${extra}/>`;
const pap = (d, extra = "") => `<path d="${d}" fill="${PAPER}"${extra}/>`;
/* The inner lines' weight. On a card a pet is small, and lines of 0.6 thin
   out until a gecko, a fish or a bat reads as a blot (plans/shop-items.md,
   section 3); bold(k, fn) draws fn with every inner line k times as wide. */
let LINE = 1;
export function bold(k, fn) { const was = LINE; LINE = k; try { return fn(); } finally { LINE = was; } }
const iline = (d, w = 0.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r2(w * LINE)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pline = (d, w = 0.6) => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${r2(w * LINE)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const INKG = (s, extra = "") => `<g data-part="ink"${extra}>${s}</g>`;
const mv = (cls, ox, oy, s, extra = "") => `<g class="${cls}" style="transform-origin:${r2(ox)}px ${r2(oy)}px"${extra}>${s}</g>`;

/* An eye. on: what it sits on, "ink" (a paper eye on the coat) or
   "paper" (an ink eye on a paper face). st: the state. */
function eye(cx, cy, r, st, o = {}) {
  const on = o.on || "ink", small = o.small, slit = o.slit;
  const E = on === "ink" ? PAPER : INK, P = on === "ink" ? INK : PAPER;
  const lineFn = on === "ink" ? pline : iline;
  if (st === "asleep") return lineFn(`M${r2(cx - r)},${r2(cy - r * 0.1)}Q${r2(cx)},${r2(cy + r * 0.95)} ${r2(cx + r)},${r2(cy - r * 0.1)}`, Math.max(0.55, r * 0.42));
  if (st === "back") return lineFn(`M${r2(cx - r)},${r2(cy + r * 0.35)}Q${r2(cx)},${r2(cy - r * 0.95)} ${r2(cx + r)},${r2(cy + r * 0.35)}`, Math.max(0.55, r * 0.42));
  const R = small ? r * 1.22 : st === "perk" ? r * 1.12 : r;
  if (on === "paper") {
    // an ink eye on a paper face: the eye is the dark; a paper catchlight
    let s = `<path d="${ell(cx, cy, R)}" fill="${E}"/>`;
    if (!small) s += `<path d="${ell(cx - R * 0.3, cy - R * 0.32, R * 0.3)}" fill="${P}"/>`;
    return s;
  }
  let s = `<path d="${ell(cx, cy, R)}" fill="${E}"/>`;
  if (slit && !small) s += `<path d="M${r2(cx)},${r2(cy - R * 0.86)}Q${r2(cx + R * 0.42)},${r2(cy)} ${r2(cx)},${r2(cy + R * 0.86)}Q${r2(cx - R * 0.42)},${r2(cy)} ${r2(cx)},${r2(cy - R * 0.86)}Z" fill="${P}"/>`;
  else s += `<path d="${ell(cx + R * 0.1, cy + R * 0.08, R * (small ? 0.6 : 0.64))}" fill="${P}"/>`;
  if (!small) s += `<path d="${ell(cx - R * 0.16, cy - R * 0.24, R * 0.24)}" fill="${E}"/>`;
  return s;
}
/* Both eyes, the left a little smaller (the two-eye language). blink: the
   pair closes for a moment now and then. */
function eyes(lx, rx, y, r, st, o = {}) {
  const pair = eye(lx, y, r * 0.92, st, o) + eye(rx, y, r, st, o);
  return st === "awake" && !o.small ? mv("blink", (lx + rx) / 2, y, pair) : pair;
}
/* Sleep: three z's rising from the head, in ink, drawn as shapes. */
export function zzz(x, y, k = 1) {
  const z = (cx, cy, s) => `M${r2(cx - s)},${r2(cy - s)}H${r2(cx + s)}L${r2(cx - s)},${r2(cy + s)}H${r2(cx + s)}`;
  return INKG(mv("zz", x, y, iline(z(x, y, 1.1 * k) + z(x + 3 * k, y - 3.4 * k, 1.5 * k) + z(x + 6.6 * k, y - 8 * k, 1.9 * k), 0.7 * k)));
}
/* A new best: the pet sits up and two small brass sparks go off. */
export function sparks(x, y, k = 1) {
  return mv("spark", x, y, fl(star(x, y, 2.6 * k, 1.0 * k, 4, 0) + star(x + 5 * k, y + 3.2 * k, 1.7 * k, 0.65 * k, 4, 0), "brass"));
}
/* You came back: a heart over its head, in ink. */
export function hello(x, y, k = 1) { return INKG(mv("pop", x, y, ink(heart(x, y, 5 * k)))); }

/* The collar: a band in the collar's color (--cl), shaded by the
   standard's mix, a brass ring and a round tag with the initial. */
export function collar(band, tag, o = {}, lo = null) {
  let s = `<path d="${band}" fill="var(--cl)"/>` + (lo && !o.small ? `<path d="${lo}" fill="var(--cl-lo)"/>` : "");
  if (tag) {
    const [x, y, r] = tag;
    s += ln(ell(x, y - r - 0.5, 0.65), "brass", 0.4) + fl(ell(x, y, r), "brass") + (o.small ? "" : fl(ell(x + r * 0.15, y + r * 0.15, r * 0.72), "brass-lo") + fl(ell(x - r * 0.1, y - r * 0.1, r * 0.72), "brass-hi"))
      + (o.small || !o.initial ? "" : `<text x="${r2(x)}" y="${r2(y + r * 0.42)}" text-anchor="middle" font-family="'JetBrains Mono GT','JetBrains Mono',ui-monospace,monospace" font-weight="500" font-size="${r2(r * 1.25)}" fill="var(--vb-woodDark-lo)">${o.initial}</text>`);
  }
  return s;
}

/* ---- the pets ------------------------------------------------------- */
const P = {};

/* The field dog: lies in its bed with its head up, front paws out,
   watching the door. */
P.dog = {
  name: "Field dog", coats: [["plain", "Plain"], ["patch", "Eye patch"], ["spots", "Spotted"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const bodyD = smooth([[9.5, 41.5], [10, 35], [14, 30.6], [21, 29.4], [28, 30], [33, 33], [35, 38], [34.6, 43.6], [22, 44], [11, 43.8]]);
    let back = INKG(mv(sleeping ? "wag-slow" : "wag", 10.5, 38.5, iline("M10.6,38.4C6.4,38.2 4.6,34.2 6.6,30.8", 2.6)));
    let body = ink(bodyD) + ink(ell(29.6, 42.4, 3.5, 1.8)) + ink(ell(38, 42.5, 3.5, 1.75)) + ink(smooth([[27, 28], [38.6, 28], [38, 35.4], [28, 36]]));
    let det = "";
    if (!sm) det += within(pline("M14.2,43.4C13.6,39.2 15.8,36 20,36.2", 0.6) + pline("M30.4,41.6V43M28.4,41.8V43.1M38.8,41.7V43.1M36.8,41.8V43.2", 0.45));
    if (o.coat === "spots") det += within(inside(bodyD, pap(ell(16, 34.4, 2.4, 1.7) + ell(22.8, 32.4, 1.7, 1.25) + ell(20, 39, 1.5, 1.15) + ell(27, 36.6, 1.3, 1))));
    body = INKG(mv("breathe", 22, 44, body + det));
    // the head: skull, two soft ears, a paper muzzle, the nose between and below the eyes
    const muzzle = ell(33, 28.4, 4.3, 3.1);
    let head = ink(ell(33, 23.4, 7.4, 6.6));
    const earL = smooth([[27, 18.6], [24.2, 19.6], [22.6, 24.6], [23.6, 29.4], [25.8, 29.2], [27.8, 24.4]]);
    const earR = smooth([[39, 18.6], [41.8, 19.6], [43.4, 24.6], [42.4, 29.4], [40.2, 29.2], [38.2, 24.4]]);
    head += ink(earL) + ink(earR);
    if (!sm) head += pline("M27.6,20.4C28.3,23 27.7,26.4 25.9,28.9M38.4,20.4C37.7,23 38.3,26.4 40.1,28.9", 0.55);
    else head += pline("M27.4,21C27.9,23.6 27.3,26.4 26,28.4M38.6,21C38.1,23.6 38.7,26.4 40,28.4", 0.7);
    if (o.coat === "patch") head += pap(smooth([[33.6, 21.4], [36, 20], [38.8, 21], [39.2, 23.8], [37.4, 26], [34.6, 25.6]]));
    head += pap(muzzle) + ink(ell(33, 27.1, 1.8, 1.25)) + (sm ? "" : pap(ell(32.4, 26.7, 0.48, 0.3)));
    if (!sm) head += iline("M33,28.2V29.3M30.9,29.3Q32,30.5 33,29.3Q34,30.5 35.1,29.3", 0.5);
    head += eye(29.9, 23.6, 1.2, st, { small: sm }) + (o.coat === "patch" ? eye(36.2, 23.6, 1.3, st, { small: sm, on: "paper" }) : eye(36.1, 23.6, 1.3, st, { small: sm }));
    const band = "M27.6,30.6Q33,34.2 38.4,30.6L38.6,32.6Q33,36.2 27.4,32.6Z";
    const col = o.collar ? collar(band, [33, 36.4, 1.6], o, "M27.5,31.6Q33,35.2 38.5,31.6L38.6,32.6Q33,36.2 27.4,32.6Z") : "";
    const pose = sleeping ? ` transform="translate(-1 5.6) rotate(-9 33 30)"` : st === "perk" ? ` transform="translate(0 -1.2)"` : "";
    return back + body + col + `<g${pose}>` + mv(st === "awake" ? "tilt" : "still", 33, 31, INKG(head)) + `</g>`;
  },
  top: [33, 15], home: "floor",
};

/* The camp cat: a loaf, paws tucked, tail around its front. */
P.cat = {
  name: "Camp cat", coats: [["plain", "Plain"], ["tuxedo", "Tuxedo"], ["tabby", "Tabby stripes"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const bodyD = smooth([[13, 43.6], [12.4, 37.4], [14.6, 32.6], [24, 30.8], [33.4, 32.6], [35.6, 37.4], [35, 43.6], [24, 44.2]]);
    let body = ink(bodyD);
    let det = "";
    if (o.coat === "tuxedo") det += within(inside(bodyD, pap(smooth([[20, 32], [28, 32], [29.6, 38], [27.6, 44.4], [20.4, 44.4], [18.4, 38]]))));
    if (o.coat === "tabby") det += within(inside(bodyD, pline("M14,36.6Q16.6,35.6 17.6,38.2M14.2,40.6Q16.8,39.6 17.8,42.2M34,36.6Q31.4,35.6 30.4,38.2M33.8,40.6Q31.2,39.6 30.2,42.2", sm ? 1 : 0.8)));
    // the tail around its front, a paper edge where it lies on the body
    const tailD = "M34.6,39.4C38.6,40.6 38.4,44.2 34,44.2H21.6";
    const tail = within(inside(bodyD, pline(tailD, 3.8))) + iline(tailD, 2.4);
    body = INKG(mv("breathe", 24, 44, body + det + mv(sleeping ? "still" : "flick", 34.6, 40, tail)));
    // the head with pointed ears
    let head = ink(smooth([[16.6, 26.6], [17.6, 21.4], [21, 19.2], [27, 19.2], [30.4, 21.4], [31.4, 26.6], [28.6, 31], [24, 32.2], [19.4, 31]]))
      + ink(poly([[17, 23], [17.4, 15.4], [23, 19.6]])) + ink(poly([[31, 23], [30.6, 15.4], [25, 19.6]]));
    if (!sm) head += pap(poly([[18.4, 21], [18.6, 17.6], [21.2, 19.6]]) + poly([[29.6, 21], [29.4, 17.6], [26.8, 19.6]]));
    if (o.coat === "tuxedo") head += pap(smooth([[24, 25.4], [26.6, 27.4], [27.2, 30.4], [24, 31.8], [20.8, 30.4], [21.4, 27.4]]));
    if (o.coat === "tabby" && !sm) head += pline("M22.6,19.6L23,21.6M24,19.4V21.8M25.4,19.6L25,21.6", 0.55);
    const nose = o.coat === "tuxedo" ? ink(poly([[22.9, 26.6], [25.1, 26.6], [24, 27.9]])) : pap(poly([[22.9, 26.6], [25.1, 26.6], [24, 27.9]]));
    head += nose;
    const ml = o.coat === "tuxedo" ? iline : pline;
    if (!sm) head += ml("M24,27.9V28.8M22.2,29Q23.1,29.8 24,28.8Q24.9,29.8 25.8,29", 0.45) + pline("M17.4,27.6L20.6,28M17.6,29.2L20.6,28.8M30.6,27.6L27.4,28M30.4,29.2L27.4,28.8", 0.35);
    head += eye(21.1, 24.6, 1.45, st, { small: sm, slit: true }) + eye(26.9, 24.6, 1.55, st, { small: sm, slit: true });
    const band = "M18.6,29.6Q24,33.6 29.4,29.6L29.8,31.4Q24,35.4 18.2,31.4Z";
    const col = o.collar ? collar(band, [24, 35.4, 1.5], o, "M18.4,30.5Q24,34.5 29.6,30.5L29.8,31.4Q24,35.4 18.2,31.4Z") : "";
    const pose = sleeping ? ` transform="translate(0 4.2) rotate(6 24 31)"` : st === "perk" ? ` transform="translate(0 -1.4)"` : "";
    return body + col + `<g${pose}>` + mv(st === "awake" ? "tilt" : "still", 24, 31, INKG(head)) + `</g>`;
  },
  top: [24, 14], home: "floor",
};

/* The parrot: stands on its perch with a paper beak. It says your last
   word back to you. */
P.parrot = {
  name: "Parrot", coats: [["plain", "Plain"], ["barred", "Barred wings"], ["crested", "Crested"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    let s = "";
    const bodyD = smooth([[17.2, 12.6], [22, 10.6], [26.8, 12.6], [28.4, 18.4], [26.6, 23.4], [22, 24.6], [17.4, 23.4], [15.8, 18.4]]);
    s += ink(poly([[20.6, 21.6], [16.8, 34.6], [19.4, 34.2], [20.8, 36], [23.8, 22.2]]));
    s += ink(bodyD);
    // the wing, folded, a paper edge where it lies on the body
    const wingD = smooth([[24.6, 14], [27.8, 16.4], [28, 21.4], [25.6, 25.6], [23.6, 21]]);
    s += ink(wingD) + within(pline("M24.4,14.4C23,17.6 23.2,21.6 25.4,25.4", sm ? 0.8 : 0.6));
    if (o.coat === "barred") s += within(inside(wingD, pline("M23.8,18.4L28.4,17.4M24,21.2L28.2,20.4M24.8,23.8L27.4,23.2", sm ? 1 : 0.7)));
    // feet gripping the perch (the perch's bar is at y 24.6)
    s += ink(ell(20, 24.6, 1.6, 1.1) + ell(24, 24.6, 1.6, 1.1));
    let head = "";
    if (o.coat === "crested") head += ink(poly([[19.6, 5], [17.8, -0.6], [21.2, 3.2], [21.6, -1.6], [23, 3.2], [25.2, 0.2], [24.6, 5]]));
    head += ink(ell(22, 8.4, 5.4, 5.2));
    if (o.coat === "barred") head += pap(smooth([[17.2, 9.6], [19.4, 7.4], [24.6, 7.4], [26.8, 9.6], [25, 12.6], [19, 12.6]]));
    const onF = o.coat === "barred" ? "paper" : "ink";
    head += eye(19.9, 8.2, 1.15, st, { small: sm, on: onF }) + eye(24.1, 8.2, 1.25, st, { small: sm, on: onF });
    // the beak: paper, hooked, below and between the eyes
    const beak = "M20.4,10.4C20.6,9.4 23.4,9.4 23.6,10.4C24,12.4 22.8,14.2 21.8,14.8C21.9,13.8 21.2,13.2 20.6,12.6C20.4,11.8 20.3,11 20.4,10.4Z";
    head += o.coat === "barred" ? ink(beak) : pap(beak);
    if (!sm) head += (o.coat === "barred" ? pline : iline)("M20.8,11.6Q22,12.2 23.4,11.4", 0.4);
    const pose = sleeping ? ` transform="rotate(-8 22 13)"` : "";
    const bird = INKG(s) + `<g${pose}>` + INKG(head) + `</g>`;
    return mv(sleeping ? "breathe" : st === "awake" ? "bob" : "still", 22, 24.6, bird);
  },
  top: [22, 0], home: "perch",
};

/* The tortoise: slow and steady. Its head pokes out, and back in. */
P.tortoise = {
  name: "Tortoise", coats: [["plain", "Plain"], ["star", "Star shell"], ["ringed", "Ringed shell"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const shellD = "M7,39.6C7,31.4 13.6,25.2 23,25.2C32.4,25.2 39,31.4 39,39.6Z";
    let s = ink(ell(11, 42, 2.8, 2.4) + ell(19, 42.6, 2.8, 2) + ell(28, 42.6, 2.8, 2) + ell(35.4, 42, 2.8, 2.4)) + ink(poly([[5.6, 38.8], [3, 40.6], [6.6, 40.8]]));
    s += ink(shellD) + ink(rect(6, 38.4, 34, 3.4, 1.6));
    let det = pline("M6.8,39.2H39.2", sm ? 0.9 : 0.6);
    if (!sm) {
      const scutes = "M15.4,39.2L17.6,33.4L23,31.4L28.4,33.4L30.6,39.2M17.6,33.4L12.6,30.6M28.4,33.4L33.4,30.6M23,31.4V25.6";
      det += pline(scutes, 0.55);
      if (o.coat === "star") det += pline("M23,28.4V34.6M20.6,31.4H25.4M11.8,35.6L13.4,32.8M34.2,35.6L32.6,32.8M19.8,37L21,34.8M26.2,37L25,34.8", 0.4);
      if (o.coat === "ringed") det += pline(ell(23, 35.2, 2.6, 1.6) + ell(12.6, 35.6, 1.7, 1.2) + ell(33.4, 35.6, 1.7, 1.2), 0.4);
    } else if (o.coat !== "plain") det += pline("M23,27V39.2", 0.9);
    s += within(inside(shellD + rect(6, 38.4, 34, 3.4, 1.6), det));
    // the head and neck, the face toward us; asleep, drawn in
    let head = ink(smooth([[35.2, 37.4], [38.6, 33.6], [42.4, 31.6], [45.2, 33.6], [45.2, 37.4], [42, 39.6], [37.6, 40.2]]));
    head += eye(41.6, 34.6, 0.85, st, { small: sm }) + eye(44.2, 34.6, 0.92, st, { small: sm });
    if (!sm) head += pline("M41.8,37.4Q43,38.2 44.4,37.2", 0.45);
    const pose = sleeping ? ` transform="translate(-4.6 1.6)"` : st === "perk" ? ` transform="translate(.6 -1)"` : "";
    return INKG(mv("poke", 38, 38, `<g${pose}>${head}</g>`)) + INKG(mv("breathe", 23, 42, s));
  },
  top: [26, 20], home: "floor",
};

/* The gecko: on the wall, seen from above, climbing. */
P.gecko = {
  name: "Gecko", coats: [["plain", "Plain"], ["spots", "Spotted"], ["banded", "Banded"]],
  draw(o) {
    const st = o.state, sm = o.small;
    const bodyD = smooth([[24, 13], [26.8, 16], [27.4, 22], [26.4, 29], [24, 31.6], [21.6, 29], [20.6, 22], [21.2, 16]]);
    const leg = (x0, y0, x1, y1, x2, y2) => iline(`M${x0},${y0}L${x1},${y1}L${x2},${y2}`, 2) + ink(ell(x2, y2, 1.4) + ell(x2 + (x2 > 24 ? 1.6 : -1.6), y2 - 1, 0.9) + ell(x2, y2 - 1.8, 0.9) + ell(x2 + (x2 > 24 ? 0.8 : -0.8), y2 + 1.4, 0.9));
    let s = mv("curl", 24, 31, iline("M24,30.4C24,36 27.6,38.4 30.6,40.4C33,42 32.6,44.6 30.2,44.4C28.8,44.2 28.6,42.8 29.6,42.2", 2.8));
    s += leg(21.4, 18, 17, 17, 15.4, 13.4) + leg(26.6, 18, 31, 17, 32.6, 13.4) + leg(21.6, 27, 17.4, 28.4, 15.6, 32.4) + leg(26.4, 27, 30.6, 28.4, 32.4, 32.4);
    s += ink(bodyD);
    let det = "";
    if (o.coat === "spots") det += pap(ell(24, 19.6, 1.2) + ell(22.6, 23.4, 0.9) + ell(25.4, 23.4, 0.9) + ell(24, 27, 1));
    if (o.coat === "banded") det += pline("M21.4,19.6Q24,21 26.6,19.6M21.2,24Q24,25.4 26.8,24M22,28.2Q24,29.4 26,28.2", sm ? 1.1 : 0.8);
    s += within(inside(bodyD, det));
    // the head: wide and flat, the two eyes at its sides, bulging
    let head = ink(smooth([[24, 5.4], [27.6, 7], [28.4, 10.6], [26.6, 14.2], [24, 15], [21.4, 14.2], [19.6, 10.6], [20.4, 7]]));
    head += ink(ell(20.6, 9.4, 2.2) + ell(27.4, 9.4, 2.3));
    head += eye(20.6, 9.4, 1.4, st, { small: sm, slit: true }) + eye(27.4, 9.4, 1.5, st, { small: sm, slit: true });
    if (!sm) head += pline("M22.4,13Q24,14 25.6,13", 0.45);
    return INKG(s + mv(st === "awake" ? "tilt" : "still", 24, 15, head));
  },
  top: [24, 4], home: "wall",
};

/* The small monkey: sits holding a banana, its tail a question mark. */
P.monkey = {
  name: "Small monkey", coats: [["plain", "Plain"], ["cap", "Dark cap"], ["ringtail", "Ringed tail"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const tailD = "M28.6,40C35.4,41 39.4,36 38.6,29.6C38,24.6 34.4,22.4 32,24";
    let s = mv(sleeping ? "still" : "swish", 28.6, 40, iline(tailD, 2.2) + (o.coat === "ringtail" && !sm ? pline("M36.6,38.6L38.6,36.6M38.6,33.6L40.4,33.6M38.6,29.6L40.4,28.6M36.6,25.4L38,23.6", 0.8) : ""));
    const bodyD = smooth([[18.4, 43.8], [17, 37.6], [18.6, 31.6], [24, 29.6], [29.4, 31.6], [31, 37.6], [29.6, 43.8], [24, 44.2]]);
    s += ink(bodyD) + ink(ell(18.6, 43, 3, 1.6) + ell(29.4, 43, 3, 1.6));
    // arms around the banana; the banana is an object, so it keeps its own yellow
    const banana = fl("M18.6,38.6C21,41.4 27.2,41.6 30,37.4C30.4,36.8 31.2,37 31,37.8C29.4,43 20.4,43.4 17.8,39.4C17.6,38.8 18.2,38.2 18.6,38.6Z", "#E8C33A") + fl("M18.6,38.6C21,41.4 27.2,41.6 30,37.4L30.4,38.6C27.6,42 21,42 18.2,39.4Z", "#C9A126") + fl(rect(30.2, 36.4, 1.2, 1.6, 0.4), "woodDark");
    const arms = ink(smooth([[17.6, 34], [19.8, 33.4], [22.2, 39.4], [20.6, 41.4], [18, 40]])) + ink(smooth([[30.4, 34], [28.2, 33.4], [25.8, 39.4], [27.4, 41.4], [30, 40]]));
    let head = ink(ell(15.6, 21.4, 3.2, 3.4) + ell(32.4, 21.4, 3.2, 3.4));
    if (!sm) head += pap(ell(15.8, 21.6, 1.7, 2) + ell(32.2, 21.6, 1.7, 2));
    head += ink(ell(24, 20.8, 8.6, 8.2));
    // a paper face: a heart, widest across the eyes
    const face = smooth([[24, 17.4], [27.4, 15.8], [30, 18], [29.6, 22.4], [27.4, 26.8], [24, 28.2], [20.6, 26.8], [18.4, 22.4], [18, 18], [20.6, 15.8]]);
    head += pap(face);
    if (o.coat === "cap") head += ink(smooth([[17.6, 16.6], [20, 12.8], [24, 12], [28, 12.8], [30.4, 16.6], [27.6, 16.4], [24, 17.6], [20.4, 16.4]]));
    head += eye(21.4, 20.6, 1.3, st, { small: sm, on: "paper" }) + eye(26.6, 20.6, 1.4, st, { small: sm, on: "paper" });
    head += ink(ell(23.3, 23.6, 0.45, 0.6) + ell(24.7, 23.6, 0.45, 0.6));
    if (!sm) head += iline(st === "perk" || st === "back" ? "M21.6,25.2Q24,27.4 26.4,25.2" : "M22,25.6Q24,26.6 26,25.6", 0.55);
    const pose = sleeping ? ` transform="translate(0 2.6) rotate(-10 24 28)"` : st === "perk" ? ` transform="translate(0 -1)"` : "";
    return INKG(s) + INKG(mv("breathe", 24, 44, ink(bodyD))) + banana + INKG(arms) + `<g${pose}>` + INKG(mv(st === "awake" ? "tilt" : "still", 24, 28, head)) + `</g>`;
  },
  top: [24, 10], home: "hammock",
};

/* The fruit bat: hangs under its box by day, wrapped in its wings,
   asleep; at night (the dark theme) it opens its wings and looks about.
   The board shows the day pose in light and the night pose in dark. */
P.bat = {
  name: "Fruit bat", coats: [["plain", "Plain"], ["collar", "Paper ruff"], ["spectacled", "Spectacled"]],
  draw(o) {
    const sm = o.small;
    const feet = iline("M21.6,4V7.6M26.4,4V7.6", 1.2);
    // day: wrapped, eyes shut
    const wrapD = smooth([[24, 6.4], [29.4, 9], [31, 17], [29.6, 25], [24, 28.4], [18.4, 25], [17, 17], [18.6, 9]]);
    const face = (st, y) => {
      let h = ink(poly([[18.8, y - 1.4], [17.6, y - 6.2], [21.6, y - 3.4]]) + poly([[29.2, y - 1.4], [30.4, y - 6.2], [26.4, y - 3.4]])) + ink(smooth([[24, y - 4.2], [28.6, y - 2.4], [29.2, y + 1.6], [26.4, y + 4.6], [24, y + 6], [21.6, y + 4.6], [18.8, y + 1.6], [19.4, y - 2.4]]));
      if (o.coat === "collar") h += pap(smooth([[19.2, y + 3.4], [24, y + 6.6], [28.8, y + 3.4], [28.4, y + 5.6], [24, y + 8.6], [19.6, y + 5.6]]));
      if (o.coat === "spectacled" && !sm) h += pline(ell(22, y, 1.9) + ell(26.2, y, 2), 0.5);
      h += eye(22, y, 1.2, st, { small: sm }) + eye(26.2, y, 1.3, st, { small: sm }) + pap(ell(24.1, y + 2.6, 0.7, 0.5));
      return h;
    };
    let day = feet + ink(wrapD) + (sm ? "" : within(inside(wrapD, pline("M24,7V27M19.6,10.6Q23,17 19.8,24.6M28.4,10.6Q25,17 28.2,24.6", 0.55)))) + face("asleep", 30.4);
    // night: wings half open, finger lines in paper, eyes open
    const wingL = "M22,9.6C17,8.4 11.4,10.4 9.4,15.4C11.2,14.8 12.6,15.4 13,17C14.6,15.8 16.4,16.4 16.8,18.2C18.4,17.4 20.2,18 21,19.6Z";
    const wingR = "M26,9.6C31,8.4 36.6,10.4 38.6,15.4C36.8,14.8 35.4,15.4 35,17C33.4,15.8 31.6,16.4 31.2,18.2C29.6,17.4 27.8,18 27,19.6Z";
    let night = feet + ink(wingL + wingR);
    if (!sm) night += pline("M21.2,10.6L13,17M21,12.4L16.8,18.2M26.8,10.6L35,17M27,12.4L31.2,18.2", 0.45);
    night += ink(smooth([[24, 6.4], [27.6, 9.4], [28, 17], [26.6, 24], [24, 26], [21.4, 24], [20, 17], [20.4, 9.4]])) + face(o.state === "asleep" ? "asleep" : o.state, 28.2);
    if (o.only === "day") return INKG(day);
    if (o.only === "night") return INKG(mv("sway", 24, 4, night));
    return `<g class="bat-day">${INKG(mv("sway", 24, 4, day))}</g><g class="bat-night">${INKG(mv("sway", 24, 4, night))}</g>`;
  },
  top: [24, 0], home: "box",
};

/* The fish: two of them, in the tank. Drawn here as one fish; the tank
   (homes.mjs) holds two. */
P.fish = {
  name: "Fish", coats: [["plain", "Plain"], ["striped", "Striped"], ["spotted", "Spotted"]],
  draw(o) {
    const st = o.state, sm = o.small, x = o.x ?? 24, y = o.y ?? 24, k = o.k ?? 1, flip = o.flip ? -1 : 1;
    const bodyD = "M-6,0C-4,-4.4 3,-4.6 5.4,0C3,4.6 -4,4.4 -6,0Z";
    let s = ink(bodyD) + ink("M4.4,0L9,-3.8C8.4,-1.4 8.4,1.4 9,3.8Z") + ink("M-1.6,-3.6L1.6,-6.4L2.6,-3.4Z");
    let det = "";
    if (o.coat === "striped") det += pline("M-1.4,-3.6V3.6M1.6,-3.2V3.2", sm ? 1 : 0.8);
    if (o.coat === "spotted") det += pap(ell(-0.6, -1.2, 0.8) + ell(1.8, 1, 0.7) + ell(-2.2, 1.6, 0.6));
    if (!sm) det += pline("M-2.8,-2.6Q-1.6,0 -2.8,2.6", 0.4);
    s += within(inside(bodyD, det)) + (st === "asleep" ? pline("M-5.2,-1.2Q-4.4,-0.2 -3.6,-1.2", 0.45) : pap(ell(-4.2, -1, sm ? 1 : 0.9)) + (sm ? "" : ink(ell(-4.3, -0.9, 0.5))));
    // the keyline's width, kept as drawn however large the fish is shown
    return INKG(`<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(-flip * k)} ${r2(k)})" stroke-width="${r2(2.4 / k)}">${s}</g>`);
  },
  top: [24, 8], home: "tank",
};

/* The owl (Revolutionary): earned by finishing every lesson. It sits on
   the books it read. */
P.owl = {
  name: "Owl", coats: [["plain", "Plain"], ["barred", "Barred"], ["tufted", "Long tufts"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const bodyD = smooth([[24, 9.6], [31, 12.6], [32.6, 21], [31, 29], [24, 32.2], [17, 29], [15.4, 21], [17, 12.6]]);
    let s = ink(bodyD) + ink(ell(20.6, 31.6, 2, 1.2) + ell(27.4, 31.6, 2, 1.2));
    const tufts = o.coat === "tufted" ? poly([[16.6, 14], [14.6, 5.4], [21, 11]]) + poly([[31.4, 14], [33.4, 5.4], [27, 11]]) : poly([[17.2, 13.4], [16.4, 8.4], [20.8, 11.2]]) + poly([[30.8, 13.4], [31.6, 8.4], [27.2, 11.2]]);
    s += ink(tufts);
    let det = sm ? "" : pline("M17.6,18.6C17,23 18.4,27.4 21.4,29.6M30.4,18.6C31,23 29.6,27.4 26.6,29.6", 0.55);
    if (o.coat === "barred") det += pline("M21,22.4L22.4,23.6L23.8,22.4M24.2,22.4L25.6,23.6L27,22.4M22.4,25.6L23.8,26.8L25.2,25.6", sm ? 0.9 : 0.6);
    else if (!sm) det += pline("M22.6,24L24,25.2L25.4,24M21.4,26.8L22.8,28L24.2,26.8M24,26.8L25.4,28L26.8,26.8", 0.45);
    s += within(inside(bodyD, det));
    // the face: two big rings of paper, the eyes in them, the beak between and below
    let face = pap(ell(20.6, 17.2, 3.6) + ell(27.4, 17.2, 3.8));
    if (sleeping) face += iline("M18,17.2Q20.6,19.2 23.2,17.2M24.6,17.2Q27.4,19.4 30.2,17.2", 0.7);
    else {
      const R = st === "perk" || sm ? 2.2 : 2;
      face += ink(ell(20.6, 17.4, R * 0.94) + ell(27.4, 17.4, R)) + (sm ? "" : pap(ell(20, 16.7, 0.62) + ell(26.8, 16.7, 0.66)));
    }
    face += ink(poly([[22.8, 19.6], [25.2, 19.6], [24, 23.2]]));
    if (st === "awake" && !sm) face = mv("blink-slow", 24, 17, face);
    return INKG(s + mv(st === "awake" ? "tilt-wide" : "still", 24, 20, face));
  },
  top: [24, 6], home: "books", foot: 32.8,
};

/* The panther cub (Revolutionary): earned with a personal best of 100
   wpm. Long and low, round ears, a long tail with a curl. */
P.panther = {
  name: "Panther cub", coats: [["plain", "Plain"], ["rosettes", "Faint rosettes"], ["chin", "Paper chin"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const bodyD = smooth([[7.6, 41.2], [8.6, 34.6], [14, 31], [22, 30.2], [29, 31.4], [33, 35], [34.4, 43.6], [20, 44], [9, 43.8]]);
    let s = mv(sleeping ? "still" : "flick", 8.4, 39, iline("M8.4,39C3.6,39.6 2,35 3.6,31.6C4.6,29.6 7,29.8 6.8,31.8", 2.4));
    let body = ink(bodyD) + ink(ell(28.6, 42.6, 3.6, 1.7) + ell(37.2, 42.8, 3.6, 1.6)) + ink(smooth([[27.2, 28], [38.8, 28], [38, 36], [28, 36.4]]));
    let det = "";
    if (o.coat === "rosettes" && !sm) det += within(inside(bodyD, pline(ell(14.6, 35.4, 1.6, 1.2) + ell(20.4, 33.8, 1.4, 1) + ell(18.4, 39, 1.3, 1) + ell(25.6, 36.2, 1.2, 0.9), 0.45)));
    if (!sm) det += within(pline("M12.6,43.4C12,39.4 14.4,36.2 18.4,36.4", 0.55) + pline("M29.4,41.8V43.2M27.4,41.9V43.2M38,41.9V43.3M36,42V43.3", 0.45));
    s += INKG(mv("breathe", 20, 44, body + det));
    let head = ink(ell(27.2, 18, 2.5, 2.3) + ell(38.8, 18, 2.5, 2.3)) + (sm ? "" : pap(ell(27.4, 18.4, 1.1, 1) + ell(38.6, 18.4, 1.1, 1)));
    head += ink(smooth([[33, 16.4], [38.6, 17.6], [41, 22.6], [39.4, 27.6], [33, 30.4], [26.6, 27.6], [25, 22.6], [27.4, 17.6]]));
    if (o.coat === "chin") head += pap(smooth([[30.6, 27.6], [33, 27], [35.4, 27.6], [34.6, 29.6], [33, 30.2], [31.4, 29.6]]));
    head += pap(poly([[31.5, 24.8], [34.5, 24.8], [33, 26.3]]));
    if (!sm) head += pline("M33,26.3V27.2M31.3,27.6Q32.2,28.3 33,27.2Q33.8,28.3 34.7,27.6M26.4,25.4L30,26.1M26.6,27.2L30,26.8M39.6,25.4L36,26.1M39.4,27.2L36,26.8", 0.4);
    head += eye(30.1, 23, 1.35, st, { small: sm, slit: true }) + eye(35.9, 23, 1.45, st, { small: sm, slit: true });
    const band = "M28,30Q33,33.6 38,30L38.4,31.8Q33,35.4 27.6,31.8Z";
    const col = o.collar ? collar(band, [33, 35.6, 1.5], o, "M27.8,31Q33,34.6 38.2,31L38.4,31.8Q33,35.4 27.6,31.8Z") : "";
    const pose = sleeping ? ` transform="translate(-1 6) rotate(-8 33 30)"` : st === "perk" ? ` transform="translate(0 -1.2)"` : "";
    return INKG(s) + col + `<g${pose}>` + INKG(mv(st === "awake" ? "tilt" : "still", 33, 30, head)) + `</g>`;
  },
  top: [33, 13], home: "floor",
};

/* The gorilla pup (Revolutionary): earned with a 100-day streak, and
   kept for good. It wears a small bandana in your color, the one thing
   on it that keeps its color. */
P.pup = {
  name: "Gorilla pup", coats: [["plain", "Plain"], ["tuft", "With a tuft"], ["ears", "Paper ears"]],
  draw(o) {
    const st = o.state, sm = o.small, sleeping = st === "asleep";
    const bodyD = smooth([[15.6, 43.8], [14.2, 37], [16.4, 30.6], [24, 28.6], [31.6, 30.6], [33.8, 37], [32.4, 43.8], [24, 44.4]]);
    let body = ink(bodyD) + ink(ell(17, 43, 3.4, 1.8) + ell(31, 43, 3.4, 1.8));
    // arms, knuckles down in front
    body += ink(smooth([[16.6, 31.4], [19.4, 31], [21, 40.6], [19.2, 43.8], [16.2, 42.6], [15.6, 36.6]])) + ink(smooth([[31.4, 31.4], [28.6, 31], [27, 40.6], [28.8, 43.8], [31.8, 42.6], [32.4, 36.6]]));
    if (!sm) body += within(pline("M19.6,32.6C20.8,36 21,39.6 19.8,43M28.4,32.6C27.2,36 27,39.6 28.2,43", 0.55));
    let head = ink(ell(15.4, 20.4, 2.4, 2.8) + ell(32.6, 20.4, 2.4, 2.8)) + (o.coat === "ears" ? pap(ell(15.2, 20.6, 1.2, 1.6) + ell(32.8, 20.6, 1.2, 1.6)) : "");
    head += ink(smooth([[24, 9.8], [30.4, 12], [33, 18.4], [31.6, 25.4], [24, 29.4], [16.4, 25.4], [15, 18.4], [17.6, 12]]));
    if (o.coat === "tuft") head += ink(poly([[21.6, 11], [22.6, 6.6], [24, 9.8], [25.6, 6], [26.4, 11]]));
    // the paper face under one brow: the eyes on one line, the nose between and below
    const face = smooth([[24, 17.6], [27.4, 16], [30.2, 18.2], [29.8, 23], [27.6, 26.8], [24, 28], [20.4, 26.8], [18.2, 23], [17.8, 18.2], [20.6, 16]]);
    head += pap(face);
    head += eye(21.5, 20.2, 1.15, st, { small: sm, on: "paper" }) + eye(26.5, 20.2, 1.25, st, { small: sm, on: "paper" });
    head += ink(smooth([[24, 21.8], [25.8, 22.6], [25.6, 24], [24, 24.4], [22.4, 24], [22.2, 22.6]]));
    if (!sm) head += pap(ell(23.3, 23.4, 0.4, 0.3) + ell(24.7, 23.4, 0.4, 0.3)) + iline(st === "perk" || st === "back" ? "M21.6,25.6Q24,27.6 26.4,25.6" : "M22.2,26.2Q24,26.9 25.8,26.2", 0.5);
    // the bandana: the band across the brow, the knot and tails at the side
    const t = o.band === "css" ? ["var(--cl)", "var(--cl)", "var(--cl-lo)"] : bandTones(bandHex(o.band || "teal"));
    const bandD = "M15.6,15.4C19,12.2 29,12.2 32.4,15.4L32.6,17.6C29,14.8 19,14.8 15.4,17.6Z";
    let bd = fl(bandD, t[1]) + (sm ? "" : fl("M15.5,16.6C19,13.8 29,13.8 32.5,16.6L32.6,17.6C29,14.8 19,14.8 15.4,17.6Z", t[2]));
    bd += fl(ell(32.8, 16.4, 1.6, 1.4), t[1]) + fl("M33.6,16.8L37.6,19.6L35.6,20.6Z", t[1]) + fl("M33.6,16.4L38,15.4L37,17.6Z", sm ? t[1] : t[2]);
    const pose = sleeping ? ` transform="translate(0 2.6) rotate(-9 24 28)"` : st === "perk" ? ` transform="translate(0 -1.2)"` : "";
    return INKG(mv("breathe", 24, 44, body)) + `<g${pose}>` + mv(st === "awake" ? "tilt" : "still", 24, 28, INKG(head) + bd) + `</g>`;
  },
  top: [24, 6], home: "floor",
};

export const PETS = P;
/* The catalog: what each pet is, its grade and price or how it is had, its
   personality in a line, and where it lives in the room. */
export const CATALOG = [
  { id: "dog", grade: "standard", line: "Lies by the door and lifts its head when you come in.", lives: "Its bed, in the pet's place on the floor" },
  { id: "cat", grade: "standard", line: "Sleeps through anything, except a new best.", lives: "Its bed, in the pet's place on the floor" },
  { id: "tortoise", grade: "standard", line: "Slow and steady. It cheers accuracy, not speed.", lives: "Its bed, in the pet's place on the floor" },
  { id: "gecko", grade: "standard", line: "Holds on to the wall and climbs a little higher each lesson you finish.", lives: "The wall, under the window" },
  { id: "fish", grade: "standard", line: "Two fish who swim faster while you type.", lives: "The desk, in a tank" },
  { id: "monkey", grade: "rare", line: "Swings in its hammock and never shares the banana.", lives: "A hammock, along the top" },
  { id: "bat", grade: "rare", line: "Asleep all day, up all night. Switch to the dark theme and it wakes.", lives: "Under its box, below the high place over the window" },
  { id: "parrot", grade: "unique", line: "Says your last word back to you, in a whisper only you can hear.", lives: "Its perch, in the pet's place on the floor" },
  { id: "owl", grade: "revolutionary", how: "Earned by finishing every lesson in the course", line: "Read every lesson with you, and sits on the books to prove it.", lives: "On its books, on the high place over the window" },
  { id: "panther", grade: "revolutionary", how: "Earned with a personal best of 100 wpm", line: "The fastest thing in camp, and it knows it.", lives: "Its bed, in the pet's place on the floor" },
  { id: "pup", grade: "revolutionary", how: "Earned with a 100-day streak, and kept for good", line: "A gorilla of your own, in a bandana of your color.", lives: "Its bed, in the pet's place on the floor" },
];
export function pet(id, o = {}) {
  const p = P[id];
  return p.draw({ coat: p.coats[0][0], state: "awake", ...o });
}
