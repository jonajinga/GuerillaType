/* Volcanoes and earthquakes: the third unit of The Earth (plans/the-earth.md).

   How they work, and never the harm they have done: no house, road, or tree is ever near, nobody is hurt or afraid,
   nothing burns, no sky is red, and the picture does not shake. A gecko on a far hill watches one small cone grow. At
   0.46 to the meter it is 40 meters tall, then 60, 100, and 300, always at 32 degrees, and it never shrinks.

   The ball, its coasts, the edges of the plates, and two of the views from the side are those of Inside the Earth, and
   come from its file. Of the sixty dots on the ball 57 lie on the edges, which is 95 in 100. The three kinds of volcano
   stand on one line at one scale, 3.2 to the kilometer, and the cinder cone is a dot there with a glass over it.

   The state, on the root:
     data-view    plain, deep, where, hot, comp, shield, three, flow, fault, bench, pen, dots
     data-cone    a, b, c, d, e       how far the gecko's cone has grown; e is quiet, with green on it
     data-air     thread, 0, cloud, cinders, none     what comes out of it
     data-pipe    0, 1, 2, 3          the ground cut open: the opening, the conduit, a second vent
     data-mark    0, 1                the bar of 300 meters, and the angle
     data-step    0, 1                the second part of a picture
     data-names   off                 the check takes the names away */
import { globe } from "./inside.mjs";

