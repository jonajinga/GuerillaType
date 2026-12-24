/* Memory: the second unit of How computers work (plans/stories-and-courses.md).

   A dormouse keeps a wall of 16 numbered boxes with 8 small rings in each, and a weaver bird threads wires
   through some rings and past others. The 16 bytes say A NUT IN A SHELL, and once box 6 is written over,
   A NUT ON A SHELL. The rings are drawn as the old ones were: the magnetism runs around the ring and never
   out of it, and it runs clockwise when both currents go into the hole, away from us. A woven wire that is a
   1 goes in front of the far rim, into the hole, and behind the near rim; a 0 passes in front of both.

   The state, on the root:
     data-view    attic, box, wall, one, grid, weave, rope, board, store, dots, sizes, strip
     data-byte    73, 79     what box 6 holds
     data-sum     0, 1       the sum and the letter under the close box
     data-slate   0, 1, 2    the dormouse's copy; and both bytes marked
     data-word    0, 1       the letters under the 16 boxes
     data-wires   through, past   which wires are bright
     data-tied    0, 1       the ends of the wires tied off
     data-power   0, 1       whether the lamp and the board have power
     data-keep    0, 1       the bits beside each thing that keeps them
     data-robin   0, 1       the end: a robin takes the copy to the barn
     data-names   off        the check takes the names away

   The 1,000 dots are 25 rows of 40, and each square is one dot of the next, so the sizes are true. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--me-${n})`;
const LIGHT = { wall: "#B98B63", walld: "#9A6F4D", beam: "#7E573C", beaml: "#A5774F", floor: "#8A6143", floord: "#6E4B33", frame: "#E4D2B8", framed: "#B79D7E", sky: "#7F9CCB", sky2: "#F1C6A8", nsky: "#223161", nsky2: "#52689F", snow: "#F4F8FF", snowd: "#CBD8EE", moon: "#FFF6D8", barn: "#A8483F", barnd: "#7C322E", tree: "#5D7E78",
  box: "#5B3F2E", boxd: "#432D20", boxl: "#D8AC7B", plate: "#E9C466", ring: "#6F7685", ringd: "#4F5563", ringl: "#A7AEBD", mark: "#FFD65C", off: "#E6EBF4", wire: "#D98B4A", wire2: "#8FA0BA", hot: "#C2562D", arrow: "#FFFFFF", cur: "#2F6FB3", lit: "#FFD65C", litl: "#FFF3BE", bulb: "#46566C", rim: "#93A3B8", board: "#2E3E52", chalk: "#F3F6FA", slate: "#33404F", page: "#EEF2F8", ink: "#2A3148", dot: "#3E7CB8", line: "#B9C3D6",
  fur: "#CC8E50", furd: "#A56C38", furl: "#F5DFBF", ear: "#E7AE97", white: "#FBFAF7", yel: "#F0C33C", yeld: "#CD9A25", mask: "#2E2A33", beak: "#6C6470", red: "#D9603F", brn: "#8B6C52", brnd: "#6B513D", paper: "#FFF8E6", paperd: "#D8C9A4", dim: "#16204A", tape: "#5A4638", tapel: "#8A6F58", disc: "#C9D4E6", disc2: "#9DB0CC", card: "#3F4D66" };
const DARK = { wall: "#7F5F45", walld: "#674A34", beam: "#53392A", beaml: "#725338", floor: "#5C4130", floord: "#483224", frame: "#B9A78F", framed: "#8D7860", sky: "#41557F", sky2: "#A87C72", nsky: "#131C3F", nsky2: "#33456F", snow: "#CFDAEC", snowd: "#9FB0CC", moon: "#F6EBC4", barn: "#7F3833", barnd: "#5C2724", tree: "#3D5754",
  box: "#3F2B20", boxd: "#2C1D15", boxl: "#A98058", plate: "#CFA94F", ring: "#7C8394", ringd: "#5A6070", ringl: "#A9B0BF", mark: "#FFD04E", off: "#D5DCE8", wire: "#D48A4C", wire2: "#8092AE", hot: "#F08A5B", arrow: "#FFFFFF", cur: "#7FB4EA", lit: "#FFD04E", litl: "#FFEFAF", bulb: "#35445A", rim: "#7F90A6", board: "#223044", chalk: "#E9EEF5", slate: "#2B3745", page: "#1D2740", ink: "#EDF1F8", dot: "#7FB4EA", line: "#46557A",
  fur: "#B47C45", furd: "#8D5C30", furl: "#DEC8A8", ear: "#C99480", white: "#EBE9E4", yel: "#D9AE35", yeld: "#B08420", mask: "#201D25", beak: "#5C5560", red: "#C2543A", brn: "#7A5F49", brnd: "#5C4635", paper: "#EFE5CB", paperd: "#BFB08C", dim: "#0A1130", tape: "#6A5444", tapel: "#94785F", disc: "#A9B6CB", disc2: "#8295B3", card: "#55668A" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--me-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const PLAIN = rect("page", -1500, -900, 4200, 2600);
const PLANKS = (y0, y1) => `${rect("wall", -1500, -900, 4200, 2600)}${list(24, (i) => rect("walld", -120 + i * 66, y0, 3, y1 - y0, 0, ' opacity=".6"'))}`;
const place = (i, x0, s) => x0 + i * s + (i > 3 ? s / 2 : 0);

/* ---------- The sixteen bytes ---------- */
const BYTES = [..."A NUT IN A SHELL"].map((c) => c.charCodeAt(0)), bin = (n) => n.toString(2).padStart(8, "0");
/* A small ring seen from the front: a bright mark at the top for 1, and a pale one at the bottom for 0. */
const DOT = (x, y, r, q) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="none" stroke="${v("ringl")}" stroke-width="${r1(r * 0.42)}"/>${o(q === "1" ? "mark" : "off", x, y + (q === "1" ? -r : r), r * 0.46)}`;
const ROW = (n, x, y, s, r) => [...bin(n)].map((q, i) => DOT(place(i, x, s), y, r, q)).join("");
const BOX6 = (x, y, s, r) => `${k("me-b73", ROW(73, x, y, s, r))}${k("me-b79", ROW(79, x, y, s, r))}`;
const CELLS = (x0, y0, w, h, s, r, num) => BYTES.map((n, i) => { const x = x0 + (i % 4) * w, y = y0 + (i >> 2) * h, rx = x + (w - s * 7.5) / 2; return `${rect("boxd", x + 4, y + num + 4, w - 8, h - num - 8, 4)}${rect("box", x + 6, y + num + 8, w - 12, h - num - 14, 3)}${rect("plate", x + w / 2 - num * 0.8, y + 3, num * 1.6, num, 3)}${T(x + w / 2, y + 3 + num * 0.82, r1(num * 0.88), i, "mask")}${i === 6 ? BOX6(rx, y + num + (h - num) / 2, s, r) : ROW(n, rx, y + num + (h - num) / 2, s, r)}`; }).join("");

/* ---------- The dormouse, the weaver bird, and the robin ---------- */
const MOUSE = (arm) => `${l("furd", 24, "M26-16C58-6 78-30 70-62")}${l("fur", 15, "M30-16C56-10 71-32 66-60")}${el("ear", -14, -3, 15, 5)}${el("ear", 14, -3, 15, 5)}${p("furd", "M-30-8C-38-40-26-80 2-80S42-40 32-8C18 0-16 0-30-8Z")}${p("fur", "M-30-8C-37-40-25-79 0-79C26-76 32-38 22-7C8-1-18-2-30-8Z")}${p("furl", "M-28-10C-34-38-24-64-10-64C4-62 8-34 2-9C-8-5-20-5-28-10Z")}${o("furd", -26, -126, 14)}${o("fur", 26, -128, 14)}${o("ear", -26, -125, 8.6)}${o("ear", 26, -127, 8.6)}${p("fur", "M-40-96C-40-122-24-134 0-134S38-120 38-96C36-78 18-70-4-70C-26-70-38-80-40-96Z")}${p("furl", "M-38-92C-30-104-14-100-6-92C2-100 18-102 26-92C20-76 8-70-4-70C-24-70-36-78-38-92Z")}${o("ink0", -20, -102, 7.6)}${o("ink0", 14, -102, 7.6)}${o("white", -22.4, -105, 2.6)}${o("white", 11.6, -105, 2.6)}${el("ear", -8, -90, 5, 3.4)}${l("ink0", 1.8, "M-8-87C-8-82-14-80-18-82M-8-87C-7-82-2-80 2-82")}${l("furd", 1.3, "M-24-88L-50-94M-24-84L-49-82M12-88L38-92M12-84L37-80", ' opacity=".7"')}${arm}`;
const HOLD = `${l("furd", 11, "M-18-56C-34-50-44-54-52-62")}${o("ear", -54, -64, 6)}${l("fur", 11, "M20-56C30-48 30-36 22-30")}${o("ear", 20, -29, 6)}`;
const WAVES = `${l("furd", 11, "M-18-58C-38-60-52-74-56-92")}${o("ear", -57, -97, 7)}${l("fur", 11, "M20-56C30-48 30-36 22-30")}${o("ear", 20, -29, 6)}`;
const WEAVER = `${p("yeld", "M22-12L62 6L54 14L14 0Z")}${l("beak", 3, "M-2 6V16M8 6V16")}${p("yel", "M-30-28C-26-46 0-46 14-30C28-18 32-4 22 4C6 12-16 8-24-6Z")}${p("yeld", "M-2-22C14-22 28-8 30 6C14 8-2 0-8-12Z")}${l("mask", 2, "M4-14C12-10 18-4 22 2M0-8C6-4 12 0 16 3", ' opacity=".6"')}${o("yel", -20, -34, 16)}${p("mask", "M-36-38C-32-46-20-46-14-38C-14-28-22-22-32-26Z")}${p("beak", "M-34-37L-54-30L-33-26Z")}${o("yel", -22, -37, 4)}${o("ink0", -23, -37, 2.4)}`;
const ROBIN = `${p("brnd", "M16-4L48 6L42 13L12 5Z")}${p("brn", "M-22-10C-18-24 4-24 18-8C22 2 10 10-4 9C-16 8-24 0-22-10Z")}${p("red", "M-26-12C-24-20-14-18-10-8C-8 2-10 8-14 6C-22 2-28-4-26-12Z")}${o("brn", -18, -17, 10)}${p("red", "M-28-18C-26-8-16-8-12-12C-14-18-20-20-28-18Z")}${o("ink0", -22, -20, 2)}${p("yeld", "M-27-18L-37-15L-27-13Z")}${p("brnd", "M-6-10C2-40 22-48 34-44C28-28 18-10 8-2Z")}${g("translate(-46 -13) rotate(-18)", `${rect("paperd", -16, -5, 32, 11, 4)}${rect("paper", -16, -6, 32, 9, 4)}`)}`;

/* ---------- The window, with a barn across the snow, by dusk and by moonlight ---------- */
/* A picture within the picture is a group with a clip, and no svg of its own: a card's style sheet sizes every svg in it. */
const WINDOW = (x, y, w, h, extra = "") => `${rect("framed", x - 12, y - 12, w + 24, h + 24, 4)}<g transform="translate(${x} ${y}) scale(${Math.round((w / 260) * 1000) / 1000} ${Math.round((h / 230) * 1000) / 1000})" clip-path="url(#~wn)"><rect width="260" height="230" fill="url(#~dk)"/>${k("me-night", `<rect width="260" height="230" fill="url(#~nt)"/>${o("moon", 58, 52, 40, ' opacity=".18"')}${o("moon", 58, 52, 22)}${[[120, 30], [160, 62], [206, 26], [236, 74], [20, 96], [100, 84]].map(([a, c]) => o("snow", a, c, 1.7)).join("")}`)}${p("snowd", "M0 158C60 140 120 150 180 140S240 146 260 142V230H0Z")}${p("tree", "M20 160L34 112L48 160ZM224 152L236 106L248 152Z")}${g("translate(172 150)", `${p("barnd", "M-26 0V-30L0-48L26-30V0Z")}${p("barn", "M-26 0V-30L0-48L8-42V0Z")}${p("snow", "M-32-26L0-52L32-26L26-24L0-44L-26-24Z")}${rect("boxd", -14, -20, 14, 20)}${rect("lit", 8, -22, 9, 9, 1)}`)}${p("snow", "M0 172C70 156 140 168 200 160S250 164 260 162V230H0Z")}${extra}</g>${rect("frame", x + w / 2 - 4, y, 8, h)}${rect("frame", x, y + h / 2 - 4, w, 8)}<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="none" stroke="${v("frame")}" stroke-width="9"/>${rect("frame", x - 20, y + h + 4, w + 40, 13, 3)}${p("snow", `M${x - 6} ${y + h}C${x + w * 0.2} ${y + h - 13} ${x + w * 0.6} ${y + h - 9} ${x + w + 4} ${y + h}Z`)}`;
/* The lamp on its cord; it dims and never flickers. */
const LAMP = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${l("mask", 3, "M0-300V-34")}${k("me-on", `<circle cy="4" r="150" fill="url(#~gl)"/>`)}${p("beam", "M-32-4C-28-28-12-36 0-36S28-28 32-4Z")}${o("bulb", 0, 2, 13)}${k("me-on", `${o("lit", 0, 2, 13)}${o("litl", -3, -1, 7)}`)}`);
const DIM = k("me-off", rect("dim", -1500, -900, 4200, 2600, 0, ' opacity=".42"'));
const bulbs = (n, x, y, s, r) => [...bin(n)].map((q, i) => `<circle cx="${r1(place(i, x, s))}" cy="${y}" r="${r}" fill="${v("bulb")}" stroke="${v("rim")}" stroke-width="${r1(Math.max(1.4, r * 0.14))}"/>${q === "1" ? k("me-on", g(`translate(${r1(place(i, x, s))} ${y}) scale(${r1(r / 2) / 10})`, '<use href="#~on"/>')) : ""}`).join("");
const SHINE = `<circle r="38" fill="url(#~gb)"/>${list(8, (i) => g(`rotate(${i * 45 + 22.5})`, l("lit", 3.4, "M0-26V-31")))}${o("lit", 0, 0, 21)}${o("litl", -3, -4, 13)}`;

