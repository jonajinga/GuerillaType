/* Logic: the third unit of How computers work (plans/stories-and-courses.md).

   In an old mill a beaver joins buttons, wires, and a lamp, and a duck stands on the buttons. A pressed button
   is 1, and one that is up is 0; a lit lamp is 1, and a dark one is 0. A gold button joins the path when it is
   pressed, and a red one breaks it, much as the two kinds of transistor do. A loop with a gap has no current
   anywhere, so no wire is bright up to a gap. Then the boards get covers, and are boxes with AND, OR, and NOT
   on them: bits go in at the left and come out at the right, and a wire that holds a 1 is bright.

   The state, on the root:
     data-view    room, two, one1, not0, not1, and11, and10, or10, or11, table, covers, ports, chain, chip, pair,
                  nesta, nestb, sums, adder, mill; the digits say which buttons are down
     data-step    0, 1       the second part of a picture: the answers in the table, the short tables under the
                             boxes, the bits that have come out of the second gate
     data-eve     0, 1       the mill by day, and in the evening
     data-names   off        the check takes the names away */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--lo-${n})`;
const LIGHT = { wall: "#C9BBA6", walld: "#AE9F89", stone: "#B9AC98", bench: "#A97750", benchd: "#7F5638", benchl: "#C9976B", frame: "#8D6747", sky: "#A9D3F0", hill: "#8FBF7C", hilld: "#6FA262", water: "#6CAFD6", waterl: "#A9D8EE", wheel: "#7A5638", wheeld: "#5B3E28", mill: "#D8C7AC", milld: "#BCA98B", roof: "#A2523F", roofd: "#7E3D30", esky: "#5C6BAE", esky2: "#F2B08A", ewater: "#5B78B0", post: "#5D4A3C",
  board: "#F6EEDD", boardd: "#D9CCB2", wire: "#9AA3B4", hot: "#F08A24", batt: "#4B586E", battl: "#D9A441", gold: "#E2B04A", goldd: "#B0832C", redc: "#D9603F", redd: "#A5432B", steel: "#5F6B80", lit: "#FFD65C", litl: "#FFF3BE", bulb: "#56657B", rim: "#93A3B8", page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C", line: "#B9C3D6", not: "#E07A5F", and: "#4F86C6", or: "#5FA777", white: "#FBFAF7", one: "#C2562D",
  duck: "#C9A27A", duckd: "#A17B55", duckl: "#E9D2B4", bill: "#F0A23C", foot: "#EE8E2E", chick: "#F6D65C", chickd: "#D9B23C", bev: "#9A6B48", bevd: "#73492E", bevl: "#CDA37E", tail: "#4B3A33", tooth: "#FFFDF4", chip: "#2B303B", card: "#4E9A6B", pin: "#D9B45A", cell: "#8FA6C8" };
const DARK = { wall: "#5E554C", walld: "#4A433B", stone: "#544B43", bench: "#75523A", benchd: "#533A29", benchl: "#94704F", frame: "#604630", sky: "#6F9FC0", hill: "#5F8A54", hilld: "#476D41", water: "#4783A8", waterl: "#7FB3CC", wheel: "#5C412C", wheeld: "#3F2C1E", mill: "#A29277", milld: "#85775F", roof: "#7D4033", roofd: "#5C2E25", esky: "#343E74", esky2: "#B77A66", ewater: "#36507F", post: "#43362D",
  board: "#2B3650", boardd: "#1E273C", wire: "#6F7C94", hot: "#F79A3E", batt: "#8795AE", battl: "#CF9E3D", gold: "#D3A544", goldd: "#A07628", redc: "#D0593A", redd: "#983E29", steel: "#9BA8BE", lit: "#FFD04E", litl: "#FFEFAF", bulb: "#46556C", rim: "#7F90A6", page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8", line: "#46557A", not: "#CF6B51", and: "#4A7DBA", or: "#4F9367", white: "#EDEAE3", one: "#F59A6B",
  duck: "#B08C68", duckd: "#876645", duckl: "#D2BB9C", bill: "#DB9232", foot: "#D97F28", chick: "#E2C250", chickd: "#BE9A32", bev: "#86603F", bevd: "#5F3D27", bevl: "#B58E6B", tail: "#3A2C27", tooth: "#F3EFE2", chip: "#11151D", card: "#3E7F57", pin: "#C2A04D", cell: "#6D86AC" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--lo-${n}:${c}`).join(";");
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
const bitc = (q) => (q === "1" || q === 1 ? "one" : "dim");

