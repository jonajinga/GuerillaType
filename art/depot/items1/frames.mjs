/* Frames (phase 2): a ring from r 88 to r 104 around the picture, in
   the mark's 512 units. Each is a made thing with the standard's light:
   the ring is a tube lit from the top left (its shadow on the inner top
   left and the outer bottom right), an edge line where it meets the
   ground, a paper halo where it meets the fur. */

import { Draw, f, pol, C, RING, annulus, ringSeg, arcD, rr, poly, blob, starD, T, shape, rng, uid, wear, wearOn } from "./kit.mjs";
import { keycap, screw, leaf, leafD, spool, spark } from "../../parts/gear.mjs";
import { taper } from "../../parts/stroke.mjs";
import { patternDefs } from "./bands.mjs";

const RINGD = annulus();
const tube = (D, mat, o = {}) => D.part(RINGD, mat, { lo: [2.2, 2.6], hi: [1.6, 1.8], haloK: 1, ...o });
const clipRing = (body) => { const id = uid("r"); return `<clipPath id="${id}"><path d="${RINGD}" fill-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };

/* Contour lines: a map's paper ring, three hills on it, a river across. */
function contour(L) {
  const D = new Draw(L); tube(D, "kraft");
  let lines = "";
  const r = rng(11);
  for (const [a, n] of [[-62, 5], [58, 4], [120, 3], [188, 5]]) {
    const [hx, hy] = pol(C.cx, C.cy, RING.mid + 1, a);
    for (let k = 1; k <= (L === 0 ? 0 : L === 1 ? 2 : Math.min(4, n)); k++) {
      const pts = Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * 2 * Math.PI, rr0 = k * (L === 1 ? 5.8 : 4.2) * (1 + 0.18 * Math.sin(3 * t + k) + 0.06 * (r() - 0.5)); return [hx + rr0 * 1.25 * Math.cos(t), hy + rr0 * Math.sin(t)]; });
      // at the card size (L1) two bold rings a hill, so the map still reads at 112 px
      lines += `<path d="${blob(pts)}" fill="none" stroke="@leather${k % 3 === 0 || L === 1 ? ".lo" : ""}" stroke-width="${L === 1 ? 2.8 : k % 3 === 0 ? 1.6 : 1.2}"/>`;
    }
  }
  const [x0, y0] = pol(C.cx, C.cy, 110, 128), [x1, y1] = pol(C.cx, C.cy, 82, 112);
  lines += `<path d="M${f(x0)},${f(y0)} C${f(x0 + 10)},${f(y0 - 4)} ${f(x1 - 6)},${f(y1 + 8)} ${f(x1)},${f(y1)}" fill="none" stroke="@denim" stroke-width="${L === 0 ? 5 : 3.2}" stroke-linecap="round"/>`;
  if (L >= 1) lines += `<path d="M${f(x0)},${f(y0)} C${f(x0 + 10)},${f(y0 - 4)} ${f(x1 - 6)},${f(y1 + 8)} ${f(x1)},${f(y1)}" fill="none" stroke="@denim.hi" stroke-width="1" stroke-linecap="round" transform="translate(-0.6 -0.6)"/>`;
  D.add(clipRing(lines));
  return D.out();
}

/* The typewriter ribbon: black over red, a twist at four places, and
   its two spools at the foot. */
function ribbon(L) {
  const D = new Draw(L);
  D.part(RINGD, "ribbonBlack", { lo: [2, 2.4], hi: [1.4, 1.6] });
  let s = shape(annulus(RING.r0, RING.mid), T("ribbonRed"), { lo: [1.6, 2], tier: L === 0 ? 0 : 1, attr: ' fill-rule="evenodd"' });
  for (const a of [-120, -30, 60, 210]) {
    const o = (x) => pol(C.cx, C.cy, RING.r1, a + x), m = (x) => pol(C.cx, C.cy, RING.mid, a + x), i = (x) => pol(C.cx, C.cy, RING.r0, a + x);
    s += `<path d="${poly([o(-4), o(4), m(4), i(-4)])}" fill="@ribbonRed"/><path d="${poly([m(-4), i(-4), i(4), m(4)])}" fill="@ribbonBlack"/>`;
    if (L >= 1) s += `<path d="M${o(-4).map(f)} L${i(4).map(f)}" stroke="@ribbonBlack.hi" stroke-width="1.2"/>`;
  }
  D.add(clipRing(s));
  if (L >= 1) { const [a, b] = pol(C.cx, C.cy, RING.mid, 132), [c, d] = pol(C.cx, C.cy, RING.mid, 48); D.add(`<circle cx="${f(a)}" cy="${f(b)}" r="17" fill="@paper"/><circle cx="${f(c)}" cy="${f(d)}" r="17" fill="@paper"/>` + spool(a, b, 14, L) + spool(c, d, 14, L)); }
  return D.out();
}

/* A ring of keycaps on a steel plate; the G in signal red at the top. */
function keys(L) {
  const D = new Draw(L); tube(D, "iron");
  const word = "GUERILLATYPE";
  let s = "";
  const n = 20;
  for (let k = 0; k < n; k++) {
    const a = -90 + k * (360 / n), [x, y] = pol(C.cx, C.cy, RING.mid, a);
    const accent = k === 0, mod = k % 7 === 4;
    const o = { rot: 0, mat: accent ? "signal" : mod ? "khaki" : "cream", legendMat: accent ? "cream" : "ribbonBlack", text: L >= 2 && k < word.length ? word[k] : "" };
    D.compound(`cap${o.mat}${o.text}`, `translate(${f(x)} ${f(y)})`, (P) => keycap(P, 0, 0, 13.4, o));
  }
  return D.out();
}

/* A laurel in brass: two branches from a red tie at the foot, open at the top. */
function laurel(L) {
  const D = new Draw(L, { halo: 7 });
  const id = uid("lg");
  let s = "";
  const leaves = [];
  for (const side of [-1, 1]) {
    // the stem: from the foot round to near the top
    const a0 = 90 - side * 12, a1 = side < 0 ? 262 : -82;
    const stem = [];
    for (let k = 0; k <= 6; k++) stem.push(pol(C.cx, C.cy, RING.mid, a0 + (a1 - a0) * (k / 6)));
    D.part(taper(stem, [3.2, 3, 2.8, 2.4, 2, 1.6, 1.2]), "brass", { lo: [0.5, 0.6] });
    const steps = L === 0 ? 6 : 10;
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5) / steps, a = a0 + (a1 - a0) * t, len = 21 - 7 * t, w = 7.4 - 2.4 * t;
      for (const out of [1, -1]) {
        const [x, y] = pol(C.cx, C.cy, RING.mid + out * 1.5, a);
        // a leaf grows along its branch toward the top, leaning out of or into the ring
        const ar = a * Math.PI / 180, tx = side > 0 ? Math.sin(ar) : -Math.sin(ar), ty = side > 0 ? -Math.cos(ar) : Math.cos(ar);
        const dx = tx + out * 0.75 * Math.cos(ar), dy = ty + out * 0.75 * Math.sin(ar);
        const rot = Math.atan2(dx, -dy) * 180 / Math.PI;
        leaves.push([x, y, len, w, rot, out]);
      }
    }
  }
  // one leaf, kept once, placed at each point and scaled to its length
  // one leaf kept once in two cuts: the half that faces away from the light
  // (down and right) in the shadow tone; each leaf takes the cut its turn needs
  for (const [x, y, len, , rot, out] of leaves) {
    const k = Math.round(len / 20 * 4) / 4, right = Math.cos(rot * Math.PI / 180) + Math.sin(rot * Math.PI / 180) > 0;
    const half = right ? "M0,0 C6.3,-4 5.6,-14.4 0,-20 Z" : "M0,0 C-6.3,-4 -5.6,-14.4 0,-20 Z";
    D.part(leafD(20, 7), "brass", { tr: `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(k)})`, local: true, halo: out < 0, haloK: 1 / k, lineK: 1 / k, own: true,
      inner: (L >= 1 ? `<path d="${half}" fill="@brass.lo"/>` : "") + (L >= 2 ? `<path d="M0,-2 L0,-15.6" fill="none" stroke="@brass.hi" stroke-width=".9" stroke-linecap="round"/>` : "") });
  }
  // the tie at the foot
  const [bx, by] = pol(C.cx, C.cy, RING.mid, 90);
  D.part(blob([[bx - 13, by - 6], [bx - 2, by - 2], [bx + 2, by - 2], [bx + 13, by - 6], [bx + 11, by + 6], [bx + 2, by + 3], [bx - 2, by + 3], [bx - 11, by + 6]]), "ribbonRed", { lo: [1.4, 1.8], hi: [1, 1] });
  D.part(poly([[bx - 3, by + 2], [bx - 9, by + 20], [bx - 4, by + 17], [bx - 1, by + 22], [bx + 1, by + 3]]), "ribbonRed", { lo: [1, 1.2] });
  D.part(poly([[bx + 3, by + 2], [bx + 10, by + 19], [bx + 5, by + 16.5], [bx + 2, by + 21], [bx - 1, by + 3]]), "ribbonRed", { lo: [1, 1.2] });
  D.part(rr(bx - 4, by - 5, 8, 9, 2.5), "ribbonRed", { lo: [1, 1.2], hi: [0.8, 0.8] });
  return s + D.out();
}

/* The signal flare frame (Revolutionary: a 100-day streak): a flare's
   burning trail runs the ring and ends in its head at the top right,
   throwing sparks past the edge. */
function flareFrame(L) {
  const D = new Draw(L);
  const head = -52, span = 318;
  const pts = [], ws = [];
  for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(pol(C.cx, C.cy, RING.mid, head - span * t)); ws.push(16 - 11 * t ** 1.2); }
  D.part(taper(pts, ws), "signal", { lo: [1.6, 2], hi: [1.2, 1.2] });
  D.add(`<path d="${taper(pts.slice(0, 8), ws.slice(0, 8).map((w) => w * 0.48))}" fill="@ember"/>`);
  if (L >= 1) D.add(`<path d="${taper(pts.slice(0, 5), ws.slice(0, 5).map((w) => w * 0.18))}" fill="@flame"/>`);
  // the burnt-out end: the trail breaks into embers
  if (L >= 1) for (const [t0, t1] of [[0.9, 0.94], [0.955, 0.975], [0.987, 0.997]]) {
    const q = []; for (let k = 0; k <= 4; k++) q.push(pol(C.cx, C.cy, RING.mid, head - span * (t0 + (t1 - t0) * k / 4)));
    D.part(taper(q, 3.2), "ember", { lo: [0.6, 0.6], lineOf: "signal", haloK: 0.6 });
  }
  // the head: a ball of light, its plume thrown back along the trail, sparks ahead of it
  const [hx, hy] = pol(C.cx, C.cy, RING.mid, head);
  const dir = head + 90 + 180; // the way the head travels is clockwise; the plume streams behind
  D.part(`M${f(hx - 15)},${f(hy)} a15,15 0 1 0 30,0 a15,15 0 1 0 -30,0 Z`, "signal", { lo: [2, 2], hi: [1.4, 1.4] });
  D.part(`M0,0 C-11,-4 -14,-20 -4,-34 C-2,-24 6,-22 9,-14 C12,-8 8,0 0,0 Z`, "ember", { tr: `translate(${f(hx)} ${f(hy)}) rotate(${f(dir - 90 + 180)})`, lo: [1.2, 1.2] });
  D.add(`<circle cx="${f(hx)}" cy="${f(hy)}" r="10" fill="@ember"/><circle cx="${f(hx - 1)}" cy="${f(hy - 1)}" r="6.6" fill="@flame"/>`);
  if (L >= 1) D.add(`<circle cx="${f(hx - 1.6)}" cy="${f(hy - 1.6)}" r="3.4" fill="@cream"/>`);
  if (L >= 1) for (const [a, r, s] of [[-125, 30, 3.6], [-80, 33, 3.2], [-35, 30, 3.4], [-100, 44, 2.4]]) { const [x, y] = pol(hx, hy, r, a); D.add(spark(x, y, s * 1.5, "flame")); }
  return D.out();
}

/* Laurel, variant B: a closed wreath, every leaf turned the same way
   round it, a red ribbon wound over it at eight places. */
function laurelB(L) {
  const D = new Draw(L);
  D.part(annulus(RING.mid - 1.6, RING.mid + 1.6), "brass", { lo: [0.6, 0.6], halo: false });
  const n = L === 0 ? 16 : 28;
  for (let i = 0; i < n; i++) for (const out of [1, -1]) {
    const a = i * (360 / n) + (out > 0 ? 0 : 360 / n / 2), ar = a * Math.PI / 180;
    const [x, y] = pol(C.cx, C.cy, RING.mid + out * 1.4, a), tx = -Math.sin(ar), ty = Math.cos(ar);
    const rot = Math.atan2(tx + out * 0.8 * Math.cos(ar), -(ty + out * 0.8 * Math.sin(ar))) * 180 / Math.PI;
    const right = Math.cos(rot * Math.PI / 180) + Math.sin(rot * Math.PI / 180) > 0;
    D.part(leafD(20, 7), "brass", { tr: `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(.8)`, local: true, halo: out < 0, haloK: 1.25, lineK: 1.25, own: true,
      inner: L >= 1 ? `<path d="${right ? "M0,0 C6.3,-4 5.6,-14.4 0,-20 Z" : "M0,0 C-6.3,-4 -5.6,-14.4 0,-20 Z"}" fill="@brass.lo"/>` : "" });
  }
  for (let k = 0; k < 8; k++) {
    const a = 22.5 + k * 45, P = (r, da) => pol(C.cx, C.cy, r, a + da);
    D.part(poly([P(RING.r1 + 3, -5), P(RING.r1 + 3, 1), P(RING.r0 - 3, 5), P(RING.r0 - 3, -1)]), "ribbonRed", { lo: [0.8, 1], hi: [0.6, 0.6] });
  }
  return D.out();
}
/* The signal flare frame, variant B: a ring of the flare's smoke, and the
   flare bursting at its top, throwing sparks out past the ring. */
function flareB(L) {
  const D = new Draw(L);
  const r = rng(13);
  for (let k = 0; k < (L === 0 ? 14 : 22); k++) { const a = -70 + k * (320 / (L === 0 ? 14 : 22)), rad = 10 + r() * 4 + (k % 2 ? 0 : 2), [x, y] = pol(C.cx, C.cy, RING.mid + (k % 2 ? 2 : -2), a); D.disc(x, y, rad, "smokeWhite", { lo: [rad * 0.24, rad * 0.26], lineOf: "khaki", haloK: 0.8 }); }
  const [hx, hy] = pol(C.cx, C.cy, RING.mid, -90);
  D.part(starD(hx, hy, 28, 0.34, 10, -90), "signal", { lo: [1.6, 1.6], hi: [1, 1] });
  D.part(starD(hx, hy, 17, 0.42, 10, -72), "ember", { lineOf: "signal", halo: false });
  D.add(`<circle cx="${f(hx)}" cy="${f(hy)}" r="7" fill="@flame"/>`);
  if (L >= 1) D.add(`<circle cx="${f(hx - 1.4)}" cy="${f(hy - 1.4)}" r="3.4" fill="@cream"/>`);
  if (L >= 1) for (const [a, rr0, sz] of [[-160, 36, 3.2], [-120, 40, 3.6], [-60, 40, 3.6], [-20, 36, 3.2], [-90, 46, 2.6]]) { const [x, y] = pol(hx, hy, rr0, a); D.add(spark(x, y, sz * 1.5, "flame")); }
  return D.out();
}

/* ---- today's four, redrawn ---- */
function rope(L) {
  const D = new Draw(L); tube(D, "rope");
  let s = "";
  const n = L === 0 ? 22 : 40, da = 360 / n, P = (r, x) => pol(C.cx, C.cy, r, x * da);
  let st = `<path d="${poly([P(RING.r0 - 1, 0), P(RING.r1 + 1, 1.5), P(RING.r1 + 1, 2.5), P(RING.r0 - 1, 1)])}" fill="@rope"/>`;
  if (L >= 1) st += `<path d="${poly([P(RING.mid, 1.25), P(RING.r1 + 1, 2), P(RING.r1 + 1, 2.5), P(RING.r0 - 1, 1), P(RING.r0 - 1, 0.6)])}" fill="@rope.lo"/>`;
  if (L >= 2) st += `<path d="M${P(RING.r0 + 2.5, 0.25).map(f)} L${P(RING.mid + 1, 1).map(f)}" stroke="@rope.hi" stroke-width="1.8" stroke-linecap="round"/>`;
  st += `<path d="M${P(RING.r0 - 1, 1).map(f)} L${P(RING.r1 + 1, 2.5).map(f)}" stroke="@rope.ln" stroke-width="${L === 0 ? 1.6 : 0.9}"/>`;
  const sid = D.once("strand", (id) => `<g id="${id}">${st}</g>`);
  for (let k = 0; k < n; k++) s += `<use href="#${sid}" transform="rotate(${f(k * da)} ${C.cx} ${C.cy})"/>`;
  D.add(clipRing(s));
  return D.out();
}
function bamboo(L) {
  const D = new Draw(L);
  const n = 7, step = 360 / n;
  // one culm and one node, kept once and turned round the ring; the tube's
  // light is laid over them once, so it stays top left on every culm
  const tr = (k) => `rotate(${f(k * step)} ${C.cx} ${C.cy})`;
  for (let k = 0; k < n; k++) D.part(ringSeg(-90 + 1.6, -90 + step - 1.6, RING.r0 + 1, RING.r1 - 1), "bamboo", { tr: tr(k) });
  for (let k = 0; k < n; k++) D.part(ringSeg(-90 - 1.9, -90 + 1.9, RING.r0 - 1.4, RING.r1 + 1.4), "bamboo", { tr: tr(k) });
  const lit = (dx, dy, fill) => { const id = uid("bm"); return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-100" width="700" height="500"><path d="${annulus(RING.r0 - 2, RING.r1 + 2)}" fill="#fff"/><path d="${annulus(RING.r0 - 2, RING.r1 + 2)}" fill="#000" transform="translate(${dx} ${dy})"/></mask><path d="${annulus(RING.r0 - 2, RING.r1 + 2)}" fill="${fill}" mask="url(#${id})"/>`; };
  const cid = uid("bc");
  D.add(`<clipPath id="${cid}"><path d="${annulus(RING.r0 + 1, RING.r1 - 1)}"/></clipPath><g clip-path="url(#${cid})">${lit(-3.4, -3.8, "@bamboo.lo")}${L >= 1 ? lit(2.4, 2.4, "@bamboo.hi") : ""}</g>`);
  if (L >= 1) for (const a of [-140, 25]) { const [x, y] = pol(C.cx, C.cy, RING.r1 - 1, a); D.add(leaf(x, y, 22, 6, a + 70, "leaf", L) + leaf(x, y, 18, 5, a + 115, "leaf", L)); }
  return D.out();
}
function brass(L) {
  const D = new Draw(L);
  const id = uid("bg");
  D.part(RINGD, ["@brass.hi", `url(#${id})`, "@brass.lo"], { lineOf: "brass", lo: [1.8, 2.2], hi: [1.4, 1.4] });
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="@brass.hi"/><stop offset=".5" stop-color="@brass"/><stop offset="1" stop-color="@brass.lo"/></linearGradient></defs>`;
  if (L >= 1) D.stroke(`M${C.cx - RING.mid},${C.cy} a${RING.mid},${RING.mid} 0 1 0 ${2 * RING.mid},0 a${RING.mid},${RING.mid} 0 1 0 ${-2 * RING.mid},0`, "@brass.lo", 0.9);
  for (const a of [-135, -45, 45, 135]) { const [x, y] = pol(C.cx, C.cy, RING.mid, a); D.add(screw(x, y, 4.6, "brass", L, a + 60)); }
  return s + D.out();
}
function woodland(L) {
  const D = new Draw(L);
  const id = uid("wf");
  D.part(RINGD, L === 0 ? "woodA" : ["@woodA.hi", `url(#${id}b)`, `url(#${id}l)`], { lineOf: "woodB", lo: [2, 2.4] });
  let s = L === 0 ? "" : `<defs>${patternDefs("woodland", id, L, 0.7)}</defs>`;
  if (L >= 1) { let w = ""; for (let k = 0; k < 18; k++) { const a = k * 20; w += `<path d="M${pol(C.cx, C.cy, RING.r0, a).map(f)} L${pol(C.cx, C.cy, RING.r1, a + 9).map(f)}" stroke="@woodB.lo" stroke-width="1.1"/>`; } D.add(clipRing(w)); }
  return s + D.out();
}

/* ---- 16 and 32 px (art/STANDARD.md, section 4): the same ring with the
   detail taken away. At 32 the ring keeps one shadow and the feature that
   names it; at 16 its color and that feature, flat. A ring that thin
   would melt into the page, so its outer pixel is its own edge tone. ---- */
const TINY = {
  contour: ["kraft", (L, r0, r1) => { const [x0, y0] = pol(C.cx, C.cy, 116, 128), [x1, y1] = pol(C.cx, C.cy, 80, 110); return `<path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}" stroke="@denim" stroke-width="${L === -1 ? 7 : 12}"/>`; }],
  ribbon: ["ribbonBlack", (L, r0, r1) => `<path d="${annulus(r0, (r0 + r1) / 2)}" fill="@ribbonRed" fill-rule="evenodd"/>`],
  keys: ["iron", (L, r0, r1) => { let k = ""; const n = L === -1 ? 10 : 8; for (let i = 0; i < n; i++) { const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, -90 + i * 360 / n), w = (r1 - r0) * 0.8; k += `<path d="${rr(x - w / 2, y - w / 2, w, w, w * 0.2)}" fill="@${i ? "cream" : "signal"}"/>`; } return k; }],
  laurel: ["brass", (L, r0, r1) => { let k = ""; if (L === -1) for (let i = 1; i < 12; i++) { const [x, y] = pol(C.cx, C.cy, r1, 90 + i * 30); k += `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="@brass"/>`; } const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, 90); return k + `<circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 13 : 18}" fill="@ribbonRed"/>`; }],
  flare: ["signal", (L, r0, r1) => { const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, -52); return `<circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 17 : 24}" fill="@signal.ln"/><circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 12 : 17}" fill="@flame"/>`; }],
  rope: ["rope", (L, r0, r1) => { if (L === -2) return ""; let k = ""; for (let i = 0; i < 14; i++) { const a = i * 360 / 14; k += `<path d="M${pol(C.cx, C.cy, r0, a).map(f)} L${pol(C.cx, C.cy, r1, a + 9).map(f)}" stroke="@rope.lo" stroke-width="5"/>`; } return k; }],
  bamboo: ["bamboo", (L, r0, r1) => { let k = ""; for (let i = 0; i < 7; i++) { const a = -90 + i * 360 / 7; k += `<path d="M${pol(C.cx, C.cy, r0 - 4, a).map(f)} L${pol(C.cx, C.cy, r1 + 4, a).map(f)}" stroke="@bamboo.ln" stroke-width="${L === -1 ? 6 : 10}"/>`; } return k; }],
  brass: ["brass", () => ""],
  "laurel-b": ["brass", (L, r0, r1) => { let k = ""; for (let i = 0; i < 8; i++) { const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, 22.5 + i * 45); k += `<circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 6 : 9}" fill="@ribbonRed"/>`; } return k; }],
  "flare-b": ["smokeWhite", (L, r0, r1) => { const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, -90); return `<circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 17 : 24}" fill="@signal"/><circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 10 : 14}" fill="@flame"/>`; }],
  woodland: ["woodA", (L, r0, r1) => { let k = ""; const n = L === -1 ? 9 : 6; for (let i = 0; i < n; i++) { const [x, y] = pol(C.cx, C.cy, (r0 + r1) / 2, i * 360 / n + 10); k += `<circle cx="${f(x)}" cy="${f(y)}" r="${L === -1 ? 7 : 10}" fill="@woodB"/>`; } return k; }],
};
export function tinyFrame(key, L) {
  const [mat, feat] = TINY[key], px = 268 / (L === -1 ? 32 : 16), r0 = L === -1 ? 88 : 84, r1 = 104;
  const id = uid("tf");
  return `<path d="${annulus(r1, r1 + px)}" fill="@${mat}.ln" fill-rule="evenodd"/>`
    + (L === -1 ? shape(annulus(r0, r1), T(mat), { lo: [3.4, 3.4], tier: 1, attr: ' fill-rule="evenodd"' }) : `<path d="${annulus(r0, r1)}" fill="@${mat}" fill-rule="evenodd"/>`)
    + `<clipPath id="${id}"><path d="${annulus(r0, r1 + px)}" fill-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${feat(L, r0, r1)}</g>`;
}

const F = [
  ["contour", "Contour lines frame", "standard", contour], ["ribbon", "Typewriter ribbon frame", "rare", ribbon],
  ["keys", "Key cap frame", "rare", keys], ["laurel", "Laurel frame", "unique", laurel], ["flare", "Signal flare frame", "revolutionary", flareFrame], ["laurel-b", "Laurel frame, variant B", "unique", laurelB], ["flare-b", "Signal flare frame, variant B", "revolutionary", flareB],
  ["rope", "Rope frame", "standard", rope, true], ["bamboo", "Bamboo frame", "rare", bamboo, true], ["brass", "Brass frame", "unique", brass, true], ["woodland", "Woodland camouflage frame", "rare", woodland, true],
];
export const ITEMS = F.map(([k, name, tier, draw, redraw]) => ({
  id: `frame-${k}`, file: `frame-${k}`, name, tier, family: "frame", today: redraw ? { frame: k } : null,
  worn: (L, th, who, size, headRef) => wearOn({ L, th, who, size, headRef, frame: L < 0 ? tinyFrame(k, L) : draw(L) }), piece: (L) => (L < 0 ? tinyFrame(k, L) : draw(L)), tiny: true,
}));
