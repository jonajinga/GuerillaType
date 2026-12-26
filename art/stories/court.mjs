/* An appeal, and a decision that binds: unit 4 of How laws are made (plans/how-laws-are-made.md), with the paper, the
   stone, and the wood of the units before it.

   One stone house of three floors by a river, for the three levels of the federal courts, and one made-up case over a small
   boat. The papers of the case go up the stairs, and a thin gold thread, for a decision that binds, comes down. **No answer
   is ever shown,** and nobody is: no page tells who may appeal, how many judges sit, or how such a case ends, so there is a
   bench with an open book on each floor and nobody at it. The upper floors are smaller and no richer. The two boats are
   alike but for one band, so that a child sees another case. The doors of the circuits can be counted: 12, and 1 apart.

   The state, on the root:
     data-view    house, river, stat, bench, doors, two, desk     what is seen
     data-open    0, 1             the house from outside, or cut open
     data-papers  0, 1, 2, 3       the papers of the case: none, on the lowest floor, on the first stairs, on the middle floor
     data-tag     0, fed, appeal, lev, top, bind     what is named
     data-pile    0, 1             many papers that rest on the middle floor, and a few above
     data-bind    0, 1             the decision on the middle floor, and its thread
     data-boat    1, 2             the first boat, or the second as well
     data-step    0, 1             the second part of a picture
     data-eve     0, 1             evening, with a light on every floor
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--cu-${n})`;
const LIGHT = { nsky: "#2B3A57", nsea: "#33506A", nland: "#2C4038", cover: "#8E5A4A", coverd: "#5F382C", leafy: "#FBF3DD", hill: "#A9C08F", hilld: "#8AA673", far: "#BFD0B8", rope: "#8A6A48", grey: "#D9D3C4", dusk: "#F0C9A0", dusk2: "#C9A7B0", nightc: "#26344F", nightw: "#1B2740", board: "#7A8C80", sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { nsky: "#1C2740", nsea: "#24394D", nland: "#1F2F29", cover: "#6E4437", coverd: "#432720", leafy: "#DDD2B4", hill: "#566B49", hilld: "#445839", far: "#3C4F46", rope: "#A98A62", grey: "#8B8677", dusk: "#B98D66", dusk2: "#8B6F7C", nightc: "#1E2A41", nightw: "#141D31", board: "#566459", sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--cu-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="cu-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* ---------- People, with no faces ---------- */
const CL = ["c0", "c3", "c2", "c1", "c4", "c5"], SK = ["s1", "s0", "s3", "s2"], HA = ["h0", "h1", "h2", "h3", "h0"];
const HAIR = [(c) => p(c, "M-9 0C-11-13 11-13 9 0C6-6-5-7-9 0Z"), (c) => p(c, "M-10 8C-13-14 13-14 10 8C10-2 6-6 0-6S-9-2-10 8Z"), (c) => o(c, 0, -11, 4) + p(c, "M-9-1C-10-12 10-12 9-1C5-6-5-6-9-1Z"), () => ""];
const BUST = (i, z = 1) => at(0, 0, z * (0.94 + ((i * 7) % 4) * 0.045), `${p(CL[i % 6], "M-17 52C-18 22-14 13-5 11H5C14 13 18 22 17 52Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const WHOLE = (i, z = 1) => at(0, 0, z, `${p("ink0", "M-9 60H-1V96H-10ZM1 60H9L10 96H1Z", ' opacity=".78"')}${p(CL[i % 6], "M-17 64C-18 22-14 13-5 11H5C14 13 18 22 17 64Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const ARM = (i, d) => l(CL[i % 6], 7, d), SAY = (x, y, m = 1) => l("ink0", 2.4, `M${x} ${y}L${x + 7 * m} ${y - 5}M${x + 1 * m} ${y + 5}H${x + 10 * m}M${x} ${y + 10}L${x + 7 * m} ${y + 15}`);

const SHEETB = (seal) => `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${l("ink", 9, "M-74-98H20", ' opacity=".6"')}${l("ink", 5, [...Array(9)].map((_, i) => `M-74 ${-66 + i * 20}H${i === 8 ? 10 : 74 - (i % 3) * 9}`).join(""), ' opacity=".6"')}${seal ? o("gold", 64, 98, 25, line("goldd", 4)) + o("gold", 64, 98, 16, line("goldd", 3)) : ""}`;
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;

/* ---------- Boats, papers, and thread ---------- */
const HULL = (z, band) => at(0, 0, z, `${ps("woodl", "ink0", 3, "M-62-18C-58 6-46 18-30 20H34C48 18 58 4 64-20C40-12-38-10-62-18Z")}${l("woodd", 3, "M-54-2C-30 4 36 4 56-4")}${band ? l("c4", 8, "M-50 7C-28 13 34 13 51 5") : ""}${rect("woodd", -26, -15, 8, 7, 1)}${rect("woodd", 18, -15, 8, 7, 1)}`);
const TOW = (z) => at(0, 0, z, `${ps("c0", "ink0", 3, "M-92-22C-88 8-72 24-50 26H64C86 22 98-2 104-32C60-14-50-14-92-22Z")}${rect("wall", -44, -58, 62, 42, 3, line("ink0", 3))}${rect("sky", -34, -48, 18, 16, 2, line("ink0", 2.4))}${rect("sky", -8, -48, 18, 16, 2, line("ink0", 2.4))}${rect("woodd", 46, -112, 6, 94, 1)}${o("gold", 49, -118, 40, ' opacity=".25"')}${o("gold", 49, -118, 13, line("ink0", 3))}`);
const PAPERS = (z) => at(0, 0, z, `${rect("paper", -30, -40, 60, 78, 3, line("paperd", 4))}${rect("paper", -24, -46, 60, 78, 3, line("paperd", 4))}${l("ink", 5, "M-14-32H16M-14-18H26M-14-4H22M-14 10H26", ' opacity=".7"')}`);
const WAVES = (y, c) => l(c, 4, [0, 1, 2].map((r) => [...Array(16)].map((_, i) => `M${-900 + i * 190 + r * 70} ${y + r * 22}c14-9 28-9 42 0s28 9 42 0`).join("")).join(""), ' opacity=".5"');
/* ---------- The house ---------- */
/* Three floors: [left, right, top]. The stairs are at the same place outside and in. */
const FLOORS = [[410, 890, 396], [454, 846, 250], [498, 802, 104]], H = 146;
const FLIGHT = (x, y, n = 9) => `${ps("stoned", "stoned", 1, `M${x} ${y}${[...Array(n)].map((_, i) => `V${r1(y - ((i + 1) * H) / n)}H${x + (i + 1) * 12}`).join("")}V${r1(y - H + 24)}L${x + 20} ${y}Z`)}${l("ink0", 2.4, `M${x} ${y}${[...Array(n)].map((_, i) => `V${r1(y - ((i + 1) * H) / n)}H${x + (i + 1) * 12}`).join("")}`, ' opacity=".55"')}`;
const STAIRS = FLIGHT(704, 542) + FLIGHT(664, 396);
const DESKB = (x, y, w) => `${rect("woodd", x - w / 2, y - 44, w, 44, 3)}${rect("wood", x - w / 2 - 7, y - 52, w + 14, 11, 3)}${ps("paper", "ink0", 2.2, `M${x} ${y - 56}C${x - 10} ${y - 64} ${x - 26} ${y - 63} ${x - 34} ${y - 58}V${y - 74}C${x - 26} ${y - 79} ${x - 10} ${y - 80} ${x} ${y - 72}C${x + 10} ${y - 80} ${x + 26} ${y - 79} ${x + 34} ${y - 74}V${y - 58}C${x + 26} ${y - 63} ${x + 10} ${y - 64} ${x} ${y - 56}Z`)}${l("ink0", 2, `M${x} ${y - 56}V${y - 72}`)}`;
const WIN = (x, y) => `${rect("sky", x - 14, y, 28, 42, 2, line("stoned", 4))}${k("eve", rect("gold", x - 14, y, 28, 42, 2, line("goldd", 4)))}`;
const SHELL = FLOORS.map(([a, b2, t]) => `${rect("stone", a, t, b2 - a, H, 1, line("stoned", 4))}${rect("stoned", a - 9, t - 6, b2 - a + 18, 12, 2)}`).join("");
const OUT = k("out", `${SHELL}${[[440, 440], [500, 440], [560, 440], [850, 440], [492, 294], [556, 294], [822, 294], [540, 148], [600, 148], [660, 148], [770, 148]].map(([x, y]) => WIN(x, y)).join("")}${rect("woodd", 608, 462, 50, 80, 3, line("ink0", 3))}${STAIRS}`);
const INSIDE = k("open", `${SHELL}${FLOORS.map(([a, b2, t]) => `${rect("wall", a + 9, t + 6, b2 - a - 18, H - 14, 1)}${rect("floor", a + 9, t + H - 12, b2 - a - 18, 12, 1)}`).join("")}${STAIRS}${DESKB(500, 530, 128)}${DESKB(532, 384, 112)}${DESKB(562, 238, 96)}`);
const THREAD = k("bind", `${g("translate(626 336) scale(.34)", SHEETB(1))}${l("goldd", 7, "M626 384C626 420 560 410 500 446")}${l("gold", 4, "M626 384C626 420 560 410 500 446")}${o("gold", 500, 448, 7, line("goldd", 3))}`);
const PILE = k("pile", `${[[602, 372], [634, 368], [612, 340], [644, 336], [800, 366], [776, 370], [806, 338]].map(([x, y], i) => at(x, y, 0.42, PAPERS(1), (i % 3) * 5 - 5)).join("")}${[[706, 324], [744, 276]].map(([x, y]) => at(x, y, 0.42, PAPERS(1))).join("")}`);
const HOUSE = k("house", `${FULL("sky")}${k("eve", rect("dusk", -1500, -900, 4200, 2600) + rect("dusk2", -1500, -900, 4200, 960, 0, ' opacity=".55"'))}${p("far", "M-1500 420C-900 330-300 390 100 372S900 360 1300 392S2200 340 2700 410V900H-1500Z")}${p("hill", "M-1500 520C-600 470 200 500 700 484S1700 490 2700 520V1800H-1500Z")}${rect("sea", -1500, 566, 4200, 1300)}${WAVES(588, "paper")}${rect("stoned", 396, 538, 512, 22, 2)}${p("ink0", "M60 566H900V572H60Z", ' opacity=".16"')}
${ps("c1", "ink0", 3, "M478 104L650 36L822 104Z")}${rect("woodl", 300, 548, 240, 12, 2, line("woodd", 3))}${[330, 420, 510].map((x) => rect("woodd", x, 556, 9, 44, 1)).join("")}
${OUT}${INSIDE}${PILE}${THREAD}<g class="cu-papers">${PAPERS(0.44)}</g>${g("translate(390 594)", HULL(0.86, 0))}${k("second", g("translate(530 602)", HULL(0.86, 1)))}`);
/* ---------- The river at night ---------- */
const RIVER = k("river", `${FULL("nsky")}${[[340, 70], [450, 130], [580, 60], [700, 150], [820, 80], [910, 170], [200, 100], [1060, 90]].map(([x, y]) => o("paper", x, y, 3)).join("")}${p("nland", "M-1500 330C-900 250-300 310 200 286S1000 270 1500 306S2300 270 2700 330V700H-1500Z")}${rect("nsea", -1500, 372, 4200, 1600)}${WAVES(500, "sky")}${l("gold", 9, "M838 470H888M826 494H872M842 518H880", ' opacity=".45"')}
${l("rope", 5, "M494 428C560 462 640 452 706 414")}${g("translate(800 420)", TOW(1.12))}${k("b1", g("translate(424 438)", HULL(1.16, 0)))}${k("b2", g("translate(424 438)", HULL(1.16, 1)))}`);
/* ---------- The made-up statute, and the boat beside it ---------- */
const STAT = k("stat", `${DESKTOP}${at(486, 300, 1.5, `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${l("ink", 9, "M-74-98H34", ' opacity=".6"')}${o("gold", 0, -30, 40, ' opacity=".28"')}${rect("woodd", -3, -18, 6, 46, 1)}${o("gold", 0, -30, 17, line("ink0", 3))}${ps("c0", "ink0", 3, "M-52 22C-46 42-36 48-26 48H30C42 46 50 34 54 18C30 28-30 28-52 22Z")}${l("ink", 5, "M-74 76H70M-74 96H54M-74 116H20", ' opacity=".6"')}`)}${rect("ink0", 690, 196, 244, 220, 8, ' opacity=".14"')}${rect("nsky", 682, 188, 244, 220, 8, line("ink0", 4))}${rect("nsea", 684, 318, 240, 88, 6)}${g("translate(804 316)", HULL(1.36, 0))}${l("rope", 5, "M886 296L922 284")}${k("q", `${o("paper", 804, 136, 38, line("ink0", 4))}${T(804, 153, 50, "?")}`)}`);
/* ---------- The middle floor, seen near ---------- */
const BENCHV = k("bench", `${FULL("wall")}${rect("walld", -1500, -900, 4200, 936)}${rect("floor", -1500, 470, 4200, 1300)}${[400, 630, 860].map((x) => `${rect("sky", x - 44, 90, 88, 130, 4, line("walld", 9))}${l("walld", 5, `M${x} 94V216M${x - 40} 155H${x + 40}`)}`).join("")}${rect("ink0", 344, 566, 590, 16, 5, ' opacity=".16"')}${rect("wood", 340, 346, 580, 224, 6, line("woodd", 5))}${rect("woodl", 322, 326, 616, 26, 6, line("woodd", 3))}${rect("woodl", 372, 386, 516, 144, 4, line("woodd", 3))}
${at(500, 286, 1, `${ps("paper", "ink0", 3.4, "M0 34C-30 14-80 14-108 26V-30C-80-44-30-42 0-22C30-42 80-44 108-30V26C80 14 30 14 0 34Z")}${l("ink0", 3, "M0 34V-22")}${l("ink", 4, "M-90-20C-66-30-40-28-18-18M-90-4C-66-14-40-12-18-2M18-18C40-28 66-30 90-20M18-2C40-12 66-14 90-4", ' opacity=".6"')}`)}${g("translate(746 268)", PAPERS(1.4))}`);
/* ---------- Thirteen doors: twelve, and one apart ---------- */
const DOOR = (x, y, z = 1) => at(x, y, z, `${rect("stone", -34, -108, 68, 108, 2, line("stoned", 4))}${rect("woodd", -21, -86, 42, 86, 2, line("ink0", 3))}${o("gold", 11, -40, 3.6)}`);
const DOORS = k("doors", `${FULL("walld")}${rect("floor", -1500, 540, 4200, 1300)}${[...Array(12)].map((_, i) => DOOR(364 + (i % 4) * 100, 196 + Math.floor(i / 4) * 156, 1.06)).join("")}${rect("stoned", 746, 60, 6, 470, 2)}${DOOR(850, 352, 1.06)}`);
/* ---------- Two circuits, each with its own District Courts, and the highest court above both ---------- */
const COURTH = (x, y, z) => at(x, y, z, `${rect("stone", -50, -62, 100, 62, 1, line("stoned", 4))}${rect("stoned", -57, -74, 114, 13, 2)}${rect("woodd", -11, -34, 22, 34, 1)}${rect("sky", -39, -44, 18, 20, 1, line("stoned", 3))}${rect("sky", 21, -44, 18, 20, 1, line("stoned", 3))}`);
const GOLDL = (d) => l("goldd", 8, d) + l("gold", 4.6, d);
const LOWS = [[366, 0], [470, 0], [574, 0], [686, 1], [790, 1], [894, 1]];
const TWO = k("two", `${FULL("sky")}${rect("hill", -1500, 60, 4200, 1800)}${rect("hilld", -1500, 470, 4200, 1300, 0, ' opacity=".6"')}
${k("own", GOLDL("M470 316C470 380 366 390 366 462M470 316V462M470 316C470 380 574 390 574 462"))}${k("all", GOLDL("M630 154C630 200 508 176 508 226M630 154C630 200 752 176 752 226M630 154C630 400 366 340 366 462M630 154C630 400 470 340 470 462M630 154C630 400 574 340 574 462M630 154C630 400 686 340 686 462M630 154C630 400 790 340 790 462M630 154C630 400 894 340 894 462"))}
${k("high", COURTH(630, 148, 1.3))}${COURTH(470, 312, 1.24)}${COURTH(790, 312, 1.24)}${LOWS.map(([x]) => COURTH(x, 528, 0.82)).join("")}`);
/* ---------- The old decision, and the new case ---------- */
const DESK = k("desk", `${DESKTOP}${at(470, 310, 1.36, `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("old", -100, -130, 200, 260, 4, line("oldd", 3))}${l("oldd", 9, "M-74-98H20")}${l("oldd", 5, [...Array(9)].map((_, i) => `M-74 ${-66 + i * 20}H${i === 8 ? 10 : 74 - (i % 3) * 9}`).join(""))}${o("gold", 64, 98, 25, line("goldd", 4))}${o("gold", 64, 98, 16, line("goldd", 3))}`)}${g("translate(786 296)", PAPERS(2.6))}`);

const VIEWS = { house: HOUSE, river: RIVER, stat: STAT, bench: BENCHV, doors: DOORS, two: TWO, desk: DESK };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  fed: TAG(650, 86, "the federal courts", 24), low: TAG(500, 430, "District Court", 21), mid: TAG(546, 284, "court of appeals", 21), top: TAG(650, 128, "Supreme Court", 22), appeal: TAG(826, 506, "an appeal", 21),
  stat: TAG(486, 540, "a made-up statute", 22), doors: TAG(514, 588, "12 circuits"), doors1: TAG(850, 588, "1 more", 23), bind: TAG(606, 278, "a binding precedent", 21),
  two: TAG(400, 206, "one circuit", 22) + TAG(866, 206, "another", 22) + TAG(630, 580, "District Courts", 22), all: TAG(630, 34, "Supreme Court", 22), desk: TAG(470, 540, "an earlier decision", 22) + TAG(792, 468, "a new case", 22),
};
export const svg = `<svg class="cu-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".cu-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["eve", "open", "papers", "pile", "bind", "second", "b2", "q", "all", "high"], WAY = [[640, 516], [640, 516], [752, 452], [626, 368]];
const named = Object.keys(NAMES);
export const css = `${S}{${vars(LIGHT)};--cu-ink0:#1B1A2A;--cu-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.cu-${n}`).join()},${named.map((n) => `.cu-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.cu-${n}`, SHOW)).join("")}
${S} g.cu-papers{transition:transform 1s ease-in-out,opacity .4s}${WAY.map(([x, y], i) => on("papers", [i], ".cu-papers", `transform:translate(${x}px,${y}px)`)).join("")}${on("papers", [1, 2, 3], ".cu-papers", SHOW)}
${on("open", [1], ".cu-open", SHOW)}${on("open", [1], ".cu-out", HIDE)}${on("eve", [1], ".cu-eve", SHOW)}${on("pile", [1], ".cu-pile", SHOW)}${on("bind", [1], ".cu-bind", SHOW)}
${on("boat", [2], ":is(.cu-second,.cu-b2)", SHOW)}${on("boat", [2], ".cu-b1", HIDE)}${on("step", [1], ":is(.cu-q,.cu-all,.cu-high)", SHOW)}${on("step", [1], ".cu-own", HIDE)}
${["stat", "doors", "two", "desk"].map((n) => on("view", [n], `.cu-n${n}`, SHOW)).join("")}${on("view", ["doors"], ".cu-ndoors1", SHOW)}${two("view", "two", "step", 1, ".cu-nall")}
${two("view", "house", "tag", "fed", ".cu-nfed")}${two("view", "house", "tag", "appeal", ".cu-nappeal")}${two("view", "house", "tag", "lev", ":is(.cu-nlow,.cu-nmid)")}${two("view", "house", "tag", "top", ".cu-ntop")}${two("view", "house", "tag", "bind", ".cu-nbind")}
${S}${sel("names", "off")} .cu-names{opacity:0}${S}[data-box="narrow"] .cu-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "house", open: 0, papers: 0, tag: 0, pile: 0, bind: 0, boat: 1, step: 0, eve: 0 };
export const story = {
  id: "court", title: "An appeal, and a decision that binds", after: "", ages: "Age 11 and up", grain: "line",
  about: "The papers of a case go up a flight of stairs, and a decision binds the courts below.",
  start: { set: { ...START }, look: "A stone house with three floors, by a river in the morning. A flight of stairs climbs from each floor to the next. At the landing in front of it lies a small boat with no lamp." },
  pages: [
    { lines: ["In the United States, the federal courts stand on three levels."], beats: [
      b(0, 6, { tag: "fed" }, "Federal means of the whole country. Each state has courts of its own besides, and they are not in this picture.", "", "pop"),
      b(0, 10, { open: 1 }, "In this drawing the three levels are three floors of one house.", "", "turn")] },
    { lines: ["A trial court finds the facts of a case, and applies the law."], beats: [
      b(0, 8, { view: "river" }, "This case is made up. A small boat was towed at night by another boat, and had no lamp of its own.", "", "turn"),
      b(0, 12, { view: "stat" }, "A made-up statute says that a boat must show a lamp at night. Does it mean a boat that is towed as well?", "", "turn")] },
    { lines: ["An appeal takes the case to a higher court."], beats: [
      b(0, 4, { view: "house", tag: "appeal", papers: 2 }, "The papers of the case go up the stairs. The boat stays at the river.", "", "turn"),
      b(0, 8, { papers: 3 }, "By then the trial court has decided the case.", "", "pop")] },
    { lines: ["The higher court asks whether the law was applied correctly."], beats: [
      b(0, 2, { view: "bench" }, "It is called an appellate court. It reviews what the trial court decided.", "", "turn"),
      b(0, 9, { view: "stat", step: 1 }, "The question here is one of law: does the statute mean a boat that is towed?", "", "turn")] },
    { lines: ["The federal courts of appeals are divided into 13 circuits."], beats: [
      b(0, 4, { view: "house", tag: "lev", step: 0 }, "They are on the middle floor. The federal trial courts below them are called District Courts.", "", "turn"),
      b(0, 9, { view: "doors" }, "Twelve of the circuits are for one region each. The other is called the Federal Circuit.", "", "turn")] },
    { lines: ["Above them is the Supreme Court, but most cases do not reach it."], beats: [
      b(0, 5, { view: "house", tag: "top", papers: 0 }, "It is the highest of the federal courts.", "", "turn"),
      b(0, 12, { pile: 1 }, "In most cases that come to it, a court of appeals gives the final decision. The Supreme Court usually hears only cases on what a law means, on whether it agrees with the Constitution, or on other matters of general importance.", "", "pop")] },
    { lines: ["A published decision of a higher court binds the courts below it."], beats: [
      b(0, 7, { view: "river", boat: 2, pile: 0 }, "To bind means that they must follow it. Here another boat is towed at night, and the question of law is the same.", "", "turn"),
      b(0, 11, { view: "house", tag: "bind", bind: 1 }, "Such a decision is called a binding precedent. Not every decision of a court of appeals is published, and the others generally do not bind. In a state as well, the highest court binds the state courts below it.", "", "bright")] },
    { lines: ["A decision in one circuit does not bind the courts of another."], beats: [
      b(0, 4, { view: "two" }, "A published decision of a court of appeals binds the District Courts in its region.", "", "turn"),
      b(0, 11, { step: 1 }, "The courts there need not follow it. A decision of the Supreme Court binds the federal courts in every circuit.", "", "pop")] },
    { lines: ["A court also follows its own earlier decisions, unless a strong reason stands against it."], beats: [
      b(0, 7, { view: "desk" }, "The old decision lies on the table, beside the papers of the new case.", "", "turn"),
      b(0, 14, { view: "house", open: 0, bind: 0, tag: 0, eve: 1 }, "Following earlier decisions has a Latin name, which means to stand by things decided.", "The stone house in the evening, with a light on every floor. The stairs are empty. Two small boats lie side by side at the landing on the river.", "turn")] },
  ],
  cover: { ...START, open: 1, papers: 3 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
