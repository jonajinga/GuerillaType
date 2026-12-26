/* The three branches: unit 3 of How laws are made (plans/how-laws-are-made.md), with the people, the paper, and the wood
   of the two units before it.

   A mast on a hill, held upright by three ropes of one length, which meet it at one ring. At the foot of each stands a
   house, Congress, the President, and the courts, of one size on one level. When a branch checks another its rope is
   drawn tight, in gold, and pulls against the other two. **The mast never leans, and no rope is slack, cut, or let go:**
   a check is a part of the plan. The mast is only this drawing's, and a caption says so. The houses differ in shape and
   not in color. Nobody has a face, and nobody's skin or clothes tell who asks, votes, or is refused.

   The state, on the root:
     data-view    hill, arts, halls, years, pres, court, pen, table, vote, name, agree, coast, treaty, lower, old     what is seen
     data-front   c, p, j          which house stands in front
     data-tags    0, 1             the names of the houses
     data-rope    0, c, p, j, all  whose rope is drawn tight
     data-doc     0, 1             a sheet on its way from the President's house to Congress
     data-sq      h, p, j          whose years are told
     data-step    0, 1             the second part of a picture
     data-eve     0, 1             evening, with the lamp and the windows lit
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--br-${n})`;
const LIGHT = { hill: "#A9C08F", hilld: "#8AA673", far: "#BFD0B8", rope: "#8A6A48", grey: "#D9D3C4", dusk: "#F0C9A0", dusk2: "#C9A7B0", nightc: "#26344F", nightw: "#1B2740", board: "#7A8C80", sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { hill: "#566B49", hilld: "#445839", far: "#3C4F46", rope: "#A98A62", grey: "#8B8677", dusk: "#B98D66", dusk2: "#8B6F7C", nightc: "#1E2A41", nightw: "#141D31", board: "#566459", sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--br-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="br-${c}">${s}</g>`;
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
const HALL = (x) => `${rect("wall", x, 170, 300, 300)}${rect("walld", x, 170, 300, 16)}${[0, 1, 2, 3].map((i) => `${ps("sky", "walld", 5, `M${x + 34 + i * 66} 262V218C${x + 34 + i * 66} 198 ${x + 68 + i * 66} 198 ${x + 68 + i * 66} 218V262Z`)}`).join("")}${rect("floor", x, 440, 300, 30)}`;

const SHEETB = (seal) => `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${l("ink", 9, "M-74-98H20", ' opacity=".6"')}${l("ink", 5, [...Array(9)].map((_, i) => `M-74 ${-66 + i * 20}H${i === 8 ? 10 : 74 - (i % 3) * 9}`).join(""), ' opacity=".6"')}${seal ? o("gold", 64, 98, 25, line("goldd", 4)) + o("gold", 64, 98, 16, line("goldd", 3)) : ""}`;
const HOLD = (x, y, z, i) => at(x, y, z, BUST(i));
/* ---------- The hill, the mast, and the three houses, of one size ---------- */
/* The hill can be seen from three sides, so that each house stands in front in its turn, and none is the chief. */
const RING = [630, 132], STAKE = { l: [428, 372], f: [672, 443], r: [832, 372] }, STANDS = { l: [392, 470], f: [672, 556], r: [868, 470] };
const TURN = { c: { l: "j", f: "c", r: "p" }, p: { l: "c", f: "p", r: "j" }, j: { l: "p", f: "j", r: "c" } };
const EACH = (f) => ["c", "p", "j"].map((q) => k(`f${q}`, f(TURN[q]))).join("");
const HOUSE = { c: `${rect("woodd", -26, -34, 20, 34, 2)}${rect("woodd", 6, -34, 20, 34, 2)}`, p: rect("woodd", -11, -34, 22, 34, 2), j: `${rect("woodd", -11, -40, 22, 34, 2)}${rect("stoned", -34, -7, 68, 7, 1)}${rect("stoned", -26, -13, 52, 7, 1)}` };
const HOME = (n, x, y) => at(x, y, 1.12, `${p("ink0", "M-58 0H64L56 8H-50Z", ' opacity=".16"')}${rect("stone", -52, -74, 104, 74, 1, line("stoned", 3))}${rect("stoned", -60, -86, 120, 13, 2)}${[-32, 0, 32].map((q) => `${rect("sky", q - 9, -64, 18, 20, 1, line("stoned", 2.4))}`).join("")}${k("win", [-32, 0, 32].map((q) => rect("gold", q - 9, -64, 18, 20, 1, line("goldd", 2.4))).join(""))}${HOUSE[n]}`);
const ROPE = (n, at2) => { const [x, y] = STAKE[at2]; return `${l("rope", 6, `M${RING[0]} ${RING[1]}L${x} ${y}`)}${k(`r${n}`, l("goldd", 14, `M${RING[0]} ${RING[1]}L${x} ${y}`) + l("gold", 9, `M${RING[0]} ${RING[1]}L${x} ${y}`))}${rect("woodd", x - 5, y - 9, 10, 26, 2)}`; };
const HILL = k("hill", `${FULL("sky")}${o("paper", 250, 90, 0)}${[[180, 90, 1.1], [980, 70, 1.3], [470, 60, 0.8]].map(([x, y, z]) => at(x, y, z, p("paper", "M-70 20C-92 18-88-10-62-10C-56-38-16-40-6-20C10-40 50-30 48-8C74-10 80 18 58 20Z", ' opacity=".6"'))).join("")}
${p("far", "M-1500 420C-900 280-300 360 100 330S900 300 1300 350S2200 300 2700 380V900H-1500Z")}
${k("eve", `${rect("nightw", -1500, -900, 4200, 2600, 0, ' opacity=".72"')}${[[360, 60], [470, 130], [800, 50], [900, 140], [1050, 90], [210, 130]].map(([x, y]) => o("paper", x, y, 3)).join("")}`)}
${p("hill", "M-1500 640C-600 560 60 470 330 372C460 326 800 326 930 372C1200 470 1860 560 2700 640V1800H-1500Z")}${p("hilld", "M-1500 760C-400 640 260 600 630 600S1660 640 2700 760V1800H-1500Z", ' opacity=".6"')}
${k("eve", rect("nightw", -1500, 326, 4200, 1500, 0, ' opacity=".42" clip-path="url(#~ga)"'))}${p("ink0", "M596 350H676L664 358H604Z", ' opacity=".16"')}${EACH((t) => ROPE(t.l, "l") + ROPE(t.r, "r"))}${rect("wood", 622, 84, 16, 270, 3, line("woodd", 3))}${o("woodd", 630, 132, 13)}${o("goldd", 630, 132, 7)}
${rect("woodd", 612, 74, 36, 9, 2)}${rect("grey", 616, 40, 28, 34, 3, line("ink0", 3))}${ps("ink0", "ink0", 3, "M610 40L630 24L650 40Z")}${k("lamp", `${o("gold", 630, 58, 62, ' opacity=".28"')}${o("gold", 630, 58, 34, ' opacity=".4"')}${rect("gold", 616, 40, 28, 34, 3, line("ink0", 3))}`)}
${EACH((t) => HOME(t.l, ...STANDS.l) + HOME(t.r, ...STANDS.r) + ROPE(t.f, "f") + HOME(t.f, ...STANDS.f))}
${k("doc", `${ARROW(600, 520, 206, 128, 18)}${g("translate(548 556) scale(.24)", SHEETB(0))}`)}`);
/* ---------- Sheets, seen near ---------- */
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;
const OLDP = (z, w = 180) => at(0, 0, z, `${rect("ink0", -w / 2 + 5, -124, w, 260, 3, ' opacity=".14"')}${ps("old", "oldd", 4, `M${-w / 2} -128C${-w / 4} -134 ${w / 4} -122 ${w / 2} -128C${w / 2 + 5}-40 ${w / 2 - 5} 40 ${w / 2} 130C${w / 4} 136 ${-w / 4} 124 ${-w / 2} 130C${-w / 2 - 5} 40 ${-w / 2 + 5}-40 ${-w / 2}-128Z`)}${l("oldd", 8, `M${-w / 2 + 18}-104H${w * 0.1}`)}${l("oldd", 4, [...Array(11)].map((_, i) => `M${-w / 2 + 18} ${-80 + i * 18}H${w / 2 - 18 - ((i * 7) % 4) * 9}`).join(""))}`);
const ARTS = k("arts", `${DESKTOP}${[430, 630, 830].map((x) => g(`translate(${x} 316)`, OLDP(1.02, 176))).join("")}`);
const PENQ = at(812, 486, 1.25, `${ps("paper", "ink0", 3, "M0 0C10-70 50-130 104-170C112-120 90-50 24-10Z")}${l("ink0", 3, "M0 0C30-50 60-100 100-160M-14 22L2-2")}`);
const PENV = k("pen", `${DESKTOP}${g("translate(596 306)", OLDP(1.9))}${PENQ}${p("s1", "M836 560C822 520 826 484 846 470C858 462 866 474 860 486L872 474C886 466 896 478 888 492C902 490 908 504 898 516L960 640H870Z", line("ink0", 3))}${p("c3", "M860 610L964 566L1060 900H900Z")}`);
const TABLEV = k("table", `${DESKTOP}${at(600, 306, 1.84, SHEETB(0))}${at(712, 186, 1.1, `${rect("ink0", -88, -40, 180, 126, 3, ' opacity=".14"')}${rect("old", -92, -44, 180, 126, 3, line("oldd", 3))}${l("ink", 5, "M-74-20H-20M-74 2H66M-74 22H58M-74 42H64M-74 62H10", ' opacity=".7"')}`, 5)}`);
/* ---------- The rooms ---------- */
const HALLS = k("halls", `${FULL("sky")}${rect("ground", -1500, 480, 4200, 1300)}${rect("stoned", 312, 140, 636, 346, 2)}${rect("stone", 300, 134, 660, 34, 3, line("stoned", 3))}${rect("stone", 300, 470, 660, 20, 3, line("stoned", 3))}
${g("translate(150 0)", HALL(170) + ROW(196, 296, 9, 31, 0) + BENCH(180, 326, 280) + ROW(212, 350, 8, 31, 4) + BENCH(192, 380, 256) + TABLE(320, 436, 96))}${g("translate(160 0)", HALL(480) + ROW(528, 298, 5, 51, 2) + BENCH(490, 326, 280) + ROW(552, 352, 4, 52, 9) + BENCH(502, 380, 256) + TABLE(630, 436, 96))}`);
const BACK = `${FULL("wall")}${rect("walld", -1500, -900, 4200, 936)}`, FLOOR = (y) => rect("floor", -1500, y, 4200, 1800);
const DESKR = (x, i, z = 1.9) => `${at(x, 300, z, BUST(i))}${p("woodl", `M${x - 112} 392H${x + 112}L${x + 128} 414H${x - 128}Z`)}${rect("wood", x - 128, 414, 256, 98, 4)}${rect("paper", x - 30, 394, 52, 14, 1, line("paperd", 2))}`;
const PRES = k("pres", `${BACK}${FLOOR(500)}${[440, 800].map((x) => ps("sky", "walld", 8, `M${x} 210V90H${x + 90}V210ZM${x + 45} 90V210`)).join("")}${DESKR(484, 5)}${DESKR(784, 8)}`);
const JUDGE = (x, y, z, s, h, t) => at(x, y, z, `${p("ink0", "M-22 52C-23 22-15 13-5 11H5C15 13 23 22 22 52Z")}${p(s, "M-4 6H4V14C2 17-2 17-4 14Z")}${o(s, 0, 0, 9.4)}${HAIR[h](t)}`);
const JS = [["s2", 1, "h2"], ["s0", 0, "h1"], ["s3", 2, "h0"], ["s1", 3, "h0"]];
/* The row of seats goes off both edges, so that nobody can count it. */
const COURT = k("court", `${BACK}${[...Array(18)].map((_, i) => rect("walld", -150 + i * 90, 60, 6, 440, 0, ' opacity=".6"')).join("")}${FLOOR(520)}${[...Array(13)].map((_, i) => `${rect("woodd", -186 + i * 136, 156, 88, 150, 12)}${JUDGE(-142 + i * 136, 210, 2.1, ...JS[(i * 3 + 1) % 4])}`).join("")}${rect("woodl", -1500, 312, 4200, 20, 3)}${rect("wood", -1500, 330, 4200, 150)}${[...Array(16)].map((_, i) => l("woodd", 5, `M${-160 + i * 112} 350V464`, ' opacity=".45"')).join("")}`);
/* ---------- Years, as squares ---------- */
const SQ = (x, y, z = 50) => rect("gold", x, y, z, z, 6, line("goldd", 3.5));
const SHEETW = `${DESKTOP}${rect("ink0", 344, 74, 584, 494, 6, ' opacity=".14"')}${rect("paper", 336, 66, 584, 494, 6, line("paperd", 3))}`;
const YEARS = k("years", `${SHEETW}${k("sqh", `${[0, 1].map((i) => SQ(440 + i * 66, 180)).join("")}${[...Array(6)].map((_, i) => SQ(440 + i * 66, 390)).join("")}`)}${k("sqp", [...Array(4)].map((_, i) => SQ(466 + i * 86, 280, 68)).join(""))}`);
const ENDLESS = k("endless", `${DESKTOP}${rect("ink0", -1500, 196, 4200, 230, 0, ' opacity=".14"')}${rect("paper", -1500, 186, 4200, 230, 0, line("paperd", 3))}${[...Array(24)].map((_, i) => SQ(-318 + i * 86, 266, 68)).join("")}`);
/* ---------- Votes, a name, and a treaty ---------- */
/* An arm held up, so that the votes can be counted in a still. */
const RAISED = (i) => `${l(CL[i % 6], 8, "M14 24L22-4")}${o(SK[(i * 3 + 1) % 4], 23, -9, 4.6)}`;
const SIX = (y, up, seed) => `${rect("walld", 318, y, 624, 262, 6, ' opacity=".55"')}${[...Array(6)].map((_, i) => at(384 + i * 98.4, y + (up[i] ? 95 : 131), 2.3, (up[i] ? RAISED(i * 5 + seed) : "") + BUST(i * 5 + seed))).join("")}${rect("wood", 318, y + 212, 624, 50, 4)}${rect("woodl", 312, y + 204, 636, 14, 5)}`;
const VOTE = k("vote", `${FULL("wall")}${SIX(334, [1, 1, 0, 1, 0, 1], 2)}${at(630, 164, 1.06, SHEETB(1))}`);
const CARD = `${rect("ink0", -62, -34, 132, 80, 4, ' opacity=".16"')}${rect("paper", -66, -40, 132, 80, 4, line("ink0", 3))}${l("ink", 5, "M-44-14H44M-44 6H20", ' opacity=".6"')}`;
const NAMEV = k("name", `${BACK}${FLOOR(520)}${DESKR(444, 5, 2)}${[[702, 14], [790, 9], [878, 4]].map(([x, i]) => HOLD(x, 256, 1.8, i)).join("")}${rect("woodl", 640, 332, 300, 14, 4)}${rect("wood", 648, 344, 284, 64, 3)}${[[746, 7], [834, 12]].map(([x, i]) => HOLD(x, 368, 1.8, i)).join("")}${rect("woodl", 640, 444, 300, 16, 4)}${rect("wood", 648, 458, 284, 76, 3)}${at(620, 150, 1, CARD)}${ARROW(538, 214, 0, 168, 20)}`);
const HANDUP = (x, y, z, i) => at(x, y, z, `${l(CL[i % 6], 8, "M14 24L22-4")}${o(SK[(i * 3 + 1) % 4], 23, -9, 4.6)}${BUST(i)}`);
const AGREE = k("agree", `${BACK}${FLOOR(540)}${[[372, 1, 14], [456, 0, 9], [540, 0, 4], [624, 0, 7], [708, 1, 12]].map(([x, u, i]) => (u ? HANDUP : HOLD)(x, 350, 1.95, i)).join("")}${rect("woodl", 322, 436, 436, 16, 4)}${rect("wood", 330, 450, 420, 100, 3)}
${rect("walld", 776, 70, 176, 260, 4)}${rect("woodd", 820, 120, 88, 130, 12)}<path d="M836 236C834 190 846 172 864 172S894 190 892 236" fill="none" stroke="${v("paper")}" stroke-width="4" stroke-dasharray="8 8"/>${o("paper", 864, 152, 17, "", )}${o("woodd", 864, 152, 13)}${rect("woodl", 776, 250, 176, 14, 3)}${rect("wood", 784, 262, 160, 68, 2)}`);
const COAST = k("coast", `${FULL("sea")}${l("paper", 4, "M560 120H620M690 180H750M540 520H610M680 560H740", ' opacity=".6"')}${ps("hill", "hilld", 6, "M-1500-900H420C470-700 400 60 452 150S380 300 440 390S390 560 430 660S380 1200 440 1700H-1500Z")}${ps("floor", "wood", 6, "M2700-900H840C800-700 868 40 822 130S884 290 826 380S880 520 836 640S880 1200 830 1700H2700Z")}
${at(630, 312, 1.12, SHEETB(0))}${[[-1, 520], [1, 740]].map(([m, x]) => g(`translate(${x} 470) scale(${m} 1)`, `${ps(m > 0 ? "c4" : "c1", "ink0", 3, "M0 0C30-66 64-126 102-164C112-166 118-160 116-150C94-98 60-42 18 4Z")}${p("ink0", "M0 0L-12 26L18 4Z")}`)).join("")}`);
const TREATY = k("treaty", `${BACK}${FLOOR(540)}${at(414, 344, 2.6, BUST(5))}${rect("woodl", 330, 470, 176, 16, 4)}${rect("wood", 338, 484, 160, 90, 3)}${at(566, 312, 0.72, SHEETB(0))}
${[[0, 9], [1, 14], [2, 7]].map(([c, i], n) => (n !== 1 ? HANDUP : HOLD)(700 + c * 88, 206, 1.75, i)).join("")}${rect("woodl", 646, 282, 296, 14, 4)}${rect("wood", 654, 294, 280, 66, 3)}${[[0, 4], [1, 11], [2, 12]].map(([c, i], n) => (n !== 2 ? HANDUP : HOLD)(700 + c * 88, 398, 1.75, i)).join("")}${rect("woodl", 646, 474, 296, 16, 4)}${rect("wood", 654, 488, 280, 84, 3)}`);
/* ---------- The courts below, in the house of the courts ---------- */
const CH = (x, y, z, ghost) => ghost ? `<path d="M${r1(x - 60 * z)} ${y}V${r1(y - 86 * z)}H${r1(x + 60 * z)}V${y}Z" fill="none" stroke="${v("rope")}" stroke-width="4" stroke-dasharray="10 9"/>` : at(x, y, z, `${rect("stone", -52, -74, 104, 74, 1, line("stoned", 3))}${rect("stoned", -60, -86, 120, 13, 2)}${[-32, 0, 32].map((q) => rect("sky", q - 9, -64, 18, 20, 1, line("stoned", 2.4))).join("")}${HOUSE.j}`);
const LOWX = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => [630 + n * 174, 540]);
const LOWER = k("lower", `${FULL("far")}${rect("hill", -1500, 540, 4200, 1200)}${rect("hilld", -1500, 290, 4200, 14)}${CH(630, 290, 2)}${l("rope", 5, `M630 304V340M${LOWX[0][0]} 340H${LOWX[8][0]}${LOWX.map(([x]) => `M${x} 340V372`).join("")}`)}${k("ghost", LOWX.map(([x, y]) => CH(x, y - 20, 1.36, 1)).join(""))}${k("built", LOWX.map(([x, y]) => CH(x, y - 20, 1.36, 0)).join(""))}`);
const OLDBOOK = at(630, 306, 1.86, `${rect("ink0", -90, -124, 196, 262, 4, ' opacity=".2"')}${rect("oldd", -92, -126, 192, 258, 3)}${rect("c5", -100, -132, 192, 260, 5, line("ink0", 3))}${l("gold", 4, "M-84-116H76V112H-84Z")}${rect("ink0", -100, -132, 14, 260, 4, ' opacity=".25"')}${T(-2, 12, 46, "1803", "gold")}`);
const OLD = k("old", `${DESKTOP}${OLDBOOK}`);

