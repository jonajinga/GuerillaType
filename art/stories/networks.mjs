/* Networks: the fifth unit of How computers work (plans/stories-and-courses.md).

   A seal sends a walrus a copy of her drawing in 4 numbered parts. Puffins walk the piers with the cards, and on
   each island between them a crab stands for a router and reads the address. The trips were worked out by a
   small script: cards 1 and 4 go by the upper piers, 2 and 3 by the lower and longer ones, 3 is lost halfway from
   the first crab to the third, and they arrive 1, 4, 2, and then 3, a new copy. The seal keeps her drawing, so
   nothing of hers is ever lost, and no puffin comes to harm.

   The state, on the root:
     data-view    map, pair, globe, place, draw, card, table, hall, rules, names, sea
     data-t       0, 2, 5, 6, 16      the beat of the trips that the map shows
     data-step    0, 1       the second part of a picture
     data-got     3, 4, all  what the walrus has: three cards and a gap, all four as they came, and in order
     data-names   off        the check takes the names away

   The addresses and names are those that are kept for examples. The sea floor and its cable are still. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--ne-${n})`;
const LIGHT = { sea: "#8CC6E0", sead: "#6FB0D0", seal: "#B9E0EE", land: "#8DB868", landd: "#6F9A50", sand: "#EAD7A6", sandd: "#CDB57F", pier: "#A97750", pierd: "#7A5236", pierl: "#C9976B", paper: "#FFFDF4", paperd: "#D5CDB8", ink: "#2A3148", dim: "#7C879C", line: "#B9C3D6", page: "#EEF2F8", lit: "#FFD65C", hot: "#C2562D", word: "#2F6FB3",
  sl: "#8C97A6", sld: "#66717F", sll: "#C6CED8", wa: "#A9745A", wad: "#7F5340", wal: "#D3A68C", tusk: "#FFFDF0", crab: "#E2703F", crabd: "#B34F26", puf: "#2E3240", pufw: "#FBFAF7", beak: "#F08A2E", beakd: "#C9442B", white: "#FBFAF7", fish: "#F0913C", fishd: "#C9652B", fishl: "#FFD08A", fin: "#E0663A",
  glass: "#7FC6E8", wire: "#C98A3C", cas: "#4F6180", casd: "#384760", scr: "#CFE4F2", board: "#33404F", boardl: "#D6A679", chalk: "#F3F6FA", globe: "#5BA5D0", gland: "#86B766", deep: "#2F6E9A", deep2: "#8FCBE2", cable: "#3B4558", cablel: "#6B7890", star: "#E0705A", weed: "#4F9A78" };
const DARK = { sea: "#2F6484", sead: "#26536F", seal: "#4F87A5", land: "#5F8548", landd: "#4A6B38", sand: "#B7A478", sandd: "#94835B", pier: "#83593B", pierd: "#5C3D29", pierl: "#A1754F", paper: "#EFEBDD", paperd: "#B3AB95", ink: "#EDF1F8", dim: "#93A0B8", line: "#46557A", page: "#1D2740", lit: "#FFD04E", hot: "#F59A6B", word: "#7FB4EA",
  sl: "#7C8797", sld: "#58626F", sll: "#AEB7C3", wa: "#92624B", wad: "#6B4535", wal: "#B98E76", tusk: "#EFEBDA", crab: "#C95F33", crabd: "#983F1D", puf: "#20232E", pufw: "#EAE7E1", beak: "#D97A26", beakd: "#B03A24", white: "#EAE7E1", fish: "#D67F33", fishd: "#AC5423", fishl: "#E6B874", fin: "#C15632",
  glass: "#6FB4D6", wire: "#B87E37", cas: "#6B7D9C", casd: "#4A5974", scr: "#A9C4D6", board: "#2B3745", boardl: "#A98160", chalk: "#E9EEF5", globe: "#3F7FA6", gland: "#658F4D", deep: "#143B57", deep2: "#3F7F9B", cable: "#20283A", cablel: "#54607A", star: "#C25D49", weed: "#37735A" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ne-${n}:${c}`).join(";");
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
const MORE = (s) => k("ne-more", s), LESS = (s) => k("ne-less", s);

/* ---------- The drawing: a fish that faces left, on paper 400 by 280, and its four parts ---------- */
const FISH = `${p("fin", "M176 74C196 28 262 34 270 78Z")}${p("fin", "M190 214C204 250 250 246 252 208Z")}${p("fishd", "M284 142L372 74C362 118 362 166 372 212Z")}${p("fish", "M36 146C70 74 214 44 304 142C214 238 70 220 36 146Z")}${p("fishl", "M60 168C110 214 214 210 272 160C214 184 118 190 60 168Z")}${p("fishd", "M150 82C168 118 168 168 150 206L174 208C190 168 190 116 174 78ZM214 86C228 118 228 168 214 200L234 190C246 162 246 124 234 96Z")}${o("white", 96, 116, 17)}${o("ink0", 92, 117, 8.6)}${o("white", 89, 113, 2.8)}${l("ink0", 4.6, "M50 158C62 170 82 172 96 162")}`;
/* Part 1 is the top left, 2 the top right, 3 the bottom left, and 4 the bottom right. */
const PART = (n) => `<g clip-path="url(#~q)"><use href="#~fi" transform="translate(${n % 2 ? 0 : -200} ${n > 2 ? -140 : 0})"/></g>`;
const CARD = (n, x, y, s, foot = 1) => g(`translate(${x} ${y}) scale(${s})`, `${rect("paperd", 5, 6, 200, foot ? 176 : 140, 6)}${rect("paper", 0, 0, 200, foot ? 176 : 140, 6)}${PART(n)}${foot ? `${l("paperd", 2, "M0 140H200")}${l("dim", 4, "M14 152H120M14 165H104")}` : ""}${o("ink0", 178, 22, 17)}${T(178, 31, 26, n, "white")}`);

