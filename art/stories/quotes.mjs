/* Quotation marks: a unit in which some lines are sentences mended (plans/stories-and-courses.md, C4).

   A mouse puts on a play in a park on a summer evening. An elephant has the other part, and three birds
   watch. A speech balloon stands for the marks: its edge is where the spoken words begin and end. What
   is spoken of is drawn inside it, with no letters.

   The state, on the root:
     data-view    stage, late, here, glad, sing, tip, inside, bow
     data-late    0, 1        an elephant who runs beside a clock, with no edge; in a balloon
     data-here    0, 1        a gap between the elephant and her balloon; a comma in it
     data-glad    0, 1        a glad elephant in the mouse's balloon; the mouse is glad, and has none
     data-sing    0, 1        the birds speak of a mouse who sings; the mouse speaks of birds who sing
     data-tip     0, 1        a balloon that comes from nobody; none
     data-bow     0, 1        the actors stand; they bow
     data-names   off         the check takes the names away

   Nobody scolds the elephant for being late, and nobody laughs at anybody. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--i-${n})`;
const LIGHT = { sky: "#F7D9B4", skyh: "#C9DCE8", sun: "#FFF1C9", far: "#B7CFA8", farr: "#9BBB8E", lawn: "#8DB56E", lawnd: "#739B57", tree: "#5F8F5A", treed: "#477244", treel: "#7DAA70", trunk: "#8A6244", trunkd: "#6B4A32", ink: "#26304E", paper: "#FFFDF6", white: "#FFFFFF",
  cur: "#C2483C", curd: "#952F28", curl: "#D9695B", boardw: "#C79362", boardd: "#A07146", boardl: "#DDB081", beam: "#7C5238", beamd: "#5E3C28", back: "#F3E2C2", backd: "#E2CBA0", gold: "#F2B736", goldd: "#C98C1C", bulb: "#FFE08A",
  el: "#9C93B8", eld: "#7A7199", ell: "#BAB2D0", eli: "#E5B6C0", tusk: "#FFF6E2", bow: "#E0607E", bowd: "#B8435F", mo: "#A79C93", mod: "#847970", mol: "#C4BAB1", moi: "#EBB9B4", belly: "#EFE6DA", vest: "#2F7F86", vestd: "#1F5D63", nose: "#3A2620", b1: "#3E86AE", b1d: "#2B6585", b2: "#E08A2E", b2d: "#B5681A", b3: "#C8478A", b3d: "#99306A", beak: "#F0A93A", bb: "#FBE3BE", red: "#D8442F" };
const DARK = { sky: "#4B3D6B", skyh: "#25305C", sun: "#F6E7BC", far: "#2F4A58", farr: "#28404C", lawn: "#2F5548", lawnd: "#254439", tree: "#2F5C4C", treed: "#23463A", treel: "#417360", trunk: "#584434", trunkd: "#423226", ink: "#EDEFF7", paper: "#1C2540", white: "#E9EEF6",
  cur: "#9E3A36", curd: "#762827", curl: "#B9534A", boardw: "#7A5B42", boardd: "#5D4431", boardl: "#957252", beam: "#4E372A", beamd: "#38271D", back: "#59507A", backd: "#4A4268", gold: "#E3AB38", goldd: "#B07C1C", bulb: "#FFE08A",
  el: "#9A91B9", eld: "#736A94", ell: "#B8B0D2", eli: "#CB98A5", tusk: "#E9E2D4", bow: "#D65A78", bowd: "#A53C57", mo: "#A79D96", mod: "#7E746D", mol: "#C3BAB3", moi: "#CF9E9A", belly: "#D9D0C6", vest: "#3B8E95", vestd: "#28686E", nose: "#1F1512", b1: "#4C95BE", b1d: "#336F90", b2: "#D98630", b2d: "#A9641D", b3: "#CC5A97", b3d: "#983C6D", beak: "#E3A03A", bb: "#DCC3A0", red: "#FF7B62" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--i-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, c, s) => g(`translate(${x} ${y})`, k(c, s));
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const FY = 512;

/* ---------- The park and the stage ---------- */
const FOLDS = (x, w, n, d) => `${p("cur", `M${x} 40H${x + w}V500H${x}Z`)}${list(n, (i) => p("curd", `M${x + (i + 0.62) * (w / n)} 40C${x + (i + 0.5) * (w / n)} 200 ${x + (i + 0.8) * (w / n)} 340 ${x + (i + 0.62) * (w / n)} 500H${x + (i + 1) * (w / n)}V40Z`))}${list(n, (i) => l("curl", 5, `M${x + (i + 0.22) * (w / n)} 60C${x + (i + 0.12) * (w / n)} 200 ${x + (i + 0.34) * (w / n)} 340 ${x + (i + 0.22) * (w / n)} 486`, ' opacity=".7"'))}${rect("goldd", x, 484, w, 16)}${rect("gold", x, 484, w, 9)}`;
const PARK = `${p("sky", "M-1500-900H2700V700H-1500Z")}${p("skyh", "M-1500-900H2700V150C1500 220 0 210-1500 150Z", ' opacity=".8"')}${o("sun", 118, 246, 62, ' opacity=".45"')}${o("sun", 118, 246, 40)}${p("far", "M-1500 380C-400 300 200 350 640 340S1700 300 2700 360V640H-1500Z")}${p("farr", "M-1500 420C-200 360 300 400 800 390S2000 380 2700 400V640H-1500Z")}${p("lawn", "M-1500 470H2700V1700H-1500Z")}
${p("trunkd", "M44 520C56 470 54 420 42 380H104C92 420 94 470 110 520Z")}${p("trunk", "M44 520C56 470 54 420 42 380H78C74 420 74 470 82 520Z")}${p("treed", "M-60 330C-80 260-20 210 30 224C50 170 140 176 154 234C206 244 214 320 170 344C150 392 70 396 46 372C0 392-54 370-60 330Z")}${p("tree", "M-52 322C-66 264-12 220 32 234C52 186 130 190 142 240C186 252 190 310 154 330C130 368 70 368 48 348C6 366-44 352-52 322Z")}${p("treel", "M-24 296C-26 262 4 244 32 252C44 224 84 218 104 236C80 238 62 250 56 270C30 268-4 276-24 296Z", ' opacity=".8"')}
${rect("beamd", 1146, 150, 16, 400, 4)}${rect("beam", 1146, 150, 9, 400, 4)}${rect("beamd", 1122, 142, 64, 12, 4)}${p("bulb", "M1132 100H1176L1168 142H1140Z")}${o("bulb", 1154, 120, 58, ' opacity=".25"')}${p("beamd", "M1126 100H1182L1154 78Z")}`;
const BULBS = `${l("ink", 3, "M300 62C420 118 520 118 630 74C740 118 840 118 960 62", ' opacity=".5"')}${[[352, 84], [414, 101], [478, 109], [546, 102], [600, 85], [660, 85], [716, 102], [782, 109], [846, 101], [908, 84]].map(([x, y]) => `${o("bulb", x, y + 11, 17, ' opacity=".3"')}${o("bulb", x, y + 11, 8)}${rect("goldd", x - 4, y, 8, 6, 2)}`).join("")}`;
const STAGE = `${rect("back", 300, 40, 660, 462)}${p("backd", "M300 380C420 330 520 370 640 350S860 330 960 372V502H300Z")}${p("back", "M640 200C700 190 720 240 700 268C740 262 760 300 736 322H560C528 318 530 278 562 276C556 236 594 212 640 200Z", ' opacity=".55"')}${FOLDS(236, 100, 4)}${FOLDS(926, 100, 4)}
${rect("beamd", 214, 20, 834, 38, 6)}${rect("beam", 214, 20, 834, 28, 6)}${p("cur", `M236 48H1026V62${list(10, (i) => `q-39.5 44-79 0`)}Z`)}${l("gold", 6, `M1026 62${list(10, () => "q-39.5 44-79 0")}`)}${BULBS}
${p("boardl", "M214 494H1048L1092 534H170Z")}${l("boardd", 3, list(11, (i) => `M${276 + i * 71} 494L${236 + i * 79} 534`), ' opacity=".5"')}${rect("boardd", 170, 534, 922, 62, 4)}${rect("boardw", 170, 534, 922, 54, 4)}${l("boardd", 4, list(12, (i) => `M${246 + i * 72} 538V586`), ' opacity=".6"')}${p("lawnd", "M-1500 592C-200 582 400 600 900 590S2000 584 2700 592V1700H-1500Z")}`;