const VIEWS = { hill: HILL, arts: ARTS, halls: HALLS, years: YEARS, endless: ENDLESS, pres: PRES, court: COURT, pen: PENV, table: TABLEV, vote: VOTE, name: NAMEV, agree: AGREE, coast: COAST, treaty: TREATY, lower: LOWER, old: OLD };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  houses: EACH((t) => { const N = { c: "Congress", p: "President", j: "courts" }; return TAG(400, 508, N[t.l], 22) + TAG(672, 594, N[t.f], 22) + TAG(862, 508, N[t.r], 22); }), halls: TAG(630, 104, "legislative branch"), pres: TAG(630, 62, "executive branch"), court: TAG(630, 62, "Supreme Court"), checks: TAG(630, 612, "checks and balances", 22),
  sqh: TAG(500, 154, "House: 2 years", 22) + TAG(510, 364, "Senate: 6 years", 22), sqp: TAG(630, 240, "President: 4 years"), sqj: TAG(630, 150, "no term of years"), table: TAG(630, 604, "veto"), vote: TAG(630, 352, "two thirds"), name: TAG(442, 62, "President") + TAG(790, 62, "Senate"), agree: TAG(540, 62, "Senate") + TAG(864, 62, "court"),
  treaty: TAG(630, 62, "treaty"), coast: TAG(630, 62, "treaty"), lower: TAG(630, 72, "Supreme Court"), year: TAG(630, 590, "1789"), old: TAG(630, 604, "a decision of 1803"),
};
export const svg = `<svg class="br-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~ga"><path d="M-1500 640C-600 560 60 470 330 372C460 326 800 326 930 372C1200 470 1860 560 2700 640V1800H-1500Z"/></clipPath></defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".br-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["fc", "fp", "fj", "eve", "lamp", "win", "doc", "rc", "rp", "rj", "sqh", "sqp", "built"];
const named = Object.keys(NAMES);
export const css = `${S}{${vars(LIGHT)};--br-ink0:#1B1A2A;--br-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.br-${n}`).join()},${named.map((n) => `.br-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.br-${n}`, SHOW)).join("")}
${S}[data-eve="1"]{--br-rope:#C9A777}${S} g.br-eve{transition:opacity 1.2s}${on("eve", [1], ":is(.br-eve,.br-lamp,.br-win)", SHOW)}
${["c", "p", "j"].map((n) => on("front", [n], `.br-f${n}`, SHOW)).join("")}${["c", "p", "j"].map((n) => on("rope", [n, "all"], `.br-r${n}`, SHOW)).join("")}${on("doc", [1], ".br-doc", SHOW)}${two("view", "hill", "tags", 1, ".br-nhouses")}${two("view", "hill", "rope", "all", ".br-nchecks")}${two("view", "hill", "rope", "all", ".br-nhouses", HIDE)}
${on("sq", ["h"], ".br-sqh", SHOW)}${on("sq", ["p"], ".br-sqp", SHOW)}${two("view", "years", "sq", "h", ".br-nsqh")}${two("view", "years", "sq", "p", ".br-nsqp")}${on("view", ["endless"], ".br-nsqj", SHOW)}
${["halls", "pres", "court", "table", "vote", "name", "agree", "coast", "treaty", "lower", "old"].map((n) => on("view", [n], `.br-n${n}`, SHOW)).join("")}
${on("step", [1], ".br-built", SHOW)}${on("step", [1], ".br-ghost", HIDE)}${two("view", "lower", "step", 1, ".br-nyear")}
${S}${sel("names", "off")} .br-names{opacity:0}${S}[data-box="narrow"] .br-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "hill", front: "j", tags: 0, rope: 0, doc: 0, sq: "h", step: 0, eve: 0 };
export const story = {
  id: "branches", title: "The three branches", after: "", ages: "Age 11 and up", grain: "line",
  about: "Three ropes hold one mast upright, as three branches hold one another in the government of the United States.",
  start: { set: { ...START }, look: "A green hill in the morning, with a tall mast at its top, and an unlit lamp at the head of the mast. Three ropes of one length hold the mast upright. At the foot of each rope stands a small house, and the three houses are of one size." },
  pages: [
    { lines: ["In the United States, the Constitution sets up three branches of the government."], beats: [
      b(0, 5, { view: "arts" }, "The first three parts of the Constitution, which are called articles, tell of one branch each.", "", "turn"),
      b(0, 12, { view: "hill", tags: 1 }, "In this drawing each branch has a house and a rope. The mast stands for the whole government.", "", "turn")] },
    { lines: ["Congress is the legislative branch, which has the task of making laws."], beats: [
      b(0, 4, { view: "halls" }, "Its two parts are the House of Representatives and the Senate.", "", "turn"),
      b(0, 11, { view: "years" }, "A member of the House serves for two years at a time, and a senator for six.", "", "turn")] },
    { lines: ["The President has the executive power, and has to see that the laws are carried out."], beats: [
      b(0, 5, { view: "pres" }, "This is the executive branch. The Vice President belongs to it as well.", "", "turn"),
      b(0, 15, { view: "years", sq: "p" }, "The term of a President is four years.", "", "turn")] },
    { lines: ["The federal courts are the judicial branch, and they decide cases."], beats: [
      b(0, 6, { view: "court" }, "The highest of them is the Supreme Court.", "", "turn"),
      b(0, 10, { view: "endless" }, "The judges have no term of years. The Constitution says that they stay in office during good behavior.", "", "turn")] },
    { lines: ["Each branch has powers that limit the other two."], beats: [
      b(0, 3, { view: "hill", front: "c", rope: "c" }, "Here one rope is drawn tight. It pulls against the other two, and the mast stays upright.", "", "low"),
      b(0, 8, { rope: "p" }, "Such a limit is called a check. It is a part of the plan, and no sign that something is broken.", "", "low")] },
    { lines: ["This is called a system of checks and balances."], beats: [
      b(0, 4, { view: "pen", rope: 0 }, "The writers of the Constitution did not want any one branch to become too powerful.", "", "turn"),
      b(0, 8, { view: "hill", front: "p", rope: "all" }, "All three ropes are alike here. The mast is only this drawing's way to show it.", "", "bright")] },
    { lines: ["The President can veto a bill that Congress has passed."], beats: [
      b(0, 3, { rope: "p", doc: 1 }, "The rope of the President is drawn tight. To veto a bill is to send it back unsigned, with objections.", "", "low"),
      b(0, 9, { view: "table" }, "Then Congress considers the bill once more.", "", "turn")] },
    { lines: ["Congress can pass it again with two thirds of the votes in each house."], beats: [
      b(0, 4, { view: "hill", front: "c", rope: "c", doc: 0 }, "Now the rope of Congress is drawn tight.", "", "low"),
      b(0, 13, { view: "vote" }, "Then the bill is a law, though the President has not signed it. So the veto has a limit as well.", "", "bright")] },
    { lines: ["The President nominates the judges of the Supreme Court, and the Senate has to agree."], beats: [
      b(0, 2, { view: "name" }, "To nominate somebody is to put their name forward for an office.", "", "turn"),
      b(0, 14, { view: "agree" }, "So two of the branches have a part in who sits in the third.", "", "turn")] },
    { lines: ["A treaty needs the President and two thirds of the senators present."], beats: [
      b(0, 1, { view: "coast" }, "A treaty is an agreement between countries.", "", "turn"),
      b(0, 11, { view: "treaty" }, "The President makes it, and the senators vote on it. Neither can do it alone.", "", "turn")] },
    { lines: ["Congress sets up the federal courts below the Supreme Court."], beats: [
      b(0, 5, { view: "lower" }, "The Constitution names only the Supreme Court, and leaves the others to Congress.", "", "turn"),
      b(0, 9, { step: 1 }, "Congress first did this in 1789.", "", "bright")] },
    { lines: ["The courts can decide that a law goes against the Constitution."], beats: [
      b(0, 6, { view: "old" }, "The Constitution does not say this outright. It rests on a decision of the Supreme Court of 1803.", "", "turn"),
      b(0, 10, { view: "hill", front: "j", rope: "j", eve: 1 }, "They can decide the same of an act of the executive branch. So the courts limit the other two branches.", "The same green hill, now in the evening. The mast stands upright as before, and the lamp at its head is lit. The three ropes are of one length, and there is a light in the window of each of the three small houses.", "low")] },
  ],
  cover: { ...START, tags: 0, rope: "all" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
