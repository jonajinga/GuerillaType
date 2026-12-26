/* What a law is: the first unit of How laws are made (plans/how-laws-are-made.md), drawn second, with the people, the
   paper, and the wood of How a bill becomes a law (bill.mjs).

   Three shelves in one wall of books, one for each kind of law, filled in turn: the statutes, the regulations, and the
   decisions of the courts. **They are of one height and one width, and none stands above another.** The Constitution lies
   under all three like a floor, and is lit only at its line, since the three branches have their powers from it. The three
   kinds differ in the shape of their books and in the mark on one of them, a boat, a lamp, and a raft, and not in a color.
   The harbor through the window grows darker as the lines go on. In the end every boat has a lamp, and so has the raft.
   The laws about boats are made up, and the captions say so. Nobody has a face.

   The state, on the root:
     data-view    room, halls, office, pass, board, sea, court, paper, parch     what is seen
     data-cam     room, s1, s2, s3     how near the wall of books is seen
     data-signs   0, 1             the three signs over the shelves
     data-lit     0, all, s1, s2, base     what is pointed out
     data-st      0, 1, 2          the shelf of statutes: empty; the old ones; the new one among them
     data-rg      0, 1             the shelf of regulations
     data-cs      0, 1, 2          the shelf of decisions: empty; one, open; a few
     data-full    0, 1             all three shelves full
     data-time    dusk, night, lamps     the harbor
     data-sheet   stat, pair, dec, old     what lies on the table when it is seen near
     data-raft    1, 2             which raft is out
     data-loose   0, 1             the sheet that is on no shelf
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--wl-${n})`;
const LIGHT = { dusk: "#F0C9A0", dusk2: "#C9A7B0", nightc: "#26344F", nightw: "#1B2740", board: "#7A8C80", sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { dusk: "#B98D66", dusk2: "#8B6F7C", nightc: "#1E2A41", nightw: "#141D31", board: "#566459", sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--wl-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="wl-${c}">${s}</g>`;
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

/* ---------- The harbor, 520 wide and 240 high from its own middle ---------- */
const LAMP = (x, y, r = 6) => `${o("gold", x, y, r * 3.4, ' opacity=".35"')}${o("gold", x, y, r, line("ink0", 2))}`;
const BOAT = (c, lamp = 1) => `${p("woodd", "M-34 0H34L24 18H-24Z")}${rect(c, -14, -16, 26, 16, 2)}${l("woodd", 3.5, "M0-16V-44")}${rect("paper", -8, -12, 8, 7, 1)}${lamp ? k("lamps", LAMP(0, -48)) : ""}`;
const RAFT = `${[0, 1, 2, 3, 4].map((i) => rect("woodl", -34 + i * 14, 2, 13, 11, 5, line("woodd", 2))).join("")}${rect("woodd", -36, -1, 74, 4, 2)}${l("woodd", 4, "M-6 0V-40")}${p("paper", "M-2-38C16-32 24-20 26-6H-2Z", line("ink0", 2))}`;
const RAFT2 = `${o("c3", -22, 9, 9, line("ink0", 2))}${o("c3", 0, 9, 9, line("ink0", 2))}${o("c3", 22, 9, 9, line("ink0", 2))}${rect("wood", -40, -6, 80, 8, 2, line("woodd", 2))}${p("c0", "M-14-6L4-30L22-6Z", line("ink0", 2))}`;
const HARBOR = (big) => `${rect("dusk2", -900, -900, 1800, 1000)}${p("dusk", "M-900 30V-70C-300-100 300-40 900-80V30Z")}${o("gold", 120, 14, 24, ' opacity=".8"')}${p("leafd", "M-900 26V-6C-500-40-320 2-150 10S200-10 420 0S760-30 900-10V26Z", ' opacity=".7"')}${rect("sea", -900, 24, 1800, 900)}${l("paper", 3, "M-200 60H-140M40 74H110M-60 108H20M150 116H220", ' opacity=".5"')}${rect("stoned", 176, 4, 800, 22, 2)}${l("woodd", 7, "M196 24V54M236 24V54")}
${k("dark", rect("nightw", -900, -900, 1800, 924, 0, ' opacity=".86"') + rect("nightc", -900, 24, 1800, 900, 0, ' opacity=".8"') + [[-190, -80], [-90, -50], [10, -92], [90, -60], [190, -88]].map(([x, y]) => o("paper", x, y, 2.4)).join("") + o("paper", -150, -72, 15))}
${at(-170, 58, 0.9, BOAT("c1"))}${at(-20, 46, 0.72, BOAT("c0"))}${at(142, 64, 0.92, BOAT("c2"))}${big ? "" : at(62, 74, 0.8, RAFT + k("rlamp", LAMP(-6, -44)))}`;

