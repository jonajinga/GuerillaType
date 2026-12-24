/* Omit needless words: a unit in which some lines are sentences made better (plans/stories-and-courses.md, C4).

   A red balloon with a small flag, a hare with a map, a hedgehog in a scarf, and a duck who waves from the
   grass. Each bag of sand stands for one word that does no work, and the count of the bags is the count of
   the words: two, then four, then two.

   The state, on the root:
     data-view    meadow, hamper, socks, leave, below, cloud, rain, home
     data-sand    0, 1        the bags hang; the bags are off, and the balloon is higher
     data-flag    0, 1        the flag; the flag moves a little
     data-pack    0, 1        the hamper in front; the hedgehog in front of it
     data-sock    0, 1        two pale wind socks; one in full color
     data-bow     0 to 3      thin rain; the rain stops; the sky turns bright; the rainbow
     data-end     0, 1        the balloon is down; the duck waves
     data-names   off         the check takes the names away

   The balloon stays out of the rain and the cloud and is never over water. The bags drop a short way, onto
   empty grass. Nobody leans out. There is no thunder. A rainbow stands opposite the
   sun, so where there is one, no sun or moon is in the sky. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--x-${n})`;
const LIGHT = { sky: "#A9DBEE", skyl: "#DDF3F2", cloud: "#FFFFFF", sun: "#FFE9A6", hill: "#A5CE8E", hilld: "#86B76E", mead: "#B9D77C", meadd: "#97BD5B", meadl: "#D0E698", dusk: "#F4A66E", duskl: "#FBD59A", gray: "#A5AFBE", grayd: "#8591A4", grayl: "#C4CCD7", dull: "#B3C3CF", rain: "#6F8CA8",
  red: "#D8453A", redd: "#A83229", redl: "#EC7463", cream: "#FFF3DA", creamd: "#E5CFA4", rope: "#8A6A46", bask: "#C08A4E", baskd: "#946433", baskl: "#DBAB6E", sand: "#D8BC8A", sandd: "#AE9260", flag: "#2F6FB0", flagd: "#1F5187", iron: "#5D6678",
  hare: "#C79A6A", hared: "#9E7446", harel: "#E8CBA4", ear: "#EDA79B", hog: "#7D5A44", hogd: "#583C2D", hogl: "#A27C60", hface: "#F0D3AE", hfaced: "#D6B084", scarf: "#3F8F86", scarfd: "#2B6A63", duck: "#FFFDF4", duckd: "#DDD8C6", bill: "#F0982F", billd: "#C97617", map: "#FFF6DF", mapd: "#D9C294", apple: "#D8453A", leaf: "#5E9A48", roll: "#E6B66A", rolld: "#C08E42", pole: "#8C93A3", pale: "#E9DCD6", paled: "#D3C1BA", paler: "#DDB6AE", r1: "#E05A4E", r2: "#F0953A", r3: "#F5D04A", r4: "#64B25C", r5: "#4A90CC", r6: "#8A66B8" };
const DARK = { sky: "#1F3160", skyl: "#31507F", cloud: "#435C92", sun: "#F6E7BC", hill: "#2F5F58", hilld: "#264D49", mead: "#3C6B52", meadd: "#2F5643", meadl: "#4C7F60", dusk: "#8A4A5E", duskl: "#C9785C", gray: "#69758C", grayd: "#505B72", grayl: "#8490A6", dull: "#34435F", rain: "#A3BAD4",
  red: "#C8453A", redd: "#96302A", redl: "#DC6A5B", cream: "#EADFC8", creamd: "#C6B48E", rope: "#A88A62", bask: "#A8784A", baskd: "#7E5732", baskl: "#C4966A", sand: "#C4A878", sandd: "#967C52", flag: "#4C8AC6", flagd: "#33679A", iron: "#7D879B",
  hare: "#B58B5E", hared: "#8A653E", harel: "#D9BC96", ear: "#CF8D82", hog: "#8A6750", hogd: "#5E4435", hogl: "#AB876C", hface: "#DDC09C", hfaced: "#BE9B74", scarf: "#4A9A90", scarfd: "#32736B", duck: "#ECEBE6", duckd: "#BFBDB6", bill: "#E0902F", billd: "#B46E1C", map: "#EADFC6", mapd: "#BFA97C", apple: "#C8453A", leaf: "#6A9C4E", roll: "#D2A45E", rolld: "#A87C3C", pole: "#8A93A6", pale: "#76789A", paled: "#61638A", paler: "#8D7596", r1: "#D65A50", r2: "#E0903F", r3: "#E3C24C", r4: "#5FA85C", r5: "#4C8EC6", r6: "#8D6DBA" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--x-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const eyes = (dx, y, r) => `${o("duck", -dx, y, r)}${o("duck", dx, y, r)}${o("ink0", -dx + 1, y + 1, r1(r * 0.6))}${o("ink0", dx + 1, y + 1, r1(r * 0.6))}`;

/* ---------- The country ---------- */
const CL = (x, y, s, c = "cloud") => g(`translate(${x} ${y}) scale(${s})`, p(c, "M-80 20C-84-2-58-14-42-4C-34-36 14-40 26-10C48-22 78-8 72 20Z"));
const SKY = `${p("sky", "M-1500-900H2700V460H-1500Z")}${p("skyl", "M-1500 250H2700V480H-1500Z", ' opacity=".75"')}`;
const DUSK = k("x-dusk", `${p("dusk", "M-1500-900H2700V480H-1500Z")}${p("duskl", "M-1500 190H2700V480H-1500Z", ' opacity=".8"')}${o("sun", 440, 356, 58)}`);
const DULL = k("x-dull", p("dull", "M-1500-900H2700V480H-1500Z"));
const HILLS = `${p("hill", "M-1500 400C-500 300 60 380 380 350S820 270 1100 340S2100 330 2700 370V560H-1500Z")}${p("hilld", "M-1500 440C-200 380 260 430 640 396S1500 400 2700 430V560H-1500Z")}`;
const FLOWER = (x, y, c) => `${l("meadd", 4, `M${x} ${y}V${y + 16}`)}${[[-6, 0], [6, 0], [0, -6], [0, 6]].map(([a, b]) => o(c, x + a, y + b, 4.6)).join("")}${o("sun", x, y, 3.6)}`;
const MEADOW = `${p("mead", "M-1500 476C-300 440 300 470 700 452S1700 460 2700 470V1700H-1500Z")}${p("meadl", "M-1500 476C-300 440 300 470 700 452S1700 460 2700 470V482C1700 472 1100 464 700 464S-300 452-1500 488Z", ' opacity=".8"')}${l("meadd", 4, list(22, (i) => { const x = -300 + i * 86, y = 500 + ((i * 53) % 110); return `M${x} ${y}l-6-13M${x + 6} ${y}v-15M${x + 12} ${y}l6-13`; }))}${[[60, 530, "duck"], [170, 590, "r1"], [330, 600, "duck"], [930, 600, "r3"], [1010, 520, "duck"], [1160, 590, "r1"], [1210, 510, "duck"]].map((a) => FLOWER(...a)).join("")}`;

