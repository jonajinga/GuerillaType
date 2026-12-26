/* Weather: the fifth unit of The Earth (plans/the-earth.md).

   A donkey hangs out washing while a cold front goes by. One red sock at the end of the line shows the wind, and
   nothing else in the unit is red. Left is northwest and right is southeast in every picture of the hill, so the
   south wind before the front blows the sock to the left, and the northwest wind after it blows it to the right.

   On the hill 100 stands for a meter: the box of air, the column, and the donkey keep to it. From the side 60 stands
   for a kilometer of height, so the cold air is 90 deep, a cloud's foot is 60 up, and its top 480. The slope of the
   front is far too steep, and a caption says so. The dial goes from 980 to 1,040, at 4.5 degrees for each.

   The state, on the root:
     data-view    hill, bits, press, dial, bottle, fields, cave, bubble, side, days, years
     data-sky     mild, small, dark, rain, clear, eve
     data-sock    still, left, slack, wet, right, dry
     data-don     line, shed, sock      where the donkey is; the other washing hangs only while she is at the line
     data-air     0, box, col           a cubic meter of air, and the column over a square meter
     data-front   a, b, c, d            how far the cold air has come, from the side
     data-dial    1009, 1008            the needle on the wall
     data-step    0, 1, 2               the parts of one picture
     data-names   off                   the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round;
const v = (n) => `var(--wx-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C",
  sky: "#BFE2F1", skyl: "#E1F1F7", clear: "#A9D3EE", clearl: "#D6ECF7", gray: "#9AA8B8", grayl: "#BBC6D1", eve: "#C3CDEA", evel: "#F1E7DC", sun: "#FDFBEC",
  hill: "#8DBF74", hilld: "#74A65C", hilll: "#A6CF8D", far: "#B5D3A6", farl: "#CFE0BD", fard: "#A3C39B", stub: "#D9CDA6", stubd: "#C2B48A", plow: "#7A5E4C", plowd: "#614838",
  wood: "#A5805F", woodd: "#7C5C43", woodl: "#C4A182", roof: "#6B6F80", roofd: "#535767", dark: "#3B3440",
  don: "#A39A94", dond: "#857C77", donl: "#CFC8C1", mane: "#544B4B", hoof: "#4A4243", bask: "#C09A6B", baskd: "#977448",
  cold: "#8FBBE0", coldd: "#6C9FCC", warm: "#EADFC6", warmd: "#D9C9A6", cloud: "#FFFFFF", cloudd: "#D3DCE6", cloudg: "#95A2B1", cloudk: "#75818F", rain: "#4F87B0",
  nit: "#8FA6C4", oxy: "#A9D3A0", other: "#FFFFFF", cloth: "#E9EEF6", clothd: "#C3CDDD", blue: "#7FA6D6", blued: "#5F86B8",
  rock: "#9A938F", rockd: "#7F7875", rockl: "#B4ADA8", snow: "#FFFFFF", sand: "#D8CDB8", sea: "#4A97C9", seal: "#7DB9DE", glass: "#CFE6EE", glassd: "#7FA9B8", dial: "#FBF9F1" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8",
  sky: "#4A7D9B", skyl: "#6C99B2", clear: "#3F78A0", clearl: "#6496B6", gray: "#566373", grayl: "#6F7C8B", eve: "#5A6796", evel: "#A2909C", sun: "#EFEBD6",
  hill: "#55834A", hilld: "#456D3C", hilll: "#6A975C", far: "#5E8060", farl: "#728F6C", fard: "#507055", stub: "#A3986F", stubd: "#8A7F5A", plow: "#5D4638", plowd: "#483529",
  wood: "#83634A", woodd: "#5E4532", woodl: "#A08066", roof: "#4F5262", roofd: "#3D404E", dark: "#262129",
  don: "#8B827C", dond: "#6E6661", donl: "#B5ADA6", mane: "#3D3637", hoof: "#332D2E", bask: "#9A794F", baskd: "#765938",
  cold: "#4F7FA8", coldd: "#3B688F", warm: "#A99C7F", warmd: "#938667", cloud: "#DEE6ED", cloudd: "#AEBCC9", cloudg: "#73808F", cloudk: "#5A6674", rain: "#A9CCE4",
  nit: "#6F87A8", oxy: "#86B57C", other: "#EDF1F5", cloth: "#D3DAE5", clothd: "#A7B2C4", blue: "#6388B8", blued: "#496C99",
  rock: "#746E6B", rockd: "#5C5755", rockl: "#8D8682", snow: "#EDF3F7", sand: "#AFA48E", sea: "#33749F", seal: "#5792B5", glass: "#9FBFCA", glassd: "#5B8593", dial: "#EDE9DC" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--wx-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="wx-${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const CLOUD = (x, y, s, a = "cloud", b = "cloudd") => g(`translate(${x} ${y}) scale(${s})`, `${p(b, "M-74 20C-98 18-94-14-70-16C-66-42-34-50-20-34C-4-58 40-52 44-26C72-34 96-8 76 20Z")}${p(a, "M-66 10C-86 6-84-14-66-16C-62-36-36-44-20-28C-4-50 34-46 38-22C62-30 80-10 68 6Z")}`);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* ---------- The donkey, 1.3 meters at the shoulder; her feet are at 0 ---------- */
