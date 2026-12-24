/* Bits: the first unit of How computers work (plans/stories-and-courses.md).

   A raccoon by a pond at dusk has a board of eight lamps, and a toad on the near bank reads them with a
   chart. The board faces the reader and the toad alike, so all of them read from left to right: the place
   worth 128 is always at the left, and the place worth 1 at the right. The raccoon stands at its right end
   and never covers a lamp. A lit lamp has rays as well as a color, and a dark one is an empty ring.

   The state, on the root:
     data-view    pond, digits, lamp, pat, ends, board, chart, gray, wave, three
     data-byte    0; one, the single lamp lit; five, 0000 0101; a, 0100 0001; i, 0100 1000 and then 0100 1001; all
     data-pat     2, 2n, 3, 4   the patterns of two lamps, with their numbers, of three, and of four
     data-chalk   0, 1       the sum under the close board
     data-bell    0, 1       the bell has rung
     data-mark    0, A, a    the row of the chart that is meant
     data-grid    0, 1       the numbers in the gray picture, and the ringed pixel
     data-cut     0, 1       the 40 measures of the sound
     data-end     0, 1       the toad has written HI, and it is nearly dark
     data-names   off        the check takes the names away

   The grays of the toad's face are the same in both themes, since each is the number that it stands for.
   The cricket's wave is 4 waves in 40 measures: 4,410 waves a second, measured 44,100 times. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--bt-${n})`;
const LIGHT = { sky: "#6F6BB0", sky2: "#C98AA6", sky3: "#F6C49A", star: "#FFFFFF", far: "#4E5A84", far2: "#3F4A70", water: "#5D6CA6", water2: "#8E86B8", bank: "#4F7A52", bankd: "#3A5E43", reed: "#6C9A58", reedd: "#A8713F", stone: "#A5A2B2", stoned: "#7F7C90", wood: "#B9835A", woodd: "#8D5F41", woodl: "#D6A679", roof: "#7B4A4A", roofd: "#5E3739", in: "#3C2F45", board: "#2E3E52", boardd: "#1F2B3B", frame: "#D6A679", ring: "#93A3B8", bulb: "#46566C", lit: "#FFD65C", litl: "#FFF3BE", chalk: "#F3F6FA", knob: "#E8EDF4", bell: "#E2B04A", belld: "#B0832C",
  coon: "#8F909C", coond: "#6B6C7A", coonl: "#D9D9E0", mask: "#33323F", white: "#FBFAF7", toad: "#8FA35A", toadd: "#6E8143", toadl: "#CFD7A0", eye: "#E9B94A", paper: "#FFF8E6", paperd: "#D8C9A4", ink: "#2A3148", page: "#EEF2F8", line: "#B9C3D6", hot: "#C2562D", cool: "#2F6FB3", cr: "#4C4334", crl: "#7C6A4C", slate: "#33404F", dusk: "#1B2148" };
const DARK = { sky: "#2D2C5E", sky2: "#6B4568", sky3: "#A66E5C", star: "#E9EEF9", far: "#262E50", far2: "#1D2440", water: "#2A3362", water2: "#54486F", bank: "#30523A", bankd: "#223D2D", reed: "#4B7142", reedd: "#80552F", stone: "#747182", stoned: "#575466", wood: "#8E6345", woodd: "#694732", woodl: "#A98160", roof: "#5B3638", roofd: "#442729", in: "#221B2C", board: "#223044", boardd: "#152030", frame: "#A98160", ring: "#7F90A6", bulb: "#35445A", lit: "#FFD04E", litl: "#FFEFAF", chalk: "#E9EEF5", knob: "#CDD5E0", bell: "#CF9E3D", belld: "#987023",
  coon: "#7E7F8C", coond: "#5C5D6B", coonl: "#C3C3CC", mask: "#25242F", white: "#EBE9E4", toad: "#7D9050", toadd: "#5E7039", toadl: "#B9C28D", eye: "#D9A93F", paper: "#EFE5CB", paperd: "#BFB08C", ink: "#2A3148", page: "#1D2740", line: "#46557A", hot: "#F08A5B", cool: "#7FB4EA", cr: "#8C7A58", crl: "#B7A27A", slate: "#2B3745", dusk: "#090D26" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--bt-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const PLAIN = rect("page", -1500, -900, 4200, 2600);

/* ---------- A lamp: an empty ring, and over it the light with its rays ---------- */
const OFF = (x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v("bulb")}" stroke="${v("ring")}" stroke-width="${r1(Math.max(1.6, r * 0.14))}"/>`;
const ON = (x, y, r) => g(`translate(${r1(x)} ${r1(y)}) scale(${r1(r / 2) / 10})`, '<use href="#~on"/>');
const LAMP = `<circle r="38" fill="url(#~gl)"/>${list(8, (i) => g(`rotate(${i * 45 + 22.5})`, l("lit", 3.4, "M0-26V-31")))}${o("lit", 0, 0, 21)}${o("litl", -3, -4, 13)}`;
const lamps = (bits, x, y, r, gap) => [...bits].map((q, i) => (q === "1" ? ON : OFF)(x + i * gap, y, r)).join("");
/* The eight places, with the gap after the fourth. */
const place = (i, x0, s) => x0 + i * s + (i > 3 ? s / 2 : 0);
const WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
const EIGHT = (x0, y, s, r) => WORTH.map((_, i) => `${OFF(place(i, x0, s), y, r)}${k(`bt-l${i}`, ON(place(i, x0, s), y, r))}`).join("");
const flip = (x, y, s, up = "") => g(`translate(${r1(x)} ${r1(y)}) scale(${s})`, `${rect("ring", -9, -15, 18, 30, 5)}${rect("boardd", -5, -10, 10, 20, 3)}${rect("knob", -4, 0, 8, 9, 2)}${up ? k(up, `${rect("boardd", -5, -10, 10, 20, 3)}${rect("lit", -4, -9, 8, 9, 2)}`) : ""}`);

