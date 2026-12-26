/* States of matter: a unit of ten sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    hut, solid, liquid, gas, warm, melt, boil, kettle, sweat, ice, plasma
     data-solid   0 to 2      copper atoms in rows, and the marks of their shaking
     data-liquid  0 to 2      molecules of water, and the same after they have slipped past one another
     data-gas     0 to 2      molecules of water vapor, spread out, and their flight
     data-warm    0 to 2      the thermometer higher, and longer marks of motion in all three
     data-melt    0 to 4      0 C, 32 F, water that freezes, and one line for both
     data-boil    0 to 2      100 C by the sea, and a pot on a mountain at 93 C
     data-kettle  0 to 2      the white cloud, and the drops in it
     data-sweat   0 to 3      molecules that leave, the heat that goes with them, and cooler skin
     data-ice     0 to 3      the water, the same water as ice, its molecules, and ice afloat
     data-plasma  0 to 3      the Sun, whole atoms, and electrons away from them
     data-names   off         the check takes the names away

   The first solid is copper and not ice, whose molecules stand farther apart than those of water. In the
   liquid they all but touch: clouds that meet would mean sharing. Ice afloat shows about a twelfth of
   itself. The Sun is no fire. An electron is a white dot, and no ring or path is drawn. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--m-${n})`;
const LIGHT = { paper: "#F7F3E8", ink: "#26304E", space: "#E7EEF6", log: "#C99A6B", logd: "#A67648", logl: "#DDB88D", wood: "#9C6A40", woodd: "#6E4627", woodl: "#C18F60", sky: "#C6E4F0", snow: "#FAFCFE", snowd: "#CFDDE9", mount: "#8C9DBD", pine: "#3F6B57", ice: "#DDF1FA", iced: "#8FC3DC", water: "#6FBBDD", waterd: "#3A86B0", glass: "#C4E3EE", glassd: "#4B93B0", copper: "#C9703F", copperd: "#8E4423", copperl: "#E9A477", iron: "#4A4F63", irond: "#2F3346", flame: "#F08A2C", flamel: "#FBD36A", red: "#D8442F", oxy: "#7A5FC7", hyd: "#3F9FC0", pro: "#D8442F", el: "#3F7FD0", dot: "#FFFFFF", white: "#FFFFFF", gray: "#A9AFBB", grayd: "#6E7688", skin: "#C98D66", skind: "#8F5A38", sand: "#E6D2A2", storm: "#4C5880", stormd: "#343D61", sun: "#F6B53A", sunl: "#FCE08A", cool: "#7FC4EA" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", space: "#141C33", log: "#5E4632", logd: "#453223", logl: "#7A5D43", wood: "#7E5433", woodd: "#4C301C", woodl: "#A2764C", sky: "#2E4C78", snow: "#C9D6E6", snowd: "#8FA3BE", mount: "#4C5C82", pine: "#254537", ice: "#A9D3E6", iced: "#5F9DBB", water: "#4B98BC", waterd: "#A6DBF2", glass: "#5C8CA3", glassd: "#A5D5E6", copper: "#BF6A3C", copperd: "#7F3C1E", copperl: "#E29C70", iron: "#3A3F55", irond: "#1F2335", flame: "#E57F28", flamel: "#F3C85F", red: "#FF7B5C", oxy: "#A48CEB", hyd: "#5FC1E0", pro: "#FF7B62", el: "#6CA6F2", dot: "#FFFFFF", white: "#E6EDF6", gray: "#98A0B0", grayd: "#59617A", skin: "#B87E59", skind: "#74472B", sand: "#A9945F", storm: "#2B3459", stormd: "#1A2140", sun: "#EDAA35", sunl: "#F5D679", cool: "#6FB4DC" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--m-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, s = 25, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v(c)}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");
const fade = (c) => `<radialGradient id="~${c}"><stop offset="0" style="stop-color:${v(c)};stop-opacity:.72"/><stop offset=".55" style="stop-color:${v(c)};stop-opacity:.4"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/></radialGradient>`;
const cloud = (c, x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#~${c})"/>`;
const nuc = (x, y, r) => `${o("white", x, y, r1(r + 2))}${o("pro", x, y, r1(r))}`;
const h2o = (x, y, s, t = 0) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(t)})`, [["hyd", -114, 89, 118], ["hyd", 114, 89, 118], ["oxy", 0, 0, 176]].map(([c, a, b, r]) => cloud(c, a * s, b * s, r * s).repeat(2)).join("") + nuc(-114 * s, 89 * s, 2.4 + 5 * s) + nuc(114 * s, 89 * s, 2.4 + 5 * s) + nuc(0, 0, 2.4 + 6 * s));
const cu = (x, y, r = 24) => `${cloud("copper", x, y, r * 1.9)}${o("copperd", x, y, r)}${o("copper", x, y, r1(r * 0.87))}${o("copperl", x - r * 0.28, y - r * 0.3, r1(r * 0.24))}`;
const lens = (x, y, r, inner, tail) => `${tail ? l("ink", 4, tail) : ""}${o("ink", x, y, r + 6)}${o("space", x, y, r)}${inner}`;
/* Marks of shaking on both sides of a thing, w away and h tall; and a trail behind a thing that flies. */
const shake = (x, y, w, h, c = 4) => g(`translate(${r1(x)} ${r1(y)}) rotate(45)`, l("ink", c, `M${-w} ${-h}q${r1(-h * 0.6)} ${h} 0 ${2 * h}M${w} ${-h}q${r1(h * 0.6)} ${h} 0 ${2 * h}`));
const half = (x, y, w, h, c) => g(`translate(${r1(x)} ${r1(y)}) rotate(45)`, l("ink", c, `M${-w} ${-h}q${r1(-h * 0.6)} ${h} 0 ${2 * h}`));
const trail = (x, y, a, n, w = 4) => g(`translate(${x} ${y}) rotate(${a})`, l("ink", w, `M-46-12h${-n}M-50 2h${r1(-n * 1.25)}M-46 16h${-n}`));

