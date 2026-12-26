/* The sea: the sixth and last unit of The Earth (plans/the-earth.md).

   A pelican lets down a gray weight on an orange line, and an orange float stays on the water. The line is followed
   down, the float is followed on the waves, and nothing else in the unit is orange: the pelican's bill is gray and tan.
   The land is at the right in every picture of the shore. The shore faces east and the reader looks south, so the full
   Moon comes up at the left as the Sun goes down behind the land, on the day when the three are in one line.

   Depth, at 0.05 to the meter, is one scale for the two cuts: the average is 184 down, and the trench 547. The light
   has a scale of its own, 0.45, and so has the bottle, 21. The wave is 6 meters long and 0.6 high at 95 to the meter,
   and goes to the right, so the float goes around clockwise; the circles below are 0.35 and 0.12 of its own.

   The state, on the root:
     data-view    shore, ball, map, deep, bottle, zones, colors, glass, salt, cold, wind, wave, tide
     data-tide    mid, high, low       the water on the shore; low is the evening
     data-floor   a, b                 the cut of an ocean with its mountains, and the cut of the trench
     data-step    0, 1                 the second part of a picture
     data-names   off                  the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round, D = Math.PI / 180;
const v = (n) => `var(--se-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C",
  sky: "#BFE2F1", skyl: "#E1F1F7", eve: "#A3A9D6", evel: "#DCC9DC", sun: "#FDFBEC", moon: "#F7F5EC", moond: "#D9D8D2",
  sea: "#5BA9D3", sead: "#3A86B7", seal: "#8CCBE6", deep: "#2B6C9C", abyss: "#1B4A72", black: "#0E2540", foam: "#F4FAFD",
  sand: "#DCCFB4", sandd: "#C6B691", wets: "#B9A987", rock: "#9A938F", rockd: "#7F7875", rockl: "#B4ADA8", lay1: "#C9B79A", lay2: "#A98F78", lay3: "#8E857F", lay4: "#D8CBB2",
  grass: "#86BA68", grassd: "#6A9D50", land: "#8DBB62", landd: "#719D4A", ice: "#F4FAFD", iced: "#C5DFEC", plate: "#6F6A70", plated: "#575259",
  hull: "#4F7F8F", hulld: "#3A6170", hulll: "#8FB4BE", pel: "#F7F6F2", peld: "#D3D3D0", wing: "#9A9CA3", bill: "#A39B90", billd: "#746C65", wood: "#8A6A52",
  lead: "#7D838C", leadd: "#5D636C", glass: "#D3E9F0", glassd: "#7FA9B8", salt: "#3F3D45", cloud: "#D3DCE6", cloudd: "#A9B6C4", rain: "#4F87B0", warm: "#8FD0D2",
  fish: "#8FA6BC", fishd: "#6A829A", fishl: "#D5E0E9", weed: "#5E9A55", red: "#D6463C", yel: "#EBD24A", grn: "#4FAE62", blu: "#2F6FD0" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8",
  sky: "#4A7D9B", skyl: "#6C99B2", eve: "#434C7E", evel: "#7E6E92", sun: "#EFEBD6", moon: "#EFEDE2", moond: "#C6C5BE",
  sea: "#3F88B0", sead: "#2C698F", seal: "#6BAECB", deep: "#235880", abyss: "#183F62", black: "#0C1E34", foam: "#DCE9F0",
  sand: "#AFA389", sandd: "#978A6C", wets: "#8E8168", rock: "#746E6B", rockd: "#5C5755", rockl: "#8D8682", lay1: "#A08F76", lay2: "#836D5B", lay3: "#6B6460", lay4: "#B0A48D",
  grass: "#527E47", grassd: "#426A39", land: "#739C50", landd: "#5B803C", ice: "#DCE8EF", iced: "#A5C4D5", plate: "#57535A", plated: "#434047",
  hull: "#3D6775", hulld: "#2B4C58", hulll: "#6F96A1", pel: "#DEDDD8", peld: "#B4B4B1", wing: "#7E8087", bill: "#8A8278", billd: "#5E5750", wood: "#684E3C",
  lead: "#8A909A", leadd: "#666C76", glass: "#A9C6D0", glassd: "#5B8593", salt: "#D6D4DA", cloud: "#AEBCC9", cloudd: "#8393A3", rain: "#A9CCE4", warm: "#5FA3A8",
  fish: "#7890A6", fishd: "#566E85", fishl: "#B4C3D0", weed: "#4B8145", red: "#C6443B", yel: "#D9C147", grn: "#459B57", blu: "#3E7BD6" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--se-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="se-${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("more", s), LESS = (s) => k("less", s);
const PTS = (c, w, pts) => l(c, w, pts.map(([x, y]) => `M${r0(x)} ${r0(y)}h.1`).join(""));
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);
const GRAD = (id, y1, y2, ...st) => `<linearGradient id="~${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}">${st.map(([q, c, a = 1]) => `<stop offset="${q}" stop-color="${v(c)}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;
const WATER = (id, y) => `<rect x="-1500" y="${y}" width="4200" height="1800" fill="url(#~${id})"/>`;

/* ---------- The pelican in his boat; the water is at 0. The float, and the weight ---------- */
const FLOAT = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v("or")}" stroke="${v("ord")}" stroke-width="${r1(r / 6)}"/><circle cx="${r1(x - r * 0.34)}" cy="${r1(y - r * 0.36)}" r="${r1(r * 0.24)}" fill="${v("white")}"/>`;
const LEADW = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${p("lead", "M-5-34H5L13-6C14 2 8 6 0 6S-14 2-13-6Z")}${p("leadd", "M2-34H5L13-6C14 2 8 6 0 6C8 0 8-14 2-34Z")}${o("leadd", 0, -34, 5)}`);
const PEL = `${p("wing", "M-46-22C-66-22-78-16-84-6C-68-4-54-6-42-10Z")}${l("pel", 19, "M20-42C46-58 42-86 28-98C16-110 24-126 40-126")}${p("pel", "M-48-10C-56-40-28-64 6-62C34-60 46-40 42-16C36 2-32 6-48-10Z")}${p("peld", "M-48-10C-40 0-6 4 20 0C36-4 42-10 42-16C30-6-20-2-48-10Z")}${p("wing", "M-40-46C-22-62 10-60 24-44C16-22-14-14-52-14C-52-28-50-38-40-46Z")}${l("peld", 3, "M-34-40C-18-46 0-46 12-40M-40-28C-22-34-2-34 8-30")}
${o("pel", 42, -126, 14)}${p("peld", "M34-139C24-144 18-142 12-136C20-136 28-134 32-130Z")}${p("billd", "M52-122C66-94 100-92 126-107L54-128Z")}${p("bill", "M50-135L126-112L129-105L122-105L52-120Z")}${o("ink0", 47, -130, 2.8)}`;
const HULL = `${p("hull", "M-104-34H112C104 8 82 22 60 22H-62C-84 22-98-4-104-34Z")}${p("hulld", "M-96-10C-90 12-78 22-62 22H60C82 22 100 10 108-14C70 4-60 6-96-10Z")}${rect("hulll", -109, -40, 226, 9, 4)}`;
const COIL = `${[0, 1, 2].map((i) => `<ellipse cx="${74 + i}" cy="${-46 - i * 5}" rx="22" ry="8" fill="none" stroke="${v("or")}" stroke-width="4"/>`).join("")}`;
const BOAT = `${g("translate(-22 -32)", PEL)}${HULL}`;

/* ---------- The shore, at three heights of the water ---------- */
const SHORES = { mid: "M700 262C660 330 560 400 520 640", high: "M790 262C770 330 716 400 690 640", low: "M560 262C480 300 380 370 330 640" };
const CLIFF = `${p("lay1", "M812 330L826 176C900 160 1100 150 2700 150V360H812Z")}${p("lay2", "M816 290L819 262C1000 250 1400 256 2700 252V296C1400 296 1000 300 816 290Z")}${p("lay3", "M821 236L824 208C1000 198 1400 206 2700 200V226C1400 230 1000 226 821 236Z")}${p("lay4", "M813 324L815 304C1000 312 1400 306 2700 310V334H812Z")}${p("grass", "M820 180C840 160 1000 146 2700 140V166C1200 168 900 176 822 194Z")}${l("rockd", 3, "M880 190l-6 40M960 270l5 36M1060 200l-4 50M900 300l4 26M1150 262l-6 44", ' opacity=".5"')}`;
const SHORE = k("shore", `${k("day", `${FULL("sky")}${rect("skyl", -1500, 130, 4200, 160)}${k("dsun", `${o("sun", 380, 90, 34)}${o("sun", 380, 90, 52, ' opacity=".4"')}`)}`)}${k("eve", `${FULL("eve")}${rect("evel", -1500, 150, 4200, 140)}${o("moon", 420, 208, 34)}${o("moond", 410, 198, 7)}${o("moond", 430, 214, 9)}${o("moond", 414, 224, 5)}`)}
${rect("sand", -1500, 262, 4200, 1500)}${p("sandd", "M700 262H2700V300H760Z", ' opacity=".5"')}${CLIFF}
${k("wet", p("wets", `${SHORES.high}H-1500V262Z`))}${l("sandd", 4, "M820 430h30M880 500h36M780 560h30M900 590h26M980 440h40M1100 520h50")}
${l("sea", 20, "M2700 430C1700 420 1300 340 1000 344C930 350 880 366 850 390S800 430 740 440S640 440 590 470S440 510 340 550")}${l("seal", 5, "M960 346C900 356 860 376 840 396S780 428 730 440M640 448C600 456 580 476 540 488")}
${Object.entries(SHORES).map(([n, d]) => k(`w${n}`, `${p("sea", `${d}H-1500V262Z`)}${p("sead", "M-1500 262H560C400 290-200 300-1500 320Z", ' opacity=".55"')}${l("foam", 6, d)}`)).join("")}${l("seal", 4, "M340 330h40M-40 340h60M120 400h70M210 520h50M-200 470h80")}
${rect("wood", 716, 344, 10, 96, 3)}${rect("ice", 714, 362, 14, 10)}
${k("bmid", `${el("sead", 470, 452, 118, 13, ' opacity=".5"')}${g("translate(470 446)", `${BOAT}${COIL}${l("or", 4, "M94-48C116-44 122-20 118-4")}${l("or", 4, "M56-46C50-30 50-10 50 0")}`)}${FLOAT(588, 452)}${LEADW(524, 480, 0.8)}`)}
${k("bhigh", `${el("sead", 570, 424, 118, 13, ' opacity=".5"')}${g("translate(570 418)", `${BOAT}${COIL}`)}${FLOAT(688 - 40, 366, 11)}`)}
${k("blow", `${el("sandd", 556, 420, 122, 10)}${g("translate(556 398) rotate(3)", `${BOAT}${COIL}${l("or", 4, "M94-50C112-52 126-44 126-22")}${FLOAT(78, -52, 11)}${LEADW(126, 8, 0.9)}`)}`)}
${l("or", 0, "M0 0")}`);

/* ---------- The Earth, from the side that is nearly all sea, and laid flat ---------- */
const LANDS = [
  [[-168, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 72], [-82, 68], [-94, 60], [-80, 52], [-78, 60], [-64, 58], [-56, 52], [-66, 45], [-76, 36], [-81, 26], [-90, 30], [-97, 26], [-95, 18], [-87, 21], [-83, 9], [-92, 14], [-105, 20], [-112, 30], [-124, 40], [-125, 49], [-138, 59], [-152, 59], [-164, 55]],
  [[-80, 8], [-62, 10], [-50, 0], [-35, -6], [-40, -22], [-54, -34], [-66, -46], [-68, -55], [-75, -48], [-71, -20], [-81, -5]],
  [[-52, 62], [-44, 60], [-22, 71], [-22, 82], [-50, 82], [-60, 76]],
  [[-10, 37], [-9, 43], [0, 49], [8, 54], [10, 60], [6, 62], [22, 70], [44, 67], [70, 73], [104, 78], [140, 73], [178, 68], [170, 60], [160, 52], [156, 60], [138, 54], [130, 42], [122, 38], [121, 28], [108, 20], [105, 9], [99, 14], [90, 22], [80, 14], [77, 8], [72, 21], [58, 25], [52, 13], [43, 14], [34, 29], [36, 36], [27, 38], [18, 41], [13, 45], [16, 39], [5, 43]],
  [[-17, 15], [-10, 32], [10, 37], [32, 31], [43, 11], [51, 11], [40, -15], [32, -29], [19, -35], [12, -16], [9, 4], [-8, 5]],
  [[114, -22], [122, -17], [131, -12], [136, -15], [142, -11], [146, -19], [153, -27], [149, -38], [140, -38], [130, -32], [116, -35]],
  [[131, -1], [142, -3], [150, -10], [140, -8]], [[173, -35], [178, -38], [170, -46], [167, -45], [173, -41]], [[130, 31], [140, 35], [142, 43], [136, 36]], [[96, 5], [106, -6], [114, -8], [109, 1], [118, 5], [104, 2]], [[-5, 50], [1, 52], [-4, 58], [-6, 54]], [[44, -25], [50, -15], [47, -25]],
];
const ANT = [...Array(37)].map((_, i) => [-180 + i * 10, -71 - 2 * Math.sin(i * 0.9)]);
const BR = 270, C0 = -160, L0 = -14;
const sphere = ([lon, lat]) => { const a = (lon - C0) * D, b2 = lat * D, c = L0 * D, x = Math.cos(b2) * Math.sin(a), y = Math.sin(b2) * Math.cos(c) - Math.cos(b2) * Math.cos(a) * Math.sin(c), z = Math.sin(b2) * Math.sin(c) + Math.cos(b2) * Math.cos(a) * Math.cos(c); const h = Math.hypot(x, y) || 1, m = z < 0 ? 1 / h : 1; return [r0(x * m * BR), r0(-y * m * BR), z]; };
const fine = (a) => a.flatMap((q, i) => { const n = a[(i + 1) % a.length]; return [0, 0.25, 0.5, 0.75].map((t) => [q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t]); });
const disc = (a) => { const s = fine(a).map(sphere); return s.some((q) => q[2] > 0) ? `M${s.map(([x, y]) => `${x} ${y}`).join("L")}Z` : ""; };
const BALL = k("ball", `${FULL("page")}${g("translate(630 315)", `${o("sead", 0, 0, BR)}${o("sea", -8, -8, BR - 10)}${el("seal", -70, -90, 130, 100, ' opacity=".3"')}<path fill="${v("land")}" stroke="${v("landd")}" stroke-width="2.4" stroke-linejoin="round" d="${LANDS.map(disc).join("")}"/>${el("ice", 0, 249, 82, 20)}<circle r="${BR}" fill="url(#~sh)"/>${FLOAT(26, -84, 11)}`)}`);
const flat = ([lon, lat]) => `${r0(630 + lon * 1.72)} ${r0(300 - lat * 1.72)}`;
const MAP = k("map", `${FULL("page")}${rect("sea", 320, 145, 620, 310, 10)}<g clip-path="url(#~mp)"><path fill="${v("land")}" stroke="${v("landd")}" stroke-width="2" stroke-linejoin="round" d="${LANDS.map((a) => `M${a.map(flat).join("L")}Z`).join("")}"/><path fill="${v("ice")}" d="M${ANT.map(flat).join("L")}L940 460H320Z"/></g>`);

/* ---------- Two cuts through the sea at one scale of depth: 0.05 to the meter, from 60 ---------- */
const Y0 = 60, dep = (m) => r1(Y0 + m * 0.05);
const FA = `M-1500 ${dep(4800)}C-600 ${dep(4600)} 0 ${dep(5000)} 390 ${dep(4800)}L436 ${dep(4500)}L456 ${dep(4000)}L474 ${dep(3900)}L492 ${dep(3200)}L510 ${dep(3300)}L532 ${dep(2500)}L548 ${dep(2900)}L562 ${dep(2550)}L584 ${dep(3100)}L596 ${dep(3000)}L616 ${dep(3682)}L634 ${dep(3750)}L660 ${dep(4500)}C700 ${dep(4900)} 730 ${dep(4900)} 762 ${dep(4800)}C800 ${dep(4500)} 806 ${dep(2600)} 836 ${dep(260)}C860 ${dep(200)} 890 ${dep(180)} 906 ${dep(60)}L934 ${Y0 - 14}L1000 ${Y0 - 30}L1200 ${Y0 - 24}L2700 ${Y0 - 40}V1700H-1500Z`;
const FB = `M-1500 ${dep(5200)}C-600 ${dep(5000)} 0 ${dep(5400)} 420 ${dep(5200)}C540 ${dep(5200)} 610 ${dep(5600)} 650 ${dep(7000)}C672 ${dep(8000)} 688 ${dep(9800)} 700 ${dep(10900)}L712 ${dep(10935)}L720 ${dep(10700)}C730 ${dep(9000)} 746 ${dep(7000)} 772 ${dep(5000)}C790 ${dep(3600)} 806 ${dep(3000)} 826 ${dep(2600)}L852 ${dep(700)}L864 ${Y0 - 12}L880 ${dep(500)}L900 ${dep(2400)}C940 ${dep(3400)} 1200 ${dep(3600)} 2700 ${dep(3500)}V1700H-1500Z`;
const RULER = (x, y, ms, f, w = 4) => `${rect("steel0", x, y, 16, ms[ms.length - 1] * f + 1)}${ms.map((m) => l("ink0", w, `M${x} ${r1(y + m * f)}h16`)).join("")}`;
const SMALLB = (x, y, s, line) => `${line}${g(`translate(${x} ${y}) scale(${s})`, BOAT)}`;
const DEEP = k("deep", `${FULL("skyl")}${WATER("wd", Y0)}${rect("seal", -1500, Y0, 4200, 4)}
${k("fa", `${p("rock", FA)}${l("rockl", 5, FA.slice(0, FA.indexOf("V1700")))}${l("rockd", 4, list(30, (i) => `M${10 + ((i * 211) % 1240)} ${390 + ((i * 67) % 230)}l18 3`), ' opacity=".6"')}${l("ink0", 3, `M352 ${dep(3682)}H806`, ' stroke-dasharray="4 11" opacity=".65"')}${MORE(l("yelw", 7, `M390 ${dep(4800)}L436 ${dep(4500)}L456 ${dep(4000)}L474 ${dep(3900)}L492 ${dep(3200)}L510 ${dep(3300)}L532 ${dep(2500)}L548 ${dep(2900)}L562 ${dep(2550)}L584 ${dep(3100)}L596 ${dep(3000)}L616 ${dep(3682)}L634 ${dep(3750)}L660 ${dep(4500)}C700 ${dep(4900)} 730 ${dep(4900)} 762 ${dep(4800)}C800 ${dep(4500)} 806 ${dep(2600)} 836 ${dep(260)}C860 ${dep(200)} 890 ${dep(180)} 906 ${dep(60)}`))}
${l("or", 4, `M616 ${Y0}V${dep(3682) - 18}`)}${LEADW(616, dep(3682) - 3, 0.5)}${SMALLB(580, Y0, 0.32, "")}${FLOAT(622, Y0, 6)}`)}
${k("fb", `${p("rock", FB)}${p("plate", `M-1500 ${dep(5200)}C-600 ${dep(5000)} 0 ${dep(5400)} 420 ${dep(5200)}C540 ${dep(5200)} 610 ${dep(5600)} 650 ${dep(7000)}C672 ${dep(8000)} 688 ${dep(9800)} 700 ${dep(10900)}L712 ${dep(10935)}L790 760H690L640 ${dep(10200)}C600 ${dep(7900)} 540 ${dep(7300)} 420 ${dep(7300)}C0 ${dep(7500)}-600 ${dep(7100)}-1500 ${dep(7300)}Z`)}${l("rockl", 5, FB.slice(0, FB.indexOf("V1700")))}
${LESS(p("white", `M520 ${dep(10935)}L590 ${dep(6400)}L624 ${dep(5200)}L652 ${dep(3200)}L676 ${dep(2086)}L706 ${dep(3400)}L738 ${dep(5000)}L790 ${dep(7200)}L846 ${dep(10935)}Z`, ` fill-opacity=".3" stroke="${v("white")}" stroke-width="4" stroke-linejoin="round" stroke-dasharray="10 9"`))}${MORE(`${ARROW(470, dep(6250), 0, 110, 15)}${ARROW(664, dep(8900), 68, 70, 13)}`)}
${l("or", 4, `M711 ${Y0}V${dep(10935) - 18}`)}${LEADW(711, dep(10935) - 3, 0.5)}${SMALLB(675, Y0, 0.32, "")}${FLOAT(717, Y0, 6)}`)}
${RULER(330, Y0, [0, 2000, 4000, 6000, 8000, 10000], 0.05)}`);

/* ---------- A soft bottle of air at three depths, with twelve dots of air in each ---------- */
const BO = 128, bw = (t, e, d) => e * (1 - 4 * d * t * (1 - t));
const SOFT = (e, d) => { const side = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((t) => [r1(bw(t, e, d)), r1(-BO + 14 + t * (BO - 14))]); return `<path fill="${v("glass")}" stroke="${v("glassd")}" stroke-width="5" stroke-linejoin="round" d="M-11-150H11L${side.map((q) => q.join(" ")).join("L")}L${side.reverse().map(([x, y]) => `${-x} ${y}`).join("L")}L-11-150Z"/>${rect("hulld", -13, -166, 26, 18, 3)}${PTS("ink0", 7, [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].flatMap((t) => { const w = Math.max(4.2, bw(t, e, d) * 0.5), y = -BO + 14 + t * (BO - 14); return [[-w, y], [w, y]]; }))}`; };
const FISH = `${p("fishd", "M58 0L104-32C98-10 98 10 104 32Z")}${p("fish", "M-92 2C-66-40 10-46 66-4C70 0 70 4 66 6C10 42-66 38-92 2Z")}${p("fishl", "M-92 2C-60 14 20 20 62 8C10 42-66 38-92 2Z")}${p("fishd", "M-30-34C-10-58 20-54 34-26Z")}${p("fishd", "M-14 8C4 4 16 12 18 26C2 26-10 20-14 8Z")}${o("white", -62, -6, 8)}${o("ink0", -64, -5, 4.4)}${l("fishd", 3, "M-88 8C-82 14-74 14-68 10")}${l("fishd", 3, "M-44-20C-36-8-36 8-44 18")}`;
const BOTTLE = k("bottle", `${FULL("sky")}${rect("skyl", -1500, 40, 4200, 70)}${WATER("wb", 110)}${rect("foam", -1500, 108, 4200, 4)}${l("or", 5, "M640 96V600")}
${g("translate(486 112) scale(.58)", BOAT)}${l("or", 4, "M545 82C580 70 620 76 640 96")}${FLOAT(640, 108, 11)}
${g("translate(700 186)", SOFT(36, 0))}${g("translate(700 396)", SOFT(32, 0.656))}${g("translate(700 606)", SOFT(28, 0.857))}${l("or", 4, "M640 130L690 34M640 336L690 244M640 546L690 454")}
${rect("steel0", 330, 110, 16, 440)}${l("ink0", 4, "M330 110h16M330 320h16M330 530h16")}${MORE(`${g("translate(480 420)", FISH)}${o("foam", 372, 380, 5)}${o("foam", 366, 360, 4)}`)}`);

/* ---------- How far the light goes: 0.45 to the meter, from 40 ---------- */
const TUNA = `${p("fishd", "M54 0L84-26C80-8 80 8 84 26Z")}${p("fish", "M-80 0C-50-26 20-26 62-2V2C20 24-50 24-80 0Z")}${p("fishl", "M-80 0C-40 8 20 10 62 2C20 24-50 24-80 0Z")}${p("fishd", "M-10-22L6-40L14-20ZM-6 18L8 36L16 16Z")}${o("ink0", -58, -4, 3.4)}`;
const SHRIMP = l("pink", 11, "M-24-6C-10-16 14-14 24 2C28 12 22 20 14 22") + l("pink", 3, "M-24-6C-44-18-60-14-70-4M-24-4C-42-6-54 2-60 12M-10 2l-4 12M0 2l-2 13M10 4v13") + o("ink0", -22, -8, 2.6);
const HATCHET = `${p("fishl", "M-30-6C-14-24 12-22 22-6L40-18V14L20 4C12 26-10 34-20 24C-30 14-34 4-30-6Z")}${p("fishd", "M-30-6C-14-24 12-22 22-6C6-12-14-12-30-6Z")}${o("white", -16, -4, 7)}${o("ink0", -17, -5, 4)}`;
const ANGLER = `${l("fishd", 3, "M-10-24C-18-50-46-56-56-38")}${o("glow", -57, -34, 14, ' opacity=".35"')}${o("glow", -57, -34, 6)}${p("fishd", "M30-4L56-20V18L30 8Z")}${p("fishd", "M-38 2C-34-28 14-34 34-6C36 6 32 12 26 16C6 32-32 28-38 2Z")}${o("white", -16, -8, 5)}${o("ink0", -17, -8, 2.8)}${l("ink0", 2.6, "M-37 6C-28 12-20 12-12 8")}`;
const SQUID = `${p("squid", "M-60 0C-30-22 20-20 40-10V10C20 20-30 22-60 0Z")}${p("squid", "M-60 0L-40-26L-20-14ZM-60 0L-40 26L-20 14Z")}${l("squid", 5, "M40-8C60-14 74-6 92-14M40-2C62-4 76 4 96-2M40 4C60 6 74 12 94 8M40 9C58 14 70 22 86 20")}${o("white", 30, -3, 6)}${o("ink0", 31, -3, 3.6)}`;
const ZONES = k("zones", `${FULL("skyl")}${WATER("wz", 40)}${rect("foam", -1500, 38, 4200, 4)}${PTS("weed", 5, [...Array(90)].map((_, i) => [350 - 320 + ((i * 0.618) % 1) * 1240, 48 + ((i * 0.7549) % 1) * 66]).filter(([x, y]) => x < 350 || x > 576 || y < 70))}
${l("or", 4, "M640 40V594")}${LEADW(640, 612, 0.6)}${g("translate(614 40) scale(.22)", BOAT)}${FLOAT(644, 40, 6)}
${g("translate(810 90) scale(.8)", TUNA)}${MORE(`${g("translate(760 250) scale(.8)", SHRIMP)}${g("translate(850 370)", HATCHET)}${g("translate(780 560) scale(.8)", ANGLER)}${g("translate(500 566) scale(.75)", SQUID)}`)}${RULER(330, 40, [0, 200, 1000], 0.45)}${rect("steel0", 330, 490, 16, 140)}${l("ink0", 4, "M330 490h16")}`);

/* ---------- Four of the colors of the light ---------- */
const COLORS = k("colors", `${FULL("skyl")}${WATER("wc", 90)}${rect("foam", -1500, 88, 4200, 4)}${o("sun", 860, 30, 40)}${["red", "yel", "grn", "blu"].map((c, i) => `<rect x="${360 + i * 72}" y="0" width="60" height="${[190, 330, 440, 620][i]}" fill="url(#~c${i})"/>`).join("")}
<path d="M760 90V560" stroke="url(#~od)" stroke-width="9" fill="none" stroke-linecap="round"/>${LEADW(760, 592, 1)}${g("translate(714 90) scale(.46)", BOAT)}${FLOAT(768, 90, 9)}`);
const GLASS = k("glass", `${FULL("sky")}${rect("skyl", -1500, 90, 4200, 160)}${rect("sea", -1500, 230, 4200, 1500)}${rect("sead", -1500, 230, 4200, 60, 0, ' opacity=".6"')}${l("seal", 5, "M340 320h70M560 300h60M400 470h80M120 380h90M1000 330h90M620 520h40M1080 480h70M200 540h80")}${el("sead", 480, 410, 120, 13, ' opacity=".5"')}${g("translate(480 404)", `${BOAT}${COIL}`)}${FLOAT(612, 412, 12)}
${p("rockd", "M660 640C680 560 740 530 830 528S1000 552 1060 640V1700H660Z")}${p("rockl", "M700 560C740 538 800 530 850 530C930 532 980 552 1010 580C900 552 780 548 700 560Z")}${p("foam", "M770 330H890L876 536Q874 546 864 546H796Q786 546 784 536Z", ' opacity=".28"')}${p("glass", "M777 392H883L874 530Q872 538 864 538H796Q788 538 786 530Z", ' opacity=".5"')}${rect("foam", 777, 390, 106, 4)}${l("foam", 5, "M768 326L784 536Q786 546 796 546H864Q874 546 876 536L892 326")}${l("foam", 6, "M796 350L804 470", ' opacity=".7"')}`);

/* ---------- The salt: from rock, by a river, to the sea ---------- */
const RIVER = "M962 168C930 200 900 210 880 240S850 290 820 306S770 340 736 352";
const SALT = k("salt", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1000)}${WATER("ws", 352)}${p("rock", "M-1500 572H250C330 568 380 564 430 560C560 548 600 432 740 362L800 330L2700 300V1700H-1500Z")}${l("sandl", 26, "M-1500 572H250C330 568 380 564 430 560C560 548 600 432 742 362")}${p("rock", "M738 351C786 330 830 280 870 230S940 130 990 96L1040 66L1110 130L1200 170L2700 220V1700H800L752 380Z")}${p("rockd", "M1040 66L1110 130L1200 170L2700 220V600L1300 420C1200 330 1100 200 1040 66Z", ' opacity=".5"')}${l("seal", 5, "M-1500 352H738")}${l("grass", 9, "M742 348C790 326 834 280 872 230")}${l("sea", 17, RIVER)}${l("seal", 5, RIVER)}
${g("translate(850 74)", p("cloudd", "M-96 24C-126 20-122-18-92-20C-86-54-46-64-26-44C-6-74 52-66 58-34C94-44 122-10 98 24Z") + p("cloud", "M-88 12C-112 8-110-16-88-20C-82-46-48-54-28-36C-8-62 44-56 50-28C80-36 104-12 90 8Z"))}${l("rain", 4, list(20, (i) => `M${776 + ((i * 0.5698) % 1) * 150} ${112 + ((i * 0.7549) % 1) * 74}v12`))}
${PTS("salt", 7, [[944, 190], [900, 220], [874, 256], [846, 294], [806, 318], [764, 344]])}${PTS("saltd", 6, [[930, 168], [896, 200], [914, 246], [880, 286]])}
${MORE(`${PTS("salt", 7, [...Array(150)].map((_, i) => { const x = 20 + ((i * 0.5698) % 1) * 690, y = 368 + ((i * 0.7549) % 1) * 170; return [x, y]; }).filter(([x, y]) => y < (x < 440 ? 540 : 540 - (x - 440) * 0.66)))}${p("rockd", "M356 560L372 500H396L414 560Z")}${l("glassd", 8, "M384 494C376 476 394 462 384 440S396 410 388 394", ' opacity=".8"')}${PTS("salt", 7, [[378, 470], [392, 446], [380, 420], [394, 402]])}`)}`);

