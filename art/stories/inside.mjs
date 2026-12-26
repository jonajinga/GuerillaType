/* Inside the Earth: the second unit of The Earth (plans/the-earth.md).

   An anteater has an Earth of clay. A quarter of it, like a segment of an orange, is cut out, so its left half shows the
   ground and its right half shows the layers face on, true to scale: at 230 to the radius of 6,371 kilometers the inner
   core is 44, the outer core 82, the mantle 103, and the crust under land 1, so that it is a line and no more.

   One face of the Earth serves the whole unit, seen from above 10 south and 20 west. The coasts and the edges of the
   plates are points in degrees, put on the ball here. South America, turned 57 degrees about a point at 44 north and 31
   west, closes on Africa; as the ocean opens, the line along its middle stays midway. The points are rough: a picture
   on a ball, and no map.

   The state, on the root:
     data-view    yard, cut, big, rind, waves, press, plates, side, ridge, under, crumple, slide, join, eve
     data-lit     0, crust, mantle, outer, inner     the layer that is lit in the big ball
     data-step    0, 1     the second part of a picture
     data-names   off      the check takes the names away

   No red glow, no flame, and no crack that stands open. The mantle is the color of stone. */

const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round, D = Math.PI / 180;
const v = (n) => `var(--ie-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C", paper: "#FFFDF4", paperd: "#D5CDB8", lit: "#FFE08A",
  sky: "#BFE2F1", skyl: "#E1F1F7", eve: "#F3BE8E", evel: "#FBE0BC", hill: "#9CC981", grass: "#86BA68", grassd: "#6A9D50", wood: "#A5744B", woodd: "#7B5334", woodl: "#C69468", fence: "#E9DCC3", fenced: "#CDBB98",
  sea: "#4F9FD0", seal: "#74B8E0", sead: "#3C84B4", land: "#8DBB62", landd: "#719D4A", ice: "#EEF5F9", crust: "#6E4A30", man: "#C9986B", manl: "#D8AE85", mand: "#A97A50", out: "#F0A63C", outl: "#F7C065", inn: "#FFF0B0", innd: "#E9CF74",
  soft: "#DDB58C", stiff: "#A8876B", stiffd: "#8E7059", rock: "#9A8E84", rockl: "#B6AAA0", rockd: "#7D7269", bas: "#5A5E6B", basl: "#7B8090", mag: "#F07A2C", water: "#8CCBE6", waterd: "#5FA9CB",
  pa: "#FF8A5C", pb: "#FFD95A", pc: "#F58BB4", pd: "#B98CF0", pe: "#FFB45E", pf: "#F4F1FF", w1: "#1F63C4", w2: "#C2351F",
  an: "#8D8078", and: "#6B5F59", anl: "#B3A69D", band: "#2E2A2C", cream: "#F2EADF", claw: "#EADCC2", skin: "#B47B55", skinl: "#E8BFA0", apple: "#CE3F36", appl: "#FBF1D2", stem: "#6B4A2C" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8", paper: "#EFEBDD", paperd: "#B3AB95", lit: "#FFD36A",
  sky: "#4A7D9B", skyl: "#6C99B2", eve: "#8E5B52", evel: "#B47C5C", hill: "#5F8B54", grass: "#527E47", grassd: "#426A39", wood: "#83593B", woodd: "#5C3D29", woodl: "#A1754F", fence: "#B9AB90", fenced: "#978A70",
  sea: "#3B80AC", seal: "#5B9CC4", sead: "#2C678D", land: "#739C50", landd: "#5B803C", ice: "#D3DEE6", crust: "#553822", man: "#AB7F57", manl: "#BD946D", mand: "#8A6340", out: "#D98F2B", outl: "#E6AA52", inn: "#F3E19A", innd: "#CDB25C",
  soft: "#BC9670", stiff: "#8B6E57", stiffd: "#725A47", rock: "#7D7269", rockl: "#978C82", rockd: "#625950", bas: "#4A4E5A", basl: "#6B7080", mag: "#E26C22", water: "#4F93B1", waterd: "#397590",
  pa: "#FF8A5C", pb: "#FFD95A", pc: "#F58BB4", pd: "#B98CF0", pe: "#FFB45E", pf: "#F4F1FF", w1: "#2B6FD0", w2: "#B93220",
  an: "#7B6F68", and: "#5C514C", anl: "#9E9189", band: "#211E20", cream: "#DDD4C8", claw: "#D3C5AB", skin: "#9A6745", skinl: "#D2A687", apple: "#B5332B", appl: "#E8DDBB", stem: "#4F361F" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ie-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const use = (id, t = "") => `<use href="#~${id}"${t ? ` transform="${t}"` : ""}/>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("ie-more", s), LESS = (s) => k("ie-less", s);