/* ---------- The friends: their feet at nought ---------- */
const HHEAD = `${p("hared", "M-24-22C-42-60-40-108-24-112C-8-110-4-60-6-26Z")}${p("hare", "M-24-22C-40-60-38-104-25-108C-14-104-10-60-10-26Z")}${p("ear", "M-23-30C-32-60-31-92-25-95C-19-90-17-60-17-30Z")}${p("hared", "M24-22C42-60 40-108 24-112C8-110 4-60 6-26Z")}${p("hare", "M20-22C36-60 34-104 24-108C12-104 6-60 6-26Z")}${p("ear", "M20-30C30-60 29-92 23-95C17-90 14-60 13-30Z")}${p("hared", "M-34-2C-36-36 36-36 34-2C34 22 16 32 0 32S-34 22-34-2Z")}${p("hare", "M-34-2C-36-34 26-36 24-4C24 18 8 30-6 31C-22 30-34 20-34-2Z")}${el("harel", 0, 14, 17, 13)}${eyes(14, -6, 7)}${p("nose", "M-5 6H5L0 12Z")}${l("nose", 3, "M0 12V17M-8 18C-5 23 5 23 8 18")}`;
const HARM = p("hared", "M-8-2C-8-10 8-10 8-2L7 40C6 50-6 50-7 40Z");
const MAP = g("rotate(-6)", `${p("mapd", "M-36-20L-12-28L12-20L38-28V24L12 32L-12 24L-36 32Z")}${p("map", "M-36-22L-12-30V22L-36 30ZM12-22L38-30V22L12 30Z")}${p("creamd", "M-12-30L12-22V30L-12 22Z")}${l("red", 3.4, "M-28-6C-16-16-4 6 8-4S24-12 30-14", ' stroke-dasharray="1 7"')}`);
const HARE = `${el("meadd", 0, 0, 44, 7)}${el("hared", -17, -5, 20, 8)}${el("hared", 17, -5, 20, 8)}${p("hared", "M-32-10C-44-60-30-104 0-104S44-60 32-10C16 0-16 0-32-10Z")}${p("hare", "M-32-10C-44-60-30-102-6-102C20-98 26-50 18-8C2-2-20-2-32-10Z")}${el("harel", -2, -40, 18, 28)}${joint(-32, -84, "x-la", HARM)}${joint(32, -84, "x-ra", HARM)}${g("translate(0 -44)", MAP)}${g("translate(0 -128)", HHEAD)}`;
const SPINES = (R, n, a, z, cy) => { let d = ""; for (let i = 0; i <= n * 2; i++) { const t = ((a + ((z - a) * i) / (n * 2)) * Math.PI) / 180, q = i % 2 ? R : R - 13; d += `${i ? "L" : "M"}${r1(q * Math.cos(t))} ${r1(cy + q * Math.sin(t) * 1.04)}`; } return `${d}Z`; };
const GHEAD = `${o("hogd", -25, -20, 11)}${o("hogd", 25, -20, 11)}${o("ear", -25, -19, 6)}${o("ear", 25, -19, 6)}${p("hfaced", "M-34 2C-36-30 36-30 34 2C32 22 14 30 0 30S-32 22-34 2Z")}${p("hface", "M-34 2C-36-28 28-30 26 0C24 20 8 28-4 29C-20 28-32 20-34 2Z")}${eyes(13, -3, 6.4)}${el("nose", 0, 10, 7, 5.4)}${l("nose", 3, "M-8 18C-4 23 4 23 8 18")}`;
const GSCARF = `${p("scarfd", "M10-2L32 34L16 40L-2 4Z")}${p("scarf", "M-32-8C-16 4 16 4 32-8L34 6C16 20-16 20-34 6Z")}${l("scarfd", 4, "M-20 0L-21 11M-6 4V15M9 3L11 14")}`;
const GARM = p("hfaced", "M-7-2C-7-9 7-9 7-2L6 30C5 39-5 39-6 30Z");
const HOG = (arm = "") => `${el("meadd", 0, 0, 46, 7)}${p("hogd", SPINES(66, 15, 128, 412, -58))}${p("hog", SPINES(58, 14, 132, 408, -58))}${el("hogd", -15, -4, 17, 7)}${el("hogd", 15, -4, 17, 7)}${p("hfaced", "M-32-8C-40-44-24-66 0-66S40-44 32-8C16 0-16 0-32-8Z")}${p("hface", "M-32-8C-40-42-26-64-4-64C18-62 28-36 20-8C6-2-20-2-32-8Z")}${joint(-30, -48, "x-gla", GARM)}${joint(30, -48, "x-gra", `${GARM}${arm}`)}${g("translate(0 -54)", GSCARF)}${g("translate(0 -88)", GHEAD)}`;
const DUCK = `${el("meadd", 0, 0, 44, 7)}${l("billd", 7, "M-12-20V-4M14-20V-4")}${p("bill", "M-28-1C-24-9-6-9-4-1ZM-2-1C2-9 20-9 24-1Z")}${p("duckd", "M-48-50C-44-20-20-12 8-14C40-16 62-34 74-66C54-54 42-66 18-66C-10-66-40-72-48-50Z")}${p("duck", "M-48-50C-44-24-20-18 6-20C34-22 54-36 68-60C50-52 40-64 16-66C-10-68-40-74-48-50Z")}${p("duck", "M-46-48C-50-84-44-100-40-108H-2C-4-88 6-74 12-60Z")}${p("scarfd", "M-46-92C-32-84-14-84-1-92L1-82C-14-74-32-74-46-82Z", ' opacity=".9"')}${o("duckd", -21, -118, 27)}${o("duck", -23, -119, 25)}${p("billd", "M-42-122C-62-124-72-116-74-108C-64-100-48-102-40-108Z")}${p("bill", "M-42-122C-60-123-70-118-74-110C-62-108-50-110-40-112Z")}${o("ink0", -30, -124, 4.4)}${l("duckd", 3, "M-52-105C-48-101-44-101-41-104", ' opacity=".7"')}${joint(12, -56, "x-wing", `${p("duckd", "M-20-12C-4-22 40-14 52 8C36 22 0 22-16 10Z")}${p("duck", "M-20-12C-4-20 34-14 44 4C28 14 0 14-16 6Z")}${l("duckd", 3, "M14 2L36 5M10 8L28 11")}`)}`;

