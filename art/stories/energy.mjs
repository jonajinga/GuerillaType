/* Energy: the third unit of Physics (plans/stories-and-courses.md).

   A small wooden roller coaster in a garden, for mice. Its track is one function of height, H, and the car
   stands on it, so that the blue column on the board is always the height of the car. The three columns,
   blue for potential energy, orange for kinetic, and red for thermal, stand one on another and always come
   to 120.

   The state, on the root:
     data-view    ride, two, apple, cups
     data-car     foot, top, over, half, low, second, end      where the car is
     data-sum     none, top, over, half, low, rub, second, end the columns
     data-speed   0, 1       three arrows for its velocity on the way down
     data-dots    0, 1       the height of the first hill, across to the second
     data-ice     0, 1       three cups of cocoa; one mouse at an ice cube instead
     data-names   off        the check takes the names away

   No loops and no screams: they sit with a bar across their laps, and the last stretch is flat and long. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--l-${n})`;
const LIGHT = { sky: "#F6CFA8", skyh: "#BFDDE8", sun: "#FFF0C0", cloud: "#FFF6EA", hill: "#A9C08C", hilld: "#8BA872", lawn: "#A5C46C", lawnd: "#84A64E", lawnl: "#BED688", hedge: "#5F9358", hedged: "#467544", hedgel: "#7FB072", ink: "#26304E", paper: "#FFFDF6", wood: "#C08A52", woodd: "#8F6035", woodl: "#E0B47E", rail: "#5D6678", post: "#A97B4C",
  car: "#D8453A", card: "#A83229", carl: "#EC7463", bar: "#F0B63C", blue: "#3E7FC4", blued: "#2B5F98", or: "#EE8E2E", ord: "#C26C17", red: "#D23B4A", redd: "#9E2734", gray: "#9AA3B5", grayd: "#6F788C", grayl: "#BCC3D0", br: "#B58560", brd: "#8A6042", brl: "#D2A684", cr: "#EAD6B4", crd: "#C6AD84", crl: "#F8EAD0", ear: "#EFB2B2", tail: "#D79A98", cup: "#5C9CB8", cupd: "#3F7891", cocoa: "#7A4B30", steam: "#FFFFFF", glass: "#E9F6FA", glassd: "#7FB0C2", water: "#BFE3F0", ice: "#FFFFFF", iced: "#A9D3E4", apple: "#D8453A", appled: "#A83229", leaf: "#5E9A48", rope: "#8A6A46", table: "#C9935A", tabled: "#97683A", f1: "#E0607E", f2: "#F5D04A", f3: "#FFFFFF" };
const DARK = { sky: "#4B3C6A", skyh: "#222D58", sun: "#F6E7BC", cloud: "#5A4C80", hill: "#36554F", hilld: "#2B4642", lawn: "#3D5F46", lawnd: "#2F4B38", lawnl: "#4E7556", hedge: "#34604A", hedged: "#264A3A", hedgel: "#467A5E", ink: "#EEF1F8", paper: "#1B2442", wood: "#A5774A", woodd: "#765030", woodl: "#C59C6E", rail: "#8A93A8", post: "#8A6440",
  car: "#C8453A", card: "#942E26", carl: "#DC6A5B", bar: "#E3AB38", blue: "#5B9BE0", blued: "#3C72AE", or: "#F0983E", ord: "#C06F1E", red: "#F06070", redd: "#B53A4A", gray: "#8F99AE", grayd: "#646E84", grayl: "#B2BACB", br: "#A87A57", brd: "#7D573B", brl: "#C69A78", cr: "#D9C5A4", crd: "#B29A74", crl: "#EBDCC2", ear: "#D89C9E", tail: "#BE8686", cup: "#5796B2", cupd: "#3A6E86", cocoa: "#5F3A26", steam: "#D5DDEA", glass: "#3C5478", glassd: "#9AC4D4", water: "#4E7FA0", ice: "#E9F4FA", iced: "#9CC6DA", apple: "#C8453A", appled: "#932D25", leaf: "#6A9C4E", rope: "#B8976A", table: "#A87A4B", tabled: "#7B5632", f1: "#D65A78", f2: "#E3C24C", f3: "#E9EEF6" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--l-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

/* ---------- The track: its height in units, at a place across ---------- */
const BASE = 520, U = 1.25, KNOTS = [[-2000, 0], [306, 0], [404, 120], [592, 0], [686, 84], [780, 0], [3000, 0]];
const H = (x) => { for (let i = 1; i < KNOTS.length; i++) { const [a, m] = KNOTS[i - 1], [b2, n] = KNOTS[i]; if (x <= b2) return m + (n - m) * (1 - Math.cos((Math.PI * (x - a)) / (b2 - a))) / 2; } return 0; };
const Y = (x) => BASE - H(x) * U, SL = (x) => (Math.atan2(Y(x + 1) - Y(x - 1), 2) * 180) / Math.PI;
const down = (h) => { let a = 404, z = 592; for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if (H(m) > h) a = m; else z = m; } return (a + z) / 2; };
const AT = { foot: 290, top: 404, over: down(90), half: down(60), low: 592, second: 686, end: 822 };
const curve = (a, z, n = 60) => list(n + 1, (i) => { const x = a + ((z - a) * i) / n; return `${i ? "L" : "M"}${r1(x)} ${r1(Y(x))}`; });
const TRACK = (() => {
  const xs = Array.from({ length: 16 }, (_, i) => 338 + i * 32).filter((x) => H(x) > 6);
  const beams = xs.map((x) => `M${x} ${r1(Y(x) + 4)}V${BASE + 18}`).join(""), cross = xs.slice(0, -1).map((x, i) => (xs[i + 1] - x < 40 ? `M${x} ${r1(Math.max(Y(x), Y(xs[i + 1])) + 16)}L${xs[i + 1]} ${BASE + 12}` : "")).join("");
  return `${l("woodd", 7, beams)}${l("wood", 4, beams)}${l("woodd", 4, cross, ' opacity=".7"')}${l("woodd", 15, curve(-300, 1600, 240))}${l("woodl", 9, curve(-300, 1600, 240))}${l("rail", 4, curve(-300, 1600, 240))}`;
})();