/* ---------- The ball ---------- */
const R = 230, LAT0 = -10 * D, LON0 = -20 * D;
const vec = ([a, b]) => [Math.cos(a * D) * Math.cos(b * D), Math.cos(a * D) * Math.sin(b * D), Math.sin(a * D)];
/* A turn about a point on the ball, by the right hand. */
const turn = (q, pole, deg) => { const u = vec(pole), c = Math.cos(deg * D), s = Math.sin(deg * D), d = q[0] * u[0] + q[1] * u[1] + q[2] * u[2], x = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]]; return q.map((n, i) => n * c + x[i] * s + u[i] * d * (1 - c)); };
/* From the ball to the picture. What lies behind is brought to the rim. */
const flat = ([x, y, z]) => { const a = x * Math.cos(LON0) + y * Math.sin(LON0), e = -x * Math.sin(LON0) + y * Math.cos(LON0), n = z * Math.cos(LAT0) - a * Math.sin(LAT0), f = z * Math.sin(LAT0) + a * Math.cos(LAT0), h = f < 0 ? Math.hypot(e, n) || 1 : 1; return [r0((e / h) * R), r0((-n / h) * R)]; };
const POLE = [44, -30.6];
const line = (pts, deg = 0, shut = true) => { const out = []; const n = pts.length; for (let i = 0; i < (shut ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let j = 0; j < m; j++) out.push([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m]); } if (!shut) out.push(pts[n - 1]); const q = out.map((x) => flat(deg ? turn(vec(x), POLE, deg) : vec(x)).join(" ")).filter((x, i, w) => x !== w[i - 1]); return `M${q.join("L")}${shut ? "Z" : ""}`; };
const SA = [[12, -72], [11, -64], [10, -62], [8, -60], [6, -55], [4, -51], [0, -50], [-1, -48], [-3, -41], [-5, -36], [-8, -35], [-13, -38.5], [-18, -39.5], [-23, -42], [-25, -48], [-29, -49], [-33, -53], [-35, -57], [-38, -58], [-41, -63], [-45, -66], [-50, -68], [-54, -67], [-55, -69], [-52, -74], [-46, -75], [-40, -73.7], [-33, -71.6], [-25, -70.5], [-18, -70.5], [-14, -76], [-6, -81], [-2, -80.5], [2, -78.5], [7, -77.7], [9, -76], [11, -75]];
const AF = [[36, -6], [37, 3], [37, 10], [33, 11], [31, 18], [32, 23], [31, 30], [31, 33], [28, 34], [20, 37], [15, 40], [11, 43], [11, 51], [2, 45.5], [-4, 39.5], [-11, 40.5], [-16, 40], [-20, 35], [-25, 33], [-29, 32], [-34, 26], [-34.5, 19], [-30, 17], [-23, 14.5], [-17, 11.8], [-12, 13.7], [-6, 12.3], [0, 9.4], [4, 9.5], [4, 7], [6, 4], [5, -2], [4.5, -8], [8, -13], [12, -16.7], [15, -17.4], [21, -17], [26, -14.5], [30, -9.7], [34, -6.5]];
const NA = [[9, -78], [9, -83], [15, -83], [16, -88], [21, -87], [21, -90], [18, -95], [22, -98], [29, -95], [30, -89], [29, -83], [25, -81], [30, -81], [35, -76], [40, -74], [44, -66], [47, -60], [52, -56], [60, -65], [62, -75], [70, -100], [50, -130], [20, -110], [10, -86], [7, -80]];
const EU = [[36, -6], [37, -9], [43, -9], [43, -2], [48, -4], [51, 2], [54, 8], [58, 6], [62, 5], [70, 20], [70, 40], [45, 40], [40, 27], [38, 23], [40, 19], [45, 13], [38, 16], [44, 9], [42, 3], [37, -2]];
const GRL = [[60, -44], [65, -40], [70, -23], [80, -20], [80, -60], [70, -53]], UK = [[50, -5], [51, 1], [55, -2], [58, -4], [55, -6]], MAD = [[-12, 49], [-25, 46], [-25, 44], [-16, 44]];
const ANT = [[-63, -57], [-70, -62], [-75, -60], [-78, -40], [-75, -20], [-70, 0], [-69, 30], [-67, 60], [-89, 60], [-89, -90], [-73, -100], [-66, -66]];
/* The edges of the plates. */
const MID = [[65, -18], [57, -33], [50, -30], [45, -28], [39, -30], [30, -42], [23, -45], [15, -46], [11, -44], [8, -38], [1, -30], [0, -25], [-1, -15], [-8, -13], [-15, -13], [-22, -12], [-30, -13], [-38, -16], [-45, -15], [-50, -9], [-55, 0]];
const WEST = [[-46, -76], [-40, -75], [-33, -73], [-20, -71], [-10, -79], [-3, -81], [2, -80], [7, -78]], SOUTH = [[-55, 0], [-58, -10], [-60, -24], [-60, -50], [-55, -66], [-53, -74], [-46, -76]];
const CAR = [[7, -78], [11, -75], [12, -70], [11, -62], [13, -58], [17, -59], [19, -64], [19, -72], [19, -80], [16, -88]], TIE = [[15, -59], [15, -46]], NORTH = [[39, -30], [37, -20], [36, -10], [36, -5], [37, 5], [37, 12], [35, 23]], CAPE = [[-55, 0], [-52, 15], [-47, 32], [-40, 45], [-30, 58]];
const from = (a, x) => a.slice(a.findIndex((q) => q[0] === x)), upto = (a, x) => a.slice(0, a.findIndex((q) => q[0] === x) + 1);
const PLATE = {
  pa: [...from(MID, 15), ...SOUTH.slice(1), ...WEST.slice(1), ...CAR.slice(1, 5), [15, -59]],
  pb: [...from(MID, 39), ...CAPE.slice(1), [0, 75], [30, 60], ...[...NORTH].reverse().slice(0, -1)],
  pc: [...upto(MID, 15), [15, -59], ...CAR.slice(5), [16, -115], [60, -140], [85, -90]],
  pe: [...upto(MID, 39), ...NORTH.slice(1), [35, 60], [60, 80], [85, 40]],
  pd: [...WEST, [7, -83], [0, -105], [-30, -112], [-46, -100]],
  pf: [...CAPE, [-50, 80], [-88, 80], [-88, -110], [-50, -110], [-46, -76], ...[...SOUTH].reverse().slice(1, -1)],
};
const SEA = `${o("sead", 0, 0, R)}${o("sea", -8, -8, R - 10)}${el("seal", -70, -80, 110, 90, ' opacity=".3"')}`;
const COAST = (d, c = "land") => `<path fill="${v(c)}" stroke="${v("landd")}" stroke-width="2.4" stroke-linejoin="round" d="${d}"/>`;
const REST = `${[NA, EU, GRL, UK, MAD].map((a) => COAST(line(a))).join("")}<path fill="${v("ice")}" d="${line(ANT)}"/>`;
const EDGES = [MID, WEST, SOUTH, CAR, TIE, NORTH, CAPE].map((a) => line(a, 0, false)).join("");
const SHADE = `<circle r="${R}" fill="url(#~sh)"/>`;
const WORLD = `${use("se")}${use("re")}${use("af")}${use("s0")}`;

/* ---------- The ball cut open ---------- */
const HALF = (r) => `M0-${r}A${r} ${r} 0 0 1 0 ${r}Z`, RIN = 44, ROUT = 126, RMAN = 229;
const speck = (n, a, b, s) => list(n, (i) => { const t = ((i * 0.618 + s) % 1) * 170 - 85, q = a + ((i * 0.7549 + s) % 1) * (b - a); return `M${r0(q * Math.cos(t * D))} ${r0(q * Math.sin(t * D))}l${4 + (i % 3) * 3} ${(i % 2) * 3 - 1}`; });
const FACE = `${p("crust", HALF(R))}${p("man", HALF(RMAN - 1))}${p("manl", `M0-196A196 196 0 0 1 0 196V170A170 170 0 0 0 0-170Z`, ' opacity=".5"')}${l("mand", 3, speck(34, ROUT + 14, 216, 0.2), ' opacity=".6"')}${p("out", HALF(ROUT))}${l("outl", 5, "M0-100C40-96 74-68 88-30M22-70C50-60 66-36 70-10M74 30C66 60 44 84 14 94M46 34C40 52 26 64 8 70")}${p("inn", HALF(RIN))}${l("innd", 2.4, `M0-${RIN}A${RIN} ${RIN} 0 0 1 0 ${RIN}`)}`;
const LEFTB = `<g clip-path="url(#~lh)">${use("wo")}${SHADE}</g>`;
const CUT = `${LEFTB}${use("fa")}${l("crust", 2, `M0-${R}V${R}`)}`;

