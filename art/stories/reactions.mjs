/* Reactions: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    camp, mix, cup, rocket, eq, fire, rust, leaf, fly
     data-mix     0 to 2      three stills: the molecules, all six atoms close together, two molecules of water
     data-cup     0 to 2      the molecules of the ice in a window; the ice melted, and the same molecules loose
     data-rocket  0 to 4      its hydrogen, its oxygen, the flame and the rise, and the water it makes
     data-eq      0 to 6      the molecules of each side, and then the parts of the equation as they are typed
     data-count   0 to 3      the two sides marked, the hydrogen atoms numbered, and the oxygen atoms
     data-fire    0 to 4      fuel, oxygen, heat; and energy going out
     data-rust    0 to 4      iron, oxygen, water, and rust
     data-leaf    0, 1        the energy a leaf takes in
     data-fly     0 to 3      an enzyme, a reaction at it with light, and the enzyme as it was
     data-names   off         the check takes the names away

   Nothing here says which way energy goes in a bond: no flash and no warmth stand where atoms part or
   join, and no atom ever stands alone. The rocket has no side boosters, whose smoke is of another kind.
   The rust sits on the iron and eats no holes, since the iron is in it. A firefly's light is cool. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--r-${n})`;
const LIGHT = { paper: "#F7F3E8", ink: "#26304E", space: "#E7EEF6", spaced: "#C6D3E4", dusk: "#5A5C94", duskl: "#E9A58C", hill: "#4C5488", ground: "#58734F", groundd: "#405940", pine: "#2F5347", wood: "#A56F42", woodd: "#6E4627", woodl: "#CF9F70", red: "#DB4A30", gold: "#F4B02F", goldl: "#FCE39A", gray: "#A9AFBB", grayd: "#6E7688", grayl: "#DDE1E8", white: "#FFFFFF", water: "#7CC4E2", waterd: "#3E8DB8", ice: "#DDF2FB", oxy: "#7A5FC7", hyd: "#3F9FC0", pro: "#D8442F", rust: "#B4562A", rustd: "#7E3818", leaf: "#58A44B", leafd: "#2F7436", leafl: "#8ECB74", sky: "#BFE3F0", night: "#232B52", enz: "#D98BA6", enzd: "#9C4F6B", sub: "#F0A63A", glow: "#D9F26B" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", space: "#141C33", spaced: "#2B385C", dusk: "#2B3266", duskl: "#8A5A73", hill: "#262D57", ground: "#33493A", groundd: "#26372D", pine: "#1C342E", wood: "#8A5C37", woodd: "#563620", woodl: "#B98B5F", red: "#D9482F", gold: "#EFAE36", goldl: "#F6DB8E", gray: "#98A0B0", grayd: "#59617A", grayl: "#CBD1DC", white: "#E6EDF6", water: "#4F9CC0", waterd: "#A6DBF2", ice: "#A9D3E6", oxy: "#A48CEB", hyd: "#5FC1E0", pro: "#FF7B62", rust: "#B35A2E", rustd: "#6F3216", leaf: "#4E9446", leafd: "#275C2F", leafl: "#7FBA68", sky: "#2F5A85", night: "#141A38", enz: "#C77A97", enzd: "#7B3B54", sub: "#E89F38", glow: "#CDE85C" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--r-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "middle", s = 25, c = "ink") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v(c)}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");
const NOTE = say(930, 612, "Not to scale", "end", 21);

const fade = (c, a = 0.72) => `<radialGradient id="~${c}"><stop offset="0" style="stop-color:${v(c)};stop-opacity:${a}"/><stop offset=".55" style="stop-color:${v(c)};stop-opacity:${r1(a * 5.5) / 10}"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/></radialGradient>`;
const cloud = (c, x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="url(#~${c})"/>`;
const nuc = (x, y, r = 6) => `${o("white", x, y, r + 2.5)}${o("pro", x, y, r)}`;
const H = (x, y, r) => `${cloud("hyd", x, y, r)}${cloud("hyd", x, y, r)}`, O = (x, y, r) => `${cloud("oxy", x, y, r)}${cloud("oxy", x, y, r)}`;
/* Molecules of hydrogen, of oxygen, and of water, at one scale s. */
const h2 = (x, y, s, t = 0) => g(`translate(${x} ${y}) rotate(${t})`, `${H(-52 * s, 0, r1(118 * s))}${H(52 * s, 0, r1(118 * s))}${nuc(-52 * s, 0, r1(3 + 5 * s))}${nuc(52 * s, 0, r1(3 + 5 * s))}`);
const o2 = (x, y, s, t = 0) => g(`translate(${x} ${y}) rotate(${t})`, `${O(-86 * s, 0, r1(176 * s))}${O(86 * s, 0, r1(176 * s))}${nuc(-86 * s, 0, r1(3 + 7 * s))}${nuc(86 * s, 0, r1(3 + 7 * s))}`);
const h2o = (x, y, s, t = 0) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(t)})`, `${H(-114 * s, 89 * s, r1(118 * s))}${H(114 * s, 89 * s, r1(118 * s))}${O(0, 0, r1(176 * s))}${nuc(-114 * s, 89 * s, r1(3 + 5 * s))}${nuc(114 * s, 89 * s, r1(3 + 5 * s))}${nuc(0, 0, r1(3 + 7 * s))}`);
const lens = (x, y, r, inner, tail, c = "ink") => `${l(c, 4, tail)}${o(c, x, y, r + 6)}${o("space", x, y, r)}${inner}`;
const arrow = (x, y, a, n = 70, c = "gold", d = "woodd") => g(`translate(${x} ${y}) rotate(${a})`, `${l(d, 17, `M0 ${n}V4M-17 21L0 2L17 21`)}${l(c, 9, `M0 ${n}V4M-17 21L0 2L17 21`)}`);
const dots = (x, y, w, h, r = 34) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${v("ink")}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 14"/>`;

