/* The periodic table: a unit of twelve sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    shelf, whole, cards, grid, desk
     data-whole   0 to 3      the first eighteen squares, all 118, the numbers, and the path through them
     data-row     0 to 6      which cards are out: H He Li, Be B C, N O F Ne, Na Mg Al, Si P S, Cl Ar
     data-card    0 to 4      how many of the row have come
     data-sign    0, 2 to 5   in the empty place of the first row: a cloud, a whole disc, a disc with a notch, and one electron outside the notch
     data-lit     0 to 7      the columns marked; He, Ne, Ar; F, Cl; hydrogen marked apart
     data-draft   0 to 2      the table on the paper, and a question mark
     data-names   off         the check takes the names away

   The cards and the small map of the table stand side by side where the picture is wide, and one over the
   other where it is square. The eighteen stand in their true columns, with a gap where ten more columns
   come in the whole table. The pictures are drawn once, in DEFS, and used wherever they are wanted.
   A disc is only a sign for a set of electrons, and no count is drawn. A picture shows where an element
   is found, and the caption says when it is there in a compound. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--p-${n})`;
const LIGHT = { paper: "#F7F3E8", card: "#FFFDF6", ink: "#26304E", back: "#DCE7EE", backd: "#BFD0DC", sq: "#F2C14E", sqd: "#A9761A", dull: "#F3F6F8", dulld: "#9FB1BF", wall: "#D7E4DE", wood: "#B98250", woodd: "#8A5B34", woodl: "#D5A475", sky: "#A9DAEE", night: "#27305A", cloud: "#FFFFFF", red: "#D8442F", redd: "#9E2B1C", gold: "#F0B429", goldd: "#B87A12", goldl: "#FBE08A", blue: "#3F7FD0", blued: "#26538F", water: "#62B8DC", green: "#4F9A54", greend: "#2F6B3A", gray: "#A9AFBB", grayd: "#6E7688", grayl: "#DDE1E8", lilac: "#C9BFE6", rust: "#C9754A", rustd: "#94492A", el: "#3F7FD0" };
const DARK = { paper: "#1C2540", card: "#2A3558", ink: "#EDEFF7", back: "#18213C", backd: "#33426A", sq: "#D9A535", sqd: "#F6D582", dull: "#2B3759", dulld: "#66769F", wall: "#28395A", wood: "#96663C", woodd: "#5F3F24", woodl: "#B5824F", sky: "#5FA6C6", night: "#151B3A", cloud: "#E6EDF6", red: "#D34A36", redd: "#8A2719", gold: "#E3A828", goldd: "#9C670F", goldl: "#F3D67E", blue: "#5A97E0", blued: "#24477A", water: "#4AA0C6", green: "#4A8F50", greend: "#275C33", gray: "#98A0B0", grayd: "#59617A", grayl: "#CBD1DC", lilac: "#8E82BD", rust: "#B5643C", rustd: "#7D3C22", el: "#6CA6F2" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--p-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s, t = "") => `<g class="${c}"${t ? ` transform="${t}"` : ""}>${s}</g>`;
const say = (x, y, t, s = 25, a = "middle", c = "ink") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v(c)}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");
const use = (id, t) => `<use href="#~${id}" transform="${t}"/>`;

/* ---------- The eighteen ---------- */
const NAMES18 = "H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon".split(",").map((x) => x.split(" "));
/* Column and row of element n among the eight columns shown. */
const seat = (n) => (n === 1 ? [0, 0] : n === 2 ? [7, 0] : [(n - 3) % 8, n < 11 ? 1 : 2]);

