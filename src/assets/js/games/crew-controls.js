/* All Hands: the controls, drawn as working machinery. Each control is a
   thing that moves to its setting. controlTile(control) returns
   { el, update(state) }. Styles are under .gx-crew in the games' CSS.

   state: { at, wanted (-1 when not rung), typed (letters typed of
   "name setting"), setting (which setting is being typed, optional),
   held, urgent (0 to 1), worked } */

const NS_ID = () => `ctl${++serial}`;
let serial = 0;

/* ---------- small shapes ---------- */
const at = (p) => 60 - 48 * p; /* the height a position stands at, and its label */
const R = (x, y, w, h, c = "b", r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const C = (x, y, r, c = "b") => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const P = (d, c = "b") => `<path d="${d}" class="${c}"/>`;
const L = (d, c = "ln") => `<path d="${d}" class="${c}"/>`;
const G = (m, body) => `<g data-m="${m}">${body}</g>`;
/* A cord or rod: its color over a wider dark line. */
const cord = (d, c = "cw") => L(d, "cu") + L(d, c);
const screw = (x, y) => C(x, y, 2.2, "br th") + L(`M${x - 1.4} ${y + 1.4}l2.8-2.8`, "th");
const turn = (deg, x, y) => ({ transform: `rotate(${deg}deg)`, origin: `${x}px ${y}px` });
const move = (x, y) => ({ transform: `translate(${x}px,${y}px)` });
const grow = (sx, sy, x, y) => ({ transform: `scale(${Math.max(sx, 0.001)},${Math.max(sy, 0.001)})`, origin: `${x}px ${y}px` });
const fade = (o) => ({ opacity: String(o) });

/* ---------- a mark for each control, drawn in a circle of radius 6 ---------- */
const dot = (x, y, r) => C(x, y, r, "f");
const ln = (d) => L(d, "mk");
const fruit = (extra) => C(0, 1, 4.2, "mk") + ln("M0-3.2L1.5-5.5") + extra;
const leaf = ln("M-5 4C-5-3 1-6 5-5C5 1 0 5-5 4ZM-5 4L2-2");
const MARKS = {
  acorn: P("M-3.5-1h7C3.5 3 1 5 0 6C-1 5-3.5 3-3.5-1Z", "f") + ln("M-4.5-2.5h9M0-3v-2.5"),
  almond: P("M0-6C5-2 4 4 0 6C-4 4-5-2 0-6Z", "f"),
  apron: ln("M-3-5h6l2 10h-10ZM-3-2h6"),
  awning: ln("M-6-1L0-5L6-1ZM-6-1q2 4 4 0q2 4 4 0q2 4 4 0"),
  banana: P("M-5-3C-3 3 2 4 6 1C3 7-5 6-5-3Z", "f"),
  bellows: ln("M-5-4L2-2v4l-7 2ZM2 0h4M-3-3v6"),
  berry: dot(-2.5, 1.5, 2.6) + dot(2.5, 1.5, 2.6) + dot(0, -2.5, 2.6),
  broom: ln("M0-6v6M-3 0h6l2 6h-10ZM-1 2v4M2 2l1 4"),
  bucket: ln("M-5-2h10l-2 7h-6ZM-5-2C-4-7 4-7 5-2"),
  button: C(0, 0, 5.5, "mk") + dot(-1.7, -1.7, 1) + dot(1.7, -1.7, 1) + dot(-1.7, 1.7, 1) + dot(1.7, 1.7, 1),
  cabbage: C(0, 0, 5.5, "mk") + ln("M0 5.5C-4 2-4-2-1-3M0 5.5C4 2 4-2 1-3M0 5V0"),
  candle: R(-2, -1, 4, 7, "mk", 0) + P("M0-6C3-3 1-1 0-1C-1-1-3-3 0-6Z", "f"),
  carrot: P("M-3-2h6L0 6Z", "f") + ln("M0-2v-4M-1-2l-3-3M1-2l3-3"),
  clothes: ln("M-2-6L-1 6M2-6L1 6M-3 0h6"),
  cocoa: ln("M-4-1h7v3a3.5 3.5 0 0 1-7 0ZM3 0c3 0 3 3 0 3M-2-6v3M1-6v3"),
  dish: ln("M-6 0h12l-3 4h-6ZM-2-3h4"),
  doormat: R(-6, -4, 12, 8, "mk", 1) + ln("M-3-1v2M0-1v2M3-1v2"),
  drizzle: ln("M-3-5l-1 3M2-5l-1 3M-1 2l-1 3M4 1l-1 3"),
  dumpling: ln("M-6 4C-6-1-2-2 0-5C2-2 6-1 6 4ZM0-5v4M-2-2l-1 2M2-2l1 2"),
  egg: ln("M0-6C3-6 5-1 5 2a5 4.500 0 0 1-10 0C-5-1-3-6 0-6Z"),
  elbow: cord("M-5-4h3a5 5 0 0 1 5 5v5"),
  evening: P("M2-6A6 6 0 1 0 5 4A5 5 0 0 1 2-6Z", "f"),
  feather: ln("M-4 6L4-5M4-5C-1-4-3 0-2 3C2 3 4 0 4-5"),
  fern: ln("M0 6V-6M0-3l-4-2M0-3l4-2M0 0l-5-2M0 0l5-2M0 3l-4-1M0 3l4-1"),
  fig: P("M0-4C1-1 5 0 5 3C5 6 2 6 0 6C-2 6-5 6-5 3C-5 0-1-1 0-4Z", "f") + ln("M0-3.500L1-6"),
  flour: C(0, 0, 5.5, "mk") + ln("M-4-3l8 7M-5 1l5 4M0-5l5 4M4-3l-8 7"),
  fog: ln("M-6-3h9M-3 0h9M-6 3h9"),
  garden: C(0, 2, 2, "mk") + ln("M0-6v3M-4-4l2 2M4-4l-2 2") + dot(0, 2, 1),
  ginger: ln("M-5 2c0-3 3-3 4-2c0-4 4-4 4-1c3 0 3 5-1 5h-5c-1 0-2-1-2-2Z"),
  grain: ln("M0 6V-6M0-4l-3-2M0-1l-3-3M0-1l3-3M0 2l-3-3M0 2l3-3"),
  gravy: ln("M-5 0h8l3-3M-5 0c0 6 8 6 8 0M-5 0c-3 0-2 3 1 3"),
  hammock: ln("M-6-4v4M6-4v4M-6-2C-3 6 3 6 6-2"),
  hat: ln("M-6 3h12M-3 3v-6c0-2 6-2 6 0v6M-3 0h6"),
  herring: ln("M-6 0c2-4 6-4 8 0c-2 4-6 4-8 0ZM2 0l4-4v8Z") + dot(-3, -0.5, 0.9),
  honey: ln("M-3-5h6L6 0L3 5h-6L-6 0Z") + dot(0, 0, 2),
  icing: ln("M-4-5h8L0 4ZM-1 4v2h2v-2"),
  ink: ln("M-2-6h4v3c4 1 4 3 4 8h-12c0-5 0-7 4-8Z") + dot(0, 2, 2),
  iron: ln("M-6 4h12c0-5-3-6-6-6h-6M-4-2v-3h6"),
  jam: ln("M-4-3h8v8h-8ZM-5-5h10v2h-10Z") + dot(0, 1, 2),
  juice: ln("M-4-4h8l-1 10h-6ZM1-4l3-3") + ln("M-3.500 0h7"),
  juniper: dot(-3, 2, 2.2) + dot(2, 3, 2.2) + ln("M0-6L-3 2M0-6L2 3M0-3l4-2"),
  kettle: ln("M-4-2h8v7h-8ZM-4 0l-3-4M-2-2c0-4 4-4 4 0M4 0c3 0 3 3 0 3"),
  kindling: ln("M-5 5L3-5M5 5L-3-5M-6 2h12"),
  kite: ln("M0-6L4-1L0 4L-4-1ZM0-6v10M-4-1h8M0 4l2 2"),
  knitting: ln("M-5-5L4 4M5-5L-4 4") + dot(-5, -5, 1.6) + dot(5, -5, 1.6),
  ladle: ln("M4-6L0 1") + P("M-6 0h9a4.500 4.500 0 0 1-9 0Z", "f"),
  lantern: ln("M-3-3h6v8h-6ZM-4-3h8M-2-6h4M0-6v3") + dot(0, 1, 1.6),
  leek: ln("M-1 6V-1L-5-6M1 6V-1L5-6M0-1v-5M-1 6h2"),
  lemon: ln("M-6 0c2-5 10-5 12 0c-2 5-10 5-12 0ZM0-3v6M-3-2l6 4M3-2l-6 4"),
  mango: P("M-4 4C-7-1-1-6 4-4C7 1 1 7-4 4Z", "f"),
  maple: P("M0-6L2-2L6-3L4 1L5 3L1 3V6H-1V3L-5 3L-4 1L-6-3L-2-2Z", "f"),
  melon: P("M-6-2h12a6 6 0 0 1-12 0Z", "mk") + dot(-2, 0, 0.9) + dot(2, 0, 0.9) + dot(0, 2, 0.9),
  mitten: ln("M-3 6V-2c0-5 6-5 6 0v2c3-2 4 1 0 4v2ZM-3 3h6"),
  mop: ln("M0-6v7M-4 1h8M-4 1l-1 5M-1 1v5M2 1v5M4 1l1 5"),
  nap: ln("M-5-4h4l-4 4h4M1 0h4l-4 5h4"),
  noodle: ln("M-5-3q2.500-4 5 0t5 0M-5 1q2.500-4 5 0t5 0M-5 5q2.500-4 5 0t5 0"),
  nutmeg: C(0, 0, 5, "mk") + ln("M-3-3c5 1 1 5 6 6M-5 1c3 0 2 3 4 4"),
  quilt: ln("M-5-5h10v10h-10ZM0-5v10M-5 0h10"),
  quince: fruit(dot(1, 2, 1.5)) + ln("M0-4c2-2 4-1 4-1"),
  radish: P("M-4 0c0-4 8-4 8 0L0 6Z", "f") + ln("M0-3c-4 0-3-3-3-3M0-3c4 0 3-3 3-3"),
  raisin: P("M-5 0c0-3 3-2 4-4c2 0 6 2 5 5c-1 4-9 4-9-1Z", "f"),
  ribbon: ln("M0 0L-6-4v8ZM0 0L6-4v8ZM0 0l-2 6M0 0l2 6"),
  rope: C(0, 0, 5.5, "mk") + C(0, 0, 2.5, "mk"),
  rug: ln("M0 6v-5M0 1c-6-2-6-8-2-7l2 3l2-3c4-1 4 5-2 7"),
  umbrella: ln("M-6 0a6 6 0 0 1 12 0ZM0 0v4c0 3-3 2-3 1"),
  upper: ln("M-5-1L0-6L5-1M-5 5L0 0L5 5"),
  urn: ln("M-4-4h8c2 5 0 8-2 8v2h-4V4c-2 0-4-3-2-8ZM-5 6h10M0-6v2"),
  velvet: ln("M-6-5h12M-5-5c0 4 0 8-1 11M-1-5c0 4-3 7-5 7M5-5c0 4 0 8 1 11M1-5c0 4 3 7 5 7"),
  vine: ln("M-6 4C-2 4-2-4 2-4s3 4 1 4") + P("M-3 0c-3-1-3-4-1-5c2 1 3 3 1 5Z", "f"),
  vinegar: ln("M-2-6h4v3l2 3v6h-8v-6l2-3ZM-4 2h8"),
  walnut: C(0, 0, 5.5, "mk") + ln("M0-5.500v11M-3-2c2 0 2 4 0 4M3-2c-2 0-2 4 0 4"),
  waffle: ln("M-5-5h10v10h-10ZM-1.700-5v10M1.700-5v10M-5-1.700h10M-5 1.700h10"),
  wool: C(0, 0, 5.5, "mk") + ln("M-5-1c4-3 8-2 10 1M-4 3c2-4 6-5 9-3M-1 5c0-3 2-5 5-6"),
  xylophone: ln("M-6-3l12 1M-6 3l12-1") + R(-5, -5, 3, 10, "f", 1) + R(2, -4, 3, 8, "f", 1),
  yam: P("M-6 2c0-4 5-3 7-6c4-1 6 3 4 5c-3 1-4 5-8 5c-2 0-3-2-3-4Z", "f"),
  yarn: C(-1, -1, 4.500, "mk") + ln("M-4-3l6 5M-5 0l4 4M2 2c2 3 3 3 5 2"),
  yeast: C(-2, 2, 3, "mk") + C(3, -1, 2.200, "mk") + C(-1, -4, 1.500, "mk"),
  zigzag: ln("M-6 2l3-5l3 5l3-5l3 5"),
  zipper: ln("M-1-6v12M1-6v12M-4-4h3M1-2h3M-4 0h3M1 2h3M-4 4h3"),
};
/* The maker's badge: the mark on a round plate. */
const badge = (c, x, y) => `<g transform="translate(${x} ${y})">${C(0, 0, 8.5, "p th")}${MARKS[c.name.split(" ")[0]] || dot(0, 0, 3)}</g>`;

/* ---------- the kinds ----------
   Each gives { art, pose(p) } from a control; p is where the thing stands.
   "under" kinds have their settings in a row below, the rest at the side,
   each at the height at(p). */
const KINDS = {
  lever(c) {
    /* A rod on a pivot in a notched plate; the knob stands at at(p). */
    const ang = (p) => (Math.asin((36 - at(p)) / 44) * 180) / Math.PI;
    const art = P("M50 36L87 4q6 0 6 6v52q0 6-6 6Z", "b") + R(64, 62, 32, 8, "s", 2)
      + L("M52.500 17A26 26 0 0 0 52.500 55", "slotu") + L("M52.500 17A26 26 0 0 0 52.500 55", "slot")
      + c.pos.map((p) => `<g transform="rotate(${ang(p)} 70 36)">${L("M38 36h7", "ln hv")}</g>`).join("")
      + G("h", L("M70 36H28", "rodu") + L("M70 36H28", "rod") + R(44, 31, 7, 10, "s", 1) + C(24, 36, 11.500, "wd") + L("M17 33q2-5 7-5", "hl"))
      + C(70, 36, 9, "br") + badge(c, 80, 56) + screw(86, 12) + C(70, 36, 3, "f");
    return { art, pose: (p) => ({ h: turn(ang(p), 70, 36) }) };
  },
  valve(c) {
    const art = R(2, 48, 82, 13, "b", 2) + L("M4 51h78", "hl") + R(8, 45, 7, 19, "s", 1) + R(58, 45, 7, 19, "s", 1)
      + R(34, 34, 8, 15, "s", 1) + R(76, 6, 17, 60, "gl", 5)
      + `<g>${G("q", R(78.500, 12, 12, 54, "lq", 1))}</g>` + L("M80 11v49", "gh")
      + c.pos.map((p) => L(`M93 ${at(p)}h5`)).join("")
      + G("w", C(38, 24, 19, "rimu") + C(38, 24, 19, "rim") + cord("M38 6v36M20 24h36", "cb") + C(38, 5, 5, "br"))
      + badge(c, 38, 24);
    return { art, pose: (p) => ({ w: turn(p * 150 - 75, 38, 24), q: grow(1, (4 + 48 * p - (p ? 0 : 4)) / 54, 84, 66) }) };
  },
  dial(c) {
    const ang = (p) => p * 130 - 65;
    const art = P("M27 53A48 48 0 0 1 123 53Z", "br") + P("M33 50A42 42 0 0 1 117 50Z", "p th")
      + c.pos.map((p) => `<g transform="rotate(${ang(p)} 75 50)">${L("M75 9v10", "ln hv")}</g>`).join("")
      + G("n", P("M72 46L75 11L78 46Z", "f") + C(75, 14, 2.500, "f"))
      + R(24, 50, 102, 5, "s", 2) + badge(c, 75, 45) + screw(31, 52.500) + screw(119, 52.500);
    return { art, pose: (p) => ({ n: turn(ang(p), 75, 50) }) };
  },
  jar(c, id) {
    const word = c.name.split(" ")[1], v = word === "box" ? "box" : word === "barrel" ? "barrel" : "jar";
    const inner = v === "jar" ? "M31 14h38v46q0 5-5 5h-28q-5 0-5-5Z" : v === "box" ? "M27 16h46v48h-46Z" : "M31 10C22 26 22 50 31 65h38C78 50 78 26 69 10Z";
    let fill = R(16, 12, 68, 60, v === "box" ? "wd0" : "lq0", 0) + L("M16 12h68", "ln hv");
    if (v === "box") fill = [30, 40, 50, 60].map((x, i) => R(x, 12 + (i % 2) * 3, 8, 60, "wd th", 2)).join("");
    else if (c.name === "button jar" || v === "barrel") fill += [18, 28, 38, 48, 58].map((y, i) => [36, 47, 58, 69].map((x) => C(x - (i % 2) * 5, y, 3.500, "h th")).join("")).join("");
    const shell = v === "jar" ? R(34, 4, 32, 10, "br") + L("M38 7h18", "hl") + P(inner, "gl0") + L("M36 20v36", "gh")
      : v === "box" ? L("M26 12v53h48V12", "frame") + L("M26 60h48", "ln")
        : L(inner, "frame") + L("M27 22h46M27 54h46", "hoop");
    const art = `<clipPath id="${id}"><path d="${inner}"/></clipPath>` + P(inner, v === "jar" ? "gl" : "d")
      + `<g clip-path="url(#${id})">${G("q", fill)}</g>` + shell + badge(c, 50, 38)
      ;
    return { art, pose: (p) => ({ q: move(0, (1 - p) * 53) }) };
  },
  flap(c) {
    if (c.name === "ink bottle") {
      const art = P("M40 24h18v8q14 3 14 14v17q0 3-3 3h-40q-3 0-3-3v-17q0-11 14-14Z", "gl") + R(30, 48, 38, 15, "lq", 2)
        + L("M31 46v12", "gh") + R(39, 20, 20, 6, "br") + G("k", P("M42 8h14l-2 14h-10Z", "wd")) + badge(c, 49, 47);
      return { art, pose: (p) => ({ k: { transform: `translate(${p * 27}px,${p * 3}px) rotate(${p * 55}deg)`, origin: "49px 15px" } }) };
    }
    if (c.name === "quilt patch") {
      const art = R(20, 6, 60, 60, "b", 6) + L("M20 26h60M20 46h60M40 6v60M60 6v60", "st") + R(32, 20, 34, 34, "d", 2)
        + L("M34 24l30 26M64 24L34 50", "st")
        + G("k", R(32, 20, 34, 34, "br", 3) + L("M36 24h26v26H36Z", "st") + badge(c, 49, 37));
      return { art, pose: (p) => ({ k: { transform: `translate(${p * 15}px,${p * 9}px) rotate(${p * 28}deg)`, origin: "34px 22px" } }) };
    }
    const word = c.name.split(" ")[1];
    let front = R(26, 40, 52, 26, "wd", 3);
    if (word === "crate") front += L("M26 49h52M26 57h52M33 40v26M71 40v26", "th");
    else if (word === "vent") front = R(26, 40, 52, 26, "b", 3) + L("M32 47h40M32 53h40M32 59h40", "ln");
    else if (c.name.includes("flap")) front = R(26, 40, 52, 26, "b", 3) + L("M31 45h42v16H31Z", "st");
    else front = R(26, 40, 52, 26, "b", 9) + C(32, 60, 1.800, "f") + C(72, 60, 1.800, "f");
    const lid = word === "hatch" ? P("M26 40C30 25 74 25 78 40Z", "s") + C(70, 30, 3.500, "br")
      : c.name.includes("flap") ? R(26, 34, 52, 7, "br", 2) + L("M32 37.500h40", "st") + C(73, 37.500, 3, "p th")
        : R(24, 33, 56, 8, "wd", 2) + L("M28 36h44", "hl") + C(73, 33, 3.500, "br");
    const art = R(30, 35, 44, 10, "d", 2) + front + G("k", lid) + C(27, 40, 3.500, "br") + badge(c, 52, 53);
    return { art, pose: (p) => ({ k: turn(-p * 48, 27, 40) }) };
  },
  reel(c) {
    const word = c.name.split(" ")[0];
    const load = word === "bucket" ? P("M57 20h24l-4 15h-16Z", "b") + L("M57 20c2-10 22-10 24 0") + L("M60 25h18", "hoop")
      : word === "kite" ? P("M69 14L81 24L69 36L57 24Z", "br") + L("M69 14v22M57 24h24", "th")
        : word === "garden" ? P("M64 16h10v9l5 11h-20l5-11Z", "br")
          : word === "awning" ? R(52, 17, 34, 7, "wd", 3) + P("M54 24h30v9q-5 5-10 0q-5 5-10 0q-5 5-10 0Z", "b")
            : C(69, 26, 10, "b") + L("M61 21q10-1 15 11M62 30q4-12 15-9", "th") + L("M69 16v-2");
    const art = R(4, 62, 50, 6, "s", 2) + P("M22 62l8-42h8l8 42Z", "b") + cord("M34 14L64 6", "cb")
      + G("r", cord("M69 6v10")) + C(69, 6, 4.500, "br") + G("y", load)
      + G("coil", C(34, 26, 17, "coil")) + C(34, 26, 10, "p th")
      + G("k", cord("M34 26L34 5", "cb") + C(34, 5, 4.500, "wd")) + badge(c, 34, 26);
    return {
      art, pose: (p) => ({
        y: move(0, (1 - p) * 32), r: grow(1, (10 + (1 - p) * 32) / 10, 69, 6),
        coil: grow(0.66 + 0.34 * p, 0.66 + 0.34 * p, 34, 26), k: turn(p * 240 - 60, 34, 26),
      }),
    };
  },
  press(c, id) {
    if (c.name === "hat stand") {
      const art = `<clipPath id="${id}"><rect x="0" y="0" width="100" height="56"/></clipPath><g clip-path="url(#${id})">`
        + G("h", R(47, 22, 6, 70, "br", 1) + P("M37 22V10q0-6 13-6t13 6v12Z", "d") + R(28, 20, 44, 6, "d", 3) + R(37, 15, 26, 5, "br", 0)) + "</g>"
        + P("M32 70l6-18h24l6 18Z", "wd") + badge(c, 50, 61) + L("M14 71h72", "ln hv");
      return { art, pose: (p) => ({ h: move(0, (1 - p) * 26) }) };
    }
    const bottom = (p) => 34 + (1 - p) * 20;
    const art = `<clipPath id="${id}"><rect x="0" y="6" width="100" height="64"/></clipPath>` + R(16, 8, 7, 56, "wd") + R(77, 8, 7, 56, "wd") + R(10, 62, 80, 8, "wd", 3)
      + G("j", C(31, 55, 7, "br") + C(69, 55, 7, "br") + R(32, 47, 36, 15, "br", 7))
      + `<g clip-path="url(#${id})">` + G("h", R(46, -28, 8, 54, "b", 0) + L("M46-18l8 4M46-10l8 4M46-2l8 4M46 6l8 4M46 14l8 4", "th")
        + R(26, 24, 48, 10, "s") + L("M30 27h38", "hl")) + "</g>"
      + R(12, 4, 76, 11, "wd", 3) + G("w", cord("M32 3h36", "cb") + C(32, 3.500, 3.500, "br") + C(68, 3.500, 3.500, "br"))
      + badge(c, 50, 10);
    return { art, pose: (p) => ({ h: move(0, bottom(p) - 34), j: grow(1, (62 - bottom(p)) / 28 * 0.9 + 0.1, 50, 62), w: grow(0.45 + 0.55 * p, 1, 50, 3) }) };
  },
  lamp(c) {
    const hood = c.name === "candle hood";
    const flame = P("M50 27C58 37 57 49 50 49S42 37 50 27Z", "gw") + P("M50 38c4 4 3 9 0 9s-4-5 0-9Z", "p0");
    const rays = L("M20 36h-9M22 20l-7-5M22 52l-7 5M80 36h9M78 20l7-5M78 52l7 5", "ray");
    const art = hood
      ? G("g", C(50, 40, 27, "halo")) + G("ry", rays) + R(43, 50, 14, 14, "p") + L("M50 50v-5") + `<g transform="translate(0 4)">${G("fl", flame)}</g>`
        + R(32, 63, 36, 7, "br", 3) + G("hd", P("M50 29C60 35 68 46 72 61H28C32 46 40 35 50 29Z", "b") + L("M43 39q-7 8-9 18", "hl") + R(26, 57, 48, 7, "s", 2) + C(50, 29, 4.500, "br")) + badge(c, 50, 59)
      : G("g", C(50, 40, 30, "halo")) + G("ry", rays) + C(50, 9, 7, "ring") + R(33, 22, 34, 34, "gl", 7) + G("gg", R(35, 24, 30, 30, "gwf", 6))
        + L("M50 49v5") + G("fl", flame) + L("M33 22v34M67 22v34", "ln hv") + P("M29 24L37 13h26l8 11Z", "br") + R(29, 54, 42, 13, "br", 3) + badge(c, 50, 61);
    return {
      art, pose: (p) => {
        const s = p ? 0.3 + 0.7 * p * p : 0;
        const out = { fl: grow(s, s, 50, 49), g: fade(p * p), ry: fade(p >= 1 ? 1 : 0) };
        if (hood) out.hd = move(0, p ? -25 * p : 0); else out.gg = fade(p * p * 0.75);
        return out;
      },
    };
  },
  bell(c) {
    const wh = c.name.endsWith("whistle");
    const arcs = wh
      ? ["M64 26q7-4 8-12", "M72 32q13-6 14-22", "M80 38q19-9 20-32"]
      : ["M70 28q7 9 0 18", "M78 22q12 15 0 30", "M86 16q17 21 0 42"];
    const body = wh
      ? C(17, 26, 7, "ring") + P("M6 34h42a19 19 0 1 1-18 26q-3-10-11-13H6Z", "br") + R(6, 34, 9, 13, "s", 1) + R(36, 34, 13, 6, "d", 1)
        + L("M18 37h14M58 46q6 8 0 17", "hl") + badge(c, 49, 54)
      : L("M10 8h52", "ln hv") + screw(12, 8) + G("s", R(37, 8, 10, 7, "s") + P("M42 13C24 13 25 34 22 46c-2 6-8 7-8 11h56c0-4-6-5-8-11C59 34 60 13 42 13Z", "br")
        + L("M31 24q-3 12-4 22", "hl") + L("M14 57h56", "ln hv") + C(42, 62, 6, "s") + badge(c, 42, 38));
    const art = body + arcs.map((d, i) => G(`a${i}`, L(d, "wave"))).join("");
    return { art, pose: (p) => ({ ...(wh ? {} : { s: turn(p * -17, 42, 10) }), a0: fade(1), a1: fade(p > 0.5 ? 1 : 0), a2: fade(p > 0.5 ? 1 : 0) }) };
  },
  strap(c) {
    const rope = c.name === "vine strap" ? "leafy" : "cw";
    const art = R(5, 4, 11, 64, "wd") + R(84, 4, 11, 64, "wd") + L("M2 69h96")
      + G("s", cord("M13 12Q50 108 87 12", rope)) + C(12, 12, 5, "br") + C(88, 12, 5, "br")
      + G("k", (c.name === "apron string" ? G("tail", cord("M50 14q-8 6-12 14M50 14q8 6 12 14", "cw")) : "")
        + (c.name === "mitten clip" ? R(37, 4, 26, 16, "br", 6) : C(50, 12, 11, "br")) + badge(c, 50, 12));
    return { art, pose: (p) => ({ s: grow(1, Math.max(1 - p, 0.02), 50, 12), k: move(0, (1 - p) * 48), tail: fade(p) }) };
  },
  rack(c) {
    if (c.name.endsWith("scale")) {
      const pan = (x, load) => L(`M${x} 26l-12 22M${x} 26l12 22`, "th") + load + P(`M${x - 15} 48h30q-4 9-15 9t-15-9Z`, "br");
      const nuts = (x, n) => [[-6, 45], [5, 45], [0, 38], [-9, 37], [8, 37], [0, 29]].slice(0, n).map(([dx, y]) => C(x + dx, y, 5, "wd th")).join("");
      const art = P("M40 68l6-10V24h8v34l6 10Z", "b") + G("l", pan(18, nuts(18, 2))) + G("r", pan(82, nuts(82, 2) + G("x", nuts(82, 6))))
        + G("beam", cord("M18 26h64", "cb") + C(18, 26, 3, "br") + C(82, 26, 3, "br")) + C(50, 22, 9, "br") + badge(c, 50, 22);
      return {
        art, pose: (p) => {
          const a = (1 - p) * 14, dy = 32 * Math.sin((a * Math.PI) / 180), dx = 32 * (1 - Math.cos((a * Math.PI) / 180));
          return { beam: turn(a, 50, 26), l: move(dx, -dy), r: move(-dx, dy), x: fade(1 - p) };
        },
      };
    }
    const dish = c.name === "dish rack";
    const loads = dish ? [28, 44, 60].map((x) => C(x + 6, 23, 12, "p") + C(x + 6, 23, 6, "th0")).join("")
      : [15, 41, 67].map((x) => R(x, 14, 18, 19, "h", 3) + L(`M${x + 4} 17q4 3 0 6t0 7M${x + 9} 17q4 3 0 6t0 7M${x + 14} 17q4 3 0 6t0 7`, "noodle")).join("");
    const art = P("M36 70l10-28h8l10 28Z", "b") + G("sh", loads + R(8, 33, 84, 8, "wd", 2) + L("M12 36h74", "hl") + (dish ? L("M14 33V18M86 33V18", "ln hv") : "")) + C(50, 46, 9, "br") + badge(c, 50, 52)
      + L("M2 36h7M91 36h7", "st");
    return { art, pose: (p) => ({ sh: turn((1 - p) * 21, 50, 37) }) };
  },
  hook(c, id) {
    const word = c.name.split(" ")[1];
    const thing = word === "basket" ? L("M37 29c0-20 26-20 26 0", "ln hv") + P("M32 27h36l-5 20h-26Z", "wd") + L("M34 34h32M36 41h28M43 28v18M57 28v18", "th")
      : word === "duster" ? cord("M50 14v18", "cb") + P("M50 27c-9 3-17 9-15 22l6-4 3 7 6-6 6 6 3-7 6 4c2-13-6-19-15-22Z", "br") + L("M46 34l-4 9M54 34l4 9M50 35v10", "th")
        : word === "beater" ? cord("M50 14v20c-22 2-20 24-7 18l7-8 7 8c13 6 15-16-7-18", "cb")
          : word === "peg" ? P("M41 16h8l-1 34h-6Z", "wd") + P("M51 16h8l-1 34h-6Z", "wd") + R(39, 27, 22, 6, "br", 3)
            : L("M45 24c-2-12 12-12 10 0", "ln hv") + P("M43 23h14c14 8 15 27-7 27s-21-19-7-27Z", "b") + L("M43 27h14", "hoop") + L("M40 33q-3 7 1 11", "hl");
    const art = cord("M10 6h42v4a5 5 0 1 1-8 4", "cb") + screw(12, 6) + R(27, 47, 46, 8, "d", 1)
      + `<clipPath id="${id}"><rect x="0" y="0" width="100" height="62"/></clipPath><g clip-path="url(#${id})">${G("t", thing)}</g>` + R(23, 52, 54, 19, "wd", 3) + L("M23 55h54", "th") + badge(c, 50, 62);
    return { art, pose: (p) => ({ t: move(0, (1 - p) * 27) }) };
  },
  swing(c) {
    const word = c.name.split(" ")[1];
    if (word === "needle" || word === "rib") {
      if (word === "needle") {
        const needle = (x) => cord(`M${x} 52V8`, "cb") + C(x, 8, 5, "br");
        const art = R(34, 48, 82, 8, "wd", 3) + G("l", needle(52)) + G("r", needle(98)) + badge(c, 75, 49);
        return { art, pose: (p) => ({ l: turn(44 - 58 * p, 52, 51), r: turn(58 * p - 44, 98, 51) }) };
      }
      const canopy = P("M75 6C98 8 112 24 116 40q-10-7-20 0q-10-7-21 0q-11-7-21 0q-10-7-20 0C38 24 52 8 75 6Z", "br")
        + L("M75 7q-16 10-21 32M75 7q16 10 21 32M75 7v32", "fold");
      const art = cord("M75 4v42q0 8-9 5", "cb") + G("u", canopy) + C(75, 4, 3.500, "br") + R(74, 49, 46, 7, "s", 2) + badge(c, 104, 46);
      return { art, pose: (p) => ({ u: { transform: `scale(${0.2 + 0.8 * p},${1.18 - 0.18 * p})`, origin: "75px 6px" } }) };
    }
    const ang = (p) => (p - 0.5) * 110;
    const tip = word === "rudder" ? P("M66 4h18l-3 22h-12Z", "wd") + L("M71 8v14", "hl")
      : c.name === "ladle hook" ? P("M64 9h22a11 11 0 0 1-22 0Z", "br")
        : L("M75 16v-5a7 7 0 1 1 10 6", "cu") + L("M75 16v-5a7 7 0 1 1 10 6", "cb");
    const art = L("M33 33A45 45 0 0 1 117 33", "st")
      + c.pos.map((p) => `<g transform="rotate(${ang(p)} 75 50)">${C(75, 5, 3, "p")}</g>`).join("")
      + G("a", cord("M75 50V14", "cb") + tip) + R(48, 49, 54, 8, "s", 3) + C(75, 47, 9, "br") + badge(c, 75, 47);
    return { art, pose: (p) => ({ a: turn(ang(p), 75, 50) }) };
  },
  stove(c) {
    const word = c.name.split(" ")[1];
    const fire = L("M14 67h54", "ln hv") + G("fire", P("M22 66q-3-8 4-12q0 6 5 8q0-7 5-11q6 6 4 15ZM46 66q-2-9 4-15q1 5 6 9q1-4 3-5q4 5 1 11Z", "gw"));
    const pot = word === "kettle" ? P("M20 52q0-22 22-22t22 22v5H20Z", "s") + L("M61 42l13-12", "spout") + L("M30 34q2-18 24 0", "ln hv") + C(42, 29, 3.500, "br")
      : word === "iron" ? R(18, 42, 48, 15, "s", 3) + G("lid", R(18, 27, 48, 14, "b", 3) + L("M26 27v14M34 27v14M50 27v14M58 27v14", "th")) + cord("M64 49h11", "cb")
        : word === "pipe" ? L("M8 40h28q16 0 16 17", "pipeu") + L("M8 40h28q16 0 16 17", "pipe") + R(5, 31, 8, 18, "br", 1) + R(43, 52, 18, 7, "br", 1)
          : P("M20 34h44l-3 20q-1 4-5 4H28q-4 0-5-4Z", "b") + G("lid", R(17, 28, 50, 7, "s", 3) + C(42, 27, 4, "br"))
            + G("bub", C(28, 27, 5, "p th") + C(56, 25, 6, "p th") + C(64, 33, 4, "p th") + C(20, 38, 3.500, "p th"));
    const art = fire + pot + G("steam", L("M30 24q-6-6 0-10t0-10M44 22q-6-6 0-10t0-10M58 24q-6-6 0-10t0-10", "steam"))
      + R(83, 6, 9, 54, "p", 4.500) + G("m", R(85.500, 10, 4, 52, "lq0", 0)) + C(87.500, 62, 7, "lqc")
      + c.pos.map((p) => L(`M93 ${at(p)}h5`)).join("") + badge(c, 40, word === "iron" ? 49 : word === "pipe" ? 40 : 46);
    return {
      art, pose: (p) => ({
        fire: grow(1, p, 40, 66), steam: fade(p), m: grow(1, (4 + 48 * p) / 52, 87.500, 62),
        lid: word === "iron" ? turn(-(1 - p) * 30, 18, 41) : { transform: `translate(0px,${-p * 5}px) rotate(${-p * 9}deg)`, origin: "20px 32px" },
        bub: fade(p),
      }),
    };
  },
  curtain(c) {
    const word = c.name.split(" ")[1], rod = L("M6 7h88", "ln hv") + C(6, 7, 4, "br") + C(94, 7, 4, "br");
    if (word === "shade") {
      const art = R(22, 8, 56, 58, "d", 3) + P("M50 30c9 10 8 22 0 22s-9-12 0-22Z", "gw")
        + G("s", R(19, 10, 62, 54, "br", 1) + L("M26 14v44", "hl")) + R(16, 4, 68, 10, "wd", 5) + G("k", cord("M50 18v8", "cw") + C(50, 27, 4, "br"))
        + L("M22 66h56", "ln hv") + badge(c, 50, 9);
      return { art, pose: (p) => ({ s: grow(1, 1 - 0.84 * p, 50, 10), k: move(0, (1 - p) * 40 - 2) }) };
    }
    if (word === "net") {
      const mesh = L("M16 12l48 48M32 12l48 48M48 12l36 36M16 28l32 32M16 44l16 16M84 12L36 60M68 12L20 60M52 12L16 48M84 28L52 60M84 44L68 60", "th0")
        + L("M16 12v48h68V12", "ln");
      const roll = R(10, 9, 16, 56, "br", 8) + L("M11 22l14 8M11 34l14 8M11 46l14 8", "th") + L("M15 15v40", "hl");
      const art = R(3, 4, 7, 64, "wd") + R(90, 4, 7, 64, "wd") + rod + G("s", mesh) + G("k", roll) + badge(c, 50, 36);
      return { art, pose: (p) => ({ s: grow(0.12 + 0.88 * p, 1, 16, 36), k: move(8 + p * 64 - 8, 0) }) };
    }
    if (word === "pull") {
      const teeth = L("M50 8v60", "teeth");
      const art = R(16, 6, 68, 64, "b", 6) + teeth + G("v", P("M32 6h36L50 60Z", "d") + L("M32 6L50 60L68 6", "teeth"))
        + G("k", P("M42 6h16l-3 11h-10Z", "br") + P("M45 17h10l2 12h-14Z", "br") + badge(c, 50, 12));
      return { art, pose: (p) => ({ v: grow(1, 1 - p, 50, 6), k: move(0, (1 - p) * 48) }) };
    }
    const cloth = (x, s) => P(`M${x} 9h38v55q-5 6-10 0q-5 6-9 0q-5 6-10 0q-4 6-9 0Z`, "br")
      + L(`M${x + 10} 13v46M${x + 19} 13v48M${x + 29} 13v46`, "fold") + L(`M${x + (s ? 33 : 5)} 13v44`, "hl");
    const art = R(14, 12, 72, 52, "gl", 2) + L("M50 12v52M14 38h72", "th") + G("l", cloth(12, 0)) + G("r", cloth(50, 1)) + rod + badge(c, 50, 37);
    return { art, pose: (p) => ({ l: grow(1 - 0.66 * p, 1, 12, 36), r: grow(1 - 0.66 * p, 1, 88, 36) }) };
  },
  mill(c) {
    const word = c.name.split(" ")[1];
    const arcs = G("a0", L("M76 22q9 14 0 28", "wave")) + G("a1", L("M84 16q14 20 0 40", "wave") + L("M20 16q-14 20 0 40", "wave"));
    let art, hub = 48;
    if (word === "whisk") {
      art = G("s", L("M50 8c-20 8-20 30 0 34c20-4 20-26 0-34M50 8c-9 10-9 26 0 34c9-8 9-24 0-34M50 8v34", "wire")) + R(45, 2, 10, 10, "wd")
        + P("M24 40h52q-3 26-26 26T24 40Z", "br") + badge(c, 50, 53);
    } else {
      const wheel = word === "grater" ? C(48, 34, 22, "b") + [[38, 26], [50, 21], [61, 30], [35, 39], [58, 43], [45, 48]].map(([x, y]) => L(`M${x - 3} ${y}l3-3 3 3`, "ln")).join("")
        : word === "winder" ? C(48, 34, 22, "br") + L("M28 27q22-10 40 0M27 36q22-10 42 0M30 45q20-9 36 0M38 14q-10 20 2 40M54 13q12 22 2 42", "th")
          : C(48, 34, 22, "wd") + L("M48 12v44M26 34h44M32 18l32 32M64 18L32 50", "ln") + C(48, 34, 15, "br");
      hub = 34;
      art = P("M30 68l8-22h20l8 22Z", "b") + G("s", wheel + cord("M48 34L66 14", "cb") + C(66, 14, 5, "br")) + badge(c, 48, hub);
    }
    return {
      art: art + arcs,
      pose: (p) => ({ a0: fade(p > 0 ? 1 : 0), a1: fade(p >= 0.9 ? 1 : 0), s: word === "whisk" ? turn(p >= 0.9 ? 16 : p > 0 ? 7 : 0, 50, 8) : turn(0, 48, 34) }),
      spin: (p) => (p >= 0.9 ? "fast" : p > 0 ? "slow" : ""),
    };
  },
  flip(c) {
    const timer = c.name === "egg timer";
    const body = timer
      ? P("M36 14h28c0 14-10 16-10 22s10 8 10 22H36c0-14 10-16 10-22S36 28 36 14Z", "gl") + P("M40 56c2-10 7-11 10-14c3 3 8 4 10 14Z", "br0") + P("M42 22h16q-3 7-8 10q-5-3-8-10Z", "br0")
        + R(30, 8, 40, 7, "wd") + R(30, 57, 40, 7, "wd")
      : P("M28 10h44L55 36v24h-10V36Z", "br") + L("M28 10h44", "ln hv") + L("M36 15l11 18", "hl");
    const art = L("M20 36v32M80 36v32M12 69h76", "ln hv") + L("M20 36h60", "th") + G("s", body) + C(20, 36, 5, "br") + C(80, 36, 5, "br") + badge(c, 50, 36)
      + (timer ? "" : G("d", C(50, 67, 3, "lq")));
    return { art, pose: (p) => ({ s: turn((1 - p) * 180, 50, 36), d: fade(p) }) };
  },
};
export const KIND_NAMES = Object.keys(KINDS);
const UNDER = new Set(["dial", "swing"]);

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const BELL = '<svg class="ctl-bell" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500a1.800 1.800 0 0 1 1.700 2.400C15 5 14.500 10 16 13l2 2H2l2-2c1.500-3 1-8 4.300-9.100A1.800 1.800 0 0 1 10 1.500ZM7.500 16.500h5a2.500 2.500 0 0 1-5 0Z"/></svg>';
const ARROW = {
  side: '<svg class="ctl-arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 5L6 0v3h4v4H6v3Z"/></svg>',
  under: '<svg class="ctl-arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0l5 6H7v4H3V6H0Z"/></svg>',
};

/* Writes a word with its first n letters heavy. */
function heavy(node, word, n) {
  node.replaceChildren();
  if (n > 0) node.append(el("b", "", word.slice(0, n)));
  node.append(word.slice(Math.max(n, 0)));
}

export function controlTile(control) {
  const { name, settings, kind, pos } = control;
  const under = UNDER.has(kind);
  const thing = KINDS[kind](control, NS_ID());
  const root = el("div", `ctl ctl-${under ? "under" : "side"}`);
  root.dataset.kind = kind;
  root.setAttribute("role", "img");

  const title = el("div", "ctl-name");
  const stage = el("div", "ctl-stage");
  const art = el("div", "ctl-art");
  art.innerHTML = `<svg viewBox="${under ? "0 0 150 57" : "0 0 100 72"}" aria-hidden="true" focusable="false">${thing.art}</svg>`;
  const sets = el("div", "ctl-sets");
  const labels = settings.map((word, i) => {
    const s = el("span", "ctl-set");
    s.innerHTML = ARROW[under ? "under" : "side"];
    const w = el("span", "ctl-word", word);
    s.append(w);
    if (!under) s.style.top = `${(at(pos[i]) / 72) * 100}%`;
    return { s, w };
  });
  const order = settings.map((_, i) => i).sort((a, b) => pos[a] - pos[b]);
  if (under) sets.dataset.n = settings.length;
  sets.append(...order.map((i) => labels[i].s));
  stage.append(art, sets);
  root.append(title, stage);
  root.insertAdjacentHTML("beforeend", BELL);

  const movers = [...art.querySelectorAll("[data-m]")];
  let was = null, timer = 0;

  function update(state) {
    const { at: now = 0, wanted = -1, typed = 0, held = false, urgent = 0, worked = false, setting } = state;
    const rung = wanted >= 0 && wanted !== now;
    if (was !== now) {
      const pose = thing.pose(pos[now]);
      for (const m of movers) {
        const s = pose[m.dataset.m];
        if (!s) continue;
        if (s.origin) m.style.transformOrigin = s.origin;
        if (s.transform !== undefined) m.style.transform = s.transform;
        if (s.opacity !== undefined) m.style.opacity = s.opacity;
      }
      if (thing.spin) root.dataset.spin = thing.spin(pos[now]);
    }
    if (worked) {
      root.classList.remove("worked");
      void root.offsetWidth;
      root.classList.add("worked");
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove("worked"), 500);
    }
    was = now;
    root.classList.toggle("rung", rung);
    root.classList.toggle("held", held);
    root.classList.toggle("urgent", urgent > 0);
    root.style.setProperty("--urgent", Math.min(Math.max(urgent, 0), 1));

    const count = held ? typed : 0;
    heavy(title, name, Math.min(count, name.length));
    /* Which setting is being typed: as told, else the wanted one, else the other of two. */
    const chosen = setting >= 0 ? setting : rung ? wanted : settings.length === 2 ? 1 - now : -1;
    labels.forEach(({ s, w }, i) => {
      s.classList.toggle("at", i === now);
      s.classList.toggle("want", rung && i === wanted);
      heavy(w, settings[i], i === chosen ? count - name.length - 1 : 0);
    });
    root.setAttribute("aria-label", `${name}, at ${settings[now]}${rung ? `, wanted ${settings[wanted]}` : ""}`);
  }
  update({ at: 0 });
  return { el: root, update };
}
