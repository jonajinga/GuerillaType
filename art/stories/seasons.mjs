/* Day, night, and seasons: the first unit of Astronomy (plans/stories-and-courses.md).

   A red squirrel lives at 43 degrees north and a wombat at 42 degrees south, on one meridian, and they
   write to each other. Seen from the side, the axis leans to the right by 23.4 degrees in every picture,
   and only the Sun changes sides: on the right in June, on the left in December. The line between day and
   night is always upright, at right angles to the light. The surface moves from left to right.

   The state, on the root:
     data-view    letters, globe, orbit, home, pair, beams, equinox
     data-sun     none, left, right      which side the light comes from
     data-turn    a, m, n, r     the flags at the left edge, near the middle, in the dark, at the right edge
     data-axis    0, 1
     data-tilt    1, 0       0 is the Earth as it is not, with its axis upright
     data-mark    0, 1       the angle of the tilt
     data-half    0, 1       the equator
     data-word    0, 1       day and night by name
     data-year    1, 2       one Earth on the orbit; four, with their months
     data-home    north, summer, south     the squirrel's December and June, and the wombat's June
     data-pics    0, n, b    the squirrel's round picture; both
     data-sea     dec, jun, sep      what month the round pictures show
     data-end     0, 1       the last picture, with the Earth between the letters
     data-names   off        the check takes the names away

   Nobody looks at the Sun, and every picture with the Sun and the Earth says that it is not to scale. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180, TILT = 23.4;
const v = (n) => `var(--se-${n})`;
const LIGHT = { space: "#1F2850", spacel: "#2B3766", star: "#FFFFFF", sun: "#FFD54F", sunl: "#FFE99A", ray: "#FFE28A", sea: "#4C9BD6", seal: "#6FB3E3", land: "#77B960", landd: "#5A9B49", ice: "#F4F8FC", night: "#0B1030", line: "#FFFFFF", eq: "#FFB454", moonw: "#C9D2EA",
  sky: "#A9DAF2", skyl: "#DDF1F8", skyw: "#C4D7E6", skywl: "#E9F0F5", hill: "#9CC97C", hilld: "#7DB062", snow: "#FFFFFF", snowg: "#E9F1F8", cast: "#4E76AC", snowd: "#D5E1EC", grass: "#86BF68", grassd: "#69A34F", dry: "#D9C274", dryd: "#BFA558",
  bark: "#8B6246", barkd: "#6C4A33", barkl: "#A67C5D", leaf: "#5FA84E", leafd: "#478A3A", leafl: "#86C56F", fall: "#E48C3A", falld: "#C46E26", falll: "#F3B25D", gum: "#8FB08A", gumd: "#6E916B", gumb: "#D8CDBB", gumbd: "#B9AC97", door: "#C9503F", doord: "#9C392C", win: "#FFE7A0",
  sq: "#C9592F", sqd: "#9F4220", sql: "#E37E4D", cream: "#FFF1DC", wo: "#94806F", wod: "#74624F", wol: "#B29E8B", nose: "#4A3A33", earth: "#B98B62", earthd: "#94693F", hole: "#4B382B", paper: "#FFFDF4", paperd: "#D8D2BE", post: "#7C5A40", box: "#3E7FB4", flower: "#E86FA0", warm: "#E8622E", shade: "#24304A", ink: "#25304E", panel: "#E7EEF8", way: "#A85800", low: "#3A4778", beam: "#C98A00", nite: "#3A4778" };
const DARK = { space: "#0F1530", spacel: "#1A2347", star: "#E6ECF8", sun: "#FFD24A", sunl: "#FFE48C", ray: "#F6D777", sea: "#3F86BE", seal: "#5B9CCB", land: "#649F52", landd: "#4B823D", ice: "#DEE6F0", night: "#060919", line: "#F3F6FC", eq: "#F5A948", moonw: "#B6C1DC",
  sky: "#5C94B8", skyl: "#8CB9CF", skyw: "#64809B", skywl: "#90A6BA", hill: "#5E8A56", hilld: "#4A7345", snow: "#DCE4EE", snowg: "#C6D2DF", cast: "#33527E", snowd: "#AEBCCD", grass: "#5B8E4D", grassd: "#46733C", dry: "#A3904F", dryd: "#85743C",
  bark: "#6D4C37", barkd: "#523727", barkl: "#866349", leaf: "#4B8740", leafd: "#386B30", leafl: "#6BA45A", fall: "#C47632", falld: "#9F5922", falll: "#D9994D", gum: "#718F6E", gumd: "#567354", gumb: "#B1A794", gumbd: "#8F8572", door: "#B04738", doord: "#833025", win: "#FFE08E",
  sq: "#BC542D", sqd: "#8F3B1D", sql: "#D47347", cream: "#EFE0CA", wo: "#857262", wod: "#655544", wol: "#A18E7C", nose: "#352923", earth: "#8C6848", earthd: "#6C4C2E", hole: "#2C2019", paper: "#F1EDDF", paperd: "#B9B39F", post: "#5D4330", box: "#3C74A2", flower: "#D2648F", warm: "#E0602F", shade: "#101728", ink: "#EEF2FA", panel: "#222C50", way: "#FFD24A", low: "#F3F6FC", beam: "#F6D777", nite: "#141B3C" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--se-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const use = (id, t) => `<use href="#~${id}" transform="${t}"/>`;
const arrow = (c, x, y, a, n, w = 5) => g(`translate(${r1(x)} ${r1(y)}) rotate(${a})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.6)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.6)} ${r1(w * 1.7)}Z`)}`);

/* ---------- The squirrel at home, and the wombat; the ground is at 0 ---------- */
const LETTER = (x, y, a = 0) => g(`translate(${x} ${y}) rotate(${a})`, `${rect("paperd", -19, -14, 40, 30, 2)}${rect("paper", -20, -15, 40, 29, 2)}${l("paperd", 2.4, "M-13-7H12M-13-1H12M-13 5H4")}`);
const SQUIRREL = `${p("sqd", "M20-6C66 2 88-34 74-70C68-98 40-112 22-96C40-94 50-80 44-62C38-44 24-40 18-26Z")}${p("sql", "M36-14C64-18 74-46 64-70C60-84 50-94 40-96C54-84 58-68 52-52C47-38 38-30 36-14Z")}${el("sqd", -14, -3, 17, 7)}${el("sqd", 14, -3, 17, 7)}${p("sqd", "M-27-10C-34-44-22-70 0-70S34-44 27-10C16 0-16 0-27-10Z")}${p("sq", "M-27-10C-33-43-21-68-3-69C16-67 24-42 17-9C5-1-16-1-27-10Z")}${p("cream", "M-14-10C-20-36-12-56 0-58C12-56 18-36 12-10C6-4-8-4-14-10Z")}${p("sqd", "M-26-94L-28-124L-9-104ZM26-94L28-124L9-104Z")}${l("sqd", 3, "M-28-124L-31-132M-27-124L-26-133M28-124L31-132M27-124L26-133")}${p("sqd", "M-32-88C-30-116 30-116 32-88C30-70 14-60 0-60S-30-70-32-88Z")}${p("sq", "M-32-88C-30-114 20-115 24-89C22-70 8-61-4-60C-18-62-30-72-32-88Z")}${el("cream", 0, -73, 15, 11)}${o("ink0", -13, -89, 4.6)}${o("ink0", 13, -89, 4.6)}${o("white", -11.6, -90.6, 1.6)}${o("white", 14.4, -90.6, 1.6)}${el("nose", 0, -79, 4.4, 3.2)}${l("nose", 2.2, "M-6-71C-3-67 3-67 6-71")}`;
const HOLDS = `${LETTER(0, -36, -3)}${l("sqd", 9, "M-25-50C-32-42-28-36-19-34")}${l("sqd", 9, "M25-50C32-42 28-36 19-34")}`;
/* She lies on her front, her nose to the left, and her letter lies before her. */
const WOMBAT = `${el("wod", 14, -4, 74, 8, ' opacity=".5"')}${p("wod", "M-58-8C-60-34-40-58-6-62C40-68 88-52 92-18C93-4 82 0 66 0H-40C-52 0-57-3-58-8Z")}${p("wo", "M-58-10C-58-34-40-56-6-60C36-65 78-52 82-26C74-10 40-8 10-8H-46C-54-8-57-8-58-10Z")}${el("wod", 60, -4, 21, 7)}${el("wod", -26, -3, 20, 7)}${p("wod", "M-52-58L-56-74C-46-80-38-72-38-62ZM-18-60L-12-76C-22-82-31-74-30-63Z")}${p("wo", "M-78-26C-80-52-60-66-36-66S0-52-4-28C-8-10-24-6-42-6S-74-10-78-26Z")}${p("wol", "M-74-24C-74-36-62-42-48-40C-38-38-34-28-38-20C-44-12-56-8-62-9C-70-12-74-17-74-24Z")}${p("nose", "M-70-32C-66-40-50-40-47-32C-47-26-54-23-59-23S-70-26-70-32Z")}${l("nose", 2.4, "M-66-16C-60-12-54-12-49-16")}${o("white", -61, -46, 6)}${o("white", -32, -46, 6)}${o("ink0", -62.5, -44, 3.8)}${o("ink0", -33.5, -44, 3.8)}`;
const HOUSE = `${p("barkd", "M-34 0C-26-30-28-90-24-128H26C28-90 28-30 38 0Z")}${p("bark", "M-34 0C-26-30-28-90-24-128H14C16-90 14-30 18 0Z")}${l("barkl", 4, "M-14-20V-50M-10-100V-118")}${p("doord", "M-14 0V-28A14 14 0 0 1 14-28V0Z")}${p("door", "M-14 0V-28A14 14 0 0 1 10-28V0Z")}${o("win", 5, -18, 2.4)}${o("barkd", 0, -74, 13)}${o("win", 0, -74, 10)}${l("barkd", 3, "M0-84V-64M-10-74H10")}`;
const CROWN = (a, b2, c) => `${o(b2, -46, -148, 40)}${o(b2, 46, -148, 40)}${o(b2, 0, -182, 50)}${o(a, -50, -152, 36)}${o(a, 38, -152, 36)}${o(a, -5, -186, 45)}${o(c, -20, -196, 15)}${o(c, -56, -160, 10)}${o(c, 34, -164, 10)}`;
const TWIGS = `${l("barkd", 13, "M-10-122C-20-150-44-160-58-186M12-122C24-150 44-156 60-184M2-124V-206")}${l("barkd", 6, "M-34-154L-66-152M-46-168L-42-198M40-156L72-150M48-168L42-198M2-168L-18-196M2-178L20-204")}${l("snow", 6, "M-28-150C-40-160-50-172-59-187M27-148C42-157 52-168 61-185M-38-155L-65-153M42-157L71-151")}`;
const POST = `${rect("post", -5, -70, 10, 70, 2)}${rect("box", -19, -92, 38, 25, 6)}${rect("paper", -11, -84, 22, 4, 2)}`;
const DRIFT = (x, w) => `${p("snowd", `M${x - w} 6C${x - w * 0.6}-14 ${x + w * 0.5}-16 ${x + w} 6Z`)}${p("snow", `M${x - w} 5C${x - w * 0.6}-16 ${x + w * 0.4}-17 ${x + w * 0.9} 3Z`)}`;
const FLOWERS = (xs) => xs.map(([x, y]) => `${l("grassd", 2.4, `M${x} ${y}v-9`)}${o("flower", x, y - 11, 4)}`).join("");
const BURROW = `${p("earthd", "M-84 0C-78-52-46-78-6-78S68-50 76 0Z")}${p("earth", "M-84 0C-78-50-48-74-12-75C30-74 50-44 54 0Z")}${p("hole", "M-40 0C-40-36-26-50-6-50S28-36 28 0Z")}${l("earthd", 4, "M-62-22l9-5M-52-46l8-6M40-34l-7-6")}`;
const GUM = `${p("gumbd", "M-12 0C-6-50-16-90-2-140L14-142C6-92 14-50 16 0Z")}${p("gumb", "M-12 0C-6-50-16-90-2-140L6-141C-2-92 4-50 4 0Z")}${l("gumb", 8, "M2-96C22-110 34-120 44-140M0-112C-18-122-28-130-36-146")}${o("gumd", -34, -160, 34)}${o("gumd", 44, -160, 36)}${o("gumd", 6, -186, 38)}${o("gum", -38, -164, 29)}${o("gum", 38, -165, 30)}${o("gum", 1, -190, 32)}`;
const NORTH = {
  dec: `${TWIGS}${HOUSE}${p("snow", "M-26-126C-16-136 18-136 28-126C18-122-14-122-26-126Z")}${DRIFT(-34, 34)}${DRIFT(42, 26)}`,
  jun: `${CROWN("leaf", "leafd", "leafl")}${HOUSE}${FLOWERS([[-52, 6], [52, 10]])}`,
  sep: `${CROWN("fall", "falld", "falll")}${HOUSE}${[[-58, 8], [-44, 14], [50, 12], [34, 18], [72, 6]].map(([x, y]) => el("fall", x, y, 6, 3)).join("")}`,
};
const SOUTH = {
  dec: `${g("translate(-50 0)", BURROW)}${g("translate(62 0)", GUM)}${el("shade", 44, 20, 92, 15, ' opacity=".28"')}`,
  jun: `${g("translate(62 0)", GUM)}${g("translate(-50 0)", BURROW)}${p("snow", "M-130-20C-118-54-92-76-56-78C-24-76 2-54 12-22C0-34-10-26-20-44C-36-60-74-60-92-40C-104-24-116-34-130-20Z")}${DRIFT(66, 30)}${DRIFT(-128, 20)}`,
  sep: `${g("translate(-50 0)", BURROW)}${g("translate(62 0)", GUM)}${FLOWERS([[-122, 12], [-96, 20], [4, 10], [98, 8], [112, 18]])}`,
};
const ROUND = {
  n: { dec: ["skyw", "skywl", "snowd", "snow"], jun: ["sky", "skyl", "hilld", "grass"], sep: ["sky", "skyl", "hill", "dry"] },
  s: { dec: ["sky", "skyl", "dryd", "dry"], jun: ["skyw", "skywl", "snowd", "snow"], sep: ["sky", "skyl", "hilld", "grass"] },
};
/* A round picture, 150 from its middle to its edge. */
const PIC = (w, m) => { const [a, b2, c, d] = ROUND[w][m]; return `<g id="~${w}${m}"><g clip-path="url(#~rd)">${rect(a, -150, -150, 300, 300)}${p(b2, "M-150-20H150V80H-150Z", ' opacity=".8"')}${p(c, "M-150 46C-90 14-30 40 30 26S120 24 150 44V150H-150Z")}${p(d, "M-150 74C-60 62 60 66 150 74V150H-150Z")}${w === "n" ? `${g("translate(-52 82) scale(.98)", NORTH[m])}${g("translate(66 112) scale(.92)", SQUIRREL + HOLDS)}` : `${g("translate(8 78) scale(.94)", SOUTH[m])}${g("translate(24 114) scale(.86)", `${WOMBAT}${LETTER(-98, -6, -8)}`)}`}</g><circle r="150" fill="none" stroke="${v("line")}" stroke-width="7"/></g>`; };
/* January, from inside: his window, with the snow beyond it. */
const INSIDE = `<g id="~in"><g clip-path="url(#~rd)">${rect("bark", -150, -150, 300, 300)}${list(7, (i) => l("barkd", 3, `M${-132 + i * 44}-150V150`, ' opacity=".6"'))}${rect("barkd", -112, -112, 136, 136, 10)}${rect("skyw", -102, -102, 116, 116, 4)}${p("snow", "M-102-22C-60-38-20-30 14-20V14H-102Z")}${l("barkd", 7, "M-76-26V-66M-76-50L-92-68M-76-44L-60-64")}${[[-40, -80], [-14, -58], [-56, -56], [-26, -34], [2, -82], [-90, -84]].map(([x, y]) => o("snow", x, y, 4)).join("")}${l("barkl", 8, "M-44-102V14M-102-44H14")}${rect("barkl", -120, 14, 152, 12, 4)}${p("barkd", "M-150 98H150V150H-150Z")}${g("translate(62 116) scale(1.12)", SQUIRREL + HOLDS)}</g><circle r="150" fill="none" stroke="${v("line")}" stroke-width="7"/></g>`;