/* ---------- The wall of books ---------- */
const SX = [345, 540, 735], SW = 180, ROWS = [306, 398, 490];
const MARK = { boat: `${p("ink0", "M-8 2H8L5 8H-5Z")}${l("ink0", 2, "M0 2V-6")}${o("gold", 0, -8, 3, line("ink0", 1.2))}`, rocket: p("ink0", "M0-10C5-5 5 1 4 5H-4C-5 1-5-5 0-10ZM-4 5L-8 9V3ZM4 5L8 9V3ZM-2 6H2L0 11Z"), leaf: p("ink0", "M-6 8C-10-4 0-10 8-9C9 1 3 9-6 8Z"), wheel: `<circle r="7" fill="none" stroke="${v("ink0")}" stroke-width="2.4"/>${l("ink0", 1.8, "M-7 0H7M0-7V7")}`, lamp: `${o("gold", 0, 0, 5, line("ink0", 1.8))}${l("ink0", 1.8, "M0-9V-8M-8 0H-9M8 0H9M-6-6L-7-7M6-6L7-7M-3 8H3")}`, raft: `${l("ink0", 3, "M-8 4H8M-8 8H8")}${p("ink0", "M0 1V-9L7 1Z")}` };
/* Three shapes for three kinds: a flat top and a white label; rings, as a binder has; and two raised bands. */
const BOOK = { st: (x, y, h, c, m) => rect(c, x, y - h, 25, h, 1.5, line("ink0", 1.4)) + rect("paper", x + 3, y - h + 14, 19, 24, 1) + (m ? at(x + 12.5, y - h + 26, 0.95, MARK[m]) : ""),
  rg: (x, y, h, c, m) => rect(c, x, y - h, 25, h, 7, line("ink0", 1.4)) + o("paper", x + 12.5, y - 12, 4.5, line("ink0", 1.4)) + (m ? o("paper", x + 12.5, y - h + 22, 11) + at(x + 12.5, y - h + 22, 0.9, MARK[m]) : l("paper", 2.5, `M${x + 7} ${y - h + 14}H${x + 18}M${x + 7} ${y - h + 20}H${x + 18}`)),
  cs: (x, y, h, c, m) => rect(c, x, y - h, 25, h, 2, line("ink0", 1.4)) + rect("ink0", x, y - h + 8, 25, 3) + rect("ink0", x, y - 13, 25, 3) + (m ? rect("paper", x + 2, y - h + 15, 21, 22, 1) + at(x + 12.5, y - h + 26, 0.9, MARK[m]) : "") };
