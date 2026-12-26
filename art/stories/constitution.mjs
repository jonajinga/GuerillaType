/* The Constitution and its amendments: unit 5 of How laws are made (plans/how-laws-are-made.md), with the people, the
   paper, and the wood of the units before it.

   One old book on a table. When it is changed no page is torn out: one more is sewn in at its back, with needle and
   thread. **The new pages are all alike,** of one size, one paper, and one stitch, the 13th no more than the 18th. What
   each says is told in words alone. The real Constitution is four sheets and no book, and a caption says so. Nobody is
   shown as given a right or refused one, and where slavery is told of there is a page and a line of it, and nothing else.
   An empty page at the end says that the book can be changed again, and not that it should be.

   The state, on the root:
     data-view    table, sheets, names, first, ribbons, leaf, ways, vote, meet, trip, fifty, side, ten, old, box, years     what is seen
     data-step    0, 1             the second part of a picture
     data-leaf    0, new, sewn, a13, a15, a18     the pages at the back of the book
     data-eve     0, 1             evening, with the book closed and thicker
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--co-${n})`;
const LIGHT = { cover: "#8E5A4A", coverd: "#5F382C", leafy: "#FBF3DD", hill: "#A9C08F", hilld: "#8AA673", far: "#BFD0B8", rope: "#8A6A48", grey: "#D9D3C4", dusk: "#F0C9A0", dusk2: "#C9A7B0", nightc: "#26344F", nightw: "#1B2740", board: "#7A8C80", sky: "#DCE8E6", ground: "#C9D3B4", leafl: "#BFCFBB", stone: "#E3D8C3", stoned: "#A99A80", wall: "#F1E6CF", walld: "#DCCBA8", floor: "#C99F6E", wood: "#A8754A", woodd: "#7C5232", woodl: "#C3915F", paper: "#FFFDF6", paperd: "#B9AE97", ink: "#8C8676", sea: "#A9CFD4", rock: "#8B8577", gold: "#E0A92E", goldd: "#9C6F10", leaf: "#7E9C78", leafd: "#59755A",
  c0: "#6F8F72", c1: "#C98A4B", c2: "#8A7AA0", c3: "#D8B65C", c4: "#5F7F86", c5: "#A97868", s0: "#F0CBA6", s1: "#C48E62", s2: "#8A5B3C", s3: "#5E3D2B", h0: "#3B2C25", h1: "#8A5A30", h2: "#CFC8BC", h3: "#D9AE62", old: "#F0E0B4", oldd: "#C2A96F" };
const DARK = { cover: "#6E4437", coverd: "#432720", leafy: "#DDD2B4", hill: "#566B49", hilld: "#445839", far: "#3C4F46", rope: "#A98A62", grey: "#8B8677", dusk: "#B98D66", dusk2: "#8B6F7C", nightc: "#1E2A41", nightw: "#141D31", board: "#566459", sky: "#22303A", ground: "#3B4A3C", leafl: "#2E3F40", stone: "#8F8674", stoned: "#5D5545", wall: "#B9AD95", walld: "#9A8C70", floor: "#85633F", wood: "#74502F", woodd: "#4E341E", woodl: "#8C6540", paper: "#F1ECDF", paperd: "#9C927D", ink: "#7C7667", sea: "#86AEB4", rock: "#6E695D", gold: "#D3A033", goldd: "#85600F", leaf: "#5E7A5B", leafd: "#41583F",
  c0: "#56725A", c1: "#A36D39", c2: "#6F6184", c3: "#B39547", c4: "#4B676D", c5: "#885F52", s0: "#D5B08D", s1: "#A97750", s2: "#744B31", s3: "#4C3123", h0: "#2B201B", h1: "#6E4725", h2: "#ABA499", h3: "#B58F4D", old: "#D8C796", oldd: "#A28C59" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--co-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const line = (s, w) => ` stroke="${v(s)}" stroke-width="${w}"`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="co-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* ---------- People, with no faces ---------- */