const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round, D = Math.PI / 180;
const v = (n) => `var(--vo-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C", paper: "#FFFDF4", paperd: "#D5CDB8", lit: "#FFE08A",
  sky: "#BFE2F1", skyl: "#E1F1F7", eve: "#C6C4E2", evel: "#FBE6C8", hill: "#9CC981", grass: "#86BA68", grassd: "#6A9D50", plain: "#C9BF8C", plaind: "#B0A574", stone: "#B9AFA4", stoned: "#958A7E", stonel: "#D3CAC0",
  soil: "#8A6547", rock: "#9A8E84", rockl: "#B6AAA0", rockd: "#7D7269", soft: "#DDB58C", man: "#C9986B", stiff: "#A8876B", stiffd: "#8E7059", bas: "#5A5E6B", basl: "#7B8090", plume: "#E3A269", mag: "#F07A2C", magl: "#FFB04A", magd: "#C8501B", crust: "#3D3A42", crustl: "#5B5762",
  cin: "#54464A", cind: "#43373B", cinl: "#75636A", ash: "#A79C93", ashl: "#C4BAB1", steam: "#FFFFFF", steamd: "#D9DEE6", water: "#8CCBE6", waterd: "#5FA9CB", sea: "#4F9FD0", seal: "#74B8E0", sead: "#3C84B4", land: "#8DBB62", landd: "#719D4A", ice: "#EEF5F9",
  sa: "#E2C48E", sad: "#C9A56A", sal: "#EFD9AE", mud: "#A07F5E", mudd: "#86684B", wood: "#A5744B", woodd: "#7B5334", woodl: "#C69468", wall: "#D9E3EC", walld: "#C1CEDB", steel: "#8C97A6", steell: "#C6CED8", red: "#C2473A",
  ge: "#7DB06A", ged: "#5C8C4C", gel: "#C9E0A8", ges: "#E8A24A" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8", paper: "#EFEBDD", paperd: "#B3AB95", lit: "#FFD36A",
  sky: "#4A7D9B", skyl: "#6C99B2", eve: "#4C5582", evel: "#8E83A6", hill: "#5F8B54", grass: "#527E47", grassd: "#426A39", plain: "#8D8459", plaind: "#776F49", stone: "#8E857B", stoned: "#6F675E", stonel: "#A9A096",
  soil: "#68492F", rock: "#7D7269", rockl: "#978C82", rockd: "#625950", soft: "#BC9670", man: "#AB7F57", stiff: "#8B6E57", stiffd: "#725A47", bas: "#4A4E5A", basl: "#6B7080", plume: "#C58650", mag: "#E26C22", magl: "#F7A23D", magd: "#A8410F", crust: "#2C2A31", crustl: "#4A4651",
  cin: "#43373B", cind: "#33292D", cinl: "#615259", ash: "#877D75", ashl: "#A3998F", steam: "#E6EBF2", steamd: "#B4BCC9", water: "#4F93B1", waterd: "#397590", sea: "#3B80AC", seal: "#5B9CC4", sead: "#2C678D", land: "#739C50", landd: "#5B803C", ice: "#D3DEE6",
  sa: "#BDA172", sad: "#A08250", sal: "#D0BB90", mud: "#80644A", mudd: "#6A523B", wood: "#83593B", woodd: "#5C3D29", woodl: "#A1754F", wall: "#33425F", walld: "#2A3751", steel: "#7C8797", steell: "#B4BDC8", red: "#D05B4C",
  ge: "#6A9A59", ged: "#4C763E", gel: "#AFC78F", ges: "#D08F3B" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--vo-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("vo-more", s), LESS = (s) => k("vo-less", s);
const PUSH = (x, y, a, s = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, `<path fill="${v("lit")}" stroke="${v("ink0")}" stroke-width="4" stroke-linejoin="round" d="M-46-13H4V-30L44 0L4 30V13H-46Z"/>`);

/* ---------- The gecko, on his stone, looking to the right ---------- */
const TOES = (x, y, s = 1) => `${l("ged", 5, `M${x} ${y}l${-8 * s} 9M${x} ${y}l${1 * s} 11M${x} ${y}l${10 * s} 7`)}${[[-8, 9], [1, 11], [10, 7]].map(([a, b]) => o("ged", x + a * s, y + b, 3.6)).join("")}`;
const GECKO = `${l("ged", 13, "M-52-20C-84-8-104-24-98-46C-94-60-78-60-76-48")}${l("ge", 9, "M-52-22C-82-11-100-25-96-44")}${l("ged", 10, "M-34-14L-44 0M26-16L38-2")}${TOES(-44, 0)}${TOES(38, -2)}${p("ge", "M-60-16C-58-42-26-54 8-48C34-44 46-32 42-18C30-4-46-4-60-16Z")}${p("gel", "M-50-13C-30-4 24-4 40-16C24-14-26-12-50-13Z")}${l("ged", 11, "M-22-14L-16 2M8-14L16 1")}${TOES(-16, 1)}${TOES(16, 0)}${[[-40, -30], [-24, -38], [-6, -40], [12, -38], [-32, -22], [-12, -28], [8, -26], [26, -30]].map(([x, y]) => o("ges", x, y, 3.4)).join("")}
${p("ge", "M28-32C30-60 56-70 80-62C98-56 108-46 106-38C98-28 60-20 38-24C32-26 28-28 28-32Z")}${p("gel", "M104-37C92-30 62-24 42-26C58-32 84-36 104-37Z")}${l("ged", 2.4, "M104-38C94-34 82-34 74-37")}${o("ink0", 99, -46, 1.6)}`;
const OPEN = `${o("white", 72, -53, 9)}${el("ink0", 74, -53, 3, 7)}${o("white", 75, -56, 1.6)}`, DOZE = `${o("ged", 72, -53, 9)}${p("white", "M64-51H80C78-45 66-45 64-51Z")}${el("ink0", 74, -49.4, 2.6, 2.4)}`;

/* ---------- The plain, and the cone that grows on it ---------- */
const G = 316, C = 700, M = 0.46;
const CONE = (h, extra = "") => { const H = r1(h * M), t = r1(40 * M), b2 = r1((1.6 * h + 40) * M), y = r1(G - H), dip = r1(Math.min(14, H * 0.3)); return `${p("cin", `M${C - b2} ${G + 1}L${C - t} ${y}Q${C} ${r1(y + dip)} ${C + t} ${y}L${C + b2} ${G + 1}Z`)}${p("cind", `M${C + t} ${y}L${C + b2} ${G + 1}H${r1(C + b2 * 0.3)}L${r1(C + t * 0.4)} ${r1(y + dip * 0.6)}Z`, ' opacity=".7"')}${list(Math.floor(h / 28), (i) => l("cinl", 2.4, `M${r1(C - t - 1.6 * M * (i * 26 + 14))} ${r1(y + M * (i * 26 + 14) + 6)}l${r1(1.6 * 6)}-6`, ' opacity=".8"'))}${extra}`; };
const CONES = { a: CONE(40), b: CONE(60), c: CONE(100), d: CONE(300), e: CONE(300, `${l("grassd", 4.5, list(170, (i) => { const q = ((i * 0.618) % 1) * 2 - 1, u = ((i * 0.7549) % 1) ** 1.6 * 66, w = 239 - u * 1.6 - 14; return `M${r0(C + q * w + (i % 5) * 3 - 6)} ${r0(G - 2 - u + (i % 3) * 2)}h.1`; }))}`) };
const TOP = { a: 40, b: 60, c: 100, d: 300 }, topy = (q) => r1(G - TOP[q] * M);
const PUFF = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${o("steamd", 6, -10, 17)}${o("steamd", 26, -26, 18)}${o("steam", 0, -14, 16)}${o("steam", 20, -32, 19)}${o("steam", -6, -34, 13)}${el("ash", 10, -4, 10, 6, ' opacity=".55"')}${el("ash", 30, -18, 9, 6, ' opacity=".45"')}`);
const THREAD = (y) => l("steam", 7, `M${C} ${y}C${C - 10} ${y - 18} ${C + 12} ${y - 30} ${C + 4} ${y - 50}S${C + 20} ${y - 76} ${C + 14} ${y - 92}`, ' opacity=".85"');
const LAND = (q) => `${p("hill", "M-1500 250C-400 214 100 246 420 232S900 204 1200 230S2200 220 2700 240V330H-1500Z", ' opacity=".8"')}${rect("plain", -1500, 262, 4200, 60)}${l("plaind", 3, list(20, (i) => `M${20 + ((i * 173) % 1230)} ${274 + ((i * 11) % 34)}h${14 + (i % 3) * 8}`))}${q}`;
const CUTG = `${rect("rock", -1500, G, 4200, 1500)}${rect("soil", -1500, G, 4200, 13)}${p("rockd", "M-1500 470C-300 450 300 490 700 466S1900 480 2700 462V1700H-1500Z", ' opacity=".6"')}${l("rockl", 4, list(26, (i) => `M${10 + ((i * 211) % 1240)} ${350 + ((i * 67) % 260)}l18 3`), ' opacity=".7"')}`;
const POCKET = `${el("magd", C, 562, 96, 27)}${el("mag", C, 562, 90, 22)}${el("magl", C - 14, 555, 48, 8, ' opacity=".6"')}`;
const PIPE = `${POCKET}${["a", "b", "c", "d"].map((q) => k(`vo-p${q}`, `${p("mag", `M${C - 7} 546V${topy(q) + 5}H${C + 7}V546Z`)}`)).join("")}`;
const HILLOCK = `${p("grassd", "M-1500 330C-500 320 200 330 372 366C452 384 500 470 536 700H-1500Z")}${p("grass", "M-1500 340C-500 330 200 340 366 374C440 392 484 474 518 700H-1500Z")}${l("grassd", 4, "M340 470l4-12l5 12M400 520l4-12l5 12M352 570l4-12l5 12M440 590l4-12l5 12M250 430l4-12l5 12M150 500l4-12l5 12M60 420l4-12l5 12")}${p("stoned", "M318 398C320 366 356 352 402 354C446 358 470 376 470 400C440 416 346 416 318 398Z")}${p("stone", "M322 392C326 364 358 354 402 356C440 360 462 374 464 392C430 406 350 406 322 392Z")}${p("stonel", "M338 376C356 362 392 360 420 364C396 366 360 370 338 376Z")}`;
const PLAIN = k("vo-plain", `${k("vo-noon", `${FULL("sky")}${rect("skyl", -1500, 110, 4200, 200)}`)}${k("vo-dusk", `${FULL("eve")}${rect("evel", -1500, 110, 4200, 200)}${o("lit", 860, 90, 30)}${o("lit", 860, 90, 46, ' opacity=".35"')}`)}${LAND("")}${CUTG}
${k("vo-thread", `${k("vo-ta", THREAD(topy("a")))}${k("vo-td", THREAD(topy("d")))}`)}${k("vo-cloud", `${k("vo-ta", PUFF(C - 6, topy("a") + 6, 0.95))}${k("vo-tb", PUFF(C - 6, topy("b") + 6, 1.1))}`)}
${Object.entries(CONES).map(([q, s]) => k(`vo-c${q}`, s)).join("")}${k("vo-mouth", o("cind", C, topy("a") + 3, 7))}
${k("vo-short", `${rect("mag", C - 7, topy("a") + 5, 14, 74)}${[0.75, 0.5, 0.25].map((q, i) => rect("mag", C - 7, topy("a") + 79 + i * 16, 14, 16, 0, ` opacity="${q}"`)).join("")}`)}${k("vo-pipes", PIPE)}${k("vo-side", `${l("mag", 9, `M${C} 420C${C + 20} 370 ${C + 44} 350 ${C + 58} ${G - 12}`)}${o("magl", C + 58, G - 13, 5)}`)}
${k("vo-cinders", `${l("cinl", 2.6, [[-70, 30], [-44, 40], [40, 42], [72, 32], [-100, 22], [104, 20]].map(([a, h]) => `M${C} ${topy("c") + 4}q${a / 2}-${h * 1.7} ${a} ${r0(Math.abs(a) * 0.5)}`).join(""), ' stroke-dasharray="1 9"')}${k("vo-fly", [[-58, -8], [-32, -32], [16, -34], [44, -24], [66, 8], [-84, 24], [92, 26], [-8, -26]].map(([x, y], i) => o(i % 3 ? "cind" : "magd", C + x, topy("c") + y, 4 + (i % 2) * 1.6)).join(""))}`)}
${k("vo-bar", `${l("ink", 4, `M940 ${topy("d")}V${G}M930 ${topy("d")}H940M930 ${G}H940`)}${l("ink", 3, `M${C + 18} ${topy("d")}H926`, ' stroke-dasharray="2 9"')}${l("ink", 4, `M${C - 239} ${G}H${C - 150}M${C - 176} ${G}A63 63 0 0 0 ${r1(C - 239 + 63 * Math.cos(32 * D))} ${r1(G - 63 * Math.sin(32 * D))}`)}`)}
${HILLOCK}${g("translate(388 363) scale(.6)", `${GECKO}${k("vo-awake", OPEN)}${k("vo-doze", DOZE)}`)}`);