const COLS = ["c4", "c5", "c0", "c3", "c2", "c1"];
const BOOKS = (kind, s, r, from, to, marks = {}) => [...Array(to - from)].map((_, j) => { const i = from + j; return BOOK[kind](SX[s] + 12 + i * 26.4, ROWS[r], 58 + ((i * 5 + r * 3 + s) % 4) * 4, COLS[(i * 5 + r * 2 + s) % 6], marks[i]); }).join("");
const CASE = (x) => `${rect("woodd", x, 218, SW, 280, 4)}${ROWS.map((y) => rect("wood", x + 8, y - 80, SW - 16, 80, 2)).join("")}${ROWS.map((y) => rect("woodl", x + 4, y, SW - 8, 8, 2)).join("")}`;
const OPEN = (x, y, z, m = "raft") => at(x, y, z, `${p("ink0", "M-64 18C-40 8-16 10 0 20C16 10 40 8 64 18V28H-64Z", ' opacity=".3"')}${ps("paper", "ink0", 3, "M0 16C-18 4-44 2-62 10V-42C-44-50-18-48 0-36C18-48 44-50 62-42V10C44 2 18 4 0 16Z")}${l("ink0", 2.5, "M0-36V16")}${l("ink", 4, "M-50-30H-14M-50-18H-14M-50-6H-20M16-6H48", ' opacity=".6"')}${at(32, -24, 1.35, MARK[m])}`);
const SIGN = (x, art) => `${rect("paper", x + 28, 150, 124, 56, 5, line("woodd", 4))}${at(x + 90, 178, 1, art)}`;
const S1 = `${l("ink0", 3, "M-46 18H46M-40 18V2C-40-6-28-6-28 2V18M-16 18V-4H16V18M28 18V2C28-6 40-6 40 2V18")}${[-34, 0, 34].map((x, i) => o(["c0", "c1", "c2"][i], x, x ? -10 : -14, 6, line("ink0", 2))).join("")}`;
const S2 = `${rect("wood", -34, 0, 68, 8, 2, line("ink0", 2))}${rect("wood", -28, 8, 56, 12, 1, line("ink0", 2))}${p("c5", "M-11 0C-11-10 11-10 11 0Z", line("ink0", 2))}${o("s1", 0, -14, 6.5, line("ink0", 2))}${l("goldd", 3, "M24 0L30-14")}`;
const S3 = `${rect("wood", -42, 0, 84, 20, 2, line("ink0", 2))}${l("ink0", 2, "M-16 4V16M16 4V16")}${p("ink0", "M-12 0C-12-11 12-11 12 0Z")}${o("s3", 0, -15, 6.5, line("ink0", 2))}`;
const ROOM = k("room", `<g class="wl-cam">${FULL("wall")}${rect("walld", -1500, -900, 4200, 912)}${[...Array(20)].map((_, i) => l("walld", 3, `M${-30 + i * 70} 14V498`, ' opacity=".6"')).join("")}
${rect("woodd", 482, 4, 296, 112, 5)}<g clip-path="url(#~wa)"><g transform="translate(630 56) scale(.56)">${HARBOR(0)}</g></g>${l("woodd", 6, "M630 8V112M490 60H770")}
${rect("floor", -1500, 498, 4200, 1400)}${l("wood", 3, "M-1500 560H2700M-1500 640H2700", ' opacity=".5"')}
${at(150, 498, 1.2, `${rect("woodd", -5, -170, 10, 170)}${p("c3", "M-44-170L-26-226H26L44-170Z", line("goldd", 3))}${rect("woodd", -30, -6, 60, 8, 3)}`)}${at(1096, 498, 1.5, `${p("leaf", "M0-60C-40-80-34-130-14-150C-6-110 4-110 14-154C38-126 40-82 0-60Z")}${p("c5", "M-26-62H26L18 0H-18Z")}`)}
${rect("floor", 322, 498, 616, 62)}${l("wood", 3, "M322 498V560M938 498V560", ' opacity=".5"')}${k("base", `${rect("gold", 312, 492, 636, 76, 6)}${ps("old", "oldd", 4, "M322 502C420 494 540 506 640 500S860 496 938 502V558C820 564 700 554 600 560S400 556 322 560Z")}${l("oldd", 4, "M350 518H590M350 531H560M350 544H590M670 518H910M670 531H880M670 544H850")}`)}
${k("glow", SX.map((x) => rect("gold", x - 6, 212, SW + 12, 292, 8)).join(""))}${k("glow1", rect("gold", SX[0] - 6, 212, SW + 12, 292, 8))}${k("glow2", rect("gold", SX[1] - 6, 212, SW + 12, 292, 8))}${SX.map(CASE).join("")}
${k("signs", SIGN(SX[0], S1) + SIGN(SX[1], S2) + SIGN(SX[2], S3))}
${k("st1", BOOKS("st", 0, 0, 0, 6, { 1: "leaf", 4: "wheel" }) + BOOKS("st", 0, 1, 0, 2) + BOOKS("st", 0, 1, 3, 6, { 4: "rocket" }))}${k("st2", BOOKS("st", 0, 1, 2, 3, { 2: "boat" }))}
${k("rg1", BOOKS("rg", 1, 0, 0, 6, { 3: "wheel" }) + BOOKS("rg", 1, 1, 0, 6, { 2: "lamp", 5: "leaf" }))}
${k("cs1", OPEN(SX[2] + 90, 382, 0.86))}${k("cs2", BOOKS("cs", 2, 0, 0, 4, { 2: "raft" }))}
${k("full", BOOKS("st", 0, 2, 0, 6, { 3: "leaf" }) + BOOKS("rg", 1, 2, 0, 6, { 1: "wheel" }) + BOOKS("cs", 2, 0, 4, 6) + BOOKS("cs", 2, 1, 0, 6, { 1: "raft" }) + BOOKS("cs", 2, 2, 0, 6))}
${k("loose", at(800, 606, 1, `${ps("paper", "ink0", 3, "M-60 8L-40-28H56L42 8Z", ' stroke-dasharray="7 6"')}${l("ink", 4, "M-34-16H34M-40-6H24", ' opacity=".6"')}`))}</g>`);

