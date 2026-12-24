/* The Sun and its planets: the fourth unit of Astronomy (plans/stories-and-courses.md).

   A hedgehog and a magpie build a model along a straight road, true to one scale in sizes and distances
   alike. The Sun is a painted ball 1 meter wide, and 1 meter of road stands for 1.39 million kilometers,
   so the Earth is a pea of 9.2 millimeters, 108 meters off, and Neptune a walnut at 3.2 kilometers. The posts are 40 centimeters tall and the hedgehog 25. Every
   width comes from one table below, in millimeters. A picture that is to scale says in what.

   The state, on the root:
     data-view    road, sun, ball, system, above, four, posts, giants, jupiter, saturn, ring, back, map, fly, ruler, empty, pluto, last
     data-pea     0, 1       the pea beside the ball, with a ring around it
     data-small   0, 1       a moon, some asteroids, and a comet
     data-row     0, 1       eleven Earths across Jupiter
     data-names   off        the check takes the names away

   The painted ball has no rays and no glow, and no Sun stands in any sky. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--pl-${n})`;
/* Millimeters in the model, and meters from the ball. */
const W = { me: 3.5, ve: 8.7, ea: 9.2, ma: 4.9, ju: 102.8, sa: 86.6, ur: 36.7, ne: 35.6 }, FAR = { me: 42, ve: 78, ea: 108, ma: 164, ju: 559, sa: 1025, ur: 2075, ne: 3234 }, NAME = { me: "Mercury", ve: "Venus", ea: "Earth", ma: "Mars", ju: "Jupiter", sa: "Saturn", ur: "Uranus", ne: "Neptune" };
const LIGHT = { space: "#1F2850", star: "#FFFFFF", line: "#FFFFFF", way: "#C9D2EA", sun: "#FFD54F", sunl: "#FFE99A", night: "#0B1030",
  me: "#A79A8C", med: "#85796D", mel: "#C9BEB1", ve: "#EFE0B4", ved: "#D3BF8A", ea: "#4C9BD6", ead: "#77B960", eal: "#F4F8FC", ma: "#C8603C", mad: "#9C4527", ju: "#E9D3B4", jud: "#B9774F", jul: "#F8EEDF", spot: "#B8432F", sa: "#E6CD94", sad: "#C9AC6C", sar: "#F3ECDC", sarr: "#CFC4AE", sac: "#75738A", ur: "#A6DCDD", urd: "#82BFC4", ne: "#9CC4EC", ned: "#78A3D0", pu: "#D9C2A6", pud: "#B39A7E", pul: "#F7F0E6",
  sky: "#A9DAF2", skyl: "#E2F3F8", hill: "#9CC97C", hilld: "#7DB062", grass: "#8AC26B", grassd: "#6DA552", road: "#D9C7A6", roadd: "#BCA57E", post: "#9A6F4A", postd: "#74502F", ball: "#FFCF3F", balld: "#E0A51F", balll: "#FFE589", shade: "#24304A", tree: "#5FA04E", treed: "#467F39",
  hh: "#8C6F57", hhd: "#5F4837", hhq: "#74594A", face: "#F0D9BC", mag: "#23263A", magw: "#FAFBFF", magb: "#3E6FB8", beak: "#3A3A44", barrow: "#C4573F", barrowd: "#953D2A", wheel: "#4A4E62", metal: "#C3CAD6", ruler: "#F2D58A", rulerd: "#C9A64E", panel: "#E9EEF8", ink: "#25304E", e1: "#2E3A78", e2: "#E08F6A", eg: "#4C6B4E", egd: "#38523B", eroad: "#8D7F78" };