/* ---------- The garden at evening ---------- */
const FL = (x, y, c) => `${l("lawnd", 4, `M${x} ${y}V${y + 16}`)}${[[-6, 0], [6, 0], [0, -6], [0, 6]].map(([a, b2]) => o(c, x + a, y + b2, 4.6)).join("")}${o("bar", x, y, 3.4)}`;
const GARDEN = `${p("skyh", "M-1500-900H2700V470H-1500Z")}${p("sky", "M-1500 150H2700V470H-1500Z")}${o("sun", 1130, 300, 72, ' opacity=".4"')}${o("sun", 1130, 300, 46)}${p("cloud", "M120 96C126 72 154 68 168 80C182 54 224 58 232 84C254 78 270 94 264 110H126C114 110 114 100 120 96Z", ' opacity=".9"')}${p("cloud", "M560 60C564 42 586 38 598 48C610 28 642 32 648 52C666 48 678 60 674 72H564C554 72 554 64 560 60Z", ' opacity=".85"')}
${p("hill", "M-1500 390C-400 320 200 380 560 350S1200 330 2700 380V520H-1500Z")}${p("hilld", "M-1500 420C-200 390 400 420 900 396S1700 400 2700 410V520H-1500Z")}
${list(34, (i) => `${o("hedged", -320 + i * 56, 446, 34)}`)}${list(34, (i) => o("hedge", -324 + i * 56, 440, 31))}${list(34, (i) => o("hedgel", -334 + i * 56, 428, 12, ' opacity=".7"'))}
${p("lawn", "M-1500 452H2700V1700H-1500Z")}${p("lawnl", "M-1500 452H2700V462H-1500Z", ' opacity=".8"')}${l("lawnd", 4, list(22, (i) => { const x = -300 + i * 86, y = 566 + ((i * 53) % 70); return `M${x} ${y}l-6-13M${x + 6} ${y}v-15M${x + 12} ${y}l6-13`; }))}${[[60, 520, "f1"], [170, 590, "f3"], [250, 540, "f2"], [1040, 590, "f1"], [1120, 520, "f3"], [1210, 600, "f2"], [640, 612, "f3"], [780, 602, "f1"]].map((a) => FL(...a)).join("")}`;