/* ---------- The raccoon, who turns to the left; and the toad, from behind and from in front ---------- */
const COON = `${l("coond", 23, "M22-22C58-10 84-34 72-70")}<path fill="none" stroke="${v("mask")}" stroke-width="23" stroke-dasharray="10 13" d="M36-18C62-12 82-36 73-66"/>${el("mask", -16, -4, 19, 7)}${el("mask", 18, -4, 19, 7)}${p("coond", "M-34-12C-44-52-30-98 2-98C38-98 46-50 36-12C22-2-22-2-34-12Z")}${p("coon", "M-34-12C-43-52-29-97 0-97C28-94 34-50 24-10C10-4-22-4-34-12Z")}${p("coonl", "M-32-16C-38-50-26-78-10-78C6-74 10-42 4-12C-8-8-24-8-32-16Z")}
${l("coon", 13, "M24-76C34-62 34-50 26-40")}${o("mask", 24, -37, 7)}${o("coond", -23, -158, 11)}${o("coond", 23, -158, 11)}${o("mask", -23, -157, 6)}${o("mask", 23, -157, 6)}${p("coon", "M-46-122C-40-134-38-162 0-162C36-162 36-136 44-120C34-106 18-98-2-98C-24-98-38-106-46-122Z")}${p("white", "M-40-122C-36-144-14-146-4-136C8-146 32-142 36-122C26-106-28-104-40-122Z")}${p("mask", "M-38-126C-34-142-14-142-9-130C-10-118-26-112-38-126ZM1-130C6-142 28-142 33-126C22-112 4-118 1-130Z")}${o("white", -23, -128, 5.6)}${o("white", 15, -128, 5.6)}${o("mask", -25, -128, 3.4)}${o("mask", 13, -128, 3.4)}${el("white", -6, -112, 15, 10)}${el("mask", -8, -118, 6, 4)}${l("mask", 2, "M-8-113C-8-108-14-106-17-109M-8-113C-7-108-1-107 2-110")}`;
const ARMD = k("bt-armd", `${l("coon", 13, "M-26-74C-40-70-52-72-62-80")}${o("mask", -65, -82, 7.4)}`), ARMU = k("bt-armu", `${l("coon", 13, "M-24-76C-44-84-54-102-56-124")}${o("mask", -56, -128, 8)}${l("mask", 3.4, "M-61-133L-65-140M-56-135V-143M-51-133L-47-140")}`);
const BACK = `${el("toadd", -50, -12, 24, 13)}${el("toadd", 50, -12, 24, 13)}${p("toadd", "M-56-14C-62-60-36-92 0-92S62-60 56-14C36 0-36 0-56-14Z")}${p("toad", "M-54-16C-60-60-36-90-2-90C34-90 54-58 48-18C30-6-36-6-54-16Z")}${o("toad", -28, -88, 14)}${o("toad", 24, -88, 14)}${p("eye", "M-41-92A13 13 0 0 1-31-100L-34-84Z")}${[[-20, -60, 6], [12, -66, 5], [28, -44, 6], [-34, -38, 5], [-4, -40, 7], [14, -22, 5], [-20, -20, 5]].map(([x, y, r]) => `${o("toadd", x, y, r)}${o("toad", x - 1, y - 1.5, r * 0.6)}`).join("")}${g("translate(-66 -34) rotate(-14)", `${rect("paperd", -23, -31, 46, 60, 3)}${rect("paper", -25, -33, 46, 60, 3)}${l("ink", 2.4, "M-17-22H-9M-2-22H12M-17-11H-9M-2-11H12M-17 0H-9M-2 0H12M-17 11H-9M-2 11H12", ' opacity=".7"')}`)}${el("toadd", -50, -18, 10, 7)}`;
const FRONT = `${el("toadd", -44, -8, 26, 9)}${el("toadd", 44, -8, 26, 9)}${p("toadd", "M-54-12C-62-58-40-84 0-84S62-58 54-12C36 0-36 0-54-12Z")}${p("toad", "M-52-16C-60-60-38-84 0-84S58-60 52-16C30-8-30-8-52-16Z")}${o("toad", -28, -92, 17)}${o("toad", 28, -92, 17)}${o("eye", -28, -94, 11)}${o("eye", 28, -94, 11)}${el("ink0", -26, -94, 7, 4.6)}${el("ink0", 30, -94, 7, 4.6)}${l("toadd", 3.4, "M-36-64C-18-50 18-50 36-64")}${o("toadd", -6, -76, 1.8)}${o("toadd", 6, -76, 1.8)}
${g("translate(0 -22) rotate(-4)", `${rect("woodl", -52, -28, 104, 62, 5)}${rect("slate", -45, -21, 90, 48, 2)}${T(-17, 19, 44, "H", "chalk")}${k("bt-i", T(17, 19, 44, "I", "chalk"))}`)}${el("toadd", -53, -16, 10, 8)}${el("toadd", 53, -18, 10, 8)}`;
const BELL = `${l("woodd", 4, "M0-20V-12")}${k("bt-swing", `${p("belld", "M-16 12C-12 6-13-14 0-14S12 6 16 12Z")}${p("bell", "M-16 12C-12 6-13-14-1-14S8 6 9 12Z")}${o("belld", 0, 15, 4.4)}`)}${k("bt-rung", l("lit", 3.4, "M-24-8C-28-2-28 4-25 9M24-8C28-2 28 4 25 9M-33-12C-38-3-38 6-34 13M33-12C38-3 38 6 34 13"))}`;