/* ---------- The camp at dusk ---------- */
const FLAME = `${p("red", "M-84 60C-120-20-52-52-54-128C-6-110 6-62 12-40C28-62 34-84 28-112C84-62 112 12 82 60C46 86-48 86-84 60Z")}${p("gold", "M-52 62C-74 8-28-16-22-66C8-44 20-6 24 12C36 0 38-14 38-30C68 10 66 44 46 64C20 80-28 80-52 62Z")}${p("goldl", "M-22 66C-32 32-4 18-2-14C20 10 32 38 20 64C8 74-12 74-22 66Z")}`;
const LOGS = `${l("woodd", 34, "M-112 92L98 50M112 92L-98 50")}${l("wood", 26, "M-112 92L98 50")}${l("wood", 26, "M112 92L-98 50")}${o("woodl", -112, 92, 11)}${o("woodl", 112, 92, 11)}`;
const pine = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${p("woodd", "M-8 0H8V-40H-8Z")}${p("pine", "M0-210L46-128H26L62-74H34L74-22H-74L-34-74H-62L-26-128H-46Z")}`);
const STARS = l("white", 4, "M90 60h.1M220 130h.1M352 48h.1M470 96h.1M590 40h.1M706 118h.1M820 56h.1M936 110h.1M1060 48h.1M1180 120h.1M402 176h.1M880 184h.1", ' opacity=".8"');
const DUSK = `<path fill="url(#~sky)" d="M-1500-900H2700V1700H-1500Z"/>${STARS}${p("hill", "M-1500 390C-900 300-300 380 0 352C220 330 340 280 520 330C760 396 900 300 1130 330C1500 370 2100 330 2700 380V1700H-1500Z")}`;
const GROUND = `${p("groundd", "M-1500 440C-600 420 200 450 800 432S2000 430 2700 444V1700H-1500Z")}${p("ground", "M-1500 470C-600 452 200 480 800 462S2000 460 2700 474V1700H-1500Z")}`;
const PAIL = (rust) => `${l("grayd", 7, "M-92-96C-92-190 92-190 92-96")}${p("grayd", "M-98-100H98L74 96C72 108-72 108-74 96Z")}${p("gray", "M-90-94H90L67 94C64 102-64 102-67 94Z")}${p("grayl", "M-70-80H-44L-34 86C-46 86-54 84-56 78Z", ' opacity=".8"')}${el("grayd", 0, -98, 98, 17)}${el("night", 0, -98, 86, 11)}${l("grayd", 5, "M-82-34C-40-22 40-22 82-34M-76 22C-36 34 36 34 76 22")}${rust}`;
const GLASS = (ice) => `${p("white", "M-84-120H84L66 118C65 128 58 132 50 132H-50C-58 132-65 128-66 118Z", ' opacity=".35"')}${p("water", "M-77-52H77L64 116C63 122 58 125 50 125H-50C-58 125-63 122-64 116Z")}${ice}${l("waterd", 6, "M-84-120H84L66 118C65 128 58 132 50 132H-50C-58 132-65 128-66 118Z")}${l("white", 8, "M-60-92L-48 88", ' opacity=".7"')}`;
const CUBE = (x, y, s, t) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${rect("waterd", -29, -29, 58, 58, 9)}${rect("ice", -25, -25, 50, 50, 7)}${l("white", 5, "M-14-12H4M-14-12V2")}`);
const spark = (x, y, s = 1) => `${cloud("glow", x, y, r1(26 * s))}${o("glow", x, y, r1(5 * s))}`;
/* Rust in uneven stains, along the rim, the hoops, and the foot, where water stays. */
const JAG = [9, 22, 12, 30, 17, 8, 26, 14, 34, 19, 10, 24, 13, 28, 16, 7, 21, 11, 25, 15];
const stain = (c, x, y, a, b, q, e = "") => { const N = 11, P = Array.from({ length: N }, (_, i) => { const t = (i / N) * 6.2832, m = 0.62 + JAG[(i * 3 + q) % 20] / 60; return [x + a * m * Math.cos(t), y + b * m * Math.sin(t)]; }), M = P.map(([u, w], i) => { const [U, W] = P[(i + 1) % N]; return [(u + U) / 2, (w + W) / 2]; }); return p(c, `M${M[N - 1].map(r1).join(" ")}${P.map((u, i) => `Q${u.map(r1).join(" ")} ${M[i].map(r1).join(" ")}`).join("")}Z`, e); };
const put = '<use href="#~spots"/>';
const SPOTS = `<g id="~spots" clip-path="url(#~pail)">${[[-58, -78, 44, 22, 0], [10, -82, 52, 17, 5], [70, -72, 32, 28, 9], [-66, -26, 34, 20, 3], [-6, -20, 46, 15, 12], [58, -28, 36, 21, 7], [-52, 32, 40, 23, 14], [18, 36, 40, 17, 2], [62, 26, 28, 24, 16], [-40, 86, 46, 22, 6], [34, 88, 48, 25, 11], [-22, 6, 15, 10, 8], [36, 62, 14, 11, 4], [-60, 58, 13, 10, 13], [32, -54, 13, 9, 1]].map(([x, y, a, b, q]) => `${stain("rust", x, y, a, b, q)}${stain("rustd", x + 3, y + 2, a * 0.52, b * 0.5, q + 6, ' opacity=".5"')}`).join("")}</g>`;
const CAMP = k("r-camp", `${DUSK}${pine(60, 470, 1.5)}${pine(210, 462, 1.1)}${pine(1080, 466, 1.35)}${pine(1210, 474, 1.7)}${pine(960, 456, 0.9)}${pine(356, 454, 0.8)}${GROUND}
${cloud("gold", 500, 440, 260)}${g("translate(500 456) scale(1.24)", `${LOGS}${FLAME}`)}${p("woodd", "M682 520H794V584C794 600 682 600 682 584Z")}${el("woodl", 738, 520, 56, 15)}${g("translate(738 446) scale(.56)", GLASS(`${CUBE(-22, -34, 1, 12)}${CUBE(30, -20, 0.9, -14)}`))}${g("translate(870 512) scale(.7)", PAIL(put))}
${[[352, 236, 1], [664, 290, 1.1], [792, 226, 0.9], [905, 310, 1], [130, 300, 1], [300, 372, 0.9], [1010, 300, 1], [1150, 372, 1.1]].map((a) => spark(...a)).join("")}`);