/* ---------- The mice ---------- */
const FACE = (a, b2, c) => `${o(b2, -30, -30, 23)}${o(b2, 30, -30, 23)}${o(a, -31, -31, 20)}${o(a, 29, -31, 20)}${o("ear", -31, -30, 13)}${o("ear", 30, -30, 13)}${p(b2, "M-34-4C-36-36 36-36 34-4C32 20 14 34 0 36C-14 34-32 20-34-4Z")}${p(a, "M-34-4C-34-34 24-36 26-6C26 16 10 30-6 33C-20 30-32 18-34-4Z")}${o("white", -13, -5, 6.4)}${o("white", 13, -5, 6.4)}${o("ink0", -12, -4, 4)}${o("ink0", 14, -4, 4)}${el("ear", 0, 13, 6, 4.6)}${l("nose", 2.6, "M0 17V20M-8 22C-4 27 4 27 8 22")}${l(b2, 2, "M-20 14L-40 10M-20 18L-39 22M20 14L40 10M20 18L39 22")}`;
const MC = { a: ["gray", "grayd", "grayl"], b: ["br", "brd", "brl"], c: ["cr", "crd", "crl"], d: ["br", "brd", "crl"] };
const PAW = (c, x, y, tx, ty) => `${l(c[1], 13, `M${x} ${y}Q${(x + tx) / 2 + (x > 0 ? 12 : -12)} ${(y + ty) / 2 + 10} ${tx} ${ty}`)}${l(c[0], 9, `M${x} ${y}Q${(x + tx) / 2 + (x > 0 ? 12 : -12)} ${(y + ty) / 2 + 10} ${tx} ${ty}`)}`;
const MOUSE = (m, paws = "", tail = true) => { const c = MC[m]; return `${tail ? l("tail", 7, "M30-14C62-4 74-26 66-46") : ""}${el(c[1], -18, -5, 20, 9)}${el(c[1], 18, -5, 20, 9)}${p(c[1], "M-36-12C-44-60-30-92 0-92S44-60 36-12C20 0-20 0-36-12Z")}${p(c[0], "M-36-12C-44-58-30-90-4-91C18-88 30-52 22-10C6-2-20-2-36-12Z")}${el(c[2], -4, -44, 18, 30)}${g("translate(0 -112)", FACE(...c))}${paws}`; };

/* The car, its wheels on the rail, the middle at nought. */
const RIDER = (x, m) => g(`translate(${x} -52) scale(.56)`, FACE(...MC[m]));
const CAR = (riders = true) => `${riders ? `${RIDER(-31, "a")}${RIDER(0, "b")}${RIDER(31, "c")}` : ""}${p("card", "M-58-38H58C62-22 54-8 46-8H-46C-54-8-62-22-58-38Z")}${p("car", "M-58-38H50C52-24 46-12 38-12H-46C-54-12-62-22-58-38Z")}${l("carl", 4, "M-48-29H40")}${riders ? l("bar", 5, "M-54-38C-46-46 46-46 54-38") : l("carl", 4, "M-56-39H56")}${o("ink", -32, -5, 8)}${o("ink", 32, -5, 8)}${o("bar", -32, -5, 3.4)}${o("bar", 32, -5, 3.4)}`;
const CRANK = g("translate(400 602)", `${rect("woodd", 34, -66, 12, 68, 3)}${rect("wood", 34, -66, 7, 68, 3)}<circle cx="40" cy="-66" r="24" fill="none" stroke="${v("rail")}" stroke-width="6"/>${l("rail", 5, "M40-90V-42M16-66H64")}${o("bar", 40, -66, 5)}${l("rail", 6, "M57-83L74-92")}${l("ink", 5, `M60-80L${r1(AT.top - 400 + 6)} ${r1(Y(AT.top) - 602 + 20)}`, ' stroke-dasharray="1 8"')}${o("rail", AT.top - 400, Y(AT.top) - 602 + 20, 10)}${o("bar", AT.top - 400, Y(AT.top) - 602 + 20, 4)}${g("translate(-18 0) scale(.72)", MOUSE("d", PAW(MC.d, 24, -76, 92, -124) + PAW(MC.d, -22, -74, 48, -92)))}`);

