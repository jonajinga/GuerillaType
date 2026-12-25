/* Programs: the fourth unit of How computers work (plans/stories-and-courses.md).

   A red panda has built a small wooden cart that does what the cards in its rack say, and wants to send a pear
   to a quail on her nest. The garden is 5 stones by 5, seen from above, with north up the page. The cart starts
   at the near left stone and faces east; every stone and every turn was worked out by a small script. The first
   list has a wrong turn, and the long one a 2 that should be a 3, so that the cart stops one stone short.

   The state, on the root:
     data-view    garden, words, compile, box
     data-list    none; first, fixed; count; long1, long2, long3, mended     the cards in the rack
     data-lit     0 to 3     the card of the moment
     data-at      a1, b1, c1s, c1n, e1, e1n, e1r, e3, e4   where the cart is, and which way it faces
     data-mark    0; goal, the nest; south, north, wall, what lies ahead; ticks; ring, the bug and the missing stone
     data-n       none, 7, 0, 1      what the place called count holds
     data-step    0, 1       the second part of the words, and of the compiler
     data-face    calm, laugh, think, wave     the red panda
     data-end     0, 1       the evening, with the pear at the nest
     data-names   off        the check takes the names away */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--pr-${n})`;
const LIGHT = { grass: "#A9BE6C", grassd: "#8FA656", stone: "#E4DACA", stoned: "#CFC2AE", gap: "#B3A48D", brick: "#C07A55", brickd: "#94573B", brickl: "#D99B75", leaf: "#E08A3C", leafd: "#C1622B", leaf2: "#D9B23C", bush: "#7E9A4C", rack: "#8D6747", rackd: "#6A4B33", card: "#FFF8E6", cardd: "#D8C9A4", ink: "#2A3148", dim: "#7C879C", lit: "#F2A62E", tick: "#4E9A6B", bug: "#C2452D", word: "#2F6FB3", name: "#8A4FA0",
  cart: "#C79460", cartd: "#9A6B41", cartl: "#E0B888", wheel: "#54433A", nose: "#D9502F", pear: "#C6CF52", peard: "#9FA935", stem: "#6B4B33", nest: "#C9A25C", nestd: "#9A763A", egg: "#F2E8D5", quail: "#A98462", quaild: "#7E5E43", quaill: "#D9C0A0", bill: "#5C4A3C",
  fur: "#C4562E", furd: "#93391C", furl: "#E2834F", white: "#FFF9F0", dark: "#3B2A2A", nosep: "#2A2024", page: "#EEF2F8", line: "#B9C3D6", box: "#5B3F2E", boxl: "#D8AC7B", plate: "#E9C466", comp: "#4F6B95", compd: "#3A5075", chalk: "#F3F6FA", even: "#F08A3C" };
const DARK = { grass: "#5F7440", grassd: "#4C5E33", stone: "#A89F90", stoned: "#8D8474", gap: "#6D6353", brick: "#8D573D", brickd: "#683C29", brickl: "#A8714F", leaf: "#B56B2D", leafd: "#934920", leaf2: "#AB8B2F", bush: "#4E6632", rack: "#604630", rackd: "#443122", card: "#EFE5CB", cardd: "#BFB08C", ink: "#EDF1F8", dim: "#93A0B8", lit: "#F2A62E", tick: "#5DB180", bug: "#F0694E", word: "#7FB4EA", name: "#C895DC",
  cart: "#B08254", cartd: "#835A37", cartl: "#CBA478", wheel: "#3B2F29", nose: "#C2452A", pear: "#B2BB48", peard: "#8D962F", stem: "#54392A", nest: "#AD8A4D", nestd: "#80622F", egg: "#DCD2BF", quail: "#917153", quaild: "#694E38", quaill: "#BFA788", bill: "#493B30",
  fur: "#AF4B28", furd: "#7F3018", furl: "#CB7446", white: "#EFE8DD", dark: "#2B1E1E", nosep: "#1E1619", page: "#1D2740", line: "#46557A", box: "#3F2B20", boxl: "#A98058", plate: "#CFA94F", comp: "#5A78A5", compd: "#3D5378", chalk: "#E9EEF5", even: "#C96A2C" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--pr-${n}:${c}`).join(";");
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