/* ---------- The anteater ---------- */
const EATER = (arm) => `${p("and", "M-30 40C-76 30-112 66-128 118C-138 152-128 184-104 184C-84 182-74 152-56 124C-44 106-30 96-20 92Z")}${l("an", 4, "M-108 106C-112 130-112 152-106 170M-90 84C-96 110-98 132-92 156M-70 66C-76 92-80 110-74 134M-50 58C-54 76-58 90-56 110")}${p("and", "M2 60H50C58 110 54 150 50 182H4C10 150 6 110 2 60Z")}${p("an", "M-48 20C-58 80-54 140-44 182H4C2 150 10 120 20 90L46 20Z")}${[[-44, 182], [6, 182]].map(([x, y]) => `${p("anl", `M${x} ${y - 12}H${x + 50}C${x + 60} ${y - 8} ${x + 62} ${y + 2} ${x + 56} ${y + 4}H${x}Z`)}${l("claw", 5, `M${x + 46} ${y + 2}h12M${x + 34} ${y + 3}h12`)}`).join("")}${p("an", "M-48 30C-60-46-50-112-14-142C28-150 52-104 48 30Z")}${p("cream", "M-30-132C-22-142-12-146 0-146L52-52C54-40 52-24 50-14Z")}${p("band", "M-26-130C-20-138-12-142-2-142L50-46C52-38 51-30 50-24Z")}${arm}
${p("an", "M-30-146C-34-182 0-202 34-192C76-180 118-158 148-128C155-119 148-111 138-116C106-132 66-138 34-130C8-124-24-122-30-146Z")}${p("anl", "M20-134C60-146 106-136 138-117C106-130 66-136 34-130C26-128 20-130 20-134Z")}${el("and", -10, -190, 9, 13, ' transform="rotate(-24 -10 -190)"')}${el("anl", -9, -188, 4.5, 8, ' transform="rotate(-24 -9 -188)"')}${o("ink0", 40, -168, 4.8)}${o("white", 41.6, -169.8, 1.7)}${el("ink0", 145, -122, 5, 4)}${l("and", 2.4, "M132-122C122-128 110-132 98-133")}`;
const PAW = (x, y) => `${o("anl", x, y, 11)}${l("claw", 5, `M${x + 6} ${y - 5}l11-1M${x + 8} ${y + 1}l11 3M${x + 5} ${y + 7}l9 6`)}`;
const REACH = `${l("anl", 22, "M10-88C34-76 58-70 78-70")}${PAW(86, -70)}`, REST2 = `${l("anl", 22, "M8-86C22-60 40-46 62-44")}${PAW(70, -44)}`;
const WIRE = (x, y, w) => `${l("dim", 2.6, `M${x} ${y}C${x + w * 0.3} ${y + 12} ${x + w * 0.7} ${y + 12} ${x + w} ${y}`)}${rect("woodd", x - 8, y - 15, 11, 30, 4)}${rect("woodd", x + w - 3, y - 15, 11, 30, 4)}`;

/* ---------- The yard ---------- */
const GROUND = `${p("hill", "M-1500 300C-500 230 200 300 520 262S1100 230 1400 270S2300 240 2700 280V1700H-1500Z")}${list(30, (i) => rect("fence", -40 + i * 46, 286, 26, 96, 4) + p("fence", `M${-40 + i * 46} 290L${-27 + i * 46} 274L${-14 + i * 46} 290Z`))}${rect("fenced", -1500, 306, 4200, 12)}${rect("fenced", -1500, 348, 4200, 12)}${p("grass", "M-1500 376C-400 364 400 380 800 370S2000 380 2700 372V1700H-1500Z")}${l("grassd", 4, list(30, (i) => `M${10 + ((i * 197) % 1240)} ${400 + ((i * 83) % 220)}l4-12l5 12`))}`;
const YARD = `${FULL("sky")}${rect("skyl", -1500, 130, 4200, 180)}${use("gd")}`;
const TABLE = `${rect("woodd", 372, 470, 26, 200)}${rect("woodd", 890, 470, 26, 200)}${rect("wood", 330, 440, 620, 36, 6)}${rect("woodl", 330, 438, 620, 11, 5)}`;
const STAND = (x) => `${p("woodd", `M${x - 42} 440L${x - 26} 424H${x + 26}L${x + 42} 440Z`)}`;
const BX = 684, BS = 130 / R, BY = 300;
const YARDV = k("ie-yard", `${use("yd")}${g("translate(406 444) scale(.86)", EATER(REACH))}${use("tb")}${STAND(BX)}${g(`translate(${BX} ${BY}) scale(${r1(BS * 1000) / 1000})`, `${use("wo")}${SHADE}`)}${WIRE(470, 423, 66)}`);
const WEDGE = (x) => g(`translate(${x} ${BY}) scale(${r1(BS * 1000) / 1000})`, use("fa"));
const CUTV = k("ie-cut", `${use("yd")}${g("translate(390 446) scale(.82)", EATER(REACH))}${use("tb")}${STAND(644)}${g(`translate(644 ${BY}) scale(${r1(BS * 1000) / 1000})`, use("cu"))}${WEDGE(804)}${STAND(858)}${WIRE(430, 423, 66)}`);
const PRESS = k("ie-press", `${use("yd")}${g("translate(390 446) scale(.82)", EATER(REACH))}${use("tb")}${STAND(BX)}${g(`translate(${BX} ${BY}) scale(${r1(BS * 1000) / 1000})`, use("cu"))}${k("ie-home", `<g transform="translate(${BX + 34} ${BY}) scale(${r1(BS * 1000) / 1000})"><g clip-path="url(#~rh)">${use("wo")}${SHADE}</g></g>${l("ink", 5, `M${BX + 206} ${BY}h-26M${BX + 188} ${BY - 9}l-11 9l11 9`)}`)}${WIRE(430, 423, 66)}`);