/* ---------- The board ---------- */
const CU = U, CH = 120 * CU, BX = 942, BY = BASE;
const BOARD = k("l-board", `${rect("woodd", BX - 46, BY - CH - 34, 98, CH + 58, 10)}${rect("wood", BX - 46, BY - CH - 34, 92, CH + 52, 10)}${rect("paper", BX - 38, BY - CH - 26, 76, CH + 36, 5)}${l("rail", 3, `M${BX - 32} ${BY + 2}H${BX + 32}`)}
<g transform="translate(${BX - 24} ${BY})">${k("l-c l-cb", rect("blue", 0, -CH, 48, CH))}${k("l-c l-co", rect("or", 0, -CH, 48, CH))}${k("l-c l-cr", rect("red", 0, -CH, 48, CH))}</g>${l("ink", 3.4, `M${BX - 36} ${BY - CH}H${BX + 36}`, ' stroke-dasharray="7 7"')}`);
const LINE = k("l-dots", l("ink", 4, `M${AT.top + 6} ${r1(Y(AT.top))}H${BX - 50}`, ' stroke-dasharray="2 11"'));
const ARROW = (n) => `${l("paper", 17, `M0 0H${n - 18}`)}${p("paper", `M${n - 24}-18L${n + 7} 0L${n - 24} 18Z`)}${rect("car", 0, -4.5, n - 14, 9, 4)}${p("car", `M${n - 18}-12L${n} 0L${n - 18} 12Z`)}`;
const SPEED = k("l-speed", [["over", 40, -34], ["half", 56, -34], ["low", 80, 34]].map(([n, q, d]) => { const x = AT[n], a = SL(x); return g(`translate(${r1(x)} ${r1(Y(x))}) rotate(${r1(a)}) translate(${-q / 2} ${d})`, ARROW(q)); }).join(""));

/* ---------- Two hills ---------- */
const HILLOCK = (x, h) => { const w = 118, y = (t) => BASE - (h * U * (1 + Math.cos(Math.PI * t))) / 2, c = list(41, (i) => { const t = -1 + i / 20; return `${i ? "L" : "M"}${r1(x + t * w)} ${r1(y(t))}`; }), ts = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72], bm = ts.map((t) => `M${r1(x + t * w)} ${r1(y(t) + 4)}V${BASE + 18}`).join(""); return `${l("woodd", 7, bm)}${l("wood", 4, bm)}${l("woodd", 15, c)}${l("woodl", 9, c)}${l("rail", 4, c)}${g(`translate(${x} ${r1(BASE - h * U - 4)})`, CAR(false))}`; };
const COL = (x, h) => `${rect("blued", x, BASE + 16 - h * U, 44, h * U, 0)}${rect("blue", x, BASE + 16 - h * U, 36, h * U, 0)}${l("rail", 3, `M${x - 10} ${BASE + 17}H${x + 54}`)}`;
const TWO = k("l-two", `${HILLOCK(420, 120)}${COL(560, 120)}${HILLOCK(766, 60)}${COL(906, 60)}`);

/* ---------- The apple on its string ---------- */
const APPLE = `${o("appled", 2, 0, 22)}${o("apple", -1, -1, 20)}${l("woodd", 4, "M0-18V-26")}${p("leaf", "M4-22C12-34 24-32 28-26C20-18 10-18 4-22Z")}`;
const APPLEV = k("l-applev", `${rect("woodd", 560, 176, 18, 408, 4)}${rect("wood", 560, 176, 12, 408, 4)}${rect("woodd", 548, 170, 196, 16, 5)}${rect("woodl", 548, 170, 190, 10, 5)}${l("ink", 5, "M578 584H606M578 304H606")}${l("ink", 3, "M592 304V584", ' stroke-dasharray="2 9"')}${g("translate(566 444)", `${rect("paper", -78, -26, 62, 40, 8)}<text x="-47" y="3" font-size="27" text-anchor="middle" fill="${v("ink")}">1 m</text>`)}
${o("rail", 672, 196, 15)}${o("bar", 672, 196, 5)}${l("rope", 5, "M658 198V280")}${l("rope", 5, "M686 198L796 484")}${g("translate(658 306)", APPLE)}${l("ink", 3, "M608 304H630", ' stroke-dasharray="4 6"')}${g("translate(838 592) scale(1.2)", MOUSE("d", PAW(MC.d, -24, -74, -34, -94) + PAW(MC.d, 20, -72, -24, -76)))}`);

