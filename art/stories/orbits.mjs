/* Orbits: the fifth unit of Astronomy (plans/stories-and-courses.md).

   A mountain goat throws balls from the top of a make-believe mountain, a quarter as high as the Earth's
   radius, and a marmot counts them. Every path is worked out here from Kepler's equation and not drawn by
   eye: the slow balls land 18, 31, 56, and 94 degrees around, the fifth goes round, and the sixth makes an
   ellipse with the Earth's middle at one focus. The comet's orbit has the shape of Encke's, and it is
   moved by equal times. All things go counterclockwise, so the goat throws to the left.

   The state, on the root:
     data-view    earth, station, inside, pull, moon, sun, oval, true, comet, planets, bars, years, dusk
     data-ball    0; a, the throw; b, the first down; c, two more; d, a fourth; e, f, g, the round one;
                  h, the faster one; i, j, the pull on a satellite
     data-let     0, 1       the Sun's pull gone, and the planet going straight on
     data-times   0, 1       the comet at 24 equal times
     data-names   off        the check takes the names away

   No arrow points outward, and none pushes from behind. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--or-${n})`;
const LIGHT = { space: "#1F2850", star: "#FFFFFF", line: "#FFFFFF", way: "#C9D2EA", sun: "#FFD54F", sunl: "#FFE99A", night: "#0B1030", sea: "#4C9BD6", seal: "#7CBCE6", land: "#77B960", landd: "#5A9B49", ice: "#F4F8FC", cloud: "#FFFFFF", rock: "#8D8698", rockd: "#6B6577", rockl: "#B3ACBD", snow: "#F7FAFF", pull: "#FFB454", go: "#8FE0C0", ball: "#F2553C", balll: "#FF9A80",
  goat: "#F4EEE2", goatd: "#D2C8B6", horn: "#7C6650", hoof: "#4A4250", ma: "#A9835A", mad: "#80603E", mal: "#D3B48C", gray: "#C4C6CC", grayd: "#A2A5AE", me: "#A79A8C", mar: "#C8603C", ne: "#9CC4EC", ju: "#E9D3B4", hull: "#E8EBF2", hulld: "#B4BBCB", panel: "#3F6CB0", paneld: "#2C4F87", wall: "#E3E7F0", walld: "#C3CAD9", skin: "#C98F68", skin2: "#8A5A3C", hair: "#3A2A26", shirt: "#3F8FC0", shirt2: "#C4663F", pants: "#4A5270", d1: "#2B3670", d2: "#8C5A7E", d3: "#E3936B", ink: "#25304E", board: "#E9EEF8" };
const DARK = { space: "#0F1530", star: "#E6ECF8", line: "#F3F6FC", way: "#B6C1DC", sun: "#FFD24A", sunl: "#FFE48C", night: "#060919", sea: "#3F86BE", seal: "#6BA8D0", land: "#649F52", landd: "#4B823D", ice: "#DEE6F0", cloud: "#DDE5F0", rock: "#736D7E", rockd: "#55505F", rockl: "#968FA1", snow: "#DEE5F0", pull: "#F5A948", go: "#7CCDAE", ball: "#E54C34", balll: "#F28B72",
  goat: "#E4DDD0", goatd: "#BDB3A2", horn: "#695542", hoof: "#363040", ma: "#967350", mad: "#6E5236", mal: "#C0A27D", gray: "#B3B6BE", grayd: "#8F939E", me: "#9A8E81", mar: "#BB5836", ne: "#8DB4DB", ju: "#DAC4A5", hull: "#CDD3DF", hulld: "#98A1B4", panel: "#4B79BE", paneld: "#345A95", wall: "#3A4468", walld: "#2D3656", skin: "#BC8460", skin2: "#7F5338", hair: "#241A17", shirt: "#3A85B3", shirt2: "#B25A37", pants: "#6A7396", d1: "#18204A", d2: "#5E3F5C", d3: "#A76A4C", ink: "#EEF2FA", board: "#222C50" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--or-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "star", a = "middle") => `<text x="${r1(x)}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const arrow = (c, x, y, a, n, w = 5) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.6)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.6)} ${r1(w * 1.7)}Z`)}`);
const stars = (n, clear = [], top = 606) => list(n, (i) => { const x = -60 + ((i * 263) % 1380), y = 12 + ((i * 149) % top); return (y > 575 && x > 480 && x < 780) || clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); });
const SPACE = (clear) => `${rect("space", -1500, -900, 4200, 2600)}${stars(46, clear)}`;
const SUN = (x, y, r) => `${o("sun", x, y, r * 1.4, ' opacity=".24"')}${o("sun", x, y, r)}${o("sunl", x - r * 0.16, y - r * 0.16, r * 0.64)}`;

/* ---------- True paths ---------- */
const kepler = (M, e) => { let E = e < 0.8 ? M : Math.PI; for (let i = 0; i < 60; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
/* Where a thing is after the part t of a trip that begins at its nearest point; x is toward that point. */
const at = (a, e, t) => { const E = kepler(2 * Math.PI * (((t % 1) + 1) % 1), e); return [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)]; };
const ER = 150, TOP = 187.5, CX = 640, CY = 325;
/* A ball thrown level to the left at f times the speed of a round orbit there: its path and its places. */
const BALL = (f) => {
  const a = TOP / (2 - f * f), e = Math.abs(TOP - a) / a, slow = f < 1, unit = (a / TOP) ** 1.5;
  const spot = (s) => { const [x, y] = at(a, e, (slow ? 0.5 : 0) + s / unit), q = slow ? -1 : 1; return [r1(-y * q), r1(-x * q)]; };
  let fall = unit; if (slow) { fall = 0; while (Math.hypot(...spot(fall)) > ER) fall += 0.001; }
  const pts = (n, to = fall) => Array.from({ length: n + 1 }, (_, i) => spot((to * i) / n));
  return { fall, pts, path: `M${pts(slow ? 24 : 140).map((q) => q.join(" ")).join("L")}${slow ? "" : "Z"}` };
};
const SLOW = [["b", 0.4], ["c", 0.6], ["c", 0.8], ["d", 0.9]].map(([s, f]) => [s, BALL(f)]), FAST = BALL(1.1), ROUND = 8;

/* ---------- The goat, who looks to the left, and the marmot ---------- */
const GOAT = `${l("goatd", 7, "M22-26L26 0M-2-26L4-2M-12-26L-16 0M34-28L40-2")}${l("goat", 6, "M16-26L18 0M-18-26L-26-3")}${l("hoof", 7, "M18-3V-1M26-3V-1M4-4V-2M-26-6V-4M-16-3V-1M40-5V-3")}${p("goatd", "M-26-52C-10-62 20-62 40-54C50-46 48-28 36-22C16-16-10-16-22-24C-30-32-32-44-26-52Z")}${p("goat", "M-26-52C-10-60 18-60 36-53C44-45 40-32 30-27C12-21-10-20-22-26C-30-33-32-44-26-52Z")}${p("goat", "M-14-44C-20-58-30-66-34-78L-20-82C-12-72-4-62 2-50Z")}${p("goatd", "M40-54L52-62L46-46Z")}${p("goat", "M-20-88C-14-82-14-72-22-68C-32-62-48-58-54-64C-56-70-44-76-38-84C-32-92-26-92-20-88Z")}${p("horn", "M-24-90C-18-106-6-112 8-108C-4-104-12-96-15-84Z")}${p("goatd", "M-16-82L0-84L-12-74Z")}${p("goatd", "M-46-61L-42-46L-36-62Z")}${o("ink0", -34, -77, 2.8)}${o("hoof", -52, -66, 2.6)}${l("hoof", 1.8, "M-50-61C-46-59-42-60-39-62")}`;
const MARMOT = `${p("mad", "M20-6C34-2 46-8 52-16C46-22 34-20 22-16Z")}${el("mad", -8, -2, 13, 4)}${el("mad", 12, -2, 13, 4)}${p("mad", "M-24-8C-28-36-16-56 2-56S30-36 24-8C14 0-14 0-24-8Z")}${p("ma", "M-24-8C-28-35-16-55 0-55C16-52 22-32 14-8C4-2-14-2-24-8Z")}${p("mal", "M-16-8C-20-28-12-42-4-44C4-42 8-26 4-8C-2-4-10-4-16-8Z")}${p("mad", "M-24-66C-22-82 18-84 22-66C22-52 10-46-2-46S-24-54-24-66Z")}${p("ma", "M-24-66C-22-81 10-82 14-66C12-54 4-48-4-47C-14-48-24-55-24-66Z")}${o("mad", -16, -79, 5)}${o("mad", 12, -80, 5)}${el("mal", -10, -58, 10, 7)}${el("ink0", -13, -62, 3.6, 2.8)}${o("ink0", -16, -69, 2.6)}${o("ink0", 0, -69, 2.6)}${rect("ice", -13, -56, 6, 5, 1)}${l("mad", 5, "M-18-34C-24-28-22-22-14-22M12-34C16-28 12-22 4-22")}`;

/* ---------- The Earth and the mountain; the ball goes counterclockwise ---------- */
const GROUND = (r) => g(`scale(${r1(r) / 100})`, `${o("sea", 0, 0, 100)}<g clip-path="url(#~w)">${p("land", "M-78-34C-70-76-30-100 6-98C44-96 62-74 46-60C26-54 20-30 2-34C-16-28-12-8-36-10C-56-10-76-18-78-34ZM-34 20C-6 8 26 18 24 42C16 70 2 96-14 82C-24 60-46 40-34 20ZM58-20C84-34 110-10 102 20C86 32 66 20 58 6C50-4 50-14 58-20Z")}${p("landd", "M-48-60C-30-76-8-72-8-58C-22-44-46-46-48-60ZM-12 36C0 30 10 40 6 52C-4 58-14 48-12 36Z")}${el("ice", 0, 102, 46, 12)}</g>${l("cloud", 4.6, "M-66 6C-56 0-50 8-42 4M30-14C40-20 46-12 54-16M-20-20C-12-26-4-18 4-22M34 58C42 52 50 60 58 54", ' opacity=".8"')}`);
const PEAK = `${p("rockd", "M-32-144L-6-178L-4-183H40L46-172L84-164L108-104L40-130Z")}${p("rock", "M-32-144L-6-178L-4-183H28L30-168L62-158L66-122L20-136Z")}${p("rockl", "M-24-150L-4-176L4-160L-6-142Z")}${p("snow", "M-9-174L-4-183H40L46-172L36-176L28-166L18-175L8-166L2-174Z")}${p("snow", "M46-172L84-164L88-156L74-158L64-150L56-160Z")}`;
const spin = (s) => k("or-round", s);
const EARTH = k("or-earth", `${SPACE([[CX, CY, 300]])}${g(`translate(${CX} ${CY})`, `${PEAK}${GROUND(ER)}
${k("or-straight", l("way", 3.4, `M-12-${TOP}H-300`, ' stroke-dasharray="1 10"'))}${SLOW.map(([s, q], i) => { const [x, y] = q.pts(1)[1], a = Math.atan2(y, x) / D; return k(`or-p${s}`, `${l("way", 4, q.path)}${g(`translate(${x} ${y}) rotate(${r1(a + 90)})`, `${l("line", 3.4, "M0 0V-22")}${p("pull", "M1.6-23L18-17L1.6-11Z")}`)}${k(`or-b${i}`, g(`translate(${x} ${y})`, `${o("ball", 0, 0, 8)}${o("balll", -2.4, -2.4, 3)}`))}`); }).join("")}
${k("or-circle", `<circle r="${TOP}" fill="none" stroke="${v("way")}" stroke-width="3.4" stroke-dasharray="2 9" stroke-linecap="round"/>`)}${k("or-far", `${l("way", 4, FAST.path)}${k("or-b6", g(`translate(${FAST.pts(1, FAST.fall / 2)[1].join(" ")})`, `${o("ball", 0, 0, 8)}${o("balll", -2.4, -2.4, 3)}`))}`)}
${k("or-goat", g("translate(24 -183) scale(.72)", GOAT))}${k("or-marmot", g("translate(70 -166) scale(.72)", MARMOT))}
${k("or-hoof", `${o("ball", -4, -188, 8)}${o("balll", -6.4, -190.4, 3)}`)}
${spin(`${k("or-force", arrow("pull", 0, -TOP + 13, 90, 92, 6))}${k("or-along", arrow("go", -14, -TOP, 180, 58, 5))}${o("ball", 0, -TOP, 8.4)}${o("balll", -2.4, -TOP - 2.4, 3)}`)}`)}`);

/* ---------- The space station: 6.3 above an Earth of 100; and inside it ---------- */
const BIG = 900, SY = 1200, HUP = BIG * 0.063;
const STATION = k("or-station", `${SPACE([[630, 230, 200]])}${o("seal", 630, SY, BIG + 9, ' opacity=".45"')}${o("sea", 630, SY, BIG)}<g clip-path="url(#~lb)">${p("land", "M200 520C260 420 400 380 470 330C520 330 500 400 450 430C420 480 330 520 300 640H180ZM760 380C860 340 980 380 1060 470C1090 560 1000 600 960 640H860C880 540 780 460 760 380Z")}${l("cloud", 13, "M380 520C430 500 470 530 520 510M600 400C650 380 700 410 760 392M700 580C760 560 800 590 850 572M240 460C280 446 310 466 350 452", ' opacity=".75"')}</g>
${g(`translate(630 ${SY - BIG - HUP}) rotate(-4)`, `${rect("hulld", -190, -5, 380, 10, 3)}${[-190, -136, 86, 140].map((x) => `${rect("paneld", x, -74, 46, 64, 2)}${rect("panel", x, 10, 46, 64, 2)}${l("hulld", 2, `M${x} -53H${x + 46}M${x} -32H${x + 46}M${x + 23} -74V-10M${x} 31H${x + 46}M${x} 52H${x + 46}M${x + 23} 10V74`)}`).join("")}${rect("hulld", -58, -17, 116, 36, 14)}${rect("hull", -58, -17, 116, 28, 12)}${rect("hulld", -16, -40, 32, 80, 10)}${rect("hull", -16, -40, 26, 80, 10)}${o("panel", -34, -4, 5)}${o("panel", 34, -4, 5)}${o("panel", -3, -24, 5)}`)}${arrow("pull", 630, SY - BIG - HUP + 52, 90, 92, 7)}`);
const PERSON = (skin, hair, shirt, extra) => `${l("pants", 24, "M-8 40C-14 66-8 86-20 108M10 40C20 62 34 72 32 98")}${el("hulld", -22, 116, 14, 8)}${el("hulld", 34, 106, 14, 8)}${l(shirt, 18, "M-22-12C-50-6-62-24-78-40M22-12C46-8 62 4 82-6")}${o(skin, -82, -44, 10)}${o(skin, 87, -8, 10)}${p(shirt, "M-28-18C-20-28 20-28 28-18C32 6 28 30 22 48H-22C-28 30-32 6-28-18Z")}${rect(skin, -8, -36, 16, 16, 5)}${o(skin, 0, -58, 29)}${p(hair, extra)}${o("ink0", -10, -56, 3.4)}${o("ink0", 11, -56, 3.4)}${l("ink0", 2.6, "M-9-44C-4-38 5-38 10-44")}`;
const INSIDE = k("or-inside", `${rect("walld", -1500, -900, 4200, 2600)}${p("wall", "M-1500 60H2700V570H-1500Z")}${list(9, (i) => rect("walld", -200 + i * 190, 60, 6, 510))}${list(8, (i) => `${rect("hulld", -170 + i * 190, 84, 130, 58, 8)}${rect("hull", -164 + i * 190, 90, 118, 40, 6)}`)}${list(8, (i) => rect("hulld", -170 + i * 190, 490, 130, 56, 8))}${o("hulld", 630, 220, 66)}${o("space", 630, 220, 54)}<g clip-path="url(#~pt)">${o("sea", 660, 420, 178)}${l("cloud", 7, "M610 262C626 256 640 266 656 260")}</g>${k("or-drift", `${g("translate(470 330) rotate(-26) scale(1.06)", PERSON("skin", "hair", "shirt", "M-30-60C-34-92 34-94 30-58C22-70 8-76-6-74C-18-74-26-68-30-60ZM22-84C44-92 60-78 58-60C50-70 38-74 26-70Z"))}`)}${k("or-drift2", `${g("translate(806 350) rotate(152) scale(1.06)", PERSON("skin2", "hair", "shirt2", "M-30-58C-34-90 34-92 30-56C24-72-22-74-30-58Z"))}`)}${g("translate(640 420) rotate(24)", `${rect("pull", -34, -5, 54, 10, 2)}${p("mal", "M20-5L36 0L20 5Z")}`)}${g("translate(690 500)", `${o("ball", 0, 0, 15)}${l("hair", 3, "M0-14C2-20 6-22 9-23")}`)}`);

/* ---------- Gravity, farther and farther off: a quarter as strong at twice the distance ---------- */
const PR = 74, PX = 430, PULL = k("or-pull", `${SPACE([[PX, 315, 100]])}${g(`translate(${PX} 315)`, `${GROUND(PR)}${[[0, [1.75, 2.6, 3.6, 5, 6.7, 9]], [-32, [1.75, 2.6, 3.6, 5, 6.7]], [32, [1.75, 2.6, 3.6, 5, 6.7]], [-68, [1.75, 2.6, 3.6]], [68, [1.75, 2.6, 3.6]], [-105, [1.75, 2.6, 3.6]], [105, [1.75, 2.6, 3.6]], [-145, [1.75, 3, 5]], [145, [1.75, 3, 5]], [180, [1.75, 3, 5]]].map(([a, ds]) => ds.map((d) => { const n = 150 / (d * d), w = Math.max(1.5, 6.4 / d ** 0.7); return g(`rotate(${a})`, arrow("pull", d * PR + n / 2, 0, 180, Math.max(n, 5.4), w)); }).join("")).join("")}`)}`);
const MR = 0.27 * 74, MOONV = k("or-moon", `${SPACE([[630, 315, 100]])}${g("translate(630 315)", `<circle r="230" fill="none" stroke="${v("way")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${[45, 135, 225, 315].map((a) => g(`rotate(${-a}) translate(230 0) rotate(-90)`, p("way", "M-9-9L11 0L-9 9Z"))).join("")}${GROUND(74)}${k("or-goes", g("rotate(-20) translate(230 0)", `${arrow("pull", -MR - 8, 0, 180, 74, 5.4)}${o("gray", 0, 0, MR)}${p("grayd", "M-14-6C-10-14-2-12-3-5C-6 1-14 1-14-6ZM-8 9C-3 6 3 10-1 15C-6 17-11 13-8 9Z")}`))}`)}`);

/* ---------- The Sun's pull bends a path that would be straight ---------- */
const WR = 205, SUNV = k("or-sun", `${SPACE([[600, 330, 90]])}${g("translate(600 330)", `<circle r="${WR}" fill="none" stroke="${v("way")}" stroke-width="3.4" stroke-dasharray="2 9" stroke-linecap="round"/>${[60, 180, 290].map((a) => g(`rotate(${-a}) translate(${WR} 0) rotate(-90)`, p("way", "M-10-10L12 0L-10 10Z"))).join("")}${SUN(0, 0, 46)}${k("or-tangent", l("go", 4.4, `M${WR} 0V-318`, ' stroke-dasharray="1 11"'))}${k("or-off", g(`translate(${WR} 0)`, `${k("or-tug", arrow("pull", -28, 0, 180, 92, 6.4))}${g("scale(.2)", `<use href="#~e"/>`)}`))}`)}`);

/* ---------- An ellipse, and the Earth's own ---------- */
const OVAL = k("or-oval", `${SPACE([[630, 300, 60]])}<ellipse cx="630" cy="300" rx="250" ry="150" fill="none" stroke="${v("way")}" stroke-width="5"/>${l("way", 3, "M622 292L638 308M638 292L622 308", ' opacity=".8"')}${SUN(830, 300, 24)}`);
const TRUE = k("or-true", `${SPACE([[630, 305, 60]])}<ellipse cx="630" cy="305" rx="210" ry="209.97" fill="none" stroke="${v("go")}" stroke-width="7"/><circle cx="630" cy="305" r="210" fill="none" stroke="${v("line")}" stroke-width="2.4" stroke-dasharray="7 9"/>${SUN(633.5, 305, 20)}${l("ink0", 2, "M630 298V312M623 305H637")}${g("translate(840 305) scale(.13)", `<use href="#~e"/>`)}`);

/* ---------- The comet: half its orbit is 238 long, and the Sun is 0.85 of that from its middle ---------- */
const CA = 238, CE = 0.85, SX = 770, SYC = 305, STEPS = 24;
const spotC = (t) => { const [x, y] = at(CA, CE, t); return [r1(x), r1(-y)]; };
const tail = (q) => { const r = (q * 270) / CA; return (r > 330 ? 0 : r > 220 ? (30 * (330 - r)) / 110 : 30 + (80 * (220 - r)) / 179) * 0.88; };
const COMET = (r, a, s = 1) => { const n = tail(r); return `${n ? g(`rotate(${r1(a)})`, p("seal", `M0-${5 * s}L${r1(n)}-${r1(3 + n * 0.09)}L${r1(n * 0.86)} 0L${r1(n)} ${r1(3 + n * 0.09)}L0 ${5 * s}Z`, ' opacity=".65"')) : ""}${o("ice", 0, 0, 6.4 * s)}`; };
const placeC = (t, s) => { const [x, y] = spotC(t); return g(`translate(${x} ${y})`, COMET(Math.hypot(x, y), Math.atan2(y, x) / D, s)); };
const COMETV = k("or-comet", `${SPACE([[SX, SYC, 60]])}${g(`translate(${SX} ${SYC})`, `<ellipse cx="${-CA * CE}" cy="0" rx="${CA}" ry="${r1(CA * Math.sqrt(1 - CE * CE))}" fill="none" stroke="${v("way")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${SUN(0, 0, 16)}${k("or-one", `${placeC(20 / 24, 1.25)}`)}${k("or-all", list(STEPS, (i) => placeC(i / STEPS, 0.86)))}${k("or-ghost", `${k("or-fly", `${k("or-turn", k("or-grow", p("seal", "M0-6L110-13L95 0L110 13L0 6Z", ' opacity=".7"')))}${o("ice", 0, 0, 8)}`)}`)}`)}`);

/* ---------- Three planets on one scale, each at its own pace; their speeds; their years ---------- */
const THREE = [["me", 60, 6, 205, 374, 47], ["e", 155, 11, 305, 90, 30], ["mar", 236, 8, 40, 48, 24]];
const PLANETS = k("or-planets", `${SPACE([[630, 315, 250]])}${g("translate(630 315)", `${THREE.map(([, r]) => `<circle r="${r}" fill="none" stroke="${v("way")}" stroke-width="2" opacity=".6"/>`).join("")}${SUN(0, 0, 19)}${THREE.map(([n, r, w, a]) => k(`or-pace or-w${n}`, g(`rotate(${-a}) translate(${r} 0)`, `${arrow("go", 0, 0, -90, { me: 74, e: 47, mar: 38 }[n], 4.6)}${n === "e" ? g("scale(.11)", '<use href="#~e"/>') : o(n, 0, 0, w)}`))).join("")}`)}`);
const BARS = k("or-bars", `${rect("board", -1500, -900, 4200, 2600)}${[["me", 47, 150], ["e", 30, 280], ["ne", 5.4, 410]].map(([n, s, y]) => `${n === "e" ? g(`translate(384 ${y}) scale(.3)`, '<use href="#~e"/>') : o(n, 384, y, 30)}${rect("go", 440, y - 17, s * 9.9 - 24, 34, 4)}${p("go", `M${r1(414 + s * 9.9)} ${y - 27}L${r1(440 + s * 9.9)} ${y}L${r1(414 + s * 9.9)} ${y + 27}Z`)}`).join("")}`);
const YEARS = k("or-years", `${SPACE([[460, 315, 100]])}${g("translate(460 315)", `<circle r="86" fill="none" stroke="${v("way")}" stroke-width="3"/>${SUN(0, 0, 30)}${k("or-quick", g("rotate(-130) translate(86 0)", o("me", 0, 0, 11)))}${g("rotate(40) translate(86 0) rotate(-90)", p("way", "M-9-9L11 0L-9 9Z"))}<path fill="none" stroke="${v("way")}" stroke-width="3" d="M${r1(400 * Math.cos(50 * D))} ${r1(400 * Math.sin(50 * D))}A400 400 0 0 0 ${r1(400 * Math.cos(50 * D))} ${r1(-400 * Math.sin(50 * D))}"/>${g("rotate(-12) translate(400 0)", o("ne", 0, 0, 25))}${g("rotate(24) translate(400 0) rotate(-90)", p("way", "M-10-10L12 0L-10 10Z"))}`)}`);

/* ---------- Evening on the mountaintop ---------- */
const DUSK = k("or-dusk", `${rect("d1", -1500, -900, 4200, 2600)}${stars(40, [[470, 150, 60]], 330)}${p("d2", "M-1500 470C-300 372 200 352 630 352S1560 372 2760 470V1700H-1500Z", ' opacity=".7"')}${p("d3", "M-1500 520C-300 412 200 392 630 392S1560 412 2760 520V1700H-1500Z", ' opacity=".7"')}${p("sea", "M-1500 580C-300 452 200 430 630 430S1560 452 2760 580V1700H-1500Z")}${p("night", "M-1500 580C-300 452 200 430 630 430S1560 452 2760 580V1700H-1500Z", ' opacity=".5"')}${l("cloud", 9, "M100 520C140 508 170 526 210 516M960 500C1000 488 1040 506 1090 494M330 474C360 466 380 478 410 470", ' opacity=".35"')}
${p("rockd", "M742 540L786 372L806 214L838 184L872 190L892 318L934 470L990 700H760Z")}${p("rock", "M742 540L786 372L806 214L838 184L846 330L826 520L840 700H760Z")}${p("snow", "M797 286L806 214L838 184L872 190L886 280L868 262L852 288L834 256L816 284Z")}${p("rockd", "M420 700L470 566L500 512H770L800 560L870 700Z")}${p("rock", "M420 700L470 566L500 512H720L730 566L700 700Z")}${p("snow", "M492 526L500 512H770L788 540L750 530L726 552L690 528L650 548L612 526L566 550L530 528Z")}${g("translate(578 516) scale(1.5)", GOAT)}${g("translate(704 518) scale(1.5)", MARMOT)}
${l("way", 3.4, "M160 330C300 210 450 150 640 142S960 190 1120 300", ' stroke-dasharray="2 10" opacity=".8"')}${k("or-over", `${o("ball", 470, 163, 14)}${o("balll", 466, 159, 5)}`)}`);

export const svg = `<svg class="or-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~w"><circle r="100"/></clipPath><clipPath id="~lb"><circle cx="630" cy="${SY}" r="${BIG}"/></clipPath><clipPath id="~pt"><circle cx="630" cy="220" r="54"/></clipPath><g id="~e">${GROUND(100)}</g></defs>
${EARTH}${STATION}${INSIDE}${PULL}${MOONV}${SUNV}${OVAL}${TRUE}${COMETV}${PLANETS}${BARS}${YEARS}${DUSK}
${k("or-says", `${k("or-s1", T(630, 612, 24, "Not to scale"))}${k("or-s2", T(630, 540, 25, "Flattened far too much"))}${k("or-s3", T(630, 614, 24, "Sizes not to scale"))}`)}
${k("or-names", `${k("or-nbars", `${T(440, 118, 23, "Mercury: 47 kilometers in 1 second", "ink", "start")}${T(440, 248, 23, "Earth: 30", "ink", "start")}${T(440, 378, 23, "Neptune: 5", "ink", "start")}`)}${k("or-nyears", `${T(460, 446, 25, "Mercury: 88 days")}${T(700, 170, 25, "Neptune: 165 years")}`)}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".or-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", VIEWS = ["earth", "station", "inside", "pull", "moon", "sun", "oval", "true", "comet", "planets", "bars", "years", "dusk"];
/* How far around the round ball has come at each step, and where it came from. */
const TURN = { e: [0, 62], f: [62, 150], g: [150, 350], i: [0, 232], j: [232, 592] };
const slide = (name, pts, [ex, ey]) => `@keyframes ${name}{${pts.map(([x, y], i) => `${r1((100 * i) / (pts.length - 1))}%{transform:translate(${r1(x - ex)}px,${r1(y - ey)}px)}`).join("")}}`;
const flown = SLOW.map(([, q], i) => { const pts = q.pts(8); return slide(`or-k${i}`, pts, pts[8]); }).join("") + (() => { const pts = FAST.pts(16, FAST.fall / 2); return slide("or-k6", pts, pts[16]); })();
/* Equal times, and finer ones where the comet rounds the Sun, a sixth of the way through. */
const trip = [...Array.from({ length: 49 }, (_, i) => i / 48), ...Array.from({ length: 23 }, (_, i) => 1 / 6 + (i - 11) / 400)].filter((t, i, all) => all.findIndex((q) => Math.abs(q - t) < 1e-6) === i).sort((a, b2) => a - b2).map((t) => { const [x, y] = spotC(t + 20 / 24); return { t, x, y, r: Math.hypot(x, y), a: Math.atan2(y, x) / D }; });
for (let i = 1; i < trip.length; i++) while (trip[i].a > trip[i - 1].a + 1) trip[i].a -= 360;
const frames = (name, f) => `@keyframes ${name}{${trip.map((q) => `${Math.round(q.t * 10000) / 100}%{transform:${f(q)}}`).join("")}}`;
export const css = `${S}{${vars(LIGHT)};--or-ink0:#1B1A2A;--or-white:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${VIEWS.map((n) => `.or-${n}`).join()},.or-straight,.or-pb,.or-pc,.or-pd,.or-circle,.or-far,.or-round,.or-force,.or-along,.or-tangent,.or-all,.or-ghost,.or-s1,.or-s2,.or-s3,.or-nbars,.or-nyears){opacity:0}
${VIEWS.map((n) => on("view", [n], `.or-${n}`, SHOW)).join("")}${on("view", ["station", "moon", "sun", "years"], ".or-s1", SHOW)}${on("view", ["oval"], ".or-s2", SHOW)}${on("view", ["true", "comet", "planets"], ".or-s3", SHOW)}${on("view", ["bars"], ".or-nbars", SHOW)}${on("view", ["years"], ".or-nyears", SHOW)}
${on("ball", ["b"], ".or-straight", SHOW)}${on("ball", ["b", "c", "d"], ".or-pb", SHOW)}${on("ball", ["c", "d"], ".or-pc", SHOW)}${on("ball", ["d"], ".or-pd", SHOW)}${on("ball", ["e", "f", "g", "h", "i", "j"], ".or-circle", SHOW)}${on("ball", ["e", "f", "g", "i", "j"], ".or-round", SHOW)}${on("ball", ["h"], ".or-far", SHOW)}${on("ball", ["f", "i", "j"], ".or-force", SHOW)}${on("ball", ["j"], ".or-along", SHOW)}
${on("ball", ["a"], ".or-hoof", "transform:translate(-20px,11px);transition:transform .3s linear")}${on("ball", ["b", "c", "d", "e", "f", "g", "h", "i", "j"], ".or-hoof", HIDE)}${on("ball", ["g", "h", "i", "j"], ".or-goat", "transform:translate(16px,5px);transition:transform .5s")}${on("ball", ["g", "h", "i", "j"], ".or-marmot", "transform:translate(22px,14px);transition:transform .5s")}
${Object.entries(TURN).map(([n, [a, z]]) => `${on("ball", [n], ".or-round", `transform:rotate(-${z}deg)`)}${S}.is-live${sel("ball", n)} .or-round{animation:or-r${n} ${r1(((z - a) / 360) * ROUND)}s linear 1}`).join("")}
${SLOW.map(([s, q], i) => `${S}.is-live${sel("ball", s)} .or-b${i}{animation:or-k${i} ${r1(q.fall * ROUND)}s linear 1}`).join("")}${S}.is-live${sel("ball", "h")} .or-b6{animation:or-k6 ${r1((FAST.fall / 2) * ROUND)}s linear 1}
${S}.is-live${sel("view", "moon")} .or-goes{animation:or-turnl 9s linear 1}${on("let", [1], ".or-tug", HIDE)}${on("let", [1], ".or-tangent", SHOW)}${on("let", [1], ".or-off", "transform:translate(0,-190px);transition:transform 2s linear .1s")}${S}.is-live${sel("let", 0)}${sel("view", "sun")} .or-off{animation:or-quarter 3s linear 1}
${on("times", [1], ".or-all", SHOW)}${on("times", [1], ".or-one", HIDE)}${S}.is-live${sel("view", "comet")}${sel("times", 0)} .or-ghost{animation:or-there 12s linear 1}${S}.is-live${sel("view", "comet")}${sel("times", 0)} .or-one{animation:or-gone 12s linear 1}${["fly", "turn", "grow"].map((n) => `${S}.is-live${sel("view", "comet")}${sel("times", 0)} .or-${n}{animation:or-${n} 12s linear 1}`).join("")}
${THREE.map(([n, , , , a]) => `${S} .or-w${n}{--or-a:${a}deg}`).join("")}${S}.is-live${sel("view", "planets")} .or-pace{animation:or-pace 9s linear 1}${S}.is-live${sel("view", "years")} .or-quick{animation:or-turnl 6s linear 1}${S}.is-live${sel("view", "inside")} .or-drift{animation:or-sway 8s linear 1}${S}.is-live${sel("view", "inside")} .or-drift2{animation:or-sway2 8s linear 1}${S}.is-live${sel("view", "dusk")} .or-over{animation:or-over 4s linear 1}
${Object.entries(TURN).map(([n, [a, z]]) => `@keyframes or-r${n}{0%{transform:rotate(-${a}deg)}100%{transform:rotate(-${z}deg)}}`).join("")}${flown}
@keyframes or-turnl{0%{transform:rotate(360deg)}}@keyframes or-quarter{0%{transform:rotate(80deg)}}@keyframes or-pace{0%{transform:rotate(var(--or-a))}}@keyframes or-there{0%{opacity:1}99%{opacity:1}100%{opacity:0}}@keyframes or-gone{0%{opacity:0}99%{opacity:0}100%{opacity:1}}@keyframes or-sway{0%{transform:translate(-22px,26px)}}@keyframes or-sway2{0%{transform:translate(20px,-24px)}}@keyframes or-over{0%{transform:translate(400px,24px)}40%{transform:translate(180px,-20px)}}
${frames("or-fly", (q) => `translate(${q.x}px,${q.y}px)`)}${frames("or-turn", (q) => `rotate(${r1(q.a)}deg)`)}${frames("or-grow", (q) => `scale(${Math.round(tail(q.r) / 1.1) / 100})`)}
${S}[data-box="narrow"] text{font-weight:800}${S}${sel("box", "cover")} .or-says{opacity:0}${S}${sel("names", "off")} .or-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "earth", ball: 0, let: 0, times: 0 };
export const story = {
  id: "orbits", title: "Orbits", after: "", ages: "Age 11 and up", grain: "line",
  about: "A goat throws balls from a very high mountain, each faster than the last, until one never comes down.",
  start: { set: { ...START }, look: "A small round Earth with one very high mountain on it, far above the clouds. A goat stands on the top with a ball under one hoof, and a marmot sits beside her." },
  pages: [
    { lines: ["When a ball is thrown level, gravity bends its path down to the ground."], beats: [
      b(0, 5, { ball: "a" }, "This mountain is make-believe. It is so high that there is no air at its top. The goat throws a ball level, to the left.", "", "pop"),
      b(0, 13, { ball: "b" }, "With no gravity it would go straight on, along the dotted line. The Earth's pull bends its path, and it lands not far away.", "", "low")] },
    { lines: ["Thrown faster, it goes farther around the Earth before it lands."], beats: [
      b(0, 1, { ball: "c" }, "She throws two more balls, each faster than the last. They fall just as the first one did, but they go farther while they fall.", "", "pop"),
      b(0, 10, { ball: "d" }, "The marmot marks where each ball comes down. This last one has gone a quarter of the way around the Earth.", "", "low")] },
    { lines: ["At the right speed, the round Earth curves away as fast as the ball falls."], beats: [
      b(0, 3, { ball: "e" }, "At the top of this mountain the right speed is about 7 kilometers in 1 second.", "", "turn"),
      b(0, 14, { ball: "f" }, "The ball falls toward the Earth all the time. But the ground curves away under it by just as much, so the ball comes no nearer.")] },
    { lines: ["The ball goes on falling but never lands: it is in orbit."], beats: [
      b(0, 7, { ball: "g" }, "It has come all the way around. The goat steps aside, for the ball passes the mountaintop again.", "", "bright"),
      b(0, 11, { ball: "h" }, "A ball thrown a little faster still goes farther out on the other side. Its path is a flattened circle, and it too comes back to the mountaintop.", "", "pop")] },
    { lines: ["High above the air, a satellite needs no push to keep going."], beats: [
      b(0, 4, { ball: "i" }, "A satellite is anything that goes around a larger body in space, as this ball does now. Only one force acts on it, the Earth's pull, which always points to the middle of the Earth.", "", "turn"),
      b(0, 11, { ball: "j" }, "The pull turns the ball and does not drive it along. Almost nothing slows it down, so it keeps its speed. Real satellites go around with their engines off nearly all the time.")] },
    { lines: ["People in a space station float because they and the station are in free fall."], beats: [
      b(0, 4, { view: "station" }, "This is the International Space Station, about 400 kilometers up. The Earth's gravity is still about 90 percent as strong there as on the ground.", "", "turn"),
      b(0, 14, { view: "inside" }, "In free fall nothing but gravity acts on a thing. The people and the station fall around the Earth together, so nobody is pressed to the floor.", "", "pop")] },
    { lines: ["Gravity reaches far into space, and it holds the Moon in its orbit."], beats: [
      b(0, 4, { view: "pull" }, "There is gravity everywhere in space. It grows weaker with distance, but there is no place where it stops.", "", "turn"),
      b(0, 12, { view: "moon" }, "The Moon falls around the Earth, just as the ball does. The picture is not to scale: the Moon is 60 times as far from the Earth's middle as the ground is.", "", "pop")] },
    { lines: ["The Sun's gravity bends the path of every planet, which would otherwise go straight on."], beats: [
      b(0, 8, { view: "sun" }, "The Sun pulls each planet toward itself, and the pull bends the planet's path into an orbit. Nothing pushes the planet outward.", "", "turn"),
      b(0, 14, { let: 1 }, "If the pull stopped, the planet would not fly straight away from the Sun. It would go on along this line, the way it was going at that moment.", "", "low")] },
    { lines: ["A planet's orbit is an ellipse, but it is very nearly a circle."], beats: [
      b(0, 5, { view: "oval" }, "An ellipse is a flattened circle. The Sun is not in the middle of it, but to one side. The flatter the ellipse, the farther to the side the Sun is.", "", "turn"),
      b(0, 12, { view: "true" }, "This is the Earth's orbit in its true shape, with a true circle over it. No eye can tell one from the other. The small gap between the Sun and the middle can just be seen.", "", "bright")] },
    { lines: ["A comet's orbit is a long ellipse, and the comet goes fastest near the Sun."], beats: [
      b(0, 6, { view: "comet" }, "A comet is a small lump of ice, dust, and rock. This orbit has the true shape of comet Encke's, and one trip takes 3.3 years. The Sun is near one end.", "", "turn"),
      b(0, 14, { times: 1 }, "Here is the comet at equal times. Near the Sun it goes 12 times as fast as at the far end. Its tail grows near the Sun, and always points away from it.", "", "pop")] },
    { lines: ["The nearer a planet is to the Sun, the faster it goes."], beats: [
      b(0, 7, { view: "planets" }, "Here are Mercury, the Earth, and Mars, with arrows for their speeds. The Sun's pull is stronger near the Sun, and there a planet must go fast to stay in its orbit.", "", "turn"),
      b(0, 11, { view: "bars" }, "In 1 second Mercury goes 47 kilometers, the Earth 30, and Neptune about 5. The near ones also have less far to go.", "", "bright")] },
    { lines: ["Mercury's year is 88 days long, and Neptune's is 165 of our years."], beats: [
      b(0, 5, { view: "years" }, "A planet's year is the time that it takes to go around the Sun once. Mercury goes around more than 4 times in one of our years. Neptune was found in 1846, and has gone around only once since then.", "", "turn"),
      b(0, 12, { view: "dusk" }, "The goat's ball comes by once more. It goes around the Earth in about 2 hours, with nothing to push it, and it falls all the way.", "Evening on the mountain, with stars above. The goat and the marmot are side by side on a ledge just below the top, and the ball passes over their heads on its way around the Earth.", "bright")] },
  ],
  cover: { ...START, ball: "g" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