/* ---------- The balloon: the bottom of its basket at nought ---------- */
const BAGH = `${l("rope", 4, "M0-14V2")}${p("sandd", "M-12 4C-18 14-20 34-14 40H14C20 34 18 14 12 4Z")}${p("sand", "M-12 4C-18 14-20 34-14 40H6C10 32 8 14 6 4Z")}${rect("rope", -11, 0, 22, 6, 3)}`;
const BAGG = `${el("meadd", 0, 41, 28, 5)}${p("sandd", "M-12 4C-22 14-26 34-20 41H20C26 34 22 14 12 4Z")}${p("sand", "M-12 4C-22 14-26 34-20 41H10C14 32 12 14 6 4Z")}${rect("rope", -11, -1, 22, 6, 3)}${l("rope", 4, "M0 0C-2-10 8-12 12-6")}`;
const SKIN = `${p("redd", "M-34-152C-70-196-132-232-132-304C-132-384-72-436 0-436S132-384 132-304C132-232 70-196 34-152Z")}${p("red", "M-34-152C-70-196-132-232-132-304C-132-384-72-434-8-436C62-430 104-380 104-304C104-236 52-196 20-152Z")}${p("redl", "M-92-300C-92-352-66-392-34-408C-56-376-64-346-64-300C-64-250-46-200-22-160C-52-196-92-240-92-300Z", ' opacity=".55"')}${l("redd", 4, "M0-436C-30-390-34-230-10-152M0-436C44-390 60-240 14-152", ' opacity=".6"')}${p("creamd", "M-34-158H34L30-138H-30Z")}${p("cream", "M-34-158H20L16-138H-30Z")}`;
const FLAG = `${l("iron", 5, "M0-434V-486")}${joint(0, -484, "x-flag", `${p("flagd", "M0 0C16-8 26 8 48 0L46 28C28 34 16 20 0 28Z")}${p("flag", "M0 0C16-8 26 8 48 0L47 20C28 26 16 12 0 20Z")}`)}`;
const BASK = `${p("baskd", "M-58-62H58L50 0H-50Z")}${p("bask", "M-58-62H40L34 0H-50Z")}${l("baskd", 3, "M-56-46H56M-54-30H54M-52-14H52M-34-60L-30-2M-10-60V-2M16-60L14-2M38-60L34-2", ' opacity=".6"')}${rect("baskd", -64, -70, 128, 12, 6)}${rect("baskl", -64, -70, 110, 12, 6)}`;
const RIDERS = k("x-riders", `${g("translate(-26 -86) scale(.62)", HHEAD)}${g("translate(27 -82) scale(.66)", `${p("hogd", SPINES(50, 13, 128, 412, -2))}${p("hog", SPINES(43, 12, 132, 408, -2))}${GHEAD}${g("translate(0 34)", GSCARF)}`)}`);
const HANG = [[-46, 1], [46, 1], [-48, 2], [-16, 2], [16, 2], [48, 2]];
const BALLOON = k("x-balloon", `${SKIN}${FLAG}${l("rope", 4, "M-30-140L-56-66M30-140L56-66M-12-140L-22-66M12-140L22-66")}${RIDERS}${BASK}${k("x-four", HANG.slice(2).map(([x]) => g(`translate(${x} 12) scale(.74)`, `${l("rope", 5, "M0-26V0")}${BAGH}`)).join(""))}${k("x-two", HANG.slice(0, 2).map(([x]) => g(`translate(${x + Math.sign(x) * 14} -56)`, BAGH)).join(""))}`);
const ROPES = `${k("x-rope0", l("rope", 5, "M630 496C640 520 676 520 700 552"))}${k("x-rope1", l("rope", 5, "M630 424C640 470 676 510 700 552"))}${k("x-peg", `${rect("baskd", 694, 544, 13, 26, 3)}`)}`;
const DOWN2 = k("x-down2", `${g("translate(590 556)", BAGG)}${g("translate(655 566)", BAGG)}`);
const DOWN4 = k("x-down4", [[440, 552], [512, 566], [752, 566], [828, 550]].map(([x, y]) => g(`translate(${x} ${y})`, BAGG)).join(""));
const DOWNB = k("x-downb", `${g("translate(394 552)", BAGG)}${g("translate(462 566)", BAGG)}`);

