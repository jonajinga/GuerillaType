/* Bonds: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    table, share, water, carbon, ion, salt, grain, copper, drop
     data-ring    0 to 4      the water, the salt, and the pan marked; and at the end a drop on the glass
     data-share   0 to 2      two atoms come near, and one cloud lies around both nuclei
     data-water   0 to 2      an arrow at each place where electrons are shared
     data-carbon  0 to 3      four hydrogen atoms, a chain, a ring
     data-ion     0 to 2      an electron leaves one atom, and joins another
     data-salt    0 to 3      electrons leave the sodium atoms, join the chlorine atoms, and the ions draw together
     data-grain   0 to 2      the order of its ions, and arrows for how it goes on
     data-copper  0 to 3      electrons that all the atoms share, their movement, and a lamp in a loop of wire
     data-drop    0, 1        the pull between molecules
     data-names   off         the check takes the names away

   Clouds have no edge, no ring, and no line between nuclei. Clouds that share run into one another, and
   those of ions stay side by side. Ions of salt are never shown as one pair, since salt has no such
   molecule. A white dot stands for one electron, since no atom here is white, and shows no path. Dotted lines in the drop are signs for
   a pull, from a hydrogen atom of one molecule to the oxygen atom of the next, and never inside one. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--b-${n})`;
const LIGHT = { paper: "#F7F3E8", ink: "#26304E", space: "#E7EEF6", wall: "#DCE8DF", walld: "#C4D6CA", wood: "#C08A58", woodd: "#8F5F37", woodl: "#D9AC7C", sky: "#B4DDEE", white: "#FFFFFF", water: "#7CC4E2", waterd: "#3E8DB8", gray: "#A9AFBB", grayd: "#6E7688", grayl: "#DDE1E8", copper: "#C9703F", copperd: "#8E4423", copperl: "#E9A477", el: "#3F7FD0", oxy: "#7A5FC7", hyd: "#3F9FC0", car: "#5A6478", na: "#E09A2B", cl: "#4F9A54", pro: "#D8442F", gold: "#F6C944", sea: "#CDE8F3", surf: "#CDE8F3", dot: "#FFFFFF", red: "#D8442F", green: "#5FA35C", greend: "#356F40" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", space: "#141C33", wall: "#26355A", walld: "#33446E", wood: "#96663C", woodd: "#5F3F24", woodl: "#B5824F", sky: "#3A5F8C", white: "#E6EDF6", water: "#4F9CC0", waterd: "#A6DBF2", gray: "#98A0B0", grayd: "#59617A", grayl: "#CBD1DC", copper: "#BF6A3C", copperd: "#7F3C1E", copperl: "#E29C70", el: "#6CA6F2", oxy: "#A48CEB", hyd: "#5FC1E0", car: "#A3ADC2", na: "#EDB04C", cl: "#7CC47F", pro: "#FF7B62", gold: "#F6CF5A", sea: "#17304F", surf: "#8CC8E2", dot: "#FFFFFF", red: "#E05A45", green: "#4F8F50", greend: "#2B5C36" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--b-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");
const NOTE = say(930, 612, "Not to scale", "end", 21);

const fade = (c) => `<radialGradient id="~${c}"><stop offset="0" style="stop-color:${v(c)};stop-opacity:.72"/><stop offset=".55" style="stop-color:${v(c)};stop-opacity:.4"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/></radialGradient>`;
const cloud = (c, x, y, r, s = r) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r}" ry="${s}" fill="url(#~${c})"/>`;
const nuc = (x, y, r = 7) => `${o("white", x, y, r + 3)}${o("pro", x, y, r)}`;
const atom = (c, x, y, r) => `${cloud(c, x, y, r)}${cloud(c, x, y, r)}${nuc(x, y)}`;
const dot = (x, y, r = 11) => `${o("ink0", x, y, r + 1)}${o("dot", x, y, r - 2)}`;
const mole = (x, y, s, t = 0) => g(`translate(${r1(x)} ${r1(y)}) rotate(${t}) scale(${s})`, `${cloud("hyd", -114, 89, 118)}${cloud("hyd", 114, 89, 118)}${cloud("oxy", 0, 0, 176)}${cloud("oxy", 0, 0, 176)}${nuc(-114, 89, 7)}${nuc(114, 89, 7)}${nuc(0, 0, 10)}`);
/* The sign of a whole ion, on a plate, so that it is not taken for a proton or an electron. */
const sign = (x, y, plus, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${rect("paper", -30, -26, 60, 52, 12, ' opacity=".95"')}${l("ink", 7, `M-14 0H14${plus ? "M0-14V14" : ""}`)}`);
const arrow = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, l("ink", 8, "M0 226V8M-17 27L0 6L17 27"));
const mark = (x, y, a, b) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="34" fill="none" stroke="${v("ink")}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 14"/>`;

/* ---------- The kitchen table ---------- */
const GLASS = `${p("white", "M372 262H508L494 486C493 496 486 500 478 500H402C394 500 387 496 386 486Z", ' opacity=".45"')}${p("water", "M378 330H502L492 482C491 490 486 493 478 493H402C394 493 389 490 388 482Z")}${el("surf", 440, 330, 62, 9)}${l("waterd", 5, "M372 262H508L494 486C493 496 486 500 478 500H402C394 500 387 496 386 486Z")}${l("white", 7, "M394 286L404 460", ' opacity=".75"')}`;
const SHAKER = g("translate(630 408) scale(1.48)", `${p("grayl", "M-30-26H30L38 56C38 60 35 62 32 62H-32C-35 62-38 60-38 56Z")}${p("white", "M-33 4H33L37 56C37 58 35 60 32 60H-32C-35 60-37 58-37 56Z")}${p("grayd", "M-32-26C-32-50-18-60 0-60S32-50 32-26Z")}${[[-13, -42], [0, -48], [13, -42], [-6, -35], [7, -35]].map(([x, y]) => o("ink0", x, y, 3.3)).join("")}${l("gray", 3, "M-30-26H30L38 56C38 60 35 62 32 62H-32C-35 62-38 60-38 56Z")}`);
const PAN = `${p("copperd", "M882 414L972 384C984 380 988 398 976 402L884 434Z")}${p("copper", "M726 404H896V470C896 490 884 500 866 500H756C738 500 726 490 726 470Z")}${p("copperl", "M744 420H764V480C752 478 744 470 744 456Z")}${p("copperd", "M718 394H904V410H718Z")}${o("copperd", 880, 430, 5)}${o("copperd", 880, 446, 5)}`;
const BASE = `${all("wall")}${p("walld", "M-1500 400H2700V520H-1500Z")}${rect("white", 40, 60, 236, 250, 8)}${rect("sky", 54, 74, 208, 222, 4)}${p("green", "M54 250C100 214 150 236 190 226S250 240 262 236V296H54Z")}${l("white", 9, "M158 74V296M54 184H262")}${l("woodd", 9, "M1026 150H1216")}${l("grayd", 5, "M1066 154V176M1156 154V176")}${p("red", "M1036 176H1106V330H1036Z")}${l("white", 6, "M1036 206H1106M1036 300H1106")}${p("green", "M1128 176H1190V300H1128Z")}${p("wood", "M-1500 492H2700V1700H-1500Z")}${p("woodl", "M-1500 484H2700V506H-1500Z")}${l("woodd", 4, "M-1500 556H2700M-1500 610H2700", ' opacity=".5"')}`;
const DROPS = `${p("waterd", "M508 372C520 392 526 400 526 410A15 15 0 0 1 496 410C496 400 498 392 508 372Z")}${p("water", "M509 380C518 396 522 402 522 410A11 11 0 0 1 500 410C500 402 502 396 509 380Z")}${o("white", 507, 408, 3)}`;
const TABLE = k("b-table", `${BASE}${GLASS}${SHAKER}${PAN}${k("b-r1", mark(358, 244, 166, 272))}${k("b-r2", mark(560, 306, 140, 210))}${k("b-r3", mark(708, 366, 224, 150))}${k("b-r4", DROPS)}`);

/* ---------- Two atoms share ---------- */
const SHARE = k("b-share", `${all("space")}${k("b-sa", atom("el", 452, 315, 150))}${k("b-sb", atom("el", 808, 315, 150))}${k("b-both", `${cloud("el", 630, 315, 256, 180)}${cloud("el", 555, 315, 140)}${cloud("el", 705, 315, 140)}${nuc(555, 315)}${nuc(705, 315)}`)}${NOTE}`);

/* ---------- Water ---------- */
const WATER = k("b-water", `${all("space")}${mole(630, 270, 1.22)}${k("b-w1", arrow(556, 321, 142))}${k("b-w2", arrow(704, 321, -142))}${NOTE}`);

/* ---------- Carbon ---------- */
const HEX = [0, 1, 2, 3, 4, 5].map((i) => [630 + 142 * Math.sin((i * Math.PI) / 3), 312 - 142 * Math.cos((i * Math.PI) / 3)]);
const chain = Array.from({ length: 9 }, (_, i) => [118 + i * 128, i % 2 ? 266 : 364]);
const CARBON = k("b-carbon", `${all("space")}${k("b-c1", `${k("b-ch", [[630, 162], [630, 468], [477, 315], [783, 315]].map(([x, y]) => atom("hyd", x, y, 104)).join(""))}${atom("car", 630, 315, 150)}`)}${k("b-c2", chain.map(([x, y]) => atom("car", x, y, 118)).join(""))}${k("b-c3", HEX.map(([x, y]) => atom("car", x, y, 116)).join(""))}${NOTE}`);

/* ---------- Ions ---------- */
const ION = k("b-ion", `${all("space")}${atom("na", 478, 315, 140)}${atom("cl", 782, 315, 140)}${k("b-id", dot(560, 262, 14))}${k("b-ip", sign(478, 128, true, 1.25))}${k("b-im", sign(782, 128, false, 1.25))}${NOTE}`);

/* ---------- Salt: several of each ---------- */
const SPREAD = [[400, 150, 1], [630, 138, 0], [860, 158, 1], [410, 446, 0], [640, 470, 1], [850, 440, 0]];
const NEAR = [[446, 222], [630, 222], [814, 222], [446, 406], [630, 406], [814, 406]];
/* Each has its place in the order: a sodium atom beside chlorine atoms, and never two alike side by side. */
const PLACE = [0, 1, 2, 3, 4, 5];
const SALTS = PLACE.map((i) => { const [x, y, na] = SPREAD[i]; return k(`b-a${i + 1}`, `${atom(na ? "na" : "cl", x, y, 92)}${na ? k("b-sp", sign(x, y - 52, true, 0.72)) : k("b-sm", sign(x, y - 52, false, 0.72))}`); }).join("");
const HOPS = [[0, 1], [2, 5], [4, 3]].map(([a, c], i) => k(`b-d${i + 1}`, dot(SPREAD[a][0] + 34, SPREAD[a][1] + 28, 12))).join("");
const HOPTO = [[0, 1], [2, 5], [4, 3]].map(([a, c]) => [SPREAD[c][0] - 30 - SPREAD[a][0] - 34, SPREAD[c][1] + 30 - SPREAD[a][1] - 28]);
const SALT = k("b-salt", `${all("space")}${SALTS}${HOPS}${NOTE}`);

/* ---------- A grain of salt ---------- */
const ionAt = (x, y, na) => `${cloud(na ? "na" : "cl", x, y, 36)}${cloud(na ? "na" : "cl", x, y, 36)}${l("ink", 5, `M${x - 9} ${y}H${x + 9}${na ? `M${x} ${y - 9}V${y + 9}` : ""}`)}`;
const BOARD = Array.from({ length: 49 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return ionAt(702 + (c - 3) * 62, 262 + (r - 3) * 62, (c + r) % 2 === 0); }).join("");
const grain = (x, y, s, t) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${p("gray", "M-50-34L6-52L54-30L50 34L-6 52L-54 30Z")}${p("white", "M-46-31L6-47L50-28L-4-10Z")}${p("grayl", "M-46-28L-6-8L-8 46L-50 28Z")}`);
const GRAIN = k("b-grain", `${all("wall")}${p("wood", "M-1500 400H2700V1700H-1500Z")}${p("woodl", "M-1500 392H2700V412H-1500Z")}${[[80, 520, 0.5, 20], [170, 560, 0.44, -30], [250, 500, 0.5, 60], [1080, 540, 0.5, 10], [1190, 500, 0.46, 70], [980, 588, 0.42, -20], [560, 590, 0.42, 40], [350, 592, 0.4, 5], [690, 596, 0.38, -14]].map((a) => grain(...a)).join("")}${grain(414, 474, 1.32, 0)}
${k("b-g1", `<clipPath id="~w"><circle cx="702" cy="262" r="206"/></clipPath>${l("ink", 4, "M452 432L528 372")}${o("ink", 702, 262, 214)}${o("space", 702, 262, 207)}<g clip-path="url(#~w)">${BOARD}</g>`)}${k("b-g2", [[702, 34, 0], [702, 490, 180], [474, 262, -90], [930, 262, 90]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, `${l("paper", 20, "M0 42V0M-18 18L0-2L18 18")}${l("ink", 9, "M0 42V0M-18 18L0-2L18 18")}`)).join(""))}`);

/* ---------- Copper ---------- */
const CUS = Array.from({ length: 60 }, (_, i) => { const c = i % 12, r = Math.floor(i / 12); return [14 + c * 112, 90 + r * 112]; });
/* The shared electrons lie in the lanes between the atoms, and move along them. */
const FREE = Array.from({ length: 65 }, (_, i) => [70 + ((i % 13) - 1) * 112 + ((i * 37) % 31) - 15, 146 + (Math.floor(i / 13) - 1) * 112 + ((i * 53) % 29) - 14]).filter((_, i) => i % 5 !== 2);
const kin = (m) => FREE.filter((_, i) => i % 3 === m).map(([x, y]) => dot(x, y, 9)).join("");
const CIRCUIT = `${all("wall")}${p("wood", "M-1500 520H2700V1700H-1500Z")}${p("woodl", "M-1500 512H2700V532H-1500Z")}${k("b-pw", g("translate(-660 20)", PAN))}
${l("copperd", 20, "M520 470H420C386 470 372 456 372 424V226C372 192 388 178 420 178H596C612 178 630 178 630 200M690 470H848C876 470 888 456 888 424V226C888 192 872 178 848 178H664C648 178 630 178 630 200")}
${l("copper", 13, "M520 470H420C386 470 372 456 372 424V226C372 192 388 178 420 178H600M690 470H848C876 470 888 456 888 424V226C888 192 872 178 848 178H660")}
${rect("grayd", 520, 436, 170, 68, 10)}${rect("green", 526, 442, 104, 56, 6)}${rect("red", 630, 442, 54, 56, 6)}${l("white", 6, "M566 470H590M646 470H670M658 458V482")}
${k("b-glow", o("gold", 630, 262, 128, ' opacity=".45"'))}${rect("grayd", 604, 170, 52, 40, 6)}${o("white", 630, 262, 58)}${k("b-lit", o("gold", 630, 262, 58))}${l("grayd", 4, "M614 212V250L624 268L630 250L636 268L646 250V212")}<circle cx="630" cy="262" r="58" fill="none" stroke="${v("grayd")}" stroke-width="5"/>
${k("b-run", [[372, 260], [372, 330], [372, 400], [430, 178], [510, 178], [430, 470], [740, 178], [820, 178], [888, 260], [888, 330], [888, 400], [820, 470], [740, 470]].map(([x, y]) => dot(x, y, 9)).join(""))}`;
const COPPER = k("b-copper", `${k("b-u0", `${all("space")}${k("b-sea", cloud("el", 630, 315, 1300, 900))}${CUS.map(([x, y]) => `${cloud("copper", x, y, 62)}${o("copperd", x, y, 33)}${o("copper", x, y, 29)}${o("copperl", x - 9, y - 10, 8)}`).join("")}${k("b-f1", kin(0))}${k("b-f2", kin(1))}${k("b-f3", kin(2))}${NOTE}`)}${k("b-u3", CIRCUIT)}`);

/* ---------- In a drop ---------- */
const MOLES = [[630, 330, 0], [500, 431, 60], [760, 431, -30], [540, 190, 19], [735, 205, -12], [347, 369, 140], [923, 454, -60], [883, 277, -50], [1044, 243, -40], [182, 375, 100], [1126, 476, -40], [250, 176, -140], [56, 190, 180], [1214, 238, -20]];
const hyd = ([x, y, t], side) => { const a = ((t + (side ? 38 : 142)) * Math.PI) / 180; return [x + 52 * Math.cos(a), y + 52 * Math.sin(a), a]; };
/* From a hydrogen atom of one molecule to the oxygen atom of the next. */
const PULLS = [[0, 0, 1], [0, 1, 2], [3, 1, 0], [4, 0, 0], [1, 0, 5], [2, 1, 6], [4, 1, 7], [7, 1, 8], [5, 1, 9], [6, 1, 10], [8, 1, 13]].map(([a, side, c]) => { const [x, y] = hyd(MOLES[a], side), [X, Y] = MOLES[c], d = Math.hypot(X - x, Y - y), ux = (X - x) / d, uy = (Y - y) / d; return `M${r1(x + ux * 18)} ${r1(y + uy * 18)}L${r1(X - ux * 20)} ${r1(Y - uy * 20)}`; }).join("");
const DROP = k("b-drop", `${all("sea")}${MOLES.map(([x, y, t]) => mole(x, y, 0.36, t)).join("")}${k("b-pull", l("ink", 6, PULLS, ' stroke-dasharray="1 13"'))}${NOTE}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t) => `${rect("paper", x, y, w, 42, 21, ' opacity=".94"')}${say(x + w / 2, y + 30, t, "middle")}`;
const NAMES = k("b-names", `${k("b-ns", `${plate(60, 294, 236, "Sodium (gold)")}${plate(966, 294, 254, "Chlorine (green)")}`)}${k("b-ng", plate(976, 241, 230, "Ions, enlarged"))}${k("b-nc", plate(530, 20, 200, "Copper atoms"))}${k("b-ne", `${rect("paper", 332, 160, 216, 76, 21, ' opacity=".94"')}${say(440, 191, "Covalent and", "middle")}${say(440, 222, "hydrogen", "middle")}${plate(580, 218, 100, "Ionic")}${plate(748, 316, 140, "Metallic")}`)}`);

