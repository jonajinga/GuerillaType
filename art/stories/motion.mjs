/* Motion: the first unit of Physics (plans/stories-and-courses.md).

   A snowy path with a post at each meter, a white hare in a red scarf, a small penguin, and a clock that
   counts seconds. An arrow stands for velocity: its length for the speed, and its point for the way.

   The state, on the root:
     data-view    path, bend, still, sleds, ice
     data-hare    before, 0, 3, 6, back      where she is on the path
     data-pen     before, 6                  where he is
     data-clock   0, 1, 2, 12                seconds counted
     data-board   none, two, twelve          the sum on the board
     data-arrow   0, 1                       the arrow over the hare
     data-bend    0 to 4                     faster, slower, turning, farther round, three arrows
     data-push    0, 1                       two sleds before the push, and after
     data-ice     0 to 4                     he glides; marks in a line; he takes the scarf; he turns; he lets go
     data-names   off                        the check takes the names away

   Nobody falls, nothing is hit, and nobody laughs at the slow one. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--y-${n})`;
const LIGHT = { sky: "#BFDDF0", skyl: "#E4EFF6", cloud: "#FFFFFF", sun: "#FFEFB8", hill: "#D3E0EE", hilld: "#B4C9E0", snow: "#E3ECF6", snowd: "#C3D3E6", snowl: "#F6FAFE", path: "#AFC4DC", pathl: "#C4D5E8", tree: "#3F7A6B", treed: "#2B5B50", trunk: "#7A5540", ice: "#9CCBE0", iced: "#76AECB", icel: "#C6E5F0", ink: "#22304E", paper: "#FFFDF6", wood: "#B98350", woodd: "#8A5C35", woodl: "#D8A873",
  hare: "#FFFFFF", hared: "#C2C8D6", ear: "#EBA9A4", tip: "#4A4D5E", scarf: "#D8453A", scarfd: "#A83229", pen: "#2F3A56", pend: "#1F2740", penl: "#4A5878", belly: "#FFFFFF", bellyd: "#D9DFEA", bill: "#F0982F", billd: "#C97617", arrow: "#D8453A", push: "#7A4FA8", brass: "#EDB53C", brassd: "#C28A20", pillow: "#F2C5CF", pillowd: "#D695A5", log: "#A06B42", logd: "#75492A", logl: "#E3BE8C", mark: "#D8453A" };
const DARK = { sky: "#1B2A54", skyl: "#2C4272", cloud: "#3C5388", sun: "#F6E7BC", hill: "#34487A", hilld: "#2A3C69", snow: "#4A6196", snowd: "#3A4F80", snowl: "#6079AE", path: "#334874", pathl: "#40578A", tree: "#2C5F58", treed: "#1F4744", trunk: "#57402F", ice: "#3F7596", iced: "#2F5D7C", icel: "#6A9FBC", ink: "#EEF1F8", paper: "#1B2442", wood: "#94683F", woodd: "#6C4A2B", woodl: "#B5885A",
  hare: "#F1F3F8", hared: "#AAB3C8", ear: "#D8938F", tip: "#3A3D4E", scarf: "#D2463B", scarfd: "#9C3129", pen: "#1B2238", pend: "#111627", penl: "#56668C", belly: "#F1F3F8", bellyd: "#BCC4D6", bill: "#E8942F", billd: "#B46E1C", arrow: "#FF8A70", push: "#C9A6EE", brass: "#E3AB38", brassd: "#B07C1C", pillow: "#E0AEBA", pillowd: "#B57C8B", log: "#8E5F3B", logd: "#654026", logl: "#CBA474", mark: "#FF8A70" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--y-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const PX = (m) => 492 + m * 63;                 /* where a post stands: one meter is 63 */

