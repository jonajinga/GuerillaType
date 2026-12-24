/* Stars and galaxies: the sixth unit of Astronomy (plans/stories-and-courses.md).

   A gray cat lies on a roof far from any town, with a firefly beside her, and looks at the stars. The sky
   is the true one at 43 degrees north in the middle of August, looking south: the band of the Milky Way
   goes up from the lower right and leans to the left, and Vega is high to the right of it. Stars are round
   and never have points. Nothing here can frighten: the supernova opens slowly in empty space, dimmer than
   the Moon in the other units, and no picture shows how the Sun will end.

   The state, on the root:
     data-view    roof, sizes, near, trip, year, prox, road, cloud, clump, fusion, balance, four, time, nova, mix, wheel
     data-sky     0; a, the firefly; b, the stars twinkle; c, sparks in the cat; d, the band; e, Vega; f, its light
     data-sun     0, 1       a ring around the Sun, among the four stars
     data-part    0, 1       the animals' part of the Sun's life, and the part to come
     data-open    0, 1       the shell of the supernova, open
     data-names   off        the check takes the names away

   To scale: the Sun and the Earth (109 to 1), the four stars, the line of the Sun's life, the marks of the
   light-years, the road around the globe (but not the ball or the pea), and the galaxy's width with the Sun's place in it. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--st-${n})`;
const LIGHT = { space: "#1F2850", low: "#4A5A92", star: "#FFFFFF", pale: "#FFD9B8", blue: "#CDDCFF", line: "#FFFFFF", way: "#C9D2EA", band: "#D5DAE8", rift: "#27315D", sun: "#FFD54F", sunl: "#FFE99A", white: "#FFF2E6", prox: "#FFB16E", arc: "#FFD5B3", night: "#0B1030", dark: "#111734", sea: "#4C9BD6", land: "#77B960", ice: "#F4F8FC",
  hill: "#2C3A62", hill2: "#22304F", tile: "#5D5270", tiled: "#4A4160", tilel: "#746888", brick: "#9A5B50", brickd: "#77443F", lamp: "#FFCE73", lampl: "#FFE7AE", wood: "#E5DCCF", woodd: "#8A7568",
  cat: "#9BA1B1", catd: "#747B8E", catl: "#C6CAD5", nose: "#D98E8E", eye: "#CFE07A", fly: "#4B3B3A", wing: "#A9B4D6", glow: "#E6F27A", push: "#FFF3C4", pull: "#8FC9F2", proton: "#F08A3C", neutron: "#F6E7C6", hot: "#9C3B22", hotl: "#F2A046", red: "#E58A7A", green: "#8CCBA2", azure: "#86AEEA", ember: "#D9775A", hh: "#8C6F57", hhd: "#5F4837", hhq: "#74594A", face: "#F0D9BC", ink: "#3A2A1E" };
const DARK = { space: "#0F1530", low: "#2B3765", star: "#E9EEF9", pale: "#F0CBA8", blue: "#BFD0F6", line: "#F3F6FC", way: "#B6C1DC", band: "#C2C9DA", rift: "#141B3A", sun: "#FFD24A", sunl: "#FFE48C", white: "#F7EADD", prox: "#F2A562", arc: "#EFC5A3", night: "#060919", dark: "#050817", sea: "#3F86BE", land: "#649F52", ice: "#DEE6F0",
  hill: "#1A2444", hill2: "#131C35", tile: "#443B57", tiled: "#352D47", tilel: "#5A4F6D", brick: "#7E4A42", brickd: "#5E3632", lamp: "#F7C366", lampl: "#FBDD9C", wood: "#C9BFB1", woodd: "#6E5C52",
  cat: "#8A90A1", catd: "#656C7F", catl: "#B3B8C5", nose: "#C47E7E", eye: "#C3D46E", fly: "#3A2C2B", wing: "#94A0C4", glow: "#DDEA70", push: "#FBEDB8", pull: "#7DB8E2", proton: "#E27E33", neutron: "#E8D8B5", hot: "#84301A", hotl: "#DB8C38", red: "#D27B6C", green: "#79B78F", azure: "#749CD8", ember: "#C4684D", hh: "#80654F", hhd: "#533E2F", hhq: "#695041", face: "#E0C8AA", ink: "#3A2A1E" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--st-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "star", a = "middle") => `<text x="${r1(x)}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const arrow = (c, x, y, a, n, w = 5) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.6)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.6)} ${r1(w * 1.7)}Z`)}`);
const ring = (x, y, r, c = "line", w = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v(c)}" stroke-width="${w}"/>`;
/* One star in ten is pale orange and one in ten pale blue. */
const tint = (i) => (i % 10 === 3 ? "pale" : i % 10 === 7 ? "blue" : "star");
const stars = (n, clear = [], top = 606) => list(n, (i) => { const x = -60 + ((i * 263) % 1380), y = 12 + ((i * 149) % top); return (y > 575 && x > 480 && x < 780) || clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) ? "" : o(tint(i), x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); });
const SPACE = (clear) => `${rect("space", -1500, -900, 4200, 2600)}${stars(46, clear)}`;
const grad = (id, stops) => `<radialGradient id="~${id}">${stops.map(([at, c, op]) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${op}"/>`).join("")}</radialGradient>`;
const glow = (id, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#~${id})"${e}/>`;
const SUN = (x, y, r, h = 1.7) => `${glow("sg", x, y, r1(r * h))}${o("sun", x, y, r)}${o("sunl", x - r * 0.16, y - r * 0.16, r * 0.64)}`;
const EARTH = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${o("sea", 0, 0, 100)}${p("land", "M-70-46C-40-86 20-84 34-60C24-34-4-30-14-6C-44-2-74-20-70-46ZM-4 14C24 4 50 22 40 50C28 74 6 78-4 58C-16 40-20 22-4 14ZM62-30C78-24 86 0 78 18C62 16 52-10 62-30Z")}${el("ice", 0, -92, 34, 7)}${el("ice", 0, 92, 36, 7)}`);

/* ---------- The sky over the roof ---------- */
/* The band's middle line, from its foot to overhead, and half its width there. */
const WAY = [[815, 470, 96], [796, 400, 92], [768, 320, 82], [728, 240, 72], [672, 160, 62], [600, 84, 54], [512, 10, 48], [420, -60, 44], [320, -130, 42]];
const wob = (i, q) => 1 + 0.16 * Math.sin(i * 2.3 + q);
const tape = (pts) => `M${pts.map((q) => q.map(r1).join(" ")).join("L")}Z`;
const smooth = (pts) => { const m = (a, c) => [r1((a[0] + c[0]) / 2), r1((a[1] + c[1]) / 2)], n = pts.length; return `M${m(pts[n - 1], pts[0]).join(" ")}${pts.map((q, i) => `Q${r1(q[0])} ${r1(q[1])} ${m(q, pts[(i + 1) % n]).join(" ")}`).join("")}Z`; };
const side = (f, q) => WAY.map(([x, y, w], i) => { const a = WAY[Math.max(0, i - 1)], c = WAY[Math.min(WAY.length - 1, i + 1)], h = Math.hypot(c[0] - a[0], c[1] - a[1]); return [x - ((c[1] - a[1]) / h) * w * f * wob(i, q), y + ((c[0] - a[0]) / h) * w * f * wob(i, q)]; });
const strip = (a, c, q = 0) => smooth([...side(a, q), ...side(c, q + 2).reverse()]);
const BAND = k("st-band", `${[[1.3, 0.03], [1.16, 0.035], [1.02, 0.045], [0.88, 0.05], [0.74, 0.055], [0.6, 0.06], [0.46, 0.06], [0.3, 0.06]].map(([f, op]) => p("band", strip(f, -f, f * 3), ` opacity="${op}"`)).join("")}${p("rift", smooth([...side(0.1, 1).slice(0, 7), ...side(-0.2, 4).slice(0, 7).reverse()]), ' opacity=".5"')}${p("rift", smooth([...side(-0.34, 2).slice(1, 5), ...side(-0.44, 5).slice(1, 5).reverse()]), ' opacity=".32"')}${list(74, (i) => { const j = i % 8, t = ((i * 37) % 100) / 100, a = WAY[j], c = WAY[j + 1], f = (((i * 61) % 100) / 50 - 1) * 0.9; return Math.abs(f + 0.05) < 0.16 ? "" : o("band", a[0] + (c[0] - a[0]) * t + a[2] * f, a[1] + (c[1] - a[1]) * t + a[2] * f * 0.4, 0.8 + (i % 3) * 0.3, ' opacity=".7"'); })}`);
const VEGA = [742, 66], EYES = [599, 386];
const twinkles = (i) => o(tint(i * 3 + 1), 230 + ((i * 197) % 830), 130 + ((i * 83) % 262), 1.5 + (i % 3) * 0.5);

/* ---------- The cat, with her head down or lifted; her tail hangs over the ridge ---------- */
const HEAD = (eyes) => `${p("catd", "M-25-10L-25-37L-6-24Z")}${p("cat", "M4-24L24-37L26-10Z")}${p("nose", "M9-23L21-31L22-16Z", ' opacity=".7"')}${p("nose", "M-21-15L-21-30L-11-22Z", ' opacity=".5"')}${el("cat", 0, 0, 29, 25)}${l("catd", 3.4, "M-7-24L-5-15M1-25V-15M9-24L7-15M-28-3L-19-2M28-3L19-2")}${el("catl", 1, 10, 14, 9.6)}${eyes}${p("nose", "M-3 4H5L1 8.6Z")}${l("catd", 2, "M1 9C0 13-4 14-7 12M1 9C2 13 6 14 9 12")}${l("catl", 1.3, "M-14 9L-37 5M-14 12L-36 15M16 9L39 5M16 12L38 15", ' opacity=".8"')}`;
const OPEN = (r) => `${el("eye", -11, -4, 7.4, r)}${el("eye", 12, -4, 7.4, r)}${el("ink0", -8.6, -6, 4.2, r * 0.74)}${el("ink0", 14.4, -6, 4.2, r * 0.74)}`;
const CAT = `${l("catd", 11.5, "M-78-10C-100-8-108 10-100 30C-96 42-104 52-112 50")}${l("cat", 7.6, "M-78-11C-98-9-105 10-97 30C-94 40-102 49-111 48")}${p("catd", "M-84 0C-98-22-86-54-54-60C-20-68 22-62 44-42C58-28 60-8 54 0Z")}${p("cat", "M-80-2C-92-22-82-51-52-56C-20-63 20-57 40-39C52-26 54-10 48-2Z")}${l("catd", 5, "M-58-54C-62-44-60-36-55-31M-38-58C-43-46-41-38-36-32M-17-60C-22-48-20-40-15-34M5-57C0-46 2-40 7-34")}${p("catd", "M-74 0C-80-22-58-38-36-30C-20-22-18-8-22 0Z", ' opacity=".55"')}${el("cat", -28, -4, 22, 6)}
${k("st-sparks", [[-60, -40], [-34, -46], [-6, -44], [20, -36], [-48, -20], [-12, -22], [14, -14], [36, -22]].map(([x, y], i) => `${o("lamp", x, y, 6 + (i % 3), ' opacity=".35"')}${o("lampl", x, y, 2.4)}`).join(""))}`;
const DOWN = k("st-down", `${el("catd", 78, -4, 32, 7)}${el("cat", 80, -5, 30, 6)}${g("translate(68 -28) rotate(4)", HEAD(`${el("eye", -11, -3, 7, 4)}${el("eye", 12, -3, 7, 4)}${el("ink0", -9.6, -3.4, 3.4, 3.6)}${el("ink0", 13.4, -3.4, 3.4, 3.6)}`))}`);
const UP = k("st-up", `${el("catd", 76, -4, 28, 7)}${el("cat", 78, -5, 26, 6)}${p("cat", "M10-54C26-74 44-82 60-74C72-58 66-30 52-14C34-12 14-30 10-54Z")}${p("catl", "M44-46C54-52 64-48 64-40C62-28 56-18 48-14C40-24 38-38 44-46Z", ' opacity=".7"')}${g("translate(56 -80) rotate(-17)", `${HEAD(OPEN(8))}${k("st-glint", `${o("star", -7.4, -8.4, 2.6)}${o("star", 15.6, -8.4, 2.6)}`)}`)}`);
const FLY = `${l("fly", 1.8, "M-5-3L-8 2M0-3V2M5-3L8 2M9-9L15-15M9-8L17-11")}${k("st-shine", glow("fl", -8, -6, 58))}${el("fly", 1, -6, 9, 4.6)}${el("glow", -9, -5.6, 6, 4.4)}${el("wing", -1, -9.6, 8, 2.8, ' transform="rotate(-9 -1 -9.6)" opacity=".85"')}${o("fly", 10, -7, 3.6)}`;
const HOUSE = `${p("brickd", "M388 368H466V520H388Z")}${p("brick", "M388 368H448V520H388Z")}${l("brickd", 2, "M388 392H448M388 416H448M388 440H448M388 464H448M412 368V392M436 392V416M406 416V440M430 440V464", ' opacity=".7"')}${rect("brickd", 380, 354, 94, 18, 3)}${rect("brick", 380, 354, 74, 18, 3)}
${p("tiled", "M196 476H1064L1230 760H30Z")}${p("tile", "M204 482H1056L1216 760H44Z")}${list(9, (i) => { const y = 506 + i * 26; return l("tiled", 3, `M${r1(200 - (y - 476) * 0.58)} ${y}H${r1(1060 + (y - 476) * 0.58)}`); })}${list(8, (r) => list(24 + r, (i) => { const y = 480 + r * 26, x = 206 - (y - 476) * 0.58 + (r % 2) * 18 + i * 37; return x > 1050 + (y - 476) * 0.58 ? "" : `<path d="M${r1(x)} ${y + 2}V${y + 24}" stroke="${v("tiled")}" stroke-width="2"/>`; }))}${list(23, (i) => rect(i % 2 ? "tilel" : "tile", 190 + i * 38.4, 470, 37, 13, 6))}
${glow("wl", 846, 566, 132)}${p("tiled", "M762 548L846 490L930 548V562H762Z")}${p("tilel", "M752 552L846 484L940 552L930 562L846 502L762 562Z")}${rect("woodd", 786, 548, 120, 100, 3)}${rect("lamp", 796, 556, 100, 92, 2)}${rect("lampl", 804, 584, 84, 64, 2, ' opacity=".7"')}${l("wood", 6, "M846 556V648M796 600H896")}${p("wood", "M796 556H820C818 576 808 592 796 598ZM896 556H872C874 576 884 592 896 598Z", ' opacity=".9"')}`;
const ROOF = k("st-roof", `<rect x="-1500" y="-900" width="4200" height="2600" fill="url(#~sk)"/>${stars(120, [[...VEGA, 30], [830, 380, 60], [700, 200, 45]], 400)}${BAND}${k("st-twink", list(30, twinkles))}${k("st-twink2", list(30, (i) => twinkles(i + 31)))}
${k("st-vega", glow("vg", ...VEGA, 34))}${o("blue", ...VEGA, 4.8)}${o("star", ...VEGA, 2.8)}
${p("hill", "M-1500 440C-900 380-300 420 60 408C240 396 380 428 560 420S880 398 1060 410S1700 380 2700 430V1700H-1500Z")}${p("hill2", "M-1500 480C-900 440-200 450 100 446C300 440 460 456 640 450S980 436 1200 446S1900 440 2700 470V1700H-1500Z")}${HOUSE}${g("translate(532 474)", `${CAT}${DOWN}${UP}`)}${k("st-lit", g("translate(716 472)", FLY))}${k("st-ray", `${l("blue", 2, `M${VEGA[0] - 5} ${VEGA[1] + 11}L${EYES[0] + 3} ${EYES[1] - 7}`, ' stroke-dasharray="1 9" opacity=".7"')}`)}${k("st-mote", `${glow("vg", ...EYES, 15)}${o("star", ...EYES, 3.6)}`)}`);

/* ---------- The Sun and the Earth ---------- */
const SIZES = k("st-sizes", `${rect("space", -1500, -900, 4200, 2600)}${SUN(590, 300, 218, 1.22)}${o("sea", 884, 300, 2)}${ring(884, 300, 17)}`);
const NEAR = k("st-near", `${SPACE([[470, 315, 215], [812, 315, 40]])}${SUN(470, 315, 140)}${EARTH(812, 315, 0.15)}`);
const TRIP = k("st-trip", `${SPACE([[400, 315, 120], [850, 315, 50], [630, 315, 60]])}${l("sunl", 3.4, "M462 315H818", ' stroke-dasharray="1 13" opacity=".8"')}${SUN(388, 315, 48)}${EARTH(856, 315, 0.24)}${k("st-beam", `${glow("sg", 830, 315, 22)}${o("sunl", 830, 315, 6)}`)}`);
const YEAR = k("st-year", `${SPACE([[380, 315, 50], [630, 315, 70], [466, 310, 12]])}${l("sunl", 4, "M398 315H880", ' stroke-dasharray="1 11"')}${SUN(372, 315, 14)}${l("line", 3, "M372 342V368M372 355H880M880 342V368")}${k("st-far", `${glow("sg", 880, 315, 24)}${o("sunl", 880, 315, 6)}`)}`);
/* A light-year is 110 here, so the nearest star is 467 from the Sun. */
const LY = 110, PXS = 370 + 4.25 * LY;
const PROX = k("st-prox", `${SPACE([[r1(PXS), 440, 30], [PXS - 70, 180, 130], [370, 440, 30]])}${l("way", 3, `M370 440H${PXS}`)}${[1, 2, 3, 4].map((n) => l("line", 3, `M${370 + n * LY} 428V452`)).join("")}${SUN(370, 440, 8)}${o("prox", PXS, 440, 4)}${l("way", 2, `M${PXS - 3} 430L${PXS - 140} 236M${PXS + 3} 430L${PXS + 20} 236`, ' opacity=".55"')}${o("night", PXS - 60, 180, 104)}${[[-70, -30, 1.6], [-34, 52, 1.4], [40, -62, 1.8], [66, 30, 1.4], [-10, -76, 1.2], [20, 74, 1.6]].map(([x, y, r]) => o("star", PXS - 60 + x, 180 + y, r)).join("")}${glow("px", PXS - 60, 180, 30)}${o("prox", PXS - 60, 180, 5)}${ring(r1(PXS - 60), 180, 104, "way", 7)}`);
/* The road goes 260 degrees around the globe: 29,000 of its 40,000 kilometers. */
const HOG = `${p("hhd", "M-46-8C-62-40-44-84-6-88C20-88 34-66 32-40C32-16 18-2-6 0C-26 2-40 0-46-8Z")}${p("hhq", "M-38-12C-50-38-34-72-6-76C12-74 24-58 24-40C22-20 10-10-8-8C-22-6-32-6-38-12Z")}${p("face", "M4-60C18-64 32-54 30-32C30-12 22-2 6-3C-8-8-8-52 4-60Z")}${p("face", "M-8-90C6-104 28-100 36-86C48-80 58-76 60-70C56-62 40-58 24-58C6-56-14-70-8-90Z")}${o("hh", -4, -90, 8)}${o("ink0", 60, -71, 4.4)}${o("ink0", 28, -82, 3.6)}${el("hhd", -10, -3, 17, 6)}${el("hhd", 18, -3, 18, 6)}`;
const RR = 178, on2 = (a, r = RR) => [r1(630 + r * Math.sin(a * D)), r1(330 - r * Math.cos(a * D))], END = on2(260, RR + 5);
const ROAD = k("st-road", `${SPACE([[630, 330, 290]])}${EARTH(630, 330, RR / 100)}<path fill="none" stroke="${v("tilel")}" stroke-width="15" d="M630 ${330 - RR}A${RR} ${RR} 0 1 1 ${on2(260).join(" ")}"/><path fill="none" stroke="${v("lampl")}" stroke-width="2.6" stroke-dasharray="11 9" d="M630 ${330 - RR}A${RR} ${RR} 0 1 1 ${on2(260).join(" ")}"/>${o("sun", 630, 330 - RR - 24, 17)}${el("sunl", 624, 330 - RR - 31, 4.4, 2.8)}${o("sea", 672, 330 - RR - 7, 4.4)}${g(`translate(584 ${330 - RR + 1}) rotate(-13) scale(.62)`, HOG)}${g(`translate(${END.join(" ")})`, `${o("prox", -14, -4, 9)}`)}`);

/* ---------- A star is born ---------- */
const lumpy = (r, q, n = 15) => smooth(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, s = r * (1 + 0.09 * Math.sin(i * 2.6 + q) + 0.05 * Math.sin(i * 4.1 + q * 2)); return [s * Math.cos(a), s * Math.sin(a)]; }));
const PUFF = "M330 250C360 190 430 210 470 170C530 120 590 160 640 140C710 110 770 150 800 190C860 200 930 230 920 290C960 340 930 400 880 420C860 480 780 470 730 500C660 540 610 490 560 510C490 530 440 490 410 450C350 450 300 400 330 350C290 320 300 280 330 250Z";
const FAR = `${rect("space", -1500, -900, 4200, 2600)}${stars(130, [], 606)}`, FIELD = '<use href="#~f"/>';
const CLOUD = k("st-cloud", `${FIELD}${p("ember", PUFF, ' opacity=".2" transform="translate(630 315) scale(.93 1.02) translate(-630 -315)"')}${p("dark", PUFF, ' opacity=".84" transform="translate(630 315) scale(.88 .96) translate(-630 -315)"')}${[[500, 280, 120, 1], [640, 330, 150, 3], [780, 300, 110, 5], [590, 390, 92, 7], [700, 230, 84, 2]].map(([x, y, r, q]) => p("dark", lumpy(r, q, 11), ` opacity=".45" transform="translate(${x} ${y})"`)).join("")}${[[450, 330, 96], [790, 350, 90], [580, 210, 80]].map(([x, y, r]) => glow("em", x, y, r, ' opacity=".22"')).join("")}`);
const inward = (i) => { const a = i * 36 + 14, r = 196 + (i % 3) * 14; return g(`translate(${r1(630 + r * Math.cos(a * D))} ${r1(315 - r * 0.74 * Math.sin(a * D))}) rotate(${r1(180 - Math.atan2(0.74 * Math.sin(a * D), Math.cos(a * D)) / D)})`, `${l("way", 5, "M-26 0Q-8-7 10-2", ' opacity=".7"')}${p("way", "M6-10L24 0L6 9Z", ' opacity=".8"')}`); };
const CLUMP = k("st-clump", `${FIELD}${p("dark", PUFF, ' opacity=".62" transform="translate(630 315) scale(.8) translate(-630 -315)"')}${p("dark", lumpy(168, 2, 13), ' opacity=".7" transform="translate(630 315) scale(1 .72)"')}${k("st-gas", list(10, inward))}${el("ember", 630, 315, 118, 40, ' opacity=".3"')}${el("ember", 630, 315, 84, 26, ' opacity=".42"')}${glow("em", 630, 315, 104)}${o("ember", 630, 315, 36)}${o("hotl", 625, 310, 21, ' opacity=".55"')}<path fill="none" stroke="${v("ember")}" stroke-width="11" opacity=".55" d="M526 321A104 32 0 0 0 734 321"/>${l("way", 4, "M570.3 347.2A104 32 0 0 0 696 345.8")}${g("translate(696 345.8) rotate(-15)", p("way", "M-3-8L15 0L-3 8Z"))}`);
const PRO = (x, y, r = 25) => `${o("proton", x, y, r)}${ring(x, y, r, "neutron", 3)}${l("line", 4, `M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}`)}`, NEU = (x, y, r = 25) => o("neutron", x, y, r);
const FUSION = k("st-fusion", `${rect("hot", -1500, -900, 4200, 2600)}${glow("ht", 630, 315, 640)}${k("st-four1", `${PRO(400, 230)}${PRO(486, 256)}${PRO(394, 366)}${PRO(480, 392)}`)}${arrow("line", 546, 315, 0, 84, 7)}${k("st-he", `${glow("wt", 768, 315, 150)}${list(8, (i) => g(`translate(768 315) rotate(${i * 45 + 22.5})`, l("push", 5, "M72 0Q80-12 88 0T104 0T120 0")))}${NEU(750, 297)}${PRO(787, 300)}${PRO(749, 333)}${NEU(785, 336)}`)}`);
const BALANCE = k("st-balance", `${SPACE([[630, 315, 260]])}${glow("sg", 630, 315, 236)}${o("sun", 630, 315, 160)}${glow("bl", 630, 315, 160)}${list(8, (i) => g(`translate(630 315) rotate(${i * 45})`, `${arrow("ink", 78, -13, 0, 74, 6)}${arrow("pull", 238, 13, 180, 74, 6)}`))}`);

/* ---------- Four stars on one scale, and the Sun's life as a line ---------- */
const FOUR = k("st-four", `${rect("space", -1500, -900, 4200, 2600)}${o("prox", 400, 315, 1.5)}${ring(400, 315, 13)}${glow("wh", 530, 315, 24)}${o("white", 530, 315, 10)}${glow("vg", 675, 315, 52)}${o("blue", 675, 315, 25)}${o("arc", 1054, 315, 268, ' opacity=".18"')}${o("arc", 1054, 315, 254)}${k("st-mark", ring(530, 315, 27, "sun", 3.4))}`);
const TX = 380, TY = 356, LIFE = k("st-time", `${SPACE([[630, 260, 330]])}<rect x="${TX}" y="${TY - 34}" width="500" height="68" fill="url(#~lf)"/>${list(9, (i) => l("ink", 1.6, `M${TX + 50 + i * 50} ${TY + 20}V${TY + 34}`, ` opacity="${i > 7 ? 0.2 : 0.5}"`))}${k("st-part", `${rect("land", TX + 200, TY - 34, 30, 68)}${l("line", 3, `M${TX + 200} ${TY + 46}V${TY + 54}H${TX + 230}V${TY + 46}M${TX + 238} ${TY + 46}V${TY + 54}H${TX + 480}`)}`)}${SUN(TX + 230, 208, 46)}${l("line", 5, `M${TX + 230} ${TY - 60}V${TY + 38}`)}`);

/* ---------- A supernova, and what comes of its gas ---------- */
const SHELL = `${glow("sh", 0, 0, 212)}${[["red", 176, 1, 8, "46 17 92 24"], ["azure", 160, 3, 6, "70 26 30 18"], ["green", 144, 5, 6, "34 30 64 22"], ["red", 124, 2, 4, "26 34 50 28"], ["azure", 186, 6, 4, "22 40 58 36"], ["green", 170, 8, 4, "18 52 40 30"]].map(([c, r, q, w, d]) => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d}" opacity=".62" d="${lumpy(r, q)}"/>`).join("")}${list(26, (i) => { const a = i * 2.4, r = 60 + ((i * 47) % 130); return o(["red", "azure", "green"][i % 3], r * Math.cos(a), r * Math.sin(a), 2 + (i % 3), ' opacity=".7"'); })}`;
const NOVA = k("st-nova", `${SPACE([[630, 305, 60]])}${k("st-point", `${glow("vg", 630, 305, 46)}${o("star", 630, 305, 7)}`)}${k("st-shell", g("translate(630 305)", SHELL))}`);
const MIX = k("st-mix", `${FIELD}${p("ember", PUFF, ' opacity=".18" transform="translate(764 330) scale(.6 .8) translate(-630 -315)"')}${p("dark", PUFF, ' opacity=".8" transform="translate(764 330) scale(.55 .74) translate(-630 -315)"')}${k("st-drift", [["red", 9, "M350 170C420 190 470 170 540 214C590 246 620 240 660 262"], ["azure", 7, "M336 236C400 250 450 232 520 268C570 292 610 288 650 304"], ["green", 7, "M352 306C410 298 470 318 530 318C580 316 620 336 664 336"], ["red", 6, "M340 386C410 374 470 392 540 374C590 364 620 372 652 366"], ["azure", 8, "M362 452C430 446 470 432 540 422C590 412 630 410 668 396"]].map(([c, w, d]) => `${l(c, w * 4, d, ' opacity=".14"')}${l(c, w * 2, d, ' opacity=".22"')}${l(c, w * 0.6, d, ' opacity=".6"')}`).join(""))}${list(12, (i) => o(["red", "azure", "green"][i % 3], 640 + ((i * 53) % 120), 240 + ((i * 71) % 190), 2 + (i % 2), ' opacity=".7"'))}${el("ember", 780, 330, 96, 25, ' opacity=".5"')}${el("dark", 780, 330, 66, 15, ' opacity=".6"')}${glow("sg", 780, 330, 76)}${o("sunl", 780, 330, 20)}<path fill="none" stroke="${v("ember")}" stroke-width="7" opacity=".9" d="M700 334A80 20 0 0 0 860 334"/>`);

/* ---------- The Milky Way from above: 500 wide, the Sun 130 from its middle; the arms trail ---------- */
const arm = (from, r0, turn, start = 0) => { const n = Math.round(turn / 15); return `M${Array.from({ length: n + 1 }, (_, i) => { const t = start + (i * (turn - start)) / n, r = r0 * 1.4 ** (t / 90), a = (from + t) * D; return `${r1(r * Math.cos(a))} ${r1(-r * Math.sin(a))}`; }).join("L")}`; };
const ARMS = [[242, 76, 1], [62, 76, 1], [152, 68, 0], [332, 68, 0]];
const WHEEL = k("st-wheel", `${rect("space", -1500, -900, 4200, 2600)}${g("translate(630 300)", `${glow("dk", 0, 0, 250)}${ARMS.map(([a, r, big]) => `${[[40, 0.09, 190], [34, 0.09, 226], [27, 0.1, 256], [19, 0.13, 280], [11, 0.16, 300]].map(([w, op, t]) => l("band", big ? w : r1(w * 0.6), arm(a, r, t), ` opacity="${big ? op : r1(op * 60) / 100}"`)).join("")}${l("star", big ? 3 : 2.2, arm(a, r, big ? 312 : 320), ` stroke-dasharray="0 ${big ? 8 : 11}" opacity="${big ? 0.9 : 0.6}"`)}${l("blue", 2, arm(a + 7, r, 300), ` stroke-dasharray="0 13" opacity="${big ? 0.8 : 0.45}"`)}${l("star", 1.6, arm(a - 8, r, 300), ' stroke-dasharray="0 17" opacity=".7"')}`).join("")}${[[17, 6, 54], [12, 0, 60], [7, -8, 68]].map(([w, t0, t9]) => l("band", w, arm(242, 116, t9, t0), ' opacity=".14"')).join("")}${l("star", 2, arm(242, 116, 62), ' stroke-dasharray="0 9" opacity=".7"')}${glow("cr", 0, 0, 52)}${g("rotate(-62)", `${el("lampl", 0, 0, 66, 19, ' opacity=".5"')}${el("lampl", 0, 0, 48, 13, ' opacity=".6"')}`)}${o("white", 0, 0, 13, ' opacity=".9"')}${o("sun", 0, 130, 3.4)}${ring(0, 130, 13, "sun", 3)}`)}`);

const VIEWS = { roof: ROOF, sizes: SIZES, near: NEAR, trip: TRIP, year: YEAR, prox: PROX, road: ROAD, cloud: CLOUD, clump: CLUMP, fusion: FUSION, balance: BALANCE, four: FOUR, time: LIFE, nova: NOVA, mix: MIX, wheel: WHEEL };
const NAMES = {
  trip: `${T(388, 402, 24, "Sun")}${T(856, 372, 24, "Earth")}${T(630, 290, 24, "8 minutes")}`,
  year: `${T(372, 292, 23, "Sun")}${T(626, 392, 25, "1 light-year")}`,
  prox: `${T(370, 412, 23, "Sun")}${[1, 2, 3, 4].map((n) => T(370 + n * LY, 480, 22, n)).join("")}${T(590, 514, 23, "light-years")}${T(PXS - 60, 58, 23, "Proxima Centauri")}`,
  fusion: `${T(440, 468, 24, "4 of hydrogen")}${T(768, 468, 24, "1 of helium")}`,
  balance: `${T(630, 310, 23, "gas pushes", "ink")}${T(630, 336, 23, "outward", "ink")}${T(630, 38, 23, "gravity pulls inward")}`,
  four: `${T(400, 362, 22, "Proxima")}${T(400, 387, 22, "Centauri")}${T(530, 372, 22, "Sun")}${T(675, 380, 22, "Vega")}${T(878, 322, 22, "Arcturus", "ink")}`,
  time: `${T(TX + 230, 144, 25, "today")}${T(TX + 194, TY + 82, 23, "animals", "star", "end")}${T(TX + 360, TY + 82, 23, "still to come")}`,
  wheel: T(630, 470, 23, "Sun").replace("<text", `<text stroke="${v("space")}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`),
};
export const svg = `<svg class="st-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><g id="~f">${FAR}</g><linearGradient id="~sk" x2="0" y2="1">${[[0, "night"], [0.36, "space"], [0.42, "space"], [0.53, "low"]].map(([a, c]) => `<stop offset="${a}" stop-color="${v(c)}"/>`).join("")}</linearGradient><linearGradient id="~lf">${[[0, "sun", 1], [0.46, "sun", 1], [0.8, "sunl", 1], [0.93, "sunl", 0.8], [1, "sunl", 0]].map(([a, c, q]) => `<stop offset="${a}" stop-color="${v(c)}" stop-opacity="${q}"/>`).join("")}</linearGradient>
${grad("fl", [[0, "glow", 0.75], [0.3, "glow", 0.3], [1, "glow", 0]])}${grad("wl", [[0, "lamp", 0.5], [1, "lamp", 0]])}${grad("vg", [[0, "blue", 0.9], [0.3, "blue", 0.35], [1, "blue", 0]])}${grad("sg", [[0, "sunl", 0.95], [0.55, "sun", 0.5], [1, "sun", 0]])}${grad("px", [[0, "prox", 0.7], [1, "prox", 0]])}${grad("em", [[0, "hotl", 0.7], [0.5, "ember", 0.4], [1, "ember", 0]])}${grad("ht", [[0, "hotl", 0.8], [1, "hot", 0]])}${grad("wt", [[0, "push", 0.9], [0.5, "push", 0.35], [1, "push", 0]])}${grad("bl", [[0, "push", 1], [0.7, "sunl", 0.5], [1, "sun", 0]])}${grad("wh", [[0, "white", 0.7], [1, "white", 0]])}${grad("sh", [[0, "azure", 0.1], [0.6, "azure", 0.14], [0.82, "red", 0.3], [1, "red", 0]])}${grad("dk", [[0, "band", 0.4], [0.6, "band", 0.18], [1, "band", 0]])}${grad("cr", [[0, "lampl", 0.9], [0.5, "lampl", 0.5], [1, "lampl", 0]])}</defs>
${Object.values(VIEWS).join("\n")}
${k("st-says", `${k("st-s1", T(630, 614, 24, "Not to scale"))}${k("st-s2", T(630, 614, 24, "Sizes to scale"))}${k("st-s3", T(630, 614, 24, "Sizes not to scale"))}${k("st-s4", T(630, 614, 24, "Time to scale"))}${k("st-s5", T(630, 614, 24, "Only the road is to scale"))}`)}
${k("st-names", `${k("st-nvega", T(VEGA[0] + 14, VEGA[1] - 16, 24, "Vega", "star", "start"))}${Object.entries(NAMES).map(([n, s]) => k(`st-n${n}`, s)).join("")}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".st-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--st-ink0:#1B1A2A}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .5s}
:is(${all.map((n) => `.st-${n}`).join()},.st-up,.st-sparks,.st-glint,.st-ray,.st-mote,.st-mark,.st-part,.st-shell,.st-s1,.st-s2,.st-s3,.st-s4,.st-s5,.st-nvega,${Object.keys(NAMES).map((n) => `.st-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.st-${n}`, SHOW)).join("")}${Object.keys(NAMES).map((n) => on("view", [n], `.st-n${n}`, SHOW)).join("")}
${on("view", ["near", "trip", "year", "clump", "mix"], ".st-s1", SHOW)}${on("view", ["sizes", "four"], ".st-s2", SHOW)}${on("view", ["prox"], ".st-s3", SHOW)}${on("view", ["road"], ".st-s5", SHOW)}${on("view", ["time"], ".st-s4", SHOW)}
${S} .st-band{opacity:.62}${S} .st-shine{opacity:.55}${S} .st-vega{opacity:.5}${on("sky", ["a"], ".st-shine", SHOW)}${on("sky", ["c"], ".st-sparks", SHOW)}${on("sky", ["d"], ".st-band", SHOW)}${on("sky", ["e", "f"], ".st-vega", SHOW)}${on("sky", ["e"], ".st-nvega", SHOW)}${on("sky", ["e", "f"], ".st-up", SHOW)}${on("sky", ["e", "f"], ".st-down", HIDE)}${on("sky", ["f"], ".st-glint", "opacity:1;transition:opacity 1s 3.6s")}${on("sky", ["f"], ".st-ray", SHOW)}
${live("view", "roof", ".st-shine", "animation:st-breathe 5s ease-in-out 3")}${live("sky", "b", ".st-twink", "animation:st-twinkle 1.7s ease-in-out 5")}${live("sky", "b", ".st-twink2", "animation:st-twinkle 2.3s ease-in-out .4s 4")}${live("sky", "f", ".st-mote", "animation:st-fall 3.6s linear 1")}
${live("view", "trip", ".st-beam", "animation:st-go 5s linear 1")}${live("view", "year", ".st-far", "animation:st-go2 6s linear 1")}${live("view", "clump", ".st-gas", "animation:st-in 8s ease-out 1")}${live("view", "fusion", ".st-four1", "animation:st-near 3s ease-out 1")}${live("view", "fusion", ".st-he", "animation:st-show 3s ease-out 1")}
${on("sun", [1], ".st-mark", SHOW)}${on("part", [1], ".st-part", SHOW)}${on("part", [0], ".st-ntime text:not(:first-child)", HIDE)}${on("open", [1], ".st-shell", SHOW)}${on("open", [1], ".st-point", "opacity:.25;transition:opacity 4s")}${live("open", 1, ".st-shell", "transform-origin:630px 305px;animation:st-open 7s ease-out 1")}${live("view", "mix", ".st-drift", "animation:st-mix 7s ease-out 1")}
@keyframes st-breathe{0%{opacity:.5}50%{opacity:1}100%{opacity:.5}}@keyframes st-twinkle{0%{opacity:1}40%{opacity:.5}70%{opacity:.85}100%{opacity:1}}@keyframes st-fall{0%{opacity:1;transform:translate(${VEGA[0] - EYES[0]}px,${VEGA[1] - EYES[1]}px)}97%{opacity:1}100%{opacity:0;transform:none}}@keyframes st-go{0%{transform:translate(-394px,0)}}@keyframes st-go2{0%{transform:translate(-486px,0)}}@keyframes st-in{0%{opacity:0;transform:translate(-252px,-126px) scale(1.4)}30%{opacity:1}}@keyframes st-near{0%{transform:translate(-26px,0)}}@keyframes st-show{0%{opacity:0}55%{opacity:0}}@keyframes st-open{0%{opacity:0;transform:scale(.1)}20%{opacity:.8}}@keyframes st-mix{0%{transform:translate(-60px,0)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${sel("box", "cover")} .st-says{opacity:0}${S}${sel("names", "off")} .st-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "roof", sky: 0, sun: 0, part: 0, open: 0 };
export const story = {
  id: "stars", title: "Stars and galaxies", after: "", ages: "Age 11 and up", grain: "line",
  about: "A cat on a roof far from town looks up at the stars, and at the faint band of light that is our own galaxy.",
  start: { set: { ...START }, look: "A roof at night, far from any town. A gray cat lies by the chimney with her chin on her paws, and a firefly glows beside her. The sky is full of stars, and a faint band of light goes up across it." },
  pages: [
    { lines: ["Every star that you see at night is a sun, far larger than the Earth."], beats: [
      b(0, 6, { sky: "a" }, "The firefly makes her own light, and so does every star. Stars do not come out at night. They are there all day too, but the bright sky hides them.", "", "low"),
      b(0, 14, { view: "sizes" }, "Here are the Sun and the Earth side by side, on one scale. The Earth is the small dot inside the ring.", "", "turn")] },
    { lines: ["Stars look small only because they are so far away."], beats: [
      b(0, 2, { view: "roof", sky: "b" }, "From the roof each star is a point of light. It twinkles because its light comes to us through moving air. The star itself is round, and has no points.", "", "bright"),
      b(0, 9, { view: "near" }, "The Sun is the one star that is near us. From as far away as the others, it would be a point of light too.", "", "turn")] },
    { lines: ["A light-year is not a time but a distance: how far light goes in a year."], beats: [
      b(0, 8, { view: "trip" }, "Light goes 300,000 kilometers in 1 second. It comes from the Sun to the Earth in about 8 minutes.", "", "pop"),
      b(0, 15, { view: "year" }, "In a year it goes about 9.5 trillion kilometers. That is a handy measure for the space between the stars.", "", "turn")] },
    { lines: ["The nearest star after the Sun is a little more than 4 light-years away."], beats: [
      b(0, 5, { view: "prox" }, "It is called Proxima Centauri. It is a small, dim star, and nobody can see it without a telescope.", "", "turn"),
      b(0, 13, { view: "road" }, "Think of the hedgehog's road, where the Earth was a pea and the Sun a ball 1 meter wide. This star would be nearly 29,000 kilometers away, almost three quarters of the way around the real Earth.", "", "pop")] },
    { lines: ["A star forms where gravity pulls together the gas and dust of a cold nebula."], beats: [
      b(0, 4, { view: "cloud" }, "A nebula is a great cloud between the stars. It is far thinner than air, and most of it is dark and cold.", "", "low"),
      b(0, 14, { view: "clump" }, "Here the cloud has drawn together into a clump. Slowly, over hundreds of thousands of years, it shrinks, spins, and grows warm.", "", "turn")] },
    { lines: ["In its hot middle, hydrogen turns into helium: this is fusion, and the star shines."], beats: [
      b(0, 7, { view: "fusion" }, "At millions of degrees, the nuclei of hydrogen atoms join and make helium. That gives off a great deal of energy.", "", "bright"),
      b(0, 14, { view: "balance" }, "The hot gas pushes outward, and gravity pulls inward. The two balance, and so the star stays the same size and shines on and on.", "", "turn")] },
    { lines: ["The hottest stars look blue-white, and the coolest look orange."], beats: [
      b(0, 4, { view: "four" }, "Four stars on one scale: Proxima Centauri, the Sun, blue-white Vega, and part of Arcturus, a giant.", "", "turn"),
      b(0, 9, { sun: 1 }, "The Sun is in between. Seen from space it is nearly white, as it is drawn here. Even the coolest stars are thousands of degrees hot.", "", "pop")] },
    { lines: ["The Sun is about halfway through its life, with 5 billion years still to shine."], beats: [
      b(0, 7, { view: "time" }, "This line is the Sun's whole life. It began to shine about 4.6 billion years ago, and the mark is today.", "", "turn"),
      b(0, 14, { part: 1 }, "There have been animals on the Earth for about 600 million years, the short part before the mark. The time still to come is more than 8 times as long.", "", "pop")] },
    { lines: ["A few great stars end in a supernova, which scatters new elements into space."], beats: [
      b(0, 7, { view: "nova" }, "A supernova is the sudden, bright end of a very heavy star. The Sun is far too small for it.", "", "low"),
      b(0, 13, { open: 1 }, "The gas goes out into space as a glowing cloud, and in it are elements that the star has made. One star that will end so, Betelgeuse, is about 550 light-years away, and it would not harm us.", "", "turn")] },
    { lines: ["The calcium in your bones and the iron in your blood were made in stars."], beats: [
      b(0, 4, { view: "mix" }, "The cloud from an old star mixes into other clouds, and new stars and planets form from them. The Sun and the Earth did too.", "", "turn"),
      b(0, 14, { view: "roof", sky: "c" }, "So the cat has something of the old stars in her, and so do you.", "", "bright")] },
    { lines: ["Gravity holds more than 100 billion stars together in our galaxy, the Milky Way."], beats: [
      b(0, 7, { view: "wheel" }, "A galaxy is a great family of stars. Ours is a flat wheel with spiral arms, drawn here as astronomers have worked it out from inside. The Sun is about halfway out. The Sun and all its planets together are far smaller than its dot.", "", "turn"),
      b(0, 13, { view: "roof", sky: "d" }, "Our home is inside the wheel. Look along it from the roof, and its many stars make this faint band of light. Every star over the roof belongs to it, as we do.", "", "low")] },
    { lines: ["The starlight that you see tonight left its star years ago."], beats: [
      b(0, 1, { sky: "e" }, "The bright star high over the roof is Vega. It is 25 light-years away.", "", "pop"),
      b(0, 10, { sky: "f" }, "So this light set out from Vega about 25 years ago. It has crossed all that way, and it ends its trip in the cat's eyes. Vega is still there, shining.", "The roof again, late at night. The cat has lifted her head and looks up at one bright star, blue-white, high beside the faint band. A little of its light shines in her eyes. The firefly glows beside her.", "bright")] },
  ],
  cover: { ...START, sky: "e" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
