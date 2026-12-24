/* The web: the sixth and last unit of How computers work (plans/stories-and-courses.md).

   A hare by a pond has a window in a wooden frame, which stands for her browser. A stork keeps a shelf of pages, and
   his house stands for a server. The four pages of the unit are written once, in PAGES, and the browser's picture and
   the text with its tags are both drawn from them, so that the two always agree. Paper is light in both themes, and
   on it a tag, a word, and an address keep one color each. 404 is a plain card in the colors of 200.

   The state, on the root:
     data-view    pond, hills, shelf, win, addr, code, tag, link, way, frog, desk, eve
     data-step    0, 1                  the second part of a picture
     data-s       0, copy, 200, 404     what goes on at the stork's shelf
     data-pg      none, frogs, toads, goose     the page in the hare's window
     data-part    0, 1, 2, 3            how far the address is taken apart
     data-lit     0, p, h               the part of the page that is lit, in the text and in the window
     data-names   off                   the check takes the names away

   Every address ends in .example, a name that is kept for examples, and none can be pressed. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--we-${n})`;
const LIGHT = { sky: "#CDE7F3", hill: "#B5D69A", hill2: "#97C27B", grass: "#83B563", grassd: "#69994C", pond: "#7FC0DC", pondd: "#5FA5C6", pondl: "#BFE3F0", pad: "#5E9E54", padd: "#467D40", reed: "#7A9A4A", wall: "#F6E6C8", walld: "#E3CDA4", brick: "#D9A27A", floor: "#C08F62", roof: "#C05F48", roof2: "#5B7FA8", roof3: "#C99236", roofd: "#7D4334", wood: "#A5744B", woodd: "#7B5334", woodl: "#C69468", glow: "#FFF6D8", page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C", paper: "#FFFDF4", paperd: "#D5CDB8", lit: "#FFD65C",
  ha: "#B98452", had: "#8F6038", hal: "#E9CDA6", ear: "#E3A58F", fr: "#6DB04A", frd: "#4C8635", frl: "#DDEBAA", gold: "#F2C744", white: "#FBFAF7", whited: "#D6DAE2", black: "#2E3240", bill: "#DB5138", orange: "#EF9437", orangd: "#C46F22", casd: "#384760", cas: "#4F6180", cable: "#3B4558", t1: "#2F6FB3", t2: "#D0643A", t3: "#8A5AA8", flower: "#F29BB2" };
const DARK = { sky: "#3A5E7E", hill: "#5F8560", hill2: "#4E7351", grass: "#4A7044", grassd: "#3A5A36", pond: "#36708E", pondd: "#2A5A76", pondl: "#7FAEC4", pad: "#4C8446", padd: "#386637", reed: "#6A8544", wall: "#C9B690", walld: "#AE9A74", brick: "#A8784F", floor: "#85603F", roof: "#A24D39", roof2: "#4A6B91", roof3: "#A87A2C", roofd: "#653629", wood: "#8A6040", woodd: "#5F412A", woodl: "#A97C56", glow: "#FBEFC8", page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8", paper: "#EFEBDD", paperd: "#B3AB95", lit: "#FFD04E",
  ha: "#A47346", had: "#7A5130", hal: "#D6B98F", ear: "#CB8F7B", fr: "#5F9E40", frd: "#41742D", frl: "#CBD998", gold: "#DDB23A", white: "#EAE7E1", whited: "#BFC3CC", black: "#20232E", bill: "#C2452E", orange: "#D97F2A", orangd: "#A85D1C", casd: "#4A5974", cas: "#6B7D9C", cable: "#8794AC", t1: "#7FB4EA", t2: "#F0936B", t3: "#C79BE0", flower: "#D9849C" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--we-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const use = (id, t) => `<use href="#~${id}" transform="${t}"/>`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const SANS = ' class="we-sans"';
const PLAIN = rect("page", -1500, -900, 4200, 2600), SKY = rect("sky", -1500, -900, 4200, 2600);
const MORE = (s) => k("we-more", s), LESS = (s) => k("we-less", s);
const SHEET = (x, y, w, h, r = 6) => rect("paperd", x + 5, y + 6, w, h, r) + rect("paper", x, y, w, h, r);

/* ---------- The four pages: once, and drawn two ways ---------- */
const PAGES = {
  frogs: ["https://pond.example/frogs", ["h1", "Frogs"], ["p", "Frogs can jump."], ["p", "They lay their eggs in water."], ["a", "Toads", "/toads"]],
  toads: ["https://pond.example/toads", ["h1", "Toads"], ["p", "Toads are amphibians, and so are frogs."], ["a", "Frogs", "/frogs"]],
  goose: ["https://goose.example/frogs", ["h1", "Frogs"], ["p", "Frogs have feathers."]],
  hare: ["https://hare.example/pond", ["h1", "The frogs in my pond"], ["p", "Three frogs live here."], ["a", "More about frogs", "https://pond.example/frogs"]],
};
/* As text: tags in one color, words in the dark ink, and the address in a third. */
const span = (c, s) => `<tspan fill="${v(c)}">${esc(s)}</tspan>`;
const open = ([t, , at]) => (at ? `${span("tag", "<a href=\"")}${span("adr", at)}${span("tag", "\">")}` : span("tag", `<${t}>`));
const line = (x, y, s, part) => T(x, y, s, `${open(part)}${esc(part[1])}${span("tag", `</${part[0]}>`)}`, "ink0", "start");
/* As the browser draws it: no tag is seen. */
const drawn = (x, y, q, parts) => { let at = y; return parts.map(([t, s]) => { const z = (t === "h1" ? 46 : 27) * q; at += (t === "h1" ? 46 : 48) * q; const c = t === "a" ? "url" : "ink0"; return T(x, at, r1(z), s, c, "start", `${t === "h1" ? SANS : ' class="we-sans we-body"'}${t === "a" ? ' text-decoration="underline"' : ""}`); }).join(""); };