const DARK = { space: "#0F1530", star: "#E6ECF8", line: "#F3F6FC", way: "#B6C1DC", sun: "#FFD24A", sunl: "#FFE48C", night: "#060919",
  me: "#9A8E81", med: "#786D62", mel: "#BBB0A4", ve: "#E1D2A7", ved: "#C2AF7D", ea: "#3F86BE", ead: "#649F52", eal: "#DEE6F0", ma: "#BB5836", mad: "#8E3E23", ju: "#DAC4A5", jud: "#A96B46", jul: "#EBE0D0", spot: "#A93C2A", sa: "#D6BE87", sad: "#B99D61", sar: "#E4DCCB", sarr: "#BDB29D", sac: "#625F6C", ur: "#97CCCD", urd: "#74AEB3", ne: "#8DB4DB", ned: "#6B94BF", pu: "#C9B296", pud: "#A48C71", pul: "#E8E0D4",
  sky: "#5C94B8", skyl: "#93BACC", hill: "#5E8A56", hilld: "#4A7345", grass: "#588A4B", grassd: "#447039", road: "#A4947A", roadd: "#85755B", post: "#7A573A", postd: "#5B3E25", ball: "#F2BF33", balld: "#C98F18", balll: "#FFDB74", shade: "#101728", tree: "#477C3C", treed: "#33602B",
  hh: "#80654F", hhd: "#533E2F", hhq: "#695041", face: "#E0C8AA", mag: "#171A2A", magw: "#E8EBF4", magb: "#4B7AC0", beak: "#2A2A33", barrow: "#B04D38", barrowd: "#833424", wheel: "#363A4B", metal: "#AAB3C2", ruler: "#D9BC73", rulerd: "#A98A3E", panel: "#222C50", ink: "#EEF2FA", e1: "#1B2450", e2: "#A7644A", eg: "#30482F", egd: "#233622", eroad: "#5E5550" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--pl-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "star", a = "middle") => `<text x="${r1(x)}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const stars = (n, clear = [], top = 606) => list(n, (i) => { const x = -60 + ((i * 263) % 1380), y = 12 + ((i * 149) % top); return (y > 575 && x > 480 && x < 780) || clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); });
const SPACE = (clear) => `${rect("space", -1500, -900, 4200, 2600)}${stars(46, clear)}`;

/* ---------- The planets, each 100 from its middle to its edge, and lit softly from the left ---------- */
const SOFT = `<circle r="100" fill="${v("night")}" opacity=".07"/><circle cx="-14" r="88" fill="#fff" opacity=".07"/>`;
const inBall = (s, h = 100) => `<g clip-path="url(#~b${h})">${s}</g>`;
const FACE = {
  me: inBall(`${o("me", 0, 0, 100)}${[[-40, -30, 20], [20, -56, 13], [46, 6, 22], [-20, 34, 15], [22, 60, 17], [-66, 22, 10], [70, -40, 9]].map(([x, y, r]) => `${o("med", x, y, r)}${o("mel", x + 3, y + 3, r * 0.72)}`).join("")}${SOFT}`),
  ve: inBall(`${o("ve", 0, 0, 100)}${l("ved", 11, "M-110-40C-50-66 10-30 60-52S120-40 130-46M-110 4C-60-16 0 18 50-2S110 10 130 2M-110 48C-40 30 0 62 60 42S110 50 130 44", ' opacity=".6"')}${SOFT}`),
  ea: inBall(`${o("ea", 0, 0, 100)}${p("ead", "M-80-44C-66-86-20-94 4-80C10-64-12-56-14-40C-34-32-36-8-54-12C-70-16-88-26-80-44ZM-24 4C4-8 32 4 30 28C22 56 8 78-4 66C-14 44-34 26-24 4ZM44-46C70-58 98-36 94-8C82 4 64-4 58-18C48-26 40-36 44-46Z")}${l("eal", 9, "M-70 34C-50 26-44 36-30 34M34-66C48-72 60-64 70-66M40 40C56 32 64 42 78 38", ' opacity=".9"')}${el("eal", 0, -98, 44, 13)}${el("eal", 0, 99, 48, 13)}${SOFT}`),
  ma: inBall(`${o("ma", 0, 0, 100)}${p("mad", "M-70-10C-40-34 10-22 44-32C66-20 50 6 20 4C-10 14-50 20-70-10ZM-30 44C0 34 40 40 50 56C30 70-20 70-30 44Z", ' opacity=".7"')}${el("eal", 0, -97, 28, 10)}${SOFT}`),
  ju: inBall(`${rect("ju", -100, -100, 200, 200)}${[[-74, 12, "jud", 0.5], [-52, 10, "jul", 1], [-34, 19, "jud", 0.95], [-13, 20, "jul", 1], [9, 20, "jud", 0.85], [31, 12, "jul", 0.9], [48, 10, "jud", 0.45], [66, 14, "jud", 0.3]].map(([y, h, c, op]) => `<path fill="${v(c)}" opacity="${op}" d="M-110 ${y}q27-4 55 0t55 0t55 0t55 0V${y + h}q-27 4-55 0t-55 0t-55 0t-55 0Z"/>`).join("")}${el("jul", 34, 27, 15, 9.5)}${el("spot", 34, 27, 10.2, 6.6)}${SOFT}`, 94),
  sa: inBall(`${rect("sa", -100, -100, 200, 200)}${[[-64, 14, 0.4], [-34, 12, 0.55], [-6, 16, 0.35], [28, 12, 0.5], [54, 16, 0.4]].map(([y, h, op]) => `<rect x="-100" y="${y}" width="200" height="${h}" fill="${v("sad")}" opacity="${op}"/>`).join("")}${SOFT}`, 90),
  ur: inBall(`${o("ur", 0, 0, 100)}${o("urd", 30, 0, 100, ' opacity=".3"')}${SOFT}`),
  ne: inBall(`${o("ne", 0, 0, 100)}${l("eal", 5, "M-50-26C-34-32-22-26-10-30M20 20C34 14 46 20 58 16", ' opacity=".7"')}${o("ned", 30, 0, 100, ' opacity=".3"')}${SOFT}`),
};
const put = (n, x, y, w) => `<use href="#~${n}" transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(w * 50) / 10000})"/>`;
/* The main rings, by the planet's radius; the near half passes in front. */
const BANDR = [["sac", 1.385, 0.29], ["sar", 1.74, 0.42], ["sarr", 2.15, 0.24]];
const RINGS = (near) => `<g transform="scale(1 .4)" fill="none">${BANDR.map(([c, m, w]) => (near ? `<path stroke="${v(c)}" stroke-width="${w * 100}" d="M-${m * 100} 0A${m * 100} ${m * 100} 0 0 0 ${m * 100} 0"/>` : `<circle r="${m * 100}" stroke="${v(c)}" stroke-width="${w * 100}"/>`)).join("")}</g>`;
const SATURN = (x, y, w) => g(`translate(${r1(x)} ${r1(y)}) rotate(27) scale(${Math.round(w * 50) / 10000})`, `${RINGS(0)}<use href="#~sa"/>${RINGS(1)}`);