/* ---------- Cold water sinks, and creeps along the floor ---------- */
const COLD = k("cold", `${FULL("sky")}${rect("skyl", -1500, 30, 4200, 80)}<rect x="-1500" y="110" width="4200" height="1700" fill="url(#~wk)"/><rect x="-1500" y="110" width="4200" height="480" fill="url(#~wm)"/>${rect("foam", 480, 108, 2300, 4)}${p("rock", "M-1500 560C-600 548 200 566 640 556S1800 566 2700 552V1700H-1500Z")}${l("rockd", 5, "M400 600l24 4M560 590l28 5M760 604l24 4M900 590l28 4M200 596l24 4M1100 598l26 4")}
${p("ice", "M-1500 84H420L470 92L500 110L486 132H-1500Z")}${p("iced", "M-1500 118H494L486 134H-1500Z")}${PTS("salt", 7, [[350, 150], [380, 162], [410, 148], [440, 164], [366, 190], [400, 206], [430, 192], [380, 236], [412, 250], [360, 262], [396, 296], [420, 330]])}
${ARROW(390, 180, 90, 130, 17)}${ARROW(440, 200, 82, 130, 17)}${MORE(`${ARROW(430, 500, 0, 90, 17)}${ARROW(580, 508, 0, 90, 17)}${ARROW(730, 504, 0, 90, 17)}${ARROW(910, 170, 180, 150, 17)}${ARROW(700, 164, 180, 150, 17)}`)}`);

