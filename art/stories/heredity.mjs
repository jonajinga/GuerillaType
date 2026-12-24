/* Heredity: the fifth unit of Biology (plans/stories-and-courses.md, C2), for age 14 and up. Two rods
   with a gene on each, Mendel's garden, his two lines of peas and what came of them, and a row of people.

   The root carries the state (art/stories/README.md):

     data-view    garden, pair, pods, square, people
     data-man     0, 1        Mendel among his peas
     data-grow    0, 1        the peas up their sticks
     data-pair    0 to 4      two rods: apart, side by side, one gene striped, both named
     data-pods    0 to 2      the pod with yellow peas, and the pod with green
     data-young   0 to 3      the young pea: waited for, with an allele from each, yellow
     data-lit     no, plain, even, striped, green     the ring round an allele, or the two level lines
     data-box     is the frame's (story/shape.js), and so the square is data-four
     data-four    0 to 3      the square: the alleles at its sides, three yellow peas, the green one
     data-bean    0, 1        eight of the new peas
     data-folk    0 to 3      the people: many genes, their heights, their food
     data-names   off         the check takes the names away

   The two alleles are told apart by more than color: the yellow one is plain and the green one striped,
   and they are always of one size. A pea's color is its own, and every pod is the same straw color. From
   the pods on, every rod is gray, since blue and orange stood for the parents of the pairs before. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--h-${n})`;
const LIGHT = { paper: "#F4F1E6", ring: "#E6E0CE", ink: "#26304E", sky: "#BFE3EC", sky2: "#E3F1E6", sun: "#FFD04D", hill: "#B9D69A", grass: "#9CC873", grassd: "#7FB058", soil: "#B98A5E", soild: "#9C6F47", stone: "#E9DCC3", stoned: "#CDB893", roof: "#C8684B", roofd: "#A64E36", win: "#7A6A5C", stick: "#A87B4B", leaf: "#6DB24A", leafd: "#3F7F35", leafl: "#A6D67C", petal: "#FFFFFF", petald: "#E7D9EE", straw: "#E8CF94", strawd: "#C5A15B", strawl: "#F6E7BE", yel: "#F4C430", yeld: "#C9921B", yell: "#FFE58A", gre: "#5DAA47", gred: "#38772F", grel: "#A9DB8E", rod1: "#4A72BE", rod1d: "#2C4F96", rod2: "#EE8A48", rod2d: "#C2560F", rod: "#A9B2C6", rodd: "#5C6883", habit: "#3A3548", habitd: "#27233A", skin1: "#F2C9A5", skin2: "#C98B5E", skin3: "#8A5638", skin4: "#E3AE82", hair1: "#4A3226", hair2: "#1F1A22", hair3: "#C9843A", hair4: "#B9B2AC", red: "#D2402E", blue: "#4A7FB8", teal: "#3A8C99", plum: "#8A6BBE", gold: "#E9A33B", navy: "#34406A", steel: "#5C6883", room: "#F7E6C4", floor: "#DDBB87", floord: "#C49C64", white: "#FFFFFF", crust: "#C98A4B", crumb: "#F6DDAE" };
const DARK = { paper: "#1C2540", ring: "#26314F", ink: "#EDEFF7", sky: "#2C4A75", sky2: "#45658C", sun: "#F6D67A", hill: "#41684F", grass: "#3F7050", grassd: "#335F46", soil: "#5B4334", soild: "#483427", stone: "#8D8576", stoned: "#6E675B", roof: "#9A4E3A", roofd: "#7A3B2B", win: "#F3D27A", stick: "#8F6A45", leaf: "#5FA046", leafd: "#2F6A35", leafl: "#8CC569", petal: "#F1EEF8", petald: "#C9BCDC", straw: "#C9AC6E", strawd: "#8F7340", strawl: "#E3CC95", yel: "#F2C53C", yeld: "#9A6E12", yell: "#FFE69A", gre: "#6DBB55", gred: "#2F6A35", grel: "#B6E39C", rod1: "#7FB4E6", rod1d: "#BDE2FF", rod2: "#F0935A", rod2d: "#FFC79E", rod: "#7785A3", rodd: "#B4BED4", habit: "#4B4560", habitd: "#38334A", skin1: "#E3B993", skin2: "#B97E54", skin3: "#855338", skin4: "#D29F76", hair1: "#3A2A22", hair2: "#15131A", hair3: "#B27431", hair4: "#A8A29D", red: "#C94434", blue: "#5A8AC4", teal: "#4FA0AB", plum: "#9C82CF", gold: "#DD9C3C", navy: "#5566A0", steel: "#8C98B5", room: "#33304A", floor: "#6B5140", floord: "#54402F", white: "#F4F6FB", crust: "#A8703A", crumb: "#D9BC88" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--h-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");

/* ---------- Alleles, peas, and pods ---------- */
/* A gene on its rod: w wide, plain or striped. */
const gene = (kind, w, h) => (kind === "y" ? `${rect("yeld", -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 5)}${rect("yel", -w / 2, -h / 2, w, h, 3)}` : `${rect("gred", -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 5)}${rect("grel", -w / 2, -h / 2, w, h, 3)}${[0, 1, 2].map((i) => rect("gred", -w / 2, -h / 2 + h * (0.1 + i * 0.32), w, r1(h * 0.16))).join("")}`);
/* One rod, from the first parent (side 1) or the second. */
/* What a sentence points at has a ring round it, in the ink of the page: no pea has that color. */
const markring = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${v("ink")}" stroke-width="6"/>`;
const rod = (kind, s = 1) => `${rect("rodd", -9 * s, -44 * s, 18 * s, 88 * s, 9 * s)}${rect("rod", -6.5 * s, -41.5 * s, 13 * s, 83 * s, 6.5 * s)}${g(`translate(0 ${-10 * s})`, gene(kind, 18 * s, 24 * s))}`;
/* A chromosome as in unit 3, with its narrow waist. */
const LONG = "M-36-168A36 36 0 0 1 36-168V46C36 62 21 66 21 78S36 94 36 110V168A36 36 0 0 1-36 168V110C-36 94-21 90-21 78S-36 62-36 46Z";
const chromosome = (side) => `<path d="${LONG}" fill="${v(`rod${side}`)}" stroke="${v(`rod${side}d`)}" stroke-width="11"/>`;
const two = (a, b, s = 1, c = "") => `${k(`${c}a`, g(`translate(${-17 * s} 0)`, rod(a, s)))}${k(`${c}b`, g(`translate(${17 * s} 0)`, rod(b, s)))}`;
const pea = (c, x, y, r) => `${o(`${c}d`, x, y, r)}${o(c, x, y, r - 3.5)}${el(`${c}l`, r1(x - r * 0.32), r1(y - r * 0.36), r1(r * 0.26), r1(r * 0.17), ` opacity=".85" transform="rotate(-32 ${r1(x - r * 0.32)} ${r1(y - r * 0.36)})"`)}`;
/* An open pod with its peas in a row. */
const pod = (cs, r = 24) => {
  const w = cs.length * r * 1.9 + r * 1.6, h = r * 2.05;
  return `${p("strawd", `M${r1(-w / 2 - 24)} 4C${r1(-w / 3)} ${r1(-h - 10)} ${r1(w / 3)} ${r1(-h - 10)} ${r1(w / 2 + 22)}-10C${r1(w / 3)} ${r1(h + 12)} ${r1(-w / 3)} ${r1(h + 12)} ${r1(-w / 2 - 24)} 4Z`)}${p("strawl", `M${r1(-w / 2 - 6)} 1C${r1(-w / 3)} ${r1(-h + 2)} ${r1(w / 3)} ${r1(-h + 2)} ${r1(w / 2 + 4)}-7C${r1(w / 3)} ${r1(h - 2)} ${r1(-w / 3)} ${r1(h - 2)} ${r1(-w / 2 - 6)} 1Z`)}${cs.map((c, i) => pea(c, (i - (cs.length - 1) / 2) * r * 1.9, 0, r)).join("")}${p("straw", `M${r1(-w / 2 - 24)} 4C${r1(-w / 3)} ${r1(h + 12)} ${r1(w / 3)} ${r1(h + 12)} ${r1(w / 2 + 22)}-10C${r1(w / 3)} ${r1(h - 14)} ${r1(-w / 3)} ${r1(h - 14)} ${r1(-w / 2 - 24)} 4Z`)}${l("strawd", 6, `M${r1(w / 2 + 20)}-10q16-6 24-20`)}`;
};
const disk = (x, y, r, s, c = "") => g(`translate(${x} ${y})`, `${o("strawd", 0, 0, r + 5)}${o("paper", 0, 0, r)}${s}`, c);

