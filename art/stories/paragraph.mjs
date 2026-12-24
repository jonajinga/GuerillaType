/* The paragraph: a unit in which some lines are sentences mended (plans/stories-and-courses.md, C4).

   A small country station, an old steam train, a badger who runs it, and some sheep off on a trip. Two
   speeches are two typed lines on one page of the unit, and going on to the next line is the break. A
   large page stands for the page of a book, and its gray bars stand for sentences.

   The state, on the root:
     data-view    station, pack, page, steam, car, end
     data-pack    0, 1        the train packs the lunch; the sheep pack it
     data-page    0 to 3      two paragraphs; two speakers in one; the first ends; the second begins
     data-steam   0 to 2      a cloud that shakes; an old train; what creaks and rattles stands out
     data-car     0, 1        a sheep sneezes in front; the badger stands in the aisle
     data-end     0, 1        the sheep wave; the badger waves back
     data-names   off         the check takes the names away

   The steam is white and never black. The sneeze is small, and nobody turns to look. Nobody runs for the
   train, and nobody is left behind. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--j-${n})`;
const LIGHT = { sky: "#BFE1EC", skyl: "#E6F4F0", cloud: "#FFFFFF", sun: "#FFEFB8", hill: "#A9CB8C", hilld: "#8DB56E", field: "#D9CF8A", plat: "#D8C3A2", platd: "#BFA680", platl: "#EADBC0", edge: "#F6F0E0", rail: "#6E7688", tie: "#8A6244", ballast: "#B9AE9C", ink: "#26304E", paper: "#FFFDF6", paperd: "#E6DCC4", bar: "#A9AFBB", white: "#FFFFFF",
  wall: "#E9B96A", walld: "#CB9A4B", roof: "#A8483A", roofd: "#83352B", trim: "#FFF6E2", glass: "#9ACBDD", door: "#3F6F62",
  boil: "#2F7F78", boild: "#1F5C57", boill: "#4FA098", red: "#D0493A", redd: "#9F3329", iron: "#3E4358", irond: "#2A2E40", ironl: "#6A7088", brass: "#F0B63C", brassd: "#C48A1E", patch: "#B98A5A", patchd: "#8C6238", steam: "#FFFFFF", steamd: "#DCE8EE", car: "#C4573F", card: "#97402D", carin: "#F2DFB8", carind: "#DDC493", seat: "#4F7FA8", seatd: "#375F82",
  wool: "#FFFBF0", woold: "#DED5C2", face: "#4A4046", faced: "#352C32", ear: "#5E5159", bg: "#8C919E", bgd: "#686D7B", bgl: "#ADB2BD", mask: "#2E3040", muz: "#FFFDF6", vest: "#A8483A", vestd: "#7F3429", cap: "#2F4F86", capd: "#213A66", h1: "#E0607E", h2: "#4F9A5C", h3: "#F0A93A", bask: "#C08A4E", baskd: "#946433", bread: "#EBC27A", green: "#6FA550", hank: "#8FC1DE" };
const DARK = { sky: "#22315C", skyl: "#31467A", cloud: "#43568F", sun: "#F6E7BC", hill: "#2F5A56", hilld: "#264A48", field: "#3B5A5E", plat: "#6E6152", platd: "#564B3F", platl: "#87796A", edge: "#A79E90", rail: "#8A93A8", tie: "#4E3B2C", ballast: "#4A4A55", ink: "#EDEFF7", paper: "#1C2540", paperd: "#36426B", bar: "#7E89A8", white: "#E9EEF6",
  wall: "#9C7A45", walld: "#7C5F34", roof: "#79382F", roofd: "#5B2A24", trim: "#C9C2B2", glass: "#F6D98A", door: "#2F5449",
  boil: "#2F7A74", boild: "#205652", boill: "#4C968F", red: "#C04536", redd: "#8F2F27", iron: "#4A5068", irond: "#30354A", ironl: "#737A92", brass: "#E3AB38", brassd: "#B07C1C", patch: "#A27A50", patchd: "#7A5733", steam: "#C9D6E6", steamd: "#A3B4CB", car: "#A84A37", card: "#7D3627", carin: "#8C7B5E", carind: "#75664D", seat: "#42709A", seatd: "#2E5273",
  wool: "#E2E0DC", woold: "#B4B1B0", face: "#332C36", faced: "#241F28", ear: "#463C47", bg: "#8A90A0", bgd: "#636878", bgl: "#A9AFBD", mask: "#1C1E2C", muz: "#E9EAEE", vest: "#9A4236", vestd: "#702F27", cap: "#46699F", capd: "#314D7A", h1: "#D65A78", h2: "#58A266", h3: "#E0A03A", bask: "#A8784A", baskd: "#7E5732", bread: "#D8B06A", green: "#6A9C4E", hank: "#83B2CE" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--j-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const FY = 572, TY = 486;

/* ---------- The country and the station ---------- */
const LAND = `${p("sky", "M-1500-900H2700V460H-1500Z")}${p("skyl", "M-1500 220H2700V420H-1500Z", ' opacity=".7"')}${o("sun", 846, 96, 60, ' opacity=".4"')}${o("sun", 846, 96, 38)}${p("cloud", "M470 116C476 92 504 88 518 100C532 74 574 78 582 104C604 98 620 114 614 130H476C464 130 464 120 470 116Z", ' opacity=".9"')}${p("cloud", "M1080 170C1084 152 1106 148 1118 158C1130 138 1162 142 1168 162C1186 158 1198 170 1194 182H1084C1074 182 1074 174 1080 170Z", ' opacity=".85"')}
${p("hill", "M-1500 360C-500 260 100 330 420 300S900 250 1240 310S2200 280 2700 320V500H-1500Z")}${p("hilld", "M-1500 400C-200 340 300 380 700 350S1500 350 2700 380V500H-1500Z")}${p("field", "M-1500 430C-100 414 500 424 1000 410S2100 420 2700 412V520H-1500Z")}`;
const HOUSE = `${rect("walld", -70, 206, 300, 250)}${rect("wall", -70, 206, 250, 250)}${p("roofd", "M-100 214L-60 118H214L262 214Z")}${p("roof", "M-100 206L-60 118H176L214 206Z")}${rect("trim", -100, 204, 362, 14, 4)}${rect("door", 118, 306, 74, 150, 4)}${rect("trim", -34, 290, 104, 86, 4)}${rect("glass", -26, 298, 88, 70)}${l("trim", 6, "M18 298V368M-26 333H62")}${o("trim", 24, 164, 34)}${o("ink", 24, 164, 29)}${o("paper", 24, 164, 25)}${l("ink", 4, "M24 164V146M24 164L36 170")}`;
const BENCH = g("translate(1090 540)", `${rect("baskd", -96, -64, 200, 14, 4)}${rect("bask", -96, -88, 200, 14, 4)}${rect("bask", -96, -40, 200, 16, 4)}${rect("iron", -80, -90, 10, 92, 3)}${rect("iron", 78, -90, 10, 92, 3)}`);
const TRACK = `${p("ballast", "M-1500 478H2700V530H-1500Z")}${list(46, (i) => rect("tie", -400 + i * 46, 486, 28, 12, 2))}${rect("rail", -1500, 480, 4200, 9)}`;
const PLAT = `${p("edge", "M-1500 508H2700V522H-1500Z")}${p("plat", "M-1500 520H2700V1700H-1500Z")}${p("platl", "M-1500 520H2700V530H-1500Z")}${l("platd", 3, `${list(26, (i) => `M${-420 + i * 86} 532L${-500 + i * 92} 660`)}M-1500 590H2700`, ' opacity=".6"')}`;

