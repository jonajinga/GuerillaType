/* Forces: the second unit of Physics (plans/stories-and-courses.md).

   A big brown bear, a bear cub, and a wooden cart. An arrow stands for a force. It starts on the thing that
   the force acts on; its length is how strong the force is, and its point is the way. So balanced forces
   are two arrows on one thing, and the two of a pair are on two things.

   The state, on the root:
     data-view    cart, race, twice, pair, apple, scale, moon, ride, tube
     data-pull    rest, push, pull, even, less, slow     what is done to the cart
     data-gone    0, 1       the carts at the line; after a push of one length of time
     data-pair    0, 1, 2    her push on him; and his on her; they have rolled apart
     data-earth   0, 1       the apple's pull on the Earth
     data-sixth   0, 1       his weight on the Earth and on the Moon, as arrows
     data-tube    0 to 3     air, at the top; air, falling; no air, at the top; no air, falling
     data-names   off        the check takes the names away

   Nobody wins or loses, nobody falls, and nothing breaks. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--v-${n})`;
const LIGHT = { sky: "#CDE6EE", skyl: "#F3EFD9", cloud: "#FFFFFF", sun: "#FFE39A", hill: "#D9B768", hilld: "#BF9449", grass: "#B9BE62", grassd: "#98A148", grassl: "#D2D47E", leaf: "#E08A35", leafd: "#BD6524", leafl: "#F0B04F", trunk: "#7E573A", trunkd: "#5F3F29", ink: "#26304E", paper: "#FFFDF6",
  fur: "#8A5A3B", furd: "#68412A", furl: "#A97650", muz: "#E6C7A0", muzd: "#CBA577", vest: "#3F78B5", vestd: "#2B5789", cub: "#A9713F", cubd: "#85542B", cubl: "#C68E58", hat: "#F2C23C", hatd: "#C99520", rib: "#D8453A", wood: "#C08A52", woodd: "#8F6035", woodl: "#DDB07A", wheel: "#5A4636", wheell: "#8E735B", rope: "#A98554", push: "#7A3FA8", pushl: "#FFFFFF", metal: "#9BA6B5", metald: "#6D788A", metall: "#C6CED8", glass: "#E8F4F6", glassd: "#7FA9B5", air: "#5E93A5", moon: "#C9CCD6", moond: "#A4A8B6", space: "#1D2342", star: "#FFFFFF", earth: "#4A90CC", land: "#64B25C", apple: "#D8453A", appled: "#A83229", feather: "#5FA3D0", featherd: "#3F7BA5" };
const DARK = { sky: "#232E58", skyl: "#3B416E", cloud: "#42568F", sun: "#F6E7BC", hill: "#5C5642", hilld: "#4A4536", grass: "#4E6245", grassd: "#3C4E37", grassl: "#637A55", leaf: "#B56B2C", leafd: "#8C4D20", leafl: "#CC8B40", trunk: "#5F4530", trunkd: "#463222", ink: "#EEF1F8", paper: "#1B2442",
  fur: "#7F5539", furd: "#5B3A26", furl: "#9C704D", muz: "#D6B791", muzd: "#B08F66", vest: "#4A82BE", vestd: "#325C8B", cub: "#A06D40", cubd: "#77502C", cubl: "#BA8857", hat: "#E3B338", hatd: "#B2841C", rib: "#D2463B", wood: "#A5774A", woodd: "#765030", woodl: "#C1976A", wheel: "#3E3128", wheell: "#7A634F", rope: "#B8976A", push: "#D7B4F5", pushl: "#241B3E", metal: "#8792A6", metald: "#5D687C", metall: "#B4BECC", glass: "#33456E", glassd: "#8FB8C6", air: "#9CCBDB", moon: "#8D92A6", moond: "#6E738A", space: "#0F1429", star: "#E9EEF6", earth: "#3F7FB6", land: "#569B52", apple: "#C8453A", appled: "#932D25", feather: "#7DB6DC", featherd: "#4F88B2" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--v-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const GY = 548;

/* A force: a dot on the thing, and an arrow from it, n long. */
const F = (n) => { const a = Math.max(6, n - 24); return `${l("pushl", 21, `M0 0H${Math.max(2, n - 26)}`)}${p("pushl", `M${a - 5}-25L${n + 9} 0L${a - 5} 25Z`)}${rect("push", 0, -6.5, a + 4, 13, 6)}${p("push", `M${a}-18L${n} 0L${a} 18Z`)}${o("pushl", 0, 0, 13)}${o("push", 0, 0, 9)}`; };
const small = (n) => `${l("pushl", 15, `M0 0H${n - 14}`)}${p("pushl", `M${n - 17}-17L${n + 6} 0L${n - 17} 17Z`)}${rect("push", 0, -4.5, n - 10, 9, 4)}${p("push", `M${n - 13}-11L${n} 0L${n - 13} 11Z`)}${o("pushl", 0, 0, n < 30 ? 8 : 11)}${o("push", 0, 0, n < 30 ? 5.5 : 8)}`;
const force = (c, x, y, a, n) => k(`v-f ${c}`, g(`translate(${x} ${y}) rotate(${a})`, n < 50 ? small(n) : F(n)));