/* ---------- The animals ---------- */
/* The hare sits and looks to the right. */
const HARE = (arm = "") => `${el("white", -47, -16, 13, 12)}${p("had", "M0-118C-24-140-34-172-26-192C-8-182 8-150 12-122Z")}${p("black", "M-31-174C-31-182-29-188-26-192C-18-188-11-181-6-173Z")}${p("ha", "M-44 0C-60-34-42-82-4-90C26-92 38-62 36-34C36-16 38-6 40 0Z")}${p("hal", "M20-82C38-66 40-34 34-8C24-20 14-56 20-82Z")}${el("had", -17, -23, 28, 23)}${el("ha", -15, -25, 25, 20)}${p("had", "M-34 1C-32-11 16-13 28-5C32-1 31 2 27 2H-32Z")}${p("ha", "M20-52C32-50 40-30 39-8L46-4C48 0 46 2 42 2H28C28-14 20-34 20-52Z")}${p("ha", "M4-114C-10-142-10-176 4-194C20-180 26-146 22-116Z")}${p("ear", "M8-122C0-144 0-164 6-178C14-164 18-144 16-122Z")}${p("black", "M-4-176C-2-184 0-189 4-194C10-189 14-182 17-175C10-179 3-180-4-176Z")}${el("ha", 20, -104, 28, 23)}${el("hal", 38, -97, 15, 12)}${el("hal", 25, -112, 10, 9)}${o("ink0", 27, -111, 6.4)}${o("white", 29.4, -113.6, 2.2)}${p("ink0", "M47-105C52-107 56-104 54-101C52-98 47-100 47-105Z")}${l("had", 2, "M50-99C48-93 42-91 37-92")}${l("had", 1.2, "M42-96L62-92M42-94L60-86", ' opacity=".7"')}${arm}`;
const WRITE = `${p("ha", "M14-66C30-68 52-60 66-48C70-42 64-36 57-39C42-46 24-46 14-50Z")}${g("translate(63 -44) rotate(28)", `${rect("lit", -3.5, -34, 7, 40)}${p("hal", "M-3.5 6H3.5L0 15Z")}${p("ink0", "M-1.5 11H1.5L0 15Z")}`)}`;
/* The stork stands and looks to the left. */
const STORK = `${l("bill", 6, "M-2-92V0M16-90V0M-2 0H-18M16 0H0")}${p("black", "M30-136C66-134 100-112 114-86C84-80 44-86 14-102Z")}${p("white", "M-44-132C-36-160 26-160 62-128C52-98 12-84-16-90C-38-96-48-112-44-132Z")}${p("whited", "M-10-134C20-146 48-138 62-126C46-106 14-100-4-108C-14-114-18-126-10-134Z")}${p("white", "M-46-118C-60-146-62-176-54-208L-30-206C-34-178-28-158-10-142Z")}${o("white", -42, -214, 19)}${p("bill", "M-54-224C-86-220-114-210-138-196C-110-198-82-200-54-204Z")}${l("roofd", 1.8, "M-128-198C-104-206-80-210-56-213C-52-212-50-209-48-206")}${o("ink0", -46, -219, 4)}${o("white", -47.4, -220.6, 1.4)}`;
/* The goose looks to the right, with her head up. */
const GOOSE = `${l("orange", 6, "M-10-12V0H6M12-12V0H28")}${p("white", "M-86-58C-66-54-50-66-22-66C10-68 30-60 34-46C44-24 24-6 2-6C-40-4-72-22-86-58Z")}${p("whited", "M-62-46C-34-58-2-54 12-42C0-24-34-22-62-46Z")}${p("white", "M10-44C28-62 26-92 26-120L50-118C52-86 52-50 32-26Z")}${o("white", 40, -124, 17)}${p("orange", "M53-134C70-132 82-124 84-118C76-114 62-114 52-116Z")}${l("orangd", 1.8, "M82-119C70-122 60-120 54-121")}${o("ink0", 43, -129, 3.6)}${o("white", 44.2, -130.4, 1.2)}`;
/* The frog sits and faces us; `e` is where it looks. */
const FROG = (e = 0) => `${p("frd", "M-30 2C-70 8-72-34-40-38L-22-6ZM30 2C70 8 72-34 40-38L22-6Z")}${p("fr", "M-32 0C-62 4-64-28-40-34L-24-8ZM32 0C62 4 64-28 40-34L24-8Z")}${p("fr", "M-36 2C-46-34-34-66 0-66C34-66 46-34 36 2C20 8-20 8-36 2Z")}${p("frl", "M-22 3C-28-20-18-36 0-36C18-36 28-20 22 3C10 6-10 6-22 3Z")}${[-1, 1].map((s) => `${o("fr", s * 21, -65, 14)}${o("gold", s * 21, -66, 10)}${el("ink0", s * 21 + e, -66, 6, 4)}${o("white", s * 21 + e - 2, -68, 1.7)}${l("frd", 5, `M${s * 20} 0L${s * 32} 6M${s * 20} 0L${s * 22} 8M${s * 20} 0L${s * 12} 7`)}${el("frd", s * 34, -28, 3, 6)}`).join("")}${l("frd", 3, "M-30-46C-14-32 14-32 30-46")}${o("frd", -5, -52, 1.6)}${o("frd", 5, -52, 1.6)}`;
const PAD = (x, y, a, b) => `${el("padd", x, y + 4, a, b)}${el("pad", x, y, a, b)}${p("pond", `M${x} ${y}L${x + a * 0.9} ${y + b * 0.62}L${x + a * 0.5} ${y + b * 1.1}Z`)}${l("padd", 1.6, `M${x} ${y}L${x - a * 0.7} ${y - b * 0.3}M${x} ${y}L${x - a * 0.4} ${y + b * 0.7}M${x} ${y}L${x + a * 0.4} ${y - b * 0.7}`, ' opacity=".7"')}`;

