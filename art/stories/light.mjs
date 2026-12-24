/* Light: the fifth unit of Physics (plans/stories-and-courses.md).

   A fox, an owl, and a flashlight in a dim attic, and the sky from its window. Rays are worked out from
   their angles: in and out at 40 degrees at the mirror; 45 degrees in the air and 32 in the water; and at
   the prism six colors, each turned a little more than the last, wider apart than in real glass.

   The state, on the root:
     data-view    attic, space, tank, straw, prism, waves, apple, tiles, noon, path, dusk
     data-lit     off, sun, lamp, dust, paw, mirror, slant, cup, eyes     what lights the attic
     data-more    0, 1       the second step of a picture
     data-names   off        the check takes the names away

   No beam is ever near an eye, nobody looks at the Sun, which is never in the window that they look from, and the owl's eyes send nothing out. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--li-${n})`;
const LIGHT = { wall: "#8A7A8C", walld: "#75667A", wallr: "#9C8C9C", floor: "#8C6A52", floord: "#6F5240", floorl: "#A17E64", wood: "#6E5040", woodd: "#533B2F", woodl: "#8B6853", glow: "#FFF3B8", glowl: "#FFFBE6", ink: "#26304E", paper: "#FFFDF6", box: "#B98A58", boxd: "#8F6638", boxl: "#D3A873",
  sky: "#8CC9EC", skyl: "#CBE8F3", hill: "#7FB068", hilld: "#5F9150", cloud: "#FFFFFF", cl2: "#F28C6A", cl3: "#F7B27A", dk1: "#6E86C4", dk2: "#F3A25F", dk3: "#EE6E4E", sun: "#FFE27A",
  fox: "#E0803A", foxd: "#B45F22", foxl: "#F2A565", foxw: "#FFF6E8", sock: "#4A3430", owl: "#A98662", owld: "#7F6146", owll: "#D2B48E", owlf: "#F1E1C6", beak: "#EFA93A", torch: "#5C6E92", torchd: "#404F6E", metal: "#C6CEDA", metald: "#97A2B3", glass: "#E2F3F8", glassd: "#84B3C4", water: "#8CCBE0", waterd: "#5FA9C8", straw: "#D8453A", strawd: "#A83229",
  c0: "#D9362F", c1: "#EE8A2A", c2: "#F3CB34", c3: "#4FA64F", c4: "#3C7FD0", c5: "#8450B8", apple: "#D8453A", appled: "#A83229", applel: "#EE7768", leaf: "#5AA84E", leafd: "#3E7F38", leafl: "#86C876", panel: "#EDE9F2", tile: "#24273A", tilew: "#FFFFFF", tiled: "#C4C8D4", space: "#1D2342", star: "#FFFFFF", earth: "#4A90CC", land: "#64B25C", moon: "#D3D6DE", moond: "#A9AEBB", gone: "#7B7F92", haze: "#C9CCD2", air: "#BFE0F2", sb: "#2B66BC" };
const DARK = { wall: "#3E3A5A", walld: "#322F4B", wallr: "#4B466A", floor: "#4C3C44", floord: "#3A2E36", floorl: "#5C4A52", wood: "#3B2F38", woodd: "#2B222A", woodl: "#544450", glow: "#FFF0B0", glowl: "#FFF9DE", ink: "#EEF1F8", paper: "#1B2442", box: "#8E6B48", boxd: "#694D30", boxl: "#A9845C",
  sky: "#5FA5D2", skyl: "#93C6E2", hill: "#56855A", hilld: "#3F6A46", cloud: "#EAF1F6", cl2: "#DE7C60", cl3: "#E6A070", dk1: "#4B5C9A", dk2: "#D88C58", dk3: "#CC5E48", sun: "#FFE08A",
  fox: "#D07836", foxd: "#9F5522", foxl: "#E59B5E", foxw: "#F1E6D6", sock: "#33241F", owl: "#997A5A", owld: "#6E543D", owll: "#BFA27E", owlf: "#E2D1B4", beak: "#E29D34", torch: "#7486AC", torchd: "#51628A", metal: "#B4BECC", metald: "#8590A2", glass: "#5B7596", glassd: "#9AC4D4", water: "#4B8FB0", waterd: "#74B4D0", straw: "#E0564A", strawd: "#A83A30",
  c0: "#F05A50", c1: "#F59A40", c2: "#F7D64E", c3: "#66C062", c4: "#5C9CEA", c5: "#A87ADC", apple: "#D24A3E", appled: "#9A3329", applel: "#EA7A6C", leaf: "#5CA450", leafd: "#417A3A", leafl: "#82BE74", panel: "#2A3258", tile: "#0F1222", tilew: "#EEF1F6", tiled: "#A6ACBC", space: "#0F1429", star: "#E9EEF6", earth: "#4489C2", land: "#5CA556", moon: "#B9BECB", moond: "#8C92A3", gone: "#A3A9C0", haze: "#C9CCD2", air: "#7FB2D0", sb: "#173F8C" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--li-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
/* An arrow n long from a place, at an angle from the level, down being plus. */
const ray = (c, x, y, a, n, w = 6) => g(`translate(${r1(x)} ${r1(y)}) rotate(${a})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.4)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.4)} ${r1(w * 1.7)}Z`)}`);

/* ---------- The fox, from the front, and the owl ---------- */
const FARM = (d) => `${l("foxd", 17, d)}${l("fox", 12, d)}`;
const PAWS = (x, y) => `${o("sock", x, y, 10)}`;
const FOX = (arms = "") => `${p("foxd", "M34-20C92-6 118-52 98-96C92-70 70-60 40-58Z")}${p("foxw", "M98-96C108-72 106-52 92-38C84-52 86-76 98-96Z")}${el("sock", -20, -5, 21, 9)}${el("sock", 20, -5, 21, 9)}${p("foxd", "M-38-12C-52-70-36-128 0-128S52-70 38-12C22 0-22 0-38-12Z")}${p("fox", "M-38-12C-50-68-34-126-6-127C22-124 32-70 22-10C6-2-22-2-38-12Z")}${p("foxw", "M-20-24C-26-62-16-104 0-108C16-104 22-62 18-24C8-14-10-14-20-24Z")}${arms}${g("translate(0 -152)", `${p("foxd", "M-44-14L-44-66L-12-38Z")}${p("foxd", "M44-14L44-66L12-38Z")}${p("sock", "M-41-48L-43-65L-30-54Z")}${p("sock", "M41-48L43-65L30-54Z")}${p("foxd", "M-50-12C-40-46 40-46 50-12C40 16 18 26 0 40C-18 26-40 16-50-12Z")}${p("fox", "M-50-12C-40-44 30-46 40-14C32 12 12 24-4 36C-20 24-40 16-50-12Z")}${p("foxw", "M-50-12C-34-10-18 0-10 14C-6 20 6 20 10 14C18 0 34-10 50-12C40 16 18 26 0 40C-18 26-40 16-50-12Z")}${o("ink0", -18, -10, 5.4)}${o("ink0", 18, -10, 5.4)}${o("white", -16, -12, 1.8)}${o("white", 20, -12, 1.8)}${el("ink0", 0, 34, 7, 5.6)}`)}`;
const DOWNARMS = `${FARM("M-34-104C-46-84-48-66-44-48")}${PAWS(-44, -46)}${FARM("M34-104C46-84 48-66 44-48")}${PAWS(44, -46)}`;
const OWL = `${p("owld", "M-42-4C-58-50-46-104 0-108S58-50 42-4C24 8-24 8-42-4Z")}${p("owl", "M-42-4C-56-50-44-102-6-106C30-102 40-48 26-4C10 4-26 6-42-4Z")}${p("owll", "M-22-8C-28-40-16-60 0-60S28-40 22-8C10 0-10 0-22-8Z")}${l("owl", 4, "M-10-46l5 5l5-5l5 5l5-5M-12-32l6 5l6-5l6 5l6-5M-10-18l5 5l5-5l5 5l5-5")}${p("owld", "M-40-96L-46-122L-18-108ZM40-96L46-122L18-108Z")}${o("owlf", -18, -84, 20)}${o("owlf", 18, -84, 20)}${o("white", -17, -84, 12)}${o("white", 17, -84, 12)}${o("ink0", -16, -83, 7)}${o("ink0", 16, -83, 7)}${p("beak", "M-6-74L6-74L0-62Z")}${l("beak", 5, "M-16 0V8M-9 0V8M9 0V8M16 0V8")}`;
/* The flashlight: its glass at nought, pointing right. */
const TORCH = `${rect("torchd", -96, -13, 74, 27, 7)}${rect("torch", -96, -13, 74, 19, 7)}${p("torchd", "M-28-14L-4-24V24L-28 14Z")}${p("torch", "M-28-14L-4-24V12L-28 8Z")}${rect("metal", -6, -26, 8, 52, 3)}${rect("metald", -72, -18, 18, 7, 3)}`;
const BOXY = (x, y, w, h) => `${rect("boxd", x, y, w, h, 5)}${rect("box", x, y, w - 9, h, 5)}${rect("boxl", x, y, w, 9, 4)}${l("boxd", 4, `M${x + 8} ${y + h - 8}L${x + w - 18} ${y + 16}`, ' opacity=".6"')}`;

/* ---------- The attic ---------- */
const WALLX = 900, LX = 520, LY = 404;
const ATTIC = `${rect("wall", -1500, -900, 4200, 1450)}${list(20, (i) => l("walld", 3, `M${-300 + i * 92}-200V545`)) }${p("wallr", `M${WALLX}-900H2700V560H${WALLX + 40}L${WALLX} 520Z`)}${l("walld", 4, `M${WALLX}-900V520L${WALLX + 40} 560`)}${p("floord", "M-1500 520H900L940 560H2700V1700H-1500Z")}${p("floor", "M-1500 528H904L944 568H2700V1700H-1500Z")}${l("floord", 3, "M-1500 566H940M-1500 606H2700", ' opacity=".7"')}${rect("woodd", -1500, 184, 2404, 24)}${rect("wood", -1500, 184, 2404, 16)}${p("woodd", "M-1500-900H2700V40L900 40L300-60L-1500 40Z")}${p("wood", "M-1500-900H2700V24L900 24L300-76L-1500 24Z")}`;
const PANE = (sky, x = 468, y = 66) => `${rect("woodd", x - 10, y - 10, 124, 108, 6)}${rect("woodl", x - 10, y - 10, 118, 102, 6)}${rect(sky, x, y, 98, 82, 3)}`;
const CROSS = (x = 468, y = 66) => l("woodl", 7, `M${x + 49} ${y}V${y + 82}M${x} ${y + 41}H${x + 98}`);
const cone = (d, op) => p("glow", d, ` opacity="${op}"`);
const DUST = (n, f) => list(n, (i) => { const q = Math.sin(i * 12.99) * 43758.5, w = Math.sin(i * 78.23) * 12543.9, [x, y] = f(q - Math.floor(q), w - Math.floor(w)); return `M${Math.round(x)} ${Math.round(y)}h0`; });
const HALF = 84, conex = (t, u) => [LX + 20 + t * (WALLX - LX - 24), LY + (u - 0.5) * 2 * (18 + (HALF - 18) * t) * 0.92];
const SPOT = el("glowl", WALLX + 9, LY, 11, HALF + 2);
const PX2 = (LX + WALLX) / 2, PH = 26;
const MX = 640, MY = 540, th = 40, HL = 205, mx = MX - HL * Math.tan(th * D), my = MY - HL, sx = WALLX, sy = MY - (WALLX - MX) / Math.tan(th * D);
const CX = 694, CY = 392;
const HAND = (x, y, a, fx, fy) => `${g(`translate(${fx} ${fy})`, FOX(`${FARM("M-34-104C-46-84-48-66-44-48")}${PAWS(-44, -46)}`))}${g(`translate(${r1(x)} ${r1(y)}) rotate(${a})`, TORCH)}${(() => { const hx = x - 58 * Math.cos(a * D), hy = y - 58 * Math.sin(a * D); return `${FARM(`M${fx + 32} ${fy - 104}L${r1(hx)} ${r1(hy + 8)}`)}${PAWS(r1(hx), r1(hy + 6))}`; })()}`;
const ROOM = k("li-attic", `${ATTIC}${PANE("walld")}${k("li-day", rect("skyl", 468, 66, 98, 82, 3))}${CROSS()}
${k("li-sunb", `${cone("M468 148H566L800 548H640Z", ".34")}${p("glowl", "M640 536H800L826 566H650Z", ' opacity=".85"')}`)}
${k("li-spot", `${cone(`M${LX + 2} ${LY - 20}L${WALLX} ${LY - HALF}V${LY + HALF}L${LX + 2} ${LY + 20}Z`, ".5")}${SPOT}`)}
${k("li-dust", `${l("glowl", 4, DUST(70, conex))}${l("paper", 2.4, `M${LX + 2} ${LY - 20}L${WALLX} ${LY - HALF}M${LX + 2} ${LY + 20}L${WALLX} ${LY + HALF}`, ' opacity=".5"')}`)}
${k("li-shade", `${p("wall", `M${PX2} ${LY - PH}L${WALLX} ${LY - PH * 2}V${LY + PH * 2}L${PX2} ${LY + PH}Z`, ' opacity=".9"')}${el("walld", WALLX + 9, LY, 12, PH * 2)}`)}
${k("li-boxes", `${BOXY(406, 424, 150, 118)}`)}${k("li-torch", g(`translate(${LX} ${LY})`, TORCH))}
${k("li-cupv", `${cone(`M${LX + 2} ${LY - 20}L${CX - 24} ${CY - 34}V${CY + 32}L${LX + 2} ${LY + 20}Z`, ".5")}${BOXY(634, 424, 124, 118)}${p("tiled", "M-24-32H30L24 30H-18Z", ` transform="translate(${CX} ${CY})"`)}${p("tilew", "M-24-32H20L15 30H-18Z", ` transform="translate(${CX} ${CY})"`)}${l("tiled", 7, `M${CX + 28} ${CY - 16}C${CX + 52} ${CY - 16} ${CX + 48} ${CY + 16} ${CX + 25} ${CY + 14}`)}${list(8, (i) => { const a = -90 + i * 45; return ray("glow", CX + (a ? 48 : 58) * Math.cos(a * D), CY + 46 * Math.sin(a * D), a, a ? 50 : 40, 5); })}${BOXY(800, 340, 98, 202)}`)}
${k("li-owl", OWL)}${k("li-eyes", ray("glow", CX + 34, CY - 33, -45, 122, 6))}
${k("li-foxa", g("translate(374 552) scale(1.02)", FOX(DOWNARMS)))}
${k("li-foxp", `${g("translate(636 616) scale(.74)", FOX(`${FARM("M-34-104C-46-84-48-66-44-48")}${PAWS(-44, -46)}`))}${FARM(`M662 540C700 520 ${PX2} 480 ${PX2} ${LY + 20}`)}${el("sock", PX2, LY + 3, 19, 23)}${[[-15, -14, 6], [-5, -21, 6.5], [7, -21, 6.5], [16, -13, 6]].map(([x, y, q]) => o("sock", PX2 + x, LY + y, q)).join("")}`)}
${k("li-mir", `${rect("metald", MX - 60, MY - 5, 124, 14, 6)}${rect("glassd", MX - 56, MY - 5, 112, 6, 3)}`)}
${k("li-mbeam", `${l("glow", 15, `M${r1(mx)} ${r1(my)}L${MX} ${MY - 4}L${r1(sx)} ${r1(sy)}`, ' opacity=".85"')}${el("glowl", WALLX + 7, sy, 9, 17)}`)}
${k("li-angle", `${l("ink", 4, `M${MX} ${MY - 8}V${MY - 178}`, ' stroke-dasharray="3 10"')}${l("ink", 5, `M${r1(MX - 92 * Math.sin(th * D))} ${r1(MY - 92 * Math.cos(th * D))}A92 92 0 0 1 ${r1(MX + 92 * Math.sin(th * D))} ${r1(MY - 92 * Math.cos(th * D))}`)}`)}
${k("li-foxm", HAND(mx, my, 90 - th, 382, 552))}`);

/* ---------- 300,000 kilometers ---------- */
const E0 = 366, M0 = 894, LP = E0 + (M0 - E0) * (300 / 384.4);
const SPACE = k("li-spacev", `${rect("space", -1500, -900, 4200, 2600)}${list(50, (i) => o("star", -60 + ((i * 263) % 1380), 16 + ((i * 149) % 600), 1.5 + (i % 3) * 0.7, ' opacity=".9"'))}${l("gone", 4, `M${E0} 330H${M0}`, ' stroke-dasharray="2 12"')}${l("glow", 9, `M${E0} 330H${r1(LP - 8)}`)}${p("glow", `M${r1(LP - 18)} 314L${r1(LP + 6)} 330L${r1(LP - 18)} 346Z`)}${l("glowl", 4, `M${r1(LP + 6)} 300V360`)}${o("earth", E0, 330, 46)}${p("land", "M338 312C346 292 374 290 380 308C372 326 354 322 346 336C334 332 330 322 338 312ZM384 340C398 334 408 342 402 356C390 368 376 362 376 350Z")}${o("moond", M0, 330, 27)}${o("moon", M0 - 3, 327, 24)}${o("moond", M0 - 10, 320, 5)}${o("moond", M0 + 6, 334, 4)}${T(r1((E0 + LP) / 2), 270, 36, "1 second", "star")}${k("li-scale", T(630, 420, 26, "Not to scale", "star"))}`);

/* ---------- Into the water ---------- */
const TX = 610, TY = 334, BOT = 552, bend = 32;
const TANK = k("li-tankv", `${ATTIC}${rect("water", 470, TY, 440, BOT - TY, 0, ' opacity=".82"')}${l("waterd", 5, `M470 ${TY}H910`)}<path d="M466 284V${BOT + 2}H914V284" fill="none" stroke="${v("glassd")}" stroke-width="9" stroke-linejoin="round"/>
${l("glow", 15, `M${TX - 122} ${TY - 122}L${TX} ${TY}L${r1(TX + (BOT - TY - 6) * Math.tan(bend * D))} ${BOT - 6}`, ' opacity=".92"')}${k("li-was", l("ink", 5, `M${TX} ${TY}L${TX + 206} ${TY + 206}`, ' stroke-dasharray="3 12"'))}${HAND(TX - 122, TY - 122, 45, 376, 420)}${BOXY(300, 418, 152, 134)}`);
const JX = 640, JY = 306;
const STRAWV = k("li-strawv", `${ATTIC}${rect("boxd", 330, 520, 620, 24, 6)}${rect("boxl", 330, 520, 612, 15, 6)}${p("water", `M530 ${JY}H750L738 512H542Z`, ' opacity=".82"')}${(() => { const a = 60 * D, b2 = 52 * D, up = `M${JX} ${JY}L${r1(JX + 232 * Math.cos(a))} ${r1(JY - 232 * Math.sin(a))}`, dn = `M${JX} ${JY}L${r1(JX - 148 * Math.cos(b2))} ${r1(JY + 148 * Math.sin(b2))}`; return `${l("strawd", 20, dn)}${l("straw", 13, dn)}${l("strawd", 20, up)}${l("straw", 13, up)}`; })()}${l("waterd", 5, `M530 ${JY}H750`)}<path d="M518 200L538 516H742L762 200" fill="${v("glass")}" fill-opacity=".22" stroke="${v("glassd")}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>${l("star", 7, "M546 236L556 420", ' opacity=".7"')}${g("translate(858 520) scale(.94)", OWL)}`);

