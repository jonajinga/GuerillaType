/* Acids and bases: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    counter, acid, base, scale, ten, juice, mix, rain, cave, sea
     data-acid    0 to 2      one acid parts from a hydrogen ion, which a molecule of water holds; a mark at it
     data-base    0, 1        a base takes a hydrogen ion from a molecule of water
     data-scale   0 to 3      pure water at 7, the acid side, the basic side
     data-ten     0 to 2      ten hydrogen ions in one window, and one in the other
     data-juice   0 to 2      two glasses of the juice, and their new colors
     data-mix     0 to 3      a mark for the vinegar, one for the baking soda, one for both, and the ions
     data-rain    0 to 2      the two molecules, and carbonic acid
     data-cave    0 to 2      the cracks wider, and a cave
     data-sea     0 to 3      carbon dioxide going in, the sea on the scale before, and now
     data-names   off         the check takes the names away

   A hydrogen ion is never drawn alone: a molecule of water holds it, and one plus sign stands over the
   whole. The colors of the scale are not those of the cabbage, and neither end is painted as a danger.
   No hand, no amount, and no cleaner is drawn, since the unit sets no experiment. The shell stays whole. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--q-${n})`;
const LIGHT = { paper: "#F7F3E8", ink: "#26304E", space: "#E7EEF6", wall: "#E4E6D2", walld: "#CBD0B4", wood: "#C08A58", woodd: "#8F5F37", woodl: "#D9AC7C", white: "#FFFFFF", gray: "#A9AFBB", grayd: "#6E7688", grayl: "#DDE1E8", glass: "#BFE0EA", glassd: "#4B93B0", vin: "#E3B25C", lemon: "#F6D23E", lemond: "#C79A16", cab: "#8A4E9E", cabd: "#5B2D6E", cabl: "#C9A2D6", juice: "#7E4796", pink: "#E0608F", teal: "#4B9C97", acid: "#F2B14A", acidd: "#A66A10", basic: "#7FA7E0", basicd: "#3C62A3", oxy: "#7A5FC7", hyd: "#3F9FC0", car: "#5A6478", pro: "#D8442F", ash: "#EE8E5A", ashd: "#A34E20", bsh: "#8FB56A", bshd: "#4C7030", sky: "#BFE3F0", cloud: "#F6FAFC", cloudd: "#C3D3DE", rain: "#5AAFD6", hill: "#8FBF74", hilld: "#5F9450", soil: "#8A6240", stone: "#D3CBB8", stoned: "#A79D86", stonel: "#E9E3D5", hole: "#4A4456", sea: "#5FB3D2", sead: "#3C8DB2", sand: "#E3CB98", shell: "#F1A98E", shelld: "#B8644A", bird: "#F2879A", birdd: "#B84F66" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", space: "#141C33", wall: "#2A3658", walld: "#364469", wood: "#96663C", woodd: "#5F3F24", woodl: "#B5824F", white: "#E6EDF6", gray: "#98A0B0", grayd: "#59617A", grayl: "#CBD1DC", glass: "#5C8CA3", glassd: "#A5D5E6", vin: "#C9974A", lemon: "#E8C53A", lemond: "#9C7810", cab: "#8E54A3", cabd: "#4E2560", cabl: "#BE95CD", juice: "#834B9C", pink: "#D85A88", teal: "#4A9A95", acid: "#D9993A", acidd: "#F2C983", basic: "#5E88C9", basicd: "#B4CDF2", oxy: "#A48CEB", hyd: "#5FC1E0", car: "#A3ADC2", pro: "#FF7B62", ash: "#E08450", ashd: "#7E3A16", bsh: "#85AC60", bshd: "#3B5925", sky: "#2C4A78", cloud: "#8FA1BC", cloudd: "#62769A", rain: "#7CC6E8", hill: "#4A7A4C", hilld: "#305636", soil: "#5E4129", stone: "#8E8776", stoned: "#655F50", stonel: "#ADA593", hole: "#231F30", sea: "#2F7598", sead: "#1F5474", sand: "#A08C5E", shell: "#DD947B", shelld: "#8A452F", bird: "#E07A8E", birdd: "#8F374C" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--q-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, s = 25, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v(c)}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");

const fade = (c) => `<radialGradient id="~${c}"><stop offset="0" style="stop-color:${v(c)};stop-opacity:.72"/><stop offset=".55" style="stop-color:${v(c)};stop-opacity:.4"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/></radialGradient>`;
const cloud = (c, x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#~${c})"/>`.repeat(2);
const nuc = (x, y, r) => `${o("white", x, y, r1(r + 2))}${o("pro", x, y, r1(r))}`;
/* A molecule of clouds: each atom as its kind, its place, and its size, at scale s. */
const mol = (atoms, x, y, s, t = 0) => g(`translate(${r1(x)} ${r1(y)}) rotate(${t})`, atoms.map(([c, a, b, r]) => cloud(c, a * s, b * s, r * s)).join("") + atoms.map(([, a, b]) => nuc(a * s, b * s, 2.4 + 5 * s)).join(""));
const H2O = [["hyd", -114, 89, 118], ["hyd", 114, 89, 118], ["oxy", 0, 0, 176]], H3O = [...H2O, ["hyd", 0, -140, 118]], OH = [["hyd", 114, 89, 118], ["oxy", 0, 0, 176]];
const CO2 = [["oxy", -190, 0, 176], ["oxy", 190, 0, 176], ["car", 0, 0, 160]], H2CO3 = [["hyd", -270, 190, 118], ["hyd", 270, 190, 118], ["oxy", 0, -180, 176], ["oxy", -160, 100, 176], ["oxy", 160, 100, 176], ["car", 0, 0, 160]];
/* The sign of a whole ion, on a plate. */
const sign = (x, y, plus, s = 0.6) => g(`translate(${x} ${y}) scale(${s})`, `${rect("paper", -30, -26, 60, 52, 12, ' opacity=".96"')}${l("ink", 8, `M-13 0H13${plus ? "M0-13V13" : ""}`)}`);
const lens = (x, y, r, inner, tail) => `${tail ? l("ink", 4, tail) : ""}${o("ink", x, y, r + 6)}${o("space", x, y, r)}${inner}`;
const mark = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("ink")}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>`;
/* An acid and a base, as plain shapes; the acid holds a hydrogen, and the base has a hollow for one. */
const ASH = (h) => `${h ? `${cloud("hyd", 0, -44, 30)}${nuc(0, -44, 5)}` : ""}${p("ashd", "M-38-26H38C48-26 54-16 48-6L14 44C8 52-8 52-14 44L-48-6C-54-16-48-26-38-26Z")}${p("ash", "M-34-20H34C42-20 46-13 41-6L10 38C5 45-5 45-10 38L-41-6C-46-13-42-20-34-20Z")}`;
const BSH = (h) => `${p("bshd", "M-46-30H-20C-18-10 18-10 20-30H46C52-30 56-26 56-20V28C56 38 50 44 40 44H-40C-50 44-56 38-56 28V-20C-56-26-52-30-46-30Z")}${p("bsh", "M-44-24H-25C-18-4 18-4 25-24H44C48-24 50-22 50-18V26C50 34 46 38 38 38H-38C-46 38-50 34-50 26V-18C-50-22-48-24-44-24Z")}${h ? `${cloud("hyd", 0, -34, 30)}${nuc(0, -34, 5)}` : ""}`;

/* ---------- The counter ---------- */
const WALL = `${all("wall")}${p("walld", "M-1500 420H2700V520H-1500Z")}${l("wall", 5, Array.from({ length: 34 }, (_, i) => `M${-60 + i * 84} 420V500`).join(""))}${p("wood", "M-1500 500H2700V1700H-1500Z")}${p("woodl", "M-1500 490H2700V514H-1500Z")}${l("woodd", 4, "M-1500 570H2700", ' opacity=".5"')}`;
const CRUET = `${p("glass", "M-14-150H14V-104C14-92 48-78 48-44V60C48 70 42 76 32 76H-32C-42 76-48 70-48 60V-44C-48-78-14-92-14-104Z", ' opacity=".7"')}${p("vin", "M-43-26H43V58C43 66 38 71 30 71H-30C-38 71-43 66-43 58Z")}${l("glassd", 6, "M-14-150H14V-104C14-92 48-78 48-44V60C48 70 42 76 32 76H-32C-42 76-48 70-48 60V-44C-48-78-14-92-14-104Z")}${p("woodd", "M-13-178H13L10-144H-10Z")}${l("white", 7, "M-30-34V48", ' opacity=".7"')}`;
const BOWL = (inner = "") => `${el("grayd", 0, -40, 92, 18)}${inner}${p("grayd", "M-94-42C-92 30-50 62 0 62S92 30 94-42C70-20-70-20-94-42Z")}${p("gray", "M-88-34C-82 28-46 56 0 56S82 28 88-34C64-16-64-16-88-34Z")}${l("grayl", 8, "M-70-8C-62 22-44 36-24 42", ' opacity=".8"')}`;
const HEAP = `${p("white", "M-76-40C-50-60-30-84 0-86C32-84 52-60 76-40C40-24-40-24-76-40Z")}${p("grayl", "M10-84C36-78 54-58 76-40C56-32 34-29 12-28C34-44 32-66 10-84Z")}`;
const LEMON = `${p("lemond", "M-64 4C-54-40 40-46 56-8C70-6 74 6 60 12C44 50-50 46-64 4Z")}${p("lemon", "M-59 3C-48-34 36-40 51-6C64-4 66 5 55 9C40 43-46 40-59 3Z")}${l("white", 6, "M-34-14C-20-24 0-26 14-24", ' opacity=".6"')}`;
const CABBAGE = `${p("cabd", "M0-88C58-92 92-46 90 4C88 54 48 82 0 82S-88 54-90 4C-92-46-58-92 0-88Z")}${p("cab", "M0-80C52-84 83-42 81 4C79 48 43 74 0 74S-79 48-81 4C-83-42-52-84 0-80Z")}${l("cabl", 7, "M0 70V-10M0 44C-28 34-44 8-40-22M0 44C28 34 44 8 40-22M0 20C-16 8-22-14-18-38M0 20C16 8 22-14 18-38M-14 62C-50 52-66 20-62-20C-58-44-38-62-16-62M14 62C50 52 66 20 62-20C58-44 38-62 16-62M-8-10C-10-34 10-34 8-10")}${p("cabl", "M-14 74C-10 48-6 30 0 22C6 30 10 48 14 74Z")}`;
const GLASS = (c) => `${p("glass", "M-62-108H62L50 100C49 108 44 112 36 112H-36C-44 112-49 108-50 100Z", ' opacity=".45"')}${p(c, "M-56-56H56L47 98C46 104 42 107 35 107H-35C-42 107-46 104-47 98Z")}`;
const RIM = `${l("glassd", 6, "M-62-108H62L50 100C49 108 44 112 36 112H-36C-44 112-49 108-50 100Z")}${l("white", 7, "M-42-86L-34 74", ' opacity=".6"')}`;
const COUNTER = k("q-counter", `${WALL}${g("translate(392 422) scale(1.12)", CRUET)}${g("translate(516 446) scale(.86)", CABBAGE)}${g("translate(668 462)", BOWL(HEAP))}${g("translate(820 404) scale(.96)", `${GLASS("juice")}${RIM}`)}${g("translate(560 566) scale(.9)", LEMON)}${g("translate(1010 474)", LEMON)}${g("translate(1100 484) scale(.9)", LEMON)}${rect("woodd", 34, 250, 264, 16, 4)}${g("translate(110 211) scale(.62)", BOWL())}${g("translate(222 211) scale(.62)", BOWL())}`);

/* ---------- An acid, and a base, in water ---------- */
const WATERS = [[656, 168, 40], [852, 176, -60], [664, 398, 200], [846, 400, 100]];
const ACID = k("q-acid", `${WALL}${g("translate(400 408) scale(1.24)", CRUET)}${lens(752, 278, 188, WATERS.map(([x, y, t]) => mol(H2O, x, y, 0.18, t)).join(""), "M436 420L578 344")}
${g("translate(630 286) rotate(-14) scale(.8)", ASH(true))}${g("translate(876 292) rotate(16) scale(.8)", ASH(true))}${k("q-a0", `${g("translate(752 336) scale(.95)", ASH(true))}${mol(H2O, 752, 172, 0.24, 180)}`)}
${k("q-a1", `${g("translate(752 364) scale(.95)", ASH(false))}${sign(752, 424, false)}${mol(H3O, 752, 192, 0.24, 180)}${sign(752, 146, true)}`)}${k("q-a2", mark(752, 194, 74))}`);
const BASE = k("q-base", `${WALL}${g("translate(414 426) scale(1.06)", BOWL(el("sea", 0, -40, 84, 14)))}${lens(752, 278, 188, [[634, 214, 40], [858, 180, -60], [634, 330, 200], [872, 326, 100]].map(([x, y, t]) => mol(H2O, x, y, 0.18, t)).join(""), "M448 392L578 344")}
${k("q-b0", `${g("translate(752 356)", BSH(false))}${sign(752, 368, false)}${mol(H2O, 730, 196, 0.24, -10)}`)}${k("q-b1", `${g("translate(752 356)", BSH(true))}${mol(OH, 738, 184, 0.24, -80)}${sign(682, 164, false)}`)}`);

/* ---------- The scale ---------- */
/* A bar from 0 to 14, u wide a step, with 7 at x, fading at both ends since the scale does not stop there. */
const bar = (x, y, u, h, sides = "") => `<rect x="${x - u * 7.5}" y="${y}" width="${u * 7}" height="${h}" fill="url(#~low)"/><rect x="${x + u * 0.5}" y="${y}" width="${u * 7}" height="${h}" fill="url(#~high)"/>${rect("white", x - u * 0.5, y, u, h)}${sides}${l("ink", 3, Array.from({ length: 15 }, (_, i) => `M${r1(x + (i - 7) * u)} ${y + h - 9}v9`).join(""))}`;
const point = (x, y, s = 1) => g(`translate(${r1(x)} ${y}) scale(${s})`, `${p("paper", "M0 4L-18-28H18Z")}${p("ink", "M0 0L-14-25H14Z")}`);
const U = 40, at7 = (n) => (n - 7) * U;
const FLAMINGO = `${l("birdd", 5, "M-4 34V78M8 34V56L-2 62")}${p("birdd", "M-36 10C-30-16 20-20 38 4C30 34-20 42-36 10Z")}${p("bird", "M-31 9C-24-11 17-14 32 5C24 29-16 35-31 9Z")}${l("bird", 9, "M-26 2C-52-10-46-34-30-40C-16-46-22-66-36-62")}${p("ink0", "M-40-66C-52-62-54-52-46-46C-44-54-40-58-34-58Z")}${o("ink0", -34, -63, 2)}`;
const SHELL = `${p("shelld", "M0 36C-14 36-18 28-14 22C-52 8-50-36 0-42C50-36 52 8 14 22C18 28 14 36 0 36Z")}${p("shell", "M0 31C-9 31-12 27-8 19C-46 4-42-31 0-37C42-31 46 4 8 19C12 27 9 31 0 31Z")}${l("shelld", 4, "M0 16V-32M-5 15L-22-26M5 15L22-26M-9 13L-36-10M9 13L36-10")}`;
const WAVE = `${p("sead", "M-46-20C-34-34-22-34-12-20S12-6 24-20S42-32 46-24V30H-46Z")}${p("sea", "M-46-8C-34-22-22-22-12-8S12 6 24-8S42-20 46-12V30H-46Z")}`;
const DROP = `${p("glassd", "M0-40C18-14 28 0 28 14A28 28 0 0 1-28 14C-28 0-18-14 0-40Z")}${p("rain", "M0-31C14-9 22 3 22 14A22 22 0 0 1-22 14C-22 3-14-9 0-31Z")}${l("white", 5, "M-10 14C-10 22-5 26 1 27")}`;
const SCALE = k("q-scale", `${all("space")}${k("q-spos", `${bar(0, -8, U, 58)}${Array.from({ length: 15 }, (_, i) => say(at7(i), 82, i, 24)).join("")}
${k("q-s1", `${g("translate(0 -82) scale(.92)", DROP)}${point(0, -14)}`)}${k("q-s2", `${g(`translate(${at7(2)} -78) scale(.74)`, LEMON)}${point(at7(2), -14)}${l("ink", 6, `M${at7(0.2)} 108V118H${at7(6.4)}V108`)}`)}${k("q-s3", `${l("ink", 3, `M${at7(8.1)}-172V-40`)}${g(`translate(${at7(8.1)} -190) scale(.6)`, WAVE)}${point(at7(8.1), -14)}${g(`translate(${at7(9.75)} -101) scale(.8)`, FLAMINGO)}${l("ink", 6, `M${at7(9)}-22V-34H${at7(10.5)}V-22`)}${l("ink", 6, `M${at7(7.6)} 108V118H${at7(13.8)}V108`)}`)}`)}`);
const SCALET = k("q-spos", `${k("q-t1", say(0, 152, "Neutral", 25))}${k("q-t2", say(at7(3.3), 152, "Acidic", 29))}${k("q-t3", say(at7(10.7), 152, "Basic", 29))}`);

/* ---------- Ten times as many ---------- */
const GRID = [[-32, -104], [32, -98], [-86, -52], [-30, -44], [30, -40], [88, -46], [-98, 10], [-38, 18], [22, 16], [82, 16], [-74, 68], [-14, 74], [46, 72], [100, 66], [-30, 122], [34, 124]].map(([x, y]) => [x * 0.96, y * 0.96 - 6]);
const TURN = [20, 140, 80, 200, -40, 110, 170, 10, -80, 60, 230, -20, 90, 150, 40, 190];
const TENS = [0, 2, 3, 5, 6, 8, 9, 11, 12, 14];
const pool = (cx, held, on) => GRID.map(([x, y], i) => (held.includes(i) === on ? (on ? `${mol(H3O, cx + x, 330 + y, 0.1, TURN[i])}${sign(r1(cx + x), r1(330 + y - 22), true, 0.44)}` : mol(H2O, cx + x, 330 + y, 0.1, TURN[i])) : "")).join("");
const plain = (cx, held) => GRID.map(([x, y], i) => (held.includes(i) ? mol(H2O, cx + x, 330 + y, 0.1, TURN[i]) : "")).join("");
const TEN = k("q-ten", `${all("wall")}${k("q-tpos", `${lens(478, 330, 146, pool(478, TENS, false), "")}${lens(782, 330, 146, pool(782, [7], false), "")}${k("q-w0", plain(478, TENS))}${k("q-w1", pool(478, TENS, true))}${k("q-w3", plain(782, [7]))}${k("q-w2", pool(782, [7], true))}`)}${say(930, 612, "Not to scale", 21, "ink", "end")}`);
const TENT = k("q-tt", k("q-tpos", `${say(478, 160, "pH 5", 40)}${say(782, 160, "pH 6", 40)}`));

/* ---------- The juice ---------- */
const JUICE = k("q-juicev", `${WALL}${k("q-j0", g("translate(630 382) scale(1.5)", CABBAGE))}${k("q-j1", `${g("translate(630 446) scale(.8)", CABBAGE)}${[448, 812].map((x) => g(`translate(${x} 350) scale(1.4)`, GLASS("juice"))).join("")}${k("q-j2", `${g("translate(448 350) scale(1.4)", GLASS("pink"))}${g("translate(812 350) scale(1.4)", GLASS("teal"))}`)}${[448, 812].map((x) => g(`translate(${x} 350) scale(1.4)`, RIM)).join("")}`)}`);

/* ---------- The two together ---------- */
const FIZZ = `${p("white", "M-80-46C-70-72-40-58-34-76C-14-92 4-74 14-84C40-92 44-62 60-64C78-62 80-50 80-42C40-24-40-24-80-46Z")}${[[-50, -86, 9], [-18, -112, 12], [20, -104, 8], [44, -88, 11], [4, -140, 7], [-40, -128, 6], [34, -138, 9], [62, -116, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v("white")}" fill-opacity=".5" stroke="${v("grayd")}" stroke-width="3"/>`).join("")}`;
const MIX = k("q-mixv", `${WALL}${rect("paper", 326, 56, 608, 128, 22, ' opacity=".94"')}${bar(630, 116, 38, 34)}${say(630, 174, "7", 22)}${k("q-m1", point(630 - 38 * 4.1, 110))}${k("q-m2", point(630 + 38 * 1.7, 110))}${k("q-m3", point(630 - 38 * 0.9, 110))}
${g("translate(478 458) scale(1.42)", `${k("q-mb", BOWL(el("vin", 0, -40, 84, 14)))}${k("q-mc", BOWL(FIZZ))}`)}${k("q-m4", `${lens(800, 392, 128, `${g("translate(750 384) scale(.86)", ASH(false))}${sign(750, 442, false, 0.5)}${g("translate(846 398) scale(.86)", BSH(true))}`, "M560 396L672 392")}`)}`);

/* ---------- Rain ---------- */
const CLOUD = `${p("cloudd", "M-170 40C-214 34-214-26-164-30C-160-84-84-98-58-58C-34-104 52-98 60-46C104-64 146-30 132 4C164 14 156 44 128 44Z")}${p("cloud", "M-160 26C-196 22-194-24-150-28C-146-74-82-84-58-46C-34-88 46-82 52-36C92-50 128-24 116 4C142 12 136 30 112 30Z")}`;
const HILLS = `${p("hilld", "M-1500 470C-700 380-100 520 330 452C560 416 760 360 1000 424C1300 500 1700 400 2700 470V1700H-1500Z")}${p("hill", "M-1500 520C-700 450 0 560 420 496C700 456 900 470 1160 508C1500 550 2000 470 2700 520V1700H-1500Z")}`;
const RAIN = k("q-rainv", `${all("sky")}${HILLS}${l("rain", 7, Array.from({ length: 46 }, (_, i) => { const x = -30 + ((i * 97) % 1330), y = 214 + ((i * 61) % 260); return `M${x} ${y}l-9 32`; }).join(""))}${g("translate(500 130) scale(1.1)", CLOUD)}${g("translate(150 104) scale(.9)", CLOUD)}${g("translate(1090 110)", CLOUD)}
${k("q-r1", `${g("translate(536 338) scale(.6)", DROP)}${lens(780, 330, 148, "", "M546 342L634 334")}${k("q-r2", `${mol(CO2, 780, 262, 0.24, 0)}${mol(H2O, 780, 394, 0.26, 0)}`)}${k("q-r3", mol(H2CO3, 780, 324, 0.26, 0))}`)}`);

/* ---------- A cave ---------- */
const CRACK = "M420 236C410 280 440 300 430 352C424 390 452 410 446 470M630 236C644 286 604 312 618 360C632 400 600 430 616 520M820 236C812 284 842 306 832 350C826 384 852 414 842 480M446 392C500 402 560 372 614 384M618 372C690 384 760 356 830 364M160 236C170 300 140 340 156 420M1060 236C1050 290 1080 330 1066 430";
const CAVE = k("q-cavev", `${all("sky")}${p("hill", "M-1500 176C-600 120 200 196 700 160S2000 140 2700 176V260H-1500Z")}${p("soil", "M-1500 200C-600 146 200 218 700 184S2000 166 2700 200V300H-1500Z")}${p("stone", "M-1500 244C-600 228 200 250 700 236S2000 232 2700 244V1700H-1500Z")}${l("stoned", 5, "M-1500 330C-600 318 300 340 900 326S2000 320 2700 330M-1500 424C-600 414 300 436 900 420S2000 414 2700 424M-1500 520C-600 510 300 530 900 516S2000 512 2700 520", ' opacity=".7"')}${l("stonel", 6, "M330 280h60M500 296h44M720 286h50M900 292h40M360 470h44M520 480h36M700 460h52M880 476h40M80 290h60M220 480h50M1120 290h50M1000 480h50")}
${l("rain", 7, "M380 60l-9 32M470 100l-9 32M560 46l-9 32M650 96l-9 32M740 52l-9 32M830 104l-9 32M910 58l-9 32M120 70l-9 32M240 100l-9 32M1010 90l-9 32M1130 60l-9 32")}
${l("hole", 9, CRACK)}${l("rain", 5, CRACK)}${k("q-v1", `${l("hole", 30, CRACK)}${l("rain", 9, CRACK)}`)}
${k("q-v2", `${p("hole", "M344 470C330 400 372 352 430 356C480 330 556 322 618 334C700 316 800 326 846 356C912 366 930 420 914 476C930 540 860 584 770 580C660 600 520 596 440 580C366 574 326 530 344 470Z")}${p("rain", "M396 552C480 536 760 536 860 552C800 580 480 586 396 552Z")}${p("stonel", "M470 340L484 430L500 336ZM548 330L558 392L572 329ZM622 332L640 462L662 328ZM718 326L728 384L742 326ZM788 334L804 440L822 342ZM600 556L640 492L682 556ZM462 552L484 510L510 554ZM782 554L804 506L830 552Z")}${l("rain", 6, "M640 470v12M804 448v12M484 438v12")}`)}`);

/* ---------- The sea ---------- */
const down = (x, y) => g(`translate(${x} ${y})`, `${l("ink", 13, "M0-40V6M-15-10L0 8L15-10")}${l("white", 7, "M0-40V6M-15-10L0 8L15-10")}`);
const SEA = k("q-seav", `${all("sky")}${p("sead", "M-1500 300C-1420 290-1340 310-1260 300" + "s80 10 160 0".repeat(26) + "V1700H-1500Z")}${p("sea", "M-1500 318C-1420 308-1340 328-1260 318" + "s80 10 160 0".repeat(26) + "V470C1500 500 400 440-1500 480Z", ' opacity=".75"')}${p("sand", "M-1500 560C-700 530 200 574 700 548S2000 540 2700 566V1700H-1500Z")}${g("translate(560 548) rotate(-14) scale(1.15)", SHELL)}${g("translate(1050 560) rotate(12) scale(.8)", SHELL)}${g("translate(180 566) rotate(8) scale(.7)", SHELL)}${l("hilld", 11, "M790 556C776 520 806 500 792 462M822 558C836 526 812 504 828 474M250 560C236 520 264 496 250 452M1150 560C1138 524 1162 500 1150 460")}
${k("q-e1", [[404, 236, -12], [604, 222, 10], [822, 238, -6], [210, 230, 14], [1050, 226, -10]].map(([x, y, t]) => `${mol(CO2, x, y, 0.17, t)}${down(x, 338)}`).join(""))}${k("q-e2", `${rect("paper", 326, 36, 608, 124, 22, ' opacity=".95"')}${bar(630, 94, 38, 32)}${say(630, 150, "7", 22)}${say(630 + 38 * 1.15, 150, "8", 22)}`)}${k("q-e3", k("q-e4", point(630 + 38 * 1.2, 88)))}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t) => `${rect("paper", x, y, w, 42, 21, ' opacity=".94"')}${say(x + w / 2, y + 30, t)}`;
const TAGS = k("q-tags", `${SCALET}${TENT}`);
const NAMES = k("q-names", `${k("q-n1", plate(344, 552, 116, "Vinegar"))}${k("q-n2", plate(320, 552, 188, "Baking soda"))}${k("q-n3", plate(960, 178, 180, "Hydrogen ion"))}${k("q-n4", `${plate(214, 330, 116, "Vinegar")}${plate(930, 330, 188, "Baking soda")}`)}${k("q-n5", plate(950, 309, 190, "Carbonic acid"))}${k("q-n6", plate(960, 178, 180, "Hydroxide ion"))}${k("q-n7", plate(1096, 330, 146, "Limestone"))}`);

const side = (id, c, a) => `<linearGradient id="~${id}">${a ? "" : `<stop offset="0" style="stop-color:${v(c)};stop-opacity:0"/><stop offset=".08" style="stop-color:${v(c)}"/>`}<stop offset="${a ? 0 : 1}" style="stop-color:${v(c)};stop-opacity:.35"/>${a ? `<stop offset=".92" style="stop-color:${v(c)}"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/>` : ""}</linearGradient>`;
export const svg = `<svg class="q-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${["oxy", "hyd", "car"].map(fade).join("")}${side("low", "acid", 0)}${side("high", "basic", 1)}</defs>
${COUNTER}${ACID}${BASE}${SCALE}${TEN}${JUICE}${MIX}${RAIN}${CAVE}${SEA}${TAGS}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".q-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { acid: ":is(.q-acid,.q-n1)", base: ":is(.q-base,.q-n2)", scale: ".q-scale", ten: ":is(.q-ten,.q-tt)", juice: ".q-juicev", mix: ".q-mixv", rain: ".q-rainv", cave: ":is(.q-cavev,.q-n7)", sea: ".q-seav" };
/* Each name shows in its own scene, at its own states. */
const PLATES = { "q-n3": ["acid", 1, 2], "q-n6": ["base", 1], "q-n4": ["juice", 2], "q-n5": ["rain", 2], "q-t1": ["scale", 1, 2, 3], "q-t2": ["scale", 2, 3], "q-t3": ["scale", 3] };
export const css = `${S}{${vars(LIGHT)};--q-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--q-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .45s}${S} .q-spos{transition:none;transform:translate(630px,352px) scale(1.55)}${S} .q-tpos{transition:none;transform:translate(-227px,-119px) scale(1.36)}${S}${at("box", "narrow", "cover")} .q-spos{transform:translate(630px,330px)}${S}${at("box", "narrow", "cover")} .q-tpos{transform:none}
:is(.q-acid,.q-base,.q-scale,.q-ten,.q-tt,.q-juicev,.q-mixv,.q-rainv,.q-cavev,.q-seav,.q-a1,.q-a2,.q-b1,.q-s1,.q-s2,.q-s3,.q-t1,.q-t2,.q-t3,.q-w1,.q-w2,.q-j1,.q-j2,.q-m1,.q-m2,.q-m3,.q-m4,.q-mc,.q-r1,.q-r3,.q-v1,.q-v2,.q-e1,.q-e2,.q-e3,.q-n1,.q-n2,.q-n3,.q-n4,.q-n5,.q-n6,.q-n7){opacity:0}
${on("view", Object.keys(VIEW), ".q-counter", "opacity:0")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
${Object.entries(PLATES).map(([c, [w, ...xs]]) => `${S}[data-view="${w}"]${at(w, ...xs)} .${c}{opacity:1}`).join("")}
${on("acid", [1, 2], ".q-a0", "opacity:0")}${on("acid", [1, 2], ".q-a1", "opacity:1")}${on("acid", [2], ".q-a2", "opacity:1")}${on("base", [1], ".q-b0", "opacity:0")}${on("base", [1], ".q-b1", "opacity:1")}
${on("scale", [1, 2, 3], ".q-s1", "opacity:1")}${on("scale", [2, 3], ".q-s2", "opacity:1")}${on("scale", [3], ".q-s3", "opacity:1")}
${on("ten", [1, 2], ".q-w0", "opacity:0")}${on("ten", [1, 2], ".q-w1", "opacity:1")}${on("ten", [2], ".q-w3", "opacity:0")}${on("ten", [2], ".q-w2", "opacity:1")}
${on("juice", [1, 2], ".q-j0", "opacity:0")}${on("juice", [1, 2], ".q-j1", "opacity:1")}${on("juice", [2], ".q-j2", "opacity:1")}
${on("mix", [0, 1], ".q-m1", "opacity:1")}${on("mix", [1], ".q-m2", "opacity:1")}${on("mix", [2, 3], ":is(.q-m3,.q-mc)", "opacity:1")}${on("mix", [2, 3], ".q-mb", "opacity:0")}${on("mix", [3], ".q-m4", "opacity:1")}
${on("rain", [1, 2], ".q-r1", "opacity:1")}${on("rain", [2], ".q-r2", "opacity:0")}${on("rain", [2], ".q-r3", "opacity:1")}
${on("cave", [1, 2], ".q-v1", "opacity:1")}${on("cave", [2], ".q-v2", "opacity:1")}
${on("sea", [1, 2, 3], ".q-e1", "opacity:1")}${on("sea", [2, 3], ":is(.q-e2,.q-e3)", "opacity:1")}${on("sea", [3], ".q-e4", "transform:translate(-3.8px,0)")}
${on("names", ["off"], ".q-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .q-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "counter", acid: 0, base: 0, scale: 0, ten: 0, juice: 0, mix: 0, rain: 0, cave: 0, sea: 0 };
export const story = {
  id: "acids", title: "Acids and bases", after: "", ages: "Age 11 and up", grain: "line",
  about: "From vinegar and a red cabbage to the rain, a cave, and the sea.",
  start: { set: { ...START }, look: "On a kitchen counter stand a bottle of vinegar, half a red cabbage, a bowl of baking soda, a lemon, and a glass of purple cabbage juice." },
  pages: [
    { lines: ["An acid, such as vinegar, gives off hydrogen ions in water."], beats: [
      b(0, 4, { view: "acid" }, "A round window looks into the vinegar. Among molecules of water are three of the acid, drawn as plain orange shapes, each with one hydrogen atom.", "", "turn"),
      b(0, 8, { acid: 1 }, "One of the three has given off a hydrogen ion, and now has a minus sign. A hydrogen ion is a hydrogen atom without its electron.", "", "pop", 2),
      b(0, 10, { acid: 2 }, "A dotted ring marks the molecule of water that holds the hydrogen ion. One plus sign stands over the whole. The other two acids are as they were.", "A bottle of vinegar. A round window shows molecules of water and three acids. One acid has a minus sign, and the hydrogen ion that it gave off is held by a molecule of water with a plus sign.", "low")] },
    { lines: ["A base, such as baking soda, takes hydrogen ions up."], beats: [
      b(0, 5, { view: "base" }, "Now the window looks into baking soda in water. Its ion is drawn as a plain green shape with a hollow and a minus sign.", "", "turn"),
      b(0, 9, { base: 1 }, "It takes a hydrogen ion from a molecule of water. What is left of the water has a minus sign: it is a hydroxide ion.", "A bowl of baking soda in water. A round window shows a base that has taken a hydrogen ion from a molecule of water, and the hydroxide ion that is left, with a minus sign.", "bright")] },
    { lines: ["On the pH scale, 7 is neutral, acids are below it, and bases are above it."], beats: [
      b(0, 3, { view: "scale" }, "A long bar has the numbers 0 to 14 under it.", "", "turn"),
      b(0, 4, { scale: 1 }, "A drop of pure water points to 7, in the middle.", "", "pop", 0),
      b(0, 7, { scale: 2 }, "The gold side, below 7, is marked acidic. A lemon points to 2.", "", "pop", 2),
      b(0, 12, { scale: 3 }, "The blue side, above 7, is marked basic. The sea points to about 8. A flamingo stands for Lake Natron, in Tanzania, whose water reaches 9 to 10.5.", "The pH scale, a bar from 0 to 14. Lemon juice is at 2 on the acidic side, pure water at 7, the sea at about 8, and Lake Natron at 9 to 10.5 on the basic side.", "bright")] },
    { lines: ["At pH 5 there are ten times as many hydrogen ions as at pH 6."], beats: [
      b(0, 2, { view: "ten" }, "Two round windows hold the same amount of water, one at pH 5 and one at pH 6.", "", "turn"),
      b(0, 5, { ten: 1 }, "At pH 5, ten hydrogen ions are in the water, each held by a molecule of water and marked with a plus sign.", "", "pop", 2),
      b(0, 14, { ten: 2 }, "At pH 6 there is one. This only compares the two: there are far more molecules of water than are drawn.", "Two round windows with the same amount of water. The one at pH 5 has ten hydrogen ions, and the one at pH 6 has one.", "low")] },
    { lines: ["Red cabbage juice is an indicator: its color changes with the pH of a liquid."], beats: [
      b(0, 1, { view: "juice" }, "Half a red cabbage stands on the counter. Its leaves are purple.", "", "turn"),
      b(0, 2, { juice: 1 }, "Two glasses hold its juice, which is purple too.", "", "pop", 2),
      b(0, 8, { juice: 2 }, "Vinegar is in the left glass now, and baking soda in the right one. The juice is one color in the vinegar and another in the baking soda.", "Two glasses of red cabbage juice, pink on the left, with vinegar in it, and blue-green on the right, with baking soda in it.", "bright")] },
    { lines: ["When an acid and a base react, the base takes up the acid's hydrogen ions."], beats: [
      b(0, 2, { view: "mix" }, "Vinegar is in an open bowl. On the scale above it, a mark stands on the acidic side.", "", "turn"),
      b(0, 5, { mix: 1 }, "A second mark, for baking soda in water, stands on the basic side.", "", "pop", 2),
      b(0, 6, { mix: 2 }, "The two are together in the bowl, and it foams with bubbles of carbon dioxide. One mark is left. The mixture is closer to 7 than either was.", "", "bright"),
      b(0, 14, { mix: 3 }, "A round window shows the acid without its hydrogen, and the base with it. This then comes apart, and gives off the carbon dioxide in the bubbles.", "A bowl of vinegar and baking soda that foams. A round window shows an acid without its hydrogen, and a base that has taken it up. The mark on the scale is near 7.", "low")] },
    { lines: ["Rain takes up carbon dioxide from the air, and so it is a little acidic."], beats: [
      b(0, 0, { view: "rain" }, "Rain falls from the clouds on green hills.", "", "turn"),
      b(0, 4, { rain: 1 }, "A round window into a drop shows one molecule of carbon dioxide and one of water.", "", "pop", 2),
      b(0, 14, { rain: 2 }, "The two have made one molecule of carbonic acid, which is a weak acid.", "Rain falls on green hills. A round window into a drop shows one molecule of carbonic acid, made from carbon dioxide and water.", "low")] },
    { lines: ["In the ground this water dissolves limestone, little by little, and hollows out caves."], beats: [
      b(0, 2, { view: "cave" }, "A cut through the ground shows grass, soil, and limestone. Water goes down through thin cracks. It takes up more carbon dioxide in the soil.", "", "turn"),
      b(0, 9, { cave: 1 }, "The cracks are wider now.", "", "pop", 1),
      b(0, 13, { cave: 2 }, "The cracks have become a cave. This takes hundreds of thousands of years, or more. Where water drips, stone is left behind and hangs from the roof.", "A cave in limestone under grass and soil. Stone hangs from its roof and stands on its floor, and water lies at the bottom.", "low")] },
    { lines: ["The sea takes up carbon dioxide too: it is still basic, but less so than before."], beats: [
      b(0, 1, { view: "sea" }, "The sea, with a shell on the sand at the bottom.", "", "turn"),
      b(0, 5, { sea: 1 }, "Molecules of carbon dioxide, drawn far too large, go from the air into the water.", "", "pop", 2),
      b(0, 10, { sea: 2 }, "On the scale above, the mark for the sea stands at 8.2, well over 7. That was about 200 years ago.", "", "bright"),
      b(0, 15, { sea: 3 }, "The mark moves very little, to 8.1, and the sea is still basic. Yet it has about 30 percent more hydrogen ions than before, and shells become harder to build.", "The sea, with carbon dioxide going into it from the air and a shell on the sand. The mark for the sea is at 8.1 on the pH scale, on the basic side.", "low")] },
  ],
  cover: { ...START, view: "juice", juice: 2 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
