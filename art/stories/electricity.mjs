/* Electricity: the sixth unit of Physics (plans/stories-and-courses.md).

   A mole wires a small lamp in a burrow, and a mouse who likes to read keeps the mole company. The circuit
   is a loop of 1200 units, and an electron stands at every 40 of them: in the wires, the lamp, the switch,
   the meter, and the battery alike. When current flows they all start together and go at one pace, from the
   battery's minus end around to its plus end, as many out of the lamp as into it. The tail of each shows
   how far it goes in one step: 20, or 33 with twice the volts, or 10 with a resistor. The lamp is taken
   for 5 ohms, so that 0.3 ampere, 0.15 with 5 ohms more, and 0.1 through 15 alone agree on the needle. A flow runs for a
   few seconds and rests; nothing goes round for ever.

   The state, on the root:
     data-view    burrow, atoms, board, coat
     data-day     day, eve
     data-hold    0, 1       the mole holds up the battery
     data-loose   0, 1       the electrons held loosely, drawn small or large
     data-wires   1, 2       one wire; two, and so a closed path
     data-meter   0, 1
     data-mid     wire, shut, open, copper, rubber     what is at the right side of the loop
     data-cell    a, b       1.5 volts, 3 volts
     data-load    lamp, none, motor
     data-res     0, 1       the resistor
     data-flow    0; 1 and 5, as the lamp alone has it; 2, more; 3 and 4, less
     data-num     0, a, b, sum     the figures
     data-names   off        the check takes the names away

   No outlet, spark, or bolt is drawn, and the battery is never a small one that could be swallowed. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--el-${n})`;
const LIGHT = { earth: "#B78D63", earthd: "#9A7350", earthl: "#CBA47B", deep: "#7F5C40", floor: "#8F6A49", floord: "#79573A", grass: "#7FB25C", sky: "#BFE4F2", skyl: "#F6F3D2", eve: "#51609A", evel: "#E9A06E", root: "#83603F", dim: "#4B3524",
  wood: "#C99A66", woodd: "#A1754A", woodl: "#DDB585", board: "#F4E7CD", boardd: "#D6C09A", ink: "#2B2F4A", mole: "#5B5F78", moled: "#43465C", molel: "#7C809A", pink: "#EFA7A0", pinkd: "#D98A84", vest: "#4F9A8B", vestd: "#3B7A6E",
  cr: "#E7CDA4", crd: "#C6A778", crl: "#FAEBCF", ear: "#F0B3A8", nose: "#7A4A3C", tail: "#D9A08F", bk: "#C9504A", bkd: "#9C3833", page: "#FFFBEF", pagel: "#BDB49C",
  cop: "#D07F45", copd: "#A55C2B", copl: "#EDA670", cell: "#3E5C8C", celld: "#2B4269", cap: "#E0A93C", metal: "#C3CAD6", metald: "#8A94A6", rub: "#7B5A86", rubd: "#5C4166", glass: "#E8F3F6", glassd: "#9FB4C2", fil: "#7A6A60", glow: "#FFD34E", glowl: "#FFF4BE", face: "#FFFFFF", red: "#CF3B33", res: "#E3C595", resd: "#B7965F", fan: "#6FB3D9", fand: "#4488B0", coat: "#3F8F7E", coatd: "#2C6C5F", coatl: "#6DB8A6", dot: "#FFFFFF", rim: "#2B2F4A", core: "#E98A4A", cloud: "#F6D9BE" };
const DARK = { earth: "#5A4536", earthd: "#49382C", earthl: "#6B5343", deep: "#33271F", floor: "#48362B", floord: "#3A2B22", grass: "#4C7A48", sky: "#7FB4CC", skyl: "#CFD9BE", eve: "#2C3768", evel: "#B07050", root: "#3E2F25", dim: "#120D0A",
  wood: "#8E6B48", woodd: "#6B4F34", woodl: "#A78258", board: "#3A3F5C", boardd: "#2B2F48", ink: "#EFF2F9", mole: "#7A7F9C", moled: "#5D617C", molel: "#989DB8", pink: "#E09A94", pinkd: "#BF7C77", vest: "#458A7C", vestd: "#346A60",
  cr: "#D5BB92", crd: "#AE9168", crl: "#EBDBBC", ear: "#DB9F95", nose: "#5C362B", tail: "#C08E7E", bk: "#B94A44", bkd: "#8B332F", page: "#EFE8D6", pagel: "#A59C86",
  cop: "#C6753E", copd: "#8F4E25", copl: "#E2995F", cell: "#5F82BC", celld: "#446093", cap: "#D9A23A", metal: "#AAB3C2", metald: "#79839A", rub: "#94709F", rubd: "#6E5079", glass: "#566483", glassd: "#9DB2C6", fil: "#B3A79C", glow: "#FFD24A", glowl: "#FFF2B4", face: "#F3F5FA", red: "#C8372F", res: "#D2B383", resd: "#A08250", fan: "#66A8CC", fand: "#3F7C9F", coat: "#469A88", coatd: "#30705F", coatl: "#74BDAC", dot: "#FFFFFF", rim: "#171A2C", core: "#E98A4A", cloud: "#7A5138" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--el-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;

/* ---------- The mole and the mouse ---------- */
const LIMB = (c, d) => `${l(c + "d", 19, d)}${l(c, 14, d)}`;
const HAND = (x, y, a = 0) => g(`translate(${x} ${y}) rotate(${a})`, `${p("pinkd", "M-14-6C-18 12-10 24 0 24S18 12 14-6Z")}${p("pink", "M-13-6C-16 9-10 20-2 21C8 20 12 8 10-6Z")}${l("pinkd", 2.6, "M-6 22V13M1 23V13M8 21V13")}`);
const MOLE = (arms) => `${el("pinkd", -20, -4, 22, 9)}${el("pinkd", 20, -4, 22, 9)}${p("moled", "M-48-14C-62-84-42-168 0-170S62-84 48-14C28 2-28 2-48-14Z")}${p("mole", "M-48-14C-60-82-40-166-5-169C26-164 40-84 28-12C8 0-28 0-48-14Z")}${p("vestd", "M-52-46C-50-74-46-88-40-98C-20-86 20-86 40-98C46-88 50-74 52-46C50-30 48-20 46-14C28-4-28-4-46-14C-48-20-50-30-52-46Z")}${p("vest", "M-52-46C-50-74-46-88-40-98C-28-91-14-88-6-88L-10-7C-28-7-38-10-46-14C-48-20-50-30-52-46Z")}${p("molel", "M-12-89C-4-88 4-88 12-89L4-62H-4Z")}${o("cap", 0, -50, 3.6)}${o("cap", 0, -32, 3.6)}${arms}${o("ink0", -18, -132, 4.4)}${o("ink0", 18, -132, 4.4)}${o("white", -16.6, -133.6, 1.5)}${o("white", 19.4, -133.6, 1.5)}${el("molel", 0, -116, 22, 15)}${el("pinkd", 0, -121, 12, 9)}${el("pink", -1, -122.5, 10, 7)}${l("moled", 2.6, "M-8-106C-4-101 4-101 8-106")}${l("moled", 2, "M-22-114L-42-110M-22-119L-42-122M22-114L42-110M22-119L42-122")}`;
const DOWN = `${LIMB("mole", "M-44-86C-56-70-58-56-54-44")}${HAND(-54, -44, 8)}${LIMB("mole", "M44-86C56-70 58-56 54-44")}${HAND(54, -44, -8)}`;
const FACE = `${o("crd", -30, -30, 23)}${o("crd", 30, -30, 23)}${o("cr", -31, -31, 20)}${o("cr", 29, -31, 20)}${o("ear", -31, -30, 13)}${o("ear", 30, -30, 13)}${p("crd", "M-34-4C-36-36 36-36 34-4C32 20 14 34 0 36C-14 34-32 20-34-4Z")}${p("cr", "M-34-4C-34-34 24-36 26-6C26 16 10 30-6 33C-20 30-32 18-34-4Z")}${o("white", -13, -3, 6.4)}${o("white", 13, -3, 6.4)}${el("ear", 0, 14, 6, 4.6)}${l("nose", 2.6, "M0 18V21M-8 23C-4 28 4 28 8 23")}`;
const MOUSE = (book, dy) => `${l("tail", 7, "M30-14C62-4 74-26 66-46")}${el("crd", -18, -5, 20, 9)}${el("crd", 18, -5, 20, 9)}${p("crd", "M-36-12C-44-60-30-92 0-92S44-60 36-12C20 0-20 0-36-12Z")}${p("cr", "M-36-12C-44-58-30-90-4-91C18-88 30-52 22-10C6-2-20-2-36-12Z")}${g("translate(0 -112)", `${FACE}${o("ink0", -12, -3 + dy, 4)}${o("ink0", 14, -3 + dy, 4)}`)}${book}`;
const ARMC = (d) => `${l("crd", 13, d)}${l("cr", 9, d)}`;
const SHUTB = `${rect("bkd", -30, -62, 62, 46, 4)}${rect("bk", -30, -62, 54, 46, 4)}${rect("page", 25, -58, 5, 38, 1)}${l("cap", 3, "M-18-50H12")}${ARMC("M-32-66C-44-50-40-38-26-38")}${ARMC("M32-66C46-50 44-38 32-36")}`;
const OPENB = `${p("bkd", "M-46-66L0-56L46-66V-20L0-10L-46-20Z")}${p("page", "M-42-70C-26-74-10-70 0-62C10-70 26-74 42-70V-26C26-30 10-26 0-18C-10-26-26-30-42-26Z")}${l("pagel", 2.6, "M0-61V-20M-34-60C-24-62-14-60-8-55M-34-50C-24-52-14-50-8-45M-34-40C-24-42-14-40-8-35M34-60C24-62 14-60 8-55M34-50C24-52 14-50 8-45M34-40C24-42 14-40 8-35")}${ARMC("M-34-70C-54-56-54-40-44-34")}${ARMC("M34-70C54-56 54-40 44-34")}`;

