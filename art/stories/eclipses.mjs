/* Eclipses: the third unit of Astronomy (plans/stories-and-courses.md).

   An otter and an old tortoise see an eclipse of the Moon by night, and two weeks later one of the Sun by
   day. The eyes come first: no picture has the Sun in a sky, and nobody faces it. By day they stand with
   their backs to it and look down at a white card on the ground, where the light through a small hole in
   another card makes its image. From space the sunlight comes from the left, and from above the North Pole
   the Moon goes counterclockwise: up the page at the right, down it at the left.

   The state, on the root:
     data-view    bank, above, air, glasses, cards, spot, dusk, sizes, sight, tilt, line
     data-dark    0, 1, 2, 3      the Moon over the river: bright, partly in the shadow, red, red among more stars
     data-at      a, b, c, d, e   where the Moon stands on its path, seen from above
     data-thin    0, 1       the Moon's own shadow
     data-half    0, 1       the night side of the Earth marked
     data-image   0, 1       the Sun's image on the card, drawn larger
     data-way     0, 1       the path of the dark spot over the Earth
     data-both    0, 1       the full Moon and the new Moon on the tilted path
     data-names   off        the check takes the names away

   The Earth's radius is 70 to the Moon's 19 from above. Its shadow is 0.72 as wide at the Moon's path, and
   runs out of the picture on its way to a point. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--ec-${n})`;
const LIGHT = { space: "#1F2850", star: "#FFFFFF", ray: "#FFE28A", sun: "#FFD54F", sunl: "#FFE99A", sea: "#4C9BD6", land: "#77B960", landd: "#5A9B49", ice: "#F4F8FC", night: "#0B1030", line: "#FFFFFF", way: "#C9D2EA", moon: "#F1EFE4", moond: "#C9C6B8", gray: "#C4C6CC", grayd: "#A2A5AE", red: "#C4553A", redd: "#96392A", redl: "#E08A5C", cover: "#4A5170", shad: "#0B1030", hot: "#FFB454", flag: "#FF7A45", air: "#9CCBEA", blue: "#6FA8F5", redray: "#F0744E",
  n1: "#223063", n2: "#3C4D8C", nn: "#141C42", far: "#2F4A5E", hill: "#3E7A4A", hilld: "#2F6039", hilll: "#5C9A5E", river: "#2F5F96", riverl: "#7FA9D6", glint: "#E8E4CE", bank: "#6B5642", d1: "#9AD2F0", d2: "#DDF2F9", dhill: "#8FC46E", dgrass: "#7DBB5C", dgrassd: "#619F45", driver: "#5AA9D6", tree: "#4F8E46", treed: "#3C7336",
  ot: "#8A6246", otd: "#694833", otl: "#C9A583", cream: "#F3E3CC", to: "#8FA05C", tod: "#6E7E42", sh: "#9A6F3E", shd: "#755229", shl: "#C09455", card: "#FFFFFF", cardd: "#C9CEDA", box: "#5C78A8", boxd: "#435B85", panel: "#E9EEF8", film: "#1D1D2B", frame: "#E9B44C", framed: "#C08D2C", shade: "#24304A", dusk1: "#26304F", dusk2: "#E39A5E", dusk3: "#F6CF8E", dland: "#2A3A3E", ink: "#25304E" };
const DARK = { space: "#0F1530", star: "#E6ECF8", ray: "#F6D777", sun: "#FFD24A", sunl: "#FFE48C", sea: "#3F86BE", land: "#649F52", landd: "#4B823D", ice: "#DEE6F0", night: "#060919", line: "#F3F6FC", way: "#B6C1DC", moon: "#EAE7DA", moond: "#BFBBAC", gray: "#B3B6BE", grayd: "#8F939E", red: "#B64C33", redd: "#883224", redl: "#D47E52", cover: "#343A57", shad: "#04060F", hot: "#F5A948", flag: "#FF7A45", air: "#6E9CBC", blue: "#6C9FEA", redray: "#E86E49",
  n1: "#131B40", n2: "#263262", nn: "#0A0F28", far: "#1F3444", hill: "#2B5836", hilld: "#1F4429", hilll: "#447347", river: "#1F4470", riverl: "#5C85B2", glint: "#D6D2BE", bank: "#4B3C2E", d1: "#5E98BA", d2: "#95BCCB", dhill: "#5F8E4D", dgrass: "#527F40", dgrassd: "#3F6931", driver: "#3B7DA4", tree: "#3A6C35", treed: "#2B5528",
  ot: "#7B573E", otd: "#5A3E2C", otl: "#B5937A", cream: "#E3D3BC", to: "#7F8F50", tod: "#606F39", sh: "#875F34", shd: "#634521", shl: "#AB8247", card: "#F1F3F8", cardd: "#A9B0C0", box: "#6B88BA", boxd: "#4D6592", panel: "#222C50", film: "#0C0C14", frame: "#DDA63F", framed: "#B07F25", shade: "#0D1424", dusk1: "#151C38", dusk2: "#B87545", dusk3: "#D3AB6E", dland: "#1A2629", ink: "#EEF2FA" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ec-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "star", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const arrow = (c, x, y, a, n, w = 5) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.6)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.6)} ${r1(w * 1.7)}Z`)}`);
const stars = (n, clear, top = 606, skip = 0) => list(n, (j) => { const i = j + skip, x = -60 + ((i * 263) % 1380), y = 10 + ((i * 149) % top); return (y > 575 && x > 530 && x < 730) || clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); });
const SPACE = (clear) => `${rect("space", -1500, -900, 4200, 2600)}${stars(46, clear)}`;
const RAYS = (x, n = 5, gap = 100, y = 315, len = 40) => list(n, (i) => arrow("ray", x, y + (i - (n - 1) / 2) * gap, 0, len, 4.4));
const SUN = (x, y, r) => `${o("sun", x, y, r * 1.2, ' opacity=".28"')}${o("sun", x, y, r)}${o("sunl", x - r * 0.2, y - r * 0.2, r * 0.6)}`;

/* ---------- The otter and the tortoise ---------- */
const TORTOISE = (look = 0) => `${el("shade", 6, 2, 78, 8, ' opacity=".3"')}${p("tod", "M-62-8C-80-10-88-2-92 2C-80 4-66 4-58 0Z")}${p("tod", "M-50-14H-26V0H-54C-56-6-54-12-50-14ZM28-14H52C56-10 58-4 56 0H30Z")}${p("to", "M-50-14H-32V-2H-54C-56-6-54-12-50-14ZM28-14H44C48-10 50-6 48-2H30Z")}${g(`rotate(${look} 58 -28)`, `${p("tod", "M50-16C60-20 66-34 72-46C78-62 104-62 110-46C114-34 104-24 92-24C82-22 76-10 62-8Z")}${p("to", "M50-20C60-24 66-36 72-47C78-60 100-61 106-48C108-38 100-30 90-30C80-28 74-16 62-14Z")}${o("white", 94, -46, 5.4)}${o("ink0", 95.6, -45, 3.4)}${l("tod", 2.4, "M110-37C104-33 98-33 93-35M82-54L88-57M80-40l4-3")}`)}${p("shd", "M-66-10C-66-56-34-80 0-80S64-56 62-10C30-4-34-4-66-10Z")}${p("sh", "M-66-12C-64-54-34-78-3-79C32-76 46-46 40-12C10-6-34-6-66-12Z")}${p("shl", "M-22-66L6-68L14-46L-6-34L-28-44ZM-48-46L-36-40L-34-20L-56-18ZM22-42L36-46L40-22L20-20L10-30ZM-22-28L-6-26L-4-14L-24-14Z", ' opacity=".75"')}${p("shd", "M-70-14C-30-4 30-4 66-14C68-6 62-2 54-1C20 4-24 4-60-1C-68-4-72-8-70-14Z")}`;
/* On his back in the river, his head to the left. */
const FLOATS = `${p("otd", "M-86 4C-70-24-20-34 30-28C62-24 84-14 100-2L138-16C146-14 146-4 138 0L104 14H-80Z")}${p("ot", "M-84 4C-68-24-20-33 28-27C58-23 78-14 92-3C60 6-40 10-84 4Z")}${p("otl", "M-60-10C-34-26 16-27 50-17C30-8-30-4-60-10Z")}${p("otd", "M92-14L100-40C108-46 116-40 114-32L104-8ZM70-18L74-42C82-50 92-44 89-36L82-14Z")}${o("otd", -96, -14, 29)}${o("ot", -98, -16, 26)}${o("otd", -84, -40, 7)}${o("otd", -118, -34, 7)}${el("cream", -101, -24, 14, 11)}${el("ink0", -101, -31, 5, 3.6)}${o("ink0", -90, -14, 3.6)}${o("ink0", -112, -13, 3.6)}${l("ink0", 2.2, "M-107-19C-103-15-98-15-94-19")}${l("otl", 1.8, "M-90-26L-76-30M-90-22L-75-22M-112-26L-126-30M-112-22L-127-21")}${l("otd", 9, "M-40-24C-30-34-20-36-12-30M8-30C2-38-6-38-12-32")}`;
/* Standing, seen from his right side, his head bent toward the ground before him. */
const STANDS = `${el("shade", 30, 2, 60, 7, ' opacity=".28"')}${p("otd", "M-30-14C-56-12-84-6-104 2C-84 10-50 8-20 2Z")}${el("otd", 14, -3, 27, 9)}${p("otd", "M-34-8C-48-60-40-128-8-150C22-150 38-110 34-60C32-34 28-14 22-4C2 2-22 0-34-8Z")}${p("ot", "M-34-10C-46-60-38-126-10-148C10-146 20-106 16-58C14-34 10-16 4-6C-10-2-24-4-34-10Z")}${p("otl", "M30-108C38-80 34-40 24-14C16-20 14-60 20-104Z")}${g("translate(10 -160) rotate(50)", `${o("otd", 2, 0, 32)}${o("ot", 0, -3, 29)}${o("otd", -16, -26, 8)}${el("cream", 24, 8, 16, 12)}${el("ink0", 36, 2, 5, 4.4)}${o("white", 14, -7, 6.6)}${o("ink0", 16.6, -7.4, 3.9)}${l("ink0", 2.2, "M34 12C29 16 23 16 19 13")}${l("otl", 1.8, "M22 12L4 18M22 8L3 9")}`)}`;