/* ---------- The big ball, one layer lit at a time ---------- */
const CX = 556, CY = 315;
const RING = (a, b2) => `M0-${b2}A${b2} ${b2} 0 0 1 0 ${b2}V${a}A${a} ${a} 0 0 0 0-${a}Z`;
const VEIL = (a, b2) => `<path fill="${v("ink0")}" fill-opacity=".46" fill-rule="evenodd" d="${HALF(R)}${b2 ? (a ? RING(a, b2) : HALF(b2)) : ""}"/><path fill="${v("ink0")}" fill-opacity=".3" d="M0-${R}A${R} ${R} 0 0 0 0 ${R}Z"/>`;
const GLOW = (d) => l("lit", 5, d);
const LAY = {
  crust: `${VEIL(0, 0)}${l("lit", 3, `M0-${R - 1.5}A${R - 1.5} ${R - 1.5} 0 0 1 0 ${R - 1.5}`)}`,
  mantle: `${VEIL(ROUT, RMAN)}${GLOW(RING(ROUT, RMAN))}${MORE(l("cream", 5, "M143-76L170-90Q182-97 173-112A206 206 0 0 0 100-180Q84-188 78-175L66-148Q60-135 76-127A148 148 0 0 1 121-85Q131-69 143-76ZM158-34L188-40Q201-43 204-25A206 206 0 0 1 192 74Q185 90 173 84L146 71Q133 65 140 48A148 148 0 0 0 147-13Q145-31 158-34ZM28 160L33 189Q36 203 53 199A206 206 0 0 0 140 151Q153 138 143 128L120 108Q110 99 97 112A148 148 0 0 1 43 142Q26 146 28 160Z") + ["translate(159 -85) rotate(-28)", "translate(72 -161) rotate(114)", "translate(176 -37) rotate(-12)", "translate(158 77) rotate(206)", "translate(31 177) rotate(80)", "translate(131 118) rotate(222)"].map((t) => g(t, p("cream", "M-6-13L15 0L-6 13Z"))).join(""))}`,
  outer: `${VEIL(RIN, ROUT)}${GLOW(RING(RIN, ROUT))}`,
  inner: `${VEIL(0, RIN)}${p("inn", HALF(RIN))}${MORE(`<path d="${HALF(RIN)}" fill="url(#~gw)"/>`)}${GLOW(HALF(RIN))}${l("w2", 5, `M0 0L${r1(RIN * 0.92)} ${r1(RIN * 0.33)}`)}${o("w2", 0, 0, 5)}${o("w2", r1(RIN * 0.92), r1(RIN * 0.33), 5)}`,
};
const APPLE = g("translate(868 500)", `${l("stem", 7, "M4-46C4-62 10-70 18-76")}${p("apple", "M0-44C-34-64-66-36-60 6C-54 46-24 62 0 50C24 62 54 46 60 6C66-36 34-64 0-44Z")}<path fill="${v("appl")}" stroke="${v("apple")}" stroke-width="2.4" d="M0-44C-34-64-66-36-60 6C-54 46-24 62 0 50C24 62 54 46 60 6C66-36 34-64 0-44Z"/>${p("innd", "M0-20C-16-14-18 16 0 28C18 16 16-14 0-20Z", ' opacity=".6"')}${el("stem", -5, 4, 3.4, 7)}${el("stem", 5, 4, 3.4, 7)}`);
const COMPASS = g("translate(868 496)", `${o("woodd", 0, 0, 62)}${o("innd", 0, 0, 56)}${o("paper", 0, 0, 49)}${l("ink0", 3, "M0-45V-38M0 45V38M-45 0H-38M45 0H38")}${T(0, -20, 24, "N", "ink0")}${p("w2", "M-9 4L0-20L9 4Z", ' transform="translate(0 6)"')}${p("dim", "M-9 10L0 34L9 10Z")}${o("ink0", 0, 10, 4)}`);
const BIG = k("ie-big", `${FULL("page")}${g(`translate(${CX} ${CY})`, use("cu") + Object.entries(LAY).map(([n, s]) => k(`ie-l${n}`, s)).join(""))}${k("ie-apple", APPLE)}${k("ie-compass", MORE(COMPASS))}`);

/* ---------- The crust, at 9 to the kilometer; 0 is the level of the sea ---------- */
const KM = 9, SL = 196, yk = (n) => SL + n * KM;
const RULE = (x, a, b2, n) => `${rect("paperd", x + 3, a - 8, 50, b2 - a + 22, 5)}${rect("lit", x, a - 11, 50, b2 - a + 22, 5)}${l("ink0", 3, n.map((_, i) => `M${x + 2} ${r1(a + ((b2 - a) * i) / (n.length - 1))}h13`).join(""))}`;
const RIND = k("ie-rind", `${FULL("skyl")}${rect("man", -1500, 250, 4200, 1550)}${l("mand", 4, list(26, (i) => `M${10 + ((i * 211) % 1240)} ${490 + ((i * 59) % 130)}l16 3`), ' opacity=".6"')}
${rect("water", 560, SL, 2200, 60)}${rect("waterd", 560, SL, 2200, 4)}
${p("rock", `M-1500 ${yk(-0.6)}C-600 ${yk(-0.8)} 200 ${yk(-1.2)} 330 ${yk(-0.7)}S430 ${yk(-1.4)} 500 ${yk(-0.6)}S580 ${yk(0.2)} 640 ${yk(1.4)}S690 ${yk(4)} 720 ${yk(4)}V${yk(9)}C690 ${yk(9)} 670 ${yk(12)} 630 ${yk(20)}S560 ${yk(30)} 500 ${yk(30)}H-1500Z`)}${p("bas", `M700 ${yk(4)}H2700V${yk(9)}H690Z`)}${p("grassd", `M-1500 ${yk(-0.6)}C-600 ${yk(-0.8)} 200 ${yk(-1.2)} 330 ${yk(-0.7)}S430 ${yk(-1.4)} 500 ${yk(-0.6)}S560 ${yk(-0.1)} 590 ${yk(0.3)}L584 ${yk(0.9)}C540 ${yk(0.3)} 500 ${yk(0)} 480 ${yk(0)}S380 ${yk(-0.6)} 330 ${yk(-0.1)}S-600 ${yk(-0.2)}-1500 ${yk(0)}Z`)}${l("rockl", 4, list(18, (i) => `M${-20 + ((i * 113) % 560)} ${220 + ((i * 71) % 230)}l20 4`), ' opacity=".7"')}${l("basl", 3, list(14, (i) => `M${726 + ((i * 97) % 520)} ${242 + ((i * 7) % 32)}l14 1`), ' opacity=".7"')}
${LESS(l("lit", 6, `M322 ${yk(0)}H470M322 ${yk(30)}H480`))}${RULE(344, yk(0), yk(30), [0, 1, 2, 3])}${[0, 10, 20, 30].map((n) => T(383, yk(n) + 8, 20, n, "ink0")).join("")}${MORE(`${l("lit", 6, `M716 ${yk(4)}H920M716 ${yk(9)}H920`)}${RULE(840, yk(4), yk(9), [0, 1, 2, 3, 4, 5])}${T(878, yk(4) + 6, 20, 0, "ink0")}${T(878, yk(9) + 8, 20, 5, "ink0")}`)}`);