/* ---------- The hut ---------- */
const KETTLE = `${l("woodd", 13, "M-62-92C-58-168 58-168 62-92")}${p("copperd", "M78-20C118-26 122-70 158-84L170-68C140-50 138 6 84 22Z")}${p("copper", "M82-12C114-20 124-62 156-76L163-67C134-46 126 2 84 14Z")}${p("copperd", "M-70-86H70C104-60 112 40 88 78H-88C-112 40-104-60-70-86Z")}${p("copper", "M-65-78H65C94-52 101 36 81 70H-81C-101 36-94-52-65-78Z")}${p("copperl", "M-66-50C-80-22-80 18-70 46C-58 46-56 40-58 28C-64-2-60-28-50-52C-50-62-60-60-66-50Z", ' opacity=".85"')}${p("copperd", "M-44-104H44L58-84H-58Z")}${o("copperd", 0, -112, 12)}`;
const STOVE = `${rect("irond", -144, -400, 34, 392, 0)}${rect("irond", -150, -10, 300, 22, 6)}${p("iron", "M-136 12H136V178H-136Z")}${rect("irond", -84, 44, 168, 100, 12)}${p("flame", "M-60 134C-70 96-34 92-36 60C-10 74-14 96-4 104C4 92 6 82 4 70C34 86 30 100 34 112C44 104 46 96 44 88C70 110 64 128 56 134Z")}${p("flamel", "M-28 134C-34 114-14 108-12 92C6 104 8 116 14 120C22 116 24 110 24 104C38 118 34 130 28 134Z")}${l("grayd", 6, "M-84 78H84M-84 110H84", ' opacity=".55"')}${rect("irond", -126, 178, 26, 40)}${rect("irond", 100, 178, 26, 40)}`;
const TUMBLER = (inner) => `${p("glass", "M-58-100H58L48 96C47 104 42 108 34 108H-34C-42 108-47 104-48 96Z", ' opacity=".45"')}${inner}${l("glassd", 6, "M-58-100H58L48 96C47 104 42 108 34 108H-34C-42 108-47 104-48 96Z")}${l("white", 7, "M-40-78L-32 70", ' opacity=".7"')}`;
const FILL = `${p("water", "M-54-44H54L45 94C44 100 40 103 33 103H-33C-40 103-44 100-45 94Z")}${el("cool", 0, -44, 54, 8)}`;
const LOGS = `${all("log")}${Array.from({ length: 9 }, (_, i) => `${rect("logl", -1500, i * 74 - 4, 4200, 10)}${l("logd", 6, `M-1500 ${i * 74 + 62}H2700`)}`).join("")}`;
const LAKE = `${rect("sky", 0, 0, 240, 190)}${p("mount", "M0 120L52 52L86 92L138 30L196 104L240 74V150H0Z")}${p("snow", "M52 52L30 80L46 76L56 88L68 74ZM138 30L108 66L126 62L138 78L152 60L166 68Z")}${rect("ice", 0, 136, 240, 54)}${l("iced", 4, "M30 158h52M130 150h70M96 174h60")}${p("pine", "M20 146l12-34 12 34ZM206 146l13-38 13 38Z")}`;
const ROOM = `${LOGS}${p("wood", "M-1500 560H2700V1700H-1500Z")}${p("woodd", "M-1500 552H2700V568H-1500Z")}`;
const TABLE = (x, w) => `${rect("woodd", x + 14, 470, 24, 104)}${rect("woodd", x + w - 38, 470, 24, 104)}${rect("wood", x, 448, w, 26, 6)}${rect("woodl", x, 444, w, 10, 5)}`;
const HUT = k("m-hut", `${ROOM}${g("translate(660 70)", `${rect("woodd", -14, -14, 268, 218, 6)}${LAKE}${l("woodd", 9, "M120 0V190M0 95H240")}`)}${g("translate(478 344) scale(1)", STOVE)}${g("translate(478 262) scale(.92)", KETTLE)}${TABLE(690, 236)}${g("translate(808 368) scale(.7)", TUMBLER(FILL))}
${l("woodd", 9, "M60 214H262")}${p("red", "M84 214H150V330C128 344 106 344 84 330Z")}${l("white", 6, "M84 246H150M84 306H150")}${p("el", "M176 214H240V300H176Z")}${g("translate(1100 190)", `${rect("woodd", -90, 80, 210, 16, 4)}${rect("copperd", -70, 24, 56, 56, 8)}${rect("gray", 2, 10, 44, 70, 6)}${rect("skind", 62, 34, 42, 46, 6)}`)}${rect("woodl", 1010, 470, 190, 90, 8)}${l("woodd", 6, "M1010 500H1200M1010 530H1200M1070 470V560M1138 470V560")}`);

