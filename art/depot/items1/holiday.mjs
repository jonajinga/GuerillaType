/* Phase 2, second pass: today's seasonal frames and gear, the shemagh,
   the two pack straps and the two antennas, redrawn to the standard with
   the same kit as the first pass (tokens, three tones, the edge line, the
   halo, the ladder). Face pieces (the rose, the glowing eyes) take each
   head's own mouth and eyes from phase 1's anchors. */

import { Draw, f, pol, C, RING, annulus, ringSeg, rr, poly, blob, starD, T, shape, uid, wearOn, cordLine } from "./kit.mjs";
import { leafD, spark, strap, buckle, rivet, flame, flameD } from "../../parts/gear.mjs";
import { taper } from "../../parts/stroke.mjs";
import { patternDefs, heartD } from "./bands.mjs";
import { tinyFrame } from "./frames.mjs";
import { anchors } from "../../phase1/heads.mjs";

const RINGD = annulus();
const circle = (x, y, r) => `M${f(x - r)},${f(y)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
/* A ring of one material, lit as a tube. */
const tube = (D, mat) => D.part(RINGD, mat, { lo: [2.2, 2.6], hi: [1.6, 1.8] });

/* ================= Frames ================= */
function patriot(L) {
  const D = new Draw(L); tube(D, "cream");
  let s = "";
  for (let k = 0; k < 18; k++) if (k % 2 === 0) s += ringSeg(-90 + k * 20, -90 + k * 20 + 10) + " ";
  D.add(`<path d="${s}" fill="@ribbonRed"/>`);
  D.part(ringSeg(200, 340, RING.r0 - 0.6, RING.r1 + 0.6), "navy", { lo: [1.6, 2], halo: false });
  let st = ""; for (let a = 210; a <= 330; a += 20) { const [x, y] = pol(C.cx, C.cy, RING.mid, a); st += starD(x, y, 5.2) + " "; }
  D.add(`<path d="${st}" fill="@cream"/>`);
  return D.out();
}
function spooky(L) {
  const D = new Draw(L); tube(D, "spooky");
  if (L >= 1) { let d = ""; for (let k = 0; k < 30; k++) { const [x, y] = pol(C.cx, C.cy, RING.mid, k * 12); d += circle(x, y, 1.1) + " "; } D.add(`<path d="${d}" fill="@spooky.hi"/>`); }
  // a web where the ring meets it, upper right
  const [wx, wy] = pol(C.cx, C.cy, RING.r1, -45);
  let web = ""; for (let i = 0; i < 5; i++) { const [x, y] = pol(wx, wy, 30, 100 + i * 36); web += `M${f(wx)},${f(wy)} L${f(x)},${f(y)} `; }
  for (const r of L >= 1 ? [12, 21, 29] : [18]) web += "M" + [100, 136, 172, 208, 244].map((a) => pol(wx, wy, r, a).map(f).join(",")).join(" L") + " ";
  D.add(`<path d="${web}" fill="none" stroke="@cream.ln" stroke-width="2.6" stroke-linecap="round"/><path d="${web}" fill="none" stroke="@cream" stroke-width="1.2" stroke-linecap="round"/>`);
  const bat = "M0,0 C-3,-3 -8,-4 -14,-2 C-11,0 -10,3 -11,5 C-8,3 -5,4 -3,6 C-2,4 -1,3 0,3 C1,3 2,4 3,6 C5,4 8,3 11,5 C10,3 11,0 14,-2 C8,-4 3,-3 0,0 Z";
  for (const [x, y, k] of [[268, 74, 1.5], [244, 110, 1.1]]) D.part(bat, "spooky", { tr: `translate(${x} ${y}) scale(${k})`, local: true, lo: [0.8, 0.8], haloK: 1 / k, lineK: 1 / k });
  return D.out();
}
function lights(L) {
  const D = new Draw(L);
  D.part(annulus(RING.mid - 3.5, RING.mid - 0.5), "holly", { halo: true });
  const cols = ["signal", "sprinkleY", "leaf", "denim"];
  for (let k = 0; k < 16; k++) {
    const a = -90 + 11.25 + k * 22.5, [x, y] = pol(C.cx, C.cy, RING.mid + 5, a);
    D.compound("bulb" + cols[k % 4], `translate(${f(x)} ${f(y)}) rotate(${f(a + 90)})`, (P) => {
      P.part(rr(-2.6, 4.4, 5.2, 4.6, 1), "holly", { local: true });
      P.part("M0,-8 C4.8,-8 5.4,-2 4.4,2 C3.6,5 2,5.6 0,5.6 C-2,5.6 -3.6,5 -4.4,2 C-5.4,-2 -4.8,-8 0,-8 Z", cols[k % 4], { local: true, lo: [1, 1] });
      if (L >= 1) P.add(`<path d="M-1.8,-5 C-2.8,-3 -2.8,-1 -2.2,0.6" fill="none" stroke="@${cols[k % 4]}.hi" stroke-width="1.4" stroke-linecap="round"/>`);
    });
  }
  return D.out();
}
function gold(L) {
  const D = new Draw(L);
  const id = uid("gg");
  D.part(RINGD, ["@gold.hi", `url(#${id})`, "@gold.lo"], { lineOf: "gold", lo: [1.8, 2.2], hi: [1.4, 1.4] });
  for (const [a, r] of [[-60, 11], [-35, 6], [150, 9], [95, 6]]) { const [x, y] = pol(C.cx, C.cy, RING.mid + 2, a); D.add(spark(x, y, r, "gold.hi")); }
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="@gold.hi"/><stop offset=".5" stop-color="@gold"/><stop offset="1" stop-color="@gold.hi"/></linearGradient></defs>` + D.out();
}
function marigold(L) {
  const D = new Draw(L);
  D.part(annulus(RING.mid - 4, RING.mid + 4), "holly", { lo: [1, 1.2] });
  for (let k = 0; k < 12; k++) { const a = k * 30 + 15, [x, y] = pol(C.cx, C.cy, RING.mid + 7, a); D.part(leafD(14, 4.4), "holly", { tr: `translate(${f(x)} ${f(y)}) rotate(${f(a + 90)})`, local: true, lo: [1, 0], halo: false }); }
  for (let k = 0; k < 12; k++) {
    const a = k * 30, [x, y] = pol(C.cx, C.cy, RING.mid, a), big = k % 2 ? 1 : 1.16, m = k % 3 ? "marigold" : "sprinkleY";
    D.compound("bloom" + m + big, `translate(${f(x)} ${f(y)}) scale(${big})`, (P) => {
      let ring = ""; for (let i = 0; i < 9; i++) { const [px, py] = pol(0, 0, 6, i * 40); ring += circle(px, py, 4.6) + " "; }
      P.part(ring, m, { lo: [1.2, 1.2], local: true, lineK: 1 / big, haloK: 1 / big });
      let inner = ""; for (let i = 0; i < 6; i++) { const [px, py] = pol(0, 0, 3, i * 60 + 15); inner += circle(px, py, 3.4) + " "; }
      P.add(`<path d="${inner}" fill="@${m}.lo"/><circle r="2.2" fill="@leafBrown"/>`);
    });
  }
  return D.out();
}
function autumn(L) {
  const D = new Draw(L);
  D.part(annulus(RING.mid - 1.6, RING.mid + 1.6), "leafBrown", { lo: [0.6, 0.6] });
  const cols = ["leafOrange", "leafRed", "leafGold", "leafBrown"];
  for (let k = 0; k < 13; k++) {
    const a = -90 + k * (360 / 13), [x, y] = pol(C.cx, C.cy, RING.mid, a), rot = a + 70 + (k % 2 ? 25 : -10), m = cols[k % 4];
    const right = Math.cos(rot * Math.PI / 180) + Math.sin(rot * Math.PI / 180) > 0;
    D.part(leafD(24, 8.6), m, { tr: `translate(${f(x)} ${f(y)}) rotate(${f(rot)})`, local: true, own: true, inner: (L >= 1 ? `<path d="${right ? "M0,0 C7.7,-4.8 6.9,-17.3 0,-24 Z" : "M0,0 C-7.7,-4.8 -6.9,-17.3 0,-24 Z"}" fill="@${m}.lo"/>` : "") + (L >= 2 ? `<path d="M0,2 L0,-19" fill="none" stroke="@${m}.dk" stroke-width="1" stroke-linecap="round"/>` : "") });
  }
  return D.out();
}
function birthday(L) {
  const D = new Draw(L); tube(D, "cream");
  const cols = ["sprinkleY", "pink", "sprinkleB", "teal"];
  const rods = { sprinkleY: "", pink: "", sprinkleB: "", teal: "" };
  for (let k = 0; k < (L === 0 ? 18 : 30); k++) {
    const a = k * (360 / (L === 0 ? 18 : 30)), [x, y] = pol(C.cx, C.cy, RING.mid + (k % 2 ? 3 : -3), a), t = ((k * 47) % 180) * Math.PI / 180;
    const c = Math.cos(t) * 3.4, s = Math.sin(t) * 3.4, n = Math.cos(t) * 1.1, m = Math.sin(t) * 1.1;
    rods[cols[k % 4]] += poly([[x - c - m, y - s + n], [x + c - m, y + s + n], [x + c + m, y + s - n], [x - c + m, y - s - n]]) + " ";
  }
  for (const [m, d] of Object.entries(rods)) if (d) D.add(`<path d="${d}" fill="@${m}"/>`);
  // one candle at the top, its flame lit
  D.part(rr(333, 44, 10, 24, 2), "pink", { lo: [1.4, 0], hi: [1, 0] });
  if (L >= 1) D.add(`<path d="M333,50 L343,46 M333,58 L343,54 M333,66 L343,62" stroke="@cream" stroke-width="2"/>`);
  D.part(flameD(16, 5, 0.6), "ember", { tr: "translate(338 43)", local: true, lineOf: "signal" }).add(flame(338, 43, 16, 5, L, 0.6));
  return D.out();
}

/* ================= Gear ================= */
const scarfD = "M312,234 C340,250 382,252 418,230 L423,250 C386,274 336,272 306,254 Z";
const tailsD = "M352,258 L341,282 L354,281 L365,262 Z M366,262 L376,283 L389,279 L376,258 Z";
/* A scarf of a cloth: the tails behind, the wrap in front, its fold. */
function clothScarf(cloth, mat, fringe = false) {
  return (L) => {
    const D = new Draw(L), id = uid("cs");
    const fill = L === 0 ? null : [`url(#${id}h)`, `url(#${id}b)`, `url(#${id}l)`];
    D.part(tailsD, fill || mat, { lineOf: mat, lo: [1.4, 1.4] });
    D.part(scarfD, fill || mat, { lineOf: mat, lo: [1.6, 2.6], hi: [1.2, 1.2] });
    if (fringe && L >= 1) D.add(`<path d="M343,280 L342,285 M347,280 L347,285 M351,280 L351,285 M378,282 L379,287 M382,281 L383,286 M386,280 L387,285" stroke="@${mat}.ln" stroke-width="1.6" stroke-linecap="round"/>`);
    return (L === 0 ? "" : `<defs>${patternDefs(`cloth-${cloth}`, id, L, 1)}</defs>`) + D.out();
  };
}
/* The rose in the mouth: placed by the head's own mouth. */
function rose(L, who = "gorilla") {
  const g = anchors("gorilla").mouth, m = anchors(who).mouth, dx = (m.x - g.x) * 4.5, dy = (m.y - g.y) * 4.5;
  const D = new Draw(L);
  D.part(taper([[400, 194], [416, 190], [430, 182], [442, 170]], [3.4, 3.2, 3, 2.8]), "leaf", { lo: [0.6, 0.6] });
  D.part(leafD(14, 5), "leaf", { tr: "translate(424 185) rotate(60)", local: true, lo: [1, 0] });
  D.part(circle(446, 164, 11), "heart", { lo: [2, 2.2], hi: [1.4, 1.4] });
  if (L >= 1) D.add(`<path d="M446,158 C452,158 453,166 447,167 C442,168 440,162 444,160" fill="none" stroke="@heart.dk" stroke-width="2" stroke-linecap="round"/><path d="M437,168 C440,174 452,174 456,166" fill="none" stroke="@heart.dk" stroke-width="1.8"/>`);
  return `<g transform="translate(${f(dx)} ${f(dy)})">${D.out()}</g>`;
}
/* Glowing eyes: a ring of light round each of the head's eyes, and a slit of light in it. */
function glowEyes(L, who = "gorilla") {
  const A = anchors(who), to = (x, y) => [x * 4.5 + 40.5, y * 4.5 + 40];
  const D = new Draw(L, { halo: 0 });
  for (const e of [A.R, A.L]) {
    const [x, y] = to(e.cx, e.cy), w = e.w * 4.5;
    D.part(`M${f(x - w * 0.72)},${f(y)} a${f(w * 0.72)},${f(w * 0.46)} 0 1 0 ${f(w * 1.44)},0 a${f(w * 0.72)},${f(w * 0.46)} 0 1 0 ${f(-w * 1.44)},0 Z`, "glow", { lo: [1, 1] });
    D.add(`<path d="M${f(x - w * 0.46)},${f(y + 1)} C${f(x - w * 0.2)},${f(y - 2.6)} ${f(x + w * 0.2)},${f(y - 3)} ${f(x + w * 0.46)},${f(y - 1.4)} C${f(x + w * 0.2)},${f(y + 1.6)} ${f(x - w * 0.2)},${f(y + 2.2)} ${f(x - w * 0.46)},${f(y + 1)} Z" fill="@cream"/>`);
  }
  return D.out();
}
const pole = (D) => { D.part(rr(235.5, 33, 5, 242, 2.5), "wood", { lo: [1, 0], hi: [0.8, 0] }); D.part(circle(238, 30, 4.6), "brass", { lo: [1, 1.2], hi: [0.8, 0.8] }); };
function lantern(L) {
  const D = new Draw(L); pole(D);
  D.add(cordLine("M238,36 H262 V44", "@leafBrown", 2.6, L));
  D.part(rr(254, 43, 16, 5, 1), "gold", { lo: [0.8, 0.8] });
  D.part(`M262,46 C276,46 280,56 280,66 C280,76 276,86 262,86 C248,86 244,76 244,66 C244,56 248,46 262,46 Z`, "signal", { lo: [3, 3], hi: [2, 2] });
  if (L >= 1) D.add(`<path d="M262,47 C254,54 254,78 262,85 M262,47 C270,54 270,78 262,85" fill="none" stroke="@signal.lo" stroke-width="1.6"/>`);
  D.part(rr(254, 84, 16, 5, 1), "gold", { lo: [0.8, 0.8] });
  D.add(`<path d="M258,89 L257,104 M262,89 V106 M266,89 L267,104" stroke="@gold.ln" stroke-width="2.8" stroke-linecap="round"/><path d="M258,89 L257,104 M262,89 V106 M266,89 L267,104" stroke="@gold" stroke-width="1.6" stroke-linecap="round"/>`);
  return D.out();
}
function papel(L) {
  const D = new Draw(L);
  D.add(cordLine("M214,46 C270,62 400,62 462,46", "@leafBrown", 1.8, L));
  const cols = ["pink", "marigold", "aurViolet", "leaf", "denim"];
  [232, 270, 308, 346, 384, 422].forEach((x, k) => {
    const y = 46 + 16 * (1 - Math.pow((x - 338) / 124, 2)) * 0.9;
    const cut = `${heartD(x, y + 9, 3.2)} M${x - 9},${f(y + 5)} h3 v3 h-3 Z M${x + 6},${f(y + 5)} h3 v3 h-3 Z M${x - 8},${f(y + 15)} l2,-2 l2,2 l-2,2 Z M${x + 6},${f(y + 15)} l2,-2 l2,2 l-2,2 Z`;
    const d = `M${x - 14},${f(y)} H${x + 14} V${f(y + 22)} L${x + 10},${f(y + 26)} L${x + 6},${f(y + 22)} L${x + 2},${f(y + 26)} L${x - 2},${f(y + 22)} L${x - 6},${f(y + 26)} L${x - 10},${f(y + 22)} L${x - 14},${f(y + 26)} Z ${L >= 1 ? cut : ""}`;
    D.part(d, cols[k % 5], { lo: [1, 1.2], haloK: 0.6 });
  });
  return D.out();
}
/* the pack straps: webbing over the shoulder, a slider, a patch */
const packStrap = (web, patch) => (L) => {
  const D = new Draw(L, { halo: 0 });
  D.part("M292,176 C310,200 322,226 330,252 L312,256 C304,230 292,204 276,182 Z", web, { lo: [2, 2.4], hi: [1.4, 1.4] });
  if (L >= 1) D.add(`<path d="M287,182 C303,204 314,228 321,252" fill="none" stroke="@${web}.hi" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  D.part(rr(-10, -4.5, 20, 9, 1.5), "iron", { tr: "translate(316 240) rotate(-20)", lo: [1, 1] });
  D.add(`<g transform="translate(289 191) rotate(-30)">${patch(D, L)}</g>`);
  return D.out();
};
const mountainPatch = (D, L) => { const P = new Draw(L, { halo: 0 }); P.part(rr(-13, -10, 26, 20, 3), "kraft", { lo: [1.2, 1.2] }); P.add(`<path d="M-10,7 L-3,-4 L1,2 L5,-6 L11,7 Z" fill="@leaf.lo"/>`); return P.out(); };
const keyPatch = (D, L) => { const P = new Draw(L, { halo: 0 }); P.part(circle(0, 0, 12), "holly", { lo: [1.4, 1.4] }); P.add(`<path d="${rr(-6, -6, 12, 12, 2.4)}" fill="@cream"/><path d="${rr(-3, -3, 6, 4, 1)}" fill="@holly"/>`); return P.out(); };
function antenna(L, pennant) {
  const D = new Draw(L);
  D.part(taper([[262, 226], [244, 136], [226, 46]], [3.6, 3, 2.4]), "iron", { lo: [0.6, 0.6] });
  D.part(taper([[256, 196], [244, 136]], 5), "olive", { lo: [0.8, 0.8] });
  if (pennant) D.part("M229,58 L262,66 L232,77 Z", "ember", { lo: [1, 1.2] });
  D.part(circle(226, 46, pennant ? 4.4 : 5), "iron", { lo: [1, 1], hi: [0.6, 0.6] });
  return D.out();
}

/* ================= Items ================= */
const FR = [
  ["patriot", "Patriot frame", "rare", "july4", patriot], ["spooky", "Spooky frame", "rare", "halloween", spooky], ["lights", "String lights frame", "unique", "christmas", lights],
  ["gold", "Gold frame", "rare", "newyear", gold], ["marigold", "Marigold frame", "rare", "dead", marigold], ["leaves", "Autumn leaves frame", "standard", "thanks", autumn], ["birthday", "Birthday frame", "rare", "birthday", birthday],
];
const TINY_MAT = { patriot: "cream", spooky: "spooky", lights: "holly", gold: "gold", marigold: "marigold", leaves: "leafOrange", birthday: "cream" };
const tinyHoliday = (k, L) => { const px = 268 / (L === -1 ? 32 : 16), r0 = L === -1 ? 88 : 84, m = TINY_MAT[k]; return `<path d="${annulus(RING.r1, RING.r1 + px)}" fill="@${m}.ln" fill-rule="evenodd"/><path d="${annulus(r0, RING.r1)}" fill="@${m}" fill-rule="evenodd"/>` + (k === "patriot" ? `<path d="${ringSeg(200, 340, r0, RING.r1)}" fill="@navy"/>` : ""); };
const GR = [
  ["neck-xmas-scarf", "holiday-christmas-gear-xmas-scarf", "Holiday scarf", "standard", "neck", "christmas", clothScarf("xmas", "ribbonRed"), "xmas-scarf"],
  ["neck-flannel", "holiday-thanks-gear-flannel", "Flannel scarf", "standard", "neck", "thanks", clothScarf("plaid", "plaidA"), "flannel"],
  ["face-rose", "holiday-valentine-gear-rose", "Rose", "rare", "neck", "valentine", rose, "rose", true],
  ["face-glow-eyes", "holiday-halloween-gear-glow-eyes", "Glowing eyes", "standard", "body", "halloween", glowEyes, "glow-eyes", true],
  ["flag-lantern", "holiday-lunar-gear-lantern", "Red lantern", "rare", "behind", "lunar", lantern, "lantern"],
  ["back-papel", "holiday-dead-gear-papel", "Papel picado", "rare", "behind", "dead", papel, "papel"],
  ["neck-shemagh", "gear-shemagh", "Shemagh", "rare", "neck", null, clothScarf("shemagh", "shemaghA", true), "shemagh"],
  ["back-strap-olive", "gear-strap-olive", "Pack strap, mountain patch", "standard", "body", null, packStrap("olive", mountainPatch), "strap-olive"],
  ["back-strap-coyote", "gear-strap-coyote", "Pack strap, key patch", "standard", "body", null, packStrap("khaki", keyPatch), "strap-coyote"],
  ["back-antenna-whip", "gear-antenna-whip", "Whip antenna", "rare", "behind", null, (L) => antenna(L, false), "antenna-whip"],
  ["back-antenna-pennant", "gear-antenna-pennant", "Antenna with a pennant", "rare", "behind", null, (L) => antenna(L, true), "antenna-pennant"],
];
export const FRAME_ITEMS = FR.map(([k, name, tier, season, draw]) => ({
  id: `frame-${k}`, file: `holiday-${season}-frame-${k}`, name, tier, season, family: "frame", today: { frame: k }, tiny: true,
  worn: (L, th, who, size, headRef) => wearOn({ L, th, who, size, headRef, frame: L < 0 ? tinyHoliday(k, L) : draw(L) }), piece: (L) => (L < 0 ? tinyHoliday(k, L) : draw(L)),
}));
export const GEAR_ITEMS = GR.map(([id, file, name, tier, layer, season, draw, today, perHead]) => ({
  id, file, name, tier, season, layer, perHead, family: id.startsWith("neck") ? "neck" : id.startsWith("face") ? "face" : id.startsWith("flag") ? "flag" : "back",
  today: { gear: [today] },
  worn: (L, th, who, size, headRef) => wearOn({ L, th, who, size, headRef, [layer]: perHead ? draw(L, who) : draw(L) }), piece: (L) => draw(L, "gorilla"),
}));