const DONKEY = `${l("dond", 8, "M-80-110C-94-96-94-80-92-66")}${l("mane", 11, "M-92-64V-46")}${l("dond", 15, "M-52-76L-50-8M22-76L20-8")}${l("hoof", 15, "M-50-7V-5M20-7V-5")}
${p("don", "M-84-104C-82-132-42-136-4-131C24-131 42-140 56-136C70-112 62-84 42-74C10-64-40-62-66-69C-82-76-86-90-84-104Z")}${p("donl", "M-56-70C-30-62 14-64 40-75C16-82-30-82-56-70Z")}${l("don", 16, "M-72-84L-74-46L-70-8M42-84L44-8")}${l("hoof", 16, "M-70-7V-5M44-7V-5")}
${p("don", "M20-126C38-140 54-166 66-184L98-162C86-142 74-110 58-92Z")}${p("dond", "M84-186C78-214 86-236 96-244C104-228 104-204 98-184Z")}${p("don", "M66-176C70-196 94-198 106-184L132-152C142-138 130-124 116-129L88-140C74-147 64-160 66-176Z")}${p("donl", "M112-154C122-160 136-148 137-141C137-128 126-124 116-128C106-134 104-146 112-154Z")}${p("don", "M70-182C56-208 58-232 66-242C80-230 86-206 84-186Z")}${p("donl", "M71-190C64-208 64-222 67-230C75-220 79-206 78-192Z")}${l("mane", 9, "M66-188C54-168 42-148 24-134")}${p("mane", "M68-190C76-200 88-196 90-184C82-188 76-186 72-180Z")}${el("white", 97, -170, 5.4, 6)}${o("ink0", 98.6, -169, 3.6)}${o("mane", 129, -146, 2.2)}${l("dond", 2.6, "M116-134C121-128 128-128 133-135")}`;
const BASKET = (x, y, full) => g(`translate(${x} ${y})`, `${full ? p("cloth", "M-28-34C-26-52-8-54 0-46C10-56 28-50 28-34Z") + p("blue", "M-6-36C-4-50 14-52 24-36Z") : ""}${p("bask", "M-34-36H34L26 0H-26Z")}${l("baskd", 3, "M-32-26H32M-30-14H30M-18-34L-14-2M0-34V-2M18-34L14-2")}${rect("baskd", -37, -40, 74, 7, 3)}`);
const SOCK = (wet) => `${p(wet ? "sockd" : "sock", "M-10 0H12V44C22 50 36 52 40 60C42 72 30 76 18 74C2 72-10 66-10 52Z")}${p(wet ? "sockk" : "sockd", "M-10 0H12V11H-10ZM-10 50C-10 66 0 71 10 73L-1 54Z")}${rect("woodd", -4, -7, 6, 15, 2)}`;