const CL = ["c0", "c3", "c2", "c1", "c4", "c5"], SK = ["s1", "s0", "s3", "s2"], HA = ["h0", "h1", "h2", "h3", "h0"];
const HAIR = [(c) => p(c, "M-9 0C-11-13 11-13 9 0C6-6-5-7-9 0Z"), (c) => p(c, "M-10 8C-13-14 13-14 10 8C10-2 6-6 0-6S-9-2-10 8Z"), (c) => o(c, 0, -11, 4) + p(c, "M-9-1C-10-12 10-12 9-1C5-6-5-6-9-1Z"), () => ""];
const BUST = (i, z = 1) => at(0, 0, z * (0.94 + ((i * 7) % 4) * 0.045), `${p(CL[i % 6], "M-17 52C-18 22-14 13-5 11H5C14 13 18 22 17 52Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const WHOLE = (i, z = 1) => at(0, 0, z, `${p("ink0", "M-9 60H-1V96H-10ZM1 60H9L10 96H1Z", ' opacity=".78"')}${p(CL[i % 6], "M-17 64C-18 22-14 13-5 11H5C14 13 18 22 17 64Z")}${p(SK[(i * 3 + 1) % 4], "M-4 6H4V13C2 16-2 16-4 13Z")}${o(SK[(i * 3 + 1) % 4], 0, 0, 9.4)}${HAIR[(i * 5 + 1) % 4](HA[(i * 2) % 5])}`);
const ARM = (i, d) => l(CL[i % 6], 7, d), SAY = (x, y, m = 1) => l("ink0", 2.4, `M${x} ${y}L${x + 7 * m} ${y - 5}M${x + 1 * m} ${y + 5}H${x + 10 * m}M${x} ${y + 10}L${x + 7 * m} ${y + 15}`);

const BENCH = (x, y, w) => `${rect("wood", x, y, w, 31, 3)}${rect("woodl", x - 3, y - 4, w + 6, 7, 3)}${l("woodd", 2, [...Array(Math.round(w / 38) - 1)].map((_, i) => `M${r1(x + 38 * (i + 1))} ${y + 6}V${y + 24}`).join(""), ' opacity=".5"')}`;
const TABLE = (x, y, w) => `${p("woodd", `M${x - w / 2 + 6} ${y + 10}H${x - w / 2 + 14}V470H${x - w / 2 + 6}ZM${x + w / 2 - 14} ${y + 10}H${x + w / 2 - 6}V470H${x + w / 2 - 14}Z`)}${p("woodl", `M${x - w / 2 + 12} ${y - 14}H${x + w / 2 - 12}L${x + w / 2} ${y + 8}H${x - w / 2}Z`)}${rect("wood", x - w / 2, y + 8, w, 9, 2)}`;
const ROW = (x0, y, n, dx, seed, stand = []) => [...Array(n)].map((_, i) => { const s = g(`translate(${r1(x0 + i * dx)} ${y})`, BUST(i + seed)); return stand.includes(i) ? k("up", s) : s; }).join("");
const HALL = (x) => `${rect("wall", x, 170, 300, 300)}${rect("walld", x, 170, 300, 16)}${[0, 1, 2, 3].map((i) => `${ps("sky", "walld", 5, `M${x + 34 + i * 66} 262V218C${x + 34 + i * 66} 198 ${x + 68 + i * 66} 198 ${x + 68 + i * 66} 218V262Z`)}`).join("")}${rect("floor", x, 440, 300, 30)}`;

const SHEETB = (seal) => `${rect("ink0", -96, -124, 200, 260, 4, ' opacity=".16"')}${rect("paper", -100, -130, 200, 260, 4, line("paperd", 3))}${l("ink", 9, "M-74-98H20", ' opacity=".6"')}${l("ink", 5, [...Array(9)].map((_, i) => `M-74 ${-66 + i * 20}H${i === 8 ? 10 : 74 - (i % 3) * 9}`).join(""), ' opacity=".6"')}${seal ? o("gold", 64, 98, 25, line("goldd", 4)) + o("gold", 64, 98, 16, line("goldd", 3)) : ""}`;
/* An arm held up, so that the votes can be counted in a still. */
const RAISED = (i) => `${l(CL[i % 6], 8, "M14 24L22-4")}${o(SK[(i * 3 + 1) % 4], 23, -9, 4.6)}`;
const SIX = (y, up, seed) => `${rect("walld", 318, y, 624, 262, 6, ' opacity=".55"')}${[...Array(6)].map((_, i) => at(384 + i * 98.4, y + (up[i] ? 95 : 131), 2.3, (up[i] ? RAISED(i * 5 + seed) : "") + BUST(i * 5 + seed))).join("")}${rect("wood", 318, y + 212, 624, 50, 4)}${rect("woodl", 312, y + 204, 636, 14, 5)}`;
const HAND = (x, i, h, c, e = 0) => `${l(e ? "ink0" : CL[i], 48 + e, `M${x} 760V${h + 92}`)}${l(e ? "ink0" : SK[c], 26 + e, `M${x} ${h + 72}V${h + 44}`)}${l(e ? "ink0" : SK[c], 12 + e, `M${x - 17} ${h + 30}L${x - 21} ${h - 8}M${x - 6} ${h + 24}L${x - 8} ${h - 24}M${x + 6} ${h + 24}L${x + 7} ${h - 23}M${x + 17} ${h + 30}L${x + 21} ${h - 10}M${x - 16} ${h + 48}L${x - 36} ${h + 22}`)}${rect(e ? "ink0" : SK[c], x - 23 - e / 2, h + 18 - e / 2, 46 + e, 44 + e, 15)}`;
const HOLD = (x, y, z, i) => at(x, y, z, BUST(i));
/* ---------- The book and its pages ---------- */
const PLAIN = (w, h, n, ink = "ink") => l(ink, 4, [...Array(n)].map((_, i) => `M${r1(-w / 2 + 16)} ${r1(-h / 2 + 34 + i * ((h - 60) / (n - 1)))}H${r1(w / 2 - 16 - ((i * 7) % 4) * 8)}`).join(""), ' opacity=".6"');
const LEAF = (x, y, n = "", z = 1, a = 0) => at(x, y, z, `${rect("ink0", -88, -122, 184, 252, 3, ' opacity=".14"')}${rect("leafy", -92, -126, 184, 252, 3, line("oldd", 3))}${n ? T(0, -72, 50, n) : ""}${n === "" ? PLAIN(184, 252, 10, "oldd") : l("oldd", 4, [0, 1, 2, 3, 4, 5].map((i) => `M-72 ${-34 + i * 24}H${70 - (i % 3) * 14}`).join(""))}`, a);
const NEEDLE = (x, y, a, z = 1) => at(x, y, z, `${l("ink0", 6, "M0 0L78 0")}${l("grey", 3, "M2 0L76 0")}${`<ellipse cx="70" cy="0" rx="5" ry="1.6" fill="${v("ink0")}"/>`}`, a);
const REEL = (x, y, z = 1) => at(x, y, z, `${rect("ink0", -24, 26, 58, 8, 2, ' opacity=".16"')}${rect("wood", -28, -34, 56, 12, 3, line("woodd", 2.6))}${rect("c4", -20, -22, 40, 44, 2, line("ink0", 2.4))}${l("paper", 1.8, "M-20-14L20-10M-20-4L20 0M-20 6L20 10M-20 16L20 20", ' opacity=".6"')}${rect("wood", -28, 22, 56, 12, 3, line("woodd", 2.6))}`);
/* The book, open flat: two halves of 230, seen from above. */
const OPENB = (left, right) => `${rect("ink0", -246, -164, 508, 344, 8, ' opacity=".18"')}${rect("cover", -254, -172, 508, 344, 8, line("coverd", 4))}${[3, 2, 1].map((i) => rect("old", -240 - i * 3, -156 + i, 240, 312, 3, line("oldd", 2))).join("")}${rect("old", -238, -158, 238, 314, 3, line("oldd", 3))}${left}${right}${l("coverd", 5, "M0-172V172")}`;
const WINDOW = `${rect("woodd", 420, 34, 420, 190, 6)}${rect("sky", 432, 46, 396, 166)}${p("far", "M432 212V160C520 130 640 172 828 140V212Z")}${o("gold", 748, 92, 22, ' opacity=".9"')}${k("eve", `${rect("nightw", 432, 46, 396, 166, 0, ' opacity=".94"')}${o("paper", 748, 92, 17)}${[[480, 80], [560, 120], [650, 74]].map(([x, y]) => o("paper", x, y, 2.6)).join("")}`)}${rect("woodd", 624, 46, 12, 166)}`;
const TABLET = k("table", `${FULL("wall")}${rect("walld", -1500, -900, 4200, 914)}${WINDOW}${rect("woodl", -1500, 300, 4200, 1500)}${rect("woodd", -1500, 294, 4200, 10)}${[350, 420, 500, 590].map((y) => l("wood", 4, `M-1500 ${y}H2700`, ' opacity=".4"')).join("")}
${k("day", `<g transform="translate(560 446) scale(.78 .62)">${OPENB(`${T(-120, -100, 30, "We the People", "oldd")}${g("translate(-120 30)", PLAIN(220, 230, 8, "oldd"))}`, `${rect("old", 0, -158, 238, 314, 3, line("oldd", 3))}${g("translate(120 0)", PLAIN(220, 300, 11, "oldd"))}`)}</g><g transform="translate(852 456) scale(.72 .58)">${LEAF(0, 0, " ", 1, 8)}</g>${NEEDLE(770, 566, -14)}${REEL(890, 356)}`)}
${k("night", `${rect("ink0", 420, 540, 330, 14, 3, ' opacity=".18"')}${p("coverd", "M416 442H744L760 458V544H400V458Z")}${rect("leafy", 414, 462, 338, 70, 2, line("oldd", 3))}${l("oldd", 2.4, [...Array(8)].map((_, i) => `M416 ${470 + i * 8}H750`).join(""))}${p("cover", "M436 380H728L758 450H402Z", line("coverd", 4))}${l("gold", 3, "M452 390H712L734 440H426Z")}${rect("cover", 398, 530, 364, 14, 4, line("coverd", 3))}<g transform="translate(858 494) scale(.62 .5)">${at(0, 0, 1, `${rect("ink0", -88, -122, 184, 252, 3, ' opacity=".14"')}${rect("leafy", -92, -126, 184, 252, 3, line("oldd", 3))}`, 8)}</g>${REEL(842, 370)}${NEEDLE(862, 338, -62, 0.8)}`)}`);
/* ---------- The old sheets ---------- */
const DESKTOP = `${FULL("woodl")}${[-60, 60, 190, 330, 460, 590].map((y, i) => l("wood", 4, `M-1500 ${y}C-400 ${y + 14 - i * 5} 500 ${y - 12 + i * 4} 2700 ${y + 6}`, ' opacity=".45"')).join("")}`;
const OLDP = (z, w = 180) => at(0, 0, z, `${rect("ink0", -w / 2 + 5, -124, w, 260, 3, ' opacity=".14"')}${ps("old", "oldd", 4, `M${-w / 2} -128C${-w / 4} -134 ${w / 4} -122 ${w / 2} -128C${w / 2 + 5}-40 ${w / 2 - 5} 40 ${w / 2} 130C${w / 4} 136 ${-w / 4} 124 ${-w / 2} 130C${-w / 2 - 5} 40 ${-w / 2 + 5}-40 ${-w / 2}-128Z`)}${l("oldd", 8, `M${-w / 2 + 18}-104H${w * 0.1}`)}${l("oldd", 4, [...Array(11)].map((_, i) => `M${-w / 2 + 18} ${-80 + i * 18}H${w / 2 - 18 - ((i * 7) % 4) * 9}`).join(""))}`);
const SHEETS4 = k("sheets", `${DESKTOP}${[0, 1, 2, 3].map((i) => g(`translate(${396 + i * 156} 316)`, OLDP(0.98, 144))).join("")}`);
const QUILL = (x, y, z = 1) => at(x, y, z, `${ps("paper", "ink0", 3, "M0 0C10-70 50-130 104-170C112-120 90-50 24-10Z")}${l("ink0", 3, "M0 0C30-50 60-100 100-160M-14 22L2-2")}`);
const BIGOLD = (s) => `${DESKTOP}${rect("ink0", 366, 34, 544, 584, 4, ' opacity=".14"')}${ps("old", "oldd", 5, "M358 26C480 18 780 36 900 26C908 200 894 420 902 606C780 614 480 598 358 606C350 420 366 200 358 26Z")}${s}`;
const LINESO = (y, n, gap = 26, x0 = 392, x1 = 868) => l("oldd", 5, [...Array(n)].map((_, i) => `M${x0} ${y + i * gap}H${x1 - ((i * 37) % 5) * 13}`).join(""));
const NAMES39 = k("names1", BIGOLD(`${LINESO(74, 4)}${l("ink", 5, [...Array(39)].map((_, i) => { const c = i % 3, r = Math.floor(i / 3), x = 396 + c * 162; return `M${x} ${206 + r * 29}c${10 + (i * 7) % 9}-12 ${18}-2 ${26} 2s${18}-10 ${30 + (i * 11) % 24}-1`; }).join(""))}${QUILL(806, 566, 0.9)}`));
const FIRST = k("first", BIGOLD(`${k("f0", LINESO(178, 3))}${k("f1", `${rect("gold", 384, 60, 492, 192, 5, ' opacity=".5"')}${LINESO(178, 3)}`)}${T(630, 122, 60, "We the People", "ink0")}${LINESO(292, 12)}`));
const RIBBONS = k("ribbons", `${DESKTOP}${rect("ink0", 376, 70, 526, 330, 8, ' opacity=".18"')}${rect("cover", 368, 62, 526, 330, 8, line("coverd", 4))}${rect("old", 384, 76, 494, 302, 3, line("oldd", 3))}${T(630, 140, 40, "We the People", "oldd")}${LINESO(180, 7, 27, 410, 850)}${[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 404 + i * 60 + (i > 2 ? 44 : 0), rib = (c, w = "ink0") => `${ps(c, w, 3, `M${x} 376H${x + 36}V544L${x + 18} 526L${x} 544Z`)}${T(x + 18, 456, 28, String(i + 1), "paper")}`; return rib("c4") + (i === 4 ? k("fifth", `${ps("gold", "ink0", 3, `M${x} 376H${x + 36}V544L${x + 18} 526L${x} 544Z`)}${T(x + 18, 456, 28, "5")}`) : ""); }).join("")}`);
/* ---------- The back of the book, where the pages are sewn in ---------- */
const STITCH = `${l("ink0", 4, [...Array(6)].map((_, i) => `M-10 ${-132 + i * 50}L12 ${-116 + i * 50}`).join(""))}`;
const RIGHT = (n) => `${rect("leafy", 4, -154, 232, 308, 3, line("oldd", 3))}${T(120, -78, 60, n)}${l("oldd", 5, [0, 1, 2, 3, 4, 5, 6].map((i) => `M30 ${-34 + i * 26}H${212 - (i % 3) * 18}`).join(""))}`;
const LEFTN = (n) => `${T(-118, -78, 60, n)}${l("oldd", 5, [0, 1, 2, 3, 4, 5, 6].map((i) => `M-210 ${-34 + i * 26}H${-26 - (i % 3) * 18}`).join(""))}`, LEFTO = g("translate(-118 0)", PLAIN(224, 296, 12, "oldd"));
const LEAFV = k("leaf", `${DESKTOP}${at(630, 322, 1.18, OPENB(`${k("lo", LEFTO)}${k("l15", rect("leafy", -238, -158, 238, 314, 3, line("oldd", 3)) + LEFTN("15"))}${k("l18", rect("leafy", -238, -158, 238, 314, 3, line("oldd", 3)) + LEFTN("18"))}${k("l12", rect("leafy", -238, -158, 238, 314, 3, line("oldd", 3)) + LEFTN("12"))}`, ""))}
${at(630, 322, 1.18, `${k("rn", RIGHT(""))}${k("r13", RIGHT("13"))}${k("r15", RIGHT("19"))}${k("r18", RIGHT("21"))}${k("stitch", STITCH)}`)}${k("loose", LEAF(832, 340, " ", 1.02, 9))}${k("needle", `${l("ink0", 3.4, "M644 514C700 580 740 470 790 520")}${NEEDLE(790, 520, 16, 1.3)}`)}`);
/* ---------- The way to a law and the way to an amendment ---------- */
const HO = (x, y, z, d = 1) => at(x, y, z, `${rect("stone", -52, -74, 104, 74, 1, line("stoned", 3))}${rect("stoned", -60, -86, 120, 13, 2)}${[-32, 0, 32].map((q) => rect("sky", q - 9, -64, 18, 20, 1, line("stoned", 2.4))).join("")}${d === 2 ? rect("woodd", -26, -34, 20, 34, 2) + rect("woodd", 6, -34, 20, 34, 2) : rect("woodd", -11, -34, 22, 34, 2)}`);
/* A state is a small house with a pointed roof, and none is unlike another. **A child who counts them must come out
   right:** 50 beside the long way and where the page is sent, and 34, two thirds of them, about the convention. */
const ST = (x, y, z = 1) => at(x, y, z, `${rect("paper", -15, -20, 30, 20, 1, line("ink0", 2.4))}${ps("c1", "ink0", 2.4, "M-20-20L0-36L20-20Z")}${rect("ink0", -4, -12, 8, 12)}`);
const FIELD = `${FULL("sky")}${rect("hill", -1500, 60, 4200, 1800)}`;
const ROAD = (d, w = 26) => l("floor", w, d) + l("paper", 3, d, ' stroke-dasharray="12 12" opacity=".8"');
const LONG = `${ROAD("M400 420C480 420 470 330 540 330S620 520 690 520S760 340 830 380")}${[[371, 304], [416, 304], [461, 304], [506, 304], [551, 304], [596, 304], [641, 304], [686, 304], [731, 304], [911, 304], [348, 347], [618, 347], [664, 347], [708, 347], [754, 347], [551, 390], [641, 390], [686, 390], [731, 390], [528, 433], [574, 433], [664, 433], [708, 433], [461, 476], [506, 476], [551, 476], [686, 476], [821, 476], [866, 476], [911, 476], [348, 519], [394, 519], [438, 519], [484, 519], [528, 519], [574, 519], [798, 519], [844, 519], [371, 562], [416, 562], [551, 562], [596, 562], [641, 562], [686, 562], [731, 562], [776, 562], [821, 562], [708, 605], [754, 605], [798, 605]].map(([x, y]) => ST(x, y, 0.72)).join("")}`;
const BOOKT = (x, y, z = 1) => at(x, y, z, `${rect("cover", -44, -34, 88, 60, 4, line("coverd", 3))}${rect("old", -38, -30, 38, 50, 1, line("oldd", 2))}${rect("leafy", 0, -30, 38, 50, 1, line("oldd", 2))}${l("oldd", 2.4, "M-32-20H-8M-32-10H-10M-32 0H-8M8-20H30M8-10H28M8 0H30")}`);
const WAYS = k("ways", `${FIELD}${k("short", `${ROAD("M420 190H800")}${HO(396, 214, 0.86, 2)}${HO(610, 214, 0.86)}${at(836, 176, 0.36, SHEETB(1))}${l("hilld", 5, "M330 262H930")}`)}${LONG}${HO(380, 452, 0.86, 2)}${BOOKT(876, 392)}${k("marks", `${o("gold", 462, 402, 17, line("ink0", 3))}${T(462, 411, 24, "1")}${o("gold", 804, 366, 17, line("ink0", 3))}${T(804, 375, 24, "2")}`)}`);
const VOTE = k("vote", `${FULL("wall")}${[0, 1].map((r) => SIX(36 + r * 304, [[1, 1, 0, 1, 0, 1], [0, 1, 0, 1, 1, 1]][r], [2, 9][r])).join("")}`);
const MEET = k("meet", `${FIELD}${[...Array(34)].map((_, i) => { const a = (i / 34) * Math.PI * 2; return ST(630 + Math.cos(a) * 272, 334 + Math.sin(a) * 244, 0.92); }).join("")}${rect("ink0", 520, 392, 236, 14, 6, ' opacity=".14"')}${[[540, 7], [600, 4], [660, 9], [720, 14]].map(([x, i]) => HOLD(x, 262, 1.5, i)).join("")}${p("woodl", "M516 330H744L768 372H492Z", line("woodd", 3))}${rect("wood", 492, 372, 276, 20, 3, line("woodd", 3))}${rect("leafy", 600, 336, 60, 28, 2, line("oldd", 2.4))}`);
const TRIP = k("trip", `${FIELD}${ROAD("M410 214C500 150 570 150 620 230S650 336 680 336", 28)}${[...Array(50)].map((_, i) => ST(716 + (i % 5) * 47, 150 + Math.floor(i / 5) * 46, 0.92)).join("")}${HO(392, 262, 1, 2)}<g transform="translate(560 172) scale(.34)">${LEAF(0, 0, " ")}</g>${HO(500, 500, 1)}${k("by", ARROW(616, 252, 58, 88, 20))}`);
/* Fifty states, 38 of them gold, and the twelve others spread among them. */
const PLAINQ = [3, 8, 11, 17, 20, 24, 29, 32, 38, 41, 45, 46];
const PAGE = (s) => `${DESKTOP}${rect("ink0", 344, 34, 584, 574, 6, ' opacity=".14"')}${rect("paper", 336, 26, 584, 574, 6, line("paperd", 3))}${s}`;
const FIFTY = k("fifty", PAGE([...Array(50)].map((_, i) => { const x = 370 + (i % 10) * 52, y = 140 + Math.floor(i / 10) * 70, on = !PLAINQ.includes(i); return rect(on ? "gold" : "paper", x, y, 44, 52, 5, line(on ? "goldd" : "paperd", 3.5)); }).join("")));
const SIDEV = k("side", `${DESKTOP}${rect("ink0", 356, 420, 566, 20, 4, ' opacity=".18"')}${rect("cover", 346, 214, 566, 18, 5, line("coverd", 3))}${rect("old", 362, 232, 540, 60, 1, line("oldd", 3))}${l("oldd", 2.4, "M364 247H900M364 262H900M364 277H900")}${[...Array(10)].map((_, i) => rect("leafy", 362, 294 + i * 11.4, 540, 9.4, 1, line("oldd", 2))).join("")}${rect("cover", 346, 410, 566, 18, 5, line("coverd", 3))}${rect("cover", 336, 214, 22, 214, 6, line("coverd", 3))}${l("ink0", 4, "M918 296H930V406H918")}`);
const TEN = k("ten", `${DESKTOP}${[...Array(10)].map((_, i) => LEAF(392 + (i % 5) * 119, 176 + Math.floor(i / 5) * 270, String(i + 1), 0.58)).join("")}`);
const OLDL = k("old", BIGOLD(`${T(630, 104, 40, "We the People", "oldd")}${LINESO(150, 17)}${rect("gold", 388, 368, 484, 5, 2)}${rect("gold", 388, 396, 484, 5, 2)}`));
/* Hands of every tone, each with a folded sheet, about one box. */
const VHAND = (x, y, a, i, c) => at(x, y, 1, `${rect("paper", -24, -52, 48, 34, 2, line("ink0", 3))}${l("ink", 3, "M0-52V-18", ' opacity=".6"')}${ps(SK[c], "ink0", 3, "M-17 20C-22-6-16-24-8-24C-4-32 6-32 8-24C16-26 20-12 17 20Z")}${ps(CL[i], "ink0", 3, "M-24 18H24L30 170H-30Z")}`, a);
const BOX = k("box", `${FULL("wall")}${rect("walld", -1500, -900, 4200, 936)}${rect("floor", -1500, 500, 4200, 1300)}${rect("ink0", 470, 520, 340, 16, 5, ' opacity=".16"')}${rect("woodl", 480, 330, 300, 194, 6, line("woodd", 5))}${p("wood", "M480 330L516 284H744L780 330Z", line("woodd", 5))}${rect("ink0", 566, 300, 128, 13, 5)}
${VHAND(418, 236, 112, 0, 3)}${VHAND(518, 172, 146, 3, 0)}${VHAND(742, 172, -146, 2, 2)}${VHAND(842, 236, -112, 4, 1)}${LEAF(630, 128, "26", 0.7)}`);
const YEARS = k("years", `${DESKTOP}${LEAF(630, 214, "27", 1.34)}${rect("paper", -1500, 436, 4200, 130, 0, line("paperd", 3))}${l("ink0", 5, "M400 484H860")}${o("gold", 400, 484, 13, line("ink0", 3))}${o("gold", 860, 484, 13, line("ink0", 3))}${l("ink", 3, [...Array(19)].map((_, i) => `M${r1(400 + ((11 + i * 10) / 203) * 460)} 476V492`).join(""))}${T(400, 540, 30, "1789")}${T(860, 540, 30, "1992")}`);

const VIEWS = { table: TABLET, sheets: SHEETS4, names1: NAMES39, first: FIRST, ribbons: RIBBONS, leaf: LEAFV, ways: WAYS, vote: VOTE, meet: MEET, trip: TRIP, fifty: FIFTY, side: SIDEV, ten: TEN, old: OLDL, box: BOX, years: YEARS };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.58 + z * 0.9; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  sheets: TAG(630, 508, "four sheets, 1787"), names1: TAG(530, 602, "September 17, 1787", 22), first: TAG(630, 600, "the preamble"), ribbons: TAG(630, 592, "seven articles"),
  leaf: TAG(832, 520, "a new page", 22), sewn: TAG(630, 580, "an amendment"), short: TAG(630, 92, "a law"), long: TAG(560, 610, "an amendment"), marks: TAG(440, 354, "proposed", 20) + TAG(836, 318, "ratified", 20),
  vote: TAG(630, 30, "House") + TAG(630, 334, "Senate"), meet: TAG(630, 448, "a convention"), trip: TAG(392, 300, "Congress", 21) + TAG(500, 538, "President", 21) + TAG(820, 596, "states", 21), fifty: TAG(630, 552, "38 of 50 states"),
  side: TAG(630, 498, "ten pages sewn in"), ten: TAG(630, 602, "the Bill of Rights"), old: TAG(630, 600, "Article I"), y13: TAG(774, 580, "1865"), y15: TAG(486, 580, "1870") + TAG(774, 580, "1920"), y18: TAG(486, 580, "1919") + TAG(774, 580, "1933"), box: TAG(630, 238, "1971", 21),
};
export const svg = `<svg class="co-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".co-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["eve", "night", "f1", "fifth", "marks", "by", "l12", "l15", "l18", "rn", "r13", "r15", "r18", "stitch", "loose", "needle"];
const named = Object.keys(NAMES);
export const css = `${S}{${vars(LIGHT)};--co-ink0:#1B1A2A;--co-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.co-${n}`).join()},${named.map((n) => `.co-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.co-${n}`, SHOW)).join("")}
${S}[data-eve="1"]{--co-rope:#C9A777}${on("eve", [1], ":is(.co-eve,.co-night)", SHOW)}${on("eve", [1], ".co-day", HIDE)}
${on("step", [1], ":is(.co-f1,.co-fifth,.co-marks,.co-by)", SHOW)}${on("step", [1], ".co-short", HIDE)}
${on("leaf", [0], ".co-loose", SHOW)}${on("leaf", ["new", "sewn"], ".co-rn", SHOW)}${on("leaf", ["sewn"], ".co-needle", SHOW)}${on("leaf", ["sewn", "a13", "a15", "a18"], ".co-stitch", SHOW)}
${on("leaf", ["a13"], ":is(.co-l12,.co-r13)", SHOW)}${on("leaf", ["a15"], ":is(.co-l15,.co-r15)", SHOW)}${on("leaf", ["a18"], ":is(.co-l18,.co-r18)", SHOW)}
${["sheets", "names1", "first", "ribbons", "vote", "meet", "trip", "fifty", "side", "ten", "old", "box"].map((n) => on("view", [n], `.co-n${n}`, SHOW)).join("")}${on("view", ["ways"], ".co-nlong", SHOW)}${two("view", "ways", "step", 0, ".co-nshort")}${two("view", "ways", "step", 1, ".co-nmarks")}
${two("view", "leaf", "leaf", 0, ".co-nleaf")}${two("view", "leaf", "leaf", ["new", "sewn"], ".co-nsewn")}${two("view", "leaf", "leaf", "a13", ".co-ny13")}${two("view", "leaf", "leaf", "a15", ".co-ny15")}${two("view", "leaf", "leaf", "a18", ".co-ny18")}
${S}${sel("names", "off")} .co-names{opacity:0}${S}[data-box="narrow"] .co-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "table", step: 0, leaf: 0, eve: 0 };
export const story = {
  id: "constitution", title: "The Constitution and its amendments", after: "", ages: "Age 11 and up", grain: "line",
  about: "No page is taken out of an old book. When it is changed, one more is sewn in at the back.",
  start: { set: { ...START }, look: "A wooden table by a window in the morning. On it lies a large old book, open at its first page, with plain lines for writing. Beside it are a needle, a reel of thread, and one loose page." },
  pages: [
    { lines: ["The Constitution of the United States was written and signed in 1787."], beats: [
      b(0, 7, { view: "sheets" }, "It was written by hand, on four large sheets of parchment.", "", "turn"),
      b(0, 11, { view: "names1" }, "On September 17 of that year 39 men signed it.", "", "pop")] },
    { lines: ["The first words, called the preamble, speak in the name of the people."], beats: [
      b(0, 5, { view: "first" }, "The preamble is one sentence long.", "", "turn"),
      b(0, 12, { step: 1 }, "It names what the Constitution is for. Justice, and peace at home, are among these things.", "", "pop")] },
    { lines: ["After it come seven articles, which tell how the government is set up."], beats: [
      b(0, 4, { view: "ribbons", step: 0 }, "Three of them are on the branches of the government. The rest are on the states, the supreme law, and other matters.", "", "turn"),
      b(0, 12, { step: 1 }, "The fifth article tells how the Constitution can be changed.", "", "pop")] },
    { lines: ["A change to the Constitution is called an amendment."], beats: [
      b(0, 1, { view: "leaf", step: 0 }, "In this drawing the Constitution is a book, and a change is one more page.", "", "turn"),
      b(0, 8, { leaf: "new" }, "No page is taken out. The old words stay where they are, and the new ones say what has changed.", "", "low")] },
    { lines: ["An amendment is harder to make than a law is."], beats: [
      b(0, 3, { view: "ways" }, "Congress can make a law without the states. It cannot make an amendment without them.", "", "turn"),
      b(0, 9, { step: 1 }, "There are two steps. First an amendment is proposed, and then it is ratified.", "", "pop")] },
    { lines: ["Congress can propose one with two thirds of the votes in each house."], beats: [
      b(0, 6, { view: "vote", step: 0 }, "Two thirds is four out of every six.", "", "turn"),
      b(0, 12, { view: "meet" }, "When two thirds of the states ask for it, which is 34, a convention can propose amendments too. None has come about in that way so far.", "", "turn")] },
    { lines: ["Then it goes to the states, and not to the President."], beats: [
      b(0, 5, { view: "trip" }, "In each state the lawmakers vote on it, or a convention does. Congress says which.", "", "turn"),
      b(0, 10, { step: 1 }, "The Constitution gives the President no part in making an amendment.", "", "pop")] },
    { lines: ["When three fourths of the states ratify it, it is a part of the Constitution."], beats: [
      b(0, 6, { view: "fifty", step: 0 }, "To ratify is to agree to it by a vote. Three fourths of the 50 states is 38.", "", "turn"),
      b(0, 14, { view: "leaf", leaf: "sewn" }, "Now the new page is sewn into the book.", "", "bright")] },
    { lines: ["The first ten amendments are called the Bill of Rights."], beats: [
      b(0, 3, { view: "side" }, "They were ratified on December 15, 1791.", "", "turn"),
      b(0, 9, { view: "ten" }, "They speak of religion, speech, arms, soldiers in houses, searches, trials, and punishments. The tenth leaves other powers to the states, or to the people.", "", "turn")] },
    { lines: ["The 13th Amendment abolished slavery in the United States, in 1865."], beats: [
      b(0, 2, { view: "old" }, "Until then the Constitution had not forbidden it. When seats in the House were shared out, Article I counted only three fifths of the number of enslaved people.", "", "turn"),
      b(0, 10, { view: "leaf", leaf: "a13" }, "To abolish is to put an end to something. This was 78 years after the Constitution was signed. The amendment keeps one exception: \"as a punishment for crime.\"", "", "bright")] },
    { lines: ["Others protect the right to vote, for citizens of every race, and for women."], beats: [
      b(0, 1, { leaf: "a15" }, "The 15th, of 1870, says that no citizen shall be refused the vote because of race. The 19th, of 1920, says the same of being a woman or a man.", "", "pop"),
      b(0, 13, { view: "box" }, "The 26th, of 1971, says the same of age, for citizens who are 18 or older.", "", "turn")] },
    { lines: ["By 1992 there were 27 amendments, and each is a part of the Constitution."], beats: [
      b(0, 5, { view: "years" }, "The 27th was proposed in 1789, together with the first ten. It was ratified 203 years later.", "", "turn"),
      b(0, 9, { view: "leaf", leaf: "a18" }, "The 21st takes back what the 18th had said. Both pages are still in the book.", "", "turn"),
      b(0, 13, { view: "table", eve: 1 }, "The Constitution can be changed again, in the same two steps.", "The same wooden table, in the evening. The old book is closed, and thicker than before, for 27 pages are sewn in at its back. The needle rests in the reel of thread, and beside it lies one empty page.", "turn")] },
  ],
  cover: { ...START, view: "leaf", leaf: "sewn" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
