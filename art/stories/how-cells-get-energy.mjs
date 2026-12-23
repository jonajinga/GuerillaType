/* How cells get energy: the fourth unit of Biology (plans/stories-and-courses.md, C2), for age 14 and up.
   A bean plant in the sun, a cell of its leaf, something to eat, and a stretch of muscle with a blood
   vessel beside it. One piece of sugar is followed from the leaf to the muscle.

   The root carries the state (art/stories/README.md):

     data-view    plant, leaf, food, body
     data-sun     0, 1        the light on the plant, and in the leaf's cell
     data-make    0 to 4      sugar in the chloroplast: wanted, carbon dioxide in, water in, the sugar made
     data-gas     0, 1        the oxygen given off
     data-green   0, 1        the chloroplast's number
     data-sug     0 to 5      the sugar: in the blood, in the cell, split, at the mitochondrion, in it
     data-oxy     0 to 2      the oxygen: in the cell, in the mitochondrion
     data-mit     0, 1        the mitochondrion lit
     data-atp     0 to 6      two beads, the third joined, sent off, at the threads, a bead off, on its way back
     data-out     0 to 3      what is left over: out of the mitochondrion, at the blood, gone
     data-pull    0, 1        the muscle threads slid together
     data-use     0 to 2      the leaf's own sugar: split, and used with oxygen
     data-names   off         the check takes the names away

   A bead of a molecule has one color throughout: blue for oxygen, gray for carbon, white for hydrogen.
   Sugar is drawn as its six carbons alone, in gold, so that it can be seen to split in two. Colors of
   the cell as in unit 1 (art/stories/cell.mjs). */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--e-${n})`;
const LIGHT = { paper: "#F4F1E6", ink: "#26304E", sky: "#BFE3EC", sky2: "#DDF0EA", sun: "#FFD04D", ray: "#FFDF86", hill: "#A9CF7E", hilld: "#8DBB66", soil: "#B98A5E", soild: "#9C6F47", stone: "#CDAA83", root: "#F1DFBE", leaf: "#6DB24A", leafd: "#3F7F35", leafl: "#A6D67C", back: "#CBE5A8", backd: "#B2D58A", wall: "#7DB457", walll: "#C9E3A0", vac: "#A9D3EC", vacd: "#7DB5DA", nuc: "#C3ADE8", nucd: "#7455B2", mem: "#3A8C99", mem2: "#A6D8D5", cyto: "#FCEBC5", cyto2: "#F3D7A0", mito: "#F3BE9C", mitod: "#CF5B2A", mitol: "#FBE1CD", blood: "#F6B9AE", bloodd: "#C5473B", cell: "#DE6A5C", tissue: "#F8DDD0", fuel: "#2F9E6B", bead: "#E8662E", gold: "#F2B632", goldd: "#B97E1D", blue: "#3E7DBE", carbon: "#6A7389", white: "#FFFFFF", fib: "#D2606A", fibd: "#A33C4C", fibl: "#F0B4B2", glow: "#FFC21F", red: "#D2402E", redd: "#A53022", crust: "#C98A4B", crumb: "#F6DDAE", wood: "#C99A66", woodd: "#A87B4B", room: "#F7E6C4", steel: "#5C6883" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", sky: "#2C4A75", sky2: "#45658C", sun: "#F6D67A", ray: "#6E7FA0", hill: "#3F7050", hilld: "#335F46", soil: "#5B4334", soild: "#483427", stone: "#7A6150", root: "#CDB68E", leaf: "#5FA046", leafd: "#2F6A35", leafl: "#8CC569", back: "#2A4A36", backd: "#35593F", wall: "#7DB457", walll: "#3F6B33", vac: "#3F6F9A", vacd: "#5C92C2", nuc: "#8F76C6", nucd: "#C2ADEF", mem: "#4FA0AB", mem2: "#1F5A66", cyto: "#2E4257", cyto2: "#243648", mito: "#B4683F", mitod: "#F0A06E", mitol: "#6B3B28", blood: "#7A3136", bloodd: "#E07A6C", cell: "#C65549", tissue: "#3A2B3C", fuel: "#5CCB97", bead: "#FF9A5C", gold: "#F2BC42", goldd: "#8A5A10", blue: "#6FA5DC", carbon: "#A9B2C8", white: "#F4F6FB", fib: "#C95A67", fibd: "#EE9AA2", fibl: "#7C3843", glow: "#FFD65A", red: "#C94434", redd: "#93302A", crust: "#A8703A", crumb: "#D9BC88", wood: "#7C5A3D", woodd: "#5F442F", room: "#33304A", steel: "#8C98B5" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--e-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const tag = (x, y, n) => `${o("ink", x, y, 17)}<text x="${x}" y="${y + 7.5}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="21" font-weight="700" fill="${v("paper")}">${n}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");