/* ---------- Two hydrogen and one oxygen ---------- */
const MIX = k("r-mix", `${all("space")}${k("r-m0", `${h2(474, 176, 0.62)}${h2(474, 454, 0.62)}${o2(766, 315, 0.62)}`)}${k("r-m1", [["O", 578, 315], ["O", 682, 315], ["H", 516, 236], ["H", 516, 394], ["H", 744, 236], ["H", 744, 394]].map(([a, x, y]) => (a === "O" ? O(x, y, 112) : H(x, y, 76))).join("") + [[578, 315], [682, 315], [516, 236], [516, 394], [744, 236], [744, 394]].map(([x, y]) => nuc(x, y)).join(""))}${k("r-m2", `${h2o(464, 280, 0.62)}${h2o(796, 280, 0.62)}`)}${NOTE}`);

/* ---------- Ice, and the water it becomes ---------- */
const RING = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3 - 0.52; return [744 + 104 * Math.cos(a), 232 + 104 * Math.sin(a), i * 60 - 52]; });
const LOOSE = [[672, 158, 200], [780, 142, -35], [840, 226, 75], [736, 246, 10], [652, 276, 130], [776, 336, -80]];
const CUP = k("r-cup", `${DUSK}${p("woodd", "M-1500 500H2700V1700H-1500Z")}${p("wood", "M-1500 516H2700V1700H-1500Z")}${l("woodd", 4, "M-1500 584H2700", ' opacity=".6"')}${g("translate(456 372) scale(1.06)", `${GLASS(k("r-ice", `${CUBE(-50, -57, 0.82, 8)}${CUBE(1, -62, 0.82, -10)}${CUBE(50, -56, 0.82, 14)}`))}`)}
${k("r-cw", `${lens(744, 232, 176, "", "")}${k("r-c1", l("ink", 4, "M512 314L572 292") + RING.map((a) => h2o(a[0], a[1], 0.22, a[2])).join(""))}${k("r-c2", l("ink", 4, "M516 356L574 298") + LOOSE.map((a) => h2o(a[0], a[1], 0.22, a[2])).join(""))}`)}`);

