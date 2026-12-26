/* Laws in a state and a town: unit 6 of How laws are made (plans/how-laws-are-made.md), with the people, the paper, and
   the wood of the units before it.

   One road and one small yellow car, from a town, over a line of white stones, into another state and another town. What
   changes along the road is whose law holds there, and posts at the roadside show it with marks that are made up: a green
   circle for the one state, a green square for the other, a gold ring at the top for the whole country, and a small house
   for the town. **The two states have no names and are alike** in their grass, light, and houses. Where Ohio and Nebraska
   are named the car and the road are not seen, so that nobody takes the first state for Ohio. **The seats can be counted**
   and come out right: 99, 33, and 49. Nobody is stopped, and no sign is one of today.

   The state, on the root:
     data-view    far, road, book, hall, send, two, one, desks, gov, courts, coin, near, three, small, code, plates, back     what is seen
     data-cam     a, p, s, t       the part of the road
     data-car     0 to 5           how far the car has come
     data-ring    0, 1             the gold ring on the posts, once it has been told of
     data-third   0, 1             the town's plate
     data-step    0, 1, 2          the second part of a picture
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--tw-${n})`;
const LIGHT = { car: "#F2C531", card: "#A87C10", glass: "#CFE3E6", cover: "#8E5A4A", coverd: "#5F382C", leafy: "#FBF3DD", hill: "#A9C08F", hilld: "#8AA673", far: "#BFD0B8", rope: "#8A6A48", grey: "#D9D3C4", dusk: "#F0C9A0", dusk2: "#C9A7B0", nightc: "#26344F", nightw: "#1B2740", board: "#7A8C80", sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { car: "#E3B528", card: "#86630D", glass: "#7E979C", cover: "#6E4437", coverd: "#432720", leafy: "#DDD2B4", hill: "#566B49", hilld: "#445839", far: "#3C4F46", rope: "#A98A62", grey: "#8B8677", dusk: "#B98D66", dusk2: "#8B6F7C", nightc: "#1E2A41", nightw: "#141D31", board: "#566459", sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--tw-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="tw-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* ---------- People, with no faces ---------- */
const CL = ["c0", "c3", "c2", "c1", "c4", "c5"], SK = ["s1", "s0", "s3", "s2"], HA = ["h0", "h1", "h2", "h3", "h0"];
const HAIR = [(c) => p(c, "M-9 0C-11-13 11-13 9 0C6-6-5-7-9 0Z"), (c) => p(c, "M-10 8C-13-14 13-14 10 8C10-2 6-6 0-6S-9-2-10 8Z"), (c) => o(c, 0, -11, 4) + p(c, "M-9-1C-10-12 10-12 9-1C5-6-5-6-9-1Z"), () => ""];
const BUST = (i, z = 1) => at(0, 0, z * (0.94 + ((i * 7) % 4) * 0.045), `${p(CL[i % 6], "M-17 52C-18 22-14 13-5 11H5C14 13 18 22 17 52Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const WHOLE = (i, z = 1) => at(0, 0, z, `${p("ink0", "M-9 60H-1V96H-10ZM1 60H9L10 96H1Z", ' opacity=".78"')}${p(CL[i % 6], "M-17 64C-18 22-14 13-5 11H5C14 13 18 22 17 64Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const ARM = (i, d) => l(CL[i % 6], 7, d), SAY = (x, y, m = 1) => l("ink0", 2.4, `M${x} ${y}L${x + 7 * m} ${y - 5}M${x + 1 * m} ${y + 5}H${x + 10 * m}M${x} ${y + 10}L${x + 7 * m} ${y + 15}`);

const BENCH = (x, y, w) => `${rect("wood", x, y, w, 31, 3)}${rect("woodl", x - 3, y - 4, w + 6, 7, 3)}${l("woodd", 2, [...Array(Math.round(w / 38) - 1)].map((_, i) => `M${r1(x + 38 * (i + 1))} ${y + 6}V${y + 24}`).join(""), ' opacity=".5"')}`;
const TABLE = (x, y, w) => `${p("woodd", `M${x - w / 2 + 6} ${y + 10}H${x - w / 2 + 14}V470H${x - w / 2 + 6}ZM${x + w / 2 - 14} ${y + 10}H${x + w / 2 - 6}V470H${x + w / 2 - 14}Z`)}${p("woodl", `M${x - w / 2 + 12} ${y - 14}H${x + w / 2 - 12}L${x + w / 2} ${y + 8}H${x - w / 2}Z`)}${rect("wood", x - w / 2, y + 8, w, 9, 2)}`;
const ROW = (x0, y, n, dx, seed, stand = []) => [...Array(n)].map((_, i) => { const s = g(`translate(${r1(x0 + i * dx)} ${y})`, BUST(i + seed)); return stand.includes(i) ? k("up", s) : s; }).join("");
const SHEETB = (seal) => `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${l("ink", 9, "M-74-98H20", ' opacity=".6"')}${l("ink", 5, [...Array(9)].map((_, i) => `M-74 ${-66 + i * 20}H${i === 8 ? 10 : 74 - (i % 3) * 9}`).join(""), ' opacity=".6"')}${seal ? o("gold", 64, 98, 25, line("goldd", 4)) + o("gold", 64, 98, 16, line("goldd", 3)) : ""}`;
const HOLD = (x, y, z, i) => at(x, y, z, BUST(i));
const PLAIN = (w, h, n, ink = "ink") => l(ink, 4, [...Array(n)].map((_, i) => `M${r1(-w / 2 + 16)} ${r1(-h / 2 + 34 + i * ((h - 60) / (n - 1)))}H${r1(w / 2 - 16 - ((i * 7) % 4) * 8)}`).join(""), ' opacity=".6"');
const OPENB = (left, right) => `${rect("ink0", -246, -164, 508, 344, 8, ' opacity=".18"')}${rect("cover", -254, -172, 508, 344, 8, line("coverd", 4))}${[3, 2, 1].map((i) => rect("old", -240 - i * 3, -156 + i, 240, 312, 3, line("oldd", 2))).join("")}${rect("old", -238, -158, 238, 314, 3, line("oldd", 3))}${left}${right}${l("coverd", 5, "M0-172V172")}`;
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;
const HO = (x, y, z, d = 1) => at(x, y, z, `${rect("stone", -52, -74, 104, 74, 1, line("stoned", 3))}${rect("stoned", -60, -86, 120, 13, 2)}${[-32, 0, 32].map((q) => rect("sky", q - 9, -64, 18, 20, 1, line("stoned", 2.4))).join("")}${d === 2 ? rect("woodd", -26, -34, 20, 34, 2) + rect("woodd", 6, -34, 20, 34, 2) : rect("woodd", -11, -34, 22, 34, 2)}`);
const BOOKT = (x, y, z = 1) => at(x, y, z, `${rect("cover", -44, -34, 88, 60, 4, line("coverd", 3))}${rect("old", -38, -30, 38, 50, 1, line("oldd", 2))}${rect("leafy", 0, -30, 38, 50, 1, line("oldd", 2))}${l("oldd", 2.4, "M-32-20H-8M-32-10H-10M-32 0H-8M8-20H30M8-10H28M8 0H30")}`);

/* ---------- The car, the houses, and the posts ---------- */
const CAR = (z = 1) => at(0, 0, z, `${rect("ink0", -46, 8, 96, 7, 3, ' opacity=".18"')}${ps("car", "ink0", 3, "M-46 2V-14C-46-19-42-21-36-21H-28L-16-39H16L30-21H38C46-20 48-15 48-8V2Z")}${ps("glass", "ink0", 2.4, "M-19-21L-11-33H-1V-21ZM5-21V-33H13L22-21Z")}${o("ink0", -25, 3, 10)}${o("grey", -25, 3, 4)}${o("ink0", 27, 3, 10)}${o("grey", 27, 3, 4)}`);
const HS = (x, y, z, wall, roof, lit = "sky") => at(x, y, z, `${rect(wall, -34, -46, 68, 46, 1, line("ink0", 2.4))}${ps(roof, "ink0", 2.4, "M-42-46L0-80L42-46Z")}${rect("woodd", -8, -26, 16, 26, 1)}${rect(lit, -27, -36, 13, 14, 1, line("ink0", 2))}${rect(lit, 14, -36, 13, 14, 1, line("ink0", 2))}`);
const TREE = (x, y, z = 1) => at(x, y, z, `${rect("woodd", -4, -24, 8, 26, 1)}${o("leaf", 0, -46, 26)}${o("leafd", 9, -40, 13, ' opacity=".5"')}`);
/* The three marks, all made up. Every plate is of one size, and nothing but its place tells its order. */
const PLATE = (s) => `${rect("paper", -48, -44, 96, 88, 10, line("ink0", 4))}${s}`;
const RINGM = `<circle r="25" fill="none" stroke="${v("goldd")}" stroke-width="15"/><circle r="25" fill="none" stroke="${v("gold")}" stroke-width="10"/>`;
const ROUND = o("leafd", 0, 0, 29), SQUARE = rect("leafd", -27, -27, 54, 54, 3), HOUSEM = `${rect("c1", -21, -4, 42, 31, 1)}${p("c1", "M-31-3L0-31L31-3Z")}${rect("paper", -6, 9, 12, 18)}`;
const POST = (x, y, mark, town) => at(x, y, 1, `${p("ink0", "M-22 2H34L26 9H-16Z", ' opacity=".18"')}${rect("woodd", -7, -330, 14, 334, 3)}${k("ring", `${rect("woodd", -7, -424, 14, 100, 3)}${g("translate(0 -382)", PLATE(RINGM))}`)}${g("translate(0 -286)", PLATE(mark))}${town ? k("third", g("translate(0 -190)", PLATE(HOUSEM))) : ""}`);
/* ---------- The road, seen from its side: the car keeps to the right, which is the side near to us ---------- */
const STONES = [[1462, 414, 0.6], [1474, 434, 0.72], [1538, 552, 1.2], [1556, 590, 1.4]].map(([x, y, z]) => at(x, y, z, `${p("ink0", "M-15 6H20L14 11H-10Z", ' opacity=".16"')}${ps("paper", "paperd", 2.6, "M-15 7C-18-10-8-18 2-17C14-16 18-4 15 7Z")}`)).join("");
const WORLD = `<g class="tw-world">${rect("sky", -1500, -900, 7000, 1400)}${[[240, 90, 1], [760, 60, 1.2], [1220, 110, 0.9], [1800, 70, 1.1], [2420, 100, 1], [3000, 70, 1.2]].map(([x, y, z]) => at(x, y, z, p("paper", "M-70 20C-92 18-88-10-62-10C-56-38-16-40-6-20C10-40 50-30 48-8C74-10 80 18 58 20Z", ' opacity=".6"'))).join("")}
${p("far", "M-1500 330C-900 250-300 300 100 280S900 250 1300 300S2100 250 2600 290S3700 260 5500 320V900H-1500Z")}${p("hill", "M-1500 390C-600 350 300 380 900 366S2000 384 2600 368S4200 380 5500 390V2400H-1500Z")}
${rect("stone", -1500, 442, 7000, 88)}${rect("stoned", -1500, 440, 7000, 4)}${rect("stoned", -1500, 528, 7000, 5)}${l("paper", 5, "M-1500 486H5500", ' stroke-dasharray="34 30"')}
${[[700, 420], [850, 408], [1130, 416], [1390, 404], [1630, 412], [1850, 418], [2080, 406], [3180, 416]].map(([x, y], i) => TREE(x, y, 0.8 + (i % 3) * 0.14)).join("")}
${[[90, 424, 1.1, "paper", "c1"], [190, 418, 0.94, "wall", "c4"], [276, 426, 1.12, "stone", "c5"], [372, 420, 1, "paper", "c2"], [464, 424, 1.06, "wall", "c1"]].map((h) => HS(...h)).join("")}
${[[2300, 420, 1.02, "wall", "c5"], [2388, 426, 1.1, "paper", "c4"], [2488, 420, 0.96, "stone", "c1"], [2580, 425, 1.08, "wall", "c2"], [2962, 421, 1.04, "paper", "c5"], [3056, 425, 1.1, "wall", "c1"]].map((h) => HS(...h)).join("")}
${[[326, 352, 4], [420, 356, 9], [232, 356, 6], [2436, 354, 7], [2536, 356, 12], [2346, 356, 5]].map(([x, y, i]) => at(x, y + 12, 0.72, WHOLE(i))).join("")}
${STONES}<g class="tw-car">${g("translate(0 508)", CAR(1.25))}</g>${POST(1290, 588, ROUND)}${POST(1720, 588, SQUARE)}${POST(2690, 588, SQUARE, 1)}
${k("arc", `${l("goldd", 13, "M1346 206C1440 150 1570 150 1664 206")}${l("gold", 8, "M1346 206C1440 150 1570 150 1664 206")}`)}
${k("papers", `${g("translate(1424 214) scale(.4)", SHEETB(1))}${ARROW(1462, 196, 0, 116, 17)}${g("translate(1592 330) scale(.4)", SHEETB(1))}${ARROW(1552, 336, 180, 116, 17)}`)}</g>`;
/* ---------- The whole of it, from a hill ---------- */
const WAY = (d, w) => `${l("stoned", w + 5, d)}${l("stone", w, d)}${l("paper", 3, d, ' stroke-dasharray="12 11"')}`;
const ST2 = (x, y, z) => at(x, y, z, ps("paper", "paperd", 2.6, "M-15 7C-18-10-8-18 2-17C14-16 18-4 15 7Z"));
const FAR = k("far", `${FULL("sky")}${p("far", "M-1500 230C-700 120 0 200 420 170S900 90 1300 170S2200 150 2700 220V900H-1500Z")}${p("hill", "M-1500 300C-500 220 300 262 700 236S1500 200 2700 290V1800H-1500Z")}${p("hilld", "M640 262C760 214 900 190 1100 214S1900 230 2700 300V420C1900 330 1100 300 640 262Z", ' opacity=".55"')}
${WAY("M-1500 540C-600 530 0 514 340 520C470 523 520 520 590 470S690 390 760 372S880 320 960 290S1500 250 2700 262", 20)}${[[636, 268, 0.5], [650, 296, 0.6], [664, 326, 0.7], [680, 358, 0.8], [724, 432, 1], [748, 478, 1.15], [776, 530, 1.3], [808, 590, 1.5]].map((q) => ST2(...q)).join("")}
${[[356, 470, 0.86, "paper", "c1"], [428, 452, 0.8, "wall", "c4"], [500, 462, 0.84, "stone", "c5"], [390, 604, 1.06, "wall", "c2"], [488, 612, 1.1, "paper", "c1"], [576, 600, 1, "stone", "c4"]].map((h) => HS(...h)).join("")}${[[860, 560, 1], [900, 460, 0.8], [600, 340, 0.6], [470, 330, 0.55], [820, 270, 0.4]].map((q) => TREE(...q)).join("")}
${g("translate(592 488) rotate(-33)", CAR(0.66))}`);
const BACK = k("back", `${FULL("dusk")}${rect("dusk2", -1500, -900, 4200, 960, 0, ' opacity=".55"')}${p("far", "M-1500 230C-700 150 0 190 420 160S900 120 1300 180S2200 150 2700 220V900H-1500Z")}${p("hill", "M-1500 280C-500 220 300 240 700 226S1500 220 2700 290V1800H-1500Z")}${p("nightc", "M-1500 280C-500 220 300 240 700 226S1500 220 2700 290V1800H-1500Z", ' opacity=".3"')}
${WAY("M382 232C400 270 440 280 480 296S540 350 580 400S700 530 960 556S1700 600 2700 600", 20)}${[[600, 254, 0.42], [560, 272, 0.5], [518, 288, 0.55], [440, 326, 0.7], [394, 352, 0.8], [340, 384, 0.95], [282, 424, 1.1]].map((q) => ST2(...q)).join("")}
${[[346, 226, 0.36, "paper", "c1"], [376, 218, 0.34, "wall", "c4"], [410, 224, 0.36, "stone", "c5"], [440, 219, 0.34, "paper", "c2"]].map((h) => HS(...h, "gold")).join("")}${TREE(700, 300, 0.6)}${TREE(520, 440, 0.8)}
${[[410, 560, 1, "wall", "c5"], [500, 588, 1.1, "paper", "c4"], [396, 470, 0.84, "stone", "c1"]].map((h) => HS(...h, "gold")).join("")}${g("translate(664 512) rotate(12)", CAR(0.86))}
${at(840, 600, 1, `${p("ink0", "M-22 2H34L26 9H-16Z", ' opacity=".18"')}${rect("woodd", -7, -424, 14, 428, 3)}${[[-382, RINGM], [-286, SQUARE], [-190, HOUSEM]].map(([y, m]) => g(`translate(0 ${y})`, PLATE(m))).join("")}`)}`);
/* ---------- Ohio and Nebraska: a book, the halls, an office, and the courts, with no road ---------- */
const BOOKV = k("book", `${DESKTOP}${at(630, 316, 1.12, `${rect("ink0", -246, -164, 508, 344, 8, ' opacity=".18"')}${rect("leafd", -254, -172, 508, 344, 8, line("ink0", 3))}${rect("old", -238, -158, 238, 314, 3, line("oldd", 3))}${rect("old", 0, -158, 238, 314, 3, line("oldd", 3))}${g("translate(-118 40)", PLAIN(220, 220, 8, "oldd"))}${g("translate(118 0)", PLAIN(224, 296, 12, "oldd"))}${l("oldd", 9, "M-190-104H-50")}${l("ink0", 5, "M0-172V172", ' opacity=".5"')}`)}`);
const ROOM = (s) => `${FULL("wall")}${rect("walld", -1500, -900, 4200, 936)}${rect("floor", -1500, 470, 4200, 1300)}${s}`;
const HALLV = k("hall", ROOM(`${[0, 1, 2, 3, 4].map((i) => ps("sky", "walld", 5, `M${356 + i * 120} 190V110C${356 + i * 120} 76 ${424 + i * 120} 76 ${424 + i * 120} 110V190Z`)).join("")}${ROW(372, 262, 5, 128, 3)}${BENCH(330, 306, 600)}${ROW(436, 372, 4, 128, 11)}${BENCH(330, 420, 600)}${rect("ink0", 508, 584, 256, 12, 4, ' opacity=".18"')}${at(630, 530, 0.5, `${rect("cover", -254, -120, 508, 232, 8, line("coverd", 5))}${rect("paper", -238, -108, 238, 206, 3, line("paperd", 4))}${rect("paper", 0, -108, 238, 206, 3, line("paperd", 4))}${l("ink", 9, [0, 1, 2, 3].map((i) => `M-214 ${-70 + i * 40}H-30M30 ${-70 + i * 40}H${200 - i * 14}`).join(""), ' opacity=".6"')}`)}`));
const LAND = `${FULL("sky")}${p("far", "M-1500 230C-700 150 0 190 420 160S900 120 1300 180S2200 150 2700 220V900H-1500Z")}${p("hill", "M-1500 290C-500 230 300 262 700 246S1500 220 2700 290V1800H-1500Z")}`;
const SEND = k("send", `${LAND}${HO(446, 392, 1.7, 2)}${ARROW(566, 340, 14, 190, 24)}${g("translate(652 240) scale(.46)", SHEETB(1))}${[[800, 356, 0.74, "paper", "c1"], [882, 384, 0.8, "wall", "c4"], [782, 470, 0.92, "stone", "c5"], [884, 510, 0.98, "paper", "c2"], [660, 560, 1, "wall", "c1"]].map((h) => HS(...h)).join("")}${[[540, 520, 0.9], [400, 560, 1], [730, 610, 1]].map((q) => TREE(...q)).join("")}`);
/* A seat: its back, and the seat itself. */
const SEAT = (x, y, z) => `<use href="#~seat" transform="translate(${r1(x)} ${r1(y)}) scale(${z})"/>`;
const SEATS = (x, y, cols, rows, dx, dy, z) => [...Array(rows * cols)].map((_, i) => SEAT(x + (i % cols) * dx, y + Math.floor(i / cols) * dy, z)).join("");
const CHAMBER = (x, y, w, h, s) => `${rect("ink0", x + 6, y + 8, w, h, 8, ' opacity=".14"')}${rect("wall", x, y, w, h, 8, line("woodd", 6))}${rect("floor", x + 3, y + 40, w - 6, h - 43, 4)}${s}`;
const DEF = `<defs><g id="~seat">${rect("c4", -10, -14, 20, 15, 4, line("ink0", 2))}${rect("woodl", -12, 1, 24, 8, 2, line("ink0", 2))}</g></defs>`;
const TWO = k("two", `${FULL("board")}${CHAMBER(340, 74, 352, 454, `${rect("wood", 466, 88, 100, 18, 3, line("woodd", 3))}${SEATS(380, 146, 9, 11, 34, 35, 1)}`)}${CHAMBER(724, 74, 196, 454, `${rect("wood", 772, 88, 100, 18, 3, line("woodd", 3))}${SEATS(788, 146, 3, 11, 34, 35, 1)}`)}`);
const ONE = k("one", `${FULL("board")}${CHAMBER(410, 74, 440, 454, `${rect("wood", 570, 88, 120, 18, 3, line("woodd", 3))}${SEATS(462, 158, 7, 7, 56, 54, 1.35)}`)}`);
const DESKS = k("desks", ROOM(`${[[470, 5, 0], [790, 8, 1]].map(([x, i]) => HOLD(x, 236, 1.7, i)).join("")}${TABLE(470, 330, 250)}${TABLE(790, 330, 250)}${[0, 1, 2].map((q) => [0, 1, 2, 3].slice(0, 4 - q).map((i) => `<ellipse cx="${414 + q * 36}" cy="${308 - i * 8}" rx="15" ry="6" fill="${v("gold")}" stroke="${v("goldd")}" stroke-width="2.4"/>`).join("")).join("")}${g("translate(806 302) scale(.3 .16)", SHEETB(0))}${g("translate(742 302) scale(.3 .16)", SHEETB(1))}${HOLD(630, 372, 1.9, 13)}${rect("wood", 500, 462, 260, 130, 5, line("woodd", 4))}${rect("woodl", 488, 452, 284, 18, 5)}${g("translate(630 446) scale(.36 .16)", SHEETB(0))}`));
const GOV = k("gov", ROOM(`${rect("woodd", 500, 70, 260, 190, 6)}${rect("sky", 512, 82, 236, 166)}${p("hill", "M512 248V200C600 170 680 210 748 180V248Z")}${rect("woodd", 625, 82, 10, 166)}${[0, 1, 2, 3].map((i) => { const x = i < 2 ? 346 + i * 72 : 780 + (i - 2) * 72; return `${rect("paper", x, 110, 58, 74, 3, line("ink0", 3))}${rect("c4", x, 110, 58, 20, 3)}${T(x + 29, 170, 32, String(i + 1))}`; }).join("")}${HOLD(630, 296, 2.3, 10)}${rect("wood", 400, 414, 460, 180, 6, line("woodd", 5))}${rect("woodl", 382, 400, 496, 22, 6)}${rect("woodl", 440, 450, 160, 104, 4, line("woodd", 3))}${rect("woodl", 660, 450, 160, 104, 4, line("woodd", 3))}${g("translate(520 392) scale(.5 .18)", SHEETB(1))}`));
/* Two courts of three floors, side by side, and no stair from the one to the other. */
const COURT = (x, top) => `${rect("ink0", x - 116, 536, 250, 14, 4, ' opacity=".16"')}${[0, 1, 2].map((i) => `${rect("stone", x - 116 + i * 28, 402 - i * 136, 232 - i * 56, 136, 1, line("stoned", 4))}${rect("woodd", x - 15, 464 - i * 136, 30, 74, 2)}${[-1, 1].map((m) => i < 2 ? rect("sky", x + m * (72 - i * 20) - 13, 442 - i * 136, 26, 36, 1, line("stoned", 3)) : rect("sky", x + m * 38 - 9, 442 - i * 136, 18, 36, 1, line("stoned", 3))).join("")}`).join("")}${ps(top, "stoned", 4, `M${x - 74} 130L${x} 84L${x + 74} 130Z`)}`;
const COURTS = k("courts", `${LAND}${k("fed", COURT(474, "gold"))}${COURT(786, "leafd")}${k("floors", [0, 1, 2].map((i) => o("gold", 640, 486 - i * 136, 24, line("ink0", 3.4)) + T(640, 496 - i * 136, 28, String(i + 1))).join(""))}`);
/* ---------- What is left to the states and the people, and what comes first ---------- */
const COIN = k("coin", `${LAND}${HO(424, 330, 1.35, 2)}${HO(836, 330, 1.35, 2)}${[[470, 2], [540, 7], [610, 4], [680, 9], [750, 12], [820, 11]].map(([x, i], q) => at(x - 15, 402 + (q % 2) * 22, 1.45, WHOLE(i))).join("")}${o("goldd", 634, 134, 52)}${o("gold", 630, 130, 50, line("goldd", 5))}${o("gold", 630, 130, 35, line("goldd", 3.4))}${T(630, 146, 42, "1", "goldd")}`);
const NEAR = k("near", `${LAND}${rect("woodd", 612, 180, 36, 900, 4)}${at(630, 160, 2.5, PLATE(RINGM))}${at(630, 420, 2.5, PLATE(SQUARE))}`);
const TREATY = `${SHEETB(0)}${ps("c2", "ink0", 3, "M-56 92H-30V178L-43 164L-56 178Z")}${ps("c1", "ink0", 3, "M30 92H56V178L43 164L30 178Z")}${l("ink", 5, "M-74 72c10-14 20-2 28 2s18-10 34-1M20 72c10-14 20-2 28 2s18-10 24-1")}`;
const THREE = k("three", `${DESKTOP}${at(426, 312, 0.92, `${rect("ink0", -92, -120, 200, 262, 6, ' opacity=".18"')}${rect("old", -88, -124, 190, 256, 3, line("oldd", 3))}${rect("cover", -98, -130, 190, 262, 6, line("coverd", 4))}${rect("coverd", -98, -130, 24, 262, 5)}${l("gold", 5, "M-54-70H66M-54-46H40")}`)}${g("translate(630 309) scale(.9)", SHEETB(1))}${g("translate(836 309) scale(.9)", TREATY)}`);
/* ---------- The town ---------- */
const SMALL = k("small", `${LAND}${rect("ink0", 400, 466, 290, 14, 5, ' opacity=".16"')}${rect("wall", 400, 272, 270, 196, 2, line("ink0", 4))}${ps("c1", "ink0", 4, "M380 274L535 160L690 274Z")}${o("paper", 535, 230, 20, line("ink0", 4))}${rect("woodd", 505, 372, 60, 96, 3, line("ink0", 4))}${[430, 600].map((x) => rect("sky", x, 326, 40, 52, 2, line("ink0", 4))).join("")}${ARROW(590, 440, 0, 146, 24)}${g("translate(836 430) scale(.86)", SHEETB(1))}`);
const CODE = k("code", `${DESKTOP}${at(630, 316, 1.12, `${rect("ink0", -246, -164, 508, 344, 8, ' opacity=".18"')}${rect("c1", -254, -172, 508, 344, 8, line("ink0", 3))}${[2, 1, 0].map((i) => rect("paper", -234 - i * 5, -156 + i * 3, 234, 310, 3, line("paperd", 3)) + rect("paper", i * 5, -156 + i * 3, 234, 310, 3, line("paperd", 3))).join("")}${[-1, 1].map((m) => g(`translate(${m * 118} 0)`, `${l("ink", 10, "M-84-116H10M-84-10H-6M-84 86H22", ' opacity=".7"')}${l("ink", 5, [-86, -64, -42, 20, 42, 116].map((y, i) => `M-84 ${y}H${82 - (i % 3) * 16}`).join(""), ' opacity=".5"')}`)).join("")}${l("ink0", 5, "M0-172V172", ' opacity=".5"')}`)}`);
const PLATES = k("plates", `${FULL("board")}${[[RINGM, 150], [SQUARE, 316], [HOUSEM, 482]].map(([m, y]) => at(476, y, 1.62, PLATE(m))).join("")}`);

const VIEWS = { far: FAR, road: k("road", WORLD), book: BOOKV, hall: HALLV, send: SEND, two: TWO, one: ONE, desks: DESKS, gov: GOV, courts: COURTS, coin: COIN, near: NEAR, three: THREE, small: SMALL, code: CODE, plates: PLATES, back: BACK };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  book: TAG(630, 590, "the constitution of Ohio"), hall: TAG(630, 52, "a state legislature"), send: TAG(446, 452, "legislature", 22) + TAG(652, 164, "a state law", 22),
  two: TAG(516, 574, "House, 99") + TAG(822, 574, "Senate, 33", 23) + TAG(630, 46, "Ohio", 27), one: TAG(630, 574, "49 senators") + TAG(630, 46, "Nebraska", 27), desks: TAG(470, 200, "treasurer", 22) + TAG(790, 200, "agencies", 22) + TAG(630, 52, "the executive branch"),
  gov: TAG(630, 616, "governor"), statec: TAG(786, 584, "state courts", 23), ohioc: TAG(786, 584, "the courts of Ohio", 23), fed: TAG(474, 584, "federal courts", 23), green: TAG(745, 312, "a state law", 22), line: TAG(630, 616, "the state line", 23), federal: TAG(630, 134, "federal law", 24), coin: TAG(630, 222, "not a state's power", 23) + TAG(630, 610, "the states, and the people"),
  near: TAG(842, 172, "federal law", 24) + TAG(836, 432, "state law", 24), three: TAG(630, 560, "the supreme law"), small: TAG(836, 580, "an ordinance", 23), third: TAG(854, 406, "an ordinance", 22), code: TAG(630, 590, "a municipal code"), plates: TAG(740, 160, "federal", 40) + TAG(740, 326, "state", 40) + TAG(740, 492, "local", 40),
};
export const svg = `<svg class="tw-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${DEF}
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".tw-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["ring", "third", "arc", "papers", "floors"], CAMS = { a: 470, p: 1030, s: 1505, t: 2600 }, CARS = [580, 1080, 1370, 1426, 1590, 2490];
const named = Object.keys(NAMES);
export const css = `${S}{${vars(LIGHT)};--tw-ink0:#1B1A2A;--tw-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.tw-${n}`).join()},${named.map((n) => `.tw-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.tw-${n}`, SHOW)).join("")}
${S} g.tw-world,${S} g.tw-car{transition:transform 1.2s ease-in-out}
${Object.entries(CAMS).map(([n, x]) => on("cam", [n], ".tw-world", `transform:translateX(${630 - x}px)`)).join("")}${CARS.map((x, i) => on("car", [i], ".tw-car", `transform:translateX(${x}px)`)).join("")}
${on("ring", [1], ":is(.tw-ring,.tw-arc)", SHOW)}${on("third", [1], ".tw-third", SHOW)}${on("step", [1], ":is(.tw-papers,.tw-floors)", SHOW)}${on("step", [1], ".tw-fed", HIDE)}
${["book", "hall", "send", "two", "one", "desks", "gov", "coin", "near", "three", "small", "code", "plates"].map((n) => on("view", [n], `.tw-n${n}`, SHOW)).join("")}${two("view", "courts", "step", 0, ":is(.tw-nfed,.tw-nstatec)")}${two("view", "courts", "step", 1, ".tw-nohioc")}
${two("view", "road", "cam", "p", ".tw-ngreen")}${S}[data-view="road"][data-cam="s"][data-ring="0"] .tw-nline{opacity:1}${S}[data-view="road"][data-cam="s"][data-ring="1"] .tw-nfederal{opacity:1}${two("view", "road", "third", 1, ".tw-nthird")}
${S}${sel("names", "off")} .tw-names{opacity:0}${S}[data-box="narrow"] .tw-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "far", cam: "a", car: 0, ring: 0, third: 0, step: 0 };
export const story = {
  id: "towns", title: "Laws in a state and a town", after: "", ages: "Age 11 and up", grain: "line",
  about: "One road runs through two states and two towns, and each has laws of its own.",
  start: { set: { ...START }, look: "A small town in the morning, seen from a hill. One road runs out of it through the fields, crosses a row of white stones, and goes on into the hills on the other side. A small yellow car stands at the edge of the town." },
  pages: [
    { lines: ["In the United States, each state has a constitution of its own."], beats: [
      b(0, 5, { view: "road" }, "There are 50 states. The small car is in one that is made up.", "", "turn"),
      b(0, 11, { view: "book" }, "The one that Ohio has now was ratified in 1851. It has been amended since.", "", "turn")] },
    { lines: ["Each state has a legislature, which makes laws for the state."], beats: [
      b(0, 4, { view: "hall" }, "Every state keeps a record of what its legislature does.", "", "turn"),
      b(0, 10, { view: "send" }, "These laws are made in the state, and not by Congress.", "", "turn")] },
    { lines: ["The legislature of Ohio has two houses, and that of Nebraska has one."], beats: [
      b(0, 6, { view: "two" }, "In Ohio they are a House with 99 members and a Senate with 33.", "", "turn"),
      b(0, 12, { view: "one" }, "It has 49 members, who are called senators. Each stands for one part of the state, called a district.", "", "pop")] },
    { lines: ["The governor belongs to the executive branch of a state."], beats: [
      b(0, 6, { view: "desks" }, "In Ohio this branch has a treasurer as well, and the agencies of the state.", "", "turn"),
      b(0, 9, { view: "gov" }, "Ohio elects its governor for four years at a time.", "", "pop")] },
    { lines: ["Each state has courts of its own as well."], beats: [
      b(0, 3, { view: "courts" }, "The federal courts are another system. The two stand side by side.", "", "turn"),
      b(0, 8, { step: 1 }, "In Ohio there are three levels of courts. The highest is the Ohio Supreme Court.", "", "pop")] },
    { lines: ["States make their own laws, and must respect those of other states."], beats: [
      b(0, 4, { view: "road", cam: "p", car: 1, step: 0 }, "The laws of this state have a green circle for their mark. The mark is made up.", "", "turn"),
      b(0, 11, { cam: "s", car: 2, step: 1 }, "Article IV of the Constitution says so. It speaks of the acts, the records, and the court proceedings of every other state.", "", "low")] },
    { lines: ["So the law can change where a road crosses a state line."], beats: [
      b(0, 4, { car: 3, step: 0 }, "On the other side the mark is a green square. It stands for the laws of the second state.", "", "low"),
      b(0, 11, { car: 4 }, "The car is the same, and so is the road. Each state has made laws of its own.", "", "bright")] },
    { lines: ["Powers not given to the federal government are left to the states or the people."], beats: [
      b(0, 6, { ring: 1 }, "Federal means of the whole country. It is the Constitution that gives these powers.", "", "bright"),
      b(0, 14, { view: "coin" }, "The Tenth Amendment says so. The Constitution also keeps some powers from the states. No state may coin money.", "", "turn")] },
    { lines: ["Where a state law conflicts with a federal law, the federal law comes first."], beats: [
      b(0, 8, { view: "near" }, "Article VI of the Constitution says so. It binds the judges in every state.", "", "turn"),
      b(0, 13, { view: "three" }, "The Constitution, the federal laws made under it, and treaties are called the supreme law of the land.", "", "turn")] },
    { lines: ["A city, town, or county can make laws of its own, called ordinances."], beats: [
      b(0, 4, { view: "road", cam: "t", car: 5 }, "The car has come to another town, which is made up as well.", "", "turn"),
      b(0, 12, { view: "small" }, "They have other names too, such as bylaws and measures.", "", "turn")] },
    { lines: ["An ordinance has the force of law there, if it does not conflict with state law."], beats: [
      b(0, 7, { view: "road", third: 1 }, "So it is more than advice. It holds in that place.", "", "bright"),
      b(0, 15, { view: "code" }, "The ordinances of one place are collected in its municipal code.", "", "turn")] },
    { lines: ["So a road through a town is under the laws of three levels of government."], beats: [
      b(0, 5, { view: "plates" }, "The levels are federal, state, and local. Local means of one place, such as a town or a county.", "", "turn"),
      b(0, 14, { view: "back" }, "The post in this town has three plates, one for each level.", "The second town in the evening, seen from a hill. The small yellow car stands by a post with three plates. Behind it the road runs back over the hills, across the row of white stones, to the first town.", "turn")] },
  ],
  cover: { ...START, view: "road", cam: "s", car: 4, ring: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
