/* Your quarters from outside: the field quarters' five steps (board 1),
   the twelve styles of those steps (board 2, decisions 57 and 58), and
   the twelve kinds, each in five steps (decisions 49 to 53). 240 by
   150, the ground at 124, the light from the upper left. The sky is the
   theme's: day in light, night in dark (the windows lit, the stars out).

   A kind is draw(step, o) and returns { body, door, roof, yard }: the
   drawing to that step (each step adds to the last), and where the
   Door, Roof and Yard places put their things (decision 60: they show
   outside, so visitors see them). o.band: your bandana's color, on your
   pennant or flag. A new kind is one more entry; nothing else changes. */

import {
  boxes, sh, fl, ln, at, C, ell, rect, poly, smooth, star, r2, inside, contact, glow, metal, glint, flame, plank, pennant, winOut, porthole, doorOut,
  logs, boards, stones, thatch, gable, smoke, pine, palm, broadleaf, bush, rock, cloud, water, flagPole, bandHex, bandTones, TIER, leaf, frond,
  FLAGS_DRAWN, FLAGS_BEHIND, flagsMove, uid,
} from "./kit.mjs";
import { flagSrc } from "../../lib/og/flags.js";
import { ITEMS, DOOR_BOX, fireRing } from "./items.mjs";

export const W = 240, H = 150, GY = 124;
const BYID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/* ---- the setting ---------------------------------------------------- */
function sky(o = {}) {
  /* The sun and the stars stand in a group of their own, so a page
     that draws the living sky (QW2, quarters/sky.js) can hide them. */
  let s = fl(rect(0, 0, W, H), "campSky") + `<g data-sky>` + fl(ell(196, 26, 15), "campSky-hi") + fl(ell(196, 26, 8), "var(--vb-sun)");
  s += [[30, 18], [70, 32], [110, 12], [150, 28], [220, 50], [12, 50], [90, 46], [170, 8]].map(([x, y], i) => fl(ell(x, y, 0.7 + (i % 3) * 0.3), "var(--vb-star)")).join("") + `</g>`;
  if (!o.noCloud) s += cloud(40, 40, 34) + cloud(128, 22, 26);
  return s;
}
function hills(mat = "leaf") { return at(1, fl(smooth([[-10, 104], [40, 88], [100, 98], [150, 84], [210, 96], [250, 88], [250, 130], [-10, 130]]), C(mat, 2), ` fill-opacity=".45"`)); }
function ground(kind = "grass") {
  if (kind === "sand") return fl(smooth([[-10, GY - 2], [60, GY - 6], [140, GY], [250, GY - 4], [250, 160], [-10, 160]]), "sand") + at(1, fl(smooth([[-10, GY + 10], [80, GY + 6], [250, GY + 12], [250, 160], [-10, 160]]), "sand-lo"));
  if (kind === "snow") return fl(smooth([[-10, GY - 2], [80, GY - 5], [170, GY], [250, GY - 3], [250, 160], [-10, 160]]), "snow") + at(1, fl(smooth([[-10, GY + 12], [120, GY + 8], [250, GY + 14], [250, 160], [-10, 160]]), "snow-lo"));
  if (kind === "rock") return fl(rect(-10, GY, 260, 40), "stone") + at(1, fl(rect(-10, GY, 260, 2), "stone-hi") + fl(smooth([[-10, GY + 14], [120, GY + 9], [250, GY + 16], [250, 160], [-10, 160]]), "stone-lo"));
  return fl(smooth([[-10, GY], [60, GY - 3], [140, GY + 1], [250, GY - 2], [250, 160], [-10, 160]]), "grass") + at(1, fl(smooth([[-10, GY + 12], [100, GY + 9], [250, GY + 13], [250, 160], [-10, 160]]), "grass-lo"));
}
const tufts = (pts) => at(1, pts.map(([x, y]) => [[-2.4, -5], [0, -6.4], [2.4, -4.4]].map(([dx, dy]) => fl(poly([[x - 0.8, y], [x + dx, y + dy], [x + 0.8, y]]), "grass-lo")).join("")).join(""));
const shadowUnder = (x0, x1, y = GY) => `<path d="${poly([[x0, y], [x1, y], [x1 + 10, y + 4], [x0 + 6, y + 4]])}" fill="var(--vb-shadow)"/>`;

/* ---- a building: walls, roof, windows, a door ----------------------- */
function wall(kind, x, y, w, h, mat) {
  if (kind === "logs") return logs(x, y, w, Math.round(h / 5), h / Math.round(h / 5), mat || "wood");
  if (kind === "boards") return boards(x, y, w, h, mat || "wood");
  if (kind === "stones") return stones(x, y, w, h, mat || "stone");
  if (kind === "bamboo") return boards(x, y, w, h, "bamboo", 3.2);
  if (kind === "brick") return stones(x, y, w, h, "brick", 3, 6);
  return sh(rect(x, y, w, h, 0.6), mat || kind, { lo: [1.6, 0.8], hi: [1, 0.6] });
}
function house(o) {
  const { x, w, h, by = GY } = o, y = by - h;
  let s = shadowUnder(x, x + w, by);
  if (o.chimney) s += stones(x + w * 0.7, y - o.roofH * 0.7, 7, o.roofH * 0.7 + 2, "stone", 3, 4) + smoke(x + w * 0.7 + 3.5, y - o.roofH * 0.7 - 4, "smoke");
  s += wall(o.wall || "boards", x, y, w, h, o.wallMat);
  if (o.roof === "thatch") s += thatch(x - 5, x + w + 5, y + 2, y - o.roofH, o.roofMat || "straw");
  else if (o.roof === "flat") s += plank(x - 3, y - 3, w + 6, 4, o.roofMat || "woodDark");
  else if (o.roof === "dome") s += sh(`M${x},${y}A${w / 2},${o.roofH} 0 0 1 ${x + w},${y}Z`, o.roofMat || "steel", { lo: [1.6, 1.2], hi: [1, 0.8] });
  else s += gable(x - 5, x + w + 5, y + 1, y - o.roofH, o.roofMat || "woodDark");
  if (o.snow) s += fl(`M${x - 5},${y + 1}L${x + w / 2},${y - o.roofH}L${x + w + 5},${y + 1}L${x + w + 2},${y - 1}L${x + w / 2},${y - o.roofH + 3}L${x - 2},${y - 1}Z`, "snow");
  for (const [wx, wy, ww, wh, arch] of o.wins || []) s += winOut(x + wx, y + wy, ww, wh, { arch });
  let door = null;
  if (o.door) { const [dx, dw, dh] = o.door; door = [x + dx, by - dh, dw, dh]; s += doorOut(x + dx, by - dh, dw, dh, o.doorMat || "woodDark", { arch: o.doorArch }); }
  return { s, door, roof: [x + w / 2, y - (o.roof === "flat" ? 3 : o.roof === "dome" ? o.roofH : o.roofH || 0)], top: y };
}
const steps = (st) => ({ step: st });

/* ---- the field quarters (board 1) and its styles (board 2) --------- */
function tentAt(cx, by, k, mat = "canvas", band) {
  const P = (x, y) => [cx + x * k, by + y * k];
  let s = `<path d="${ell(cx + 10 * k, by + 1, 34 * k, 3 * k)}" fill="var(--vb-shadow)"/>`;
  s += fl(poly([P(0, -36), P(30, -40), P(44, -4), P(24, 0)]), C(mat, 2));
  s += sh(poly([P(0, -36), P(24, 0), P(-24, 0)]), mat, { lo: [1.4 * k, 0], hi: [1 * k, 0] });
  s += fl(poly([P(0, -26), P(8, 0), P(-8, 0)]), "hole") + fl(poly([P(0, -26), P(-8, 0), P(-14, 0), P(-6, -14)]), C(mat, 0));
  s += ln(`M${P(-24, 0)}L${P(-36, 4)}M${P(44, -4)}L${P(54, 2)}`.replace(/,(?=-?\d)/g, ","), C("woodDark", 2), 0.5);
  if (band) s += pennant(...P(0, -46), band, 10 * k, 9 * k);
  return { s, door: [cx - 6 * k, by - 22 * k, 12 * k, 22 * k] };
}
function fieldStep(n, o) {
  const band = o.band || "teal";
  if (n === 1) { const t = tentAt(110, GY, 1.3, "canvas", band); return { body: t.s + fireRing(160, GY + 4, 0.55), door: t.door, roof: [110, GY - 47], yard: [176, GY] }; }
  if (n === 2) { const hh = house({ x: 88, w: 50, h: 30, roof: "thatch", roofH: 24, wall: "boards", wins: [[6, 10, 10, 9]], door: [28, 13, 22] }); return { body: hh.s + pennant(113, GY - 66, band), door: hh.door, roof: hh.roof, yard: [170, GY] }; }
  if (n === 3) {
    const hh = house({ x: 70, w: 86, h: 36, roof: "gable", roofH: 22, roofMat: "brick", wall: "boards", wallMat: "wood", wins: [[8, 10, 14, 12], [62, 10, 14, 12]], door: [36, 14, 24] });
    return { body: hh.s + plank(64, GY - 3, 98, 3, "woodDark") + [66, 92, 134, 158].map((x) => fl(rect(x, GY - 32, 2, 30), "woodDark")).join("") + plank(62, GY - 34, 102, 3, "woodDark") + pennant(160, GY - 68, band, 14), door: hh.door, roof: hh.roof, yard: [190, GY] };
  }
  if (n === 4) {
    // the Lodge: logs, a stone chimney, a covered porch on two posts, a
    // stack of firewood by the wall
    const hh = house({ x: 66, w: 104, h: 44, roof: "gable", roofH: 26, roofMat: "woodDark", wall: "logs", chimney: true, wins: [[10, 12, 16, 14], [78, 12, 16, 14]], door: [44, 16, 28] });
    let s = hh.s + sh(poly([[100, GY - 30], [136, GY - 30], [140, GY - 24], [96, GY - 24]]), "woodDark", { lo: [0, 1.2], hi: [0, 0.6] }) + [98, 136].map((x) => sh(rect(x, GY - 24, 2.4, 24), "wood", { lo: [0.8, 0], hi: 0 })).join("") + plank(94, GY - 2, 48, 2.4, "wood");
    s += boxes(Array.from({ length: 9 }, (_, i) => [176 + (i % 3) * 7.4 + (Math.floor(i / 3) % 2) * 3.7, GY - 7 - Math.floor(i / 3) * 6.4, 7, 6]), "wood", [1, 1], [0.6, 0.6]) + pennant(150, GY - 84, band, 14);
    return { body: s, door: hh.door, roof: hh.roof, yard: [206, GY] };
  }
  // Field headquarters: two floors, stone below and logs above, a wing,
  // the radio mast and the flag
  let s = shadowUnder(50, 176) + stones(50, GY - 30, 120, 30, "stone", 7.5, 16) + logs(54, GY - 56, 112, 5, 5.2);
  s += gable(46, 174, GY - 55, GY - 82, "woodDark") + stones(140, GY - 92, 9, 30, "stone", 4, 5) + smoke(144.5, GY - 96, "smoke");
  for (const x of [62, 92, 136]) s += winOut(x, GY - 50, 14, 12);
  s += winOut(64, GY - 22, 12, 10) + winOut(144, GY - 22, 12, 10) + doorOut(102, GY - 26, 18, 26, "woodDark");
  s += house({ x: 172, w: 44, h: 34, roof: "flat", wall: "logs", wins: [[14, 10, 14, 12]] }).s + ln("M30,124L30,46", C("steel"), 1.4) + ln("M30,52L22,66M30,52L38,66M30,70L20,92M30,70L40,92", C("steel"), 0.6) + fl(ell(30, 46, 2), "red") + flagPole(200, 84, 40, band, 18);
  return { body: s, door: [102, GY - 26, 18, 26], roof: [110, GY - 82], yard: [14, GY] };
}
export const FIELD = { id: "field", name: "Field quarters", grade: "free", steps: ["Tent", "Hut", "Bungalow", "Lodge", "Field headquarters"], how: "Everyone's, from the first run",
  scene: { ground: "grass" }, room: { wall: "wall-logs", floor: "floor-planks", win: "square", view: "view-jungle", shelter: "tent" }, draw: fieldStep };