/* ---------- A small house, with pages in its windows ---------- */
const LEAF = `${rect("paper", 0, 0, 26, 32, 2)}${rect("ink0", 5, 5, 12, 4, 1)}${[14, 19, 24].map((y) => rect("paperd", 5, y, 16, 2.4)).join("")}`;
const HOME = (roof) => `${rect("wall", -52, -62, 104, 62)}${rect("walld", -52, -8, 104, 8)}${rect("brick", 26, -106, 16, 30)}${p(roof, "M-66-58L0-112L66-58Z")}${p("roofd", "M-66-58H66V-52H-66Z", ' opacity=".5"')}${rect("woodd", -46, -50, 60, 40, 3)}${rect("glow", -43, -47, 54, 34, 2)}${use("lf", "translate(-41 -46)")}${use("lf", "translate(-13 -46)")}${rect("woodd", 22, -38, 22, 38, 2)}${o("lit", 39, -18, 2)}`;
const HOUSE = (n, x, y, s = 1) => use(`h${n}`, `translate(${x} ${y}) scale(${s})`);

/* ---------- The house by the pond, by day and at evening ---------- */
const BLOOM = (x, y, c) => `${l("grassd", 2, `M${x} ${y}V${y + 12}`)}${[0, 1, 2, 3, 4].map((i) => o(c, x + 4 * Math.cos(i * 1.257), y + 4 * Math.sin(i * 1.257), 3)).join("")}${o("lit", x, y, 2.4)}`;
const POND = k("we-pond", `${SKY}${p("hill", "M-1500 330C-600 250-100 200 200 280C420 330 560 210 780 240C1000 270 1100 190 1400 240C1800 300 2300 280 2700 320V1700H-1500Z")}${p("hill2", "M-1500 400C-500 330 60 330 330 360C640 390 760 320 1010 340C1300 360 1900 350 2700 390V1700H-1500Z")}${p("grass", "M-1500 470C-400 440 300 440 700 446C1100 440 1700 450 2700 470V1700H-1500Z")}
${el("grassd", 806, 546, 182, 66)}${el("pond", 806, 543, 172, 58)}${l("pondl", 3, "M694 520q10-6 20 0t20 0M870 574q10-6 20 0t20 0M760 584q10-6 20 0t20 0M900 520q9-6 18 0t18 0")}${[[936, 498], [950, 508], [962, 500]].map(([x, y]) => `${l("reed", 4, `M${x} ${y + 34}V${y - 34}`)}${l("woodd", 9, `M${x} ${y - 30}V${y - 50}`)}`).join("")}
${[[180, 540, "flower"], [262, 590, "white"], [1080, 560, "flower"], [1160, 520, "white"], [90, 590, "white"], [672, 606, "flower"], [352, 566, "white"], [392, 596, "flower"], [1030, 604, "white"]].map((q) => BLOOM(...q)).join("")}
${k("we-dusk", `<rect x="-1500" y="-900" width="4200" height="2600" fill="${v("night")}" opacity=".62"/>${[[380, 60], [470, 34], [610, 70], [700, 30], [90, 80], [220, 40], [1010, 54], [1130, 100], [930, 40]].map(([x, y]) => o("glow", x, y, 2.6)).join("")}${o("glow", 852, 74, 26)}${HOUSE(2, 790, 262, 0.72)}${HOUSE(3, 900, 250, 0.44)}${HOUSE(1, 1080, 236, 0.4)}${HOUSE(3, 180, 268, 0.4)}
${l("lit", 3.4, "M612 330C660 292 700 306 772 236")}${l("t2", 3, "M786 236C820 262 850 262 890 236")}${l("t1", 3, "M902 236C960 270 1020 256 1072 226")}${l("t2", 3, "M172 254C240 300 420 262 520 274")}`)}
${rect("wall", 352, 236, 296, 268)}${rect("walld", 352, 236, 14, 268)}${rect("walld", 634, 236, 14, 268)}${rect("floor", 352, 494, 296, 14)}${rect("brick", 558, 108, 34, 74)}${p("roof", "M326 244L500 116L674 244Z")}${p("roofd", "M326 244H674V256H326Z")}
${rect("woodd", 446, 264, 182, 138, 5)}${rect("glow", 455, 273, 164, 120, 2)}${l("woodd", 2, "M455 292H619")}${rect("wood", 437, 400, 200, 10, 3)}${rect("woodl", 446, 440, 186, 12, 3)}${rect("wood", 456, 452, 12, 44)}${rect("wood", 610, 452, 12, 44)}${rect("casd", 520, 432, 70, 8, 3)}
${k("we-day", `${g("translate(406 496) scale(.86)", HARE())}${PAD(790, 552, 50, 16)}${g("translate(790 552) scale(.78)", FROG())}${PAD(888, 540, 30, 9)}${PAD(716, 546, 26, 8)}`)}
${k("we-night", `${T(462, 286.5, 9.6, PAGES.hare[0], "ink0", "start")}${drawn(462, 300, 0.31, PAGES.hare.slice(1))}${rect("walld", 648, 492, 60, 18, 3)}${g("translate(676 493) scale(.66)", HARE())}${[[742, 566], [812, 540], [880, 566]].map(([x, y]) => `${PAD(x, y, 38, 11)}${g(`translate(${x} ${y}) scale(.56)`, FROG(-4))}`).join("")}`)}`);

