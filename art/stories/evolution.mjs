/* Evolution: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C2).

   The state, on the root:
     data-view    dunes, ground, nest, hunt, rows, rock, tree
     data-dune    0 to 2      the white dunes rise, and plants stand on them
     data-liz     0 to 2      the brown lizard, and the pale one
     data-nest    0 to 2      the young of brown parents: four brown, and one paler
     data-hawk    0 to 2      a hawk's shadow: over the lizards, and gone
     data-gen     0 to 6      the generations, row under row, and the arrow below them
     data-one     0 to 2      the ring round one lizard, or round two whole rows
     data-rock    0 to 3      the oldest fossils, the later ones, and living things
     data-tree    0 to 3      the branches, the living things at their tips, the first fork
     data-names   off         the check takes the names away

   No lizard is caught, and the shadow falls on one of each color, since a trial did not show that color decides it; none ever turns from brown to
   pale, since none did; and brown ones have young too. On the tree all that lives stands at one height,
   and the kinds at the forks are neither drawn nor named. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--w-${n})`;
const LIGHT = { paper: "#F4F1E6", ink: "#26304E", sky: "#BFE3EC", sun: "#FFD04D", hill: "#8FA6B8", hilld: "#768EA3", soil: "#7C5B45", soild: "#5F4333", sand: "#FBF8F0", sandd: "#E3DDCD", ripple: "#D5CDB9", leaf: "#6DB24A", leafd: "#3F7F35", stick: "#A87B4B", petal: "#FFF3C9", bro: "#8E6238", brod: "#54361C", mid: "#D3AE7C", midd: "#94703F", pal: "#F6EBD3", pald: "#A8946C", egg: "#FFFDF6", eggd: "#C9BC9E", rock1: "#E7C48E", rock2: "#CC8F62", rock3: "#97614C", rockd: "#6E4334", bone: "#FFF6E2", boned: "#7A5A42", grass: "#9CC873", wash: "#E4EEF0", horse: "#A9693A", horsed: "#6B3D1E", hawk: "#A8663A", hawkl: "#F3DFC0", ape: "#4A3B3A", apel: "#C79B7D", bac: "#E27FA0", bacd: "#A8446A", skin1: "#E3AE82", hair1: "#4A3226", beak: "#F0B23C" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", sky: "#26406B", sun: "#F6D67A", hill: "#3E5477", hilld: "#334867", soil: "#4A372C", soild: "#36271F", sand: "#D3D7DF", sandd: "#A9B0C1", ripple: "#A2AABD", leaf: "#5FA046", leafd: "#2F6A35", stick: "#9A7550", petal: "#F1E3B4", bro: "#7E5531", brod: "#3E2714", mid: "#C29F70", midd: "#775830", pal: "#DEDCD6", pald: "#8F8F92", egg: "#EDEBE4", eggd: "#80879C", rock1: "#A88758", rock2: "#8A5B3E", rock3: "#5F3B30", rockd: "#3F251E", bone: "#F0E4CB", boned: "#33201A", grass: "#3F7050", wash: "#2A3654", horse: "#B0713F", horsed: "#6B3D1E", hawk: "#B0703F", hawkl: "#EBD5B3", ape: "#3A2E30", apel: "#B98D70", bac: "#D9769A", bacd: "#8E3759", skin1: "#D29F76", hair1: "#3A2A22", beak: "#E3A636" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--w-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");


/* ---------- A head, for the person on the tree ---------- */
const HAIR = {
  short: (c) => p(c, "M-29-2C-33-34-14-42 2-41C22-42 34-30 29-2C25-16 18-21 0-21S-25-16-29-2Z"),
  long: (c) => p(c, "M-31 30C-40-4-36-42 0-43C36-42 40-4 31 30L22 26C28 4 24-18 0-20C-24-18-28 4-22 26Z"),
  bun: (c) => `${o(c, 0, -47, 14)}${HAIR.short(c)}`,
  curl: (c) => `${[[-24, -14, 13], [-14, -30, 14], [4, -36, 15], [20, -26, 14], [27, -10, 12]].map((a) => o(c, ...a)).join("")}`,
  scarf: (c) => p(c, "M-35 32C-44-10-34-44 0-45C34-44 44-10 35 32C20 44-20 44-35 32ZM-22 2C-22 22-12 28 0 28S22 22 22 2S12-24 0-24S-22-20-22 2Z", ' fill-rule="evenodd"'),
};
const head = (skin, hair, how) => `${how === "long" ? "" : ""}${el(skin, 0, 0, 27, 30)}${HAIR[how](hair)}${o("ink0", -10, 3, 3.2)}${o("ink0", 10, 3, 3.2)}${`<path fill="none" stroke="${v("ink0")}" stroke-width="3" stroke-linecap="round" d="M-8 14q8 7 16 0"/>`}`;