/* Things that stand by themselves, on a floor at y 62, and also in their squares. */
const hex = (x, y, r) => `M${[0, 1, 2, 3, 4, 5].map((i) => `${r1(x + r * Math.cos((i * Math.PI) / 3))} ${r1(y + r * Math.sin((i * Math.PI) / 3))}`).join("L")}Z`;
const THINGS = {
  balloon: `${l("grayd", 2.5, "M0 26C-12 44 12 52 2 80")}${p("redd", "M-8 32L0 20L8 32Z")}${p("red", "M0 24C-30 14-42-14-38-34C-33-58-16-68 0-68S33-58 38-34C42-14 30 14 0 24Z")}${p("cloud", "M-24-36C-22-50-14-57-6-59C-14-50-17-42-17-32Z", ' opacity=".7"')}`,
  phone: `${rect("grayd", -36, -62, 72, 124, 13)}${rect("night", -30, -56, 60, 112, 8)}${rect("green", -20, -36, 40, 74, 6)}${rect("greend", -20, 14, 40, 24, 6)}${rect("grayl", -8, -44, 16, 8, 2)}${l("cloud", 5, "M-7-16H7M0-23V-9M-7 26H7")}`,
  glass: `${p("cloud", "M-46-52H46C40-46 40-40 40-34V44C40 56 32 62 22 62H-22C-32 62-40 56-40 44V-34C-40-40-40-46-46-52Z", ' opacity=".6"')}${l("blued", 4, "M-46-52H46C40-46 40-40 40-34V44C40 56 32 62 22 62H-22C-32 62-40 56-40 44V-34C-40-40-40-46-46-52Z")}${l("blued", 4, "M16-22H36M22 0H36M16 22H36")}${l("cloud", 6, "M-26-34V30", ' opacity=".8"')}`,
  diamond: `${p("water", "M-34-34H34L58-4L0 62L-58-4Z")}${p("cloud", "M-34-34L-22-4H-58ZM34-34L22-4H58ZM0-34L22-4H-22Z", ' opacity=".75"')}${p("blue", "M-22-4H22L0 62Z", ' opacity=".35"')}${l("blued", 3.5, "M-34-34H34L58-4L0 62L-58-4ZM-58-4H58M-34-34L-22-4L0 62L22-4L34-34M-22-4L0-34L22-4")}`,
  paste: `${g("rotate(-18)", `${p("grayl", "M-58-24L-58 24L30 15V-15Z")}${rect("grayd", -66, -27, 11, 54, 3)}${p("blue", "M-42-22L-42 22L10 17V-17Z")}${rect("red", 30, -13, 20, 26, 4)}${l("cloud", 5, "M-30-6H-6M-30 6H-14")}`)}${rect("green", -56, 50, 84, 12, 6)}${rect("green", 26, 48, 38, 14, 4)}${p("cloud", "M32 32H60V49H32Z")}${p("water", "M30 32C30 20 42 24 46 18C54 20 62 24 61 32Z")}`,
  salt: `${p("grayl", "M-30-26H30L38 56C38 60 35 62 32 62H-32C-35 62-38 60-38 56Z")}${p("cloud", "M-33 4H33L37 56C37 58 35 60 32 60H-32C-35 60-37 58-37 56Z")}${p("grayd", "M-32-26C-32-50-18-60 0-60S32-50 32-26Z")}${o("night", -13, -42, 3.5)}${o("night", 0, -48, 3.5)}${o("night", 13, -42, 3.5)}${o("night", -6, -35, 3)}${o("night", 7, -35, 3)}${l("gray", 3, "M-30-26H30L38 56C38 60 35 62 32 62H-32C-35 62-38 60-38 56Z")}`,
  match: `${p("woodl", "M-60-10L-40-34H62L44-10Z")}${rect("blue", -60, -10, 104, 72, 3)}${p("blued", "M44-10L62-34V38L44 62Z")}${rect("rustd", -54, 22, 92, 28, 2)}${l("rust", 2.5, "M-48 28L32 28M-48 36H32M-48 44H32", ' stroke-dasharray="3 5"')}${p("goldl", "M-8 12L-20-2L-8 0L-2-8L4 0L16-2L4 12Z")}`,
  kite: `${p("red", "M0-52L32-8L0 44L-32-8Z")}${p("gold", "M0-52L32-8H0ZM0 44L-32-8H0Z")}${l("woodd", 3, "M0-52V44M-32-8H32")}${l("grayd", 2.5, "M0 44C-10 58 12 62-4 80")}${p("blue", "M-5 58l-13-5v11ZM-4 58l12-6v11Z")}`,
};
const BIG = "M-90-90H90V90H-90Z";
const stars = l("cloud", 4, "M-62-58h.1M-30-68h.1M54-62h.1M66-20h.1M-68 8h.1M60 52h.1M-52 60h.1");
const put = (id, t = "") => `<use href="#~t-${id}"${t ? ` transform="${t}"` : ""}/>`;
const PICS = [
  `${p("night", BIG)}${stars}${Array.from({ length: 12 }, (_, i) => `<path fill="${v("gold")}" d="M-7-50L0-72L7-50Z" transform="rotate(${i * 30})"/>`).join("")}${o("goldd", 0, 0, 50)}${o("gold", 0, 0, 46)}${o("goldl", 0, 0, 30, ' opacity=".7"')}`,
  `${p("sky", BIG)}${p("cloud", "M-80 44C-74 30-58 32-54 40C-44 34-32 42-34 52H-80ZM40-50C46-60 58-58 62-50C70-52 78-46 80-40H40Z")}${put("balloon")}`,
  `${p("lilac", BIG)}${put("phone")}`,
  `${p("night", BIG)}${stars}${l("grayd", 6, "M-30 34L-52 74M30 34L52 74M0 40V74")}${[[0, 0], [0, -36], [0, 36], [31, -18], [31, 18], [-31, -18], [-31, 18]].map(([x, y], i) => p(i % 3 ? "gold" : "goldl", hex(x, y - 6, 19.5))).join("")}`,
  `${p("wall", BIG)}${p("wood", "M-90 58H90V90H-90Z")}${put("glass")}`,
  `${p("lilac", BIG)}${put("diamond", "translate(0-10)")}${l("cloud", 4, "M56-60V-40M46-50H66M-60 26V40M-67 33H-53")}`,
  `${p("sky", BIG)}${p("cloud", "M-80-34C-76-52-56-52-50-42C-38-50-24-40-26-28H-80ZM20 46C24 30 42 28 50 38C62 32 78 42 78 56H20Z")}${put("kite", "translate(14-14) rotate(16) scale(.95)")}`,
  `${p("night", BIG)}${p("greend", "M-90 50C-40 40 40 40 90 50V90H-90Z")}${l("woodd", 13, "M-40 56L36 40M40 56L-36 40")}${p("red", "M-32 42C-46 8-16-4-16-34C2-26 4-10 6-2C12-10 14-18 12-28C34-6 42 20 30 42C16 52-18 52-32 42Z")}${p("gold", "M-18 42C-26 20-8 10-6-8C8 4 8 14 12 18C16 14 16 10 16 6C26 22 24 34 16 42C6 48-10 48-18 42Z")}${p("goldl", "M-7 42C-10 30 0 26 0 16C8 24 12 34 7 42C3 45-3 45-7 42Z")}`,
  `${p("water", BIG)}${p("cloud", "M-90 62H90V90H-90Z")}${put("paste")}`,
  `${p("night", BIG)}${rect("grayd", -66, -56, 132, 112, 10)}${rect("night", -60, -50, 120, 100, 7)}${["redd", "red"].map((c, i) => l(c, i ? 6 : 14, "M-34-14H22V8C22 26 10 34-6 34S-34 26-34 8ZM22-6C44-10 44 18 20 16M-18-26C-26-34-10-38-18-44M2-26C-6-34 10-38 2-44", i ? "" : ' opacity=".55"')).join("")}`,
  `${p("rust", BIG)}${p("rustd", "M-90 58H90V90H-90Z")}${put("salt")}${l("cloud", 5, "M50 66h.1M60 72h.1M-54 68h.1M-62 74h.1M66 64h.1M46 74h.1")}`,
  `${p("night", BIG)}${stars}${o("grayl", 0, 0, 56)}${p("gray", "M16-54A56 56 0 0 1 16 54C40 34 46-20 16-54Z")}${p("gray", "M-34-20C-20-38 0-28-6-14C-10-2-36 0-34-20ZM-22 24C-14 12 6 14 4 28C0 40-24 40-22 24Z")}${o("grayd", 20, 8, 8, ' opacity=".5"')}${o("grayd", 12, -32, 6, ' opacity=".5"')}${o("grayd", -40, 10, 5, ' opacity=".5"')}`,
  `${p("rust", BIG)}${p("woodl", "M-90-90H90V-20C50-34 20-10-20-24S-70-22-90-16Z")}${p("rustd", "M-90 52C-40 44 40 60 90 50V90H-90Z")}${Array.from({ length: 16 }, (_, i) => rect("grayd", -6, -62, 12, 12, 2, ` transform="rotate(${i * 22.5})"`)).join("")}${o("grayd", 0, 0, 56)}${o("grayl", 0, 0, 50)}${o("night", 0, 0, 39)}${l("gray", 7, "M0-40C10-26-8-16 0 0C-8 16 10 26 0 40M-40 0C-26-10-16 8 0 0C16-8 26 10 40 0M-28-28C-12-26-14-10 0 0C14 10 12 26 28 28M28-28C26-12 10-14 0 0C-10 14-26 12-28 28")}${o("grayl", 0, 0, 13)}${o("grayd", 0, 0, 6)}`,
  `${p("green", BIG)}${l("greend", 5, "M-90-60H-60V-34H-44M-90 60H-60V34H-44M90-60H60V-34H44M90 60H60V34H44M0-150V-44M0 150V44M-24-150V-44M24 150V44")}${[-30, -15, 0, 15, 30].map((x) => `${rect("gold", x - 4, -58, 8, 116, 2)}${rect("gold", -58, x - 4, 116, 8, 2)}`).join("")}${rect("night", -46, -46, 92, 92, 7)}${rect("grayd", -26, -26, 52, 52, 4)}${l("gold", 3, "M-16-12H4V-2H16M-16 0H-6V14H16M10-14H16M-16 14H-14")}`,
  `${p("goldl", BIG)}${p("wood", "M-90 58H90V90H-90Z")}${put("match")}`,
  `${p("sky", BIG)}${p("grayd", "M-90 20C-60-2-40 14-24 6C-10 0 12 0 26 8C46 0 66 8 90 14V90H-90Z")}${p("gold", "M-62 40C-50 18-32 26-22 14C-6 6 16 8 24 18C40 18 56 30 62 46C40 60-40 62-62 40Z")}${p("goldl", "M-40 38C-30 26-14 32-8 22C4 16 14 20 18 28C28 30 36 36 38 42C16 50-22 52-40 38Z")}${p("night", "M-18 34C-10 26 12 26 18 34C10 42-12 42-18 34Z")}${l("cloud", 10, "M-6 26C-22 4 8-8-6-28C-16-42-4-56-2-66M12 24C2 4 28-8 18-28C12-40 20-48 22-56", ' opacity=".8"')}`,
  `${p("water", BIG)}${p("grayl", "M-90-90H90V-42H-90Z")}${l("gray", 3, "M-90-66H90M-60-90V-66M-20-90V-66M20-90V-66M60-90V-66M-40-66V-42M0-66V-42M40-66V-42M80-66V-42")}${l("cloud", 6, "M-74 6q10-9 20 0t20 0M10 30q10-9 20 0t20 0M-62 54q10-9 20 0t20 0M-10-10q8-7 16 0t16 0", ' opacity=".85"')}${l("grayd", 7, "M34 26V-54C34-70 50-70 50-56M66 26V-54C66-70 82-70 82-56M34-24H66M34 0H66")}`,
  `${p("redd", BIG)}${rect("goldd", -56, -68, 112, 136, 6)}${rect("water", -47, -59, 94, 118, 3, ' opacity=".55"')}${p("goldl", "M-36-48C-20-52 20-44 36-48C32-20 40 20 36 48C16 44-18 52-36 48C-40 16-32-18-36-48Z")}${l("woodd", 4, "M-22-34H22M-26-20H24M-26-8H26M-24 4H22M-26 16H12")}${l("woodd", 3, "M-2 34C6 24 10 40 16 30S24 34 26 30")}${l("cloud", 6, "M-40 22L-8-52M-28 34L-14 2", ' opacity=".5"')}`,
];
const DEFS = `<defs>${[148, 198, 250].map((w) => `<clipPath id="~c${w}"><rect x="${8 - w / 2}" y="-108" width="${w - 16}" height="216" rx="11"/></clipPath>`).join("")}<clipPath id="~d"><circle r="76"/></clipPath><clipPath id="~q"><rect x="-80" y="-80" width="160" height="160" rx="14"/></clipPath>
<radialGradient id="~e"><stop offset="0" style="stop-color:${v("el")};stop-opacity:.7"/><stop offset=".55" style="stop-color:${v("el")};stop-opacity:.4"/><stop offset="1" style="stop-color:${v("el")};stop-opacity:0"/></radialGradient>
${Object.entries(THINGS).map(([n, s]) => `<g id="~t-${n}">${s}</g>`).join("")}${PICS.map((s, i) => `<g id="~y${i + 1}">${s}</g><g id="~x${i + 1}" clip-path="url(#~q)"><use href="#~y${i + 1}"/></g>`).join("")}<radialGradient id="~g"><stop offset="0" style="stop-color:${v("goldl")};stop-opacity:.5"/><stop offset="1" style="stop-color:${v("goldl")};stop-opacity:0"/></radialGradient></defs>`;