/* ---------- The wind on the water ---------- */
const WAVY = (y, a, w, n = 0) => `M${-1500 + n} ${y}${list(Math.ceil(4300 / w), () => `q${w / 4} ${-2 * a} ${w / 2} 0t${w / 2} 0`)}`;
const GUST = (x, y, s = 1) => l("white", 6, `M${x} ${y}h${120 * s}c30 0 30-34 6-34c-16 0-20 14-10 20M${x + 26} ${y + 22}h${130 * s}`);
const WIND = k("wind", `${FULL("sky")}${rect("skyl", -1500, 150, 4200, 160)}${GUST(340, 130)}${GUST(500, 70, 0.8)}${GUST(150, 220)}${GUST(960, 140)}
${LESS(`${p("sea", `${WAVY(330, 3, 34)}V1700H-1500Z`)}${l("seal", 4, `${WAVY(332, 3, 34)}`)}${l("sead", 4, list(60, (i) => `M${10 + ((i * 97) % 1240)} ${356 + ((i * 53) % 250)}q7-6 14 0t14 0`), ' opacity=".7"')}${g("translate(660 338)", `${BOAT}${COIL}`)}${p("sea", "M540 352H790V372H540Z")}${l("or", 4, "M754 292C790 300 800 320 812 338")}${FLOAT(816, 340, 13)}`)}
${MORE(`${p("sead", `${WAVY(316, 9, 170, 40)}V1700H-1500Z`)}${g("translate(660 340) rotate(-2)", `${BOAT}${COIL}`)}${p("sea", `${WAVY(352, 11, 210)}V1700H-1500Z`)}${l("foam", 5, WAVY(352, 11, 210), ' opacity=".8"')}${p("sead", `${WAVY(440, 12, 250, 90)}V1700H-1500Z`, ' opacity=".45"')}${p("deep", `${WAVY(530, 12, 280, 20)}V1700H-1500Z`, ' opacity=".4"')}${l("or", 4, "M752 296C790 300 806 322 818 334")}${FLOAT(822, 338, 13)}`)}`);