/* ---------- Cards ---------- */
/* Words of the language in one color, names in another; the brackets and numbers stay dark. */
const TINT = (s) => s.replace(/[A-Z]{2,}(?: [A-Z]{4,})?|[a-z]+/g, (w) => `<tspan fill="${v(/[A-Z]/.test(w) ? "cw" : "cn")}">${w}</tspan>`);
const CARD = (x, y, w, h, lines, f) => `${rect("cardd", x + 3, y + 4, w, h, 7)}${rect("card", x, y, w, h, 7)}${lines.map((s, i) => T(x + w / 2, y + h / 2 + f * 0.35 + (i - (lines.length - 1) / 2) * f * 1.25, f, TINT(s), "ink1")).join("")}`;
const CX = 332, CW = 166, CH = 84, CY = (i) => 52 + i * 98;
const LISTS = {
  first: [["STEP"], ["STEP"], ["TURN RIGHT"]], fixed: [["STEP"], ["STEP"], ["TURN LEFT"]],
  count: [["SET count", "TO 0"], ["STEP"], ["SET count", "TO count + 1"]],
  long1: [["REPEAT 4", "[STEP]"]], long2: [["REPEAT 4", "[STEP]"], ["IF wall", "[TURN LEFT]"]],
  long3: [["REPEAT 4", "[STEP]"], ["IF wall", "[TURN LEFT]"], ["REPEAT 2", "[STEP]"]],
  mended: [["REPEAT 4", "[STEP]"], ["IF wall", "[TURN LEFT]"], ["REPEAT 3", "[STEP]"]],
};
const pips = (i, n) => list(n, (j) => o("tick", CX + CW / 2 + (j - (n - 1) / 2) * 16, CY(i) + 75, 4.6));
const RACK = `${rect("rackd", 322, 40, 190, 316, 10)}${rect("rack", 318, 36, 190, 316, 10)}${[0, 1, 2].map((i) => `${rect("rackd", CX - 5, CY(i) - 5, CW + 10, CH + 10, 8, ' opacity=".6"')}`).join("")}${Object.entries(LISTS).map(([n, cs]) => k(`pr-c${n}`, cs.map((c, i) => CARD(CX, CY(i), CW, CH, c, 21)).join(""))).join("")}${[1, 2, 3].map((i) => k(`pr-lit${i}`, `<rect x="${CX - 4}" y="${CY(i - 1) - 4}" width="${CW + 8}" height="${CH + 8}" rx="10" fill="none" stroke="${v("lit")}" stroke-width="7"/>`)).join("")}
${k("pr-four", pips(0, 4))}${k("pr-two", pips(2, 2))}${k("pr-three", pips(2, 3))}${k("pr-ticks", [60, 18].map((y, i) => l("tick", 7, `M${CX + CW - 32} ${CY(i) + y}l7 9l14-17`)).join(""))}${k("pr-ring", `<ellipse cx="${CX + 131}" cy="${CY(2) + 29}" rx="20" ry="18" fill="none" stroke="${v("bug")}" stroke-width="5"/>`)}`;