/* ---------- The pond ---------- */
const X0 = 398, STEP = 44, LY = 232;
const POND = k("bt-pond", `<rect x="-1500" y="-900" width="4200" height="1700" fill="url(#~sk)"/>${k("bt-late", rect("dusk", -1500, -900, 4200, 2600, 0, ' opacity=".55"'))}${list(26, (i) => o("star", -30 + ((i * 271) % 1320), 14 + ((i * 67) % 190), 1.3 + (i % 3) * 0.5, ' opacity=".7"'))}
${p("far", "M-1500 330C-700 270-200 330 60 296C180 270 300 300 420 306S900 280 1040 300S1300 270 1500 300S2300 290 2700 320V420H-1500Z")}${list(16, (i) => { const x = -10 + i * 84 + ((i * 37) % 30), h = 60 + ((i * 53) % 56); return x > 280 && x < 960 ? "" : p("far2", `M${x - 26} 372C${x - 34} ${340 - h * 0.4} ${x - 18} ${372 - h} ${x} ${372 - h}S${x + 34} ${340 - h * 0.4} ${x + 26} 372Z`); })}
<rect x="-1500" y="366" width="4200" height="600" fill="url(#~wa)"/>${k("bt-late", rect("dusk", -1500, 366, 4200, 600, 0, ' opacity=".5"'))}${l("star", 2.4, "M120 420H250M980 410H1130M60 476H150M1000 486H1180M260 520H330M900 540H990", ' opacity=".25"')}
${p("roofd", "M296 124L344 60H936L984 124Z")}${p("roof", "M304 116L350 66H930L976 116Z")}${l("roofd", 3, "M322 98H958M338 80H942")}${rect("in", 336, 124, 608, 232)}${list(12, (i) => rect("woodd", 336 + i * 50.8, 124, 2.4, 232, 0, ' opacity=".55"'))}${rect("woodd", 326, 122, 20, 260)}${rect("woodd", 934, 122, 20, 260)}${rect("wood", 326, 122, 13, 260)}${rect("wood", 934, 122, 13, 260)}
${rect("frame", X0 - 36, LY - 46, 402, 118, 8)}${rect("board", X0 - 29, LY - 39, 388, 104, 4)}${l("woodd", 9, `M${X0 - 6} ${LY + 74}V356M${X0 + 334} ${LY + 74}V356`)}${EIGHT(X0, LY - 4, STEP, 14)}${WORTH.map((_, i) => flip(place(i, X0, STEP), LY + 40, 0.8, `bt-l${i}`)).join("")}
${g(`translate(${X0 + 392} 166)`, `${l("woodd", 4, "M-22-20H22")}${BELL}`)}${rect("woodd", 312, 352, 656, 24, 3)}${rect("woodl", 312, 352, 656, 10, 3)}${list(9, (i) => rect("woodd", 330 + i * 76, 376, 9, 20 + (i % 2) * 6))}${g("translate(854 356) scale(.98)", `${COON}${ARMD}${ARMU}`)}
${WORTH.map((_, i) => k(`bt-l${i}`, `${el("lit", place(i, X0, STEP), 432, 7, 30, ' opacity=".5"')}${el("litl", place(i, X0, STEP), 424, 3.4, 18, ' opacity=".7"')}${l("lit", 3, `M${place(i, X0, STEP) - 8} 474h16M${place(i, X0, STEP) - 5} 488h10`, ' opacity=".5"')}`)).join("")}
${p("bankd", "M-1500 590C-600 540-100 566 120 556C260 548 340 560 460 566S760 610 900 592S1150 556 1260 562S2200 560 2700 590V1700H-1500Z")}${p("bank", "M-1500 604C-600 556-100 580 120 570C260 562 340 574 460 580S760 622 900 604S1150 570 1260 576S2200 574 2700 604V1700H-1500Z")}
${[[1000, 0], [1034, 26], [228, 6], [190, 30], [262, 34], [1072, 8]].map(([x, d]) => `${l("reed", 5, `M${x} 610C${x + 2} 560 ${x + 4} ${500 + d} ${x + 1} ${452 + d}`)}${l("reedd", 12, `M${x + 1} ${436 + d}V${462 + d}`)}${l("reed", 4, `M${x + 4} 610C${x + 8} 570 ${x + 20} 540 ${x + 30} ${520 + d}`)}`).join("")}
${el("stoned", 520, 606, 98, 24)}${el("stone", 516, 600, 94, 21)}${k("bt-back", g("translate(520 594) scale(1.02)", BACK))}${k("bt-front", g("translate(520 594) scale(1.12)", FRONT))}`);

