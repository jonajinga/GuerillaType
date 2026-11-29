/* Personal best effects (phase 2): what plays over the result card when
   you beat your best. The card's words are the site's own, in ink; the
   effect plays to their right, 240 by 148. Flat shapes in three tones, an
   edge line drawn for the theme, no blur, no glow by opacity: light is
   shown by shapes in a lighter tone.

   Motion (second pass, art/STANDARD.md, section 7): each effect is made
   of a few groups, each drawn whole and given a loop (kit.mjs, anim) that
   passes through the drawn pose; the drawing as it stands is the still
   frame, and with reduced motion only it shows. */

import { Draw, f, rr, poly, blob, starD, pol, rng, uid, T, shape, anim } from "./kit.mjs";
import { coin, spark, keycap, leafD, flame, flameD } from "../../parts/gear.mjs";
import { taper } from "../../parts/stroke.mjs";
import { legend } from "../../parts/legends.mjs";
import { heartD } from "./bands.mjs";

const SANS = `font-family="Inter, system-ui, sans-serif"`;
const words = () => `<text ${SANS} x="16" y="40" font-size="12" fill="@ink">New personal best</text><text ${SANS} x="16" y="72" font-size="30" font-weight="650" fill="@ink">82 <tspan font-size="14" font-weight="500">wpm</tspan></text>`;
const card = (body, w = 240) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="${w}" height="${f(w * 148 / 240)}" aria-hidden="true">${words()}${body}</svg>`;
const circle = (x, y, r) => `M${f(x - r)},${f(y)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
/* A group drawn whole, then set moving. */
/* The groups of one effect share one set of defs (SH), written once. */
let SH = null;
const G = (L, kind, o, build) => { const D = new Draw(L, { halo: 0, line: 1.8 }); if (SH) D.share(SH); build(D); const body = SH ? D.outBody() : D.out(); return kind ? anim(kind, body, o) : body; };
const shared = (fn) => (L) => { SH = { defs: [], cache: new Map() }; const body = fn(L); const defs = SH.defs.join(""); SH = null; return (defs ? `<defs>${defs}</defs>` : "") + body; };
/* Many small shapes of one material as one shape (one edge, one shading). */
const many = (D, list, mat, o = {}) => list.length && D.part(list.join(" "), mat, o);
const rotRect = (x, y, w, h, a) => { const c = Math.cos(a), s = Math.sin(a), p = (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c]; return poly([p(-w / 2, -h / 2), p(w / 2, -h / 2), p(w / 2, h / 2), p(-w / 2, h / 2)]); };

function planes(L) {
  const trails = G(L, "shimmer", { dur: 4 }, (D) => { if (L >= 1) for (const d of ["M118,104 C140,96 160,70 176,64", "M140,122 C170,110 190,96 214,88", "M150,40 C170,36 186,24 204,14"]) D.add(`<path d="${d}" fill="none" stroke="@khaki.lo" stroke-width="1.2" stroke-dasharray="3 4" stroke-linecap="round"/>`); });
  const plane = (x, y, s, r, k) => G(L, "glide", { dur: 4.2, delay: k * 1.4 }, (D) => {
    const tr = `translate(${x} ${y}) rotate(${r}) scale(${s})`;
    D.part("M0,0 L-30,-10 L-22,0 L-30,10 Z", "cream", { tr, lo: [1.2, 1.2], lineK: 1 / s });
    D.add(`<path d="M0,0 L-22,0 L-30,10 Z" fill="@cream.lo" transform="${tr}"/>${L >= 1 ? `<path d="M0,0 L-24,-1.6" stroke="@khaki" stroke-width="${f(0.8 / s)}" transform="${tr}"/>` : ""}`);
  });
  return trails + plane(206, 54, 1.25, -24, 0) + plane(230, 82, 0.95, -14, 1) + plane(222, 8, 0.8, -30, 2);
}
function fireflies(L) {
  const r = rng(9), all = Array.from({ length: L === 0 ? 7 : 9 }, () => [130 + r() * 100, -6 + r() * 120, 0.7 + r() * 0.6]);
  let s = "";
  for (let g = 0; g < 2; g++) s += G(L, g ? "drift" : "blink", { dur: g ? 3.6 : 2.2, delay: g * 0.9 }, (D) => {
    for (const [x, y, k] of all.filter((_, i) => i % 2 === g)) {
      D.disc(x, y, 6 * k, "firefly", { lo: [k, k], lineOf: "leaf" });
      D.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 * k)}" fill="@firefly.hi"/>`);
      if (L >= 1) D.part(rr(x - 1.4 * k, y - 7.6 * k, 2.8 * k, 4 * k, 1.4 * k), "ribbonBlack", { lineK: 0.6 });
    }
  });
  return s;
}
function coins(L) {
  const r = rng(4), list = Array.from({ length: L === 0 ? 7 : 10 }, () => [128 + r() * 104, -12 + r() * 130, 7 + r() * 6, r() * 1.2]);
  let s = "";
  for (let g = 0; g < 3; g++) s += G(L, "fall", { dur: 2.4, delay: g * 0.8 }, (D) => { for (const [x, y, rad, t] of list.filter((_, i) => i % 3 === g)) coin(D, x, y, rad, { tilt: t }); });
  if (L >= 1) s += G(L, "blink", { dur: 1.6 }, (D) => { for (const [x, y] of [[150, 30], [214, 100], [190, 6], [232, 48]]) D.add(spark(x, y, 3.4, "coin")); });
  return s;
}
/* Searchlights (redrawn in the second pass): two cones of light that
   widen as they go, each a pale cone with a brighter core, sweeping from
   their lamps on the ground and crossing above the words. */