/* ---------- The lamp, the battery, the duck, and the beaver ---------- */
const SHINE = `<circle r="60" fill="url(#~gb)"/>${list(8, (i) => g(`rotate(${i * 45 + 22.5})`, l("lit", 5, "M0-39V-47")))}${o("lit", 0, 0, 30)}${o("litl", -5, -6, 18)}`;
const LAMP = (x, y, on, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${on ? '<use href="#~on"/>' : `<circle r="30" fill="${v("bulb")}" stroke="${v("rim")}" stroke-width="4"/>`}`);
const BATT = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${rect("batt", -52, -21, 104, 42, 6)}${rect("battl", 22, -21, 30, 42, 6)}${rect("batt", 52, -9, 8, 18, 2)}${l("white", 4.5, "M-40 0H-26M30 0H44M37-7V7")}`);
/* She stands above her feet; the legs are drawn for each board. */
const DUCK = `${p("duckd", "M84-14C104-30 122-34 128-28C122-10 108 8 88 12Z")}${p("duck", "M-84-20C-70-52 40-56 90-22C98 4 70 36 10 38C-50 40-92 14-84-20Z")}${p("duckl", "M-80-4C-60 30 40 34 72 14C50 38 10 40-10 38C-50 36-80 18-80-4Z")}${p("duckd", "M-20-24C10-44 60-34 82-12C60 12 10 14-8 0C-18-8-24-16-20-24Z")}${l("duck", 3, "M10-8C26-4 44-6 58-12M20 2C32 4 46 2 56-2")}${p("duck", "M-86-12C-92-40-84-62-74-78L-40-76C-42-56-38-36-26-26Z")}${o("duck", -66, -92, 31)}${p("duckd", "M-92-104C-84-126-50-128-38-104C-52-112-76-112-92-104Z")}${p("bill", "M-92-98C-108-98-124-92-128-84C-116-78-100-80-90-84Z")}${l("duckd", 2, "M-122-86C-110-86-100-88-92-90")}${o("ink0", -76, -98, 4.6)}${o("white", -77.6, -99.6, 1.6)}`;
const LEG = (x0, y0, x, y) => `${l("foot", 8, `M${x0} ${y0}L${x} ${y - 7}`)}${p("foot", `M${x + 6} ${y - 9}C${x - 6} ${y - 11} ${x - 22} ${y - 5} ${x - 27} ${y}H${x + 12}Z`)}`;
const TUCK = (x, y) => `${l("foot", 8, `M${x} ${y}l10 22`)}${p("foot", `M${x + 14} ${y + 18}c-10-2-26 6-28 14l12-2l6 6l6-6l8 4Z`)}`;
const BEAVER = (arm) => `${p("tail", "M28-10C52-6 78-24 92-14C98 0 74 16 48 12C34 10 26 0 28-10Z")}${el("bevd", -16, -4, 20, 7)}${el("bevd", 18, -4, 20, 7)}${p("bevd", "M-40-10C-52-48-36-100 2-100S52-52 42-10C24 0-22 0-40-10Z")}${p("bev", "M-40-10C-51-48-35-99 0-99C32-96 42-50 30-9C10-2-24-2-40-10Z")}${p("bevl", "M-36-14C-42-46-30-76-12-76C6-74 12-40 4-11C-10-6-26-7-36-14Z")}${o("bevd", -32, -154, 9)}${o("bevd", 28, -156, 9)}${p("bev", "M-46-122C-46-150-26-164 0-164S44-148 44-120C42-100 22-90-2-90C-28-90-44-102-46-122Z")}${p("bevl", "M-34-112C-30-126 10-128 18-112C18-98 6-90-8-90C-22-90-34-98-34-112Z")}${o("ink0", -24, -130, 5)}${o("ink0", 14, -130, 5)}${o("white", -25.6, -132, 1.7)}${o("white", 12.4, -132, 1.7)}${el("ink0", -9, -117, 8, 5.4)}${l("bevd", 2.2, "M-9-111V-105M-24-106C-18-101-14-102-9-105C-4-102 0-101 6-106")}${rect("tooth", -14, -104, 10, 10, 2)}${arm}`;
const BARM = `${l("bevd", 13, "M-30-72C-48-66-60-70-70-80")}${o("bevd", -73, -83, 8)}${l("bev", 13, "M26-70C40-58 38-44 28-38")}${o("bevd", 26, -37, 8)}`;