/* ---------- The things on the bench ---------- */
/* A battery along the level, its plus end on the left; w long and h high, about the middle. */
const CELL = (x, y, w, h) => `${rect("metald", x, y - h * 0.18, 20, h * 0.36, 4)}${rect("celld", x + 12, y - h / 2, w - 12, h, 10)}${rect("cell", x + 12, y - h / 2, w - 12, h * 0.72, 10)}${p("cap", `M${x + 12} ${r1(y - h / 2 + 10)}q0-10 10-10H${x + 52}V${r1(y + h / 2)}H${x + 22}q-10 0-10-10Z`)}${rect("metal", x + w - 7, y - h * 0.3, 8, h * 0.6, 3)}${l("ink0", 4, `M${x + 25} ${r1(y - h * 0.31)}h14m-7-7v14`)}${l("white", 4, `M${x + w - 32} ${r1(y - h * 0.31)}h14`)}`;
const BULB = (f) => `<circle cx="0" cy="0" r="54" fill="${v("glass")}" fill-opacity=".75" stroke="${v("glassd")}" stroke-width="4"/>${rect("metald", -66, -14, 20, 28, 4)}${rect("metal", -66, -14, 20, 19, 4)}${rect("metald", 46, -14, 20, 28, 4)}${rect("metal", 46, -14, 20, 19, 4)}${l(f, 5, "M-46 0H-30L-24-10L-14 10L-4-10L6 10L16-10L24 10L30 0H46")}`;
const LAMP = (on) => `${on ? `${o("glow", 0, -52, 118, ' opacity=".2"')}${o("glow", 0, -52, 78, ' opacity=".3"')}` : ""}${p("woodd", "M-34 0H34L26-14H-26Z")}${rect("metald", -12, -30, 24, 18, 3)}<path d="M-12-28C-14-38-30-44-30-62A30 30 0 0 1 30-62C30-44 14-38 12-28Z" fill="${v(on ? "glowl" : "glass")}" stroke="${v("glassd")}" stroke-width="3"/>${l(on ? "cap" : "fil", 3.4, "M-7-30V-48L-3-58L3-48L7-58V-30")}`;