/* ---------- The attic ---------- */
const FRAME = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${rect("beam", -70, -150, 9, 160)}${rect("beam", 61, -150, 9, 160)}${rect("beaml", -78, -156, 156, 11, 3)}${rect("beaml", -78, -14, 156, 11, 3)}${list(8, (i) => l("boxd", 2.2, `M${place(i, -45, 12)}-146V-14`))}${[-112, -76, -40].map((q) => `<ellipse cy="${q}" rx="52" ry="8" fill="none" stroke="${v("ring")}" stroke-width="6"/>`).join("")}`);
const ATTIC = k("me-attic", `${PLANKS(-900, 520)}${p("beam", "M-1500-900H2700V-60L1100 40L640 20L160 40L-1500-60Z")}${p("beaml", "M-1500-90L160 26L640 6L1100 26L2700-90V-66L1100 40L640 20L160 40L-1500-66Z")}${rect("floord", -1500, 516, 4200, 900)}${rect("floor", -1500, 522, 4200, 900)}${list(7, (i) => rect("floord", -1500, 546 + i * 26, 4200, 2.4, 0, ' opacity=".6"'))}
${WINDOW(346, 104, 236, 210, k("me-robin", k("me-fly", g("translate(80 92) scale(-1.02 1.02)", ROBIN))))}${rect("beam", 632, 84, 302, 304, 6)}${rect("boxl", 638, 90, 290, 292, 4)}${CELLS(642, 94, 70.5, 71, 7, 2.5, 15)}
${FRAME(404, 526, 1.02)}${g("translate(424 364) scale(.74)", WEAVER)}
${rect("beam", 742, 470, 192, 12, 3)}${rect("beam", 756, 482, 11, 62)}${rect("beam", 910, 482, 11, 62)}${rect("board", 746, 420, 184, 44, 5)}${bulbs(0, 762, 442, 20, 7)}
${LAMP(612, 96, 0.62)}${k("me-stand", g("translate(622 560) scale(1.12)", MOUSE(HOLD)))}${k("me-sill", `${rect("beaml", 528, 480, 92, 11, 3)}${rect("beam", 538, 490, 9, 60)}${rect("beam", 601, 490, 9, 60)}${g("translate(576 482) scale(1.08)", MOUSE(WAVES))}`)}`);

/* ---------- Close: box 6, and the wall ---------- */
const RX = 392, RS = 62;
const BIGROW = (n) => [...bin(n)].map((q, i) => { const x = place(i, RX, RS); return `${DOT(x, 196, 21, q)}${T(x, 262, 36, q, q === "1" ? "mark" : "off")}`; }).join("");
const SLATE = (n, y) => `${rect("beaml", 352, y, 420, 94, 8)}${rect("slate", 362, y + 10, 400, 74, 4)}${T(562, y + 64, 48, `${bin(n).slice(0, 4)} ${bin(n).slice(4)}`, "chalk")}`;
const BOX = k("me-box", `${PLANKS(-900, 580)}${rect("floor", -1500, 580, 4200, 900)}${rect("plate", 594, 32, 72, 56, 7)}${T(630, 76, 46, 6, "mask")}${rect("boxl", 326, 98, 608, 196, 10)}${rect("boxd", 338, 110, 584, 172, 6)}${rect("box", 344, 120, 572, 162, 4)}${k("me-b73", BIGROW(73))}${k("me-b79", BIGROW(79))}
${k("me-sum", `${rect("paperd", 340, 336, 436, 126, 6)}${rect("paper", 336, 330, 436, 126, 6)}${T(554, 384, 40, "64 + 8 + 1 = 73", "mask")}${T(554, 440, 40, "73 = I", "mask")}`)}${k("me-slate", SLATE(73, 344))}${k("me-both", `<rect x="326" y="98" width="608" height="196" rx="10" fill="none" stroke="${v("lit")}" stroke-width="7"/><rect x="352" y="344" width="420" height="94" rx="8" fill="none" stroke="${v("lit")}" stroke-width="7"/>`)}${k("me-now", `${rect("paperd", 440, 350, 230, 86, 6)}${rect("paper", 436, 344, 230, 86, 6)}${T(551, 403, 52, "79", "mask")}`)}${g("translate(866 588) scale(1.3)", MOUSE(HOLD))}`);
const LET = [..."A NUT IN A SHELL"], CW = 150, CH = 146, CX = 330, CY = 22;
const WALL = k("me-wall", `${PLANKS(-900, 1700)}${rect("beam", CX - 14, CY - 12, CW * 4 + 28, CH * 4 + 22, 8)}${rect("boxl", CX - 6, CY - 4, CW * 4 + 12, CH * 4 + 6, 5)}${BYTES.map((n, i) => { const x = CX + (i % 4) * CW, y = CY + (i >> 2) * CH, rx = x + (CW - 16 * 7.5) / 2; return `${rect("boxd", x + 5, y + 34, CW - 10, 52, 4)}${rect("box", x + 8, y + 38, CW - 16, 47, 3)}${rect("plate", x + CW / 2 - 21, y + 4, 42, 27, 4)}${T(x + CW / 2, y + 26, 24, i, "mask")}${i === 6 ? BOX6(rx, y + 61, 16, 5.6) : ROW(n, rx, y + 61, 16, 5.6)}`; }).join("")}
${k("me-letters", `${BYTES.map((n, i) => { const x = CX + (i % 4) * CW + CW / 2, y = CY + (i >> 2) * CH + 92; return `${rect("paper", x - 23, y, 46, 44, 5)}${n === 32 ? l("paperd", 4, `M${x - 11} ${y + 26}V${y + 33}H${x + 11}V${y + 26}`) : T(x, y + 36, 38, i === 6 ? "O" : LET[i], "mask")}`; }).join("")}<rect x="${CX + 2 * CW + 2}" y="${CY + CH}" width="${CW - 4}" height="${CH - 4}" rx="7" fill="none" stroke="${v("lit")}" stroke-width="6"/>`)}`);

/* ---------- A ring with its two wires; the magnetism lies on the rim and runs around it ---------- */
const RIM = (cw, w = 30, n = 4) => `<ellipse rx="65" ry="100" fill="none" stroke="${v("ringd")}" stroke-width="${w + 5}"/><ellipse rx="65" ry="100" fill="none" stroke="${v("ring")}" stroke-width="${w}"/><ellipse cx="-2" cy="-2" rx="${65 - w * 0.3}" ry="${100 - w * 0.3}" fill="none" stroke="${v("ringl")}" stroke-width="3" opacity=".5"/>${list(n, (i) => { const pt = (t) => [65 * Math.cos(t), 100 * Math.sin(t)], a = (i * 360 / n + 45) * D, s = cw ? 1 : -1, m = [-0.3, -0.15, 0, 0.12].map((q) => pt(a + s * q).map(r1)), e = pt(a + s * 0.34), h = Math.atan2(e[1] - m[3][1], e[0] - m[3][0]) / D; return `${l("arrow", w * 0.2, `M${m.map((q) => q.join(" ")).join("L")}`)}${g(`translate(${r1(m[3][0])} ${r1(m[3][1])}) rotate(${r1(h)})`, p("arrow", `M-2-${w * 0.36}L${w * 0.62} 0L-2 ${w * 0.36}Z`))}`; })}`.replaceAll(",<path", "<path");
const TILT = "rotate(12)";
/* The far half of each wire, then the ring, then the near half. */
const RING = (cw, L, c1 = "wire", c2 = "wire", w = 30, n = 4) => `${l(c1, w * 0.3, `M0 0H${L}`)}${l(c2, w * 0.3, `M0 0V-${L}`)}${g(TILT, RIM(cw, w, n))}${l(c1, w * 0.3, `M-${L} 0H0`)}${l(c2, w * 0.3, `M0 ${L}V0`)}`;
const ONE = k("me-one", `${PLAIN}${g("translate(476 280)", RING(1, 142))}${g("translate(784 280)", RING(0, 142))}${T(476, 512, 66, 1, "hot")}${T(784, 512, 66, 0, "hot")}`);
const GRID = k("me-grid", `${PLAIN}${[0, 1, 2].map((y) => [0, 1, 2].map((x) => { const row = y === 1, col = x === 1, mid = row && col; return g(`translate(${446 + x * 184} ${112 + y * 184}) scale(.62)`, `${mid ? `<circle r="142" fill="url(#~gb)"/>` : ""}${mid ? `${k("me-was", RING(0, 149, "cur", "cur", 36, 3))}${k("me-is", RING(1, 149, "cur", "cur", 36, 3))}` : RING(0, 149, row ? "cur" : "wire2", col ? "cur" : "wire2", 36, 3)}`); }).join("")).join("")}${[[362, 296, 0], [630, 574, -90]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, p("cur", "M-6-15L20 0L-6 15Z"))).join("")}`);

/* ---------- The woven wires ---------- */
const WPX = (i, x0, s) => place(i, x0, s);
const LOOP = (n, cy, x0, s, rx, ry, w, reach, past = "wire2") => { const cx = x0 + s * 3.75, hole = (x) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); return `${[...bin(n)].map((q, i) => (q === "1" ? k("me-t", l("wire", s * 0.16, `M${WPX(i, x0, s)} ${cy}V${cy + reach}`)) : "")).join("")}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${v("ringd")}" stroke-width="${w + 5}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${v("ring")}" stroke-width="${w}"/><path fill="none" stroke="${v("ringl")}" stroke-width="2.6" opacity=".6" d="M${r1(cx - rx)} ${cy - 5}A${rx} ${ry} 0 0 1 ${r1(cx + rx)} ${cy - 5}"/>${[...bin(n)].map((q, i) => { const x = WPX(i, x0, s), b = s * 0.24; return q === "1" ? k("me-t", l("wire", s * 0.16, `M${x} ${cy - reach}V${cy}`)) : k("me-o", l(past, s * 0.16, `M${x} ${cy - reach}C${x} ${cy - reach * 0.5} ${x + b} ${cy - reach * 0.4} ${x + b} ${cy}S${x} ${cy + reach * 0.5} ${x} ${cy + reach}`)); }).join("")}`; };
const DIGS = (n, y, x0, s, f) => [...bin(n)].map((q, i) => k(q === "1" ? "me-t" : "me-o", T(WPX(i, x0, s), y, f, q, q === "1" ? "hot" : "ink"))).join("");
const BAR = (y) => `${rect("beam", 340, y, 580, 22, 5)}${rect("beaml", 340, y, 580, 12, 5)}`;
const WEAVE = k("me-weave", `${PLAIN}${LOOP(78, 300, 432, 53, 258, 50, 26, 182)}${BAR(108)}${DIGS(78, 536, 432, 53, 46)}${k("me-past", T(630, 594, 38, "78 = N", "ink"))}${g("translate(858 92) scale(1.28)", WEAVER)}`);
const ROPE = k("me-rope", `${PLAIN}${[[78, "N"], [85, "U"], [84, "T"]].map(([n, c], j) => `${LOOP(n, 158 + j * 148, 384, 47, 212, 32, 17, 74, "wire")}${T(846, 140 + j * 148, 30, n, "ink")}${T(846, 183 + j * 148, 46, c, "hot")}${T(846, 212 + j * 148, 20, `${bin(n).slice(0, 4)} ${bin(n).slice(4)}`, "ink")}`).join("")}${BAR(66)}${k("me-tied", list(8, (i) => `${o("wire", WPX(i, 384, 47), 536, 9)}${l("wire", 5, `M${WPX(i, 384, 47)} 542L${WPX(i, 384, 47) - 6} 560M${WPX(i, 384, 47)} 542L${WPX(i, 384, 47) + 6} 560`)}`))}${g("translate(872 57) scale(.98)", WEAVER)}`);