/* ---------- One wave, 570 long and 57 high, and the circle that the float goes around ---------- */
const WL = 570, AMP = 28.5, FX = 520, WY = 250;
const SWELL = `M${FX - WL * 4} ${WY + 0}${[...Array(8 * 24 + 1)].map((_, i) => { const x = FX - WL * 4 + (i * WL) / 24; return `L${r1(x)} ${r1(WY - AMP * Math.cos(((x - FX) / WL) * 2 * Math.PI))}`; }).join("")}`;
const RING = (x, y, r, w = 4) => `<circle cx="${x}" cy="${y}" r="${r1(r)}" fill="none" stroke="${v("white")}" stroke-width="${w}" ${r > 12 ? ' stroke-dasharray="7 7"' : ""}/>`;
const WAVE = k("wave", `${FULL("sky")}${rect("skyl", -1500, 60, 4200, 160)}<g class="se-bob">${g(`translate(${FX + WL / 2 + 10} ${WY + AMP + 4}) scale(1)`, `${BOAT}${COIL}`)}</g><g class="se-swell">${p("sea", `${SWELL}V1700H-3000Z`, ' opacity=".93"')}${l("foam", 5, SWELL)}</g>${rect("deep", -1500, 420, 4200, 1300, 0, ' opacity=".35"')}
${MORE(`${RING(FX, WY, AMP)}${RING(FX, WY + 95, AMP * 0.35, 3.4)}${RING(FX, WY + 190, AMP * 0.123, 3)}${RING(FX - 150, WY + 95, AMP * 0.35, 3.4)}${RING(FX + 150, WY + 95, AMP * 0.35, 3.4)}${RING(FX - 150, WY + 190, AMP * 0.123, 3)}${RING(FX + 150, WY + 190, AMP * 0.123, 3)}${[[AMP, 0], [0, AMP], [-AMP, 0]].map(([x, y]) => `<circle cx="${FX + x}" cy="${WY + y}" r="12" fill="${v("or")}" opacity=".6"/>`).join("")}${ARROW(556, 172, 0, 150, 18)}`)}${LESS(ARROW(FX + 26, WY - AMP - 44, 0, 74, 13))}
${k("cord", l("or", 4, `M${FX + 10} ${WY - AMP + 4}C${FX + 50} ${WY + 40} ${FX + 130} ${WY + 64} ${FX + 190} ${WY - 3}`))}<g class="se-spin">${FLOAT(0, -AMP, 17)}</g>`);