/* ---------- Congress, the office, and the way between ---------- */
const HALLS = k("halls", `${FULL("sky")}${rect("ground", -1500, 480, 4200, 1300)}${rect("stoned", 312, 140, 636, 346, 2)}${rect("stone", 300, 134, 660, 34, 3, line("stoned", 3))}${rect("stone", 300, 470, 660, 20, 3, line("stoned", 3))}
${g("translate(150 0)", HALL(170) + ROW(196, 296, 9, 31, 0) + BENCH(180, 326, 280) + ROW(212, 350, 8, 31, 4) + BENCH(192, 380, 256) + TABLE(320, 436, 96))}${g("translate(160 0)", HALL(480) + ROW(528, 298, 5, 51, 2) + BENCH(490, 326, 280) + ROW(552, 352, 4, 52, 9) + BENCH(502, 380, 256) + TABLE(630, 436, 96))}`);
const DESKF = (x, i) => `${g(`translate(${x} 360)`, BUST(i, 1.7))}${p("woodl", `M${x - 62} 424H${x + 62}L${x + 74} 442H${x - 74}Z`)}${rect("wood", x - 74, 442, 148, 66, 3)}${rect("paper", x - 40, 426, 40, 12, 1, line("paperd", 2))}`;
const OFFICE = k("office", `${FULL("wall")}${rect("walld", -1500, -900, 4200, 940)}${rect("floor", -1500, 500, 4200, 1400)}${rect("woodd", 352, 70, 556, 220, 6)}<g clip-path="url(#~wb)"><g transform="translate(630 176) scale(1.08)">${HARBOR(0)}</g></g>${l("woodd", 8, "M540 76V284M722 76V284")}${DESKF(440, 2)}${DESKF(630, 13)}${DESKF(820, 4)}${at(1090, 500, 1.6, `${p("leaf", "M0-60C-40-80-34-130-14-150C-6-110 4-110 14-154C38-126 40-82 0-60Z")}${p("c5", "M-26-62H26L18 0H-18Z")}`)}`);
const STATUTE = (z) => at(0, 0, z, `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${rect("sea", -78, -44, 156, 20)}${at(0, -48, 1.1, `${p("woodd", "M-34 0H34L24 18H-24Z")}${rect("c1", -14, -16, 26, 16, 2)}${l("woodd", 3.5, "M0-16V-40")}${LAMP(0, -44, 5)}`)}${l("ink", 5, "M-75 4H75M-75 24H62M-75 44H70M-75 64H75M-75 84H10", ' opacity=".6"')}`);
const RULE = (z) => at(0, 0, z, `${rect("ink0", -96, -124, 200, 260, 16, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 16, line("paperd", 3))}${[-60, 0, 60].map((x) => o("old", x, -112, 7, line("oldd", 3))).join("")}${o("gold", 0, -44, 46, ' opacity=".25"')}${o("gold", 0, -44, 30, ' opacity=".4"')}${ps("gold", "ink0", 4, "M-13-62H13V-30H-13Z")}${ps("ink0", "ink0", 3, "M-18-62L0-76L18-62ZM-18-30H18V-24H-18Z")}${l("ink0", 3.5, "M-46 14H46M-46 7V21M46 7V21M-23 10V18M0 10V18M23 10V18")}${l("ink", 5, "M-75 42H75M-75 62H66M-75 82H75M-75 102H10", ' opacity=".6"')}`);
const HOUSEF = (x, w, art) => `${rect("stone", x, 300, w, 170, 2, line("stoned", 4))}${rect("stoned", x - 10, 284, w + 20, 20, 3)}${art}`;
const PASS = k("pass", `${FULL("sky")}${p("leafd", "M-1500 420C-500 330 200 400 700 372S1800 330 2700 400V800H-1500Z", ' opacity=".5"')}${rect("ground", -1500, 470, 4200, 1300)}${p("sea", "M760 520C860 500 1100 506 2700 500V1800H600C640 700 680 560 760 520Z")}
${HOUSEF(330, 220, [0, 1, 2, 3].map((i) => ps("sky", "stoned", 4, `M${350 + i * 48} 400V350C${350 + i * 48} 334 ${384 + i * 48} 334 ${384 + i * 48} 350V400Z`)).join("") + rect("woodd", 420, 418, 40, 52, 2))}${HOUSEF(740, 176, [0, 1, 2].map((i) => rect("sky", 760 + i * 50, 334, 34, 40, 2, line("stoned", 4))).join("") + rect("woodd", 806, 406, 40, 64, 2))}
${rect("woodd", 880, 508, 260, 12, 2)}${l("woodd", 9, "M900 518V580M960 518V592M1020 518V592")}${at(880, 600, 1.1, BOAT("c1", 0))}
${ARROW(576, 236, 0, 150, 20)}${at(648, 156, 0.36, STATUTE(1))}`);
const BOARD = k("board", `${FULL("sky")}${rect("ground", -1500, 470, 4200, 1400)}${p("sea", "M-1500 384H2700V478H-1500Z", ' opacity=".8"')}${rect("woodd", 420, 90, 18, 420)}${rect("woodd", 822, 90, 18, 420)}${rect("wood", 400, 84, 460, 250, 6, line("woodd", 6))}${rect("board", 418, 102, 424, 214, 3)}${at(630, 208, 0.76, RULE(1))}
${[[396, 3], [510, 10], [890, 5]].map(([x, i]) => at(x, 356, 2.1, WHOLE(i))).join("")}${at(764, 356, 2.1, WHOLE(8) + `${rect("paper", -30, 32, 22, 28, 1, line("ink0", 1.6))}${l("c2", 7, "M12 26L-4 44")}${l("ink0", 2.4, "M-6 42L-14 34")}`)}`);