/* ---------- The burrow ---------- */
const WALL = `${rect("deep", -1500, -900, 4200, 2600)}${p("earth", "M-1500 700V-900H2700V700Z")}${list(26, (i) => o("earthd", -260 + ((i * 337) % 1800), 20 + ((i * 173) % 500), 5 + (i % 4) * 3, ' opacity=".55"'))}${list(16, (i) => o("earthl", -240 + ((i * 419) % 1760), 30 + ((i * 211) % 470), 4 + (i % 3) * 3, ' opacity=".7"'))}${l("root", 9, "M120-40C130 30 96 60 112 120C118 150 106 160 110 190M116 60C140 80 146 100 142 130M1130-40C1120 20 1150 50 1138 100M560-40C566-6 548 16 556 46")}${p("floord", "M-1500 548C-200 540 500 552 1200 546S2200 550 2700 548V1700H-1500Z")}${p("floor", "M-1500 560C-200 552 500 564 1200 558S2200 562 2700 560V1700H-1500Z")}`;
const TUNNEL = (a, c, gr) => `${el("deep", 836, 160, 92, 96)}${el("earthd", 842, 154, 78, 82)}${el("deep", 848, 148, 64, 68)}${el(a, 852, 142, 52, 56)}${p(c, "M800 142A52 56 0 0 1 904 142C870 130 834 130 800 142Z")}${p(gr, "M808 172C826 158 846 170 858 162C872 152 886 166 897 170C886 192 870 198 852 198C834 198 818 192 808 172Z")}${l(gr, 4, "M822 168L816 150M832 166L834 146M868 162L872 142M884 166L892 150")}`;
const BENCH = `${rect("woodd", 412, 430, 20, 146, 3)}${rect("woodd", 716, 430, 20, 146, 3)}${rect("woodd", 392, 404, 364, 30, 5)}${rect("wood", 392, 404, 364, 20, 5)}${l("woodl", 3, "M402 409H746")}`;
const STOOL = `${rect("woodd", 812, 520, 14, 60, 3)}${rect("woodd", 880, 520, 14, 60, 3)}${rect("wood", 798, 506, 110, 18, 6)}`;
const SWITCH = (x, y) => `${rect("woodd", x, y - 14, 74, 14, 3)}${rect("metal", x + 8, y - 24, 8, 12, 2)}${rect("metal", x + 58, y - 24, 8, 12, 2)}`;
const COIL = `${list(3, (i) => `<ellipse cx="560" cy="${396 - i * 8}" rx="34" ry="9" fill="none" stroke="${v(i % 2 ? "copd" : "cop")}" stroke-width="6"/>`)}${l("cop", 6, "M594 380C606 372 612 380 618 372")}`;
const ROOM = `${WALL}${k("el-sun", `${TUNNEL("skyl", "sky", "grass")}${p("skyl", "M806 190L892 196L770 560H560Z", ' opacity=".22"')}`)}${k("el-night", TUNNEL("evel", "eve", "root"))}`;
const BURROW = k("el-burrow", `${ROOM}
${k("el-byday", `${rect("woodd", 440, 486, 16, 90, 3)}${rect("woodd", 516, 486, 16, 90, 3)}${rect("wood", 428, 482, 116, 16, 6)}${k("el-down", g("translate(486 490) scale(1.2)", MOLE(DOWN)))}${k("el-up", g("translate(486 490) scale(1.2)", MOLE(`${LIMB("mole", "M-44-86C-56-70-58-56-54-44")}${HAND(-54, -44, 8)}${LIMB("mole", "M44-92C64-104 74-124 78-146")}${HAND(80, -150, 186)}`)))}${BENCH}${COIL}${g("translate(694 404)", LAMP(0))}${SWITCH(622, 404)}${k("el-down", CELL(440, 384, 92, 38))}${k("el-up", CELL(520, 278, 140, 58))}${STOOL}${g("translate(853 506) scale(1.12)", MOUSE(SHUTB, 0))}`)}
${k("el-byeve", `${rect("dim", -1500, -900, 4200, 2600, 0, ' opacity=".3"')}${BENCH}${l("coatd", 9, "M640 392C620 398 606 384 590 392M690 398C676 402 668 402 664 398M500 388C492 402 480 402 474 396V422C474 442 700 442 706 424V400")}${l("coat", 5, "M640 392C620 398 606 384 590 392M690 398C676 402 668 402 664 398M500 388C492 402 480 402 474 396V422C474 442 700 442 706 424V400")}${CELL(500, 384, 92, 38)}${g("translate(690 404) scale(1.12)", LAMP(1))}${rect("woodd", 626, 392, 48, 12, 3)}${rect("metal", 632, 386, 36, 6, 2)}${STOOL}${g("translate(853 506) scale(1.12)", MOUSE(OPENB, 3))}${g("translate(400 588) scale(1.2)", MOLE(DOWN))}`)}`);