/* ---------- A shelf of things ---------- */
const board = (y) => `${rect("woodd", -1500, y + 10, 4200, 16)}${rect("wood", -1500, y, 4200, 18)}`;
const SHELF = k("p-shelf", `${all("wall")}${board(286)}${board(560)}${[["phone", 428, 206, 1.25], ["paste", 632, 208, 1.25], ["salt", 836, 208, 1.25], ["glass", 428, 482, 1.25], ["match", 632, 482, 1.25], ["diamond", 836, 482, 1.25], ["balloon", 170, 150, 1.6], ["kite", 1096, 142, 1.6]].map(([n, x, y, s]) => put(n, `translate(${x} ${y}) scale(${s})`)).join("")}`);

/* ---------- The whole table ---------- */
/* Element n of 118, as column 0 to 17 and row 0 to 8, the two long rows below. */
const spot = (n) => { if (n > 56 && n < 72) return [n - 55, 7.4]; if (n > 88 && n < 104) return [n - 87, 8.4]; const ends = [0, 2, 10, 18, 36, 54, 86, 118], row = ends.findIndex((e, i) => n > e && n <= ends[i + 1]), i = n - ends[row] - 1, size = ends[row + 1] - ends[row]; return [size === 2 ? i * 17 : i < 2 ? i : 17 - (size - 1 - i), row]; };
const sq = (n, c, d) => { const [x, y] = spot(n); return `${rect(d, x * 33, y * 33, 31, 31, 4)}${rect(c, x * 33 + 1.5, y * 33 + 1.5, 28, 28, 3)}`; };
const seq = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(a + i)).join("");
const path = (rows) => rows.map(([a, b]) => { const [x, y] = spot(a), [z] = spot(b); return `M${x * 33 + 5} ${y * 33 + 26}H${z * 33 + 24}`; }).join("");
const WHOLE = k("p-whole", `${all("back")}${k("p-wpos", g("translate(-296-156)", `${k("p-w2", seq(19, 118, (n) => sq(n, "dull", "dulld")))}${seq(1, 18, (n) => sq(n, "sq", "sqd"))}${k("p-w3", seq(1, 18, (n) => { const [x, y] = spot(n); return say(x * 33 + 15.5, y * 33 + 20, n, 17, "middle", "ink0"); }))}${k("p-w4", l("red", 3.5, path([[1, 2], [3, 10], [11, 18]])))}`))}`);