/* ---------- The animals ---------- */
const SEAL = `${p("sld", "M44 26C70 10 92 14 104 0C108 20 96 34 74 38C58 40 46 36 44 26Z")}${p("sl", "M-66 34C-70 4-60-18-40-28C-20-36 0-22 12-4C30 12 58 18 70 28C74 40 30 42-10 42C-44 42-62 42-66 34Z")}${p("sll", "M-62 34C-64 14-54 0-42 2C-28 6-16 26 6 36C-14 42-54 42-62 34Z")}${p("sld", "M-26 26C-14 26 0 34 2 44C-14 46-28 42-30 34Z")}${o("sl", -46, -34, 27)}${[[-40, -52, 2.6], [-30, -46, 2.2], [20, 14, 3], [36, 22, 2.6], [4, 2, 2.6]].map(([x, y, r]) => o("sld", x, y, r)).join("")}${el("sll", -58, -24, 13, 9)}${o("ink0", -58, -40, 4.4)}${o("ink0", -36, -42, 4.4)}${o("white", -59.4, -41.6, 1.5)}${o("white", -37.4, -43.6, 1.5)}${el("ink0", -60, -29, 4.6, 3.2)}${l("ink0", 1.8, "M-60-26C-60-21-66-20-69-22M-60-26C-59-21-53-20-50-23")}${l("sld", 1.2, "M-66-25L-84-28M-66-22L-83-18M-50-24L-34-22", ' opacity=".8"')}`;
const WALRUS = (arm = "") => `${p("wad", "M40 28C66 14 88 20 98 6C104 26 92 42 68 44Z")}${p("wa", "M-54 42C-64 0-44-44-8-46C30-48 62-4 66 34C66 46-46 48-54 42Z")}${p("wal", "M-46 40C-54 10-44-14-26-14C-4-12 14 16 14 40C-6 46-40 46-46 40Z")}${o("wa", -16, -56, 34)}${el("wal", -30, -46, 16, 13)}${el("wal", -6, -46, 16, 13)}${p("tusk", "M-32-38L-28 2L-22-38ZM-12-38L-4 2L-2-38Z")}${el("ink0", -19, -58, 6, 4)}${o("ink0", -34, -70, 4)}${o("ink0", -2, -70, 4)}${o("white", -35.2, -71.4, 1.4)}${o("white", -3.2, -71.4, 1.4)}${[[-38, -46], [-32, -42], [-26, -48], [-10, -48], [-4, -42], [4, -46]].map(([x, y]) => o("wad", x, y, 1.3)).join("")}${p("wad", "M20 16C36 18 46 34 44 46C28 48 16 38 14 26Z")}${arm}`;
const WAVING = p("wad", "M-46-8C-66-18-78-38-78-54C-64-54-46-40-38-24Z");
const CRAB = `${l("crabd", 4, "M-15 5L-26 12M-13 9L-20 17M15 5L26 12M13 9L20 17")}${l("crab", 5, "M-15-3L-26-13M15-3L26-13")}${p("crab", "M-33-15C-35-26-25-30-21-24L-27-19L-20-18C-21-10-31-9-33-15ZM33-15C35-26 25-30 21-24L27-19L20-18C21-10 31-9 33-15Z")}${el("crab", 0, 1, 18, 12)}${l("crabd", 2.6, "M-6-10V-17M6-10V-17")}${o("white", -6, -19, 4)}${o("white", 6, -19, 4)}${o("ink0", -6, -19, 2)}${o("ink0", 6, -19, 2)}${l("crabd", 2, "M-6 5C-3 8 3 8 6 5")}`;
/* A puffin walks with a card in its beak; he faces the way he goes. */
const TAG = (n) => `${rect("paperd", -13, -10, 30, 24, 3)}${rect("paper", -15, -12, 30, 24, 3)}${T(0, 7, 20, n, "ink0")}`;
const PUFFIN = (n, flip) => `${l("beak", 3.6, "M-4 14V21H-8M5 14V21H1")}${p("puf", "M-12-4C-12-22 10-22 14-4C17 10 8 17-1 17C-12 16-13 6-12-4Z")}${p("pufw", "M-11 2C-11-7-2-7 1 1C3 10 0 16-4 16C-10 14-11 8-11 2Z")}${o("puf", -2, -20, 11)}${p("pufw", "M-12-21C-11-28-1-28 1-20C0-13-9-12-12-17Z")}${p("beakd", "M-10-25C-20-25-24-19-24-15C-18-13-12-14-9-16Z")}${l("beak", 2.6, "M-16-24C-18-20-17-17-15-14")}${o("ink0", -5, -21, 2)}${n ? g(`translate(-33 -8) scale(${flip ? -1 : 1} 1)`, TAG(n)) : ""}`;
const WALK = (n, x, y, right = 1, s = 1) => g(`translate(${x} ${y}) scale(${right ? -s : s} ${s})`, PUFFIN(n, right));