/* ---------- Close: one lamp, the ten digits, the patterns, and the whole board ---------- */
const DIGITS = k("bt-digits", `${PLAIN}${g("translate(630 236)", list(10, (i) => T(-252 + i * 56, 0, 58, i, i < 2 ? "hot" : "ring")))}${g("translate(630 400)", `${rect("board", -150, -62, 300, 130, 14)}${T(-62, 28, 84, "0", "chalk")}${T(62, 28, 84, "1", "chalk")}`)}`);
const LAMPV = k("bt-lamp", `${rect("in", -1500, -900, 4200, 2600)}${list(22, (i) => rect("woodd", -40 + i * 64, -100, 3, 900, 0, ' opacity=".5"'))}${rect("frame", 440, 60, 260, 480, 18)}${rect("board", 454, 74, 232, 452, 10)}${OFF(570, 210, 66)}${k("bt-l1", ON(570, 210, 66))}${flip(570, 430, 3, "bt-l1")}${k("bt-no", T(650, 445, 66, "0", "chalk"))}${k("bt-yes", T(650, 445, 66, "1", "chalk"))}${g("translate(812 230) scale(2.1)", `${l("woodd", 4, "M-22-20H22")}${BELL}`)}`);
const bin = (n, w) => n.toString(2).padStart(w, "0");
const CARD = (bits, x, y, r, gap, n) => { const w = gap * bits.length; return `${rect("board", x, y, w + 16, r * 2 + 18, 7)}${lamps(bits, x + 8 + gap / 2, y + r + 9, r, gap)}`; };
const PATS = {
  2: [0, 1, 2, 3].map((n) => `${CARD(bin(n, 2), 440, 76 + n * 122, 30, 92)}${T(700, 128 + n * 122, 50, bin(n, 2))}`).join(""),
  3: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => { const c = n >> 2, x = 338 + c * 306, y = 104 + (n % 4) * 106; return `${CARD(bin(n, 3), x, y, 20, 60)}<text x="${x + 206}" y="${y + 41}" font-size="36" fill="${v("ink")}"><tspan fill="${v("hot")}">${bin(n, 3)[0]}</tspan>${bin(n, 3).slice(1)}</text>`; }).join(""),
  4: list(16, (n) => { const c = n >> 3, x = 336 + c * 306, y = 58 + (n % 8) * 63; return `${CARD(bin(n, 4), x, y, 14, 43)}<text x="${x + 198}" y="${y + 34}" font-size="30" fill="${v("ink")}"><tspan fill="${v("hot")}">${bin(n, 4)[0]}</tspan>${bin(n, 4).slice(1)}</text>`; }),
};
const PAT = k("bt-pat", `${PLAIN}${Object.entries(PATS).map(([n, s]) => k(`bt-p${n}`, s)).join("")}`);
const BX = 364, BS = 62, WIDE8 = (bits, y) => `${rect("frame", 330, y - 52, 600, 104, 10)}${rect("board", 338, y - 44, 584, 88, 6)}${[...bits].map((q, i) => (q === "1" ? ON : OFF)(place(i, BX + 34, BS), y, 19)).join("")}`;
const ENDS = k("bt-ends", `${PLAIN}${WIDE8("00000000", 160)}${T(630, 258, 40, "0000 0000 = 0")}${WIDE8("11111111", 390)}${T(630, 488, 40, "1111 1111 = 255")}`);
const BOARD = k("bt-board", `${rect("in", -1500, -900, 4200, 2600)}${list(22, (i) => rect("woodd", -40 + i * 64, -100, 3, 900, 0, ' opacity=".5"'))}${rect("frame", 324, 70, 612, 290, 12)}${rect("board", 334, 80, 592, 270, 7)}${WORTH.map((n, i) => T(place(i, BX + 34, BS), 126, 27, n, "chalk")).join("")}${l("chalk", 2, "M356 140H904", ' opacity=".4"')}${EIGHT(BX + 34, 196, BS, 19)}${WORTH.map((_, i) => `${flip(place(i, BX + 34, BS), 264, 1.15, `bt-l${i}`)}${k(`bt-d${i}`, T(place(i, BX + 34, BS), 332, 34, 0, "chalk"))}${k(`bt-l${i}`, T(place(i, BX + 34, BS), 332, 34, 1, "lit"))}`).join("")}${rect("woodd", -1500, 584, 4200, 200)}${rect("wood", -1500, 584, 4200, 12)}${g("translate(852 588) scale(1.18)", `${COON}${ARMD}`)}`);
const SUMS = k("bt-sums", `${k("bt-sfive", T(560, 480, 58, "4 + 1 = 5", "chalk"))}${k("bt-sa", T(560, 480, 58, "64 + 1 = 65", "chalk"))}${k("bt-sall", T(560, 480, 58, "255", "chalk"))}`);