/* ---------- Deeper: the crust, the stiff rock under it, and the softer rock ---------- */
const STREAKS = "M470 600C520 560 560 540 604 500M540 616C570 580 596 560 616 520M620 620C622 590 626 560 628 530M700 616C684 584 660 556 644 520M790 604C740 560 700 540 656 500M430 548C500 530 550 512 600 480M828 552C760 532 710 512 660 482";
const DEEP = k("vo-deep", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 960)}${rect("plain", -1500, 128, 4200, 40)}${rect("rock", -1500, 150, 4200, 1500)}${rect("soil", -1500, 150, 4200, 9)}${rect("stiff", -1500, 290, 4200, 1500)}${rect("soft", -1500, 400, 4200, 1500)}${l("man", 4, list(36, (i) => `M${-10 + ((i * 173) % 1270)} ${424 + ((i * 67) % 200)}q12-5 26 0`), ' opacity=".8"')}${l("rockl", 4, list(16, (i) => `M${20 + ((i * 211) % 1230)} ${180 + ((i * 37) % 96)}l18 3`), ' opacity=".7"')}${l("stiffd", 4, list(16, (i) => `M${30 + ((i * 197) % 1220)} ${308 + ((i * 29) % 80)}l18 3`), ' opacity=".6"')}
${p("cin", "M584 152L618 131Q630 137 642 131L676 152Z")}${l("mag", 5, STREAKS)}
${[[630, 474, 30, 19], [634, 400, 24, 15], [626, 334, 18, 12], [632, 280, 13, 9]].map(([x, y, a, b]) => el("magd", x, y, a, b) + el("mag", x, y, a - 4, b - 4)).join("")}${LESS(`${l("ink", 4, "M730 430V300M718 316L730 296L742 316")}`)}
${MORE(`${p("mag", "M625 232V138H635V232Z")}${el("magd", 630, 244, 128, 35)}${el("mag", 630, 244, 122, 30)}${el("magl", 604, 252, 66, 10, ' opacity=".45"')}${[[560, 230, 5], [584, 222, 6], [606, 230, 4], [628, 220, 6], [652, 228, 5], [676, 222, 6], [700, 231, 4], [594, 238, 3], [640, 237, 3], [630, 204, 4], [629, 188, 5], [631, 170, 5], [630, 152, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v("magl")}" stroke="${v("steam")}" stroke-width="1.8"/>`).join("")}`)}`);

/* ---------- Three places; the first two are the views of Inside the Earth ---------- */
const OURS = (s) => s.replace(/--ie-/g, "--vo-").replace(/ class="ie-[a-z]+"/g, "");
const PANE = (y, s) => `<g transform="translate(327 ${y}) scale(.4809)"><g clip-path="url(#~pn)">${s}</g></g><rect x="327" y="${y}" width="606" height="303" rx="8" fill="none" stroke="${v("dim")}" stroke-width="3"/>`;
const PEAK = (x, y, w, h, c = "rockd") => `${p(c, `M${x - w} ${y}C${x - w * 0.5} ${y - h * 0.3} ${x - w * 0.24} ${y - h * 0.7} ${x - w * 0.14} ${y - h}H${x + w * 0.14}C${x + w * 0.24} ${y - h * 0.7} ${x + w * 0.5} ${y - h * 0.3} ${x + w} ${y}Z`)}`;
const WHERE = k("vo-where", `${FULL("page")}${PANE(8, OURS(globe.ridge))}${PANE(319, `${OURS(globe.under)}${PEAK(900, 140, 90, 74)}${l("mag", 10, "M900 440V72")}${g("translate(894 74)", PUFF(0, 0, 1.2))}${el("magd", 900, 448, 60, 17)}${el("mag", 900, 448, 54, 12)}${l("waterd", 8, list(9, (i) => `M${866 + (i % 3) * 34} ${566 - Math.floor(i / 3) * 30 + (i % 3) * 14}v-11`))}`)}`);
const HOT = k("vo-hot", `${FULL("sky")}${rect("water", -1500, 150, 4200, 200)}${rect("waterd", -1500, 150, 4200, 5)}${rect("soft", -1500, 330, 4200, 1500)}${l("man", 4, list(36, (i) => `M${-10 + ((i * 173) % 1270)} ${360 + ((i * 67) % 260)}q12-5 26 0`), ' opacity=".8"')}${p("plume", "M650 1700C652 560 664 460 640 400C620 366 590 350 560 338H880C850 350 820 366 800 400C776 460 788 560 790 1700Z")}${l("woodd", 5, "M720 600V470M660 620V500M780 620V500")}${[[720, 466], [660, 496], [780, 496]].map(([x, y]) => p("woodd", `M${x - 10} ${y + 6}L${x} ${y - 14}L${x + 10} ${y + 6}Z`)).join("")}
${rect("stiff", -1500, 236, 4200, 100)}${rect("bas", -1500, 226, 4200, 12)}${l("stiffd", 4, list(22, (i) => `M${20 + ((i * 199) % 1230)} ${256 + ((i * 31) % 66)}l20 3`), ' opacity=".6"')}
${PEAK(400, 228, 78, 44, "bas")}${PEAK(552, 228, 92, 96, "bas")}${p("grassd", "M526 150C532 142 538 136 540 132H564C566 136 572 142 578 150Z")}${PEAK(720, 228, 118, 142, "bas")}${p("magd", "M660 334C680 318 760 318 780 334C760 350 680 350 660 334Z")}${p("mag", "M668 334C686 322 754 322 772 334C754 345 686 345 668 334Z")}${l("mag", 9, "M720 330V92")}${PUFF(714, 96, 0.9)}${PUSH(470, 288, 180)}`);