export const STYLES = [
  { id: "style-hammock", step: 1, name: "Jungle hammock tent", grade: "standard", scene: { ground: "grass", trees: "jungle" },
    draw: (o) => ({ body: broadleaf(52, GY, 90, 30, "pine") + broadleaf(176, GY, 86, 28, "pine") + ln("M56,70Q114,108 172,70", C("rope"), 0.8)
      + sh(poly([[70, 66], [158, 66], [178, 100], [50, 100]]), "olive", { lo: [0, 2], hi: [0, 1] }) + fl(poly([[114, 58], [70, 66], [158, 66]]), "olive-lo") + ln("M114,58V66", C("rope"), 0.6)
      + sh(`M70,88Q114,112 158,88L158,92Q114,118 70,92Z`, bandTones(bandHex(o.band || "teal")), { lo: [0, 1.4], hi: [0, 0.8] }) + ln("M58,72L70,88M170,72L158,88", C("rope"), 0.6) + fireRing(114, GY + 4, 0.5)
      /* the way in (release 261): a mosquito net hung from the tarp's edge */
      + `<path d="${rect(150, 100, 14, 24)}" fill="${C("cream")}" fill-opacity=".6"/>` + ln("M150,100V124M155,100V124M159,100V124M164,100V124M150,106H164M150,112H164M150,118H164", C("cream", 2), 0.35) + plank(149, 99, 16, 2, "olive"),
      roof: [114, 58], yard: [200, GY], door: [150, 100, 14, 24] }) },
  { id: "style-desert-tent", step: 1, name: "Desert tent", grade: "standard", scene: { ground: "sand" },
    draw: (o) => { let s = shadowUnder(64, 170) + sh(`M60,124L72,82L120,74L168,82L176,124Z`, "cloth", { lo: [2, 0], hi: [1.2, 0] }); for (const x of [80, 104, 128, 152]) s += fl(poly([[x, 80.6], [x + 8, 79.4], [x + 12 + (x - 120) * 0.1, 124], [x + 4 + (x - 120) * 0.1, 124]]), "red"); s += fl(`M104,124L110,98H130L136,124Z`, "hole") + pennant(120, 56, o.band || "teal", 18) + palm(28, GY, 60, -1); return { body: s, door: [108, 98, 24, 26], roof: [120, 74], yard: [200, GY] }; } },
  { id: "style-snow-tent", step: 1, name: "Snow tent", grade: "standard", scene: { ground: "snow" },
    draw: (o) => ({ body: shadowUnder(74, 160) + sh(`M72,124C72,96 92,80 116,80C140,80 160,96 160,124Z`, "#C8372D", { lo: [2, 1], hi: [1.2, 0.8] }) + ln("M80,108Q116,70 152,108M96,90Q116,112 136,90", C("red", 2), 0.8) + fl(`M104,124C104,110 110,104 116,104C122,104 128,110 128,124Z`, "hole") + pennant(116, 64, o.band || "teal", 16) + pine(30, GY, 60, 18, true) + pine(208, GY, 50, 16, true), door: [104, 104, 24, 20], roof: [116, 80], yard: [190, GY] }) },
  { id: "style-stilt", step: 2, name: "Stilt hut", grade: "standard", scene: { ground: "water" },
    draw: (o) => { const hh = house({ x: 90, by: 100, w: 54, h: 28, roof: "thatch", roofH: 24, wall: "bamboo", wins: [[6, 8, 10, 9]], door: [30, 13, 20] }); return { body: [94, 108, 124, 140].map((x) => fl(rect(x, 98, 3, 30), "woodDark")).join("") + plank(84, 98, 66, 4, "wood") + hh.s + ln("M150,100L170,124", C("woodDark"), 1.4) + pennant(117, 34, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [40, GY] }; } },
  { id: "style-treehut", step: 2, name: "Treehouse hut", grade: "standard", scene: { ground: "grass" },
    draw: (o) => { let s = sh(`M108,124C110,96 106,70 110,40H124C126,70 122,96 128,124Z`, "wood", { lo: [2, 0], hi: [1.2, 0] }) + broadleaf(116, 64, 60, 60, "leaf"); const hh = house({ x: 92, by: 82, w: 50, h: 24, roof: "thatch", roofH: 20, wall: "boards", wins: [[6, 8, 10, 8]], door: [28, 12, 18] }); s += plank(84, 82, 66, 4, "wood") + hh.s; for (let y = 88; y < 124; y += 6) s += fl(rect(146, y, 10, 1.4), "wood"); s += ln("M146,86V124M156,86V124", C("woodDark"), 1); return { body: s + pennant(117, 20, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [40, GY] }; } },
  { id: "style-beach", step: 3, name: "Beach bungalow", grade: "rare", scene: { ground: "sand", sea: true },
    draw: (o) => { const hh = house({ x: 76, w: 80, h: 34, roof: "thatch", roofH: 24, wall: "boards", wallMat: "#7FB0C8", wins: [[8, 10, 14, 12], [58, 10, 14, 12]], door: [34, 14, 24] }); return { body: hh.s + palm(40, GY, 70, -1) + palm(200, GY, 60, 1) + pennant(160, 70, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [192, GY] }; } },
  { id: "style-garden", step: 3, name: "Garden bungalow", grade: "rare", scene: { ground: "grass" },
    draw: (o) => { const hh = house({ x: 74, w: 84, h: 36, roof: "gable", roofH: 24, roofMat: "clay", wall: "plaster", wins: [[8, 10, 14, 12], [62, 10, 14, 12]], door: [34, 15, 24] }); let s = hh.s; for (let x = 6; x < 234; x += 9) if (x < 70 || x > 162) s += fl(rect(x, GY - 14, 4, 14, 1.6), "cream"); s += fl(rect(4, GY - 10, 66, 2), "cream") + fl(rect(162, GY - 10, 74, 2), "cream"); for (const [x, c] of [[20, "#C8372D"], [36, "#E2B227"], [52, "#C94C78"], [180, "#C8372D"], [200, "#E2B227"], [220, "#8350C8"]]) s += bush(x, GY, 8) + fl(ell(x - 2, GY - 6, 1.6), c) + fl(ell(x + 3, GY - 4, 1.6), c); return { body: s + pennant(152, 70, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [196, GY] }; } },
  { id: "style-mtn-lodge", step: 4, name: "Mountain lodge", grade: "rare", scene: { ground: "snow", peaks: true },
    draw: (o) => { const hh = house({ x: 56, w: 112, h: 48, roof: "gable", roofH: 30, wall: "logs", chimney: true, snow: true, wins: [[12, 14, 16, 14], [84, 14, 16, 14]], door: [48, 16, 28] }); return { body: stones(52, GY - 10, 120, 10, "stone", 5, 8) + hh.s + pine(24, GY, 66, 20, true) + pine(210, GY, 56, 18, true) + pennant(150, 30, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [196, GY] }; } },
  { id: "style-longhouse", step: 4, name: "Longhouse", grade: "rare", scene: { ground: "grass" },
    draw: (o) => { const hh = house({ x: 28, w: 184, h: 30, roof: "thatch", roofH: 26, wall: "boards", wins: [[16, 10, 12, 10], [56, 10, 12, 10], [120, 10, 12, 10], [160, 10, 12, 10]], door: [84, 16, 22] }); return { body: hh.s + pennant(120, 52, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [226, GY] }; } },
  { id: "style-bunker", step: 5, name: "Bunker headquarters", grade: "unique", scene: { ground: "grass" },
    draw: (o) => { let s = shadowUnder(46, 196) + sh(`M46,124V92C46,80 60,74 120,74C180,74 194,80 194,92V124Z`, "stone", { lo: [2, 1.4], hi: [1.2, 1] }) + fl(rect(70, 92, 100, 6, 1), "hole") + doorOut(110, 100, 20, 24, "iron");
      for (let i = 0; i < 9; i++) s += sh(ell(50 + i * 17 + (i > 3 ? 40 : 0), GY - 4, 8, 4.4), "canvas", { lo: [0.8, 0.8], hi: [0.6, 0.6] });
      s += at(1, `<path d="M40,80C70,62 170,62 200,80L196,88C170,74 70,74 44,88Z" fill="${C("olive")}" fill-opacity=".85"/>`) + ln("M178,74V34", C("steel"), 1.2) + ln("M178,40L170,52M178,40L186,52", C("steel"), 0.5) + flagPole(60, 74, 40, o.band || "teal");
      return { body: s, door: [110, 100, 20, 24], roof: [130, 72], yard: [216, GY] }; } },
  { id: "style-stockade", step: 5, name: "Stockade fort", grade: "unique", scene: { ground: "grass" },
    draw: (o) => { let s = shadowUnder(20, 220); for (let x = 20; x < 220; x += 7) s += sh(`M${x},124V86L${x + 3.5},80L${x + 7},86V124Z`, "wood", { lo: [1.2, 0], hi: [0.8, 0] }); s += plank(20, 96, 200, 3, "woodDark") + plank(20, 112, 200, 3, "woodDark");
      const t = house({ x: 160, by: 86, w: 34, h: 30, roof: "gable", roofH: 16, wall: "logs", wins: [[11, 8, 12, 8]] }); s += [162, 190].map((x) => fl(rect(x, 86, 3, 38), "woodDark")).join("") + t.s + doorOut(106, 92, 28, 32, "woodDark") + flagPole(178, 40, 40, o.band || "teal");
      return { body: s, door: [106, 92, 28, 32], roof: [177, 40], yard: [36, GY] }; } },
  { id: "style-lighthouse-hq", step: 5, name: "Lighthouse headquarters", grade: "revolutionary", how: "Earned with 250 days of practice, so it comes with the step itself", scene: { ground: "rock", sea: true },
    draw: (o) => { const L = lighthouse(150, GY, 92, true); const hh = house({ x: 50, w: 64, h: 30, roof: "gable", roofH: 18, roofMat: "red", wall: "plaster", wallMat: "cream", wins: [[8, 8, 12, 10]], door: [38, 13, 22] }); return { body: hh.s + L + pennant(82, 54, o.band || "teal"), door: hh.door, roof: hh.roof, yard: [26, GY] }; } },
].map((s) => ({ ...s, fam: "styles", how: s.how || undefined }));

/* ---- shared pieces of the kinds ------------------------------------- */
function lighthouse(cx, by, h, lit) {
  const top = by - h, w0 = 16, w1 = 10;
  let s = shadowUnder(cx - w0, cx + w0, by);
  const tower = `M${cx - w0},${by}L${cx - w1},${top + 14}H${cx + w1}L${cx + w0},${by}Z`;
  s += sh(tower, "cream", { lo: [2, 0], hi: [1.2, 0] });
  s += inside(tower, [0.25, 0.6].map((u) => fl(rect(cx - 20, top + 14 + (h - 14) * u, 40, (h - 14) * 0.14), "red")).join(""));
  s += plank(cx - w1 - 4, top + 12, 2 * w1 + 8, 3, "iron") + ln(`M${cx - w1 - 3},${top + 12}V${top + 7}H${cx + w1 + 3}V${top + 12}`, C("iron"), 0.6);
  s += fl(rect(cx - 6, top + 2, 12, 10), "var(--q-win)") + (lit ? `<g class="beam">${glow(cx, top + 7, 26, "#FFE58F", 0.55)}</g>` : "") + sh(`M${cx - 8},${top + 2}L${cx},${top - 6}L${cx + 8},${top + 2}Z`, "red", { lo: [0.8, 0.8], hi: [0.5, 0.5] });
  s += winOut(cx - 2.5, top + 40, 5, 7, { sill: false, bars: false }) + doorOut(cx - 4, by - 12, 8, 12, "red");
  return s;
}
const bridge = (x0, x1, y, sag = 6) => ln(`M${x0},${y}Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`, C("woodDark"), 1.4) + ln(`M${x0},${y - 7}Q${(x0 + x1) / 2},${y + sag * 2 - 7} ${x1},${y - 7}`, C("rope"), 0.6)
  + Array.from({ length: 6 }, (_, i) => { const u = (i + 1) / 7, x = x0 + (x1 - x0) * u, yy = y + sag * 4 * u * (1 - u); return ln(`M${r2(x)},${r2(yy)}V${r2(yy - 7)}`, C("rope"), 0.5); }).join("");
const tree = (x, h, w = 9) => sh(`M${x - w},${GY}C${x - w * 0.5},${GY - h * 0.4} ${x - w * 0.6},${GY - h * 0.8} ${x - w * 0.4},${GY - h}H${x + w * 0.4}C${x + w * 0.6},${GY - h * 0.8} ${x + w * 0.5},${GY - h * 0.4} ${x + w},${GY}Z`, "wood", { lo: [2, 0], hi: [1.2, 0] });
const canopy = (x, y, r) => sh(smooth([[x - r, y + r * 0.3], [x - r * 0.9, y - r * 0.4], [x - r * 0.3, y - r * 0.8], [x + r * 0.4, y - r * 0.75], [x + r, y - r * 0.2], [x + r * 0.85, y + r * 0.4], [x, y + r * 0.5]]), "leaf", { lo: [2.4, 2.4], hi: [1.4, 1.4] });
const vines = (x, y, n) => at(1, Array.from({ length: n }, (_, i) => ln(`M${x + i * 7},${y}q-3,8 0,16q3,8 0,14`, C("leaf"), 1) + leaf(x + i * 7, y + 16, 40, 4, 1.3)).join(""));
function hull(x0, x1, y, h, mat) { return sh(`M${x0},${y}H${x1}L${x1 - 10},${y + h}H${x0 + 6}Z`, mat, { lo: [0, 1.6], hi: [0, 1] }) + at(1, fl(rect(x0 + 2, y + 2, x1 - x0 - 6, 1.2), C(mat, 0))); }
function wheel(cx, cy, r) { let s = ln(ell(cx, cy, r), C("iron"), 1.4); for (let i = 0; i < 6; i++) s += ln(`M${cx},${cy}l${r2(Math.cos(i * Math.PI / 3) * r)},${r2(Math.sin(i * Math.PI / 3) * r)}`, C("iron"), 0.6); return s + fl(ell(cx, cy, r * 0.25), "iron"); }
function railcar(x, w, mat, o = {}) {
  let s = shadowUnder(x, x + w, GY - 2) + wheel(x + 12, GY - 5, 5) + wheel(x + w - 12, GY - 5, 5) + plank(x - 2, GY - 13, w + 4, 4, "iron");
  s += sh(rect(x, GY - 13 - (o.h || 30), w, o.h || 30, 1), mat, { lo: [1.6, 1], hi: [1, 0.6] }) + sh(`M${x - 3},${GY - 13 - (o.h || 30)}Q${x + w / 2},${GY - 22 - (o.h || 30)} ${x + w + 3},${GY - 13 - (o.h || 30)}Z`, "iron", { lo: [0, 1], hi: [0, 0.6] });
  /* a door at the car's end (release 261), the windows moved along to make room */
  const ww = w - 16 - (o.door ? 14 : 0);
  for (let i = 0; i < (o.wins || 0); i++) s += winOut(x + 8 + i * (ww / o.wins), GY - 35, ww / o.wins - 5, 10, { sill: false });
  if (o.door) s += doorOut(x + w - 18, GY - 13 - (o.h || 30) + 6, 10, (o.h || 30) - 6, [C(mat, 1), C(mat, 2), C(mat, 2)]) + plank(x + w - 20, GY - 12, 14, 2, "iron");
  return s;
}
/* Release 261: every kind has a Door, Roof and Yard place at every step,
   drawn to fit the kind. A yard where there is no ground: a float moored
   on the water, a low platform beside the track, a deck the craft is
   moored to above the clouds, a ledge on the sea floor. Each returns
   { s, yard }, the yard where the Yard place's thing stands. */
function mooredFloat(cx, y, toX, toY) {
  let s = ln(`M${cx + 18},${y + 1}Q${r2((cx + 18 + toX) / 2)},${r2(Math.max(y, toY) + 6)} ${toX},${toY}`, C("rope"), 0.6);
  s += [cx - 11, cx + 11].map((x) => sh(ell(x, y + 3.4, 7, 3.4), "red", { lo: [0, 1], hi: [0, 0.6] })).join("") + plank(cx - 21, y - 1, 42, 3, "wood");
  s += at(1, ln(`M${cx - 26},${y + 6}h8M${cx + 18},${y + 7}h8`, C("water", 0), 0.6));
  return { s, yard: [cx, y - 1] };
}
function trackPlatform(cx, y) {
  const x = cx - 22;
  return { s: shadowUnder(x, x + 44, y + 7) + sh(rect(x, y, 44, 7, 0.6), "stone", { lo: [0, 1.4], hi: [0, 0.8] }) + plank(x - 1, y - 1.6, 46, 2.4, "wood"), yard: [cx, y - 1.6] };
}
function skyDeck(cx, y, toX, toY) {
  let s = ln(`M${toX},${toY}Q${r2((toX + (toX < cx ? cx - 18 : cx + 18)) / 2)},${r2(Math.max(y, toY) - 2)} ${toX < cx ? cx - 18 : cx + 18},${y}`, C("rope"), 0.5);
  s += [cx - 14, cx + 14].map((x) => fl(rect(x - 1, y, 2, 8), "woodDark")).join("") + plank(cx - 20, y - 1, 40, 3, "wood");
  s += fl(`M${cx - 26},${y + 12}c2,-5 8,-7 12,-4c3,-5 11,-6 15,-1c4,-4 12,-3 13,2c4,0 6,3 5,6h-46c-3,0 -3,-3 1,-3z`, "var(--vb-campSky-hi)");
  return { s, yard: [cx, y - 1] };
}
function seaLedge(cx, y) {
  return { s: sh(poly([[cx - 20, y + 10], [cx - 16, y + 1], [cx - 8, y - 1], [cx + 12, y - 1], [cx + 18, y + 2], [cx + 22, y + 10]]), "stone", { lo: [1.2, 1.2], hi: [0.8, 0.8] }), yard: [cx, y - 1] };
}
function dome(cx, by, r, mat = "steel", open = true) {
  let s = sh(`M${cx - r},${by}A${r},${r} 0 0 1 ${cx + r},${by}Z`, mat, { lo: [2, 1.4], hi: [1.2, 1] });
  if (open) s += fl(`M${cx - 2},${by - r}H${cx + 3}V${by - r * 0.3}H${cx - 2}Z`, "hole") + `<g transform="rotate(-30 ${cx} ${by - r * 0.6})">` + sh(rect(cx - 2.5, by - r - 8, 5, 14, 1), "brass", { lo: [0.8, 0], hi: [0.5, 0] }) + `</g>`;
  return s;
}

/* ---- the twelve kinds ----------------------------------------------- */
export const KINDS = [
  FIELD,
  { id: "tree", name: "Treehouse village", grade: "rare", steps: ["Platform", "Tree hut", "Treehouse", "Two trees", "Treetop village"], scene: { ground: "grass" },
    room: { wall: "wall-bamboo", floor: "floor-reed", win: "square", view: "view-jungle" , shelter: "open" },
    draw: (n, o) => {
      let s = "";
      if (n >= 4) s += tree(194, 110, 7) + canopy(194, 30, 34);
      if (n >= 5) s += tree(40, 110, 7) + canopy(40, 32, 32);
      s += tree(118, 120, 10) + canopy(118, 26, 44);
      s += plank(82, 80, 72, 4, "wood");
      for (let y = 86; y < 124; y += 6) s += fl(rect(84, y, 10, 1.4), "wood");
      s += ln("M84,84V124M94,84V124", C("woodDark"), 1);
      let door = null, roof = [118, 40];
      if (n >= 2) { const hh = house({ x: 96, by: 80, w: n >= 3 ? 50 : 34, h: 24, roof: "thatch", roofH: 18, wall: n >= 3 ? "bamboo" : "boards", wins: n >= 3 ? [[6, 7, 10, 9]] : [], door: [n >= 3 ? 30 : 12, 12, 18] }); s += hh.s; door = hh.door; roof = hh.roof; }
      else {
        /* the Platform's way in (release 261): a gate at the head of the ladder */
        s += ln("M97,68H150V80", C("rope"), 0.8) + [85, 96].map((x) => sh(rect(x, 62, 2.4, 18, 0.4), "woodDark", { lo: [0.6, 0], hi: 0 })).join("") + plank(83.6, 59.6, 16.2, 2.6, "woodDark");
        door = [87.4, 62, 8.6, 18];
      }
      if (n >= 3) s += pennant(121, 32, o.band || "teal", 14);
      if (n >= 4) { const h2 = house({ x: 178, by: 72, w: 32, h: 18, roof: "thatch", roofH: 14, wall: "bamboo", wins: [[11, 5, 9, 8]] }); s += plank(170, 72, 48, 3, "wood") + h2.s + bridge(154, 172, 78); }
      if (n >= 5) { const h3 = house({ x: 26, by: 74, w: 30, h: 18, roof: "thatch", roofH: 14, wall: "bamboo", wins: [[10, 5, 9, 8]] }); s += plank(18, 74, 46, 3, "wood") + h3.s + bridge(62, 84, 80) + ln("M30,56Q118,74 206,52", C("iron"), 0.4) + [50, 80, 150, 180].map((x, i) => fl(ell(x, 60 + (i % 2) * 6, 1.8), "#FFE6A6")).join(""); }
      return { body: s, door, roof, yard: [60, GY] };
    } },
  { id: "boat", name: "Houseboat", grade: "rare", steps: ["Raft", "Shanty raft", "Riverboat", "Houseboat", "Paddle steamer"], scene: { ground: "water" },
    room: { wall: "wall-planks", floor: "floor-planks", win: "round", view: "view-river" , shelter: "open" },
    draw: (n, o) => {
      let s = "", door = null, roof = null;
      const L = [0, 70, 64, 46, 32, 22][n], R = 240 - L;
      if (n <= 2) { for (let i = 0; i < 8; i++) s += sh(rect(L + i * 13, 112, 13, 9, 4.5), "wood", { lo: [0, 1.4], hi: [0, 0.8] });
        if (n === 1) {
          s += sh(poly([[104, 112], [120, 80], [120, 112]]), "cloth", { lo: [1, 0], hi: 0 }) + fl(rect(119.4, 72, 1.2, 40), "woodDark") + pennant(120, 66, o.band || "teal"), roof = [120, 70];
          /* the Raft's way in (release 261): a canvas shelter, its door at the front */
          s += sh(poly([[134, 112], [134, 98], [149, 86], [164, 98], [164, 112]]), "cloth", { lo: [1.4, 0], hi: [0.8, 0] }) + ln("M134,98L149,86L164,98", C("woodDark"), 0.8) + fl(rect(143, 98, 12, 14), "hole");
          door = [143, 98, 12, 14];
        }
        else { const hh = house({ x: 92, by: 112, w: 44, h: 24, roof: "gable", roofH: 12, roofMat: "iron", wall: "boards", wins: [[5, 6, 9, 8]], door: [26, 11, 18] }); s += hh.s + pennant(150, 84, o.band || "teal", 26); door = hh.door; roof = hh.roof; } }
      else {
        s += hull(L, R, 110, 14, n === 5 ? "red" : "woodDark");
        const hh = house({ x: L + 16, by: 110, w: R - L - 46, h: 22, roof: "flat", wall: "boards", wallMat: "cream", wins: Array.from({ length: Math.floor((R - L - 56) / 20) }, (_, i) => [8 + i * 20, 5, 10, 8]), door: [R - L - 62, 11, 18] });
        s += hh.s; door = hh.door; roof = hh.roof;
        if (n >= 4) { const h2 = house({ x: L + 34, by: 84, w: R - L - 90, h: 16, roof: "flat", wall: "boards", wallMat: "cream", wins: Array.from({ length: Math.floor((R - L - 100) / 20) }, (_, i) => [8 + i * 20, 4, 9, 7]) }); s += h2.s; roof = [L + 34 + (R - L - 90) / 2, 66]; }
        if (n >= 5) s += [L + 70, L + 84].map((x) => sh(rect(x, 34, 7, 32), "iron", { lo: [1.4, 0], hi: [0.8, 0] }) + smoke(x + 3.5, 30, "smoke")).join("") + sh(`M${R - 26},110A16,16 0 0 1 ${R + 6},110Z`, "red", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
        s += flagPole(L + 8, 110, n >= 4 ? 52 : 34, o.band || "teal");
      }
      /* the Yard (release 261): a float moored off the bow */
      const f = mooredFloat(34, 137, L + 2, n <= 2 ? 116 : 118);
      return { body: s + f.s, door, roof, yard: f.yard };
    } },
  { id: "cave", name: "Cave by a waterfall", grade: "unique", steps: ["Rock shelter", "Cave", "Cave with a door", "Waterfall cave", "Hidden headquarters"], scene: { ground: "rock" },
    room: { wall: "wall-stone", floor: "floor-rock", win: "arch", view: "view-falls" , shelter: "cave" },
    draw: (n, o) => {
      let s = sh(smooth([[2, 124], [10, 70], [40, 36], [100, 22], [160, 30], [206, 60], [226, 100], [234, 124]]), "stone", { lo: [3, 3], hi: [2, 2] }) + vines(70, 30, 5) + at(1, ln("M40,70l10,6M160,46l12,8M190,90l10,-4M30,100l12,2", C("stone", 2), 0.8));
      let door = null;
      const mouth = n === 1 ? `M80,124V104Q110,86 146,104V124Z` : `M86,124V96Q112,64 138,96V124Z`;
      s += fl(mouth, "hole");
      if (n <= 2) {
        /* the way in of the first two steps (release 261): a hide hung
           from a pole across the mouth, drawn aside; the fire before it */
        const top = n === 1 ? 100 : 96;
        s += fireRing(152, 126, 0.55) + [99, 123].map((x) => sh(rect(x, top - 2, 2.4, 126 - top, 0.4), "wood", { lo: [0.6, 0], hi: 0 })).join("") + plank(97, top - 3.4, 30, 2.4, "wood")
          + sh(`M101.4,${top - 1}H113Q109,${(top + 124) / 2} 104.6,124H101.4Z`, "leather", { lo: [1, 0], hi: [0.6, 0] });
        door = [101.4, top, 21.6, 124 - top];
      }
      if (n >= 3) { s += plank(84, 92, 56, 4, "wood") + [86, 134].map((x) => fl(rect(x, 92, 4, 32), "wood")).join("") + doorOut(100, 98, 24, 26, "woodDark", { arch: true }); door = [100, 98, 24, 26]; s += winOut(146, 100, 12, 10) + pennant(112, 58, o.band || "teal", 14); }
      if (n >= 4) s += `<g>` + inside(rect(176, 36, 26, 92), Array.from({ length: 7 }, (_, i) => fl(rect(176 + i * 4, -60, 3, 200), i % 2 ? "water" : "water-hi")).join("")) + `</g>` + fl(ell(189, 126, 26, 4), "water-hi");
      if (n >= 5) s += winOut(46, 80, 12, 10) + winOut(60, 56, 12, 10) + winOut(150, 60, 12, 10) + flagPole(130, 30, 30, o.band || "teal") + ln("M70,26V6", C("steel"), 1);
      return { body: s, door, roof: [100, 24], yard: [40, GY] };
    } },
  { id: "mountain", name: "Mountain cabin", grade: "rare", steps: ["Lean-to", "Trapper's hut", "Log cabin", "Chalet", "Summit station"], scene: { ground: "snow", peaks: true },
    room: { wall: "wall-logs", floor: "floor-planks", win: "square", view: "view-mountains" , shelter: "tent", tent: "olive" },
    draw: (n, o) => {
      let s = pine(22, GY, 70, 20, true) + pine(220, GY, 60, 18, true), door = null, roof;
      if (n === 1) {
        s += sh(poly([[86, 80], [140, 80], [148, 124], [70, 124]]), "olive", { lo: [0, 2], hi: [0, 1] }) + ln("M86,80V124M140,80V124", C("woodDark"), 1.6) + fireRing(166, GY + 4, 0.5) + pennant(140, 62, o.band || "teal"); roof = [113, 80];
        /* the Lean-to's way in (release 261): its flap rolled up over the opening */
        s += fl(rect(105, 100, 16, 24), "hole") + sh(rect(103, 96.6, 20, 3.4, 1.7), "olive", { lo: [0, 1], hi: [0, 0.6] });
        door = [105, 100, 16, 24];
      }
      else {
        const w = n === 2 ? 60 : n === 3 ? 84 : 100, x = 120 - w / 2;
        const hh = house({ x, w, h: n >= 4 ? 52 : 36, roof: "gable", roofH: n >= 4 ? 30 : 22, wall: "logs", chimney: n >= 3, snow: true, wins: n >= 3 ? [[8, 10, 14, 12], [w - 22, 10, 14, 12]].concat(n >= 4 ? [[w / 2 - 7, 6, 14, 10]] : []) : [], door: [w / 2 - 7, 14, 22] });
        s += hh.s; door = hh.door; roof = hh.roof;
        if (n >= 4) s += plank(x - 6, GY - 30, w + 12, 3, "woodDark") + Array.from({ length: Math.floor((w + 12) / 6) }, (_, i) => fl(rect(x - 5 + i * 6, GY - 38, 1.4, 8), "woodDark")).join("") + plank(x - 6, GY - 39, w + 12, 2, "woodDark");
        s += pennant(120, roof[1] - 22, o.band || "teal");
      }
      if (n >= 5) { s += house({ x: 176, w: 30, h: 24, roof: "gable", roofH: 12, wall: "boards", snow: true, wins: [[9, 6, 12, 9]] }).s + ln("M10,124L60,30", C("iron"), 0.6) + sh(rect(40, 58, 14, 10, 1), "red", { lo: [1, 1], hi: [0.6, 0.6] }) + ln("M47,58V52", C("iron"), 0.6); }
      return { body: s, door, roof, yard: [196, GY] };
    } },
  { id: "desert", name: "Desert outpost", grade: "rare", steps: ["Desert tent", "Mud hut", "Adobe house", "Courtyard house", "Oasis fort"], scene: { ground: "sand" },
    room: { wall: "wall-plaster", floor: "floor-tile", win: "arch", view: "view-dunes" , shelter: "tent", tent: "cloth", stripes: true },
    draw: (n, o) => {
      let s = "", door = null, roof;
      if (n === 1) return STYLES[1].draw(o);
      if (n === 2) { s += shadowUnder(80, 160) + sh(`M80,124V96Q120,58 160,96V124Z`, "plaster", { lo: [2, 1], hi: [1.2, 0.8] }) + doorOut(112, 102, 16, 22, "woodDark", { arch: true }) + fl(ell(96, 100, 3.6), "hole") + pennant(120, 52, o.band || "teal"); door = [112, 102, 16, 22]; roof = [120, 70]; }
      else {
        const w = n === 3 ? 80 : 64, x = 120 - w / 2;
        const hh = house({ x, w, h: n >= 4 ? 48 : 40, roof: "flat", roofMat: "plaster", wall: "plaster", wins: [[8, 12, 10, 10, true], [w - 18, 12, 10, 10, true]], door: [w / 2 - 8, 16, 24], doorArch: true });
        s += hh.s + Array.from({ length: 5 }, (_, i) => fl(rect(x + 4 + i * (w - 8) / 4, hh.top + 2, 4, 2.4), "woodDark")).join(""); door = hh.door; roof = [120, hh.top - 3];
        s += pennant(x + w - 8, hh.top - 22, o.band || "teal");
        if (n >= 4) s += [[22, 64], [176, 64]].map(([xx, ww]) => sh(rect(xx, GY - 22, ww - 22, 22), "plaster", { lo: [1.4, 0.6], hi: [1, 0.4] })).join("") + palm(46, GY - 20, 46, -1) + palm(190, GY - 20, 40, 1);
        if (n >= 5) s += [12, 212].map((xx) => sh(rect(xx, GY - 56, 18, 56), "plaster", { lo: [1.4, 0.8], hi: [1, 0.6] }) + Array.from({ length: 3 }, (_, i) => fl(rect(xx + i * 7, GY - 60, 4, 4), "plaster")).join("") + winOut(xx + 6, GY - 44, 6, 9, { arch: true, sill: false })).join("") + water(150, GY + 6, 50, 8);
      }
      return { body: s, door, roof, yard: [204, GY] };
    } },
  { id: "lighthouse", name: "Lighthouse", grade: "unique", steps: ["Beacon fire", "Day mark", "Harbor light", "Lighthouse", "Light station"], scene: { ground: "rock", sea: true },
    room: { wall: "wall-whitewash", floor: "floor-planks", win: "round", view: "view-sea" , shelter: "open" },
    draw: (n, o) => {
      let s = "", door = null, roof = null;
      if (n === 1) {
        s += stones(100, GY - 16, 40, 16) + `<g class="fire-glow">${glow(120, GY - 26, 26, "#FFB347", 0.55)}</g>` + flame(120, GY - 16, 22, 9, "flicker"); roof = [120, GY - 40];
        /* the Beacon fire's way in (release 261): the stone store that keeps its fuel */
        const st = house({ x: 52, w: 28, h: 18, roof: "gable", roofH: 10, roofMat: "woodDark", wall: "stones", door: [9.5, 9, 14] });
        s += st.s; door = st.door;
      }
      if (n === 2) { s += sh(`M108,124L114,50H126L132,124Z`, "cream", { lo: [1.4, 0], hi: [1, 0] }) + inside(`M108,124L114,50H126L132,124Z`, fl(rect(100, 70, 40, 14), "red") + fl(rect(100, 98, 40, 14), "red")) + sh(poly([[110, 50], [120, 36], [130, 50]]), "red", { lo: [0.8, 0.8], hi: 0 }) + doorOut(116, 110, 8, 14, "woodDark"); roof = [120, 36]; door = [116, 110, 8, 14]; }
      if (n >= 3) { const h = n === 3 ? 66 : 92; s += lighthouse(n >= 4 ? 150 : 120, GY, h, true); door = [(n >= 4 ? 150 : 120) - 4, GY - 12, 8, 12]; roof = [n >= 4 ? 150 : 120, GY - h - 6]; }
      if (n >= 4) { const hh = house({ x: 52, w: 60, h: 28, roof: "gable", roofH: 16, roofMat: "red", wall: "plaster", wallMat: "cream", wins: [[8, 8, 12, 10]], door: [36, 13, 22] }); s += hh.s; door = hh.door; }
      if (n >= 5) s += house({ x: 192, w: 34, h: 22, roof: "gable", roofH: 12, roofMat: "red", wall: "plaster", wallMat: "cream", wins: [[11, 6, 12, 9]] }).s + flagPole(30, GY, 50, o.band || "teal");
      if (n >= 2 && n < 5) s += pennant(n === 2 ? 132 : 70, n === 2 ? 90 : 70, o.band || "teal");
      return { body: s, door, roof, yard: [22, GY] };
    } },
  { id: "train", name: "Train car", grade: "unique", steps: ["Handcar", "Caboose", "Sleeper car", "Two cars", "Field train"], scene: { ground: "grass", rails: true },
    room: { wall: "wall-planks", floor: "floor-herring", win: "long", view: "view-mountains" , shelter: "open" },
    draw: (n, o) => {
      let s = "", door = null, roof = null;
      /* the Yard (release 261): a low platform beside the track */
      const pf = trackPlatform(100.5, 134);
      if (n === 1) {
        s += plank(96, GY - 13, 48, 4, "wood") + wheel(106, GY - 5, 5) + wheel(134, GY - 5, 5) + sh(rect(118, GY - 30, 4, 17), "iron", { lo: [1, 0], hi: 0 }) + ln("M104,96L136,90", C("iron"), 1.6) + pennant(120, 78, o.band || "teal", 12); roof = [120, 92];
        /* the Handcar's door (release 261): its tool locker */
        s += sh(rect(126, 97, 16, 14, 0.8), "woodDark", { lo: [1, 0.8], hi: [0.6, 0.5] }) + doorOut(129, 98.6, 10, 12.4, "wood");
        door = [129, 98.6, 10, 12.4];
      }
      if (n >= 2) { s += railcar(n === 2 ? 92 : 70, n === 2 ? 56 : 100, "red", { h: 32, wins: n === 2 ? 2 : 4, door: n >= 3 }); door = n === 2 ? [114, GY - 41, 12, 28] : [152, GY - 39, 10, 26]; roof = [n === 2 ? 120 : 120, GY - 52]; if (n === 2) s += sh(rect(108, GY - 58, 24, 14, 1), "red", { lo: [1, 0.6], hi: [0.6, 0.4] }) + winOut(112, GY - 54, 16, 6, { sill: false }) + doorOut(114, GY - 41, 12, 28, "red-lo"); }
      if (n >= 4) s += railcar(174, 60, "#2F5C9A", { h: 28, wins: 2 });
      if (n >= 5) s += railcar(4, 62, "iron", { h: 26, wins: 0 }) + sh(`M14,${GY - 39}V${GY - 60}H24V${GY - 39}Z`, "iron", { lo: [1, 0], hi: 0 }) + smoke(19, GY - 64, "smoke") + flagPole(60, GY - 39, 24, o.band || "teal");
      if (n >= 3 && n < 5) s += pennant(160, GY - 66, o.band || "teal");
      return { body: s + pf.s, door, roof, yard: pf.yard };
    } },
  { id: "airship", name: "Airship", grade: "revolutionary", how: "Earned with the achievement 100 wpm, never sold", steps: ["Kite balloon", "Basket balloon", "Blimp", "Airship", "Sky station"], scene: { ground: "clouds" },
    room: { wall: "wall-ticking", floor: "floor-planks", win: "gondola", view: "view-clouds" , shelter: "open" },
    draw: (n, o) => {
      const band = bandTones(bandHex(o.band || "teal"));
      let s = "", roof = null, door = null, deck;
      /* release 261: a way in at every step (the basket's or the
         gondola's door), and the Yard on a deck the craft is moored to
         above the clouds; the country flag flies from a short staff off
         the basket or the gondola's stern (COUNTRY_FLAG) */
      if (n === 1) {
        /* a kite balloon with its observer's basket, tethered at a slant to its winch deck */
        deck = skyDeck(60, 130, 120, 102);
        s += deck.s + sh(`M120,40L134,62L120,82L106,62Z`, band, { lo: [1.4, 1.4], hi: [0.8, 0.8] }) + ln("M106,62q-6,8 0,14q6,8 0,14", C(band[2]), 0.8)
          + ln("M114,89L120,82L126,89", C("rope"), 0.5) + sh(rect(112, 89, 16, 13, 1), "straw", { lo: [1.2, 1], hi: [0.8, 0.6] }) + doorOut(115, 90.6, 7, 11, "woodDark");
        door = [115, 90.6, 7, 11]; roof = [120, 40];
      }
      if (n === 2) {
        deck = skyDeck(60, 130, 108, 111);
        s += deck.s + sh(smooth([[120, 20], [146, 34], [150, 60], [132, 82], [108, 82], [90, 60], [94, 34]]), band, { lo: [3, 3], hi: [2, 2] }) + inside(smooth([[120, 20], [146, 34], [150, 60], [132, 82], [108, 82], [90, 60], [94, 34]]), [108, 132].map((x) => fl(rect(x - 3, 0, 6, 100), "cream")).join(""))
          + ln("M110,82L111,96M130,82L129,96", C("rope"), 0.6) + sh(rect(108, 96, 24, 15, 1), "straw", { lo: [1.2, 1], hi: [0.8, 0.6] }) + doorOut(111, 98, 8, 12, "woodDark");
        door = [111, 98, 8, 12]; roof = [120, 20];
      }
      if (n >= 3) {
        const L = n === 3 ? 60 : 30, R = 240 - L;
        const gw = n === 3 ? 40 : 70, x0 = 120 - gw / 2;
        deck = n === 5 ? skyDeck(196, 130, x0 + gw, 108) : skyDeck(60, 130, x0, 108);
        s += deck.s;
        s += sh(`M${L},56C${L},36 ${L + 40},28 120,28C${R - 30},28 ${R},38 ${R},56C${R},74 ${R - 30},84 120,84C${L + 40},84 ${L},76 ${L},56Z`, "steel", { lo: [3, 3], hi: [2, 2] })
          + sh(poly([[R - 8, 50], [R + 12, 36], [R + 12, 50]]), band, { lo: [0.8, 0.8], hi: 0 }) + sh(poly([[R - 8, 62], [R + 12, 76], [R + 12, 62]]), band, { lo: [0.8, 0.8], hi: 0 })
          + at(1, [0.3, 0.5, 0.7].map((u) => ln(`M${r2(L + (R - L) * u)},30Q${r2(L + (R - L) * u + 4)},56 ${r2(L + (R - L) * u)},83`, C("steel", 2), 0.6)).join(""));
        /* the gondola: its door at the bow, the windows after it */
        const nw = Math.floor((gw - 12) / 12), step = (gw - 16) / nw;
        s += ln(`M${x0},84L${x0 + 4},94M${x0 + gw},84L${x0 + gw - 4},94`, C("rope"), 0.6) + sh(rect(x0, 94, gw, 14, 3), "woodDark", { lo: [1.2, 1], hi: [0.8, 0.6] })
          + doorOut(x0 + 3.4, 95.6, 7, 11, "wood") + Array.from({ length: nw }, (_, i) => winOut(r2(x0 + 13 + i * step), 97, 8, 6, { sill: false })).join("");
        door = [x0 + 3.4, 95.6, 7, 11]; roof = [120, 28];
        if (n >= 4) s += [L + 10, R - 10].map((x) => sh(ell(x, 86, 4), "iron", { lo: [0.8, 0.8], hi: 0 }) + `<g class="prop" style="transform-origin:${x}px 86px">` + fl(rect(x - 0.8, 76, 1.6, 20, 0.8), "iron") + `</g>`).join("");
        if (n >= 5) s += sh(smooth([[10, 140], [30, 118], [70, 112], [100, 124], [100, 150], [10, 150]]), "cream", { lo: [0, 2], hi: [0, 1] }) + house({ x: 34, by: 120, w: 34, h: 18, roof: "dome", roofH: 10, wall: "steel", wins: [[11, 5, 12, 7]] }).s + ln("M86,120V96", C("steel"), 0.8) + ln("M68,104L86,96L104,104", C("rope"), 0.5);
      }
      return { body: s, door, roof, yard: deck.yard };
    } },
  { id: "sub", name: "Submarine", grade: "revolutionary", how: "Earned with the achievement Year of practice, never sold", steps: ["Diving bell", "Little sub", "Submarine", "Deep-sea sub", "Sea base"], scene: { ground: "deep" },
    room: { wall: "wall-rivets", floor: "floor-metal", win: "round", view: "view-deep" , shelter: "bell" },
    draw: (n, o) => {
      let s = "", roof = null, door = null;
      /* release 261: a hatch at every step, and the Yard on a ledge of
         the sea floor; the country flag flies from a staff off the
         bell's side, then from the conning tower's after deck */
      const ledge = seaLedge(30, 129);
      s += ledge.s;
      if (n === 1) {
        s += ln("M120,0V40", C("iron"), 0.8) + sh(`M100,90V64C100,48 108,40 120,40C132,40 140,48 140,64V90Z`, "brass", { lo: [2, 1], hi: [1.2, 0.8] }) + porthole(120, 64, 7) + fl(rect(98, 88, 44, 3, 1), "iron") + doorOut(115, 73, 10, 15, "iron", { arch: true });
        door = [115, 73, 10, 15]; roof = [120, 40];
      }
      else {
        const L = [0, 0, 84, 50, 30, 30][n], R = 240 - L, cy = n === 5 ? 64 : 80, h = n === 2 ? 16 : 22, mat = n >= 4 ? "pumpkin" : "#E2B227", T = cy - h - 16;
        s += sh(`M${L},${cy}C${L},${cy - h} ${L + 20},${cy - h} ${L + 30},${cy - h}H${R - 24}C${R},${cy - h} ${R + 6},${cy} ${R},${cy + h * 0.4}C${R - 6},${cy + h} ${R - 20},${cy + h} ${R - 30},${cy + h}H${L + 20}C${L + 6},${cy + h} ${L},${cy + 6} ${L},${cy}Z`, mat, { lo: [2, 2.4], hi: [1.2, 1.4] });
        /* the conning tower, with a lower deck aft of it for the flag's staff */
        s += sh(rect(96, T + 7, 16, 11, 1.4), mat, { lo: [1, 0.8], hi: [0.6, 0.5] }) + sh(rect(120 - 10, T, 22, 17, 3), mat, { lo: [1.2, 1], hi: [0.8, 0.6] }) + ln(`M126,${T}V${T - 12}H132`, C("steel"), 1) + porthole(127, T + 8, 3.6) + doorOut(114.6, T + 3, 7, 13, "iron", { arch: true });
        door = [114.6, T + 3, 7, 13];
        for (let i = 0; i < Math.floor((R - L - 60) / 22); i++) s += porthole(L + 40 + i * 22, cy, 5);
        s += `<g class="prop" style="transform-origin:${L - 2}px ${cy}px">` + fl(rect(L - 3, cy - 9, 2, 18, 1), "iron") + `</g>`;
        roof = [121, T - 12];
        if (n >= 4) s += flagPole(140, cy - h, 20, o.band || "teal", 12);
        if (n >= 5) s += [56, 146].map((x) => sh(`M${x},150V128C${x},110 ${x + 18},104 ${x + 36},104C${x + 54},104 ${x + 72},110 ${x + 72},128V150Z`, "steel", { lo: [2, 1.4], hi: [1.2, 1] }) + porthole(x + 22, 124, 5) + porthole(x + 50, 124, 5)).join("") + ln("M128,126H146", C("steel"), 4);
      }
      return { body: s + at(1, [[60, 30], [70, 18], [180, 40], [186, 28]].map(([x, y], i) => ln(ell(x, y, 1 + i % 2), "rgba(255,255,255,.6)", 0.5)).join("")), door, roof, yard: ledge.yard };
    } },
  { id: "castle", name: "Castle keep", grade: "unique", steps: ["Palisade", "Watchtower", "Keep", "Walled keep", "Castle"], scene: { ground: "grass" },
    room: { wall: "wall-stone", floor: "floor-flag", win: "arch", view: "view-mountains" , shelter: "open" },
    draw: (n, o) => {
      let s = "", door = null, roof = null;
      const crenel = (x, y, w, mat = "stone") => boxes(Array.from({ length: Math.floor(w / 8) + 1 }, (_, i) => [x + i * 8, y - 5, 5, 5]), mat, [0.8, 0.6], [0.5, 0.4]);
      if (n === 1) { for (let x = 60; x < 180; x += 7) s += sh(`M${x},124V90L${x + 3.5},84L${x + 7},90V124Z`, "wood", { lo: [1.2, 0], hi: [0.8, 0] }); s += doorOut(108, 96, 24, 28) + pennant(120, 66, o.band || "teal"); door = [108, 96, 24, 28]; roof = [120, 84]; }
      if (n === 2) {
        /* the Watchtower's way in (release 261): a door in its hut, and a ladder up the leg to it */
        const hut = house({ x: 98, by: 70, w: 44, h: 22, roof: "gable", roofH: 14, wall: "boards", wins: [[18, 6, 12, 9]], door: [3, 10, 16] });
        s += [104, 136].map((x) => fl(rect(x, 70, 3, 54), "woodDark")).join("") + ln("M104,124L139,74M139,124L104,74", C("woodDark"), 1) + hut.s + pennant(120, 22, o.band || "teal"); roof = [120, 34]; door = hut.door;
        s += ln("M95,124V70M101,124V70", C("wood"), 1) + ln(Array.from({ length: 9 }, (_, i) => `M95,${118 - i * 6}H101`).join(""), C("wood"), 0.8);
      }
      if (n >= 3) {
        if (n >= 4) s += stones(14, GY - 34, 212, 34, "stone", 8.5, 17) + crenel(14, GY - 34, 212);
        if (n >= 5) s += [8, 204].map((x) => stones(x, GY - 72, 28, 72, "stone", 9, 14) + crenel(x, GY - 72, 28) + winOut(x + 10, GY - 56, 7, 10, { arch: true, sill: false })).join("");
        s += stones(86, GY - 84, 68, 84, "stone", 8.4, 17) + crenel(86, GY - 84, 68) + winOut(100, GY - 70, 10, 14, { arch: true }) + winOut(130, GY - 70, 10, 14, { arch: true }) + doorOut(108, GY - 28, 24, 28, "woodDark", { arch: true });
        door = [108, GY - 28, 24, 28]; roof = [120, GY - 89]; s += flagPole(120, GY - 89, 30, o.band || "teal");
      }
      return { body: s, door, roof, yard: [n >= 4 ? 222 : 200, GY] };
    } },
  { id: "observatory", name: "Observatory", grade: "unique", steps: ["Telescope", "Star hut", "Dome", "Twin domes", "Observatory"], scene: { ground: "grass", night: true },
    room: { wall: "wall-maps", floor: "floor-check", win: "arch", view: "view-stars" , shelter: "open" },
    draw: (n, o) => {
      let s = "", door = null, roof = null;
      if (n === 1) { s += ln("M110,124L118,98M130,124L122,98M120,124V98", C("woodDark"), 1.2) + `<g transform="rotate(-35 120 96)">` + metal(rect(104, 92, 34, 7, 2), "brass") + fl(ell(138, 95.5, 2, 3.5), "iron") + `</g>` + pennant(140, 96, o.band || "teal"); roof = [120, 92];
        /* the Telescope's door (release 261): the cabinet its instruments are kept in */
        s += shadowUnder(88, 104) + sh(rect(88, 102, 16, 22, 0.8), "woodDark", { lo: [1, 0.8], hi: [0.6, 0.5] }) + doorOut(91, 104.4, 10, 18.6, "wood");
        door = [91, 104.4, 10, 18.6];
      }
      if (n === 2) { const hh = house({ x: 96, w: 48, h: 30, roof: "gable", roofH: 14, wall: "boards", wins: [[6, 8, 10, 9]], door: [28, 13, 20] }); s += hh.s + `<g transform="rotate(-35 136 78)">` + metal(rect(126, 75, 24, 5, 2), "brass") + `</g>` + pennant(102, 66, o.band || "teal"); door = hh.door; roof = hh.roof; }
      if (n >= 3) {
        const one = (cx, r, h) => stones(cx - r, GY - h, 2 * r, h, "cream", 6, 10) + dome(cx, GY - h, r, "steel");
        if (n >= 4) s += one(190, 20, 24);
        if (n >= 5) s += house({ x: 18, w: 60, h: 30, roof: "flat", wall: "brick", wins: [[8, 8, 12, 12, true], [38, 8, 12, 12, true]] }).s + ln("M48,90V70", C("steel"), 0.8);
        s += one(120, 30, 34) + doorOut(112, GY - 22, 16, 22, "woodDark", { arch: true }) + pennant(150, GY - 74, o.band || "teal");
        door = [112, GY - 22, 16, 22]; roof = [120, GY - 64];
      }
      return { body: s, door, roof, yard: [210, GY] };
    } },
  { id: "ruin", name: "Jungle ruin", grade: "unique", steps: ["Fallen stones", "Stone stair", "Old shrine", "Vine-clad ruin", "Ruin headquarters"], scene: { ground: "grass", trees: "jungle" },
    room: { wall: "wall-stone", floor: "floor-flag", win: "arch", view: "view-jungle" , shelter: "open" },
    draw: (n, o) => {
      let s = broadleaf(20, GY, 90, 26, "pine") + broadleaf(222, GY, 80, 24, "pine"), door = null, roof = null;
      const steps = (k) => Array.from({ length: k }, (_, i) => stones(70 + i * 8, GY - (i + 1) * 9, 100 - i * 16, 9, "moss", 9, 14)).join("");
      if (n === 1) {
        s += rock(90, GY, 20, 14, "moss") + rock(130, GY, 16, 10, "stone") + sh(rect(104, 112, 26, 12, 1), "stone", { lo: [1, 1], hi: [0.6, 0.6] }) + pennant(118, 92, o.band || "teal"); roof = [118, 104];
        /* the Fallen stones' way in (release 261): a doorway still standing */
        s += [158, 175].map((x) => sh(rect(x, 98, 5, 26, 0.6), "stone", { lo: [1, 0], hi: [0.6, 0] })).join("") + sh(rect(155, 93, 28, 5, 0.8), "moss", { lo: [0, 1], hi: [0, 0.6] });
        door = [163, 99, 12, 25];
      }
      if (n >= 2) s += steps(n === 2 ? 3 : 4);
      if (n === 2) {
        /* the Stone stair's way in (release 261): a doorway on its top step */
        s += [105, 130].map((x) => sh(rect(x, 73, 5, 24, 0.6), "stone", { lo: [1, 0], hi: [0.6, 0] })).join("") + sh(rect(102, 68, 36, 5, 0.8), "moss", { lo: [0, 1], hi: [0, 0.6] }) + pennant(134, 54, o.band || "teal");
        door = [110, 75, 20, 22]; roof = [120, 68];
      }
      if (n >= 3) { s += stones(96, GY - 70, 48, 34, "moss", 8, 12) + sh(poly([[90, GY - 70], [120, GY - 92], [150, GY - 70]]), "moss", { lo: [1.4, 1.4], hi: [1, 1] }) + fl(`M112,${GY - 36}V${GY - 52}Q120,${GY - 62} 128,${GY - 52}V${GY - 36}Z`, "hole"); door = [112, GY - 58, 16, 22]; roof = [120, GY - 92]; s += pennant(144, GY - 100, o.band || "teal"); }
      if (n >= 4) s += vines(94, GY - 70, 7) + vines(72, GY - 36, 4);
      if (n >= 5) s += [30, 186].map((x) => stones(x, GY - 50, 24, 50, "moss", 8, 12) + sh(rect(x - 3, GY - 54, 30, 5, 1), "moss", { lo: [0, 1], hi: 0 })).join("") + winOut(36, GY - 40, 12, 10, { arch: true }) + winOut(192, GY - 40, 12, 10, { arch: true });
      return { body: s, door, roof, yard: [60, GY] };
    } },
];

/* ---- a whole scene -------------------------------------------------- */
function setting(sc = {}) {
  if (sc.ground === "deep") {
    return `<path d="${rect(0, 0, W, H)}" fill="${C("deep")}"/>` + `<path d="${rect(0, 0, W, 24)}" fill="${C("deep", 0)}"/>` + at(1, [[30, 0], [90, 0], [160, 0]].map(([x]) => `<path d="${poly([[x, 0], [x + 14, 0], [x + 50, 150], [x + 26, 150]])}" fill="#fff" fill-opacity=".05"/>`).join(""))
      + fl(smooth([[-10, 136], [60, 130], [140, 138], [250, 130], [250, 160], [-10, 160]]), "sand-lo") + [[20, 140], [200, 138], [226, 142]].map(([x, y], i) => ln(`M${x},${y}c-3,-8 3,-14 0,-22`, C("leaf"), 1.6)).join("");
  }
  let s = sky(sc);
  if (sc.peaks) s += fl(poly([[-10, 104], [40, 48], [76, 84], [126, 34], [180, 90], [210, 60], [250, 100], [250, 130], [-10, 130]]), "stone-lo") + fl(poly([[126, 34], [114, 50], [122, 48], [130, 54], [136, 46]]), "snow") + fl(poly([[40, 48], [32, 60], [42, 58], [48, 60]]), "snow");
  else if (sc.ground !== "clouds") s += hills();
  if (sc.sea) s += water(0, 100, 240, 30);
  if (sc.ground === "clouds") return s + fl(smooth([[-10, 128], [30, 116], [80, 124], [130, 112], [180, 122], [250, 114], [250, 160], [-10, 160]]), "var(--vb-campSky-hi)");
  if (sc.ground === "water") return s + fl(smooth([[-10, 96], [60, 90], [140, 96], [250, 90], [250, 104], [-10, 104]]), "grass") + water(0, 102, 240, 48);
  s += ground(sc.ground);
  if (sc.rails) s += fl(rect(0, GY - 2, 240, 2), "iron") + at(1, Array.from({ length: 24 }, (_, i) => fl(rect(i * 10 + 2, GY - 1, 5, 3), "woodDark")).join(""));
  if (!sc.ground || sc.ground === "grass") s += tufts([[30, GY + 6], [180, GY + 10], [220, GY + 4], [90, GY + 14]]);
  return s;
}
/* The Roof place's thing stands on the peak, 0.55 of its drawing, its
   foot 4 under the peak's point: this box, in the outside's units. */
export const roofBox = (roof) => ({ x: roof[0] + 6 - 13.2, y: Math.max(roof[1], 19) + 4 - 22, w: 26.4, h: 22 });
const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/* The Country flag place (release 240): where its pole stands in each
   kind at each step and in each style, [x, foot], the cloth flying to
   the right of the pole's top. Found on open ground (or a deck), clear
   of the building, the Door, Roof and Yard places' things, the kind's
   own flags and the next step's scaffolding, nearest the door (the
   cave's first two steps by hand, clear of its mouth);
   scripts/check-quarters-items.mjs holds every one of them clear. Where
   there is no ground (release 261), [x, foot, height, brace]: a short
   staff of that height, braced to the hull at x = brace (the balloon's
   basket, the gondola's stern, the bell's side) or standing on a deck
   (brace null: the submarine's tower), so the flag flies at every kind
   and step. */
export const COUNTRY_FLAG = Object.freeze({
  "field:1": [72, 125], "field:2": [64, 125], "field:3": [210, 125], "field:4": [54, 125], "field:5": [220, 125],
  "tree:1": [130, 125], "tree:2": [130, 125], "tree:3": [132, 125], "tree:4": [132, 125], "tree:5": [132, 125],
  "boat:1": [78, 112], "boat:2": [67, 112], "boat:3": [169, 110], "boat:4": [159, 110], "boat:5": [191, 110],
  "cave:1": [170, 125], "cave:2": [170, 125], "cave:3": [126, 125], "cave:4": [126, 125], "cave:5": [220, 125],
  "mountain:1": [150, 125], "mountain:2": [156, 125], "mountain:3": [56, 125], "mountain:4": [54, 125], "mountain:5": [44, 125],
  "desert:1": [220, 125], "desert:2": [162, 125], "desert:3": [162, 125], "desert:4": [154, 125], "desert:5": [154, 125],
  "lighthouse:1": [142, 125], "lighthouse:2": [148, 125], "lighthouse:3": [138, 125], "lighthouse:4": [168, 125], "lighthouse:5": [168, 125],
  "train:1": [162, 125], "train:2": [152, 125], "train:3": [50, 125], "train:4": [50, 125], "train:5": [68, 125],
  "airship:1": [132, 101, 16, 128], "airship:2": [136, 109, 16, 132], "airship:3": [144, 106, 16, 140], "airship:4": [159, 106, 16, 155], "airship:5": [159, 106, 16, 155],
  "sub:1": [146, 80, 18, 140], "sub:2": [99, 55, 18, null], "sub:3": [99, 49, 18, null], "sub:4": [99, 49, 18, null], "sub:5": [99, 33, 18, null],
  "castle:1": [220, 125], "castle:2": [142, 125], "castle:3": [156, 125], "castle:4": [164, 90], "castle:5": [164, 90],
  "observatory:1": [160, 125], "observatory:2": [152, 125], "observatory:3": [152, 125], "observatory:4": [70, 125], "observatory:5": [152, 125],
  "ruin:1": [82, 125], "ruin:2": [168, 125], "ruin:3": [168, 125], "ruin:4": [168, 125], "ruin:5": [164, 125],
  "style-hammock": [220, 125], "style-desert-tent": [220, 125], "style-snow-tent": [56, 125], "style-stilt": [152, 98], "style-treehut": [160, 125],
  "style-beach": [54, 125], "style-garden": [160, 125], "style-mtn-lodge": [220, 125], "style-longhouse": [190, 125], "style-bunker": [26, 125],
  "style-stockade": [220, 125], "style-lighthouse-hq": [168, 125],
});
export const countryFlagAt = (kind, step) => COUNTRY_FLAG[kind.fam === "styles" ? kind.id : `${kind.id}:${step}`] || null;
export const FLAG_POLE = 32, FLAG_W = 14, FLAG_H = 10.5;
/* The country flag on its pole: the pole in the theme's ink, a brass
   finial, the flag's own drawing (lib/og/flags.js, as your picture
   flies it) with a soft fold over it and a fine ink edge, waving a
   little. cc: its code; dir: where the flags are served. h: a staff's
   height where there is no ground (no shadow under it); brace: the x of
   the hull it is braced to, two ink stays across. */
export function countryFlag(x, by, cc, dir, h = 0, brace = null) {
  const src = flagSrc(cc, dir);
  if (!src) return "";
  const pole = h || FLAG_POLE, top = by - pole, fx = x + 0.7, fy = top + 1, id = uid("cfold");
  const box = `x="${r2(fx)}" y="${r2(fy)}" width="${FLAG_W}" height="${FLAG_H}"`;
  const foot = h ? (brace != null ? `<path d="${rect(Math.min(brace, x) - 0.2, by - 2, Math.abs(x - brace) + 0.4, 1.1)}${rect(Math.min(brace, x) - 0.2, by - 7, Math.abs(x - brace) + 0.4, 1.1)}" fill="var(--q-ink)"/>` : "")
    : `<path d="${poly([[x - 3, by + 0.6], [x + 5, by + 0.6], [x + 7, by + 2], [x - 1, by + 2]])}" fill="var(--vb-shadow)"/>`;
  return `<g data-q-fixed="country-flag" data-flag="${cc}">` + foot
    + `<path d="${rect(x - 0.75, top, 1.5, pole, 0.6)}" fill="var(--q-ink)"/>` + fl(ell(x, top - 0.6, 1.5), "brass")
    + `<g class="wave" style="transform-origin:${r2(fx)}px ${r2(fy + FLAG_H / 2)}px"><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>`
    + `<image href="${src}" ${box} preserveAspectRatio="none"/><rect ${box} fill="url(#${id})"/><rect ${box} fill="none" stroke="var(--q-ink)" stroke-opacity=".35" stroke-width=".4"/></g></g>`;
}

/* The scene: the setting, the building to its step, and the things in
   the Door, Roof, Yard and Country flag places. o.places: { door, roof,
   yard, flag } (flag: a country flag's id, "flag-cc-fr"); o.flagDir:
   where the flags are served. A kind's own flag where the Roof place's
   thing goes (the owner, November 30, 2026: "the birdhouse covers my
   flag") moves to the thing's right, its pole run down behind the
   building (kit.mjs flagsMove), so both show at every kind and step. */
export function sceneBody(kind, step, o = {}) {
  const pl = o.places || {};
  const draw = () => (kind.fam === "styles" ? kind.draw(o) : kind.draw(step, o));
  flagsMove();
  let r = draw();
  if (pl.roof && r.roof && BYID[pl.roof]) {
    const rb = roofBox(r.roof), at = new Set(FLAGS_DRAWN.map((f, i) => (meets(f, rb) ? i : -1)).filter((i) => i >= 0));
    if (at.size) { flagsMove({ at, x: r2(rb.x + rb.w + 3), bottom: Math.min(GY, r.roof[1] + 42) }); r = draw(); }
  }
  let s = setting(kind.scene) + FLAGS_BEHIND.join("") + r.body;
  flagsMove();
  const tag = (id, place, body) => `<g data-q-item="${id}" data-q-place="${place}">${body}</g>`;  const put = (id, place, at2, k, dy = 44) => { const it = BYID[id]; if (!it || !at2) return ""; return tag(id, place, `<g transform="translate(${r2(at2[0] - 24 * k)} ${r2(at2[1] - dy * k)}) scale(${k})">${it.draw({ band: o.band })}</g>`); };
  if (pl.door && r.door && BYID[pl.door]) { const [x, y, w, h] = r.door, k = h / DOOR_BOX.h; s += tag(pl.door, "door", `<g transform="translate(${r2(x - DOOR_BOX.x * k)} ${r2(y - DOOR_BOX.y * k)}) scale(${r2(k)})">${BYID[pl.door].draw({ band: o.band })}</g>`); }
  /* held inside the picture: a peak near the top (the Sea base's
     periscope) lowers the thing to fit */
  if (pl.roof && r.roof) s += put(pl.roof, "roof", [r.roof[0] + 6, Math.max(r.roof[1], 19) + 4], 0.55, 40);
  if (pl.yard && r.yard) s += put(pl.yard, "yard", r.yard, 0.62);
  /* the country flag from the place itself ("flag-cc-fr"), so a public
     page draws it from the published summary as this page does */
  const cc = pl.flag ? o.flag || (/^flag-cc-([a-z]{2})$/.exec(pl.flag) || [])[1] : "";
  const cf = cc ? countryFlagAt(kind, step) : null;
  if (cf) s += countryFlag(cf[0], cf[1], cc, o.flagDir, cf[2], cf[3]);
  return s;
}
export const scene = (kind, step, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${kind.name}${kind.steps ? `, ${kind.steps[step - 1]}` : ""}">${sceneBody(kind, step, o)}</svg>`;