/* ---------- The pulls, seen from above the north, with the Sun at the left and the Moon at the right ---------- */
const TIDE = k("tide", `${FULL("night")}${PTS("white", 3, [...Array(46)].map((_, i) => [8 + ((i * i * 0.3719 + i * 0.5698) % 1) * 1250, 14 + ((i * 0.7549) % 1) * 600]))}${el("sea", 610, 315, 142, 100)}${el("seal", 610, 315, 142, 100, ' opacity=".25"')}${o("land", 610, 315, 88)}${o("sead", 610, 315, 88, ' opacity=".55"')}${p("land", "M560 270C590 250 640 254 654 280C640 300 640 330 616 336C584 340 560 316 552 296ZM640 350C660 340 684 352 676 366C664 384 640 376 636 364Z")}${o("ice", 610, 315, 18)}${FLOAT(610, 405, 8)}
${o("moon", 880, 315, 28)}${o("moond", 872, 306, 6)}${o("moond", 888, 322, 8)}${LESS(`${ARROW(700, 315, 0, 84, 15)}${ARROW(610, 288, 0, 60, 15)}${ARROW(520, 315, 0, 38, 15)}`)}${MORE(`${o("sun", 380, 315, 48)}${o("sun", 380, 315, 58, ' opacity=".3"')}${l("white", 3, "M444 315H462M758 315H846", ' stroke-dasharray="3 11"')}`)}`);

