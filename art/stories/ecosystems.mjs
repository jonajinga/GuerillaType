/* Ecosystems: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C2).

   The state, on the root:
     data-view    sea, web
     data-part    0 to 4      what surrounds the living things: water, rock, light, air
     data-young   0 to 3      a young kelp: it stands, its grip is marked, and it is grown
     data-sun     0, 1        energy from the light, on its way into the blades
     data-mark    0 to 2      the ring for the producer, and those for the consumers
     data-eat     0 to 2      an urchin at the kelp, and an otter with an urchin
     data-web     0 to 3      one arrow, the chain, the web
     data-heat    0 to 2      how much energy goes on, and the heat that leaves
     data-rot     0 to 4      what has died, the bacteria in a round window, its matter in the water, and in the blades
     data-time    0 to 7      the otter gone, the urchins many, the kelp cleared; the otter back, the kelp, a storm, warm water
     data-names   off         the check takes the names away

   Kelp has a holdfast and no roots, so nothing goes in at its foot. Light, energy, and heat are gold and red,
   and matter is lilac, since energy does not come round again. An urchin is no villain: it has no face, and a
   few of them live in the healthy forest. No hunt is drawn. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--k-${n})`;
const LIGHT = { paper: "#F4F1E6", ink: "#26304E", air: "#CFE9F0", cloud: "#F6FCFD", water: "#6DB9CE", waterd: "#4A9DB8", foam: "#D9F1F4", ray: "#FFF3BF", rock: "#8B7E8C", rockd: "#6B5F70", rockl: "#A89CA6", kelp: "#A98A2E", kelpd: "#6E5A17", kelpl: "#CDB04C", float: "#D8BE5E", urch: "#7A4FA3", urchd: "#4C2C6E", otter: "#8A5A3A", otterd: "#5B3720", ottl: "#E2C7A3", star: "#EE8246", stard: "#B04E1B", snail: "#D9A066", snaild: "#8F5D2C", foot: "#F0D7B4", gold: "#F2B81F", heat: "#E2492E", matter: "#F1E3FF", matterd: "#8D6BB8", bact: "#7FA85A", bactd: "#4B7030", crust: "#D77F93", warm: "#F4CDB5" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", air: "#22345C", cloud: "#3A4F7C", water: "#1F5670", waterd: "#174459", foam: "#5F9DB0", ray: "#BFD8C9", rock: "#4E4860", rockd: "#383348", rockl: "#6A627C", kelp: "#A38A3C", kelpd: "#54460F", kelpl: "#C9B159", float: "#D9C26A", urch: "#A57BD0", urchd: "#D3B4F0", otter: "#96643F", otterd: "#4A2B17", ottl: "#DDBF98", star: "#EE8A50", stard: "#8F3D12", snail: "#D7A06A", snaild: "#734618", foot: "#EBD0AB", gold: "#F6CB4B", heat: "#FF7B5C", matter: "#EFE0FF", matterd: "#B897DE", bact: "#9CC673", bactd: "#466A2C", crust: "#B96579", warm: "#96603F" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--k-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");




/* ---------- What lives there ---------- */
/* A kelp stands on the rock at 0, 0 and is h high; every second blade is on the other side, each with its float. */
const blade = (x, y, d, s) => g(`translate(${r1(x)} ${r1(y)}) scale(${d * s} ${s})`, `${p("kelpd", "M6-4C22-26 52-34 84-22C104-14 118-18 132-26C124-2 100 10 76 6C48 2 26 8 6 4Z")}${p("kelp", "M9-3C24-21 52-29 82-18C100-11 112-14 122-19C114-3 98 5 76 2C50-2 28 4 9 2Z")}${l("kelpl", 3, "M14-3C34-14 58-14 84-7")}${el("kelpd", 6, 0, 10, 8)}${el("float", 6, 0, 7, 5.5)}`);
const HOLD = `${l("kelpd", 11, "M0-16C-8 0-26 2-34 14M0-16C-4 2-12 8-14 20M0-16C4 2 12 8 14 20M0-16C8 0 26 2 34 14")}${l("kelp", 5, "M0-16C-8 0-26 2-34 14M0-16C-4 2-12 8-14 20M0-16C4 2 12 8 14 20M0-16C8 0 26 2 34 14")}`;
const kelp = (h, bend, s = 1) => { const n = Math.round(h / 60), X = (t) => bend * Math.sin(t * 3.4) * t; return `${l("kelpd", 10 * s, `M0-10${Array.from({ length: 12 }, (_, i) => `L${r1(X((i + 1) / 12))} ${r1(-h * (i + 1) / 12)}`).join("")}`)}${l("kelpl", 4 * s, `M0-10${Array.from({ length: 12 }, (_, i) => `L${r1(X((i + 1) / 12))} ${r1(-h * (i + 1) / 12)}`).join("")}`)}${Array.from({ length: n }, (_, i) => { const t = (i + 1.4) / (n + 0.6); return blade(X(t), -h * t, i % 2 ? 1 : -1, s * (0.62 + 0.2 * t)); }).join("")}${HOLD}`; };
const STANDS = [[366, 386, 22], [500, 400, -20], [790, 392, 20], [910, 380, -22], [120, 390, 20], [1066, 398, 18], [1200, 384, -20], [-20, 380, -18], [236, 396, -18]];
const urchin = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${l("urchd", 5, Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832, r = i % 2 ? 41 : 36; return `M0 0L${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}`; }).join(""))}${o("urchd", 0, 0, 25)}${o("urch", 0, 0, 21)}${[[-13, -4], [-4, -14], [1, -3], [11, -9], [14, 5], [3, 13], [-6, 6]].map(([a, c]) => o("urchd", a, c, 2)).join("")}`);
const star = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${l("stard", 15, Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832; return `M0 0L${r1(44 * Math.cos(a))} ${r1(44 * Math.sin(a))}`; }).join(""))}${l("star", 9, Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832; return `M0 0L${r1(44 * Math.cos(a))} ${r1(44 * Math.sin(a))}`; }).join(""))}${o("star", 0, 0, 20)}${o("stard", 0, 0, 4)}`);
const snail = (x, y, s = 1, t = 0) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${p("snaild", "M-34 22C-30 10 30 8 40 6C46-6 54-6 56 4C58 16 50 24 38 24H-30Z")}${p("foot", "M-29 20C-26 13 30 12 42 9C47-1 52-1 52 5C53 14 48 20 38 20Z")}${l("snaild", 3, "M46 0L44-12M52 1L56-11")}${p("snaild", "M-30 14C-34-18-14-40-2-44C16-34 32-12 26 14Z")}${p("snail", "M-25 11C-28-14-12-33-2-38C12-30 26-10 21 11Z")}${l("snaild", 4, "M-26 2C-10-6 10-6 24 0M-18-16C-8-22 6-22 15-17")}`);
/* The otter lies on its back at the top of the water, its head to the left. */
const otter = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${p("otterd", "M92 6C120-6 150-2 168-18C166 4 146 22 112 24Z")}${p("otterd", "M-62 0C-40-30 60-32 104-6C120 6 112 30 80 34C20 42-40 36-62 0Z")}${p("otter", "M-56 2C-36-24 58-26 98-4C110 6 104 24 78 28C22 36-34 30-56 2Z")}${p("ottl", "M-40-6C-10-22 40-20 66-10C40 0-10 2-40-6Z", ' opacity=".55"')}${l("otterd", 13, "M78-18L96-38M62-20L74-42")}${l("otter", 7, "M78-18L96-38M62-20L74-42")}${o("otterd", -74, -12, 33)}${o("ottl", -74, -12, 29)}${o("otterd", -52, -36, 7)}${o("otterd", -98, -34, 7)}${el("otterd", -78, -16, 8, 6)}${o("ink0", -88, -24, 3.6)}${o("ink0", -64, -26, 3.6)}${l("otterd", 2.4, "M-84-8Q-78-3-72-8M-96-10L-112-14M-96-5L-112-4M-58-12L-44-18M-58-7L-43-8")}`);
const PAWS = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${l("otterd", 14, "M-26-14C-22-34-10-40 0-40M34-16C34-34 26-40 16-42")}${l("otter", 8, "M-26-14C-22-34-10-40 0-40M34-16C34-34 26-40 16-42")}`);
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("ink")}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 13"/>`;

