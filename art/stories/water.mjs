/* Water: the fourth unit of The Earth (plans/the-earth.md).

   One gold bead stands for one molecule of water, and nothing else in the unit is gold. It goes around once: the sea,
   the air, a cloud, a flake of snow, a glacier, a stream, the ground, a tree, the air again, a drop of rain, the sea.
   It is in the ice for hundreds of years, so the heron at the end is not the heron at the start, and neither is the tree.

   The thousand cups are 965, 17, 17, and one that is less than half full. The liter of sea water and its 35 grams of
   salt are at one scale, and so are the drop of rain and the drop of a cloud, 100 to 1. Vapor is never drawn as mist.

   The state, on the root:
     data-view    mouth, land, cups, face, dish, speck, flake, ice, brook, ground, tree, leaf, layer
     data-bead    sea, air, cloud, snow, end, stream, high, drop     where the bead is in the whole land
     data-wet     0, sea, cloud, snow, mouth                         the clouds, and what falls
     data-arr     0, two, all                                        the ways that water goes
     data-age     0, 1            before the ice and after it: another heron, and another tree
     data-step    0, 1            the second part of a picture
     data-names   off             the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round;
const v = (n) => `var(--wt-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C",
  sky: "#BFE2F1", skyl: "#E1F1F7", eve: "#8FA3CF", evel: "#EDB9C6", high: "#7FA9CC", highl: "#9FC2DC", hill: "#A9CDB0", hilld: "#8DB79A", sun: "#FDFBEC",
  rock: "#9A938F", rockd: "#7F7875", rockl: "#B4ADA8", sand: "#C9BEB0", sandd: "#AFA394", sandl: "#DBD2C6", wet: "#8FB3C4", grass: "#86BA68", grassd: "#6A9D50", soil: "#8A7364",
  water: "#7CC1E0", waterd: "#4F9BC4", waterl: "#A9DBEF", sea: "#4A97C9", sead: "#337DB0", ice: "#F4FAFD", iced: "#C5DFEC", icedd: "#9CC6DD", snow: "#FFFFFF",
  mol: "#C9E9F6", mold: "#4E93B6", salt: "#A7A5A8", saltd: "#6B696E", cloud: "#FFFFFF", cloudd: "#D3DCE6", cloudg: "#AEBBC9",
  leaf: "#6FA85A", leafd: "#4F8742", leafl: "#A6CC93", bark: "#7A5B48", barkd: "#5B4234", wood: "#B79A85",
  he: "#8C9CB0", hed: "#5F7088", hel: "#EDF1F5", leg: "#6E6A70", bill: "#7C838E", steel: "#8C97A6", steell: "#E4E9EF", table: "#A98F80", tabled: "#836B5E" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8",
  sky: "#4A7D9B", skyl: "#6C99B2", eve: "#3F4A78", evel: "#9A6F8C", high: "#355878", highl: "#466E8F", hill: "#5C8068", hilld: "#4B6D57", sun: "#EFEBD6",
  rock: "#746E6B", rockd: "#5C5755", rockl: "#8D8682", sand: "#A0968A", sandd: "#857B6F", sandl: "#B7AD9F", wet: "#5D8194", grass: "#527E47", grassd: "#426A39", soil: "#64524A",
  water: "#4D92B4", waterd: "#34708F", waterl: "#7DB8D2", sea: "#33749F", sead: "#265D83", ice: "#DCE8EF", iced: "#A5C4D5", icedd: "#7CA6BE", snow: "#EDF3F7",
  mol: "#A6CEDF", mold: "#2C647F", salt: "#8D8B90", saltd: "#4D4B50", cloud: "#DEE6ED", cloudd: "#AEBCC9", cloudg: "#8797A7",
  leaf: "#588A48", leafd: "#3F6C35", leafl: "#86AC76", bark: "#64493A", barkd: "#493429", wood: "#957B69",
  he: "#76869B", hed: "#4C5C73", hel: "#D9E0E7", leg: "#4F4B51", bill: "#666D78", steel: "#7C8797", steell: "#CBD3DC", table: "#846D60", tabled: "#64514A" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--wt-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="wt-${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("more", s), LESS = (s) => k("less", s);
/* Many round things as one stroke of no length. */
const PTS = (c, w, pts) => l(c, w, pts.map(([x, y]) => `M${r0(x)} ${r0(y)}h.1`).join(""));
const MOLS = (pts, w = 24, far = 0) => PTS("mold", w, pts) + PTS("mol", w - 4, pts) + (far ? "" : PTS("snow", 5, pts.map(([x, y]) => [x - 5, y - 5])));
const BEAD = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${v("white")}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${v("gold")}" stroke="${v("goldd")}" stroke-width="${r1(r / 5)}"/><circle cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.35)}" r="${r1(r * 0.24)}" fill="${v("white")}"/>`;
const CLOUD = (x, y, s, dark = 0) => g(`translate(${x} ${y}) scale(${s})`, `${p(dark ? "cloudg" : "cloudd", "M-66 22C-96 22-98-10-72-14C-70-40-36-50-20-34C-4-58 40-52 44-26C72-34 94-10 78 10C74 20 64 22 56 22Z")}${p(dark ? "cloudd" : "cloud", "M-62 10C-86 8-86-14-66-16C-62-36-36-44-20-28C-4-50 34-46 38-22C62-30 82-12 70 4C62 12 44 12 30 10Z")}`);
const ARROW = (x, y, a, len, w) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 0.95)}V${r1(-w * 1.05)}L${len} 0L${r1(len - w * 0.95)} ${r1(w * 1.05)}V${w / 2}H0Z"/>`);