/* ---------- The hill, with its shed, its line, and its sock ---------- */
const GY = 440, SX = 838, SY = 254;
const SKY = (a, b2) => `${FULL(a)}${rect(b2, -1500, 170, 4200, 260)}`;
const DROPS = (n, x0, w, y0, h, len) => l("rain", 3, list(n, (i) => `M${r0(x0 + ((i * 0.5698) % 1) * w)} ${r0(y0 + ((i * 0.7549) % 1) * h)}l${r1(len * 0.3)} ${len}`));
const DARKC = `${CLOUD(120, 120, 2, "cloudg", "cloudk")}${CLOUD(330, 90, 1.7, "cloudg", "cloudk")}${CLOUD(-120, 90, 2.2, "cloudg", "cloudk")}`;
const COL = 436;
const HILL = k("hill", `${k("mild", SKY("sky", "skyl"))}${k("dark", `${SKY("sky", "skyl")}<rect x="-1500" y="-900" width="4200" height="1330" fill="url(#~dk)"/>${DARKC}${CLOUD(500, 70, 1.1, "cloudg", "cloudk")}`)}${k("rain", `${SKY("gray", "grayl")}${DARKC}${CLOUD(560, 100, 1.8, "cloudg", "cloudk")}${CLOUD(780, 80, 1.8, "cloudg", "cloudk")}${CLOUD(1000, 110, 2, "cloudg", "cloudk")}${CLOUD(1220, 90, 1.8, "cloudg", "cloudk")}`)}${k("clear", `${SKY("clear", "clearl")}${CLOUD(888, 110, 0.7)}${CLOUD(1060, 150, 1.2)}${CLOUD(1240, 120, 1.5)}`)}${k("eve", SKY("eve", "evel"))}
${k("small", `${CLOUD(560, 120, 0.7)}${CLOUD(760, 96, 0.85)}${CLOUD(220, 130, 0.8)}${CLOUD(1060, 120, 0.75)}${CLOUD(900, 160, 0.5)}`)}
${p("fard", "M-1500 330C-600 306 0 330 420 318S1000 310 1400 326S2300 316 2700 328V460H-1500Z")}${p("farl", "M-1500 346H2700V460H-1500Z")}${p("far", "M-1500 360L-200 346H160L60 400H-1500ZM420 346H700L760 400H380ZM960 346H1240L1420 400H1040Z")}${p("stub", "M180 346H400L360 400H80ZM1260 346H1500L1760 400H1440Z", ' opacity=".8"')}
${p("hill", `M-1500 470C-700 440 0 ${GY + 2} 420 ${GY - 4}S980 ${GY - 6} 1260 456S2200 500 2700 540V1700H-1500Z`)}${p("hilll", `M-1500 470C-700 440 0 ${GY + 2} 420 ${GY - 4}S980 ${GY - 6} 1260 456S2200 500 2700 540V552C2200 512 1540 484 1260 468S800 ${GY + 6} 420 ${GY + 8}S-700 452-1500 482Z`)}${l("hilld", 4, "M380 520l5-13l6 13M560 560l5-13l6 13M700 500l5-13l6 13M860 580l5-13l6 13M200 560l5-13l6 13M1040 540l5-13l6 13M470 600l5-13l6 13M800 530l5-13l6 13M100 500l5-13l6 13M1160 600l5-13l6 13")}
<g transform="translate(-40 0)">${rect("wood", 190, 236, 276, GY - 236)}${l("woodd", 3, "M220 240V436M250 240V436M280 240V436M310 240V436M452 240V436")}${rect("dark", 326, 262, 122, GY - 262, 4)}${rect("woodl", 318, 254, 138, 10, 2)}${rect("woodl", 318, 254, 9, GY - 254)}${rect("woodl", 447, 254, 9, GY - 254)}${p("roof", "M160 246L236 168H438L504 246Z")}${p("roofd", "M160 246H504V256H160Z")}${l("roofd", 3, "M262 174L200 242M320 172L290 242M378 172L386 242")}</g>
${k("shed", `<g clip-path="url(#~dr)">${g(`translate(346 ${GY - 2}) scale(.86)`, DONKEY)}</g>${BASKET(426, GY + 6, 1)}`)}
${rect("woodd", 704, 238, 10, GY - 232, 3)}${rect("woodd", 896, 238, 10, GY - 232, 3)}${l("dim", 3.4, `M709 246Q804 260 901 246`)}
${k("wash", `${p("blue", "M734 252H774V338H734Z")}${rect("blued", 734, 320, 40, 7)}${p("cloth", "M784 254H808V312H784Z", ` stroke="${v("clothd")}" stroke-width="2.5"`)}${rect("clothd", 784, 298, 24, 5)}${[[738, 245], [764, 247], [793, 247]].map(([x, y]) => rect("woodd", x, y, 6, 14, 2)).join("")}`)}
<g transform="translate(${SX} ${SY}) scale(1.16)"><g class="wx-sk">${k("dry1", SOCK(0))}${k("wet1", `${SOCK(1)}${k("drip", l("rain", 3.4, "M4 84v8M26 86v8M14 98v7"))}`)}</g></g>
${k("atsock", `${BASKET(590, GY + 26, 1)}${g(`translate(698 ${GY + 4})`, DONKEY)}`)}
${k("col", `${rect("white", COL, -900, 100, GY + 900, 0, ' opacity=".5"')}${l("ink0", 3, `M${COL} -20V${GY}M${COL + 100} -20V${GY}`, ' stroke-dasharray="3 9"')}${p("white", `M${COL} ${GY}H${COL + 100}L${COL + 116} ${GY + 18}H${COL + 16}Z`, ' opacity=".7"')}`)}
${k("box", `<g transform="translate(-60 116)">${p("white", `M${COL} ${GY - 88}H${COL + 100}V${GY + 12}H${COL}Z`, ' opacity=".45"')}${p("white", `M${COL} ${GY - 88}L${COL + 28} ${GY - 110}H${COL + 128}L${COL + 100} ${GY - 88}ZM${COL + 100} ${GY - 88}L${COL + 128} ${GY - 110}V${GY - 10}L${COL + 100} ${GY + 12}Z`, ' opacity=".3"')}${l("ink0", 3, `M${COL} ${GY - 88}H${COL + 100}V${GY + 12}H${COL}ZM${COL} ${GY - 88}L${COL + 28} ${GY - 110}H${COL + 128}L${COL + 100} ${GY - 88}M${COL + 128} ${GY - 110}V${GY - 10}L${COL + 100} ${GY + 12}`, ' stroke-dasharray="3 8"')}</g>`)}
${k("atline", `${g(`translate(590 ${GY})`, DONKEY)}${BASKET(664, GY + 26, 1)}`)}
${k("rain", `<g clip-path="url(#~rn)">${DROPS(150, -20, 1300, -10, 640, 22)}</g>${el("rain", 610, 520, 44, 7, ' opacity=".4"')}${el("rain", 840, 560, 54, 8, ' opacity=".4"')}`)}`);

/* ---------- A hundred bits of dry air: 78, 21, and 1 ---------- */
const BITS = k("bits", `${FULL("page")}${list(100, (i) => { const q = (i * 37 + 11) % 100, x = 387 + (i % 10) * 54 + ((i * 7) % 11) - 5, y = 40 + Math.floor(i / 10) * 53 + ((i * 5) % 11) - 5; return `<circle cx="${x}" cy="${y}" r="17" fill="${v(q < 78 ? "nit" : q < 99 ? "oxy" : "other")}"${q === 99 ? ` stroke="${v("ink")}" stroke-width="4"` : ""}/>${o("white", x - 6, y - 6, 3.6, ' opacity=".75"')}`; })}`);