/* ---------- Solid, liquid, gas ---------- */
const CX = 762, CY = 274, CR = 178;
const ROWS = Array.from({ length: 25 }, (_, i) => [CX + ((i % 5) - 2) * 62, CY + (Math.floor(i / 5) - 2) * 62]).filter(([x, y]) => Math.hypot(x - CX, y - CY) < 150);
const SOLID = k("m-solidv", `${ROOM}${g("translate(436 486) scale(1.1)", `${rect("irond", -150, 72, 300, 20, 6)}${rect("iron", -136, 92, 272, 120)}`)}${g("translate(424 486) scale(1.02)", KETTLE)}${k("m-s1", `${lens(CX, CY, CR, ROWS.map(([x, y]) => cu(x, y)).join(""), "M486 452L622 390")}`)}${k("m-s2", ROWS.map(([x, y]) => shake(x, y, 32, 11, 4)).join(""))}`);
/* Fifteen molecules in a round window, all but touching, in no pattern; and the same a moment later. */
const POOL = [[[-141,47,217],[86,-118,30],[41,-14,299],[5,132,54],[-104,-60,341],[43,-66,110],[-82,-117,21],[126,-53,146],[-12,-139,292],[-69,32,259],[112,81,97],[-35,-39,106],[-65,119,148],[127,8,303],[-4,35,238]], [[-140,-45,244],[46,112,257],[-47,-57,58],[88,-109,340],[-132,33,166],[16,-110,110],[-67,-110,167],[-28,126,26],[115,53,18],[128,-56,0],[84,0,212],[13,-27,84],[-5,54,227],[-103,100,296],[-58,29,54]]];
const LIQUID = k("m-liquidv", `${ROOM}${TABLE(330, 236)}${g("translate(446 292) scale(1.36)", TUMBLER(FILL))}${k("m-l1", `${lens(CX, CY, CR, "", "M474 330L586 300")}${k("m-la", POOL[0].map(([x, y, t]) => h2o(CX + x, CY + y, 0.17, t)).join(""))}`)}${k("m-l2", `${POOL[1].map(([x, y, t]) => h2o(CX + x, CY + y, 0.17, t)).join("")}${l("ink", 6, `M${CX - 116} ${CY + 66}q-24-52 10-96m-18 8l19-9l5 20M${CX + 100} ${CY - 70}q26 48-6 92m19-6l-20 8l-6-20`)}`)}`);
const GAS = k("m-gasv", `${ROOM}${g("translate(436 486) scale(1.1)", `${rect("irond", -150, 72, 300, 20, 6)}${rect("iron", -136, 92, 272, 120)}`)}${g("translate(424 486) scale(1.02)", KETTLE)}${lens(CX, CY, CR, "", "M594 412L632 398")}
${k("m-ga", h2o(CX - 100, CY + 38, 0.22, 100))}${k("m-gb", h2o(CX + 4, CY + 46, 0.22, 20))}${k("m-gc", h2o(CX - 46, CY + 120, 0.22, 0))}${k("m-g2", `${trail(CX - 92, CY - 50, 216, 34)}${trail(CX + 88, CY - 64, -38, 34)}${trail(CX + 34, CY + 96, 72, 34)}`)}`);

/* ---------- Warmer ---------- */
const W3 = [420, 630, 840];
const three = (cu3, liq, gas) => `${cu3}${liq}${gas}`;
const cu4 = Array.from({ length: 9 }, (_, i) => [420 + ((i % 3) - 1) * 50, 226 + (Math.floor(i / 3) - 1) * 50]);
const liq4 = [[-37, -51, 265], [48, -27, 358], [-67, -21, 335], [2, -55, 291], [-40, 21, 77], [11, 13, 120], [-11, 51, 359], [60, 29, 156]].map(([x, y, t]) => [630 + x, 226 + y, t]);
const WARM = k("m-warmv", `${all("space")}${W3.map((x) => lens(x, 226, 92, "")).join("")}${three(cu4.map(([x, y]) => cu(x, y, 17)).join(""), liq4.map(([x, y, t]) => h2o(x, y, 0.12, t)).join(""), `${h2o(798, 254, 0.13, 100)}${h2o(886, 184, 0.13, 180)}`)}
${k("m-w0", `${cu4.map(([x, y]) => shake(x, y, 22, 4, 3)).join("")}${liq4.map(([x, y]) => half(x, y, 23, 4, 3)).join("")}${l("ink", 3.5, "M826 248h10M826 262h10M880 212v10M894 212v10")}`)}
${k("m-w2", `${cu4.map(([x, y]) => shake(x, y, 22, 11, 4.5)).join("")}${liq4.map(([x, y]) => half(x, y, 23, 11, 4.5)).join("")}${l("ink", 4.5, "M826 248h36M826 262h36M880 212v30M894 212v30")}`)}
${rect("ink", 330, 462, 600, 58, 29)}${rect("paper", 336, 468, 588, 46, 23)}${o("red", 362, 491, 32)}${rect("red", 370, 480, 200, 22, 11)}${k("m-w1", rect("red", 540, 480, 260, 22, 11))}${l("ink", 4, Array.from({ length: 11 }, (_, i) => `M${430 + i * 46} 506v8`).join(""))}`);