/* ---------- A composite volcano, and a shield ---------- */
const CB = 400, CH2 = 162, CW = 302;
const BAND = (i, n, f) => { const q = i / n, h = CH2 * f * (0.4 + 0.6 * q), w = CW * f * (0.5 + 0.5 * q), t = 13 * f; const L = w * (i === n ? 1 : [0.92, 1, 0.8][i % 3]), W = w * (i === n ? 1 : [1, 0.82, 0.93][i % 3]); return `M${r1(630 - L)} ${CB + 2}C${r1(630 - L * 0.62)} ${r1(CB - h * 0.16)} ${r1(630 - L * 0.36)} ${r1(CB - h * 0.42)} ${r1(630 - t)} ${r1(CB - h)}H${r1(630 + t)}C${r1(630 + W * 0.36)} ${r1(CB - h * 0.42)} ${r1(630 + W * 0.62)} ${r1(CB - h * 0.16)} ${r1(630 + W)} ${CB + 2}Z`; };
const BUILD = (f, n) => [...Array(n)].map((_, i) => n - i).map((i) => p(["ash", "bas", "ashl", "rockd", "ash", "basl"][i % 6], BAND(i, n, f))).join("") + p("mag", `M624 540V${r1(CB - CH2 * f + 3)}H636V540Z`);
const COMP = k("vo-comp", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1010)}${p("hill", "M-1500 380C-400 350 100 380 400 366S1000 356 1300 376S2200 360 2700 380V580H-1500Z")}${LESS(`${g(`translate(622 ${CB - CH2 * 0.6})`, PUFF(0, 0, 0.8))}${BUILD(0.6, 5)}`)}${MORE(`${g(`translate(618 ${CB - CH2 + 2})`, PUFF(0, 0, 1.5))}${BUILD(1, 9)}${l("magd", 12, "M646 242C676 282 704 312 744 336")}${l("crust", 9, "M646 242C676 282 704 311 740 333")}`)}
${rect("rock", -1500, CB, 4200, 1200)}${rect("grassd", -1500, CB - 2, 4200, 8)}${rect("mag", 624, CB, 12, 140)}${el("magd", 630, 548, 104, 25)}${el("mag", 630, 548, 98, 20)}${l("rockl", 4, list(20, (i) => `M${20 + ((i * 211) % 1230)} ${430 + ((i * 67) % 180)}l18 3`), ' opacity=".7"')}`);
const SHY = 400, DOME = (h, w) => `M${630 - w} ${SHY + 2}C${630 - w * 0.6} ${r1(SHY - h * 0.52)} ${630 - w * 0.24} ${SHY - h} 630 ${SHY - h}S${630 + w * 0.6} ${r1(SHY - h * 0.52)} ${630 + w} ${SHY + 2}Z`;
const SHIELD = k("vo-shield", `${FULL("sky")}${rect("skyl", -1500, 170, 4200, 300)}${[[-90, 110, 1.5], [380, 90, 1.1], [860, 130, 1.4], [1120, 80, 1.2]].map(([x, y, s]) => g(`translate(${x} ${y}) scale(${s})`, `${o("steam", 0, 0, 16)}${o("steam", 22, -8, 20)}${o("steam", 46, 0, 15)}${rect("steam", -6, 0, 58, 15, 7)}`)).join("")}${PUFF(626, SHY - 58, 0.7)}${[64, 56, 48, 40, 31, 22, 12].map((h, i) => p(i % 2 ? "basl" : "bas", DOME(h, 640 - i * 34))).join("")}${l("mag", 5, `M640 ${SHY - 63}C700 ${SHY - 62} 760 ${SHY - 50} 830 ${SHY - 38}`)}${l("magl", 2, `M650 ${SHY - 63}C700 ${SHY - 62} 760 ${SHY - 50} 810 ${SHY - 42}`)}${rect("rock", -1500, SHY, 4200, 1200)}${rect("grassd", -1500, SHY - 2, 4200, 8)}${p("mag", `M624 540V${SHY - 62}H636V540Z`)}${el("magd", 630, 548, 120, 26)}${el("mag", 630, 548, 114, 21)}${l("rockl", 4, list(20, (i) => `M${20 + ((i * 211) % 1230)} ${430 + ((i * 67) % 180)}l18 3`), ' opacity=".7"')}`);
/* 3.2 to the kilometer: 160 by 10.2, 16 by 4.3, and 1 by 0.3. */
const KM = 3.2, BASE = 440, GX = 776, GY = 168, GRAD = 128;
/* The three stand on one line under one sky. The glass shows the cinder cone 60 times larger, and the ring is where it stands. */
const THREE = k("vo-three", `${FULL("sky")}${rect("skyl", -1500, 210, 4200, 260)}${rect("grass", -1500, BASE, 4200, 1200)}${rect("grassd", -1500, BASE, 4200, 5)}${p("bas", `M324 ${BASE}C400 ${BASE - 17} 500 ${BASE - 32.6} 580 ${BASE - 32.6}S760 ${BASE - 17} 836 ${BASE}Z`)}${l("basl", 2.4, `M400 ${BASE - 10}C470 ${BASE - 22} 530 ${BASE - 26} 580 ${BASE - 26}S700 ${BASE - 20} 760 ${BASE - 9}M480 ${BASE - 9}C530 ${BASE - 15} 640 ${BASE - 15} 690 ${BASE - 8}`)}${p("rockd", `M848 ${BASE}C860 ${BASE - 3} 868 ${BASE - 8} 872 ${BASE - 13.8}H875C879 ${BASE - 8} 887 ${BASE - 3} 899 ${BASE}Z`)}${p("cind", `M918.4 ${BASE}L919.6 ${BASE - 1.2}H920.4L921.6 ${BASE}Z`)}
${l("ink0", 3, `M912 ${BASE - 11}L${GX - 40} ${GY + 122}M928 ${BASE - 11}L${GX + 104} ${GY + 76}`, ' opacity=".55"')}<circle cx="920" cy="${BASE - 1}" r="13" fill="none" stroke="${v("ink0")}" stroke-width="3.4"/>
${g(`translate(${GX} ${GY})`, `<circle r="${GRAD + 11}" fill="${v("woodd")}"/><g clip-path="url(#~gz)">${rect("skyl", -140, -140, 280, 280)}${rect("plain", -140, 46, 280, 100)}${p("cin", "M-100 47L-8-11Q0-5 8-11L100 47Z")}${p("cind", "M8-11L100 47H30L3-7Z", ' opacity=".7"')}</g><circle r="${GRAD + 4}" fill="none" stroke="${v("woodl")}" stroke-width="7"/>${l("steam", 6, "M-92-58A109 109 0 0 1-44-100", ' opacity=".9"')}`)}
${l("ink0", 4, `M324 ${BASE + 56}H836M324 ${BASE + 46}V${BASE + 66}M836 ${BASE + 46}V${BASE + 66}`)}`);

/* ---------- The lava, and the same place after many years ---------- */
const FLOWP = "M700 262C760 270 800 300 760 332C700 372 560 372 500 420C460 454 470 500 430 540C404 568 384 590 392 618C404 650 520 644 640 652S900 652 922 622C938 590 936 520 920 470C900 420 930 380 900 340C870 306 800 270 730 258Z";
const FLOW = k("vo-flow", `${FULL("sky")}${rect("skyl", -1500, 90, 4200, 200)}${p("hill", "M-1500 230C-400 200 100 240 420 222S1000 210 1300 226S2200 214 2700 236V400H-1500Z", ' opacity=".8"')}${rect("plain", -1500, 262, 4200, 1500)}${l("plaind", 4, list(26, (i) => `M${10 + ((i * 211) % 1240)} ${300 + ((i * 59) % 320)}h${20 + (i % 3) * 10}`))}${p("cin", "M470 266L664 134Q684 146 704 134L900 266Z")}${p("cind", "M704 134L900 266H746L690 142Z", ' opacity=".7"')}
<g transform="translate(0 31.4) scale(1 .88)">${LESS(p("magd", FLOWP, ` stroke="${v("magd")}" stroke-width="10" stroke-linejoin="round"`))}${p("crust", FLOWP)}${l("crustl", 6, "M560 392C520 420 520 450 500 480M840 340C820 370 850 400 840 440M640 400C610 440 640 470 620 510M740 380C730 430 760 470 740 520M480 540C460 570 470 590 450 610M700 560C690 580 700 600 690 620M860 500C850 530 870 560 860 590")}
${LESS(`${l("mag", 9, "M730 268C806 284 822 318 790 346M716 370C660 386 610 392 572 416M600 420C570 450 590 490 560 530M680 390C670 440 700 470 680 540M800 360C780 410 810 450 790 510M520 520C500 550 510 580 490 610M620 560C610 580 620 600 610 624M760 560C750 580 760 600 752 620M880 420C870 450 890 480 884 520")}${l("magl", 3.4, "M730 268C806 284 822 318 790 346M716 370C660 386 610 392 572 416M600 420C570 450 590 490 560 530M680 390C670 440 700 470 680 540M800 360C780 410 810 450 790 510M520 520C500 550 510 580 490 610")}${p("mag", "M690 262C700 252 724 252 734 262C726 270 700 270 690 262Z")}`)}
${MORE(`${l("rockd", 5, "M716 370C660 386 610 392 572 416M600 420C570 450 590 490 560 530M680 390C670 440 700 470 680 540M800 360C780 410 810 450 790 510M520 520C500 550 510 580 490 610M620 560C610 580 620 600 610 624M760 560C750 580 760 600 752 620M880 420C870 450 890 480 884 520")}${[[574, 424], [592, 470], [564, 530], [676, 440], [682, 536], [794, 440], [792, 510], [496, 604], [612, 610], [754, 604], [884, 516], [660, 396], [836, 330], [510, 548]].map(([x, y], i) => `${l("grassd", 5, `M${x} ${y}c-3-16-14-22-24-22M${x} ${y}c0-20 1-28 3-36M${x} ${y}c4-15 14-21 24-19`)}${l("grass", 4, `M${x - 6} ${y + 4}c-5-12-14-13-20-11M${x + 5} ${y + 4}c5-12 13-13 20-11`)}${i % 4 === 1 ? o("lit", x + 4, y - 38, 5) : ""}`).join("")}`)}</g>`);

/* ---------- A fault: 60 degrees, and 50 along it, which is 25 across and 43 down ---------- */
const BEDS = [["sal", 0], ["mud", 40], ["sa", 80], ["mudd", 120], ["sad", 160]];
const HALFB = () => [...BEDS.map(([c, d]) => rect(c, -1500, 236 + d, 4200, 41)), rect("rock", -1500, 436, 4200, 1300), rect("soil", -1500, 226, 4200, 12), rect("grass", -1500, 218, 4200, 11)].join("");
const FAULT = k("vo-fault", `${FULL("sky")}${rect("skyl", -1500, 60, 4200, 200)}<g clip-path="url(#~fr)">${HALFB()}</g><g clip-path="url(#~fl)">${g("translate(-25 43)", HALFB())}</g>${l("ink0", 5, "M664 222L428 630")}${PUSH(500, 420, 120, 0.8)}`);

/* ---------- The bench: teeth of 20, and a jump of five of them ---------- */
const BENCH = `${FULL("wall")}${list(16, (i) => rect("walld", -30 + i * 88, -900, 5, 1500))}${rect("woodl", -1500, 500, 4200, 14)}${rect("wood", -1500, 512, 4200, 44)}${rect("woodd", -1500, 554, 4200, 1000)}`;
const saw = (x, y, n, up) => list(n, (i) => `L${x + i * 20 + 10} ${y - up}L${x + i * 20 + 20} ${y}`);
const COIL = (n, w) => { const s = w / n; return `M0 0${list(n, (i) => `C${r1(i * s + s * 0.1)}-30 ${r1(i * s + s * 0.5)}-30 ${r1(i * s + s * 0.55)} 0S${r1(i * s + s * 0.8)} 22 ${r1(i * s + s)} 0`)}`; };
const FRAMED = g("translate(630 128)", `${rect("woodd", -150, -96, 300, 190, 6)}${rect("sky", -138, -84, 276, 166)}<g clip-path="url(#~fm)"><g transform="translate(-218 -146) scale(.38)">${`<g clip-path="url(#~fr)">${HALFB()}</g><g clip-path="url(#~fl)">${g("translate(-25 43)", HALFB())}</g>${l("ink0", 9, "M664 222L428 630")}`}</g></g>`);
const BENCHV = k("vo-bench", `${BENCH}${FRAMED}${p("stoned", `M336 500V446${`L340 446${saw(340, 446, 28, 11)}`}H924V500Z`)}${l("rockd", 4, "M380 478h26M470 486h20M560 474h30M660 484h22M760 476h28M850 486h22")}
<g class="vo-block">${p("stone", `M372 446V346H600V446${list(11, (i) => `L${600 - i * 20 - 10} 435L${600 - i * 20 - 20} 446`)}Z`)}${l("stoned", 4, "M400 374h26M470 392h20M540 370h30M420 414h22M510 416h28")}${rect("steel", 598, 384, 16, 24, 3)}</g>
<g class="vo-pull">${rect("steel", -4, -9, 40, 18, 4)}${rect("woodd", 24, -30, 14, 60, 6)}</g><g class="vo-spring">${l("steel", 7, COIL(9, 100), ' vector-effect="non-scaling-stroke"')}</g>`);

/* ---------- The pen: 0.8 to one, the oldest at the left and the newest at the pen ---------- */
const wave = () => { let x = 0, d = ""; const go = (dx, y) => { x += dx * 0.8; d += `L${r1(x)} ${r1(y)}`; }; for (let i = 0; i < 16; i++) go(10, (i % 2 ? 1 : -1)); for (let i = 0; i < 24; i++) go(90 / 24, (i % 2 ? 8 : -8) * (0.6 + 0.4 * Math.sin(i))); for (let i = 0; i < 18; i++) go(120 / 18, (i % 2 ? 34 : -34) * [0.5, 0.8, 1, 0.9, 1, 0.75, 0.95, 0.8, 0.7][i >> 1]); for (let i = 0; i < 34; i++) go(200 / 34, (i % 2 ? 1 : -1) * (24 * Math.exp(-i / 11) + 2)); return `M0 0${d}`; };
const PEN = k("vo-pen", `${BENCH}${rect("woodd", 322, 474, 570, 28, 5)}${rect("woodd", 868, 110, 20, 370, 4)}${rect("woodd", 742, 104, 146, 20, 5)}${l("steel", 6, `M800 124${list(6, (i) => `c-22 5-22 11 0 13s22 7 0 11`)}`)}${rect("steel", 752, 268, 96, 70, 8)}${rect("steell", 758, 274, 14, 58, 5)}
${rect("woodd", 331, 362, 14, 116, 3)}${rect("woodd", 806, 362, 14, 116, 3)}${rect("paperd", 344, 318, 462, 112, 4)}${rect("paper", 340, 312, 462, 112, 4)}${el("paperd", 340, 368, 17, 58)}${el("paper", 338, 368, 11, 48)}${el("woodd", 338, 368, 4, 10)}${el("paperd", 812, 368, 15, 56)}
<g clip-path="url(#~pp)">${LESS(l("ink0", 3, `M344 368${list(46, (i) => `L${354 + i * 10} ${368 + (i % 2 ? 1 : -1)}`)}`))}${MORE(k("vo-roll", g("translate(344 368)", l("ink0", 3, wave()))))}</g>${l("ink0", 4, "M800 338V352L802 366")}${o("red", 802, 367, 5)}`);

/* ---------- The ball with its dots ---------- */
const { R, line, flat, vec } = globe;
const COAST = (d) => `<path fill="${v("land")}" stroke="${v("landd")}" stroke-width="2.4" stroke-linejoin="round" d="${d}"/>`;
const along = (pts, n, east = 0) => { const L = []; let sum = 0; pts.forEach((q, i) => { if (i) sum += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); L.push(sum); }); return [...Array(n)].map((_, i) => { const t = ((i + 0.5 + 0.34 * Math.sin(i * 5)) / n) * sum, j = Math.max(1, L.findIndex((x) => x >= t)), f = (t - L[j - 1]) / (L[j] - L[j - 1]), a = pts[j - 1], b = pts[j], w = Math.sin(i * 7.3); return [a[0] + (b[0] - a[0]) * f + (east ? 0 : w * 1.6), a[1] + (b[1] - a[1]) * f + (east ? 1 + (w + 1) * 0.5 * east : Math.cos(i * 4.1) * 1.6)]; }); };
const [MID, WEST, SOUTH, CAR, , NORTH, CAPE] = globe.edges;
const DOTS = [...along(MID, 16), ...along(WEST, 14, 7), ...along(CAR, 8), ...along(SOUTH, 8), ...along(NORTH, 8), ...along(CAPE, 3), [-5, -37], [-12, -56], [11, -13]].map((q) => flat(vec(q)));
const BALL = k("vo-dots", `${FULL("page")}${g("translate(630 315) scale(1.2)", `${o("sead", 0, 0, R)}${o("sea", -8, -8, R - 10)}${el("seal", -70, -80, 110, 90, ' opacity=".3"')}${globe.lands.map((a) => COAST(line(a))).join("")}<path fill="${v("ice")}" d="${line(globe.ice)}"/>${l("ink0", 6, globe.edges.map((a) => line(a, 0, false)).join(""), ' opacity=".4"')}${l("lit", 3, globe.edges.map((a) => line(a, 0, false)).join(""))}<circle r="${R}" fill="url(#~sh)"/>${DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${v("white")}" stroke="${v("ink0")}" stroke-width="1.6"/>`).join("")}`)}`);