/* ---------- The raft at night, and the court ---------- */
const SEA = k("sea", `<g transform="translate(630 250) scale(1.7)">${HARBOR(1)}</g>${k("raft1", at(735, 470, 3, RAFT + at(-22, -29, 0.62, BUST(9))))}${k("raft2", at(735, 470, 3, RAFT2 + at(-28, -34, 0.6, BUST(7))))}`);
const COURT = k("court", `${FULL("wall")}${rect("walld", -1500, -900, 4200, 936)}${[...Array(16)].map((_, i) => rect("walld", -90 + i * 90, 70, 6, 420, 0, ' opacity=".6"')).join("")}${rect("floor", -1500, 490, 4200, 1400)}
${at(630, 158, 2.4, `${p("ink0", "M-22 52C-23 22-15 13-5 11H5C15 13 23 22 22 52Z")}${p("s2", "M-4 6H4V14C2 17-2 17-4 14Z")}${o("s2", 0, 0, 9.4)}${HAIR[1](HA[2])}`)}${rect("wood", 470, 268, 320, 160, 5)}${rect("woodl", 456, 256, 348, 18, 5)}${l("woodd", 5, "M540 296V412M630 296V412M720 296V412", ' opacity=".5"')}
${k("raft1", at(388, 356, 2.1, WHOLE(9)) + at(872, 356, 2.1, WHOLE(11)))}${k("raft2", at(388, 356, 2.1, WHOLE(7)) + at(872, 356, 2.1, WHOLE(6)))}${rect("stone", 508, 500, 244, 20, 4, line("stoned", 3))}${rect("wood", 524, 518, 212, 90, 3)}${at(688, 480, 1.05, BOAT("c1", 0))}${k("raft1", at(574, 482, 1.05, RAFT))}${k("raft2", at(574, 482, 1.05, RAFT2))}${k("raft2", OPEN(764, 232, 0.86))}`);