/* ---------- The mouse: her feet at nought ---------- */
const MARM = `${p("mod", "M-9-2C-9-12 9-12 9-2L7 44C7 56-7 56-7 44Z")}${p("mo", "M-9-2C-9-12 2-12 2-2L0 44C0 54-7 54-7 44Z")}`;
const MFACE = `${p("mod", "M-42 0C-44-46 44-46 42 0C40 26 18 40 0 42C-18 40-40 26-42 0Z")}${p("mo", "M-42 0C-44-44 32-44 32 0C30 24 12 38-4 42C-20 40-40 26-42 0Z")}${p("belly", "M-24 20C-18 6 18 6 24 20C22 36 8 41 0 42C-8 41-22 36-24 20Z")}${el("bow", 0, 14, 8, 6)}${l("mod", 2.4, "M-18 22L-46 16M-18 28L-44 32M18 22L46 16M18 28L44 32", ' opacity=".8"')}`;
const FACE = (e, m, s = 1) => `${k("i-calm", `${o("ink0", -e, m, 5.2 * s)}${o("ink0", e, m, 5.2 * s)}${o("white", -e - 1.7 * s, m - 2 * s, 1.8 * s)}${o("white", e - 1.7 * s, m - 2 * s, 1.8 * s)}`)}${k("i-merry", l("ink0", 4.4 * s, `M${-e - 8 * s} ${m + 2}Q${-e} ${m - 9 * s} ${-e + 8 * s} ${m + 2}M${e - 8 * s} ${m + 2}Q${e} ${m - 9 * s} ${e + 8 * s} ${m + 2}`))}`;
const MOUSE = `${el("boardd", 0, 0, 50, 7, ' opacity=".6"')}${l("moi", 7, "M26-10C64-2 84-26 74-48C68-60 80-72 92-66")}${el("mod", -17, -5, 18, 8)}${el("mod", 17, -5, 18, 8)}${p("mod", "M-32-8C-42-50-32-88-18-96H18C32-88 42-50 32-8C18 0-18 0-32-8Z")}${p("mo", "M-32-8C-42-50-32-88-18-96H8C20-84 28-44 18-4C4 0-20 0-32-8Z")}${p("belly", "M-14-10C-20-44-14-74-6-90H6C14-74 20-44 14-10C6-4-6-4-14-10Z")}${p("vest", "M-30-90L-10-94C-14-66-16-44-14-28L-36-30C-38-54-36-76-30-90Z")}${p("vestd", "M30-90L10-94C14-66 16-44 14-28L36-30C38-54 36-76 30-90Z")}${o("gold", -14, -48, 3)}${o("gold", -13, -64, 3)}
${joint(-28, -80, "i-mla", MARM)}${joint(28, -80, "i-mra", MARM)}${g("translate(0 -128)", `${o("mod", -40, -36, 29)}${o("mo", -42, -38, 26)}${o("moi", -41, -36, 17)}${o("mod", 40, -36, 29)}${o("moi", 40, -35, 17)}${MFACE}${FACE(17, -4)}${k("i-msing", `${p("nose", "M-9 26C-9 20 9 20 9 26C9 38-9 38-9 26Z")}${p("bow", "M-5 32C-3 27 3 27 5 32C3 36-3 36-5 32Z")}`)}${k("i-msmile", l("nose", 3.2, "M0 20V26M-9 27C-5 33-1 31 0 27C1 31 5 33 9 27"))}`)}`;