const VIEWS = { plain: PLAIN, deep: DEEP, where: WHERE, hot: HOT, comp: COMP, shield: SHIELD, three: THREE, flow: FLOW, fault: FAULT, bench: BENCHV, pen: PEN, dots: BALL };
const TAGN = (x, y, t, c = "ink", a = "middle") => T(x, y, 26, t, c, a), LEAD = (d, c = "ink") => l(c, 3.4, d);
const NAMES = {
  conduit: `${LEAD(`M${C + 10} 440H${C + 62}`)}${TAGN(C + 70, 448, "conduit", "ink", "start")}`, vent: `${LEAD(`M${C - 10} ${topy("b") - 2}L${C - 66} ${topy("b") - 34}`, "ink0")}${TAGN(C - 72, topy("b") - 38, "vent", "ink0", "end")}`,
  bar: `${T(934, 206, 26, "300 m", "ink0", "end")}${T(C - 150, G - 14, 24, "32°", "white")}`,
  three: `${TAGN(520, BASE - 52, "shield", "ink0")}${TAGN(842, BASE - 30, "composite", "ink0", "end")}${TAGN(GX, GY + 84, "cinder cone", "ink0")}${TAGN(580, BASE + 98, "160 km", "ink0")}`,
  fault: MORE(`${LEAD("M560 420L620 470")}${TAGN(628, 482, "fault", "ink", "start")}`),
};
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
export const svg = `<svg class="vo-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>${CLIP("pn", '<rect width="1260" height="630"/>')}${CLIP("fr", '<path d="M780.6 20L313 830H2700V20Z"/>')}${CLIP("fl", '<path d="M780.6 20L313 830H-1500V20Z"/>')}${CLIP("fm", '<rect x="-138" y="-84" width="276" height="166"/>')}${CLIP("gz", `<circle r="${GRAD}"/>`)}${CLIP("pp", '<rect x="344" y="312" width="457" height="112"/>')}<radialGradient id="~sh" cx=".36" cy=".32" r=".72"><stop offset=".5" stop-color="${v("ink0")}" stop-opacity="0"/><stop offset="1" stop-color="${v("ink0")}" stop-opacity=".3"/></radialGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("vo-names", Object.entries(NAMES).map(([n, s]) => k(`vo-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".vo-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), CQ = Object.keys(CONES);
const both = (a, x, b, y, c, css = SHOW) => `${S}${sel(a, x)}${sel(b, ...[y].flat())} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--vo-ink0:#1B1A2A;--vo-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.vo-${n}`).join()},.vo-more,.vo-dusk,.vo-doze,${CQ.map((q) => `.vo-c${q}`).join()},.vo-thread,.vo-cloud,.vo-cinders,.vo-ta,.vo-tb,.vo-td,.vo-mouth,.vo-short,.vo-pipes,.vo-pa,.vo-pb,.vo-pc,.vo-pd,.vo-side,.vo-bar,${Object.keys(NAMES).map((n) => `.vo-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.vo-${n}`, SHOW)).join("")}${on("step", [1], ".vo-more", SHOW)}${on("step", [1], ".vo-less", HIDE)}
${CQ.map((q) => on("cone", [q], `.vo-c${q}`, SHOW)).join("")}${on("cone", ["a"], ".vo-ta", SHOW)}${on("cone", ["b"], ".vo-tb", SHOW)}${on("cone", ["d"], ".vo-td", SHOW)}${["a", "b", "c", "d"].map((q) => on("cone", [q], `.vo-p${q}`, SHOW)).join("")}
${on("cone", ["e"], ":is(.vo-dusk,.vo-doze)", SHOW)}${on("cone", ["e"], ":is(.vo-noon,.vo-awake)", HIDE)}
${on("air", ["thread"], ".vo-thread", SHOW)}${on("air", ["cloud"], ".vo-cloud", SHOW)}${on("air", ["cinders"], ".vo-cinders", SHOW)}${on("air", ["0", "none"], ".vo-thread", HIDE)}
${on("pipe", [1], ".vo-mouth", SHOW)}${on("pipe", [1], ".vo-short", SHOW)}${on("pipe", [2, 3], ".vo-pipes", SHOW)}${on("pipe", [3], ".vo-side", SHOW)}${on("mark", [1], ".vo-bar", SHOW)}
${both("view", "plain", "pipe", [2, 3], ".vo-nconduit", HIDE)}${both("cone", "b", "pipe", [2, 3], ".vo-nconduit")}${both("cone", "b", "pipe", 3, ".vo-nvent")}${both("view", "plain", "mark", 1, ".vo-nbar")}${on("view", ["three"], ".vo-nthree", SHOW)}${on("view", ["fault"], ".vo-nfault", SHOW)}
${S}:not([data-view="plain"]) :is(.vo-nconduit,.vo-nvent,.vo-nbar){opacity:0!important}
${S} .vo-pull{transform:translate(880px,396px)}${S} .vo-spring{transform:translate(614px,396px) scaleX(2.62)}${S}${sel("view", "bench")}${sel("step", 1)} .vo-block{transform:translateX(100px)}${S}${sel("view", "bench")}${sel("step", 1)} .vo-spring{transform:translate(714px,396px) scaleX(1.62)}
${S} g:is(.vo-block,.vo-spring){transition:transform .12s ease-in}
${S}.is-live${sel("view", "bench")}${sel("step", 0)} .vo-pull{animation:vo-pull 3s ease-in-out 1}${S}.is-live${sel("view", "bench")}${sel("step", 0)} .vo-spring{animation:vo-long 3s ease-in-out 1}@keyframes vo-pull{0%{transform:translate(760px,396px)}}@keyframes vo-long{0%{transform:translate(614px,396px) scaleX(1.42)}}
${S}.is-live${sel("view", "pen")}${sel("step", 1)} .vo-roll{animation:vo-roll 6s linear 1}@keyframes vo-roll{0%{transform:translateX(456px)}100%{transform:translateX(0)}}
${S}.is-live${sel("air", "cinders")} .vo-fly{animation:vo-fly 1.4s ease-out 1}@keyframes vo-fly{0%{opacity:0;transform:translateY(16px)}}
${S}${sel("names", "off")} .vo-names{opacity:0}${S}[data-box="narrow"] .vo-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "plain", cone: "a", air: "thread", pipe: 0, mark: 0, step: 0 };
export const story = {
  id: "volcano", title: "Volcanoes and earthquakes", after: "", ages: "Age 11 and up", grain: "line",
  about: "A gecko on a far hill watches a small volcano grow, and a block, a spring, and a pen show what an earthquake is.",
  start: { set: { ...START }, look: "A green hill under a wide sky. A gecko sits on a warm stone and looks across a plain at a small dark mound with a thread of steam. In front the ground is cut open, so that the rock below can be seen." },
  pages: [
    { lines: ["A volcano is an opening in the ground that lets out magma and gas."], beats: [
      b(0, 7, { air: "0", pipe: 1 }, "The opening comes first, and the mountain after. What comes out piles up around it. There is no house on this plain, and the gecko is far away.", "", "pop"),
      b(0, 13, { air: "cloud" }, "The white cloud is mostly steam. The gray in it is ash, which is not the ash of a fire but tiny bits of rock. Nothing burns in a volcano.", "", "turn")] },
    { lines: ["Magma is lighter than the solid rock around it, and so it rises."], beats: [
      b(0, 8, { view: "deep", step: 0 }, "It is lighter for its size, as oil is beside water. It does not come from the core. It comes from the upper part of the mantle, where a little of the rock has melted.", "", "low"),
      b(0, 12, { step: 1 }, "On its way it may gather in a chamber, and stay there for a long time. Nearer the top, bubbles of gas form in it, as in a bottle of soda when it is opened, and they help it up.", "", "pop")] },
    { lines: ["It rises where plates part, where one slides under another, and over hot spots."], beats: [
      b(0, 9, { view: "where" }, "Where plates part, most of the volcanoes are at the bottom of the sea. Where one plate slides under another, water from it rises into the hot rock above, and helps a little of that rock to melt.", "", "turn"),
      b(0, 13, { view: "hot" }, "At a hot spot, hot rock rises from deep in the mantle. The plate creeps over it, and so a line of volcanoes forms, one after another.", "", "turn")] },
    { lines: ["Magma comes up through a conduit and out at a vent."], beats: [
      b(0, 5, { view: "plain", cone: "b", air: "cloud", pipe: 2 }, "The conduit is the way up. It may be round, like a pipe, or it may be a long crack.", "", "turn"),
      b(0, 10, { pipe: 3 }, "Once it is out, the magma is called lava. A volcano may have more than one vent, at the top and lower down.", "", "pop")] },
    { lines: ["Cinder cones grow fast: 95% of their eruptions last less than a year."], beats: [
      b(0, 3, { cone: "c", air: "cinders", pipe: 2 }, "Gas throws up blobs of lava. They cool in the air and fall as cinders, as large as nuts or fists, and pile up around the vent.", "", "low"),
      b(0, 12, { cone: "d", air: "thread", mark: 1 }, "The cone is steep, but no steeper than about 32 degrees, for loose cinders roll down until they lie still. Few such cones are taller than 300 meters.", "", "bright")] },
    { lines: ["A composite volcano grows from many eruptions of lava and ash."], beats: [
      b(0, 6, { view: "comp", step: 0 }, "It may grow for hundreds of thousands of years, with long quiet times between. So it becomes much larger than a cinder cone.", "", "turn"),
      b(0, 10, { step: 1 }, "Its lava is often thick and slow, and does not run far, so the sides are steep. Some of its eruptions throw ash high up, and in others lava only creeps out.", "", "low")] },
    { lines: ["A shield volcano is wide, with gentle slopes, since its lava is runny."], beats: [
      b(0, 7, { view: "shield" }, "Its eruptions are mostly quiet. The lava pours out, runs far, and sets in thin sheets, one over another.", "", "turn"),
      b(0, 12, { view: "three" }, "The three kinds are drawn to one scale here. The largest shield volcano is about 160 kilometers wide and 10 kilometers tall, from the floor of the sea. The cinder cone is only a dot beside it, so a glass shows it larger.", "", "pop")] },
    { lines: ["Lava may be as hot as 1,200 degrees Celsius, and it cools into new rock."], beats: [
      b(0, 8, { view: "flow", step: 0 }, "It glows because it is hot, and not because it burns. A dark crust soon forms on it, and the lava may run on underneath.", "", "low"),
      b(0, 14, { step: 1 }, "The new rock here is basalt, as it is in about 90% of all lava flows. After many years plants take root in it.", "", "bright")] },
    { lines: ["A fault is a crack in the crust along which rock has moved."], beats: [
      b(0, 7, { view: "fault", step: 0 }, "These layers once lay straight across. On one side of the fault they are now lower than on the other. Either side may move, or both.", "", "turn"),
      b(0, 12, { step: 1 }, "The sides are pressed together, and no gap stands open. Some faults are very small, and others run for hundreds of kilometers.", "", "pop")] },
    { lines: ["The sides stick while the plates creep on, and when they slip, that is an earthquake."], beats: [
      b(0, 7, { view: "bench", step: 0 }, "Here a block stands for one side of a fault, and a spring for the rock, which bends. The spring is pulled slowly. The block is rough below, and stays where it is.", "", "turn"),
      b(0, 15, { step: 1 }, "Now the block has slipped, all at once, and the spring is short again. In the ground most slips are so small that nobody feels them.", "", "pop")] },
    { lines: ["A seismometer draws the waves from it as a zigzag line."], beats: [
      b(0, 6, { view: "pen", step: 0 }, "The paper moves with the ground, and a heavy weight holds the pen still. Now the ground is quiet, and the line is almost straight.", "", "turn"),
      b(0, 10, { step: 1 }, "The first waves to come are small and quick. Larger, slower ones follow, and then the line grows quiet again. Most seismometers today send the line to a computer.", "", "low")] },
    { lines: ["Most earthquakes, and most volcanoes, are at the boundaries of plates."], beats: [
      b(0, 4, { view: "dots" }, "Each dot marks a place where there have been earthquakes. About 95 in every 100 lie along the edges of the plates.", "", "turn"),
      b(0, 10, { view: "plain", cone: "e", air: "none", pipe: 0, mark: 0 }, "The gecko's cone is quiet now, and green things grow on it. Slow plates and hot rock have made this cone, and the great mountains, and the floor of the sea.", "The green hill in the evening. Across the plain the small dark cone is still, with no steam, and its lower slopes are turning green. The gecko lies on his warm stone with his eyes half closed.", "bright")] },
  ],
  cover: { ...START, cone: "d" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