/* ---------- The hamper ---------- */
const APPLE = `${o("redd", 2, 0, 21)}${o("apple", -1, -1, 19)}${l("baskd", 4, "M0-18C0-26 4-30 8-32")}${p("leaf", "M4-24C12-36 24-34 28-28C20-20 10-20 4-24Z")}`;
const ROLL = `${el("rolld", 2, 2, 34, 21)}${el("roll", 0, 0, 32, 18)}${l("rolld", 4, "M-14-8L-8 6M2-10L8 5M17-7L21 3")}`;
const HAMPER = g("translate(660 0)", `${p("baskd", "M-196 366H196L172 604H-172Z")}${p("bask", "M-196 366H150L132 604H-172Z")}${l("baskd", 5, `M-190 414H190M-186 462H186M-182 510H182M-176 556H176${list(8, (i) => `M${-150 + i * 43} 370L${-132 + i * 38} 600`)}`, ' opacity=".55"')}`);
const RIM = g("translate(660 0)", `${rect("baskd", -210, 350, 420, 30, 14)}${rect("baskl", -210, 350, 380, 30, 14)}`);
const FOOD = g("translate(660 0)", `${[[-150, 338], [-20, 326], [104, 336]].map(([x, y]) => g(`translate(${x} ${y}) scale(1.35)`, APPLE)).join("")}${[[-86, 340], [44, 338], [152, 348]].map(([x, y]) => g(`translate(${x} ${y}) scale(1.35)`, ROLL)).join("")}`);
const HAMP = k("x-hamp", `${k("x-peek", g("translate(690 463) scale(1.5)", HOG()))}${FOOD}${HAMPER}${RIM}${k("x-front", g("translate(446 606) scale(1.9)", HOG(g("translate(0 44) rotate(150) scale(.62)", APPLE))))}`);

