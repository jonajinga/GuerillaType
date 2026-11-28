/* Personal best effects (phase 2): what plays over the result card when
   you beat your best, drawn here as the still frame that reads alone
   (art/STANDARD.md, section 7: every motion has one, and with reduced
   motion only it shows). The card's words are the site's own, in ink;
   the effect plays to their right, 240 by 148. Flat shapes in three
   tones, an edge line drawn for the theme, no blur, no glow by opacity:
   light is shown by shapes in a lighter tone. */

import { Draw, f, rr, poly, blob, starD, pol, rng, uid, T, shape } from "./kit.mjs";
import { coin, spark, keycap } from "../../parts/gear.mjs";
import { taper } from "../../parts/stroke.mjs";
import { legend } from "../../parts/legends.mjs";

const SANS = `font-family="Inter, system-ui, sans-serif"`;
const words = () => `<text ${SANS} x="16" y="40" font-size="12" fill="@ink">New personal best</text><text ${SANS} x="16" y="72" font-size="30" font-weight="650" fill="@ink">82 <tspan font-size="14" font-weight="500">wpm</tspan></text>`;
const card = (body, w = 240) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="${w}" height="${f(w * 148 / 240)}" aria-hidden="true">${words()}${body}</svg>`;
const circle = (x, y, r) => `M${f(x - r)},${f(y)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;

function planes(L) {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const plane = (x, y, s, r) => {
    const tr = `translate(${x} ${y}) rotate(${r}) scale(${s})`;
    D.part("M0,0 L-30,-10 L-22,0 L-30,10 Z", "cream", { tr, lo: [1.2, 1.2], lineK: 1 / s });
    D.add(`<path d="M0,0 L-22,0 L-30,10 Z" fill="@cream.lo" transform="${tr}"/>${L >= 1 ? `<path d="M0,0 L-24,-1.6" stroke="@khaki" stroke-width="${f(0.8 / s)}" transform="${tr}"/>` : ""}`);
  };
  if (L >= 1) for (const d of ["M118,104 C140,96 160,70 176,64", "M140,122 C170,110 190,96 214,88", "M150,40 C170,36 186,24 204,14"]) D.add(`<path d="${d}" fill="none" stroke="@khaki.lo" stroke-width="1.2" stroke-dasharray="3 4" stroke-linecap="round"/>`);
  plane(206, 54, 1.25, -24); plane(230, 82, 0.95, -14); plane(222, 8, 0.8, -30);
  return D.out();
}
function fireflies(L) {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const r = rng(9);
  for (let k = 0; k < (L === 0 ? 7 : 10); k++) {
    const x = 130 + r() * 100, y = -6 + r() * 120, s = 0.7 + r() * 0.6;
    D.disc(x, y, 6 * s, "firefly", { lo: [1 * s, 1 * s], lineOf: "leaf" });
    D.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 * s)}" fill="@firefly.hi"/>`);
    if (L >= 1) D.part(rr(x - 1.4 * s, y - 7.6 * s, 2.8 * s, 4 * s, 1.4 * s), "ribbonBlack", { lineK: 0.6 });
  }
  return D.out();
}
function coins(L) {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const r = rng(4);
  const list = Array.from({ length: L === 0 ? 7 : 12 }, () => [128 + r() * 104, -12 + r() * 130, 7 + r() * 6, r() * 1.2]);
  for (const [x, y, rad, t] of list) coin(D, x, y, rad, { tilt: t });
  if (L >= 1) for (const [x, y] of [[150, 30], [214, 100], [190, 6], [232, 48]]) D.add(spark(x, y, 3.4, "coin"));
  return D.out();
}
function searchlights(L) {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const beam = (x, y, a, len, w) => { const [x1, y1] = pol(x, y, len, a - w), [x2, y2] = pol(x, y, len, a + w); return poly([[x - 2, y], [x1, y1], [x2, y2], [x + 2, y]]); };
  D.part(beam(150, 132, -70, 150, 4.6), "cream", { lo: [1.6, 0], lineOf: "brass", hi: [1, 0] });
  D.part(beam(220, 132, -106, 150, 4.6), "cream", { lo: [1.6, 0], lineOf: "brass", hi: [1, 0] });
  for (const [x, r] of [[150, -70], [220, -106]]) {
    D.part(rr(-9, -7, 18, 14, 3), "iron", { tr: `translate(${x} 128) rotate(${r + 90})`, lo: [1.4, 1.4], hi: [1, 1] });
    D.add(`<path d="${rr(-7, -8.4, 14, 3, 1.4)}" fill="@flame.hi" stroke="@brass.ln" stroke-width="1" transform="translate(${x} 128) rotate(${r + 90})"/>`);
  }
  if (L >= 1) D.add(spark(185, 58, 5, "flame.hi"));
  return D.out();
}
function typebars(L) {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const cx = 184, cy = 124;
  // the segment the bars rest in, then the fan, then the one that struck
  D.part("M134,126 A50,50 0 0 1 234,126 L224,126 A40,40 0 0 0 144,126 Z", "iron", { lo: [1.4, 1.6], hi: [1, 1] });
  const n = L === 0 ? 9 : 15;
  for (let k = 0; k < n; k++) {
    const a = 180 + (k + 0.5) * (180 / n);
    if (k === Math.floor(n / 2)) continue;
    const tr = `rotate(${f(a + 90)} ${cx} ${cy})`;
    D.compound("bar", tr, (P) => { P.part(taper([[cx, cy - 44], [cx, cy - 92]], [2.4, 1.6]), "iron", { lo: [0.4, 0.4] }); P.part(rr(cx - 3.6, cy - 95, 7.2, 6, 1.2), "iron", { lo: [0.8, 0.8] }); });
  }
  D.part(taper([[cx, cy - 44], [cx, cy - 116]], [3, 2.2]), "brass", { lo: [0.6, 0] });
  D.part(rr(cx - 7, cy - 128, 14, 12, 2), "brass", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
  D.add(legend("G", cx, cy - 122, 6, "@brass.dk", 0.2));
  if (L >= 1) for (const a of [-150, -110, -70, -30]) { const [x, y] = pol(cx, cy - 128, 12, a); D.add(spark(x, y, 3, "flame")); }
  return D.out();
}
/* The Aurora (Revolutionary: reaching Legend rank): three curtains of
   light, each a band whose folds are the light's rays, a step lighter
   on the faces that turn toward you; stars in the gaps. */
function aurora(L) {
  let s = "";
  const r = rng(21);
  // a curtain: a band whose top rises and falls in tongues of light; inside it
  // the rays, lit and shaded stripes; along its hem the brightest light
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const curtain = (x0, x1, y0, amp, ph, hmax, mat) => {
    const n = 10, xs = Array.from({ length: n + 1 }, (_, k) => x0 + (x1 - x0) * k / n);
    const hem = (x) => y0 + amp * Math.sin((x - x0) / 24 + ph);
    const top = xs.map((x, k) => [x, hem(x) - hmax * (0.5 + 0.32 * Math.sin(k * 1.7 + ph * 3) + 0.18 * Math.sin(k * 0.6 + ph))]);
    const d = blob([...top, ...xs.map((x) => [x, hem(x)]).reverse()]);
    const band = (dx, w) => { let p = ""; for (let x = x0 + dx; x < x1; x += 9) p += `M${f(x)},${f(y0 - hmax * 1.6)}h${w}v${f(hmax * 2.2)}h${-w}z`; return p; };
    const hemD = blob([...xs.map((x) => [x, hem(x) - 6]), ...xs.map((x) => [x, hem(x) + 1]).reverse()]);
    D.part(d, mat, {});
    const pid = D.once("p" + d, () => "");
    const cid = D.once("c" + d, (id) => `<clipPath id="${id}"><use href="#${pid}"/></clipPath>`);
    D.add(`<g clip-path="url(#${cid})">${L >= 1 ? `<path d="${band(2, 2.4)}" fill="@${mat}.hi"/><path d="${hemD}" fill="@${mat}.hi"/>` : ""}</g>`);
  };
  if (L >= 1) for (const [x, y, rr0] of [[136, -6, 2.2], [226, -2, 2.6], [182, -12, 1.8]]) s += spark(x, y, rr0 * 1.6, "aurTeal");
  curtain(128, 236, 40, 7, 0, 40, "aurViolet");
  curtain(122, 232, 76, 9, 1.4, 44, "aurTeal");
  curtain(130, 238, 114, 7, 2.6, 42, "aurGreen");
  return s + D.out();
}
/* today's two, redrawn: the flare and the smoke screen, each in four colors */
const COL = { red: ["signal", "smokeRed", "Red"], green: ["leaf", "smokeGreen", "Green"], white: ["cream", "smokeWhite", "White"], violet: ["aurViolet", "smokeViolet", "Violet"] };
const flareOf = (c) => (L) => {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const [m, sm] = COL[c];
  // the trail it leaves, as puffs growing from the launch to the burst
  for (const [t, r] of [[0, 3.6], [0.2, 4.6], [0.4, 5.6], [0.6, 6.4], [0.78, 7]]) { const x = 146 + 46 * t, y = 134 - 98 * t - 10 * Math.sin(t * 3); D.disc(x, y, r, sm, { lo: [r * 0.3, r * 0.3], hi: L >= 2 ? [r * 0.2, r * 0.2] : null }); }
  D.part(starD(196, 28, 26, 0.32, 8, -90), m, { lo: [1.6, 1.6], hi: [1, 1] });
  D.part(circle(196, 28, 11), m, { line: false, lo: [1.4, 1.4], hi: [1, 1] });
  D.add(`<circle cx="195" cy="27" r="5.6" fill="@flame.hi"/>`);
  if (L >= 1) for (const a of [-160, -110, -60, -10, 40, 90, 140]) { const [x, y] = pol(196, 28, 34, a); D.add(spark(x, y, 3.2, m)); }
  return D.out();
};
const smokeOf = (c) => (L) => {
  const D = new Draw(L, { halo: 0, line: 1.8 });
  const [, sm] = COL[c];
  for (const [x, y, r] of [[230, 124, 9], [212, 118, 11], [188, 122, 14], [160, 114, 17], [130, 120, 20], [100, 112, 23], [66, 118, 26], [30, 110, 28], [0, 118, 30]]) D.disc(x, y, r, sm, { lo: [r * 0.22, r * 0.26], hi: L >= 1 ? [r * 0.14, r * 0.14] : null });
  D.part(rr(-10, 124, 260, 12), sm, { lo: [0, 2] });
  return D.out();
};

const E = [
  ["planes", "Paper airplanes", "standard", planes], ["fireflies", "Firefly swarm", "standard", fireflies], ["coins", "Coin shower", "rare", coins],
  ["searchlights", "Searchlights", "rare", searchlights], ["typebars", "Typebar fan", "unique", typebars], ["aurora", "Aurora", "revolutionary", aurora],
  ...Object.entries(COL).map(([c, [, , n]]) => [`flare-${c}`, `Signal flare, ${n.toLowerCase()}`, "rare", flareOf(c), { flare: c }]),
  ...Object.entries(COL).map(([c, [, , n]]) => [`smoke-${c}`, `Smoke screen, ${n.toLowerCase()}`, "rare", smokeOf(c), { smoke: c }]),
];
export const ITEMS = E.map(([k, name, tier, draw, today]) => ({
  id: `effect-${k}`, file: `effect-${k}`, name, tier, family: "effect", today: today || null, piece: draw,
  card: (L = 2, w = 240) => card(draw(L), w),
}));