/* ---------- The country ---------- */
const TREE = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${rect("trunk", -7, -20, 14, 24, 3)}${p("treed", "M0-150L52-14H-52Z")}${p("tree", "M0-150L30-14H-52Z")}${p("snowl", "M0-152L22-94C10-100 4-88-6-94C-12-88-18-92-22-94Z")}${p("snowl", "M-40-46C-28-52-20-40-8-48C4-40 14-50 26-46L20-60H-34Z", ' opacity=".85"')}`);
const SKY = `${p("sky", "M-1500-900H2700V460H-1500Z")}${p("skyl", "M-1500 230H2700V460H-1500Z", ' opacity=".7"')}${o("sun", 1130, 96, 56, ' opacity=".4"')}${o("sun", 1130, 96, 36)}${p("cloud", "M120 150C126 126 154 122 168 134C182 108 224 112 232 138C254 132 270 148 264 164H126C114 164 114 154 120 150Z", ' opacity=".9"')}
${p("hill", "M-1500 380C-500 270 120 350 420 320S920 240 1240 320S2200 300 2700 340V520H-1500Z")}${p("hilld", "M-1500 420C-200 360 300 400 700 366S1500 370 2700 400V520H-1500Z")}`;
const SNOW = `${p("snow", "M-1500 440C-300 416 400 436 800 422S1800 432 2700 440V1700H-1500Z")}${p("snowl", "M-1500 440C-300 416 400 436 800 422S1800 432 2700 440V454C1800 446 1200 436 800 436S-300 430-1500 454Z")}`;
const TREES = `${TREE(60, 446, 1)}${TREE(150, 456, 0.74)}${TREE(1060, 440, 0.8)}${TREE(1200, 456, 1.1)}${TREE(352, 432, 0.46)}${TREE(396, 436, 0.36)}${TREE(906, 430, 0.5)}`;
const FLAKES = list(26, (i) => o("snowl", -40 + ((i * 137) % 1340), 20 + ((i * 89) % 380), 2.4 + (i % 3) * 0.7, ' opacity=".8"'));

/* ---------- The path ---------- */
const POST = (i) => g(`translate(${PX(i)} 470)`, `${rect("woodd", -5, -100, 12, 102, 3)}${rect("wood", -5, -100, 7, 102, 3)}${rect("woodd", -24, -142, 50, 46, 8)}${rect("paper", -22, -140, 44, 42, 7)}${T(0, -109, 31, i)}`);
const SIGN = (x, t) => g(`translate(${x} 478)`, `${rect("woodd", -4, -40, 9, 44, 3)}${o("woodd", 0, -56, 22)}${o("brass", 0, -56, 19)}${T(0, -47, 25, t, "pendark")}`);
const PATH = k("y-pathv", `${p("path", "M-1500 476H2700V580H-1500Z")}${p("pathl", "M-1500 476H2700V488H-1500Z")}${list(30, (i) => el("snowd", -160 + i * 56, 528 + ((i * 31) % 40), 9, 3, ' opacity=".55"'))}${list(7, POST)}`);
const CLOCK = k("y-clockv", g("translate(790 178)", `${o("brassd", 3, 4, 78)}${o("brass", 0, 0, 78)}${o("paper", 0, 0, 66)}${k("y-n y-n1", p("sun", "M0 0V-50A50 50 0 0 1 25-43.3Z"))}${k("y-n y-n2", p("sun", "M0 0V-50A50 50 0 0 1 43.3-25Z"))}${k("y-n y-n12", o("sun", 0, 0, 50))}${list(12, (i) => { const a = (i * Math.PI) / 6; return l("ink", i % 3 ? 3 : 6, `M${r1(56 * Math.sin(a))} ${r1(-56 * Math.cos(a))}L${r1(62 * Math.sin(a))} ${r1(-62 * Math.cos(a))}`); })}${k("y-hand", l("mark", 6, "M0 12V-44"))}${o("ink", 0, 0, 7)}${rect("brassd", -58, 84, 118, 44, 10)}${rect("paper", -54, 88, 108, 36, 8)}${[[0, "0 s"], [1, "1 s"], [2, "2 s"], [12, "12 s"]].map(([n, t]) => k(`y-n y-n${n}`, T(0, 116, 28, t))).join("")}`));
const BOARD = k("y-boardv", g("translate(500 176)", `${rect("woodd", -122, -52, 248, 106, 12)}${rect("wood", -122, -52, 242, 100, 12)}${rect("paper", -110, -40, 218, 76, 6)}${k("y-two", T(0, 14, 42, "6 \u00f7 2 = 3"))}${k("y-twelve", T(0, 13, 36, "6 \u00f7 12 = 0.5"))}`));

/* ---------- The hare, who runs to the right, and the penguin: their feet at nought ---------- */
const HARE = `${el("snowd", 0, 2, 60, 8)}${o("hared", -52, -46, 13)}${o("hare", -54, -48, 11)}${p("hared", "M-30-34C-44-24-62-10-70-2C-62 6-48 4-38-4C-28-12-16-18-8-26Z")}${p("hare", "M-50-40C-52-78-10-92 24-78C48-68 50-36 30-26C2-14-46-14-50-40Z")}${p("hared", "M-50-40C-46-16 0-14 30-26C44-32 46-48 42-58C36-38-20-28-50-40Z")}${p("hare", "M10-34C22-26 40-16 58-6C64-2 60 4 52 4C38 0 20-10 4-22Z")}${p("hared", "M-6-28C2-16 14-6 26 0C28 6 20 8 14 6C0 0-14-12-20-24Z")}${g("translate(48 -92)", `${p("hared", "M-14-16C-34-40-54-74-46-82C-34-86-12-50-4-24Z")}${p("tip", "M-46-82C-42-85-36-80-31-74C-38-72-43-70-47-72C-49-77-48-80-46-82Z")}${p("hare", "M-6-18C-20-46-30-84-20-90C-8-92 6-52 8-24Z")}${p("ear", "M-4-26C-13-50-20-76-16-80C-9-78 0-50 3-28Z")}${p("tip", "M-20-90C-15-92-9-86-5-78C-11-75-18-75-23-78C-24-84-23-88-20-90Z")}${p("hare", "M-28 0C-30-24 0-32 18-20C34-10 40 4 32 14C22 24-8 26-20 18C-26 14-28 8-28 0Z")}${p("hared", "M-24 12C-10 20 20 18 34 6C36 12 32 16 28 18C14 26-14 24-24 12Z")}${o("ink0", 10, -4, 4.6)}${o("hare", 11.6, -5.6, 1.6)}${el("ear", 34, 4, 4.6, 3.6)}${l("hared", 2.6, "M31 9C27 14 21 14 18 12")}`)}${p("scarfd", "M14-82C-8-88-34-104-58-98C-52-88-60-82-70-78C-44-70-12-66 12-70Z")}${p("scarf", "M22-90C34-80 50-72 66-74L62-60C46-58 28-66 16-76Z")}`;
const PEN = `${el("snowd", 0, 2, 40, 7)}${p("billd", "M-26-4C-20-12-4-10-2 0H-26ZM4 0C6-10 22-12 28-4V0Z")}${p("bill", "M-26-5C-20-11-6-10-4-2H-26ZM6-2C8-10 20-11 26-5V-2Z")}${p("pend", "M-34-30C-40-92-22-128 2-128C28-128 42-92 36-30C30-4-28-4-34-30Z")}${p("pen", "M-34-30C-40-92-22-128 0-128C20-124 30-92 26-30C20-6-28-6-34-30Z")}${p("bellyd", "M-20-28C-24-70-16-86 4-86C26-84 30-60 26-28C20-8-14-8-20-28Z")}${p("belly", "M-20-28C-24-68-16-84 2-84C20-82 24-60 20-28C14-10-14-10-20-28Z")}${p("belly", "M-14-98C-14-112 0-114 6-106C14-114 26-108 24-96C20-84-10-84-14-98Z")}${o("ink0", -1, -101, 4)}${o("ink0", 16, -101, 4)}${p("billd", "M2-94C8-98 18-96 28-88C20-84 8-84 2-88Z")}${p("bill", "M2-94C8-98 18-95 28-88C20-88 8-88 2-90Z")}${p("pend", "M-30-78C-48-66-54-40-48-30C-38-34-30-46-26-58Z")}${p("penl", "M32-78C46-66 52-42 48-32C40-34 32-46 28-58Z")}`;
const GLIDER = `${el("iced", 0, 4, 70, 7)}${p("billd", "M-66-18L-88-26L-84-14L-90-4L-64-8Z")}${p("pend", "M-70-14C-60-46 10-56 44-42C60-38 72-28 70-16C66-2-60 0-70-14Z")}${p("pen", "M-70-16C-60-46 10-56 44-42C60-38 68-30 66-24C20-30-40-14-70-16Z")}${p("belly", "M-52-10C-20-18 20-28 56-20C62-16 56-6 44-4C10 0-36 0-52-10Z")}${p("belly", "M44-34C54-38 64-30 62-24C56-18 46-22 44-34Z")}${o("ink0", 55, -30, 3.8)}${p("bill", "M66-30C74-30 82-26 86-20C78-18 70-18 65-20Z")}`;
const FLIP = p("penl", "M10-34C-6-46-34-54-46-46C-36-34-16-26 4-24Z");

/* The arrow, its tail at nought, to the right. */
const ARROW = `${rect("paper", -6, -13, 104, 26, 13, ' opacity=".75"')}${rect("arrow", 0, -7, 74, 14, 7)}${p("arrow", "M66-22L102 0L66 22Z")}`;
const PUSH = `${rect("push", 0, -7, 52, 14, 7)}${p("push", "M46-20L78 0L46 20Z")}`;

const GHOST = (c, m) => k(`y-gh ${c}`, g(`translate(${PX(m) - 6} 572) scale(.92)`, '<use href="#~hare"/>'));
const STEPS = k("y-steps", list(12, (i) => o("paper", PX(i / 2), 592, 6) + o("mark", PX(i / 2), 592, 4)));

/* ---------- The bend ---------- */
const BENDD = "M-200 560C300 566 560 560 690 470C800 392 806 312 812 228";
const BEND = k("y-bendv", `${[["snowd", 118], ["path", 104]].map(([c, w]) => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" d="${BENDD}"/>`).join("")}${l("pathl", 5, BENDD, ' stroke-dasharray="26 26"')}${TREE(440, 440, 0.72)}${TREE(560, 420, 0.58)}${TREE(1010, 400, 0.7)}`);
const THREE = k("y-three", [[520, 440, -6], [650, 384, -44]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, ARROW)).join(""));
const FARICE = k("y-farice", `${p("iced", "M-1500 232H2700V1700H-1500Z")}${p("ice", "M-1500 240H2700V1700H-1500Z")}${l("icel", 5, "M60 300L180 290M420 440L520 432M700 420L820 410M980 500L1100 490M760 620L880 612", ' opacity=".9"')}`);
const FARSKY = k("y-far", p("snow", "M-1500 236C-300 216 400 236 800 222S1800 232 2700 236V1700H-1500Z"));

/* ---------- Sleds ---------- */
const SLED = `${el("snowd", 0, 4, 96, 8)}${l("scarfd", 7, "M-86-2H80C104-2 108-28 90-30")}${l("woodd", 6, "M-54-4V-26M0-4V-26M50-4V-26")}${rect("woodd", -88, -36, 176, 12, 5)}${rect("woodl", -88, -36, 166, 9, 4)}`;
const LOG = (x, y) => `${o("logd", x + 2, y + 2, 21)}${o("log", x, y, 21)}${o("logl", x, y, 15)}<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${v("logd")}" stroke-width="2.4" opacity=".6"/>`;
const LOGS = [[-44, -57], [0, -57], [44, -57], [-22, -94], [22, -94], [0, -131]].map((a) => LOG(...a)).join("");
const PILLOW = `${p("pillowd", "M-52-42C-60-60-58-84-46-86C-20-80 24-80 50-88C62-82 60-54 54-42C26-36-28-34-52-42Z")}${p("pillow", "M-52-46C-58-62-56-82-46-84C-20-78 22-78 48-84C56-78 54-58 48-48C22-42-28-42-52-46Z")}`;
const STILL = k("y-stillv", g("translate(630 566) scale(1.7)", `${SLED}${g("translate(0 -34) scale(.92)", PEN)}`));
const LANES = k("y-lanes", `${l("paper", 5, "M416 250V612", ' stroke-dasharray="4 14"')}${[[364, "a"], [584, "b"]].map(([y, c]) => k(`y-sl y-sl${c}`, g(`translate(532 ${y}) scale(1.32)`, `${SLED}${c === "a" ? PILLOW : LOGS}`))).join("")}${[338, 558].map((y) => k("y-pushes", g(`translate(326 ${y}) scale(1.1)`, PUSH))).join("")}`);

/* ---------- The ice ---------- */
const ICE = k("y-icev", `${p("iced", "M-1500 470H2700V1700H-1500Z")}${p("ice", "M-1500 480H2700V1700H-1500Z")}${l("icel", 5, "M-60 520L60 508M200 600L330 588M420 512L520 502M980 520L1120 508M860 616L980 604M610 612L700 604M1130 590L1210 582", ' opacity=".9"')}`);
const MARKS = k("y-marks", list(5, (i) => `${o("paper", 352 + i * 78, 600, 12)}${o("mark", 352 + i * 78, 600, 9)}`));
const CURVE = k("y-curve", list(5, (i) => { const x = 340 + 52 * i, y = 606 - i * i * 1.6; return `${o("paper", x, y, 12)}${o("mark", x, y, 9)}`; }));
const TOW = (c, d) => k(c, `${l("scarfd", 17, d)}${l("scarf", 12, d)}`);
const ROPE = `${TOW("y-tow0", "M778 518C806 504 796 440 810 406")}${TOW("y-tow", "M739 442L812 404")}`;
const WAVE = k("y-wave", `${l("scarfd", 15, "M442 402C488 422 514 394 516 354C518 324 538 314 554 312")}${l("scarf", 10, "M440 400C486 420 512 392 514 352C516 322 536 312 552 310")}`);

export const svg = `<svg class="y-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${SKY}${FLAKES}${SNOW}${FARSKY}${FARICE}${k("y-trees", TREES)}${PATH}${BEND}${ICE}${k("y-signs", `${SIGN(344, "W")}${SIGN(925, "E")}`)}${CLOCK}${BOARD}${STILL}${LANES}${MARKS}${CURVE}${STEPS}${GHOST("y-gh0", 0)}${GHOST("y-gh3", 3)}${k("y-penw", PEN)}${k("y-hare", k("y-face", `<g id="~hare">${HARE}</g>`))}${ROPE}${WAVE}${k("y-glide", k("y-roll", `${GLIDER}${FLIP}`))}${THREE}${k("y-arrow", k("y-len", ARROW))}${k("y-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".y-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, xs, cls, css) => `${S}[data-view="${view}"]${at(n, ...xs)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
export const css = `${S}{${vars(LIGHT)};--y-ink0:#1B2036;--y-pendark:#22304E}[data-theme="dark"] ${S}{${vars(DARK)};--y-ink0:#0F1322}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}[data-box="narrow"] text{font-weight:800}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1.1s cubic-bezier(.3,.6,.4,1),opacity .4s}
:is(.y-pathv,.y-signs,.y-clockv,.y-boardv,.y-two,.y-twelve,.y-n,.y-bendv,.y-far,.y-stillv,.y-lanes,.y-icev,.y-marks,.y-curve,.y-wave,.y-steps,.y-gh,.y-three,.y-farice,.y-tow,.y-tow0,.y-penw,.y-hare,.y-glide,.y-arrow){opacity:0}
${on("view", ["path"], ":is(.y-pathv,.y-clockv,.y-hare,.y-penw)", SHOW)}
${[["before", 438], ["0", PX(0)], ["3", PX(3)], ["6", PX(6)], ["back", PX(3)]].map(([n, x]) => inv("path", "hare", [n], ".y-hare", to(x - 6, 572, 0.92))).join("")}${on("hare", ["back"], ".y-face", "transform:scaleX(-1)")}
${on("pen", ["before"], ".y-penw", to(364, 550, 0.9))}${on("pen", ["6"], ".y-penw", to(PX(6), 550, 0.9))}
${[[0, 0], [1, 30], [2, 60], [12, 360]].map(([n, d]) => `${on("clock", [n], `.y-n${n}`, SHOW)}${on("clock", [n], ".y-hand", `transform:rotate(${d}deg)`)}`).join("")}
${on("hare", ["3", "6"], ".y-gh0", "opacity:.32")}${on("hare", ["6"], ".y-gh3", "opacity:.32")}${on("clock", [12], ".y-steps", SHOW)}${on("arrow", [1], ":is(.y-gh,.y-steps)", HIDE)}${on("clock", [12], ".y-gh", HIDE)}${on("view", ["bend", "still", "sleds", "ice"], ":is(.y-gh,.y-steps)", HIDE)}${on("bend", [4], ".y-three", SHOW)}${on("view", ["still", "sleds", "ice"], ".y-three", HIDE)}
${on("board", ["two", "twelve"], ".y-boardv", SHOW)}${on("board", ["none"], ".y-boardv", HIDE)}${on("board", ["two"], ".y-two", SHOW)}${on("board", ["twelve"], ".y-twelve", SHOW)}
${inv("path", "arrow", [1], ".y-arrow", `${SHOW};${to(PX(3), 296)}`)}${on("arrow", [1], ".y-signs", SHOW)}${on("arrow", [1], ":is(.y-clockv,.y-penw)", HIDE)}${S}[data-view="path"][data-arrow="1"][data-hare="back"] .y-len{transform:rotate(180deg)}
${on("view", ["bend"], ":is(.y-bendv,.y-far,.y-hare,.y-arrow)", SHOW)}
${[[0, 470, 580, 0.82, 1.5, 0], [1, 580, 566, 0.8, 1, -4], [2, 714, 490, 0.74, 1, -44], [3, 800, 348, 0.66, 1, -82], [4, 800, 348, 0.66, 1, -82]].map(([n, x, y, s, z, a]) => `${inv("bend", "bend", [n], ".y-hare", to(x, y, s))}${inv("bend", "bend", [n], ".y-arrow", to(x + (n === 2 ? 58 : n > 2 ? 74 : 20), y - (n === 2 ? 70 : n > 2 ? 60 : 160)))}${inv("bend", "bend", [n], ".y-len", `transform:rotate(${a}deg) scaleX(${z})`)}`).join("")}
${inv("bend", "bend", [2], ".y-face", "transform:rotate(-25deg)")}${inv("bend", "bend", [3, 4], ".y-face", "transform:translate(8px,-6px) rotate(-38deg)")}
${on("view", ["still"], ".y-stillv", SHOW)}
${on("view", ["sleds"], ":is(.y-lanes,.y-farice)", SHOW)}${on("view", ["sleds"], ".y-trees", HIDE)}${on("push", [1], ".y-sla", "transform:translateX(272px)")}${on("push", [1], ".y-slb", "transform:translateX(34px)")}${on("push", [0], ":is(.y-sla,.y-slb)", "transform:none")}
${on("view", ["ice"], ":is(.y-icev,.y-glide)", SHOW)}${inv("ice", "ice", [0], ".y-glide", to(560, 556, 1.6))}
${inv("ice", "ice", [2], ".y-glide", to(640, 556, 1.6))}${inv("ice", "ice", [2], ".y-tow0", SHOW)}${inv("ice", "ice", [2, 3], ".y-hare", `${SHOW};${to(866, 470, 1)}`)}${inv("ice", "ice", [2, 3], ".y-face", "transform:scaleX(-1)")}
${inv("ice", "ice", [3], ".y-glide", to(640, 524, 1.5))}${inv("ice", "ice", [3], ".y-roll", "transform:rotate(-30deg)")}${inv("ice", "ice", [3], ":is(.y-curve,.y-tow)", SHOW)}
${inv("ice", "ice", [1, 4], ".y-hare", `${SHOW};${to(400, 462, 0.9)}`)}${inv("ice", "ice", [4], ".y-glide", to(600, 556, 1.6))}${inv("ice", "ice", [1], ".y-glide", to(790, 556, 1.6))}${inv("ice", "ice", [1], ":is(.y-marks,.y-wave)", SHOW)}
${S}:is(${at("box", "cover")},${at("names", "off")}) .y-names{opacity:0}
${on("box", ["cover"], ".y-signs", HIDE)}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "path", hare: "before", pen: "before", clock: 0, board: "none", arrow: 0, bend: 0, push: 0, ice: 0 };
export const story = {
  id: "motion", title: "Motion", after: "", ages: "Age 11 and up", grain: "line",
  about: "A hare runs, a penguin waddles, and an arrow shows how.",
  start: { set: { ...START }, look: "A snowy path with seven posts, one meter apart, marked 0 to 6. A white hare in a red scarf and a small penguin stand a little way before post 0. Over the path is a large clock that counts seconds." },
  pages: [
    { lines: ["A thing is in motion when its place changes as time goes by."], beats: [
      b(0, 8, { hare: "0" }, "The hare hops to the post marked 0. Her place has changed.", "", "pop")] },
    { lines: ["The hare runs 6 meters in 2 seconds."], beats: [
      b(0, 4, { hare: "3", clock: 1 }, "The clock has counted 1 second, and she is at the post marked 3.", "", "pop", 2),
      b(0, 7, { hare: "6", clock: 2 }, "The clock has counted 2 seconds, and she is at the post marked 6.", "", "pop", 4)] },
    { lines: ["To find speed, divide distance by time: hers is 3 meters per second."], beats: [
      b(0, 6, {}, "She kept one steady speed all the way."),
      b(0, 12, { board: "two" }, "A board shows 6 divided by 2, which is 3.", "", "bright")] },
    { lines: ["The penguin takes 12 seconds, so his speed is 0.5 meters per second."], beats: [
      b(0, 4, { hare: "before", pen: "6", clock: 12, board: "none" }, "The penguin has waddled the same 6 meters. The clock has counted 12 seconds, and the small marks show where he was at each one before that.", "", "turn"),
      b(0, 12, { board: "twelve" }, "The board shows 6 divided by 12, which is 0.5.", "", "bright")] },
    { lines: ["Velocity is speed with a direction: the hare's is 3 meters per second east."], beats: [
      b(0, 5, { hare: "3", arrow: 1, board: "none" }, "The hare runs again. An arrow points east, the way she runs.", "", "turn"),
      b(0, 13, {}, "The arrow stands for her velocity, and its length stands for her speed.")] },
    { lines: ["The hare runs back at the same speed, but her velocity has changed."], beats: [
      b(0, 3, { hare: "back" }, "She runs west now, and the arrow points west.", "", "low"),
      b(0, 7, {}, "The arrow is as long as before, because her speed is the same.")] },
    { lines: ["Speeding up, slowing down, and turning are all acceleration: velocity changes each time."], beats: [
      b(0, 1, { view: "bend", hare: "3" }, "The arrow is longer now. She is speeding up.", "", "turn"),
      b(0, 3, { bend: 1 }, "The arrow is shorter now. She is slowing down.", "", "low"),
      b(0, 5, { bend: 2 }, "The arrow points a new way. She is turning.", "", "pop")] },
    { lines: ["On a bend the hare accelerates, even though her speed stays the same."], beats: [
      b(0, 3, { bend: 3 }, "The path bends, and she runs along it at a steady speed.", "", "pop", 3),
      b(0, 12, { bend: 4 }, "Three arrows show her velocity at three places on the bend. They are the same length, and each points a new way.", "", "bright")] },
    { lines: ["Inertia means that a still thing stays still and a moving thing keeps moving."], beats: [
      b(0, 7, { view: "still", arrow: 0 }, "The penguin is on a sled that stands still. Nobody pushes or pulls it, and it stays where it is.", "", "turn"),
      b(0, 13, { view: "ice" }, "Now he glides over smooth ice on his belly, and he keeps on going.", "", "turn")] },
    { lines: ["A sled with more mass is harder to start or stop: it has more inertia."], beats: [
      b(0, 4, { view: "sleds" }, "Two sleds that are alike stand on smooth ice. One holds a pillow, and the other holds six logs.", "", "turn"),
      b(0, 8, { push: 1 }, "At the line, each got the same push, and then slid on. The sled with the pillow is far along now, and the one with the logs has gone only a little way.", "", "low")] },
    { lines: ["To start, stop, or turn a thing takes a force: a push or pull."], beats: [
      b(0, 9, { view: "ice", ice: 2 }, "The penguin glides by. The hare holds out one end of her scarf, and he takes it.", "", "turn"),
      b(0, 13, { ice: 3 }, "She pulls, and he turns toward her. Marks on the ice show his path, which curves.", "", "pop")] },
    { lines: ["When all the forces on a moving thing cancel, its speed and direction stay the same."], beats: [
      b(0, 8, { ice: 4 }, "He has let go of the scarf, and he glides on. Make believe that this ice is perfectly smooth, so that nothing slows him.", "", "pop"),
      b(0, 15, { ice: 1 }, "A mark shows his place at each second. The marks are in a straight line, with the same room between them.", "The penguin glides over smooth ice on his belly. Behind him is a straight line of marks, one for each second, all the same distance apart. The hare waves her scarf.", "bright")] },
  ],
  cover: { ...START, hare: "3", arrow: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