/* ---------- The prism ---------- */
const PR = (() => {
  const s = 236, x0 = 652, y1 = 470, y0 = y1 - s * Math.sin(60 * D), A = [x0, y0], B = [x0 - s / 2, y1], C = [x0 + s / 2, y1], rise = 22, ent = [x0 - s * 0.27, y1 - (s / 2 - s * 0.27) * 2 * Math.sin(60 * D)];
  ent[1] = y1 - ((ent[0] - B[0]) / (s / 2)) * (y1 - y0);
  const rows = [38, 41, 44, 47, 50, 53].map((d, i) => { const a1 = (-rise + d * 0.5) * D, t = Math.tan(a1); const m = (C[1] - A[1]) / (C[0] - A[0]); const X = (ent[1] - t * ent[0] - (A[1] - m * A[0])) / (m - t), Y = ent[1] + t * (X - ent[0]), a2 = (-rise + d) * D, x9 = WALLX, y9 = Y + Math.tan(a2) * (x9 - X); return `${l(`c${i}`, 6, `M${r1(ent[0])} ${r1(ent[1])}L${r1(X)} ${r1(Y)}`)}${l(`c${i}`, 11, `M${r1(X)} ${r1(Y)}L${r1(x9)} ${r1(y9)}`)}`; }).join("");
  const bx = 510, by = ent[1] + Math.tan(rise * D) * (ent[0] - bx);
  return { tri: `M${A.map(r1)}L${B.map(r1)}L${C.map(r1)}Z`, rows, beam: `M${bx} ${r1(by)}L${ent.map(r1)}`, bx, by, rise };
})();
const PRISM = k("li-prismv", `${ATTIC}${BOXY(548, 474, 208, 76)}<path d="${PR.tri}" fill="${v("glass")}" fill-opacity=".62" stroke="${v("glassd")}" stroke-width="7" stroke-linejoin="round"/>${l("glowl", 11, PR.beam)}${k("li-fan", PR.rows)}${HAND(PR.bx, PR.by, -PR.rise, 372, 560)}${g("translate(780 190)", OWL)}`);