/* ---------- The boards: a loop from the battery, past the buttons, through the lamp, and back ---------- */
const Y1 = 350, XM = 625, YB = 536, XL = 384, XR = 876;
/* Gold joins the path when it is down; red breaks it. */
const BTN = (x, y, down, red) => { const d = down ? 22 : 0, bar = red ? y + 5 + d : y - 27 + d; return `${rect("steel", x - 4, y - 72 + d, 8, bar - y + 72 - d, 2)}${rect(red ? "redd" : "goldd", x - 34, y - 84 + d, 68, 16, 6)}${rect(red ? "redc" : "gold", x - 34, y - 88 + d, 68, 14, 6)}${rect("steel", x - 38, bar, 76, 9, 3)}${o("steel", x - 28, y, 7)}${o("steel", x + 28, y, 7)}${T(x + 62, y - 22, 40, down ? 1 : 0, bitc(down ? 1 : 0))}`; };
const CIRC = (name, bits, lit) => {
  const kind = name.replace(/\d/g, ""), red = kind === "not", or = kind === "or", b = [...bits].map(Number), xs = b.length === 1 ? [630] : [534, 716], ys = [Y1, Y1];
  const rung = (y, at) => { const cut = at.sort((a, c) => a - c); let d = `M${XL} ${y}`; for (const x of cut) d += `H${x - 28}M${x + 28} ${y}`; return `${d}H${XR}`; };
  const base = `${rung(Y1, [...xs])}${or ? `M${XM} ${Y1}V${YB}` : ""}`, sides = `M${XL} ${Y1}V${YB}H${XR}V${Y1}`;
  const flow = !lit ? "" : or ? `${b[0] ? `M${XM} ${Y1}H${XL}V${YB}H${XM}` : ""}${b[1] ? `M${XM} ${Y1}H${XR}V${YB}H${XM}` : ""}M${XM} ${Y1}V${YB}` : `M${XL} ${Y1}V${YB}H${XR}V${Y1}Z`;
  const cap = (i) => ys[i] - 88 + (b[i] ? 22 : 0), bx = b.length === 1 ? (b[0] ? 640 : 728) : 632, hips = b.length === 1 ? [630, 664] : [604, 660];
  const legs = b.length === 1 ? (b[0] ? `${LEG(630, 168, 630, cap(0))}${TUCK(666, 164)}` : `${LEG(716, 166, 712, 296)}${LEG(752, 166, 756, 296)}`) : b.map((q, i) => (q ? LEG(hips[i], 168, xs[i], cap(i)) : TUCK(hips[i] + 4, 164))).join("");
  return k(`lo-${name}`, `${PLAIN}${rect("boardd", 336, 300, 592, 306, 12)}${rect("board", 330, 294, 592, 306, 12)}${l("wire", 9, base + sides)}${flow ? l("hot", 9, flow) : ""}${or ? `${o(lit ? "hot" : "wire", XM, Y1, 9)}${o(lit ? "hot" : "wire", XM, YB, 9)}` : ""}${xs.slice(0, b.length).map((x, i) => BTN(x, ys[i], b[i], red)).join("")}${or ? `${g(`translate(${XM} 408) rotate(90)`, BATT(0, 0, 0.66))}${rect("batt", XM - 8, 378, 16, 16)}${l("white", 3, `M${XM - 5} 386H${XM + 5}`)}` : BATT(488, YB)}${or ? LAMP(XM, 488, lit, 0.8) : LAMP(762, YB, lit, 0.94)}${T(or ? 690 : 838, or ? 502 : YB - 20, 40, lit ? 1 : 0, bitc(lit ? 1 : 0))}${legs}${g(`translate(${bx} 136)`, DUCK)}`);
};
const CIRCS = { one1: ["1", 1], not0: ["0", 1], not1: ["1", 0], and11: ["11", 1], and10: ["10", 0], or10: ["10", 1], or11: ["11", 1] };

/* ---------- The workroom ---------- */
const WHEEL = `${o("wheeld", 0, 0, 62)}${o("sky", 0, 0, 50)}${list(8, (i) => g(`rotate(${i * 45})`, `${rect("wheel", -3, -60, 6, 60)}${rect("wheeld", -14, -70, 28, 10, 2)}`))}${o("wheel", 0, 0, 11)}<circle r="56" fill="none" stroke="${v("wheel")}" stroke-width="7"/>`;
const ROOM = k("lo-room", `${rect("wall", -1500, -900, 4200, 2600)}${list(44, (i) => { const x = -40 + ((i * 173) % 1340), y = 16 + ((i * 97) % 400); return rect(i % 2 ? "walld" : "stone", x, y, 62 + (i % 3) * 16, 25, 8, ' opacity=".5"'); })}${rect("frame", -1500, 0, 4200, 22)}
${rect("frame", 344, 62, 262, 218, 6)}<g transform="translate(358 76)" clip-path="url(#~wn)">${rect("sky", 0, 0, 234, 190)}${p("hill", "M0 96C50 66 110 84 150 74S220 64 234 70V190H0Z")}${p("hilld", "M0 118C60 104 130 122 234 100V190H0Z")}${p("water", "M0 150C70 140 150 154 234 142V190H0Z")}${l("waterl", 3, "M20 164H66M96 172H150M170 160H212")}${g("translate(178 112) scale(.82)", WHEEL)}</g>${rect("frame", 471, 76, 8, 190)}${rect("frame", 334, 278, 282, 14, 3)}
${rect("benchd", -1500, 470, 4200, 900)}${rect("bench", -1500, 446, 4200, 40)}${rect("benchl", -1500, 446, 4200, 11)}${list(9, (i) => rect("bench", -80 + i * 170, 498, 150, 200, 4, ' opacity=".55"'))}
${g("translate(816 450) scale(1.5)", BEAVER(BARM))}${rect("boardd", 384, 366, 330, 84, 7)}${rect("board", 380, 360, 330, 84, 7)}${l("wire", 5, "M400 384H520M574 384H690V426H400V384")}${BATT(470, 426, 0.5)}${LAMP(630, 426, 0, 0.52)}${g("translate(547 384) scale(.66)", BTN(0, 0, 0, 0).replace(/<text.*?<\/text>/, ""))}${l("steel", 3.4, "M724 440L748 420M722 428L746 440")}
${g("translate(440 334) scale(.62)", `${LEG(-10, 32, -14, 183)}${LEG(24, 32, 30, 183)}${DUCK}`)}`);
const TWO = k("lo-two", `${PLAIN}${[[470, 1, "true"], [790, 0, "false"]].map(([x, q, w]) => `${rect("boardd", x - 124, 106, 260, 400, 14)}${rect("board", x - 130, 100, 260, 400, 14)}${LAMP(x, 250, q, 1.7)}${T(x, 408, 48, w)}${T(x, 470, 54, q, bitc(q))}`).join("")}`);