/* ---------- Melting and freezing ---------- */
const CUBE = (x, y, s, t) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${rect("iced", -39, -39, 78, 78, 12)}${rect("ice", -34, -34, 68, 68, 9)}${l("white", 6, "M-20-16H4M-20-16V4")}`);
const MELT = k("m-meltv", `${ROOM}${rect("woodl", -1500, 470, 4200, 18)}${rect("wood", -1500, 486, 4200, 1200)}
${el("water", 430, 474, 104, 15)}${CUBE(400, 430, 1.05, -6)}${CUBE(476, 438, 0.86, 9)}${CUBE(434, 366, 0.8, 4)}
${rect("ink", 594, 62, 72, 382, 36)}${rect("paper", 601, 69, 58, 368, 29)}${o("red", 630, 440, 46)}${o("ink", 630, 440, 46, ' fill-opacity="0"')}${rect("red", 618, 252, 24, 170, 10)}${l("ink", 4, [100, 138, 176, 214, 290, 328, 366].map((y) => `M604 ${y}h14M642 ${y}h14`).join(""))}
${k("m-m3", `${g("translate(866 366)", TUMBLER(`${FILL}${p("ice", "M-54-44H54L52-8C30 6-30 6-52-8Z")}${l("iced", 5, "M-36-26l16 12M8-32l18 16M-8-18l10 10M34-30l8 12")}`))}`)}${k("m-m4", l("ink", 6, "M336 252H596M664 252H936", ' stroke-dasharray="1 14"'))}${l("ink", 6, "M602 252h20M640 252h18")}`);
const MELTT = k("m-tm", `${k("m-m1", `${rect("paper", 478, 226, 104, 52, 14, ' opacity=".96"')}${say(530, 264, "0 C", 34)}`)}${k("m-m2", `${rect("paper", 674, 226, 112, 52, 14, ' opacity=".96"')}${say(730, 264, "32 F", 34)}`)}`);

/* ---------- Boiling, by the sea and on a mountain ---------- */
const POT = `${p("flame", "M-56 122C-62 100-38 96-38 78C-20 88-22 100-14 106C-8 98-8 90-10 82C14 92 12 102 16 110C24 104 26 98 24 90C50 104 52 116 46 122Z")}${p("flamel", "M-28 122C-30 110-18 106-16 98C-2 106 0 112 4 116C10 112 12 108 12 104C24 112 24 118 20 122Z")}${l("irond", 10, "M-84 122H84")}${p("grayd", "M-84-46H84V52C84 66 76 72 62 72H-62C-76 72-84 66-84 52Z")}${p("water", "M-76-24H76V50C76 60 70 64 60 64H-60C-70 64-76 60-76 50Z")}${[[-48, 40, 8], [-20, 20, 11], [14, 44, 9], [44, 18, 12], [-4, -8, 9], [-54, 2, 9], [58, 46, 7], [26, -10, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v("white")}" fill-opacity=".45" stroke="${v("white")}" stroke-width="3"/>`).join("")}${l("grayd", 12, "M-84-30H-108M84-30H108")}${rect("gray", -90, -54, 180, 12, 6)}`;
const BOIL = k("m-boilv", `${all("sky")}${p("water", "M-1500 330H2700V1700H-1500Z")}${l("white", 6, "M330 366h50M440 392h60M20 372h70M160 400h60M230 356h40M700 372h60M860 404h50M980 360h70M1130 396h60", ' opacity=".7"')}${p("sand", "M-1500 452C-600 430 200 470 640 446S2000 440 2700 452V1700H-1500Z")}${g("translate(472 384)", POT)}
${k("m-b2", `${rect("sky", 630, -900, 2100, 2600)}${p("mount", "M620 560L640 330L716 214L760 262L836 120L930 262L1010 190L1140 330L1260 250L1500 420V1700H620Z")}${p("snow", "M836 120L786 212L808 204L826 232L848 200L872 220L886 194ZM716 214L684 264L704 260L718 278L742 244ZM1010 190L970 230L992 232L1010 254L1040 226ZM1260 250L1216 280L1244 284L1262 304L1300 280Z")}${p("snowd", "M620 470C760 440 900 470 1040 452S1400 460 2700 470V1700H620Z")}${p("snow", "M620 494C780 470 900 500 1060 480S1500 490 2700 494V1700H620Z")}${p("snowd", "M620 560C760 540 880 562 1040 550S1500 548 2700 556V1700H620Z", ' opacity=".8"')}${g("translate(788 404)", POT)}${rect("paper", 616, -900, 28, 2600)}`)}`);
const BOILT = k("m-tb", `${k("m-b1", `${rect("paper", 396, 226, 152, 58, 16, ' opacity=".96"')}${say(472, 268, "100 C", 38)}`)}${k("m-b2", `${rect("paper", 722, 248, 132, 58, 16, ' opacity=".96"')}${say(788, 290, "93 C", 38)}`)}`);

/* ---------- The cloud over the kettle ---------- */
const PUFF = `${p("snowd", "M-96 26C-128 20-126-30-88-36C-86-84-30-96-6-60C16-98 82-86 84-38C122-36 128 18 94 28C70 52 30 40 10 34C-20 54-66 48-96 26Z")}${p("white", "M-86 14C-112 10-108-26-76-28C-72-70-26-80-6-46C16-82 70-74 70-30C102-28 106 8 82 16C60 34 30 26 10 20C-18 38-60 34-86 14Z")}`;
const drop = (x, y, r) => `${o("waterd", x, y, r)}${o("water", x, y, r - 4)}${l("white", 4, `M${x - r * 0.45} ${y - r * 0.1}q${r1(r * 0.05)} ${r1(-r * 0.35)} ${r1(r * 0.4)} ${r1(-r * 0.42)}`)}`;
const KET = k("m-kettlev", `${ROOM}${g("translate(446 486) scale(1.24)", `${rect("irond", -1200, 82, 1350, 20, 6)}${rect("iron", -136, 102, 272, 90)}`)}${g("translate(424 484) scale(1.18)", KETTLE)}${k("m-k0", l("ink", 5, "M640 376L672 350M648 392L686 366", ' stroke-dasharray="1 11"'))}${k("m-k1", `${g("translate(744 288) scale(.96)", PUFF)}${g("translate(830 198) scale(.6)", PUFF)}`)}
${k("m-k2", `${lens(500, 170, 132, [[454, 116, 26], [524, 106, 19], [566, 152, 24], [494, 170, 30], [430, 188, 20], [548, 214, 28], [474, 242, 23], [586, 206, 13], [420, 146, 12]].map((a) => drop(...a)).join(""), "M630 204L694 268")}`)}`);

/* ---------- Sweat ---------- */
const SKIN = "M-1500 482C-600 452 100 420 420 416C540 414 640 426 730 437C746 404 800 391 849 403C896 414 924 448 918 490C912 536 862 560 811 554C780 550 750 540 728 523C620 540 520 554 420 560C100 576-600 592-1500 612Z";
const ARM = `${p("skind", "M-1500 470C-600 440 100 408 420 404C540 402 640 414 724 424C742 392 800 378 852 392C906 404 936 444 930 492C924 546 868 572 810 566C776 562 744 552 724 536C620 552 520 566 420 572C100 588-600 604-1500 624Z")}${p("skin", SKIN)}${l("skind", 7, "M828 452C858 446 892 452 912 464M822 484C856 480 890 486 914 494M826 518C852 516 880 520 898 526M752 420C786 424 812 440 806 462C800 480 774 478 752 468")}`;
const BEADS = [[346, 418], [414, 414], [482, 414], [550, 418], [618, 424], [684, 430], [270, 420], [190, 424], [110, 428], [30, 432]];
const bead = (x, y) => `${p("waterd", `M${x - 21} ${y + 6}C${x - 22} ${y - 26} ${x + 22} ${y - 26} ${x + 21} ${y + 6}Z`)}${p("water", `M${x - 16} ${y + 2}C${x - 16} ${y - 19} ${x + 16} ${y - 19} ${x + 16} ${y + 2}Z`)}${l("white", 4, `M${x - 7} ${y - 6}q3-6 8-6`)}`;
const UP = [[392, 246, 20], [498, 168, 150], [586, 268, -40], [686, 170, 80], [782, 262, 200], [880, 178, 10]];
const waves = (x, y) => l("red", 5, `M${x + 34} ${y + 14}q-8-10 0-20t0-20M${x + 48} ${y + 18}q-8-10 0-20t0-20`);
const SWEAT = k("m-sweatv", `${all("space")}${ARM}${k("m-e3", `<g clip-path="url(#~arm)">${cloud("cool", 540, 490, 300).repeat(2)}</g>`)}${k("m-e0", BEADS.map((a) => bead(...a)).join(""))}${k("m-e4", BEADS.filter((_, i) => i % 3 === 0).map((a) => bead(...a)).join(""))}${k("m-e1", UP.map(([x, y, t]) => `${h2o(x, y, 0.2, t)}${l("ink", 4, `M${x} ${y + 82}V${y + 58}M${x - 7} ${y + 65}L${x} ${y + 56}L${x + 7} ${y + 65}`)}`).join(""))}${k("m-e2", UP.map(([x, y]) => waves(x, y)).join(""))}${say(930, 612, "Not to scale", 21, "ink", "end")}`);

/* ---------- Ice ---------- */
/* Two glasses with straight sides. The water stands 220 high in its own, and as ice 240, which is 9 percent more. */
const JAR = (x, h, c, d) => `${rect("glass", x - 78, 150, 156, 330, 14, ' opacity=".45"')}${rect(d, x - 72, 474 - h, 144, h, 8)}${rect(c, x - 66, 480 - h, 132, h - 12, 6)}`;
const RIMJ = (x) => `${l("glassd", 6, `M${x - 78} 150V466C${x - 78} 474 ${x - 72} 480 ${x - 64} 480H${x + 64}C${x + 72} 480 ${x + 78} 474 ${x + 78} 466V150`)}${l("white", 7, `M${x - 56} 180V420`, ' opacity=".6"')}`;
const RING = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3 - 0.52; return [630 + 60 * Math.cos(a), 124 + 60 * Math.sin(a), i * 60 - 52]; });
const ICE = k("m-icev", `${ROOM}${rect("woodl", -1500, 480, 4200, 18)}${rect("wood", -1500, 496, 4200, 1200)}${JAR(440, 220, "water", "waterd")}${RIMJ(440)}${k("m-i1", `${JAR(820, 240, "ice", "iced")}${l("iced", 5, "M776 290l22 30M830 270l14 26M864 340l-18 24M784 390l24 10")}${RIMJ(820)}${l("ink", 5, "M362 254H898", ' stroke-dasharray="1 12"')}`)}
${k("m-i3", `${all("sky")}${p("mount", "M-1500 260L-200 110L60 200L240 70L420 190L560 120L700 210L900 60L1080 190L1240 100L1500 220L2700 120V400H-1500Z")}${p("snow", "M240 70L176 122L210 116L240 150L276 112L310 126ZM900 60L826 122L866 116L900 154L938 112L976 122ZM560 120L516 150L544 148L562 168L590 142Z")}${p("water", "M-1500 292H2700V1700H-1500Z")}${p("waterd", "M-1500 470C-600 450 200 490 800 466S2000 460 2700 470V1700H-1500Z", ' opacity=".5"')}${g("translate(560 9)", `${p("iced", "M-150 274L-90 262L20 266L120 260L178 276L190 330L160 430L70 500L-30 512L-120 450L-172 350Z")}${p("ice", "M-142 280L-88 269L20 273L118 267L170 282L181 330L152 424L66 492L-28 503L-113 444L-163 350Z")}${l("white", 8, "M-118 300L-70 292M40 296L96 290")}${l("iced", 5, "M-60 340L-20 420M60 330L30 390M100 380L80 440")}`)}${p("water", "M-1500 292H2700V512H-1500Z", ' opacity=".42"')}${l("white", 6, "M-1500 292H386M752 292H2700", ' opacity=".85"')}`)}
${k("m-i2", `${lens(630, 124, 104, RING.map((a) => h2o(a[0], a[1], 0.125, a[2])).join(""), "M700 196L796 318")}`)}`);