/* ---------- The wind socks: the ring at nought ---------- */
const SOCK = (a, b) => { const S5 = [[0, 34], [34, 31], [68, 28], [102, 25], [136, 22], [166, 19]]; return `${list(5, (i) => { const [x, h] = S5[i], [y, j] = S5[i + 1]; return p(i % 2 ? b : a, `M${x}-${h}L${y}-${j}V${j}L${x} ${h}Z`); })}${el(a, 0, 0, 9, 34)}`; };
const POLE = `${rect("pole", -7, -10, 14, 330, 5)}${o("pole", 0, -12, 12)}`;
const SOCKS = k("x-sockv", `${k("x-sk0", `${g("translate(470 236)", `${POLE}${g("translate(8 6) rotate(86)", SOCK("pale", "paler"))}`)}${g("translate(720 236)", `${POLE}${g("translate(10 6) rotate(42)", SOCK("pale", "paler"))}`)}`)}${k("x-sk1", g("translate(560 226) scale(1.16)", `${POLE}${g("translate(10 6) rotate(42)", SOCK("red", "cream"))}`))}`);

/* ---------- The cloud, the rain, and the rainbow ---------- */
const BOW = (x, y, R, w) => ["r1", "r2", "r3", "r4", "r5", "r6"].map((c, i) => { const q = R - i * w; return `<path fill="none" stroke="${v(c)}" stroke-width="${w + 0.8}" d="M${x - q} ${y}A${q} ${q} 0 0 1 ${x + q} ${y}"/>`; }).join("");
const SMALLBOW = k("x-small", BOW(384, 372, 62, 6));
const BIGCLOUD = k("x-cloudv", g("translate(74 26)", `${p("grayd", "M420 392C376 392 366 326 424 314C420 240 520 214 556 262C590 176 724 180 744 256C800 220 880 262 862 322C924 330 920 398 868 400Z")}${p("gray", "M420 376C384 374 378 322 430 314C430 246 520 226 556 272C592 188 716 192 738 266C792 232 862 270 846 326C894 334 890 380 856 382Z")}${p("grayl", "M470 300C480 258 524 252 552 288C590 216 680 214 716 268C660 250 610 268 592 312C552 288 506 290 470 300Z", ' opacity=".7"')}`));
const RAINING = k("x-raining", `${p("grayd", "M572 204C566 160 622 142 652 168C682 106 776 112 796 164C850 140 902 178 886 218C884 228 576 226 572 204Z")}${p("gray", "M572 200C568 162 622 146 652 172C684 114 768 118 786 168C836 148 878 176 866 206C860 214 580 214 572 200Z")}${l("rain", 5, list(16, (i) => `M${612 + i * 15} ${232 + ((i * 37) % 60)}l-5 26M${606 + i * 15} ${312 + ((i * 29) % 50)}l-5 26`), ' opacity=".75"')}`);
const RAINBOW = k("x-bow", BOW(690, 392, 250, 19));