/* ---------- Mendel's garden ---------- */
const window_ = (x, y) => p("win", `M${x} ${y}v-34a13 13 0 0 1 26 0v34Z`);
const blossom = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${el("petald", 0, 3, 13, 10)}${p("petal", "M0 6C-22 4-20-18-4-16C0-24 16-20 14-6C20 2 10 10 0 6Z")}${el("petald", -1, 0, 5, 4)}`);
const vine = (x, y, h, i) => `${l("stick", 7, `M${x} ${y}V${y - h - 14}`)}${k("h-vine", g(`translate(${x} ${y})`, k("h-up", `${l("leafd", 6, `M0 0C-16 ${-h * 0.25} 16 ${-h * 0.45} -4 ${-h * 0.7}S6 ${-h * 0.95} 2 ${-h}`)}${Array.from({ length: 6 }, (_, j) => { const yy = -h * (0.14 + j * 0.15), s = (j + i) % 2 ? 1 : -1; return `${el(j % 3 ? "leaf" : "leafd", s * 21, r1(yy), 20, 11, ` transform="rotate(${s * -22} ${s * 21} ${r1(yy)})"`)}${el("leaf", s * -13, r1(yy - 9), 14, 9, ` transform="rotate(${s * 24} ${s * -13} ${r1(yy - 9)})"`)}`; }).join("")}${blossom(-14, r1(-h * 0.62), 0.9)}${blossom(16, r1(-h * 0.88), 0.9)}${l("leaf", 9, `M14 ${r1(-h * 0.36)}q14 10 10 30`)}`)))}`;
const MAN = k("h-man", g("translate(668 500)", `${p("habitd", "M-62 74C-66-20-60-120-34-150H34C60-120 66-20 62 74Z")}${p("habit", "M-52 74C-56-20-50-118-28-146H30C50-118 54-20 50 74Z")}${p("habitd", "M-6-146H10L16 74H-10Z", ' opacity=".55"')}
${p("habit", "M-36-126C-66-104-84-64-96-30L-70-16C-58-44-44-66-26-80Z")}${o("skin1", -86, -20, 13)}${l("leafd", 4, "M-90-22C-100-40-102-52-100-66")}${blossom(-101, -72, 1.15)}${p("habit", "M36-126C62-104 70-64 66-26L40-22C42-52 36-74 24-88Z")}${o("skin1", 54, -18, 12)}
${rect("skin1", -11, -166, 22, 26, 8)}${el("skin1", 0, -190, 33, 37)}${p("hair1", "M-34-192C-38-232-14-236 2-234C24-236 40-222 34-190C30-206 22-214 0-214S-30-206-34-192Z")}${p("hair1", "M-34-196q-4 12 2 22l5-18ZM34-196q4 12-2 22l-5-18Z")}
<circle cx="-12" cy="-190" r="9.5" fill="none" stroke="${v("habitd")}" stroke-width="3"/><circle cx="14" cy="-190" r="9.5" fill="none" stroke="${v("habitd")}" stroke-width="3"/>${l("habitd", 3, "M-2-191h6")}${o("habitd", -13, -189, 3)}${o("habitd", 13, -189, 3)}${l("habitd", 3, "M-8-172q9 7 17 0")}${o("roof", -21, -178, 5, ' opacity=".35"')}${o("roof", 23, -178, 5, ' opacity=".35"')}`));
const GARDEN = k("h-garden", `${all("sky")}${p("sky2", "M-1500 250Q0 190 700 240T2700 230V1700H-1500Z")}${o("sun", 860, 92, 44)}${p("hill", "M-1500 330Q-200 260 500 300T1700 280T2700 310V1700H-1500Z")}
${rect("stone", 150, 206, 620, 170)}${rect("stoned", 150, 360, 620, 16)}${p("roof", "M134 212L186 132H734L786 212Z")}${p("roofd", "M134 212H786V222H134Z")}${rect("stone", 326, 78, 84, 140)}${p("roof", "M314 84L368 8L422 84Z")}${l("roofd", 5, "M368 8V-14M360-6H376")}${window_(355, 150)}${[196, 262, 446, 512, 578, 644, 710].map((x) => window_(x, 308)).join("")}
${rect("stoned", -1500, 356, 4200, 34)}${rect("stone", -1500, 350, 4200, 12)}${p("grass", "M-1500 388H2700V1700H-1500Z")}${p("grassd", "M-1500 392Q0 380 1300 396V404H-1500Z")}
${[[-40, 470, 0.8], [250, 470, 0.8]].map(() => "").join("")}${p("soil", "M-1500 436H2700V486H-1500Z")}${p("soild", "M-1500 474H2700V486H-1500Z")}${[40, 130, 220, 330, 420, 510, 800, 890, 990, 1090, 1190].map((x, i) => vine(x, 452, 118, i)).join("")}
${p("soil", "M-1500 560H2700V1700H-1500Z")}${p("soild", "M-1500 612H2700V1700H-1500Z")}${MAN}${[80, 190, 370, 470, 570, 780, 880, 1000, 1110, 1220].map((x, i) => vine(x, 590, 150, i + 1)).join("")}`);

/* ---------- The two rods, large ---------- */
const PAIR = k("h-pair", `${all("paper")}${o("ring", 630, 318, 304)}${o("paper", 630, 318, 290)}${k("h-p1", g("translate(548 306)", `${chromosome(1)}${g("translate(0 -52)", gene("y", 82, 84))}`))}${k("h-p2", g("translate(712 306)", `${chromosome(2)}${g("translate(0 -52)", gene("y", 82, 84))}${k("h-turn", g("translate(0 -52)", gene("g", 82, 84)))}`))}
${say(930, 614, "Not to scale", "end", 21)}${k("h-same", l("ink", 4, "M484 254H456M776 254H804M610 254H650", ' opacity=".55" stroke-dasharray="1 10"'))}`);

/* ---------- The two lines, and a young pea of both ---------- */
const PODS = k("h-pods", `${all("room")}${p("floor", "M-1500 392H2700V1700H-1500Z", ' opacity=".55"')}${say(930, 614, "Not to scale", "end", 21)}
${k("h-pod1", `${g("translate(470 128)", pod(["yel", "yel", "yel", "yel", "yel"], 21))}${disk(470, 262, 56, `${k("h-g1", markring(-39, -49, 78, 98, 20))}${two("y", "y")}`)}`)}
${k("h-pod2", `${g("translate(776 128)", pod(["gre", "gre", "gre", "gre", "gre"], 21))}${disk(790, 262, 56, `${k("h-g2", markring(-39, -49, 78, 98, 20))}${two("g", "g")}`)}`)}
${k("h-ways", l("ink", 5, "M506 316Q560 366 580 394M754 316Q700 366 680 394", ' opacity=".5" stroke-dasharray="1 12"'))}
${k("h-young", `${o("strawd", 630, 470, 83)}${o("paper", 630, 470, 78)}${k("h-gy", markring(582, 408, 50, 124, 20))}${k("h-gg", markring(628, 408, 50, 124, 20))}${k("h-even", l("ink", 5, "M592 407H668M592 533H668", ' stroke-dasharray="1 9"'))}<circle class="h-wait" cx="792" cy="470" r="50" fill="none" stroke="${v("ink")}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>${l("ink", 4, "M722 470h12", ' opacity=".5"')}${k("h-peay", pea("yel", 792, 470, 52))}${k("h-c1", g("translate(607 470)", rod("y", 1.25)))}${k("h-c2", g("translate(653 470)", rod("g", 1.25)))}`)}`);

/* ---------- The four ways two alleles can meet ---------- */
const BOX = [[540, 166, "y", "y"], [690, 166, "g", "y"], [540, 316, "y", "g"], [690, 316, "g", "g"]];
const SQUARE = k("h-square", `${all("room")}${p("floor", "M-1500 470H2700V1700H-1500Z", ' opacity=".55"')}${rect("strawd", 459, 85, 312, 312, 22)}${BOX.map(([x, y]) => rect("paper", x - 74, y - 74, 146, 146, 16)).join("")}
${say(930, 614, "Not to scale", "end", 21)}${k("h-sides", `${g("translate(540 43)", rod("y", 0.8))}${g("translate(690 43)", rod("g", 0.8))}${g("translate(420 166)", rod("y", 0.8))}${g("translate(420 316)", rod("g", 0.8))}`)}
${BOX.map(([x, y, a, b], i) => k(i < 3 ? "h-b3" : "h-b4", `${pea(a === "g" && b === "g" ? "gre" : "yel", x - 30, y, 34)}${g(`translate(${x + 36} ${y})`, two(a, b, 0.86))}`)).join("")}
${k("h-real", ["yel", "yel", "gre", "yel", "yel", "yel", "gre", "yel"].map((c, i) => `${el("strawd", 420 + i * 60, 548, 25, 6, ' opacity=".5"')}${pea(c, 420 + i * 60, 520, 27)}`).join(""))}`);

/* ---------- People of many heights ---------- */
const HAIR = {
  short: (c) => p(c, "M-29-2C-33-34-14-42 2-41C22-42 34-30 29-2C25-16 18-21 0-21S-25-16-29-2Z"),
  long: (c) => p(c, "M-31 30C-40-4-36-42 0-43C36-42 40-4 31 30L22 26C28 4 24-18 0-20C-24-18-28 4-22 26Z"),
  bun: (c) => `${o(c, 0, -47, 14)}${HAIR.short(c)}`,
  curl: (c) => `${[[-24, -14, 13], [-14, -30, 14], [4, -36, 15], [20, -26, 14], [27, -10, 12]].map((a) => o(c, ...a)).join("")}`,
  scarf: (c) => p(c, "M-35 32C-44-10-34-44 0-45C34-44 44-10 35 32C20 44-20 44-35 32ZM-22 2C-22 22-12 28 0 28S22 22 22 2S12-24 0-24S-22-20-22 2Z", ' fill-rule="evenodd"'),
};
const head = (skin, hair, how) => `${how === "long" ? "" : ""}${el(skin, 0, 0, 27, 30)}${HAIR[how](hair)}${o("ink0", -10, 3, 3.2)}${o("ink0", 10, 3, 3.2)}${`<path fill="none" stroke="${v("ink0")}" stroke-width="3" stroke-linecap="round" d="M-8 14q8 7 16 0"/>`}`;
/* `h` from the floor to the crown; the head keeps its size, so the height is in the body and the legs. */
const person = (x, h, skin, hair, how, top, low, skirt) => { const y = -h + 34, neck = y + 28, hip = r1(-h * 0.42), sh = neck + 8; return g(`translate(${x} 548)`, `${skirt ? `${rect(skin, -18, hip, 13, -hip - 6, 5)}${rect(skin, 5, hip, 13, -hip - 6, 5)}${p(low, `M-28 ${hip - 10}H28L38 ${r1(hip * 0.42)}H-38Z`)}` : `${rect(low, -24, hip - 8, 21, -hip + 4, 6)}${rect(low, 3, hip - 8, 21, -hip + 4, 6)}`}${el("hair2", -15, -3, 16, 7)}${el("hair2", 15, -3, 16, 7)}
${l(top, 17, `M-28 ${sh + 12}Q-42 ${r1((sh + hip) / 2)} -34 ${hip - 4}M28 ${sh + 12}Q42 ${r1((sh + hip) / 2)} 34 ${hip - 4}`)}${o(skin, -34, hip + 4, 9)}${o(skin, 34, hip + 4, 9)}${rect(skin, -9, neck - 8, 18, 20, 6)}${p(top, `M-34 ${sh + 18}Q-32 ${sh} -14 ${sh}H14Q32 ${sh} 34 ${sh + 18}L29 ${hip}H-29Z`)}${g(`translate(0 ${y})`, head(skin, hair, how))}`); };
const seated = (x) => g(`translate(${x} 548)`, `<circle cx="-6" cy="-52" r="47" fill="none" stroke="${v("steel")}" stroke-width="8"/>${o("steel", -6, -52, 8)}<circle cx="58" cy="-18" r="15" fill="none" stroke="${v("steel")}" stroke-width="6"/>${l("steel", 8, "M-44-142V-74H36L52-30")}${rect("navy", -34, -92, 66, 24, 10)}${rect("navy", 18, -90, 20, 66, 8)}${el("hair2", 36, -22, 17, 8)}${l("gold", 17, "M-28-146Q-36-116 0-102M24-146Q38-122 28-98")}${rect("skin3", -11, -172, 18, 20, 6)}${p("gold", "M-34-140Q-32-160-16-160H12Q30-160 30-140L28-84H-34Z")}${o("skin3", 4, -100, 9)}${o("skin3", 28, -96, 9)}${g("translate(-2 -194)", head("skin3", "hair2", "curl"))}`);
const FOLK = [[70, 300, "skin4", "hair4", "short", "teal", "steel"], [170, 262, "skin2", "hair2", "long", "red", "navy", 1], [270, 322, "skin3", "hair2", "short", "gold", "navy"], [366, 274, "skin1", "hair3", "long", "blue", "plum", 1], [458, 306, "skin2", "hair2", "short", "red", "steel"], [694, 246, "skin4", "plum", "scarf", "plum", "teal", 1], [788, 334, "skin1", "hair1", "short", "teal", "navy"], [882, 288, "skin3", "hair2", "bun", "red", "gold", 1], [984, 316, "skin2", "hair4", "curl", "blue", "steel"], [1082, 256, "skin1", "hair4", "bun", "gold", "plum", 1], [1184, 296, "skin4", "hair2", "short", "plum", "navy"]];
const GENES = Array.from({ length: 23 }, (_, i) => g(`translate(${54 + i * 52} 78)`, `${rect("rodd", -9, -44, 18, 88, 9)}${rect("rod", -6.5, -41.5, 13, 83, 6.5)}${rect(["red", "gold", "blue", "gre", "yel"][i % 5], -9, -24 + ((i * 17) % 40), 18, 13, 3)}`)).join("");
const PEOPLE = k("h-people", `${all("room")}${p("floor", "M-1500 520H2700V1700H-1500Z")}${p("floord", "M-1500 520H2700V530H-1500Z")}${k("h-many", GENES)}
${FOLK.map((a) => person(...a)).join("")}${seated(578)}${k("h-rule", `${l("ink", 4, `M${FOLK.map(([x, h]) => `${x} ${548 - h - 30}`).join("L")}`, ' opacity=".65" stroke-dasharray="1 11"')}${FOLK.map(([x, h]) => o("ink", x, 548 - h - 30, 6)).join("")}`)}
${k("h-meal", `${[-190, 118, 412, 936, 1230, 1540].map((x) => rect("roofd", x - 9, 484, 18, 118, 4)).join("")}${rect("roofd", -1500, 478, 4200, 20, 0)}${rect("roof", -1500, 464, 4200, 18, 0)}${[130, 410, 690, 970].map((x) => `${g(`translate(${x} 466)`, `${p("crust", "M-52 2C-60-26-34-38 0-38S60-26 52 2Z")}${l("crumb", 5, "M-26-26l-6 16M0-29l-4 17M26-27l-4 16")}`)}${g(`translate(${x + 104} 466)`, `${pea("gre", -18, -28, 11)}${pea("gre", 2, -34, 11)}${pea("gre", 20, -28, 11)}${p("blue", "M-42-24H42Q38 2 14 4H-14Q-38 2-42-24Z")}`)}${x === 410 ? "" : g(`translate(${x + 186} 466)`, `${rect("steel", -17, -54, 34, 58, 6, ' opacity=".45"')}${rect("white", -13, -40, 26, 40, 4)}`)}`).join("")}`)}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t, d = "", tx = 0, ty = 0) => `${rect("paper", x, y, w, 42, 21, ' opacity=".92"')}${d ? `${l("ink", 3, d, ' opacity=".6"')}${o("ink", tx, ty, 6)}` : ""}${say(x + 24, y + 30, t)}`;
const NAMES = k("h-names", `${k("h-np", `${k("h-n1", `${plate(60, 252, 224, "One parent's", "M284 274L490 300", 490, 300)}${plate(976, 252, 224, "The other's", "M976 274L770 300", 770, 300)}`)}${k("h-n2", `${plate(60, 170, 190, "One allele", "M250 192L502 240", 502, 240)}${plate(976, 170, 246, "Another allele", "M976 192L758 240", 758, 240)}`)}`)}
${k("h-no", `${k("h-n3", plate(60, 240, 230, "Yellow alleles", "M290 262H408", 408, 262))}${k("h-n4", plate(976, 240, 222, "Green alleles", "M976 262H852", 852, 262))}${k("h-n5", plate(976, 448, 190, "Young pea", "M976 470H850", 850, 470))}`)}
${k("h-ns", `${k("h-n6", plate(866, 314, 330, "Two green alleles", "M866 336L772 326", 772, 326))}${k("h-n7", plate(60, 498, 266, "Eight new peas", "M326 520H386", 386, 520))}`)}`);