/* ---------- The lizard, from above, its head to the right ---------- */
/* Kinds: bro brown, mid paler, pal pale. 246 long at a scale of 1. */
const TOES = (x, y, d) => `M${x} ${y}l${10} ${d * 5}M${x} ${y}l${3} ${d * 11}M${x} ${y}l${-7} ${d * 8}`;
const LEGS = "M40-14C42-32 60-32 62-48M40 14C42 32 60 32 62 48M-28-16C-34-36-22-42-36-56M-28 16C-34 36-22 42-36 56";
const FEET = `${TOES(62, -48, -1)}${TOES(62, 48, 1)}${TOES(-36, -56, -1)}${TOES(-36, 56, 1)}`;
const BODY = "M96 0C92-13 78-17 66-14C58-12 52-13 44-18C20-28-22-26-44-12C-70-4-100 8-150-14C-104 20-70 16-44 12C-22 26 20 28 44 18C52 13 58 12 66 14C78 17 92 13 96 0Z";
const lizard = (c, x, y, s, t = 0) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${l(`${c}d`, 15, LEGS)}${l(`${c}d`, 5, FEET)}${l(c, 9, LEGS)}<path d="${BODY}" fill="${v(c)}" stroke="${v(`${c}d`)}" stroke-width="5" stroke-linejoin="round"/>${[[32, 9], [10, 12], [-14, 11], [-36, 6]].map(([a, b]) => `${el(`${c}d`, a, -b, 6, 4, ' opacity=".6"')}${el(`${c}d`, a, b, 6, 4, ' opacity=".6"')}`).join("")}${o("ink0", 80, -9, 3.6)}${o("ink0", 80, 9, 3.6)}`);
const ripples = (rows) => l("ripple", 5, rows.map(([x, y, w]) => `M${x} ${y}q${w / 4}-14 ${w / 2} 0t${w / 2} 0`).join(""), ' opacity=".8"');
const ring = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${v("ink0")}" stroke-width="6"/>`;