/* ---------- Long waves and short ---------- */
const SINE = (c, y, L, w = 9, x0 = 372, x1 = 888) => { const n = Math.max(24, Math.round((x1 - x0) / L * (L > 50 ? 32 : 10))); return l(c, w, list(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return `${i ? "L" : "M"}${r1(x)} ${r1(y - 34 * Math.cos((2 * Math.PI * (x - x0 - 40)) / L))}`; })); };
const BARR = (y, x, L) => l("ink", 4, `M${x} ${y}H${x + L}M${x} ${y - 9}V${y + 9}M${x + L} ${y - 9}V${y + 9}`);
const WAVES = k("li-wavesv", `${rect("panel", -1500, -900, 4200, 2600)}${SINE("c0", 252, 184)}${BARR(200, 412, 184)}${SINE("c5", 396, 100)}${BARR(344, 412, 100)}${k("li-unseen", `${SINE("gone", 102, 1900, 7)}${SINE("gone", 536, 9, 3)}${k("li-names", `${T(630, 160, 25, "radio")}${T(630, 602, 25, "x-ray")}`)}`)}`);

/* ---------- The apple and the leaf ---------- */
const INRAYS = (x, y) => list(6, (i) => ray(`c${i}`, x - 40 + i * 16 - 96, y - 150 - i * 0 + (5 - i) * 6 - 60, 52, 104, 6));
const OUT = (x, y, m) => m.map(([c, n], i) => (n ? ray(`c${c}`, x + 66 * Math.cos((-62 + i * 34) * D), y + 62 * Math.sin((-62 + i * 34) * D), -62 + i * 34, n + 16, 7) : "")).join("");
const APPLE = g("translate(466 372)", `${o("appled", 4, 4, 66)}${o("apple", -3, 0, 62)}${p("applel", "M-44-18C-40-42-20-52-6-50C-22-40-32-26-34-8Z")}${l("sock", 8, "M0-54C0-70 6-80 14-86")}${p("leaf", "M10-70C26-92 50-90 58-80C44-64 24-62 10-70Z")}`);
const LEAF = g("translate(772 372)", `${p("leafd", "M-70 34C-70-30-14-66 66-60C66 14 18 62-46 54Z")}${p("leaf", "M-70 34C-70-30-14-66 66-60C20-24-20 6-62 46Z")}${l("leafl", 5, "M-84 60C-40 22 10-20 56-54M-30 18L-32-18M-4-4L-4-38M-20 10L18 16M6-14L40-10")}`);
const APPLEV = k("li-applev", `${rect("panel", -1500, -900, 4200, 2600)}${APPLE}${INRAYS(470, 372)}${OUT(466, 372, [[0, 80], [0, 80], [1, 25], [2, 8]])}${k("li-leafg", `${LEAF}${INRAYS(776, 372)}${OUT(782, 372, [[3, 60], [3, 60], [2, 35], [4, 8]])}`)}`);