/* ---------- Papers, seen near ---------- */
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;
const PARCH = k("parch", `${DESKTOP}${p("ink0", "M424 50H852V602H424Z", ' opacity=".14"')}${ps("old", "oldd", 5, "M414 44C480 34 560 50 640 42S790 40 842 46C852 140 838 240 846 330S852 520 842 588C760 598 690 584 620 592S470 596 416 586C406 480 420 400 412 300S404 130 414 44Z")}${l("oldd", 12, "M480 104H640", ' opacity=".9"')}${l("oldd", 6, [...Array(15)].map((_, i) => `M470 ${146 + i * 27}H${784 - ((i * 37) % 5) * 14}`).join(""))}`);
const SHEETS = {
  stat: at(630, 306, 1.86, STATUTE(1)),
  pair: `${at(476, 300, 1.36, STATUTE(1))}${at(784, 300, 1.36, RULE(1))}`,
  dec: at(630, 306, 1.86, `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${rect("ink0", -100, -118, 200, 8)}${rect("ink0", -100, 112, 200, 8)}${rect("sea", -78, -40, 156, 20)}${at(0, -50, 1.25, RAFT)}${l("ink", 5, "M-75 4H75M-75 24H62M-75 44H70M-75 64H75M-75 84H10", ' opacity=".6"')}`),
  old: at(630, 306, 1.86, `${rect("ink0", -90, -124, 196, 262, 4, ' opacity=".2"')}${rect("oldd", -92, -126, 192, 258, 3)}${rect("c5", -100, -132, 192, 260, 5, line("ink0", 3))}${l("gold", 4, "M-84-116H76V112H-84Z")}${rect("ink0", -100, -132, 14, 260, 4, ' opacity=".25"')}${T(-2, 12, 46, "1803", "gold")}`),
};
const PAPERS = k("paper", `${DESKTOP}${Object.entries(SHEETS).map(([n, s]) => k(`p${n}`, s)).join("")}`);

const VIEWS = { room: ROOM, halls: HALLS, office: OFFICE, pass: PASS, board: BOARD, sea: SEA, court: COURT, paper: PAPERS, parch: PARCH };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  halls: TAG(630, 104, "Congress"), office: TAG(630, 40, "agency"), pass: TAG(440, 262, "Congress") + TAG(828, 262, "agency"), board: TAG(630, 62, "a proposed rule"),
  court: TAG(630, 62, "trial court"), stat: TAG(630, 604, "statute"), pair: TAG(476, 540, "statute") + TAG(784, 540, "regulation"), dec: TAG(630, 604, "decision"), old: TAG(630, 604, "a decision of 1803"), parch: TAG(630, 610, "the Constitution"),
};
/* Names that stand in the room itself, and so are drawn in its own measure. */
const INROOM = { br: SX.map((x, i) => TAG(x + 90, 143, ["Congress", "President", "courts"][i], 21)).join(""), kinds: SX.map((x, i) => TAG(x + 90, 534, ["statutes", "regulations", "decisions"][i], 21)).join(""),
  code: TAG(435, 458, "United States Code", 14), cfr: TAG(630, 458, "regulations", 15), rep: TAG(825, 458, "reporter", 15), case: TAG(825, 458, "case law", 15), base: TAG(630, 588, "the Constitution", 21), void: TAG(901, 604, "void", 21) };