/* ---------- Cocoa and ice ---------- */
const WAVY = (d) => `${l("paper", 11, d)}${l("red", 6, d)}`;
const HEAT = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `${WAVY("M0 0q5-9 10 0t10 0t9-2")}${p("paper", "M24-14L46-1L26 13Z")}${p("red", "M27-9L41-1L28 8Z")}`);
const CUP = `${p("cupd", "M-22-22H24L20 20H-18Z")}${p("cup", "M-22-22H16L13 20H-18Z")}${el("cupd", 1, -22, 23, 7)}${el("cocoa", 1, -21, 18, 4.6)}${l("steam", 4, "M-7-32q-5-5 0-10M8-32q-5-5 0-10", ' opacity=".85"')}`;
const GLASS = `${p("water", "M-24-14H24L20 30H-20Z")}<path d="M-27-34H27L21 31H-21Z" fill="${v("glass")}" fill-opacity=".35" stroke="${v("glassd")}" stroke-width="4"/>${g("translate(1 -10) rotate(-9)", `${rect("iced", -14, -14, 30, 30, 5)}${rect("ice", -14, -14, 25, 25, 5)}`)}`;
const TABLE = `${rect("tabled", 330, 520, 610, 26, 8)}${rect("table", 330, 520, 598, 18, 8)}${rect("tabled", 372, 546, 18, 90, 3)}${rect("tabled", 872, 546, 18, 90, 3)}`;
const PAD = (m, x, y) => `${o(MC[m][1], x, y, 11)}${o(MC[m][2], x, y, 8)}`;
const HOLD = (m) => PAW(MC[m], -28, -72, -34, -40) + PAW(MC[m], 28, -72, 34, -40) + PAD(m, -34, -40) + PAD(m, 34, -40);
const warm = (x, m) => g(`translate(${x} 560) scale(1.55)`, `${MOUSE(m, "", false)}${g("translate(0 -42)", CUP)}${HOLD(m)}`) + HEAT(x - 6, 500, 180) + HEAT(x + 6, 500, 0);
const CUPS = k("l-cups", `${warm(440, "a")}${warm(630, "b")}${k("l-third", warm(820, "c"))}${k("l-icev", `${g("translate(820 560) scale(1.55)", `${MOUSE("c", "", false)}${g("translate(0 -46)", GLASS)}${PAW(MC.c, -28, -72, -12, -74)}${PAD("c", -10, -74)}${PAW(MC.c, 28, -72, 30, -38)}${PAD("c", 30, -38)}`)}${HEAT(804, 440, 62)}`)}${TABLE}`);