/* ---------- The black tile and the white ---------- */
const TILE = (x, c, d, back) => `${p(d, `M${x - 92} 470H${x + 92}V494H${x - 92}Z`)}${p(c, `M${x - 70} 418H${x + 70}L${x + 92} 470H${x - 92}Z`)}${list(10, (i) => ray("sun", x - 158 + i * 8, 252, 62, 196, 4))}${k("li-back", list(back, (i) => ray("sun", x + 4 + i * 8, 426, -62, 118, 4)))}`;
const WARM = (x, c, n) => `${rect("tiled", x - 60, 536, 124, 24, 8)}${rect("panel", x - 56, 540, 116, 16, 5)}<g transform="translate(${x - 56} 540)">${k(`li-warm ${c}`, rect("c0", 0, 0, 100, 16, 4))}</g>`;
const TILES = k("li-tilesv", `${rect("walld", -1500, -900, 4200, 2600)}${rect("floor", -1500, 440, 4200, 1500)}${rect("floorl", -1500, 440, 4200, 8)}${TILE(476, "tile", "ink0", 1)}${TILE(790, "tilew", "tiled", 8)}${WARM(476, "li-w60")}${WARM(790, "li-w28")}`);

/* ---------- The sky from the window ---------- */
const BACKFOX = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${p("foxd", "M-62 0C-84-70-54-132 0-132S84-70 62 0Z")}${p("fox", "M-62 0C-80-70-52-130-8-131C36-128 58-66 44 0Z")}${p("foxd", "M-46-140L-48-206L-10-172ZM46-140L48-206L10-172Z")}${p("sock", "M-45-186L-48-205L-32-192ZM45-186L48-205L32-192Z")}${p("foxd", "M-54-148C-48-196 48-196 54-148C46-108-46-108-54-148Z")}${p("fox", "M-54-148C-48-194 36-196 42-150C34-116-40-110-54-148Z")}`);
const BACKOWL = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${p("owld", "M-46 0C-62-52-50-108 0-112S62-52 46 0Z")}${p("owl", "M-46 0C-60-52-48-106-6-110C36-106 46-50 32 0Z")}${p("owld", "M-42-98L-48-126L-18-110ZM42-98L48-126L18-110Z")}${l("owld", 4, "M-28-56l8 7l8-7M4-56l8 7l8-7M-20-34l8 7l8-7M8-34l8 7l8-7")}`);
const FRAME = `${p("wall", "M-1500-900H2700V1700H-1500ZM336 30V524H924V30Z", ' fill-rule="evenodd"')}<path d="M336 30V524H924V30Z" fill="none" stroke="${v("woodd")}" stroke-width="20"/><path d="M336 30V524H924V30Z" fill="none" stroke="${v("woodl")}" stroke-width="12"/>${rect("woodd", 300, 520, 660, 26, 6)}${rect("woodl", 300, 520, 652, 16, 6)}`;
const HILLS = `${p("hilld", "M300 430C420 380 520 414 640 396S860 372 960 402V540H300Z")}${p("hill", "M300 462C460 430 560 470 700 448S880 440 960 456V540H300Z")}`;
const SCAT = (() => { const pts = [[420, 150], [520, 232], [620, 130], [700, 260], [470, 300], [600, 330], [780, 330], [380, 250]]; return pts.map(([x, y], i) => ray("sb", x, y, [200, 95, -60, 150, 40, 100, 20, -120][i], 52, 6)).join(""); })();
const NOON = k("li-noonv", `${rect("sky", 330, 20, 600, 510)}${rect("skyl", 330, 330, 600, 200, 0, ' opacity=".8"')}${HILLS}
${k("li-scat", `${[[700, 20, 330], [860, 20, 470], [936, 130, 380]].map(([x, y, n]) => ray("glowl", x, y, 142, n, 6)).join("")}${SCAT}${ray("c0", 560, 190, 35, 52, 6)}${ray("c0", 690, 330, 175, 52, 6)}`)}
${k("li-blue", [[376, 80, 62], [470, 66, 76], [560, 60, 88], [660, 70, 100], [752, 200, 128], [372, 300, 24], [872, 300, 156]].map(([x, y, a]) => ray("sb", x, y, a, 74, 7)).join(""))}${FRAME}${BACKFOX(560, 640, 0.98)}${BACKOWL(780, 522, 0.86)}`);
const CX0 = 400, CY0 = 1560, RE = 1100, RA = RE + 60;
const PATHV = k("li-pathv", (() => { const a = 2 * D, fx = CX0, fy = CY0 - RE, dx = Math.cos(a), dy = -Math.sin(a), B = (fx - CX0) * dx + (fy - CY0) * dy, C = RE * RE - RA * RA, t = -B + Math.sqrt(B * B - C), P = (q) => `${r1(fx + dx * q)} ${r1(fy + dy * q)}`; 
  return `${rect("space", -1500, -900, 4200, 2600)}${list(40, (i) => o("star", -60 + ((i * 263) % 1380), 16 + ((i * 149) % 380), 1.5 + (i % 3) * 0.7, ' opacity=".8"'))}<circle cx="${CX0}" cy="${CY0}" r="${RA}" fill="${v("haze")}" opacity=".55"/><circle cx="${CX0}" cy="${CY0}" r="${RE}" fill="${v("hill")}"/>${o("sun", CX0, 84, 40)}${l("glowl", 8, `M${CX0} 140V${fy - 74}`, ' stroke-dasharray="1 14" opacity=".55"')}${l("glowl", 10, `M${fx} ${fy - 60}V${fy - 4}`)}${l("glowl", 8, `M${P(424)}L${P(t)}`, ' stroke-dasharray="1 14" opacity=".55"')}${l("c2", 10, `M${P(t)}L${P(t * 0.62)}`)}${l("c1", 10, `M${P(t * 0.62)}L${P(t * 0.3)}`)}${l("c0", 10, `M${P(t * 0.3)}L${P(26)}`)}${o("sun", ...P(470).split(" ").map(Number), 40)}${T(640, 250, 26, "Not to scale", "star")}${[0.86, 0.72, 0.56, 0.42].map((q, i) => ray("c4", ...P(t * q).split(" ").map(Number), i % 2 ? 60 : -96, 40, 5)).join("")}${g(`translate(${fx - 46} ${fy + 6}) scale(.42)`, FOX(DOWNARMS))}`; })());
