/* The sentence: a unit in which some lines are sentences mended (plans/stories-and-courses.md, C4).

   A mended line has the sentence as it stood, in `before`, and the words of it that are at fault, in `fault`. The picture first shows what that one says,
   with its fault, and changes as the right one is typed. One yard, one farmer, one goat, and one bird
   carry all of it, and they walk from scene to scene.

   The state, on the root:
     data-view    yard, rope, carts, wag, bed, sing, look
     data-rope    0, 1        a period parts the goat from its bell; a comma, and the goat has it
     data-carts   0 to 2      a comma and a broken thread; a semicolon and a hook; a period and two carts apart
     data-wag     0 to 2      the farmer has the tail; the goat has it; the goat eats
     data-bed     0 to 2      the goat wears the pajamas; the farmer wears them; the goat eats
     data-sing    0 to 2      the goat sings; the bird sings; the bird is on the goat
     data-look    0 to 2      the farmer looks to the left; to the right; the goat is on the roof behind him
     data-names   off         the check takes the names away

   Flat shapes, two or three tones to each thing, light from the top left. Dark is the same yard by
   moonlight. A part that moves turns about a joint, which its outer group puts in place. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--f-${n})`;
const LIGHT = { sky: "#BFE0DA", skyl: "#E4F1E2", sun: "#FFF4D2", cloud: "#F6FAF0", far: "#CFE3C6", hill: "#B5D09A", hilld: "#9DBD80", field: "#DDCB82", ground: "#E3C684", groundd: "#CBA964", leaf: "#7FA76B", leafd: "#5B8656", leafl: "#9CC084", trunk: "#A87A4E", trunkd: "#855C38", barn: "#C4533B", barnd: "#9E3D2B", barnl: "#D8705A", roof: "#6E5A5C", roofd: "#54444A", door: "#5E2C22", rail: "#F4E8D2", raild: "#D2BF9E",
  ink: "#26304E", paper: "#F7F3E8", white: "#FFFFFF", goat: "#FCF8EE", goatd: "#DDD2BE", goatdd: "#B7A88F", horn: "#C8A878", hoof: "#5B4A44", pink: "#E9A79B", skin: "#E0A57C", skind: "#BE7F58", hair: "#6B4630", shirt: "#E5AE3E", shirtd: "#C48C24", over: "#3F6FA0", overd: "#2F547D", overl: "#5C8ABA", boot: "#6B4630", hat: "#E9C878", hatd: "#C79F4C", band: "#C4533B", pj: "#A9C9E8", pjd: "#7DA3CC", rope: "#B58A50", roped: "#8D6636", bell: "#F2B632", belld: "#C98C1A", apple: "#D8432F", appled: "#AC2F20", applel: "#EE7A5E", core: "#FFF0CC", cart: "#B8804C", cartd: "#8D5D33", cartl: "#D09C66", iron: "#4B5168", bird: "#3E86AE", birdd: "#2C6788", birdl: "#F4C9A0", beak: "#F0A93A", red: "#D8432F", dawn: "#FFC7A6", dusk: "#F7A680" };
const DARK = { sky: "#24335E", skyl: "#324477", sun: "#F6E7BC", cloud: "#3E5088", far: "#2F4470", hill: "#2C4A68", hilld: "#26415C", field: "#3A5A66", ground: "#3B5963", groundd: "#2C4751", leaf: "#35695C", leafd: "#285048", leafl: "#478070", trunk: "#6F5A4C", trunkd: "#54433A", barn: "#7E3B36", barnd: "#602B2B", barnl: "#96504A", roof: "#3B3B55", roofd: "#2C2C43", door: "#331A20", rail: "#A9B2C8", raild: "#7C88A4",
  ink: "#EDEFF7", paper: "#1C2540", white: "#E6EDF6", goat: "#DCE0EA", goatd: "#AEB6C9", goatdd: "#838DA6", horn: "#A08C70", hoof: "#2C2A36", pink: "#C48A8A", skin: "#C08B6C", skind: "#97664C", hair: "#3E2C28", shirt: "#C2933C", shirtd: "#97702A", over: "#3A6391", overd: "#294A70", overl: "#5480AF", boot: "#3E2C28", hat: "#C5A866", hatd: "#97793D", band: "#A8483A", pj: "#8FAED0", pjd: "#6586B0", rope: "#C09A66", roped: "#8E6C40", bell: "#E8B040", belld: "#B07C1C", apple: "#D24C3A", appled: "#8E2C22", applel: "#E57A62", core: "#E6D9B4", cart: "#8E6644", cartd: "#64452C", cartl: "#A98058", iron: "#7F89A4", bird: "#4C95BE", birdd: "#33708F", birdl: "#D6A985", beak: "#E3A03A", red: "#FF7B62", dawn: "#7A5A8E", dusk: "#8A4668" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--f-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

/* ---------- The yard ---------- */
const GY = 540;
const TREE = `${p("trunkd", "M1040 540C1052 480 1050 420 1036 372H1090C1078 420 1082 480 1100 540Z")}${p("trunk", "M1040 540C1052 480 1050 420 1036 372H1068C1062 420 1062 480 1070 540Z")}${p("leafd", "M930 330C900 262 950 208 1000 210C1010 150 1100 134 1140 182C1204 180 1236 250 1206 300C1230 358 1168 408 1112 392C1070 424 1004 418 984 390C944 396 918 362 930 330Z")}${p("leaf", "M936 318C912 262 954 214 1004 218C1016 160 1096 146 1132 190C1186 190 1212 246 1186 288C1196 336 1146 372 1100 356C1062 384 1006 382 986 356C954 362 926 346 936 318Z")}${p("leafl", "M962 282C954 246 984 228 1012 236C1024 190 1078 176 1106 204C1078 204 1052 220 1042 250C1012 250 980 262 962 282Z", ' opacity=".8"')}`;
const APPLE = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${p("appled", "M0-13C10-20 20-12 18 0C16 14 6 20 0 16C-6 20-16 14-18 0C-20-12-10-20 0-13Z")}${p("apple", "M-1-12C8-18 15-11 13 0C11 11 4 16-1 13C-8 17-15 11-16 0C-17-10-9-17-1-12Z")}${p("applel", "M-11-6C-10-11-6-12-3-10C-7-8-9-4-9 0C-11-1-12-3-11-6Z")}${l("trunkd", 3, "M0-13C0-18 3-22 7-23")}`);
const BARN = `${rect("barn", 44, 330, 372, 214)}${rect("barnd", 356, 330, 60, 214)}${l("barnd", 3, list(9, (i) => `M${84 + i * 34} 338V540`), ' opacity=".55"')}${rect("rail", 112, 392, 156, 152, 4)}${rect("door", 122, 402, 136, 142)}${l("rail", 9, "M122 402L258 540M258 402L122 540")}${p("roofd", "M22 342L62 232H408L440 342Z")}${p("roof", "M22 332L62 226H400L430 332Z")}${l("roofd", 4, "M78 258H402M66 290H414", ' opacity=".6"')}`;
const POST = (x) => `${rect("raild", x, 432, 20, 78, 4)}${rect("rail", x, 432, 13, 78, 4)}`;
const FENCE = `${rect("raild", 436, 452, 330, 14, 3)}${rect("rail", 436, 452, 330, 9, 3)}${rect("raild", 436, 482, 330, 14, 3)}${rect("rail", 436, 482, 330, 9, 3)}${[470, 560, 650, 746].map(POST).join("")}${rect("raild", 900, 452, 460, 14, 3)}${rect("rail", 900, 452, 460, 9, 3)}${rect("raild", 900, 482, 460, 14, 3)}${rect("rail", 900, 482, 460, 9, 3)}${[890, 980, 1070, 1160, 1250].map(POST).join("")}`;
const GATE = joint(766, 0, "f-gate", `${rect("raild", 2, 446, 118, 11, 3)}${rect("rail", 2, 446, 118, 7, 3)}${rect("rail", 2, 468, 118, 8, 3)}${rect("raild", 2, 490, 118, 11, 3)}${rect("rail", 2, 490, 118, 7, 3)}${rect("rail", 2, 440, 11, 66, 3)}${rect("rail", 110, 440, 11, 66, 3)}${l("raild", 7, "M10 496L112 450")}`);
const YARD = `${p("sky", "M-1500-900H2700V600H-1500Z")}${p("skyl", "M-1500 300H2700V500H-1500Z", ' opacity=".6"')}${joint(690, 128, "f-sun", `${o("sun", 0, 0, 72, ' opacity=".35"')}${o("sun", 0, 0, 46)}`)}${p("cloud", "M470 150C474 128 500 122 514 134C526 108 566 110 574 136C596 130 612 146 606 162H474C464 162 464 152 470 150Z", ' opacity=".85"')}${p("cloud", "M842 218C846 202 866 198 876 208C886 190 914 192 920 210C936 206 948 218 944 230H846C838 230 838 220 842 218Z", ' opacity=".8"')}${p("far", "M-1500 420C-400 330 60 380 460 350C700 330 900 392 1160 350C1500 310 2100 360 2700 330V700H-1500Z")}${p("hill", "M-1500 460C-300 420 200 440 560 412C820 392 1040 440 1300 408C1700 370 2200 440 2700 400V700H-1500Z")}${p("hilld", "M-1500 480C-200 470 400 474 760 456C1060 442 1500 482 2700 450V700H-1500Z")}${p("field", "M-1500 506C-200 494 500 500 900 492C1300 486 1900 506 2700 494V700H-1500Z")}
${k("f-dawn", p("dawn", "M-1500-900H2700V560H-1500Z", ' opacity=".7"'))}${k("f-dusk", p("dusk", "M-1500-900H2700V560H-1500Z", ' opacity=".74"'))}
${g("translate(34 0)", BARN)}${GATE}${FENCE}${TREE}${k("f-fruit", [[972, 300], [1030, 262], [1076, 318], [1130, 262], [1160, 324], [1012, 350], [1098, 218]].map(([x, y]) => APPLE(x, y, 0.95)).join(""))}
${p("ground", "M-1500 522C-200 512 400 520 800 514C1200 510 1800 524 2700 514V1700H-1500Z")}${p("groundd", "M-1500 590C-300 574 300 600 700 588C1100 576 1700 600 2700 584V1700H-1500Z", ' opacity=".55"')}${l("leafd", 5, "M340 566l-6-16M348 566l1-20M356 566l8-14M906 578l-6-16M914 578l1-20M922 578l8-14M1180 562l-6-16M1188 562l1-20M1196 562l8-14M610 606l-6-14M618 606l1-18M626 606l8-12")}`;

/* ---------- The goat: its hooves at nought, its head to the left ---------- */
const LEG = (x, back) => `${rect(back ? "goatd" : "goat", x, -74, 19, 70, 6)}${back ? "" : rect("goatd", x + 13, -74, 6, 66, 3)}${rect("hoof", x - 1, -12, 21, 13, 3)}`;
const TAIL = `${p("goatd", "M-4 8C4-10 18-34 40-34C50-34 52-24 46-16C38-4 18 10 4 14Z")}${p("goat", "M-6 4C2-12 16-32 36-33C40-26 24-6 0 10Z")}`;
const HEAD = `${p("horn", "M-20-74C-28-104-8-124 18-118C2-110-4-94-2-74Z")}${p("goatdd", "M-20-74C-28-104-8-124 18-118C-8-116-16-96-10-74Z", ' opacity=".55"')}${p("goatd", "M-2-66C18-74 38-70 44-58C32-48 12-46 0-52Z")}${p("goat", "M22 18C-6 26-34 8-32-22L-36-60C-34-82-8-84 6-66C22-46 36-30 40-2Z")}${p("goat", "M-30-80C-8-88 14-74 12-50C10-30-8-22-28-22L-66-14C-84-12-92-26-84-38C-72-54-52-74-30-80Z")}${p("goatd", "M-28-22L-66-14C-84-12-92-26-84-38C-82-26-70-22-58-24L-20-34C-14-30-20-24-28-22Z")}${p("pink", "M-86-34C-84-40-78-42-74-38C-76-32-82-30-86-34Z")}${p("pink", "M4-62C18-68 32-66 38-58C28-52 14-50 6-54Z", ' opacity=".8"')}${p("goatd", "M-58-16C-58 0-50 12-40 16C-42 4-42-8-38-20Z")}${k("f-eye", `${o("ink0", -36, -54, 6)}${o("white", -38, -56, 2)}`)}${k("f-shut", l("ink0", 4, "M-44-54C-40-48-32-48-28-54"))}${k("f-mouth", `${p("door", "M-86-26C-74-22-62-22-50-26L-58 2C-68 6-76 2-78-6Z")}${p("pink", "M-74-6C-70-14-62-14-58-6C-62 0-70 0-74-6Z")}`)}`;
const BELL = `${p("belld", "M-14 12H12L16 36H-18Z")}${p("bell", "M-14 12H6L9 34H-18Z")}${rect("bell", -20, 32, 38, 7, 3)}${o("belld", -1, 42, 5)}`;
const COLLAR = `${l("red", 11, "M-22 0C-8 12 18 12 34-2")}${k("f-bell", BELL)}`;
const PJLINE = (d, w = 6) => l("pjd", w, d, ' opacity=".75"');
const PJGOAT = `${rect("pj", -62, -78, 26, 52, 6)}${rect("pj", 52, -78, 26, 52, 6)}${p("pj", "M-80-126C-40-152 50-152 92-132C106-120 104-90 96-74C62-54-40-52-82-68C-94-86-92-112-80-126Z")}${PJLINE("M-60-136V-60M-34-142V-56M-8-144V-54M18-145V-54M44-144V-56M70-140V-62")}${PJLINE("M-60-32H-38M54-32H76", 7)}${o("white", -72, -86, 5)}${o("white", -70, -108, 5)}`;
const CAP = `${p("pjd", "M-34 4C-30-26 22-30 32-2C58 4 72 26 66 48C50 20 30 14-34 4Z")}${p("pj", "M-34 2C-28-30 18-32 28-4C50 0 64 18 64 38C46 12 22 8-34 2Z")}${rect("white", -40, -4, 76, 14, 7)}${o("white", 66, 48, 12)}`;
/* The bird stands on nought, and looks to the right. */
const BIRD = `${l("trunkd", 4, "M-6-10V0M8-10V0M-6 0h9M8 0h9")}${p("birdd", "M-26-26L-66-8L-60-22L-30-44Z")}${p("bird", "M-32-34C-26-62 6-68 16-72C36-80 54-62 44-44C38-14 8-4-12-10C-26-14-34-22-32-34Z")}${p("birdl", "M44-46C40-18 10-6-8-12C10-18 24-32 26-50Z")}${p("birdd", "M-24-34C-10-46 8-42 14-32C2-18-16-16-30-22Z")}${o("ink0", 30, -58, 4.6)}${o("white", 31.5, -59.5, 1.6)}${k("f-shutb", p("beak", "M43-60L64-52L43-47Z"))}${k("f-openb", `${p("beak", "M41-62L66-68L45-52Z")}${p("beak", "M43-52L60-40L40-44Z")}`)}`;
const GOAT = `${el("groundd", 4, 0, 112, 10, ' opacity=".7"')}${LEG(-40, 1)}${LEG(76, 1)}${joint(94, -118, "f-tail", TAIL)}${LEG(-64)}${LEG(52)}${p("goat", "M-78-124C-40-148 50-148 88-130C104-118 100-86 92-72C58-54-40-52-78-66C-92-84-90-110-78-124Z")}${p("goatd", "M92-72C58-54-40-52-78-66C-84-74-87-84-87-92C-40-72 60-70 100-100C100-88 96-78 92-72Z")}${l("goatd", 5, "M-20-122C-14-114-14-106-20-98M24-118C30-110 30-102 24-94M58-122C64-114 64-106 58-98")}${k("f-pjg", PJGOAT)}${joint(-72, -112, "f-head", `${HEAD}${k("f-capg", g("translate(-8 -78) scale(.8) rotate(-8)", CAP))}`)}${g("translate(-76 -100)", COLLAR)}${k("f-bird", g("translate(30 -140)", BIRD))}`;

/* ---------- The farmer: his boots at nought, looking to the right ---------- */
const ARM = (a, b) => `${p(b, "M-15-6C-14-20 12-20 15-4L13 62H-13Z")}${p(a, "M-15-6C-14-18 4-20 6-6L5 62H-13Z")}${p("skin", "M-10 60H10L11 86C10 98-9 98-10 86Z")}${p("skind", "M4 60H10L11 86C10 94 6 96 2 96Z")}`;
const LOOKARM = (a, b) => `${p(b, "M-14-8C0-22 14-14 18-8L50-30C62-34 72-22 64-12L18 26C4 34-8 30-12 18Z")}${p(a, "M-14-8C-4-18 8-12 12-4L50-28C58-30 62-22 56-16L12 16C2 22-8 22-12 14Z")}${p(b, "M62-10C50-6 42-16 46-28L42-66L62-70L70-28C72-20 70-14 62-10Z")}${p(a, "M46-28L42-66L54-68L60-28C58-22 48-22 46-28Z")}${p("skin", "M42-64C34-72 22-74 14-74C10-82 20-88 34-86C52-86 62-80 62-68Z")}`;
const FACE = `${rect("skind", -16, -248, 28, 26, 6)}${p("skin", "M-32-290C-32-320 32-322 34-290C46-286 48-274 36-270C36-246 18-234 2-234C-18-234-32-250-32-270Z")}${p("skind", "M-32-270C-32-250-18-234 2-234C10-234 20-237 26-243C6-242-14-256-18-282H-32Z", ' opacity=".55"')}${p("skind", "M-24-280C-34-284-38-270-30-262C-24-260-20-266-20-272Z")}${p("hair", "M-34-300C-38-284-34-268-28-262C-26-272-24-280-18-290Z")}${p("hair", "M8-262C16-270 34-270 42-260C34-252 14-250 4-256Z")}${o("ink0", 20, -280, 4.6)}${l("hair", 5, "M12-292C17-296 24-296 29-292")}`;
const HAT = `${el("hatd", 0, -300, 62, 12)}${el("hat", 0, -303, 60, 9)}${p("hat", "M-34-302C-36-336-22-350-6-346C2-342 6-342 14-346C30-348 36-332 34-302Z")}${p("hatd", "M10-344C28-350 36-332 34-302H16C22-318 18-334 10-344Z", ' opacity=".7"')}${p("band", "M-35-314C-14-306 16-306 35-314V-302C14-296-14-296-35-302Z")}`;
const BODY = `${p("shirtd", "M-42-146C-46-198-42-230-18-236H20C44-230 48-198 44-146Z")}${p("shirt", "M-42-146C-46-198-42-230-18-236H6C22-230 26-198 24-146Z")}${p("overd", "M-43-158H45L41-14H6L2-104L-4-14H-40Z")}${p("over", "M-43-158H22L10-110L2-104L-4-14H-40Z")}${p("over", "M8-120L20-158H41L32-14H10Z")}${p("overd", "M-28-160V-204H30V-160Z")}${p("over", "M-28-160V-204H16V-160Z")}${l("overd", 8, "M-22-204L-26-234M24-204L22-234")}${o("bell", -21, -200, 4.6)}${o("bell", 23, -200, 4.6)}${rect("overl", -14, -192, 28, 20, 4)}${p("boot", "M-42-22H-2V-2C-2 2-6 2-8 2H-38C-42 2-44 0-44-4ZM6-22H40C44-14 60-14 60-2C60 2 56 2 54 2H10C6 2 6 0 6-4Z")}`;
const PJMAN = `${p("pjd", "M-42-146C-46-198-42-230-18-236H20C44-230 48-198 44-146Z")}${p("pj", "M-44-150C-46-198-42-230-18-236H20C42-230 46-198 43-140L36-14H8L2-104L-4-14H-38Z")}${PJLINE("M-30-228V-20M-14-234V-24M2-234V-112M18-234V-24M32-226V-110")}${l("pjd", 4, "M-44-138C-16-130 16-130 43-138")}${l("white", 5, "M8-236L2-226L-6-236")}${o("white", 4, -206, 4.6)}${o("white", 4, -182, 4.6)}${o("white", 4, -158, 4.6)}${p("band", "M-42-16H-2C-2 2-6 2-8 2H-38C-44 2-44-8-42-16ZM6-16H36C46-14 58-12 58-2C58 2 56 2 54 2H10C6 2 6-8 6-16Z")}`;
const OATS = g("translate(0 96) rotate(54)", `${p("shirtd", "M-22 1C-16-16-4-20 2-18C12-20 22-10 26 1Z")}${p("shirt", "M-22 1C-16-16-4-20 2-18C8-14 8-6 12 1Z")}${o("shirtd", -6, -8, 2.4)}${o("shirtd", 2, -4, 2.4)}${o("shirt", 15, -6, 2.4)}${p("skin", "M-24 0H24C32 0 32 8 24 9L-8 12C-18 12-26 8-24 0Z")}`);
const MAN = `${el("groundd", 4, 0, 74, 9, ' opacity=".7"')}${joint(-40, -132, "f-mtail", g("scale(-1.15 1.15)", TAIL))}${k("f-day", BODY)}${k("f-night", PJMAN)}${FACE}${k("f-day", HAT)}${k("f-night", g("translate(-2 -302) scale(-1 1)", CAP))}
${joint(4, -214, "f-arm", `${k("f-day", ARM("shirt", "shirtd"))}${k("f-night", ARM("pj", "pjd"))}${k("f-oats", OATS)}`)}${k("f-lookarm", g("translate(2 -210)", LOOKARM("shirt", "shirtd")))}`;

/* ---------- The marks, on a board ---------- */
const DOT = (c, x, y) => o(c, x, y, 12), TICK = (c, x, y) => p(c, `M${x - 12} ${y}C${x - 12} ${y - 16} ${x + 13} ${y - 16} ${x + 13} ${y + 2}C${x + 13} ${y + 20} ${x + 2} ${y + 32} ${x - 12} ${y + 36}C${x - 4} ${y + 26} ${x + 1} ${y + 20} ${x + 1} ${y + 12}C${x - 6} ${y + 13} ${x - 12} ${y + 8} ${x - 12} ${y}Z`);
const BOARD = k("f-board", `${rect("cartd", -8, 50, 16, 262, 3)}${rect("cart", -8, 50, 9, 262, 3)}${rect("cartd", -52, -64, 104, 124, 12)}${rect("paper", -44, -56, 88, 108, 7)}${k("f-dot", DOT("ink", 0, 10))}${k("f-tick", TICK("ink", 0, 4))}${k("f-semi", `${DOT("ink", 0, -26)}${TICK("ink", 0, 10)}`)}`);

/* ---------- The rope ---------- */
const ROPE = (d) => `${l("roped", 11, d)}${l("rope", 7, d)}`;
const ROPES = `${ROPE("M463 394C486 452 530 474 570 450")}${k("f-lost", g("translate(862 520) rotate(-76) scale(1.25)", BELL))}`;

/* ---------- The carts: wheels on nought ---------- */
const WHEEL = (x) => `${o("cartd", x, -28, 28)}${o("cartl", x, -28, 20)}${l("cartd", 5, `M${x - 20}-28H${x + 20}M${x}-48V-8M${x - 14}-42L${x + 14}-14M${x + 14}-42L${x - 14}-14`)}${o("iron", x, -28, 6)}`;
const CART = (load) => `${el("groundd", 0, 0, 92, 8, ' opacity=".7"')}${load}${p("cartd", "M-84-112H84L76-46H-76Z")}${p("cart", "M-84-112H84L82-92H-82ZM-81-86H81L79-68H-79Z")}${p("cartl", "M-84-112H84V-106H-84Z")}${rect("iron", -60, -52, 120, 8, 3)}${WHEEL(-48)}${WHEEL(48)}`;
const FULL = [[-58, -118], [-28, -120], [2, -118], [32, -120], [60, -118], [-44, -142], [-14, -144], [18, -142], [46, -142], [-28, -166], [4, -168], [30, -164], [2, -188]].map(([x, y]) => APPLE(x, y, 0.98)).join("");
const CORE = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${p("core", "M-9-14H9C3-6 3 6 9 14H-9C-3 6-3-6-9-14Z")}${p("apple", "M-13-13C-10-22 10-22 13-13C6-10-6-10-13-13ZM-12 13C-8 20 8 20 12 13C6 10-6 10-12 13Z")}${l("trunkd", 3, "M0-18V-26")}${el("trunkd", 0, 0, 1.8, 3.4)}`);
const EATEN = [[-54, -116, 20], [-24, -118, -30], [8, -116, 70], [38, -118, 10], [62, -116, -50], [-38, -140, 80], [-6, -142, 5], [26, -140, -40], [8, -164, 30]].map((a) => CORE(...a)).join("");
const CARTS = k("f-cartsv", `${g("translate(612 540)", CART(FULL))}
${joint(806, 540, "f-second", CART(EATEN))}
${k("f-c0", `${l("roped", 5, "M694 470C708 474 712 486 708 502M708 502l-7 11M708 502l2 13M708 502l9 9")}${l("roped", 5, "M762 470C748 476 746 488 750 500M750 500l-8 10M750 500l1 13M750 500l9 9")}`)}${k("f-c1", `${l("ink", 17, "M690 470H734")}${l("iron", 11, "M690 470H734")}${[690, 734].map((x) => `${o("ink", x, 470, 14)}${o("iron", x, 470, 11)}${o("paper", x, 470, 4.5)}`).join("")}`)}`);