/* ---------- The board and the lamp, with power and without; and storage ---------- */
const BOARD = k("me-board", `${PLANKS(-900, 560)}${rect("floor", -1500, 556, 4200, 900)}${LAMP(780, 130, 1)}${rect("beam", 318, 520, 624, 20, 4)}${rect("beam", 346, 540, 22, 110)}${rect("beam", 892, 540, 22, 110)}${rect("beaml", 330, 372, 600, 148, 10)}${rect("board", 340, 382, 580, 128, 6)}${DIM}${WINDOW(352, 56, 250, 220)}${k("me-room", bulbs(79, 398, 428, 62, 19))}${k("me-on", [...bin(79)].map((q, i) => T(place(i, 398, 62), 494, 32, q, q === "1" ? "lit" : "chalk")).join(""))}`);
const KEEP = (x, y) => k("me-keep", T(x, y, 29, "0100 1111", "litl"));
const STORE = k("me-store", `${PLANKS(-900, 1700)}${rect("dim", -1500, -900, 4200, 2600, 0, ' opacity=".5"')}${rect("beaml", 320, 268, 620, 16, 3)}${rect("beaml", 320, 520, 620, 16, 3)}
${g("translate(430 172)", `${o("tape", 0, 0, 94)}${o("tapel", 0, 0, 80)}${o("tape", 0, 0, 74)}${o("disc", 0, 0, 34)}${[0, 120, 240].map((a) => g(`rotate(${a})`, rect("tape", -5, -28, 10, 16, 4))).join("")}${o("tape", 0, 0, 7)}${l("tapel", 6, "M94 0C102 40 98 72 116 92H150")}`)}
${g("translate(650 172)", `${o("disc2", 0, 0, 92)}${o("disc", 0, 0, 88)}${p("white", "M0 0L-84-26A88 88 0 0 1-50-72Z", ' opacity=".6"')}${p("white", "M0 0L84 26A88 88 0 0 1 50 72Z", ' opacity=".6"')}${o("disc2", 0, 0, 30)}${o("wall", 0, 0, 13)}`)}
${g("translate(842 200)", `${p("card", "M-50-68H26L50-44V66H-50Z")}${list(5, (i) => rect("plate", -38 + i * 14, -58, 9, 24, 2))}${rect("disc", -36, -16, 72, 62, 4)}`)}
${KEEP(430, 322)}${KEEP(650, 322)}${KEEP(842, 322)}${k("me-keep", g("translate(478 426)", ROW(79, -82, 0, 22, 8)))}${KEEP(478, 494)}${k("me-keep", g("translate(776 0)", LOOP(78, 420, -86, 23, 112, 18, 10, 46)))}${k("me-keep", T(776, 505, 29, "0100 1110", "litl"))}`);