/* ---------- A window into a copper wire ---------- */
const AT = 76, atoms = (f) => list(7, (r) => list(8, (c) => f(630 + (c - 3.5) * AT, 315 + (r - 3) * AT)));
const ATOMS = k("el-atoms", `${WALL}${rect("dim", -1500, -900, 4200, 2600, 0, ' opacity=".12"')}${rect("copd", 330, 540, 600, 48, 8)}${rect("cop", 330, 540, 600, 34, 8)}${l("copl", 4, "M344 548H916")}${l("ink", 4, "M600 548L470 470M660 548L790 470")}<circle cx="630" cy="282" r="256" fill="${v("copl")}" stroke="${v("ink")}" stroke-width="7"/><g clip-path="url(#~at)">${g("translate(0 -33)", `${atoms((x, y) => `${o("cloud", x, y, 33, ' opacity=".8"')}${o("core", x, y, 9)}`)}<path fill="none" stroke="${v("rim")}" stroke-width="10" stroke-linecap="round" d="${atoms((x, y) => `M${x - 22} ${y - 6}h0M${x + 8} ${y - 22}h0M${x + 21} ${y + 10}h0M${x - 8} ${y + 22}h0`)}"/><path fill="none" stroke="${v("dot")}" stroke-width="6.4" stroke-linecap="round" d="${atoms((x, y) => `M${x - 22} ${y - 6}h0M${x + 8} ${y - 22}h0M${x + 21} ${y + 10}h0M${x - 8} ${y + 22}h0`)}"/>${k("el-loose", [0, 1].map((w) => { const d = list(7, (r) => (r % 2 === w ? list(10, (c) => `M${630 + (c - 4.5) * AT + 38} ${315 + (r - 3) * AT - 34}h0`) : "")); return k(`el-hop${w}`, ["rim", "dot"].map((q) => `<path class="el-l${q}" fill="none" stroke="${v(q)}" stroke-linecap="round" d="${d}"/>`).join("")); }).join(""))}`)}</g>`);