/* ---------- The garden: 5 columns and 5 rows of stones 78 wide ---------- */
const Q = 78, GX = 534, GB = 548, cx = (c) => GX + Q * (c + 0.5), cy = (r) => GB - Q * (r + 0.5);
const LEAF = (x, y, a, c) => g(`translate(${x} ${y}) rotate(${a})`, `${p(c, "M0-9C7-6 7 4 0 10C-7 4-7-6 0-9Z")}`);
const TREE = (x, y, s, c, d) => g(`translate(${x} ${y}) scale(${s})`, `${o(d, 4, 6, 58)}${o(c, 0, 0, 56)}${[[-26, -20, 18], [16, -26, 20], [28, 12, 18], [-10, 22, 21], [-36, 12, 13]].map(([a, b, r]) => `${o(d, a + 2, b + 3, r, ' opacity=".5"')}${o(c, a, b, r)}`).join("")}`);
const PEAR = `${p("peard", "M-13 6C-13-4-6-6-5-14C-4-20 5-20 6-14C7-6 14-4 14 6C14 17-13 17-13 6Z")}${p("pear", "M-13 5C-13-5-6-7-5-14C-4-19 3-19 4-14C5-6 11-4 11 5C11 14-13 15-13 5Z")}${l("stem", 2.6, "M0-17C1-22 4-24 7-25")}`;
const CART = `${[[-15, -23], [15, -23], [-15, 23], [15, 23]].map(([x, y]) => rect("wheel", x - 9, y - 5, 18, 10, 3)).join("")}${rect("cartd", -28, -19, 54, 38, 6)}${rect("cart", -28, -20, 54, 36, 6)}${rect("cartl", -22, -14, 40, 24, 4)}${p("nose", "M24-19C38-17 40 13 24 16Z")}`;
const QUAIL = (open) => `${el("nestd", 0, 14, 35, 16)}${el("nest", 0, 11, 35, 14)}${l("nestd", 2, "M-30 10C-18 18 0 20 14 17M-20 18C-6 24 14 22 28 12M-32 6L-38 2M30 6L37 1M20 20L28 25", ' opacity=".8"')}${p("quaild", "M-24 2C-30-14-14-22 4-20C18-20 28-12 30-2C22 8-16 12-24 2Z")}${p("quail", "M-24 0C-28-14-12-21 4-19C16-18 22-12 22-4C16 6-16 9-24 0Z")}${l("quaill", 2.2, "M-4-12C4-11 10-8 14-4M-8-6C0-5 6-2 10 1")}${o("quail", -20, -22, 11)}${p("quaild", "M-29-27C-24-35-12-34-10-24C-16-28-24-28-29-27Z")}${l("quaild", 2.6, "M-21-33C-23-41-28-43-32-41")}${p("bill", "M-30-23L-38-19L-29-17Z")}${open ? `${o("nosep", -24, -23, 2.4)}` : l("nosep", 1.8, "M-27-22C-25-20-23-20-21-22")}`;
const BEAKS = [[-6, 10], [8, 12], [21, 9]].map(([x, y]) => `${o("quaill", x, y, 6.5)}${p("bill", `M${x - 6} ${y - 1}L${x - 12} ${y - 4}L${x - 5} ${y - 5}Z`)}${o("nosep", x - 1.6, y - 2, 1.2)}`).join("");

/* The red panda sits on the wall and turns to the garden. */
const FACE = { calm: `${o("nosep", -14, -100, 5)}${o("nosep", 18, -100, 5)}${o("white", -12, -102, 1.8)}${o("white", 20, -102, 1.8)}${l("nosep", 2.2, "M4-86V-82M-6-81C-2-77 2-78 4-82C6-78 10-77 14-81")}`,
  laugh: `${l("nosep", 3, "M-20-99C-17-104-12-104-9-99M12-99C15-104 20-104 23-99")}${p("nosep", "M-7-83C-2-82 10-82 15-83C14-72-6-72-7-83Z")}${p("nose", "M-1-76C2-79 7-79 10-76C7-73 2-73-1-76Z")}` };