/* ---------- Plasma ---------- */
const PIECE = [[560, 422], [694, 400], [612, 532], [718, 510]];
const LOOSE = [[632, 460], [540, 490], [742, 452]];
const PLASMA = k("m-plasmav", `${all("storm")}${p("stormd", "M-1500-900H2700V60C2300 130 2000 40 1700 110S1200 60 960 116S620 50 420 110S60 60-200 120S-900 40-1500 110Z")}${p("pine", "M-1500 520C-900 470-200 540 300 500S900 480 1260 520S2000 490 2700 520V1700H-1500Z")}${l("sunl", 18, "M470 100L424 226L478 250L416 384L456 398L404 512M424 226L360 290L372 342M416 384L486 456")}${l("white", 8, "M470 100L424 226L478 250L416 384L456 398L404 512M424 226L360 290L372 342M416 384L486 456")}${l("sunl", 12, "M150 96L116 210L160 232L104 372")}${l("white", 5, "M150 96L116 210L160 232L104 372")}
${k("m-p1", `${p("ink0", "M640-900H2700V1700H640Z")}${rect("paper", 634, -900, 12, 2600)}${l("white", 4, "M690 90h.1M760 560h.1M900 70h.1M930 540h.1M1030 110h.1M1180 60h.1M1220 420h.1M1080 560h.1M680 480h.1")}${cloud("sun", 806, 250, 210).repeat(2)}${o("sun", 806, 250, 116)}${o("sunl", 806, 250, 84, ' opacity=".55"')}`)}
${k("m-p2", `${lens(640, 470, 140, "")}${PIECE.map(([x, y]) => `${cloud("el", x, y, 48).repeat(2)}${nuc(x, y, 7)}`).join("")}`)}${k("m-p3", `${PIECE.slice(0, 3).map(([x, y]) => `${rect("paper", x - 17, y - 50, 34, 30, 8, ' opacity=".96"')}${l("ink", 5, `M${x - 8} ${y - 35}H${x + 8}M${x} ${y - 43}V${y - 27}`)}`).join("")}${LOOSE.map(([x, y]) => `${o("ink0", x, y, 12)}${o("dot", x, y, 9)}`).join("")}`)}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t) => `${rect("paper", x, y, w, 42, 21, ' opacity=".94"')}${say(x + w / 2, y + 30, t)}`;
const NAMES = k("m-names", `${k("m-n1", plate(968, 253, 184, "Copper atoms"))}${k("m-n2", plate(968, 253, 110, "Water"))}${k("m-n3", plate(968, 253, 176, "Water vapor"))}${k("m-n4", `${plate(362, 344, 116, "Copper")}${plate(580, 344, 100, "Water")}${plate(756, 344, 168, "Water vapor")}`)}${k("m-n5", `${plate(250, 540, 136, "By the sea")}${plate(1000, 540, 190, "On a mountain")}`)}${k("m-n6", plate(690, 420, 176, "Water vapor"))}${k("m-n7", `${plate(384, 520, 112, "Water")}${k("m-i1", plate(738, 520, 164, "Water, as ice"))}`)}`);

export const svg = `<svg class="m-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${["oxy", "hyd", "copper", "el", "cool", "sun"].map(fade).join("")}<clipPath id="~arm"><path d="${SKIN}"/></clipPath></defs>
${HUT}${SOLID}${LIQUID}${GAS}${WARM}${MELT}${BOIL}${KET}${SWEAT}${ICE}${PLASMA}${k("m-tags", `${MELTT}${BOILT}`)}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".m-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { solid: ".m-solidv", liquid: ".m-liquidv", gas: ":is(.m-gasv,.m-n3)", warm: ":is(.m-warmv,.m-n4)", melt: ":is(.m-meltv,.m-tm)", boil: ":is(.m-boilv,.m-tb)", kettle: ".m-kettlev", sweat: ".m-sweatv", ice: ".m-icev", plasma: ".m-plasmav" };
/* Each name shows in its own scene, at its own states. */
const PLATES = { "m-n1": ["solid", 1, 2], "m-n2": ["liquid", 1, 2], "m-n5": ["boil", 2], "m-n6": ["kettle", 0], "m-n7": ["ice", 0, 1] };
export const css = `${S}{${vars(LIGHT)};--m-ink0:#1E1B30}[data-theme="dark"] ${S}{${vars(DARK)};--m-ink0:#12101F}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.m-solidv,.m-liquidv,.m-gasv,.m-warmv,.m-meltv,.m-tm,.m-boilv,.m-tb,.m-kettlev,.m-sweatv,.m-icev,.m-plasmav,.m-s1,.m-s2,.m-l1,.m-l2,.m-g2,.m-w1,.m-w2,.m-m1,.m-m2,.m-m3,.m-m4,.m-b1,.m-b2,.m-k1,.m-k2,.m-e1,.m-e2,.m-e3,.m-e4,.m-i1,.m-i2,.m-i3,.m-p1,.m-p2,.m-p3,.m-n1,.m-n2,.m-n3,.m-n4,.m-n5,.m-n6,.m-n7){opacity:0}
${on("view", Object.keys(VIEW), ".m-hut", "opacity:0")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
${Object.entries(PLATES).map(([c, [w, ...xs]]) => `${S}[data-view="${w}"]${at(w, ...xs)} .${c}{opacity:1}`).join("")}
${on("solid", [1, 2], ".m-s1", "opacity:1")}${on("solid", [2], ".m-s2", "opacity:1")}
${on("liquid", [1, 2], ".m-l1", "opacity:1")}${on("liquid", [2], ".m-l2", "opacity:1")}${on("liquid", [2], ".m-la", "opacity:0")}
${on("gas", [1, 2], ".m-ga", "transform:translate(8px,-88px)")}${on("gas", [1, 2], ".m-gb", "transform:translate(100px,-124px)")}${on("gas", [1, 2], ".m-gc", "transform:translate(80px,-24px)")}${on("gas", [2], ".m-g2", "opacity:1")}
${on("warm", [1, 2], ".m-w1", "opacity:1")}${on("warm", [2], ".m-w2", "opacity:1")}${on("warm", [2], ".m-w0", "opacity:0")}
${[1, 2, 3, 4].map((i) => on("melt", [1, 2, 3, 4].filter((n) => n >= i), `.m-m${i}`, "opacity:1")).join("")}
${on("boil", [1, 2], ".m-b1", "opacity:1")}${on("boil", [2], ".m-b2", "opacity:1")}
${on("kettle", [1, 2], ".m-k1", "opacity:1")}${on("kettle", [2], ".m-k2", "opacity:1")}
${on("sweat", [1, 2, 3], ".m-e1", "opacity:1")}${on("sweat", [2, 3], ".m-e2", "opacity:1")}${on("sweat", [3], ":is(.m-e3,.m-e4)", "opacity:1")}${on("sweat", [3], ".m-e0", "opacity:0")}
${on("ice", [1, 2, 3], ".m-i1", "opacity:1")}${on("ice", [2], ".m-i2", "opacity:1")}${on("ice", [3], ".m-i3", "opacity:1")}
${on("plasma", [1, 2, 3], ".m-p1", "opacity:1")}${on("plasma", [2, 3], ".m-p2", "opacity:1")}${on("plasma", [3], ".m-p3", "opacity:1")}
${on("names", ["off"], ".m-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .m-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "hut", solid: 0, liquid: 0, gas: 0, warm: 0, melt: 0, boil: 0, kettle: 0, sweat: 0, ice: 0, plasma: 0 };
export const story = {
  id: "states", title: "States of matter", after: "", ages: "Age 11 and up", grain: "line",
  about: "Solid, liquid, gas, and a fourth, from a kettle in a hut to the Sun.",
  start: { set: { ...START }, look: "Inside a log hut in winter, a copper kettle stands on a stove, and a glass of water on a table. Through the window are snowy mountains and a frozen lake." },
  pages: [
    { lines: ["A solid keeps its shape: its particles are close together, and they shake in place."], beats: [
      b(0, 1, { view: "solid" }, "The copper kettle, close by. Copper is a solid.", "", "turn"),
      b(0, 6, { solid: 1 }, "A round window into the copper shows rows of atoms, close together. Particles here are the atoms, molecules, or ions that a thing is made of.", "", "pop", 2),
      b(0, 12, { solid: 2 }, "Small curved marks stand by each atom. The atoms shake, and none leaves its place.", "A copper kettle on a stove. A round window shows its atoms in rows, close together, with marks that show them shaking in place.", "low")] },
    { lines: ["A liquid takes the shape of its glass: its particles touch, but slip past one another."], beats: [
      b(0, 1, { view: "liquid" }, "The glass of water on the table. Water is a liquid.", "", "turn"),
      b(0, 9, { liquid: 1 }, "A round window into the water shows its molecules, close together and in no pattern.", "", "pop", 2),
      b(0, 12, { liquid: 2 }, "Two curved arrows show molecules that slip past their neighbors.", "A glass of water. A round window shows its molecules, close together in no pattern, and arrows show how they slip past one another.", "low")] },
    { lines: ["A gas fills all the room it has: its particles fly about, far apart."], beats: [
      b(0, 1, { view: "gas" }, "Water in the kettle has become a gas, water vapor. A round window shows three of its molecules, close to one side.", "", "turn"),
      b(0, 5, { gas: 1 }, "They have spread through the whole of the window.", "", "pop", 2),
      b(0, 10, { gas: 2 }, "Lines behind them show that they fly, each its own way.", "A copper kettle on a stove. A round window shows three molecules of water vapor, far apart, flying in different directions.", "bright")] },
    { lines: ["When any of the three gets warmer, its particles move faster, on average."], beats: [
      b(0, 4, { view: "warm" }, "Three round windows show copper, water, and water vapor, over a thermometer. Short marks show how their particles move.", "", "turn"),
      b(0, 6, { warm: 1 }, "The red line of the thermometer grows longer: all three are warmer now.", "", "pop", 2),
      b(0, 10, { warm: 2 }, "The marks are longer in all three. The copper is still a solid, the water a liquid, and the vapor a gas.", "Three round windows show the particles of copper, water, and water vapor, with long marks of motion. The thermometer under them stands high.", "bright")] },
    { lines: ["Ice melts at 0 C, or 32 F, and fresh water freezes at the same temperature."], beats: [
      b(0, 0, { view: "melt" }, "Pieces of ice melt beside a large thermometer. A little water is under them.", "", "turn"),
      b(0, 4, { melt: 1 }, "The red line stands at 0 C. Ice can be far colder than this. Here it melts.", "", "pop", 0),
      b(0, 7, { melt: 2 }, "On the other side the same mark reads 32 F.", "", "pop", 2),
      b(0, 11, { melt: 3 }, "A glass of water stands on the right, with ice across its top.", "", "pop", 4),
      b(0, 14, { melt: 4 }, "One dotted line runs through the mark from side to side, for the ice that melts and the water that freezes.", "A thermometer at 0 C, which is 32 F. On the left ice melts, and on the right water freezes. A dotted line at the mark joins the two.", "bright")] },
    { lines: ["Water boils at 100 C at sea level, and at a lower temperature on a mountain."], beats: [
      b(0, 1, { view: "boil" }, "A pot of water boils on a beach.", "", "turn"),
      b(0, 4, { boil: 1 }, "Over it is written 100 C.", "", "pop", 2),
      b(0, 11, { boil: 2 }, "Another pot boils on a snowy mountain, about 7,000 feet up, at 93 C. The air presses less on the water up there.", "Two pots of boiling water. The one on a beach boils at 100 C, and the one on a mountain at 93 C.", "bright")] },
    { lines: ["Water vapor cannot be seen: the white cloud over a kettle is tiny drops of water."], beats: [
      b(0, 1, { view: "kettle" }, "The kettle boils. Dotted lines at its spout stand for the vapor that comes out, which nobody can see.", "", "turn"),
      b(0, 7, { kettle: 1 }, "A white cloud hangs a little way from the spout.", "", "pop", 2),
      b(0, 13, { kettle: 2 }, "A round window into the cloud shows drops of water, each made of a great many molecules.", "A copper kettle with a white cloud a little way from its spout. A round window shows that the cloud is made of drops of water.", "low")] },
    { lines: ["When sweat turns to vapor it takes heat with it, and so it cools you."], beats: [
      b(0, 1, { view: "sweat" }, "Beads of sweat stand on an arm.", "", "turn"),
      b(0, 4, { sweat: 1 }, "Molecules of water leave the beads and rise.", "", "pop", 2),
      b(0, 7, { sweat: 2 }, "Red waves go with them, for the heat that they carry away.", "", "low"),
      b(0, 13, { sweat: 3 }, "Fewer beads are left, and a blue tint on the arm shows that the skin is cooler.", "An arm with a few beads of sweat and a blue tint, which shows that it is cooler. Above it, molecules of water rise, and red waves of heat go with them.", "bright")] },
    { lines: ["The same water takes up more room as ice, and so the ice floats."], beats: [
      b(0, 2, { view: "ice" }, "A straight glass holds some water.", "", "turn"),
      b(0, 8, { ice: 1 }, "Beside it is the same water as ice. A dotted line at the height of the water shows that the ice stands higher, by about 9 percent.", "", "pop", 2),
      b(0, 10, { ice: 2 }, "A round window shows that in ice the molecules stand in a six-sided pattern.", "", "pop", 4),
      b(0, 13, { ice: 3 }, "A block of ice floats on a lake. Most of it is under the water.", "A block of ice floats on a mountain lake. Only a small part of it stands above the water.", "bright")] },
    { lines: ["Lightning and the Sun are plasma, a fourth state, where electrons have come away from atoms."], beats: [
      b(0, 0, { view: "plasma" }, "Lightning strikes over dark hills at night.", "", "turn"),
      b(0, 3, { plasma: 1 }, "Beside it is the Sun, in black space.", "", "pop", 2),
      b(0, 5, { plasma: 2 }, "A round window shows four atoms, each a nucleus in its blue cloud of electrons.", "", "pop", 4),
      b(0, 13, { plasma: 3 }, "White dots, for electrons, are loose among them now. Three of the four have lost one each, and have plus signs. One is still whole.", "Lightning on the left and the Sun on the right. A round window between them shows plasma: ions with plus signs, one whole atom, and electrons loose among them.", "bright")] },
  ],
  cover: { ...START, view: "kettle", kettle: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