/* ---------- The dunes ---------- */
const yucca = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${l("stick", 7, "M0-20V-128")}${[[-9, -92], [9, -100], [-8, -114], [8, -122], [0, -134]].map(([a, b]) => el("petal", a, b, 9, 11)).join("")}${[-74, -52, -30, -10, 10, 30, 52, 74].map((a) => p(Math.abs(a) > 40 ? "leafd" : "leaf", "M-6 0L0-66L6 0Z", ` transform="rotate(${a})"`)).join("")}`);
const DUNES = k("w-dunes", `${all("sky")}${o("sun", 800, 112, 46)}${p("hill", "M-1500 340L-900 230L-500 300L-160 196L90 282L300 214L520 300L700 236L930 304L1130 208L1400 296L1900 220L2700 330V700H-1500Z")}${p("hilld", "M-1500 350L-300 290L60 330L330 284L640 334L980 290L1300 330L2700 300V700H-1500Z")}${p("soil", "M-1500 336H2700V1700H-1500Z")}${[[380, 420], [560, 520], [760, 400], [880, 560], [200, 500], [1090, 470], [470, 590], [690, 470]].map(([x, y]) => el("soild", x, y, 30, 8)).join("")}
${k("w-dune", `${p("sandd", "M-1500 400C-1100 330-760 330-420 392C-160 300 150 300 380 380C560 318 820 306 1010 378C1260 320 1700 330 2700 400V1700H-1500Z")}${p("sand", "M-1500 500C-900 420-300 430 40 486C260 400 520 380 760 470C960 410 1240 410 1500 480C1900 420 2300 440 2700 500V1700H-1500Z")}${p("sandd", "M760 470C650 500 590 566 570 660H900C850 590 810 520 760 470Z")}`)}
${k("w-plants", `${ripples([[330, 500, 120], [420, 560, 140], [160, 540, 120], [980, 520, 130], [900, 600, 120]])}${yucca(440, 456, 0.8)}${yucca(886, 508, 1)}${yucca(130, 520, 0.9)}${yucca(1130, 500, 0.8)}`)}`);

/* ---------- Dark ground beside white sand ---------- */
const GROUND = k("w-ground", `${all("sand")}${ripples([[700, 90, 180], [860, 200, 160], [690, 560, 170], [880, 480, 150], [1010, 330, 180], [1040, 90, 160]])}${p("soil", "M-1500-900H640C600 40 690 160 630 300S680 540 620 640L600 1700H-1500Z")}${[[350, 90], [560, 120], [360, 560], [560, 540], [180, 200], [120, 440], [250, 330]].map(([x, y]) => el("soild", x, y, 26, 11)).join("")}
${k("w-lb", lizard("bro", 470, 322, 1.35, -74))}${k("w-lp", lizard("pal", 800, 322, 1.35, -106))}`);

/* ---------- A nest of brown parents ---------- */
const egg = (x, y) => `${el("eggd", x, y, 33, 24)}${el("egg", x, y, 29, 20)}`;
const shell = (x, y) => `${p("eggd", `M${x - 33} ${y}l13-9 12 10 11-12 12 11 18-6C${x + 31} ${y + 32} ${x - 31} ${y + 32} ${x - 33} ${y}Z`)}${p("egg", `M${x - 27} ${y + 4}l9-5 11 9 11-11 11 10 11-4C${x + 24} ${y + 25} ${x - 24} ${y + 25} ${x - 27} ${y + 4}Z`)}`;
const YOUNG = [400, 510, 620, 730, 840];
const NEST = k("w-nest", `${all("sand")}${ripples([[340, 60, 140], [820, 90, 150], [90, 300, 170], [1010, 260, 170], [120, 560, 150], [1050, 540, 150]])}${el("sandd", 620, 440, 312, 152)}${el("ripple", 620, 446, 284, 130)}${lizard("bro", 490, 100, 1, 8)}${lizard("bro", 800, 170, 1, -12)}
${k("w-eggs", YOUNG.map((x) => egg(x, 500)).join(""))}${k("w-h1", [0, 1, 3, 4].map((i) => `${lizard("bro", YOUNG[i], 408, 0.7, -90)}${shell(YOUNG[i], 500)}`).join(""))}${k("w-h2", `${lizard("mid", YOUNG[2], 408, 0.7, -90)}${shell(YOUNG[2], 500)}`)}${k("w-e2", egg(YOUNG[2], 500))}`);

/* ---------- The hawk's shadow ---------- */
const HUNT = k("w-hunt", `${all("sand")}${ripples([[350, 70, 150], [600, 140, 140], [810, 60, 130], [360, 330, 130], [600, 400, 150], [820, 360, 120], [420, 590, 150], [720, 590, 140], [100, 200, 160], [120, 480, 150], [1010, 200, 150], [1040, 460, 160]])}
${[["bro", 415, 100, 28], ["pal", 630, 100, -14], ["bro", 845, 110, 160], ["pal", 415, 325, -24], ["bro", 868, 372, 22], ["pal", 415, 545, 12], ["bro", 630, 545, 196], ["pal", 850, 552, -10], ["bro", 190, 330, -20], ["pal", 170, 110, 20], ["pal", 1090, 330, 200], ["bro", 1070, 110, 150], ["pal", 200, 560, 10], ["pal", 1100, 560, 170]].map((a) => lizard(a[0], a[1], a[2], 0.66, a[3])).join("")}
${k("w-hawk", g("translate(645 300) rotate(10) scale(1.3)", p("ink0", "M-16-22C-50-52-110-62-150-44L-196-8L-176-10L-184 8L-160 2L-162 20L-138 8C-100 12-50 18-20 34L-38 96L-18 90L0 98L18 90L38 96L20 34C50 18 100 12 138 8L162 20L160 2L184 8L176-10L196-8L150-44C110-62 50-52 16-22C14-46 8-56 0-62C-8-56-14-46-16-22Z", ' opacity=".42"')))}`);

/* ---------- Row under row ---------- */
/* Three early rows at the left and three late ones at the right. The early ones begin large, alone, and
   draw back when the late ones are due (.w-early). */
const ROWS = [["bbbbbpb", "bpbbbpb", "bpbpbpb"], ["pppbppb", "ppppppb", "ppbpppp"]], LEFT = [343, 659];
const row = (b, i) => [...ROWS[b][i]].map((c, j) => lizard(c === "b" ? "bro" : "pal", LEFT[b] + j * 43, 172 + i * 92, "0.33 0.27", -90)).join("");
const GENS = k("w-rows", `${all("sand")}${ripples([[70, 120, 150], [120, 420, 150], [60, 560, 150], [1040, 90, 150], [1060, 430, 140], [1020, 570, 150]])}${k("w-early", `${k("w-g1", row(0, 0))}${k("w-g2", row(0, 1))}${k("w-g3", row(0, 2))}`)}${k("w-g4", `${l("ink0", 7, "M340 500H560")}${[0, 1, 2].map((n) => o("ink0", 600 + n * 30, 500, 6)).join("")}`)}${k("w-g5", `${row(1, 0)}${row(1, 1)}${row(1, 2)}`)}${k("w-g6", l("ink0", 7, "M700 500H920M898 482L922 500L898 518"))}
${k("w-o1", ring(407, 134, 44, 92, 20))}${k("w-o2", `${ring(319, 134, 306, 92, 24)}${ring(635, 318, 306, 92, 24)}`)}`);

/* ---------- Living things, each in a round window ---------- */
const FACE = {
  person: g("translate(0 4) scale(.8)", head("skin1", "hair1", "short")),
  ape: `${o("ape", 0, 0, 25)}${o("ape", -25, 0, 9)}${o("ape", 25, 0, 9)}${o("apel", -25, 0, 5)}${o("apel", 25, 0, 5)}${p("apel", "M0-14C-10-20-20-14-18-4C-17 2-14 4-15 9C-14 22 14 22 15 9C14 4 17 2 18-4C20-14 10-20 0-14Z")}${o("ink0", -8, -4, 3)}${o("ink0", 8, -4, 3)}${l("ink0", 2.6, "M-7 12q7 5 14 0")}`,
  horse: `${p("horsed", "M-4-29C-20-26-28-8-29 24L-12 28C-14 6-8-8 2-20Z")}${p("horse", "M-2-24L2-34L9-24C18-18 22-4 30 8C32 15 25 21 18 18C10 15 6 10 0 10C-2 18-2 24-2 29H-22C-24 6-18-14-2-24Z")}${o("ink0", 9, -9, 3)}${o("horsed", 25, 11, 2)}`,
  hawk: `${p("hawk", "M-24 26C-28-8-18-28 2-28C18-28 24-16 22-6C20 8 14 14 16 28Z")}${p("hawkl", "M4 0C16 2 20-2 22-6C20 8 14 14 16 28H-2C-4 16-2 6 4 0Z")}${p("beak", "M20-16C30-16 34-8 31 0C28-6 24-7 20-6Z")}${o("ink0", 10, -14, 3.4)}`,
  lizard: lizard("bro", 4, 4, 0.29, -50),
  leaf: `${p("leaf", "M0-30C20-14 22 10 0 24C-22 10-20-14 0-30Z")}${l("leafd", 4, "M0-20V32M0-4L10-12M0-4L-10-12M0 10L11 1M0 10L-11 1")}`,
  bac: g("rotate(-30)", `${l("bacd", 3.5, "M-22 0q-7-7-12 0M-14-12l-4-9M0-13v-10M14-12l4-9M-14 12l-4 9M0 13v10M14 12l4 9")}${rect("bacd", -25, -14, 50, 28, 14)}${rect("bac", -21.5, -10.5, 43, 21, 10.5)}${l("bacd", 3, "M-12 0q6-7 12 0t12 0")}`),
};
const alive = (n, x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${o("stick", 0, 0, 42)}${o("wash", 0, 0, 38)}${FACE[n]}`);