const ARM = (d, x, y) => `${l("dark", 14, d)}${o("dark", x, y, 8.4)}`;
const PANDA = `${l("furd", 27, "M-30-14C-62-8-84-26-80-52")}<path fill="none" stroke="${v("furl")}" stroke-width="27" stroke-dasharray="9 14" d="M-44-11C-66-10-84-28-80-50"/>${p("furd", "M-34-6C-46-44-28-76 4-76C36-76 48-42 36-6C18 4-18 4-34-6Z")}${p("fur", "M-34-8C-45-44-27-75 2-75C28-73 36-40 26-7C12 0-20 0-34-8Z")}${p("dark", "M-16-6C-22-36-10-62 6-62C24-62 32-34 26-6C12 0-6 0-16-6Z")}${el("dark", -14, 4, 17, 9)}${el("dark", 24, 4, 17, 9)}
${p("fur", "M-44-118C-52-140-34-146-22-132ZM48-118C56-140 38-146 26-132Z")}${p("white", "M-40-122C-44-136-34-138-27-130ZM44-122C48-136 38-138 31-130Z")}${p("fur", "M-46-98C-46-126-24-138 2-138S50-126 50-98C48-78 26-68 2-68C-22-68-44-78-46-98Z")}${p("furd", "M-44-90C-34-92-26-84-22-72C-34-76-42-82-44-90ZM48-90C38-92 30-84 26-72C38-76 46-82 48-90Z")}${p("white", "M-30-112C-22-120-12-116-10-110C-18-112-24-110-30-112ZM34-112C26-120 16-116 14-110C22-112 28-110 34-112Z")}${p("white", "M-42-98C-34-104-28-94-26-84C-34-82-42-88-42-98ZM46-98C38-104 32-94 30-84C38-82 46-88 46-98Z")}${el("white", 4, -84, 17, 13)}${el("nosep", 4, -91, 6.4, 4.6)}
${k("pr-open", FACE.calm)}${k("pr-laugh", FACE.laugh)}${k("pr-hold", `${ARM("M28-56C44-50 52-50 60-60", 63, -63)}${ARM("M-26-54C-36-42-30-30-18-30", -16, -30)}`)}${k("pr-think", `${ARM("M28-52C42-48 38-62 28-70", 26, -73)}${ARM("M-26-54C-36-42-30-30-18-30", -16, -30)}`)}${k("pr-wave", `${ARM("M28-58C50-62 60-82 62-102", 63, -107)}${ARM("M-26-58C-48-62-58-82-60-102", -61, -107)}`)}`;
const AHEAD = (d, x, y, a) => `${l("ink1", 6, d, ' stroke-dasharray="2 12"')}${g(`translate(${x} ${y}) rotate(${a})`, p("ink1", "M-9-12L12 0L-9 12Z"))}`;
const GARDEN = k("pr-garden", `${rect("grass", -1500, -900, 4200, 2600)}${list(40, (i) => { const x = -30 + ((i * 211) % 1330), y = 10 + ((i * 137) % 610); return l("grassd", 3, `M${x} ${y}l-4-9M${x + 5} ${y}l2-10`, ' opacity=".6"'); })}${TREE(96, 120, 1.25, "leaf", "leafd")}${TREE(236, 40, 0.8, "leaf2", "leafd")}${TREE(1090, 110, 1.3, "leaf", "leafd")}${TREE(1210, 250, 0.9, "leaf2", "leafd")}${TREE(170, 330, 0.9, "bush", "grassd")}${TREE(1050, 420, 0.8, "bush", "grassd")}${list(16, (i) => LEAF(-20 + ((i * 317) % 1300), 470 + ((i * 53) % 150), i * 47, i % 2 ? "leaf" : "leafd"))}
${rect("brickd", GX - 18, GB - Q * 5 - 18, Q * 5 + 36, Q * 5 + 36, 5)}${rect("brickl", GX - 18, GB - Q * 5 - 18, Q * 5 + 36, 18, 4)}${rect("brick", GX - 18, GB - Q * 5, 18, Q * 5)}${rect("brick", GX + Q * 5, GB - Q * 5, 18, Q * 5)}${rect("gap", GX, GB - Q * 5, Q * 5, Q * 5)}${list(25, (i) => { const x = GX + (i % 5) * Q, y = GB - Q * (1 + Math.floor(i / 5)); return `${rect("stoned", x + 2, y + 2, Q - 4, Q - 4, 6)}${rect("stone", x + 2, y + 2, Q - 5, Q - 7, 6)}`; })}
${rect("brickl", -60, GB, 1400, 17, 3)}${rect("brick", -60, GB + 17, 1400, 30)}${l("brickd", 2.4, `M-60 ${GB + 31}H1340`)}${list(30, (i) => l("brickd", 2.4, `M${-50 + i * 48} ${GB + 18}V${GB + 31}M${-26 + i * 48} ${GB + 32}V${GB + 46}`))}
${LEAF(700, 500, 30, "leaf")}${LEAF(626, 262, 110, "leafd")}${LEAF(880, 420, 200, "leaf2")}${LEAF(760, 330, 300, "leaf")}
${k("pr-goal", `<circle cx="${cx(4)}" cy="${cy(4)}" r="46" fill="none" stroke="${v("lit")}" stroke-width="7"/>`)}${k("pr-south", AHEAD(`M${cx(2)} ${cy(0) + 32}V${GB - 6}`, cx(2), GB + 2, 90))}${k("pr-north", AHEAD(`M${cx(2)} ${cy(0) - 44}V${cy(2)}`, cx(2), cy(2) - 14, -90))}${k("pr-wall", `${rect("lit", GX + Q * 5, GB - Q, 18, Q, 2)}${T(cx(4), cy(0) - 46, 40, "?", "ink1")}`)}${k("pr-short", `${l("bug", 7, `M${cx(4)} ${cy(2) - 40}V${cy(3) + 8}`, ' stroke-dasharray="2 12"')}<circle cx="${cx(4)}" cy="${cy(3)}" r="10" fill="none" stroke="${v("bug")}" stroke-width="5"/>`)}
${g(`translate(${cx(4)} ${cy(4)}) scale(1.02)`, `${k("pr-doze", QUAIL(0))}${k("pr-awake", QUAIL(1))}${k("pr-fed", `${BEAKS}${g("translate(-36 6) rotate(-14) scale(.8)", PEAR)}`)}`)}
${g(`translate(${cx(0)} ${cy(0)})`, k("pr-cart", `${k("pr-turn", CART)}${k("pr-load", g("translate(-4 3) scale(.92)", PEAR))}`))}
${RACK}${g("translate(424 552) scale(1.08)", PANDA)}${k("pr-tally", `${rect("rackd", 640, 40, 176, 82, 8)}${rect("box", 636, 36, 176, 82, 8)}${T(690, 87, 25, "count", "plate")}${rect("card", 744, 48, 56, 58, 6)}${["0", "1"].map((n) => k(`pr-n${n}`, T(772, 92, 40, n, "ink1"))).join("")}`)}${k("pr-dusk", rect("even", -1500, -900, 4200, 2600, 0, ' opacity=".17"'))}`);