/* ---------- The sea ---------- */
const TOP = 112, FLOOR = "M-1500 512C-1100 486-700 540-300 508C-40 490 160 540 420 520C620 504 760 536 960 516C1160 500 1500 540 2700 506V1700H-1500Z";
const WATER = `${p("water", `M-1500 ${TOP}C-1420 ${TOP - 10}-1340 ${TOP + 10}-1260 ${TOP}${Array.from({ length: 26 }, () => "s80 10 160 0").join("")}V1700H-1500Z`)}${p("waterd", "M-1500 330C-700 300 200 350 700 326S2000 310 2700 330V1700H-1500Z", ' opacity=".6"')}${l("foam", 6, `M-1500 ${TOP}C-1420 ${TOP - 10}-1340 ${TOP + 10}-1260 ${TOP}${Array.from({ length: 26 }, () => "s80 10 160 0").join("")}`)}`;
const ROCK = `${p("rockd", FLOOR)}${p("rock", "M-1500 540C-1000 516-600 566-200 540C60 522 240 566 480 548C680 534 820 560 1000 544C1200 530 1500 566 2700 536V1700H-1500Z")}${l("rockl", 6, "M340 584C372 572 402 576 420 588M560 596C590 582 640 584 664 598M800 582C830 572 866 576 884 590M120 590C150 578 190 582 208 594M1010 594C1050 580 1090 584 1110 598")}${[[610, 566, 26, 9], [440, 566, 20, 7], [930, 572, 24, 8], [250, 574, 22, 8]].map((a) => el("crust", ...a)).join("")}`;
/* Warmth comes from the top of the water and fades downward; the water below stays blue. */
const HEAT = `<linearGradient id="~t" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="430"><stop offset="0" style="stop-color:${v("warm")};stop-opacity:.95"/><stop offset=".3" style="stop-color:${v("warm")};stop-opacity:.6"/><stop offset="1" style="stop-color:${v("warm")};stop-opacity:0"/></linearGradient>`;
const RAYS = [[380, 90, 250], [560, 110, 420], [760, 90, 640], [980, 100, 860], [160, 90, 40]].map(([x, w, q]) => p("ray", `M${x} ${TOP}H${x + w}L${q + 150} 520H${q}Z`, ' opacity=".24"')).join("");
const AIR = `${all("air")}${p("cloud", "M396 62C396 42 424 36 436 46C448 26 486 28 492 48C512 44 524 56 520 66H398Z")}${p("cloud", "M980 48C982 30 1006 28 1016 38C1028 22 1058 26 1062 44C1078 42 1086 52 1082 60H982Z")}`;
const DOWN = "M0 0C-8 12 8 22 0 34";
const SUN = [[410, 176], [476, 250], [588, 150], [676, 232], [600, 330], [838, 178], [880, 262], [736, 300]].map(([x, y]) => { const d = `M${x + 34} ${y - 44}L${x} ${y}M${x + 2} ${y - 22}L${x} ${y}L${x + 21} ${y - 9}`; return `${l("kelpd", 14, d)}${l("gold", 8, d)}`; }).join("");
const FEW = [[330, 544, 0.72], [822, 552, 0.72], [1100, 548, 0.8], [200, 546, 0.74]];
const MANY = [[420, 552, 0.8], [470, 510, 0.7], [560, 556, 0.82], [650, 516, 0.74], [716, 556, 0.8], [780, 512, 0.72], [958, 510, 0.74], [590, 492, 0.62], [370, 500, 0.66], [856, 492, 0.62], [60, 548, 0.8], [130, 510, 0.7], [980, 556, 0.8], [1040, 512, 0.7], [1180, 552, 0.82], [270, 512, 0.7]];
const DOTS = [[566, 498], [592, 476], [634, 484], [668, 462], [612, 440], [560, 446], [704, 488], [650, 418], [584, 398], [690, 420], [546, 380], [728, 446]];
const grain = (x, y) => `${o("matterd", x, y, 7)}${o("matter", x, y, 4.6)}`;
const GERM = [[-34, -18, 24], [10, -34, -18], [38, -4, 50], [-8, 6, 8], [-42, 24, -30], [18, 34, 16], [44, 30, -40], [-10, 44, 70]];
const SEA = k("k-sea", `${k("k-air", AIR)}${k("k-water", WATER)}${k("k-warm", `<path fill="url(#~t)" d="M-1500 ${TOP}C-1420 ${TOP - 10}-1340 ${TOP + 10}-1260 ${TOP}${Array.from({ length: 26 }, () => "s80 10 160 0").join("")}V440H-1500Z"/>`)}${k("k-storm", `${p("water", `M-1500 ${TOP + 26}${Array.from({ length: 22 }, () => "c70-6 84-84 136-72c-40 14-26 64 64 72").join("")}V${TOP + 64}H-1500Z`)}${l("foam", 8, `M-1500 ${TOP + 26}${Array.from({ length: 22 }, () => "c70-6 84-84 136-72c-40 14-26 64 64 72").join("")}`)}`)}${k("k-rays", RAYS)}${k("k-rock", ROCK)}
${k("k-sway", `${k("k-forest", STANDS.map(([x, h, c], i) => k(`k-st${i === 2 ? " k-lost" : ""}`, g(`translate(${x} 524)`, kelp(h, c)))).join(""))}${k("k-kid", g("translate(632 526)", k("k-grow", kelp(404, 18))))}`)}
${k("k-grip", ring(500, 530, 46))}${k("k-sun", SUN)}
${snail(700, 536, 0.72)}${star(900, 550, 0.72)}${k("k-fewer", FEW.map((a) => urchin(...a)).join(""))}${k("k-eater", urchin(454, 540, 0.8))}${k("k-many", MANY.map((a) => urchin(...a)).join(""))}
${k("k-otter", `${otter(752, 104)}${k("k-meal", `${urchin(760, 66, 0.62)}${PAWS(756, 104)}`)}`)}
${k("k-torn", g("translate(640 330) rotate(74)", kelp(230, 14, 0.9)))}
${k("k-dead", g("translate(560 566)", `${g("rotate(6)", blade(0, 0, 1, 0.9))}${g("translate(64 22) rotate(-8)", blade(0, 0, 1, 0.8))}${g("translate(-34 30) rotate(3)", blade(0, 0, 1, 0.76))}`.replaceAll("--k-kelp)", "--k-snaild)").replaceAll("--k-kelpl)", "--k-snail)")))}
${k("k-dots", DOTS.map((a) => grain(...a)).join(""))}${k("k-in", [[566, 330], [690, 296], [560, 250], [690, 200], [580, 180]].map(([x, y]) => `${l("matterd", 4, `M${x < 630 ? x - 34 : x} ${y + (x < 630 ? 30 : 36)}L${x} ${y}`)}${grain(x, y)}`).join(""))}
${k("k-germ", `${l("ink", 4, "M640 556L738 442")}${o("ink", 800, 370, 96)}${o("paper", 800, 370, 90)}${GERM.map(([x, y, t]) => g(`translate(${800 + x} ${370 + y}) rotate(${t})`, `${rect("bactd", -17, -8, 34, 16, 8)}${rect("bact", -14, -5, 28, 10, 5)}`)).join("")}`)}
${k("k-m1", ring(632, 300, 84))}${k("k-m2", `${ring(454, 540, 44)}${ring(748, 96, 86)}`)}`);