/* ---------- A rocket ---------- */
const ROCKET = k("r-rocket", `<path fill="url(#~sky)" d="M-1500-900H2700V1700H-1500Z"/>${STARS}${p("hill", "M-1500 560C-600 530 200 566 800 548S2000 540 2700 560V1700H-1500Z")}
${k("r-fly", `${k("r-jet", `<path fill="url(#~jet)" d="M466 470C452 540 470 640 500 760C530 640 548 540 534 470Z"/>${p("white", "M484 470C480 510 490 550 500 590C510 550 520 510 516 470Z", ' opacity=".55"')}`)}
${p("grayd", "M474 440H526L540 476H460Z")}${p("red", "M448 356L404 444V458H448ZM552 356L596 444V458H552Z")}${p("grayl", "M448 190C448 130 480 84 500 62C520 84 552 130 552 190V444H448Z")}${p("gray", "M526 104C542 130 552 160 552 190V444H526Z", ' opacity=".6"')}${p("red", "M458 146C470 108 488 78 500 62C512 78 530 108 542 146Z")}
${k("r-t1", `${rect("ink0", 460, 284, 80, 142, 24)}${rect("hyd", 464, 288, 72, 134, 21)}${say(500, 366, 'H<tspan font-size="22" dy="7">2</tspan>', "middle", 34, "ink0")}`)}${k("r-t2", `${rect("ink0", 460, 180, 80, 92, 24)}${rect("oxy", 464, 184, 72, 84, 21)}${say(500, 236, 'O<tspan font-size="22" dy="7">2</tspan>', "middle", 34, "ink0")}`)}`)}
${k("r-rw", `${lens(780, 330, 130, h2o(780, 306, 0.5), "M524 500L668 388")}`)}`);

/* ---------- The equation ---------- */
const X = { h: 380, o: 556, w: 810 };
const sub = (n) => `<tspan font-size="36" dy="11">${n}</tspan>`, back = (t) => `<tspan dy="-11">${t}</tspan>`;
const n = (x, y, t) => `${o("paper", x, y, 15)}${say(x, y + 8, t, "middle", 23)}`;
const EQ = k("r-eq", `${all("space")}${k("r-q1", `${h2(X.h, 312, 0.31)}${h2(X.h, 452, 0.31)}${o2(X.o, 382, 0.31)}${l("ink", 7, "M443 382H469M456 369V395")}`)}${k("r-q2", `${h2o(X.w, 292, 0.36)}${h2o(X.w, 452, 0.36)}${l("ink", 8, "M661 382H700M685 367L701 382L685 397")}`)}
${k("r-s1", `${dots(322, 214, 322, 326)}${dots(718, 214, 184, 326)}`)}${k("r-s2", `${[[X.h - 19, 312, 1], [X.h + 19, 312, 2], [X.h - 19, 452, 3], [X.h + 19, 452, 4], [X.w - 41, 324, 1], [X.w + 41, 324, 2], [X.w - 41, 484, 3], [X.w + 41, 484, 4]].map((a) => n(...a)).join("")}`)}${k("r-s3", [[X.o - 27, 382, 1], [X.o + 27, 382, 2], [X.w, 292, 1], [X.w, 452, 2]].map((a) => n(...a)).join(""))}${NOTE}`);
const TAGS = k("r-tags", k("r-tq", `${k("r-q3", say(X.h, 150, `2H${sub(2)}`, "middle", 58))}${k("r-q4", `${l("ink", 7, "M459 130H493M476 113V147")}${say(X.o, 150, `O${sub(2)}`, "middle", 58)}`)}${k("r-q5", l("ink", 7, "M633 130H693M676 113L694 130L676 147"))}${k("r-q6", say(X.w, 150, `2H${sub(2)}${back("O")}`, "middle", 58))}`));

/* ---------- The fire ---------- */
const FIRE = k("r-fire", `${DUSK}${GROUND}${k("r-f3", `${cloud("gold", 600, 360, 330)}${cloud("gold", 600, 360, 250)}`)}${g("translate(600 398) scale(1.62)", `${LOGS}${FLAME}`)}${k("r-f1", dots(396, 440, 410, 138))}${k("r-f2", `${o2(884, 250, 0.26, 20)}${o2(850, 360, 0.26, -30)}${o2(382, 236, 0.26, -15)}${o2(362, 350, 0.26, 40)}${arrow(752, 330, -92, 44, "white", "oxy")}${arrow(462, 318, 92, 44, "white", "oxy")}`)}
${k("r-f4", [[600, 66, 0], [784, 120, 48], [416, 120, -48], [836, 318, 90], [364, 318, -90]].map(([x, y, a]) => arrow(x, y, a, 74)).join(""))}`);