/* ---------- The herons, gray, with gray bills; the feet are at 0 ---------- */
const HERON = (neck, hx, hy, legs) => `${l("leg", 6, legs)}${p("he", "M36-160C14-184-32-168-58-132C-72-116-84-100-94-82C-66-86-40-90-12-90C18-92 40-118 42-142Z")}${p("hed", "M12-160C-14-172-42-148-62-122C-74-106-84-94-94-82C-64-90-28-98-4-114C10-124 18-142 12-160Z")}${l("he", 3, "M4-146C-16-136-36-120-54-106M6-130C-8-120-24-110-40-102")}
${l("hel", 17, neck)}${l("hed", 2.6, neck, ' stroke-dasharray="5 11"')}${g(`translate(${hx} ${hy})`, `${el("hel", 0, 0, 18, 11.5)}${p("bill", "M12-7L76 3L12 7Z")}${p("ink0", "M10-9C-6-15-24-10-50 6C-28 0-12-2 4-3Z")}${o("ink0", 9, -2.4, 2.6)}`)}`;
const FIRST = HERON("M28-146C62-166 46-194 30-212C16-230 22-250 40-254", 44, -256, "M-8-94V-2M-8-2h16M-8-2h-10M10-94L28-70L4-58");
const SECOND = HERON("M28-146C66-150 66-178 44-188C22-198 20-212 38-218", 44, -220, "M-14-94L-16-48L-14-2M-14-2h16M-14-2h-10M10-94L14-46L10-2M10-2h16M10-2h-10");

/* ---------- The trees: two, for hundreds of years lie between ---------- */
const TREE = (n) => n ? `${p("bark", "M-9 0C-5-20-6-34-6-48H6C6-34 6-20 10 0Z")}${o("leafd", -20, -60, 24)}${o("leafd", 22, -62, 25)}${o("leaf", -14, -76, 24)}${o("leaf", 16, -80, 25)}${o("leaf", 0, -98, 21)}${o("leafl", -8, -96, 9, ' opacity=".6"')}`
  : `${p("barkd", "M-7 0C-4-20-5-34-4-52H5C5-34 5-20 8 0Z")}${p("leafd", "M-36-44C-34-78-20-112 0-128C20-112 36-78 36-44C20-34-20-34-36-44Z")}${p("leaf", "M-30-50C-28-80-16-108 0-122C8-104 10-70 4-44C-10-40-22-42-30-50Z")}`;

/* ---------- The whole land, cut open at the front ---------- */
const TOPL = "M-1500 420C-900 380-500 350-160 268L60 214L190 140L262 96L302 62L346 146L402 208L452 262L500 318C540 338 590 352 640 364S760 388 815 401";
const LINE = "M490 326C520 332 540 338 560 345C600 372 650 392 700 397S780 402 812 402";
const RAIN = (x, y, n, len, w) => l("waterd", 3.4, list(n, (i) => `M${r1(x + i * (w / n))} ${y + (i % 3) * 16}v8M${r1(x + 7 + i * (w / n))} ${y + 44 + ((i * 2) % 3) * 14}v8${len > 1 ? `M${r1(x + 2 + i * (w / n))} ${y + 92 + (i % 2) * 14}v8` : ""}`));
const FLAKES = PTS("snow", 7, [[350, 118], [372, 140], [392, 112], [412, 158], [436, 130], [452, 176], [470, 206], [488, 150], [430, 202], [404, 182], [338, 88], [506, 186]]);
const LANDV = k("land", `${FULL("sky")}${rect("skyl", -1500, 170, 4200, 260)}${p("hill", "M-1500 330C-400 300 300 340 560 318S760 340 860 402H-1500Z", ' opacity=".9"')}${p("hilld", "M420 330C520 312 640 330 780 388L840 402H420Z", ' opacity=".7"')}
${rect("sea", 780, 401, 2000, 1300)}${rect("waterl", 780, 401, 2000, 4)}${l("water", 3, "M850 420h40M930 432h30M1010 418h50M1120 430h40M1190 414h30", ' opacity=".7"')}
${g("translate(690 384)", `${k("t0", TREE(0))}${k("t1", TREE(1))}`)}
${p("sand", `${TOPL}C850 420 880 452 960 492S1200 540 1400 556L2700 590V1700H-1500Z`)}<g clip-path="url(#~sd)">${p("wet", `${LINE}H2700V1700H480Z`, ' opacity=".45"')}${PTS("sandd", 6, [...Array(420)].map((_, i) => [500 + ((i * 97) % 760) + (i % 5) * 3, 334 + ((i * 53) % 281)]).filter(([x, y]) => y < 420 + (x - 500) * 0.45))}</g>
${p("rock", "M-1500 420C-900 380-500 350-160 268L60 214L190 140L262 96L302 62L346 146L402 208L452 262L500 318C512 390 560 470 660 510S900 560 1100 580L2700 640V1700H-1500Z")}${p("rockd", "M302 62L346 146L402 208L452 262L500 318C512 390 560 470 660 510C540 500 460 440 410 360S330 200 302 62Z", ' opacity=".55"')}${p("rockl", "M262 96L302 62L290 150L240 230L250 160Z", ' opacity=".6"')}
${l("waterd", 4, "M640 506L668 560L652 600L676 660M760 536L742 580L770 630M880 560L900 600L886 650")}${l("rockd", 4, list(22, (i) => `M${20 + ((i * 211) % 560)} ${420 + ((i * 67) % 200)}l18 3`), ' opacity=".7"')}
${l("grass", 9, "M512 321C545 337 592 350 642 362S740 382 776 390")}${l("grassd", 3, "M512 326C545 342 592 355 642 367S740 387 776 395")}
${p("snow", "M212 126L262 92L302 54L350 142L372 172L340 160L322 172L300 140L282 158L262 132L240 146Z")}
${p("ice", "M302 62C360 100 418 150 462 196C496 232 524 280 530 322C524 332 506 330 496 320L452 266L402 212L346 150Z")}${p("iced", "M346 150L402 212L452 266L496 320C506 330 524 332 530 322C518 296 480 250 444 218S374 150 322 98Z")}${l("icedd", 3, "M376 122L352 148M414 154L390 184M452 190L428 222M486 228L462 258M510 266L488 294")}
${l("water", 7, "M512 322C545 337 592 350 642 362S760 386 812 400")}${l("waterl", 2.4, "M530 329C560 341 600 350 642 360S740 380 780 390")}
${l("barkd", 4, "M690 386C688 394 676 398 668 402M690 386V406M690 386C694 394 704 398 712 402")}
${k("h0", g("translate(822 412) scale(.08)", FIRST))}${k("h1", g("translate(832 412) scale(-.08 .08)", SECOND))}${k("h2", g("translate(650 368) scale(.08)", SECOND))}
${k("cs", CLOUD(420, 78, 0.9))}${k("cr", `${RAIN(832, 130, 7, 2, 84)}${CLOUD(868, 100, 0.8, 1)}`)}${k("fl", FLAKES)}${k("cm", `${RAIN(764, 200, 5, 1, 60)}${CLOUD(790, 168, 0.62, 1)}`)}
${k("two", `${ARROW(566, 330, -90, 130, 38)}${ARROW(724, 350, 12, 130, 21)}`)}
${k("all", `${ARROW(912, 390, -90, 160, 30)}${ARROW(856, 230, 90, 160, 30)}${ARROW(446, 104, 90, 90, 18)}${ARROW(690, 254, -90, 84, 18)}${ARROW(374, 128, -76, 84, 12)}${ARROW(520, 304, 24, 58, 11)}${ARROW(738, 370, 13, 60, 11)}${ARROW(584, 356, 90, 62, 11)}${ARROW(632, 428, -90, 58, 11)}${ARROW(712, 462, -100, 60, 11)}${ARROW(764, 452, 4, 74, 11)}`)}
${k("lens", g("translate(446 488)", `<circle r="122" fill="${v("steel")}"/><circle r="112" fill="${v("skyl")}"/>${o("waterd", -14, 0, 80)}${o("water", -14, 0, 76)}${el("waterl", -42, -34, 20, 12, ' transform="rotate(-38 -42 -34)"')}${o("ink0", 88, 0, 0.8)}<circle cx="88" cy="0" r="10" fill="none" stroke="${v("ink0")}" stroke-width="3"/>`))}
<g class="wt-bead">${BEAD(0, 0, 9)}</g>`);