/* ---------- Layers of rock ---------- */
const wave = (y) => `C-900 ${y - 14}-500 ${y + 16}-100 ${y}S300 ${y - 16} 560 ${y + 4}S1000 ${y + 12} 1300 ${y - 6}S2200 ${y + 10} 2700 ${y}`;
const layer = (c, y) => p(c, `M-1500 ${y}${wave(y)}V1700H-1500Z`);
const bug = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${el("boned", 0, 0, 29, 41)}${el("bone", 0, 0, 25, 37)}${l("boned", 3.5, "M-25-10Q0-20 25-10M-24 2Q0-6 24 2M-22 13Q0 6 22 13M-17 24Q0 18 17 24M-8-14V34M8-14V34")}${o("boned", -11, -21, 3.5)}${o("boned", 11, -21, 3.5)}`);
const coil = (x, y) => g(`translate(${x} ${y})`, `${o("boned", 0, 0, 41)}${o("bone", 0, 0, 37)}${l("boned", 5, "M37 0C34-26 8-32-10-26C-32-16-30 14-12 22C6 28 22 14 18-2C14-14-4-16-8-4C-10 4 0 10 5 3")}`);
const track = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${p("bone", "M-10 32C-14 14-34 2-32-16C-24-22-14-8-9 2C-10-16-10-32 0-44C10-32 10-16 9 2C14-8 24-22 32-16C34 2 14 14 10 32C6 40-6 40-10 32Z")}`);
const thigh = (x, y, t) => g(`translate(${x} ${y}) rotate(${t})`, `${l("bone", 15, "M-34 0H34")}${o("bone", -40, -8, 11)}${o("bone", -40, 8, 11)}${o("bone", 40, -8, 11)}${o("bone", 40, 8, 11)}`);
const skull = (x, y) => g(`translate(${x} ${y})`, `${p("bone", "M-44-14C-34-36 0-34 14-20L50-2C58 4 56 16 46 17L6 18C-2 28-26 30-36 18C-46 8-48-4-44-14Z")}${o("boned", -8, -8, 7)}${l("boned", 3.5, "M12 17L46 8M22 14v8M31 11v8M40 9v8")}`);
const ROCK = k("w-rock", `${all("sky")}${p("grass", `M-1500 196${wave(196)}V1700H-1500Z`)}${layer("rock1", 212)}${layer("rock2", 338)}${layer("rock3", 464)}${l("rockd", 5, `M-1500 338${wave(338)}M-1500 464${wave(464)}`, ' opacity=".55"')}
${k("w-r1", `${bug(440, 546, -16)}${bug(610, 552, 4)}${bug(780, 548, 20)}${l("bone", 9, "M902 240V570M880 544L902 574L924 544")}`)}${k("w-r2", `${coil(440, 402)}${track(610, 402, 12)}${track(772, 402, 28)}${skull(480, 278)}${thigh(720, 276, -14)}`)}${k("w-r3", `${alive("leaf", 450, 122, 1.2)}${alive("horse", 630, 122, 1.2)}${alive("lizard", 810, 122, 1.2)}`)}`);