/* ---------- Space, and the globe from the side ---------- */
const SPACE = `${rect("space", -1500, -900, 4200, 2600)}${list(46, (i) => { const x = -60 + ((i * 263) % 1380), y = 12 + ((i * 149) % 606); return y > 575 && x > 530 && x < 730 ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); })}`;
const R = 150, LAT = { n: 43 * D, s: -42 * D }, FX = -104;
const Yn = -Math.sin(LAT.n) * R, Ys = -Math.sin(LAT.s) * R;
const FLAG = (c, x, y, s = 1) => g(`translate(${r1(x)} ${r1(y)}) scale(${s})`, `${l("line", 5, "M0 0V-38")}${p(c, "M2-39L31-29L2-18Z")}<circle r="5.5" fill="${v("line")}"/>`);
/* The land, laid flat, with the two homes at 0: east is to the right. The other side of the world comes in from the left. */
const LANDS = `${p("land", `M-176-128C-140-146-60-146-20-132C-2-124-10-112-20-106C-30-98-22-84-34-76C-50-70-44-52-60-44C-70-34-76-18-84-22C-92-34-100-52-116-50C-120-40-126-28-134-34C-138-52-156-60-176-66Z`)}${p("land", `M-6 ${r1(Yn + 10)}C-12 ${r1(Yn - 6)} 4 ${r1(Yn - 14)} 12 ${r1(Yn - 4)}C12 ${r1(Yn + 8)} 0 ${r1(Yn + 14)}-2 ${r1(Yn + 26)}C-12 ${r1(Yn + 36)}-18 ${r1(Yn + 30)}-10 ${r1(Yn + 20)}Z`)}${p("land", "M-70 44C-60 28-40 30-32 26C-28 36-18 40-14 26C-4 36 10 50 10 64C8 82-6 88-20 84C-36 78-50 84-66 80C-76 68-78 54-70 44Z")}${p("land", `M-9 ${r1(Ys - 6)}C0 ${r1(Ys - 10)} 9 ${r1(Ys - 7)} 7 ${r1(Ys + 3)}C2 ${r1(Ys + 11)}-7 ${r1(Ys + 7)}-9 ${r1(Ys - 6)}Z`)}${p("landd", "M-66-14C-54-20-46-10-52 0C-62 2-70-6-66-14ZM-40 6C-28 2-14 6-8 14C-20 20-36 16-40 6Z")}${p("land", "M150-128C186-146 250-142 262-118C250-100 246-84 226-76C214-66 214-50 202-46C188-58 176-76 162-86C150-98 142-112 150-128Z")}`;
const ICE = `${p("ice", `M-46-146C-20-126 20-126 46-146V-170H-46Z`)}${p("ice", `M-52 142C-20 124 20 124 52 142V170H-52Z`)}`;
const half = (side, r = R, x = 0, y = 0) => `<path fill="${v("night")}" fill-opacity=".72" d="M${x} ${y - r}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x} ${y + r}Z"/>`;
const chord = (y) => { const w = Math.sqrt(R * R - y * y); return `M${r1(-w)} ${r1(y)}H${r1(w)}`; };
const SUN = (x, y, r) => `${o("sun", x, y, r * 1.35, ' opacity=".28"')}${o("sun", x, y, r)}${o("sunl", x - r * 0.2, y - r * 0.2, r * 0.6)}`;
const RAYS = (x, a) => list(5, (i) => arrow("ray", x, 215 + i * 50, a, 46, 4.4));
const GLOBE = k("se-globe", `${SPACE}${k("se-left", `${SUN(362, 315, 36)}${RAYS(418, 0)}`)}${k("se-right", `${SUN(898, 315, 36)}${RAYS(842, 180)}`)}
${g("translate(630 315)", `${o("sea", 0, 0, R)}${k("se-tip", `<g clip-path="url(#~gl)">${o("seal", -30, -30, 100, ' opacity=".35"')}${k("se-surf", LANDS)}${ICE}</g>`)}${k("se-left", half(1))}${k("se-right", half(-1))}
${k("se-tip", `${k("se-halfl", l("eq", 5, chord(0)))}${k("se-axisl", `${l("line", 5, `M0-${R}V-${R + 40}M0 ${R}V${R + 40}`)}${l("line", 4, `M0-${R}V${R}`, ' stroke-dasharray="1 11"')}`)}${k("se-surf", `${FLAG("flagn", 0, Yn)}${FLAG("flags", 0, Ys)}`)}`)}
${k("se-angle", `${l("sunl", 4, `M0 ${R + 36}V-${R + 48}`, ' stroke-dasharray="2 11"')}${l("sunl", 5, `M0-${R + 26}A${R + 26} ${R + 26} 0 0 1 ${r1((R + 26) * Math.sin(TILT * D))} ${r1(-(R + 26) * Math.cos(TILT * D))}`)}`)}`)}`);