/* ---------- The waves: 0 is at the top, and right is positive ---------- */
const at = (deg, r) => [r1(r * Math.sin(deg * D)), r1(-r * Math.cos(deg * D))], at2 = (deg, r) => at(deg, r).join(" ");
/* In the mantle a path is bowed, its hollow side toward the ground, and at 104 degrees it just clears the core. */
const BOW = (d) => { const c = R * Math.cos((d / 2) * D), low = c * (1 - (0.1 * Math.abs(d)) / 104); return `M${at2(0, R)}Q${at2(d / 2, 2 * low - c)} ${at2(d, R)}`; };
const INTO = (a) => { const m = a / 2; return `Q${at2(m * 0.72, (R + ROUT) / 2 - 7)} ${at2(a, ROUT)}`; };
const THROUGH = (d, a) => `M${at2(0, R)}${a ? INTO(a) : `L${at2(0, ROUT)}`}L${at2(d - a, ROUT)}${a ? `Q${at2(d - a + (a / 2) * 1.28, (R + ROUT) / 2 - 7)} ${at2(d, R)}` : `L${at2(d, R)}`}`;
const HUT = (d) => { const [x, y] = at(d, R); return g(`translate(${x} ${y}) rotate(${d})`, `${rect("ink", -11, -19, 22, 19, 2)}${p("ink", "M-15-18L0-31L15-18Z")}${rect("lit", -4, -14, 8, 9, 1)}`); };
const WAVES = k("ie-waves", `${FULL("page")}${g("translate(630 322) scale(1.06)", `${use("fa")}${use("fa", "scale(-1 1)")}${l("w1", 4.4, [50, 90, -70, 24, -30].map(BOW).join("") + THROUGH(160, 24) + THROUGH(-150, -30) + THROUGH(180, 0))}${MORE(l("w2", 4.4, [36, 70, 100, -50, -96].map(BOW).join("") + [14, -12, 38, -40].map((a) => `M${at2(0, R)}${INTO(a)}`).join(""), ' stroke-dasharray="1 10"') + [14, -12, 38, -40].map((a) => { const [x, y] = at(a, ROUT); return l("w2", 5, `M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`); }).join(""))}${[50, 90, 160, -70, 180].map(HUT).join("")}<circle cy="-${R}" r="13" fill="none" stroke="${v("w1")}" stroke-width="4"/>${o("w1", 0, -R, 5)}`)}`);

/* ---------- The plates on the ball ---------- */
const PLATES = k("ie-plates", `${FULL("page")}${g("translate(630 315) scale(1.2)", `${use("wo")}<g clip-path="url(#~ba)" opacity=".46">${Object.entries(PLATE).map(([c, a]) => p(c, line(a))).join("")}</g>${use("ed")}${SHADE}`)}`);