/* ---------- Five houses, and the threads from page to page ---------- */
const TH = (c, x, y, X, Y, d) => `${l(c, 4, `M${x} ${y}Q${(x + X) / 2} ${Math.max(y, Y) + d} ${X} ${Y}`)}${o(c, x, y, 5)}${o(c, X, Y, 5)}`;
const HILLS = k("we-hills", `${SKY}${p("hill", "M-1500 260C-500 190 100 130 330 214C460 262 520 160 640 152C770 150 800 240 930 214C1200 150 1900 190 2700 250V1700H-1500Z")}${p("hill2", "M-1500 420C-400 360 200 340 430 330C620 330 700 400 860 330C1100 300 1800 340 2700 400V1700H-1500Z")}${p("grass", "M-1500 560C-300 500 260 520 460 510C640 500 700 570 840 540C1100 500 1900 520 2700 560V1700H-1500Z")}
${HOUSE(1, 424, 250, 1.05)}${HOUSE(2, 636, 176, 1.05)}${HOUSE(3, 838, 252, 1.05)}${HOUSE(2, 466, 532, 1.25)}${HOUSE(1, 784, 564, 1.25)}${[[120, 246, 0.6], [1130, 206, 0.6]].map(([x, y, s]) => HOUSE(3, x, y, s)).join("")}
${MORE(`${TH("t1", 424, 218, 608, 144, 46)}${TH("t2", 638, 144, 808, 220, 44)}${TH("t3", 394, 218, 430, 494, -30)}${TH("t2", 466, 494, 746, 526, 40)}${TH("t1", 838, 220, 784, 526, -20)}${TH("t3", 466, 484, 808, 212, -40)}`)}`);