/* ---------- The map: six islands and six piers ---------- */
const PIERS = ["M385 505L500 405", "M500 405L625 265", "M625 265L775 330", "M500 405C486 536 560 596 665 545", "M665 545C818 566 846 440 775 330", "M775 330L880 180"];
const ISLE = (x, y, a, b) => `${el("seal", x, y + 5, a + 11, b + 9, ' opacity=".6"')}${el("sandd", x, y + 6, a, b)}${el("sand", x, y + 2, a, b)}${el("landd", x, y, a * 0.82, b * 0.78)}${el("land", x, y - 3, a * 0.82, b * 0.78)}`;
const MAP = k("ne-map", `${rect("sea", -1500, -900, 4200, 2600)}${list(34, (i) => { const x = -40 + ((i * 233) % 1340), y = 24 + ((i * 131) % 590); return l(i % 3 ? "seal" : "sead", 3, `M${x} ${y}q9-7 18 0t18 0`, ' opacity=".7"'); })}${PIERS.map((d) => `${l("pierd", 26, d, ' transform="translate(0 5)" opacity=".55"')}${l("pierd", 25, d)}${l("pier", 20, d)}<path fill="none" stroke="${v("pierd")}" stroke-width="20" stroke-dasharray="2 9" opacity=".6" d="${d}"/>`).join("")}
${ISLE(392, 512, 80, 50)}${ISLE(500, 405, 42, 29)}${ISLE(625, 265, 42, 29)}${ISLE(665, 545, 44, 29)}${ISLE(775, 330, 42, 29)}${ISLE(880, 176, 72, 48)}
${g("translate(504 394)", CRAB)}${g("translate(625 254)", CRAB)}${k("ne-crabc", g("translate(668 534)", CRAB))}${g("translate(777 318)", CRAB)}
${g("translate(352 448) rotate(-6) scale(.2)", `${rect("paperd", 6, 7, 400, 280, 8)}${rect("paper", 0, 0, 400, 280, 8)}<use href="#~fi"/>`)}${g("translate(398 516) scale(.62)", SEAL)}${g("translate(884 166) scale(.68)", WALRUS())}
${k("ne-t0", `${WALK(0, 706, 296)}${WALK(0, 566, 334)}${WALK(0, 800, 470, 0)}`)}${k("ne-t2", `${k("ne-go2", WALK(1, 446, 440))}<circle cx="500" cy="400" r="58" fill="none" stroke="${v("lit")}" stroke-width="6"/>`)}
${k("ne-t5", `${WALK(1, 704, 290)}${WALK(2, 560, 545)}${WALK(3, 508, 480)}${WALK(4, 446, 440)}`)}
${k("ne-t6", `${WALK(0, 552, 536)}${k("ne-fall", g("translate(520 590) rotate(-16)", TAG(3)))}${l("seal", 4, "M494 604C506 612 532 612 546 602")}${l("white", 4, "M416 566C440 556 456 570 476 560M428 584C446 576 460 586 474 580", ' opacity=".85"')}`)}
${k("ne-t16", `${WALK(3, 436, 446)}${[[1, 806], [4, 844], [2, 882]].map(([n, x]) => g(`translate(${x} 84) scale(1.1)`, TAG(n))).join("")}${l("pierd", 4, "M712 546V504M760 546V504M712 508C726 514 746 514 760 508")}${g("translate(736 524) rotate(4)", TAG(3))}`)}`);