/* ---------- The food web ---------- */
const SPOT = { kelp: [410, 498], snail: [396, 246], urchin: [650, 398], star: [866, 316], otter: [640, 98] };
const seen = { kelp: g("translate(0 48) scale(.29)", kelp(330, 20, 1.3)), snail: snail(-6, 6, 0.86), urchin: urchin(0, 0, 0.98), star: star(0, 0, 0.92), otter: otter(-4, 10, 0.38) };
const spot = (n) => { const [x, y] = SPOT[n]; return g(`translate(${x} ${y})`, `${o("ink", 0, 0, 66)}${o("foam", 0, 0, 61)}${seen[n]}`); };
/* From the food to its eater, w wide, from edge to edge. */
const arrow = (from, to, w, c = "gold") => { const [x, y] = SPOT[from], [a, d] = SPOT[to], n = Math.hypot(a - x, d - y), ux = (a - x) / n, uy = (d - y) / n, s = [x + ux * 74, y + uy * 74], e = [a - ux * 78, d - uy * 78], q = Math.max(13, w * 0.95), m = [e[0] - ux * q * 1.5, e[1] - uy * q * 1.5]; return `<path fill="none" stroke="${v(c)}" stroke-width="${w}" d="M${s.map(r1).join(" ")}L${m.map(r1).join(" ")}"/>${p(c, `M${e.map(r1).join(" ")}L${r1(m[0] - uy * q)} ${r1(m[1] + ux * q)}L${r1(m[0] + uy * q)} ${r1(m[1] - ux * q)}Z`)}`; };
const shimmer = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, l("heat", 7, "M0 0c-10-12 10-20 0-32M24-8c-10-12 10-20 0-32M48 0c-10-12 10-20 0-32"));
const WEB = k("k-web", `${all("waterd")}${p("water", "M-1500-900H2700V300C1900 340 900 260 200 310S-900 280-1500 320Z", ' opacity=".55"')}
${k("k-w1", arrow("kelp", "urchin", 11))}${k("k-w2", arrow("urchin", "otter", 11))}${k("k-w3", `${arrow("kelp", "snail", 11)}${arrow("snail", "otter", 11)}${arrow("urchin", "star", 11)}${arrow("star", "otter", 11)}${spot("snail")}${spot("star")}`)}${k("k-wide", `${arrow("kelp", "urchin", 34)}${arrow("urchin", "otter", 8)}`)}
${["kelp", "urchin", "otter"].map(spot).join("")}${k("k-heat", `${shimmer(496, 556, 0.66)}${shimmer(738, 430)}${shimmer(730, 100)}`)}`);
const tag = (n, t, dx, dy, a) => say(SPOT[n][0] + dx, SPOT[n][1] + dy, t, a, 27);
const TAGS = k("k-tags", k("k-tw", `${tag("kelp", "Kelp", 0, 98, "middle")}${tag("urchin", "Urchin", 0, 98, "middle")}${tag("otter", "Otter", -80, 8, "end")}${k("k-t3", `${tag("snail", "Snail", 0, -80, "middle")}${tag("star", "Sea star", 0, 98, "middle")}`)}`));

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t, d = "", tx = 0, ty = 0, c = "ink") => `${rect("paper", x, y, w, 42, 21, ' opacity=".92"')}${d ? `${l(c, 3, d, ' opacity=".6"')}${o(c, tx, ty, 6)}` : ""}${say(x + 24, y + 30, t)}`;
const NAMES = k("k-names", `${k("k-ns", `${k("k-n1", plate(60, 236, 126, "Water"))}${k("k-n2", plate(60, 566, 118, "Rock"))}${k("k-n3", plate(1080, 236, 120, "Light"))}${k("k-n4", plate(60, 36, 90, "Air"))}${k("k-n5", plate(60, 380, 166, "Holdfast", "M226 401C320 408 400 460 452 502", 458, 507))}${k("k-n6", plate(60, 279, 168, "Producer", "M228 300H538", 546, 300))}${k("k-n7", `${plate(60, 470, 188, "Consumer", "M248 491L400 526", 408, 528)}${plate(1010, 71, 188, "Consumer", "M1010 92H844", 836, 92)}`)}${k("k-n8", plate(976, 349, 152, "Bacteria", "M976 370H904", 896, 370))}`)}${k("k-nh", plate(976, 420, 110, "Heat", "M976 441C910 450 860 430 806 420", 798, 418))}`);