/* ---------- The tree of life ---------- */
const TIPS = [["hawk", 360], ["lizard", 450], ["person", 540], ["ape", 630], ["horse", 720], ["leaf", 810], ["bac", 900]];
const limb = (x, y, a, b) => `M${x} ${y}C${x} ${r1((y + b) / 2)} ${a} ${r1((y + b) / 2)} ${a} ${b}`;
const TREE = k("w-tree", `${all("wash")}${k("w-t1", l("stick", 15, [[740, 700, 740, 530], [740, 530, 900, 150], [740, 530, 650, 462], [650, 462, 810, 150], [650, 462, 520, 386], [520, 386, 405, 258], [405, 258, 360, 150], [405, 258, 450, 150], [520, 386, 640, 312], [640, 312, 720, 150], [640, 312, 585, 238], [585, 238, 540, 150], [585, 238, 630, 150]].map((a) => limb(...a)).join("")))}
${k("w-t2", TIPS.map(([n, x]) => alive(n, x, 130)).join(""))}${k("w-t3", `<circle cx="740" cy="530" r="25" fill="${v("beak")}" stroke="${v("ink")}" stroke-width="6"/>`)}`);

/* ---------- The names, where there is room ---------- */
/* On the sand, which is pale by night too, the line to a name is always dark. */
const plate = (x, y, w, t, d = "", tx = 0, ty = 0, c = "ink0") => `${rect("paper", x, y, w, 42, 21, ' opacity=".92"')}${d ? `${l(c, 3, d, ' opacity=".6"')}${o(c, tx, ty, 6)}` : ""}${say(x + 24, y + 30, t)}`;
const NAMES = k("w-names", `${k("w-ng", `${k("w-n1", plate(60, 300, 204, "Dark ground"))}${k("w-n2", plate(1010, 300, 180, "White sand"))}`)}${k("w-nn", k("w-n3", plate(976, 250, 194, "A paler one", "M976 271L632 334", 630, 334)))}
${k("w-nr", `${k("w-n9", plate(60, 80, 160, "Parents", "M220 101H336", 336, 101))}${k("w-n10", plate(60, 255, 204, "Their young", "M264 276H336", 336, 276))}${k("w-n4", plate(60, 243, 130, "Early", "M190 264H306", 306, 264))}${k("w-n5", plate(1004, 243, 190, "Much later", "M1004 264H954", 954, 264))}`)}${k("w-nk", `${k("w-n6", plate(976, 520, 130, "Older"))}${k("w-n7", plate(976, 250, 160, "Younger"))}`)}${k("w-nt", k("w-n8", plate(930, 509, 270, "Common ancestor", "M930 530H768", 768, 530, "ink")))}`);