/* ---------- The sizes: 25 rows of 40 ---------- */
const DOTS = (x, y, s) => `${rect("line", x - 6, y - 6, 40 * s + 12, 25 * s + 12, 5, ' opacity=".45"')}<rect width="400" height="250" fill="url(#~pt)" transform="translate(${x} ${y}) scale(${s / 10})"/>`;
const DOTV = k("me-dots", `${PLAIN}${DOTS(350, 76, 14)}${T(630, 520, 42, "1 kilobyte")}${T(630, 570, 34, "1,000 bytes", "hot")}`);
const SIZES = k("me-sizes", `${PLAIN}${[["1 kilobyte", "1,000"], ["1 megabyte", "1,000,000"], ["1 gigabyte", "1,000,000,000"]].map(([a, c], i) => { const x = 334 + i * 210, y = 60 + i * 168; return `${i ? l("hot", 2.4, `M${x - 210 + 178} ${y - 174}L${x + 2 * 4.3 + 2} ${y + 12 * 4.3}M${x - 210 + 178} ${y - 168 + 113}L${x + 2 * 4.3 + 2} ${y + 13 * 4.3}`) : ""}${DOTS(x, y, 4.3)}${i ? `<circle cx="${x + 2.5 * 4.3}" cy="${y + 12.5 * 4.3}" r="6" fill="none" stroke="${v("hot")}" stroke-width="3"/>` : ""}${i < 2 ? `${T(x + 206, y + 38, 28, a, "ink", "start")}${T(x + 206, y + 74, 26, c, "hot", "start")}` : `${T(x - 24, y + 44, 28, a, "ink", "end")}${T(x - 24, y + 80, 26, c, "hot", "end")}`}`; }).join("")}`);