/* ---------- The orbit from above its north side ---------- */
const OR = 212, ABOVE = (a, r, pole) => { const x = OR * Math.cos(a * D), y = -OR * Math.sin(a * D); return g(`translate(${r1(x)} ${r1(y)})`, `${o("sea", 0, 0, r)}${k("se-day", p("land", "M-20-14C-8-26 12-22 16-10C8-2 12 8 0 12C-14 12-26 0-20-14Z"))}${g(`rotate(${-a})`, `<path fill="${v("night")}" fill-opacity=".74" d="M0-${r}A${r} ${r} 0 0 1 0 ${r}Z"/>`)}${pole ? `${o("line", r * 0.397, 0, 4.6)}` : ""}<circle r="${r}" fill="none" stroke="${v("line")}" stroke-width="2.4" stroke-opacity=".6"/>`); };
const ORBIT = k("se-orbit", `${SPACE}${g("translate(630 315)", `<circle r="${OR}" fill="none" stroke="${v("moonw")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${SUN(0, 0, 50)}${[45, 135, 225, 315].map((a) => g(`rotate(${-a}) translate(${OR} 0) rotate(-90)`, p("moonw", "M-10-10L12 0L-10 10Z"))).join("")}${k("se-one", k("se-go", ABOVE(0, 38, false)))}${k("se-four", [0, 90, 180, 270].map((a) => ABOVE(a, 38, true)).join(""))}`)}`);

/* ---------- June and December, with the Sun between ---------- */
const SMALL = (x, side) => g(`translate(${x} 335)`, `${g(`rotate(${TILT}) scale(.56)`, `${o("sea", 0, 0, R)}<g clip-path="url(#~gl)">${g(`translate(${side > 0 ? FX : -FX} 0)`, LANDS)}${ICE}</g>${l("line", 8, `M0-${R}V-${R + 44}M0 ${R}V${R + 44}`)}${l("sunl", 6, `M0-${R + 60}V-${R + 290}`, ' stroke-dasharray="2 16"')}${p("sunl", `M-14-${R + 290}L0-${R + 318}L14-${R + 290}Z`)}`)}${half(side, R * 0.56)}`);
const PAIR = k("se-pair", `${SPACE}${SUN(630, 335, 46)}${arrow("ray", 566, 335, 180, 34, 4.4)}${arrow("ray", 694, 335, 0, 34, 4.4)}${SMALL(430, -1)}${SMALL(830, 1)}`);

/* ---------- The sky over a home; the noon Sun stands 5.6 units up for each degree ---------- */
const HZ = 432, UP = 5.6, CXH = 720;
const HILLS = (a, b2, c, d) => `${rect(a, -1500, -900, 4200, 1500)}${p(b2, `M-1500 300H2700V${HZ}H-1500Z`, ' opacity=".8"')}${p(c, `M-1500 ${HZ}C-300 ${HZ - 50} 300 ${HZ + 6} 700 ${HZ - 12}S1500 ${HZ - 40} 2700 ${HZ}V700H-1500Z`)}${p(d, "M-1500 470C-200 456 500 474 1200 462S2200 470 2700 466V1700H-1500Z")}`;
const WAY = (deg, rx, c = "way", w = 5) => l(c, w, `M${CXH - rx} ${HZ - 12}A${rx} ${deg * UP} 0 0 1 ${CXH + rx} ${HZ - 12}`, ' stroke-dasharray="1 14"');
const HOURS = (n) => `${rect("ink0", 337, 31, 250, 30, 15, ' opacity=".55"')}${rect("nite", 342, 36, 240, 20, 10)}${rect("sun", 342 + 240 * (24 - n) / 48, 36, 240 * n / 24, 20, 3)}`;
/* A noon shadow falls toward us, and leans away from the point under the Sun. It is as long as the Sun is low, and rounded
   as the thing is that casts it. On snow it is blue. */
const CAST = (deg, h, w, top, lean, c = "cast") => { const n = r1((h / Math.tan(deg * D)) * 0.42), q = r1(n * (1 - top)), W = r1(w * 1.1), m = r1(q + (n - q) * 0.6); return g(`matrix(1 0 ${lean} 1 0 0)`, p(c, `M${-w} 0C${-w} ${-w * 0.12} ${w} ${-w * 0.12} ${w} 0L${W} ${q}C${W} ${m} ${r1(w * 0.6)} ${n} 0 ${n}S${-W} ${m} ${-W} ${q}Z`, c === "cast" ? ' opacity=".42"' : ' opacity=".26"')); };
const STAND = (deg, lean, c) => `${CAST(deg, 92, 5, 0.1, lean, c)}${POST}`;
/* Snow has a blue cast, and lies in low drifts, darker toward the foot, so that the picture has an edge on a white page. */
const SNOWY = `${p("snowg", "M-1500 470C-200 456 500 474 1200 462S2200 470 2700 466V1700H-1500Z")}${p("snow", "M-1500 520C-700 486-300 498 60 512C300 520 420 486 700 498C980 510 1100 484 1400 494S2300 520 2700 500V540C1900 560 1300 520 1000 534C700 548 400 530 100 546C-300 560-900 540-1500 560Z", ' opacity=".75"')}${p("snowd", "M-1500 612C-600 584-200 606 160 598C420 592 560 612 800 604C1060 596 1240 584 1500 598S2300 610 2700 600V1700H-1500Z", ' opacity=".85"')}`;
const HOME = k("se-home", `${k("se-hn", `${HILLS("skyw", "skywl", "snowd", "snowg")}${SNOWY}${WAY(24, 175)}${SUN(CXH, HZ - 12 - 24 * UP, 30)}${g("translate(440 500) scale(1.32)", CAST(24, 206, 30, 0.12, -0.95) + NORTH.dec)}${g("translate(610 536) scale(1.2)", `${CAST(24, 116, 26, 0.45, -0.4)}${SQUIRREL}${HOLDS}`)}${g("translate(840 506) scale(1.1)", STAND(24, 0.45))}`)}
${k("se-hj", `${HILLS("sky", "skyl", "hilld", "grass")}${WAY(24, 175, "low", 4)}${WAY(70, 210)}${SUN(CXH, HZ - 12 - 70 * UP, 30)}${g("translate(440 500) scale(1.32)", CAST(70, 232, 56, 0.8, -0.95, "shade") + NORTH.jun)}${g("translate(610 536) scale(1.2)", `${CAST(70, 116, 27, 0.9, -0.4, "shade")}${SQUIRREL}${HOLDS}`)}${g("translate(840 506) scale(1.1)", STAND(70, 0.45, "shade"))}${HOURS(15)}`)}
${k("se-hs", `${HILLS("skyw", "skywl", "snowd", "snowg")}${SNOWY}${WAY(25, 175)}${SUN(CXH, HZ - 12 - 25 * UP, 30)}${g("translate(500 490) scale(1.24)", g("translate(62 0)", CAST(25, 224, 13, 0.1, -0.55)) + g("translate(-50 0)", CAST(25, 78, 74, 0.9, -1)) + SOUTH.jun)}${g("translate(690 548) scale(1.2)", `${g("translate(8 0)", CAST(25, 58, 72, 0.85, -0.15))}${WOMBAT}${LETTER(-98, -6, -8)}`)}${g("translate(870 506) scale(1.1)", STAND(25, 0.55))}${HOURS(9)}`)}`);

/* ---------- Two equal beams, 100 wide with ten rays: at 70 degrees and at 24 ---------- */
const BEAM = (x, deg, len, ground) => { const a = deg * D, w = 100 / Math.sin(a), ux = Math.cos(a) * len, uy = -Math.sin(a) * len; return `${p("ray", `M${r1(x)} ${ground}H${r1(x + w)}L${r1(x + w + ux)} ${r1(ground + uy)}H${r1(x + ux)}Z`, ' opacity=".35"')}${l("beam", 3.4, list(10, (i) => { const q = x + (w * (i + 0.5)) / 10; return `M${r1(q + ux)} ${r1(ground + uy)}L${r1(q)} ${ground - 3}`; }))}`; };
const PATCH = (x, deg, op) => { const w = 100 / Math.sin(deg * D); return `${rect("warm", x, 440, w, 34, 5, ` opacity="${op}"`)}${l("ink", 4, `M${r1(x)} 496H${r1(x + w)}M${r1(x)} 486V506M${r1(x + w)} 486V506`)}`; };
const BEAMS = k("se-beams", `${rect("panel", -1500, -900, 4200, 2600)}${rect("earthd", -1500, 440, 4200, 1300)}${rect("earth", -1500, 440, 4200, 1200, 0, ' opacity=".5"')}${rect("panel", -1500, 474, 4200, 1300)}${BEAM(380, 70, 520, 440)}${BEAM(640, 24, 800, 440)}${PATCH(380, 70, 0.95)}${PATCH(640, 24, 0.4)}`);

/* ---------- September, from another side: the axis leans away from us ---------- */
const see = (lat, h, r = R) => { const t = TILT * D, c = Math.cos(lat), s = Math.sin(lat); return [r * c * Math.sin(h), -r * (Math.cos(t) * s + Math.sin(t) * c * Math.cos(h)), -Math.sin(t) * s + Math.cos(t) * c * Math.cos(h)]; };
const ring = (lat) => { let d = ""; for (let i = -36; i <= 36; i++) { const [x, y, z] = see(lat, i * 5 * D); if (z >= -0.02) d += `${d ? "L" : "M"}${r1(x)} ${r1(y)}`; } return d; };
const [nx, ny] = see(LAT.n, -80 * D), [sx, sy] = see(LAT.s, -80 * D);
const EVEN = k("se-even", `${SPACE}${SUN(362, 315, 36)}${RAYS(418, 0)}${g("translate(630 315)", `${o("sea", 0, 0, R)}<g clip-path="url(#~gl)">${o("seal", -30, -30, 100, ' opacity=".35"')}${p("land", "M-150-120C-130-150-60-160-40-140C-30-120-60-112-64-98C-76-84-100-88-112-76C-126-66-140-80-150-90ZM-92-20C-76-36-56-26-60-8C-74 6-96 0-92-20ZM-128 60C-112 40-84 42-78 60C-76 80-96 92-112 90C-126 84-132 72-128 60ZM60-90C84-104 116-90 120-70C108-50 100-20 84-14C72-30 54-60 60-90ZM74 6C92-2 112 12 106 34C98 60 84 80 76 74C70 50 62 22 74 6Z")}${p("ice", "M-54 128C-26 108 26 108 54 128V170H-54Z")}${p("ice", "M-40-146C-16-138 16-138 40-146V-170H-40Z")}</g>${half(1)}${l("line", 3, `${ring(LAT.n)}${ring(LAT.s)}`, ' stroke-dasharray="1 8"')}${l("eq", 5, ring(0))}${l("line", 5, `M0-${R}V-${R + 34}M0 ${r1(R * 0.918)}V${R + 34}`)}${o("line", 0, R * 0.918, 5)}${FLAG("flagn", nx, ny)}${FLAG("flags", sx, sy)}`)}`);

/* ---------- The round pictures ---------- */
const at3 = (w, x, y, s) => ["dec", "jun", "sep"].map((m) => k(`se-m${m}`, use(`${w}${m}`, `translate(${x} ${y}) scale(${s})`))).join("");
const PICS = `${k("se-pn", at3("n", 402, 104, 0.52))}${k("se-ps", at3("s", 858, 526, 0.52))}`;
const EARTH = g("translate(630 498)", `${g(`rotate(${TILT}) scale(.62)`, `${o("sea", 0, 0, R)}<g clip-path="url(#~gl)">${g(`translate(${FX} 0)`, LANDS)}${ICE}</g>${l("line", 8, `M0-${R}V-${R + 30}M0 ${R}V${R + 30}`)}`)}${half(1, R * 0.62)}${g(`rotate(${TILT}) scale(.62)`, `${FLAG("flagn", FX, Yn, 1.3)}${FLAG("flags", FX, Ys, 1.3)}`)}`);
const LETTERS = k("se-letters", `${rect("space", -1500, -900, 4200, 2600)}${list(30, (i) => o("star", -60 + ((i * 263) % 1380), 12 + ((i * 149) % 606), 1.4 + (i % 3) * 0.6, ' opacity=".7"'))}${k("se-first", `${use("ndec", "translate(473 315) scale(.98)")}${use("sdec", "translate(787 315) scale(.98)")}`)}${k("se-last", `${use("in", "translate(473 208) scale(.98)")}${use("sdec", "translate(787 208) scale(.98)")}${EARTH}`)}`);

const SCALE = k("se-scale", T(630, 613, 24, "Not to scale", "star"));
export const svg = `<svg class="se-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~rd"><circle r="150"/></clipPath><clipPath id="~gl"><circle r="${R}"/></clipPath>${["n", "s"].map((w) => ["dec", "jun", "sep"].map((m) => PIC(w, m)).join("")).join("")}${INSIDE}</defs>
${LETTERS}${GLOBE}${ORBIT}${PAIR}${HOME}${BEAMS}${EVEN}${PICS}${SCALE}
${k("se-names", `${k("se-words", `${T(588, 318, 28, "day", "ink0")}${T(702, 318, 28, "night", "star")}`)}${k("se-deg", T(700, 112, 28, "23.4°", "sunl", "start"))}${k("se-months", `${T(418, 384, 23, "June", "star")}${T(630, 476, 23, "September", "star")}${T(842, 384, 23, "December", "star")}${T(630, 168, 23, "March", "star")}`)}${k("se-two", `${T(430, 474, 26, "June", "star")}${T(830, 474, 26, "December", "star")}`)}${k("se-h15", T(462, 92, 26, "15 hours", "ink0"))}${k("se-h15", `${T(720, 104, 24, "June", "ink0")}${T(720, 332, 24, "December", "ink0")}`)}${k("se-h9", T(462, 92, 26, "9 hours", "ink0"))}${k("se-pat", `${T(433, 540, 26, "June")}${T(763, 540, 26, "December")}`)}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".se-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1";
const VIEWS = { letters: "letters", globe: "globe", orbit: "orbit", home: "home", pair: "pair", beams: "beams", equinox: "even" };
export const css = `${S}{${vars(LIGHT)};--se-ink0:#1B1A2A;--se-white:#FFFFFF;--se-flagn:#FF7A45;--se-flags:#C58BFF}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:transform 1.2s cubic-bezier(.3,.6,.4,1),opacity .4s}
:is(${Object.values(VIEWS).map((n) => `.se-${n}`).join()},.se-left,.se-right,.se-halfl,.se-axisl,.se-angle,.se-four,.se-hn,.se-hj,.se-hs,.se-pn,.se-ps,.se-mdec,.se-mjun,.se-msep,.se-last,.se-scale,.se-words,.se-deg,.se-months,.se-two,.se-h15,.se-h9,.se-pat){opacity:0}
${Object.entries(VIEWS).map(([n, c]) => on("view", [n], `.se-${c}`, SHOW)).join("")}${on("view", ["orbit", "pair", "equinox"], ".se-scale", SHOW)}${S}${at("view", "globe")}${at("sun", "left", "right")} .se-scale{opacity:1}
${on("sun", ["left"], ".se-left", SHOW)}${on("sun", ["right"], ".se-right", SHOW)}${on("axis", [1], ".se-axisl", SHOW)}${on("half", [1], ".se-halfl", SHOW)}${on("mark", [1], ".se-angle", SHOW)}
${S} .se-tip{transform:rotate(${TILT}deg)}${on("tilt", [0], ".se-tip", "transform:rotate(0deg)")}
${S} .se-surf{transform:translateX(${FX}px)}${on("turn", ["m"], ".se-surf", "transform:translateX(-64px)")}${on("turn", ["n"], ".se-surf", "transform:translateX(86px)")}${on("turn", ["r"], ".se-surf", "transform:translateX(104px)")}
${S}:not([data-view="globe"]) .se-surf{transition:transform 0s .4s}
${on("year", [2], ".se-four", SHOW)}${on("year", [2], ".se-one", HIDE)}${S}.is-live${at("view", "orbit")}${at("year", 1)} .se-go{animation:se-go 7s linear 1}${S}.is-live${at("view", "orbit")}${at("year", 1)} .se-one .se-day{animation:se-day 7s linear 1}
${on("home", ["north"], ".se-hn", SHOW)}${on("home", ["summer"], ".se-hj", SHOW)}${on("home", ["south"], ".se-hs", SHOW)}
${on("pics", ["n", "b"], ".se-pn", SHOW)}${on("pics", ["b"], ".se-ps", SHOW)}${["dec", "jun", "sep"].map((m) => on("sea", [m], `.se-m${m}`, SHOW)).join("")}
${on("end", [1], ".se-last", SHOW)}${on("end", [1], ".se-first", HIDE)}
${on("word", [1], ".se-words", SHOW)}${on("mark", [1], ".se-deg", SHOW)}${S}${at("view", "orbit")}${at("year", 2)} .se-months{opacity:1}${on("view", ["pair"], ".se-two", SHOW)}${on("view", ["beams"], ".se-pat", SHOW)}${S}${at("view", "home")}${at("home", "summer")} .se-h15{opacity:1}${S}${at("view", "home")}${at("home", "south")} .se-h9{opacity:1}
@keyframes se-day{100%{transform:rotate(-3600deg)}}
@keyframes se-go{100%{transform:rotate(-360deg)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("box", "cover")} .se-scale{opacity:0}${S}${at("names", "off")} .se-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "letters", sun: "none", turn: "a", axis: 0, tilt: 1, mark: 0, half: 0, word: 0, year: 1, home: "north", pics: 0, sea: "dec", end: 0 };
export const story = {
  id: "seasons", title: "Day, night, and seasons", after: "", ages: "Age 11 and up", grain: "line",
  about: "A squirrel and a wombat live on two halves of one Earth, and write to each other.",
  start: { set: { ...START }, look: "Two round pictures, side by side. In one, a red squirrel stands in the snow by a small house in a tree. In the other, a wombat rests in the shade by her burrow, and it is summer. Each has a letter from the other." },
  pages: [
    { lines: ["The Earth spins around its axis, an imaginary line from pole to pole."], beats: [
      b(0, 2, { view: "globe", turn: "m" }, "Here is the Earth from space. A flag in the north marks the squirrel's home, and a flag in the south marks the wombat's. Both are carried around as the Earth spins.", "", "turn"),
      b(0, 12, { axis: 1 }, "The axis runs through the middle of the Earth, from the North Pole to the South Pole. It is drawn here, but there is no real pole to see.", "", "pop")] },
    { lines: ["The Sun lights half of the Earth at a time, and the other half is dark."], beats: [
      b(0, 6, { sun: "left" }, "Sunlight comes from the left. The half that faces the Sun has day.", "", "bright"),
      b(0, 15, { word: 1 }, "The half that faces away has night. The Sun has not gone out. It is shining on the other side.", "", "low")] },
    { lines: ["As the Earth spins, most places have a day and a night every 24 hours."], beats: [
      b(0, 8, { word: 0 }, "The two flags are in the light, so it is day at both homes."),
      b(0, 14, { turn: "n" }, "The Earth has turned and carried both flags into the dark. Near the poles, there is a time of year when the Sun does not set, and a time when it does not rise.", "", "low")] },
    { lines: ["The Sun seems to cross the sky, but it is the Earth that turns."], beats: [
      b(0, 6, { view: "home", turn: "a" }, "This is the sky over the squirrel's house. The Sun climbs all morning, is highest at noon, and sinks all afternoon. Never look straight at the Sun: it can hurt your eyes.", "", "turn"),
      b(0, 13, { view: "globe", turn: "m" }, "From space, the Sun stays where it is, and the squirrel's house is carried past it. The Sun does not go around the Earth.", "", "bright")] },
    { lines: ["Once a year, the Earth goes around the Sun on a path called its orbit."], beats: [
      b(0, 8, { view: "orbit", turn: "a" }, "We look down on the orbit from its north side. The Earth goes around the Sun, and it spins as it goes.", "", "turn"),
      b(0, 14, { year: 2 }, "The orbit is very nearly a circle. One trip takes about 365 days. The white dot on each Earth is the North Pole. The picture is not to scale: the Earth is far smaller than the Sun, and much farther away.", "", "pop")] },
    { lines: ["The Earth's axis is tilted, and its north end points the same way all year."], beats: [
      b(0, 4, { view: "globe", mark: 1 }, "A dotted line stands straight up from the orbit. The axis leans 23.4 degrees away from it.", "", "turn"),
      b(0, 14, { view: "pair", mark: 0 }, "Here is the Earth in June, and here it is in December, on the other side of the Sun. The axis has not nodded to and fro. Its north end points toward the North Star, which is very far away.", "", "bright")] },
    { lines: ["In June the Northern Hemisphere leans toward the Sun, and it has summer."], beats: [
      b(0, 4, { view: "globe", half: 1 }, "The equator cuts the Earth into two halves, called hemispheres. The squirrel lives in the northern one, and the wombat in the southern.", "", "turn"),
      b(0, 12, { sun: "right", turn: "r", sea: "jun", pics: "n" }, "The axis points where it did before. The Earth has come to the side of the Sun where the north leans toward it. The squirrel's tree is green.", "", "bright")] },
    { lines: ["There the Sun climbs higher and stays up longer, so the land grows warmer."], beats: [
      b(0, 4, { view: "home", home: "summer", pics: 0 }, "At noon the Sun is high over the squirrel's house, and shadows are short. His day is about 15 hours long.", "", "turn"),
      b(0, 13, { view: "beams" }, "Two equal beams reach the ground. The high one falls on a small patch and warms it well. The low one, as in winter, is spread over a larger patch and warms it less.", "", "pop")] },
    { lines: ["At the same time the Southern Hemisphere leans away, and it has winter."], beats: [
      b(0, 8, { view: "globe" }, "This is the same Earth on the same day in June. The wombat's hemisphere leans away from the Sun.", "", "turn"),
      b(0, 12, { view: "home", home: "south" }, "At noon the wombat's Sun is low, and shadows are long. Her day is about 9 hours long, and there is snow by her burrow.", "", "low")] },
    { lines: ["At an equinox the Sun is over the equator, and day and night are nearly equal."], beats: [
      b(0, 8, { view: "equinox", turn: "a" }, "It is September. We look from another side now, so the axis leans away from us and seems to stand upright. At the equator, the noon Sun is straight overhead.", "", "turn"),
      b(0, 15, { sea: "sep", pics: "b" }, "Neither hemisphere leans toward the Sun, and each has as much light as the other. It is fall for the squirrel and spring for the wombat.", "", "pop")] },
    { lines: ["In December the Northern Hemisphere leans away: it has winter, and the south has summer."], beats: [
      b(0, 9, { view: "globe", sun: "left", sea: "dec", pics: "n" }, "The Earth is on the other side of the Sun now, and its axis still points the same way. The squirrel is in the snow, and his day is about 9 hours long.", "", "turn"),
      b(0, 14, { pics: "b" }, "The wombat's day is about 15 hours long. She rests in the shade by her burrow.", "", "bright")] },
    { lines: ["Tilt, not distance, makes the seasons: the Earth is nearest the Sun in January."], beats: [
      b(0, 5, { tilt: 0, pics: 0 }, "If the axis stood upright, neither hemisphere would ever lean toward the Sun.", "", "low"),
      b(0, 13, { view: "letters", end: 1, tilt: 1 }, "In January the whole Earth is a little nearer the Sun than in July. Yet the north has winter then, and the south has summer.", "January in both round pictures. The squirrel reads a letter by his window, with snow outside. The wombat reads hers in the shade of a tree. Below them is the Earth, with a flag for each of them.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