/* ---------- The hedgehog, 25 centimeters tall, drawn 100 high; the magpie; the ball ---------- */
const QUILLS = "M-6-96L-22-108L-22-94L-42-98L-36-84L-56-80L-44-70L-62-58L-48-52L-62-36L-46-34L-56-16L-38-18L-40-2H10L18-70Z";
const HEDGEHOG = (arm = "M14-54C26-50 34-46 44-46") => `${el("shade", 2, 2, 50, 6, ' opacity=".25"')}${el("hhd", -10, -3, 17, 6)}${el("hhd", 18, -3, 18, 6)}${p("hhd", QUILLS)}${g("translate(3 -2) scale(.9)", p("hhq", QUILLS))}${p("face", "M-4-62C12-68 30-54 30-32C30-12 20-2 4-3C-12-6-20-44-4-62Z")}${p("face", "M-8-90C6-104 28-100 36-86C48-80 58-76 60-70C56-62 40-58 24-58C6-56-14-70-8-90Z")}${o("hh", -4, -90, 8)}${o("face", -3, -89, 4.6)}${o("ink0", 60, -71, 4.4)}${o("ink0", 28, -82, 3.6)}${o("white", 29.2, -83.2, 1.2)}${l("hhd", 2.2, "M38-63C44-61 48-62 52-65")}${l("hh", 8, arm)}`;
const BEHIND = `${el("shade", 0, 2, 50, 6, ' opacity=".25"')}${el("hhd", -16, -3, 16, 6)}${el("hhd", 16, -3, 16, 6)}${p("hhd", "M0-112L-14-98L-28-106L-30-90L-46-90L-42-74L-58-66L-48-54L-60-40L-48-32L-54-14L-38-14L-34 0H34L38-14L54-14L48-32L60-40L48-54L58-66L42-74L46-90L30-90L28-106L14-98Z")}${p("hhq", "M0-98L-12-86L-24-92L-26-78L-38-76L-34-62L-46-54L-36-44L-44-32L-34-26L-36-12L-22-8H22L36-12L34-26L44-32L36-44L46-54L34-62L38-76L26-78L24-92L12-86Z")}${o("hh", -30, -92, 8)}${o("hh", 30, -92, 8)}`;
const MAGPIE = (load = "") => `${p("mag", "M-24-30C-70-26-120-10-150 6C-120 10-70 0-22-12Z")}${l("beak", 3.4, "M4-10V4M14-10V4M-2 5H8M10 5H20")}${p("mag", "M-34-28C-20-56 20-62 38-44C46-20 24-4 0-6C-18-8-30-16-34-28Z")}${p("magw", "M-6-22C8-34 30-34 38-28C34-12 18-4 4-6C-2-8-8-14-6-22Z")}${p("magb", "M-56-20C-34-44-6-48 12-40C2-26-26-16-56-20Z")}${p("magw", "M-8-46C4-50 16-48 20-42C10-38-2-38-8-46Z")}${o("mag", 38, -58, 17)}${p("beak", "M50-64L78-56L50-50Z")}${o("magw", 42, -62, 3.4)}${o("ink0", 42.8, -62, 1.9)}${load}`;
const BARROW = (full = "") => `${o("wheel", 86, -13, 14)}${o("metal", 86, -13, 6)}${l("postd", 5, "M-6-46L82-16M18-30L14 0")}${full}${p("barrowd", "M4-52H88L74-20H22Z")}${p("barrow", "M4-52H78L66-24H20Z")}`;
const BALL = (x, y, r) => g(`translate(${x} ${y})`, `${el("shade", r * 0.45, r * 1.16, r * 0.95, r * 0.09, ' opacity=".26"')}${p("postd", `M${-r * 0.6} ${r * 0.76}L${-r * 0.78} ${r * 1.16}H${-r * 0.66}L${-r * 0.44} ${r * 0.86}ZM${r * 0.6} ${r * 0.76}L${r * 0.78} ${r * 1.16}H${r * 0.66}L${r * 0.44} ${r * 0.86}Z`)}${o("balld", 0, 0, r)}${o("ball", -r * 0.05, -r * 0.04, r * 0.94)}${el("balll", -r * 0.42, -r * 0.46, r * 0.2, r * 0.12, ' transform="rotate(-38 0 0)" opacity=".8"').replace(/ transform="rotate\(-38 0 0\)"/, "")}${rect("post", -r * 0.82, r * 0.8, r * 1.64, r * 0.1, 3)}`);

/* ---------- The country road ---------- */
const FIELDS = (hz, near = hz + 60) => `${rect("sky", -1500, -900, 4200, 1600)}${p("skyl", `M-1500 ${hz - 130}H2700V${hz + 40}H-1500Z`, ' opacity=".8"')}${p("hilld", `M-1500 ${hz}C-500 ${hz - 34} 100 ${hz - 8} 560 ${hz - 22}S1500 ${hz - 6} 2700 ${hz}V${hz + 300}H-1500Z`)}${list(9, (i) => `${o("treed", -80 + i * 171, hz - 6, 15 + (i % 3) * 4)}${o("tree", -83 + i * 171, hz - 9, 12 + (i % 3) * 4)}`)}${rect("hill", -1500, hz + 8, 4200, 1500)}${p("grass", `M-1500 ${near}C-300 ${near - 12} 700 ${near + 10} 2700 ${near}V1700H-1500Z`)}`;
const LANE = (y, h = 74) => `${rect("roadd", -1500, y - 5, 4200, h + 10)}${rect("road", -1500, y, 4200, h)}${l("roadd", 4, `M200 ${y + h * 0.5}H250M420 ${y + h * 0.66}H480M700 ${y + h * 0.4}H760M960 ${y + h * 0.62}H1030`, ' opacity=".6"')}`;
const TUFTS = (xs) => l("grassd", 4, xs.map(([x, y]) => `M${x} ${y}l-5-12M${x + 8} ${y}v-14M${x + 16} ${y}l5-12`).join(""));
/* 280 units to a meter: the ball is 280 wide and the hedgehog 70 tall. */
const ROAD = k("pl-road", `${FIELDS(360, 430)}${LANE(508)}${TUFTS([[360, 470], [560, 470], [900, 620], [200, 610]])}${BALL(760, 322, 140)}${g("translate(400 556) scale(.7)", `${HEDGEHOG()}${g("translate(46 2) scale(.86)", BARROW())}`)}${g("translate(556 486) scale(.57)", MAGPIE(o("ea", 80, -56, 4.6)))}`);
const NEAR = k("pl-ball", `${FIELDS(400, 480)}${BALL(700, 296, 222)}${g("translate(400 566) scale(1.11)", HEDGEHOG())}${k("pl-pea", `${put("ea", 440, 300, 4)}<circle cx="440" cy="300" r="22" fill="none" stroke="${v("ink")}" stroke-width="3.4"/>`)}`);