/* ---------- The copy on paper ---------- */
const STRIP = k("me-strip", `${PLANKS(-900, 580)}${rect("floor", -1500, 580, 4200, 900)}${rect("boxl", 682, 60, 260, 250, 6)}${CELLS(686, 64, 63, 60.5, 6, 2.2, 13)}${LAMP(640, 92, 0.7)}${rect("paperd", 358, 26, 238, 586, 5)}${rect("paper", 352, 20, 238, 586, 5)}${BYTES.map((n, i) => [...bin(i === 6 ? 79 : n)].map((q, j) => { const x = place(j, 384, 23), y = 48 + i * 35.4; return q === "1" ? o("mask", x, y, 6.4) : l("mask", 3.4, `M${x - 6} ${r1(y)}h12`); }).join("")).join("")}${g("translate(772 588) scale(1.62)", MOUSE(HOLD))}`);

const VIEWS = { attic: ATTIC, box: BOX, wall: WALL, one: ONE, grid: GRID, weave: WEAVE, rope: ROPE, board: BOARD, store: STORE, dots: DOTV, sizes: SIZES, strip: STRIP };
const stop = (at, c, q = 1) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
export const svg = `<svg class="me-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~wn"><rect width="260" height="230"/></clipPath><g id="~on">${SHINE}</g><pattern id="~pt" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.3" fill="${v("dot")}"/></pattern><radialGradient id="~gl">${stop(0, "lit", 0.6)}${stop(0.4, "lit", 0.22)}${stop(1, "lit", 0)}</radialGradient><radialGradient id="~gb">${stop(0, "lit", 0.8)}${stop(0.45, "lit", 0.4)}${stop(1, "lit", 0)}</radialGradient><linearGradient id="~dk" x2="0" y2="1">${stop(0, "sky")}${stop(0.7, "sky2")}</linearGradient><linearGradient id="~nt" x2="0" y2="1">${stop(0, "nsky")}${stop(0.8, "nsky2")}</linearGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("me-names", k("me-nstore", `${T(430, 60, 25, "tape", "chalk")}${T(650, 60, 25, "disc", "chalk")}${T(842, 100, 25, "memory card", "chalk")}`))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".me-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--me-ink0:#1B1A2A}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .me-names text{font-family:ui-sans-serif,system-ui,sans-serif}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}${S} g:is(.me-on,.me-off,.me-night){transition:opacity 1.2s}
:is(${all.map((n) => `.me-${n}`).join()},.me-b79,.me-sum,.me-slate,.me-both,.me-now,.me-letters,.me-was,.me-past,.me-tied,.me-off,.me-night,.me-keep,.me-robin,.me-sill,.me-nstore){opacity:0}
${all.map((n) => on("view", [n], `.me-${n}`, SHOW)).join("")}${on("view", ["store"], ".me-nstore", SHOW)}
${on("byte", [79], ".me-b79", SHOW)}${on("byte", [79], ".me-b73", HIDE)}${on("byte", [79], ".me-now", SHOW)}${on("sum", [1], ".me-sum", SHOW)}${on("slate", [1, 2], ".me-slate", SHOW)}${on("slate", [2], ".me-both", SHOW)}${on("word", [1], ".me-letters", SHOW)}
${on("wires", ["through"], ".me-weave .me-o", "opacity:.32")}${on("wires", ["past"], ".me-weave .me-t", "opacity:.32")}${on("wires", ["past"], ".me-past", SHOW)}${on("tied", [1], ".me-tied", SHOW)}
${on("power", [0], ".me-on", HIDE)}${on("power", [0], ".me-off", SHOW)}${on("power", [0], ".me-night", SHOW)}${on("keep", [1], ".me-keep", SHOW)}
${on("robin", [1], ".me-robin", SHOW)}${on("robin", [1], ".me-sill", SHOW)}${on("robin", [1], ".me-stand", HIDE)}
${live("view", "grid", ".me-was", "animation:me-stay 1.8s step-end 1")}${live("view", "grid", ".me-is", "animation:me-wait 1.8s step-end 1")}${live("robin", 1, ".me-fly", "animation:me-fly 6s ease-out 1")}
@keyframes me-wait{0%{opacity:0}100%{opacity:1}}@keyframes me-stay{0%{opacity:1}100%{opacity:0}}@keyframes me-fly{0%{transform:translate(-120px,56px)}}
${S}${sel("names", "off")} .me-names{opacity:0}${S}[data-box="narrow"] .me-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "attic", byte: 73, sum: 0, slate: 0, word: 0, wires: "through", tied: 0, power: 1, keep: 0, robin: 0 };
export const story = {
  id: "memory", title: "Memory", after: "", ages: "Age 11 and up", grain: "line",
  about: "A dormouse keeps 16 bytes in a wall of small boxes, and a weaver bird keeps 3 in a woven wire.",
  start: { set: { ...START }, look: "An attic at dusk in winter, with snow on the sill. A dormouse stands before a wall of 16 small open boxes, 4 rows of 4, each with a number and a row of 8 small rings. By the window a weaver bird sits at a frame with rings and wire. An electric lamp hangs from the beam, and a board of eight lamps stands on a table." },
  pages: [
    { lines: ["Memory keeps bits, so that they can be read later."], beats: [
      b(0, 2, { view: "wall" }, "This wall is a memory. Every ring in its boxes keeps 1 bit, a 0 or a 1.", "", "turn"),
      b(0, 9, { view: "one" }, "A computer's memory is not like yours. It is made of very small parts, each set one way for 1 and another way for 0, and it keeps them so.", "", "pop")] },
    { lines: ["Each place in memory holds 1 byte, and its number is its address."], beats: [
      b(0, 6, { view: "box" }, "This place is box 6. It has 8 rings, so it holds 8 bits, or 1 byte. No box is ever empty, for its rings always hold some pattern.", "", "turn"),
      b(0, 12, { view: "wall" }, "The address says which box it is, and not what is in it. The addresses here go from 0 to 15, so there are 16.", "", "low")] },
    { lines: ["Address 6 holds 0100 1001 (the number 73)."], beats: [
      b(0, 4, { view: "box" }, "Read the rings of box 6 from left to right. The places worth 64, 8, and 1 are on.", "", "turn"),
      b(0, 7, { sum: 1 }, "64 + 8 + 1 = 73. In the code for letters, 73 is I. So 6 is where the byte is, and 73 is what it says.", "", "bright")] },
    { lines: ["To read a byte is to copy it: the byte stays where it was."], beats: [
      b(0, 7, { sum: 0, slate: 1 }, "The dormouse reads box 6, and copies its 8 bits to her slate.", "", "pop"),
      b(0, 13, { slate: 2 }, "Now the byte is in 2 places, on the slate and in box 6. She can read box 6 as many times as she likes.", "", "bright")] },
    { lines: ["Write 79 at address 6, and the old 73 is gone."], beats: [
      b(0, 4, { slate: 0, byte: 79 }, "She sets the rings of box 6 to 0100 1111, which is 79. Only 2 of the 8 rings had to change.", "", "pop"),
      b(0, 10, { view: "wall", word: 1 }, "In the code for letters, 79 is O. All 16 boxes together said A NUT IN A SHELL, and now they say A NUT ON A SHELL.", "", "bright")] },
    { lines: ["In some old memory, each small ring kept 1 bit by its magnetism."], beats: [
      b(0, 6, { view: "one", word: 0 }, "A ring can be a magnet, and its magnetism runs around it. Here clockwise means 1, and the other way means 0.", "", "turn"),
      b(0, 12, { view: "grid" }, "Two wires cross in each ring. Each gives half the push that it takes to turn the magnetism around, so only the ring where both push will change.", "", "pop")] },
    { lines: ["Another was woven: a wire through a ring = 1, and past it = 0."], beats: [
      b(0, 9, { view: "weave" }, "Eight wires come to this ring, 1 for each bit. Here 4 of them go through it, and each of those is a 1.", "", "turn"),
      b(0, 14, { wires: "past" }, "The other 4 go past it, and each is a 0. From left to right they say 0100 1110, which is 78, or N.", "", "low")] },
    { lines: ["Woven memory could be read but not changed (read-only memory)."], beats: [
      b(0, 4, { view: "rope" }, "The same 8 wires go on to 2 more rings. The 3 rings hold 78, 85, and 84: N, U, and T.", "", "pop"),
      b(0, 9, { tied: 1 }, "The weaver bird ties off the ends. To change even 1 bit now, he would have to weave a wire again.", "", "bright")] },
    { lines: ["Most quick memory loses its bits when the power stops."], beats: [
      b(0, 5, { view: "board" }, "The board of lamps can be set in a moment. But it can keep a byte only while it has power.", "", "turn"),
      b(0, 9, { power: 0 }, "The power has stopped for a while. The snow is bright in the moonlight, and all is well. The dark lamps are not 0s now, for the board keeps no byte at all.", "", "low")] },
    { lines: ["Storage is slower, but it keeps its bits with the power off."], beats: [
      b(0, 5, { view: "store" }, "Tape, discs, and memory cards are storage. A computer keeps its files there, and copies them into quick memory when they are needed.", "", "turn"),
      b(0, 11, { keep: 1 }, "The tape, the disc, and the card keep every bit in the dark. The rings and the woven wires do too. So most quick memory loses its bits, but not all of it.", "", "bright")] },
    { lines: ["A kilobyte = 1,000 bytes, and a gigabyte = 1,000,000,000 bytes."], beats: [
      b(0, 4, { view: "dots" }, "Each dot is 1 byte. There are 25 rows of 40, so this is 1 kilobyte. Some people count 1,024 bytes instead, for that is 1 doubled 10 times.", "", "turn"),
      b(0, 10, { view: "sizes" }, "A megabyte is 1,000 kilobytes, and a gigabyte is 1,000 megabytes. To count its bytes, 1 each second, would take more than 31 years.", "", "pop")] },
    { lines: ["No storage lasts forever, so people keep copies in 2 or more places."], beats: [
      b(0, 3, { view: "strip", power: 1 }, "The lamp is on again. Tape, discs, and cards all wear out in time, so the dormouse copies her 16 bytes to a strip of paper.", "", "turn"),
      b(0, 12, { view: "attic", robin: 1 }, "In the morning a robin takes the copy to a barn across the field, and the rings stay here. If one is lost, there is still the other.", "The attic early the next morning, warm under its lamp, with snow outside. The dormouse waves from the window as a robin flies toward a barn with a small roll of paper. The 16 boxes hold their bytes as before, and the weaver bird rests by his finished wire.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