/* ---------- Air presses from every side ---------- */
const IN = [[470, 40, 90], [560, 40, 90], [650, 20, 90], [780, 20, 90], [340, 210, 0], [340, 290, 0], [340, 380, 0], [932, 130, 180], [932, 220, 180], [932, 320, 180], [540, 500, -90], [630, 500, -90], [820, 420, 0], [932, 480, 180]];
const PRESS = k("press", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1000)}${rect("hill", -1500, 520, 4200, 1200)}${rect("hilll", -1500, 520, 4200, 12)}${g("translate(600 548) scale(1.85)", DONKEY)}${g("translate(826 556) scale(1.1)", BASKET(0, 0, 1))}${[[440, 210, 90, 0], [530, 214, 90, 0], [600, 200, 90, 0], [340, 330, 0, 0], [340, 400, 0, 0], [560, 500, -90, 0], [630, 498, -90, 0], [722, 32, 90, 0], [778, 30, 90, 0], [936, 270, 180, 0], [890, 210, 180, 0], [762, 420, 180, 0], [826, 432, 90, 0], [718, 530, 0, 0], [936, 530, 180, 0], [820, 386, -90, 0]].map(([x, y, a]) => ARROW(x, y, a, 60, 13)).join("")}`);

/* ---------- The barometer: 4.5 degrees for each hectopascal, 1,010 at the top ---------- */
const DIAL = (r, needle) => `${o("woodd", 0, 0, r + 22)}${o("woodl", 0, 0, r + 14)}${o("dial", 0, 0, r)}${list(7, (i) => { const a = (-135 + i * 45) * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a); return l("ink0", r / 34, `M${r1(s * r * 0.94)} ${r1(c * r * 0.94)}L${r1(s * r * 0.82)} ${r1(c * r * 0.82)}`); })}${list(61, (i) => (i % 10 ? `<path stroke="${v("ink0")}" stroke-width="${r1(r / 110)}" d="M0 ${-r1(r * 0.94)}V${-r1(r * 0.89)}" transform="rotate(${r1(-135 + i * 4.5)})"/>` : ""))}${needle(`<path fill="${v("blued")}" d="M-${r1(r * 0.045)} ${r1(r * 0.2)}L0 ${-r1(r * 0.8)}L${r1(r * 0.045)} ${r1(r * 0.2)}Z"/>`)}${o("ink0", 0, 0, r * 0.07)}`;
const DIALV = k("dial", `${FULL("wood")}${l("woodd", 5, list(22, (i) => `M${-60 + i * 66} -900V1700`))}${l("woodl", 3, list(22, (i) => `M${-54 + i * 66} -900V1700`), ' opacity=".5"')}${g("translate(630 306)", DIAL(218, (s) => `${k("up", `<g transform="rotate(-36)" opacity=".35">${s}</g>`)}<g class="wx-needle">${s}</g>`))}${k("up", `<path fill="none" stroke="${v("ink0")}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M576 232A92 92 0 0 1 606 217M592 210L608 216L599 231"/>`)}`);

/* ---------- One bottle, closed high up, and brought down to the sea ---------- */
const BOTTLE = (d) => `${p("glass", d, ` stroke="${v("glassd")}" stroke-width="5" stroke-linejoin="round" opacity=".92"`)}${rect("blued", -16, -214, 32, 22, 4)}`;
const BOTTLES = k("bottle", `${FULL("clearl")}${rect("clear", -1500, -900, 4200, 1050)}${p("rockl", "M-1500 470L-700 250L-420 330L-60 170L140 300L240 240L330 180L470 150L570 260L626 330V1700H-1500Z")}${p("snow", "M330 180L470 150L570 260L626 330V470C540 446 420 470 300 440S60 470-60 430L240 240Z")}${l("cloudd", 5, "M340 330C400 320 440 336 500 330M360 390C420 380 480 396 560 386M250 360C280 350 300 356 320 352")}
${rect("skyl", 634, -900, 2100, 2600)}${rect("sky", 634, -900, 2100, 1080)}${rect("sea", 634, 300, 2100, 200)}${l("seal", 5, "M680 330h60M820 350h70M960 330h80M700 390h50M880 400h60M1080 380h70")}${p("sand", "M634 430C760 410 900 436 1100 420S2000 430 2700 420V1700H634Z")}${rect("white", 626, -900, 8, 2600)}
${el("cloudd", 472, 470, 70, 12)}${g("translate(470 470)", BOTTLE("M-15-196H15V-172C18-156 44-148 44-124V-12Q44 0 32 0H-32Q-44 0-44-12V-124C-44-148-18-156-15-172Z"))}
${el("stubd", 792, 520, 66, 12)}${g("translate(790 520)", `${BOTTLE("M-15-196H15V-172C18-156 42-148 40-128C34-112 14-104 16-84C18-62 36-58 40-36C42-24 44-10 40-4Q36 0 30 0H-32Q-42 0-43-10C-44-26-22-34-18-54C-14-76-38-86-42-104C-46-128-18-156-15-172Z")}${l("glassd", 3.4, "M34-116L4-96M36-44L6-70M-38-96L-10-74M-38-20L-12-46")}`)}`);

/* ---------- A dark field and a pale one, in the same Sun ---------- */
const FIELDS = k("fields", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1050)}${o("sun", 800, 92, 42)}${o("sun", 800, 92, 62, ' opacity=".45"')}${p("fard", "M-1500 400C-600 380 200 396 630 390S1800 384 2700 396V430H-1500Z")}
${p("plow", "M-1500 420H630L560 1700H-1500Z")}${p("stub", "M630 420H2700V1700H560Z")}${l("plowd", 8, "M600 440C440 470 200 500-100 520M596 490C440 530 200 580-100 610M590 560C480 590 380 620 240 660")}${l("stubd", 5, list(40, (i) => `M${650 + ((i * 97) % 600)} ${446 + ((i * 53) % 170)}l2-14`))}
${l("sun", 6, "M744 132L330 486M762 148L500 476M796 158L770 480M824 152L890 484", ' opacity=".8"')}${k("less", `<g transform="translate(0 36)">` + l("plowd", 7, "M380 400C366 380 394 362 380 340M470 400C456 380 484 362 470 340M560 400C546 380 574 362 560 340") + l("stubd", 6, "M830 400C820 386 840 374 830 360") + "</g>")}${k("more", ARROW(790, 370, 180, 300, 20))}`);

/* ---------- A cave that breathes ---------- */
const CAVE = (y, out) => `<g transform="translate(0 ${y})"><g clip-path="url(#~cv)">${rect("skyl", -1500, 0, 4200, 320)}${rect("sky", -1500, 0, 4200, 90)}${p("rock", "M520 320C530 250 548 200 560 130C572 80 640 50 760 40S1000 20 2700 30V320Z")}${p("rockl", "M560 130C572 80 640 50 760 40S1000 20 2700 30V46C1000 38 860 52 770 60S600 100 560 130Z")}${p("dark", "M540 252C570 240 600 236 640 222C670 130 760 92 850 96C960 100 1040 140 1100 180S1160 270 1060 280S760 290 690 282S600 272 536 278Z")}${p("rockd", "M760 98l12 34l12-35ZM850 96l10 26l14-26ZM960 108l10 32l14-28ZM800 284l12-30l12 31ZM920 286l10-22l12 22Z")}${p("hill", "M-1500 280H546C548 290 548 300 546 320H-1500Z")}
${l("stubd", 5, [0, 1, 2, 3, 4, 5].map((i) => { const x = 488 + i * 11, d = out ? -1 : 1; return `M${x} 284C${x + 2 * d} 262 ${x + 10 * d} 246 ${x + (30 + i * 2) * d} ${238 + (i % 3) * 6}`; }).join(""))}${out ? ARROW(628, 250, 189, 230, 18) : ARROW(400, 214, 9, 230, 18)}</g></g>`;
const CAVEV = k("cave", `${CAVE(0, 0)}${CAVE(320, 1)}${rect("white", -1500, 310, 4200, 10)}`);