/* ---------- The real Sun, and what goes around it ---------- */
const SUN = (x, y, r) => `${o("sun", x, y, r * 1.36, ' opacity=".12"')}${o("sun", x, y, r * 1.18, ' opacity=".26"')}${o("sun", x, y, r)}${o("sunl", x - r * 0.16, y - r * 0.16, r * 0.66)}`;
const STAR = k("pl-sun", `${rect("space", -1500, -900, 4200, 2600)}${stars(90, [[630, 315, 260]])}${SUN(630, 315, 180)}`);
const DAY = (n, x, y, w, sx, sy) => { const a = Math.atan2(y - sy, x - sx) / D; return `${put(n, x, y, w)}${g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})`, `<path fill="${v("night")}" fill-opacity=".62" d="M0-${r1(w / 2)}A${r1(w / 2)} ${r1(w / 2)} 0 0 1 0 ${r1(w / 2)}Z"/>`)}`; };
const SYSTEM = k("pl-system", `${SPACE([[430, 330, 120], [700, 200, 50], [830, 430, 70], [700, 110, 30], [760, 60, 40]])}${SUN(430, 330, 74)}${[140, 268, 400].map((r) => l("way", 2.6, `M${r1(430 + r * Math.cos(-75 * D))} ${r1(330 + r * Math.sin(-75 * D))}A${r} ${r} 0 0 1 ${r1(430 + r * Math.cos(62 * D))} ${r1(330 + r * Math.sin(62 * D))}`, ' stroke-dasharray="2 9"')).join("")}${DAY("ve", 540, 244, 44, 430, 330)}${DAY("ea", 678, 230, 46, 430, 330)}${DAY("ju", 818, 430, 92, 430, 330)}
${k("pl-small", `${g("translate(720 262)", `${o("mel", 0, 0, 8)}`)}${[[738, 458, 7], [752, 492, 5], [712, 500, 6], [724, 532, 4], [686, 540, 5], [730, 426, 4]].map(([x, y, r]) => p("med", `M${x - r} ${y - r * 0.4}L${x - r * 0.2} ${y - r}L${x + r} ${y - r * 0.5}L${x + r * 0.8} ${y + r * 0.7}L${x - r * 0.3} ${y + r}Z`)).join("")}${g("translate(700 110) rotate(-39.2)", `${p("way", "M0-6L128-22L112-4L134 8L0 7Z", ' opacity=".55"')}${o("eal", 0, 0, 8)}`)}`)}`);
const PLACES = { me: [200, 45, 5, 374], ve: [75, 70, 7, 146], ea: [310, 97, 7, 90], ma: [150, 124, 6, 48], ju: [30, 170, 17, 8], sa: [245, 214, 15, 3], ur: [110, 256, 11, 1], ne: [340, 292, 11, 0.5] };
const ABOVE = k("pl-above", `${SPACE([[630, 315, 300]])}${g("translate(630 315)", `${Object.values(PLACES).map(([, r]) => `<circle r="${r}" fill="none" stroke="${v("way")}" stroke-width="1.8" opacity=".5"/>`).join("")}${SUN(0, 0, 24)}${Object.entries(PLACES).map(([n, [a, r, w]]) => k(`pl-go pl-g${n}`, g(`rotate(${-a}) translate(${r} 0)`, `${n === "sa" ? g("scale(1 .89)", `<circle r="27" fill="none" stroke="${v("sar")}" stroke-width="7"/>`) : ""}${put(n, 0, 0, w * 2)}<path fill="${v("night")}" fill-opacity=".62" d="M0-${w}A${w} ${w} 0 0 1 0 ${w}Z"/>`))).join("")}${[20, 200].map((a) => g(`rotate(${-a}) translate(292 0) rotate(-90)`, p("way", "M-10-10L12 0L-10 10Z"))).join("")}`)}`);

/* ---------- Side by side, on one scale ---------- */
const rowOf = (names, mm, gap, x0) => { let x = x0; return names.map((n) => { const w = W[n] * mm, c = x + w / 2; x += w + gap; return [n, c, w]; }); };
const FOUR = rowOf(["me", "ve", "ea", "ma"], 12, 78, 356);
const FOURV = k("pl-four", `${SPACE([[630, 290, 320]])}${FOUR.map(([n, x, w]) => put(n, x, 290, w)).join("")}`);
const postAt = (x, y, h, s = 1) => `${el("shade", x + 9 * s, y, 15 * s, 3 * s, ' opacity=".25"')}${rect("postd", x - 6 * s, y - h, 12 * s, h, 2)}${rect("post", x - 6 * s, y - h, 8 * s, h, 2)}${rect("postd", x - 13 * s, y - h - 4 * s, 26 * s, 7 * s, 2)}`;
const STANDS4 = [["me", 420], ["ve", 545], ["ea", 675], ["ma", 800]];
const POSTS = k("pl-posts", `${FIELDS(330, 410)}${LANE(500)}${TUFTS([[470, 460], [610, 462], [880, 466], [240, 470]])}${STANDS4.map(([n, x]) => `${postAt(x, 490, 168)}${put(n, x, 318 - W[n] * 3.5, W[n] * 7)}`).join("")}${g("translate(868 556) scale(1.05)", HEDGEHOG())}`);
const G5 = (() => { const m = 1.5, y = 300; let x = 327; const out = [["ea", x + 7, 13.8]]; x += 14 + 14; out.push(["ju", x + 77, 154]); x += 154 + 8; out.push(["sa", x + 141, 130]); x += 282 + 4; out.push(["ur", x + 27, 55]); x += 55 + 10; out.push(["ne", x + 27, 53]); return out.map((q) => [...q, y, m]); })();
const GIANTS = k("pl-giants", `${SPACE([[630, 300, 330]])}${G5.map(([n, x, w, y]) => (n === "sa" ? SATURN(x, y, w) : put(n, x, y, w))).join("")}`);
const JUPITER = k("pl-jupiter", `${SPACE([[630, 300, 240]])}${put("ju", 630, 300, 440)}${k("pl-row", list(11, (i) => put("ea", 630 - 5 * 39.2 + i * 39.2, 292, 39)))}`);
const SATV = k("pl-saturn", `${SPACE([[630, 315, 270]])}${SATURN(630, 315, 258)}`);
const LUMP = (x, y, r, i) => { const pts = list(7, (j) => { const a = (j * 360 / 7 + i * 31) * D, q = r * (0.76 + 0.24 * Math.abs(Math.sin(i * 3.7 + j * 2.3))); return `${j ? "L" : "M"}${r1(x + q * Math.cos(a))} ${r1(y + q * Math.sin(a))}`; }); return `${p("sarr", `${pts}Z`)}${p("eal", `M${r1(x - r * 0.6)} ${r1(y - r * 0.1)}L${r1(x - r * 0.1)} ${r1(y - r * 0.6)}L${r1(x + r * 0.4)} ${r1(y - r * 0.3)}L${r1(x)} ${r1(y + r * 0.2)}Z`)}`; };
const RING = k("pl-ring", `${rect("night", -1500, -900, 4200, 2600)}${k("pl-drift", `${[[420, 180, 46], [700, 420, 70], [860, 150, 34], [560, 330, 22], [360, 470, 30], [820, 560, 26], [1080, 330, 50], [150, 330, 40], [620, 90, 16], [960, 470, 18], [500, 560, 20], [1180, 130, 24], [60, 520, 30], [230, 110, 22]].map(([x, y, r], i) => LUMP(x, y, r, i)).join("")}${list(70, (i) => o("sar", -40 + ((i * 197) % 1340), 14 + ((i * 113) % 604), 1.5 + (i % 4), ' opacity=".8"'))}`)}`);

/* ---------- The look back from the Earth's post: 21 units to a degree, and the eye 1 meter up ---------- */
const PM = 21 / D, EYE = 318, BX = 690, away = (m) => PM / m;
const roadEdge = (side) => { const a = away(3.2), b2 = away(160); return [BX + side * 1.1 * a, EYE + a, BX + side * 1.1 * b2, EYE + b2]; };
const [lx, ly, mx, my] = roadEdge(-1), [rx, , sx] = roadEdge(1);
const BACK = k("pl-back", `${rect("sky", -1500, -900, 4200, 1600)}${p("skyl", `M-1500 ${EYE - 140}H2700V${EYE + 10}H-1500Z`, ' opacity=".8"')}${p("hilld", `M-1500 ${EYE}C-300 ${EYE - 26} 300 ${EYE - 4} 700 ${EYE - 12}S1700 ${EYE - 22} 2700 ${EYE}V600H-1500Z`)}${list(8, (i) => `${o("treed", 40 + i * 175, EYE - 4, 9)}${o("tree", 38 + i * 175, EYE - 6, 7.4)}`)}${rect("grass", -1500, EYE + 4, 4200, 1500)}${p("road", `M${r1(lx)} ${r1(ly)}L${r1(mx)} ${r1(my)}H${r1(sx)}L${r1(rx)} ${r1(ly)}Z`)}
${(() => { const m = away(108), x = BX - 1.7 * m, y = EYE + m; return `${rect("postd", x - 4, y - 3, 8, 3)}${o("ball", x, y - 3 - m / 2, m / 2)}`; })()}${[66, 30].map((d) => { const m = away(d), x = BX - 1.3 * m; return rect("postd", x - Math.max(1, m * 0.03), EYE + m * 0.6, Math.max(2, m * 0.06), m * 0.4, 0); }).join("")}
${TUFTS([[420, 420], [900, 440], [1050, 580], [250, 480]])}${postAt(368, 566, 99, 1)}${put("ea", 368, 461, 4)}<circle cx="368" cy="461" r="15" fill="none" stroke="${v("ink")}" stroke-width="3"/>${g("translate(452 604) scale(.68)", BEHIND)}`);

/* ---------- The map of the road, 0.176 to a meter ---------- */
const MX0 = 345, mapX = (n) => MX0 + FAR[n] * 0.17625, MY = 330;
const MAP = k("pl-map", `${rect("panel", -1500, -900, 4200, 2600)}${l("roadd", 16, `M${MX0} ${MY}H${r1(mapX("ne"))}`)}${l("road", 10, `M${MX0} ${MY}H${r1(mapX("ne"))}`)}${o("balld", MX0, MY, 12)}${o("ball", MX0 - 0.6, MY - 0.6, 10.6)}${["me", "ve", "ea", "ma"].map((n) => put(n, mapX(n), MY - 0, 9)).join("")}${put("ju", mapX("ju"), MY, 32)}${put("sa", mapX("sa"), MY, 28)}${put("ur", mapX("ur"), MY, 22)}${put("ne", mapX("ne"), MY, 22)}${l("ink", 3, `M${r1(mapX("me") - 6)} ${MY - 18}V${MY - 28}H${r1(mapX("ma") + 6)}V${MY - 18}`)}${l("ink", 3, `M${MX0} ${MY + 74}H${r1(mapX("ne"))}M${MX0} ${MY + 66}V${MY + 82}${list(3, (i) => `M${r1(MX0 + (i + 1) * 176.25)} ${MY + 66}V${MY + 82}`)}`)}`);

/* ---------- The far end of the road; the magpie is 46 centimeters long and is drawn 300 long here ---------- */
const FARROAD = (c, d, hz) => p(c, `M${330 + d} 640L${622 + d * 0.02} ${hz + 4}H${626 - d * 0.02}L${560 - d} 640Z`);
const FLY = k("pl-fly", `${FIELDS(330, 400)}${FARROAD("roadd", -10, 330)}${FARROAD("road", 0, 330)}${o("ball", 612, 333, 1.2)}${TUFTS([[380, 470], [900, 560], [300, 590]])}${postAt(648, 620, 256, 1.9)}${put("ne", 648, 344, 23)}${g("translate(740 336) scale(-1.32 1.32)", MAGPIE())}${postAt(750, 612, 270, 1.4)}`);
/* 1.9 units to a millimeter, and the ruler is 30 centimeters long. */
const RX = 345, RULE = rowOf(Object.keys(W), 1.9, 0, RX);
const RULER = k("pl-ruler", `${rect("panel", -1500, -900, 4200, 2600)}${RULE.map(([n, x, w]) => put(n, x, 366 - w * (n === "ju" ? 0.47 : n === "sa" ? 0.45 : 0.5), w)).join("")}${rect("rulerd", RX, 370, 570, 66, 5)}${rect("ruler", RX, 366, 570, 64, 5)}${l("ink0", 2.4, list(31, (i) => `M${r1(RX + (i === 0 ? 1.4 : i === 30 ? 568.6 : i * 19))} 366V${i % 10 === 0 ? 396 : i % 5 === 0 ? 388 : 380}`))}`);
const EMPTY = k("pl-empty", `${FIELDS(340, 400)}${p("roadd", "M330 640L700 344H706L640 640Z")}${p("road", "M344 640L701 344H705L626 640Z")}${postAt(716, 372, 24, 0.24)}${postAt(790, 566, 190, 1.6)}${put("ur", 790, 356, 20)}${TUFTS([[380, 440], [900, 470], [860, 610], [250, 560]])}`);
const PLUTO = k("pl-pluto", `${SPACE([[630, 315, 170]])}${g("translate(630 315) scale(1.3)", inBall(`${o("pu", 0, 0, 100)}${p("pud", "M-104-20C-70-40-50 0-30 6C-20 40-60 70-104 40ZM30 40C60 30 90 50 104 30V110H0C0 80 10 50 30 40ZM-20-104C0-80 40-84 50-104Z", ' opacity=".7"')}${p("pul", "M-34-6C-44-40 0-50 10-26C24-52 70-40 62-4C56 26 30 40 12 54C-8 40-28 22-34-6Z")}${SOFT}`))}${[[380, 160, 12], [430, 480, 8], [880, 200, 9], [850, 470, 14], [350, 330, 6], [560, 90, 7], [1050, 330, 11], [180, 210, 10], [1130, 520, 8], [120, 480, 9]].map(([x, y, r], i) => LUMP(x, y, r, i)).join("")}`);
/* Dusk at the last post. The mustard seed is 1.7 millimeters: one unit here. */
const LAST = k("pl-last", `${rect("e1", -1500, -900, 4200, 1600)}${p("e2", "M-1500 300C-200 276 700 280 2700 300V420H-1500Z", ' opacity=".55"')}${p("e2", "M-1500 338C-200 324 700 326 2700 338V420H-1500Z", ' opacity=".7"')}${stars(26, [], 260)}${p("egd", "M-1500 380C-500 350 100 372 560 360S1500 374 2700 380V1700H-1500Z")}${p("eg", "M-1500 420C-300 408 700 430 2700 420V1700H-1500Z")}${p("eroad", "M300 640L606 372H610L600 640Z")}${postAt(690, 590, 200, 1.5)}${put("me", 690, 382, 2.6)}<circle cx="690" cy="381" r="13" fill="none" stroke="${v("star")}" stroke-width="2.6"/>${g("translate(788 392) scale(-1.02 1.02)", MAGPIE())}${postAt(798, 594, 196, 1.2)}${g("translate(500 588) scale(1.12)", HEDGEHOG("M14-54C18-44 20-38 26-32"))}${g("translate(340 592) scale(1)", BARROW())}`);

const NAMEROW = (row, y, dy = 0) => row.map(([n, x], i) => T(x, y + (i % 2) * dy, 22, NAME[n])).join("");
export const svg = `<svg class="pl-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~b100"><circle r="100"/></clipPath><clipPath id="~b94"><ellipse rx="100" ry="94"/></clipPath><clipPath id="~b90"><ellipse rx="100" ry="90"/></clipPath>${Object.entries(FACE).map(([n, s]) => `<g id="~${n}">${s}</g>`).join("")}</defs>
${ROAD}${STAR}${NEAR}${SYSTEM}${ABOVE}${FOURV}${POSTS}${GIANTS}${JUPITER}${SATV}${RING}${BACK}${MAP}${FLY}${RULER}${EMPTY}${PLUTO}${LAST}
${k("pl-says", `${k("pl-s1", T(630, 604, 24, "Not to scale"))}${k("pl-s1b", T(400, 612, 22, "Not to scale"))}${k("pl-s2", T(630, 604, 24, "Sizes to scale"))}${k("pl-s2b", T(630, 520, 24, "Sizes to scale", "ink"))}${k("pl-s3", T(630, 610, 24, "Not to scale", "ink0"))}${k("pl-s4", T(630, 604, 24, "To scale"))}${k("pl-s4b", T(800, 612, 24, "To scale", "ink0"))}${k("pl-s5", T(630, 520, 24, "Distances to scale", "ink"))}`)}
${k("pl-names", `${k("pl-nfour", NAMEROW(FOUR, 392))}${k("pl-npea", T(418, 262, 24, "the Earth", "ink"))}${k("pl-ngiants", `${T(320, 214, 20, "Earth", "star", "start")}${l("way", 2.4, "M334 224V286")}${T(G5[1][1], 418, 22, "Jupiter")}${T(G5[2][1], 440, 22, "Saturn")}${T(G5[3][1] - 4, 258, 21, "Uranus")}${T(G5[4][1] - 6, 350, 21, "Neptune")}`)}${k("pl-nmap", `${T(MX0 - 14, MY + 46, 21, "Sun", "ink", "start")}${T(MX0 + 2, MY - 42, 20, "Mercury, Venus, Earth, Mars", "ink", "start")}${T(mapX("ju"), MY + 46, 21, "Jupiter", "ink")}${T(mapX("sa") + 6, MY + 46, 21, "Saturn", "ink")}${T(mapX("ur"), MY + 46, 21, "Uranus", "ink")}${T(mapX("ne") + 14, MY + 46, 21, "Neptune", "ink", "end")}${[1, 2, 3].map((i) => T(MX0 + i * 176.25, MY + 108, 21, `${i} km`, "ink")).join("")}`)}${k("pl-nrule", `${T(RX + 4, 420, 20, "0", "ink0", "start")}${T(RX + 190, 420, 20, "10", "ink0")}${T(RX + 380, 420, 20, "20", "ink0")}${T(RX + 566, 420, 20, "30 cm", "ink0", "end")}`)}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".pl-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const SHOW = "opacity:1", VIEWS = ["road", "sun", "ball", "system", "above", "four", "posts", "giants", "jupiter", "saturn", "ring", "back", "map", "fly", "ruler", "empty", "pluto", "last"];
const SAYS = { s1: ["system", "pluto"], s1b: ["above"], s2: ["four", "giants"], s2b: ["ruler"], s4b: ["back"], s5: ["map"] };
const NAMES = { nfour: "four", ngiants: "giants", nmap: "map", nrule: "ruler" };
export const css = `${S}{${vars(LIGHT)};--pl-ink0:#1B1A2A;--pl-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:transform 1.2s cubic-bezier(.4,.1,.4,1),opacity .4s}
:is(${VIEWS.map((n) => `.pl-${n}`).join()},.pl-pea,.pl-small,.pl-row,${Object.keys(SAYS).map((n) => `.pl-${n}`).join()},.pl-s4,.pl-s3,${Object.keys(NAMES).map((n) => `.pl-${n}`).join()},.pl-npea){opacity:0}
${VIEWS.map((n) => on("view", [n], `.pl-${n}`, SHOW)).join("")}${Object.entries(SAYS).map(([n, xs]) => on("view", xs, `.pl-${n}`, SHOW)).join("")}${Object.entries(NAMES).map(([n, x]) => on("view", [x], `.pl-${n}`, SHOW)).join("")}
${on("view", ["posts"], ".pl-s3", SHOW)}${on("pea", [1], ".pl-pea", SHOW)}${S}${at("view", "ball")}${at("pea", 1)} .pl-npea{opacity:1}${on("small", [1], ".pl-small", SHOW)}${on("row", [1], ".pl-row", SHOW)}${S}${at("view", "jupiter")}${at("row", 1)} .pl-s4{opacity:1}
${Object.entries(PLACES).map(([n, [, , , a]]) => `${S} .pl-g${n}{--pl-a:${a}deg}`).join("")}${S}.is-live${at("view", "above")} .pl-go{animation:pl-go 9s linear 1}${S}.is-live${at("view", "ring")} .pl-drift{animation:pl-drift 9s linear 1}
@keyframes pl-go{0%{transform:rotate(var(--pl-a))}}@keyframes pl-drift{0%{transform:translate(-60px,0)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("box", "cover")} .pl-says{opacity:0}${S}${at("names", "off")} .pl-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "road", pea: 0, small: 0, row: 0 };
export const story = {
  id: "planets", title: "The Sun and its planets", after: "", ages: "Age 11 and up", grain: "line",
  about: "A hedgehog and a magpie build the Sun and its planets along a road, all to one scale.",
  start: { set: { ...START }, look: "A straight road through fields on a clear day. A yellow ball, 1 meter wide, stands on a frame at the roadside. A hedgehog has a wheelbarrow, and a magpie holds a small blue pea in her beak." },
  pages: [
    { lines: ["The Sun is a star, a great ball of gas so hot that it glows."], beats: [
      b(0, 4, { view: "sun" }, "This is the real Sun, seen from space. Other stars are suns too, but they are so far away that each looks like a point of light.", "", "turn"),
      b(0, 14, { view: "ball" }, "And this is a model of the Sun: a ball 1 meter wide, painted yellow. You may look at this one as long as you like. Never look straight at the real one: it can hurt your eyes.", "", "turn")] },
    { lines: ["If the Sun were a ball 1 meter wide, the Earth would be a pea."], beats: [
      b(0, 8, { view: "road" }, "The hedgehog and the magpie are building the Sun and its planets, all to one scale. Every size and every distance is made smaller by the same number.", "", "pop"),
      b(0, 14, { view: "ball", pea: 1 }, "The Earth is 9 millimeters wide on this scale. It would take 109 such peas in a row to reach across the yellow ball.", "", "bright")] },
    { lines: ["The Sun's gravity holds the solar system together: planets, moons, asteroids, and comets."], beats: [
      b(0, 7, { view: "system" }, "The solar system is the Sun and everything that goes around it. The Sun has more than 99 percent of all its matter, so its pull is by far the strongest.", "", "turn"),
      b(0, 12, { small: 1 }, "A few of the smaller things are here: a moon beside its planet, some asteroids, which are lumps of rock, and a comet with its tail. The picture is not to scale.", "", "pop")] },
    { lines: ["Eight planets go around the Sun, all the same way, each in its own orbit."], beats: [
      b(0, 5, { view: "above" }, "We look down from the north side of the Sun. The eight go around it counterclockwise.", "", "turn"),
      b(0, 14, {}, "They are spread out on all sides of the Sun, not in a row. The picture is not to scale: true orbits would lie much farther apart, and the planets would be too small to see.")] },
    { lines: ["Mercury, Venus, Earth, and Mars are the nearest, and they are small and rocky."], beats: [
      b(0, 4, { view: "four" }, "Here they are side by side, on the scale of the yellow ball: a coriander seed, two peas, and a peppercorn.", "", "turn"),
      b(0, 13, { view: "posts" }, "The hedgehog sets each on a post by the road, in this order from the Sun. They are drawn far too large beside him. The real ones have hard, rocky ground.", "", "pop")] },
    { lines: ["Jupiter, Saturn, Uranus, and Neptune are giant planets, with no solid ground to stand on."], beats: [
      b(0, 4, { view: "giants" }, "These are on the same scale, in order from the Sun: a grapefruit, an orange with a round card for its rings, and two walnuts. The pea beside them is the Earth.", "", "turn"),
      b(0, 14, {}, "The real ones are made mostly of gases and liquids, around a core. A spacecraft would have nowhere to land.")] },
    { lines: ["Jupiter is the largest planet, about 11 times as wide as the Earth."], beats: [
      b(0, 4, { view: "jupiter" }, "This is the real Jupiter. Its stripes are bands of cloud, and the red spot is a storm.", "", "turn"),
      b(0, 12, { row: 1 }, "Eleven Earths in a row reach nearly all the way across it.", "", "bright")] },
    { lines: ["Saturn's rings are made of countless pieces of ice and rock."], beats: [
      b(0, 1, { view: "saturn" }, "This is the real Saturn. Its main rings are more than twice as wide as the planet, and very thin.", "", "turn"),
      b(0, 10, { view: "ring" }, "Here is a small part of a ring, from close by. Most pieces are between a grain of dust and a house in size. From far off they look like smooth, flat bands.", "", "pop")] },
    { lines: ["On the same scale, the Earth is about 108 meters from the Sun."], beats: [
      b(0, 5, { view: "back" }, "The hedgehog stands at the Earth's post and looks back along the road, past the posts of Venus and Mercury. The yellow ball is at the far end.", "", "turn"),
      b(0, 12, {}, "From here the yellow ball looks just as wide as the full Moon does in the sky. The model is right in its sizes and in its distances alike.", "", "bright")] },
    { lines: ["Neptune is more than 3 kilometers away, a walk of about 40 minutes."], beats: [
      b(0, 6, { view: "map" }, "A map of the whole road, with its distances to scale. The four small planets are close to the Sun. Jupiter is more than half a kilometer from it, Saturn is 1 kilometer, and Uranus is 2. The dots are far too large.", "", "turn"),
      b(0, 12, { view: "fly" }, "The magpie flies on with the last walnut and sets it on Neptune's post. From there the yellow ball is only a speck.", "", "pop")] },
    { lines: ["The planets are small, and the space between them is nearly empty."], beats: [
      b(0, 3, { view: "ruler" }, "All eight, side by side, fit on a ruler 30 centimeters long. The road that they stand on is more than 3 kilometers long.", "", "turn"),
      b(0, 11, { view: "empty" }, "The planets stand along one road here only so that the two can walk to them. The real ones are spread out around the Sun, with this much room between them.", "", "low")] },
    { lines: ["Pluto is a dwarf planet, one of many icy bodies out beyond Neptune."], beats: [
      b(0, 4, { view: "pluto" }, "Pluto is round, and it goes around the Sun, as a planet does. But a planet has also cleared its path of other things of its own size, and Pluto has not.", "", "turn"),
      b(0, 12, { view: "last" }, "On the hedgehog's scale Pluto is a mustard seed, more than 4 kilometers from the yellow ball. The next star after the Sun would be nearly 29,000 kilometers away.", "Evening at the far end of the road. The magpie has set a mustard seed on the last post, and the hedgehog sits beside it with his empty wheelbarrow. The first stars are out.", "bright")] },
  ],
  cover: { ...START, view: "giants" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