/* ---------- The words of the language, and what each one means ---------- */
const ICON = { STEP: `${rect("stone", -44, -22, 40, 40, 4)}${rect("stone", 4, -22, 40, 40, 4)}${l("word", 6, "M-24-2H14")}${p("word", "M12-13L30-2L12 9Z")}`, "TURN LEFT": `${l("word", 6, "M22 20V2C22-14 6-18-8-18")}${p("word", "M-6-31L-26-18L-6-5Z")}`, "TURN RIGHT": `${l("word", 6, "M-22 20V2C-22-14-6-18 8-18")}${p("word", "M6-31L26-18L6-5Z")}` };
const WORDS = k("pr-words", `${PLAIN}${[["STEP"], ["TURN LEFT"], ["TURN RIGHT"]].map((c, i) => `${CARD(344, 60 + i * 134, 250, 104, c, 34)}${k("pr-more", g(`translate(${770} ${112 + i * 134}) scale(1.4)`, ICON[c[0]]))}`).join("")}${["SET", "TO", "REPEAT", "IF"].map((c, i) => CARD(340 + i * 148, 486, 136, 78, [c], 30)).join("")}`);
const COMPILE = k("pr-compile", `${PLAIN}${CARD(330, 150, 160, 82, ["STEP"], 26)}${CARD(330, 348, 160, 82, ["TURN LEFT"], 26)}${[191, 389].map((y) => `${l("dim", 6, `M500 ${y}H526`)}${p("dim", `M524 ${y - 11}L542 ${y}L524 ${y + 11}Z`)}`).join("")}${rect("compd", 550, 112, 156, 362, 14)}${rect("comp", 546, 106, 156, 362, 14)}${T(624, 296, 27, "compiler", "chalk")}${k("pr-more", [["0000 0001", 191], ["0000 0010", 389]].map(([t, y]) => `${l("dim", 6, `M712 ${y}H732`)}${p("dim", `M730 ${y - 11}L748 ${y}L730 ${y + 11}Z`)}${T(844, y + 11, 32, t, "ink")}`).join(""))}`);
const BOXV = k("pr-box", `${PLAIN}${CARD(500, 64, 260, 128, ["SET count", "TO 0"], 35)}${rect("plate", 536, 262, 188, 62, 8)}${T(630, 306, 42, "count", "ink1")}${rect("boxl", 480, 330, 300, 206, 14)}${rect("box", 498, 348, 264, 170, 8)}${rect("card", 566, 366, 128, 134, 10)}${k("pr-n7", T(630, 470, 104, 7, "ink1"))}${k("pr-n0", T(630, 470, 104, 0, "ink1"))}`);