/* ---------- The circuit on its board ---------- */
const L0 = 520, R0 = 880, T0 = 250, B0 = 490;
const DIR = { r: [1, 0], u: [0, -1], l: [-1, 0], d: [0, 1] };
const clips = [];
/* A run of the loop: where it starts, which way the electrons go, and how long it is, a whole number of 40s.
   The one that waits outside, at -20, comes in as the last goes out into the next run. */
const RUN = (x, y, way, len) => {
  const [dx, dy] = DIR[way], id = `~r${clips.length}`, n = len / 40 + 1, at = (i, b = 0) => { const s = 40 * i - 20 - b; return `${x + dx * s} ${y + dy * s}`; };
  clips.push(`<clipPath id="${id}"><rect x="${Math.min(x, x + dx * len) - (dx ? 0 : 15)}" y="${Math.min(y, y + dy * len) - (dy ? 0 : 15)}" width="${dx ? len : 30}" height="${dy ? len : 30}"/></clipPath>`);
  const line = (c, w, d, e = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" d="${d}"${e}/>`, dots = list(n, (i) => `M${at(i)}h0`);
  return `<g clip-path="url(#${id})">${k(`el-run el-go${way}`, `${[7, 10, 20, 33].map((t) => k(`el-t${t}`, line("dot", 9, list(n, (i) => `M${at(i, t)}L${at(i)}`), ' opacity=".6"'))).join("")}${line("rim", 21, dots)}${line("dot", 15, dots)}`)}</g>`;
};
const wire = (d) => `${l("copd", 15, d)}${l("cop", 10, d)}`;
const MIDY = 410;
const DIAL = `${rect("metald", 498, 294, 144, 146, 12)}${rect("metal", 498, 294, 144, 138, 12)}<circle cx="586" cy="366" r="50" fill="${v("face")}" stroke="${v("metald")}" stroke-width="4"/>${list(7, (i) => { const a = (-135 + i * 15) * Math.PI / 180; return l("ink0", 3, `M${r1(586 + 48 * Math.cos(a))} ${r1(390 + 48 * Math.sin(a))}L${r1(586 + 56 * Math.cos(a))} ${r1(390 + 56 * Math.sin(a))}`); })}${k("el-needle", l("red", 5, "M586 390V346"))}${o("ink0", 586, 390, 7)}`;
const FAN = `${list(3, (i) => g(`rotate(${i * 120})`, `${p("fand", "M0 0C-28-14-26-54 4-58C24-50 18-18 0 0Z")}${p("fan", "M0 0C-24-14-22-50 4-54C14-46 10-18 0 0Z")}`))}${o("ink0", 0, 0, 8)}`;
const BOARD = k("el-board", `${WALL}${k("el-dim", rect("dim", -1500, -900, 4200, 2600, 0, ' opacity=".34"'))}${rect("boardd", 474, 92, 462, 478, 14)}${rect("board", 474, 92, 462, 468, 14)}
${k("el-w1", wire(`M${600} ${B0}H${R0}V${MIDY}M${R0} 330V${T0}H760`))}${k("el-w2", wire(`M640 ${T0}H${L0}V${B0}H604`))}
${k("el-glow", `${o("glow", 700, T0, 150, ' opacity=".16"')}${o("glow", 700, T0, 104, ' opacity=".3"')}${o("glowl", 700, T0, 66, ' opacity=".9"')}`)}${k("el-lampb", g(`translate(700 ${T0})`, `${BULB("fil")}${k("el-hot", o("glowl", 0, 0, 51, ' opacity=".9"') + l("cap", 6, "M-30 0L-24-10L-14 10L-4-10L6 10L16-10L24 10L30 0"))}`))}
${k("el-none", wire(`M640 ${T0}H764`))}${k("el-motor", `${rect("metald", 640, 214, 124, 72, 14)}${rect("metal", 640, 214, 124, 58, 14)}${rect("metald", 694, 168, 12, 48, 3)}${g("translate(700 164)", k("el-fan", FAN))}`)}
${k("el-cella", CELL(600, B0, 184, 58))}${k("el-cellb", CELL(600, B0, 196, 78))}
${k("el-meterg", DIAL)}${k("el-resg", `${rect("resd", 552, 233, 56, 34, 9)}${rect("res", 552, 233, 56, 25, 9)}${k("el-r5", `${rect("grass", 562, 233, 7, 34)}${rect("ink0", 574, 233, 7, 34)}${rect("cap", 590, 233, 7, 34)}`)}${k("el-r15", `${rect("copd", 562, 233, 7, 34)}${rect("grass", 574, 233, 7, 34)}${rect("ink0", 586, 233, 7, 34)}`)}`)}
${k("el-knobs", `${o("metald", R0, MIDY, 15)}${o("metal", R0, MIDY, 11)}${k("el-far", `${o("metald", R0, 330, 15)}${o("metal", R0, 330, 11)}`)}`)}
${g(`translate(${R0} ${MIDY})`, k("el-strip", `${k("el-plain", wire("M0 0V-80"))}${k("el-blade", `${l("metald", 24, "M0 0V-80")}${l("metal", 17, "M0 0V-80")}`)}${g(`translate(${-R0} ${-MIDY})`, RUN(R0, MIDY, "u", 80))}`))}
${k("el-copperg", `${rect("copd", R0 - 20, 318, 40, 104, 6)}${rect("cop", R0 - 20, 318, 32, 104, 6)}`)}${k("el-rubberg", `${rect("rubd", R0 - 20, 318, 40, 104, 14)}${rect("rub", R0 - 20, 318, 32, 104, 14)}`)}${k("el-bars", RUN(R0, MIDY, "u", 80))}
${k("el-w1", `${RUN(600, B0, "r", 280)}${RUN(R0, B0, "u", 80)}${RUN(R0, 330, "u", 80)}${RUN(R0, T0, "l", 240)}`)}${k("el-w2", `${RUN(640, T0, "l", 120)}${RUN(L0, T0, "d", 240)}${RUN(L0, B0, "r", 80)}`)}
${g("translate(396 606) scale(1.1)", MOLE(`${LIMB("mole", "M-44-86C-56-70-58-56-54-44")}${HAND(-54, -44, 8)}${LIMB("mole", "M44-90C56-96 64-106 68-120")}${HAND(68, -120, 188)}`))}${g("translate(1070 606) scale(1.2)", MOUSE(SHUTB, 0))}`);

/* ---------- A wire and its coat ---------- */
const COAT = k("el-coatv", `${WALL}${rect("copd", 640, 192, 262, 116, 16)}${rect("cop", 640, 192, 262, 88, 16)}${l("copl", 7, "M660 210H880")}${rect("coatd", -1500, 158, 2242, 184, 18)}${rect("coat", -1500, 158, 2242, 146, 18)}${l("coatl", 9, "M-1500 184H716")}${el("copd", 742, 250, 9, 58)}${g("translate(480 622) scale(1.12)", MOLE(DOWN))}${g("translate(800 622) scale(1.2)", MOUSE(SHUTB, -2))}`);

export const svg = `<svg class="el-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~at"><circle cx="630" cy="282" r="252"/></clipPath>@CLIPS@</defs>
${BURROW}${ATOMS}${BOARD}${COAT}${k("el-names", `${k("el-na", T(692, 547, 26, "1.5 volts"))}${k("el-nb", T(698, 553, 26, "3 volts"))}${k("el-ns", `${T(580, 216, 26, "15 ohms")}${T(612, 287, 22, "0.1 ampere")}${T(756, 374, 32, "1.5 ÷ 15 = 0.1")}`)}`)}</svg>`.replace("@CLIPS@", clips.join(""));

/* ---------- The style sheet ---------- */
const S = ".el-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", GO = [1, 5, 2, 3, 4];
const flow = (n, t, s, times) => `${on("flow", [n], `.el-t${t}`, SHOW)}${S}.is-live${at("flow", n)} .el-run{animation:el-${n === 5 ? "again" : "go"} ${s}s linear ${times}}`;
export const css = `${S}{${vars(LIGHT)};--el-ink0:#1B1A2A;--el-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)};--el-ink0:#0E0E1A;--el-white:#F6F7FA}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("deep")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:transform .8s cubic-bezier(.3,.6,.4,1),opacity .4s}
:is(.el-burrow,.el-atoms,.el-board,.el-coatv,.el-night,.el-up,.el-byeve,.el-glow,.el-hot,.el-w2,.el-meterg,.el-lampb,.el-none,.el-motor,.el-cella,.el-cellb,.el-resg,.el-plain,.el-blade,.el-knobs,.el-copperg,.el-rubberg,.el-bars,.el-t7,.el-t10,.el-t20,.el-t33,.el-na,.el-nb,.el-ns){opacity:0}
${on("view", ["burrow"], ".el-burrow", SHOW)}${on("view", ["atoms"], ".el-atoms", SHOW)}${on("view", ["board"], ".el-board", SHOW)}${on("view", ["coat"], ".el-coatv", SHOW)}
${on("day", ["eve"], ":is(.el-night,.el-byeve)", SHOW)}${on("day", ["eve"], ":is(.el-sun,.el-byday)", HIDE)}${on("hold", [1], ".el-up", SHOW)}${on("hold", [1], ".el-down", HIDE)}
${S} .el-lrim{stroke-width:10}${S} .el-ldot{stroke-width:6.4}${on("loose", [1], ".el-lrim", "stroke-width:22")}${on("loose", [1], ".el-ldot", "stroke-width:16")}${S}.is-live${at("loose", 1)} .el-hop0{animation:el-hop 2.4s ease-in-out .6s 2}${S}.is-live${at("loose", 1)} .el-hop1{animation:el-pop 2.4s ease-in-out .6s 2}
${on("wires", [2], ".el-w2", SHOW)}${on("meter", [1], ".el-meterg", SHOW)}
${on("mid", ["wire"], ".el-plain", SHOW)}${on("mid", ["shut", "open"], ".el-blade", SHOW)}${on("mid", ["shut", "open", "copper", "rubber"], ".el-knobs", SHOW)}${on("mid", ["open"], ".el-strip", "transform:rotate(32deg)")}${on("mid", ["copper", "rubber"], ".el-strip", HIDE)}${on("mid", ["copper"], ":is(.el-copperg,.el-bars)", SHOW)}${on("mid", ["rubber"], ":is(.el-rubberg,.el-bars)", SHOW)}
${on("cell", ["a"], ".el-cella", SHOW)}${on("cell", ["b"], ".el-cellb", SHOW)}${on("load", ["lamp"], ".el-lampb", SHOW)}${on("load", ["none"], ".el-none", SHOW)}${on("load", ["motor"], ".el-motor", SHOW)}${on("res", [1], ".el-resg", SHOW)}${on("load", ["lamp"], ".el-r15", HIDE)}${on("load", ["none"], ".el-r5", HIDE)}
${S}${at("load", "lamp")}${at("flow", 1, 5)} .el-glow{opacity:.78}${S}${at("load", "lamp")}${at("flow", 2)} .el-glow{opacity:1;transform:scale(1.35)}${S}${at("load", "lamp")}${at("flow", 3)} .el-glow{opacity:.36;transform:scale(.8)}${S} .el-glow{transform-origin:700px ${T0}px}${S}${at("load", "lamp")}${at("flow", ...GO)} .el-hot{opacity:1}${S}${at("load", "lamp")}${at("flow", ...GO)} .el-dim{opacity:0}
${S} .el-needle{transform-origin:586px 390px;transform:rotate(-45deg)}${on("flow", [1, 5], ".el-needle", "transform:rotate(-15deg)")}${on("flow", [2], ".el-needle", "transform:rotate(5deg)")}${on("flow", [3], ".el-needle", "transform:rotate(-30deg)")}${on("flow", [4], ".el-needle", "transform:rotate(-35deg)")}
${S} .el-gor{--el-x:40px;--el-y:0px}${S} .el-gol{--el-x:-40px;--el-y:0px}${S} .el-gou{--el-x:0px;--el-y:-40px}${S} .el-god{--el-x:0px;--el-y:40px}
${flow(1, 20, 1.2, 4)}${flow(5, 20, 1.2, 4)}${flow(2, 33, 0.73, 6)}${flow(3, 10, 2.4, 2)}${flow(4, 7, 3.4, 2)}
${S}.is-live${at("load", "motor")} .el-fan{animation:el-fan 1.2s linear 4}
${on("num", ["a", "sum"], ".el-na", SHOW)}${on("num", ["b"], ".el-nb", SHOW)}${on("num", ["sum"], ".el-ns", SHOW)}
@keyframes el-go{100%{transform:translate(var(--el-x),var(--el-y))}}@keyframes el-again{100%{transform:translate(var(--el-x),var(--el-y))}}@keyframes el-fan{100%{transform:rotate(360deg)}}@keyframes el-hop{100%{transform:translate(${AT}px,0)}}@keyframes el-pop{100%{transform:translate(${-AT}px,0)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("names", "off")} .el-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "burrow", day: "day", hold: 0, loose: 0, wires: 1, meter: 0, mid: "wire", cell: "a", load: "lamp", res: 0, flow: 0, num: 0 };
export const story = {
  id: "electricity", title: "Electricity", after: "", ages: "Age 11 and up", grain: "line",
  about: "A mole wires a small lamp, so that a mouse can read.",
  start: { set: { ...START }, look: "A snug burrow under a garden, with a little daylight coming down the tunnel. A mole sits at a workbench with a battery, a small lamp, some wire, and a switch. A mouse sits close by with a closed book." },
  pages: [
    { lines: ["A wire is full of electrons: tiny bits of matter with a negative charge."], beats: [
      b(0, 5, { view: "atoms" }, "A round window into a copper wire shows atoms in rows, with white dots for electrons. The wire is joined to nothing.", "", "turn"),
      b(0, 13, {}, "Every atom has electrons. These belong to the wire itself, and no battery put them there.")] },
    { lines: ["In a metal such as copper, some electrons are held loosely and can move."], beats: [
      b(0, 7, {}, "Most of the electrons stay with their atoms."),
      b(0, 13, { loose: 1 }, "A few, drawn larger, are held only loosely. They can go from one atom to the next.", "", "pop")] },
    { lines: ["A battery turns chemical energy into electrical energy, and can push electrons along a wire."], beats: [
      b(0, 6, { view: "burrow", hold: 1 }, "The mole picks up a small battery. One end is marked with a plus sign, and the other with a minus sign.", "", "turn"),
      b(0, 14, {}, "It is joined to nothing yet, so nothing flows.")] },
    { lines: ["One wire is not enough: electrons need a closed path, called a circuit."], beats: [
      b(0, 4, { view: "board" }, "A wire goes from the battery to the lamp, and none comes back. The lamp is dark.", "", "low"),
      b(0, 12, { wires: 2, flow: 1 }, "The mole joins a second wire. The path now goes all the way around, through the lamp and the battery, and the lamp lights.", "", "bright")] },
    { lines: ["When electrons flow around a circuit, that is a current, measured in amperes."], beats: [
      b(0, 4, { flow: 5 }, "White dots stand for the electrons. They leave the battery at one end, go through the lamp, and flow back into the battery at the other end."),
      b(0, 12, { meter: 1, flow: 1 }, "A meter in the circuit has a needle, which shows how much current flows.", "", "pop")] },
    { lines: ["When a switch opens, it breaks the path, and the current stops everywhere."], beats: [
      b(0, 3, { mid: "open", flow: 0 }, "The switch is a strip of metal. The mole lifts it, and there is a gap.", "", "pop"),
      b(0, 12, {}, "The flow has stopped in every part of the circuit. The lamp is dark, and the needle is at zero. The wires are as full of electrons as before.")] },
    { lines: ["The lamp turns electrical energy into light, but uses up no electrons: they flow on."], beats: [
      b(0, 6, { mid: "shut", flow: 1 }, "The switch is closed again. The thin wire in the lamp gets hot enough to glow, so it gives thermal energy as well as light.", "", "bright"),
      b(0, 14, { flow: 5 }, "The electrons that went in come out at the other side, and they flow back to the battery.")] },
    { lines: ["A conductor, such as copper, lets current pass easily; an insulator, such as rubber, does not."], beats: [
      b(0, 7, { mid: "copper", flow: 1 }, "There is a gap in the circuit. The mole lays a piece of copper across it, and the lamp lights.", "", "pop"),
      b(0, 15, { mid: "rubber", flow: 0 }, "Now a piece of rubber lies across the gap, and the lamp stays dark.", "", "low")] },
    { lines: ["A battery's voltage is how hard it pushes: more volts drive more current."], beats: [
      b(0, 7, { mid: "shut", flow: 1, num: "a" }, "This battery is marked 1.5 volts. The lamp glows, and the needle stands a little way up.", "", "pop"),
      b(0, 12, { cell: "b", flow: 2, num: "b" }, "A battery of 3 volts has taken its place. The same lamp is brighter, and the needle stands higher.", "", "bright")] },
    { lines: ["Resistance holds current back, and it is measured in ohms."], beats: [
      b(0, 3, { cell: "a", res: 1, flow: 3, num: "a" }, "The first battery is back, and a resistor, a small part that holds current back, has joined the circuit. The lamp is dimmer, and the needle has dropped.", "", "low"),
      b(0, 9, { load: "none", flow: 4, num: "sum" }, "Here is a circuit with no lamp: a battery of 1.5 volts, and another resistor, of 15 ohms. Divide the volts by the ohms, and the current is 0.1 ampere.", "", "bright")] },
    { lines: ["A motor turns electrical energy into motion, as a lamp turns it into light."], beats: [
      b(0, 6, { load: "motor", res: 0, flow: 1, num: 0 }, "A small motor has taken the lamp's place, and it turns a paper fan.", "", "turn"),
      b(0, 13, { flow: 5 }, "All else is as it was: a battery, and a closed path.")] },
    { lines: ["Most wires wear a coat of rubber or plastic, which keeps the current from us."], beats: [
      b(0, 7, { view: "coat" }, "A piece of wire, close by: copper inside, and a plastic coat outside. The coat is an insulator.", "", "turn"),
      b(0, 14, { view: "burrow", day: "eve", hold: 0 }, "Never try any of this with a wall outlet. It pushes far harder than a small battery, and it can hurt you badly.", "The burrow in the evening. The small lamp is lit, and the mouse reads her book beside it. The mole stands by the workbench. The wires have plastic coats.", "bright")] },
  ],
  cover: { ...START, view: "board", wires: 2, meter: 1, mid: "shut", flow: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