/* ---------- The chart, the gray picture, the sound, and one byte three ways ---------- */
const ROWS = [["A", 65], 0, ["H", 72], ["I", 73], 0, ["Z", 90], 0, ["a", 97], 0, ["z", 122]];
let cy = 92; const CH = ROWS.map((q) => { if (!q) { const y = cy - 25; cy += 27; return [0, 1, 2].map((i) => o("paperd", 560 + i * 14, y - 5, 3.4)).join("") + [0, 1, 2].map((i) => o("paperd", 686 + i * 14, y - 5, 3.4)).join(""); } const y = cy; cy += 66; const mark = q[0] === "A" || q[0] === "a" ? k(`bt-m${q[0] === "A" ? "up" : "low"}`, rect("lit", 508, y - 37, 246, 50, 9)) : ""; return `${mark}${T(574, y, 42, q[0])}${T(700, y, 42, q[1])}`; }).join("");
const CHART = k("bt-chart", `${rect("water", -1500, -900, 4200, 2600)}${rect("bankd", -1500, 520, 4200, 900)}${rect("paperd", 468, 30, 330, 578, 10)}${rect("paper", 460, 22, 330, 578, 10)}${CH}${[[452, 470, 1], [798, 470, -1]].map(([x, y, s]) => g(`translate(${x} ${y}) scale(${s} 1)`, `${l("toadd", 34, "M-150 130C-110 90-70 50-30 26")}${l("toad", 20, "M-30 24L22 4M-30 24L26 28M-30 24L16 50")}${o("toadl", 24, 3, 11)}${o("toadl", 28, 28, 11)}${o("toadl", 18, 52, 11)}`)).join("")}`);
const FACE = ["40 130 130 40 40 130 130 40", "130 255 0 130 130 255 0 130", "130 130 130 130 130 130 130 130", "130 130 130 130 130 130 130 130", "130 65 130 130 130 130 65 130", "130 130 65 65 65 65 130 130", "40 180 180 180 180 180 180 40", "40 40 180 180 180 180 40 40"].map((q) => q.split(" ").map(Number));
const hex = (n) => `#${n.toString(16).padStart(2, "0").repeat(3)}`, PX = 60, GX = 390, GY = 56;
const GRAY = k("bt-gray", `${PLAIN}${rect("line", GX - 8, GY - 8, PX * 8 + 16, PX * 8 + 16, 6)}${FACE.map((row, y) => row.map((n, x) => `<rect x="${GX + x * PX}" y="${GY + y * PX}" width="${PX - 1}" height="${PX - 1}" fill="${hex(n)}"/>`).join("")).join("")}${k("bt-nums", `${FACE.map((row, y) => row.map((n, x) => `<text x="${GX + x * PX + PX / 2}" y="${GY + y * PX + 37}" font-size="22" text-anchor="middle" fill="${n < 100 ? "#fff" : "#000"}">${n}</text>`).join("")).join("")}<rect x="${GX + 2 * PX - 3}" y="${GY + 5 * PX - 3}" width="${PX + 5}" height="${PX + 5}" rx="5" fill="none" stroke="${v("lit")}" stroke-width="7"/>`)}`);
const M10 = [31, 81, 100, 81, 31, -31, -81, -100, -81, -31], WX = 358, WG = 14, WYC = 372, wy = (i) => WYC - M10[((i % 10) + 10) % 10] * 1.18;
const curve = `M${Array.from({ length: 201 }, (_, i) => { const t = i / 5 - 0.5; return `${r1(WX + t * WG)} ${r1(WYC - 118 * Math.sin(((t + 0.5) / 10) * 2 * Math.PI))}`; }).filter((_, i) => i % 2 === 0).join("L")}`;
const CRICKET = `${l("cr", 5, "M34-10L62-52L78 0M20-8L30 2M-4-8L-10 4M-20-8L-32 4")}${l("cr", 2.4, "M-38-26C-60-48-84-52-100-44M-40-22C-64-34-86-32-102-20")}${el("cr", 6, -16, 40, 13)}${p("crl", "M-12-26C10-46 44-38 56-14C36-12 4-10-12-26Z")}${l("cr", 2, "M0-28C18-30 34-24 46-16M8-34C24-34 38-28 50-18")}${el("cr", -34, -19, 14, 12)}${o("white", -39, -21, 3.4)}`;
const WAVE = k("bt-wave", `${PLAIN}${p("bank", "M330 214C420 196 560 206 640 200S880 196 930 214Z")}${l("reed", 5, "M372 208C368 176 356 156 346 140M388 206C390 180 396 164 404 150M880 208C884 176 894 156 906 142M862 206C858 184 852 170 844 158")}${g("translate(636 200) scale(1.35)", k("bt-sing", CRICKET))}${l("line", 3, `M344 ${WYC}H918`)}${k("bt-cuts", list(40, (i) => `${l("hot", 2.6, `M${WX + i * WG} ${WYC}V${r1(wy(i))}`)}${o("hot", WX + i * WG, wy(i), 4.4)}`))}${l("cool", 5, curve)}`);
const THREE = k("bt-three", `${PLAIN}${[0, 1, 2].map((n) => g(`translate(0 ${34 + n * 188})`, `${rect("frame", 338, 20, 404, 108, 9)}${rect("board", 346, 28, 388, 92, 6)}${[..."01000001"].map((q, i) => (q === "1" ? ON : OFF)(place(i, 382, 42), 74, 15)).join("")}${l("ink", 5, "M764 74H808M796 62L809 74L796 86")}${n === 0 ? T(874, 98, 68, 65) : n === 1 ? T(874, 100, 78, "A") : `<rect x="828" y="28" width="92" height="92" rx="5" fill="#414141" stroke="${v("line")}" stroke-width="4"/>`}`)).join("")}`);