/* ---------- The elephant: her feet at nought ---------- */
const EARM = `${p("eld", "M-22-4C-22-24 22-24 22-4L19 74C18 98-18 98-19 74Z")}${p("el", "M-22-4C-22-22 8-24 9-4L7 74C6 92-17 92-19 74Z")}`;
const ELE = `${el("boardd", 0, 0, 104, 11, ' opacity=".6"')}${k("i-flat", `${rect("eld", -72, -50, 60, 50, 20)}${rect("eld", 12, -50, 60, 50, 20)}${rect("el", -72, -50, 48, 48, 20)}${rect("el", 12, -50, 48, 48, 20)}${[-56, -42, -28, 28, 42, 56].map((x) => el("ell", x, -5, 5, 4)).join("")}`)}${k("i-toes", `${p("eld", "M-62-60H-22L-28-8C-30 2-52 2-54-8ZM22-60H62L54-8C52 2 30 2 28-8Z")}${p("el", "M-62-60H-32L-38-8C-40 0-52 0-54-8ZM22-60H50L44-8C42 0 30 0 28-8Z")}`)}
${p("eld", "M-82-46C-108-116-80-200 0-204C80-200 108-116 82-46C48-28-48-28-82-46Z")}${p("el", "M-82-46C-108-116-80-200 0-204C42-198 70-150 62-90C56-50 24-34-14-33C-46-34-68-38-82-46Z")}${p("ell", "M-46-56C-58-110-38-164 0-170C38-164 58-110 46-56C26-46-26-46-46-56Z", ' opacity=".55"')}
${joint(-78, -168, "i-ela", EARM)}${joint(78, -168, "i-era", g("scale(-1 1)", EARM))}
${g("translate(0 -252)", `${p("eld", "M-46-34C-92-86-152-50-142 14C-136 62-84 70-50 34Z")}${p("eli", "M-54-24C-88-62-128-36-122 12C-118 46-84 52-58 26Z")}${p("eld", "M46-34C92-86 152-50 142 14C136 62 84 70 50 34Z")}${p("eli", "M54-24C88-62 128-36 122 12C118 46 84 52 58 26Z", ' opacity=".85"')}${p("eld", "M-66-6C-68-68 68-68 66-6C66 38 34 56 0 56S-66 38-66-6Z")}${p("el", "M-66-6C-68-66 52-68 52-6C50 36 22 54-8 56C-40 54-66 38-66-6Z")}${p("tusk", "M-30 34C-34 50-30 58-20 62C-22 52-20 44-18 38ZM30 34C34 50 30 58 20 62C22 52 20 44 18 38Z")}${p("eld", "M-20 6C-20-8 20-8 20 6C22 44 18 74 34 86C44 92 52 84 50 74L62 78C66 100 42 112 22 100C-6 84-20 50-20 6Z")}${p("el", "M-20 6C-20-8 12-8 12 6C12 48 10 78 28 92C-4 82-20 50-20 6Z")}${l("eld", 3, "M-15 26C-6 30 4 30 11 26M-11 44C-4 48 6 48 13 44M-3 62C4 65 11 64 17 60", ' opacity=".8"')}${FACE(34, -10, 1.25)}${el("eli", -44, 14, 11, 7, ' opacity=".7"')}${el("eli", 44, 14, 11, 7, ' opacity=".7"')}
${p("bowd", "M0-58C18-86 50-88 48-66C48-48 18-46 0-58Z")}${p("bow", "M0-58C-18-86-50-88-48-66C-48-48-18-46 0-58Z")}${o("bowd", 0, -60, 9)}`)}`;