/* ---------- The mouth of the stream, in the morning and at evening ---------- */
const MOUTH = k("mouth", `${LESS(`${FULL("sky")}${rect("skyl", -1500, 180, 4200, 260)}${o("sun", 880, 210, 34)}${o("sun", 880, 210, 52, ' opacity=".4"')}`)}${MORE(`${FULL("eve")}${rect("evel", -1500, 200, 4200, 240)}${rect("evel", -1500, 130, 4200, 80, 0, ' opacity=".45"')}`)}
${p("hill", "M-1500 330C-300 300 200 290 520 330S700 372 780 386H-1500Z")}${p("rock", "M-60 372L120 250L230 210L330 96L380 60L430 122L500 210L600 316L700 384H-60Z")}${p("rockd", "M380 60L430 122L500 210L600 316L700 384H470C450 300 420 200 380 60Z", ' opacity=".6"')}${p("snow", "M330 96L380 60L430 122L450 148L420 140L402 160L380 128L356 146L340 120L310 132Z")}
${p("ice", "M392 118C420 150 440 190 462 232C480 264 500 280 512 300C500 312 478 306 466 296C440 262 420 220 404 186C394 160 384 136 392 118Z")}${l("icedd", 3, "M404 160l16-8M420 196l20-8M440 232l20-8M462 266l22-8")}
${p("grass", "M-1500 380C-300 330 200 340 470 326S680 366 800 392L820 404H-1500Z")}${p("water", "M488 304C520 322 470 334 500 346S600 362 590 376S640 392 700 402H800C740 390 650 384 640 370S540 346 520 336S540 318 504 302Z")}
${g("translate(420 372) scale(.82)", `${LESS(TREE(0))}${MORE(TREE(1))}`)}
${rect("sea", -1500, 392, 4200, 1400)}${p("sandl", "M-1500 392H560C620 400 600 420 520 430C380 446 200 440-1500 470Z")}${rect("water", -1500, 440, 4200, 1300, 0, ' opacity=".75"')}${p("sandd", "M-1500 640C-200 560 300 590 600 604S1300 640 2700 600V1700H-1500Z", ' opacity=".45"')}
${l("waterl", 4, "M700 410h60M860 420h70M1000 408h80M340 500h70M440 566h60M900 470h60M1040 520h80M140 540h80M830 590h70", ' opacity=".8"')}
${LESS(`${el("waterd", 610, 524, 62, 12, ' opacity=".5"')}${g("translate(612 524)", FIRST)}${l("waterl", 4, "M572 528a34 7 0 0 0 68 0")}`)}
${MORE(`${el("waterd", 640, 524, 66, 12, ' opacity=".5"')}${g("translate(640 524) scale(-1 1)", SECOND)}${l("waterl", 4, "M602 528a38 7 0 0 0 76 0")}${[[420, 500, 40], [860, 470, 34], [900, 566, 46], [500, 582, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * 0.24)}" fill="none" stroke="${v("snow")}" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${r1(r * 0.5)}" ry="${r1(r * 0.12)}" fill="none" stroke="${v("snow")}" stroke-width="2.4"/>`).join("")}${PTS("waterl", 7, [[420, 440], [862, 396], [742, 330], [500, 250], [560, 456]])}`)}
${BEAD(752, 520, 13)}`);

/* ---------- The thousand cups: 25 rows of 40 ---------- */
const CUP = "M1.6 3H13.4L11.4 18H3.6Z", PAT = (id, c, line = "cupl", w = 1) => `<pattern id="~${id}" width="15" height="21" patternUnits="userSpaceOnUse" x="330" y="6"><path d="${CUP}" fill="${v(c)}" stroke="${v(line)}" stroke-width="${w}"/></pattern>`;
const FILL = (id, x, y, n, rows = 1) => `<rect x="${330 + x * 15}" y="${6 + y * 21}" width="${n * 15}" height="${rows * 21}" fill="url(#~${id})"/>`;
const CUPS = k("cups", `${FULL("page")}${k("cs9", `${FILL("cs", 0, 0, 40, 24)}${FILL("cs", 0, 25, 5)}`)}${k("cr3", `${FILL("ci", 5, 25, 17)}${FILL("cg", 22, 25, 17)}${FILL("cl", 39, 25, 1)}${p("mol", "M918.4 542.5H926.6L926 549H919Z")}`)}`);

/* ---------- The face of the sea, near ---------- */
const NEAR = [...Array(12)].flatMap((_, r) => [...Array(52)].map((_, c) => [-30 + c * 26 + (r % 2) * 13 + ((c * 7 + r * 5) % 5) - 2, 352 + r * 24 + r0(6 * Math.sin(c * 0.55 + r * 0.2)) + ((c * 3 + r * 7) % 5) - 2]));
const SALTS = [[446, 442], [742, 494], [880, 398], [180, 472], [1110, 470], [600, 566]], notSalt = NEAR.filter(([x, y]) => SALTS.every(([a, b]) => Math.hypot(a - x, b - y) > 25));
const FACE = k("face", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 960)}${o("sun", 420, 92, 44)}${o("sun", 420, 92, 64, ' opacity=".45"')}${p("sea", `M-1500 340${list(70, (i) => `q30 ${i % 2 ? 10 : -10} 60 0`)}V1700H-1500Z`)}${MOLS(notSalt, 24, 1)}${MOLS([[520, 236], [812, 268], [250, 200], [1010, 180], [880, 120], [560, 112]])}
${SALTS.map(([x, y]) => `${o("saltd", x, y, 15)}${o("salt", x, y, 12.6)}${o("white", x - 5, y - 5, 2.6)}`).join("")}${MORE(SALTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="23" fill="none" stroke="${v("white")}" stroke-width="5"/>`).join(""))}<g class="wt-off">${BEAD(664, 178, 13)}</g>`);

/* ---------- A liter of sea water, and the salt in it, at 20 to the centimeter ---------- */
const DISH = k("dish", `${FULL("page")}${rect("table", -1500, 470, 4200, 40)}${rect("tabled", -1500, 508, 4200, 1300)}${p("steell", "M364 160H576V462Q576 474 564 474H376Q364 474 364 462Z", ' opacity=".6"')}${p("sea", "M374 190H566V458Q566 466 558 466H382Q374 466 374 458Z")}${rect("waterl", 374, 190, 192, 5)}${l("steel", 6, "M364 156V462Q364 474 376 474H564Q576 474 576 462V156")}${p("steell", "M396 210H408V440H396Z", ' opacity=".5"')}
${p("steel", "M662 456H898Q888 474 860 474H700Q672 474 662 456Z")}${p("salt", "M708 456Q740 442 764 420Q780 408 796 420Q820 442 852 456Z")}${PTS("white", 4, [[752, 440], [776, 424], [790, 436], [812, 446], [768, 448], [736, 450], [800, 428], [828, 450]])}`);

/* ---------- A speck of dust, and the vapor that gathers on it ---------- */
const RINGS = [[14, 70, 0], [20, 96, 0.4]].flatMap(([n, r, a]) => [...Array(n)].map((_, i) => { const t = a + (i / n) * 6.283; return [630 + Math.cos(t) * r * (1 + 0.05 * Math.sin(i * 3)), 326 + Math.sin(t) * r * (1 + 0.05 * Math.cos(i * 5))]; })).filter((_, i) => i !== 24 && ![15, 21, 28, 32].includes(i));
const COMING = [[396, 160], [470, 420], [520, 110], [860, 190], [820, 470], [380, 330], [720, 560], [900, 360], [560, 540], [760, 120], [150, 200], [230, 460], [1040, 130], [1120, 420], [1010, 540], [80, 80]];
const SPECK = k("speck", `${FULL("high")}${el("highl", 630, 326, 260, 210, ' opacity=".5"')}<path d="M578 300L598 278L640 270L676 290L688 330L672 366L630 382L590 370L572 336Z" fill="${v("soil")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round"/>${p("sandd", "M590 304L606 288L640 282L658 296L630 312L604 326Z", ' opacity=".7"')}${MOLS(RINGS)}<g class="wt-come">${MOLS(COMING)}</g>${BEAD(630 + 96 * Math.cos(-0.55) | 0, 326 + 96 * Math.sin(-0.55) | 0, 13)}`);

/* ---------- A flake of snow, with six arms ---------- */
const ARM = "M0 0V-226M0-70L-44-108M0-70L44-108M0-124L-54-170M0-124L54-170M0-176L-30-202M0-176L30-202";
const FLAKE = k("flake", `${FULL("high")}${el("highl", 630, 315, 420, 300, ' opacity=".5"')}${[[370, 130, 0.13], [900, 180, 0.16], [420, 520, 0.18], [860, 540, 0.12], [150, 300, 0.16], [1110, 380, 0.2]].map(([x, y, s]) => g(`translate(${x} ${y}) scale(${s})`, l("snow", 26, list(6, (i) => { const a = i * 60 * Math.PI / 180; return `M0 0L${r0(220 * Math.sin(a))} ${r0(-220 * Math.cos(a))}`; }), ' opacity=".8"'))).join("")}
${g("translate(630 315)", `${list(6, (i) => g(`rotate(${i * 60})`, l("icedd", 24, ARM)))}${list(6, (i) => g(`rotate(${i * 60})`, l("snow", 15, ARM)))}${p("snow", "M0-48L42-24V24L0 48L-42 24V-24Z")}<path d="M0-30L26-15V15L0 30L-26 15V-15Z" fill="none" stroke="${v("icedd")}" stroke-width="5"/>`)}${BEAD(738, 252, 13)}`);

/* ---------- The snow of many winters ---------- */
const BEDS = [["snow", 120, 78], ["ice", 198, 62], ["snow", 260, 48], ["ice", 308, 38], ["iced", 346, 32], ["ice", 378, 27], ["iced", 405, 24], ["icedd", 429, 200]];
const ICE = k("ice", `${FULL("sky")}${rect("skyl", -1500, 40, 4200, 200)}${PTS("snow", 9, [[360, 40], [430, 86], [520, 30], [600, 74], [700, 36], [780, 92], [870, 50], [920, 110], [200, 60], [90, 120], [1060, 50], [1160, 110]])}
${g("rotate(3 630 315)", `${BEDS.map(([c, y, h]) => rect(c, -1500, y, 4200, h + 2)).join("")}${l("icedd", 3, BEDS.slice(1).map(([, y]) => `M-1500 ${y}H2700`).join(""))}${PTS("cloudd", 7, [...Array(60)].map((_, i) => [10 + ((i * 97) % 1240), 140 + ((i * 41) % 130)]))}${PTS("ice", 5, [...Array(40)].map((_, i) => [10 + ((i * 131) % 1240), 440 + ((i * 37) % 80)]))}${l("ice", 3, "M400 470l40 24l-10 30M820 450l-30 34l16 26M1020 470l30 40M180 480l30 20", ' opacity=".7"')}${p("rock", "M-1500 540C-400 520 200 556 500 540S900 556 1200 536S2200 550 2700 540V1700H-1500Z")}${l("rockd", 5, "M380 580l24 4M520 572l30 6M700 584l26 3M860 570l28 5M180 580l24 4M1060 576l30 4")}`)}${BEAD(620, 486, 13)}`);

/* ---------- The stream below the ice, and another heron ---------- */
const BROOK = k("brook", `${FULL("sky")}${rect("skyl", -1500, 120, 4200, 240)}${p("rock", "M-1500 330L-200 300L60 150L250 60L420 20L560 90L700 220L860 330Z")}${p("rockd", "M420 20L560 90L700 220L860 330H620C600 220 520 120 420 20Z", ' opacity=".6"')}
${p("ice", "M250 60L420 40C470 100 520 160 566 216C590 250 590 286 570 310H330C330 220 300 140 250 60Z")}${p("iced", "M330 310C340 270 350 250 372 246C420 240 500 238 580 262C584 284 580 300 570 310Z")}${p("icedd", "M420 312C424 284 446 272 470 274C496 276 508 292 508 312Z")}${l("icedd", 4, "M330 110l60-14M352 160l90-18M364 206l130-22")}
${p("grass", "M-1500 320C-300 300 200 306 420 306S800 316 1200 306S2200 310 2700 320V1700H-1500Z")}${p("sandl", "M420 304C380 340 250 380 60 420S-900 520-1500 540V1700H2700V560C1800 500 1000 440 760 400S560 340 520 304Z")}${p("water", "M436 306C420 350 320 400 180 440S-900 560-1500 580V1700H2700V620C1800 560 960 480 720 430S540 350 504 306Z")}
${l("waterl", 5, "M440 400q50 14 110 6M330 470q60 16 140 4M560 480q70 18 150 8M400 560q80 20 170 6M760 540q60 14 130 6M160 540q60 14 120 4M980 590q60 12 110 4")}${[[350, 410, 30, 15], [860, 450, 38, 18], [300, 600, 40, 18], [1010, 520, 34, 15]].map(([x, y, a, b]) => el("rockd", x, y + 4, a, b) + el("rockl", x - 2, y, a - 3, b - 3)).join("")}
${el("waterd", 742, 540, 66, 12, ' opacity=".5"')}${g("translate(740 540)", SECOND)}${l("waterl", 4, "M704 544a38 7 0 0 0 76 0")}<g class="wt-down">${BEAD(520, 526, 13)}</g>`);

/* ---------- The ground beside the stream ---------- */
const GL = "M-1500 206H492C580 212 760 260 960 272S2000 290 2700 290", GD = "M-1500 206H96M500 208C590 214 760 260 960 272S2000 290 2700 290", GRAINS = [...Array(9)].flatMap((_, r) => [...Array(26)].map((_, c) => [-30 + c * 55 + (r % 2) * 27 + ((c * 5 + r * 3) % 7) - 3, 218 + r * 47 + ((c * 3 + r * 5) % 7) - 3, (c * 7 + r * 11) % 4])).filter(([x, y]) => y > 212 + (x > 92 && x < 480 ? Math.sqrt(Math.max(0, 1 - ((x - 300) / 200) ** 2)) * 96 + 24 : 0) || (x < 480 && y > 340));
const GW = [54, 48, 51, 45], GC = ["sand", "sandl", "sandd", "rockl"];
const GROUND = k("ground", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1010)}${p("hill", "M-1500 150C-300 130 300 150 700 140S1800 150 2700 146V260H-1500Z")}${p("soil", "M-1500 186H92C140 260 200 330 300 330S460 260 508 186H2700V1700H-1500Z")}<g clip-path="url(#~gb)">${rect("skyl", -1500, 186, 4200, 1500)}${p("water", `${GL}V1700H-1500Z`)}<g clip-path="url(#~ga)">${GRAINS.map(([x, y, w]) => "").join("")}${PTS("water", 58, GRAINS)}</g>${GC.map((c, i) => PTS(c, GW[i], GRAINS.filter((q) => q[2] === i))).join("")}</g>
${p("water", "M104 206C150 278 210 330 300 330S456 270 496 206Z")}${rect("waterl", 104, 204, 392, 5)}${l("grass", 14, "M-1500 182H84M514 182H2700")}${l("barkd", 9, "M850 176C846 214 820 236 800 262M850 176C856 220 868 250 862 296M850 190C880 214 900 232 916 270M826 226C810 240 780 246 764 258")}
${p("rock", "M-1500 560C-400 548 300 574 620 560S1400 572 2700 556V1700H-1500Z")}${l("waterd", 5, "M420 560l20 34l-10 40M700 560l-16 30l20 40M880 562l18 30l-8 40")}
${MORE(l("ink0", 5, GD, ' stroke-dasharray="16 12"'))}<g class="wt-sink">${BEAD(0, 0, 10)}</g>`);