/* ---------- The old train: its wheels at nought, its front to the left ---------- */
const WHEEL = (x, r) => `${o("irond", x, -r, r)}${o("ironl", x, -r, r - 6)}${o("red", x, -r, r - 9)}${l("ironl", 4, list(4, (i) => { const a = (i * Math.PI) / 4, q = r - 10; return `M${r1(x - q * Math.cos(a))} ${r1(-r - q * Math.sin(a))}L${r1(x + q * Math.cos(a))} ${r1(-r + q * Math.sin(a))}`; }))}${o("brass", x, -r, 6)}`;
const PUFF = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${p("steamd", "M-60 20C-78 0-56-30-32-24C-22-56 28-54 34-24C62-30 80 2 58 22C44 40-44 40-60 20Z")}${p("steam", "M-58 14C-70-4-50-28-30-22C-20-52 22-50 28-22C52-26 62 0 46 14C30 28-44 28-58 14Z")}`);
const ENGINE = `${rect("irond", -196, -58, 420, 18, 4)}${p("redd", "M-196-54H-236L-256-8H-196Z")}${l("red", 6, "M-204-50L-216-12M-218-50L-236-12")}
${rect("boild", -186, -156, 270, 104, 34)}${rect("boil", -186, -156, 262, 88, 34)}${rect("boill", -170, -148, 230, 14, 7, ' opacity=".8"')}${rect("brassd", -118, -157, 10, 106)}${rect("brass", -118, -157, 6, 106)}${rect("brassd", 6, -157, 10, 106)}${rect("brass", 6, -157, 6, 106)}
${o("irond", -178, -104, 44)}${o("iron", -182, -104, 40)}
${p("irond", "M-164-150H-124L-118-218H-170Z")}${p("iron", "M-164-150H-136L-134-218H-170Z")}${rect("redd", -180, -230, 72, 16, 5)}${rect("red", -180, -230, 60, 16, 5)}
${p("brassd", "M-72-154C-72-192-28-192-28-154Z")}${p("brass", "M-72-154C-72-188-40-190-40-154Z")}
${rect("redd", 84, -238, 140, 186, 6)}${rect("red", 84, -238, 124, 186, 6)}${rect("irond", 68, -252, 172, 18, 6)}${rect("trim", 104, -216, 90, 74, 6)}${rect("glass", 111, -209, 76, 60, 3)}
${WHEEL(-148, 24)}${WHEEL(-92, 24)}${WHEEL(-10, 40)}${WHEEL(82, 40)}${WHEEL(174, 40)}${rect("ironl", -20, -46, 208, 10, 5)}${o("irond", -10, -41, 7)}${o("irond", 174, -41, 7)}`;
const LAMP = `${rect("brassd", -200, -178, 28, 32, 5)}${o("sun", -192, -162, 11)}`;
const PATCHES = `${g("translate(-60 -100) rotate(-8)", `${rect("patchd", -30, -24, 62, 50, 5)}${rect("patch", -28, -22, 56, 44, 5)}${[[-20, -14], [20, -14], [-20, 14], [20, 14]].map(([x, y]) => o("patchd", x, y, 3.4)).join("")}`)}${g("translate(40 -122) rotate(9)", `${rect("patchd", -22, -18, 44, 38, 4)}${rect("patch", -20, -16, 38, 32, 4)}${[[-13, -9], [12, -9], [-13, 9], [12, 9]].map(([x, y]) => o("patchd", x, y, 3)).join("")}`)}${l("patchd", 5, "M106-92L134-84M120-104L118-70")}`;
const SHAKES = (c, w) => l(c, w, "M-262-150q-14 14 0 28t0 28M-282-140q-12 12 0 24t0 24M250-160q14 14 0 28t0 28M270-150q12 12 0 24t0 24M-120-256q12-12 24 0t24 0M20-196q12-12 24 0t24 0");
const RATD = "M-14-92q9-10 18 0t18 0M78-92q9-10 18 0t18 0M-156-62q8-9 16 0t16 0M168-92q9-10 18 0t18 0M216-140q10 9 0 18t0 18M232-134q10 9 0 18t0 18M88-124q9-10 18 0t18 0";
const RATTLE = `${l("paper", 13, RATD)}${l("ink", 6, RATD)}`;

/* ---------- The sheep and the badger: their feet at nought ---------- */
const WOOL = (c, dx = 0) => [[-34, -92, 26], [0, -104, 30], [34, -92, 26], [-46, -62, 27], [46, -62, 27], [-34, -36, 26], [34, -36, 26], [0, -28, 28], [0, -64, 42]].map(([x, y, r]) => o(c, x + dx, y + dx, r)).join("");
const SHEAD = (extra = "") => `${el("ear", -36, -2, 17, 9, ' transform="rotate(-16 -36 -2)"')}${el("ear", 36, -2, 17, 9, ' transform="rotate(16 36 -2)"')}${p("faced", "M-26-14C-28-36 28-36 26-14C27 14 16 32 0 32S-27 14-26-14Z")}${p("face", "M-26-14C-28-36 18-36 18-14C18 12 8 30-4 32C-18 30-27 12-26-14Z")}${[[-18, -30, 14], [0, -36, 16], [18, -30, 14]].map(([x, y, r]) => o("wool", x, y, r)).join("")}${extra || `${o("white", -10, -8, 6.6)}${o("white", 10, -8, 6.6)}${o("ink0", -9, -7, 3.5)}${o("ink0", 11, -7, 3.5)}`}${l("woold", 3, "M-7 18C-4 22 4 22 7 18")}`;
const SHAT = (c) => g("translate(0 -44)", `${el("ink0", 0, 5, 42, 9, ' opacity=".18"')}${el(c, 0, 2, 42, 9)}${p(c, "M-24 0C-26-32 26-32 24 0Z")}${p("white", "M-24-8C-10-3 10-3 24-8V0C10 5-10 5-24 0Z", ' opacity=".85"')}`);
const SHEEP = (c, i) => `${el("platd", 0, 0, 56, 8, ' opacity=".8"')}${rect("faced", -28, -30, 14, 30, 5)}${rect("faced", 14, -30, 14, 30, 5)}${WOOL("woold", 3)}${WOOL("wool")}${joint(40, -66, `j-hoof j-hoof${i}`, `${rect("face", -7, 0, 14, 40, 7)}`)}${g("translate(0 -112)", `${SHEAD()}${k("j-hats", SHAT(c))}`)}`;
const BHEAD = `${o("bgd", -34, -34, 13)}${o("bgd", 34, -34, 13)}${o("muz", -34, -34, 6)}${o("muz", 34, -34, 6)}${p("muz", "M-46-8C-48-52 48-52 46-8C44 22 16 40 0 42C-16 40-44 22-46-8Z")}${p("mask", "M-32-34C-20-44-10-42-10-30L-8 16C-16 24-30 12-34-4C-38-16-38-28-32-34Z")}${p("mask", "M32-34C20-44 10-42 10-30L8 16C16 24 30 12 34-4C38-16 38-28 32-34Z")}${p("nose", "M-10 26C-10 18 10 18 10 26C10 33 4 36 0 36S-10 33-10 26Z")}${o("white", -21, -8, 6)}${o("white", 21, -8, 6)}${o("ink0", -20, -7, 3.6)}${o("ink0", 22, -7, 3.6)}${l("nose", 3, "M-8 40C-4 45 4 45 8 40")}${p("capd", "M-44-38C-46-70 46-70 44-38C20-30-20-30-44-38Z")}${p("cap", "M-44-38C-46-70 30-70 28-38C10-32-24-32-44-38Z")}${p("ink0", "M-34-36C-16-28 16-28 34-36L30-26C14-20-14-20-30-26Z")}${o("brass", 0, -50, 7)}`;
const BARM = `${p("bgd", "M-12-2C-12-15 12-15 12-2L9 56C8 70-8 70-9 56Z")}${p("bg", "M-12-2C-12-14 3-14 3-2L1 56C0 66-8 66-9 56Z")}`;
const BADGER = `${el("platd", 0, 0, 58, 8, ' opacity=".8"')}${el("bgd", -20, -6, 22, 10)}${el("bgd", 20, -6, 22, 10)}${p("bgd", "M-46-12C-60-74-46-140-28-148H28C46-140 60-74 46-12C26 0-26 0-46-12Z")}${p("bg", "M-46-12C-60-74-46-140-28-148H12C30-130 38-74 22-8C4-1-30-2-46-12Z")}${p("vestd", "M-44-130C-24-150 24-150 44-130C54-96 54-62 48-34C28-24-28-24-48-34C-54-62-54-96-44-130Z")}${p("vest", "M-44-130C-24-150 6-148 16-142C32-110 34-60 26-30C4-24-30-26-48-34C-54-62-54-96-44-130Z")}${p("muz", "M-14-144L0-112L14-144Z")}${[-96, -74, -52].map((y) => o("brass", 0, y, 4)).join("")}${joint(-42, -124, "j-bla", BARM)}${joint(42, -124, "j-bra", BARM)}${g("translate(0 -186)", BHEAD)}`;

/* ---------- The lunch ---------- */
const BASKET = `${p("baskd", "M-46-44H46L38 0H-38Z")}${p("bask", "M-46-44H30L24 0H-38Z")}${l("baskd", 3, "M-42-30H42M-40-16H40M-20-44L-16 0M4-44L3 0M26-44L20 0", ' opacity=".7"')}${l("baskd", 7, "M-36-44C-34-88 34-88 36-44")}`;
const LUNCH = `${g("translate(-14 -48) rotate(-12)", `${rect("bread", -20, -10, 40, 9, 4)}${rect("green", -21, -2, 42, 5, 2)}${rect("bread", -20, 3, 40, 9, 4)}`)}${o("red", 22, -52, 12)}`;
const BAG = (c) => `${p("baskd", "M-34-40H34L38 0H-38Z")}${p(c, "M-34-40H22L26 0H-38Z")}${l("baskd", 6, "M-16-40C-16-60 16-60 16-40")}`;
const PACK = k("j-packv", `${k("j-pk0", `${joint(782, TY, "j-toy", `${g("scale(.62)", `${ENGINE}${LAMP}`)}${g("translate(-112 -64)", `${o("white", -12, -8, 9)}${o("white", 11, -8, 9)}${o("ink0", -14, -7, 4.6)}${o("ink0", 9, -7, 4.6)}${l("white", 4, "M-12 10C-6 17 6 17 11 10")}`)}`)}${l("iron", 13, "M716 430C680 440 668 470 680 500M746 440C740 470 726 488 712 502")}${o("ironl", 680, 502, 10)}${o("ironl", 712, 504, 10)}`)}${k("j-pk1", `${joint(782, TY, "j-toy", g("scale(.62)", `${ENGINE}${LAMP}`))}`)}`);
const HAT = (c, x, y) => g(`translate(${x} ${y}) scale(.7)`, SHAT(c).replace("translate(0 -44)", "translate(0 0)"));
const PACKF = k("j-packv", `${g("translate(432 604)", `${HAT("h3", -4, -42)}${HAT("h1", 6, -56)}${BAG("h2")}`)}${k("j-pk0", g("translate(690 580)", `${LUNCH}${BASKET}`))}${k("j-pk1", g("translate(570 606)", `${LUNCH}${BASKET}`))}`);
const BAGS = k("j-bags", `${g("translate(466 606) scale(.8)", BAG("h1"))}${g("translate(586 612) scale(.8)", BAG("h2"))}${g("translate(706 606) scale(.8)", BAG("h3"))}`);

/* ---------- The large page ---------- */
const BAR = (x, y, w) => rect("bar", x, y, w, 15, 7);
const LEFT = 508, WID = 244;
const PAGE = k("j-pagev", `${l("baskd", 12, "M520 150L470 566M740 150L790 566")}${rect("paperd", 480, 60, 308, 416, 10)}${rect("paper", 474, 54, 306, 414, 10)}
${BAR(LEFT + 34, 92, WID - 34)}${BAR(LEFT, 122, WID)}${BAR(LEFT, 152, WID - 70)}
${k("j-lower", `${k("j-full", BAR(LEFT, 182, WID))}${k("j-inset", BAR(LEFT + 34, 182, WID - 34))}${BAR(LEFT, 212, WID)}${BAR(LEFT, 242, WID)}${BAR(LEFT, 272, WID - 100)}`)}
${k("j-tag1", g("translate(446 128) scale(.86)", SHEAD()))}${k("j-tag2", g("translate(446 292) scale(.74)", BHEAD))}`);

/* ---------- The car, cut open ---------- */
const SEATED = (x, c) => g(`translate(${x} 452)`, `${rect("seatd", -52, -112, 104, 128, 16)}${rect("seat", -52, -112, 94, 128, 16)}${WOOL("woold", 3)}${WOOL("wool")}${g("translate(0 -112)", `${SHEAD()}${SHAT(c)}`)}${rect("seatd", -58, -16, 116, 34, 10)}${rect("seat", -58, -16, 104, 26, 10)}`);
const SHUTEYES = l("white", 3.6, "M-15-9L-5-6M15-9L5-6");
const CAR = k("j-carv", `${rect("card", 236, 40, 788, 470, 26)}${rect("car", 236, 40, 776, 462, 26)}${rect("carind", 262, 76, 736, 416, 10)}${rect("carin", 262, 76, 722, 408, 10)}${[340, 500, 660, 820].map((x) => `${rect("trim", x - 58, 122, 128, 104, 10)}${rect("glass", x - 50, 130, 112, 88, 6)}${p("hill", `M${x - 50} 196C${x - 20} 176 ${x + 20} 190 ${x + 62} 178V212Q${x + 62} 218 ${x + 56} 218H${x - 44}Q${x - 50} 218 ${x - 50} 212Z`)}`).join("")}${rect("ironl", 262, 92, 736, 8, 4)}
${rect("carind", 262, 466, 736, 30)}${SEATED(396, "h1")}${SEATED(530, "h2")}${k("j-cs1", SEATED(664, "h3"))}${k("j-cs0", SEATED(664, "h2"))}${SEATED(798, "h1")}${SEATED(930, "h3")}
${WHEEL(330, 0.1).slice(0, 0)}${[330, 430, 830, 930].map((x) => g(`translate(${x} 556)`, WHEEL(0, 28))).join("")}
${k("j-sneeze", g("translate(560 606) scale(1.75)", `${rect("seatd", -62, -128, 124, 132, 18)}${WOOL("woold", 3)}${WOOL("wool")}${g("translate(0 -112)", `${SHEAD(SHUTEYES)}${SHAT("h3")}`)}${p("hank", "M-26-104C-14-112 14-112 26-104L30-76C14-66-14-66-30-76Z")}${l("white", 3, "M-18-98L-14-76M0-101V-74M18-98L14-76", ' opacity=".7"')}${rect("face", -34, -92, 14, 34, 7)}${rect("face", 20, -92, 14, 34, 7)}`))}${k("j-choo", l("ink", 6, "M462 380L438 368M452 410H424M662 380L686 368M672 410H700"))}
${k("j-stand", `${l("baskd", 7, "M674 100V236")}<circle cx="674" cy="250" r="15" fill="none" stroke="${v("baskd")}" stroke-width="7"/>${g("translate(604 494) scale(1.24)", k("j-hold", BADGER))}`)}`);

/* ---------- The steam ---------- */
const CLOUD = k("j-cloudv", `${[[470, 420, 1.7], [620, 440, 2], [780, 420, 1.8], [540, 340, 1.7], [700, 330, 1.9], [620, 260, 1.5], [420, 460, 1.2], [860, 456, 1.2]].map((a) => PUFF(...a)).join("")}${g("translate(640 470)", SHAKES("ink", 7))}`);
const SMOKE = k("j-smoke", `${PUFF(464, 220, 0.62)}${PUFF(520, 160, 0.8)}${PUFF(600, 110, 0.56)}`);

export const svg = `<svg class="j-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${LAND}${HOUSE}${TRACK}${k("j-old", `${joint(640, TY, "j-eng", `${ENGINE}${LAMP}${PATCHES}`)}${SMOKE}${k("j-rat0", g(`translate(640 ${TY})`, SHAKES("ink", 5)))}${k("j-rat1", g(`translate(640 ${TY})`, RATTLE))}`)}${k("j-cab", g(`translate(790 ${TY - 142}) scale(.6)`, `${g("translate(0 -30)", BHEAD)}${joint(-52, -24, "j-cabarm", BARM)}`))}${PLAT}${BENCH}${CLOUD}${PACK}${PAGE}${k("j-sheep", [["h1", 1], ["h2", 2], ["h3", 3]].map(([c, i]) => k(`j-s j-s${i}`, SHEEP(c, i))).join(""))}${k("j-badger", BADGER)}${PACKF}${BAGS}${CAR}${k("j-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".j-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, xs, cls, css) => `${S}[data-view="${view}"]${at(n, ...xs)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
const SHEEPAT = { station: [[400, FY + 6], [520, FY + 14], [640, FY + 4]], pack: [[372, FY - 6, 0.84], [472, FY + 4, 0.84], [568, FY - 6, 0.84]], page: [[400, FY + 10], [90, FY], [200, FY + 10]], steam: [[1052, FY], [1130, FY + 10], [1208, FY]], car: [[1080, FY], [1160, FY], [1240, FY]], end: [[430, FY + 8], [570, FY + 16], [710, FY + 6]] };
const BADGERAT = { station: to(840, FY + 6), pack: to(1040, FY), page: to(868, FY + 10), steam: to(210, FY + 10), car: to(120, FY + 10), end: to(1100, FY) };
export const css = `${S}{${vars(LIGHT)};--j-ink0:#1E1B30;--j-nose:#3A2620}[data-theme="dark"] ${S}{${vars(DARK)};--j-ink0:#12101F;--j-nose:#1F1512}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.j-hats,.j-packv,.j-pk1,.j-bags,.j-pagev,.j-inset,.j-tag1,.j-tag2,.j-cloudv,.j-rat0,.j-rat1,.j-carv,.j-cs1,.j-sneeze,.j-choo,.j-stand,.j-cab){opacity:0}
${Object.entries(SHEEPAT).map(([n, xs]) => xs.map(([x, y, z = 1], i) => on("view", [n], `.j-s${i + 1}`, to(x, y, z))).join("")).join("")}${Object.entries(BADGERAT).map(([n, t]) => on("view", [n], ".j-badger", t)).join("")}
${S} .j-hoof{transform:rotate(-14deg)}${S} .j-bla{transform:rotate(12deg)}${S} .j-bra{transform:rotate(-12deg)}
${on("view", ["station"], ".j-bags", SHOW)}${on("view", ["pack"], ".j-packv", SHOW)}${on("view", ["pack"], ".j-old", HIDE)}${on("pack", [1], ".j-pk1", SHOW)}${on("pack", [1], ".j-pk0", HIDE)}${on("view", ["pack"], ".j-hoof", "transform:rotate(-62deg)")}
${on("view", ["page"], ".j-pagev", SHOW)}${on("view", ["page"], ".j-old", `${HIDE}`)}${inv("page", "page", [0], ":is(.j-s1,.j-badger)", HIDE)}${on("page", [0, 2, 3], ".j-lower", "transform:translateY(46px)")}${on("page", [0, 3], ".j-inset", SHOW)}${on("page", [0, 3], ".j-full", HIDE)}${on("page", [1], ".j-lower", "transform:none")}${on("page", [2, 3], ".j-tag1", SHOW)}${on("page", [3], ".j-tag2", SHOW)}
${inv("steam", "steam", [0], ":is(.j-cloudv)", SHOW)}${inv("steam", "steam", [0], ".j-old", HIDE)}${inv("steam", "steam", [1], ".j-rat0", SHOW)}${inv("steam", "steam", [2], ".j-rat1", SHOW)}
${on("view", ["car"], ".j-carv", SHOW)}${on("view", ["car"], ":is(.j-old,.j-sheep,.j-badger)", HIDE)}${inv("car", "car", [0], ":is(.j-sneeze,.j-choo)", SHOW)}${on("car", [1], ":is(.j-stand)", SHOW)}${on("car", [1], ".j-cs0", HIDE)}${on("car", [1], ".j-cs1", SHOW)}${S} .j-hold .j-bra{transform:rotate(-168deg)}
${on("view", ["end"], ":is(.j-hats,.j-cab)", SHOW)}${on("view", ["end"], ".j-badger", HIDE)}${on("view", ["end"], ".j-hoof", "transform:rotate(-150deg)")}${S} .j-cabarm{transform:rotate(20deg)}${inv("end", "end", [1], ".j-cabarm", "transform:rotate(140deg)")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .j-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "station", pack: 0, page: 0, steam: 0, car: 0, end: 0 };
const TALK = "\"Is this seat free?\" asked the sheep. \"Yes, sit by me,\" said the badger.", TURN = "sheep. \"Yes,";
export const story = {
  id: "paragraph", title: "The paragraph", after: "", ages: "Age 11 and up", grain: "line",
  about: "Give each topic and each speaker a paragraph, and a train trip comes right.",
  start: { set: { ...START }, look: "An old steam train stands at a country platform. Beside it are three sheep with bags and a badger in a cap." },
  pages: [
    { lines: ["A paragraph should keep to one topic, from its first sentence to its last."], beats: [
      b(0, 3, { view: "pack" }, "The sheep pack hats. Beside them a small train packs a lunch basket.", "", "turn"),
      b(0, 13, {}, "\"They\" comes right after a sentence about trains. The trains seem to pack the lunch.")] },
    { lines: ["The sheep packed hats. They packed lunch too."], before: ["The sheep packed hats. Trains need coal. They packed lunch too."], fault: ["Trains need coal."], beats: [
      b(0, 4, { pack: 1 }, "Now the sheep pack the lunch. The sentence about trains is gone.", "Three sheep on a platform pack hats and a lunch basket. A small train stands on the track.", "bright")] },
    { lines: ["In a longer piece, each new topic begins a new paragraph."], beats: [
      b(0, 5, { view: "page" }, "A large page stands on the platform. Gray bars stand for its sentences, and they make two paragraphs.", "", "turn")] },
    { lines: ["In a story, when somebody else speaks, begin a new paragraph."], beats: [
      b(0, 4, { page: 1 }, "A sheep and the badger speak. On the page, their words are in one paragraph.", "", "low"),
      b(0, 10, {}, "Nothing shows where the new speaker begins.")] },
    { lines: ["\"Is this seat free?\" asked the sheep.", "\"Yes, sit by me,\" said the badger."], before: [TALK, TALK], fault: [TURN, TURN], talk: true, beats: [
      b(0, 6, { page: 2 }, "The sheep has spoken, and the paragraph ends here.", "", "pop", 2),
      b(1, 0, { page: 3 }, "The page has two paragraphs now, one for each speaker.", "A large page has two paragraphs. A sheep's head is beside the first, and a badger's head is beside the second.", "bright")] },
    { lines: ["As a rule, say what the paragraph is about near its start."], beats: [
      b(0, 5, { view: "steam" }, "A big cloud of steam is on the track. Something in it creaks and rattles.", "", "turn"),
      b(0, 11, {}, "It creaks and it rattles, but nobody has said what it is.")] },
    { lines: ["The train is old. It creaks. It rattles."], before: ["It creaks. It rattles. The train is old."], fault: ["It creaks. It rattles."], better: [true], beats: [
      b(0, 3, { steam: 1 }, "The steam clears, and there is an old train. The topic sentence comes first now.", "An old train with a patched boiler stands on the track. Small lines around it show that it shakes.", "bright")] },
    { lines: ["The other sentences should explain the topic sentence or show that it is true."], beats: [
      b(0, 9, { steam: 2 }, "The creaks and the rattles show that the train is old.", "", "low")] },
    { lines: ["End with the main thought or with something important that comes of it."], beats: [
      b(0, 4, { view: "car" }, "A sheep sits in every seat of the train. In front, large, one of them sneezes.", "", "turn"),
      b(0, 12, {}, "The paragraph is about the full train. The sneeze is a small thing and has no part in that.")] },
    { lines: ["The train was full. Every seat was taken. The badger had to stand."], before: ["The train was full. Every seat was taken. A sheep sneezed."], fault: ["A sheep sneezed."], beats: [
      b(0, 9, { car: 1 }, "Every seat is taken, and so the badger stands.", "A train is full of sheep. The badger stands in the aisle and holds a strap.", "bright")] },
    { lines: ["At the last stop, the sheep thanked the badger."], beats: [
      b(0, 3, { view: "end" }, "The sheep have their hats on, and they wave to the badger.", "", "turn"),
      b(0, 8, { end: 1 }, "The badger waves back from the train.", "On the platform the sheep wave their hooves, with their hats on. The badger waves back from the old train.", "bright")] },
  ],
  cover: { ...START, view: "end", end: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