/* ---------- The birds: they sit on nought ---------- */
const BIRD = (a) => `${l("trunkd", 4, "M-5-8V2M7-8V2")}${p(`${a}d`, "M-22-24L-56-8L-50-20L-26-40Z")}${p(a, "M-28-30C-22-56 6-60 14-64C32-70 48-54 38-38C34-12 8-4-10-10C-22-12-30-20-28-30Z")}${p("bb", "M38-40C36-16 10-6-6-12C10-16 20-28 22-44Z")}${p(`${a}d`, "M-20-30C-8-40 8-36 12-28C2-16-14-14-26-20Z")}${o("ink0", 26, -52, 4)}${o("white", 27.3, -53.3, 1.4)}${k("i-bshut", p("beak", "M37-53L56-46L37-42Z"))}${k("i-bopen", `${p("beak", "M35-55L58-61L39-47Z")}${p("beak", "M37-46L53-36L34-39Z")}`)}`;
const BIRDS = k("i-birds", [["b1", 0, 0], ["b2", 78, 6], ["b3", 154, 2]].map(([c, x, y]) => g(`translate(${x} ${y})`, BIRD(c))).join(""));
const PERCH = k("i-perch", `${rect("trunkd", -520, 0, 728, 14, 7)}${rect("trunk", -520, 0, 728, 8, 4)}${p("tree", "M-58-4C-78-22-62-38-44-26C-42-10-50-2-58-4Z")}${p("treel", "M190 2C196-20 218-20 214-2C208 8 196 8 190 2Z")}`);