/* ---------- The river by night; the Moon stands due south, 7 units over the hills for each degree ---------- */
const HZ = 372, MX = 640, MY = HZ - 7 * 24, MR = 62;
const MARKS = (c) => `${p(c, "M-62-30C-70-58-40-74-18-66C-2-60-6-40-22-34C-34-22-52-14-62-30Z")}${p(c, "M-74 0C-80 28-60 52-40 48C-22 42-30 18-44 8C-54-4-68-12-74 0Z")}${o(c, 26, -44, 19)}${p(c, "M34-20C52-30 74-16 68 4C60 20 40 14 32 4C26-6 26-14 34-20Z")}${o(c, 72, -30, 9)}${o(c, 4, 18, 9)}${o(c, 22, 62, 6)}`;
const MOON = g(`translate(${MX} ${MY}) scale(${MR / 100})`, `${k("ec-halo", `${o("moon", 0, 0, 150, ' opacity=".08"')}${o("moon", 0, 0, 122, ' opacity=".12"')}`)}${o("moon", 0, 0, 100)}${MARKS("moond")}<g clip-path="url(#~mn)">${k("ec-rim", o("cover", 0, 50, 265))}</g>${k("ec-red", `${o("redd", 0, 0, 100)}<g clip-path="url(#~mn)">${o("red", 0, -26, 104)}${o("redl", 0, -96, 62, ' opacity=".35"')}</g>${MARKS("redd")}`)}`);
const BANK = k("ec-bank", `${rect("n1", -1500, -900, 4200, 1500)}${p("n2", `M-1500 236H2700V${HZ + 60}H-1500Z`, ' opacity=".6"')}${k("ec-deep", rect("nn", -1500, -900, 4200, 1500, 0, ' opacity=".62"'))}${stars(26, [[MX, MY, 100]], 330)}${k("ec-more", stars(70, [[MX, MY, 72]], 334, 60))}${MOON}
${p("far", `M-1500 ${HZ}C-300 ${HZ - 40} 100 ${HZ - 6} 400 ${HZ - 26}S900 ${HZ - 8} 1240 ${HZ - 34}S2300 ${HZ - 10} 2700 ${HZ}V520H-1500Z`)}${rect("river", -1500, HZ + 18, 4200, 1300)}${k("ec-halo", l("glint", 5, "M612 402H668M600 424H652M640 446H700M606 470H650", ' opacity=".55"'))}${l("riverl", 4, "M820 420H900M960 440H1050M760 500H850M980 520H1060M860 580H950M1080 470H1150", ' opacity=".5"')}
${p("hilld", "M-1500 440C-200 400 200 410 400 440C520 460 590 520 620 650H-1500Z")}${p("hill", "M-1500 456C-200 416 190 424 384 452C500 472 566 530 590 650H-1500Z")}${l("hilll", 4, "M200 520l-5-12M208 520v-14M216 520l5-12M520 600l-5-12M528 600v-14M536 600l5-12M330 600l-5-12M338 600v-14M346 600l5-12")}
${l("treed", 6, "M250 470C246 420 252 380 240 330M268 474C270 430 262 400 276 350M232 476C226 440 230 410 214 372")}${el("tree", 240, 326, 6, 20)}${el("tree", 277, 344, 6, 20)}${el("tree", 213, 366, 6, 18)}
${g("translate(430 520) scale(1.08)", TORTOISE(-14))}${g("translate(780 520)", `${FLOATS}${l("riverl", 5, "M-134 12C-100 18-60 14-20 18S70 14 112 18M-100 30C-50 36 30 32 80 34")}`)}`);