export const svg = `<svg class="wl-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~wa"><rect x="490" y="11" width="280" height="98"/></clipPath><clipPath id="~wb"><rect x="360" y="78" width="540" height="204"/></clipPath></defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join("") + `<g class="wl-cam wl-innames">${Object.entries(INROOM).map(([n, s]) => k(`n${n}`, s)).join("")}</g>`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".wl-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const CAMS = { room: [630, 315, 1], s1: [435, 366, 2.1], s2: [630, 366, 2.1], s3: [825, 366, 2.1] };
const HID = ["dark", "lamps", "rlamp", "base", "glow", "glow1", "glow2", "signs", "st1", "st2", "rg1", "cs1", "cs2", "full", "loose", "raft1", "raft2", ...Object.keys(SHEETS).map((n) => `p${n}`)];
const named = [...Object.keys(NAMES), ...Object.keys(INROOM)];
const inroom = (rest, n) => `${S}[data-view="room"]${rest} .wl-n${n}{${SHOW}}`;
export const css = `${S}{${vars(LIGHT)};--wl-ink0:#1B1A2A;--wl-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.wl-${n}`).join()},${named.map((n) => `.wl-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.wl-${n}`, SHOW)).join("")}
${S} g.wl-cam{transition:transform 1.2s ease-in-out}${Object.entries(CAMS).map(([n, [x, y, z]]) => on("cam", [n], ".wl-cam", `transform:translate(${r1(630 - x * z)}px,${r1(315 - y * z)}px) scale(${z})`)).join("")}
${S} g.wl-dark{transition:opacity 1.2s}${on("time", ["night", "lamps"], ":is(.wl-dark,.wl-lamps)", SHOW)}${on("time", ["lamps"], ".wl-rlamp", SHOW)}
${on("signs", [1], ".wl-signs", SHOW)}${on("lit", ["all"], ".wl-glow", SHOW)}${on("lit", ["s1"], ".wl-glow1", SHOW)}${on("lit", ["s2"], ".wl-glow2", SHOW)}${on("lit", ["base"], ".wl-base", SHOW)}
${on("st", [1, 2], ".wl-st1", SHOW)}${on("st", [2], ".wl-st2", SHOW)}${on("rg", [1], ".wl-rg1", SHOW)}${on("cs", [1], ".wl-cs1", SHOW)}${on("cs", [2], ".wl-cs2", SHOW)}${on("full", [1], ".wl-full", SHOW)}${on("loose", [1], ".wl-loose", SHOW)}
${S} g.wl-st2{transition:transform .9s ease-in-out,opacity .3s;transform:translateY(-40px)}${on("st", [2], ".wl-st2", "transform:none")}
${on("raft", [1], ".wl-raft1", SHOW)}${on("raft", [2], ".wl-raft2", SHOW)}
${Object.keys(SHEETS).map((n) => on("sheet", [n], `.wl-p${n}`, SHOW)).join("")}
${["halls", "office", "pass", "board", "court", "parch"].map((n) => on("view", [n], `.wl-n${n}`, SHOW)).join("")}${Object.keys(SHEETS).map((n) => two("view", "paper", "sheet", n, `.wl-n${n}`)).join("")}
${inroom('[data-cam="room"][data-signs="1"]', "br")}${inroom('[data-full="1"][data-lit="all"]', "kinds")}${inroom('[data-lit="base"]', "base")}${inroom('[data-loose="1"]', "void")}${inroom('[data-cam="s1"]', "code")}${inroom('[data-cam="s2"][data-rg="1"]', "cfr")}${inroom('[data-cam="s3"][data-cs="1"]', "rep")}${inroom('[data-cam="s3"][data-cs="2"]', "case")}
${S}${sel("names", "off")} .wl-names{opacity:0}${S}[data-box="narrow"] .wl-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "room", cam: "room", signs: 0, lit: 0, st: 0, rg: 0, cs: 0, full: 0, time: "dusk", sheet: "stat", raft: 1, loose: 0 };
export const story = {
  id: "what", title: "What a law is", after: "", ages: "Age 11 and up", grain: "line",
  about: "Three shelves in one library fill up, one for each kind of law of the United States.",
  start: { set: { ...START }, look: "A room with a wall of books, seen from the front. Three wide shelves stand side by side, all of one height, and each is empty. Through the window is a small harbor at dusk, with a few boats and a raft." },
  pages: [
    { lines: ["In the United States, each branch of the government makes its own kind of law."], beats: [
      b(0, 5, { signs: 1 }, "There are three branches: Congress, the President, and the courts.", "", "pop"),
      b(0, 14, { lit: "all" }, "Each shelf is for one kind of law. The laws about boats that will stand here are made up.", "", "pop")] },
    { lines: ["A law that Congress passes is called a statute."], beats: [
      b(0, 3, { view: "halls", lit: 0 }, "Congress has two parts, the House of Representatives and the Senate.", "", "turn"),
      b(0, 8, { view: "paper" }, "This statute is made up. It says that a boat must show a lamp at night.", "", "turn")] },
    { lines: ["General and permanent statutes are arranged by subject in the United States Code."], beats: [
      b(0, 7, { view: "room", cam: "s1", st: 1 }, "The part of the Code for one subject is called a title. One title is about space programs.", "", "turn"),
      b(0, 12, { st: 2 }, "A new statute is printed by itself first. After that it goes into the Code with the others.", "", "low")] },
    { lines: ["Agencies are parts of the government that Congress creates to carry out the law."], beats: [
      b(0, 2, { view: "office", cam: "room" }, "This agency is made up as well. It looks after harbors and boats.", "", "turn"),
      b(0, 13, { view: "room", lit: "s2" }, "The law that agencies make is the kind that comes from the executive branch, the one with the President.", "", "turn")] },
    { lines: ["Congress can let an agency make rules, which fill in the details of a statute."], beats: [
      b(0, 6, { view: "pass", lit: 0 }, "An agency cannot act unless Congress has given it the authority, and it must not go beyond that authority.", "", "turn"),
      b(0, 14, { view: "paper", sheet: "pair" }, "The made-up statute says that a boat must show a lamp. The made-up rule says how bright the lamp must be.", "", "bright")] },
    { lines: ["These rules are called regulations, and they have the force of law."], beats: [
      b(0, 4, { view: "board" }, "Most often a rule is proposed first. The public can comment on it before it is final.", "", "turn"),
      b(0, 11, { view: "room", cam: "s2", rg: 1 }, "Regulations are arranged by subject too. They have a code of their own, the Code of Federal Regulations.", "", "turn")] },
    { lines: ["In a dispute, a trial court finds the facts and applies the law to them."], beats: [
      b(0, 8, { view: "sea", cam: "room", time: "night" }, "This dispute is made up too. The facts are that a raft was out at night, and showed no lamp.", "", "turn"),
      b(0, 14, { view: "court" }, "The statute speaks of a boat. So the court has to say whether a raft is a boat.", "", "turn")] },
    { lines: ["Decisions of the courts are published in books called reporters."], beats: [
      b(0, 3, { view: "paper", sheet: "dec" }, "In this made-up decision the court says that a raft is a boat. A decision is also called an opinion.", "", "bright"),
      b(0, 9, { view: "room", cam: "s3", cs: 1 }, "A reporter here is a book, and not a person. Decisions are published on computers as well.", "", "turn")] },
    { lines: ["When the same question comes up again, courts follow earlier decisions."], beats: [
      b(0, 6, { view: "sea", cam: "room", raft: 2 }, "Another raft is out at night. An earlier decision says that a raft is a boat.", "", "turn"),
      b(0, 10, { view: "court" }, "This is called precedent. A court must follow the decisions of the courts above it. It leaves an earlier decision only for a strong reason.", "", "turn")] },
    { lines: ["The law that grows out of such decisions is called case law."], beats: [
      b(0, 7, { view: "room", cam: "s3", cs: 2 }, "It grows over time, one decision after another.", "", "turn"),
      b(0, 11, { cam: "room", full: 1, lit: "all" }, "Now there is law on all three shelves: statutes, regulations, and the decisions of courts. Each kind came from another branch.", "", "bright")] },
    { lines: ["The Constitution is the supreme law of the land."], beats: [
      b(0, 1, { view: "parch", lit: 0 }, "It is the plan of the government. It sets up the three branches, and gives them their powers.", "", "turn"),
      b(0, 8, { view: "room", lit: "base" }, "Supreme means highest. In this picture the Constitution lies under all three shelves, since the three branches have their powers from it.", "", "bright")] },
    { lines: ["A law that goes against the Constitution is void."], beats: [
      b(0, 4, { view: "paper", sheet: "old" }, "The Supreme Court said this in a decision of 1803.", "", "turn"),
      b(0, 8, { view: "room", time: "lamps", loose: 1 }, "Void means that it has no force. The courts can decide whether a law goes against the Constitution.", "The same wall of books, and now each of the three shelves holds some. Under the whole wall lies one large sheet of old paper, the Constitution. Through the window it is night, and in the harbor every boat shows a lamp, and so does the raft.", "turn")] },
  ],
  cover: { ...START, signs: 1, st: 2, rg: 1, cs: 2, full: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