/* ---------- The tree, its roots, and its outer wood ---------- */
const TL = "M-1500 362H438C540 370 640 408 760 416S1600 430 2700 430", TD = "M444 364C540 372 640 408 760 416S1600 430 2700 430";
const TREEV = k("tree", `${FULL("sky")}${rect("skyl", -1500, 170, 4200, 260)}${p("hill", "M-1500 330C-300 300 300 336 700 320S1800 334 2700 320V400H-1500Z")}${p("sand", "M-1500 350H2700V1700H-1500Z")}${p("wet", `${TL}V1700H-1500Z`, ' opacity=".5"')}${PTS("sandd", 7, [...Array(330)].map((_, i) => [6 + ((i * 0.7549) % 1) * 1250, 372 + ((i * 0.5698) % 1) * 179]))}${p("rock", "M-1500 556C-300 544 300 570 700 556S1800 566 2700 552V1700H-1500Z")}${l("waterd", 5, "M430 560l20 34l-10 40M700 560l-16 30l20 40M860 562l18 30l-8 40")}
${p("water", "M-1500 362H438C420 400 380 412 300 414H-1500Z")}${rect("waterl", -1500, 360, 1936, 5)}${l("ink0", 4, TD, ' stroke-dasharray="14 11"')}${l("grass", 12, "M446 348H2700")}
${l("barkd", 17, "M640 350C620 390 590 400 560 428M690 350C712 390 744 404 772 436M664 350C660 400 668 430 660 470")}${l("barkd", 8, "M560 428C540 436 520 440 500 456M560 428C556 446 548 456 548 474M772 436C790 446 812 448 830 464M772 436C776 454 786 466 784 482M660 470C650 480 640 486 636 500M660 470C670 484 676 490 678 504")}
${[[530, 160, 66], [800, 160, 68], [580, 104, 66], [752, 102, 68], [664, 90, 72], [664, 160, 84]].map(([x, y, r], i) => o(i % 2 ? "leaf" : "leafd", x, y, r)).join("")}${[[556, 84, 18], [646, 50, 20], [768, 76, 20], [816, 140, 17], [506, 148, 17]].map(([x, y, r]) => o("leafl", x, y, r, ' opacity=".5"')).join("")}
${p("bark", "M622 352C640 320 638 270 630 214L590 160L604 152L652 200L660 130H674L682 200L730 150L742 160L702 214C694 270 694 320 712 352Z")}${p("wood", "M648 352C656 310 654 260 650 214H682C678 260 680 310 688 352Z")}${l("water", 6, "M560 428C590 402 626 390 643 350C652 310 648 260 642 216L604 164")}${l("water", 6, "M772 436C744 402 708 388 693 350C684 310 686 260 692 216L730 160", ' opacity=".9"')}<g class="wt-up">${BEAD(648, 266, 12)}</g>`);