/* ---------- The molecules ---------- */
const six = (i, r = 21) => [r * Math.cos((Math.PI / 3) * i - Math.PI / 3), r * Math.sin((Math.PI / 3) * i - Math.PI / 3)];
const arc3 = (from) => { const q = [0, 1, 2].map((i) => six(from + i)); return `${l("goldd", 7, `M${q.map((a) => a.map(r1).join(" ")).join("L")}`)}${q.map(([x, y]) => `${o("goldd", x, y, 10.5)}${o("gold", x, y, 8)}`).join("")}`; };
/* Two halves of three, so that the ring can come apart: the right one, and the left. */
const sugar = (c = "") => `${k(`${c}h1`, arc3(0))}${k(`${c}h2`, arc3(3))}`;
const LINKS = l("goldd", 7, `M${[2, 3].map((i) => six(i).map(r1).join(" ")).join("L")}M${[5, 0].map((i) => six(i).map(r1).join(" ")).join("L")}`);
const oxygen = (x, y, a = 0) => g(`translate(${x} ${y}) rotate(${a})`, `${o("blue", -9, 0, 11.5)}${o("blue", 9, 0, 11.5)}${o("white", -12, -4, 3, ' opacity=".6"')}${o("white", 6, -4, 3, ' opacity=".6"')}`);
const co2 = (x, y, a = 0) => g(`translate(${x} ${y}) rotate(${a})`, `${o("blue", -18, 0, 11)}${o("blue", 18, 0, 11)}${o("carbon", 0, 0, 12)}`);
const water = (x, y, a = 0) => g(`translate(${x} ${y}) rotate(${a})`, `${o("steel", -10, 11, 7.5)}${o("steel", 10, 11, 7.5)}${o("white", -10, 11, 5.8)}${o("white", 10, 11, 5.8)}${o("blue", 0, 0, 12.5)}`);
/* The third bead is apart, since it comes and goes. */
const HEXA = "M0-19L16.5-9.5V9.5L0 19L-16.5 9.5V-9.5Z";
const atp = (x, y, i) => g(`translate(${x} ${y})`, k(`e-atp e-a${i}`, `${k("e-third", `${l("bead", 5, "M44 0H66")}${o("bead", 66, 0, 10)}`)}${l("bead", 5, "M12 0H46")}${o("bead", 26, 0, 10)}${o("bead", 46, 0, 10)}${p("fuel", HEXA)}`));