export const svg = `<svg class="k-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${HEAT}</defs>
${WEB}${SEA}${TAGS}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".k-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--k-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--k-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .5s}
:is(.k-web,.k-tw,.k-air,.k-water,.k-rays,.k-rock,.k-kid,.k-grip,.k-sun,.k-many,.k-meal,.k-warm,.k-storm,.k-torn,.k-dead,.k-dots,.k-in,.k-germ,.k-m1,.k-m2,.k-w1,.k-w2,.k-w3,.k-t3,.k-wide,.k-heat,.k-n1,.k-n2,.k-n3,.k-n4,.k-n5,.k-n6,.k-n7,.k-n8,.k-nh){opacity:0}
${on("view", ["web"], ":is(.k-sea,.k-ns)", "opacity:0")}${on("view", ["web"], ":is(.k-web,.k-tw)", "opacity:1")}
${on("part", [1, 2, 3, 4], ":is(.k-water,.k-n1)", "opacity:1")}${on("part", [2, 3, 4], ":is(.k-rock,.k-n2)", "opacity:1")}${on("part", [3, 4], ":is(.k-rays,.k-n3)", "opacity:1")}${on("part", [4], ":is(.k-air,.k-n4)", "opacity:1")}${on("young", [1, 2, 3], ":is(.k-n1,.k-n2,.k-n3,.k-n4)", "opacity:0")}
.k-grow{transform:scale(.3)}${on("young", [1, 2, 3], ".k-kid", "opacity:1")}${on("young", [2], ":is(.k-grip,.k-n5)", "opacity:1")}${on("young", [3], ".k-grow", "transform:none")}
.k-sun{transform:translate(20px,-40px)}${on("sun", [1], ".k-sun", "opacity:1;transform:none")}
${on("mark", [1], ":is(.k-m1,.k-n6)", "opacity:1")}${on("mark", [2], ":is(.k-m2,.k-n7)", "opacity:1")}
.k-eater{transform:translate(-26px,10px)}${on("eat", [1, 2], ".k-eater", "transform:none")}${on("eat", [2], ".k-meal", "opacity:1")}
${on("web", [1, 2, 3], ".k-w1", "opacity:1")}${on("web", [2, 3], ".k-w2", "opacity:1")}${on("web", [3], ":is(.k-w3,.k-t3)", "opacity:1")}
${on("heat", [1, 2], ".k-wide", "opacity:1")}${on("heat", [1, 2], ":is(.k-w1,.k-w2,.k-w3,.k-t3)", "opacity:0")}.k-heat{transform:translateY(14px)}${on("heat", [2], ":is(.k-heat,.k-nh)", "opacity:1;transform:none")}
${on("rot", [1, 2], ".k-dead", "opacity:1")}${on("rot", [2], ":is(.k-germ,.k-n8)", "opacity:1")}${on("rot", [3], ".k-dead", "opacity:.35;transform:none")}.k-dots{transform:translateY(40px)}${on("rot", [3, 4], ".k-dots", "opacity:1;transform:none")}${on("rot", [4], ".k-in", "opacity:1")}
${on("time", [1, 2, 3], ".k-otter", "opacity:0;transform:translateX(420px)")}${on("time", [2, 3], ".k-many", "opacity:1")}.k-st,.k-grow{transform-box:fill-box;transform-origin:50% 100%}.k-kid .k-grow{transform-box:view-box;transform-origin:0 0}${on("time", [3, 4], ".k-st", "transform:scale(.7,.02);opacity:0")}${on("time", [3, 4], ".k-kid", "opacity:0")}${on("time", [5, 6], ".k-st", "transform:none")}${on("time", [7], ":is(.k-st,.k-grow)", "transform:scale(.86,.74)")}
.k-sway{transform-origin:630px 524px}${on("time", [6], ".k-sway", "transform:skewX(-7deg)")}${on("time", [6], ".k-storm", "opacity:1")}${on("time", [6, 7], ".k-lost", "opacity:0")}${on("time", [6, 7], ".k-torn", "opacity:1")}${on("time", [7], ".k-warm", "opacity:1")}
${on("names", ["off"], ".k-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .k-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "ecosystems", title: "Ecosystems", after: "", ages: "Age 11 and up", grain: "line",
  about: "How the living things of a kelp forest depend on one another, and on the sea around them.",
  start: { set: { view: "sea", part: 0, young: 0, sun: 0, mark: 0, eat: 0, web: 0, heat: 0, rot: 0, time: 0 }, look: "On an empty page are the living things of a kelp forest: tall kelp, sea urchins, a snail, a sea star, and a sea otter on its back." },
  pages: [
    { lines: ["An ecosystem is living things and what surrounds them: here, water, rock, light, and air."], beats: [
      b(0, 10, { part: 1 }, "The water is shown, from the otter down. In the sea these things are always together: the picture only shows them one by one.", "", "turn"),
      b(0, 11, { part: 2 }, "The rock is shown under the kelp.", "", "low"),
      b(0, 12, { part: 3 }, "Light is shown, slanting down through the water.", "", "pop", 3),
      b(0, 14, { part: 4 }, "The air is shown above the water, with two clouds.", "A kelp forest in the sea. Tall kelp stands on the rock, and light slants down through the water. Urchins, a snail, and a sea star are on the bottom, and an otter lies on its back at the top, under the air.", "pop", 5)] },
    { lines: ["Giant kelp is a seaweed that grips the rock and grows up toward the light."], beats: [
      b(0, 1, { young: 1 }, "A small young kelp stands among the tall ones.", "", "pop", 1),
      b(0, 6, { young: 2 }, "A ring marks the foot of a tall kelp. The branching grip is called a holdfast. It is not a root: it only holds on.", "", "low"),
      b(0, 14, { young: 3 }, "Time passes, and the young kelp reaches the top of the water. In good conditions giant kelp can grow more than a foot in a day.", "A forest of tall kelp. Each one grips the rock at its foot and stands up to the top of the water, with a small float at every blade.", "bright")] },
    { lines: ["Energy from sunlight lets it build its own food: such a living thing is a producer."], beats: [
      b(0, 2, { sun: 1 }, "Gold arrows come down with the light and end at the blades of the kelp.", "", "pop", 4),
      b(0, 15, { mark: 1 }, "A dotted ring marks the kelp, the producer.", "Gold arrows of energy come down with the light to the blades of the kelp. A dotted ring marks the kelp, which is a producer.", "bright")] },
    { lines: ["Sea urchins eat the kelp, and sea otters eat the urchins: both are consumers."], beats: [
      b(0, 1, { sun: 0, mark: 0, eat: 1 }, "An urchin moves to the foot of a kelp.", "", "low"),
      b(0, 7, { eat: 2 }, "The otter, on its back, holds an urchin on its chest.", "", "pop", 2),
      b(0, 13, { mark: 2 }, "Dotted rings mark an urchin and the otter, two consumers. Urchins are part of a healthy kelp forest.", "A kelp forest. An urchin sits at the foot of a kelp, and the otter at the top holds an urchin on its chest. Dotted rings mark the two, which are consumers.", "pop", 5)] },
    { lines: ["Kelp, urchin, otter: that is a food chain, and chains that join make a food web."], beats: [
      b(0, 1, { view: "web", mark: 0, web: 1 }, "Kelp, an urchin, and an otter are in round windows, one above another. An arrow goes from the kelp to the urchin, which eats it.", "", "turn"),
      b(0, 2, { web: 2 }, "A second arrow goes from the urchin to the otter. That is a chain.", "", "pop", 3),
      b(0, 11, { web: 3 }, "A snail and a sea star join, with four more arrows. The snail eats kelp, the sea star eats urchins, and the otter eats them both.", "Five round windows with arrows from each food to its eater: kelp to urchin and to snail, urchin to sea star and to otter, and snail and sea star to otter.", "bright")] },
    { lines: ["Each eater gets only a small part of the energy: some has already left as heat."], beats: [
      b(0, 6, { heat: 1 }, "The chain stands alone again. The arrow from the kelp is wide, and the arrow from the urchin is thin, since much less energy goes on to the otter. The widths are not measured.", "", "low"),
      b(0, 15, { heat: 2 }, "Red waves go off beside each of the three. Heat goes off into the water and the air. The energy is not destroyed, but no eater can use it again.", "The chain of kelp, urchin, and otter. A wide arrow goes from the kelp to the urchin, and a thin one from the urchin to the otter. Red waves of heat go off beside each of them. The widths are not measured.", "pop", 1)] },
    { lines: ["Decomposers, such as bacteria, break down what has died, and producers can use its matter again."], beats: [
      b(0, 0, { view: "sea", web: 0, heat: 0, rot: 1 }, "Brown, dead blades of kelp lie on the bottom.", "", "turn"),
      b(0, 3, { rot: 2 }, "A round window shows bacteria on them, many times enlarged. They are drawn as short rods.", "", "pop", 1),
      b(0, 8, { rot: 3 }, "The dead blades fade, and small lilac dots spread into the water. The dots stand for matter, the stuff that things are made of.", "", "low"),
      b(0, 15, { rot: 4 }, "Some of the dots go into the kelp, at its blades and not at its foot.", "A kelp forest. Lilac dots, which stand for matter from dead blades, float in the water near the bottom, and some go into the blades of the kelp.", "bright")] },
    { lines: ["Where people hunted the otters away, urchins spread, and in some places they cleared the kelp."], beats: [
      b(0, 5, { rot: 0, time: 1 }, "The otter is gone. People hunted sea otters for their fur.", "", "low"),
      b(0, 7, { time: 2 }, "Years pass. Many more urchins are on the bottom. Without their hunters, there are too many.", "", "pop", 1),
      b(0, 15, { time: 3 }, "More years pass, and the kelp is gone. Urchins, a snail, and a sea star are left, and a pink seaweed that grows on the rock as a crust.", "Open water over rock without kelp. Many urchins cover the bottom, with a snail, a sea star, and crusts of pink seaweed. There is no otter.", "low")] },
    { lines: ["Where otters came back, kelp often grew again, but storms and warm water harm it too."], beats: [
      b(0, 3, { time: 4 }, "Later, an otter is back, and only a few urchins are left. Otters have not come back everywhere.", "", "pop", 3),
      b(0, 7, { time: 5 }, "Years pass, and tall kelp stands on the rock again. Sea stars help it too, since they eat urchins, but a disease has killed millions of them.", "", "bright"),
      b(0, 9, { time: 6 }, "High waves break above. The kelp leans, and one is torn loose.", "", "turn"),
      b(0, 12, { time: 7 }, "The waves are gone, and a warm color fades down from the top of the water, to show that it is warm. Warm water often has less of the matter that kelp takes in, so kelp grows poorly.", "A kelp forest, with a warm color at the top of the water that fades to blue below. An otter is at the top, and a few urchins are on the bottom. One kelp has been torn loose and drifts.", "low")] },
  ],
  cover: { view: "sea", part: 4, young: 3, sun: 0, mark: 0, eat: 2, web: 0, heat: 2, rot: 0, time: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