export const svg = `<svg class="b-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${["el", "oxy", "hyd", "car", "na", "cl", "copper"].map(fade).join("")}</defs>
${TABLE}${SHARE}${WATER}${CARBON}${ION}${SALT}${GRAIN}${COPPER}${DROP}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".b-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEWS = ["share", "water", "carbon", "ion", "salt", "grain", "copper", "drop"];
export const css = `${S}{${vars(LIGHT)};--b-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--b-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(${VIEWS.map((n) => `.b-${n}`).join()},.b-r1,.b-r2,.b-r3,.b-r4,.b-both,.b-w1,.b-w2,.b-ch,.b-c2,.b-c3,.b-id,.b-ip,.b-im,.b-sp,.b-sm,.b-d1,.b-d2,.b-d3,.b-g1,.b-g2,.b-sea,.b-f1,.b-f2,.b-f3,.b-u3,.b-glow,.b-lit,.b-run,.b-pull,.b-ns,.b-ng,.b-nc,.b-ne){opacity:0}
${on("view", VIEWS, ".b-table", "opacity:0")}${VIEWS.map((n) => on("view", [n], `.b-${n}`, "opacity:1")).join("")}
${on("ring", [1, 2, 3], ".b-r1", "opacity:1")}${on("ring", [2, 3], ".b-r2", "opacity:1")}${on("ring", [3], ".b-r3", "opacity:1")}${on("ring", [4], ":is(.b-r4,.b-ne)", "opacity:1")}
${on("share", [1, 2], ".b-sa", "transform:translate(103px,0)")}${on("share", [1, 2], ".b-sb", "transform:translate(-103px,0)")}${on("share", [2], ":is(.b-sa,.b-sb)", "opacity:0")}${on("share", [2], ".b-both", "opacity:1")}
${on("water", [1, 2], ".b-w1", "opacity:1")}${on("water", [2], ".b-w2", "opacity:1")}
${on("carbon", [1], ".b-ch", "opacity:1")}${on("carbon", [2, 3], ".b-c1", "opacity:0")}${on("carbon", [2], ".b-c2", "opacity:1")}${on("carbon", [3], ".b-c3", "opacity:1")}
${on("ion", [1, 2], ":is(.b-id,.b-ip)", "opacity:1")}${on("ion", [1], ".b-id", "transform:translate(70px,0)")}${on("ion", [2], ".b-id", "transform:translate(166px,0)")}${on("ion", [2], ".b-im", "opacity:1")}
${on("salt", [1, 2], ":is(.b-d1,.b-d2,.b-d3)", "opacity:1")}${on("salt", [1, 2, 3], ".b-sp", "opacity:1")}${on("salt", [2, 3], ".b-sm", "opacity:1")}
${HOPTO.map(([x, y], i) => `${on("salt", [1], `.b-d${i + 1}`, `transform:translate(${r1(x * 0.42)}px,${r1(y * 0.42)}px)`)}${on("salt", [2, 3], `.b-d${i + 1}`, `transform:translate(${x}px,${y}px)`)}`).join("")}
${PLACE.map((i) => on("salt", [3], `.b-a${i + 1}`, `transform:translate(${NEAR[i][0] - SPREAD[i][0]}px,${NEAR[i][1] - SPREAD[i][1]}px)`)).join("")}${on("view", ["salt"], ".b-ns", "opacity:1")}
${on("grain", [1, 2], ".b-g1", "opacity:1")}${on("grain", [2], ".b-g2", "opacity:1")}${S}[data-view="grain"]:not([data-grain="0"]) .b-ng{opacity:1}
${on("copper", [1, 2], ":is(.b-sea,.b-f1,.b-f2,.b-f3)", "opacity:1")}${on("copper", [2], ".b-f1", "transform:translate(112px,0)")}${on("copper", [2], ".b-f2", "transform:translate(0,-112px)")}${on("copper", [2], ".b-f3", "transform:translate(-112px,0)")}${on("copper", [3], ":is(.b-u3,.b-glow,.b-lit,.b-run)", "opacity:1")}${S}[data-view="copper"]:not([data-copper="3"]) .b-nc{opacity:1}
${S}${at("box", "narrow", "cover")} .b-pw{opacity:0}
${on("drop", [1], ".b-pull", "opacity:1")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .b-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "table", ring: 0, share: 0, water: 0, carbon: 0, ion: 0, salt: 0, grain: 0, copper: 0, drop: 0 };
export const story = {
  id: "bonds", title: "Bonds", after: "", ages: "Age 11 and up", grain: "line",
  about: "What keeps atoms joined, in a glass of water, a grain of salt, and a copper pan.",
  start: { set: { ...START }, look: "On a kitchen table stand a glass of water, a salt shaker, and a copper pan." },
  pages: [
    { lines: ["The pull that keeps atoms joined is a chemical bond, as in water, salt, and copper."], beats: [
      b(0, 12, { ring: 1 }, "A dotted line goes around the glass of water.", "", "pop", 0),
      b(0, 13, { ring: 2 }, "Another goes around the salt shaker.", "", "pop", 2),
      b(0, 15, { ring: 3 }, "A third goes around the copper pan. The bonds are of a different kind in each.", "On a kitchen table stand a glass of water, a salt shaker, and a copper pan, each inside a dotted line.", "bright")] },
    { lines: ["Sharing is one way: in a covalent bond, some electrons belong to both atoms."], beats: [
      b(0, 0, { view: "share", ring: 0 }, "Two atoms stand apart. Each is a soft cloud of electrons, with a dot for its nucleus.", "", "turn"),
      b(0, 7, { share: 1 }, "The two atoms come near, until their clouds overlap.", "", "low"),
      b(0, 12, { share: 2 }, "The two clouds run into one, around both nuclei. The electrons in it are not used up, and some belong to both atoms.", "Two atoms side by side in one soft cloud of electrons, with a dot for each nucleus. The cloud has no edge.", "bright")] },
    { lines: ["In a molecule of water, one oxygen atom shares electrons with each of two hydrogen atoms."], beats: [
      b(0, 2, { view: "water" }, "Here is the molecule of water again: a large oxygen atom, and two small hydrogen atoms at its lower sides.", "", "turn"),
      b(0, 11, { water: 1 }, "An arrow points to the place where the oxygen atom shares electrons with one hydrogen atom.", "", "pop", 2),
      b(0, 15, { water: 2 }, "A second arrow points to the place where it shares electrons with the other. These are two covalent bonds.", "One molecule of water. Two arrows point to its two covalent bonds, one between the oxygen atom and each hydrogen atom.", "pop", 5)] },
    { lines: ["A carbon atom can form up to four bonds, and so carbon builds chains and rings."], beats: [
      b(0, 1, { view: "carbon" }, "One carbon atom stands alone, a gray cloud with a dot for its nucleus.", "", "turn"),
      b(0, 7, { carbon: 1 }, "Four hydrogen atoms join it, so it has four bonds. This is methane, drawn flat.", "", "pop", 2),
      b(0, 13, { carbon: 2 }, "Carbon atoms join one another in a chain. Each carbon atom has other bonds, which are left out here.", "", "pop", 4),
      b(0, 15, { carbon: 3 }, "Six carbon atoms join in a ring.", "Six carbon atoms joined in a ring. Their other bonds are left out.", "bright")] },
    { lines: ["An atom that gives up or takes an electron becomes an ion: it has a charge."], beats: [
      b(0, 1, { view: "ion" }, "Two atoms of different kinds, a gold one and a green one. Neither has a charge.", "", "turn"),
      b(0, 3, { ion: 1 }, "A white dot, which stands for one electron, leaves the gold atom. A plus sign appears over that atom: the whole of it is now positive.", "", "pop", 2),
      b(0, 6, { ion: 2 }, "The dot joins the green atom, and a minus sign appears over it: the whole of it is now negative. The dot does not show the path of an electron.", "Two ions side by side. The gold one gave up an electron and has a plus sign. The green one took the electron and has a minus sign.", "low")] },
    { lines: ["In salt, sodium has given up electrons and chlorine has taken them, so their ions attract."], beats: [
      b(0, 2, { view: "salt" }, "Three sodium atoms, in gold, and three chlorine atoms, in green, are spread about. The colors only tell them apart.", "", "turn"),
      b(0, 6, { salt: 1 }, "One electron leaves each sodium atom, and each is now a positive ion.", "", "pop", 2),
      b(0, 11, { salt: 2 }, "Each chlorine atom has taken one electron, and is now a negative ion. A chlorine ion is called chloride.", "", "low"),
      b(0, 15, { salt: 3 }, "The ions draw together, each beside ions of the other kind. They do not go in pairs: each ion pulls on every ion of the other kind around it.", "Six ions in two rows, gold with a plus sign and green with a minus sign by turns. Each keeps its own cloud.", "bright")] },
    { lines: ["A grain of salt is a crystal: a great many ions, in an order that repeats."], beats: [
      b(0, 1, { view: "grain" }, "Grains of salt lie on the table. One is shown much larger than the rest.", "", "turn"),
      b(0, 10, { grain: 1 }, "A round window shows one thin slice of it, not to scale. Its ions stand in rows.", "", "pop", 3),
      b(0, 15, { grain: 2 }, "Four arrows point out of the window. The order goes on in every direction, all through the grain.", "A grain of salt on a table. A round window shows a thin slice of it: rows of ions, plus and minus. Arrows show that the order goes on in every direction.", "bright")] },
    { lines: ["In copper, the atoms all share electrons that move freely, so it carries electricity well."], beats: [
      b(0, 1, { view: "copper" }, "Copper atoms stand in rows, each drawn as a ball.", "", "turn"),
      b(0, 6, { copper: 1 }, "White dots appear among them, for some of the electrons, which all the atoms share. The other electrons stay with their atoms.", "", "pop", 2),
      b(0, 8, { copper: 2 }, "The dots move, some one way and some another.", "", "low"),
      b(0, 13, { copper: 3 }, "A copper wire runs from a battery to a lamp and back to the battery. The dots stand for electrons, which drift along the wire, and the lamp is lit.", "A loop of copper wire joins a battery and a lamp. White dots along the wire stand for electrons that move, and the lamp is lit.", "bright")] },
    { lines: ["Weak hydrogen bonds pull water molecules toward each other, and help a drop hold together."], beats: [
      b(0, 2, { view: "drop" }, "Inside a drop of water, many molecules lie at all angles.", "", "turn"),
      b(0, 3, { drop: 1 }, "Dotted lines run from a hydrogen atom of one molecule to the oxygen atom of the next. They are only signs for a pull, which is much weaker than the covalent bonds inside each molecule.", "", "pop", 3),
      b(0, 12, { view: "table", ring: 4 }, "The kitchen table is back, and a drop of water hangs on the side of the glass. In the water are covalent and hydrogen bonds, in the salt ionic bonds, and in the copper metallic bonds.", "On a kitchen table stand a glass of water with a drop on its side, a salt shaker, and a copper pan. The water has covalent and hydrogen bonds, the salt ionic bonds, and the copper metallic bonds.", "bright")] },
  ],
  cover: { ...START, view: "water" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