/* ---------- The cards, and the small map ---------- */
const ROWS = [[1, 2, 3], [4, 5, 6], [7, 8, 9, 10], [11, 12, 13], [14, 15, 16], [17, 18]];
/* On a card a picture is as tall as the room under the name, so its sky and its ground go on: the color above it and the color below. */
const HEM = "night night,sky sky,lilac lilac,night night,wall wood,lilac lilac,sky sky,night greend,water cloud,night night,rust rustd,night night,woodl rustd,green green,goldl wood,sky grayd,grayl water,redd redd".split(",").map((x) => x.split(" "));
const card = (n, w, s) => { const [sym, name] = NAMES18[n - 1]; return `${rect("backd", -w / 2, -196, w, 398, 16)}${rect("card", -w / 2, -200, w, 396, 16)}${say(-w / 2 + 13, -171, n, 26, "start")}${k("p-tags", `${say(0, -101, sym, 74)}${say(0, -46, name, w < 160 ? 26 : 29)}`)}<g transform="translate(0 78)" clip-path="url(#~c${w})">${rect(HEM[n - 1][0], -w / 2, -110, w, 110)}${rect(HEM[n - 1][1], -w / 2, 0, w, 110)}${use(`y${n}`, `scale(${s})`)}${n === 14 || s > 1.4 ? "" : rect(HEM[n - 1][1], -w / 2, r1(86 * s), w, 60)}</g>`; };
const CARDS = ROWS.map((r, i) => { const w = r.length === 4 ? 148 : r.length === 3 ? 198 : 250, s = r.length === 4 ? 0.85 : r.length === 3 ? 1.14 : 1.47, step = w + 8; return k(`p-r${i + 1}`, r.map((n, j) => g(`translate(${(j - (r.length - 1) / 2) * step} 0)`, k(`p-k${j + 1}`, card(n, w, s)))).join("")); }).join("");
const mapAt = (n) => { const [x, y] = seat(n); return [x * 44 + (x > 1 ? 18 : 0) - 185, y * 44 - 66]; };
const mini = (n, c, d) => { const [x, y] = mapAt(n); return `${rect(d, x, y, 41, 41, 5)}${rect(c, x + 2, y + 2, 37, 37, 4)}`; };
const MAP = `${seq(1, 18, (n) => mini(n, "dull", "dulld"))}${ROWS.map((r, i) => k(`p-m${i + 1}`, r.map((n, j) => { const [x, y] = mapAt(n); return k(`p-k${j + 1}`, `${mini(n, "sq", "sqd")}${say(x + 20.5, y + 28, n, 21, "middle", "ink0")}`); }).join(""))).join("")}`;
const CARDV = k("p-cards", `${all("back")}${k("p-cpos", CARDS)}${k("p-mpos", MAP)}`);

