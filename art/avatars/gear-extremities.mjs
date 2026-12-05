/* Worn gear for the hands, feet and wrists of the new bodies (D16a):
   twelve gloves, twelve pairs of footwear and eight wrist items, each a
   data entry { id, name, grade, slot, wear, edge } that body.mjs takes
   as svg(name, { wear }).

   Every item is drawn from the same parts as the hand or foot it covers
   (HP and FOOT below repeat body.mjs's HANDS and FOOT, in one winding so
   they can be stroked as one shape), so it fits every pose and every
   ape. The frame is the body's: wrist or ankle at the origin, the hand
   pointing down +y, the front toward +x.

   Edge. A bare kit material rarely keeps 3:1 on both pages, so every
   item's outer edge is the theme's ink (var(--ink-c)), a keyline drawn
   under its fill with paint-order. The fill sits inside it in the kit's
   tones (var(--vb-<m>), -hi, -lo). Against the ink body the keyline
   vanishes and the fill reads alone; against a page it is the edge.

   Detail ladder: a draw function reads ctx.tier (0 flat below 48 px, 1
   from 48, 2 from 96); wearFor(item, size) sets it. Default is 2. */


import { HANDS, FOOT } from "./body.mjs";

const INK = "var(--ink-c)", BODYC = "var(--body-c, var(--ink-c))";
const T = (m) => ({ hi: `var(--vb-${m}-hi)`, b: `var(--vb-${m})`, lo: `var(--vb-${m}-lo)` });
const C = Object.fromEntries(["leather", "cork", "night", "moss", "pine", "blue", "red", "rose", "gold", "marigold", "pumpkin", "iron", "steel", "snow", "cream", "cloth", "brass", "wood", "woodDark", "sand", "straw", "clay", "water", "rope", "canvas", "olive", "plaster"].map((m) => [m, T(m)]));

/* ---- the body's own parts ------------------------------------------- */
const FD = FOOT.parts[0];
/* the body's digits, rounded to whole units: half a unit is a tenth of a pixel at 96 */
const whole = (d) => d.replace(/-?\d+\.\d+/g, (n) => Math.round(n));
const HAND_PARTS = (kind) => HANDS[kind].parts.map(whole);