/* ---------- The bean plant, with its roots seen in the soil ---------- */
const big = "M0 0C-20-44-92-92-168-70C-176-16-108 34 0 0Z", rib = "M-6-4C-50-26-104-46-150-58M-46-26l-8-26M-46-26l-26 14M-92-44l-6-20M-92-44l-24 14";
const blade = (x, y, a, s, f = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${f * s} ${s})`, `${p("leafd", big)}${g("scale(.93)", p("leaf", big))}${l("leafl", 5, rib)}`);
const RAYS = Array.from({ length: 5 }, (_, i) => `M${430 + i * 26} ${192 + i * 6}L${506 + i * 44} ${300 + i * 20}`).join("");
const PLANT = k("e-plant", `${all("sky")}${p("sky2", "M-1500 300Q-200 240 500 290T1700 270T2700 290V1700H-1500Z")}${k("e-shine", `<circle cx="410" cy="124" r="118" fill="${v("ray")}" opacity=".75"/>${l("ray", 15, RAYS, ' opacity=".9"')}`)}${o("sun", 410, 124, 64)}
${p("hilld", "M-1500 400Q-300 330 420 380T1500 350T2700 390V1700H-1500Z")}${p("hill", "M-1500 440H2700V1700H-1500Z")}${p("soil", "M-1500 452H2700V1700H-1500Z")}${p("soild", "M-1500 560Q-200 540 600 566T2700 556V1700H-1500Z")}${[[380, 500, 15, 9], [852, 520, 20, 11], [470, 590, 17, 9], [900, 590, 13, 8], [210, 510, 18, 10], [1070, 500, 15, 9], [90, 590, 15, 9], [1180, 580, 20, 11]].map(([x, y, a, b]) => el("stone", x, y, a, b)).join("")}
${l("root", 11, "M640 452C638 500 634 540 640 620")}${l("root", 7, "M640 478C600 494 574 520 548 566M638 500C684 512 712 540 738 582M638 536C606 552 596 580 588 616M640 556C668 570 680 594 690 620")}
${l("leafd", 15, "M640 456C646 380 634 320 640 226")}${l("leaf", 7, "M639 452C645 380 633 320 639 230")}${blade(640, 366, 6, 0.98)}${blade(642, 330, -4, 1.02, -1)}${blade(640, 246, 34, 0.72)}${blade(640, 240, -36, 0.72, -1)}${blade(640, 226, 66, 0.42)}
${[[596, 470], [708, 500], [560, 522], [766, 560], [614, 598]].map(([x, y]) => p("vac", `M${x} ${y}q13 17 0 26q-13-9 0-26z`)).join("")}`);

/* ---------- A cell of the leaf ---------- */
const BOX = "M372 62H888Q922 62 922 96V534Q922 568 888 568H372Q338 568 338 534V96Q338 62 372 62Z";
const PILE = (x, n, y0) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y0 + i * 15}" width="46" height="11" rx="5.5" fill="${v("leafd")}"/>`).join("");
const CHLOR = `${el("leafd", 0, 0, 158, 92)}${el("leaf", 0, 0, 147, 81)}${k("e-day", el("leafl", 0, 0, 147, 81))}${l("leafd", 4, "M-96-22H-40M-46 20H12M20-24H72M12 24H66")}${PILE(-116, 4, -30)}${PILE(-64, 5, -26)}${PILE(52, 5, -36)}${PILE(-6, 3, 26)}`;
const small = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `${el("leafd", 0, 0, 44, 26)}${el("leaf", 0, 0, 37, 19)}${l("leafd", 6, "M-16-9V9M0-12V12M16-9V9")}`);
/* The folds of the inner membrane, from above and from below. */
const FOLDS = `M-152 0C-152-46-128-62-104-62${[-75, 49].map((x) => `H${x - 11}V14Q${x} 30 ${x + 11} 14V-62`).join("")}H104C130-62 152-44 152 0S130 62 104 62${[109, -13].map((x) => `H${x + 9}V-14Q${x}-30 ${x - 11}-14V62`).join("")}H-104C-130 62-152 46-152 0Z`;
const MITO = `<rect x="-176" y="-86" width="352" height="172" rx="86" fill="${v("mitod")}"/><rect x="-166" y="-76" width="332" height="152" rx="76" fill="${v("mito")}"/><path d="${FOLDS}" fill="${v("mitol")}" stroke="${v("mitod")}" stroke-width="7" stroke-linejoin="round"/>`;
const LEAF = k("e-leaf", `${all("back")}${Array.from({ length: 9 }, (_, i) => `<rect x="${-330 + i * 290 - (i % 2) * 40}" y="${i % 2 ? -250 : -190}" width="250" height="230" rx="38" fill="${v("backd")}"/><rect x="${-330 + i * 290 - (i % 2) * 40}" y="${i % 2 ? 640 : 600}" width="250" height="300" rx="38" fill="${v("backd")}"/>`).join("")}${[-560, -270, 20, 950, 1240, 1530].map((x) => `<rect x="${x}" y="72" width="270" height="490" rx="38" fill="${v("backd")}"/>`).join("")}
<path d="${BOX}" fill="${v("wall")}" stroke="${v("wall")}" stroke-width="40" stroke-linejoin="round"/><path d="${BOX}" fill="none" stroke="${v("walll")}" stroke-width="24"/><rect x="359" y="83" width="542" height="464" rx="24" fill="${v("cyto")}" stroke="${v("mem")}" stroke-width="10"/>
${g("translate(-12 4)", `${p("vacd", "M742 214C806 186 886 206 890 276C896 352 892 454 858 512C818 552 742 540 716 500C690 452 690 398 706 350C716 306 698 238 742 214Z")}${p("vac", "M750 230C806 204 872 222 876 280C882 352 878 446 848 498C814 532 750 522 728 490C706 450 706 400 720 354C730 306 716 250 750 230Z")}`)}
${o("nucd", 822, 146, 45)}${o("nuc", 822, 146, 38)}${o("nucd", 830, 140, 13)}${small(702, 124, 8)}${small(394, 350, 84)}${g("translate(526 234) scale(.93)", CHLOR)}${g("translate(536 456) scale(.72)", `${MITO}`)}
${k("e-gco2", `${co2(430, 254, 12)}${co2(600, 276, -16)}`)}${k("e-gwat", `${water(478, 184, 10)}${water(560, 196, -12)}`)}${k("e-want", `<circle cx="520" cy="238" r="25" fill="none" stroke="${v("ink")}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>`)}
${g("translate(520 238)", k("e-made", `${k("e-tie", LINKS)}${sugar("e-l")}`))}${k("e-goxy", `${oxygen(380, 122, 20)}${oxygen(440, 100, -14)}${oxygen(352, 184, -40)}`)}${k("e-uoxy", g("translate(504 456) scale(.68)", `${oxygen(0, -24, 10)}${oxygen(0, 22, -12)}`))}${k("e-uco2", `${co2(368, 498, -14)}${co2(424, 538, 10)}`)}${k("e-g1", tag(520, 122, 1))}`);

/* ---------- Something to eat ---------- */
const APPLE = "M0-86C24-112 96-112 108-44C118 24 66 100 28 96C12 92-12 92-28 96C-66 100-118 24-108-44C-96-112-24-112 0-86Z";
const FOOD = k("e-food", `${all("room")}${p("wood", "M-1500 430H2700V1700H-1500Z")}${p("woodd", "M-1500 430H2700V446H-1500Z")}${l("woodd", 5, "M-200 520H420M560 572H1500", ' opacity=".5"')}
${el("steel", 630, 500, 284, 46)}${el("white", 630, 492, 284, 46)}${el("steel", 630, 492, 206, 30, ' opacity=".18"')}
${g("translate(486 392) rotate(-6)", `${p("crust", "M-104 84V-32C-132-76-84-112 0-112S132-76 104-32V84Q104 100 88 100H-88Q-104 100-104 84Z")}${p("crumb", "M-88 78V-36C-110-70-70-96 0-96S110-70 88-36V78Q88 86 80 86H-80Q-88 86-88 78Z")}${[[-40, -50, 7], [22, -62, 5], [46, -10, 8], [-54, 14, 6], [-8, 40, 7], [40, 56, 5], [-2, -20, 5]].map(([x, y, r]) => el("crust", x, y, r, r * 0.7, ' opacity=".4"')).join("")}`)}
${g("translate(756 388)", `${p("redd", APPLE)}${g("translate(-4 -3) scale(.93)", p("red", APPLE))}${l("woodd", 9, "M2-84C0-110 8-126 22-138")}${p("leaf", "M10-112C30-142 66-142 82-128C66-104 34-98 10-112Z")}${p("white", "M-70-66C-88-46-92-22-84 0", ' opacity="0"')}${l("white", 9, "M-72-62C-86-44-88-26-84-8", ' opacity=".45"')}`)}
${k("e-lens", `${l("steel", 24, "M716 262l62 56")}<clipPath id="~l"><circle cx="630" cy="186" r="116"/></clipPath><circle cx="630" cy="186" r="122" fill="${v("crumb")}"/><g clip-path="url(#~l)">${l("goldd", 7, "M524 160L582 142L640 168L692 140L742 158M548 240L604 224L664 242L720 222")}${[[582, 142], [640, 168], [692, 140], [604, 224], [664, 242]].map(([x, y], i) => g(`translate(${x} ${y}) rotate(${i % 2 ? 30 : 0})`, `${LINKS}${sugar("x-")}`)).join("")}</g><circle cx="630" cy="186" r="122" fill="none" stroke="${v("steel")}" stroke-width="14"/>`)}`);

/* ---------- Muscle, with a blood vessel beside it ---------- */
const disc = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `${el("bloodd", 0, 0, 27, 15)}${el("cell", 0, 0, 24, 12)}${el("bloodd", 0, 0, 12, 4.5, ' opacity=".55"')}`);
const zig = (x) => l("fibd", 10, `M${x}-62l7 15l-14 15l14 15l-14 15l14 15l-14 15l14 15l-7 15`);
const THIN = [-46, -16, 16, 46], THICK = [-31, 0, 31];
const FIBER = g("translate(728 512)", `${k("e-band", `<rect x="-190" y="-68" width="700" height="140" rx="26" fill="${v("fibl")}"/>`)}${l("fib", 15, THICK.map((y) => `M-74 ${y}H74`).join(""))}${k("e-z1", `${zig(-164)}${l("fibd", 6, THIN.map((y) => `M-160 ${y}H-30`).join(""))}`)}${k("e-z2", `${zig(164)}${l("fibd", 6, THIN.map((y) => `M160 ${y}H30M168 ${y}H298`).join(""))}`)}${k("e-z3", l("fib", 15, THICK.map((y) => `M254 ${y}H402`).join("")))}${k("e-z4", `${zig(492)}${l("fibd", 6, THIN.map((y) => `M488 ${y}H358`).join(""))}`)}`);
const RIM = "M492-60C476 90 488 220 482 330S494 560 486 700";
const BODY = k("e-body", `${all("tissue")}${p("cyto", `${RIM}H2700V-60Z`)}${[[930, 60, 14], [560, 80, 12], [900, 372, 13], [1080, 300, 16], [1180, 120, 12], [560, 380, 10], [1130, 390, 12]].map(([x, y, r]) => o("cyto2", x, y, r)).join("")}${l("mem", 20, RIM)}${l("mem2", 7, RIM)}
<rect x="322" y="-80" width="112" height="800" fill="${v("blood")}"/>${l("bloodd", 11, "M322-80V720M434-80V720")}${[[350, 142, 40], [352, 262, 60], [406, 394, 20], [352, 470, -50], [398, 570, 40]].map((a) => disc(...a)).join("")}
${FIBER}${g("translate(722 222)", `${k("e-lit", `<rect x="-188" y="-98" width="376" height="196" rx="98" fill="none" stroke="${v("glow")}" stroke-width="14"/>`)}${MITO}`)}
${g("translate(0 0)", k("e-sugs", `${g("translate(376 330)", `${LINKS}${sugar("x-")}`)}${g("translate(392 86)", `${LINKS}${sugar("x-")}`)}`))}${k("e-sug", `${k("e-tie2", LINKS)}${sugar("e-b")}`)}
${k("e-oxy", `${oxygen(0, 0, 14)}${oxygen(3, 38, -18)}${oxygen(-3, -38, -8)}`)}
${k("e-left", `${k("e-wat", `${water(536, 336, 12)}${water(530, 396, -14)}`)}${k("e-co2", `${co2(566, 72, 14)}${co2(530, 122, -12)}`)}`)}
${[[590, 344], [690, 356], [792, 344]].map(([x, y], i) => atp(x, y, i + 1)).join("")}
${k("e-tags", `${k("e-g2", tag(378, 34, 2))}${k("e-g3", tag(722, 108, 3))}${k("e-g4", tag(654, 344, 4))}`)}`);

/* ---------- The names, where there is room ---------- */
const name = (c, t, x, y, a, d, tx, ty) => k(c, `${say(x, y, t, a)}${l("ink", 3, d, ' opacity=".6"')}${o("ink", tx, ty, 6)}`);
const KEY = [["Sugar", (y) => g(`translate(58 ${y}) scale(.72)`, `${LINKS}${sugar("x-")}`)], ["Oxygen", (y) => g("scale(1)", oxygen(58, y))], ["Carbon dioxide", (y) => g(`translate(58 ${y}) scale(.8)`, co2(0, 0))], ["Water", (y) => water(58, y - 4)]];
const key = (y0) => `<rect x="24" y="${y0 - 30}" width="268" height="172" rx="18" fill="${v("paper")}" opacity=".92"/>${KEY.map(([t, d], i) => `${d(y0 + i * 38)}${say(94, y0 + 8 + i * 38, t, "start", 23)}`).join("")}`;
const plate = (x, y, w, s) => `<rect x="${x}" y="${y}" width="${w}" height="42" rx="21" fill="${v("paper")}" opacity=".92"/>${s}`;
const NAMES = k("e-names", `${k("e-nl", `${key(70)}${plate(24, 254, 240, "")}${name("e-n1", "Chloroplast", 48, 284, "start", "M264 276L402 258", 402, 258)}${plate(958, 330, 262, "")}${name("e-n2", "Vacuole", 984, 360, "start", "M958 352L820 352", 820, 352)}${plate(958, 432, 262, "")}${name("e-n3", "Mitochondrion", 984, 462, "start", "M958 454L640 462", 640, 462)}`)}
${k("e-nb", `${key(70)}${plate(24, 412, 226, "")}${name("e-n4", "Blood vessel", 48, 442, "start", "M250 434L340 420", 340, 420)}${k("e-n5", `${plate(980, 176, 254, "")}${name("e-n0", "Mitochondrion", 1006, 206, "start", "M980 198L884 214", 884, 214)}`)}${k("e-n6", `${plate(980, 284, 120, "")}${name("e-n9", "ATP", 1006, 314, "start", "M980 302L858 232", 858, 232)}`)}${k("e-n8", `${plate(980, 340, 120, "")}${name("e-m9", "ATP", 1006, 370, "start", "M980 364L872 379", 872, 379)}`)}${plate(980, 394, 254, "")}${name("e-n7", "Muscle threads", 1006, 424, "start", "M980 420L894 476", 894, 476)}`)}`);

export const svg = `<svg class="e-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${BODY}${FOOD}${LEAF}${PLANT}${k("e-scale", say(930, 614, "Not to scale", "end", 21))}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".e-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
/* Where each thing is, step by step. */
const SUG = { 1: [388, 214], 2: [566, 78], 3: [566, 78], 4: [676, 92], 5: [604, 222] };
const IN = [[150, -150], [112, -162], [62, -150]].map(([x, y]) => [x, y, 90, 0.8]);
const ATP = { 1: IN, 2: IN, 3: [[0, 36], [0, 36], [0, 36]], 4: [[90, 114, -90], [38, 102, -90], [-16, 114, -90]], 6: [[4, 4], [6, 0], [14, 4]] };
ATP[5] = ATP[4];
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.e-shine,.e-leaf,.e-food,.e-body,.e-day,.e-want,.e-gco2,.e-gwat,.e-made,.e-goxy,.e-uoxy,.e-uco2,.e-g1,.e-g3,.e-g4,.e-lit,.e-sug,.e-oxy,.e-left,.e-atp,.e-third,.e-nl,.e-nb,.e-n5,.e-n6,.e-n8,.e-scale){opacity:0}
.e-plant{transform-origin:560px 330px}${on("view", ["leaf", "food", "body"], ".e-plant", "opacity:0;transform:scale(2.4)")}${on("sun", [1], ":is(.e-shine,.e-day)", "opacity:1")}
.e-leaf,.e-body{transform:scale(.82);transform-origin:630px 318px}${on("view", ["leaf"], ":is(.e-leaf,.e-nl,.e-scale)", "opacity:1;transform:none")}${on("view", ["food"], ".e-food", "opacity:1")}${on("view", ["body"], ":is(.e-body,.e-nb,.e-scale)", "opacity:1;transform:none")}
${on("green", [1], ".e-g1", "opacity:1")}${on("make", [1, 2, 3], ".e-want", "opacity:1")}.e-gco2{transform:translate(-160px,-60px)}${on("make", [2, 3], ".e-gco2", "opacity:1;transform:none")}${on("make", [4], ".e-gco2", "transform:none")}${on("make", [3], ".e-gwat", "opacity:1;transform:none")}${on("make", [4], ".e-gwat", "transform:none")}.e-gwat{transform:translate(20px,180px)}.e-made{transform:scale(.3)}${on("make", [4], ".e-made", "opacity:1;transform:none")}.e-goxy{transform:translate(90px,90px)}${on("gas", [1], ".e-goxy", "opacity:1;transform:none")}
${on("use", [1], ".e-made", "transform:translate(-26px,120px)")}${on("use", [2], ".e-made", "transform:translate(-68px,218px) scale(.54)")}${on("use", [1, 2], ".e-tie", "opacity:0")}${on("use", [1], ".e-lh1", "transform:translate(16px,0)")}${on("use", [1], ".e-lh2", "transform:translate(-16px,0)")}${on("use", [2], ".e-lh1", "transform:translate(-4px,-32px)")}${on("use", [2], ".e-lh2", "transform:translate(4px,32px)")}.e-uoxy{transform:translate(-70px,-90px)}${on("use", [2], ".e-uoxy", "opacity:1;transform:none")}.e-uco2{transform:translate(80px,-40px)}${on("use", [2], ".e-uco2", "opacity:1;transform:none")}
.e-sug{transform:translate(388px,120px)}${Object.entries(SUG).map(([n, [x, y]]) => on("sug", [n], ".e-sug", `opacity:1;transform:translate(${x}px,${y}px)${n === "5" ? " scale(.76)" : ""}`)).join("")}${on("sug", [3, 4, 5], ".e-tie2", "opacity:0")}${on("sug", [3], ".e-bh1", "transform:translate(14px,0)")}${on("sug", [3], ".e-bh2", "transform:translate(-14px,0)")}${on("sug", [4], ".e-bh1", "transform:translate(26px,0)")}${on("sug", [4], ".e-bh2", "transform:translate(-26px,0)")}${on("sug", [5], ".e-bh1", "transform:translate(-5px,-32px)")}${on("sug", [5], ".e-bh2", "transform:translate(5px,32px)")}
.e-oxy{transform:translate(400px,190px)}${on("oxy", [1], ".e-oxy", "opacity:1;transform:translate(530px,362px)")}${on("oxy", [2], ".e-oxy", "opacity:1;transform:translate(678px,222px) scale(.8)")}
${on("mit", [1], ":is(.e-lit,.e-g3,.e-n5)", "opacity:1")}
${on("atp", [1, 2, 3, 4, 5, 6], ".e-atp", "opacity:1")}${on("atp", [2, 3, 4], ".e-third", "opacity:1;transform:none")}.e-third{transform:translate(26px,-10px)}${on("atp", [2, 3], ".e-g4", "opacity:1")}${Object.entries(ATP).map(([n, to]) => to.map(([x, y, a = 0, z = 1], i) => on("atp", [n], `.e-a${i + 1}`, `transform:translate(${x}px,${y}px) rotate(${a}deg) scale(${z})`)).join("")).join("")}${on("atp", [5], ".e-third", "opacity:1;transform:translate(10px,24px)")}${on("atp", [6], ".e-third", "opacity:1;transform:translate(-6px,74px)")}${on("atp", [2], ".e-g4", "transform:translate(152px,-236px)")}${on("atp", [2], ".e-n6", "opacity:1")}${on("atp", [3], ".e-n8", "opacity:1")}
${on("out", [1, 2, 3], ".e-left", "opacity:1")}.e-co2{transform:translate(90px,90px)}.e-wat{transform:translate(60px,-60px)}${on("out", [1, 2, 3], ":is(.e-co2,.e-wat)", "transform:none")}${on("out", [2], ".e-co2", "transform:translate(-168px,88px)")}${on("out", [3], ".e-co2", "transform:translate(-168px,-300px);opacity:0")}
${on("pull", [1], ".e-band", "transform:scaleX(.84)")}${on("pull", [1], ".e-z1", "transform:translateX(28px)")}${on("pull", [1], ".e-z2", "transform:translateX(-28px)")}${on("pull", [1], ".e-z3", "transform:translateX(-56px)")}${on("pull", [1], ".e-z4", "transform:translateX(-84px)")}
${S}${at("box", "cover")} :is(.e-g1,.e-tags){opacity:0}${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .e-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "how-cells-get-energy", title: "How cells get energy", after: "", ages: "Age 14 and up", grain: "line",
  about: "How the energy of sunlight comes to the work of a cell, by way of sugar.",
  start: { set: { view: "plant", sun: 0, make: 0, gas: 0, green: 0, sug: 0, oxy: 0, mit: 0, atp: 0, out: 0, pull: 0, use: 0 }, look: "A young bean plant with five broad leaves stands in a field. The soil is cut away, and its roots show among drops of water. The sun is at the upper left. A living cell is always at work, and its work needs energy." },
  pages: [
    { lines: ["Sunlight gives plants the energy to build sugar out of carbon dioxide and water."], beats: [
      b(0, 0, { sun: 1 }, "The sun's rays fall on the leaves.", "", "turn"),
      b(0, 4, { view: "leaf" }, "The view goes into one cell of a leaf. A large green part of it is bright with light.", "", "pop", 2),
      b(0, 7, { make: 1 }, "In the green part a dotted ring marks where the sugar will be.", "", "pop", 3),
      b(0, 11, { make: 2 }, "Carbon dioxide comes in from the air: one gray bead between two blue.", "", "pop", 4),
      b(0, 12, { make: 3 }, "Water comes up from the roots: a blue bead with two small white ones.", "", "pop", 5),
      b(0, 13, { make: 4 }, "The sugar is built: a ring of six gold beads, one for each carbon in it. The rest of the sugar is left out.", "One cell of a leaf, with a wall around it. In its large green part, bright with light, is a sugar, drawn as a ring of six gold beads, which are its carbons.", "bright")] },
    { lines: ["This is photosynthesis, and it gives off oxygen."], beats: [
      b(0, 2, { green: 1 }, "The green part is part 1, a chloroplast. Photosynthesis takes place there.", "", "pop", 2),
      b(0, 7, { gas: 1 }, "Oxygen leaves the cell in pairs of blue beads.", "The leaf cell with its chloroplast, part 1, and a sugar in it. Three pairs of blue beads, which are oxygen, are at the edge of the cell.", "pop", 5)] },
    { lines: ["Our sugar comes from food, and the blood takes it to our cells."], beats: [
      b(0, 4, { view: "food" }, "A slice of bread and an apple are on a plate. A lens over the bread shows sugars joined in a chain. The body breaks the chain into single sugars.", "", "turn"),
      b(0, 7, { view: "body", sug: 1 }, "Inside the body, sugars travel in a blood vessel, part 2, among the red blood cells.", "", "low"),
      b(0, 12, { sug: 2 }, "One of them crosses into a muscle cell beside it.", "A blood vessel, part 2, runs down the left. Beside it is part of a muscle cell. One sugar has crossed into the cell, above a long part with folds inside it, a mitochondrion.", "pop", 3)] },
    { lines: ["Cells break sugar down in many steps, and the last of them need oxygen."], beats: [
      b(0, 3, { sug: 3 }, "The ring of six comes apart in two halves of three.", "", "pop", 1),
      b(0, 7, { sug: 4 }, "Many steps are left out here. The halves are close to the mitochondrion now.", "", "pop", 3),
      b(0, 13, { oxy: 1 }, "Oxygen crosses from the blood into the cell.", "In the muscle cell the sugar is in two halves of three beads. Three pairs of blue beads, which are oxygen, have come in from the blood.", "pop", 5)] },
    { lines: ["Those last steps take place in the mitochondria, after the sugar is split."], beats: [
      b(0, 7, { mit: 1, sug: 5 }, "Part 3, one of the mitochondria, lights up, and the two halves are inside it.", "", "low"),
      b(0, 12, { oxy: 2 }, "The oxygen is inside too.", "Part 3, one of the mitochondria, is lit. Inside it, among the folds, are the two halves of the sugar and the oxygen.", "pop", 4)] },
    { lines: ["ATP, a small molecule, stores part of the energy that this sets free."], beats: [
      b(0, 0, { atp: 1 }, "Three small green molecules go into the mitochondrion, each with a tail of two orange beads.", "", "pop", 1),
      b(0, 4, { atp: 2, sug: 0, oxy: 0 }, "Inside, a third bead is joined to each tail. Now they are ATP, part 4.", "", "pop", 4),
      b(0, 12, { atp: 3 }, "The ATP comes out into the cell.", "The sugar is used up. Three molecules of ATP, part 4, each a green shape with a tail of three orange beads, are on their way from the mitochondrion.", "bright")] },
    { lines: ["Carbon dioxide and water are left over, and we breathe out the carbon dioxide."], beats: [
      b(0, 3, { out: 1 }, "Out of the mitochondrion come carbon dioxide, above it, and water, below.", "", "pop", 2),
      b(0, 9, { out: 2 }, "The carbon dioxide crosses into the blood.", "", "low"),
      b(0, 13, { out: 3 }, "The blood takes it away to the lungs.", "The carbon dioxide has gone with the blood, to be breathed out. The water is still in the muscle cell, near the three molecules of ATP.", "low")] },
    { lines: ["ATP gives up its energy where it is needed, as in a muscle."], beats: [
      b(0, 2, { atp: 4 }, "The ATP comes to a band of long threads, thick and thin, which the muscle cell pulls with.", "", "pop", 2),
      b(0, 8, { atp: 5 }, "The last bead comes off each tail.", "", "pop", 5),
      b(0, 12, { atp: 6, pull: 1 }, "The thin threads slide in between the thick ones, and the zigzag lines draw closer. That is how a muscle shortens. The green molecules go back, and a bead will be joined to each again.", "In the muscle cell the thin threads have slid in between the thick ones, and the zigzag lines are closer together. Three orange beads have come off the ATP. The green molecules, with two beads each, are back beside the mitochondrion.", "bright")] },
    { lines: ["Plants break their own sugar down this way too, with oxygen."], beats: [
      b(0, 0, { view: "leaf", green: 0 }, "The view is of the leaf cell again, with the sugar that it made.", "", "turn"),
      b(0, 5, { use: 1, gas: 0 }, "The sugar leaves the chloroplast and comes apart in two halves.", "", "pop", 2),
      b(0, 10, { use: 2 }, "The halves and some oxygen are in a mitochondrion of the leaf's own, and carbon dioxide comes out.", "The leaf cell has a chloroplast above and a mitochondrion below. The chloroplast built the sugar, and the mitochondrion is breaking it down with oxygen. Carbon dioxide is leaving it.", "bright")] },
  ],
  cover: { view: "body", sun: 1, make: 0, gas: 0, green: 0, sug: 2, oxy: 0, mit: 1, atp: 3, out: 0, pull: 0, use: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