/* ---------- From above the North Pole ---------- */
const ER = 70, MO = 19, WR = 215, WIDE = WR * 3.6;
const nightHalf = (r, op = 0.76) => `<path fill="${v("night")}" fill-opacity="${op}" d="M0-${r}A${r} ${r} 0 0 1 0 ${r}Z"/>`;
const FROMTOP = (r) => g(`scale(${r1(r) / 100})`, `${p("land", "M-70-46C-52-78-10-90 14-74C30-60 8-46-6-40C-24-34-22-16-44-12C-66-10-80-26-70-46ZM30-30C54-52 82-34 86-6C84 20 62 34 44 22C30 10 18-14 30-30ZM-54 24C-34 14-8 26-4 46C-8 72-26 88-44 74C-60 60-70 36-54 24ZM16 54C30 46 46 54 44 66C34 80 18 82 12 72Z")}${o("ice", 0, 0, 20)}`);
const AT = { a: 112, b: 160, c: 180, d: 335, e: 360 };
const ABOVE = k("ec-above", `${SPACE([[630, 315, 90]])}${RAYS(322)}${g("translate(630 315)", `${p("shad", `M0-${ER}L${WIDE + 83} 0L0 ${ER}Z`, ' opacity=".85"')}<circle r="${WR}" fill="none" stroke="${v("way")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${[45, 135, 225, 315].map((a) => g(`rotate(${-a}) translate(${WR} 0) rotate(-90)`, p("way", "M-9-9L11 0L-9 9Z"))).join("")}${o("sea", 0, 0, ER)}${FROMTOP(ER)}${nightHalf(ER)}${k("ec-orb", g(`translate(-${WR} 0)`, k("ec-held", `${k("ec-thin", `${p("night", `M0-${MO}L${WR - ER + 4}-1.6V1.6L0 ${MO}Z`, ' opacity=".9"')}${k("ec-pale", p("night", `M0-${MO}L156-38A${ER} ${ER} 0 0 0 156 38L0 ${MO}Z`, ' opacity=".3"'))}`)}${o("gray", 0, 0, MO)}${p("grayd", "M-12-6C-8-12-2-10-3-5C-6 0-12 0-12-6ZM-9 6C-5 4-1 8-4 11C-8 12-11 9-9 6Z")}${nightHalf(MO)}${k("ec-dim", o("red", 0, 0, MO))}`)))}${k("ec-nightarc", l("hot", 7, `M0-${ER + 9}A${ER + 9} ${ER + 9} 0 0 1 0 ${ER + 9}`))}${k("ec-daydot", `${o("night", -ER * 0.99, 0, 3.4)}`)}`)}`);

/* ---------- The red light that comes through the air, from the side ---------- */
const AR = 112, AX = 490, FM = 862;
const AIR = k("ec-air", `${SPACE([[AX, 315, 150], [FM, 315, 50]])}${g(`translate(${AX} 315)`, `${p("shad", `M0-${AR}L900-34V34L0 ${AR}Z`, ' opacity=".85"')}${o("air", 0, 0, AR + 17, ' opacity=".75"')}${o("sea", 0, 0, AR)}${g("rotate(23.4)", p("land", "M-60-70C-30-98 20-96 44-82C54-66 30-56 14-46C-4-40-10-22-30-24C-52-30-70-48-60-70ZM-20 4C6-8 40 4 38 30C30 58 14 78 2 66C-10 46-30 24-20 4ZM56-20C72-26 86-12 84 6C72 14 56 0 56-20Z"))}${nightHalf(AR)}`)}
${[-1, 1].map((s) => list(3, (i) => { const q = AR + 3 + i * 5, tx = FM - 30 - AX, ty = 7 * (1 - i), a = Math.asin(q / Math.hypot(tx, ty)) + Math.atan2(ty, tx), bx = tx - ((ty + q) / Math.sin(a)) * Math.cos(a), y0 = -s * -q; return `${l("ray", 4, `M${AX - 170} ${r1(315 + y0)}H${r1(AX + bx)}`)}${l("redray", 4, `M${r1(AX + bx)} ${r1(315 + y0)}L${FM - 30} ${r1(315 - s * ty)}`)}`; })).join("")}${[[-42, -122, -112], [-14, -130, -70], [18, -126, -40], [-42, 122, 112], [-14, 130, 70], [18, 126, 40]].map(([x, y, a]) => arrow("blue", AX + x, 315 + y, a, 40, 4)).join("")}${o("redd", FM, 315, 30)}${o("red", FM - 3, 312, 26)}`);

/* ---------- Eclipse glasses, by themselves ---------- */
const GLASSES = k("ec-glasses", `${rect("panel", -1500, -900, 4200, 2600)}${el("shade", 630, 424, 250, 16, ' opacity=".16"')}${p("framed", "M372 262L352 268L338 400L356 404ZM888 262L908 268L922 400L904 404Z")}${p("framed", "M368 232H892C904 232 910 240 908 252L892 394C890 408 880 414 868 414H716C700 414 692 404 684 390L660 350C646 330 614 330 600 350L576 390C568 404 560 414 544 414H392C380 414 370 408 368 394L352 252C350 240 356 232 368 232Z")}${p("frame", "M368 224H892C904 224 910 232 908 244L892 386C890 400 880 406 868 406H716C700 406 692 396 684 382L660 342C646 322 614 322 600 342L576 382C568 396 560 406 544 406H392C380 406 370 400 368 386L352 244C350 232 356 224 368 224Z")}${rect("film", 396, 262, 164, 106, 12)}${rect("film", 700, 262, 164, 106, 12)}${l("cardd", 5, "M414 284L446 284M718 284L750 284", ' opacity=".45"')}`);

/* ---------- By day: their backs to the Sun, which is behind them at the left and out of the picture ---------- */
const GY = 540, SL = Math.cos(70 * D) / Math.sin(70 * D), HX = 668, HY = 352, spotX = HX + (GY - HY) * SL;
const slant = (x, y0, y1) => `M${r1(x)} ${y0}L${r1(x + (y1 - y0) * SL)} ${y1}`;
const CARDS = k("ec-cards", `${rect("d1", -1500, -900, 4200, 1500)}${p("d2", "M-1500 250H2700V460H-1500Z", ' opacity=".8"')}${p("dhill", "M-1500 420C-300 380 200 400 600 414S1700 390 2700 420V520H-1500Z")}${p("driver", "M860 640C900 560 1000 500 1200 470S1900 450 2700 446V1300H840Z")}${p("dgrassd", "M-1500 452C-200 436 500 446 880 462C1040 470 940 540 884 640V1300H-1500Z")}${p("dgrass", "M-1500 470C-200 454 480 462 860 478C990 488 900 556 858 640V1300H-1500Z")}
${l("ray", 5, `${slant(300, -60, GY - 60)}${slant(520, -60, HY - 12)}${slant(780, -60, GY - 16)}${slant(900, -60, GY - 60)}`, ' opacity=".5"')}
${p("shade", `M${r1(HX - 78 + (GY - HY) * SL)} ${GY - 16}H${r1(HX + 78 + (GY - HY) * SL)}L${r1(HX + 96 + (GY - HY) * SL)} ${GY + 26}H${r1(HX - 60 + (GY - HY) * SL)}Z`, ' opacity=".34"')}${p("shade", `M452 ${GY + 8}H520L586 ${GY + 34}H500Z`, ' opacity=".24"')}
${p("cardd", `M${r1(spotX - 56)} ${GY - 10}H${r1(spotX + 44)}L${r1(spotX + 58)} ${GY + 19}H${r1(spotX - 44)}Z`)}${p("card", `M${r1(spotX - 56)} ${GY - 12}H${r1(spotX + 44)}L${r1(spotX + 58)} ${GY + 14}H${r1(spotX - 44)}Z`, ' opacity=".62"')}
${l("ray", 7, slant(HX, HY, GY - 2))}${el("sunl", spotX, GY + 1, 9, 4.5)}
${g(`translate(478 ${GY + 10}) scale(1.24)`, STANDS)}${g(`translate(572 ${GY + 30}) scale(.86)`, TORTOISE(26))}
${p("boxd", `M${HX - 78} ${HY - 9}L${HX - 60} ${HY + 10}H${HX + 96}L${HX + 78} ${HY - 9}Z`)}${p("box", `M${HX - 78} ${HY - 13}L${HX - 60} ${HY + 6}H${HX + 96}L${HX + 78} ${HY - 13}Z`)}${el("sunl", HX + 8, HY - 3, 6, 3)}${l("otd", 17, `M494 416C530 406 560 386 ${HX - 72} ${HY + 4}`)}${l("ot", 12, `M494 416C530 406 560 386 ${HX - 72} ${HY + 4}`)}${o("otd", HX - 68, HY + 2, 10)}`);
/* The white card on the grass, close by, as the two see it when they look down: north is at the top. It lies in the shade of the upper card. */
const CARD = k("ec-card", `${rect("dgrass", -1500, -900, 4200, 2600)}${l("dgrassd", 6, "M360 60l-7-16M370 60v-18M380 60l7-16M960 560l-7-16M970 560v-18M980 560l7-16M200 300l-7-16M210 300v-18M220 300l7-16M1050 200l-7-16M1060 200v-18M1070 200l7-16")}${rect("shade", 340, 72, 580, 500, 6, ' opacity=".34"')}${rect("shade", 414, 146, 440, 352, 6, ' opacity=".25"')}${rect("cardd", 410, 138, 440, 350, 6)}<g clip-path="url(#~cd)">${g("translate(630 313) scale(1.15)", `${o("sun", 0, 0, 100)}${o("sunl", 0, 0, 100, ' opacity=".55"')}${k("ec-over", o("cardd", 0, -50, 102))}`)}</g>`);

/* ---------- The Earth as the Sun lights it, with the Moon's shadow on it; the shadow moves to the east ---------- */
const SR = 210, SPOT = k("ec-spot", `${SPACE([[630, 300, 230]])}${g("translate(630 300)", `${o("sea", 0, 0, SR)}<g clip-path="url(#~er)">${p("land", "M-190-90C-150-170-60-200-10-176C6-150-40-130-30-108C-60-96-66-60-100-54C-130-60-176-50-190-90ZM-60-20C-10-40 50-20 54 24C40 76 10 130-14 116C-40 70-90 30-60-20ZM60-150C120-176 190-120 206-60C200-20 160-6 140-30C120-20 100-50 90-70C60-80 40-120 60-150ZM120 50C150 40 184 60 176 92C150 116 112 96 120 50Z")}${p("land", "M-40-86C-24-104 22-100 32-82C36-64 10-58-8-60C-30-60-46-70-40-86Z")}${el("ice", 0, -186, 54, 21)}${k("ec-way", l("night", 9, list(43, (i) => { const x = -210 + i * 10; return `${i ? "L" : "M"}${x} ${r1(-43 + (x + 4) * (x + 4) * 0.00055)}`; }), ' opacity=".62"'))}${k("ec-spots", `${o("night", 0, 0, 116, ' opacity=".34"')}${o("night", 0, 0, 5.4)}`)}</g>${g("translate(-4 -72)", `${l("line", 5, "M0 0V-40")}${p("flag", "M2-41L32-31L2-20Z")}${o("line", 0, 0, 6)}`)}`)}`);

/* ---------- In the narrow path, for a few minutes ---------- */
const DUSK = k("ec-dusk", `${rect("dusk1", -1500, -900, 4200, 1600)}${p("dusk2", "M-1500 330C-200 300 200 296 630 296S1500 300 2700 330V520H-1500Z", ' opacity=".7"')}${p("dusk3", "M-1500 392C-200 372 200 368 630 368S1500 372 2700 392V520H-1500Z", ' opacity=".85"')}${stars(16, [], 230)}${p("dland", "M-1500 440C-600 410-200 446 100 424S500 400 700 426S1100 404 1400 428S2400 410 2700 440V1700H-1500Z")}${p("night", "M-1500 520C-200 490 300 506 700 498S1700 500 2700 520V1700H-1500Z", ' opacity=".6"')}${l("dusk1", 6, "M860 424V380M860 392L842 376M860 398L880 378M392 420V384M392 398L378 384M392 402L408 388")}${o("dland", 860, 366, 22)}${o("dland", 392, 372, 18)}`);

/* ---------- The two sizes on one scale, 400 to 1; and why they look alike ---------- */
const SIZES = k("ec-sizes", `${SPACE([[400, 315, 60]])}${SUN(830, 315, 300)}${o("moon", 400, 315, 0.75)}<circle cx="400" cy="315" r="24" fill="none" stroke="${v("line")}" stroke-width="3"/>`);
const EYE = 374, SD = 436, SMR = 108, MD = 128;
const SIGHT = k("ec-sight", `${SPACE([[EYE + SD, 315, 150], [EYE + MD, 315, 60]])}${SUN(EYE + SD, 315, SMR)}${l("ray", 3.6, `M${EYE} 315L${EYE + SD} ${315 - SMR}M${EYE} 315L${EYE + SD} ${315 + SMR}`, ' stroke-dasharray="2 9"')}${o("gray", EYE + MD, 315, SMR * MD / SD - 1)}${o("grayd", EYE + MD - 8, 308, 7)}${o("grayd", EYE + MD + 9, 322, 5)}${g(`translate(${EYE - 28} 315)`, `${o("sea", 0, 0, 28)}${p("land", "M-16-12C-6-22 10-18 12-8C4 0 8 8-2 10C-14 8-22-2-16-12Z")}`)}`);

/* ---------- From the side: a path that leans, and the same path when its crossings are in line ---------- */
const TR = 58, TM = 16, TL = 204, cx = TL * Math.cos(30 * D), cy = TL * Math.sin(30 * D);
const SMOON = (x, y, red = 0) => g(`translate(${r1(x)} ${r1(y)})`, `${o("gray", 0, 0, TM)}${red ? o("red", 0, 0, TM) : nightHalf(TM)}`);
const SIDE = `${o("sea", 0, 0, TR)}${g("rotate(23.4)", p("land", "M-32-36C-16-50 10-50 22-42C28-34 16-28 8-24C-2-20-6-12-16-12C-28-16-38-26-32-36ZM-10 2C4-4 20 2 20 16C16 30 8 40 2 34C-6 24-16 12-10 2Z"))}${nightHalf(TR)}`;
const BASE = `${SPACE([[630, 315, 80], [630 + cx, 315 - cy, 30], [630 - cx, 315 + cy, 30]])}${RAYS(322)}`;
const TILTV = k("ec-tilt", `${BASE}${g("translate(630 315)", `${p("shad", `M0-${TR}L735 0L0 ${TR}Z`, ' opacity=".85"')}${k("ec-both", p("night", `M${r1(-cx)} ${r1(cy - TM)}L${r1(-cx + 200)} ${r1(cy)}L${r1(-cx)} ${r1(cy + TM)}Z`, ' opacity=".95"'))}${l("way", 3, `M-${TL + 20} 0H-${TR + 8}M${TR + 8} 0H${TL + 20}`, ' opacity=".5" stroke-dasharray="1 9"')}${l("way", 4, `M${r1(-cx * 1.1)} ${r1(cy * 1.1)}L${r1(cx * 1.1)} ${r1(-cy * 1.1)}`, ' stroke-dasharray="2 9"')}${SIDE}${l("hot", 4, `M${TL * 0.62} 0A${TL * 0.62} ${TL * 0.62} 0 0 0 ${r1(TL * 0.62 * Math.cos(30 * D))} ${r1(-TL * 0.62 * Math.sin(30 * D))}`)}${k("ec-both", `${SMOON(cx, -cy)}${SMOON(-cx, cy)}`)}`)}`);
const LINEV = k("ec-line", `${BASE}${g("translate(630 315)", `${p("shad", `M0-${TR}L735 0L0 ${TR}Z`, ' opacity=".85"')}${l("way", 4, `M-${TL} 0A${TL} ${r1(TL / 2)} 0 0 1 ${TL} 0`, ' stroke-dasharray="2 9"')}${SIDE}${l("way", 4, `M-${TL} 0A${TL} ${r1(TL / 2)} 0 0 0 ${TL} 0`, ' stroke-dasharray="2 9"')}${SMOON(TL, 0, 1)}`)}`);

const SCALE = k("ec-scale", T(630, 613, 24, "Not to scale"));
export const svg = `<svg class="ec-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~mn"><circle r="100"/></clipPath><clipPath id="~cd"><rect x="410" y="138" width="440" height="350"/></clipPath><clipPath id="~er"><circle r="${SR}"/></clipPath></defs>
${BANK}${ABOVE}${AIR}${GLASSES}${CARDS}${CARD}${SPOT}${DUSK}${SIZES}${SIGHT}${TILTV}${LINEV}${SCALE}
${k("ec-names", `${k("ec-big", `${T(400, 376, 26, "the Moon")}${T(760, 326, 32, "the Sun", "ink0")}`)}${k("ec-two", `${T(792, 176, 25, "full Moon")}${T(462, 466, 25, "new Moon")}`)}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ec-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", VIEWS = ["bank", "above", "air", "glasses", "cards", "card", "spot", "dusk", "sizes", "sight", "tilt", "line"];
export const css = `${S}{${vars(LIGHT)};--ec-ink0:#1B1A2A;--ec-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:transform 2.4s cubic-bezier(.4,.1,.4,1),opacity .4s}
:is(${VIEWS.map((n) => `.ec-${n}`).join()},.ec-red,.ec-deep,.ec-more,.ec-thin,.ec-pale,.ec-dim,.ec-nightarc,.ec-daydot,.ec-way,.ec-both,.ec-scale,.ec-big,.ec-two){opacity:0}
${VIEWS.map((n) => on("view", [n], `.ec-${n}`, SHOW)).join("")}${on("view", ["above", "air", "spot", "sight", "tilt", "line"], ".ec-scale", SHOW)}
${S} .ec-rim{transform:translateX(-400px)}${on("dark", [1], ".ec-rim", "transform:translateX(-260px)")}${on("dark", [2, 3], ".ec-rim", "transform:translateX(-20px)")}${on("dark", [2, 3], ".ec-red", `${SHOW};transition-delay:1.2s`)}${on("dark", [2, 3], ".ec-halo", HIDE)}${on("dark", [2, 3], ".ec-deep", SHOW)}${on("dark", [3], ".ec-more", SHOW)}
${Object.entries(AT).map(([n, a]) => `${on("at", [n], ".ec-orb", `transform:rotate(-${a}deg)`)}${on("at", [n], ".ec-held", `transform:rotate(${a}deg)`)}`).join("")}${S}:not([data-view="above"]) :is(.ec-orb,.ec-held){transition:transform 0s .4s}
${on("thin", [1], ".ec-thin", SHOW)}${on("at", ["e"], ":is(.ec-pale,.ec-daydot)", SHOW)}${on("at", ["c"], ".ec-dim", SHOW)}${on("half", [1], ".ec-nightarc", SHOW)}
${S}.is-live${at("image", 1)} .ec-over{animation:ec-over 7s linear 1}
${S} .ec-spots{transform:translate(-4px,-43px)}${on("way", [1], ".ec-spots", "transform:translate(96px,-37.5px)")}${on("way", [1], ".ec-way", SHOW)}
${on("both", [1], ".ec-both", SHOW)}${S}${at("view", "tilt")}${at("both", 1)} .ec-two{opacity:1}${on("view", ["sizes"], ".ec-big", SHOW)}
@keyframes ec-over{0%{transform:translateX(210px)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("box", "cover")} .ec-scale{opacity:0}${S}${at("names", "off")} .ec-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "bank", dark: 0, at: "a", thin: 0, half: 0, image: 0, way: 0, both: 0 };
export const story = {
  id: "eclipses", title: "Eclipses", after: "", ages: "Age 11 and up", grain: "line",
  about: "An otter and an old tortoise see the shadow of the Earth, and then the shadow of the Moon.",
  start: { set: { ...START }, look: "A riverbank on a clear night in June. The full Moon stands over the water, bright all over. An otter floats on his back, and an old tortoise sits on the bank." },
  pages: [
    { lines: ["In an eclipse, the Earth's shadow falls on the Moon, or the Moon's on the Earth."], beats: [
      b(0, 5, { view: "above" }, "We look down from above the North Pole. Sunlight comes from the left, so the Earth's shadow points to the right. The Moon is not in it yet.", "", "turn"),
      b(0, 15, { thin: 1 }, "The Moon has a shadow too, a thin one. It also points away from the Sun, and most of the time it falls on nothing.", "", "pop")] },
    { lines: ["In a lunar eclipse, the full Moon passes through the Earth's shadow."], beats: [
      b(0, 6, { at: "b" }, "The Moon is full, on the side of the Earth away from the Sun. It goes around the Earth, and it is coming to the edge of the shadow.", "", "pop"),
      b(0, 11, { view: "bank", dark: 1 }, "On the riverbank, a dark part shows at the Moon's left edge, and it grows. Its rim is curved, because the Earth is round and so is its shadow.", "", "low")] },
    { lines: ["When the whole Moon is in the shadow, it turns a dim red, not black."], beats: [
      b(0, 7, { dark: 2 }, "About an hour later the whole Moon is inside the shadow. A phase takes days to change, so this is no phase.", "", "low"),
      b(0, 14, { dark: 3 }, "The otter thought that the Moon would go out. It glows a dim red instead, and more stars can be seen around it.", "", "bright")] },
    { lines: ["The red light comes through the Earth's air, which bends it toward the Moon."], beats: [
      b(0, 7, { view: "air" }, "Here is the Earth from the side, with its air drawn far too thick. The air scatters most of the blue light away, and the red goes on through.", "", "turn"),
      b(0, 13, {}, "The air bends the red light a little, into the shadow. It is the light of every sunrise and sunset on the Earth, all at once.")] },
    { lines: ["A lunar eclipse can be seen from the whole night side of the Earth."], beats: [
      b(0, 5, { view: "bank" }, "The otter and the tortoise watch the red Moon. The Moon is safe to look at, in an eclipse or out of one. The Sun is not."),
      b(0, 13, { view: "above", at: "c", half: 1 }, "Half of the Earth has night, and all of that half is turned toward the Moon.", "", "turn")] },
    { lines: ["In a solar eclipse, the new Moon passes between the Sun and the Earth."], beats: [
      b(0, 6, { at: "d", half: 0 }, "Two weeks have gone by, and the Moon is new. It is on the Sun's side of the Earth now.", "", "pop"),
      b(0, 13, { at: "e" }, "The Moon's shadow falls on the day side of the Earth, and it moves across the land and the sea.", "", "low")] },
    { lines: ["Never look at the Sun without eclipse glasses, even when most of it is covered."], beats: [
      b(0, 7, { view: "glasses", dark: 0 }, "These are eclipse glasses. Sunglasses will not do, however dark they are. A grown-up must check eclipse glasses first: if they are torn or scratched, throw them away. Never look at the Sun through binoculars, a telescope, or a camera, even with eclipse glasses on.", "", "turn"),
      b(0, 14, { view: "cards" }, "Here is a way that needs no glasses. The otter and the tortoise turn their backs to the Sun. Sunlight goes through a small hole in the upper card and falls on the white card below. They look down at the white card, and never up through the hole.", "", "bright")] },
    { lines: ["Over a wide area it is a partial eclipse: the Moon covers part of the Sun."], beats: [
      b(0, 8, { view: "spot" }, "The paler part of the Moon's shadow is thousands of kilometers wide. The riverbank is in it.", "", "turn"),
      b(0, 15, { view: "card", image: 1 }, "The bright spot on the white card is an image of the Sun, shown larger here. The Moon has covered it little by little, from the right, and a crescent is left.", "", "pop")] },
    { lines: ["In a narrow path it is a total eclipse, and the Moon covers the whole Sun."], beats: [
      b(0, 3, { view: "spot", way: 1, image: 0 }, "The darkest part of the shadow is only a small spot. It moves over the Earth, and the places that it crosses make a long, narrow path.", "", "turn"),
      b(0, 15, { view: "dusk" }, "In the path the day grows as dark as dusk, for a few minutes at most. The rule for your eyes is the same there: never without eclipse glasses.", "", "low")] },
    { lines: ["The Sun is about 400 times as wide as the Moon, but 400 times as far."], beats: [
      b(0, 10, { view: "sizes" }, "Here are the Sun and the Moon side by side, each drawn to the same scale. The Moon is the tiny dot inside the ring.", "", "turn"),
      b(0, 15, { view: "sight" }, "The Sun is so much farther away that the two look about the same size from the Earth. That is how so small a Moon can cover it.", "", "bright")] },
    { lines: ["The Moon's orbit is tilted, so in most months the shadows fall on nothing."], beats: [
      b(0, 4, { view: "tilt" }, "We look from the side now. The Moon's orbit leans by about 5 degrees. It is drawn leaning much more, so that you can see it.", "", "turn"),
      b(0, 13, { both: 1 }, "This full Moon passes above the Earth's shadow. This new Moon passes too low, and its shadow misses the Earth.", "", "pop")] },
    { lines: ["An eclipse comes only when the Sun, the Earth, and the Moon are in line."], beats: [
      b(0, 3, { view: "line" }, "About twice a year, for a few weeks, the Moon's orbit is turned so that a full Moon or a new Moon comes into line. Then a shadow falls on something.", "", "turn"),
      b(0, 14, { view: "bank" }, "This is the next full Moon. It has missed the shadow, and it is bright all over. There are from four to seven eclipses in a year, of both kinds together. They are only shadows, and they do no harm.", "The riverbank at night, a month after the first eclipse. The full Moon stands over the water, bright all over. The otter floats on his back, and the old tortoise sits on the bank.", "bright")] },
  ],
  cover: { ...START, dark: 1 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