/* ---------- A bubble of warm air: 350 for a kilometer ---------- */
const BUB = (y, r, x = "") => `<circle cx="630" cy="${y}" r="${r}" fill="${v("warm")}" fill-opacity=".85" stroke="${v("ink0")}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11"${x}/>`;
const B0 = 484, B1 = 330, B2 = 176;
const BUBBLE = k("bubble", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1130)}${rect("stub", -1500, 540, 4200, 1200)}${p("plow", "M470 540H790L860 1700H400Z")}${l("plowd", 7, "M560 548L530 640M630 548V640M700 548L730 640")}${l("stubd", 5, list(30, (i) => `M${(i * 97) % 430 + (i % 2 ? 0 : 830)} ${560 + ((i * 53) % 66)}l2-13`))}
${k("cloud2", p("cloudd", "M520 176C480 172 484 128 522 124C522 84 574 70 598 92C620 54 686 60 694 98C740 92 768 128 744 176Z") + p("cloud", "M536 162C504 156 508 132 536 130C536 98 580 86 602 106C622 72 676 78 682 112C722 106 746 134 728 162Z"))}
${k("less", `${BUB(B0, 54)}`)}${k("in", `${ARROW(400, 514, 0, 160, 18)}${ARROW(860, 514, 180, 160, 18)}`)}${k("three", `${BUB(B0, 54)}${BUB(B1, 54.6)}${l("dim", 3.4, `M384 ${B1}H560M384 ${B2}H560`, ' stroke-dasharray="2 10"')}`)}${k("top", BUB(B2, 55.6))}${k("ups", `${ARROW(716, 470, -90, 110, 14)}${ARROW(716, 312, -90, 110, 14)}`)}`);

/* ---------- The land from the side, and the front that goes over it ---------- */
const FY = 540, EDGE = "C-10 516-20 508-46 496C-90 474-140 456-210 450", COLD = `M0 ${FY}C4 526 0 520-10 512C-50 490-110 462-210 450H-3200V${FY}Z`;
const HOUSE = `${p("hill", "M520 541C570 536 590 522 630 522S690 536 740 541Z")}${rect("wood", 606, 509, 18, 14)}${p("roof", "M601 510L615 500L629 510Z")}${l("woodd", 2, "M640 523V508M664 524V508M640 509H664")}${rect("sock", 658, 509, 3.6, 7, 1)}`;
const HEAPS = [[-190, 440, 40], [-140, 420, 52], [-70, 410, 58], [10, 414, 56], [76, 430, 46], [-160, 350, 50], [-90, 330, 62], [-10, 326, 62], [56, 356, 50], [-130, 262, 54], [-56, 240, 64], [18, 252, 58], [-104, 180, 50], [-30, 164, 60], [30, 186, 46], [-66, 116, 48], [0, 112, 46], [-136, 128, 34], [66, 130, 36], [-164, 104, 26], [108, 108, 28]];
const ANVIL = "M-290 86C-200 62-120 58-40 58S150 60 290 78C260 104 160 112 70 126L-110 130C-170 112-250 108-290 86Z";
const HEAP = (d) => `<path d="${ANVIL}"/>${HEAPS.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q + d}"/>`).join("")}<rect x="-206" y="420" width="318" height="${60 + d}" rx="${16 + d}"/>`;
const TALL = `<g fill="${v("cloudg")}" stroke="${v("cloudg")}" stroke-width="8">${HEAP(0)}</g><g fill="url(#~tc)">${HEAP(0)}</g>${l("cloudg", 5, "M-176 404A52 52 0 0 1-108 376M-112 380A58 58 0 0 1-24 376M-34 392A56 56 0 0 1 50 376M-136 316A62 62 0 0 1-44 290M-50 300A62 62 0 0 1 42 294M-104 226A64 64 0 0 1-10 196M-18 214A58 58 0 0 1 60 214M-78 144A60 60 0 0 1 14 126", ' opacity=".55"')}`;
const SIDE = k("side", `${FULL("warm")}${rect("warmd", -1500, -900, 4200, 960, 0, ' opacity=".35"')}<g class="wx-zoom"><g class="wx-cold">${l("cold", 26, `M4 528${EDGE}H-3200`, ' opacity=".35"')}${l("cold", 13, `M2 530${EDGE}H-3200`, ' opacity=".5"')}${p("cold", COLD)}${k("tall", `${DROPS(23, -190, 290, 478, 40, 15)}${TALL}`)}${k("push", `${ARROW(-122, 520, 0, 92, 10)}`)}${k("lift", `${ARROW(22, 510, -138, 58, 9)}${ARROW(-28, 470, -156, 66, 9)}${ARROW(-104, 440, -166, 66, 9)}`)}</g>
${rect("hill", -1500, FY, 4200, 1200)}${rect("hilll", -1500, FY, 4200, 9)}${HOUSE}</g>${k("inset", g("translate(836 130)", `${DIAL(84, (s) => `<g transform="rotate(-4.5)" opacity=".35">${s}</g>${g("rotate(-31.5)", s)}`)}`))}`);