/* ---------- Two computers; what carries bits; and the globe ---------- */
const COMP = (x, y, s, inside = "") => g(`translate(${x} ${y}) scale(${s})`, `${rect("casd", -84, -62, 168, 116, 10)}${rect("cas", -84, -66, 168, 116, 10)}${rect("scr", -72, -54, 144, 92, 4)}${rect("cas", -14, 50, 28, 20)}${rect("casd", -46, 68, 92, 10, 4)}${inside}`);
const WIRE1 = `${l("casd", 34, "M346 130H560")}${l("wire", 13, "M560 130H640")}${[586, 609, 632].map((x) => o("lit", x, 130, 4.6)).join("")}`;
const GLASS1 = `${l("casd", 34, "M346 316H540")}${[-9, 0, 9].map((d) => `${l("glass", 5, `M540 ${316 + d * 0.5}C580 ${316 + d} 610 ${316 + d * 3} 640 ${316 + d * 3.4}`)}${o("lit", 642, 316 + d * 3.4, 6)}`).join("")}`;
const RADIO1 = `${l("casd", 8, "M370 546V468M346 546H394")}${o("hot", 370, 462, 9)}${[40, 78, 116, 154].map((r) => l("word", 5, `M${r1(370 + r * 0.8)} ${r1(462 - r * 0.6)}A${r} ${r} 0 0 1 ${r1(370 + r * 0.8)} ${r1(462 + r * 0.6)}`)).join("")}`;
const PAIR = k("ne-pair", `${PLAIN}${LESS(`${l("casd", 11, "M430 392V470C430 500 460 500 480 500H780C800 500 830 500 830 470V392")}${COMP(430, 300, 1.12)}${COMP(830, 300, 1.12)}${T(430, 306, 38, "0110", "word1")}${T(830, 306, 38, "0110", "word1")}`)}${MORE(WIRE1 + GLASS1 + RADIO1)}`);
const GLOBE = k("ne-globe", `${PLAIN}${o("deep", 636, 324, 232, ' opacity=".25"')}${o("globe", 630, 315, 232)}<g clip-path="url(#~gb)">${p("gland", "M400 210C440 130 520 96 590 110C610 150 570 176 560 210C510 236 500 280 460 276C424 268 394 240 400 210ZM520 330C570 316 612 352 606 400C586 456 560 520 530 510C508 452 484 372 520 330ZM700 140C760 120 850 170 876 250C840 270 800 246 770 262C730 250 690 236 696 200C704 176 684 156 700 140ZM706 296C760 280 806 320 796 370C776 430 748 462 728 450C708 406 680 336 706 296ZM820 430C850 424 868 446 850 470C824 480 806 450 820 430Z")}</g>
${["M480 200C560 120 680 130 740 200", "M560 404C600 330 680 320 740 360", "M470 240C480 320 520 350 560 404", "M770 232C800 280 780 310 740 360", "M740 360C790 390 820 420 836 448", "M560 404C640 500 760 510 836 448", "M770 232C800 206 830 214 846 240"].map((d) => l("lit", 4, d)).join("")}${[[480, 200], [740, 200], [560, 404], [740, 360], [470, 240], [770, 232], [836, 448], [846, 240]].map(([x, y]) => `${o("ink0", x, y, 9)}${o("lit", x, y, 6)}`).join("")}`);

/* ---------- An address here, and in Memory; and its 4 bytes ---------- */
const PLACE = k("ne-place", `${PLAIN}${LESS(`${rect("lit", 410, 128, 74, 54, 7)}${T(447, 168, 42, 6, "ink0")}${rect("boardl", 352, 190, 190, 132, 9)}${rect("pierd", 362, 200, 170, 112, 5)}${[0, 1, 2, 3].map((i) => `<circle cx="${386 + i * 41}" cy="256" r="13" fill="none" stroke="${v("line")}" stroke-width="6"/>`).join("")}${COMP(780, 256, 1.24)}${rect("lit", 672, 374, 216, 58, 7)}${T(780, 414, 36, "192.0.2.7", "ink0")}`)}${MORE(`${[["192", "1100 0000"], ["0", "0000 0000"], ["2", "0000 0010"], ["7", "0000 0111"]].map(([n, b], i) => { const y = 176 + i * 98; return `${rect("lit", 392, y - 48, 126, 68, 8)}${T(455, y, 46, n, "ink0")}${l("dim", 5, `M540 ${y - 14}H590`)}${p("dim", `M586 ${y - 25}L604 ${y - 14}L586 ${y - 3}Z`)}${T(748, y + 2, 46, b)}`; }).join("")}${T(630, 82, 46, "192.0.2.7")}`)}`);