/* ---------- Balloons, notes, and small things ---------- */
const BALLOON = (x, y, w, h, tx, ty, inner = "", from = 0) => { const bx = x + from, by = ty > y ? y + h / 2 : y - h / 2, s = ty > y ? 1 : -1; return `${p("ink", `M${bx - 26} ${by - 6 * s}L${tx} ${ty}L${bx + 26} ${by - 6 * s}Z`)}${rect("ink", x - w / 2, y - h / 2, w, h, 44)}${rect("paper", x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 38)}${p("paper", `M${bx - 17} ${by - 10 * s}L${tx + (bx - tx) * 0.1} ${ty - (ty - by) * 0.13}L${bx + 17} ${by - 10 * s}Z`)}${inner}`; };
const NOTE = (x, y, s = 1, two = 0) => g(`translate(${x} ${y}) scale(${s})`, two ? `${el("ink", -13, 18, 10, 7.5)}${el("ink", 21, 12, 10, 7.5)}${l("ink", 5, "M-5 17V-20M29 11V-26")}${l("ink", 9, "M-5-18L29-24")}` : `${el("ink", 0, 16, 10, 7.5)}${l("ink", 5, "M8 15V-22C14-14 24-12 22 2")}`);
const STAR = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, p("gold", "M0-16C2-5 5-2 16 0C5 2 2 5 0 16C-2 5-5 2-16 0C-5-2-2-5 0-16Z"));
const CLOCK = (x, y) => `${o("ink", x, y, 34)}${o("paper", x, y, 28)}${l("ink", 5, `M${x} ${y}V${y - 18}M${x} ${y}L${x + 13} ${y + 7}`)}${o("red", x, y, 4)}`;
const COMMA = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${o("ink", 0, 0, 31)}${o("paper", 0, 0, 26)}${g("translate(0 -8)", p("red", "M-12 0C-12-16 13-16 13 2C13 20 2 32-12 36C-4 26 1 20 1 12C-6 13-12 8-12 0Z"))}`);
/* An actor made small, for a balloon; `set` turns a face or an arm by a class of its own. */
const small = (what, x, y, s, faces = "calm") => g(`translate(${x} ${y}) scale(${s})`, what.replace(/^<ellipse[^>]*>/, "").replace(/class="i-(calm|merry|msing|msmile|bshut|bopen|flat|toes|ela|era|mla|mra)"/g, (_, c) => `class="i-z${c}${faces.split(" ").includes(c) ? " i-zon" : ""}"`));
const RUNNER = `${g("translate(600 236) rotate(-9)", small(ELE, 0, 0, 0.36, "calm flat"))}${CLOCK(716, 158)}${l("ink", 5, "M676 214H704M682 232H714M676 250H700", ' opacity=".8"')}`;
const LATE = k("i-latev", `${k("i-l1", BALLOON(634, 172, 262, 178, 486, 320, "", -62))}${RUNNER}`);
const HERE = k("i-herev", `${BALLOON(508, 156, 230, 172, 622, 268, `${el("red", 508, 220, 62, 13)}${el("paper", 508, 219, 50, 8)}${small(ELE, 508, 222, 0.29, "calm flat")}${l("red", 7, "M508 84V112M496 102L508 115L520 102")}`, 66)}${k("i-h1", COMMA(662, 282, 0.95))}`);
const GLAD = k("i-gladv", BALLOON(640, 150, 240, 176, 520, 292, `${small(ELE, 640, 226, 0.36, "merry flat")}${STAR(560, 110, 1.1)}${STAR(722, 120, 1.3)}${STAR(716, 200, 0.9)}`, -58));
const JOY = k("i-joy", `${STAR(388, 300, 1.7)}${STAR(562, 290, 2)}${STAR(576, 400, 1.3)}${STAR(372, 400, 1.2)}`);
const SINGB = k("i-singb", BALLOON(690, 168, 260, 186, 562, 268, `${small(MOUSE, 660, 240, 0.72, "merry msing")}${NOTE(746, 140, 1, 1)}${NOTE(768, 196, 0.95)}`, -84));
const SMALLBIRDS = (x, y, s, n) => `${g(`translate(${x} ${y}) scale(${s})`, n.map(([c, dx]) => g(`translate(${dx} 0)`, BIRD(c).replace(/i-bshut/g, "i-zbshut").replace(/i-bopen/g, "i-zbopen i-zon"))).join(""))}`;
const SINGM = k("i-singm", `${BALLOON(560, 210, 172, 128, 716, 322, SMALLBIRDS(534, 250, 0.82, [["b1", 0], ["b2", 66]]), 36)}${BALLOON(828, 176, 172, 128, 776, 312, `${NOTE(790, 178, 1.25, 1)}${NOTE(858, 172, 1.2)}`, -34)}`);
const EMPTY = k("i-emptyv", BALLOON(826, 164, 200, 124, 884, 276, "", 26));
const TOY = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${rect("back", -70, -84, 140, 90)}${p("cur", "M-86-92H-44C-40-60-48-20-60 6H-86Z")}${p("curd", "M86-92H44C40-60 48-20 60 6H86Z")}${rect("beam", -94, -104, 188, 16, 5)}${rect("boardw", -98, 6, 196, 20, 4)}${o("mo", -16, -26, 13)}${rect("vest", -26, -14, 20, 20, 6)}${o("el", 22, -34, 18)}${rect("el", 4, -20, 36, 26, 9)}`);
const INSIDE = k("i-insidev", BALLOON(640, 196, 400, 220, 452, 356, `${TOY(608, 210, 1.05)}${COMMA(772, 250, 1.05)}`, -96));
const PRAISE = k("i-praise", BALLOON(632, 132, 250, 150, 470, 244, TOY(632, 146, 0.76), -70));
const HUSH = k("i-hush", l("ink", 5, "M502 500C492 490 492 478 500 470M486 506C470 492 470 474 482 460M692 500C702 490 702 478 694 470M708 506C724 492 724 474 712 460", ' opacity=".7"'));