export const svg = `<svg class="w-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${TREE}${ROCK}${GENS}${HUNT}${NEST}${GROUND}${DUNES}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".w-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { ground: ":is(.w-ground,.w-ng)", nest: ":is(.w-nest,.w-nn)", hunt: ".w-hunt", rows: ":is(.w-rows,.w-nr)", rock: ":is(.w-rock,.w-nk)", tree: ":is(.w-tree,.w-nt)" };
export const css = `${S}{${vars(LIGHT)};--w-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--w-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.w-ground,.w-nest,.w-hunt,.w-rows,.w-rock,.w-tree,.w-plants,.w-lb,.w-lp,.w-h1,.w-h2,.w-hawk,.w-g1,.w-g2,.w-g3,.w-g4,.w-g5,.w-g6,.w-o1,.w-o2,.w-r1,.w-r2,.w-r3,.w-t1,.w-t2,.w-t3,.w-n1,.w-n2,.w-n3,.w-n4,.w-n5,.w-n6,.w-n7,.w-n8,.w-n9,.w-n10,.w-ng,.w-nn,.w-nr,.w-nk,.w-nt){opacity:0}
${on("view", Object.keys(VIEW), ".w-dunes", "opacity:0")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
.w-dune{transform:translateY(330px)}${on("dune", [1, 2], ".w-dune", "transform:none")}${on("dune", [2], ".w-plants", "opacity:1")}
.w-lb{transform:translateX(-90px)}.w-lp{transform:translateX(90px)}${on("liz", [1, 2], ":is(.w-lb,.w-n1)", "opacity:1;transform:none")}${on("liz", [2], ":is(.w-lp,.w-n2)", "opacity:1;transform:none")}
:is(.w-h1,.w-h2){transform:translateY(40px)}${on("nest", [1, 2], ".w-h1", "opacity:1;transform:none")}${on("nest", [2], ":is(.w-h2,.w-n3)", "opacity:1;transform:none")}${on("nest", [1], ".w-eggs", "opacity:0")}${on("nest", [2], ":is(.w-eggs,.w-e2)", "opacity:0")}
.w-hawk{transform:translate(-760px,-420px)}${on("hawk", [1], ".w-hawk", "opacity:1;transform:none")}${on("hawk", [2], ".w-hawk", "transform:translate(820px,440px)")}
${[1, 2, 3, 4, 5, 6].map((n) => on("gen", [1, 2, 3, 4, 5, 6].slice(n - 1), n === 4 ? ":is(.w-g4,.w-n4)" : n === 5 ? ":is(.w-g5,.w-n5)" : `.w-g${n}`, "opacity:1")).join("")}.w-early{transform-origin:472px 264px;transform:translate(158px,51px) scale(1.9)}${on("gen", [4, 5, 6], ".w-early", "transform:none")}${on("gen", [1, 2, 3], ".w-n9", "opacity:1")}${on("gen", [2, 3], ".w-n10", "opacity:1")}
${on("one", [1], ".w-o1", "opacity:1")}${on("one", [2], ".w-o2", "opacity:1")}
${on("rock", [1, 2, 3], ":is(.w-r1,.w-n6)", "opacity:1")}${on("rock", [2, 3], ":is(.w-r2,.w-n7)", "opacity:1")}.w-r3{transform:translateY(-30px)}${on("rock", [3], ".w-r3", "opacity:1;transform:none")}
.w-t1{transform:translateY(60px)}${on("tree", [1, 2, 3], ".w-t1", "opacity:1;transform:none")}.w-t2{transform:translateY(-20px)}${on("tree", [2, 3], ".w-t2", "opacity:1;transform:none")}${on("tree", [3], ":is(.w-t3,.w-n8)", "opacity:1")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .w-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "evolution", title: "Evolution", after: "", ages: "Age 14 and up", grain: "line",
  about: "How a population changes over many generations, as the lizards of White Sands did.",
  start: { set: { view: "dunes", dune: 0, liz: 0, nest: 0, hawk: 0, gen: 0, one: 0, rock: 0, tree: 0 }, look: "Dark, stony ground under a wide sky, with blue mountains far behind it." },
  pages: [
    { lines: ["White Sands, in New Mexico, is a field of white dunes about 7,000 years old."], beats: [
      b(0, 10, { dune: 1 }, "White dunes rise over the dark ground.", "", "turn"),
      b(0, 14, { dune: 2 }, "Wind draws ripples in the sand, and a few plants with tall stalks stand on it.", "White dunes with ripples in the sand lie before blue mountains. A few plants with tall stalks stand on them.", "pop", 2)] },
    { lines: ["Lizards on the dark ground around it are brown, and those on the sand are pale."], beats: [
      b(0, 4, { view: "ground" }, "Seen from above, dark ground lies on the left, and white sand on the right.", "", "turn"),
      b(0, 8, { liz: 1 }, "A brown lizard lies on the dark ground. Its color is near that of the ground.", "", "pop", 1),
      b(0, 15, { liz: 2 }, "A pale lizard lies on the white sand. Its color is near that of the sand.", "Two lizards from above: a dark brown one on dark ground at the left, and a pale one on white sand at the right. Each is near the color of its ground.", "pop", 4)] },
    { lines: ["Mutations come by chance, and it seems that some made a few lizards paler."], beats: [
      b(0, 0, { view: "nest" }, "Two brown lizards lie on the sand. Below them is a nest with their five eggs. It is drawn open to show the eggs, and the parents are drawn near only to show the family. They are not guarding it.", "", "turn"),
      b(0, 3, { nest: 1 }, "Four eggs open. The four young are brown, as their parents are.", "", "pop", 1),
      b(0, 13, { nest: 2 }, "The egg in the middle opens. This young lizard is paler than the rest, though its parents are brown.", "Two brown lizards, and below them their five young, just out of their eggs. Four are brown, and the one in the middle is paler.", "bright")] },
    { lines: ["Pale lizards are harder to see on white sand, which most likely helped them to live."], beats: [
      b(0, 1, { view: "hunt" }, "Many lizards lie on the white sand. The dark brown ones stand out, and the pale ones do not.", "", "turn"),
      b(0, 5, { hawk: 1 }, "The shadow of a hawk passes between them. One wing tip falls on a pale lizard, and the other on a brown one.", "", "low"),
      b(0, 15, { hawk: 2 }, "The shadow is gone. In one trial with painted lizards, color made no clear difference to how many lived. The researchers planned to test it again.", "Lizards lie on white sand, some dark brown and some pale. The dark ones are easy to see, and the pale ones are hard to see.", "pop", 3)] },
    { lines: ["Pale parents tend to have pale young, so more pale lizards hatched: this is natural selection."], beats: [
      b(0, 1, { view: "rows", gen: 1 }, "Seven lizards lie in a row. One is pale, and six are dark brown. The numbers in these rows are made up, to show the idea.", "", "turn"),
      b(0, 6, { gen: 2 }, "Under them is a row of their young. Two are pale. The brown ones have young too.", "", "pop", 1),
      b(0, 11, { gen: 3 }, "In the next row three are pale.", "Three rows of seven lizards, each row the young of the one above. One is pale in the first row, two in the second, and three in the third. The rest are dark brown. The numbers are made up, to show the idea.", "pop", 3)] },
    { lines: ["Over thousands of generations the pale color spread, and such a change is called evolution."], beats: [
      b(0, 3, { gen: 4 }, "The three rows draw back to the left. A line and three dots stand for all the rows left out.", "", "low"),
      b(0, 7, { gen: 5 }, "At the right are three rows of a much later time. They have more pale lizards than brown ones.", "", "pop", 4),
      b(0, 14, { gen: 6 }, "The line becomes an arrow, from the early rows to the late ones.", "Three early rows of lizards at the left and three late ones at the right, with an arrow under them. In the first row one of seven is pale, and in the last row six of seven are. The numbers are made up, to show the idea.", "bright")] },
    { lines: ["No lizard changed its own color to suit the sand: the population changed, not the lizard."], beats: [
      b(0, 5, { one: 1 }, "A ring is drawn round one brown lizard in the first row. It is still brown.", "", "pop", 1),
      b(0, 11, { one: 2 }, "Now a ring goes round the whole first row, and another round the whole last row. The rows differ, and no lizard in them has turned pale.", "Early rows of lizards at the left and late ones at the right. A ring is round the first row, where one of seven is pale, and another round the last, where six of seven are.", "bright")] },
    { lines: ["Deeper layers of rock are mostly older, and their fossils less like the life of today."], beats: [
      b(0, 1, { view: "rock" }, "The ground is cut open. Under the grass lie three layers of rock, one below another.", "", "turn"),
      b(0, 6, { rock: 1 }, "An arrow points down. In the deepest layer are three trilobites, sea animals with a hard outer skeleton in many parts. None live today.", "", "low"),
      b(0, 9, { rock: 2 }, "In the middle layer are a coiled shell from the sea and two footprints with three toes, left by dinosaurs. In the top layer are a skull and a long bone. The fossils come from many places and are drawn together here.", "", "pop", 2),
      b(0, 15, { rock: 3 }, "Above the ground, in round windows, are three living things of today: a leaf, a horse, and a lizard.", "Three layers of rock under grass. The deepest holds three trilobites, the middle one a coiled shell and three-toed footprints of dinosaurs, and the top one a skull and a bone. Above the ground are a leaf, a horse, and a lizard of today.", "bright")] },
    { lines: ["Life branches like a tree, and strong evidence points to a common ancestor of it all."], beats: [
      b(0, 1, { view: "tree", tree: 1 }, "One stem rises and divides, again and again, into seven branches.", "", "turn"),
      b(0, 4, { tree: 2 }, "At the tips, all at one height, are a hawk, a lizard, a person, a chimpanzee, a horse, a leaf, and a bacterium. The person and the chimpanzee share a fork, and neither comes from the other.", "", "pop", 3),
      b(0, 12, { tree: 3 }, "The lowest fork is marked. Every branch leads back to it.", "A tree with seven branches, each with something that lives today at its tip, all at one height: a hawk, a lizard, a person, a chimpanzee, a horse, a leaf, and a bacterium. The lowest fork, where all the branches meet, is marked.", "bright")] },
  ],
  cover: { view: "ground", dune: 0, liz: 2, nest: 0, hawk: 0, gen: 0, one: 0, rock: 0, tree: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