/* ---------- The seal's drawing and her four cards; one card, large; and the crab's table ---------- */
const DRAW = k("ne-draw", `${PLAIN}${LESS(`${rect("paperd", 440, 62, 380, 266, 8)}${g("translate(434 54) scale(.95)", `${rect("paper", 0, 0, 400, 280, 8)}<use href="#~fi"/>`)}${[0, 1, 2, 3].map((i) => `${rect("paperd", 337 + i * 100, 387, 88, 78, 5)}${rect("paper", 333 + i * 100, 382, 88, 78, 5)}`).join("")}`)}${MORE(`${rect("paperd", 344, 36, 176, 126, 6)}${g("translate(338 30) scale(.44)", `${rect("paper", 0, 0, 400, 280, 14)}<use href="#~fi"/>${l("hot", 6, "M200 0V280M0 140H400", ' stroke-dasharray="16 12"')}`)}${CARD(1, 420, 190, 0.86, 0)}${CARD(2, 606, 190, 0.86, 0)}${CARD(3, 420, 326, 0.86, 0)}${CARD(4, 606, 326, 0.86, 0)}`)}${g("translate(846 540) scale(1.25)", SEAL)}`);
const BIG = k("ne-card", `${PLAIN}${rect("paperd", 416, 48, 440, 500, 12)}${rect("paper", 408, 38, 440, 500, 12)}${g("translate(428 58) scale(2)", PART(1))}${l("paperd", 3, "M408 352H848")}${o("ink0", 800, 90, 34)}${T(800, 107, 50, 1, "white")}${T(434, 420, 34, "to: 192.0.2.7", "ink0", "start")}${MORE(T(434, 490, 34, "from: 203.0.113.5", "ink0", "start"))}`);
const ARR = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `${l("pierd", 9, "M-24 0H12")}${p("pierd", "M8-16L30 0L8 16Z")}`);
const TABLE = k("ne-table", `${rect("sea", -1500, -900, 4200, 2600)}${el("sand", 630, 660, 520, 130)}${el("land", 630, 672, 440, 106)}${rect("pierd", 366, 330, 14, 210)}${rect("pierd", 880, 330, 14, 210)}${rect("pierd", 338, 66, 590, 296, 10)}${rect("pierl", 332, 58, 590, 296, 10)}${rect("lit", 346, 82, 562, 116, 8)}${rect("paper", 346, 214, 562, 116, 8)}${T(368, 153, 37, "192.0.2.7", "ink0", "start")}${T(368, 285, 37, "203.0.113.5", "ink0", "start")}${ARR(740, 140, -48)}${ARR(826, 140, 48)}${ARR(782, 272, 138)}${g("translate(630 480) scale(2.5)", CRAB)}`);

/* ---------- What the walrus has ---------- */
const SLOT = (i) => 330 + i * 152, HS = 0.72;
const HALL = k("ne-hall", `${rect("sea", -1500, -900, 4200, 2600)}${el("sand", 630, 640, 640, 190)}${el("land", 630, 650, 560, 160)}${g("translate(660 526) scale(1.62)", WALRUS())}
${k("ne-row", `${[1, 4, 2].map((n, i) => CARD(n, SLOT(i), 96, HS)).join("")}${k("ne-gap", `<rect x="${SLOT(3)}" y="96" width="144" height="127" rx="6" fill="none" stroke="${v("ink")}" stroke-width="4" stroke-dasharray="11 9"/>${T(SLOT(3) + 72, 180, 60, "?")}`)}${k("ne-last", CARD(3, SLOT(3), 96, HS))}`)}
${k("ne-whole", `${rect("paperd", 452, 40, 372, 264, 6)}${g("translate(444 30)", [1, 2, 3, 4].map((n) => CARD(n, ((n - 1) % 2) * 186, n > 2 ? 132 : 0, 0.93, 0)).join(""))}`)}`);

/* ---------- The rules, and computers of every kind; the list of names ---------- */
const TICK = (x, y) => l("lit", 8, `M${x} ${y}l10 12l20-26`);
const RULES = k("ne-rules", `${PLAIN}${LESS(`${rect("boardl", 334, 70, 592, 470, 12)}${rect("board", 348, 84, 564, 442, 6)}${TICK(380, 160)}${TICK(380, 306)}${TICK(380, 452)}${[1, 2, 3].map((n, i) => g(`translate(${500 + i * 84} 156) scale(1.7)`, TAG(n))).join("")}${rect("paper", 456, 254, 404, 96, 6)}${T(474, 296, 28, "to: 192.0.2.7", "ink0", "start")}${T(474, 334, 28, "from: 203.0.113.5", "ink0", "start")}${g("translate(520 446) scale(1.7)", TAG(1))}${l("chalk", 6, "M586 432H690M690 460H586")}${p("chalk", "M686 420L708 432L686 444ZM590 448L568 460L590 472Z")}${rect("paper", 730, 416, 92, 60, 4)}${l("tick1", 7, "M756 446l12 12l24-28")}`)}
${MORE(`${l("casd", 8, "M414 300C420 440 560 470 640 400M640 400C720 480 800 450 826 380M414 300C520 130 740 110 826 190")}${rect("casd", 360, 176, 108, 196, 16)}${rect("cas", 356, 172, 108, 196, 16)}${rect("scr", 366, 192, 88, 146, 4)}${o("scr", 410, 353, 7)}${rect("casd", 548, 262, 186, 126, 9)}${rect("cas", 548, 258, 186, 126, 9)}${rect("scr", 560, 270, 162, 100, 3)}${p("casd", "M528 388H754L772 412H510Z")}${rect("casd", 782, 144, 136, 292, 9)}${rect("cas", 778, 140, 136, 292, 9)}${list(6, (i) => `${rect("casd", 792, 158 + i * 44, 108, 32, 4)}${o("lit", 806, 174 + i * 44, 4)}${o("glass", 820, 174 + i * 44, 4)}`)}`)}`);
const NAMESV = k("ne-list", `${PLAIN}${LESS(`${rect("casd", 452, 118, 372, 372, 12)}${rect("cas", 444, 110, 372, 372, 12)}${rect("casd", 444, 110, 44, 372, 10)}${rect("paper", 524, 190, 256, 104, 6)}${T(652, 254, 40, "names", "ink0")}`)}${MORE(`${rect("casd", 332, 148, 604, 316, 10)}${rect("paper", 326, 140, 604, 316, 10)}${rect("lit", 338, 176, 580, 104, 6)}${l("paperd", 3, "M628 152V444M338 298H918")}${T(352, 240, 31, "walrus.example", "ink0", "start")}${T(646, 240, 34, "192.0.2.7", "ink0", "start")}${T(352, 384, 31, "seal.example", "ink0", "start")}${T(646, 384, 34, "203.0.113.5", "ink0", "start")}`)}`);