/* ---------- The under side of a leaf ---------- */
const HOLE = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, `${p("leafd", "M-30 0C-26-20 26-20 30 0C26 20-26 20-30 0Z")}${p("leaf", "M-26-1C-22-16 22-16 26-1C14-7-14-7-26-1ZM-26 1C-22 16 22 16 26 1C14 7-14 7-26 1Z")}${el("ink0", 0, 0, 17, 4.6)}`);
const LEAF = k("leaf", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 960)}${p("leafd", "M250 210C340 70 560 30 760 80C880 110 960 170 1010 236C900 330 740 400 560 380C410 362 310 300 250 210Z")}${p("leafl", "M262 210C350 82 560 44 756 92C872 122 946 176 992 234C886 320 736 386 562 368C416 350 322 294 262 210Z")}${l("leaf", 11, "M120 190C190 196 220 200 262 210C460 236 760 232 992 234")}${l("leaf", 5, "M400 224C440 170 480 120 530 86M540 232C590 180 640 130 690 92M690 236C740 190 790 150 836 126M410 226C450 270 480 310 506 350M540 234C580 280 620 320 650 366M690 236C730 270 770 300 810 326M840 236C870 212 890 196 908 176")}
${HOLE(462, 176, 0.8)}${HOLE(630, 160, 0.8)}${HOLE(790, 190, 0.8)}${HOLE(470, 294, 0.8)}${HOLE(740, 300, 0.8)}${HOLE(350, 214, 0.6)}${HOLE(888, 214, 0.6)}${HOLE(596, 296, 1.25)}${l("ink0", 4, "M604 312C616 350 648 372 652 420", ' stroke-dasharray="1 12"')}<g class="wt-out">${BEAD(656, 460, 13)}</g>`);

/* ---------- All the water of the air, laid on the ground: 70 to the centimeter ---------- */
const LAYER = k("layer", `${FULL("sky")}${rect("skyl", -1500, 220, 4200, 300)}${rect("steell", 586, 120, 88, 380, 4)}${l("steel", 4, "M586 122V500H674V122Z")}${l("ink0", 4, list(6, (i) => `M586 ${500 - i * 70}h34`))}${l("ink0", 2.6, list(5, (i) => `M586 ${465 - i * 70}h20`))}${rect("water", -1500, 325, 4200, 176, 0, ' opacity=".7"')}${rect("waterl", -1500, 325, 4200, 6)}${rect("sandd", -1500, 500, 4200, 1300)}${rect("sand", -1500, 500, 4200, 12)}${PTS("rockd", 7, [...Array(40)].map((_, i) => [10 + ((i * 131) % 1240), 530 + ((i * 37) % 90)]))}`);

const VIEWS = { mouth: MOUTH, land: LANDV, cups: CUPS, face: FACE, dish: DISH, speck: SPECK, flake: FLAKE, ice: ICE, brook: BROOK, ground: GROUND, tree: TREEV, leaf: LEAF, layer: LAYER };
const TG = (x, y, t, c = "ink0", a = "middle") => T(x, y, 27, t, c, a);
const PLATE = (x, y, w, t) => rect("white", x - w / 2, y - 28, w, 38, 6) + TG(x, y, t);
const NAMES = {
  cups: `${LESS(TG(630, 592, "965 in the oceans", "ink"))}${MORE(`${TG(522, 580, "17 ice", "ink")}${TG(757, 580, "17 in the ground", "ink")}${l("ink", 3, "M922 556V592")}${TG(938, 616, "1 all the rest", "ink", "end")}`)}`,
  face: MORE(`${PLATE(742, 554, 76, "salt")}`),
  lens: `${TG(432, 498, "rain")}${PLATE(624, 498, 96, "cloud")}`,
  dish: `${TG(470, 130, "1,000 g", "ink")}${TG(780, 390, "35 g", "ink")}`,
  two: `${PLATE(478, 236, 78, "64%")}${PLATE(812, 338, 78, "36%")}`,
  ice: `${TG(350, 176, "snow", "ink0", "start")}${TG(350, 492, "ice", "ink0", "start")}`,
  layer: list(5, (i) => T(650, 440 - i * 70, 25, String(i + 1), "ink0")) + TG(700, 146, "cm", "ink0", "start"),
};
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
export const svg = `<svg class="wt-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>${CLIP("sd", `<path d="${TOPL}C850 420 880 452 960 492S1200 540 1400 556L2700 590V1700H-1500Z"/>`)}${CLIP("gb", '<path d="M-1500 186H92C140 260 200 330 300 330S460 260 508 186H2700V1700H-1500Z"/>')}${CLIP("ga", `<path d="${GL}V-100H-1500Z"/>`)}${PAT("cs", "cups")}${PAT("ci", "white", "cupi", 1.8)}${PAT("cg", "wet")}${PAT("cl", "page", "ink", 1.4)}</defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".wt-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const AT = { sea: [846, 412], air: [880, 262], cloud: [420, 74], snow: [404, 172], end: [500, 288], stream: [604, 356], high: [600, 170], drop: [808, 262] };
export const css = `${S}{${vars(LIGHT)};--wt-ink0:#1B1A2A;--wt-white:#FBFAF7;--wt-gold:#F5B01C;--wt-goldd:#8A5A00;--wt-cupl:#7C879C;--wt-cups:#3F92C8;--wt-cupi:#3D6480}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.wt-${n}`).join()},.wt-more,.wt-t1,.wt-h1,.wt-h2,.wt-cs,.wt-cr,.wt-fl,.wt-cm,.wt-two,.wt-all,.wt-lens,${Object.keys(NAMES).map((n) => `.wt-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.wt-${n}`, SHOW)).join("")}${on("step", [1], ".wt-more", SHOW)}${on("step", [1], ".wt-less", HIDE)}
${on("age", [1], ":is(.wt-t1,.wt-h1)", SHOW)}${on("age", [1], ":is(.wt-t0,.wt-h0)", HIDE)}${on("bead", ["stream"], ".wt-h2", SHOW)}${S}${sel("age", 1)}${sel("bead", "stream")} .wt-h1{opacity:0}
${on("wet", ["cloud", "snow"], ".wt-cs", SHOW)}${on("wet", ["sea", "snow"], ".wt-cr", SHOW)}${on("wet", ["snow"], ":is(.wt-fl,.wt-lens)", SHOW)}${S}${sel("view", "land")}${sel("wet", "snow")} .wt-nlens{opacity:1}${on("wet", ["mouth"], ".wt-cm", SHOW)}${on("arr", ["two"], ".wt-two", SHOW)}${on("arr", ["all"], ".wt-all", SHOW)}
${S} g.wt-bead{transform:translate(846px,412px);transition:transform 1.4s ease-in-out,opacity .4s}${Object.entries(AT).map(([n, [x, y]]) => on("bead", [n], ".wt-bead", `transform:translate(${x}px,${y}px)`)).join("")}
${S} g.wt-sink{transform:translate(551px,328px);transition:transform 1.6s ease-in-out}${on("step", [1], ".wt-sink", "transform:translate(711px,396px)")}
${S}${sel("view", "cups")}${sel("step", 0)} .wt-cr3{opacity:.45}${S}${sel("view", "cups")}${sel("step", 1)} .wt-cs9{opacity:.5}
${["cups", "face", "dish", "ice", "layer"].map((n) => on("view", [n], `.wt-n${n}`, SHOW)).join("")}${S}${sel("view", "land")}${sel("arr", "two")} .wt-ntwo{opacity:1}
${S}.is-live${sel("view", "face")}${sel("step", 0)} .wt-off{animation:wt-off 2.4s ease-out 1}@keyframes wt-off{0%{transform:translate(-60px,170px)}}
${S}.is-live${sel("view", "speck")} .wt-come{animation:wt-come 2.4s ease-out 1}@keyframes wt-come{0%{transform:translate(-30px,-24px)}}
${S}.is-live${sel("view", "brook")} .wt-down{animation:wt-down 3s ease-out 1}@keyframes wt-down{0%{transform:translate(-56px,-196px) scale(1)}}
${S}.is-live${sel("view", "tree")} .wt-up{animation:wt-up 3s ease-in-out 1}@keyframes wt-up{0%{transform:translate(-88px,162px)}50%{transform:translate(-5px,84px)}}
${S}.is-live${sel("view", "leaf")} .wt-out{animation:wt-out 2.4s ease-out 1}@keyframes wt-out{0%{transform:translate(-60px,-164px)}}
${S}${sel("names", "off")} .wt-names{opacity:0}${S}[data-box="narrow"] .wt-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "mouth", bead: "sea", wet: 0, arr: 0, age: 0, step: 0 };
export const story = {
  id: "water", title: "Water", after: "", ages: "Age 11 and up", grain: "line",
  about: "One gold molecule of water goes from the sea, by a cloud, a glacier, a stream, and a tree, to the sea again.",
  start: { set: { ...START }, look: "The mouth of a stream, where it meets the sea, early in the day. A heron stands in the shallow water on one leg. In the water near her one small bead is colored gold." },
  pages: [
    { lines: ["The same water has gone around the Earth for billions of years."], beats: [
      b(0, 7, { view: "land" }, "The land here runs from a high mountain down to the sea. The gold bead stands for one molecule, the smallest bit of water there is, and is drawn far too large.", "", "turn"),
      b(0, 11, { wet: "sea" }, "It is nearly all the same water. Rain is not made new. It was in the sea, or in ice, or in the ground, many times before.", "", "pop")] },
    { lines: ["About 96.5% of it is in the oceans, and about 1.7% is ice."], beats: [
      b(0, 7, { view: "cups", wet: 0 }, "These 1,000 cups stand for all the water on Earth. The oceans fill 965 of them.", "", "turn"),
      b(0, 12, { step: 1 }, "Ice fills 17, and the water in the ground 17 more. All the lakes and rivers, the damp soil, and the air together do not fill the last cup.", "", "pop")] },
    { lines: ["The Sun warms the sea, and water evaporates: it becomes water vapor, a gas."], beats: [
      b(0, 7, { view: "face", step: 0 }, "The gold molecule has left the others, and goes off by itself in the air. It is the same molecule as before.", "", "bright"),
      b(0, 13, { view: "land", bead: "air" }, "Nobody can see water vapor. Nearly 90% of the vapor in the air comes from the sea and other open water, and most of the rest comes from plants.", "", "turn")] },
    { lines: ["The salt stays behind, so the vapor is fresh."], beats: [
      b(0, 3, { view: "face", step: 1 }, "The gray bits are salt. They are mixed in among the molecules of the sea, and they do not evaporate.", "", "pop"),
      b(0, 8, { view: "dish" }, "Fresh water is water that is not salt. In every 1,000 grams of sea water there are about 35 grams of salt. That is 3.5%.", "", "turn")] },
    { lines: ["High up, vapor condenses into the tiny drops of a cloud."], beats: [
      b(0, 3, { view: "speck", step: 0 }, "The air is cold there. Molecules of vapor gather on a speck of dust or salt, and more and more join them.", "", "turn"),
      b(0, 10, { view: "land", bead: "cloud", wet: "cloud" }, "So a cloud is not vapor. It is a great many drops of water, or bits of ice, so small that the moving air holds them up.", "", "pop")] },
    { lines: ["When they grow heavy, they fall as rain or snow: precipitation."], beats: [
      b(0, 9, { view: "flake" }, "Here it is colder than ice, and the gold molecule has become a part of a flake of snow. Precipitation is the word for all that falls, wet or frozen.", "", "bright"),
      b(0, 10, { view: "land", bead: "snow", wet: "snow" }, "The flake comes down on the mountain, but about 80% of all rain and snow falls on the sea. A drop of rain is about 100 times as wide as a drop of a cloud, so it takes about a million of those to make one.", "", "turn")] },
    { lines: ["Old snow is pressed into glaciers, which hold about 69% of all fresh water."], beats: [
      b(0, 5, { view: "ice" }, "The snow of many winters lies here, one on another, and its weight presses the lowest into ice. The gold molecule is deep inside.", "", "low"),
      b(0, 13, { view: "land", bead: "end", wet: 0 }, "A glacier flows downhill, very slowly, and melts at its lower end. The way may take hundreds of years. The great ice of the far south and north is counted here too.", "", "turn")] },
    { lines: ["Rain and melted snow run down streams and rivers toward the sea."], beats: [
      b(0, 7, { view: "brook", age: 1, bead: "stream" }, "The ice has melted, and the gold molecule is in a stream. Hundreds of years have gone by, and this is another heron.", "", "bright"),
      b(0, 11, { view: "land", arr: "two" }, "Not all of the rain comes this way. Of what falls on land, about 64% goes back up into the air, from the ground and from plants. About 36% goes to the sea.", "", "turn")] },
    { lines: ["Some sinks into the ground, and fills the gaps between grains: this is groundwater."], beats: [
      b(0, 4, { view: "ground", arr: 0 }, "The gold molecule has sunk through the bed of the stream, into the sand beside it.", "", "low"),
      b(0, 13, { step: 1 }, "Groundwater is hardly ever a lake or a river in a cave. It lies in small gaps and cracks, and creeps along. Below the dashed line every gap is full.", "", "pop")] },
    { lines: ["Plants take it up through their roots, and let it out through their leaves."], beats: [
      b(0, 6, { view: "tree", step: 0 }, "A tree by the stream has its roots in the wet sand. The gold molecule goes in at a root, and up inside the trunk.", "", "turn"),
      b(0, 13, { view: "leaf" }, "It goes out at a hole in a leaf, too small to see, and is vapor again. Only a little of the water stays in the tree.", "", "bright")] },
    { lines: ["At any one time the air holds only 0.001% of all the water."], beats: [
      b(0, 5, { view: "layer" }, "If all of it lay on the ground as water, spread over the whole Earth, it would be only 2.5 centimeters deep.", "", "turn"),
      b(0, 12, { view: "land", bead: "high" }, "But it is always coming and going. A molecule stays in the air for about 9 or 10 days, and then it falls again.", "", "turn")] },
    { lines: ["There is no first step and no last, and water goes many ways."], beats: [
      b(0, 7, { bead: "drop", wet: "mouth", arr: "all" }, "Rain may fall on the sea it came from, and groundwater may come out again in a stream. Snow may turn to vapor without melting. The gold molecule comes down as rain.", "", "pop"),
      b(0, 12, { view: "mouth", step: 1, wet: 0, arr: 0 }, "It is back in the sea, near where it began. The water in a glass may have been in a cloud, in a tree, and in the ice of a mountain.", "The mouth of the stream at evening. The second heron stands in the shallow water, and rings spread on it from a few last drops of rain. The gold bead is in the water beside her. Behind her the land rises to the mountain, with the glacier, the stream, and the tree.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