/* ---------- Plates from the side: a plate is 150 thick for 100 kilometers ---------- */
const SOFT = (y) => `${rect("soft", -1500, y, 4200, 1600)}${l("man", 4, list(36, (i) => `M${-10 + ((i * 173) % 1270)} ${y + 30 + ((i * 67) % 300)}q12-5 26 0`), ' opacity=".8"')}`;
const PUSH = (x, y, a, s = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, `<path fill="${v("lit")}" stroke="${v("ink0")}" stroke-width="4" stroke-linejoin="round" d="M-46-13H4V-30L44 0L4 30V13H-46Z"/>`);
const SIDE = k("ie-side", `${FULL("skyl")}${SOFT(300)}${rect("water", 640, 206, 2200, 60)}${p("stiff", "M-1500 216H2700V350C1200 350 900 352 700 348S-400 352-1500 350Z")}${p("rock", "M-1500 198C-300 186 200 196 330 182S480 168 560 196S660 212 700 214V222C660 232 640 256 560 256H-1500Z")}${p("bas", "M690 213H2700V224H690Z")}${p("grassd", "M-1500 198C-300 186 200 196 330 182S480 168 560 196L592 203C500 200 440 184 330 194S-300 200-1500 208Z")}${l("stiffd", 4, list(26, (i) => `M${20 + ((i * 199) % 1230)} ${272 + ((i * 31) % 66)}l20 3`), ' opacity=".6"')}
${LESS(`${PUSH(820, 296, 0, 1.1)}${l("woodd", 5, "M420 420h70M560 470h70M760 430h70M860 520h60M380 540h60M640 560h60")}${[[494, 420], [634, 470], [834, 430], [924, 520], [444, 540], [704, 560]].map(([x, y]) => p("woodd", `M${x - 4} ${y - 9}L${x + 13} ${y}L${x - 4} ${y + 9}Z`)).join("")}`)}
${MORE(`${rect("paperd", 340, 378, 552, 192, 12)}${rect("paper", 334, 372, 552, 192, 12)}${l("ink0", 3, `M452 506H812M452 506V486M452 506${list(5, (i) => `M${524 + i * 72} 506V${i === 4 ? 494 : 488}`)}`)}${[0, 1, 2, 3, 4, 5].map((n) => T(452 + n * 72, 536, 24, n, "ink0")).join("")}${T(846, 536, 24, "cm", "ink0")}<rect x="446" y="409" width="294" height="47" rx="8" fill="${v("lit")}" stroke="${v("ink0")}" stroke-width="3"/>${g("translate(423 432) rotate(90) scale(1.8)", `${p("skin", "M-27 49V-4C-27-20-14-16 0-16S27-20 27-4V49Z")}${p("skinl", "M-13-16H13V22C10 32-10 32-13 22Z")}`)}${PUSH(820, 296, 0, 1.1)}`)}`);
const MIRROR = (s) => s + g("translate(1259 0) scale(-1 1)", s);
const RIDGE = k("ie-ridge", `${rect("sky", -1500, -900, 4200, 1100)}${rect("water", -1500, 100, 4200, 400)}${rect("waterd", -1500, 100, 4200, 5)}${SOFT(230)}${MIRROR(`${p("stiff", "M630 252C560 262 500 300 400 330C240 372-300 410-1500 420V236C-400 232 260 232 420 214C500 204 560 186 600 176L616 188L630 184Z")}${p("bas", "M630 184L616 172L604 160L588 178L566 176L540 192L506 194L470 206L420 206C260 226-400 228-1500 230V246C-400 244 260 242 420 224C500 214 560 200 600 192L630 202Z")}`)}${l("stiffd", 4, "M80 330l22 2M190 290l22 1M300 316l20-4M420 270l20-5M860 270l-20-5M960 316l-20-4M1070 290l-22 1M1180 330l-22 2", ' opacity=".6"')}
${MORE(`${MIRROR(p("lit", "M630 184L616 172L604 160L588 178L566 176L540 192L540 206C570 200 590 194 600 192L630 202Z", ' opacity=".85"'))}${p("mag", "M627 188H633V226C652 228 674 236 676 246C672 258 648 260 630 260S588 258 584 246C586 236 608 228 627 226Z")}${l("woodd", 6, "M630 470V340")}${p("woodd", "M617 346L630 322L643 346Z")}${PUSH(420, 296, 180)}${PUSH(840, 296, 0)}`)}`);
const UNDER = k("ie-under", `${rect("sky", -1500, -900, 4200, 1100)}${rect("water", -1500, 150, 2190, 200)}${rect("waterd", -1500, 150, 2190, 5)}${SOFT(260)}
${p("stiff", "M572 232L640 200H2700V400C1300 404 900 400 760 384C680 372 620 310 572 240Z")}${p("rock", "M572 232C600 196 640 150 690 140C730 122 760 104 790 112C830 96 860 130 900 134C1000 150 1800 146 2700 148V250C1300 262 960 270 860 262C760 280 640 270 572 232Z")}${p("grassd", "M620 172C650 148 670 144 690 140C730 122 760 104 790 112C830 96 860 130 900 134C1000 150 1800 146 2700 148V160C1300 158 1000 162 900 146C860 140 830 110 790 124C760 118 730 136 690 152C666 156 644 164 620 172Z")}
${p("stiff", "M-1500 214C-300 212 300 210 430 214C540 220 620 282 700 372C760 440 820 520 880 640L770 700C710 580 640 490 570 420C500 360 440 330 330 326C100 322-600 326-1500 328Z")}${p("bas", "M-1500 206C-300 204 300 202 430 206C544 212 624 274 704 364C764 432 826 516 888 636L878 642C818 524 756 442 696 374C618 288 540 226 430 220C300 216-300 218-1500 220Z")}${l("stiffd", 4, "M100 270l22 1M240 290l22 0M380 262l22 2M520 300l18 12M620 390l15 17M740 500l13 19M940 330l22 2M1080 300l22 0M820 316l22 3", ' opacity=".6"')}${PUSH(396, 268, 4)}`);
const CRUMPLE = k("ie-crumple", `${rect("sky", -1500, -900, 4200, 1300)}${SOFT(330)}${p("stiff", "M-1500 300H2700V430C1200 432 900 440 780 500C720 540 540 540 480 500C360 440 60 432-1500 430Z")}${p("rock", "M-1500 200C-300 196 300 204 400 190L440 182L476 187L520 160L548 170L590 142L622 158L652 138L690 161L716 155L752 179L786 176L830 188C960 204 1800 198 2700 200V300C1300 304 980 306 860 330C780 360 740 460 630 466C520 460 480 360 400 330C280 306-300 304-1500 300Z")}
${l("rockl", 6, "M-1500 250C-300 244 200 244 340 236C400 232 424 212 450 218S486 262 514 240S548 184 580 196S604 262 630 248S656 176 688 190S706 262 736 244S772 204 806 218S884 236 930 236C1100 240 1900 244 2700 250M-1500 280C-300 280 200 280 340 276C410 274 440 262 470 280S516 350 548 320S590 262 622 292S650 400 684 360S730 286 770 300S860 284 930 276C1100 278 1900 282 2700 280")}${p("ice", "M590 142L574 151L590 149L604 156L614 154ZM652 138L632 151L648 148L664 155L676 152ZM520 160L508 168L520 166L532 168L540 167Z")}${p("grassd", "M-1500 200C-300 196 300 204 400 190L396 202C300 214-300 206-1500 210ZM830 188C960 204 1800 198 2700 200V210C1800 208 960 214 834 200Z")}${PUSH(372, 372, 0)}${PUSH(888, 372, 180)}`);

/* ---------- A boundary from above: the right side slides toward us ---------- */
const FIELD = (x) => `${list(16, (i) => { const X = x + 40 + ((i * 137) % 560), Y = -60 + ((i * 89) % 720); return Math.abs(Y - 300) < 60 ? "" : `${o("landd", X, Y, 15)}${o("land", X - 3, Y - 4, 11)}`; })}`;
const SLIP = 110;
const SLIDE = k("ie-slide", `${FULL("grass")}${rect("hill", -1500, -900, 2130, 2600)}${FIELD(20)}${l("waterd", 44, "M-1500 300C-300 270 200 330 400 306S560 300 632 300")}${l("water", 34, "M-1500 300C-300 270 200 330 400 306S560 300 632 300")}
<g class="ie-right"><rect x="630" y="-900" width="2100" height="2600" fill="${v("grass")}"/>${FIELD(620)}${l("waterd", 44, "M628 300C700 300 780 320 860 300S1500 280 2700 300")}${l("water", 34, "M628 300C700 300 780 320 860 300S1500 280 2700 300")}</g>
${rect("fenced", 618, -900, 24, 2600)}${l("rock", 4, list(24, (i) => `M${622 + (i % 3) * 5} ${-10 + i * 28}l${6 + (i % 2) * 5} 13`), ' opacity=".8"')}${LESS(l("water", 34, "M600 300H660"))}${MORE(`${l("waterd", 44, `M604 300H630V${300 + SLIP}H656`)}${l("water", 34, `M596 300H630V${300 + SLIP}H664`)}${PUSH(480, 170, -90)}${PUSH(780, 170, 90)}`)}`);