const VIEWS = { pond: POND, digits: DIGITS, lamp: LAMPV, pat: PAT, ends: ENDS, board: BOARD, chart: CHART, gray: GRAY, wave: WAVE, three: THREE };
const NAMES = {
  digits: T(630, 552, 25, "binary digits"), wave: T(630, 566, 25, "less than 1 thousandth of a second"), gray: `${T(630, 588, 25, "0 is black, and 255 is white")}`,
};
const stop = (at, c, q = 1) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
export const svg = `<svg class="bt-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><g id="~on">${LAMP}</g><radialGradient id="~gl">${stop(0, "lit", 0.8)}${stop(0.45, "lit", 0.4)}${stop(1, "lit", 0)}</radialGradient><linearGradient id="~sk" x2="0" y2="1">${stop(0.5, "sky")}${stop(0.64, "sky2")}${stop(0.73, "sky3")}</linearGradient><linearGradient id="~wa" x2="0" y2="1">${stop(0, "water2")}${stop(0.3, "water")}</linearGradient></defs>
${Object.values(VIEWS).join("\n")}
${SUMS}${k("bt-tens", [0, 1, 2, 3].map((n) => T(804, 128 + n * 122, 50, `= ${n}`, "hot")).join(""))}
${k("bt-names", Object.entries(NAMES).map(([n, s]) => k(`bt-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".bt-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
const LIT = { one: [1], five: [5, 7], a: [1, 7], i: [1, 4, 7], all: [0, 1, 2, 3, 4, 5, 6, 7] };
export const css = `${S}{${vars(LIGHT)};--bt-ink0:#1B1A2A}[data-theme="dark"] ${S}{${vars(DARK)};--bt-ink:#EDF1F8}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries({ ...LIGHT, ink: 0 }).map(([n, c]) => [n, n === "ink" ? "light-dark(#2A3148,#EDF1F8)" : `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}${S} .bt-chart,${S} .bt-pond{--bt-ink:#2A3148}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .bt-names text{font-family:ui-sans-serif,system-ui,sans-serif}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .35s}
:is(${all.map((n) => `.bt-${n}`).join()},${WORTH.map((_, i) => `.bt-l${i}`).join()},.bt-yes,.bt-rung,.bt-armu,.bt-front,.bt-late,.bt-p2,.bt-p3,.bt-p4,.bt-tens,.bt-sums,.bt-sfive,.bt-sa,.bt-sall,.bt-mup,.bt-mlow,.bt-nums,.bt-cuts,${Object.keys(NAMES).map((n) => `.bt-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.bt-${n}`, SHOW)).join("")}${Object.keys(NAMES).map((n) => on("view", [n], `.bt-n${n}`, SHOW)).join("")}
${Object.entries(LIT).map(([n, xs]) => on("byte", [n], `:is(${xs.map((i) => `.bt-l${i}`).join()})`, SHOW) + on("byte", [n], `:is(${xs.map((i) => `.bt-d${i}`).join()})`, HIDE)).join("")}
${on("byte", ["one"], ".bt-yes", SHOW)}${on("byte", ["one"], ".bt-no", HIDE)}${on("bell", [1], ".bt-rung", SHOW)}${on("pat", ["2", "2n"], ".bt-p2", SHOW)}${on("pat", [3], ".bt-p3", SHOW)}${on("pat", [4], ".bt-p4", SHOW)}${S}${sel("view", "pat")}${sel("pat", "2n")} .bt-tens{opacity:1}
${on("chalk", [1], ".bt-sums", SHOW)}${on("byte", ["five"], ".bt-sfive", SHOW)}${on("byte", ["a"], ".bt-sa", SHOW)}${on("byte", ["all"], ".bt-sall", SHOW)}
${on("mark", ["A"], ".bt-mup", SHOW)}${on("mark", ["a"], ".bt-mlow", SHOW)}${on("grid", [1], ".bt-nums", SHOW)}${on("cut", [1], ".bt-cuts", SHOW)}
${on("end", [1], ".bt-front", SHOW)}${on("end", [1], ".bt-back", HIDE)}${on("end", [1], ".bt-late", SHOW)}${on("end", [1], ".bt-armu", SHOW)}${on("end", [1], ".bt-armd", HIDE)}${on("end", [1], ".bt-i", "opacity:1")}
${live("bell", 1, ".bt-swing", "transform-box:fill-box;transform-origin:50% 0;animation:bt-swing .9s ease-out 1")}${live("end", 1, ".bt-l7", "animation:bt-wait 3.2s step-end 1")}${live("end", 1, ".bt-front", "animation:bt-wait 4.2s step-end 1")}${live("end", 1, ".bt-back", "animation:bt-stay 4.2s step-end 1")}${live("end", 1, ".bt-armu", "animation:bt-wait 4.8s step-end 1")}${live("end", 1, ".bt-armd", "animation:bt-stay 4.8s step-end 1")}${live("end", 1, ".bt-swing", "transform-box:fill-box;transform-origin:50% 0;animation:bt-swing .9s ease-out .5s 1,bt-swing .9s ease-out 3.4s 1")}
${live("view", "wave", ".bt-sing", "animation:bt-sing .5s ease-in-out 6")}${live("cut", 1, ".bt-sing", "animation:none")}
@keyframes bt-swing{0%{transform:rotate(0)}20%{transform:rotate(20deg)}45%{transform:rotate(-16deg)}70%{transform:rotate(9deg)}100%{transform:rotate(0)}}@keyframes bt-wait{0%{opacity:0}100%{opacity:1}}@keyframes bt-stay{0%{opacity:1}100%{opacity:0}}@keyframes bt-sing{50%{transform:translate(0,-1.6px)}}
${S}${sel("names", "off")} .bt-names{opacity:0}${S}[data-box="narrow"] .bt-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "pond", byte: 0, pat: "2", chalk: 0, bell: 0, mark: 0, grid: 0, cut: 0, end: 0 };
export const story = {
  id: "bits", title: "Bits", after: "", ages: "Age 11 and up", grain: "line",
  about: "A raccoon with eight lamps sends a word across a pond at dusk, and a toad reads it.",
  start: { set: { ...START }, look: "A pond at dusk. In an open boathouse a raccoon stands beside a board that faces us, with eight round lamps in a row, all dark, a switch under each, and a small bell. On the near bank a toad sits on a stone, looking at the board as we do, with a chart on his knees." },
  pages: [
    { lines: ["A bit is a binary digit: 0 or 1."], beats: [
      b(0, 5, { view: "digits" }, "Binary means made of two. Everyday numbers use ten digits, 0 to 9, but a binary number uses only two.", "", "turn"),
      b(0, 8, { view: "lamp", byte: "one" }, "In a computer, a bit is kept by a very small part, such as a switch that is on or off. No tiny digits are written there. This lamp stands for such a part.", "", "pop")] },
    { lines: ["A lamp shows 1 bit: off is 0, and on is 1."], beats: [
      b(0, 7, { byte: 0 }, "The lamp is dark, but that is not a blank. It says 0, as surely as a lit lamp says 1.", "", "low"),
      b(0, 11, { byte: "one", bell: 1 }, "Now the lamp is lit, and it says 1. The raccoon rings a small bell when her lamps are set, so the toad knows when to read.", "", "bright")] },
    { lines: ["Two bits have 4 patterns: 00, 01, 10, and 11."], beats: [
      b(0, 4, { view: "pat", byte: 0, bell: 0 }, "Each lamp is off or on, so 2 lamps can be set in 4 ways, and no more.", "", "turn"),
      b(0, 9, { pat: "2n" }, "As binary numbers, the 4 patterns are 0, 1, 2, and 3. So here 10 is two, not ten. Read it as one, zero.", "", "pop")] },
    { lines: ["Each new bit doubles the patterns, so 3 bits have 8."], beats: [
      b(0, 5, { pat: "3" }, "Take the 4 patterns of 2 lamps. Put a 0 in front of each, and then a 1. That makes 8.", "", "pop"),
      b(0, 10, { pat: "4" }, "A fourth lamp doubles them again. Now there are 16, and every row is different.", "", "pop")] },
    { lines: ["A byte is 8 bits, and it has 256 patterns."], beats: [
      b(0, 4, { view: "pond" }, "Each lamp is 1 bit, and the whole row is 1 byte. The gap in the middle is there only to help the eye.", "", "turn"),
      b(0, 9, { view: "ends" }, "Start with 1 and double it 8 times, and you have 256. As numbers, the patterns go from 0 to 255, because 0 takes one of them.", "", "pop")] },
    { lines: ["The 8 places are worth 128, 64, 32, 16, 8, 4, 2, and 1."], beats: [
      b(0, 4, { view: "board" }, "To read a byte as a number, the toad must know what each place is worth. The raccoon has chalked it over each lamp.", "", "turn"),
      b(0, 13, { byte: "all", chalk: 1 }, "Go from right to left, and each place is worth twice the one before it. If all 8 are on, they add up to 255.", "", "pop")] },
    { lines: ["Add the places that are on: 0000 0101 is 4 + 1 = 5."], beats: [
      b(0, 7, { byte: "five", chalk: 0 }, "Two lamps are lit, the one worth 4 and the one worth 1. Each dark lamp adds 0, but it keeps its place in the row.", "", "pop"),
      b(0, 13, { chalk: 1 }, "So the toad reads 5. Every number from 0 to 255 has a pattern of its own.", "", "bright")] },
    { lines: ["People gave each letter a number: A = 65 and a = 97."], beats: [
      b(0, 8, { view: "chart", chalk: 0, mark: "A" }, "The toad finds A beside 65 on his chart. The raccoon has the same chart. An agreed list like this is called a code.", "", "turn"),
      b(0, 12, { mark: "a" }, "The small a has a number of its own. There are numbers for the letters of many other scripts too, and there 1 letter can take 2, 3, or 4 bytes.", "", "pop")] },
    { lines: ["The byte for A is 0100 0001 (64 + 1 = 65)."], beats: [
      b(0, 6, { view: "pond", byte: "a", bell: 1 }, "The raccoon lights the lamp worth 64 and the lamp worth 1, leaves 6 dark, and rings the bell.", "", "bright"),
      b(0, 11, { view: "board", chalk: 1, bell: 0 }, "The toad adds 64 and 1, finds 65 on his chart, and reads A. The dark lamps count too: with the lamp worth 2 lit as well, it would be 67, and another letter.", "", "pop")] },
    { lines: ["In a gray picture, each pixel has a number (0 to 255)."], beats: [
      b(0, 5, { view: "gray", chalk: 0 }, "Here is the toad's own face, as a computer may keep it. The picture is a grid of small squares, and each square is a pixel.", "", "turn"),
      b(0, 11, { grid: 1 }, "The number says how light the pixel is: 0 is black, and 255 is white. The ringed one is 65, a dark gray. A color pixel has 3 numbers, for red, green, and blue.", "", "pop")] },
    { lines: ["For a music disc, sound is measured 44,100 times a second."], beats: [
      b(0, 4, { view: "wave" }, "A cricket sings. The air near him is squeezed and stretched, and this wave shows how much.", "", "turn"),
      b(0, 10, { cut: 1 }, "Each thin line is 1 measure, and each measure is kept as a number, in 2 bytes. These 40 lines take less than 1 thousandth of a second.", "", "pop")] },
    { lines: ["The same byte can mean 65, A, or dark gray: a rule says which."], beats: [
      b(0, 9, { view: "three" }, "The lamps are the same all 3 times. They do not say which it is. The raccoon and the toad agreed to use letters, and in a computer, people write the rule into its instructions.", "", "turn"),
      b(0, 13, { view: "pond", byte: "i", bell: 1, end: 1 }, "Now the raccoon sends 2 bytes, 0100 1000 and then 0100 1001. The toad finds 72 and 73 on his chart, and writes the letters down: HI.", "The pond again, nearly dark. The board shows the last byte, 0100 1001, and the lamps shine in the water. On the near bank the toad has turned to us and holds up a slate with the word HI, and behind him the raccoon waves.", "bright")] },
  ],
  cover: { ...START, byte: "a" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
