/* How a bill becomes a law: the first unit drawn of How laws are made (plans/how-laws-are-made.md).

   One long house, open at the front as a dollhouse is: two halls of one size on one floor, a small room beside each, a
   desk, and a shelf. **Nothing stands above anything,** since neither house of Congress is over the other and the desk is
   not over them. One sheet of paper, a bill made up for the unit, goes through it from the left to the right, and after a
   veto from the right to the left. The people have no faces and look like nobody. Their clothes are mixed in every group,
   those who stand and those who sit too, and no group is red or blue.

   The state, on the root:
     data-view    world, parch, paper, count     what is seen
     data-cam     all, halls, house, room, door, senate, desk     how near the house is seen
     data-at      table, room, door, passed, senate, desk, back, shelf     where the bill is
     data-sheet   bill, slip, two, sign, signed, veto, over, law     what lies on the table when it is seen near
     data-lit     0, congress, halls     what is pointed out in the house
     data-act     0, bring, talk, hear, vote, ways     what the people do
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--bl-${n})`;
const LIGHT = { sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--bl-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="bl-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* ---------- The bill, drawn once, about 200 wide and 260 high from its own middle ---------- */
const TOWER = (band) => `${p("sea", "M-62 34C-40 26-20 42 0 34S40 26 62 34V52H-62Z")}${p("rock", "M-34 40C-26 26 26 26 36 40V46H-34Z")}${ps("paper", "ink0", 3, "M-15 30L-10-28H10L15 30Z")}${band ? p("ink0", "M-13.4 12L-11.6-8H11.6L13.4 12Z") : ""}${ps("gold", "ink0", 3, "M-8-44H8V-28H-8Z")}${ps("ink0", "ink0", 3, "M-12-44L0-56L12-44Z")}${l("ink0", 3, "M-15-28H15")}`;
const LINES = (y, n, w = 150) => l("ink", 5, [...Array(n)].map((_, i) => `M${-w / 2} ${y + i * 18}H${i === n - 1 ? w * 0.1 : w / 2 - (i % 3) * 9}`).join(""), ' opacity=".6"');
const PAPER = (band, x = "") => `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${at(0, -62, 0.98, TOWER(band))}${LINES(14, 5)}${x}`;
const SMALLP = (band) => at(0, 0, 0.19, PAPER(band));