function searchlights(L) {
  const cone = (x, y, a, len, half) => { const [x1, y1] = pol(x, y, len, a - half), [x2, y2] = pol(x, y, len, a + half), [xm, ym] = pol(x, y, len + len * 0.06, a); return `M${f(x - 1.4)},${f(y)} L${f(x1)},${f(y1)} Q${f(xm)},${f(ym)} ${f(x2)},${f(y2)} L${f(x + 1.4)},${f(y)} Z`; };
  const beam = (x, a, k) => G(L, "sway", { dur: 5, delay: k * 2.5, at: [x, 128] }, (D) => {
    D.part(cone(x, 128, a, 150, 9), "cream", { lineOf: "brass", lo: [1.6, 0] });
    D.add(`<path d="${cone(x, 128, a, 146, 3.6)}" fill="@flame.hi"/>`);
    D.part(rr(-9, -6, 18, 12, 3), "iron", { tr: `translate(${x} 130) rotate(${a + 90})`, local: true, lo: [1.2, 1.2], hi: [0.8, 0.8] });
    D.add(`<path d="${rr(-7, -7.6, 14, 3, 1.5)}" fill="@flame" stroke="@brass.ln" stroke-width="1" transform="translate(${x} 130) rotate(${a + 90})"/>`);
  });
  return beam(150, -66, 0) + beam(222, -110, 1);
}
function typebars(L) {
  const cx = 184, cy = 124;
  const fan = G(L, null, {}, (D) => {
    D.part("M134,126 A50,50 0 0 1 234,126 L224,126 A40,40 0 0 0 144,126 Z", "iron", { lo: [1.4, 1.6], hi: [1, 1] });
    const n = L === 0 ? 9 : 15;
    for (let k = 0; k < n; k++) {
      if (k === Math.floor(n / 2)) continue;
      const a = 180 + (k + 0.5) * (180 / n), tr = `rotate(${f(a + 90)} ${cx} ${cy})`;
      D.compound("bar", tr, (P) => { P.part(taper([[cx, cy - 44], [cx, cy - 92]], [2.4, 1.6]), "iron", { lo: [0.4, 0.4] }); P.part(rr(cx - 3.6, cy - 95, 7.2, 6, 1.2), "iron", { lo: [0.8, 0.8] }); });
    }
  });
  const bar = G(L, "strike", { dur: 1.8, at: [cx, cy - 44] }, (D) => {
    D.part(taper([[cx, cy - 44], [cx, cy - 116]], [3, 2.2]), "brass", { lo: [0.6, 0] });
    D.part(rr(cx - 7, cy - 128, 14, 12, 2), "brass", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
    D.add(legend("G", cx, cy - 122, 6, "@brass.dk", 0.2));
  });
  const sparks = L >= 1 ? G(L, "pop", { dur: 1.8, at: [cx, cy - 128] }, (D) => { for (const a of [-150, -110, -70, -30]) { const [x, y] = pol(cx, cy - 128, 12, a); D.add(spark(x, y, 3, "flame")); } }) : "";
  return fan + bar + sparks;
}
/* The Aurora (Revolutionary: reaching Legend rank). A: three curtains of
   light; B: the same over a panel of night sky; C: one ribbon of light
   sweeping across. Each curtain's folds are its rays, a step lighter. */
function curtainD(x0, x1, y0, amp, ph, hmax, n = 8) {
  const xs = Array.from({ length: n + 1 }, (_, k) => x0 + (x1 - x0) * k / n), hem = (x) => y0 + amp * Math.sin((x - x0) / 24 + ph);
  const top = xs.map((x, k) => [x, hem(x) - hmax * (0.5 + 0.32 * Math.sin(k * 1.7 + ph * 3) + 0.18 * Math.sin(k * 0.6 + ph))]);
  return { d: blob([...top, ...xs.map((x) => [x, hem(x)]).reverse()]), hem: blob([...xs.map((x) => [x, hem(x) - 6]), ...xs.map((x) => [x, hem(x) + 1]).reverse()]) };
}
function curtain(L, D, c, mat, x0, x1, y0, hmax) {
  D.part(c.d, mat, {});
  const pid = D.once("p" + c.d, () => ""), cid = D.once("c" + c.d, (id) => `<clipPath id="${id}"><use href="#${pid}"/></clipPath>`);
  let rays = ""; for (let x = x0 + 2; x < x1; x += 9) rays += `M${f(x)},${f(y0 - hmax * 1.6)}h2.4v${f(hmax * 2.2)}h-2.4z`;
  if (L >= 1) D.add(`<g clip-path="url(#${cid})"><path d="${rays}" fill="@${mat}.hi"/><path d="${c.hem}" fill="@${mat}.hi"/></g>`);
}
const stars = (L, list, mat) => (L >= 1 ? G(L, "blink", { dur: 2.6 }, (D) => { for (const [x, y, r] of list) D.add(spark(x, y, r * 1.6, mat)); }) : "");
function auroraCurtains(L, x0 = 0) {
  const one = (mat, a, b, y0, amp, ph, h, k) => G(L, "drift", { dur: 5, delay: k * 1.6 }, (D) => curtain(L, D, curtainD(a + x0, b + x0, y0, amp, ph, h), mat, a + x0, b + x0, y0, h));
  return one("aurViolet", 128, 236, 40, 7, 0, 40, 0) + one("aurTeal", 122, 232, 76, 9, 1.4, 44, 1) + one("aurGreen", 130, 238, 114, 7, 2.6, 42, 2);
}
const auroraA = (L) => stars(L, [[136, -6, 2.2], [226, -2, 2.6], [182, -12, 1.8]], "aurTeal") + auroraCurtains(L);
function auroraB(L) {
  const sky = G(L, null, {}, (D) => { D.part(rr(112, -14, 126, 140, 10), "starsA", { lo: [0, -3] }); });
  return sky + stars(L, [[124, -2, 2], [226, -2, 2.4], [200, 18, 1.4]], "moon") + auroraCurtains(L);
}
function auroraC(L) {
  // one long ribbon of light, rising from the lower left to the upper right in an S
  const pts = [[116, 124], [140, 104], [162, 100], [186, 80], [208, 52], [236, 34]], h = 58;
  const top = pts.map(([x, y], k) => [x, y - h * (0.6 + 0.4 * Math.sin(k * 1.9))]), d = blob([...top, ...pts.slice().reverse()]);
  const hem = blob([...pts.map(([x, y]) => [x, y - 6]), ...pts.slice().reverse().map(([x, y]) => [x, y + 1])]);
  const band = G(L, "drift", { dur: 5 }, (D) => {
    D.part(d, "aurGreen", {});
    const pid = D.once("p" + d, () => ""), cid = D.once("c" + d, (id) => `<clipPath id="${id}"><use href="#${pid}"/></clipPath>`);
    let rays = ""; for (let x = 116; x < 240; x += 8) rays += `M${f(x)},-20h2.4v150h-2.4z`;
    if (L >= 1) D.add(`<g clip-path="url(#${cid})"><path d="${blob([...top.map(([x, y]) => [x, y - 2]), ...top.slice().reverse().map(([x, y]) => [x, y + 12])])}" fill="@aurViolet"/><path d="${rays}" fill="@aurGreen.hi"/><path d="${hem}" fill="@aurGreen.hi"/></g>`);
  });
  return stars(L, [[132, 20, 2], [170, 0, 2.4], [226, 70, 2], [200, 108, 1.6]], "aurTeal") + band;
}
/* today's two, redrawn: the flare and the smoke screen, each in four colors */
const COL = { red: ["signal", "smokeRed", "Red"], green: ["leaf", "smokeGreen", "Green"], white: ["cream", "smokeWhite", "White"], violet: ["aurViolet", "smokeViolet", "Violet"] };
const flareOf = (c) => (L) => {
  const [m, sm] = COL[c];
  const trail = G(L, "drift", { dur: 3 }, (D) => { for (const [t, r] of [[0, 3.6], [0.2, 4.6], [0.4, 5.6], [0.6, 6.4], [0.78, 7]]) { const x = 146 + 46 * t, y = 134 - 98 * t - 10 * Math.sin(t * 3); D.disc(x, y, r, sm, { lo: [r * 0.3, r * 0.3], hi: L >= 2 ? [r * 0.2, r * 0.2] : null }); } });
  const burst = G(L, "pop", { dur: 2.4, at: [196, 28] }, (D) => {
    D.part(starD(196, 28, 26, 0.32, 8, -90), m, { lo: [1.6, 1.6], hi: [1, 1] });
    D.part(circle(196, 28, 11), m, { line: false, lo: [1.4, 1.4], hi: [1, 1] });
    D.add(`<circle cx="195" cy="27" r="5.6" fill="@flame.hi"/>`);
    if (L >= 1) for (const a of [-160, -110, -60, -10, 40, 90, 140]) { const [x, y] = pol(196, 28, 34, a); D.add(spark(x, y, 3.2, m)); }
  });
  return trail + burst;
};
const smokeOf = (c) => (L) => {
  const [, sm] = COL[c], all = [[230, 124, 9], [212, 118, 11], [188, 122, 14], [160, 114, 17], [130, 120, 20], [100, 112, 23], [66, 118, 26], [30, 110, 28], [0, 118, 30]];
  return [0, 1].map((g) => G(L, "drift", { dur: 4, delay: g * 2 }, (D) => {
    for (const [x, y, r] of all.filter((_, i) => i % 2 === g)) D.disc(x, y, r, sm, { lo: [r * 0.22, r * 0.26], hi: L >= 1 ? [r * 0.14, r * 0.14] : null });
    if (g) D.part(rr(-10, 124, 260, 12), sm, { lo: [0, 2] });
  })).join("");
};

/* ---- the seasons' nine, redrawn ---- */
const burstD = (x, y, r, n = 12) => starD(x, y, r, 0.12, n, -90);
const dotsD = (x, y, r, n = 12) => Array.from({ length: n }, (_, k) => { const [px, py] = pol(x, y, r * (k % 2 ? 0.82 : 1.05), -90 + k * (360 / n)); return circle(px, py, 1.7); }).join(" ");
function fireworks(L) {
  return [[150, 20, 26, "ribbonRed"], [204, 44, 22, "navy"], [180, 2, 14, "gold"], [214, 0, 10, "ribbonRed"]].map(([x, y, r, m], k) => G(L, "pop", { dur: 2.4, delay: k * 0.6, at: [x, y] }, (D) => {
    D.part(burstD(x, y, r), m, { lo: [0.6, 0.6] });
    if (L >= 2) D.part(dotsD(x, y, r * 1.08, 8), m, { lineK: 0.6 });
    D.add(`<circle cx="${x}" cy="${y}" r="2.6" fill="@${m}.hi"/>`);
  })).join("");
}
const batD = (x, y, k) => `M${f(x)},${f(y)} c${f(-3 * k)},${f(-3 * k)} ${f(-8 * k)},${f(-4 * k)} ${f(-14 * k)},${f(-2 * k)} c${f(3 * k)},${f(2 * k)} ${f(4 * k)},${f(5 * k)} ${f(3 * k)},${f(7 * k)} c${f(3 * k)},${f(-2 * k)} ${f(6 * k)},${f(-1 * k)} ${f(8 * k)},${f(k)} c${f(k)},${f(-2 * k)} ${f(2 * k)},${f(-3 * k)} ${f(3 * k)},${f(-3 * k)} c${f(k)},0 ${f(2 * k)},${f(k)} ${f(3 * k)},${f(3 * k)} c${f(2 * k)},${f(-2 * k)} ${f(5 * k)},${f(-3 * k)} ${f(8 * k)},${f(-k)} c${f(-k)},${f(-2 * k)} 0,${f(-5 * k)} ${f(3 * k)},${f(-7 * k)} c${f(-6 * k)},${f(-2 * k)} ${f(-11 * k)},${f(-k)} ${f(-14 * k)},${f(2 * k)} Z`;
function bats(L) {
  const moon = G(L, null, {}, (D) => D.disc(206, 18, 16, "moon", { lo: [3, 3], hi: [2, 2] }));
  const list = [[150, 30, 1.2], [176, 8, 0.9], [198, 58, 1.4], [226, 40, 0.8], [136, 70, 0.9], [170, 92, 1.1], [214, 102, 0.8]];
  return moon + [0, 1].map((g) => G(L, "flutter", { dur: 1.4, delay: g * 0.7 }, (D) => many(D, list.filter((_, i) => i % 2 === g).map(([x, y, k]) => batD(x, y, k)), "spooky", { lo: [0.8, 0.8] }))).join("");
}
function snow(L) {
  const r = rng(7), flakes = Array.from({ length: L === 0 ? 14 : 24 }, () => [112 + r() * 124, -16 + r() * 128, r()]);
  const flake = (x, y, s) => [0, 60, 120].map((a) => { const [x0, y0] = pol(x, y, s, a), [x1, y1] = pol(x, y, s, a + 180); return `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`; }).join(" ");
  const ground = G(L, null, {}, (D) => D.part("M0,120 C40,110 80,116 120,112 C160,108 200,116 240,110 V130 H0 Z", "snow", { lo: [0, -2] }));
  return [0, 1, 2].map((g) => G(L, "fall", { dur: 4, delay: g * 1.3 }, (D) => {
    const mine = flakes.filter((_, i) => i % 3 === g);
    const lines = mine.filter(([, , k]) => k > 0.55).map(([x, y, k]) => flake(x, y, 3 + k * 3)).join(" ");
    if (lines) D.add(`<path d="${lines}" stroke="@snow.ln" stroke-width="2.8" stroke-linecap="round"/><path d="${lines}" stroke="@snow" stroke-width="1.3" stroke-linecap="round"/>`);
    many(D, mine.filter(([, , k]) => k <= 0.55).map(([x, y, k]) => circle(x, y, 1.2 + k * 2)), "snow", {});
  })).join("") + ground;
}
function confetti(L) {
  const cols = ["signal", "sprinkleY", "leaf", "denim", "pink"], r = rng(3);
  const bits = Array.from({ length: L === 0 ? 20 : 30 }, (_, k) => [112 + r() * 124, -16 + r() * 140, r(), k]);
  return [0, 1, 2].map((g) => G(L, "fall", { dur: 3.2, delay: g * 1.1 }, (D) => {
    for (const m of cols) many(D, bits.filter(([, , , k]) => k % 3 === g && cols[k % 5] === m).map(([x, y, a, k]) => (k % 4 === 0 ? rotRect(x, y, 9, 2.2, a * 3) : rotRect(x, y, 6, 3, a * 3))), m, { lineK: 0.6 });
  })).join("");
}
function hearts(L) {
  const list = [[140, 90, 7, "heart"], [168, 60, 9, "pink"], [196, 30, 6, "heart"], [214, 74, 8, "pink"], [186, 104, 5, "heart"], [228, 14, 5, "heart"], [150, 30, 4, "pink"]];
  return [0, 1].map((g) => G(L, "rise", { dur: 4, delay: g * 2 }, (D) => { for (const m of ["heart", "pink"]) many(D, list.filter(([, , , c], i) => i % 2 === g && c === m).map(([x, y, s]) => heartD(x, y, s)), m, { lo: [1, 1], hi: [0.6, 0.6] }); })).join("");
}
function lanterns(L) {
  const one = (P) => {
    P.part(rr(-6, -16, 12, 4, 1), "gold", { lo: [0.6, 0.6] });
    P.part("M0,-12 C8,-12 10,-6 10,0 C10,6 8,12 0,12 C-8,12 -10,6 -10,0 C-10,-6 -8,-12 0,-12 Z", "signal", { lo: [2, 2], hi: [1.2, 1.2] });
    P.part(rr(-6, 11, 12, 4, 1), "gold", { lo: [0.6, 0.6] });
    if (L >= 1) P.add(`<path d="M0,-12 C-6,-6 -6,6 0,12 M0,-12 C6,-6 6,6 0,12" fill="none" stroke="@signal.lo" stroke-width="1.2"/><path d="M-3,-4 C-4,-1 -4,2 -3,5" fill="none" stroke="@flame.hi" stroke-width="1.6" stroke-linecap="round"/>`);
  };
  const list = [[150, 92, 1], [184, 50, 0.8], [214, 84, 0.9], [206, 14, 0.6], [162, 22, 0.55]];
  return [0, 1].map((g) => G(L, "rise", { dur: 5, delay: g * 2.5 }, (D) => { for (const [x, y, k] of list.filter((_, i) => i % 2 === g)) D.compound("lantern", `translate(${x} ${y}) scale(${k})`, one); })).join("");
}
function petals(L) {
  const candle = G(L, null, {}, (D) => {
    D.part(rr(190, 88, 12, 24, 2), "cream", { lo: [1.4, 0], hi: [1, 0] });
    D.part(flameD(14, 4.6, 0.4), "ember", { tr: "translate(196 87)", local: true, lineOf: "signal" }).add(flame(196, 87, 14, 4.6, L, 0.4));
  });
  const r = rng(11), list = Array.from({ length: L === 0 ? 12 : 20 }, (_, k) => [112 + r() * 124, -16 + r() * 128, r(), k]);
  return candle + [0, 1].map((g) => G(L, "fall", { dur: 4.4, delay: g * 2.2 }, (D) => {
    for (const m of ["marigold", "sprinkleY"]) many(D, list.filter(([, , , k]) => k % 2 === g && (k % 3 ? "marigold" : "sprinkleY") === m).map(([x, y, a]) => { const rx = 2.6 + a * 2, ry = 1.4 + a; const c = Math.cos(a * 6), s = Math.sin(a * 6); return `M${f(x - rx * c)},${f(y - rx * s)} A${f(rx)},${f(ry)} ${f(a * 344)} 1 0 ${f(x + rx * c)},${f(y + rx * s)} A${f(rx)},${f(ry)} ${f(a * 344)} 1 0 ${f(x - rx * c)},${f(y - rx * s)} Z`; }), m, { lineK: 0.6 });
  })).join("");
}
function leaves(L) {
  const cols = ["leafOrange", "leafRed", "leafGold", "leafBrown"];
  const list = [[150, 20, 9, 20], [180, 60, 11, -30], [214, 30, 8, 60], [160, 96, 10, 10], [204, 100, 9, -60], [226, 70, 7, 30], [132, 60, 7, 80]];
  return [0, 1].map((g) => G(L, "fall", { dur: 4.6, delay: g * 2.3 }, (D) => {
    list.forEach(([x, y, r, a], k) => { if (k % 2 !== g) return; const m = cols[k % 4], len = r * 2.4; D.part(leafD(len, len * 0.36), m, { tr: `translate(${x} ${y + len / 2}) rotate(${a})`, local: true, lo: [1.2, 0], inner: L >= 1 ? `<path d="M0,-1.5 L0,${f(-len * 0.8)}" fill="none" stroke="@${m}.dk" stroke-width="1" stroke-linecap="round"/>` : "" }); });
  })).join("");
}
function keycaps(L) {
  const cols = ["sprinkleY", "pink", "sprinkleB", "teal", "cream"], word = "GUERILATYPE", r = rng(5);
  const list = Array.from({ length: L === 0 ? 6 : 7 }, (_, k) => [112 + r() * 124, -16 + r() * 128, r() * 60 - 30, k]);
  return [0, 1].map((g) => G(L, "fall", { dur: 3.4, delay: g * 1.7 }, (D) => {
    for (const [x, y, a, k] of list.filter(([, , , k]) => k % 2 === g)) keycap(D, x, y, 14, { rot: a, mat: cols[k % 5], text: word[k % word.length], line: true });
  })).join("");
}

const E = [
  ["planes", "Paper airplanes", "standard", planes], ["fireflies", "Firefly swarm", "standard", fireflies], ["coins", "Coin shower", "rare", coins],
  ["searchlights", "Searchlights", "rare", searchlights], ["typebars", "Typebar fan", "unique", typebars],
  ["aurora", "Aurora", "revolutionary", auroraA, null, null, "A: three curtains of light (the first pass)."],
  ["aurora-b", "Aurora, over a night sky", "revolutionary", auroraB, null, null, "Variant B: the curtains over a panel of night sky, so they glow on the light theme too."],
  ["aurora-c", "Aurora, one ribbon", "revolutionary", auroraC, null, null, "Variant C: one ribbon of light sweeping across the card."],
  ...Object.entries(COL).map(([c, [, , n]]) => [`flare-${c}`, `Signal flare, ${n.toLowerCase()}`, "rare", flareOf(c), { flare: c }]),
  ...Object.entries(COL).map(([c, [, , n]]) => [`smoke-${c}`, `Smoke screen, ${n.toLowerCase()}`, "rare", smokeOf(c), { smoke: c }]),
  ["fireworks", "Fireworks", "rare", fireworks, { holiday: "fireworks" }, "july4"], ["bats", "Bat confetti", "rare", bats, { holiday: "bats" }, "halloween"],
  ["snow", "Snow", "rare", snow, { holiday: "snow" }, "christmas"], ["confetti", "Confetti", "rare", confetti, { holiday: "confetti" }, "newyear"],
  ["hearts", "Floating hearts", "rare", hearts, { holiday: "hearts" }, "valentine"], ["lanterns", "Rising lanterns", "rare", lanterns, { holiday: "lanterns" }, "lunar"],
  ["petals", "Marigold petals", "rare", petals, { holiday: "petals" }, "dead"], ["leaves", "Falling leaves", "rare", leaves, { holiday: "leaves" }, "thanks"],
  ["keycaps", "Key cap confetti", "rare", keycaps, { holiday: "keycaps" }, "birthday"],
];
export const ITEMS = E.map(([k, name, tier, draw, today, season, note]) => ({
  id: `effect-${k}`, file: season ? `holiday-effect-${k}` : `effect-${k}`, name, tier, family: "effect", season, note, today: today || null, piece: shared(draw),
  card: (L = 2, w = 240) => card(shared(draw)(L), w),
}));