const PUFFY = (x, y, s, c) => g(`translate(${x} ${y}) scale(${s})`, p(c, "M-80 20C-84-2-58-14-42-4C-34-36 14-40 26-10C48-22 78-8 72 20Z"));
const DUSKV = k("li-duskv", `${rect("dk1", 330, 20, 600, 520)}${rect("dk2", 330, 210, 600, 330)}${rect("dk3", 330, 322, 600, 220)}${el("sun", 800, 404, 180, 60, ' opacity=".35"')}${PUFFY(460, 250, 1.2, "cl2")}${PUFFY(660, 180, 0.9, "cl3")}${PUFFY(820, 280, 1.1, "cl2")}${PUFFY(590, 336, 0.8, "cl3")}${HILLS}${FRAME}${BACKFOX(560, 640, 0.98)}${BACKOWL(780, 522, 0.86)}`);

export const svg = `<svg class="li-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${ROOM}${SPACE}${TANK}${STRAWV}${PRISM}${WAVES}${APPLEV}${TILES}${NOON}${PATHV}${DUSKV}${k("li-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".li-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1";
const VIEWS = ["attic", "space", "tank", "straw", "prism", "waves", "apple", "tiles", "noon", "path", "dusk"];
export const css = `${S}{${vars(LIGHT)};--li-ink0:#1B1A2A;--li-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)};--li-ink0:#0E0E1A;--li-white:#F6F7FA}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("wall")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1s cubic-bezier(.3,.6,.4,1),opacity .4s}
:is(.li-attic,${VIEWS.slice(1).map((n) => `.li-${n}v`).join()},.li-day,.li-sunb,.li-spot,.li-dust,.li-shade,.li-boxes,.li-torch,.li-cupv,.li-eyes,.li-foxa,.li-foxp,.li-mir,.li-mbeam,.li-angle,.li-foxm,.li-was,.li-fan,.li-unseen,.li-leafg,.li-blue){opacity:0}
${on("view", ["attic"], ".li-attic", SHOW)}${VIEWS.slice(1).map((n) => on("view", [n], `.li-${n}v`, SHOW)).join("")}
${on("lit", ["off", "sun", "lamp", "dust"], ":is(.li-foxa,.li-boxes,.li-torch)", SHOW)}${on("lit", ["sun"], ":is(.li-day,.li-sunb)", SHOW)}${on("lit", ["lamp", "dust", "paw"], ".li-spot", SHOW)}${on("lit", ["dust", "paw"], ".li-dust", SHOW)}
${on("lit", ["paw"], ":is(.li-shade,.li-foxp,.li-boxes,.li-torch)", SHOW)}${on("lit", ["mirror", "slant"], ":is(.li-mir,.li-mbeam,.li-foxm)", SHOW)}${on("lit", ["slant"], ".li-angle", SHOW)}
${on("lit", ["cup", "eyes"], ":is(.li-cupv,.li-boxes,.li-torch,.li-foxa)", SHOW)}${on("lit", ["eyes"], ".li-eyes", SHOW)}${S} .li-owl{transform:translate(694px,190px)}${on("lit", ["cup", "eyes"], ".li-owl", "transform:translate(848px,340px)")}
${on("more", [1], ":is(.li-was,.li-fan,.li-unseen,.li-leafg,.li-blue)", SHOW)}${on("more", [1], ".li-scat", HIDE)}${S} .li-warm{transform:scaleX(.2)}${on("more", [1], ".li-w60", "transform:scaleX(.6)")}${on("more", [1], ".li-w28", "transform:scaleX(.28)")}${on("more", [0], ".li-warm", "transform:scaleX(.2)")}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("box", "cover")} .li-scale{opacity:0}${S}${at("names", "off")} .li-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "attic", lit: "off", more: 0 };
export const story = {
  id: "light", title: "Light", after: "", ages: "Age 11 and up", grain: "line",
  about: "A fox and an owl follow a beam of light, and then look at the sky.",
  start: { set: { ...START }, look: "A dim attic with one small window. A fox stands beside a flashlight on a box, and it is not lit yet. An owl sits on a beam of the roof." },
  pages: [
    { lines: ["Light is a kind of wave that needs nothing to travel through."], beats: [
      b(0, 5, { lit: "sun" }, "Sunlight comes in at the window and makes a bright patch on the floor.", "", "turn"),
      b(0, 11, {}, "It has come from the Sun, across empty space, where no sound could go. Never look straight at the Sun: it can hurt your eyes.")] },
    { lines: ["Nothing is faster than light: it goes about 300,000 kilometers in 1 second."], beats: [
      b(0, 4, { lit: "lamp" }, "The fox switches on his flashlight, and the far wall is lit at once, as far as anyone can tell.", "", "pop"),
      b(0, 12, { view: "space" }, "In 1 second, light goes more than three quarters of the way to the Moon.", "", "turn")] },
    { lines: ["Light goes straight, so a thing in its way casts a shadow."], beats: [
      b(0, 2, { view: "attic", lit: "dust" }, "Dust in the air shows the flashlight's beam. Its edges are straight.", "", "turn"),
      b(0, 11, { lit: "paw" }, "The fox holds up a paw. Light goes past it, but none gets through, so there is a shadow on the wall behind it. The shadow is twice as tall as the paw.", "", "low")] },
    { lines: ["A mirror sends light off in a new direction: this is called reflection."], beats: [
      b(0, 8, { lit: "mirror" }, "The beam strikes a mirror on the floor, bounces off, and lights a spot on the wall.", "", "pop", 3),
      b(0, 12, { lit: "slant" }, "The beam leaves the mirror at the same slant as it came.", "", "bright")] },
    { lines: ["You see most things because light bounces off them and into your eyes."], beats: [
      b(0, 6, { lit: "cup" }, "The flashlight lies on a box and shines on a white cup. Light bounces off the cup on all sides.", "", "pop"),
      b(0, 12, { lit: "eyes" }, "Some of it goes into the owl's eyes, and so she sees the cup. Her eyes send nothing out. With no light at all, even an owl could not see it.", "", "bright")] },
    { lines: ["Going at a slant from air into water, light slows and bends: this is refraction."], beats: [
      b(0, 7, { view: "tank" }, "The fox shines the beam down at a slant into a tank of water.", "", "turn"),
      b(0, 11, { more: 1 }, "In the water the beam is steeper. It bent where it went in.", "", "pop"),
      b(0, 14, { view: "straw" }, "A straw in a glass of water looks bent for the same reason: light from the wet part bends as it comes out.", "", "turn")] },
    { lines: ["White light is a mix of colors, and a prism parts them."], beats: [
      b(0, 6, { view: "prism", more: 0 }, "A thin white beam goes into a prism, a block of clear glass with three flat sides.", "", "turn"),
      b(0, 11, { more: 1 }, "Red, orange, yellow, green, blue, and violet come out. The prism adds no color. It bends each a little more than the last, and so they part. They are drawn wider apart than they are.", "", "bright")] },
    { lines: ["Of the colors we see, red has the longest waves, and violet the shortest."], beats: [
      b(0, 9, { view: "waves", more: 0 }, "Here are a red wave and a violet one, drawn far larger than they are. The red is nearly twice as long from crest to crest.", "", "turn"),
      b(0, 13, { more: 1 }, "Past red and past violet there is light that our eyes cannot see. Radio waves are far longer than red, and x-rays are far shorter than violet.", "", "low")] },
    { lines: ["A red apple sends back mostly red light, and takes in most of the rest."], beats: [
      b(0, 7, { view: "apple", more: 0 }, "White light falls on the apple. Most of what bounces off is red, and so the apple looks red.", "", "turn"),
      b(0, 14, { more: 1 }, "A green leaf sends back mostly green light, and it looks green.", "", "pop")] },
    { lines: ["Black things absorb most of the light that falls on them, and grow warmer."], beats: [
      b(0, 2, { view: "tiles", more: 0 }, "A black tile and a white one lie side by side in the sunlight from the window. To absorb is to take in.", "", "turn"),
      b(0, 13, { more: 1 }, "The light that a tile absorbs turns into thermal energy. The black one absorbs more, so it is warmer than the white one now.", "", "bright")] },
    { lines: ["The air scatters blue light far more than red, so the sky looks blue."], beats: [
      b(0, 4, { view: "noon", more: 0 }, "Sunlight has all the colors in it. The air sends some of it off on all sides, which is called scattering, and it does this to blue far more than to red.", "", "turn"),
      b(0, 13, { more: 1 }, "Blue light comes to the fox from every part of the sky. The air itself is not blue: the air in the attic is clear.", "", "bright")] },
    { lines: ["At sunset, light crosses more air, which scatters away the blue and leaves the red."], beats: [
      b(0, 5, { view: "path" }, "The gray band is the air. At noon light comes straight down through it. Now the Sun is low, and its light comes in at a slant, through far more air.", "", "turn"),
      b(0, 14, { view: "dusk" }, "Most of the blue has gone off on the way. The light that is left turns the clouds red and orange.", "Evening, from the attic window. The sky is red and orange low down and still blue high up. The fox and the owl look at the red clouds, and the Sun is behind the hills.", "bright")] },
  ],
  cover: { ...START, view: "prism", more: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