/* ---------- The table of all four cases ---------- */
const COL = [404, 506, 660, 836], CASES = [[0, 0], [0, 1], [1, 0], [1, 1]];
const TABLE = k("lo-table", `${PLAIN}${rect("boardd", 340, 70, 590, 490, 12)}${rect("board", 334, 64, 590, 490, 12)}${T(COL[0], 128, 44, "A")}${T(COL[1], 128, 44, "B")}${l("ink", 3, "M356 154H902")}${CASES.map(([a, c], i) => `${T(COL[0], 222 + i * 88, 50, a, bitc(a))}${T(COL[1], 222 + i * 88, 50, c, bitc(c))}${i ? l("line", 2, `M356 ${168 + i * 88}H902`) : ""}`).join("")}
${k("lo-more", `${l("ink", 3, "M574 84V534")}${T(COL[2], 126, 33, "A AND B")}${T(COL[3], 126, 33, "A OR B")}${CASES.map(([a, c], i) => `${T(COL[2], 222 + i * 88, 50, a & c, bitc(a & c))}${T(COL[3], 222 + i * 88, 50, a | c, bitc(a | c))}`).join("")}<circle cx="${COL[2]}" cy="468" r="33" fill="none" stroke="${v("one")}" stroke-width="5"/><circle cx="${COL[3]}" cy="204" r="33" fill="none" stroke="${v("one")}" stroke-width="5"/>`)}`);

/* ---------- Boxes with their jobs on them; inputs at the left, the output at the right ---------- */
const NAME = { NOT: "not", AND: "and", OR: "or" };
const GATE = (n, x, y, s = 1) => { const w = (n === "NOT" ? 92 : 112) * s, h = (n === "NOT" ? 68 : 104) * s; return `${rect("ink0", x - w / 2 + 4, y - h / 2 + 5, w, h, 12 * s, ' opacity=".22"')}${rect(NAME[n], x - w / 2, y - h / 2, w, h, 12 * s)}${T(x, y + 13 * s, 36 * s, n, "white")}`; };
/* A wire that ends in an arrowhead at a gate or beyond it, bright if it holds a 1; the bit stands over it. */
const WIRE = (q, d, at, s = 40, tip) => `${l(q ? "hot" : "wire", 7, d)}${tip ? p(q ? "hot" : "wire", `M${tip[0] - 15} ${tip[1] - 12}L${tip[0] + 4} ${tip[1]}L${tip[0] - 15} ${tip[1] + 12}Z`) : ""}${at ? T(at[0], at[1], s, at[2] ?? (q === null ? "" : q ? 1 : 0), q ? "one" : "dim") : ""}`;
const mini = (kind) => { const or = kind === "or", red = kind === "not"; return `${rect("boardd", -92, -62, 190, 132, 8)}${rect("board", -96, -66, 190, 132, 8)}${l("wire", 5, red ? "M-76-30H-18M18-30H76V40H-76V-30" : `M-76-30H-50M-14-30H14M50-30H76V40H-76V-30${or ? "M0-30V40" : ""}`)}${(red ? [[0, -30]] : [[-32, -30], [32, -30]]).map(([x, y]) => `${rect("steel", x - 2, y - 22, 4, 16)}${rect(red ? "redc" : "gold", x - 14, y - 28, 28, 8, 3)}${rect("steel", x - 17, red ? y + 2 : y - 12, 34, 4, 1.5)}`).join("")}${or ? g("translate(0 -7) rotate(90)", BATT(0, 0, 0.3)) : BATT(-34, 40, 0.42)}${or ? LAMP(0, 24, 0, 0.36) : LAMP(40, 40, 0, 0.42)}`; };
const TAB = (rows, x, y) => rows.map(([a, c], i) => T(x, y + i * 38, 29, `${a} ${c}`, "ink")).join("");
const COVERS = k("lo-covers", `${PLAIN}${[["NOT", 424], ["AND", 630], ["OR", 836]].map(([n, x]) => `${k("lo-half", `${g(`translate(${x} 330)`, mini(n.toLowerCase()))}${rect("ink0", x - 94, 218, 190, 84, 10, ' opacity=".2"')}${rect(NAME[n], x - 98, 212, 190, 84, 10)}${T(x - 3, 268, 40, n, "white")}`)}`).join("")}
${k("lo-more", `${GATE("NOT", 424, 200, 1.3)}${GATE("AND", 630, 200, 1.3)}${GATE("OR", 836, 200, 1.3)}${TAB([["0", "\u2192 1"], ["1", "\u2192 0"]], 424, 340)}${TAB(CASES.map(([a, c]) => [`${a} ${c}`, `\u2192 ${a & c}`]), 630, 340)}${TAB(CASES.map(([a, c]) => [`${a} ${c}`, `\u2192 ${a | c}`]), 836, 340)}`)}`);
const none = (d, tip) => `${l("wire", 7, d)}${tip ? p("wire", `M${tip[0] - 15} ${tip[1] - 12}L${tip[0] + 4} ${tip[1]}L${tip[0] - 15} ${tip[1] + 12}Z`) : ""}`;
const PORTS = k("lo-ports", `${PLAIN}${[["AND", 150], ["OR", 320], ["NOT", 480]].map(([n, y]) => `${n === "NOT" ? none(`M430 ${y}H574`, [576, y]) : `${none(`M430 ${y - 28}H564`, [566, y - 28])}${none(`M430 ${y + 28}H564`, [566, y + 28])}`}${none(`M690 ${y}H816`, [820, y])}${GATE(n, 630, y, 1.1)}`).join("")}`);
const CHAIN = k("lo-chain", `${PLAIN}${none("M340 280H424", [426, 280])}${none("M340 350H424", [426, 350])}${l("ink", 9, "M548 315H696")}${p("ink", "M684 299L706 315L684 331Z")}${none("M810 315H900", [904, 315])}${GATE("AND", 490, 315, 1.12)}${GATE("NOT", 762, 315, 1.12)}`);