/* ---------- The meadow ---------- */
const TREE = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${p("trunkd", "M-16 4L-10-110H14L22 4Z")}${p("trunk", "M-16 4L-10-110H6L10 4Z")}${o("leafd", 6, -170, 72)}${o("leafd", -48, -136, 46)}${o("leafd", 56, -134, 46)}${o("leaf", -2, -178, 66)}${o("leaf", -52, -142, 42)}${o("leaf", 48, -142, 40)}${o("leafl", -22, -198, 30)}${o("leafl", -60, -152, 18)}`);
const LAND = `${p("sky", "M-1500-900H2700V460H-1500Z")}${p("skyl", "M-1500 220H2700V460H-1500Z", ' opacity=".75"')}${o("sun", 1120, 100, 58, ' opacity=".4"')}${o("sun", 1120, 100, 38)}${p("cloud", "M150 128C156 104 184 100 198 112C212 86 254 90 262 116C284 110 300 126 294 142H156C144 142 144 132 150 128Z", ' opacity=".9"')}${p("cloud", "M760 92C764 74 786 70 798 80C810 60 842 64 848 84C866 80 878 92 874 104H764C754 104 754 96 760 92Z", ' opacity=".85"')}
${p("hill", "M-1500 390C-500 280 100 370 420 330S900 270 1240 330S2200 300 2700 350V540H-1500Z")}${p("hilld", "M-1500 430C-200 370 280 420 680 384S1500 380 2700 410V540H-1500Z")}${p("grass", "M-1500 470C-300 446 300 466 700 452S1800 460 2700 468V1700H-1500Z")}${p("grassl", "M-1500 470C-300 446 300 466 700 452S1800 460 2700 468V480C1800 472 1100 464 700 464S-300 458-1500 482Z", ' opacity=".8"')}${l("grassd", 4, list(22, (i) => { const x = -300 + i * 86, y = 590 + ((i * 53) % 60); return `M${x} ${y}l-6-13M${x + 6} ${y}v-15M${x + 12} ${y}l6-13`; }))}${list(14, (i) => el(i % 2 ? "leaf" : "leafl", -40 + ((i * 197) % 1330), 500 + ((i * 67) % 110), 8, 4, ` transform="rotate(${(i * 47) % 90} ${-40 + ((i * 197) % 1330)} ${500 + ((i * 67) % 110)})"`))}`;
const TREES = k("v-trees", `${TREE(80, 480, 0.94)}${TREE(1190, 476, 0.86)}${TREE(228, 470, 0.5)}${TREE(1030, 468, 0.46)}`);

/* ---------- The bears: their feet at nought ---------- */
const HEAD = (a, b, c, hat) => `${o(b, -32, -32, 16)}${o(b, 32, -32, 16)}${o(a, -33, -33, 13)}${o(a, 31, -33, 13)}${o("muzd", -33, -32, 7)}${o("muzd", 33, -32, 7)}${p(b, "M-44-4C-46-46 46-46 44-4C44 28 20 40 0 40S-44 28-44-4Z")}${p(a, "M-44-4C-46-44 32-46 34-6C34 22 14 36-6 38C-28 36-44 24-44-4Z")}${el("muz", 0, 16, 24, 18)}${p("nose", "M-10 6C-10-2 10-2 10 6C10 13 4 16 0 16S-10 13-10 6Z")}${l("nose", 3, "M0 16V21M-9 24C-5 29 5 29 9 24")}${o("white", -17, -7, 6.4)}${o("white", 17, -7, 6.4)}${o("ink0", -16, -6, 3.8)}${o("ink0", 18, -6, 3.8)}${hat || ""}`;
const HAT = `${p("hatd", "M-32-36C-34-68 34-68 32-36Z")}${p("hat", "M-32-36C-34-66 20-68 20-38Z")}${p("rib", "M-33-40C-12-30 12-30 33-40V-32C12-22-12-22-33-32Z")}${p("hatd", "M-52-34C-24-18 24-18 52-34C46-14-46-14-52-34Z")}${p("hat", "M-52-35C-24-21 20-21 40-30C30-18-40-16-52-35Z")}`;
const ARM = (a, b) => `${p(b, "M-14-4C-14-18 14-18 14-4L11 66C10 82-10 82-11 66Z")}${p(a, "M-14-4C-14-18 5-18 5-4L2 64C0 78-10 76-11 66Z")}`;
const BODY = (a, b, belly) => `${p(b, "M-44-14C-60-80-46-138-26-148H26C46-138 60-80 44-14C26 0-26 0-44-14Z")}${p(a, "M-44-14C-60-80-46-138-26-148H12C32-136 40-80 24-10C4-2-28-2-44-14Z")}${belly}`;
const VEST = `${p("vestd", "M-46-124C-26-150 26-150 46-124C56-92 56-62 49-36C28-24-28-24-49-36C-56-62-56-92-46-124Z")}${p("vest", "M-46-124C-26-150 8-150 20-142C36-110 38-60 28-30C4-24-32-28-49-36C-56-62-56-92-46-124Z")}${p("muz", "M-13-144L0-112L13-144Z")}${[-94, -70, -48].map((y) => o("hat", 0, y, 4)).join("")}`;
const FEET = (b) => `${el(b, -24, -6, 24, 11)}${el(b, 24, -6, 24, 11)}`;
const SHADE = `${el("grassd", 0, 0, 58, 8, ' opacity=".7"')}`;
/* ax, bx: the turn of each arm, or a class for one that moves. */
const BEAR = (al, ar, feet = true) => `${feet ? FEET("furd") : ""}${BODY("fur", "furd", VEST)}${g("translate(-44 -124)", al(ARM("fur", "furd")))}${g("translate(44 -124)", ar(ARM("fur", "furd")))}${g("translate(0 -178)", HEAD("fur", "furd", "furl"))}`;
const CUB = (al, ar, feet = true, rib = "") => `${feet ? FEET("cubd") : ""}${BODY("cub", "cubd", `${el("muz", -4, -66, 26, 40, ' opacity=".8"')}`)}${g("translate(-44 -124)", al(ARM("cub", "cubd")))}${g("translate(44 -124)", ar(ARM("cub", "cubd")))}${g("translate(0 -178)", `${rib}${HEAD("cub", "cubd", "cubl", HAT)}`)}`;
const turn = (d) => (s) => g(`rotate(${d})`, s), cls = (c) => (s) => k(c, s);

/* ---------- The cart: its wheels on the ground, its middle at nought ---------- */
const WHEEL = (x, r) => `${o("wheel", x, -r, r)}${o("wheell", x, -r, r - 6)}${o("wheel", x, -r, r - 10)}${l("wheell", 4, `M${x - r + 9} ${-r}H${x + r - 9}M${x} ${-2 * r + 9}V-9`)}${o("hat", x, -r, 4.5)}`;
const CART = `${el("grassd", 0, 2, 104, 9, ' opacity=".7"')}${p("woodd", "M-96-92H96L86-34H-86Z")}${p("wood", "M-96-92H80L71-34H-86Z")}${l("woodd", 4, "M-92-73H90M-89-53H88M-46-90V-36M4-90V-36M50-90V-36", ' opacity=".6"')}${rect("woodd", -102, -100, 204, 13, 6)}${rect("woodl", -102, -100, 188, 9, 4)}${WHEEL(-56, 23)}${WHEEL(56, 23)}`;
const ROPE = (x1, x2, y) => `${l("rope", 8, `M${x1} ${y}H${x2}`)}${l("woodd", 2, list(Math.floor((x2 - x1) / 16), (i) => `M${x1 + 6 + i * 16} ${y + 3}l6-6`), ' opacity=".5"')}`;
const PULLS = k("v-cartv", `${k("v-rl", ROPE(472, 630, 474))}${k("v-rr", ROPE(630, 808, 474))}${k("v-trail", [550, 571, 587, 598].map((x) => `${o("paper", x, 588, 5)}${o("push", x, 588, 3.8)}`).join(""))}${k("v-cart", `${g(`translate(630 ${GY})`, CART)}${force("v-f1", 648, 480, 0, 80)}${force("v-f2", 612, 480, 180, 120)}${force("v-f3", 612, 480, 180, 100)}${force("v-f4", 648, 480, 0, 100)}${force("v-f5", 612, 480, 180, 40)}${force("v-f6", 648, 480, 0, 40)}`)}`);

/* ---------- The carts at a line ---------- */
const LANES = (ys) => `${rect("grass", -1500, 206, 4200, 1000)}${l("star", 6, "M396 214V612", ' stroke-dasharray="3 13"')}${ys.map((y) => l("grassd", 4, `M330 ${y + 2}H1120`, ' opacity=".55"')).join("")}`;
const small3 = (y, i, n) => k(`v-go v-go${i}`, `${g(`translate(458 ${y}) scale(.58)`, CART)}${force("", 458, y - 40, 0, n)}`);
const RACE = k("v-racev", `${LANES([318, 454, 590])}${small3(318, 1, 50)}${small3(454, 2, 100)}${small3(590, 3, 150)}`);
const TWICE = k("v-twicev", `${LANES([362, 556])}${k("v-go v-tw1", `${g("translate(466 362) scale(.66)", CART)}${force("", 466, 316, 0, 100)}`)}${k("v-go v-tw2", `${ROPE(530, 580, 520)}${g("translate(466 556) scale(.66)", CART)}${g("translate(626 556) scale(.66)", CART)}${force("", 466, 510, 0, 100)}`)}`);

/* ---------- The trolleys ---------- */
const TROLLEY = `${el("grassd", 0, 2, 74, 8, ' opacity=".7"')}${rect("woodd", -70, -40, 140, 18, 7)}${rect("woodl", -70, -40, 128, 12, 6)}${WHEEL(-42, 13)}${WHEEL(42, 13)}`;
const SIT = (b, x) => `${el(b, x, -46, 34, 15)}${el(b, x + (x > 0 ? 26 : -26), -52, 13, 17)}`;
const PAIR = k("v-pairv", `${k("v-pb", g(`translate(512 ${GY})`, `${g("translate(0 -30) scale(1.06)", BEAR(turn(16), cls("v-pba"), false))}${SIT("furd", 24)}${TROLLEY}${force("v-pf v-pf1", -10, -108, 180, 100)}`))}${k("v-pc", g(`translate(704 ${GY})`, `${g("translate(0 -32) scale(.74)", CUB(cls("v-pca"), turn(-16), false))}${SIT("cubd", -18)}${TROLLEY}${force("v-pf v-pf2", 8, -88, 0, 100)}`))}`);

/* ---------- The apple, and the scale ---------- */
const APPLE = (s) => g(`scale(${s})`, `${o("appled", 2, 0, 22)}${o("apple", -1, -1, 20)}${l("trunkd", 4, "M0-18C0-26 4-30 8-32")}${p("grassd", "M4-24C12-36 24-34 28-28C20-20 10-20 4-24Z")}`);
const APPLEV = k("v-applev", `${g("translate(470 574) scale(1.9)", `${TREE(0, 0, 1)}`)}${l("trunkd", 13, "M500 372C560 350 620 336 700 330")}${o("leaf", 690, 320, 34)}${o("leafl", 676, 308, 18)}${o("leafd", 730, 330, 24)}${l("grassl", 4, "M700 366V392M722 372V396M678 372V396", ' opacity=".9"')}${g("translate(700 430)", APPLE(1.5))}${force("", 700, 430, 90, 60)}${force("v-ea", 700, 612, -90, 60)}`);
const DIAL = (c, y) => `${o("metald", 0, y, 47)}${o("paper", 0, y, 40)}${list(7, (i) => { const a = ((180 + i * 30) * Math.PI) / 180; return l("ink", 3, `M${r1(30 * Math.cos(a))} ${r1(y + 30 * Math.sin(a))}L${r1(36 * Math.cos(a))} ${r1(y + 36 * Math.sin(a))}`); })}${g(`translate(0 ${y})`, k(c, l("rib", 5, "M8 0H-26")))}${o("ink", 0, y, 5)}`;
const SCALE = (c) => `${rect("metald", -84, -30, 168, 30, 8)}${rect("metal", -84, -30, 156, 24, 8)}${rect("metall", -76, -40, 152, 12, 6)}${rect("metald", 96, -150, 12, 150, 4)}${rect("metald", 78, -12, 32, 12, 4)}${g("translate(102 0)", DIAL(c, -166))}`;
const SCALEV = k("v-scalev", g(`translate(600 ${GY + 22}) scale(1.24)`, `${el("grassd", 10, 2, 120, 9, ' opacity=".7"')}${SCALE("v-n180")}${g("translate(0 -40)", BEAR(turn(12), turn(-12)))}${force("", -20, -100, 90, 135)}${force("", 36, -48, -90, 135)}`));

/* ---------- The Earth and the Moon ---------- */
const HELM = `${o("glassd", 0, -8, 62, ' opacity=".14"')}<circle cx="0" cy="-8" r="62" fill="none" stroke="${v("metall")}" stroke-width="7"/>${l("star", 6, "M-42-30C-36-44-26-52-14-56", ' opacity=".9"')}${rect("metal", -40, 44, 80, 14, 7)}`;
const SPACEBEAR = `${BEAR(turn(12), turn(-12))}${g("translate(0 -178)", HELM)}`;
const CRATER = (x, y, a) => `${el("moond", x, y, a, a * 0.3)}${el("moon", x + 3, y + 3, a * 0.8, a * 0.2)}`;
const MOONV = k("v-moonv", `${rect("space", 630, -900, 2100, 2600)}${list(24, (i) => o("star", 650 + ((i * 131) % 600), 20 + ((i * 83) % 400), 1.6 + (i % 3) * 0.7))}${o("earth", 880, 92, 40)}${p("land", "M856 74C866 58 890 60 892 74C884 88 868 84 862 94C852 92 850 82 856 74ZM892 98C904 94 912 100 908 112C898 122 886 118 886 108Z")}${p("moond", "M630 460C860 440 1300 450 2700 460V1700H630Z")}${p("moon", "M630 472C860 452 1300 462 2700 472V1700H630Z")}${CRATER(700, 600, 34)}${CRATER(900, 520, 26)}${CRATER(1040, 590, 50)}${CRATER(1180, 510, 30)}${rect("paper", 626, -900, 8, 2600)}
${[[452, "v-n180", 168], [768, "v-n30", 28]].map(([x, c, n]) => `${g(`translate(${x} ${GY + 16})`, `${SCALE(`${c} v-needle`)}${g("translate(0 -40)", SPACEBEAR)}`)}${force("v-wt", x, GY - 104, 90, n)}`).join("")}`);

/* ---------- The ride ---------- */
const STREAM = `${p("rib", "M-26-42C-56-50-70-34-96-44C-122-54-138-38-160-46L-156-36C-138-28-120-42-96-32C-70-22-54-38-24-30Z")}`;
const RIDE = k("v-ridev", `${l("star", 6, "M330 420H410M322 470H380M340 520H400", ' opacity=".8"')}${g(`translate(660 ${GY}) scale(1.4)`, `${g("translate(6 -56) scale(.8)", CUB(turn(20), turn(-20), false, STREAM))}${CART}`)}${force("", 660, 386, 180, 40)}`);

/* ---------- The tube ---------- */
const HAMMER = `${rect("woodd", -5, -22, 11, 62, 4)}${rect("wood", -5, -22, 7, 62, 3)}${rect("metald", -24, -40, 50, 24, 5)}${rect("metal", -24, -40, 46, 18, 5)}`;
const FEATHER = `${p("featherd", "M4 38C-24 20-22-18 10-42C30-14 26 16 4 38Z")}${p("feather", "M4 38C-24 20-22-18 10-42C16-20 12 10 4 38Z")}${l("paper", 3, "M0 46C2 20 4-8 9-34M2 10L-9 2M3-4L-7-12M3 16L15 6M5 0L17-10")}`;
const TOP = 106, U = 1.12, FALL = [0, 20, 80, 180, 320], thing = (x, d, s) => g(`translate(${x} ${r1(TOP + d * U)})`, s);
const TUBE = k("v-tubev", `${rect("metald", 520, 574, 220, 26, 8)}${rect("metal", 520, 574, 204, 18, 8)}${rect("glass", 542, 44, 176, 536, 26, ' opacity=".85"')}${k("v-airy", list(26, (i) => o("air", 562 + ((i * 61) % 138), 74 + ((i * 97) % 480), 3.2, ' opacity=".6"')))}
${k("v-ghost", FALL.slice(0, 4).map((d) => `${thing(590, d, HAMMER)}${thing(670, d, FEATHER)}`).join(""))}${k("v-ham", thing(590, 0, HAMMER))}${k("v-fea", thing(670, 0, FEATHER))}
<rect x="542" y="44" width="176" height="536" rx="26" fill="none" stroke="${v("glassd")}" stroke-width="6"/>${l("star", 7, "M560 84V500", ' opacity=".55"')}${k("v-pump", `${l("metald", 12, "M724 586H770C790 586 790 566 790 556")}${rect("metald", 764, 500, 56, 62, 10)}${rect("metal", 764, 500, 48, 54, 10)}${l("metald", 7, "M790 500V474M772 474H808")}`)}`);

export const svg = `<svg class="v-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${LAND}${TREES}${RACE}${TWICE}${k("v-bear", `${SHADE}${BEAR(cls("v-bl"), cls("v-br"))}`)}${k("v-cub", `${SHADE}${CUB(cls("v-cl"), cls("v-cr"))}`)}${PULLS}${PAIR}${APPLEV}${SCALEV}${MOONV}${RIDE}${TUBE}${k("v-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".v-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const inv = (view, n, xs, c, css) => `${S}[data-view="${view}"]${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1) => `transform:translate(${x}px,${y}px)${s === 1 ? "" : ` scale(${s})`}`;
const rot = (d) => `transform:rotate(${d}deg)`;
export const css = `${S}{${vars(LIGHT)};--v-ink0:#1E1B30;--v-nose:#33201A;--v-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)};--v-ink0:#12101F;--v-nose:#1B110D;--v-white:#F1F3F8}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1.1s cubic-bezier(.3,.6,.4,1),opacity .4s}
:is(.v-cartv,.v-rl,.v-rr,.v-trail,.v-cart .v-f,.v-racev,.v-twicev,.v-pairv,.v-pf2,.v-applev,.v-ea,.v-scalev,.v-moonv,.v-wt,.v-ridev,.v-tubev,.v-ghost,.v-pump,.v-bear,.v-cub){opacity:0}
${S} .v-bl{${rot(12)}}${S} .v-br{${rot(-12)}}${S} .v-cl{${rot(12)}}${S} .v-cr{${rot(-12)}}
${on("view", ["cart"], ":is(.v-cartv,.v-bear,.v-cub)", SHOW)}
${on("pull", ["rest"], ".v-bear", to(440, GY))}${on("pull", ["push"], ".v-bear", to(458, GY))}${on("pull", ["push"], ".v-br", rot(-78))}${on("pull", ["push"], ".v-bl", rot(-58))}${inv("cart", "pull", ["pull", "even", "less", "slow"], ".v-bear", to(382, GY))}${on("pull", ["pull", "even", "less", "slow"], ":is(.v-br,.v-bl)", rot(-48))}
${inv("cart", "pull", ["rest", "push", "pull", "even", "less", "slow"], ".v-cub", to(884, GY, 0.74))}${on("pull", ["even", "less", "slow"], ":is(.v-cl,.v-cr)", rot(66))}
${on("pull", ["push"], ".v-f1", SHOW)}${on("pull", ["pull"], ":is(.v-f2,.v-rl)", SHOW)}${on("pull", ["even"], ":is(.v-f3,.v-f4,.v-rl,.v-rr)", SHOW)}${on("pull", ["less"], ":is(.v-f5,.v-f4,.v-rl,.v-rr)", SHOW)}${on("pull", ["slow"], ":is(.v-f3,.v-f6,.v-rl,.v-rr,.v-trail)", SHOW)}
${on("pull", ["less"], ".v-cart", "transform:translateX(16px)")}${on("pull", ["slow"], ".v-cart", "transform:translateX(64px)")}
${on("view", ["race"], ".v-racev", SHOW)}${on("view", ["twice"], ".v-twicev", SHOW)}${on("view", ["race", "twice", "moon", "tube"], ".v-trees", HIDE)}
${[["go1", 90], ["go2", 180], ["go3", 270], ["tw1", 256], ["tw2", 128]].map(([c, x]) => on("gone", [1], `.v-${c}`, `transform:translateX(${x}px)`)).join("")}${on("gone", [0], ".v-go", "transform:none")}
${on("view", ["pair"], ".v-pairv", SHOW)}${S} .v-pba{${rot(-78)}}${S} .v-pca{${rot(118)}}${on("pair", [1], ".v-pf2", SHOW)}${on("pair", [2], ":is(.v-pf1,.v-pf2)", HIDE)}${on("pair", [2], ".v-pb", "transform:translateX(-56px)")}${on("pair", [2], ".v-pc", "transform:translateX(168px)")}${on("pair", [2], ".v-pba", rot(-40))}${on("pair", [2], ".v-pca", rot(46))}
${on("view", ["apple"], ".v-applev", SHOW)}${on("earth", [1], ".v-ea", SHOW)}${on("view", ["scale"], ".v-scalev", SHOW)}
${S} .v-n180{${rot(180)}}${on("view", ["moon"], ".v-moonv", SHOW)}${S} .v-n30{${rot(30)}}${on("sixth", [1], ".v-wt", SHOW)}
${on("view", ["ride"], ".v-ridev", SHOW)}
${on("view", ["tube"], ":is(.v-tubev,.v-bear,.v-cub)", SHOW)}${inv("tube", "pull", ["slow"], ".v-bear", to(420, 604, 1.06))}${inv("tube", "pull", ["slow"], ".v-cub", to(866, 608, 0.8))}${on("view", ["tube"], ".v-bl", rot(12))}${on("view", ["tube"], ".v-br", rot(-12))}${on("view", ["tube"], ".v-cl", rot(12))}${on("view", ["tube"], ".v-cr", rot(-12))}
${on("tube", [1, 3], ".v-ham", `transform:translateY(${r1(320 * U)}px)`)}${on("tube", [1], ".v-fea", `transform:translateY(${r1(50 * U)}px)`)}${on("tube", [3], ".v-fea", `transform:translateY(${r1(320 * U)}px)`)}${on("tube", [2, 3], ".v-airy", HIDE)}${on("tube", [2, 3], ".v-pump", SHOW)}${on("tube", [3], ".v-ghost", "opacity:.36")}
${S}:is(${at("box", "cover")},${at("names", "off")}) .v-names{opacity:0}
${S}[data-box="narrow"] .v-trees{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "cart", pull: "rest", gone: 0, pair: 0, earth: 0, sixth: 0, tube: 0 };
export const story = {
  id: "forces", title: "Forces", after: "", ages: "Age 11 and up", grain: "line",
  about: "A bear and a cub pull a cart, and arrows show who pulls how hard.",
  start: { set: { ...START }, look: "A meadow in autumn. A big brown bear in a blue vest and a bear cub in a yellow hat stand beside a wooden cart with four wheels." },
  pages: [
    { lines: ["A force has a strength and a direction, so an arrow can show it."], beats: [
      b(0, 7, { pull: "push" }, "The bear pushes the cart. An arrow that starts on the cart points right, the way he pushes.", "", "pop"),
      b(0, 13, { pull: "pull" }, "Now he pulls it by a rope, and harder. The arrow is longer, and it points left.", "", "pop", 3)] },
    { lines: ["Balanced forces on a thing cancel, so its motion stays as it is."], beats: [
      b(0, 5, { pull: "even" }, "The cub pulls the cart one way by a rope. The bear pulls just as hard the other way, and no harder.", "", "turn"),
      b(0, 12, {}, "The two arrows on the cart are the same length. The cart stood still before, and it stands still now.")] },
    { lines: ["Unbalanced forces change how a thing moves: it speeds up, slows down, or turns."], beats: [
      b(0, 9, { pull: "less" }, "The bear pulls less now. The cub's arrow is the longer one, and the cart has started toward her.", "", "pop"),
      b(0, 11, { pull: "slow" }, "The cart still rolls toward the cub, but now the bear pulls harder than she does. The marks show its place at equal times: they come closer together, so the cart is slowing down.", "", "low")] },
    { lines: ["A harder push makes the same cart speed up more quickly."], beats: [
      b(0, 2, { view: "race" }, "Three carts that are alike stand at one line. The arrows show three pushes: the second is twice the first, and the third is three times the first.", "", "turn"),
      b(0, 10, { gone: 1 }, "Each has been pushed for the same time. The longer its arrow, the farther the cart has gone.", "", "bright")] },
    { lines: ["Give twice the mass the same push, and its acceleration is half as great."], beats: [
      b(0, 3, { view: "twice", gone: 0 }, "One cart stands alone. Two more just like it are tied together, so they have twice the mass.", "", "turn"),
      b(0, 13, { gone: 1 }, "Each was pushed just as hard for the same time. The two together have gone half as far.", "", "bright")] },
    { lines: ["Forces come in pairs: when you push a thing, it pushes back just as hard."], beats: [
      b(0, 8, { view: "pair" }, "The bear and the cub sit on two low trolleys, paw to paw. The cub pushes, and an arrow on the bear shows her push.", "", "turn"),
      b(0, 14, { pair: 1 }, "The bear pushes back on her just as hard. The arrow on the cub is as long as the arrow on the bear, and it points the other way.", "", "pop")] },
    { lines: ["The two forces of a pair act on different things, so they cannot cancel."], beats: [
      b(0, 9, {}, "One arrow is on the bear, and the other is on the cub. When they both pulled the cart, the two arrows were on one thing, the cart."),
      b(0, 13, { pair: 2 }, "They have rolled apart, and the push is over. The cub has less mass, so she has gone farther.", "", "bright")] },
    { lines: ["Gravity pulls without touching, and your weight is its pull on you."], beats: [
      b(0, 1, { view: "apple" }, "An apple falls from a branch. An arrow on it points down, for the Earth's pull.", "", "turn"),
      b(0, 3, { earth: 1 }, "The apple pulls the Earth just as hard. But the Earth has so much mass that nobody could ever see it move.", "", "pop"),
      b(0, 11, { view: "scale" }, "The bear stands on a scale. The arrow down is his weight. The scale pushes up on him just as hard, so he stays still.", "", "turn")] },
    { lines: ["On the Moon you weigh a sixth as much, but your mass is the same."], beats: [
      b(0, 2, { view: "moon" }, "The Earth is on the left, and the Moon is on the right. The bear stands on the same scale in both, in the same round helmet.", "", "turn"),
      b(0, 8, { sixth: 1 }, "On the Moon the arrow of his weight is a sixth as long, and the needle of the scale has moved a sixth as far.", "", "bright"),
      b(0, 14, {}, "There is as much bear on the Moon as on the Earth, so his mass is the same.")] },
    { lines: ["Air pushes against whatever moves through it: this force is called drag."], beats: [
      b(0, 11, { view: "ride" }, "The cub rolls along in the cart, and the ribbon of her hat streams out behind her. An arrow on her points against the way she goes.", "", "turn")] },
    { lines: ["In air, drag slows a falling feather far more than a falling hammer."], beats: [
      b(0, 6, { view: "tube", pull: "slow" }, "A tall glass tube is full of air. A hammer and a feather have been let go at the top, at the same moment.", "", "turn"),
      b(0, 12, { tube: 1 }, "The hammer is nearly at the bottom. The feather is still near the top.", "", "low")] },
    { lines: ["With no air in the way, a feather and a hammer fall side by side."], beats: [
      b(0, 5, { tube: 2 }, "A pump has taken all the air out of the tube.", "", "pop"),
      b(0, 14, { tube: 3 }, "Pale figures show them at equal times as they fall. The two are always at the same height, and the gaps grow, because both are speeding up.", "In a tall glass tube with no air in it a feather and a hammer fall side by side. Pale figures above them are farther and farther apart. The bear and the cub watch.", "bright")] },
  ],
  cover: { ...START, pull: "even" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