/* ---------- Song ---------- */
const NOTE = (x, y, s = 1, two = 0) => g(`translate(${x} ${y}) scale(${s})`, two ? `${el("ink", -13, 18, 10, 7.5)}${el("ink", 21, 12, 10, 7.5)}${l("ink", 5, "M-5 17V-20M29 11V-26")}${l("ink", 9, "M-5-18L29-24")}` : `${el("ink", 0, 16, 10, 7.5)}${l("ink", 5, "M8 15V-22C14-14 24-12 22 2")}`);
const SONG = `${k("f-s0", `${NOTE(424, 184, 1.15, 1)}${NOTE(362, 146, 1.05)}${NOTE(452, 104, 1, 1)}`)}${k("f-s1", `${NOTE(806, 252, 1.15)}${NOTE(858, 196, 1.1, 1)}${NOTE(794, 140, 1)}${NOTE(880, 118, 0.95)}`)}`;
const WAGM = (x, y) => l("ink", 5, `M${x} ${y}q-10 12-6 28M${x - 18} ${y - 6}q-12 18-8 40`), WAGG = (x, y) => l("ink", 5, `M${x} ${y}q10 12 6 28M${x + 18} ${y - 6}q12 18 8 40`);
const ROOFGOAT = k("f-roof", g("translate(394 230) scale(-.56 .56)", GOAT.replace(/^<ellipse[^>]*>/, "").replace(/f-(tail|bell|head|eye|shut|mouth|bird|pjg|capg|shutb|openb)"/g, 'f-x$1"')));

const NAMES = k("f-names", "");
export const svg = `<svg class="f-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${YARD}${BOARD}${ROOFGOAT}${k("f-fbird", g("translate(560 434) scale(.72)", BIRD.replace(/f-(shutb|openb)"/g, 'f-x$1"')))}${CARTS}${k("f-man", MAN)}${k("f-goat", GOAT)}${k("f-ropev", ROPES)}${k("f-trace", `${l("roped", 9, "M414 462C450 476 492 478 536 474")}${l("rope", 5, "M414 462C450 476 492 478 536 474")}${o("iron", 536, 474, 6)}`)}${k("f-m0", WAGM(372, 366))}${k("f-m1", WAGG(890, 372))}${SONG}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".f-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, xs, cls, css) => `${S}[data-view="${view}"]${at(n, ...xs)} ${cls}{${css}}`;
/* Where each stands in each scene. */
const MANAT = { yard: "translate(480px,540px)", rope: "translate(392px,540px)", carts: "translate(1110px,540px) scaleX(-1)", wag: "translate(470px,540px)", bed: "translate(470px,540px)", sing: "translate(1110px,540px) scaleX(-1)", look: "translate(600px,540px)" };
const GOATAT = { yard: "translate(770px,540px)", rope: "translate(640px,540px) scale(.88)", carts: "translate(452px,540px) scale(.8)", wag: "translate(756px,540px)", bed: "translate(766px,540px)", sing: "translate(650px,560px) scale(1.42)", look: "translate(1000px,540px)" };
const HIDE = "opacity:0", SHOW = "opacity:1";
export const css = `${S}{${vars(LIGHT)};--f-ink0:#1E1B30}[data-theme="dark"] ${S}{${vars(DARK)};--f-ink0:#12101F}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .4s}
:is(.f-shut,.f-xshut,.f-mouth,.f-xmouth,.f-bird,.f-xbird,.f-pjg,.f-xpjg,.f-capg,.f-xcapg,.f-openb,.f-xopenb,.f-night,.f-mtail,.f-oats,.f-lookarm,.f-dawn,.f-dusk,.f-roof,.f-cartsv,.f-trace,.f-c1,.f-ropev,.f-m0,.f-m1,.f-s0,.f-s1,.f-board,.f-dot,.f-tick,.f-semi){opacity:0}
${Object.entries(MANAT).map(([n, t]) => on("view", [n], ".f-man", `transform:${t}`)).join("")}${Object.entries(GOATAT).map(([n, t]) => on("view", [n], ".f-goat", `transform:${t}`)).join("")}
${S} .f-xhead{transform:rotate(-14deg)}
${on("view", ["rope"], ":is(.f-ropev,.f-board)", SHOW)}${on("view", ["rope"], ".f-arm", "transform:rotate(-46deg)")}${on("view", ["rope"], ".f-board", "transform:translate(796px,214px)")}${inv("rope", "rope", [0], ".f-dot", SHOW)}${inv("rope", "rope", [1], ".f-tick", SHOW)}${inv("rope", "rope", [0], ".f-bell", HIDE)}${on("rope", [1], ".f-lost", "opacity:0;transform:translate(-300px,-50px)")}
${on("view", ["carts"], ":is(.f-cartsv,.f-trace,.f-board)", SHOW)}${on("view", ["rope", "carts", "wag", "bed", "sing", "look"], ".f-fbird", HIDE)}${on("view", ["carts"], ".f-board", "transform:translate(712px,214px)")}${inv("carts", "carts", [0], ".f-tick", SHOW)}${inv("carts", "carts", [1], ".f-semi", SHOW)}${inv("carts", "carts", [2], ".f-dot", SHOW)}${on("carts", [0], ".f-second", "transform:translateX(44px) rotate(3deg)")}${on("carts", [2], ".f-second", "transform:translateX(44px)")}${on("carts", [1], ".f-c1", SHOW)}${on("carts", [1, 2], ".f-c0", HIDE)}
${on("view", ["wag", "bed"], ".f-arm", "transform:rotate(-54deg)")}${on("view", ["wag", "bed"], ".f-oats", SHOW)}
${inv("wag", "wag", [0], ":is(.f-mtail,.f-m0)", SHOW)}${inv("wag", "wag", [0], ".f-tail", HIDE)}${inv("wag", "wag", [1, 2], ".f-m1", SHOW)}${inv("wag", "wag", [2], ".f-goat", "transform:translate(722px,540px)")}${inv("wag", "wag", [2], ".f-head", "transform:rotate(-3deg)")}${inv("wag", "wag", [2], ".f-m1", "opacity:1;transform:translateX(-34px)")}
${on("view", ["bed"], ".f-dawn", SHOW)}${on("view", ["bed"], ".f-sun", "transform:translate(60px,220px)")}${inv("bed", "bed", [0], ":is(.f-pjg,.f-capg)", SHOW)}${inv("bed", "bed", [1, 2], ".f-night", SHOW)}${inv("bed", "bed", [1, 2], ".f-day", HIDE)}${inv("bed", "bed", [2], ".f-goat", "transform:translate(722px,540px)")}${inv("bed", "bed", [2], ".f-head", "transform:rotate(-3deg)")}
${on("view", ["sing"], ".f-bird", SHOW)}${on("view", ["sing"], ".f-sun", HIDE)}${inv("sing", "sing", [0], ".f-head", "transform:rotate(16deg)")}${inv("sing", "sing", [0], ":is(.f-shut,.f-mouth,.f-s0)", SHOW)}${inv("sing", "sing", [0], ".f-eye", HIDE)}${inv("sing", "sing", [1, 2], ":is(.f-openb,.f-s1)", SHOW)}${inv("sing", "sing", [1, 2], ".f-shutb", HIDE)}
${on("view", ["look"], ":is(.f-dusk,.f-lookarm)", SHOW)}${on("view", ["look"], ":is(.f-arm,.f-goat)", HIDE)}${on("view", ["look"], ".f-gate", "transform:scaleX(.3)")}${on("view", ["look"], ".f-sun", "transform:translate(150px,232px)")}${inv("look", "look", [0], ".f-man", "transform:translate(600px,540px) scaleX(-1)")}${inv("look", "look", [1, 2], ".f-man", "transform:translate(600px,540px)")}${inv("look", "look", [2], ".f-roof", SHOW)}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .f-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "yard", rope: 0, carts: 0, wag: 0, bed: 0, sing: 0, look: 0 };
export const story = {
  id: "sentence", title: "The sentence", after: "", ages: "Age 11 and up", grain: "line",
  about: "Mend five sentences, and watch the pictures come right.",
  start: { set: { ...START }, look: "A farmyard: a red barn, a fence with a gate, and an apple tree. A farmer in a straw hat stands by a white goat, and a blue bird sits on the fence between them." },
  pages: [
    { lines: ["Finish the whole sentence before you put down a period."], beats: [
      b(0, 3, { view: "rope" }, "The farmer holds a goat by a rope. Beyond the goat a board shows a period, and beyond the board a bell lies on the ground.", "", "turn")] },
    { lines: ["The farmer had a goat, a white one with a bell."], before: ["The farmer had a goat. A white one with a bell."], fault: ["goat. A"], beats: [
      b(0, 4, { rope: 1 }, "The period turns into a comma, and the goat has its bell.", "", "pop", 2),
      b(0, 10, {}, "The bell is with the goat, and the words about it are in its sentence.", "The farmer holds a white goat with a bell by a rope. A board beside the goat shows a comma.", "bright")] },
    { lines: ["Two whole sentences usually need more than a comma to join them."], beats: [
      b(0, 2, { view: "carts" }, "The goat pulls a cart full of apples. A second cart, full of cores, has rolled off, since only a thread held it, and the thread broke. On the board over the gap is a comma.", "", "turn")] },
    { lines: ["The goat loved apples; it had eaten every one under the tree."], before: ["The goat loved apples, it had eaten every one under the tree."], fault: ["apples, it"], beats: [
      b(0, 3, { carts: 1 }, "The comma turns into a semicolon, and an iron hook joins the two carts.", "", "pop", 2),
      b(0, 11, {}, "Each cart is whole, and the goat pulls them both.", "The goat pulls two carts, one full of apples and one full of cores. An iron hook joins them, and the board over it shows a semicolon.", "bright")] },
    { lines: ["Two sentences may also stand apart, each with its own period."], beats: [
      b(0, 5, { carts: 2 }, "The board shows a period now. The hook is gone, and the two carts stand apart.", "Two carts stand apart, one full of apples and one full of cores. The board between them shows a period.", "low")] },
    { lines: ["An opening phrase that describes something must describe the subject."], beats: [
      b(0, 2, { view: "wag" }, "The farmer holds out oats. He has a white tail, and it wags. The goat has none.", "", "turn")] },
    { lines: ["Wagging a white tail, the goat ate from the farmer's hand."], before: ["Wagging a white tail, the farmer fed the goat."], fault: ["the farmer"], beats: [
      b(0, 5, { wag: 1 }, "Now the goat has the tail, and the farmer has none.", "", "pop", 2),
      b(0, 10, { wag: 2 }, "The goat eats the oats and wags its tail.", "The goat eats oats from the farmer's hand and wags its white tail.", "bright")] },
    { lines: ["Words that belong together should stand as close as they can."], beats: [
      b(0, 3, { view: "bed" }, "It is early. The farmer holds out oats, and the goat stands there in striped pajamas and a nightcap.", "", "turn")] },
    { lines: ["In striped pajamas, the farmer fed the goat."], before: ["The farmer fed the goat in striped pajamas."], fault: ["in striped pajamas"], beats: [
      b(0, 4, { bed: 1 }, "Now the farmer wears the pajamas and the nightcap.", "", "pop", 2),
      b(0, 7, { bed: 2 }, "The goat eats the oats from the farmer's hand.", "Early in the morning a farmer in striped pajamas and a nightcap feeds a goat from his hand.", "bright")] },
    { lines: ["The bird that sang all day sat on the goat."], before: ["The bird sat on the goat that sang all day."], fault: ["that sang all day"], beats: [
      b(0, 0, { view: "sing" }, "The goat sings with its mouth wide open. The bird on its back is silent.", "", "turn"),
      b(0, 5, { sing: 1 }, "Now the bird sings, and the goat has shut its mouth.", "", "pop", 2),
      b(0, 9, { sing: 2 }, "The goat stands still.", "A blue bird sings on the back of a white goat, which stands still.", "bright")] },
    { lines: ["A few words may stand alone when they need special force."], beats: [
      b(0, 5, { view: "look" }, "Evening. The gate is open. The farmer shades his eyes with a hand and looks to the left.", "", "turn")] },
    { lines: ["The farmer looked all around the yard. No goat."], beats: [
      b(0, 4, { look: 1 }, "He turns, and looks to the right.", "", "low"),
      b(0, 8, { look: 2 }, "Behind him, on the roof of the barn, stands the goat.", "Evening in the yard. The farmer shades his eyes and looks toward the open gate. Behind him the goat stands on the roof of the barn.", "bright")] },
  ],
  cover: { ...START, view: "sing", sing: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