const VIEWS = { garden: GARDEN, words: WORDS, compile: COMPILE, box: BOXV };
export const svg = `<svg class="pr-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n")}
${k("pr-names", k("pr-ncompile", `${T(410, 90, 25, "words")}${T(844, 90, 25, "bits")}`))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".pr-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
const POS = { a1: [0, 0, 0], b1: [1, 0, 0], c1s: [2, 0, 90], c1n: [2, 0, -90], e1: [4, 0, 0], e1n: [4, 0, -90], e1r: [4, 0, -90], e3: [4, 2, -90], e4: [4, 3, -90] };
const mv = ([c, r]) => `transform:translate(${c * Q}px,${-r * Q}px)`;
/* A trip from stone to stone, with a rest at each; and the turn that falls in it. */
const trip = (name, stops) => `@keyframes pr-${name}{${stops.map((s, i) => { const a = (100 * i) / (stops.length - 1), rest = i < stops.length - 1 ? `,${r1(a + 100 / (stops.length - 1) * 0.35)}%` : ""; return `${r1(a)}%${rest}{${mv(s)}}`; }).join("")}}`;
const spin = (name, from, to, at, n) => `@keyframes pr-${name}{0%,${r1((100 * (at + 0.35)) / n)}%{transform:rotate(${from}deg)}${r1((100 * (at + 1)) / n)}%,100%{transform:rotate(${to}deg)}}`;
const A = [0, 0], line = (n) => Array.from({ length: n + 1 }, (_, i) => [i, 0]), up = (n) => Array.from({ length: n + 1 }, (_, i) => [4, i]);
const TRIPS = { b1: [[A, [1, 0]], null], c1s: [[[1, 0], [2, 0], [2, 0]], [0, 90, 1, 2]], c1n: [[A, [1, 0], [2, 0], [2, 0]], [0, -90, 2, 3]], e1: [line(4), null], e1n: [[[4, 0], [4, 0]], [0, -90, 0, 1]], e1r: [[...line(4), [4, 0]], [0, -90, 4, 5]], e3: [up(2), null], e4: [[...line(4), [4, 0], [4, 1], [4, 2], [4, 3]], [0, -90, 4, 8]] };
export const css = `${S}{${vars(LIGHT)};--pr-ink1:#2A3148;--pr-cw:#2F6FB3;--pr-cn:#8A4FA0}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("grass")}}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .pr-names text{font-family:ui-sans-serif,system-ui,sans-serif}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .35s}
:is(${all.map((n) => `.pr-${n}`).join()},${Object.keys(LISTS).map((n) => `.pr-c${n}`).join()},.pr-lit1,.pr-lit2,.pr-lit3,.pr-four,.pr-two,.pr-three,.pr-ticks,.pr-ring,.pr-goal,.pr-south,.pr-north,.pr-wall,.pr-short,.pr-awake,.pr-fed,.pr-laugh,.pr-think,.pr-wave,.pr-tally,.pr-n0,.pr-n1,.pr-n7,.pr-dusk,.pr-more,.pr-ncompile){opacity:0}
${all.map((n) => on("view", [n], `.pr-${n}`, SHOW)).join("")}${on("view", ["compile"], ".pr-ncompile", SHOW)}${on("step", [1], ".pr-more", SHOW)}
${Object.keys(LISTS).map((n) => on("list", [n], `.pr-c${n}`, SHOW)).join("")}${[1, 2, 3].map((n) => on("lit", [n], `.pr-lit${n}`, SHOW)).join("")}
${Object.entries(POS).map(([n, q]) => on("at", [n], ".pr-cart", mv(q)) + on("at", [n], ".pr-turn", `transform:rotate(${q[2]}deg)`)).join("")}
${Object.entries(TRIPS).map(([n, [stops, turn]]) => `${trip(`go${n}`, stops)}${live("at", n, ".pr-cart", `animation:pr-go${n} ${r1((stops.length - 1) * 0.85)}s ease-in-out 1`)}${turn ? `${spin(`tu${n}`, ...turn)}${live("at", n, ".pr-turn", `animation:pr-tu${n} ${r1((stops.length - 1) * 0.85)}s ease-in-out 1`)}` : ""}`).join("")}
${on("at", ["e1", "e1n", "e1r", "e3", "e4"], ".pr-four", SHOW)}${on("at", ["e3"], ".pr-two", SHOW)}${on("at", ["e4"], ".pr-three", SHOW)}
${on("mark", ["goal"], ".pr-goal", SHOW)}${on("mark", ["goal"], ".pr-awake", SHOW)}${on("mark", ["goal"], ".pr-doze", HIDE)}${on("mark", ["south"], ".pr-south", SHOW)}${on("mark", ["north"], ".pr-north", SHOW)}${on("mark", ["wall"], ".pr-wall", SHOW)}${on("mark", ["ticks", "ring"], ".pr-ticks", SHOW)}${on("mark", ["ring"], ":is(.pr-ring,.pr-short)", SHOW)}
${["0", "1", "7"].map((n) => on("n", [n], `.pr-n${n}`, SHOW)).join("")}${on("list", ["count"], ".pr-tally", SHOW)}
${on("face", ["laugh"], ".pr-laugh", SHOW)}${on("face", ["laugh"], ".pr-open", HIDE)}${on("face", ["think"], ".pr-think", SHOW)}${on("face", ["wave"], ".pr-wave", SHOW)}${on("face", ["think", "wave"], ".pr-hold", HIDE)}
${on("end", [1], ":is(.pr-fed,.pr-awake,.pr-dusk)", SHOW)}${on("end", [1], ":is(.pr-load,.pr-doze)", HIDE)}${live("end", 1, ":is(.pr-fed,.pr-awake,.pr-wave)", "animation:pr-wait 7.2s step-end 1")}${live("end", 1, ":is(.pr-load,.pr-doze,.pr-hold)", "animation:pr-stay 7.2s step-end 1")}
${[["c1s", 2, 0, 1], ["c1s", 3, 1], ["c1n", 1, 0, 1], ["c1n", 2, 1, 2], ["c1n", 3, 2], ["e1r", 1, 0, 4], ["e1r", 2, 4], ["e4", 1, 0, 4], ["e4", 2, 4, 5], ["e4", 3, 5, 8]].map(([at, card, from, to]) => live("at", at, `.pr-lit${card}`, to ? `animation:pr-stay ${r1((to - from) * 85) / 100}s step-end ${r1(from * 85) / 100}s 1` : `animation:pr-wait ${r1(from * 85) / 100}s step-end 1`)).join("")}
${S}.is-live[data-list="count"][data-at="b1"] .pr-lit2{animation:pr-stay .85s step-end 1}${S}.is-live[data-list="count"][data-at="b1"] .pr-lit3{animation:pr-wait .85s step-end 1}
${[["e1", "four", 0, 4], ["e1r", "four", 0, 4], ["e4", "four", 0, 4], ["e3", "two", 0, 2], ["e4", "three", 5, 3]].flatMap(([at, dots, from, n]) => Array.from({ length: n }, (_, i) => live("at", at, `.pr-${dots} :nth-child(${i + 1})`, `animation:pr-wait ${r1((from + i + 1) * 85) / 100}s step-end 1`))).join("")}
${live("at", "c1n", ".pr-north", "animation:pr-wait 2.55s step-end 1")}${live("at", "e1r", ".pr-ticks", "animation:pr-wait 4.25s step-end 1")}${live("at", "e3", ":is(.pr-ring,.pr-short)", "animation:pr-wait 1.7s step-end 1")}
@keyframes pr-wait{0%{opacity:0}100%{opacity:1}}@keyframes pr-stay{0%{opacity:1}100%{opacity:0}}
${S}${sel("names", "off")} .pr-names{opacity:0}${S}[data-box="narrow"] .pr-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "garden", list: "none", lit: 0, at: "a1", mark: 0, n: "none", step: 0, face: "calm", end: 0 };
export const story = {
  id: "programs", title: "Programs", after: "", ages: "Age 11 and up", grain: "line",
  about: "A red panda writes cards for a small wooden cart, which does just what they say, to send a pear across a garden.",
  start: { set: { ...START }, look: "A walled garden of square stones on an autumn day, seen from above. A red panda sits on the wall, and above her stands a rack for three cards. On the nearest stone is a small wooden cart with a pear in it. In the far corner a quail sits on her nest." },
  pages: [
    { lines: ["A program is a list of instructions for a computer to follow."], beats: [
      b(0, 5, { list: "first" }, "The red panda writes each instruction on a card, and puts the cards in the rack. The cart is a small computer on wheels, and does what the cards say.", "", "pop"),
      b(0, 11, { mark: "goal" }, "She wants to send a pear to the quail, who cannot leave her eggs. With other cards, the same cart would go another way.", "", "low")] },
    { lines: ["It follows them one at a time, in order: 1, then 2, then 3."], beats: [
      b(0, 6, { mark: 0, lit: 1, at: "b1" }, "Card 1 says STEP. The cart rolls ahead one stone, and stops.", "", "turn"),
      b(0, 13, { lit: 3, at: "c1s" }, "Card 2 is STEP too, and card 3 is TURN RIGHT. The cart does each one only when the last is done.", "", "turn")] },
    { lines: ["It does what the list says, even when you meant something else."], beats: [
      b(0, 5, { mark: "south" }, "TURN RIGHT turns the cart on its own stone. Now it faces the garden wall, and not the quail.", "", "low"),
      b(0, 11, { list: "fixed", mark: "north", at: "c1n", face: "laugh" }, "The panda meant TURN LEFT. She laughs, and changes the card. The cart was not wrong or silly: it did what the card said.", "", "bright")] },
    { lines: ["People write programs in special languages, with words such as STEP and TURN LEFT."], beats: [
      b(0, 4, { view: "words", lit: 0, face: "calm" }, "There are hundreds of these languages. The one on these cards was made up for this garden, and it has only a few words.", "", "turn"),
      b(0, 13, { step: 1 }, "Its words are in capitals, and each has just one meaning. That makes it far smaller than a language that people speak.", "", "pop")] },
    { lines: ["A compiler is a program that turns those words into bits for the machine."], beats: [
      b(0, 4, { view: "compile", step: 0 }, "A machine works with bits, so the words must be turned into them. Often a compiler does it, all at once, before the program is run.", "", "turn"),
      b(0, 13, { step: 1 }, "In this cart STEP becomes 0000 0001, and TURN LEFT becomes 0000 0010. Another kind of machine would have other patterns.", "", "bright")] },
    { lines: ["A variable is a named place in memory: SET count TO 0."], beats: [
      b(0, 7, { view: "box", step: 0, n: "7" }, "The cart has one box of memory with the name count on it. A program can use the name in place of the address.", "", "turn"),
      b(0, 11, { n: "0" }, "This card puts 0 in the box. Whatever was there before is gone, as always when a byte is written.", "", "pop")] },
    { lines: ["SET count TO count + 1: the 0 becomes 1."], beats: [
      b(0, 5, { view: "garden", list: "count", mark: 0, lit: 3, at: "b1" }, "First the cart takes a STEP. Then this card reads the 0 in the box, and adds 1 to it.", "", "turn"),
      b(0, 9, { n: "1" }, "The answer goes back into the same box. With this card after each STEP, the cart can count its steps.", "", "bright")] },
    { lines: ["A loop repeats what is in its brackets: REPEAT 4 [STEP] is 4 steps."], beats: [
      b(0, 7, { list: "long1", lit: 1, at: "a1", n: "none" }, "The panda starts a new list. This one card does the work of 4 STEP cards.", "", "pop"),
      b(0, 13, { at: "e1" }, "The cart rolls 4 stones, and it is at the end of the row. A loop of 1,000 steps would be no longer to write.", "", "turn")] },
    { lines: ["IF tests whether a thing is true: IF wall [TURN LEFT]."], beats: [
      b(0, 6, { list: "long2", lit: 2, mark: "wall" }, "The second card tests one thing: is there a wall just ahead of the cart?", "", "low"),
      b(0, 10, { mark: 0, at: "e1n" }, "There is, so the cart does what is in the brackets, and turns left. With no wall it would skip them, and go on to the next card. IF tests once, and does not wait.", "", "turn")] },
    { lines: ["A mistake in a program is called a bug, and everybody makes them."], beats: [
      b(0, 7, { list: "long3", lit: 3, at: "e3" }, "The third card is REPEAT 2 [STEP]. The cart rolls 2 stones and stops, one stone too soon. There is a bug in the list. It is not an insect.", "", "turn"),
      b(0, 12, { face: "think" }, "The panda made it herself, and she is curious where it is. The people who write programs for a living make bugs too, and look for them every day.", "", "low")] },
    { lines: ["To find a bug, run the program again and follow it card by card."], beats: [
      b(0, 7, { at: "e1r", lit: 2, mark: "ticks" }, "The cart starts again. Card 1 is right: 4 stones. Card 2 is right: it turns left at the wall.", "", "pop"),
      b(0, 13, { at: "e3", lit: 3, mark: "ring" }, "Card 3 should bring it to the stone beside the nest, 3 stones on, but the card says 2. There is the bug!", "", "bright")] },
    { lines: ["Mend the list, and test it again: that is called debugging."], beats: [
      b(0, 5, { list: "mended", at: "a1", mark: 0, lit: 0, face: "calm" }, "She changes the 2 to a 3, and puts the card back in the rack. Then she runs the whole list once more, to be sure.", "", "pop"),
      b(0, 10, { at: "e4", end: 1, face: "wave" }, "The cart goes 4 stones, turns left, goes 3 stones, and stops beside the nest. The quail has her pear.", "The garden in the evening sun. The cart stands on the stone beside the nest in the far corner, and the three cards are in the rack. The quail has the pear on the edge of her nest, and three small beaks show in the straw. The red panda waves both paws from the wall.", "bright")] },
  ],
  cover: { ...START, list: "first" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