/* ---- drawing helpers, kept short: an item is paid for in bytes ------- */
const R = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const P = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
/* a group whose shapes all take the keyline, painted under their fills */
const og = (w, ...kids) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${kids.join("")}</g>`;
/* strokes of one width, each [color, path]; dots are zero-length lines */
const Ls = (w, ...ls) => `<g fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ls.map(([c, d]) => `<path d="${d}" stroke="${c}"/>`).join("")}</g>`;
const dots = (c, r, pts) => Ls(r * 2, [c, pts.map(([x, y]) => `M${x},${y}h.1`).join("")]);
const circ = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
let uid = 0;
const tierOf = (c) => c.tier ?? 2;

/* ====================================================================
   GLOVES. draw.hand redraws the glove over the hand with its keyline,
   then adds its own marks. wear.hands is what body.mjs paints itself.
   ==================================================================== */
const CUFF = [-40, -28, 80, 18, 8];
/* Per hand shape, where things sit (the hand frame: wrist at the origin,
   fingers along +y, except the typing hand, whose fingers curl toward -x,
   and the holding hand, whose fingers wrap toward +x):
   KNUCKLES the finger bases, BACK a shift for marks on the back of the
   hand, TIPS the fingertips (a rect to keep the glove from covering them
   when fingerless, [x, y, w, h], and the hem line between). */
const KNUCKLES = { knuckle: [[-24, 8], [-8, 8], [8, 8], [24, 8]], open: [[-27, 23], [-9, 25], [9, 25], [27, 23]], type: [[-14, 32], [-14, 43], [-14, 54], [-14, 65]], hold: [[24, 6], [24, 19], [22, 32]], rest: [[-10, 54], [-3, 56], [4, 58], [10, 60]], ball: [[24, 6], [24, 19], [22, 32]] };
const BACK = { knuckle: [0, 0], open: [0, 0], type: [-6, 22], hold: [0, 0], ball: [0, 0], rest: [0, 0] };
const KEEP = { knuckle: [-80, -60, 160, 86, "M-24,26H32"], open: [-80, -60, 160, 112, "M-24,52H26"], type: [-24, -60, 90, 160, "M-24,22V64"], hold: [-80, -60, 110, 120, "M30,0V40"], ball: [-80, -60, 110, 120, "M30,0V40"], rest: [-80, -60, 160, 112, "M-24,52H26"] };
const onBack = (c, s) => (s ? `<g transform="translate(${BACK[c.hand].join(" ")})">${s}</g>` : "");
/* a mitten fattens the digits until they fuse into one pouch */
const MITT = 18;
function glove({ fill, cuff = fill, fingerless = false, mitten = false, clip, over }) {
  return {
    hands: { fill: fill.b, cuff: cuff.b, fingerless, noSlits: mitten },
    draw: {
      hand(c) {
        const t = tierOf(c), id = `ge${++uid}`;
        // a held thing draws its own fist in the glove's color: only the
        // cuff and the glove's own marks remain
        if (c.gripped) return og(10, R(...CUFF, cuff.b)) + (over ? over(c, t) : "");
        const parts = HAND_PARTS(c.hand);
        // the hand once, in defs; the keyline pass and the fill pass both <use> it
        const cl = clip;
        const us = parts.map((_, i) => `<use href="#${id}${i}"/>`).join("");
        let s = `<defs><g id="${id}">${cl ? us : parts.map((d) => `<path d="${d}"/>`).join("")}</g>`;
        if (cl) s += parts.map((d, i) => `<path id="${id}${i}" d="${d}"/>`).join("") + `<clipPath id="${id}c">${us}</clipPath>`;
        const [kx, ky, kw, kh, hem] = KEEP[c.hand];
        if (fingerless) s += `<clipPath id="${id}k"><rect x="${kx}" y="${ky}" width="${kw}" height="${kh}"/></clipPath>`;
        s += `</defs>`;
        const m = mitten ? MITT : 0;
        let g = `<use href="#${id}" fill="none" stroke="${INK}" stroke-width="${10 + m}" stroke-linejoin="round"/>` +
          `<use href="#${id}" fill="${fill.b}"${m ? ` stroke="${fill.b}" stroke-width="${m}" stroke-linejoin="round"` : ""}/>`;
        if (cl) g += `<g clip-path="url(#${id}c)">${clip(c, t)}</g>`;
        s += fingerless ? `<g clip-path="url(#${id}k)">${g}</g>` + Ls(6, [cuff.b, hem]) : g;
        s += og(10, R(...CUFF, cuff.b));
        return s + (over ? over(c, t) : "");
      },
    },
  };
}
const ribs = (c, xs = [-26, -13, 0, 13, 26]) => Ls(3, [c, xs.map((x) => `M${x},-26V-12`).join("")]);

/* the fingertips, where a rubber dip goes */
const TIPS = { knuckle: "M-60,26h130v34h-130z", open: "M-70,52h140v60h-140z", type: "M-70,-10h46v110h-46z", hold: "M30,-30h50v90h-50z", ball: "M30,-30h50v90h-50z", rest: "M-70,52h140v60h-140z" };
const GLOVES = [
  {
    id: "work-gloves", name: "Work gloves", grade: "Standard",
    wear: glove({
      fill: C.cork, cuff: C.leather,
      over: (c, t) => (t ? onBack(c, R(-30, 6, 60, 6, 3, C.leather.b) + Ls(3, [C.cork.hi, "M-22,-2H22"])) + Ls(3, [C.leather.lo, "M-34,-22H34"]) : ""),
    }),
  },
  {
    id: "typing-gloves", name: "Fingerless typing gloves", grade: "Standard",
    wear: glove({
      fill: C.night, fingerless: true,
      over: (c, t) => (t ? Ls(3, [C.night.hi, "M-26,-26V-12M-13,-26V-12M0,-26V-12M13,-26V-12M26,-26V-12"]) + onBack(c, Ls(3, [C.night.hi, "M-24,4Q-24,-4-14,-6"])) : ""),
    }),
  },
  {
    id: "mittens", name: "Mittens", grade: "Standard",
    wear: glove({
      fill: C.blue, cuff: C.cream, mitten: true,
      over: (c, t) => (t ? Ls(3, [C.cream.lo, "M-22,-26V-12M-8,-26V-12M8,-26V-12M22,-26V-12"]) + onBack(c, Ls(3, [C.blue.hi, "M-26,-8Q-26,-14-16,-14"]) + dots(C.cream.b, 4.5, [[-6, 12], [10, 24]])) : ""),
    }),
  },
  {
    id: "gauntlets", name: "Gauntlets", grade: "Rare",
    wear: glove({
      fill: C.leather,
      over: (c, t) => og(10, P("M-36,-10L36,-10L58,-70L-58,-70Z", C.leather.b)) + R(-60, -78, 120, 16, 6, C.brass.b) + (t ? dots(C.brass.b, 4.2, [-38, -19, 0, 19, 38].map((x) => [x, -37])) + Ls(3, [C.brass.hi, "M-52,-69H52"], [C.leather.lo, "M-30,-20L-44,-56"]) : ""),
    }),
  },
  {
    id: "gardening-gloves", name: "Gardening gloves", grade: "Standard",
    wear: glove({
      fill: C.straw, cuff: C.moss,
      // the rubber dip: moss over the fingertips
      clip: (c) => P(TIPS[c.hand], C.moss.b),
      over: (c, t) => (t ? Ls(3, [C.moss.hi, "M-30,-22H30"]) : ""),
    }),
  },
  {
    id: "gala-gloves", name: "White gala gloves", grade: "Rare",
    wear: glove({
      fill: C.snow,
      over: (c, t) => og(10, R(-37, -60, 74, 40, 10, C.snow.b)) + (t ? dots(C.cream.b, 3.6, [[22, -46], [22, -34]]) + Ls(3, [C.snow.lo, "M-28,-56V-26"]) + onBack(c, Ls(3, [C.snow.lo, "M-14,-4V16M0,-4V16M14,-4V16"])) : ""),
    }),
  },
  {
    id: "grip-gloves", name: "Sporty grip gloves", grade: "Standard",
    wear: glove({
      fill: C.iron, cuff: C.pumpkin,
      over: (c, t) => onBack(c, Ls(7, [C.pumpkin.b, "M-30,6L-6,-12M-14,14L10,-4"])) + (t ? og(3, R(-14, -32, 28, 26, 5, C.iron.lo)) + Ls(2.8, [C.iron.hi, "M-8,-26H8M-8,-19H8M-8,-12H8"]) : ""),
    }),
  },
  {
    id: "knitted-gloves", name: "Knitted gloves", grade: "Standard",
    wear: glove({
      fill: C.rose, cuff: C.cream,
      clip: () => P("M-80,-4h160v11h-160zM-80,40h160v11h-160zM-80,84h160v11h-160z", C.cream.b) + P("M-80,-2h160v5h-160zM-80,20h160v5h-160zM-80,42h160v5h-160zM-80,64h160v5h-160z", C.marigold.b),
    }),
  },
  {
    id: "riding-gloves", name: "Leather riding gloves", grade: "Standard",
    wear: glove({
      fill: C.leather,
      over: (c, t) => R(-34, -31, 68, 8, 3, C.leather.lo) + og(3, R(-9, -35, 18, 26, 4, C.brass.b)) + (t ? R(-3, -29, 6, 14, 2, C.leather.lo) + onBack(c, Ls(3, [C.leather.lo, "M-14,-2V16M0,-2V16M14,-2V16"], [C.leather.hi, "M-26,-4Q-26,-12-16,-14"])) : ""),
    }),
  },
  {
    id: "dish-gloves", name: "Rubber dish gloves", grade: "Standard",
    wear: glove({
      fill: C.gold,
      over: (c, t) => og(10, R(-42, -66, 84, 44, 14, C.gold.b)) + og(3.5, R(-44, -70, 88, 14, 7, C.gold.hi)) + (t ? Ls(5, [C.snow.b, "M-30,-44V-30"]) + onBack(c, Ls(4.5, [C.snow.b, "M-24,-4Q-24,-12-14,-14"])) : ""),
    }),
  },
  {
    id: "driving-gloves", name: "Driving gloves", grade: "Rare",
    wear: glove({
      fill: C.rope,
      over: (c, t) => dots(BODYC, c.hand === "type" ? 4 : 5.4, KNUCKLES[c.hand]) + R(-34, -27, 68, 7, 3, C.leather.b) + og(3, R(10, -33, 18, 20, 4, C.brass.b)) + (t ? dots(C.leather.lo, 3, [[19, -23]]) : ""),
    }),
  },
  {
    id: "holiday-gloves", name: "Holiday gloves", grade: "Standard", season: "winter",
    wear: glove({
      fill: C.red, cuff: C.snow,
      over: (c, t) => og(3.5, [-30, -15, 0, 15, 30].map((x, i) => circ(x, -21 + (i % 2) * 2, 11, C.snow.b)).join("")) + (t ? onBack(c, dots(C.snow.b, 3.4, [[-14, 4], [8, 10], [20, -2]])) : ""),
    }),
  },
];

/* ====================================================================
   FOOTWEAR. draw.foot redraws the shoe (silhouette, sole, shaft) with
   its keyline and adds the marks; wear.feet is the plain version.
   ==================================================================== */
const shoe = (fill, sole, draw, extra = {}) => ({ feet: { fill: fill.b, sole: sole.b, noSlits: true, ...extra }, draw: { foot: draw } });
/* the toe of the foot, painted over it: the foot clipped to x from 38 on */
const toeCap = (fill) => { const id = `ge${++uid}`; return `<clipPath id="${id}"><path d="${FD}"/></clipPath><g clip-path="url(#${id})">${R(38, -40, 50, 70, 0, fill)}</g>`; };
const SOLE = (col, h = 12, x = -42, w = 116) => R(x, 17 - h, w, h, 5, col);
const SHAFT = (top, col, x = -30, w = 58) => R(x, top, w, -10 - top, 12, col);
const lace = (y0, n = 3, dx = -6) => Array.from({ length: n }, (_, i) => `M${dx},${y0 + i * 12}L${dx + 30},${y0 + i * 12 - 3}`).join("");
const LUGS = (col) => P([-34, -18, -2, 14, 30, 46, 62].map((x) => `M${x},14h8v6h-8z`).join(""), col);

const FEET = [
  {
    id: "trainers", name: "Trainers", grade: "Standard",
    wear: shoe(C.blue, C.cream, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.cream.b, 13), P(FD, C.blue.b), R(-32, -36, 56, 14, 7, C.blue.lo)) +
        (t ? Ls(4, [C.cream.b, "M-2,-17L10,-27M8,-20L20,-30M18,-23L30,-33M-30,8Q-4,-6 30,-20M48,6H66"], [C.blue.hi, "M-30,-4Q-14,-18-2,-24"]) : "");
    }, { laces: C.cream.b }),
  },
  {
    id: "laced-boots", name: "Laced boots", grade: "Standard",
    wear: shoe(C.leather, C.iron, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.iron.b, 14), SHAFT(-62, C.leather.b), P(FD, C.leather.b)) + R(-34, -62, 66, 12, 6, C.leather.lo) +
        (t ? Ls(4, [C.cream.b, lace(-52)]) + dots(C.brass.b, 3, [[-8, -52], [-8, -40], [-8, -28]]) + (t > 1 ? LUGS(C.iron.lo) + R(-38, -12, 26, 22, 8, C.leather.lo) : "") : "");
    }, { shaft: true, laces: C.cream.b }),
  },
  {
    id: "snow-boots", name: "Snow boots", grade: "Standard",
    wear: shoe(C.steel, C.iron, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.iron.b, 15), R(-34, -64, 66, 52, 16, C.steel.b), P(FD, C.steel.b)) + og(4, [-28, -14, 0, 14, 28].map((x, i) => circ(x, -64 + (i % 2) * 2, 10, C.snow.b)).join("")) +
        (t ? Ls(3.5, [C.steel.lo, "M-26,-44Q0,-38 26,-44M-26,-30Q0,-24 26,-30"], [C.steel.hi, "M-28,-34V-46"], [C.snow.b, "M44,2H62"]) : "");
    }, { shaft: true }),
  },
  {
    id: "sandals", name: "Sandals", grade: "Standard",
    wear: shoe(C.cork, C.cork, (c) => {
      const t = tierOf(c);
      return og(8, SOLE(C.cork.b, 14, -40, 114), P("M-18,-4L10,-30L22,-24L-4,2Z", C.leather.b), P("M18,-14L48,-20L50,-8L22,0Z", C.leather.b), R(-32, -26, 58, 12, 5, C.leather.b)) + og(3, R(-5, -29, 14, 18, 3, C.brass.b)) +
        (t ? Ls(3.5, [C.cork.hi, "M-36,4H-12"]) : "");
    }, { noSlits: false }),
  },
  {
    id: "rain-boots", name: "Rain boots", grade: "Standard",
    wear: shoe(C.pine, C.pine, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.pine.lo, 10), R(-34, -70, 66, 60, 14, C.pine.b), P(FD, C.pine.b)) + og(3.5, R(-34, -70, 66, 12, 6, C.pine.hi)) +
        (t ? Ls(5, [C.snow.b, "M-26,-52V-26"]) + Ls(3.5, [C.pine.hi, "M-22,0Q-22,-8-14,-12"], [C.pine.lo, "M-40,6H72"]) : "");
    }, { shaft: true }),
  },
  {
    id: "flippers", name: "Swim flippers", grade: "Rare",
    wear: shoe(C.water, C.water, (c) => {
      const t = tierOf(c);
      return og(10, P("M42,-14L150,-30C168,-30 172,-8 164,14H48Z", C.water.b), P(FD, C.water.b), SOLE(C.water.lo, 8, -40, 112)) +
        Ls(7, [C.iron.b, "M-30,-14Q-6,-28 24,-14"]) + (t ? Ls(3.5, [C.water.lo, "M76,-12L152,-4M74,-2L156,6M76,8L156,12"], [C.water.hi, "M52,-14L140,-26"]) : "");
    }, {}),
  },
  {
    id: "hiking-boots", name: "Hiking boots", grade: "Rare",
    wear: shoe(C.clay, C.iron, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.iron.b, 15), SHAFT(-50, C.clay.b), P(FD, C.clay.b)) + R(-34, -50, 66, 11, 5, C.leather.b) + toeCap(C.clay.lo) +
        (t ? Ls(4, [C.marigold.b, lace(-42)]) + (t > 1 ? LUGS(C.iron.lo) + Ls(3.5, [C.clay.hi, "M-34,-12Q-26,-22-12,-22"]) : "") : "");
    }, { shaft: true, laces: C.marigold.b }),
  },
  {
    id: "slippers", name: "Slippers", grade: "Standard",
    wear: shoe(C.rose, C.cream, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.cream.b, 7, -40, 114), P(FD, C.rose.b)) +
        og(4, [-28, -15, -2].map((x, i) => circ(x, -21 + (i % 2) * 2, 8.5, C.snow.b)).join("")) +
        (t ? Ls(4, [C.rose.hi, "M30,-12Q46,-12 58,-4"]) + dots(C.snow.b, 3.3, [[54, -2], [62, 4]]) : "");
    }, {}),
  },
  {
    id: "high-tops", name: "High-tops", grade: "Rare",
    wear: shoe(C.red, C.cream, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.cream.b, 14), SHAFT(-50, C.red.b, -32, 62), P(FD, C.red.b)) + toeCap(C.cream.b) + R(-34, -50, 66, 10, 5, C.red.lo) +
        (t ? Ls(4, [C.cream.b, lace(-40) + "M-30,6H34"]) + og(3.5, circ(-16, -26, 8.5, C.cream.b)) + P("M-16,-31L-14,-26H-9L-13,-23L-11,-18L-16,-21L-21,-18L-19,-23L-23,-26H-18Z", C.red.b) : "");
    }, { shaft: true, laces: C.cream.b }),
  },
  {
    id: "clogs", name: "Clogs", grade: "Standard",
    // a thick wooden sole with a heel block, a rounded closed toe, and an open heel
    wear: shoe(C.wood, C.woodDark, (c) => {
      const t = tierOf(c), id = `ge${++uid}`;
      return `<clipPath id="${id}"><rect x="-8" y="-60" width="100" height="90"/></clipPath>` +
        og(10, R(-42, -2, 118, 19, 8, C.woodDark.b), R(-44, -10, 34, 27, 10, C.woodDark.b)) +
        `<g clip-path="url(#${id})">${og(10, P(FD, C.wood.b), circ(52, -2, 19, C.wood.b))}</g>` + Ls(5, [INK, "M-8,-30V-4"]) +
        og(8, R(-8, -34, 34, 10, 5, C.wood.lo)) + Ls(5, [C.leather.b, "M-30,-10Q-36,-34-10,-30"]) +
        (t ? Ls(3.5, [C.wood.hi, "M0,-20Q20,-26 34,-20"], [C.woodDark.lo, "M-40,6H72"]) + (t > 1 ? dots(C.red.b, 4, [[48, -12], [56, -6]]) + Ls(3, [C.pine.b, "M50,-10L44,-6"]) : "") : "");
    }, {}),
  },
  {
    id: "desert-boots", name: "Desert boots", grade: "Standard",
    wear: shoe(C.sand, C.cream, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.cream.b, 15), SHAFT(-42, C.sand.b), P(FD, C.sand.b)) + R(-34, -42, 66, 10, 5, C.sand.lo) +
        (t ? Ls(3.5, [C.leather.b, "M-8,-32L20,-34M-8,-20L20,-22"], [C.cream.lo, "M-38,8H72"], [C.sand.hi, "M-34,-8Q-24,-18-12,-20"]) + dots(C.leather.b, 2.8, [[-10, -32], [-10, -20]]) : "");
    }, { shaft: true }),
  },
  {
    id: "pumpkin-boots", name: "Pumpkin boots", grade: "Standard", season: "autumn",
    wear: shoe(C.pumpkin, C.leather, (c) => {
      const t = tierOf(c);
      return og(10, SOLE(C.leather.b, 10), R(-36, -64, 70, 56, 24, C.pumpkin.b), P(FD, C.pumpkin.b)) + og(8, P("M-6,-64C-6,-76 4,-80 8,-80C8,-72 6,-66 0,-62Z", C.pine.b)) +
        (t ? Ls(3.5, [C.pumpkin.lo, "M-14,-62Q-24,-40-14,-16M14,-62Q24,-40 14,-16M50,-14Q58,-8 58,2"], [C.pumpkin.hi, "M-26,-52Q-30,-40-26,-26"], [C.pine.b, "M12,-80Q22,-84 24,-76"]) : "");
    }, { shaft: true }),
  },
];

/* ====================================================================
   WRIST ITEMS. draw.wrist, in the hand's frame: the band sits on the
   forearm just above the hand, y -40 to -14, across the arm (x +-36).
   ==================================================================== */
const wrist = (draw) => ({ draw: { wrist: draw } });
const WRISTS = [
  {
    id: "sweatband", name: "Sweatband", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      return og(8, R(-38, -42, 76, 28, 11, C.cloth.b)) + (t ? P("M-38,-32H38V-27H-38ZM-38,-24H38V-19H-38Z", C.red.b) + Ls(3, [C.snow.b, "M-30,-38H-14"]) : "");
    }),
  },
  {
    id: "field-watch", name: "Field watch", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      return og(8, R(-37, -38, 74, 20, 6, C.canvas.b)) + og(3.5, circ(2, -28, 24, C.steel.b)) + circ(2, -28, 18, C.cream.b) +
        Ls(3.6, [C.night.b, "M2,-42V-39M2,-17V-14M-12,-28H-9M13,-28H16M2,-28V-37M2,-28L9,-24"]) +
        (t ? dots(C.red.b, 2.4, [[2, -28]]) + Ls(2.6, [C.snow.b, "M-8,-38Q-14,-34-15,-28"]) + R(24, -32, 8, 8, 2, C.steel.b) : "");
    }),
  },
  {
    id: "leather-bracer", name: "Leather bracer", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      return og(10, R(-38, -66, 76, 54, 8, C.leather.b)) + P("M-38,-66H38V-58H-38ZM-38,-20H38V-12H-38Z", C.leather.lo) +
        (t ? Ls(3.8, [C.cream.b, "M-14,-52L14,-40M14,-52L-14,-40M-14,-40L14,-28M14,-40L-14,-28"]) + dots(C.brass.b, 3.4, [[-24, -38], [24, -38]]) + Ls(3, [C.leather.hi, "M-30,-60H-12"]) : "");
    }),
  },
  {
    id: "beaded-band", name: "Beaded band", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      const cols = [C.rose, C.gold, C.water, C.pine, C.rose];
      return og(8, R(-38, -32, 76, 6, 3, C.rope.b)) + og(3.5, cols.map((m, i) => circ(-30 + i * 15, -30 + (i % 2) * 2, 11.5, m.b)).join("")) + (t ? cols.map((m, i) => dots(m.hi, 2.8, [[-34 + i * 15, -35 + (i % 2) * 2]])).join("") : "");
    }),
  },
  {
    id: "friendship-bracelet", name: "Friendship bracelet", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      const ch = (x) => `M${x - 6},-34L${x + 2},-28L${x - 6},-22`;
      return og(8, R(-38, -38, 76, 20, 5, C.rose.b)) + Ls(5.4, [C.marigold.b, [-32, 0, 32].map(ch).join("")], [C.water.b, [-16, 16].map(ch).join("")]) +
        Ls(6, [C.rose.b, "M30,-18L34,2"], [C.marigold.b, "M22,-18L24,10"]) + (t ? Ls(2.6, [C.rose.hi, "M-36,-37H34"]) : "");
    }),
  },
  {
    id: "brass-cuff", name: "Brass cuff", grade: "Rare",
    wear: wrist((c) => {
      const t = tierOf(c);
      return og(10, R(-39, -44, 78, 32, 10, C.brass.b)) + R(-39, -22, 78, 10, 5, C.brass.lo) + og(3.5, circ(2, -28, 8, C.red.b)) +
        (t ? Ls(4, [C.brass.hi, "M-32,-38H-14M-32,-38Q-34,-30-32,-24"]) + Ls(3, [C.brass.hi, "M18,-38H30M18,-18H30"]) + dots(C.rose.hi, 2.6, [[0, -31]]) : "");
    }),
  },
  {
    id: "fitness-band", name: "Fitness band", grade: "Standard",
    wear: wrist((c) => {
      const t = tierOf(c);
      return og(8, R(-38, -36, 76, 18, 6, C.water.b), R(-19, -44, 42, 32, 9, C.night.b)) + R(-12, -38, 28, 22, 4, C.night.lo) +
        (t ? Ls(3, ["var(--vb-lit)", "M-9,-27H-3L1,-34L5,-20L8,-27H13"]) + dots(C.water.hi, 2.6, [[-34, -27]]) : "");
    }),
  },
  {
    id: "keycap-bracelet", name: "Keycap bracelet", grade: "Rare",
    wear: wrist((c) => {
      const t = tierOf(c);
      const caps = [C.cream, C.marigold, C.water, C.rose];
      return og(8, R(-38, -30, 76, 5, 2.5, C.red.b)) + og(5, caps.map((m, i) => R(-36 + i * 19, -44, 18, 31, 4, m.b)).join("")) +
        caps.map((m, i) => P(`M${-35 + i * 19},-22h16v6h-16z`, m.lo)).join("") +
        (t ? dots(C.night.b, 3, [[-27, -34]]) + Ls(3.6, [C.night.b, "M-12,-34H-4"]) + P("M7,-31L11,-38L15,-31Z", C.night.b) + R(26.5, -37.5, 7, 7, 1.5, C.night.b) : "");
    }),
  },
];

export const GLOVE_ITEMS = GLOVES.map((g) => ({ ...g, slot: "hands", edge: ["ink"] }));
export const FOOT_ITEMS = FEET.map((g) => ({ ...g, slot: "feet", edge: ["ink"] }));
export const WRIST_ITEMS = WRISTS.map((g) => ({ ...g, slot: "wrist", edge: ["ink"] }));
export const GEAR_EXTREMITIES = [...GLOVE_ITEMS, ...FOOT_ITEMS, ...WRIST_ITEMS];

/* The wear object for a size: the same drawing with its tier set. */
export function wearFor(item, size = 192) {
  const tier = size < 48 ? 0 : size < 96 ? 1 : 2;
  const w = item.wear ?? item;
  const draw = {};
  for (const [k, fn] of Object.entries(w.draw ?? {})) draw[k] = (c) => fn({ ...c, tier });
  return { ...w, draw };
}
/* Several items at once (a glove, a shoe and a bracelet): hands, feet and
   each draw function merge; a draw function from a later item follows an
   earlier one's. */
export function combine(...items) {
  const out = { draw: {} };
  for (const it of items) {
    const w = it.draw || it.hands || it.feet ? it : it.wear;
    if (w.hands) out.hands = w.hands;
    if (w.feet) out.feet = w.feet;
    for (const [k, fn] of Object.entries(w.draw ?? {})) { const prev = out.draw[k]; out.draw[k] = prev ? (c) => prev(c) + fn(c) : fn; }
  }
  return out;
}