export const svg = `<svg class="x-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${SKY}${k("x-sun", `${o("sun", 868, 110, 56, ' opacity=".35"')}${o("sun", 868, 110, 36)}`)}${DUSK}${DULL}${k("x-fair", `${CL(150, 130, 0.9)}${CL(1110, 200, 0.8)}${CL(390, 90, 0.55)}`)}${SMALLBOW}${RAINING}${RAINBOW}${HILLS}${MEADOW}${ROPES}${BALLOON}${DOWN2}${DOWN4}${DOWNB}${k("x-hareg", HARE)}${k("x-hogg", HOG())}${k("x-duckg", DUCK)}${BIGCLOUD}${HAMP}${SOCKS}${k("x-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".x-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, xs, cls, css) => `${S}[data-view="${view}"]${at(n, ...xs)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
const place = (view, cls, x, y, s) => on("view", [view], cls, `${SHOW};${to(x, y, s)}`);
export const css = `${S}{${vars(LIGHT)};--x-ink0:#1E1B30;--x-nose:#3A2620}[data-theme="dark"] ${S}{${vars(DARK)};--x-ink0:#12101F;--x-nose:#1F1512}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.x-dusk,.x-dull,.x-small,.x-raining,.x-bow,.x-cloudv,.x-hamp,.x-front,.x-sockv,.x-sk1,.x-rope0,.x-rope1,.x-peg,.x-balloon,.x-riders,.x-four,.x-two,.x-down2,.x-down4,.x-downb,.x-hareg,.x-hogg,.x-duckg){opacity:0}
${S} :is(.x-down2,.x-down4,.x-downb){transform:translateY(-70px)}${S} .x-la{transform:rotate(-24deg)}${S} .x-ra{transform:rotate(24deg)}${S} .x-gla{transform:rotate(16deg)}${S} .x-gra{transform:rotate(-16deg)}${S} .x-front .x-gra{transform:rotate(-150deg)}
${place("meadow", ".x-balloon", 630, 500, 0.92)}${place("meadow", ".x-hareg", 376, 560, 1)}${place("meadow", ".x-hogg", 474, 584, 0.95)}${place("meadow", ".x-duckg", 868, 582, 0.95)}${on("view", ["meadow"], ".x-peg", SHOW)}${inv("meadow", "sand", [0], ":is(.x-two,.x-rope0)", SHOW)}${inv("meadow", "sand", [1], ".x-rope1", SHOW)}${inv("meadow", "sand", [1], ".x-down2", `${SHOW};transform:none`)}${inv("meadow", "sand", [1], ".x-balloon", to(630, 454, 0.92))}${on("flag", [1], ".x-flag", "transform:rotate(-13deg) scaleX(1.12)")}${on("flag", [0], ".x-flag", "transform:none")}
${on("view", ["hamper"], ".x-hamp", SHOW)}${on("pack", [1], ".x-front", SHOW)}${on("pack", [1], ".x-peek", HIDE)}
${on("view", ["socks"], ".x-sockv", SHOW)}${on("sock", [1], ".x-sk1", SHOW)}${on("sock", [1], ".x-sk0", HIDE)}
${place("leave", ".x-balloon", 630, 530, 0.96)}${on("view", ["leave", "below", "rain", "home"], ".x-riders", SHOW)}${on("view", ["leave"], ".x-two", SHOW)}${inv("leave", "sand", [0], ".x-four", SHOW)}${inv("leave", "sand", [1], ".x-balloon", to(630, 470, 0.94))}${inv("leave", "sand", [1], ".x-down4", `${SHOW};transform:none`)}
${place("below", ".x-balloon", 480, 380, 0.68)}${place("below", ".x-duckg", 770, 592, 1.7)}${on("view", ["below"], ".x-wing", "transform:rotate(-62deg) scale(1.3)")}${inv("below", "sand", [0], ".x-two", SHOW)}${inv("below", "sand", [1], ".x-balloon", to(480, 346, 0.68))}${inv("below", "sand", [1], ".x-downb", `${SHOW};transform:none`)}
${on("view", ["cloud"], ":is(.x-small,.x-cloudv)", SHOW)}${on("view", ["cloud", "rain"], ".x-dull", "opacity:.7")}${on("view", ["cloud", "rain"], ":is(.x-fair,.x-sun)", HIDE)}
${place("rain", ".x-balloon", 420, 540, 0.62)}${inv("rain", "bow", [0], ".x-raining", SHOW)}${inv("rain", "bow", [1], ".x-raining", HIDE)}${inv("rain", "bow", [2, 3], ".x-dull", HIDE)}${inv("rain", "bow", [3], ".x-bow", SHOW)}
${on("view", ["home"], ".x-dusk", SHOW)}${on("view", ["home"], ".x-fair", "opacity:.4")}${place("home", ".x-balloon", 590, 566, 0.98)}${place("home", ".x-duckg", 846, 584, 1.15)}${inv("home", "end", [1], ".x-wing", "transform:rotate(-62deg) scale(1.3)")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .x-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "meadow", sand: 0, flag: 0, pack: 0, sock: 0, bow: 0, end: 0 };
const better = (line, before, fault, beats) => ({ lines: [line], before: [before], fault: [fault], better: [true], beats });
export const story = {
  id: "needless", title: "Omit needless words", after: "", ages: "Age 11 and up", grain: "line",
  about: "Take out the words that do no work, and a red balloon rises.",
  start: { set: { ...START }, look: "A red balloon with a small flag floats low over a green meadow, tied by one rope. Beside it are a hare with a map, a hedgehog in a scarf, and a duck." },
  pages: [
    { lines: ["Take out every word that does no work."], beats: [
      b(0, 3, {}, "Two bags of sand hold a red balloon down."),
      b(0, 7, {}, "Each bag stands for a word that does no work.")] },
    better("The balloon was red.", "The balloon was red in color.", "in color", [
      b(0, 3, { sand: 1 }, "Two words are gone, and so are two bags. The balloon rises.", "A red balloon with a flag floats above a meadow, tied by one rope. Two bags of sand lie on the grass.", "bright")]),
    { lines: ["Keep the details, and drop only the words that add nothing."], beats: [
      b(0, 2, { flag: 1 }, "The balloon keeps its flag. The flag stands for a detail, and it is worth keeping.", "", "pop")] },
    { lines: ["Usually, make the one who acts the subject of the sentence."], beats: [
      b(0, 5, { view: "hamper" }, "A full picnic hamper is in front. Somebody small is behind it.", "", "turn"),
      b(0, 10, {}, "The sentence shows the picnic first. The one who packed it comes last.")] },
    better("The hedgehog packed the picnic.", "The picnic was packed by the hedgehog.", "was packed by", [
      b(0, 1, { pack: 1 }, "Now the hedgehog is in front, and she packs the picnic.", "A hedgehog stands in front of a full picnic hamper and holds up an apple.", "bright")]),
    { lines: ["One exact word is usually better than \"not\" and another word."], beats: [
      b(0, 5, { view: "socks" }, "There are two pale wind socks. One hangs straight down, and one lifts a little.", "", "turn"),
      b(0, 10, {}, "The words tell what the wind was not. It may be light, or there may be none.")] },
    better("The wind was light.", "The wind was not strong.", "not strong", [
      b(0, 3, { sock: 1 }, "Now there is one, and it lifts a little.", "A striped wind sock on a pole lifts a little in a light wind.", "bright")]),
    better("The friends left early because the sky was clear.", "The friends left early because of the fact that the sky was clear.", "of the fact that", [
      b(0, 0, { view: "leave", sand: 0, flag: 0 }, "The hare and the hedgehog stand in the balloon. Six bags of sand hold it down.", "", "turn"),
      b(0, 5, { sand: 1 }, "Four words are gone, and four bags. The balloon rises with two bags left.", "A hare and a hedgehog rise in a red balloon into a clear sky. Two bags of sand hang from the basket.", "bright")]),
    { lines: ["Such words as \"who is\" can often go."], beats: [
      b(0, 6, { view: "below", sand: 0 }, "The duck waves from the grass below. Two bags still hang from the balloon.", "", "turn")] },
    better("The duck, an old friend, waved from below.", "The duck, who is an old friend, waved from below.", "who is", [
      b(0, 2, { sand: 1 }, "Two more words are gone, and two more bags. The balloon rises again.", "A duck on the grass waves to a red balloon that rises. No bags hang from it.", "bright")]),
    { lines: ["The end of a sentence is usually its strongest place."], beats: [
      b(0, 6, { view: "cloud" }, "A small rainbow is far off. Beside it, large, is a gray cloud.", "", "low"),
      b(0, 9, {}, "The sentence tells of the rainbow first, and it ends with the rain.")] },
    better("After the rain, the friends saw a rainbow.", "The friends saw a rainbow after the rain.", "a rainbow after the rain", [
      b(0, 0, { view: "rain" }, "Thin rain falls over far hills. No rainbow is there yet.", "", "low"),
      b(0, 2, { bow: 1 }), b(0, 5, { bow: 2 }),
      b(0, 7, { bow: 3 }, "Last of all comes the rainbow, and it is the largest thing there.", "The hare and the hedgehog look from their balloon at a wide rainbow over the hills.", "bright")]),
    { lines: ["The balloon sailed home, light and red."], beats: [
      b(0, 3, { view: "home" }, "The balloon comes down softly in the meadow.", "", "turn"),
      b(0, 6, { end: 1 }, "The duck is there, and she waves.", "At sunset the red balloon is back in the meadow with its flag. The duck waves to the hare and the hedgehog.", "bright")] },
  ],
  cover: { ...START, view: "leave", sand: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