/* ---------- The eighteen in their places ---------- */
const grid = (cls, W, step, gap, s, x0, sy) => {
  const at = (c) => x0 + c * step + (c > 1 ? gap : 0);
  const cell = (n) => { const [c, r] = seat(n), x = at(c), y = 48 + r * 184; return k(`p-c${n}`, `${rect("sqd", x, y, W, 178, 9)}${rect("card", x + 2, y + 2, W - 4, 174, 7)}${say(x + 7, y + 22, n, 19, "start")}${k("p-tags", say(x + W / 2, y + sy, NAMES18[n - 1][0], W > 100 ? 37 : 40))}${use(`x${n}`, `translate(${r1(x + W / 2)} ${r1(y + 174 - 80 * s - 4)}) scale(${s})`)}`); };
  const mid = (at(2) + at(6) + W) / 2, y = 136;
  return k(cls, `${k("p-bands", [0, 1, 2, 3, 4, 5, 6, 7].map((c) => { const top = c === 7 ? 40 : 224; return rect("blue", at(c) - 3, top, W + 6, 600 - top, 11); }).join(""))}${seq(1, 18, cell)}${k("p-hy", `<rect x="${x0 - 5}" y="43" width="${W + 10}" height="180" rx="12" fill="none" stroke="${v("ink")}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>`)}${g(`translate(${r1(mid)} ${y})`, `${k("p-cloud", `<circle r="86" fill="url(#~e)"/><circle r="60" fill="url(#~e)"/>${o("red", 0, 0, 4)}`)}${k("p-full", `${o("blued", 0, 0, 76)}${o("blue", 0, 0, 70)}`)}${k("p-notch", `${o("blued", 0, 0, 76)}${o("blue", 0, 0, 70)}<g clip-path="url(#~d)">${o("blued", 0, -68, 22)}${o("back", 0, -68, 16)}</g>`)}${k("p-one", `${o("goldd", 0, -102, 16)}${o("goldl", 0, -102, 11)}`)}`)}`);
};
const GRID = k("p-grid", `${all("back")}${grid("p-gw", 138, 144, 44, 0.74, 34, 43)}${grid("p-gn", 70, 73, 22, 0.42, 325, 72)}`);

/* ---------- A desk by lamplight ---------- */
/* A made-up table in columns of uneven length, unlike today's, since the picture is no copy of his. */
const TALL = [2, 4, 5, 4, 3], slip = (n) => { let c = 0, i = n - 1; while (i >= TALL[c]) i -= TALL[c++]; const x = -132 + c * 58, y = -88 + i * 46 + (5 - TALL[c]) * 16; return `${l("woodd", 2.5, `M${x} ${y}h44v34h-44Z`)}${l("woodd", 2.5, `M${x + 7} ${y + 13}q8-7 15 0t13 0M${x + 7} ${y + 23}h24`)}`; };
const DESK = k("p-desk", `${all("night")}${p("woodd", "M-1500 372H2700V1700H-1500Z")}${p("wood", "M-1500 388H2700V1700H-1500Z")}${l("woodd", 4, "M-1500 470H2700M-1500 590H2700", ' opacity=".5"')}
<circle cx="888" cy="262" r="210" fill="url(#~g)"/>${p("goldd", "M846 440C846 424 868 424 874 412V396H902V412C908 424 930 424 930 440Z")}${p("green", "M850 372C850 342 926 342 926 372C926 398 908 404 888 404S850 398 850 372Z")}${rect("goldd", 868, 330, 40, 16, 4)}${p("cloud", "M872 330C858 300 862 276 872 262C876 244 874 220 874 196H902C902 220 900 244 904 262C914 276 918 300 904 330Z", ' opacity=".35"')}${l("grayl", 3, "M872 330C858 300 862 276 872 262C876 244 874 220 874 196H902C902 220 900 244 904 262C914 276 918 300 904 330")}${p("gold", "M888 268C902 288 902 304 896 314C892 320 884 320 880 314C874 304 876 288 888 268Z")}${p("goldl", "M888 290C895 300 895 308 888 314C881 308 881 300 888 290Z")}
${g("translate(582 420) rotate(-4)", `${p("woodd", "M-202-164H208V174H-202Z", ' opacity=".45"')}${p("goldl", "M-206-170H204V166H-206Z")}${l("woodd", 4, "M-148-120C-120-134-106-108-84-120S-50-112-34-122")}${k("p-d1", seq(1, 18, slip))}${k("p-d2", `${o("red", 166, 118, 27)}<text x="166" y="131" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="38" font-weight="700" fill="${v("cloud")}">?</text>`)}`)}
${p("night", "M826 520H882V562C882 574 826 574 826 562Z")}${p("blued", "M826 520C826 510 882 510 882 520S826 530 826 520Z")}${l("cloud", 7, "M858 516C878 470 904 440 926 424")}${p("cloud", "M880 470C896 440 918 420 942 410C936 440 912 466 886 482Z")}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t) => `${rect("paper", x, y, w, 42, 21, ' opacity=".94"')}${say(x + w / 2, y + 30, t)}`;
const NAMES = k("p-names", `${k("p-nf", plate(814, 112, 134, "Full set"))}${k("p-nn", plate(814, 112, 166, "One short"))}${k("p-no", plate(814, 112, 236, "Outer electrons"))}`);

export const svg = `<svg class="p-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}
${SHELF}${DESK}${WHOLE}${CARDV}${GRID}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".p-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const from = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LIT = { 2: [2], 3: [2, 10], 4: [2, 10, 18], 5: [9], 6: [9, 17] };
export const css = `${S}{${vars(LIGHT)};--p-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--p-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .7s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.p-whole,.p-cards,.p-grid,.p-desk,.p-w2,.p-w3,.p-w4,.p-r1,.p-r2,.p-r3,.p-r4,.p-r5,.p-r6,.p-m1,.p-m2,.p-m3,.p-m4,.p-m5,.p-m6,.p-k1,.p-k2,.p-k3,.p-k4,.p-bands,.p-hy,.p-cloud,.p-full,.p-notch,.p-one,.p-d1,.p-d2,.p-nf,.p-nn,.p-no,.p-gn){opacity:0}
${["whole", "cards", "grid", "desk"].map((n) => on("view", [n], `.p-${n}`, "opacity:1")).join("")}${on("view", ["whole", "cards", "grid"], ".p-shelf", "opacity:0")}
${S} :is(.p-wpos,.p-cpos,.p-mpos,.p-gw,.p-gn){transition:none}
.p-wpos{transform:translate(630px,315px) scale(1.7)}.p-cpos{transform:translate(834px,315px) scale(1.34)}.p-mpos{transform:translate(212px,315px)}
${S}${at("box", "narrow", "cover")} :is(.p-wpos,.p-cpos,.p-mpos){transform:translate(630px,315px)}${S}${at("box", "narrow", "cover")} .p-cpos{transform:translate(630px,226px)}${S}${at("box", "narrow", "cover")} .p-mpos{transform:translate(630px,532px)}
${S}${at("box", "narrow", "cover")} .p-gw{opacity:0}${S}${at("box", "narrow", "cover")} .p-gn{opacity:1}
${on("whole", [1, 2, 3], ".p-w2", "opacity:1")}${on("whole", [2, 3], ".p-w3", "opacity:1")}${on("whole", [3], ".p-w4", "opacity:1")}
.p-cards :is(.p-k1,.p-k2,.p-k3,.p-k4){transform:translateY(24px)}
${from(1, 6).map((i) => `${on("row", [i], `.p-r${i}`, "opacity:1")}${on("row", from(i, 6), `.p-m${i}`, "opacity:1")}${i < 6 ? on("row", from(i + 1, 6), `.p-m${i} g`, "opacity:1;transform:none") : ""}`).join("")}
${from(1, 4).map((j) => from(1, 6).map((i) => (ROWS[i - 1].length < j ? "" : `${S}[data-row="${i}"]${at("card", ...from(j, 4))} :is(.p-r${i},.p-m${i}) .p-k${j}{opacity:1;transform:none}`)).join("")).join("")}
${on("lit", [1, 7], ".p-bands", "opacity:.8")}${on("lit", [7], ".p-hy", "opacity:1")}${Object.entries(LIT).map(([s, ns]) => on("lit", [s], `:is(${from(1, 18).filter((n) => !ns.includes(n)).map((n) => `.p-c${n}`).join()})`, "opacity:.22")).join("")}
${on("sign", [2], ".p-cloud", "opacity:1")}${on("sign", [2], ".p-no", "opacity:1")}${on("sign", [3], ":is(.p-full,.p-nf)", "opacity:1")}${on("sign", [4, 5], ":is(.p-notch,.p-nn)", "opacity:1")}.p-one{transform:translate(120px,-6px)}${on("sign", [5], ".p-one", "opacity:1;transform:none")}
${on("draft", [1, 2], ".p-d1", "opacity:1")}${on("draft", [2], ".p-d2", "opacity:1")}
${on("names", ["off"], ".p-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .p-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "shelf", whole: 0, row: 0, card: 0, sign: 0, lit: 0, draft: 0 };
export const story = {
  id: "table", title: "The periodic table", after: "", ages: "Age 11 and up", grain: "line",
  about: "Where eighteen elements stand, what each is found in, and why a column is alike.",
  start: { set: { ...START }, look: "Two wooden shelves of everyday things: a phone, a tube of toothpaste, a salt shaker, a glass beaker, a box of matches, and a diamond." },
  pages: [
    { lines: ["Everything you can touch is made of elements, and 118 of them are known so far."], beats: [
      b(0, 7, { view: "whole" }, "The shelves give way to eighteen gold squares. Each square stands for one element.", "", "turn"),
      b(0, 9, { whole: 1 }, "A hundred pale squares join them, and the whole table stands there: 118 squares, one for each known element.", "The whole periodic table as 118 blank squares, in rows and columns. The first eighteen are gold, and the others are pale.", "bright")] },
    { lines: ["The periodic table sets them in order by their protons, one more proton each time."], beats: [
      b(0, 6, { whole: 2 }, "The numbers 1 to 18 appear in the gold squares. Each is the count of protons in one atom of that element.", "", "pop", 2),
      b(0, 12, { whole: 3 }, "A red line runs along each row, from left to right. No number is missing in the gaps: 2 comes next after 1, 5 after 4, and 13 after 12.", "The whole periodic table as squares. The first eighteen are gold and numbered from 1 to 18, and a red line runs along their three rows, from left to right.", "low")] },
    { lines: ["Each has a symbol: H is hydrogen, He is helium, and Li is lithium."], beats: [
      b(0, 4, { view: "cards", row: 1, card: 1 }, "Number 1 is hydrogen, H, with a picture of the Sun. The Sun has both hydrogen and helium in it. The square of hydrogen lights in a small map of the table.", "", "pop", 0),
      b(0, 7, { card: 2 }, "Number 2 is helium, He, at the far end of the first row. Filled with helium, a balloon floats.", "", "pop", 2),
      b(0, 11, { card: 3 }, "Number 3 is lithium, Li, at the start of the second row. It is used in batteries, such as a phone's.", "Three cards: hydrogen, number 1, with the Sun; helium, number 2, with a balloon; and lithium, number 3, with a phone and its battery. A small map shows their places in the table.", "pop", 4)] },
    { lines: ["Beryllium is in a space telescope, boron is in some glass, and a diamond is carbon."], beats: [
      b(0, 0, { row: 2, card: 1 }, "Number 4 is beryllium, Be, with the mirrors of a space telescope. The gold is a thin coat. The mirror under it is beryllium.", "", "pop", 0),
      b(0, 6, { card: 2 }, "Number 5 is boron, B, with an empty glass beaker. Compounds of boron go into some kinds of glass. In a compound, an element is joined with others.", "", "pop", 2),
      b(0, 13, { card: 3 }, "Number 6 is carbon, C. A diamond is carbon itself.", "Three cards: beryllium, number 4, with the gold-coated mirrors of a space telescope; boron, number 5, with a glass beaker; and carbon, number 6, with a diamond.", "pop", 4)] },
    { lines: ["Air is mostly nitrogen and oxygen, some toothpaste has fluorine, and neon in signs glows red."], beats: [
      b(0, 3, { row: 3, card: 1 }, "Number 7 is nitrogen, N, with a kite in the wind. Most of the air is nitrogen.", "", "pop", 0),
      b(0, 5, { card: 2 }, "Number 8 is oxygen, O. About a fifth of the air is oxygen. A fire needs oxygen.", "", "pop", 2),
      b(0, 9, { card: 3 }, "Number 9 is fluorine, F. What is in the toothpaste is fluoride, a form of fluorine.", "", "pop", 4),
      b(0, 11, { card: 4 }, "Number 10 is neon, Ne, at the end of the second row. The gas has no color until the sign is lit.", "Four cards: nitrogen, number 7, with a kite in the air; oxygen, number 8, with a fire; fluorine, number 9, with toothpaste; and neon, number 10, with a lit red sign.", "pop", 5)] },
    { lines: ["Table salt has sodium, Moon rock has magnesium, and a Mars rover's wheels are aluminum."], beats: [
      b(0, 3, { row: 4, card: 1 }, "Number 11 is sodium, Na, at the start of the third row. Table salt is a compound of sodium and chlorine.", "", "pop", 0),
      b(0, 7, { card: 2 }, "Number 12 is magnesium, Mg. It is in minerals of the Moon's crust, joined with other elements.", "", "pop", 2),
      b(0, 14, { card: 3 }, "Number 13 is aluminum, Al. A rover is a machine that drives over Mars, and its wheels are made of this metal.", "Three cards: sodium, number 11, with a salt shaker; magnesium, number 12, with the Moon; and aluminum, number 13, with the wheel of a Mars rover.", "pop", 4)] },
    { lines: ["Silicon is in computer chips, phosphorus is on some matchboxes, and sulfur forms near volcanoes."], beats: [
      b(0, 0, { row: 5, card: 1 }, "Number 14 is silicon, Si. The chips of computers are made with it.", "", "pop", 0),
      b(0, 5, { card: 2 }, "Number 15 is phosphorus, P. Red phosphorus is on the side of a box of safety matches, in the strip that a match is struck on.", "", "pop", 2),
      b(0, 11, { card: 3 }, "Number 16 is sulfur, S. It is the yellow crust around a hole where volcanic gas comes out.", "Three cards: silicon, number 14, with a computer chip; phosphorus, number 15, with the side of a matchbox; and sulfur, number 16, with a yellow crust where volcanic gas comes out.", "pop", 4)] },
    { lines: ["Chlorine kills germs in pools, and argon helps protect some very old documents."], beats: [
      b(0, 0, { row: 6, card: 1 }, "Number 17 is chlorine, Cl. It is added to the water of a pool.", "", "pop", 0),
      b(0, 6, { card: 2 }, "Number 18 is argon, Ar, at the end of the third row. Some very old documents are kept in glass cases filled with this gas, which has no color.", "Two cards: chlorine, number 17, with a swimming pool; and argon, number 18, with an old document in a glass case. All eighteen squares of the small map are lit.", "bright")] },
    { lines: ["Elements in one column are often alike, and their outer electrons are the reason."], beats: [
      b(0, 3, { view: "grid", lit: 1 }, "All eighteen stand in their places with their pictures, and a blue band marks each column. In the gap after the second column, the whole table has ten more.", "", "turn"),
      b(0, 6, { lit: 7 }, "A dotted line marks hydrogen, which has no band. Hydrogen is a gas and lithium is a soft metal, so these two are not alike.", "", "pop", 2),
      b(0, 9, { sign: 2 }, "In the empty place above is one atom, a cloud with a dot for its nucleus. The outer electrons are those in the outer part of the cloud, on every side.", "The first eighteen elements in three rows, with a blue band behind each column. Hydrogen has a dotted line and no band. Above the middle is one atom, a cloud with a dot for its nucleus.", "bright")] },
    { lines: ["Helium, neon, and argon rarely join other atoms, because their outer electrons make a full set."], beats: [
      b(0, 0, { lit: 2, sign: 0 }, "The others fade, and helium stands out at the end of the first row.", "", "pop", 0),
      b(0, 1, { lit: 3 }, "Neon stands out under it.", "", "pop", 2),
      b(0, 3, { lit: 4 }, "Then argon, under neon. All three are gases, in the last column.", "", "pop", 4),
      b(0, 14, { sign: 3 }, "A whole blue disc appears. The disc stands for the set of outer electrons. It is not a picture of an atom.", "The last column of the table is lit: helium, neon, and argon. A whole blue disc stands for a full set of outer electrons.", "low")] },
    { lines: ["Fluorine and chlorine are one electron short of a full set, so they often take one."], beats: [
      b(0, 0, { lit: 5, sign: 0 }, "Now fluorine stands out, one column before the last.", "", "pop", 0),
      b(0, 2, { lit: 6 }, "Chlorine stands out under it.", "", "pop", 2),
      b(0, 6, { sign: 4 }, "The blue disc is back with a notch in it, as big as one electron's dot. The set of outer electrons is one short.", "", "low"),
      b(0, 15, { sign: 5 }, "A gold dot, for one electron, comes near the notch.", "Fluorine and chlorine are lit, in the column before the last. A blue disc, for a set of outer electrons, has one notch in it, and a gold dot for one electron is just above the notch.", "bright")] },
    { lines: ["Dmitri Mendeleev made a periodic table over 150 years ago, when some elements were still unknown."], beats: [
      b(0, 1, { view: "desk", sign: 0, lit: 0 }, "A sheet of paper lies on a wooden desk, beside an oil lamp, an ink pot, and a quill.", "", "turn"),
      b(0, 5, { draft: 1 }, "Small squares appear on the paper, in columns. Mendeleev set the elements in order by what they were like. This sheet is made up for the picture, and is no copy of his.", "", "pop", 2),
      b(0, 12, { draft: 2 }, "A question mark is set beside the squares, for the elements that nobody knew yet.", "", "pop", 4),
      b(0, 15, { view: "whole", whole: 2 }, "Today's table comes back, with a square for each of the 118 known elements.", "The whole periodic table as 118 squares, in rows and columns. The first eighteen are gold and numbered from 1 to 18.", "bright")] },
  ],
  cover: { ...START, view: "grid", lit: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