/* ---------- People, with no faces ---------- */
const CL = ["c0", "c3", "c2", "c1", "c4", "c5"], SK = ["s1", "s0", "s3", "s2"], HA = ["h0", "h1", "h2", "h3", "h0"];
const HAIR = [(c) => p(c, "M-9 0C-11-13 11-13 9 0C6-6-5-7-9 0Z"), (c) => p(c, "M-10 8C-13-14 13-14 10 8C10-2 6-6 0-6S-9-2-10 8Z"), (c) => o(c, 0, -11, 4) + p(c, "M-9-1C-10-12 10-12 9-1C5-6-5-6-9-1Z"), () => ""];
const BUST = (i, z = 1) => at(0, 0, z * (0.94 + ((i * 7) % 4) * 0.045), `${p(CL[i % 6], "M-17 52C-18 22-14 13-5 11H5C14 13 18 22 17 52Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const WHOLE = (i, z = 1) => at(0, 0, z, `${p("ink0", "M-9 60H-1V96H-10ZM1 60H9L10 96H1Z", ' opacity=".78"')}${p(CL[i % 6], "M-17 64C-18 22-14 13-5 11H5C14 13 18 22 17 64Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const ARM = (i, d) => l(CL[i % 6], 7, d), SAY = (x, y, m = 1) => l("ink0", 2.4, `M${x} ${y}L${x + 7 * m} ${y - 5}M${x + 1 * m} ${y + 5}H${x + 10 * m}M${x} ${y + 10}L${x + 7 * m} ${y + 15}`);

/* ---------- The house, open at the front. Its floor is at 470 ---------- */
const BENCH = (x, y, w) => `${rect("wood", x, y, w, 31, 3)}${rect("woodl", x - 3, y - 4, w + 6, 7, 3)}${l("woodd", 2, [...Array(Math.round(w / 38) - 1)].map((_, i) => `M${r1(x + 38 * (i + 1))} ${y + 6}V${y + 24}`).join(""), ' opacity=".5"')}`;
const TABLE = (x, y, w) => `${p("woodd", `M${x - w / 2 + 6} ${y + 10}H${x - w / 2 + 14}V470H${x - w / 2 + 6}ZM${x + w / 2 - 14} ${y + 10}H${x + w / 2 - 6}V470H${x + w / 2 - 14}Z`)}${p("woodl", `M${x - w / 2 + 12} ${y - 14}H${x + w / 2 - 12}L${x + w / 2} ${y + 8}H${x - w / 2}Z`)}${rect("wood", x - w / 2, y + 8, w, 9, 2)}`;
const LETTER = `${rect("ink0", -88, -40, 180, 126, 3, ' opacity=".14"')}${rect("old", -92, -44, 180, 126, 3, line("oldd", 3))}${l("ink", 5, "M-74-20H-20M-74 2H66M-74 22H58M-74 42H64M-74 62H10", ' opacity=".7"')}`;
const LIE = (x, y, s) => `<g transform="translate(${x} ${y}) skewX(-8) scale(1 .62)">${s}</g>`;
/* Who stands when the house votes: most, from every part of it, and never one color. */
const ROW = (x0, y, n, dx, seed, stand = []) => [...Array(n)].map((_, i) => { const s = g(`translate(${r1(x0 + i * dx)} ${y})`, BUST(i + seed)); return stand.includes(i) ? k("up", s) : s; }).join("");
const HALL = (x) => `${rect("wall", x, 170, 300, 300)}${rect("walld", x, 170, 300, 16)}${[0, 1, 2, 3].map((i) => `${ps("sky", "walld", 5, `M${x + 34 + i * 66} 262V218C${x + 34 + i * 66} 198 ${x + 68 + i * 66} 198 ${x + 68 + i * 66} 218V262Z`)}`).join("")}${rect("floor", x, 440, 300, 30)}`;
const HOUSE = `${HALL(170)}${ROW(196, 296, 9, 31, 0, [0, 1, 3, 4, 6, 8])}${BENCH(180, 326, 280)}${ROW(212, 350, 8, 31, 4, [1, 3, 4, 6, 7])}${BENCH(192, 380, 256)}${TABLE(320, 436, 96)}`;
const SENATE = `${HALL(480)}${ROW(528, 298, 5, 51, 2)}${BENCH(490, 326, 280)}${ROW(552, 352, 4, 52, 9)}${BENCH(502, 380, 256)}${TABLE(630, 436, 96)}`;
const ROOMB = (x) => `${rect("wall", x, 170, 140, 300)}${rect("walld", x, 170, 140, 16)}${rect("floor", x, 440, 140, 30)}${ps("sky", "walld", 5, `M${x + 48} 256V212H${x + 92}V256Z`)}`;
const ROOM = `${ROOMB(20)}${[0, 1, 2, 3].map((i) => g(`translate(${49 + i * 27.5} 318)`, BUST([5, 1, 8, 10][i]))).join("")}${rect("wood", 28, 352, 124, 40, 3)}${p("woodl", "M34 340H146L154 354H26Z")}
${k("hear", `${g("translate(58 366)", WHOLE(3, 0.96))}${l("c1", 6, "M66 388L82 380")}${SAY(74, 366)}${[96, 128].map((x, i) => g(`translate(${x} 412)`, BUST(7 + i * 4) + rect("woodd", -15, 26, 30, 34, 4))).join("")}`)}`;
const ROOM2 = `${ROOMB(790)}${[0, 1, 2].map((i) => g(`translate(${824 + i * 36} 318)`, BUST([3, 6, 13][i]))).join("")}${rect("wood", 798, 352, 124, 40, 3)}${p("woodl", "M804 340H916L924 354H796Z")}`;
const PLANT = (x) => `${p("leaf", `M${x} 430C${x - 26} 414 ${x - 18} 384 ${x - 6} 374C${x - 2} 392 ${x + 2} 392 ${x + 8} 370C${x + 22} 384 ${x + 26} 412 ${x} 430Z`)}${p("c5", `M${x - 13} 428H${x + 13}L${x + 9} 460H${x - 9}Z`)}`;
const DESK = `${rect("wall", 940, 170, 170, 300)}${rect("walld", 940, 170, 170, 16)}${rect("floor", 940, 440, 170, 30)}${ps("sky", "walld", 5, "M1000 266V206H1050V266ZM1025 206V266")}${g("translate(1025 330)", BUST(5, 1.12))}${p("woodl", "M968 372H1082L1092 390H958Z")}${rect("wood", 958, 390, 134, 58, 3)}${rect("woodd", 972, 402, 46, 34, 2, ' opacity=".45"')}${rect("woodd", 1032, 402, 46, 34, 2, ' opacity=".45"')}${rect("ink0", 1062, 370, 14, 9, 2)}${l("goldd", 3, "M1069 370L1078 348")}${PLANT(1098)}`;
const BOOKS = (y, list) => { let x = 1132; return list.map(([w, h, c]) => { const s = rect(c, x, y - h, w, h, 1.5) + l("paper", 1.6, `M${x + 3} ${y - h + 8}H${x + w - 3}`, ' opacity=".7"'); x += w + 2; return s; }).join(""); };
const SHELF = `${rect("wall", 1120, 170, 120, 300)}${rect("walld", 1120, 170, 120, 16)}${rect("floor", 1120, 440, 120, 30)}${rect("woodd", 1126, 216, 108, 244, 3)}${[224, 304, 384].map((y) => rect("wood", 1131, y, 98, 70, 2)).join("")}${BOOKS(294, [[14, 56, "c4"], [18, 60, "c5"], [12, 50, "c3"], [16, 58, "c0"], [13, 54, "c2"]])}${BOOKS(454, [[18, 58, "c1"], [13, 52, "c0"], [16, 60, "c4"], [20, 56, "c5"]])}`;
const BOUND = `${rect("goldd", 1194, 312, 26, 62, 2, line("ink0", 2))}${l("paper", 2.4, "M1199 322H1215M1199 364H1215")}`;
const SLIPP = (z) => at(0, 0, z, `${rect("ink0", -72, -94, 152, 198, 4, ' opacity=".16"')}${rect("paperd", -72, -98, 150, 200, 3)}${rect("paper", -78, -100, 150, 200, 3, line("ink0", 3))}${l("ink", 4, "M-70-60V-52M-70 50V58")}${at(-2, -26, 0.94, TOWER(1))}${l("ink", 5, "M-46 46H42M-46 64H20", ' opacity=".6"')}`);
const TREE = `${rect("woodd", -7, -70, 14, 72)}${p("leafd", "M0-250C44-250 70-214 60-180C92-160 80-96 40-92H-40C-80-96-92-160-60-180C-70-214-44-250 0-250Z")}${p("leaf", "M-8-240C22-238 38-210 30-184C52-170 44-126 14-122H-40C-68-128-74-166-50-178C-60-210-40-240-8-240Z")}`;
const BUSH = `${p("leafd", "M-46 0C-60-26-36-46-20-42C-10-62 22-60 28-42C50-44 60-18 46 0Z")}${p("leaf", "M-40-4C-48-24-32-38-18-34C-8-50 12-48 16-34C28-32 26-10 12-4Z")}`;
const CLOUDS = [[120, 40, 1], [860, -60, 1.5], [420, -190, 1.7], [1180, 30, 0.9], [90, -120, 1.2]].map(([x, y, z]) => at(x, y, z, p("paper", "M-70 20C-92 18-88-10-62-10C-56-38-16-40-6-20C10-40 50-30 48-8C74-10 80 18 58 20Z", ' opacity=".55"'))).join("");
const LAWN = `${p("stone", "M560 490H700C710 600 760 700 860 1000H400C500 700 550 600 560 490Z")}${p("stoned", "M560 490H700L702 506H558Z", ' opacity=".4"')}${[[60, 560, 1.1], [210, 640, 1.5], [420, 548, 0.8], [840, 552, 0.8], [1040, 640, 1.5], [1200, 562, 1.1], [330, 800, 2], [960, 820, 2.1]].map(([x, y, z]) => at(x, y, z, BUSH)).join("")}`;
const SHELL = `${FULL("sky")}${CLOUDS}${p("leafl", "M-1500 330C-900 180-500 240-100 200S500 60 760 120S1300 160 1700 90S2400 260 2700 220V700H-1500Z")}${[[-70, 1.5], [-190, 1.1], [1330, 1.4], [1450, 1.7], [1580, 1.1], [-330, 1.6]].map(([x, z]) => at(x, 486, z, TREE)).join("")}${rect("ground", -1500, 480, 4200, 1300)}${LAWN}${rect("stoned", 0, 130, 1260, 356, 2)}${rect("stone", -14, 128, 1288, 34, 3, line("stoned", 3))}${rect("stone", -14, 470, 1288, 20, 3, line("stoned", 3))}`;
const BILLS = { table: LIE(320, 430, SMALLP(0)), passed: LIE(320, 430, SMALLP(1)), room: LIE(90, 346, at(0, 0, 0.8, SMALLP(0))), door: `${g("translate(232 366)", WHOLE(8))}${l("c2", 6, "M224 388L206 398")}${at(192, 396, 0.86, SMALLP(0), -6)}${at(214, 402, 1, rect("paper", -11, -8, 22, 16, 1, line("ink0", 1.4)) + at(0, 0.6, 0.13, TOWER(1)), 8)}`, senate: LIE(630, 430, SMALLP(1)), desk: LIE(1025, 382, at(0, 0, 0.9, SMALLP(1))), back: `${at(902, 428, 1.9, SMALLP(1) + at(9.5, -14.4, 0.122, LETTER, 5))}${ARROW(848, 440, 180, 470, 20)}` };
const WORLD = k("world", `<g class="bl-cam">${SHELL}${ROOM}${HOUSE}${SENATE}${ROOM2}${DESK}${SHELF}
${k("lhalls", `${rect("ink0", 170, 170, 300, 300, 2, ` fill-opacity="0"${line("gold", 7)}`)}${rect("ink0", 480, 170, 300, 300, 2, ` fill-opacity="0"${line("gold", 7)}`)}`)}
${Object.entries(BILLS).map(([n, s]) => k(`b${n}`, s)).join("")}
${k("bring", `${g("translate(262 368)", WHOLE(6))}${l("c0", 6, "M272 392L296 420")}`)}${k("talk", `${g("translate(388 366)", WHOLE(9))}${l("c1", 6, "M378 388L364 378")}${SAY(372, 362, -1)}`)}
${k("lens", `${l("woodd", 5, "M400 372L392 468M452 372L460 468")}${rect("paper", 382, 358, 88, 86, 3, line("ink0", 2.4))}${at(426, 402, 0.62, TOWER(1))}`)}
${k("ring", `<ellipse cx="320" cy="428" rx="40" ry="30" fill="none" stroke="${v("gold")}" stroke-width="6"/>`)}
${Object.entries({ table: [320, 458, 400, PAPER(0), 0.86], back: [902, 460, 860, PAPER(1, at(50, -76, 0.644, LETTER, 5)), 0.86], shelf: [1180, 380, 1040, SLIPP(1.14), 1] }).map(([n, [x, y, gx, art, z]]) => k(`g${n}`, `${l("gold", 9, `M${x} ${y}L${gx} 560`)}${o("sea", gx, 716, 164, line("gold", 12))}${at(gx, 714, z, art)}`)).join("")}
${k("ways", `${ARROW(1062, 344, -14, 72, 13)}${ARROW(986, 344, 194, 72, 13)}`)}
${k("bshelf", `${rect("gold", 1127, 300, 106, 78, 3, ` fill-opacity="0"${line("gold", 6)}`)}${BOUND}${g("translate(1160 340)", SLIPP(0.33))}`)}</g>`);

/* ---------- Papers, seen near ---------- */
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;
const PARCH = k("parch", `${DESKTOP}${p("ink0", "M424 50H852V602H424Z", ' opacity=".14"')}${ps("old", "oldd", 5, "M414 44C480 34 560 50 640 42S790 40 842 46C852 140 838 240 846 330S852 520 842 588C760 598 690 584 620 592S470 596 416 586C406 480 420 400 412 300S404 130 414 44Z")}${l("oldd", 12, "M480 104H640", ' opacity=".9"')}${l("oldd", 6, [...Array(15)].map((_, i) => `M470 ${146 + i * 27}H${784 - ((i * 37) % 5) * 14}`).join(""))}`);
const LAWMARK = `<g transform="translate(6 -176)">${o("gold", 64, 82, 25, line("goldd", 4))}${o("gold", 64, 82, 16, line("goldd", 3))}</g>`;
const PEN = (x, y, a, z = 1) => at(x, y, z, `${p("ink0", "M0 0L12-26H26L20 0Z", "")}${ps("c4", "ink0", 3, "M10-24C40-90 74-150 112-188C122-190 128-184 126-174C104-122 70-66 28-20Z")}`, a);
const HAND = (x, i, h, c, e = 0) => `${l(e ? "ink0" : CL[i], 48 + e, `M${x} 760V${h + 92}`)}${l(e ? "ink0" : SK[c], 26 + e, `M${x} ${h + 72}V${h + 44}`)}${l(e ? "ink0" : SK[c], 12 + e, `M${x - 17} ${h + 30}L${x - 21} ${h - 8}M${x - 6} ${h + 24}L${x - 8} ${h - 24}M${x + 6} ${h + 24}L${x + 7} ${h - 23}M${x + 17} ${h + 30}L${x + 21} ${h - 10}M${x - 16} ${h + 48}L${x - 36} ${h + 22}`)}${rect(e ? "ink0" : SK[c], x - 23 - e / 2, h + 18 - e / 2, 46 + e, 44 + e, 15)}`;
const CLIP = l("ink0", 5, "M-8 24V-16C-8-28 12-28 12-16V30C12 46-18 46-18 30V-6");
const SHEETS = {
  bill: at(630, 312, 1.85, PAPER(0)),
  slip: `${at(520, 262, 1.4, PAPER(0))}${at(796, 214, 1.22, `${rect("ink0", -76, -56, 160, 124, 3, ' opacity=".14"')}${rect("paper", -80, -60, 160, 124, 3, line("ink0", 3))}${at(0, 4, 0.92, TOWER(1))}`, 5)}${rect("wall", -1500, 474, 4200, 900)}${rect("woodd", -1500, 466, 4200, 12)}${[[400, 5, 520, 0], [530, 1, 496, 0], [680, 2, 524, 1], [820, 4, 504, 3]].map((a) => HAND(...a, 5) + HAND(...a)).join("")}`,
  two: `${at(478, 306, 1.36, PAPER(1))}${at(782, 306, 1.36, PAPER(1))}`,
  sign: `${at(600, 312, 1.8, PAPER(1, `${l("ink0", 5, "M-78 108C-66 92-58 118-46 104S-28 96-20 108S0 100 14 104")}`))}${PEN(636, 510, 0, 1.3)}`,
  signed: `${at(600, 312, 1.8, PAPER(1, `${LAWMARK}${l("ink0", 5, "M-78 108C-66 92-58 118-46 104S-28 96-20 108S0 100 14 104")}`))}${PEN(636, 510, 0, 1.3)}${ARROW(796, 440, 0, 64, 16)}`,
  veto: `${at(572, 312, 1.8, PAPER(1))}${at(662, 176, 1.16, LETTER, 5)}${at(736, 112, 1.3, CLIP, 8)}${PEN(790, 566, 0, 1.1)}${ARROW(386, 440, 180, 64, 16)}`,
  over: at(630, 312, 1.85, PAPER(1, LAWMARK)),
  law: g("translate(636 312)", SLIPP(2.4)),
};
const PAPERS = k("paper", `${DESKTOP}${Object.entries(SHEETS).map(([n, s]) => k(`s${n}`, s)).join("")}`);

/* ---------- Two thirds: four of every six ---------- */
const STANDS = [[1, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 0]];
/* An arm held up, so that the votes can be counted in a still. */
const RAISED = (i) => `${l(CL[i % 6], 8, "M14 24L22-4")}${o(SK[(i * 3 + 1) % 4], 23, -9, 4.6)}`;
const COUNT = k("count", `${FULL("wall")}${[0, 1].map((r) => { const y = 36 + r * 304; return `${rect("walld", 318, y, 624, 262, 6, ' opacity=".55"')}${[...Array(6)].map((_, i) => at(384 + i * 98.4, y + (STANDS[r][i] ? 95 : 131), 2.3, (STANDS[r][i] ? RAISED(i * 5 + r * 3 + 1) : "") + BUST(i * 5 + r * 3 + 1))).join("")}${rect("wood", 318, y + 212, 624, 50, 4)}${rect("woodl", 312, y + 204, 636, 14, 5)}`; }).join("")}`);

const VIEWS = { world: WORLD, parch: PARCH, paper: PAPERS, count: COUNT };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const LEAD = (d) => l("white", 7, d) + l("ink0", 3, d);
const NAMES = {
  parch: TAG(630, 610, "the Constitution"), house: TAG(630, 60, "House"), senate: TAG(630, 60, "Senate"),
  amend: `${LEAD("M796 296L796 330")}${TAG(806, 350, "amendment")}`, markup: TAG(510, 36, "markup"),
  pres: TAG(630, 60, "President"), bill: TAG(630, 602, "bill"), law: TAG(630, 602, "law"), slip: TAG(630, 602, "slip law"), veto: TAG(572, 602, "veto"),
  same: TAG(478, 540, "House") + TAG(782, 540, "Senate"), c1: TAG(630, 30, "House") + TAG(630, 334, "Senate"),
};
/* Names that stand in the house itself, and so are drawn in its own measure, large enough on a phone. */
const INHOUSE = { comm: TAG(90, 280, "committee", 11), hearing: TAG(90, 280, "hearing", 11), congress: `${l("white", 10, "M24 118V100H926V118M475 100V84")}${l("ink0", 5, "M24 118V100H926V118M475 100V84")}${k("wtag", TAG(475, 74, "Congress", 40))}`, halls: `${k("wtag", TAG(320, 112, "House", 34) + TAG(630, 112, "Senate", 34))}` };
export const svg = `<svg class="bl-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n").replace("@IN@", "")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join("") + `<g class="bl-cam bl-innames">${Object.entries(INHOUSE).map(([n, s]) => k(`n${n}`, s)).join("")}</g>`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".bl-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
/* Where the house is looked at: its middle, and how near, on a wide frame and on a narrow one. */
const CAMS = { all: [630, 316, 1, 0.49], halls: [475, 296, 1.4, 1], house: [320, 318, 2.06, 2.06], room: [90, 340, 2.5, 2.5, 226], door: [214, 372, 2.6, 2.6, 240], senate: [630, 318, 2.06, 2.06], desk: [1025, 330, 2.5, 2.5] };
const CAM = ([x, y, w, n, wx = x], narrow) => { const z = narrow ? n : w; return `transform:translate(${r1(630 - (narrow ? x : wx) * z)}px,${r1(315 - y * z)}px) scale(${z})`; };
const HID = ["ring", "gtable", "gback", "gshelf", "lhalls", "bring", "talk", "hear", "lens", "ways", ...Object.keys(BILLS).map((n) => `b${n}`), "bshelf", ...Object.keys(SHEETS).map((n) => `s${n}`)];
const named = [...Object.keys(NAMES), ...Object.keys(INHOUSE)];
export const css = `${S}{${vars(LIGHT)};--bl-ink0:#1B1A2A;--bl-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.bl-${n}`).join()},${named.map((n) => `.bl-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.bl-${n}`, SHOW)).join("")}
${S} g.bl-cam{transition:transform 1.2s ease-in-out}${Object.entries(CAMS).map(([n, c]) => on("cam", [n], ".bl-cam", CAM(c))).join("")}${Object.entries(CAMS).map(([n, c]) => `${S}[data-box="narrow"]${sel("cam", n)} .bl-cam{${CAM(c, 1)}}`).join("")}
${S} g.bl-up{transition:transform .6s ease-in-out}${on("act", ["vote"], ".bl-up", "transform:translateY(-22px)")}
${[...Object.keys(BILLS), "shelf"].map((n) => on("at", [n], `.bl-b${n}`, SHOW)).join("")}
${two("cam", "all", "at", "table", ".bl-ring")}${["table", "back", "shelf"].map((n) => `${S}[data-box="narrow"]${sel("cam", "all")}${sel("at", n)} .bl-g${n}{${SHOW}}`).join("")}${on("lit", ["halls"], ".bl-lhalls", SHOW)}${on("act", ["bring"], ".bl-bring", SHOW)}${on("act", ["talk"], ".bl-talk", SHOW)}${on("act", ["hear"], ".bl-hear", SHOW)}${on("act", ["vote"], ".bl-lens", SHOW)}${on("act", ["ways"], ".bl-ways", SHOW)}
${Object.keys(SHEETS).map((n) => on("sheet", [n], `.bl-s${n}`, SHOW)).join("")}
${on("view", ["parch"], ".bl-nparch", SHOW)}${two("view", "world", "lit", "congress", ".bl-ncongress")}${two("view", "world", "cam", "halls", ".bl-nhalls")}${two("view", "world", "cam", ["house", "door"], ".bl-nhouse")}${two("view", "world", "cam", "senate", ".bl-nsenate")}${two("view", "world", "cam", "desk", ".bl-npres")}
${S}[data-view="world"][data-cam="room"]:not([data-act="hear"]) .bl-ncomm{${SHOW}}${two("view", "world", "act", "hear", ".bl-nhearing")}
${two("view", "paper", "sheet", "bill", ".bl-nbill")}${two("view", "paper", "sheet", "slip", ":is(.bl-namend,.bl-nmarkup)")}${two("view", "paper", "sheet", "two", ".bl-nsame")}${two("view", "paper", "sheet", ["signed", "over"], ".bl-nlaw")}${two("view", "paper", "sheet", "veto", ".bl-nveto")}${two("view", "paper", "sheet", "law", ".bl-nslip")}${on("view", ["count"], ".bl-nc1", SHOW)}
${S}${sel("names", "off")} .bl-names{opacity:0}${S}[data-box="narrow"] .bl-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "world", cam: "all", at: "table", sheet: "bill", lit: 0, act: 0 };
export const story = {
  id: "bill", title: "How a bill becomes a law", after: "", ages: "Age 11 and up", grain: "line",
  about: "One sheet of paper goes from hall to hall, and comes out at the end as a law of the United States.",
  start: { set: { ...START }, look: "Two large halls stand side by side on one floor, seen from the front like rooms in a dollhouse. Each has a small room beside it. Farther along are a desk with a pen, and a shelf. In the first hall one sheet of paper lies on a table, with a small drawing of a lighthouse at its head." },
  pages: [
    { lines: ["In the United States, the Constitution gives Congress the task of making laws."], beats: [
      b(0, 5, { view: "parch" }, "The Constitution describes how the government of the United States is set up, and how it works.", "", "turn"),
      b(0, 12, { view: "world", lit: "congress" }, "The laws that Congress passes are called federal laws. Each state makes laws of its own as well.", "", "turn")] },
    { lines: ["Congress has two houses, the House of Representatives and the Senate."], beats: [
      b(0, 3, { lit: "halls", cam: "halls" }, "A house here is a part of Congress, and not a building. The two halls in the picture stand for the two parts.", "", "pop"),
      b(0, 10, { lit: 0 }, "The first is called the House for short. A state with more people has more members there. In the Senate each state has two.", "", "pop")] },
    { lines: ["A bill is a proposal, and any member of Congress can bring one in."], beats: [
      b(0, 4, { view: "paper" }, "This bill is made up for this unit. It says that every lighthouse is to be painted white.", "", "turn"),
      b(0, 13, { view: "world", cam: "house", act: "bring" }, "A member of the House brings this one in. It could have begun in the Senate too. Few bills go all the way and become laws.", "", "turn")] },
    { lines: ["A committee studies the bill, and may hold a hearing about it."], beats: [
      b(0, 1, { cam: "room", at: "room", act: 0 }, "A committee is a group of members, and not the whole House.", "", "turn"),
      b(0, 11, { act: "hear" }, "A hearing is a meeting, usually open to the public. The committee gathers information and opinions on the bill there.", "", "pop")] },
    { lines: ["In a markup, the committee votes on changes to recommend."], beats: [
      b(0, 7, { view: "paper", sheet: "slip", act: 0 }, "A change to a bill is called an amendment. This one says that a lighthouse may have one black band.", "", "turn"),
      b(0, 9, { view: "world", cam: "door", at: "door" }, "The committee does not change the bill itself. It may pass the bill on to the whole House, or it may not.", "", "turn")] },
    { lines: ["Then the whole House debates the bill, and votes on it."], beats: [
      b(0, 4, { cam: "house", at: "table", act: "talk" }, "This is done on what is called the floor of the House. The debates are printed in the Congressional Record.", "", "pop"),
      b(0, 10, { act: "vote", at: "passed" }, "The House agrees to the change, and passes the bill. Every lighthouse is to be white, and may have one black band.", "", "low")] },
    { lines: ["Both houses must pass the bill in the same words before it goes on."], beats: [
      b(0, 5, { cam: "senate", at: "senate", act: 0 }, "The bill has come to the Senate. The Senate has committees, debates, and votes of its own.", "", "turn"),
      b(0, 13, { view: "paper", sheet: "two" }, "Neither house can make a law alone. If the Senate changes the words, the House has to agree to them too.", "", "turn")] },
    { lines: ["Then it goes to the President, who can sign it or veto it."], beats: [
      b(0, 5, { view: "world", cam: "desk", at: "desk" }, "Every bill that both houses have passed must go to the President before it becomes a law.", "", "turn"),
      b(0, 12, { act: "ways" }, "To veto a bill is to refuse to sign it, and to send it back.", "", "pop")] },
    { lines: ["If the President signs it, the bill becomes a law."], beats: [
      b(0, 4, { view: "paper", sheet: "sign", act: 0 }, "Here is one way that the story can end. By signing, the President approves the bill.", "", "pop"),
      b(0, 9, { sheet: "signed" }, "The bill is now a law. The gold seal is this drawing's own mark for a law.", "", "bright")] },
    { lines: ["If the President vetoes it, it goes back to the house where it began."], beats: [
      b(0, 4, { view: "paper", sheet: "veto" }, "Here is another way. A message goes with the bill, and tells the President's objections.", "", "low"),
      b(0, 13, { view: "world", cam: "all", at: "back" }, "This bill began in the House, so it goes back there. A veto does not have to be the end of a bill.", "", "turn")] },
    { lines: ["With two thirds of the votes in each house, it still becomes a law."], beats: [
      b(0, 5, { view: "count" }, "Two thirds is four out of every six. The House votes first here, since the bill began there, and then the Senate.", "", "turn"),
      b(0, 13, { view: "paper", sheet: "over" }, "This is called overriding a veto. The bill is now a law, and the President has not signed it.", "", "bright")] },
    { lines: ["The new law is printed by itself, in a pamphlet called a slip law."], beats: [
      b(0, 6, { sheet: "law" }, "This is the first form in which a new law comes out. A law that Congress has passed is also called a statute.", "", "pop"),
      b(0, 13, { view: "world", at: "shelf" }, "Later the slip laws are bound together in a book. The law about lighthouses is made up, like its bill.", "The two halls and their small rooms again, with the desk and the shelf on the same floor. The sheet of paper is gone from the table. A thin pamphlet stands on the shelf, with the same small drawing of a lighthouse, which now has one black band.", "turn")] },
  ],
  cover: { ...START, cam: "house", act: "bring" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