export const svg = `<svg class="h-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${PEOPLE}${SQUARE}${PODS}${PAIR}${GARDEN}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".h-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { pair: ":is(.h-pair,.h-np)", pods: ":is(.h-pods,.h-no)", square: ":is(.h-square,.h-ns)", people: ".h-people" };
export const css = `${S}{${vars(LIGHT)};--h-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--h-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class],${S} .h-wait{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.h-pair,.h-pods,.h-square,.h-people,.h-man,.h-turn,.h-same,.h-pod1,.h-pod2,.h-ways,.h-young,.h-g1,.h-g2,.h-gy,.h-gg,.h-even,.h-peay,.h-c1,.h-c2,.h-sides,.h-b3,.h-b4,.h-real,.h-many,.h-rule,.h-meal,.h-n1,.h-n2,.h-n3,.h-n4,.h-n5,.h-n6,.h-n7,.h-np,.h-no,.h-ns){opacity:0}
.h-garden{transform-origin:560px 420px}${on("view", Object.keys(VIEW), ".h-garden", "opacity:0;transform:scale(1.7)")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
.h-man{transform:translateX(60px)}${on("man", [1], ".h-man", "opacity:1;transform:none")}.h-up{transform:scale(.5)}${on("grow", [1], ".h-up", "transform:none")}
.h-p1{transform:translateX(-420px)}.h-p2{transform:translateX(420px)}${on("pair", [1, 2, 3, 4], ":is(.h-p1,.h-p2)", "transform:none")}${on("pair", [2], ".h-n1", "opacity:1")}${on("pair", [2, 3, 4], ".h-same", "opacity:1")}${on("pair", [3, 4], ".h-turn", "opacity:1")}${on("pair", [4], ".h-n2", "opacity:1")}
.h-pod1{transform:translateX(-60px)}.h-pod2{transform:translateX(60px)}${on("pods", [1, 2], ":is(.h-pod1,.h-n3)", "opacity:1;transform:none")}${on("pods", [2], ":is(.h-pod2,.h-n4)", "opacity:1;transform:none")}
${on("young", [1, 2, 3], ":is(.h-young,.h-ways)", "opacity:1")}.h-c1{transform:translate(-137px,-208px) scale(.8)}.h-c2{transform:translate(137px,-208px) scale(.8)}:is(.h-c1,.h-c2){transform-origin:630px 470px}${on("young", [2, 3], ":is(.h-c1,.h-c2)", "opacity:1;transform:none")}.h-peay{transform:scale(.4);transform-origin:792px 470px}${on("young", [3], ":is(.h-peay,.h-n5)", "opacity:1;transform:none")}${on("young", [3], ".h-wait", "opacity:0")}
${on("lit", ["plain"], ".h-gy", "opacity:1")}${on("lit", ["even"], ".h-even", "opacity:1")}${on("lit", ["striped"], ".h-gg", "opacity:1")}${on("lit", ["green"], ".h-g2", "opacity:1")}
${on("four", [1, 2, 3], ".h-sides", "opacity:1")}:is(.h-b3,.h-b4){transform:translateY(-10px)}${on("four", [2, 3], ".h-b3", "opacity:1;transform:none")}${on("four", [3], ":is(.h-b4,.h-n6)", "opacity:1;transform:none")}.h-real{transform:translateY(60px)}${on("bean", [1], ":is(.h-real,.h-n7)", "opacity:1;transform:none")}
${on("folk", [1, 2, 3], ".h-many", "opacity:1")}${on("folk", [2, 3], ".h-rule", "opacity:1")}.h-meal{transform:translateY(80px)}${on("folk", [3], ".h-meal", "opacity:1;transform:none")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .h-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "heredity", title: "Heredity", after: "", ages: "Age 14 and up", grain: "line",
  about: "How traits pass from parents to their young, as Gregor Mendel found in his peas.",
  start: { set: { view: "garden", man: 0, grow: 0, pair: 0, pods: 0, young: 0, lit: "no", four: 0, bean: 0, folk: 0 }, look: "A garden beside a long stone house with a red roof and a small tower. Young pea plants with white flowers stand in two rows, each beside its stick." },
  pages: [
    { lines: ["People and peas alike have two copies of most genes, one from each parent."], beats: [
      b(0, 5, { view: "pair", pair: 1 }, "Two long rods stand side by side, a blue one and an orange one. They are two chromosomes. The yellow band marks one gene out of the many on each.", "", "turn"),
      b(0, 13, { pair: 2 }, "The blue rod, on the left, came from one parent, and the orange rod, on the right, from the other. The gene is at the same height on both.", "Two rods stand side by side, a blue one from one parent and an orange one from the other. Each has one copy of the same gene, a band at the same height.", "pop", 2)] },
    { lines: ["The copies can differ, and each version of a gene is called an allele."], beats: [
      b(0, 3, { pair: 3 }, "Here is another pair. On the orange rod the band is green, with stripes. On the blue rod it is yellow and plain.", "", "pop", 4),
      b(0, 13, { pair: 4 }, "The plain yellow band, on the left, is one allele, and the striped green band, on the right, is another.", "Two rods side by side. The blue one has a plain yellow band, and the orange one a striped green band. They are two alleles of one gene, and they are of one size.", "pop", 5)] },
    { lines: ["Gregor Mendel grew peas for eight years to see how traits are passed on."], beats: [
      b(0, 1, { view: "garden", man: 1 }, "Mendel stands in the garden in a monk's dark habit, with a white pea flower in his hand.", "", "turn"),
      b(0, 6, { grow: 1 }, "The peas climb to the tops of their sticks.", "Mendel, a man with glasses and a monk's dark habit, stands among tall pea plants. The long stone house is behind him.", "pop", 3)] },
    { lines: ["He crossed a line that always bore yellow peas with one that bore green."], beats: [
      b(0, 7, { view: "pods", pods: 1 }, "An open pod holds five yellow peas. A round window shows the alleles of a pea like them: two yellow ones, both plain. The rods are all gray from here on, since blue and orange stood for the parents of the pairs before.", "", "turn"),
      b(0, 13, { pods: 2 }, "A second pod, from another plant, holds five green peas. Their alleles, in the window at the right, are both green, with stripes.", "Two open pods of the same straw color. The one on the left holds yellow peas, which have two yellow alleles. The one on the right holds green peas, which have two green alleles.", "pop", 4)] },
    { lines: ["Yellow is dominant, so a young pea with one of each was yellow."], beats: [
      b(0, 6, { young: 1 }, "Below the pods is a place for a young pea, a dotted ring, with an empty window beside it.", "", "pop", 1),
      b(0, 10, { young: 2 }, "One yellow allele comes down from the left, and one green allele from the right.", "", "pop", 3),
      b(0, 12, { young: 3 }, "The young pea is yellow, as yellow as the peas on the left.", "Below the two pods is a young pea. It has one yellow allele and one green allele, and it is yellow.", "bright")] },
    { lines: ["Dominant means that one copy is enough to show, not that it is better."], beats: [
      b(0, 4, { lit: "plain" }, "In the young pea's window a ring is drawn round one allele alone, the plain yellow one.", "", "pop", 4),
      b(0, 13, { lit: "even" }, "The ring goes. Two level dotted lines, one above the rods and one below, show that the rods are alike. The alleles on them are of one size too, and neither has harmed the other.", "The young pea is yellow. In its window the yellow allele and the green allele stand side by side, alike in size.", "low")] },
    { lines: ["The green allele is recessive: it shows only where both copies are green."], beats: [
      b(0, 4, { lit: "striped" }, "The ring is drawn round the striped green allele in the young pea. It is there, though the pea is yellow.", "", "low"),
      b(0, 12, { lit: "green" }, "At the right one ring is drawn round two striped green alleles together, under the pod of green peas.", "The peas in the pod on the right have two green alleles, and they are green. The young pea has only one, and it is yellow.", "pop", 5)] },
    { lines: ["Plants grown from those yellow peas bore about one green pea in four."], beats: [
      b(0, 0, { view: "square", four: 1, lit: "no" }, "A square of four boxes is drawn. A yellow allele and a green one stand along its top, and the same two down its side.", "", "turn"),
      b(0, 6, { four: 2 }, "In three boxes a yellow allele meets another allele, and the pea there is yellow.", "", "pop", 3),
      b(0, 9, { four: 3 }, "In the last box, at the lower right, two striped green alleles meet, and the pea is green.", "", "pop", 5),
      b(0, 12, { bean: 1 }, "Under the square are eight of the new peas. Six are yellow and two are green, but another eight may have more green ones or fewer.", "A square shows the four ways in which the alleles can meet: three give a yellow pea, and one gives a green pea. Each new pea has the same chance, one in four, of being green. Under the square are eight of them, six yellow and two green.", "bright")] },
    { lines: ["Many human traits are less simple: many genes shape height, and so does food."], beats: [
      b(0, 2, { view: "people" }, "People stand or sit in a row, tall and short beside one another.", "", "turn"),
      b(0, 7, { folk: 1 }, "Above them is a long row of rods, and each has a gene marked at a place of its own.", "", "pop", 2),
      b(0, 9, { folk: 2 }, "A dotted line runs over the heads of the people who stand. They are of many heights, not only tall and short.", "", "pop", 4),
      b(0, 13, { folk: 3 }, "A table before them has bread, peas, and milk.", "People of many heights are in a row, one of them in a wheelchair. Above them are many genes, and before them is a table with bread, peas, and milk.", "bright")] },
  ],
  cover: { view: "square", man: 0, grow: 0, pair: 0, pods: 0, young: 0, lit: "no", four: 3, bean: 1, folk: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