/* ---------- Rust ---------- */
const RUST = k("r-rust", `${DUSK}${GROUND}${el("groundd", 630, 556, 190, 20)}${g("translate(630 398) scale(1.5)", PAIL(k("r-u4", put)))}${k("r-u1", dots(462, 118, 336, 456))}${k("r-u2", `${o2(884, 206, 0.27, 24)}${o2(872, 376, 0.27, -28)}${o2(384, 260, 0.27, -20)}${o2(388, 430, 0.27, 32)}`)}
${k("r-u3", l("water", 7, [[350, 60], [428, 130], [520, 40], [604, 96], [700, 50], [776, 120], [860, 70], [930, 130], [330, 190], [440, 330], [820, 300], [920, 290], [60, 80], [150, 200], [240, 110], [1010, 90], [1100, 210], [1200, 100], [90, 340], [230, 300], [1040, 340], [1180, 320]].map(([x, y]) => `M${x} ${y}l-10 34`).join("")))}`);

/* ---------- A leaf by day ---------- */
const LEAF = k("r-leaf", `${all("sky")}${o("goldl", 402, 118, 66)}${o("gold", 402, 118, 52)}${l("woodd", 20, "M-1500 560C-400 500 200 560 470 520")}${p("leafd", "M430 524C420 380 560 250 830 268C850 430 700 570 430 524Z")}${p("leaf", "M446 512C440 390 566 272 816 282C828 424 690 550 446 512Z")}${l("leafl", 7, "M450 510C560 450 690 380 806 290M520 472C512 430 520 400 530 372M592 432C586 390 596 350 612 326M662 392C660 362 670 334 688 306M548 456C590 474 630 480 670 478M626 412C664 428 700 428 742 416")}
${k("r-l1", [[532, 330, 142], [456, 392, 166], [610, 270, 124]].map(([x, y, a]) => arrow(x, y, a, 96)).join(""))}${lens(842, 142, 92, `${p("grayd", "M842 84L892 113V171L842 200L792 171V113Z")}${p("white", "M842 92L885 117V167L842 192L799 167V117Z")}`, "M774 208L720 330")}`);