/* ---------- The sea floor ---------- */
const BED = "C404 108 406 152 418 232C430 322 444 440 502 502C530 530 562 548 602 548H658C698 548 730 530 758 502C816 440 830 322 842 232C854 152 856 108 920 108";
/* The points of the bed where the four lights stand, worked out from its curves. */
const on3 = (q, t) => [0, 1].map((i) => r1((1 - t) ** 3 * q[0][i] + 3 * (1 - t) ** 2 * t * q[1][i] + 3 * (1 - t) * t * t * q[2][i] + t ** 3 * q[3][i]));
const LEFT = on3([[418, 232], [430, 322], [444, 440], [502, 502]], 0.9), LIGHTS = [LEFT, [576, 545.6], [684, 545.6], [1260 - LEFT[0], LEFT[1]]];
const CAB = `M340 108${BED}`, SEA = k("ne-sea", `${rect("sky", -1500, -900, 4200, 1300)}<rect x="-1500" y="152" width="4200" height="1500" fill="url(#~dp)"/>${l("white", 4, `M340 152${"q15-8 30 0t30 0".repeat(10)}`, ' opacity=".7"')}
${p("sand", `M-1500 108H340${BED}H2700V1700H-1500Z`)}${p("sandd", "M-1500 300C-300 320 200 330 330 420C420 540 520 598 630 598S840 540 930 420C1060 330 1560 320 2700 300V1700H-1500Z", ' opacity=".45"')}${p("land", "M-1500 104H340C372 106 390 112 398 134C300 126-300 124-1500 124ZM920 104H2700V124C1500 124 960 126 862 134C870 112 888 106 920 104Z")}
${[[536, 536], [716, 536]].map(([x, y]) => l("weed", 6, `M${x} ${y}C${x - 14} ${y - 30} ${x + 12} ${y - 44} ${x - 2} ${y - 80}M${x + 14} ${y + 4}C${x + 26} ${y - 20} ${x + 8} ${y - 36} ${x + 20} ${y - 58}`)).join("")}
${g("translate(630 516) scale(.86)", p("star", "M0-22L7-7L23-6L11 5L15 21L0 12L-15 21L-11 5L-23-6L-7-7Z"))}${g("translate(0 -7)", `${l("cable", 15, CAB)}${l("cablel", 4, CAB, ' transform="translate(0 -3)"')}`)}${MORE(k("ne-run", l("lit", 19, CAB, ' pathLength="1000" stroke-dasharray=".1 95 .1 91.3 .1 94.7 .1 2000" stroke-dashoffset="-359" transform="translate(0 -7)"')) + LIGHTS.map(([x, y0], i) => { const y = y0 - 7, n = i + 1; return k("ne-light", `${o("lit", x, y, 20, ' opacity=".4"')}${o("lit", x, y, 10)}${T(x + [24, 0, 0, -24][i], y - 28, 26, n, "white")}`); }).join(""))}
${g("translate(508 244) scale(.62)", "<use href=\"#~fi\"/>")}${[[690, 220, 6], [704, 196, 4], [478, 330, 5], [490, 300, 3.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("white")}" stroke-width="2" opacity=".7"/>`).join("")}
${g("translate(362 82) scale(-.6 .6)", SEAL)}${g("translate(898 82) scale(.62)", WALRUS(WAVING))}`);

const VIEWS = { map: MAP, pair: PAIR, globe: GLOBE, place: PLACE, draw: DRAW, card: BIG, table: TABLE, hall: HALL, rules: RULES, list: NAMESV, sea: SEA };
const NAMES = { pair: MORE(`${T(770, 139, 30, "electricity")}${T(770, 325, 30, "light")}${T(770, 482, 30, "radio")}`), place: LESS(`${T(447, 104, 27, "in Memory")}${T(780, 104, 27, "here")}`) };
const stop = (at, c, q = 1) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
export const svg = `<svg class="ne-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><g id="~fi">${FISH}</g><clipPath id="~q"><rect width="200" height="140"/></clipPath><clipPath id="~gb"><circle cx="630" cy="315" r="232"/></clipPath><linearGradient id="~dp" gradientUnits="userSpaceOnUse" x1="0" y1="152" x2="0" y2="540">${stop(0, "deep2")}${stop(1, "deep")}</linearGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("ne-names", Object.entries(NAMES).map(([n, s]) => k(`ne-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ne-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--ne-ink0:#1B1A2A;--ne-word1:#2F6FB3;--ne-tick1:#3F8F5F;--ne-sky:#CFE6F2}[data-theme="dark"] ${S}{${vars(DARK)};--ne-sky:#33506E}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)};--ne-sky:#CFE6F2}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))};--ne-sky:light-dark(#CFE6F2,#33506E)}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .ne-names text{font-family:ui-sans-serif,system-ui,sans-serif}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.ne-${n}`).join()},.ne-more,.ne-t0,.ne-t2,.ne-t5,.ne-t6,.ne-t16,.ne-last,.ne-whole,${Object.keys(NAMES).map((n) => `.ne-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.ne-${n}`, SHOW)).join("")}${Object.keys(NAMES).map((n) => on("view", [n], `.ne-n${n}`, SHOW)).join("")}
${on("step", [1], ".ne-more", SHOW)}${on("step", [1], ".ne-less", HIDE)}${["0", "2", "5", "6", "16"].map((n) => on("t", [n], `.ne-t${n}`, SHOW)).join("")}
${on("got", [4], ".ne-last", SHOW)}${on("got", [4], ".ne-gap", HIDE)}${on("got", ["all"], ".ne-whole", SHOW)}${on("got", ["all"], ".ne-row", HIDE)}
${live("t", 2, ".ne-go2", "animation:ne-go2 1.6s linear 1")}${live("t", 6, ".ne-fall", "animation:ne-fall 2.2s ease-in-out 1")}${live("got", 4, ".ne-last", "animation:ne-last 1.2s ease-out 1")}${S}.is-live${sel("view", "sea")}${sel("step", 1)} .ne-light{animation:ne-light 4s step-end 1}${S} .ne-run{opacity:0}${S}.is-live${sel("view", "sea")}${sel("step", 1)} .ne-run{animation:ne-run 4s step-end 1}${S}.is-live${sel("view", "sea")}${sel("step", 1)} .ne-run path{animation:ne-go 4s ease-out 1}
@keyframes ne-go2{0%{transform:translate(-44px,40px)}}@keyframes ne-fall{0%{transform:translate(0,-62px) rotate(0)}40%{transform:translate(16px,-40px)}70%{transform:translate(-10px,-18px)}}@keyframes ne-last{0%{transform:translate(120px,0);opacity:0}}@keyframes ne-light{0%{opacity:0}100%{opacity:1}}@keyframes ne-run{0%{opacity:1}100%{opacity:0}}@keyframes ne-go{0%{stroke-dashoffset:-1000}100%{stroke-dashoffset:-359}}
${S}${sel("names", "off")} .ne-names{opacity:0}${S}[data-box="narrow"] .ne-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "map", t: "0", step: 0, got: 3 };
export const story = {
  id: "networks", title: "Networks", after: "", ages: "Age 11 and up", grain: "line",
  about: "A seal sends a drawing of a fish to a walrus in four parts, by puffins, piers, and crabs who read the address.",
  start: { set: { ...START }, look: "Six small green islands in a calm sea on a bright morning, joined by long wooden piers. On the nearest a seal sits beside her drawing of a fish. On the farthest a walrus looks out to sea. On each of the four islands between them stands a crab, and puffins wait on the piers." },
  pages: [
    { lines: ["A network is 2 or more computers that can send bits to each other."], beats: [
      b(0, 6, { view: "pair" }, "Here are two computers and a cable between them. That is a network already, a very small one.", "", "turn"),
      b(0, 13, { step: 1 }, "Bits can go as electricity in a wire, as light in a thread of glass, or as radio. The Internet is mostly wires and glass, and radio is often only the first or last few steps.", "", "pop")] },
    { lines: ["The Internet is a network of networks that reaches around the whole world."], beats: [
      b(0, 6, { view: "map", step: 0 }, "Each island is a small network of its own, and the piers join them into a large one. Nobody owns the whole of it.", "", "turn"),
      b(0, 12, { view: "globe" }, "The Internet is not the web. The web is pages, and it is one of many things that use the Internet. It comes in the next unit.", "", "bright")] },
    { lines: ["A computer on it has an address, such as 192.0.2.7."], beats: [
      b(0, 6, { view: "place" }, "In Memory an address was the number of a place inside one computer. Here it is the number of a whole computer on the network.", "", "turn"),
      b(0, 9, { step: 1 }, "The walrus's computer has this one. It is 4 bytes, written as 4 numbers from 0 to 255, with dots between them. There are newer, longer addresses too.", "", "pop")] },
    { lines: ["A long message is cut into packets, and each packet gets a number."], beats: [
      b(0, 6, { view: "draw", step: 0 }, "The seal wants to send the walrus her drawing. She keeps it, and copies it in 4 parts onto 4 cards. In a computer each packet is a run of bits, and weighs nothing.", "", "turn"),
      b(0, 12, { step: 1 }, "Card 1 has the top left, 2 the top right, 3 the bottom left, and 4 the bottom right.", "", "pop")] },
    { lines: ["Each packet also says where it is going (to: 192.0.2.7)."], beats: [
      b(0, 7, { view: "card", step: 0 }, "The seal writes the walrus's address on every card. A packet travels by itself, so each one needs it.", "", "turn"),
      b(0, 9, { step: 1 }, "Each card also has her own address on it (from: 203.0.113.5), so that an answer can come back.", "", "pop")] },
    { lines: ["A router reads the address, and passes the packet on toward it."], beats: [
      b(0, 4, { view: "map", t: "2", step: 0 }, "On each island between them a crab stands for a router. A router is a computer that joins networks.", "", "turn"),
      b(0, 11, { view: "table" }, "It has a table that says which pier leads toward which address. It needs only the address to do this, and not the drawing. Then the next router does the same.", "", "pop")] },
    { lines: ["Packets can go different ways, and arrive out of order: 1, 4, 2."], beats: [
      b(0, 4, { view: "map", t: "5" }, "Cards 1 and 4 go by the upper piers, and cards 2 and 3 by the lower ones, which are longer. A router can send packets by two ways, so that neither gets too full.", "", "turn"),
      b(0, 12, { view: "hall" }, "Card 4 left after card 2, and came before it. That does no harm. But where is card 3?", "", "low")] },
    { lines: ["If a packet is lost, the sender can send a new copy."], beats: [
      b(0, 4, { view: "map", t: "6" }, "A gust took card 3 out of a puffin's beak, and it fell in the sea. The puffin is dry and well. In a network, a packet may be dropped when a router has too many at once.", "", "low"),
      b(0, 11, { t: "16" }, "The walrus sends a short note back for each card that comes. No note came for card 3, so the seal copies that part again, and sends it. A crab has hung the wet card up to dry.", "", "pop")] },
    { lines: ["At the end the numbers show the right order: 1, 2, 3, 4."], beats: [
      b(0, 7, { view: "hall", got: 4 }, "Now all 4 cards have come: 1, 4, 2, and last of all 3. The walrus lays them out by their numbers.", "", "turn"),
      b(0, 12, { got: "all" }, "The drawing is whole, and the seal still has hers. It is a fish!", "", "bright")] },
    { lines: ["A protocol is a set of rules that computers follow to exchange messages."], beats: [
      b(0, 6, { view: "rules" }, "Number every packet. Write both addresses on it. Send a note back for each one that comes. Rules like these are a protocol.", "", "turn"),
      b(0, 12, { step: 1 }, "Computers of every kind can talk across the Internet, because they all follow the same protocols.", "", "pop")] },
    { lines: ["People use names, such as walrus.example, and computers look up the address."], beats: [
      b(0, 5, { view: "list", step: 0 }, "A name is easier for people than a number. This one is made up: names that end in .example are kept for examples.", "", "turn"),
      b(0, 11, { step: 1 }, "The seal's computer asks another computer, which has a list of names, and the answer comes back: 192.0.2.7. Then the packets can go.", "", "bright")] },
    { lines: ["Long cables on the sea floor carry messages from land to land."], beats: [
      b(0, 5, { view: "sea", step: 0 }, "Here is one, lying on the sand. It is about as thick as a garden hose, and the bits go through it as light, in threads of glass.", "", "turn"),
      b(0, 11, { step: 1 }, "The walrus is sending an answer. He has drawn a seal, and it goes by in packets, 1, 2, 3, 4, on its way to her.", "The clear sea, seen from the side. On the sandy floor a long cable runs from one island to the next, and four small lights go along it. Above it swims a real fish, the very shape of the one in the drawing, and a starfish lies near. On the right shore the walrus waves, and on the left one the seal looks across to him.", "bright")] },
  ],
  cover: { ...START, t: "5" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