/* ---------- The stork's room: a shelf with three places ---------- */
const LEAF2 = (x, y, h, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${SHEET(0, 0, 112, 132, 4)}${T(12, 34, 25, h, "ink0", "start", SANS)}${[54, 72, 90, 108].map((q, i) => rect("paperd", 12, q, [86, 78, 86, 48][i], 7, 2)).join("")}`);
const TAB = (x, t) => `${rect("lit", x - 58, 292, 116, 38, 5)}${T(x, 320, 27, t, "ink0")}`;
const QA = (q, n, extra) => `${SHEET(352, 426, 156, 62)}${T(430, 467, 32, q, "ink0")}${l("woodd", 7, "M526 457H560")}${p("woodd", "M556 444L580 457L556 470Z")}${SHEET(596, 408, 130, 98)}${T(661, 475, 54, n, "ink0")}${extra}`;
const SHELF = k("we-shelf", `${rect("wall", -1500, -900, 4200, 2600)}${rect("walld", -1500, 560, 4200, 14)}${rect("floor", -1500, 574, 4200, 1000)}${rect("woodd", 772, 40, 150, 172, 6)}${rect("sky", 784, 52, 126, 148)}${p("hill", "M784 160C820 130 870 170 910 146V200H784Z")}${rect("woodl", 762, 206, 170, 12, 3)}${rect("woodd", 340, 330, 420, 10)}${rect("wood", 334, 280, 432, 54, 5)}
${LEAF2(356, 148, "Frogs")}${LEAF2(494, 148, "Toads")}<rect x="634" y="148" width="112" height="130" rx="4" fill="none" stroke="${v("woodd")}" stroke-width="3" stroke-dasharray="9 8" opacity=".7"/>${TAB(412, "/frogs")}${TAB(550, "/toads")}
${g("translate(818 592) scale(1.1)", STORK)}
${k("we-copy", g("translate(762 66) rotate(8)", LEAF2(0, 0, "Frogs", 0.86)))}${k("we-ok", QA("/frogs?", "200", LEAF2(630, 514, "Frogs", 0.56)))}${k("we-nf", `${TAB(690, "/newts")}${QA("/newts?", "404", "")}`)}`);

/* ---------- The hare's window, which stands for her browser ---------- */
const FRAME = (s) => `${rect("woodd", 336, 26, 588, 388, 12)}${rect("wood", 336, 22, 588, 388, 12)}${rect("paper", 356, 42, 548, 348, 4)}${rect("whited", 356, 42, 548, 58, 4)}${rect("white", 370, 52, 520, 38, 19)}${s}${rect("woodl", 322, 406, 616, 16, 4)}`;
const SHOWN = (n) => T(392, 80, 26, PAGES[n][0], "ink0", "start") + drawn(384, 122, 0.98, PAGES[n].slice(1));
const WIN = k("we-win", `${rect("wall", -1500, -900, 4200, 2600)}${rect("walld", -1500, 578, 4200, 14)}${rect("floor", -1500, 592, 4200, 1000)}${FRAME(`${k("we-pn", T(392, 80, 26, PAGES.frogs[0], "ink0", "start"))}${["frogs", "toads", "goose"].map((n) => k(`we-p${n}`, SHOWN(n))).join("")}`)}
${g("translate(420 604) scale(.9)", HARE())}${k("we-ask", `${SHEET(640, 470, 176, 70)}${T(728, 516, 34, "/frogs?", "ink0")}${l("woodd", 5, "M838 505H884")}${p("woodd", "M880 494L902 505L880 516Z")}`)}
${k("we-gs", `${o("woodd", 776, 522, 92)}<g clip-path="url(#~gc)">${rect("sky", 680, 420, 200, 200)}${p("grass", "M680 566C740 552 820 556 880 562V640H680Z")}${HOUSE(3, 736, 574, 0.72)}${g("translate(806 594) scale(.78)", GOOSE)}</g>`)}`);

/* ---------- The address, and its parts ---------- */
const PARTS = [["https", "a1"], ["://", "ink0"], ["pond.example", "a2"], ["/", "a3"]];
const ADDR = (y, end, c = 3) => T(630, y, 37, PARTS.map(([s, q], i) => span(i === 0 || i === 2 ? (c ? q : "ink0") : i === 3 && c > 2 ? q : "ink0", s)).join("") + span(c > 2 ? "a3" : "ink0", end), "ink0", "middle", ' textLength="579"');
const BAR = (x, w, c, y = 196) => rect(c, x, y, w, 8, 4);
/* One sign is 22.27 wide at this size, and there are 26 of them. */
const CW = 22.274, AX = (n) => 630 - CW * 13 + CW * n;
const HOWS = `${rect("cas", 336, 332, 130, 88, 18)}${p("cas", "M360 414L352 448L392 416Z")}${T(401, 394, 56, "?", "white")}${HOUSE(2, 640, 440, 1.28)}`;
const WHICH = `${g("translate(800 306)", SHEET(0, 0, 100, 128, 4) + T(12, 34, 24, "Frogs", "ink0", "start", SANS) + [52, 70, 88].map((q) => rect("paperd", 12, q, 72, 7, 2)).join(""))}`;
const ADDRV = k("we-addr", `${PLAIN}${SHEET(326, 110, 608, 76, 10)}${k("we-a0", ADDR(161, "frogs", 0))}${k("we-a2", ADDR(161, "frogs", 2))}${k("we-a3", ADDR(161, "frogs", 3))}
${k("we-hows", `${BAR(AX(0), CW * 5, "b1")}${BAR(AX(8), CW * 12, "b2")}${l("dim", 4, `M${r1(AX(2.5))} 216L401 316M${r1(AX(14))} 216L640 290`, ' stroke-dasharray="3 9"')}${HOWS}`)}
${k("we-which", `${BAR(AX(20), CW * 6, "b3")}${l("dim", 4, `M${r1(AX(23))} 216L850 290`, ' stroke-dasharray="3 9"')}${WHICH}`)}${k("we-look", g("translate(470 604) scale(1.5)", HARE()))}
${k("we-three", `${BAR(AX(0), CW * 5, "b1")}${BAR(AX(8), CW * 12, "b2")}${BAR(AX(20), CW * 6, "b3")}${SHEET(326, 340, 608, 76, 10)}${ADDR(391, "toads")}${BAR(AX(20), CW * 6, "b3", 426)}`)}`);

/* ---------- The page as text, and the page as the browser draws it ---------- */
const FR = PAGES.frogs.slice(1);
const LITP = k("we-litp", `${rect("lit", 344, 78, 356, 40, 5)}${rect("lit", 368, 419, 224, 42, 5)}`), LITH = k("we-lith", `${rect("lit", 344, 36, 232, 40, 5)}${rect("lit", 368, 362, 146, 54, 5)}`);
const CODE = k("we-code", `${PLAIN}${k("we-sent", g("translate(690 604) scale(1.42)", STORK))}${SHEET(330, 22, 600, 200, 8)}${k("we-out", `${rect("woodd", 336, 252, 588, 354, 10)}${rect("wood", 336, 248, 588, 354, 10)}${rect("paper", 350, 262, 560, 326, 3)}${rect("whited", 350, 262, 560, 50, 3)}${rect("white", 364, 270, 532, 34, 17)}${T(384, 295, 23, PAGES.frogs[0], "ink0", "start")}`)}${LITP}${LITH}
${FR.map((q, i) => line(350, 66 + i * 44, 26, q)).join("")}${k("we-out", drawn(378, 354, 0.98, FR))}`);
const TAGV = k("we-tag", `${PLAIN}${SHEET(376, 118, 508, 170, 12)}${T(630, 230, 92, span("tag", "<h1>"), "ink0")}${SHEET(376, 342, 508, 170, 12)}${rect("lit", 546, 366, 57, 122, 8)}${T(630, 454, 92, span("tag", "</h1>"), "ink0", "middle", ' textLength="277"')}`);
const LINKV = k("we-link", `${PLAIN}${SHEET(326, 110, 608, 92, 10)}${line(341, 168, 37, FR[3])}${l("dim", 5, "M630 232V290")}${p("dim", "M614 284L630 310L646 284Z")}${SHEET(446, 338, 368, 150, 10)}${T(630, 436, 72, "Toads", "url", "middle", `${SANS} text-decoration="underline"`)}${p("ink0", "M732 420L736 500L754 484L770 516L786 508L770 476L794 472Z", ` stroke="${v("white")}" stroke-width="5" stroke-linejoin="round"`)}`);

/* ---------- On the way ---------- */
const PLAINM = "<p>Frogs can jump.</p>", CODED = "7fQ&z2Lk#v9RtB*x4Wm+s6";
const MSG = (y, s) => `${SHEET(420, y, 420, 62, 8)}${T(630, y + 41, 30, s, "ink0")}`;
const LOCK = (x, y) => g(`translate(${x} ${y})`, `<path d="M-9-10V-18A9 9 0 0 1 9-18V-10" fill="none" stroke="${v("dim")}" stroke-width="5"/>${rect("lit", -15, -12, 30, 24, 4)}${o("ink0", 0, -2, 3.4)}${rect("ink0", -1.6, -1, 3.2, 8)}`);
const WAY = k("we-way", `${SKY}${p("hill", "M-1500 470C-300 420 200 440 420 452C640 470 800 430 980 446C1400 440 2000 450 2700 480V1700H-1500Z")}${p("grass", "M-1500 520C-300 500 300 508 630 512C1000 506 1800 500 2700 530V1700H-1500Z")}${l("cable", 9, "M452 526C520 560 560 552 584 548M676 548C700 552 750 560 806 526")}${HOUSE(1, 396, 536, 1.05)}${HOUSE(2, 864, 536, 1.05)}
${rect("casd", 580, 508, 104, 62, 8)}${rect("cas", 578, 502, 104, 62, 8)}${l("casd", 6, "M598 500V462M662 500V462")}${[600, 620, 640, 660].map((x, i) => o(i % 2 ? "sky" : "lit", x, 534, 5)).join("")}
${LESS(`${MSG(140, esc(PLAINM))}${MSG(318, esc(CODED))}${l("dim", 4, "M630 392V448", ' stroke-dasharray="3 9"')}`)}
${MORE(`${LEAF2(344, 196, "Frogs", 1.02)}${LEAF2(806, 196, "Frogs", 1.02)}${l("dim", 4, "M790 262H480", ' stroke-dasharray="3 10"')}${LOCK(396, 374)}${LOCK(864, 374)}${k("we-go", g("translate(630 258) scale(.68)", `${SHEET(-210, -31, 420, 62, 8)}${T(0, 10, 30, esc(CODED), "ink0")}`))}`)}`);

/* ---------- The frog at the open window, and the hare's page on her desk ---------- */
const FROGV = k("we-frog", `${rect("wall", -1500, -900, 4200, 2600)}${rect("woodd", 326, 30, 608, 440, 8)}<g clip-path="url(#~fw)">${rect("sky", 340, 44, 580, 420)}${p("hill", "M340 180C480 130 620 190 760 150C840 130 890 150 920 160V470H340Z")}${p("grass", "M340 226C520 206 740 214 920 226V470H340Z")}${el("pondd", 660, 388, 370, 140)}${el("pond", 660, 394, 366, 138)}${l("pondl", 5, "M420 330q14-8 28 0t28 0M790 286q14-8 28 0t28 0M500 280q12-8 24 0t24 0")}${PAD(690, 402, 168, 46)}${g("translate(690 396) scale(2.5)", `${FROG(-3)}${[[-3, -61, 5, 1.8, -8], [-33, -40, 2.2, 4, 12], [-30, -30, 2.4, 6, 14], [31, -46, 2, 3.4, 0], [-48, -24, 3, 4.6, 30], [49, -26, 2.6, 4, -30]].map(([x, y, a, b, t]) => el("white", 0, 0, a, b, ` transform="translate(${x} ${y}) rotate(${t})" opacity=".85"`)).join("")}`)}</g>${rect("woodl", 306, 464, 648, 24, 5)}${rect("woodd", 306, 488, 648, 7)}${rect("wood", 236, 24, 84, 446, 5)}${rect("wood", 940, 24, 84, 446, 5)}${g("translate(424 628) scale(1.42)", HARE())}`);
const HA = PAGES.hare.slice(1);
const DESK = k("we-desk", `${rect("wall", -1500, -900, 4200, 2600)}${rect("woodl", -1500, 500, 4200, 24)}${rect("wood", -1500, 524, 4200, 1000)}${SHEET(326, 34, 608, 246, 8)}${line(346, 88, 26, HA[0])}${line(346, 138, 26, HA[1])}${T(346, 188, 26, open(HA[2]), "ink0", "start")}${T(346, 238, 26, `${HA[2][1]}${span("tag", "</a>")}`, "ink0", "start")}
${g("translate(452 508) scale(1.1)", HARE(WRITE))}${SHEET(500, 484, 110, 16, 2)}${rect("casd", 742, 368, 150, 134, 9)}${rect("cas", 738, 362, 150, 134, 9)}${[0, 1, 2].map((i) => `${rect("casd", 752, 378 + i * 36, 122, 26, 4)}${o("lit", 768, 391 + i * 36, 5)}${o("sky", 786, 391 + i * 36, 5)}`).join("")}${use("lf", "translate(836 378) scale(.8)")}`);

const VIEWS = { hills: HILLS, shelf: SHELF, win: WIN, addr: ADDRV, code: CODE, tag: TAGV, link: LINKV, way: WAY, frog: FROGV, desk: DESK };
const NAMES = { how: `${T(401, 496, 27, "how")}${T(640, 496, 27, "which computer")}`, which: T(850, 496, 27, "which page"), https: LESS(`${T(630, 122, 27, "without https")}${T(630, 300, 27, "with https")}`) };
export const svg = `<svg class="we-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><g id="~lf">${LEAF}</g>${["roof", "roof2", "roof3"].map((c, i) => `<g id="~h${i + 1}">${HOME(c)}</g>`).join("")}<clipPath id="~gc"><circle cx="776" cy="522" r="84"/></clipPath><clipPath id="~fw"><rect x="340" y="44" width="580" height="420"/></clipPath></defs>
${POND}
${Object.values(VIEWS).join("\n")}
${k("we-names", Object.entries(NAMES).map(([n, s]) => k(`we-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".we-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS), live = (n, x, c, css) => `${S}.is-live${sel(n, x)} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--we-ink0:#1B1A2A;--we-night:#16264A;--we-tag:#A0306F;--we-adr:#14704F;--we-url:#1F55C0;--we-a1:#A94A12;--we-a2:#1F55C0;--we-a3:#14704F;--we-b1:#E58A4A;--we-b2:#6C9BEB;--we-b3:#4DB58B}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-weight:700}${S} .we-sans,${S} .we-names text{font-family:ui-sans-serif,system-ui,sans-serif}${S} .we-body{font-weight:500}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.we-${n}`).join()},.we-more,.we-dusk,.we-night,.we-copy,.we-ok,.we-nf,.we-ask,.we-pn,.we-pfrogs,.we-ptoads,.we-pgoose,.we-gs,.we-a2,.we-a3,.we-hows,.we-which,.we-three,.we-out,.we-litp,.we-lith,${Object.keys(NAMES).map((n) => `.we-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.we-${n}`, SHOW)).join("")}${on("view", ["eve"], ":is(.we-dusk,.we-night)", SHOW)}${on("view", ["eve"], ".we-day", HIDE)}
${on("step", [1], ".we-more", SHOW)}${on("step", [1], ".we-less", HIDE)}${on("s", ["copy"], ".we-copy", SHOW)}${on("s", ["200"], ".we-ok", SHOW)}${on("s", ["404"], ".we-nf", SHOW)}
${on("pg", ["none"], ":is(.we-pn,.we-ask)", SHOW)}${["frogs", "toads", "goose"].map((n) => on("pg", [n], `.we-p${n}`, SHOW)).join("")}${on("pg", ["goose"], ".we-gs", SHOW)}
${on("part", [1, 2], ".we-hows", SHOW)}${on("part", [1], ".we-which", SHOW)}${on("part", [1, 2, 3], ".we-look", HIDE)}${on("part", [2, 3], ".we-a2", SHOW)}${on("part", [2, 3], ".we-a0", HIDE)}${on("part", [3], ":is(.we-three,.we-a3)", SHOW)}${on("part", [3], ".we-a2", HIDE)}
${on("lit", ["p", "h"], ".we-out", SHOW)}${on("lit", ["p", "h"], ".we-sent", HIDE)}${on("lit", ["p"], ".we-litp", SHOW)}${on("lit", ["h"], ".we-lith", SHOW)}
${S}${sel("view", "addr")}${sel("part", 1, 2)} .we-nhow{${SHOW}}${S}${sel("view", "addr")}${sel("part", 1)} .we-nwhich{${SHOW}}${on("view", ["way"], ".we-nhttps", SHOW)}
${live("s", "copy", ".we-copy", "animation:we-copy 1.6s ease-in-out 1")}${live("pg", "none", ".we-ask", "animation:we-ask 1.6s ease-out 1")}${S}.is-live${sel("view", "way")}${sel("step", 1)} .we-go{animation:we-go 2.4s ease-in-out 1}
@keyframes we-copy{0%{transform:translate(-390px,90px);opacity:0}20%{opacity:1}}@keyframes we-ask{0%{transform:translate(-120px,0);opacity:0}}@keyframes we-go{0%{transform:translate(110px,0)}100%{transform:translate(0,0)}}
${S}${sel("names", "off")} .we-names{opacity:0}${S}[data-box="narrow"] .we-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "pond", step: 0, s: "0", pg: "none", part: 0, lit: "0" };
export const story = {
  id: "web", title: "The web", after: "", ages: "Age 11 and up", grain: "line",
  about: "A hare by a pond asks a stork's house for a page about frogs, and at the end writes a page of her own.",
  start: { set: { ...START }, look: "A small house by a pond in spring. A hare sits at her desk before a bright window in a wooden frame, which stands for her browser. Outside, a green frog sits on a lily pad." },
  pages: [
    { lines: ["The web is pages on many computers, joined to each other by links."], beats: [
      b(0, 6, { view: "hills" }, "Each of these houses stands for a computer, and each keeps some pages. They may be on opposite sides of the world.", "", "turn"),
      b(0, 12, { step: 1 }, "The threads stand for links, from one page to another. The web is not the Internet. The Internet carries bits between computers, and the pages of the web are among the things that it carries.", "", "bright")] },
    { lines: ["A server is a computer that keeps pages and sends out copies."], beats: [
      b(0, 7, { view: "shelf", step: 0 }, "The stork's house stands for a server. He has a page about frogs, and one about toads.", "", "turn"),
      b(0, 11, { s: "copy" }, "When somebody asks for a page, he sends a copy, and the page stays on its shelf. A great many people can have copies at the same time.", "", "pop")] },
    { lines: ["A browser is a program that asks for a page and shows it."], beats: [
      b(0, 9, { view: "win" }, "The hare wants to know about frogs. Her browser sends a question across the Internet to the stork's server: may I have this page?", "", "turn"),
      b(0, 12, { pg: "frogs" }, "A copy comes back in packets, and the browser shows the page. The browser is not the web, as a window is not the garden. A page for searching is not the web either, but a page that helps to find others.", "", "bright")] },
    { lines: ["The address https://pond.example/frogs leads to one page."], beats: [
      b(0, 2, { view: "addr" }, "This is a web address, or URL. It is made up: names that end in .example are kept for examples.", "", "turn"),
      b(0, 6, { part: 1 }, "In Networks an address was the number of a computer. A web address says more: how to ask, which computer to ask, and for which page.", "", "pop")] },
    { lines: ["Its parts are the protocol (https), the server (pond.example), and the page (/frogs)."], beats: [
      b(0, 8, { part: 2 }, "https is the set of rules for asking and answering. After it come a colon and two slashes, and then the name of the stork's computer.", "", "pop"),
      b(0, 12, { part: 3 }, "Last comes the page, after one slash. The address of the page about toads is the same but for the end: /toads.", "", "pop")] },
    { lines: ["The server answers 200 if it has the page, and 404 if not."], beats: [
      b(0, 8, { view: "shelf", s: "200" }, "The hare asks for /frogs. The page is on its shelf, so the answer is 200, which means OK, and a copy of the page.", "", "turn"),
      b(0, 12, { s: "404" }, "Then she asks for /newts, and there is no such page. 404 means not found. Nothing is broken. Perhaps an address was typed wrong, or a page was moved.", "", "low")] },
    { lines: ["Pages are written with tags: <p>Frogs can jump.</p> is a paragraph."], beats: [
      b(0, 4, { view: "code" }, "This is what the server sends. It is text, with tags among the words. A tag stands between < and >.", "", "turn"),
      b(0, 10, { lit: "p" }, "<p> starts a paragraph, and </p> ends it. The browser follows the tags when it draws the page, and does not show them.", "", "pop")] },
    { lines: ["The tag <h1> starts a heading, and </h1> ends it."], beats: [
      b(0, 5, { lit: "h" }, "The h is for heading, and 1 is the most important kind. So the browser draws the word Frogs large.", "", "pop"),
      b(0, 9, { view: "tag" }, "A slash after the < means that something ends there. Most tags come in pairs like this one.", "", "turn")] },
    { lines: ["A link holds an address: <a href=\"/toads\">Toads</a> leads to /toads."], beats: [
      b(0, 4, { view: "link" }, "The hare sees only the word Toads, and a line under it. The address is in the tag, between the quotation marks.", "", "turn"),
      b(0, 9, { view: "win", pg: "toads" }, "She presses the word, and the browser asks the server for /toads. Now she has a page about toads, and it has a link back to the frogs.", "", "bright")] },
    { lines: ["With https a page crosses the Internet in a secret code."], beats: [
      b(0, 6, { view: "way" }, "The s is for secure. Without it, a computer on the way could read the page as it goes by. With it, that computer has only a muddle of signs.", "", "turn"),
      b(0, 10, { step: 1 }, "The code is made so that only the browser and the server can undo it. Others can still tell which server was asked, and about how long the answer was.", "", "pop")] },
    { lines: ["A page with https can still be wrong: the code does not check facts."], beats: [
      b(0, 7, { view: "win", pg: "goose" }, "This page came by https too, and it says that frogs have feathers. The code brought it just as it was written.", "", "turn"),
      b(0, 13, { view: "frog" }, "People write pages, and people can be wrong. Some are joking. The hare looks at the frog: it has thin, wet skin, and not one feather.", "", "turn")] },
    { lines: ["Anyone can write a page, and a link joins it to the web."], beats: [
      b(0, 4, { view: "desk" }, "The hare has written a page about the frogs in her pond, and her own server keeps it. Other people may keep copies of it, even if she takes it away some day.", "", "turn"),
      b(0, 12, { view: "eve" }, "Her page is made of bits. Memory keeps them, gates work on them, programs send and show them, and networks carry them. So a hare by a pond can tell the whole world about her frogs.", "The house by the pond at evening, with its window lit. In the window is the hare's own page, with the heading The frogs in my pond. A thread runs from it over the hills to the stork's house, and others join more houses far away. The hare sits on a step outside, and three frogs sit on the lily pads, looking at the light.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