const VIEWS = { shore: SHORE, ball: BALL, map: MAP, deep: DEEP, bottle: BOTTLE, zones: ZONES, colors: COLORS, glass: GLASS, salt: SALT, cold: COLD, wind: WIND, wave: WAVE, tide: TIDE };
const TG = (x, y, t, c = "ink0", a = "middle") => T(x, y, 26, t, c, a);
const PLATE = (x, y, w, t) => rect("white", x - w / 2, y - 27, w, 37, 6) + TG(x, y, t);
const num = (y, t) => TG(356, y + 9, t, "white", "start");
const NAMES = {
  map: `${TG(408, 312, "Pacific", "white")}${TG(553, 258, "Atlantic", "white")}${TG(766, 356, "Indian", "white")}${TG(630, 408, "Southern", "white")}${TG(650, 168, "Arctic", "white")}`,
  deep: [0, 2000, 4000, 6000, 8000, 10000].map((m) => num(dep(m) + (m ? 0 : 12), m ? `${m / 1000},000` : "0 m")).join(""),
  fa: `${LESS(PLATE(700, dep(3682) - 40, 118, "3,682 m"))}${MORE(`${PLATE(546, dep(2500) - 34, 140, "mountains")}${PLATE(716, dep(4800) + 52, 76, "plain")}`)}`,
  fb: `${LESS(PLATE(812, dep(9800), 132, "10,935 m"))}${MORE(`${PLATE(800, dep(9800), 94, "trench")}${PLATE(536, dep(7600) + 40, 80, "plate")}`)}`,
  bottle: `${num(122, "0 m")}${num(320, "10 m")}${num(530, "20 m")}`,
  zones: `${num(54, "0 m")}${num(130, "200 m")}${num(490, "1,000 m")}${TG(480, 98, "sunlight zone", "white")}${MORE(`${TG(480, 310, "twilight zone", "white")}`)}`,
  cold: `${PLATE(380, 72, 56, "ice")}${PLATE(860, 72, 82, "warm")}`,
  tide: `${TG(610, 206, "Earth", "white")}${TG(880, 268, "Moon", "white")}${MORE(TG(380, 246, "Sun", "white"))}`,
};
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
export const svg = `<svg class="se-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>${CLIP("mp", '<rect x="320" y="145" width="620" height="310" rx="10"/>')}${CLIP("sl", '<path d="M-1500 340H742C600 420 560 536 430 548C380 552 330 556 250 560H-1500Z"/>')}${GRAD("wd", 60, 620, [0, "sea"], [0.3, "deep"], [1, "abyss"])}${GRAD("wb", 110, 640, [0, "sea"], [1, "sead"])}${GRAD("wz", 40, 620, [0, "sea"], [0.13, "sead"], [0.24, "deep"], [0.55, "abyss"], [0.82, "black"], [1, "black"])}${GRAD("wc", 90, 640, [0, "sead"], [0.5, "deep"], [1, "abyss"])}${GRAD("ws", 352, 580, [0, "sea"], [1, "sead"])}${GRAD("wk", 110, 570, [0, "sead"], [1, "deep"])}<radialGradient id="~wm" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(1400 110) scale(900 230)"><stop stop-color="${v("warm")}" stop-opacity=".95"/><stop offset=".55" stop-color="${v("warm")}" stop-opacity=".85"/><stop offset="1" stop-color="${v("warm")}" stop-opacity="0"/></radialGradient>${["red", "yel", "grn", "blu"].map((c, i) => GRAD(`c${i}`, 0, [190, 330, 440, 620][i], [0, c, 0.95], [0.45, c, 0.8], [1, c, 0])).join("")}${GRAD("od", 90, 560, [0, "or"], [0.25, "or"], [0.7, "dull"], [1, "dull"])}<radialGradient id="~sh" cx=".36" cy=".32" r=".72"><stop offset=".5" stop-color="${v("ink0")}" stop-opacity="0"/><stop offset="1" stop-color="${v("ink0")}" stop-opacity=".3"/></radialGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".se-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, x)}${sel(b2, y)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--se-ink0:#1B1A2A;--se-white:#FBFAF7;--se-or:#F58220;--se-ord:#A94F05;--se-dull:#3B3A44;--se-night:#141B33;--se-steel0:#C9D0D9;--se-yelw:#FBFAF7;--se-glow:#CFF3E4;--se-pink:#C58E9B;--se-squid:#A8798E;--se-saltd:#2E2C33;--se-sandl:#B9AA8C}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S} .se-ndeep text{paint-order:stroke;stroke:${v("ink0")};stroke-opacity:.55;stroke-width:5px;stroke-linejoin:round}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.se-${n}`).join()},.se-more,.se-eve,.se-wet,.se-whigh,.se-wlow,.se-bhigh,.se-blow,.se-fb,${Object.keys(NAMES).map((n) => `.se-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.se-${n}`, SHOW)).join("")}${on("step", [1], ".se-more", SHOW)}${on("step", [1], ".se-less", HIDE)}
${on("tide", ["high"], ":is(.se-whigh,.se-bhigh)", SHOW)}${on("tide", ["low"], ":is(.se-wlow,.se-blow,.se-eve,.se-wet)", SHOW)}${on("tide", ["high", "low"], ":is(.se-wmid,.se-bmid)", HIDE)}${on("tide", ["low"], ".se-day", HIDE)}${on("tide", ["high"], ".se-dsun", "transform:translate(250px,-34px)")}
${on("floor", ["b"], ".se-fb", SHOW)}${on("floor", ["b"], ".se-fa", HIDE)}
${["map", "deep", "bottle", "zones", "cold", "tide"].map((n) => on("view", [n], `.se-n${n}`, SHOW)).join("")}${two("view", "deep", "floor", "a", ".se-nfa")}${two("view", "deep", "floor", "b", ".se-nfb")}
${S} .se-spin{transform:translate(${FX}px,${WY}px)}
${S}.is-live${sel("view", "wave")}${sel("step", 1)} .se-swell{animation:se-swell 4s linear 1}@keyframes se-swell{0%{transform:translateX(-${WL}px)}}
${S}.is-live${sel("view", "wave")}${sel("step", 1)} .se-bob{animation:se-bob 4s ease-in-out 1}@keyframes se-bob{50%{transform:translateY(-${AMP * 2}px)}}
${S}.is-live${sel("view", "wave")}${sel("step", 1)} .se-cord{animation:se-cord 4s linear 1}@keyframes se-cord{6%,94%{opacity:0}}
${S}.is-live${sel("view", "wave")}${sel("step", 1)} .se-spin{animation:se-spin 4s linear 1}@keyframes se-spin{0%{transform:translate(${FX}px,${WY}px) rotate(-360deg)}100%{transform:translate(${FX}px,${WY}px) rotate(0deg)}}
${S}${sel("names", "off")} .se-names{opacity:0}${S}[data-box="narrow"] .se-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "shore", tide: "mid", floor: "a", step: 0 };
export const story = {
  id: "ocean", title: "The sea", after: "", ages: "Age 11 and up", grain: "line",
  about: "A pelican lets down a weight on an orange line, and an orange float rides the waves and the tide.",
  start: { set: { ...START }, look: "A calm sea in the morning, with a low shore at the right. A pelican sits in a small boat and holds a coil of orange line. An orange float hangs at one end of the line, and a gray weight at the other." },
  pages: [
    { lines: ["A single ocean covers about 71% of the Earth."], beats: [
      b(0, 5, { view: "ball" }, "This side of the Earth is nearly all water. An orange dot marks the boat, and is drawn far too large. The ocean is also called the sea.", "", "turn"),
      b(0, 8, { view: "map" }, "People give its parts five names: the Pacific, the Atlantic, the Indian, the Southern, and the Arctic. But they are all joined, and water passes from each to the others.", "", "pop")] },
    { lines: ["On average the sea is about 3,682 meters deep, and its floor has mountains."], beats: [
      b(0, 8, { view: "deep", floor: "a", step: 0 }, "The float stays by the boat, and the weight goes down on the orange line. Here it touches the floor at 3,682 meters. The slopes are drawn far too steep.", "", "low"),
      b(0, 13, { step: 1 }, "Near land the sea is shallow. Then the floor goes down to a wide plain, and far from land a long line of mountains rises from it. So the middle is not the deepest part.", "", "pop")] },
    { lines: ["Its deepest known place is about 10,935 meters down, in a trench."], beats: [
      b(0, 7, { floor: "b", step: 0 }, "This is the western Pacific, and the line goes nearly three times as deep as before. If the highest mountain on land stood here, its top would be about 2 kilometers under water.", "", "low"),
      b(0, 11, { step: 1 }, "A trench is a long, narrow valley in the floor. It lies where one plate goes down under another, and that is often near the edge of an ocean.", "", "pop")] },
    { lines: ["Every 10 meters of depth adds as much pressure as all the air above."], beats: [
      b(0, 8, { view: "bottle", step: 0 }, "A soft bottle of air is closed at the top of the sea and tied to the line. At 10 meters its air is squeezed into half the room, and at 20 meters into a third. The bottle is drawn far too large.", "", "turn"),
      b(0, 13, { step: 1 }, "A fish, drawn too large as well, has no such trouble. It is mostly water, which hardly shrinks at all, and what is inside it presses back. Many animals live in the deep, and are not crushed.", "", "pop")] },
    { lines: ["Hardly any sunlight goes below 200 meters, and none goes below 1,000."], beats: [
      b(0, 5, { view: "zones", step: 0 }, "The top 200 meters are the sunlight zone. Seaweed and the tiny green life of the sea can grow only here, where there is light enough. The animals are drawn far too large.", "", "turn"),
      b(0, 11, { step: 1 }, "Next comes the twilight zone, and below 1,000 meters it is dark even at noon. Squid and anglerfish live there. Many animals of the deep make a little light of their own.", "", "low")] },
    { lines: ["Water takes in the red part of sunlight, so deep water looks blue."], beats: [
      b(0, 7, { view: "colors", step: 0 }, "Four of the colors in sunlight go down into the sea. Red is gone first, then yellow, then green, and blue goes deepest. So the orange line looks dull and dark far down.", "", "bright"),
      b(0, 12, { view: "glass" }, "A little of the blue comes back up, and that is what is seen. The sky is not the cause. In a glass, sea water looks clear, for there is too little of it to take in much light.", "", "turn")] },
    { lines: ["Rain wears salt from rocks on land, and rivers carry it to the sea."], beats: [
      b(0, 6, { view: "salt" }, "The bits are far too small to see, and are drawn as gray dots. There are so few of them in a river that its water tastes fresh.", "", "turn"),
      b(0, 13, { step: 1 }, "Vapor leaves the sea and the salt stays, so it gathered over a very long time. Some comes from hot openings in the sea floor too. Today about as much settles on the floor as comes in.", "", "pop")] },
    { lines: ["Cold, salty water is heavier, so it sinks, and deep currents carry it far."], beats: [
      b(0, 7, { view: "cold", step: 0 }, "This is a cut through the sea from the icy north, at the left, to warmer parts. As the sea freezes, most of the salt stays in the water below the ice, and makes it heavier. How much salt water holds is called its salinity.", "", "turn"),
      b(0, 13, { step: 1 }, "A current is water that moves from one place to another. This one creeps along for hundreds of years. So the deep sea is cold even where the top is warm.", "", "low")] },
    { lines: ["Wind that blows over the sea makes most of its waves."], beats: [
      b(0, 5, { view: "wind", step: 0 }, "The morning was calm. Now a wind blows from the left, and drags on the top of the water. It raises small ripples first.", "", "turn"),
      b(0, 10, { step: 1 }, "The ripples grow into waves. Large waves come only where the wind is strong, blows for a long time, and has much open water to cross.", "", "pop")] },
    { lines: ["A wave carries energy far, but leaves the water nearly where it was."], beats: [
      b(0, 3, { view: "wave", step: 0 }, "The orange float is on the water beside the boat. A wave comes from the left, lifts the float, and moves it a little to the right.", "", "turn"),
      b(0, 12, { step: 1 }, "Then the float went down and back to the left, so it has gone around in a circle. The wave has gone on toward the shore without it. Deeper down, the water goes around in smaller circles.", "", "bright")] },
    { lines: ["The pulls of the Moon and the Sun make tides in the sea."], beats: [
      b(0, 4, { view: "tide", step: 0 }, "The Moon pulls on the whole Earth, land and sea. It pulls hardest on the near side, and least on the far side. That stretches the sea a little both ways, toward the Moon and away from it.", "", "turn"),
      b(0, 12, { step: 1 }, "The Sun does this too, but not quite half as much. Here the Sun, the Earth, and the Moon are in one line. Their sizes and distances are not true, and the sea is drawn far too high.", "", "pop")] },
    { lines: ["On most shores the tide is high twice in about a day, and low twice."], beats: [
      b(0, 6, { view: "shore", tide: "high", step: 0 }, "It is noon, and the water is high on the shore. The next high tide will come about 12 hours and 25 minutes later. A few shores have only one in a day.", "", "turn"),
      b(0, 14, { tide: "low" }, "About 6 hours have gone by. The water is low, the boat lies on the sand, and the pelican winds up his orange line. The full Moon comes up over the sea.", "The same shore in the evening, at low water. The boat lies on the wet sand, and the pelican winds up the orange line, with the float and the weight beside him. A stream runs down past a low cliff of layered rock. Far out, the full Moon comes up over a quiet sea.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