export const svg = `<svg class="i-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${PARK}${STAGE}${k("i-tree", `${PERCH}${BIRDS}`)}${k("i-ele", ELE)}${k("i-mouse", MOUSE)}${LATE}${HERE}${GLAD}${JOY}${SINGB}${SINGM}${EMPTY}${INSIDE}${PRAISE}${HUSH}${k("i-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".i-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const inv = (view, n, x, cls, css) => `${S}[data-view="${view}"]${at(n, x)} ${cls}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", to = (x, y, s = 1, t = 0) => `transform:translate(${x}px,${y}px)${t ? ` rotate(${t}deg)` : ""}${s === 1 ? "" : ` scale(${s})`}`;
const MOUSEAT = { stage: to(500, FY), late: to(446, FY, 1.1), here: to(420, FY), glad: to(474, FY, 1.2), sing: to(748, FY, 1.15), tip: to(388, FY), inside: to(812, FY), bow: to(520, FY, 1.05) };
const ELEAT = { stage: to(716, FY), late: to(1220, FY), here: to(828, FY, 0.92), glad: to(822, FY, 0.94), sing: to(1220, FY), tip: to(596, FY - 6), inside: to(1220, FY), bow: to(744, FY, 0.95) };
const TREEAT = { stage: to(400, 222, 0.7), late: to(140, 262, 0.7), here: to(140, 262, 0.7), glad: to(140, 262, 0.7), sing: to(398, 350), tip: to(140, 262, 0.7), inside: to(372, 440, 0.95), bow: to(364, 312, 0.72) };
export const css = `${S}{${vars(LIGHT)};--i-ink0:#1E1B30}[data-theme="dark"] ${S}{${vars(DARK)};--i-ink0:#12101F}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .4s}
:is(.i-merry,.i-msing,.i-bopen,.i-toes,.i-latev,.i-l1,.i-herev,.i-h1,.i-gladv,.i-joy,.i-singb,.i-singm,.i-emptyv,.i-insidev,.i-praise,.i-hush,.i-zcalm,.i-zmerry,.i-zmsing,.i-zmsmile,.i-zbshut,.i-zbopen,.i-zflat,.i-ztoes):not(.i-zon){opacity:0}
${Object.entries(MOUSEAT).map(([n, t]) => on("view", [n], ".i-mouse", t)).join("")}${Object.entries(ELEAT).map(([n, t]) => on("view", [n], ".i-ele", t)).join("")}${Object.entries(TREEAT).map(([n, t]) => on("view", [n], ".i-tree", t)).join("")}
${S} :is(.i-ela,.i-mla,.i-zela,.i-zmla){transform:rotate(12deg)}${S} :is(.i-era,.i-mra,.i-zera,.i-zmra){transform:rotate(-12deg)}
${on("view", ["late"], ".i-latev", SHOW)}${on("view", ["late"], ".i-mra", "transform:rotate(-104deg)")}${inv("late", "late", 1, ".i-l1", SHOW)}
${on("view", ["here"], ".i-herev", SHOW)}${on("view", ["here"], ".i-ela", "transform:rotate(58deg)")}${inv("here", "here", 1, ".i-h1", SHOW)}
${inv("glad", "glad", 0, ".i-gladv", SHOW)}${inv("glad", "glad", 1, ".i-joy", SHOW)}${inv("glad", "glad", 1, ".i-mouse .i-merry", SHOW)}${inv("glad", "glad", 1, ".i-mouse .i-calm", HIDE)}${inv("glad", "glad", 1, ".i-mla", "transform:rotate(140deg)")}${inv("glad", "glad", 1, ".i-mra", "transform:rotate(-140deg)")}
${inv("sing", "sing", 0, ".i-singb", SHOW)}${inv("sing", "sing", 0, ".i-birds .i-bopen", SHOW)}${inv("sing", "sing", 0, ".i-birds .i-bshut", HIDE)}${inv("sing", "sing", 1, ".i-singm", SHOW)}${inv("sing", "sing", 1, ".i-mla", "transform:rotate(100deg)")}
${on("view", ["tip"], ":is(.i-toes,.i-hush)", SHOW)}${on("view", ["tip"], ".i-ele .i-flat", HIDE)}${on("view", ["tip"], ".i-ela", "transform:rotate(-46deg)")}${on("view", ["tip"], ".i-era", "transform:rotate(46deg)")}${inv("tip", "tip", 0, ".i-emptyv", SHOW)}${inv("tip", "tip", 1, ".i-emptyv", HIDE)}
${on("view", ["inside"], ".i-insidev", SHOW)}${on("view", ["inside", "bow"], ".i-birds .i-bopen", SHOW)}${on("view", ["inside", "bow"], ".i-birds .i-bshut", HIDE)}
${on("view", ["bow"], ".i-praise", SHOW)}${inv("bow", "bow", 1, ".i-mouse", to(486, FY, 1.05, 12))}${inv("bow", "bow", 1, ".i-ele", to(786, FY, 0.95, -8))}${inv("bow", "bow", 1, ":is(.i-mouse,.i-ele) .i-merry", SHOW)}${inv("bow", "bow", 1, ":is(.i-mouse,.i-ele) .i-calm", HIDE)}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .i-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "stage", late: 0, here: 0, glad: 0, sing: 0, tip: 0, bow: 0 };
export const story = {
  id: "quotes", title: "Quotation marks", after: "", ages: "Age 11 and up", grain: "line",
  about: "Give the actors their own words, and a small play comes right.",
  start: { set: { ...START }, look: "A small stage in a park on a summer evening, with red curtains and a string of lights. On the stage stand a mouse in a vest and an elephant with a pink bow. Three birds sit on a branch and watch." },
  pages: [
    { lines: ["Quotation marks go around the very words that somebody said."], beats: [
      b(0, 3, { view: "late" }, "Over the mouse is an elephant who runs beside a clock. No balloon is around it.", "", "turn"),
      b(0, 8, {}, "The edge of a balloon stands for the marks. With no edge, nothing shows where the spoken words begin and end.")] },
    { lines: ["The mouse said, \"The elephant is late.\""], before: ["The mouse said, The elephant is late."], fault: ["The elephant is late."], beats: [
      b(0, 6, { late: 1 }, "Now a balloon is around the words, and it comes from the mouse.", "The mouse stands on the stage. Her balloon holds an elephant who runs beside a clock.", "bright")] },
    { lines: ["When the spoken words come last, put a comma before them."], beats: [
      b(0, 5, { view: "here" }, "In her balloon the elephant stands on a red ring. Between her and the balloon is a gap.", "", "turn"),
      b(0, 10, {}, "Nothing stands between \"said\" and the spoken words.")] },
    { lines: ["The elephant said, \"I am here.\""], before: ["The elephant said \"I am here.\""], fault: ["said \"I"], beats: [
      b(0, 2, { here: 1 }, "A round plate with a comma fills the gap.", "The elephant stands on the stage and speaks. Between her and her balloon is a round plate with a comma.", "bright")] },
    { lines: ["Words that come after \"said that\" take no quotation marks."], beats: [
      b(0, 4, { view: "glad" }, "In the mouse's balloon is a glad elephant.", "", "turn"),
      b(0, 9, {}, "With marks, these are the mouse's very words. She seems to speak of somebody else.")] },
    { lines: ["The mouse said that she was glad."], before: ["The mouse said that \"she was glad.\""], fault: ["\"she was glad.\""], beats: [
      b(0, 4, { glad: 1 }, "The balloon is gone, and it is the mouse who is glad.", "The mouse throws up her arms and smiles. She has no balloon.", "bright")] },
    { lines: ["When spoken words are broken in two, put marks around each part."], beats: [
      b(0, 4, { view: "sing" }, "In the birds' balloon is a mouse who sings.", "", "turn"),
      b(0, 11, {}, "With no marks, the birds seem to speak of the mouse.")] },
    { lines: ["\"The birds,\" said the mouse, \"sing well.\""], before: ["The birds said the mouse sing well."], fault: ["said the mouse sing"], beats: [
      b(0, 4, { sing: 1 }, "Now the mouse speaks, and the birds who sing are in her balloon. It has two parts, as her words do.", "The mouse speaks. Her balloon has two parts: one holds two birds, and the other holds notes.", "bright")] },
    { lines: ["A saying that everybody knows needs no quotation marks."], beats: [
      b(0, 3, { view: "tip" }, "The elephant goes on tiptoe. Over the stage is an empty balloon.", "", "turn"),
      b(0, 8, {}, "With marks, it looks as if somebody said these words. Nobody did.")] },
    { lines: ["The elephant was as quiet as a mouse."], before: ["The elephant was \"as quiet as a mouse.\""], fault: ["\"as quiet as a mouse.\""], beats: [
      b(0, 3, { tip: 1 }, "The balloon is gone. It is only a saying.", "The elephant goes on tiptoe across the stage, and the mouse watches.", "bright")] },
    { lines: ["A comma or a period at the end goes inside the marks."], beats: [
      b(0, 5, { view: "inside" }, "The birds have a balloon with a little stage in it.", "", "turn"),
      b(0, 9, {}, "The comma is inside the edge of the balloon. This is the American way.")] },
    { lines: ["\"That was the best play of all,\" said the birds."], beats: [
      b(0, 5, { view: "bow" }, "The mouse and the elephant stand side by side.", "", "low"),
      b(0, 9, { bow: 1 }, "The mouse and the elephant bow, and the birds speak of the play.", "The mouse and the elephant bow on the stage. The birds' balloon holds a little stage.", "bright")] },
  ],
  cover: { ...START, view: "here", here: 1 },
  sounds: {
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