export const svg = `<svg class="l-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${GARDEN}${k("l-ride", `${TRACK}${LINE}${CRANK}`)}${k("l-car", CAR())}${SPEED}${BOARD}${TWO}${APPLEV}${CUPS}${k("l-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".l-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1";
const SUM = { top: [120, 0, 0], over: [90, 30, 0], half: [60, 60, 0], low: [0, 120, 0], rub: [0, 108, 12], second: [84, 12, 24], end: [0, 0, 120] };
export const css = `${S}{${vars(LIGHT)};--l-ink0:#1E1B30;--l-nose:#33201A;--l-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)};--l-ink0:#12101F;--l-nose:#1B110D;--l-white:#F1F3F8}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("skyh")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1.1s cubic-bezier(.4,.4,.4,1),opacity .4s}
:is(.l-ride,.l-car,.l-board,.l-dots,.l-speed,.l-two,.l-applev,.l-cups,.l-icev){opacity:0}
${on("view", ["ride"], ":is(.l-ride,.l-car)", SHOW)}${on("view", ["two"], ".l-two", SHOW)}${on("view", ["apple"], ".l-applev", SHOW)}${on("view", ["cups"], ".l-cups", SHOW)}
${Object.entries(AT).map(([n, x]) => on("car", [n], ".l-car", `transform:translate(${r1(x)}px,${r1(Y(x) - 3)}px) rotate(${r1(SL(x))}deg) scale(.85)`)).join("")}
${on("sum", Object.keys(SUM), ".l-board", SHOW)}${on("sum", ["none"], ".l-board", HIDE)}${on("view", ["two", "apple", "cups"], ".l-board", HIDE)}
${Object.entries(SUM).map(([n, [a, b2, c]]) => `${on("sum", [n], ".l-cb", `transform:scaleY(${r1(a) / 120})`)}${on("sum", [n], ".l-co", `transform:translateY(${r1(-a * CU)}px) scaleY(${b2 / 120})`)}${on("sum", [n], ".l-cr", `transform:translateY(${r1(-(a + b2) * CU)}px) scaleY(${c / 120})`)}`).join("")}
${on("speed", [1], ".l-speed", SHOW)}${on("dots", [1], ".l-dots", SHOW)}${on("ice", [1], ".l-icev", SHOW)}${on("ice", [1], ".l-third", HIDE)}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .l-names{opacity:0}
${S}[data-box="narrow"] .l-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "234 -62 764 764", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "ride", car: "foot", sum: "none", speed: 0, dots: 0, ice: 0 };
export const story = {
  id: "energy", title: "Energy", after: "", ages: "Age 11 and up", grain: "line",
  about: "Three mice ride a small roller coaster, and three columns keep count.",
  start: { set: { ...START }, look: "A small wooden roller coaster in a garden at evening. Three mice sit in a red car at the foot of the first hill, with a bar across their laps. A fourth mouse stands at a crank." },
  pages: [
    { lines: ["It takes energy to lift a thing, set it moving, or warm it."], beats: [
      b(0, 6, { car: "top" }, "A fourth mouse turns a crank, and a chain draws the car up the first hill. The energy comes from the mouse.", "", "turn")] },
    { lines: ["A car at the top of a hill has stored energy, called potential energy."], beats: [
      b(0, 7, { sum: "top" }, "The car stands still at the top. A board shows a blue column for its potential energy, and the column reaches a line.", "", "pop"),
      b(0, 13, {}, "The Earth pulls the car down. Lifting it against that pull is what stored the energy.")] },
    { lines: ["The higher the hill, the more potential energy the car has."], beats: [
      b(0, 3, { view: "two" }, "Two cars that are alike stand on two hills. One hill is twice as high as the other, and its blue column is twice as tall.", "", "turn")] },
    { lines: ["Lifting a small apple 1 meter takes about 1 joule of energy."], beats: [
      b(0, 5, { view: "apple" }, "A mouse has raised an apple on a string to a mark 1 meter from the ground. The apple's mass is about 100 grams.", "", "turn"),
      b(0, 9, {}, "A joule is a unit of energy, as a meter is a unit of length.")] },
    { lines: ["When the car rolls, it has kinetic energy: the faster it goes, the more."], beats: [
      b(0, 3, { view: "ride", car: "over", sum: "over" }, "Make believe for now that nothing rubs, and that no air is in the way. The car has tipped over the top and rolls down.", "", "turn"),
      b(0, 7, {}, "The blue column is shorter. An orange column, for kinetic energy, stands on top of it, and the two still reach the line.", "", "pop")] },
    { lines: ["As the car rolls down, its potential energy turns into kinetic energy."], beats: [
      b(0, 4, { car: "half", sum: "half" }, "Halfway down, the blue column and the orange one are equally tall. Each is half of the whole.", "", "pop", 2),
      b(0, 11, { car: "low", sum: "low" }, "At the bottom the blue column is empty, and the orange one is full.", "", "pop", 4)] },
    { lines: ["The car is slowest at the top and fastest at the bottom."], beats: [
      b(0, 11, { speed: 1 }, "Three arrows show its velocity at three places on the way down. The lower the car is, the longer the arrow.", "", "bright")] },
    { lines: ["Friction and the air turn some of the car's energy into thermal energy."], beats: [
      b(0, 2, { car: "top", sum: "top", speed: 0 }, "The car is at the top again, and the make-believe is over. The wheels rub on the track, and the air pushes against the car.", "", "low"),
      b(0, 12, { car: "low", sum: "rub" }, "The car is at the bottom of the first hill. A short red column, for thermal energy, has taken some of the room of the orange one. The wheels, the track, and the air are a little warmer.", "", "turn")] },
    { lines: ["With no motor, the car can never again climb as high as the first hill."], beats: [
      b(0, 7, { car: "second", sum: "second", dots: 1 }, "The car is at the top of the second hill, and it is still rolling. A dotted line shows the height of the first hill, which is higher.", "", "pop"),
      b(0, 14, {}, "The blue column is shorter than it was on the first hill, because the red one has grown.")] },
    { lines: ["Energy is never used up: it changes form, but the total stays the same."], beats: [
      b(0, 4, { car: "end", sum: "end", dots: 0 }, "The car has rolled to a stop on the last flat stretch. The blue and orange columns are empty.", "", "low"),
      b(0, 13, {}, "The red column alone reaches the line. The energy has spread out through the car, the track, and the air. Counted together, they have as much as there was at the start.", "", "bright")] },
    { lines: ["Thermal energy goes by itself from a warmer thing to a cooler one, never back."], beats: [
      b(0, 12, { view: "cups" }, "The mice hold cups of warm cocoa. Small wavy red arrows go from the cups to their paws.", "", "turn")] },
    { lines: ["Ice feels cold because thermal energy leaves your hand and goes into the ice."], beats: [
      b(0, 13, { ice: 1 }, "A mouse touches an ice cube in her glass of water. The wavy arrows go from her paw into the ice.", "The three mice sit in the garden after the ride. Two hold cups of warm cocoa, and one touches an ice cube in a glass of water. Wavy red arrows go from the cups to the paws, and from her paw into the ice.", "bright")] },
  ],
  cover: { ...START, car: "second" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