/* ---------- A chip, closer and closer; and a NOT gate with its two transistors ---------- */
const CHIP = k("lo-chip", `${PLAIN}${rect("card", 330, 56, 300, 236, 12)}${list(4, (i) => l("pin", 4, `M346 ${92 + i * 46}H396M614 ${92 + i * 46}H564`))}${list(8, (i) => `${rect("pin", 408 + i * 19, 86, 9, 18)}${rect("pin", 408 + i * 19, 246, 9, 18)}`)}${rect("chip", 396, 100, 168, 150, 8)}${o("bulb", 414, 118, 6)}
${l("line", 3, "M480 176L616 262M494 190L616 566")}<rect x="478" y="174" width="18" height="18" fill="none" stroke="${v("lit")}" stroke-width="4"/>${rect("ink0", 610, 256, 316, 316, 12)}${list(100, (i) => rect(i === 55 ? "not" : "cell", 622 + (i % 10) * 29.4, 268 + Math.floor(i / 10) * 29.4, 25, 25, 4))}<rect x="765" y="411" width="34" height="34" rx="5" fill="none" stroke="${v("lit")}" stroke-width="5"/>`);
/* One is on when the input is 0 and joins the output to plus; the other is on when it is 1 and joins it to minus. */
const TRAN = (y, on, bit) => `${rect(on ? "lit" : "cell", 566, y - 38, 128, 76, 10)}${T(630, y - 6, 27, on ? "on" : "off", "ink0")}${l("ink0", 7, on ? `M590 ${y + 18}H670` : `M590 ${y + 18}H616M644 ${y + 18}H670`)}`;
const HALF = (x, q) => g(`translate(${x} 36) scale(.86)`, `${rect("not", 536, 78, 188, 470, 14, ' opacity=".28"')}<rect x="536" y="78" width="188" height="470" rx="14" fill="none" stroke="${v("not")}" stroke-width="5"/>${l(q ? "wire" : "hot", 7, "M630 112V160M630 236V313H764")}${l(q ? "hot" : "wire", 7, "M494 313H514V198H562M514 313V428H562")}${l("wire", 7, "M630 466V512M630 313V390")}${T(630, 108, 32, "+")}${T(630, 540, 32, "-")}${TRAN(198, !q)}${TRAN(428, q)}${T(474, 326, 44, q, bitc(q))}${T(784, 326, 44, 1 - q, bitc(1 - q))}`);
const PAIR = k("lo-pair", `${PLAIN}${HALF(-76, 0)}${HALF(252, 1)}`);