/* ---------- The two coasts ---------- */
const TURNS = [0, 14, 28.5, 43, 57], RIFT = from(MID, 15);
const JOIN = k("ie-join", `${FULL("page")}${g("translate(630 315) scale(1.2)", `${use("se")}${use("af")}${use("s4")}${SHADE}`)}`);
const SLOW = TURNS.map((_, i) => k(`ie-f${i}`, `${use(`s${i}`)}${i < 4 ? use(`m${i}`) : ""}`)).join("");
const EVE = k("ie-eve", `${FULL("eve")}${rect("evel", -1500, 130, 4200, 180)}${use("gd")}${rect("dusk", -1500, 226, 4200, 1500, 0, ' opacity=".2"')}${o("lit", 880, 96, 34)}${o("lit", 880, 96, 52, ' opacity=".35"')}${g("translate(398 446) scale(.86)", EATER(REST2))}${use("tb")}${STAND(712)}${g(`translate(712 252) scale(${r1((178 / R) * 1000) / 1000})`, `${use("se")}${use("re")}${use("af")}${SLOW}${k("ie-now", use("ed"))}${SHADE}`)}${WIRE(850, 424, 70)}`);

const VIEWS = { yard: YARDV, cut: CUTV, big: BIG, rind: RIND, waves: WAVES, press: PRESS, plates: PLATES, side: SIDE, ridge: RIDGE, under: UNDER, crumple: CRUMPLE, slide: SLIDE, join: JOIN, eve: EVE };
const TAGN = (x, y, t, c = "ink", a = "middle") => T(x, y, 26, t, c, a), LEAD = (d) => l("ink", 3.4, d);
const NAMES = {
  crust: `${LEAD(`M${CX + 150} ${CY - 178}L800 112`)}${TAGN(806, 118, "crust", "ink", "start")}`, mantle: `${LEAD(`M${CX + 176} ${CY - 70}L800 210`)}${TAGN(806, 216, "mantle", "ink", "start")}`,
  outer: `${LEAD(`M${CX + 84} ${CY - 24}H798`)}${TAGN(804, 288, "outer", "ink", "start")}${TAGN(804, 318, "core", "ink", "start")}`, inner: `${LEAD(`M${CX + 28} ${CY - 18}L798 ${CY + 2}`)}${TAGN(804, 312, "inner", "ink", "start")}${TAGN(804, 342, "core", "ink", "start")}${LEAD(`M${CX + 21} ${CY + 9}L${CX + 60} ${CY + 130}H798`)}${TAGN(804, 454, "1,221 km", "ink", "start")}`,
  rind: `${TAGN(480, 332, "crust", "ink0")}${TAGN(630, 560, "mantle", "ink0")}${TAGN(780, 178, "sea", "ink0")}${TAGN(480, 164, "land", "ink0")}${T(383, 500, 22, "km", "ink0")}${MORE(T(878, 318, 22, "km", "ink0"))}`,
  side: `${TAGN(470, 312, "plate", "ink0")}${LESS(TAGN(630, 400, "softer rock", "ink0"))}`,
};
const ON = { rind: ["view", "rind"], side: ["view", "side"] };
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
const stop = (n, c, q) => `<stop offset="${n}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
export const svg = `<svg class="ie-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>${CLIP("lh", `<path d="M0-${R}A${R} ${R} 0 0 0 0 ${R}Z"/>`)}${CLIP("rh", `<path d="${HALF(R)}"/>`)}${CLIP("ba", `<circle r="${R}"/>`)}<radialGradient id="~sh" cx=".36" cy=".32" r=".72">${stop(0.5, "ink0", 0)}${stop(1, "ink0", 0.3)}</radialGradient><radialGradient id="~gw" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${RIN}">${stop(0.3, "white", 1)}${stop(1, "white", 0)}</radialGradient>
<g id="~se">${SEA}</g><g id="~re">${REST}</g><g id="~af">${COAST(line(AF))}</g>${TURNS.map((t, i) => `<g id="~s${i}">${COAST(line(SA, t))}</g>${i < 4 ? `<g id="~m${i}">${l("lit", 4, line(RIFT, t / 2, false))}</g>` : ""}`).join("")}<g id="~wo">${WORLD}</g><g id="~ed">${l("ink0", 7, EDGES, ' opacity=".55"')}${l("lit", 4, EDGES)}</g><g id="~fa">${FACE}</g><g id="~cu">${CUT}</g><g id="~gd">${GROUND}</g><g id="~yd">${YARD}</g><g id="~tb">${TABLE}</g></defs>
${Object.values(VIEWS).join("\n")}
${k("ie-names", Object.entries(NAMES).map(([n, s]) => k(`ie-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ie-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), LIT = Object.keys(LAY);
export const css = `${S}{${vars(LIGHT)};--ie-ink0:#1B1A2A;--ie-white:#FBFAF7;--ie-dusk:#E08A4A}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}${S} g.ie-right{transition:transform 1.6s ease-in-out}
:is(${all.map((n) => `.ie-${n}`).join()},.ie-more,.ie-apple,.ie-compass,${LIT.map((n) => `.ie-l${n}`).join()},.ie-f1,.ie-f2,.ie-f3,.ie-f4,${Object.keys(NAMES).map((n) => `.ie-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.ie-${n}`, SHOW)).join("")}${on("step", [1], ".ie-more", SHOW)}${on("step", [1], ".ie-less", HIDE)}
${LIT.map((n) => `${S}${sel("view", "big")}${sel("lit", n)} :is(.ie-l${n},.ie-n${n}){${SHOW}}`).join("")}${on("lit", ["crust"], ".ie-apple", SHOW)}${on("lit", ["outer"], ".ie-compass", SHOW)}${Object.entries(ON).map(([n, [a, b]]) => on(a, [b], `.ie-n${n}`, SHOW)).join("")}
${S}${sel("view", "slide")}${sel("step", 1)} .ie-right{transform:translateY(${SLIP}px)}
${[4, 3, 2, 1, 0].map((i, j) => `${S}.is-live${sel("view", "eve")} .ie-f${i}{animation:ie-f${i} 4.5s step-end 1}@keyframes ie-f${i}{0%{opacity:${j ? 0 : 1}}${j ? `${j * 20}%{opacity:1}` : ""}${j < 4 ? `${(j + 1) * 20}%{opacity:0}` : ""}100%{opacity:${j < 4 ? 0 : 1}}}`).join("")}${S}.is-live${sel("view", "eve")} .ie-now{animation:ie-now 5.4s ease-in 1}@keyframes ie-now{0%{opacity:0}84%{opacity:0}100%{opacity:1}}
${S}.is-live${sel("view", "press")} .ie-home{animation:ie-home 1.8s ease-out 1}@keyframes ie-home{0%{transform:translate(110px,0)}100%{transform:translate(0,0)}}
${S}${sel("names", "off")} .ie-names{opacity:0}${S}[data-box="narrow"] .ie-names text{font-weight:800}`;

/* For the next unit, which has the same ball and the same views from the side. */
export const globe = { R, line, flat, vec, lands: [NA, EU, GRL, UK, MAD, AF, SA], ice: ANT, edges: [MID, WEST, SOUTH, CAR, TIE, NORTH, CAPE], ridge: RIDGE, under: UNDER };

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "yard", lit: "0", step: 0 };
export const story = {
  id: "inside", title: "Inside the Earth", after: "", ages: "Age 11 and up", grain: "line",
  about: "An anteater makes an Earth of clay, cuts it open, and marks the plates on it.",
  start: { set: { ...START }, look: "A sunny yard. An anteater stands at a table beside a ball of clay, painted with blue seas and green lands. She holds a wire with two handles." },
  pages: [
    { lines: ["The Earth has layers, and the outer one, the crust, is thin."], beats: [
      b(0, 3, { view: "cut" }, "The anteater has cut a wedge out of her ball, all the way to the middle. The layers inside are true to scale.", "", "pop"),
      b(0, 11, { view: "big", lit: "crust", step: 0 }, "The crust is all rock, and every land and every sea lies on it. It is to the Earth about what the skin is to an apple.", "", "turn")] },
    { lines: ["The crust is about 30 kilometers thick under land, and 5 under the sea."], beats: [
      b(0, 8, { view: "rind" }, "Here a piece of the crust is drawn large. Under high mountains it is much thicker than this.", "", "turn"),
      b(0, 13, { step: 1 }, "The 5 is counted from the floor of the sea down. Nobody has ever dug all the way through the crust, on land or at sea.", "", "pop")] },
    { lines: ["Below it is the mantle, hot rock that goes down to 2,900 kilometers."], beats: [
      b(0, 4, { view: "big", lit: "mantle", step: 0 }, "The mantle is the largest layer by far. It is not a sea of magma. Nearly all of it is solid.", "", "turn"),
      b(0, 12, { step: 1 }, "Yet it flows, so slowly that nobody could see it move. The ice of a glacier is solid too, and it creeps downhill.", "", "low")] },
    { lines: ["Below that is the outer core, about 2,300 kilometers of liquid iron and nickel."], beats: [
      b(0, 5, { lit: "outer", step: 0 }, "Here the rock ends, and metal begins. It is so hot that it has melted.", "", "turn"),
      b(0, 13, { step: 1 }, "The liquid metal moves all the time. Its stirring makes the Earth a great magnet, and so the needle of a compass points north.", "", "pop")] },
    { lines: ["The inner core, at the center, is solid metal, about 5,400 degrees Celsius."], beats: [
      b(0, 8, { lit: "inner", step: 0 }, "It is a ball, and from its middle to its edge is 1,221 kilometers. It is the hottest part of all, but the weight of everything above presses it solid.", "", "turn"),
      b(0, 12, { step: 1 }, "That is about as hot as the face of the Sun. But nothing burns there. The metal is only very hot, and it glows.", "", "bright")] },
    { lines: ["Nobody has been there, but waves from earthquakes pass through, and show what is inside."], beats: [
      b(0, 9, { view: "waves", step: 0 }, "When the ground shakes in one place, seismic waves run out through the whole Earth. Stations far away record them, though nobody there feels a thing.", "", "low"),
      b(0, 14, { step: 1 }, "One kind of wave goes through rock and through liquid. Another kind goes only through what is solid, and none of it comes out beyond the core. So the outer core must be liquid.", "", "bright")] },
    { lines: ["The crust and the stiff top of the mantle are broken into plates."], beats: [
      b(0, 8, { view: "press", step: 0 }, "The wedge goes back into its place. The crust and the rock just under it hold together, as one stiff shell.", "", "turn"),
      b(0, 12, { view: "plates" }, "There are about a dozen large plates, and some small ones, and they fit together all around the Earth. Many of them carry both land and sea floor.", "", "pop")] },
    { lines: ["Plates creep over softer rock below, a few centimeters in a year."], beats: [
      b(0, 5, { view: "side" }, "This is a plate seen from the side. The softer rock under it is solid too, but it can flow a little. The plate does not float on magma.", "", "turn"),
      b(0, 11, { step: 1 }, "A fingernail grows about as fast. Some plates hardly move, and the quickest go more than 7 centimeters in a year. Stations on the ground measure it.", "", "pop")] },
    { lines: ["Where two plates move apart under the sea, new sea floor forms between them."], beats: [
      b(0, 4, { view: "ridge", step: 0 }, "This is the middle of an ocean, seen from the side. A long line of mountains runs along the sea floor here.", "", "turn"),
      b(0, 13, { step: 1 }, "Hot rock rises from below, and a little of it melts. The magma fills the gap as it opens, and cools into basalt. So no deep crack stands open.", "", "low")] },
    { lines: ["Where two plates meet, one slides under the other, or both crumple into mountains."], beats: [
      b(0, 8, { view: "under", step: 0 }, "Here sea floor meets land. The sea floor is thinner, and heavier for its size, so it is the one that goes down.", "", "turn"),
      b(0, 13, { view: "crumple" }, "Here land meets land, and neither goes far down. The highest mountains on Earth are still rising in this way, where India pushes into Asia.", "", "low")] },
    { lines: ["At some boundaries plates slide past each other."], beats: [
      b(0, 2, { view: "slide" }, "A boundary is an edge where two plates meet. This one is seen from above, and a stream runs across it.", "", "turn"),
      b(0, 7, { step: 1 }, "As the plates went by, they put a bend in the stream. On one such boundary they pass at about 5 centimeters a year. It is no open gap, but a belt of cracked rock, pressed together.", "", "pop")] },
    { lines: ["Africa and South America were once joined, and now an ocean lies between them."], beats: [
      b(0, 6, { view: "join", step: 0 }, "Their coasts still fit, like two pieces of a puzzle. The same kind of slow creeping has parted them. The other lands are left out here.", "", "turn"),
      b(0, 13, { view: "eve" }, "The Atlantic began to open more than 100 million years ago. New sea floor still forms along its middle, and it grows wider by about 4 centimeters a year.", "The yard in evening sun. The ball of clay is whole again on its stand, with the edges of the plates marked in pale lines. South America and Africa face each other across a blue ocean. The anteater stands beside it and looks, and the wire lies on the table.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