/* ---------- One day in five, and thirty years ---------- */
const DAYS = [["sky", "skyl", 0, 0], ["sky", "skyl", 72, 1], ["gray", "grayl", -8, 2], ["clear", "clearl", -70, 0], ["eve", "evel", -12, 0]];
const DAYV = k("days", `${FULL("page")}${DAYS.map(([a, b2, rot, w], i) => { const x = 321 + i * 124; return `<g clip-path="url(#~d${i})">${rect(a, x, 60, 120, 510)}${rect(b2, x, 280, 120, 200)}${w === 1 ? CLOUD(x + 56, 150, 0.6) : ""}${w === 2 ? CLOUD(x + 44, 140, 1, "cloudg", "cloudk") + CLOUD(x + 110, 170, 0.8, "cloudg", "cloudk") + DROPS(34, x - 10, 130, 190, 270, 20) : ""}${i === 0 ? o("sun", x + 84, 170, 24) : ""}${p("fard", `M${x} 430h120v60h-120z`)}${p("hill", `M${x} 476Q${x + 60} 462 ${x + 120} 476V600H${x}Z`)}${rect("woodd", x + 100, 316, 7, 156, 2)}${l("dim", 3, `M${x - 10} 330Q${x + 50} 336 ${x + 103} 322`)}${g(`translate(${x + 62} 332) rotate(${rot}) scale(.73)`, SOCK(i === 2 || i === 3))}</g>`; }).join("")}`);
const YEARS = [4, -9, 12, 2, -14, 7, 16, -4, -11, 9, 1, -7, 14, -2, 6, -16, 3, 11, -8, 5, -12, 8, 0, 15, -5, -10, 10, -3, 6, -14], SUM = YEARS.reduce((a, b2) => a + b2, 0) / 30;
const YEARV = k("years", `${FULL("page")}${l("dim", 4, "M336 500H926")}${YEARS.map((q, i) => rect(i % 2 ? "blue" : "blued", 342 + i * 19.4, r1(300 - q * 5), 13, r1(200 + q * 5), 3)).join("")}${l("ink", 5, `M330 ${r1(300 - SUM * 5)}H932`, ' stroke-dasharray="14 10"')}`);