/* ---------- A firefly ---------- */
const lamp = p("goldl", "M-150-20C-190-14-206 14-190 34C-166 46-130 38-112 24V-22Z");
const BUG = `${l("ink0", 6, "M-60 34L-78 74L-96 80M-6 38L-12 82L-28 92M48 34L62 76L80 82M108-14C130-40 150-44 168-38M112-4C140-16 158-12 172 0")}${lamp}${k("r-y2", `${p("glow", "M-150-20C-190-14-206 14-190 34C-166 46-130 38-112 24V-22Z")}`)}${p("ink0", "M-116-24C-70-42 40-44 78-26V28C40 46-70 44-116 26Z")}${p("woodd", "M-140-34C-80-64 30-58 62-34C40-6-60 6-140-4C-150-14-150-26-140-34Z")}${l("goldl", 4, "M-138-19C-80-26 0-28 58-26")}${p("red", "M60-36C88-40 104-22 104 0C104 20 88 34 62 30C54 8 54-14 60-36Z")}${o("ink0", 108, 2, 17)}${o("white", 113, -3, 4)}`;
const ENZ = `${p("enzd", "M-108 30C-122-34-92-88-50-94C-48-40 46-40 50-94C92-88 118-34 106 28C96 88 40 102-4 100C-56 102-98 82-108 30Z")}${p("enz", "M-100 28C-112-30-88-78-58-85C-50-30 50-30 58-85C86-78 108-34 98 26C88 80 38 92-4 91C-52 92-90 76-100 28Z")}`;
const SUBS = (c) => `${p("woodd", "M-28-26H28V6C28 26 14 34 0 34S-28 26-28 6Z")}${p(c, "M-22-20H22V6C22 20 12 28 0 28S-22 20-22 6Z")}`;
const FLY = k("r-flyv", `${all("night")}${STARS}${l("leafd", 12, "M-1500 540C-300 500 200 560 700 520S2000 500 2700 540")}${p("leaf", "M150 536C190 470 280 460 330 490C290 540 210 560 150 536ZM930 512C980 450 1080 450 1130 490C1080 540 990 546 930 512Z")}
${k("r-y2", cloud("glow", 396, 450, 180))}${g("translate(560 446) scale(.98)", BUG)}${k("r-y1", `${lens(760, 214, 172, "", "M440 436L604 300", "goldl")}${g("translate(760 254)", ENZ)}${k("r-ya", `${g("translate(730 92)", SUBS("sub"))}${o2(836, 110, 0.13, 30)}`)}${k("r-yb", `${cloud("glow", 762, 184, 130)}${cloud("glow", 762, 184, 90)}${g("translate(738 172)", SUBS("sub"))}${o2(786, 172, 0.13, 90)}`)}${k("r-yc", g("translate(850 122) rotate(24)", `${SUBS("gray")}${[[-9, -28], [11, -28]].map(([x, y]) => `${o("ink0", x, y, 10)}${o("oxy", x, y, 7.5)}`).join("")}`))}`)}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t, d = "") => `${d ? l("ink", 3, d, ' opacity=".7"') : ""}${rect("paper", x, y, w, 42, 21, ' opacity=".94"')}${say(x + w / 2, y + 30, t)}`;
const NAMES = k("r-names", `${k("r-n1", plate(950, 211, 190, "Water, solid"))}${k("r-n2", plate(950, 211, 200, "Water, liquid"))}${k("r-n3", plate(936, 309, 120, "Water"))}${k("r-n4", `${plate(100, 361, 160, "Reactants")}${k("r-q2", plate(950, 361, 140, "Product"))}`)}${k("r-n5", plate(120, 488, 100, "Fuel", "M220 509H388"))}${k("r-n6", plate(960, 230, 134, "Oxygen"))}${k("r-n7", plate(540, 18, 120, "Heat"))}${k("r-n8", plate(140, 325, 100, "Iron", "M240 346H456"))}${k("r-n9", plate(960, 186, 134, "Oxygen"))}${k("r-na", plate(1010, 400, 110, "Rust", "M1010 421H770"))}${k("r-nb", plate(950, 121, 110, "Sugar"))}${k("r-nc", plate(960, 193, 136, "Enzyme"))}`);

const DEFS = `<defs><clipPath id="~pail"><path d="M-90-94H90L67 94C64 102-64 102-67 94Z"/></clipPath>${SPOTS}${["oxy", "hyd"].map((c) => fade(c)).join("")}${fade("gold", 0.6)}${fade("glow", 0.8)}<linearGradient id="~sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="430"><stop offset="0" style="stop-color:${v("dusk")}"/><stop offset="1" style="stop-color:${v("duskl")}"/></linearGradient><linearGradient id="~jet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${v("white")};stop-opacity:.7"/><stop offset="1" style="stop-color:${v("water")};stop-opacity:0"/></linearGradient></defs>`;
export const svg = `<svg class="r-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}
${CAMP}${MIX}${CUP}${ROCKET}${EQ}${FIRE}${RUST}${LEAF}${FLY}${TAGS}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".r-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { mix: ".r-mix", cup: ".r-cup", rocket: ".r-rocket", eq: ":is(.r-eq,.r-tq,.r-n4)", fire: ".r-fire", rust: ".r-rust", leaf: ":is(.r-leaf,.r-nb)", fly: ".r-flyv" };
/* Each name shows in its own scene, at its own states. */
const PLATES = { "r-n1": ["cup", 1], "r-n2": ["cup", 2], "r-n3": ["rocket", 4], "r-n5": ["fire", 1, 2, 3], "r-n6": ["fire", 2, 3], "r-n7": ["fire", 3], "r-n8": ["rust", 1, 2, 3], "r-n9": ["rust", 2, 3], "r-na": ["rust", 4], "r-nc": ["fly", 1, 2, 3] };
export const css = `${S}{${vars(LIGHT)};--r-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--r-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.r-mix,.r-cup,.r-rocket,.r-eq,.r-tq,.r-fire,.r-rust,.r-leaf,.r-flyv,.r-m0,.r-m1,.r-m2,.r-cw,.r-c1,.r-c2,.r-t1,.r-t2,.r-jet,.r-rw,.r-q1,.r-q2,.r-q3,.r-q4,.r-q5,.r-q6,.r-s1,.r-s2,.r-s3,.r-f1,.r-f2,.r-f3,.r-f4,.r-u1,.r-u2,.r-u3,.r-u4,.r-l1,.r-y1,.r-y2,.r-ya,.r-yb,.r-yc,.r-n1,.r-n2,.r-n3,.r-n4,.r-n5,.r-n6,.r-n7,.r-n8,.r-n9,.r-na,.r-nb,.r-nc){opacity:0}
${Object.entries(PLATES).map(([c, [w, ...xs]]) => `${S}[data-view="${w}"]${at(w, ...xs)} .${c}{opacity:1}`).join("")}
${on("view", Object.keys(VIEW), ".r-camp", "opacity:0")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
${[0, 1, 2].map((i) => on("mix", [i], `.r-m${i}`, "opacity:1")).join("")}
${on("cup", [1, 2], ".r-cw", "opacity:1")}${on("cup", [1], ".r-c1", "opacity:1")}${on("cup", [2], ".r-c2", "opacity:1")}${on("cup", [2], ".r-ice", "opacity:0")}
.r-fly{transform:translate(0,84px)}${on("rocket", [1, 2, 3, 4], ".r-t1", "opacity:1")}${on("rocket", [2, 3, 4], ".r-t2", "opacity:1")}${on("rocket", [3, 4], ".r-jet", "opacity:1")}${on("rocket", [3, 4], ".r-fly", "transform:none")}${on("rocket", [4], ".r-rw", "opacity:1")}
${on("eq", [1, 2, 3, 4, 5, 6], ".r-q1", "opacity:1")}${on("eq", [2, 3, 4, 5, 6], ".r-q2", "opacity:1")}${on("eq", [3, 4, 5, 6], ".r-q3", "opacity:1")}${on("eq", [4, 5, 6], ".r-q4", "opacity:1")}${on("eq", [5, 6], ".r-q5", "opacity:1")}${on("eq", [6], ".r-q6", "opacity:1")}
${on("count", [1, 2, 3], ".r-s1", "opacity:1")}${on("count", [2, 3], ".r-s2", "opacity:1")}${on("count", [3], ".r-s3", "opacity:1")}
${on("fire", [1, 2, 3], ".r-f1", "opacity:1")}${on("fire", [2, 3], ".r-f2", "opacity:1")}${on("fire", [3, 4], ".r-f3", "opacity:1")}${on("fire", [4], ".r-f4", "opacity:1")}
${on("rust", [1, 2, 3], ".r-u1", "opacity:1")}${on("rust", [2, 3], ".r-u2", "opacity:1")}${on("rust", [3], ".r-u3", "opacity:1")}${on("rust", [4], ".r-u4", "opacity:1")}
${on("leaf", [1], ".r-l1", "opacity:1")}
${on("fly", [1, 2, 3], ".r-y1", "opacity:1")}${on("fly", [1], ".r-ya", "opacity:1")}${on("fly", [2], ":is(.r-yb,.r-y2)", "opacity:1")}${on("fly", [3], ".r-yc", "opacity:1")}
${on("names", ["off"], ".r-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .r-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "camp", mix: 0, cup: 0, rocket: 0, eq: 0, count: 0, fire: 0, rust: 0, leaf: 0, fly: 0 };
export const story = {
  id: "reactions", title: "Reactions", after: "", ages: "Age 11 and up", grain: "line",
  about: "What happens when a fire burns, a bucket rusts, and a firefly glows.",
  start: { set: { ...START }, look: "A camp at dusk. A fire burns, a glass of water with ice in it stands on a stump, and an old iron bucket has rust on it. Fireflies glow among the pines." },
  pages: [
    { lines: ["In a chemical reaction, atoms end up joined in new ways, and new substances form."], beats: [
      b(0, 3, { view: "mix" }, "Two molecules of hydrogen, small and blue, and one molecule of oxygen, large and purple. Something must start the reaction, such as heat.", "", "turn"),
      b(0, 7, { mix: 1 }, "All six atoms are close together, and their clouds run into one another. This only shows which atoms are there.", "", "low"),
      b(0, 14, { mix: 2 }, "Two molecules of water are there, a new substance. The six atoms are the same, but they are joined in a new way.", "Two molecules of water, each a large oxygen atom with two small hydrogen atoms.", "bright")] },
    { lines: ["Melting ice is no reaction: its molecules are still water, and nothing new is made."], beats: [
      b(0, 1, { view: "cup" }, "Three pieces of ice are in a glass of water.", "", "turn"),
      b(0, 6, { cup: 1 }, "A round window shows six molecules in the ice, set in a ring. Each is a molecule of water.", "", "pop", 2),
      b(0, 9, { cup: 2 }, "The ice has melted. The window shows the six molecules loose, and each is a molecule of water still.", "A glass of water. A round window shows six molecules of water, which lie at all angles.", "low")] },
    { lines: ["In some rockets, hydrogen and oxygen react, and what they make is water."], beats: [
      b(0, 2, { view: "rocket" }, "A rocket stands under the evening sky.", "", "turn"),
      b(0, 3, { rocket: 1 }, "A blue tank inside it holds hydrogen.", "", "pop", 0),
      b(0, 5, { rocket: 2 }, "A purple tank above it holds oxygen.", "", "pop", 2),
      b(0, 6, { rocket: 3 }, "The rocket rises on a pale flame.", "", "low"),
      b(0, 12, { rocket: 4 }, "A round window shows one molecule of water. The rocket's exhaust is mostly water vapor.", "A rocket rises on a pale flame. Inside it are a tank of hydrogen and a tank of oxygen, and a round window shows a molecule of water from its exhaust.", "bright")] },
    { lines: ["Its equation, with the reactants first and the product last, is 2H2 + O2 -> 2H2O."], beats: [
      b(0, 4, { view: "eq", eq: 1 }, "On the left are the reactants: two molecules of hydrogen and one of oxygen.", "", "turn"),
      b(0, 8, { eq: 2 }, "An arrow points to the right, to the product: two molecules of water.", "", "pop", 2),
      b(0, 11, { eq: 3 }, "Over the hydrogen is written 2H2. The 2 in front counts molecules, and the small, low 2 counts the atoms in each.", "", "pop", 0),
      b(0, 13, { eq: 4 }, "Over the oxygen is written O2: one molecule, with two atoms.", "", "pop", 2),
      b(0, 14, { eq: 5 }, "An arrow is written between the two sides.", "", "pop", 4),
      b(0, 15, { eq: 6 }, "Over the water is written 2H2O. Two molecules of hydrogen and one of oxygen make two molecules of water.", "The equation 2H2 + O2 -> 2H2O, with its molecules under it: two of hydrogen and one of oxygen on the left, an arrow, and two of water on the right.", "bright")] },
    { lines: ["No atom is made or lost: each side has four of hydrogen and two of oxygen."], beats: [
      b(0, 7, { count: 1 }, "A dotted line goes around each side.", "", "pop", 0),
      b(0, 11, { count: 2 }, "The hydrogen atoms are numbered from 1 to 4, on the left and on the right. The numbers only count: they do not say which atom went where.", "", "pop", 2),
      b(0, 15, { count: 3 }, "The oxygen atoms are numbered 1 and 2 on each side. Both sides have the same atoms.", "The equation with its molecules under it. On each side four hydrogen atoms and two oxygen atoms are numbered.", "bright")] },
    { lines: ["Burning is a fast reaction with oxygen, and a campfire needs fuel, oxygen, and heat."], beats: [
      b(0, 0, { view: "fire", count: 0 }, "The campfire burns, close by.", "", "turn"),
      b(0, 11, { fire: 1 }, "A dotted line goes around the logs, which are the fuel.", "", "pop", 0),
      b(0, 12, { fire: 2 }, "Molecules of oxygen, drawn far too large, come to the fire from both sides. Oxygen is only a part of the air.", "", "pop", 2),
      b(0, 14, { fire: 3 }, "A glow spreads around the fire. Heat starts it, and the fire then keeps itself hot.", "A campfire. A dotted line marks its logs, molecules of oxygen come to it from both sides, and a warm glow is around it.", "bright")] },
    { lines: ["Rusting is a reaction too, with no flame: iron, oxygen, and water make rust."], beats: [
      b(0, 0, { view: "rust" }, "An iron bucket stands on the ground, gray and clean.", "", "turn"),
      b(0, 8, { rust: 1 }, "A dotted line goes around the bucket, which is iron.", "", "pop", 0),
      b(0, 9, { rust: 2 }, "Molecules of oxygen, drawn far too large, are in the air around it.", "", "pop", 2),
      b(0, 11, { rust: 3 }, "Rain falls on it.", "", "low"),
      b(0, 13, { rust: 4 }, "Later, brown rust is spread over the bucket. The iron that rusted is not gone: it is in the rust, joined with what came from the air and the rain.", "An iron bucket with patches of brown rust.", "bright")] },
    { lines: ["Burning gives out energy, while the reaction that makes sugar in a leaf takes it in."], beats: [
      b(0, 3, { view: "fire", fire: 4 }, "The campfire is back, and gold arrows point away from it on every side, for the energy that it gives out as heat and light.", "", "turn"),
      b(0, 9, { view: "leaf" }, "A green leaf by day, under the sun. A round window shows a white hexagon, which stands for the sugar it makes.", "", "turn"),
      b(0, 15, { leaf: 1 }, "Gold arrows point from the sun into the leaf, for the energy that this reaction takes in. A leaf also breaks sugar down, and that gives energy out.", "A green leaf by day. Gold arrows point into it from the sun, and a round window shows a white hexagon for the sugar it makes.", "bright")] },
    { lines: ["A catalyst, such as a firefly's enzyme, speeds a reaction and is not used up."], beats: [
      b(0, 5, { view: "fly" }, "A firefly sits on a twig at night. Its lamp is dark.", "", "turn"),
      b(0, 6, { fly: 1 }, "A round window shows one enzyme, a large pink shape with a hollow. Near it are a small molecule and a molecule of oxygen. They are drawn as plain shapes.", "", "pop", 2),
      b(0, 9, { fly: 2 }, "The small molecule is in the hollow and reacts with oxygen. Light comes out, and the firefly's lamp glows. The light is cool.", "", "bright"),
      b(0, 14, { fly: 3 }, "What was made leaves, with the atoms of the oxygen in it. The enzyme is empty again, the same as before.", "A firefly on a twig at night. A round window shows an enzyme with an empty hollow, the same as before the reaction, and what was made there leaves it.", "low")] },
  ],
  cover: { ...START, view: "fire", fire: 4 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