/* ---------- Brackets as thin frames; the second bit comes out in the second step ---------- */
const FRAME = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" stroke="${v("ink")}" stroke-width="4" stroke-dasharray="11 9"/>`;
const NEST = (name, title, frame, first, second, gates) => k(name, `${PLAIN}${title}${frame}${first}${k("lo-less", second[0])}${k("lo-more", second[1])}${gates}`);
const say = (a, x = 630, y = 120, s = 44) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="${v("ink")}">${a}</text>`;
const NESTA = NEST("lo-nesta", say("NOT (1 AND 0)"), FRAME(414, 226, 168, 196), `${WIRE(1, "M344 288H432", [366, 270], 40, [436, 288])}${WIRE(0, "M344 360H432", [366, 404], 40, [436, 360])}${WIRE(0, "M556 324H690", [632, 304], 44, [694, 324])}`, [none("M790 324H866", [870, 324]), `${WIRE(1, "M790 324H866", [836, 300], 58, [870, 324])}${T(630, 520, 44, "NOT 0 = 1")}`], `${GATE("AND", 498, 324, 1.1)}${GATE("NOT", 746, 324, 1.1)}`);
const NESTB = NEST("lo-nestb", say("(NOT 1) AND 0"), FRAME(408, 224, 152, 128), `${WIRE(1, "M344 288H428", [366, 270], 40, [432, 288])}${WIRE(0, "M538 288H684", [612, 268], 44, [688, 288])}`, [`${l("wire", 7, "M344 400H640V360H684")}${none("M812 324H876", [880, 324])}${T(366, 446, 40, 0, "dim")}`, `${WIRE(0, "M344 400H640V360H684", [366, 446], 40, [688, 360])}${WIRE(0, "M812 324H876", [848, 300], 58, [880, 324])}${T(630, 530, 44, "0 AND 0 = 0")}`], `${GATE("NOT", 484, 288, 1.06)}${GATE("AND", 750, 324, 1.1)}`);

/* ---------- Adding two bits ---------- */
const SUMS = k("lo-sums", `${PLAIN}${CASES.map(([a, c], i) => { const n = a + c, y = 150 + i * 116; return `${rect("boardd", 366, y - 62, 540, 92, 10)}${rect("board", 360, y - 66, 540, 92, 10)}${T(530, y, 56, `${a} + ${c} =`)}${rect(n > 1 ? "lit" : "line", 676, y - 52, 56, 64, 8, ' opacity=".75"')}${T(704, y, 56, n >> 1, n > 1 ? "ink0" : "ink")}${T(760, y, 56, n & 1)}`; }).join("")}`);
const ADDER = k("lo-adder", `${PLAIN}${T(352, 190, 50, "A")}${T(352, 238, 44, 1, "one")}${T(352, 400, 50, "B")}${T(352, 448, 44, 1, "one")}
${l("hot", 7, "M376 176H464M424 176V396H464")}${p("hot", "M452 164L470 176L452 188ZM452 384L470 396L452 408Z")}${l("hot", 7, "M376 460H464M396 460V240H412A12 12 0 0 1 436 240H464")}${p("hot", "M452 228L470 240L452 252ZM452 448L470 460L452 472Z")}${o("hot", 424, 176, 9)}${o("hot", 396, 460, 9)}
${l("hot", 7, "M592 208H868M650 208V300")}${o("hot", 650, 208, 9)}${p("hot", "M638 292L650 310L662 292ZM856 196L874 208L856 220Z")}${l("wire", 7, "M696 348H710V404H724")}${p("wire", "M712 392L730 404L712 416Z")}${l("hot", 7, "M592 428H640V460H724")}${p("hot", "M712 448L730 460L712 472Z")}${l("wire", 7, "M852 432H868")}${p("wire", "M856 420L874 432L856 444Z")}
${GATE("AND", 530, 208, 1.1)}${GATE("OR", 530, 428, 1.1)}${GATE("NOT", 650, 348, 1)}${GATE("AND", 792, 432, 1.1)}${T(904, 226, 54, 1, "one")}${T(904, 450, 54, 0, "ink")}${T(722, 334, 36, 0, "dim")}${T(664, 498, 36, 1, "one")}${T(630, 582, 50, "1 + 1 = 10")}`);

/* ---------- The mill by day, and in the evening ---------- */
const PANEL = (day, near) => { const n = 1 - day, out = n & near; return `${rect("ink0", 336, 24, 588, 162, 14, ' opacity=".2"')}${rect("page", 330, 18, 588, 162, 14)}${T(374, 84, 27, "day")}${WIRE(day, "M402 76H498", [452, 62], 31, [502, 76])}${WIRE(n, "M586 76H678", [632, 62], 31, [682, 76])}${T(376, 142, 27, "near")}${WIRE(near, "M414 134H678", [452, 122], 31, [682, 134])}${WIRE(out, "M792 104H838", [822, 90], 31, [842, 104])}${GATE("NOT", 544, 76, 0.86)}${GATE("AND", 736, 104, 0.95)}${LAMP(878, 104, out, 0.66)}`; };
const CHICK = `${p("chick", "M-20-4C-18-16 14-18 24-10C28 2 14 10 0 10C-14 10-22 4-20-4Z")}${p("chickd", "M-2-6C8-12 18-8 20-2C12 4 2 2-2-6Z")}${o("chick", -16, -18, 11)}${p("bill", "M-25-20L-36-16L-25-13Z")}${o("ink0", -19, -20, 2)}`;
const SWIM = `${g("scale(.6)", DUCK)}${l("waterl", 4, "M-62 20C-30 28 30 28 72 18M-40 32H40")}`;
const SCENE = (eve) => `<rect x="-1500" y="-900" width="4200" height="2600" fill="${eve ? "url(#~ev)" : v("sky")}"/>${eve ? o("litl", 1080, 250, 28, ' opacity=".8"') : `${o("lit", 1080, 90, 38, ' opacity=".9"')}${el("white", 170, 96, 70, 17, ' opacity=".8"')}${el("white", 214, 82, 46, 17, ' opacity=".8"')}`}${p("hill", "M-1500 380C-600 280-100 300 160 320S700 270 900 296S1400 330 2700 300V900H-1500Z", eve ? ' opacity=".8"' : "")}${p("hilld", "M-1500 420C-400 360 200 380 520 384S1000 356 1260 372S2000 390 2700 370V900H-1500Z", eve ? ' opacity=".85"' : "")}
${rect("milld", 336, 262, 250, 200)}${rect("mill", 336, 262, 212, 200)}${p("roofd", "M312 268L386 196H540L612 268Z")}${p("roof", "M312 268L386 196H506L564 268Z")}${rect("frame", 372, 300, 112, 92, 4)}${rect(eve ? "lit" : "sky", 380, 308, 96, 76, 2)}<g transform="translate(380 308)" clip-path="url(#~wb)">${g("translate(52 118) scale(.62)", BEAVER(""))}</g>${rect("frame", 366, 390, 124, 9, 2)}${rect("frame", 500, 384, 40, 78, 3)}${g("translate(588 436) scale(1.02)", WHEEL.replace(v("sky"), v(eve ? "milld" : "milld")))}
<path fill="${v(eve ? "ewater" : "water")}" d="M-1500 474C-500 462 200 466 620 462S1300 468 2700 462V1700H-1500Z"/>${l("waterl", 3, "M160 506H260M420 596H520M980 520H1090M700 604H790M1050 584H1160M230 566H300", ' opacity=".6"')}${p("hilld", "M716 476C760 452 860 446 1010 452C1020 480 990 500 900 500C820 502 740 496 716 476Z")}${rect("benchd", 700, 472, 150, 11, 2)}${list(3, (i) => rect("benchd", 712 + i * 58, 480, 9, 30))}
${rect("post", 868, 300, 10, 164, 2)}${rect("post", 856, 456, 34, 9, 2)}${LAMP(873, 278, eve, 0.82)}${p("post", "M845 254L873 234L901 254Z")}${eve ? `${el("lit", 873, 540, 60, 9, ' opacity=".45"')}${el("litl", 873, 562, 38, 6, ' opacity=".4"')}${el("lit", 873, 582, 24, 5, ' opacity=".35"')}` : ""}`;
const MILL = k("lo-mill", `${k("lo-day", `${SCENE(0)}${g("translate(690 534) scale(-1 1)", SWIM)}${PANEL(1, 1)}`)}${k("lo-eve", `${SCENE(1)}${k("lo-home", `${g("translate(668 536) scale(-1 1)", SWIM)}${[[552, 556], [480, 540], [408, 560]].map(([x, y]) => g(`translate(${x} ${y}) scale(-1.05 1.05)`, `${CHICK}${l("waterl", 3, "M-24 10C-8 16 10 16 26 9")}`)).join("")}`)}${PANEL(0, 1)}`)}`);

const VIEWS = { room: ROOM, two: TWO, ...Object.fromEntries(Object.entries(CIRCS).map(([n, [q, lit]]) => [n, CIRC(n, q, lit)])), table: TABLE, covers: COVERS, ports: PORTS, chain: CHAIN, chip: CHIP, pair: PAIR, nesta: NESTA, nestb: NESTB, sums: SUMS, adder: ADDER, mill: MILL };
const NAMES = {
  ports: `${T(376, 158, 26, "inputs")}${T(376, 328, 26, "inputs")}${T(376, 488, 26, "input")}${T(872, 158, 26, "output")}${T(872, 328, 26, "output")}${T(872, 488, 26, "output")}`,
  chain: `${T(626, 256, 26, "output")}${T(626, 392, 26, "and input")}`,
  chip: `${T(480, 330, 26, "a chip")}${T(630, 612, 25, "Not to scale")}`,
  pair: `${T(630, 604, 25, "Not to scale")}`,
};
const stop = (at, c, q = 1) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
export const svg = `<svg class="lo-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~wn"><rect width="234" height="190"/></clipPath><clipPath id="~wb"><rect width="96" height="76"/></clipPath><g id="~on">${SHINE}</g><radialGradient id="~gb">${stop(0, "lit", 0.85)}${stop(0.5, "lit", 0.45)}${stop(1, "lit", 0)}</radialGradient><linearGradient id="~ev" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="420">${stop(0, "esky")}${stop(0.8, "esky2")}</linearGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("lo-names", Object.entries(NAMES).map(([n, s]) => k(`lo-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".lo-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--lo-ink0:#1B1A2A}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .lo-names text{font-family:ui-sans-serif,system-ui,sans-serif}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .35s}
:is(${all.map((n) => `.lo-${n}`).join()},.lo-more,.lo-eve,${Object.keys(NAMES).map((n) => `.lo-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.lo-${n}`, SHOW)).join("")}${Object.keys(NAMES).map((n) => on("view", [n], `.lo-n${n}`, SHOW)).join("")}
${on("step", [1], ".lo-more", SHOW)}${on("step", [1], ".lo-less", HIDE)}${on("step", [1], ".lo-half", HIDE)}${on("eve", [1], ".lo-eve", SHOW)}${live("eve", 1, ".lo-home", "animation:lo-home 7s ease-out 1")}
@keyframes lo-home{0%{transform:translate(-190px,0)}}
${S}${sel("names", "off")} .lo-names{opacity:0}${S}[data-box="narrow"] .lo-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "room", step: 0, eve: 0 };
export const story = {
  id: "logic", title: "Logic", after: "", ages: "Age 11 and up", grain: "line",
  about: "A beaver joins buttons, wires, and a lamp in an old mill, and a duck stands on the buttons.",
  start: { set: { ...START }, look: "A workroom in an old mill, on a summer morning. A window looks out on the mill stream. A beaver stands at his bench beside a board with a battery, a small lamp, and wires. A duck stands on the bench by the button, ready to press it." },
  pages: [
    { lines: ["A computer's logic has 2 values: true = 1 and false = 0."], beats: [
      b(0, 5, { view: "two" }, "Logic is about what is true and what is false. On the bench, a lit lamp means true, and a dark one means false.", "", "turn"),
      b(0, 12, { view: "one1" }, "So a true or false answer fits in 1 bit. Here a pressed button is 1, and a button that is up is 0.", "", "bright")] },
    { lines: ["NOT turns a bit around: NOT 0 = 1, and NOT 1 = 0."], beats: [
      b(0, 8, { view: "not0" }, "This button breaks the path when it is pressed. Now it is up, so the path is whole, and the lamp is lit: NOT 0 = 1.", "", "turn"),
      b(0, 13, { view: "not1" }, "The duck presses it, the path is broken, and the lamp goes dark: NOT 1 = 0. The lamp always shows the other value.", "", "low")] },
    { lines: ["AND gives 1 only if both bits are 1, so (1 AND 0) = 0."], beats: [
      b(0, 8, { view: "and11" }, "These two buttons join the path when they are pressed, and they are in one path, one after the other. Both are down, so the lamp is lit.", "", "turn"),
      b(0, 14, { view: "and10" }, "One button is up, and the path has a gap. The word can surprise you: books about frogs AND ponds are only those about both, so they are fewer, not more.", "", "low")] },
    { lines: ["OR gives 1 if at least one is 1: (1 OR 1) = 1."], beats: [
      b(0, 8, { view: "or10" }, "Now each button has a path of its own, and both paths lead to the lamp. One button is down, and that is enough: (1 OR 0) = 1.", "", "turn"),
      b(0, 13, { view: "or11" }, "Both are down, and the lamp is still lit. When people say or, they often mean one and not both. This OR allows both.", "", "pop")] },
    { lines: ["Two bits have 4 patterns, so a table of 4 rows shows every case."], beats: [
      b(0, 4, { view: "table" }, "The 4 patterns of two buttons are 00, 01, 10, and 11.", "", "turn"),
      b(0, 13, { step: 1 }, "Beside each pattern stands what AND gives, and what OR gives. AND has a single 1, and OR has a single 0.", "", "bright")] },
    { lines: ["A logic gate is a small circuit that does 1 of these jobs."], beats: [
      b(0, 6, { view: "covers", step: 0 }, "The beaver puts a cover on each board, and writes its job on it: NOT, AND, or OR.", "", "turn"),
      b(0, 12, { step: 1 }, "From now on, each box is a logic gate. What it does is all in its table, whatever is under the cover.", "", "pop")] },
    { lines: ["Bits go in (the inputs), and 1 bit comes out (the output)."], beats: [
      b(0, 4, { view: "ports", step: 0 }, "An AND gate or an OR gate here has 2 inputs, and a NOT gate has 1.", "", "turn"),
      b(0, 11, { view: "chain" }, "The output of one gate can be the input of the next. That is how small gates do large jobs.", "", "pop")] },
    { lines: ["Each gate is made of a few transistors, which are tiny switches."], beats: [
      b(0, 7, { view: "chip" }, "No paw presses a transistor. The electricity of a bit turns it on or off, and it has no moving parts.", "", "turn"),
      b(0, 11, { view: "pair" }, "Some transistors are turned on by a 1, and some are turned off by it, like the two kinds of button. A NOT gate can be made with only 2. A chip as small as a thumbnail can hold billions.", "", "pop")] },
    { lines: ["Brackets come first: NOT (1 AND 0) = NOT 0 = 1."], beats: [
      b(0, 6, { view: "nesta" }, "The brackets stand around 1 AND 0, so do that first. 1 and 0 go into the AND gate, and 0 comes out.", "", "turn"),
      b(0, 11, { step: 1 }, "Then that 0 goes into the NOT gate, and 1 comes out.", "", "bright")] },
    { lines: ["Move the brackets, and it changes: (NOT 1) AND 0 = 0."], beats: [
      b(0, 7, { view: "nestb", step: 0 }, "Now the brackets stand around NOT 1, so the NOT gate comes first. The 1 goes in, and 0 comes out.", "", "turn"),
      b(0, 11, { step: 1 }, "That 0 and the other 0 go into the AND gate, and 0 comes out. The bits were the same, and the answer is not.", "", "low")] },
    { lines: ["Gates can add bits, and in binary 1 + 1 = 10 (two)."], beats: [
      b(0, 3, { view: "sums", step: 0 }, "Here are all 4 sums of two bits. The left digit is 1 only when both bits are 1, so an AND gate can make it.", "", "turn"),
      b(0, 12, { view: "adder" }, "The right digit is 1 when one bit is 1, but not both. An OR, a NOT, and one more AND make that. In this way 4 gates can add two bits.", "", "bright")] },
    { lines: ["Inside a computer, many gates are joined, and each one only follows its rule."], beats: [
      b(0, 6, { view: "mill" }, "The beaver joins two gates for the lamp at the landing: (NOT day) AND near. By day the NOT gate gives 0, so the lamp is dark.", "", "turn"),
      b(0, 13, { eve: 1 }, "It is evening, and the duck comes home up the stream with her ducklings. NOT day is 1, and near is 1, so the lamp shines. No gate thought of that. The beaver did, when he joined them.", "The mill from outside, on a summer evening. A lamp shines on a post at the landing, and its light lies on the water. The duck swims toward it with three ducklings behind her, and the beaver looks out of his lit window. Above the mill a panel shows his two gates. Day is 0, so the NOT gate gives 1. Near is 1 too, so the AND gate gives 1, and its lamp is lit.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