const VIEWS = { hill: HILL, bits: BITS, press: PRESS, dial: DIALV, bottle: BOTTLES, fields: FIELDS, cave: CAVEV, bubble: BUBBLE, side: SIDE, days: DAYV, years: YEARV };
const TG = (x, y, t, c = "ink0", a = "middle") => T(x, y, 27, t, c, a);
const PLATE = (x, y, w, t) => rect("white", x - w / 2, y - 28, w, 38, 6) + TG(x, y, t);
const NAMES = {
  bits: `${o("nit", 338, 596, 11)}${TG(356, 605, "78 nitrogen", "ink", "start")}${o("oxy", 556, 596, 11)}${TG(574, 605, "21 oxygen", "ink", "start")}<circle cx="752" cy="596" r="10" fill="${v("other")}" stroke="${v("ink")}" stroke-width="3"/>${TG(770, 605, "1 of the rest", "ink", "start")}`,
  box: PLATE(568, 518, 104, "1.2 kg"), col: PLATE(520, 130, 150, "10,000 kg"),
  dial: `${[980, 990, 1000, 1010, 1020, 1030, 1040].map((n, i) => { const a = (-135 + i * 45) * Math.PI / 180; return T(630 + Math.sin(a) * 137, 306 - Math.cos(a) * 148 + 9, 25, n >= 1000 ? `1,0${String(n).slice(2)}` : n, "ink0"); }).join("")}${T(630, 436, 24, "hPa", "ink0")}`,
  bottle: `${PLATE(470, 60, 142, "mountain")}${PLATE(790, 60, 66, "sea")}`,
  fields: k("more", `${PLATE(460, 310, 70, "low")}${PLATE(790, 310, 78, "high")}`),
  cave: `${PLATE(390, 120, 78, "high")}${PLATE(390, 440, 70, "low")}`,
  bub: `${TG(560, B0 + 10, "20 °C", "ink0", "end")}${TG(560, B1 - 12, "15 °C", "ink0", "end")}${TG(560, B2 - 12, "10 °C", "ink0", "end")}${TG(700, B1 + 10, "500 m", "ink0", "start")}${TG(700, B2 + 10, "1,000 m", "ink0", "start")}`,
  foot: `${TG(770, B2 + 10, "1,000 m", "ink0", "start")}`,
  side: TG(410, 536, "cold air"), warm: TG(790, 380, "warm air"), way: `${TG(336, 60, "northwest", "ink0", "start")}${TG(924, 60, "southeast", "ink0", "end")}`,
  years: `${TG(630, 160, "30 years", "ink")}${TG(630, 552, "average", "ink")}${l("ink", 4, "M694 543H740", ' stroke-dasharray="12 9"')}`,
};
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
export const svg = `<svg class="wx-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="~dk" gradientUnits="userSpaceOnUse" x1="180" x2="820"><stop stop-color="${v("gray")}"/><stop offset="1" stop-color="${v("gray")}" stop-opacity="0"/></linearGradient><linearGradient id="~tc" gradientUnits="userSpaceOnUse" y1="60" y2="480" x1="0" x2="0"><stop stop-color="${v("cloud")}"/><stop offset=".6" stop-color="${v("cloudd")}"/><stop offset="1" stop-color="${v("cloudg")}"/></linearGradient>${CLIP("dr", `<path d="M287 200H620V460H287Z"/>`)}${CLIP("rn", `<path clip-rule="evenodd" d="M-1500-900H2700V1700H-1500ZM120 246V${GY + 8}H464V246Z"/>`)}${CLIP("cv", '<rect x="-1500" width="4200" height="310"/>')}${DAYS.map((_, i) => CLIP(`d${i}`, `<rect x="${321 + i * 124}" y="60" width="120" height="510" rx="8"/>`)).join("")}</defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".wx-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
export const css = `${S}{${vars(LIGHT)};--wx-ink0:#1B1A2A;--wx-white:#FBFAF7;--wx-sock:#D2352B;--wx-sockd:#A8251F;--wx-sockk:#7E1A17}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.wx-${n}`).join()},.wx-dark,.wx-rain,.wx-clear,.wx-eve,.wx-small,.wx-shed,.wx-atsock,.wx-wet1,.wx-box,.wx-col,.wx-up,.wx-more,.wx-cloud2,.wx-three,.wx-top,.wx-ups,.wx-tall,.wx-push,.wx-lift,.wx-inset,${Object.keys(NAMES).map((n) => `.wx-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.wx-${n}`, SHOW)).join("")}${on("step", [1, 2], ".wx-more", SHOW)}${on("step", [1, 2], ".wx-less", HIDE)}
${on("sky", ["small"], ".wx-small", SHOW)}${["dark", "rain", "clear", "eve"].map((n) => on("sky", [n], `.wx-${n}`, SHOW)).join("")}
${on("don", ["shed"], ".wx-shed", SHOW)}${on("don", ["sock"], ".wx-atsock", SHOW)}${on("don", ["shed", "sock"], ":is(.wx-atline,.wx-wash)", HIDE)}
${on("air", ["box"], ".wx-box", SHOW)}${on("air", ["col"], ".wx-col", SHOW)}
${S} g.wx-sk{transition:transform .9s ease-in-out}${S} g.wx-wash{transform-origin:800px 250px;transition:transform .9s ease-in-out,opacity .4s}${on("sock", ["left"], ".wx-sk", "transform:rotate(74deg)")}${on("sock", ["left"], ".wx-wash", "transform:skewX(-24deg)")}${on("sock", ["slack"], ".wx-sk", "transform:rotate(5deg)")}${on("sock", ["wet"], ".wx-sk", "transform:rotate(-9deg)")}${on("sock", ["right"], ".wx-sk", "transform:rotate(-74deg)")}${on("sock", ["dry"], ".wx-sk", "transform:rotate(-15deg)")}${on("sock", ["wet", "right"], ".wx-wet1", SHOW)}${on("sock", ["wet", "right"], ".wx-dry1", HIDE)}${on("sock", ["right"], ".wx-drip", HIDE)}
${S} g.wx-needle{transform:rotate(-4.5deg);transition:transform 1.2s ease-in-out}${on("front", ["c", "d"], ".wx-needle", "transform:rotate(-36deg)")}${on("dial", [1008], ".wx-needle", "transform:rotate(-9deg)")}${on("dial", [1008], ".wx-up", SHOW)}
${two("view", "bubble", "step", 1, ":is(.wx-three,.wx-top,.wx-ups,.wx-nbub)")}${two("view", "bubble", "step", 2, ":is(.wx-cloud2,.wx-nfoot)")}${two("view", "bubble", "step", [1, 2], ".wx-in", HIDE)}
${S} g.wx-zoom{transform:translate(-437px,-466px) scale(1.9);transition:transform 1.8s ease-in-out}${on("front", ["d"], ".wx-zoom", "transform:none")}${S} g.wx-cold{transform:translateX(510px);transition:transform 1.8s ease-in-out}${on("front", ["b"], ".wx-cold", "transform:translateX(526px)")}${on("front", ["c"], ".wx-cold", "transform:translateX(570px)")}${on("front", ["d"], ".wx-cold", "transform:translateX(700px)")}${on("front", ["b", "c"], ".wx-push", SHOW)}${on("front", ["c"], ":is(.wx-lift,.wx-inset)", SHOW)}${on("front", ["d"], ".wx-tall", SHOW)}
${two("view", "hill", "air", "box", ".wx-nbox")}${two("view", "hill", "air", "col", ".wx-ncol")}${["bits", "dial", "bottle", "fields", "cave", "years"].map((n) => on("view", [n], `.wx-n${n}`, SHOW)).join("")}${two("view", "side", "front", ["a"], ":is(.wx-nside,.wx-nwarm,.wx-nway)")}${two("view", "side", "front", ["b", "c"], ".wx-nwarm")}${two("view", "side", "front", ["b"], ".wx-nway")}
${S}.is-live${sel("sock", "left")} .wx-sk{animation:wx-l 1.6s ease-in-out 3}@keyframes wx-l{50%{transform:rotate(62deg)}}${S}.is-live${sel("sock", "right")} .wx-sk{animation:wx-r 1.2s ease-in-out 4}@keyframes wx-r{50%{transform:rotate(-60deg)}}
${S}${sel("names", "off")} .wx-names{opacity:0}${S}[data-box="narrow"] .wx-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "hill", sky: "mild", sock: "still", don: "line", air: 0, front: "a", dial: 1009, step: 0 };
export const story = {
  id: "weather", title: "Weather", after: "", ages: "Age 11 and up", grain: "line",
  about: "A donkey hangs out her washing, and one red sock shows the wind while a cold front goes by.",
  start: { set: { ...START }, look: "A hill above wide fields, on a mild morning. A donkey with a basket hangs washing on a line. At the end of the line hangs one red sock, quite still." },
  pages: [
    { lines: ["The air is about 78% nitrogen and 21% oxygen, and it has weight."], beats: [
      b(0, 8, { view: "bits" }, "Here are 100 bits of dry air. 78 are nitrogen, 21 are oxygen, and 1 stands for all the other gases. Water vapor comes on top of these.", "", "turn"),
      b(0, 12, { view: "hill", air: "box" }, "Air feels like nothing. But a box of it, one meter long, one wide, and one high, weighs about 1.2 kilograms.", "", "pop")] },
    { lines: ["The weight of the air above presses on everything: this is air pressure."], beats: [
      b(0, 8, { air: "col" }, "A column of air stands on every square meter of the ground, and reaches up to the top of the atmosphere. It weighs about 10,000 kilograms.", "", "pop"),
      b(0, 12, { view: "press", air: 0 }, "Nobody feels it. Air presses from every side, and what is inside a body presses back just as hard. So the basket is not crushed, and neither is the donkey.", "", "turn")] },
    { lines: ["A barometer measures it, and finds less on a mountain than by the sea."], beats: [
      b(0, 3, { view: "dial" }, "This one hangs on the wall of the shed. Its needle swings to the right when the pressure rises, and to the left when it falls. The numbers are hectopascals, a unit of pressure.", "", "turn"),
      b(0, 13, { view: "bottle" }, "On a mountain there is less air above to press. A bottle that is closed up there is squeezed in when it is brought down to the sea.", "", "pop")] },
    { lines: ["The Sun warms some places more than others, and the pressure changes too."], beats: [
      b(0, 7, { view: "fields", step: 0 }, "Sunlight goes through the air and hardly warms it. It warms the ground, and the ground warms the air. A dark field grows warmer than a pale one.", "", "bright"),
      b(0, 12, { step: 1 }, "Where the air is warm it spreads out, and the pressure near the ground is often lower. Where the air is cold it is often higher.", "", "pop")] },
    { lines: ["Wind is air that moves from high pressure toward low."], beats: [
      b(0, 7, { view: "hill", sock: "left", step: 0 }, "The red sock stands out, for the air has begun to move. A wind is named after the place that it comes from. This is a south wind, and it blows toward the north.", "", "turn"),
      b(0, 9, { view: "cave" }, "Some caves breathe in the same way. When the pressure outside is high, air goes in at the mouth. When it is low, air comes out.", "", "low")] },
    { lines: ["Colder, heavier air pushes warm air up, and as it rises it cools."], beats: [
      b(0, 6, { view: "bubble", step: 0 }, "Air over a warm field is lighter, for its size, than the cooler air around it. The cooler air slides in below, and the warm air goes up like a bubble.", "", "turn"),
      b(0, 12, { step: 1 }, "Higher up the pressure is less, so the bubble spreads out, and that cools it. Here it is 20 degrees Celsius at the field, 15 at 500 meters, and 10 at 1,000.", "", "pop")] },
    { lines: ["When it is cool enough, its vapor condenses, and a cloud forms."], beats: [
      b(0, 7, { step: 2 }, "The flat foot of the cloud shows how high the air must go before this begins. Today it is about 1,000 meters.", "", "bright"),
      b(0, 11, { view: "hill", sky: "small", step: 0 }, "This is a small cloud of fair weather, and no rain falls from it. It goes along with the wind, and does not make it.", "", "turn")] },
    { lines: ["A front is the edge where warm air and cold air meet."], beats: [
      b(0, 7, { view: "side", front: "a" }, "The land is seen from the side. The cold air is colored blue here, and the warm air tan. True air has no color, and nobody can see the edge.", "", "turn"),
      b(0, 11, { front: "b" }, "The cold air comes from the northwest, at the left, and lies low, like a wedge. It is drawn far too steep. A true one is 50 to 100 times as long as it is high.", "", "low")] },
    { lines: ["At a cold front, cold air slides under the warm air and lifts it."], beats: [
      b(0, 7, { front: "c" }, "The cold air is heavier, so it stays near the ground as it moves on. The pressure is lowest along the front, and the needle in the shed has swung to the left.", "", "low"),
      b(0, 13, { view: "hill", sky: "dark", sock: "slack" }, "The warm air is pushed up all along the edge. The south wind dies away, and for a little while the red sock hangs slack.", "", "turn")] },
    { lines: ["The lifted air cools, clouds grow tall, and rain falls."], beats: [
      b(0, 6, { view: "side", front: "d", don: "shed", sock: "wet" }, "The top of this cloud is some kilometers up, and is made of bits of ice. The shed and its hill are drawn far too large. The donkey has carried her basket in under the roof.", "", "low"),
      b(0, 9, { view: "hill", sky: "rain" }, "The red sock is still on the line, and it is soaked. The rain comes from the air that was lifted. A barometer only measures, and does not make the weather.", "", "turn")] },
    { lines: ["When the front has passed, the air is colder, and the barometer rises."], beats: [
      b(0, 8, { sky: "clear", sock: "right" }, "It was 20 degrees before the front, and now it is 12. The wind has turned to the northwest, and the red sock stands out the other way.", "", "bright"),
      b(0, 12, { view: "dial", dial: 1008 }, "Cold air is heavier, and more of it now lies above the shed. The needle has gone from 1,002 to 1,008. A rising needle often means that the sky will clear.", "", "pop")] },
    { lines: ["Weather is what comes today; climate is the average of 30 years or more."], beats: [
      b(0, 4, { view: "days" }, "One day has brought sun, wind, cloud, rain, and sun again. All of that was weather.", "", "turn"),
      b(0, 9, { view: "years" }, "Each bar is one year in one place, taller if the year was warmer. The broken line is the average of all 30. One cold day does not tell the climate, and neither does one warm winter.", "", "pop"),
      b(0, 13, { view: "hill", sky: "eve", sock: "dry", don: "sock" }, "The wind is light now, and the red sock is dry.", "The hill in evening light, under a high, clear sky. The donkey stands beside her full basket and reaches for the last thing on the line, the red sock. It is dry, and stirs a little toward the right.", "bright")] },
  ],
  cover: { ...START, sky: "small", sock: "left" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
