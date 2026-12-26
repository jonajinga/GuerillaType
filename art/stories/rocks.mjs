/* Rocks: the first unit of The Earth (plans/the-earth.md).

   An armadillo has three stones. One grain of quartz, the only thing here that is gold, is followed: it grows in
   granite, a stream carries it off, it lies in sandstone, and in gneiss it has grown into a new shape. It is never
   in two stones at once, but for "before" and "after", which are named. No grain on her shelf is gold.

   The crystals are worked out here and not drawn by hand. Points are strewn, and each point has the ground that is
   nearer to it than to any other, which is close to how crystals fill a rock and leave no gaps. The share of each
   mineral is the second reader's: granite 30 quartz, 60 feldspar, 10 mica; sandstone 50 quartz, 30 feldspar, and 20
   clay and cement; gneiss 45, 30, and 25, in bands that lie across the squeeze.

   The state, on the root:
     data-view    room, stone, scale, ground, cham, lava, pair, cross, ignis, hill, stream, ruler, shore, sand, deep, both,
                  gneiss, banded, ring, eve
     data-step    0, 1     the second part of a picture
     data-names   off      the check takes the names away */

const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round;
const v = (n) => `var(--ro-${n})`;
const LIGHT = { page: "#EEF2F8", ink: "#2A3148", dim: "#7C879C", paper: "#FFFDF4", paperd: "#D5CDB8", lit: "#FFE08A",
  wall: "#C99C74", walld: "#B08058", walll: "#D9B28E", floor: "#94683F", wood: "#8A5A36", woodd: "#64401F", woodl: "#AE7A4E", sky: "#BFE2F1", skyl: "#DFF0F6", hill: "#93C079", hilld: "#76A85E", water: "#6DB6D6", waterd: "#4C98BC", waterl: "#BFE3F0",
  qz: "#C3CCD3", qzl: "#DCE3E7", fe: "#E3A79B", fel: "#F0C9BF", few: "#F4EDE6", mi: "#33303A", gold: "#F4B51E", goldd: "#B97C06", cem: "#D9BC8C", clay: "#B48F66", ba: "#4B4F5A", bal: "#6A6F7C", bad: "#393C46",
  sa: "#E2C48E", sad: "#C9A56A", sal: "#EFD9AE", mud: "#A07F5E", soil: "#7B5638", r1: "#A69A8E", r2: "#93877C", r3: "#817669", r4: "#70665B", mag: "#F07A2C", magl: "#FFB04A", magd: "#C8501B", crust: "#3D3A42", ice: "#DDF1FB", iced: "#9CCBE4",
  ar: "#B9877A", ard: "#8E6055", arl: "#DDB5A6", arb: "#A0705F", steel: "#8C97A6", steell: "#C6CED8", skin: "#B47B55", skinl: "#E8BFA0", gem: "#BFE6F2", geml: "#EAF8FC", line: "#5E5148" };
const DARK = { page: "#1D2740", ink: "#EDF1F8", dim: "#93A0B8", paper: "#EFEBDD", paperd: "#B3AB95", lit: "#FFD36A",
  wall: "#8A6547", walld: "#704F35", walll: "#9C7858", floor: "#5E4028", wood: "#6E4628", woodd: "#4C2F17", woodl: "#8E6340", sky: "#4A7D9B", skyl: "#6C99B2", hill: "#5B8650", hilld: "#476E3F", water: "#3F84A3", waterd: "#2F6A87", waterl: "#86B7CC",
  qz: "#AAB4BC", qzl: "#C6CED4", fe: "#C58B80", fel: "#D6AFA5", few: "#DCD5CD", mi: "#26232C", gold: "#F2B01A", goldd: "#8F5F05", cem: "#B79C70", clay: "#957450", ba: "#454954", bal: "#666B78", bad: "#30333C",
  sa: "#BDA172", sad: "#A08250", sal: "#D0BB90", mud: "#80644A", soil: "#5E4029", r1: "#85796E", r2: "#756A60", r3: "#665C52", r4: "#574E45", mag: "#E26C22", magl: "#F7A23D", magd: "#A8410F", crust: "#2C2A31", ice: "#C6DFEC", iced: "#86B2CB",
  ar: "#A17468", ard: "#795045", arl: "#C59C8E", arb: "#895D4F", steel: "#7C8797", steell: "#B4BDC8", skin: "#9A6745", skinl: "#D2A687", gem: "#A6D3E1", geml: "#DDF1F7", line: "#40362F" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ro-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const use = (id, t = "") => `<use href="#~${id}"${t ? ` transform="${t}"` : ""}/>`;
const clip = (id, s) => `<g clip-path="url(#~${id})">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle", e = "") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}"${e}>${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("ro-more", s), LESS = (s) => k("ro-less", s);

/* ---------- Crystals ---------- */
const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* Points on a loose grid, `w` by `h` apart, over a square of 2 `R`; one of them is moved to (4, 6), for the grain. */
const strew = (R, w, h, seed, jit = 0.8) => { const d = dice(seed), out = []; for (let y = -R + h / 2, j = 0; y < R + h; y += h, j++) for (let x = -R + (j % 2 ? w : w / 2); x < R + w; x += w) out.push([x + (d() - 0.5) * w * jit, y + (d() - 0.5) * h * jit]); let b = 0; out.forEach(([x, y], i) => { if (Math.hypot((x - 4) / w, (y - 6) / h) < Math.hypot((out[b][0] - 4) / w, (out[b][1] - 6) / h)) b = i; }); [out[0], out[b]] = [out[b], out[0]]; out[0] = [4, 6]; return out; };
/* The ground nearer to point i than to any other, inside the square. `sy` makes the crystals longer than they are wide. */
const cell = (pts, i, R, sy = 1) => { let c = [[-R, -R], [R, -R], [R, R], [-R, R]]; const [x, y] = pts[i]; pts.forEach(([X, Y], j) => { if (j === i || !c.length) return; const a = X - x, b = (Y - y) / (sy * sy), m = a * (x + X) / 2 + b * (y + Y) / 2, s = ([p1, p2]) => a * p1 + b * p2 - m, n = []; c.forEach((q, t) => { const z = c[(t + 1) % c.length], A = s(q), B = s(z); if (A <= 0) n.push(q); if (A < 0 !== B < 0) { const f = A / (A - B); n.push([q[0] + (z[0] - q[0]) * f, q[1] + (z[1] - q[1]) * f]); } }); c = n; }); return c.length > 2 ? `M${c.map((q) => q.map(r0).join(" ")).join("L")}Z` : ""; };
/* A rock of crystals: `kind(i, x, y, d)` names the color of each. The grain's own shape comes back beside it. */
const crystals = (R, w, h, seed, kind, sy = 1) => { const pts = strew(R, w, h, seed), d = dice(seed + 9), by = {}; let gold = ""; pts.forEach(([x, y], i) => { const s = Math.hypot(x, y) > R + 14 ? "" : cell(pts, i, R, sy); if (!i) gold = s; const c = i ? kind(d(), x, y, i) : "qz"; by[c] = (by[c] || "") + s; }); return { rock: Object.entries(by).map(([c, s]) => `<path fill="${v(c)}" d="${s}"/>`).join(""), gold }; };
/* Ten kinds dealt in turn, so that the shares come out right and no two dark crystals lie side by side. */
const DEAL = (hand, w) => (d, x, y, i) => hand[(i * 3 + Math.floor(i / w)) % 10];
const GR = crystals(170, 46, 42, 11, DEAL(["mi", "fe", "qz", "fel", "few", "qzl", "fe", "fel", "qz", "fe"], 8));
const ME = crystals(170, 50, 46, 14, DEAL(["qz", "fel", "qzl", "mi", "qz", "fel", "qzl", "mi", "fel", "qz"], 7));
/* In gneiss the bands stand upright, for the squeeze is from the sides. A light band is under the grain. */
const dark = (x) => (((x + 24) % 84) + 84) % 84 > 56;
const GN = crystals(170, 26, 62, 21, (d, x) => (dark(x) ? (d < 0.52 ? "mi" : d < 0.84 ? "qz" : "fel") : d < 0.3 ? "qz" : d < 0.62 ? "qzl" : d < 0.78 ? "fe" : d < 0.98 ? "fel" : "mi"), 3);
const seen = (q) => `<g stroke="${v("line")}" stroke-width="1.4" stroke-opacity=".6">${q.rock}</g>`, GOLD = (d, w = 3) => `<path fill="${v("gold")}" stroke="${v("goldd")}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
/* Sand: grains with worn edges, the gaps filled with cement. */
const blob = (x, y, a, b, t) => `M${r0(x - a)} ${r0(y)}C${r0(x - a)} ${r0(y - b * 0.75)} ${r0(x - a * 0.5)} ${r0(y - b)} ${r0(x + a * t)} ${r0(y - b)}S${r0(x + a)} ${r0(y - b * 0.4)} ${r0(x + a)} ${r0(y + b * 0.2)}S${r0(x + a * 0.4)} ${r0(y + b)} ${r0(x - a * t)} ${r0(y + b)}S${r0(x - a)} ${r0(y + b * 0.7)} ${r0(x - a)} ${r0(y)}Z`;
const SAND = (() => { const d = dice(3), by = {}; strew(170, 47, 42, 8, 0.15).forEach(([x, y], i) => { if (!i || Math.hypot(x, y) > 172) return; const c = ((q) => (q < 0.32 ? "qz" : q < 0.63 ? "qzl" : "fel"))(d()); by[c] = (by[c] || "") + blob(x, y, 19 + d() * 5, 17 + d() * 4, d() * 0.5 - 0.2); }); return `${rect("cem", -170, -170, 340, 340)}${list(40, (i) => o("clay", -160 + ((i * 83) % 330), -160 + ((i * 131) % 325), 2.4))}${Object.entries(by).map(([c, s]) => `<path fill="${v(c)}" stroke="${v("line")}" stroke-width="1.6" stroke-opacity=".45" d="${s}"/>`).join("")}`; })();
const GGRAIN = blob(4, 6, 24, 21, 0.2);
const BASALT = `${rect("ba", -170, -170, 340, 340)}${["bal", "bad"].map((c, j) => l(c, 2.6, list(70, (i) => `M${r0(((i * 0.618 + j * 0.3) % 1) * 320 - 160)} ${r0(((i * 0.7549 + j * 0.4) % 1) * 320 - 160)}h.1`))).join("")}`;

/* ---------- Lenses and whole stones ---------- */
const LENS = (x, y, s, inside) => g(`translate(${x} ${y}) scale(${s})`, `<circle r="160" fill="${v("woodd")}"/>${clip("ln", inside)}<circle r="151" fill="none" stroke="${v("woodl")}" stroke-width="10"/>${l("geml", 7, "M-112-74A134 134 0 0 1-52-124", ' opacity=".8"')}`);
const SHAPE = { a: "M-150 40C-160-20-120-92-50-104C20-118 96-100 134-46C164 0 152 62 104 88C40 112-60 112-112 92C-136 82-146 64-150 40Z", b: "M-154 24C-150-30-128-74-70-84C0-94 80-92 128-70C158-50 162 10 150 52C136 88 60 98-10 96C-90 98-152 86-154 24Z", c: "M-140 58C-164 8-140-60-84-92C-30-116 50-112 104-78C152-44 160 26 126 72C86 108-20 112-84 100C-116 92-130 78-140 58Z" };
const EDGE = (n) => `<path fill="none" stroke="${v("line")}" stroke-width="7" stroke-linejoin="round" stroke-opacity=".7" d="${SHAPE[n]}"/>`;
const LAYERS = `${rect("sa", -170, -130, 340, 260)}${p("sal", "M-170-70C-80-86 40-52 170-72V-44C40-26-80-58-170-44ZM-170 20C-60 4 60 36 170 14V34C60 54-60 24-170 40Z")}${p("sad", "M-170-14C-70-30 60 4 170-18V-6C60 14-70-18-170-2ZM-170 66C-60 52 60 80 170 60V72C60 92-60 64-170 78Z")}${l("sad", 4, list(46, (i) => `M${-150 + ((i * 71) % 300)} ${-90 + ((i * 47) % 180)}h.1`))}`;
const STONES = `<g id="~sa">${clip("ca", use("gr"))}${EDGE("a")}</g><g id="~sb">${clip("cb", LAYERS)}${EDGE("b")}</g><g id="~sc">${clip("cc", g("rotate(68) scale(1.05)", use("gn")))}${EDGE("c")}</g><g id="~sd">${clip("cb", use("bs"))}${EDGE("b")}</g>`;
const ST = (n, x, y, s) => use(`s${n}`, `translate(${x} ${y}) scale(${s})`);
const SHELL = (x, y, s, t) => g(`translate(${x} ${y}) rotate(${t}) scale(${s})`, `${p("few", "M0 16C-26 8-26-22 0-24S26 8 0 16Z")}${l("clay", 2.4, "M0 15L-14-14M0 15L-5-22M0 15L6-22M0 15L15-13")}`);

/* ---------- The armadillo: she stands, and looks to the right ---------- */
const DILLO = (up) => `${p("ard", "M-66-24C-92-26-116-12-140 6C-112 2-86-2-62-4Z")}${l("arb", 2.6, "M-84-22l4 18M-100-16l5 14M-116-7l4 9")}${[[-38, 0], [30, 0]].map(([x]) => p("ard", `M${x - 14}-20H${x + 12}L${x + 14} 0C${x + 14} 5 ${x - 14} 5 ${x - 14} 0Z`)).join("")}${p("arl", "M-60-14C-40 0 40 0 62-16L66-40H-60Z")}${[[-54, 0], [48, 0]].map(([x]) => `${p("ar", `M${x - 13}-26H${x + 13}L${x + 15} 2H${x - 13}Z`)}${l("few", 4, `M${x - 6} 3v4M${x + 3} 3v4M${x + 12} 3v4`)}`).join("")}
${g(`translate(64 -46) rotate(${up})`, `${p("ard", "M4-26C-4-52 0-68 8-74C20-66 22-46 18-26Z")}${p("ar", "M-14-8C-12-34 16-42 38-28L82-2C90 4 86 14 76 14L30 16C4 20-14 10-14-8Z")}${p("ar", "M16-26C12-52 18-66 28-70C38-60 38-42 32-24Z")}${p("arl", "M21-30C19-48 23-58 28-61C33-52 32-40 29-28Z")}${p("arl", "M30 16C52 16 72 16 78 13C64 8 44 6 20 8C16 12 20 17 30 16Z")}${el("ink0", 82, 4, 6, 5)}${o("ink0", 40, -10, 4.6)}${o("white", 41.6, -11.8, 1.6)}${l("ard", 2.2, "M62 13C54 12 48 8 46 5")}`)}
${p("ar", "M-74-18C-84-72-44-106 4-104C50-102 78-70 72-22C40-12-40-10-74-18Z")}${p("arb", "M-22-14C-34-46-28-84-10-103L30-101C46-80 46-42 40-15C18-12-4-12-22-14Z")}${l("arl", 3, "M-12-14C-22-46-18-82-2-103M2-13C-6-44-4-82 10-104M16-13C10-44 12-80 22-102M29-14C26-44 28-76 33-100")}${l("arb", 4.4, "M-66-34h.1M-54-32h.1M-42-30h.1M-68-50h.1M-56-48h.1M-44-46h.1M-62-66h.1M-50-64h.1M-38-62h.1M-50-80h.1M-38-78h.1M-32-92h.1M52-32h.1M64-34h.1M54-48h.1M66-50h.1M52-64h.1M62-68h.1M48-80h.1")}`;

/* ---------- The burrow, by day and at evening ---------- */
const WALL = `${FULL("wall")}${list(26, (i) => l(i % 2 ? "walld" : "walll", 5, `M${-60 + ((i * 197) % 1400)} ${26 + ((i * 113) % 470)}q12-7 26 0`, ' opacity=".6"'))}${rect("floor", -1500, 548, 4200, 1200)}${rect("walld", -1500, 540, 4200, 10)}`;
const SHELF = `<circle cx="410" cy="150" r="74" fill="none" stroke="${v("woodl")}" stroke-width="12"/>${l("woodl", 7, "M410 78V222M338 150H482")}
${rect("woodd", 520, 262, 392, 12)}${rect("wood", 512, 244, 408, 22, 4)}${p("woodd", "M548 266H566V302ZM868 266H886V302Z")}${ST("a", 588, 204, 0.38)}${ST("b", 716, 207, 0.38)}${ST("c", 846, 204, 0.38)}`;
const ROOM = (eve) => `${use("wl")}${o("woodd", 410, 150, 82)}${clip("wi", eve ? `${rect("dusk", 320, 60, 180, 180)}${p("fe", "M330 206C356 150 384 108 412 104C446 108 470 152 494 206V240H330Z")}${l("mi", 3.4, "M392 134h.1M420 126h.1M436 152h.1M402 160h.1M372 176h.1M452 180h.1M424 178h.1")}${p("hilld", "M330 196C370 184 440 206 494 192V240H330Z")}${l("geml", 9, "M414 108C404 140 428 156 412 178S398 206 420 234")}` : `${rect("sky", 320, 60, 180, 180)}${p("hill", "M330 176C370 140 430 190 494 160V240H330Z")}${o("white", 380, 116, 11)}${o("white", 394, 112, 14)}${o("white", 408, 117, 10)}`)}${use("sh")}`;
const TABLE = `${rect("woodd", 610, 470, 18, 92)}${rect("woodd", 872, 470, 18, 92)}${rect("wood", 582, 452, 336, 24, 5)}${rect("woodl", 582, 450, 336, 9, 4)}`;
const LIME = g("translate(676 408) scale(.42)", `${clip("cb", `${rect("cem", -170, -130, 340, 260)}${rect("few", -170, -130, 340, 260, 0, ' opacity=".55"')}${SHELL(-84, -26, 1.5, -30)}${SHELL(-6, 40, 1.3, 24)}${SHELL(72, -30, 1.6, 60)}${SHELL(-50, 66, 1, 150)}${SHELL(110, 46, 1.2, -70)}${SHELL(8, -56, 1, 190)}`)}${EDGE("b")}`);
const COAL = g("translate(828 412) scale(.38)", `${p("crust", "M-140 70L-150-10L-96-74L-20-96L70-84L136-30L150 50L96 92H-90Z")}${p("bal", "M-96-74L-20-96L6-40L-70-14ZM70-84L136-30L84 2L30-36Z", ' opacity=".75"')}${p("bad", "M-70-14L6-40L30-36L84 2L60 60L-40 66Z")}${l("bal", 4, "M-120 40L-50 30M70 60L130 36")}`);
const ROOMV = k("ro-room", `${ROOM(false)}${use("tb")}${MORE(LIME + COAL)}${g("translate(448 548) scale(.9)", DILLO(-50))}`);
const GLINT = (x, y) => p("white", `M${x} ${y - 9}L${x + 2} ${y - 2}L${x + 9} ${y}L${x + 2} ${y + 2}L${x} ${y + 9}L${x - 2} ${y + 2}L${x - 9} ${y}L${x - 2} ${y - 2}Z`);
const EVE = k("ro-eve", `${ROOM(true)}<rect x="-1500" y="-900" width="4200" height="2600" fill="url(#~ev)"/>${k("ro-glint", [[558, 195], [601, 213], [694, 196], [742, 216], [817, 187], [871, 198]].map(([x, y]) => GLINT(x, y)).join(""))}${use("tb")}${rect("woodd", 726, 432, 48, 18, 4)}${rect("wood", 734, 384, 32, 50, 4)}${p("lit", "M700 384L722 322H778L800 384Z")}${p("woodl", "M716 324H784V318H716Z")}${g("translate(448 548) scale(.9)", DILLO(-54))}`);

/* ---------- Granite, cut and large; and the scale of hardness ---------- */
const STONE = k("ro-stone", `${FULL("page")}${g("translate(630 232) scale(1.42)", use("sa"))}${[["qz", 420], ["qzl", 462], ["fe", 574], ["fel", 616], ["few", 658], ["mi", 800]].map(([c, x], i) => `<path fill="${v(c)}" stroke="${v(c === "mi" ? "dim" : "line")}" stroke-width="2" stroke-opacity="${c === "mi" ? 1 : 0.6}" d="M${x} ${452 + (i % 2) * 5}l22-9l18 14l-5 24l-24 6l-17-16Z"/>`).join("")}`);
const HX = (n) => 372 + (n - 1) * 57.4;
const NAIL = g("rotate(-24)", `${rect("steel", -6, -46, 12, 84)}${p("steel", "M-6 38H6L0 60Z")}${rect("steell", -6, -46, 4, 84)}${rect("steel", -17, -54, 34, 9, 3)}`);
const DIAM = `${p("gem", "M-34-14L-20-34H20L34-14L0 34Z")}${p("geml", "M-20-34L-10-14L0-34L10-14L20-34ZM-10-14H10L0 34Z")}${l("steel", 2.4, "M-34-14H34M-34-14L-20-34H20L34-14L0 34Z")}`;
const TALC = `<path fill="${v("qzl")}" stroke="${v("dim")}" stroke-width="2.4" d="M-36 18C-42-8-22-30 4-28C28-28 42-6 36 18C16 28-18 28-36 18Z"/>${l("few", 5, "M-22-4C-8-12 10-14 22-6M-24 8C-8 2 12 2 26 8")}`;
const QUARTZ = `${p("qz", "M-18 36V-18L0-42L18-18V36Z")}${p("qzl", "M-18 36V-18L0-42L-4-14V36Z")}${p("qz", "M14 36V0L28-16L38 2V36Z")}${p("qzl", "M-38 36V8L-28-6L-18 10V36Z")}${l("steel", 2, "M-18-18L-4-14L18-18M-4-14V36")}`;
const MICA = [16, 6, -4, -14].map((y, i) => `<path fill="${v(i % 2 ? "bal" : "mi")}" stroke="${v("dim")}" stroke-width="1.6" d="M${-36 + i * 3} ${y}L${-14 + i * 2} ${y - 11}H${26 + i * 2}L${38 - i} ${y}L${18} ${y + 11}H${-20}Z"/>`).join("");
const FINGER = g("rotate(8)", `${p("skin", "M-20 50V-12C-20-46 20-46 20-12V50Z")}${p("skinl", "M-13-6C-14-38 14-38 13-6C10 4-10 4-13-6Z")}${l("skinl", 2.6, "M-12 22C-4 25 4 25 12 22", ' opacity=".7"')}`);
const HAT = (n, y, s, pic) => `${l("dim", 4, y < 315 ? `M${r1(HX(n))} ${y + 58}V298` : `M${r1(HX(n))} 380V${y - 58}`, ' stroke-dasharray="2 9"')}${g(`translate(${r1(HX(n))} ${y}) scale(${s})`, pic)}`;
const SCALE = k("ro-scale", `${FULL("page")}${rect("dim", HX(1) - 14, 312, 57.4 * 9 + 28, 8, 4)}${list(10, (i) => `${rect("dim", HX(i + 1) - 2.5, 304, 5, 24, 2)}${T(HX(i + 1), 364, 32, i + 1)}`)}${HAT(1, 196, 1, TALC)}${HAT(6.5, 190, 1, NAIL)}${HAT(10, 200, 1, DIAM)}${MORE(`${HAT(2.5, 186, 0.95, FINGER)}${HAT(2.5, 470, 1, MICA)}${HAT(7, 462, 1, QUARTZ)}`)}`);

/* ---------- The ground, cut open ---------- */
const BEDS = `${p("r1", "M-1500 214H2700V340H-1500Z")}${p("r2", "M-1500 306C-300 290 300 330 700 310S1700 290 2700 306V470H-1500Z")}${p("r3", "M-1500 414C-300 430 400 398 760 420S1800 430 2700 414V560H-1500Z")}${p("r4", "M-1500 520C-400 506 300 540 700 522S1700 510 2700 520V1700H-1500Z")}${l("line", 3, list(24, (i) => { const x = 20 + ((i * 263) % 1230), y = 244 + ((i * 97) % 370); return `M${x} ${y}l${14 + (i % 3) * 8} ${(i % 2) * 6 - 3}`; }), ' opacity=".35"')}`;
const LAND = `${rect("sky", -1500, -900, 4200, 1300)}${rect("skyl", -1500, 90, 4200, 200)}${p("hill", "M-1500 160C-300 100 200 150 520 140S1000 90 1300 130S2100 150 2700 120V260H-1500Z")}${BEDS}${rect("soil", -1500, 196, 4200, 24)}${rect("hilld", -1500, 184, 4200, 16, 0)}`;
const TREE = (x, s) => g(`translate(${x} 186) scale(${s})`, `${rect("woodd", -4, -30, 8, 32)}${o("hilld", 0, -44, 22)}${o("hill", -4, -48, 15)}`);
const POCKET = (x, y, a, b) => `${el("magd", x, y, a, b)}${el("mag", x, y, a - 4, b - 3)}`;
const CH = "M538 470C540 432 580 418 632 420C690 418 726 436 724 472C722 506 682 516 630 514C574 516 538 504 538 470Z";
const GROUND = k("ro-ground", `${use("la")}${TREE(420, 0.9)}${TREE(860, 1.1)}${TREE(210, 1)}${TREE(1080, 0.9)}${[[480, 598, 26, 8], [566, 572, 20, 7], [646, 604, 30, 9], [724, 576, 18, 6], [800, 602, 24, 8], [350, 580, 18, 6], [1000, 590, 24, 8], [180, 600, 24, 8]].map((q) => POCKET(...q)).join("")}${MORE(`${p("magd", CH)}${g("translate(63 47) scale(.9)", p("mag", CH))}${el("magl", 620, 456, 54, 12, ' opacity=".55"')}`)}`);
const CHAM = "M392 320C390 206 470 140 620 138C780 134 872 214 870 322C868 436 776 498 632 500C484 502 394 432 392 320Z";
const CHV = k("ro-cham", `${FULL("r4")}${p("r3", "M-1500-900H2700V60C1900 90 1300 20 760 60S-700 80-1500 40Z")}${l("line", 4, list(30, (i) => { const x = 10 + ((i * 283) % 1250), y = 30 + ((i * 113) % 590); return x > 370 && x < 890 && y > 120 && y < 520 ? "" : `M${x} ${y}l${20 + (i % 3) * 10} ${(i % 2) * 8 - 4}`; }), ' opacity=".35"')}
${LESS(`${p("magd", CHAM)}${g("translate(38 19) scale(.94)", p("mag", CHAM))}${el("magl", 600, 250, 130, 44, ' opacity=".4"')}${[["qz", 500, 260], ["fel", 742, 236], ["fe", 560, 420], ["few", 770, 384], ["mi", 660, 330], ["fel", 468, 352], ["qzl", 690, 446]].map(([c, x, y], i) => `<path fill="${v(c)}" stroke="${v("line")}" stroke-width="2" stroke-opacity=".5" d="M${x} ${y}l${18 - (i % 3) * 5} ${-14 - (i % 2) * 6}l22 6l6 20l-16 16l-24-4Z"/>`).join("")}`)}
${MORE(`${clip("ch", g("translate(628 312) scale(1.62 1.3)", `${use("gr")}${GOLD(GR.gold)}`))}${l("line", 6, CHAM, ' opacity=".6"')}`)}`);

/* ---------- Lava; basalt and granite; the ground again; and the word ---------- */
const LAVA = k("ro-lava", `${FULL("sky")}${rect("skyl", -1500, 120, 4200, 200)}${p("r2", "M-1500 270C-600 200-100 250 260 214C520 190 760 260 1060 236S2000 250 2700 230V1700H-1500Z")}${p("r3", "M-1500 380C-600 330 200 380 700 372S2000 340 2700 372V1700H-1500Z")}${l("r4", 5, list(26, (i) => `M${20 + ((i * 211) % 1230)} ${420 + ((i * 53) % 190)}l22 5`))}
${p("magd", "M-1500 300C-500 262 160 262 420 300C620 330 800 360 862 414C900 452 872 496 800 500C680 512 600 480 480 500C300 520 100 470-1500 520Z")}${p("mag", "M-1500 300C-500 262 160 262 420 300C620 330 800 356 852 410C884 444 862 478 796 482C680 492 600 462 480 482C300 502 100 452-1500 500Z")}${p("crust", "M-1500 300C-500 262 160 262 420 300C600 328 770 352 826 402C846 428 826 446 780 446C700 446 640 430 560 440C420 460 200 420-1500 460Z")}${l("bal", 5, "M360 330C420 322 480 336 520 352M440 372C520 366 590 380 640 396M620 366C680 372 730 390 760 410M160 330C220 318 280 326 320 338M60 390C140 376 240 390 300 404", ' opacity=".8"')}${l("magl", 5, "M400 408C440 398 480 400 510 412M560 350L590 366M700 424C730 418 760 424 776 432M240 366L280 374M330 300L372 306M690 340L720 356")}`);
const PAIRV = k("ro-pair", `${FULL("page")}${LENS(476, 300, 0.92, use("bs"))}${LENS(784, 300, 0.92, use("gr"))}`);
const CROSS = k("ro-cross", `${use("la")}${p("crust", "M772 1700C776 620 784 480 762 404C742 334 634 310 622 196H642C652 296 762 322 780 398C802 480 794 620 792 1700Z")}${p("bad", "M452 200C470 164 560 150 632 148S812 164 832 200Z")}${l("bal", 4, "M510 184h40M580 172h50M680 178h44M744 190h36")}${clip("cg", g("translate(630 468) scale(.62 .34)", use("gr")))}${l("line", 4, CH, ' opacity=".6"')}`);
const IGNIS = k("ro-ignis", `${FULL("page")}${use("sa", "translate(474 250) scale(.86)")}${use("sd", "translate(790 252) scale(.86)")}${rect("paperd", 510, 436, 250, 104, 8)}${rect("paper", 505, 430, 250, 104, 8)}${T(630, 500, 56, "ignis", "ink0")}`);

/* ---------- Ice in the crack; the stream; the ruler ---------- */
const HILL = k("ro-hill", `${FULL("skyl")}${rect("sky", -1500, -900, 4200, 1060)}${clip("hi", `${rect("fel", -1500, -100, 4200, 1800)}${p("fe", "M-1500 420C-400 330 200 380 420 330C520 420 560 520 600 640H-1500ZM760 240C860 320 940 420 1300 400S2200 420 2700 440V640H830C800 500 770 380 760 240Z", ' opacity=".55"')}${["qz", "mi", "few", "fe"].map((c, j) => l(c, 7 - (j === 1 ? 2 : 0), list(52, (i) => `M${r0(((i * 0.618 + j * 0.27) % 1) * 1300 - 20)} ${r0(120 + ((i * 0.7549 + j * 0.41) % 1) * 510)}h.1`))).join("")}${l("line", 4, "M330 250C400 280 430 340 420 420M450 480C500 470 530 500 540 560M800 260C820 330 880 360 960 350M760 470C800 450 880 470 920 530M180 340C220 400 200 480 240 560", ' opacity=".45"')}`)}${l("line", 6, "M-1500 330C-500 250 100 270 300 200C420 156 470 116 566 108L600 112M690 116C800 122 860 190 980 240C1200 300 1900 290 2700 340", ' opacity=".6"')}
${p("line", "M590 112L698 116C690 200 676 300 660 392L648 470L632 390C620 290 606 200 590 112Z")}${p("iced", "M594 132L692 134C684 220 672 300 658 372L648 420L637 370C624 290 608 210 594 132Z")}${p("ice", "M584 112C612 92 672 92 704 116L693 146C660 138 624 136 594 144ZM606 164L660 168C658 240 652 300 647 360C634 290 618 230 606 164Z")}${l("white", 5, "M622 186C628 226 634 256 640 290M668 190L662 250")}`);
const FLOW = "M560 206C520 236 660 262 640 300C616 340 420 340 440 400C456 448 660 440 700 640H300C220 480 260 360 420 316C540 290 556 280 520 262C490 240 520 214 544 204Z";
const PEB = [["qz", -92, 62, 26, 21], ["qzl", -46, 78, 22, 18], ["fel", 52, 74, 25, 20], ["qz", 98, 58, 23, 19], ["qzl", -128, 40, 20, 17], ["qz", 20, 98, 26, 18], ["qzl", -76, 106, 26, 19], ["fe", 78, 104, 23, 18], ["qz", -20, 40, 19, 16], ["qzl", 126, 86, 20, 18]];
const STREAM = k("ro-stream", `${FULL("sky")}${rect("skyl", -1500, 90, 4200, 160)}${p("fe", "M330 250C420 190 460 130 540 120C640 112 700 190 800 250Z")}${l("mi", 4, "M470 190h.1M508 160h.1M548 146h.1M590 168h.1M530 200h.1M620 206h.1M670 226h.1M430 228h.1M572 226h.1")}${p("hill", "M-1500 250C-400 190 200 260 520 212C700 190 900 250 1240 214S2200 240 2700 220V1700H-1500Z")}${p("hilld", "M-1500 420C-400 370 60 440 260 420C240 500 280 600 300 700H-1500ZM690 560C760 480 900 440 1200 450S2200 430 2700 460V1700H740Z")}${p("water", FLOW)}${l("waterl", 5, "M560 250C590 258 620 268 612 284M480 350q14-8 28 0t28 0M380 420q14-8 28 0t28 0M420 520q14-8 28 0t28 0M350 580q12-7 24 0t24 0")}
${LENS(752, 410, 1.08, `${rect("water", -170, -170, 340, 340)}${p("waterl", "M-170-110C-90-124 60-92 170-112V-96C60-78-90-108-170-94Z", ' opacity=".8"')}${p("sad", "M-170 96C-60 80 60 104 170 88V170H-170Z")}${PEB.map(([c, x, y, a, b2], i) => `<path fill="${v(c)}" stroke="${v("line")}" stroke-width="2" stroke-opacity=".5" d="${blob(x, y, a, b2, (i % 4) * 0.1)}"/>`).join("")}${k("ro-roll", GOLD(GGRAIN))}${l("waterl", 4, "M-120-40q16-9 32 0t32 0M30-62q16-9 32 0t32 0M-60 4q12-7 24 0", ' opacity=".8"')}`)}`);
/* 44 to the millimeter, from 0 to 12. */
const MM = 44, RX = 366;
const RULE = `${rect("paperd", 341, 455, 584, 86, 6)}${rect("lit", 336, 448, 584, 86, 6)}${l("ink0", 3.6, list(13, (i) => `M${RX + i * MM} 450V${i % 5 ? 472 : 482}`))}${[0, 5, 10].map((n) => T(RX + n * MM, 516, 32, n, "ink0")).join("")}${T(RX + 11.5 * MM, 516, 28, "mm", "ink0")}`;
const QS = (c, x, y, a, b2, t) => `<path fill="${v(c)}" stroke="${v("line")}" stroke-width="2" stroke-opacity=".5" d="${blob(x, y, a, b2, t)}"/>`;
const RULER = k("ro-ruler", `${FULL("page")}${RULE}${LESS(`${l("dim", 3, `M${RX + 5 * MM + 2} 408L492 252M${RX + 5 * MM + 42} 408L728 252`, ' stroke-dasharray="2 9"')}${LENS(610, 180, 0.92, `${rect("page", -170, -170, 340, 340)}${g("translate(-13 -20) scale(3.4)", GOLD(GGRAIN, 2))}${l("lit", 7, "M-52-46C-44-66-20-74 6-72", ' opacity=".8"')}`)}${g(`translate(${RX + 5 * MM + 18} 422) scale(.917)`, GOLD(GGRAIN, 3))}`)}${MORE(`${p("clay", "M356 446C356 424 392 420 414 428C426 434 428 446 428 446Z")}${l("sad", 2.6, list(60, (i) => { const q = (i * 0.618) % 1, x = 456 + q * 66, t = Math.abs(q - 0.5) * 2; return `M${r0(x)} ${r0(446 - ((i * 0.7549) % 1) * 24 * (1 - t * t))}h.1`; }))}${QS("qz", 562, 435, 11, 10, 0.1)}${QS("fel", 582, 431, 15, 14, 0.2)}${QS("qzl", 610, 429, 18, 16, 0)}${QS("qz", 572, 414, 10, 9, 0)}${QS("qzl", 594, 408, 12, 10, 0.2)}${g("translate(642 422) scale(.917)", GOLD(GGRAIN, 3))}${g("translate(790 366) scale(.7 .78)", `${p("r2", SHAPE.b)}${p("r1", "M-120-10C-110-50-60-68 0-70C60-72 110-60 122-30C80-44-60-46-120-10Z")}${l("r3", 6, "M-80 40h30M10 20h40M60 60h26M-20 66h20")}${EDGE("b")}`)}`)}`);

/* ---------- The shore; the sandstone; the deep; before and after ---------- */
const SEABED = [["sa", 300], ["mud", 350], ["sal", 384], ["mud", 440], ["sa", 474], ["mud", 536], ["sad", 570]].map(([c, y]) => p(c, `M-1500 ${y - 60}C-600 ${y - 60} 100 ${y - 50} 380 ${y - 34}C560 ${y - 20} 760 ${y} 1000 ${y + 6}S2000 ${y + 10} 2700 ${y + 10}V1700H-1500Z`)).join("");
const SHORE = k("ro-shore", `${FULL("sky")}${rect("skyl", -1500, 40, 4200, 140)}${rect("water", -1500, 180, 4200, 1500)}${rect("waterl", -1500, 180, 4200, 7)}${SEABED}${p("sa", "M-1500 160C-400 150 100 150 330 176C420 190 480 230 520 276C420 268 200 256-1500 244Z")}${p("hill", "M-1500 146C-500 100 0 120 300 170C100 176-600 170-1500 176Z")}${l("line", 3, list(44, (i) => { const x = 20 + ((i * 197) % 1230), y = 346 + ((i * 61) % 280); return `M${x} ${y}h.1`; }), ' opacity=".5"')}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => o(i % 3 ? "sal" : "mud", 560 + i * 44, 214 + ((i * 23) % 60), 3.4)).join("")}${l("waterl", 4, "M600 206q14-8 28 0t28 0M800 220q14-8 28 0t28 0M1010 208q14-8 28 0t28 0")}${o("goldd", 640, 482, 9)}${o("gold", 640, 482, 6.5)}`);
const SANDV = k("ro-sand", `${FULL("page")}${LENS(630, 315, 1.72, `${use("sg")}${GOLD(GGRAIN)}`)}`);
const FOLD = (c, y, h, a) => p(c, `M-1500 ${y}C-600 ${y} 0 ${y} 200 ${y - a * 0.4}C330 ${y - a} 420 ${y + a} 520 ${y + a * 0.9}S640 ${y - a} 740 ${y - a}S880 ${y + a * 0.8} 980 ${y + a * 0.3}S1700 ${y} 2700 ${y}V${y + h}H-1500Z`);
const ARROW = (x, y, a, s = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, `<path fill="${v("lit")}" stroke="${v("ink0")}" stroke-width="4" stroke-linejoin="round" d="M-52-15H4V-34L46 0L4 34V15H-52Z"/>`);
const DEEP = k("ro-deep", `${FULL("r2")}${[["r1", 70, 26], ["mud", 130, 34], ["sa", 180, 40], ["mud", 260, 46], ["sal", 306, 52], ["mud", 386, 54], ["sad", 430, 50], ["r3", 510, 40], ["r4", 570, 30]].map(([c, y, a]) => FOLD(c, y, 1400, a)).join("")}<rect x="-1500" y="0" width="4200" height="1700" fill="url(#~ht)"/>${ARROW(382, 330, 0, 1.15)}${ARROW(878, 330, 180, 1.15)}${o("goldd", 628, 330, 9)}${o("gold", 628, 330, 6.5)}`);
const BOTH = k("ro-both", `${FULL("page")}${LENS(476, 330, 0.92, `${use("sg")}${GOLD(GGRAIN)}`)}${LENS(784, 330, 0.92, `${use("me")}${GOLD(ME.gold)}`)}`);

/* ---------- Gneiss; the ring ---------- */
const GNV = k("ro-gneiss", `${FULL("page")}${LENS(630, 315, 1.28, `${use("gn")}${GOLD(GN.gold)}`)}${ARROW(374, 315, 0)}${ARROW(886, 315, 180)}`);
const BANDED = k("ro-banded", `${FULL("page")}${g("translate(630 315) scale(1.78)", `${use("sc")}${g("rotate(68) scale(1.05)", GOLD(GN.gold))}`)}`);
/* Two arrows between each pair, one each way, and one from each kind back to itself. */
const TIP = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, p("ink", "M-8-13L16 0L-8 13Z"));
const RING = k("ro-ring", `${FULL("page")}${l("ink", 6, "M524 206L446 314M480 334L546 246M736 206L814 314M780 334L714 246M556 428H700M704 462H560")}${TIP(442, 320, 126)}${TIP(549, 242, -53)}${TIP(818, 320, 54)}${TIP(711, 242, -127)}${TIP(702, 428, 0)}${TIP(556, 462, 180)}
${l("ink", 6, "M594 78C590 30 666 30 666 72M352 404C314 396 314 484 346 474M908 404C946 396 946 484 914 474")}${TIP(665, 76, 92)}${TIP(350, 472, -18)}${TIP(910, 472, 198)}${ST("a", 630, 150, 0.56)}${ST("b", 446, 438, 0.56)}${g("translate(814 438) scale(.56)", `${use("sc")}${g("rotate(68) scale(1.05)", GOLD(GN.gold, 4))}`)}`);

const VIEWS = { room: ROOMV, stone: STONE, scale: SCALE, ground: GROUND, cham: CHV, lava: LAVA, pair: PAIRV, cross: CROSS, ignis: IGNIS, hill: HILL, stream: STREAM, ruler: RULER, shore: SHORE, sand: SANDV, deep: DEEP, both: BOTH, gneiss: GNV, banded: BANDED, ring: RING, eve: EVE };
const TAGN = (x, y, t, c = "ink") => T(x, y, 28, t, c), TO = (d) => l("ink", 3.4, d);
const NAMES = { stone: `${TAGN(452, 548, "quartz")}${TAGN(630, 548, "feldspar")}${TAGN(808, 548, "mica")}`,
  scale: `${TAGN(HX(1), 134, "talc")}${TAGN(HX(6.5), 116, "nail")}${TAGN(HX(10) - 24, 146, "diamond")}${MORE(`${TAGN(HX(2.5) + 34, 116, "fingernail")}${TAGN(HX(2.5), 534, "mica")}${TAGN(HX(7), 534, "quartz")}`)}`,
  pair: `${TAGN(476, 500, "basalt")}${TAGN(784, 500, "granite")}`, cross: `${TAGN(630, 134, "basalt", "ink0")}${TAGN(630, 556, "granite", "white")}`, ignis: `${TAGN(474, 388, "granite")}${TAGN(790, 388, "basalt")}`,
  ruler: MORE(`${TAGN(390, 400, "clay")}${TAGN(488, 400, "silt")}${TAGN(604, 380, "sand")}${TAGN(790, 262, "pebble")}`), both: `${TAGN(476, 150, "before")}${TAGN(784, 150, "after")}`,
  ring: `${TAGN(630, 246, "igneous")}${TAGN(446, 534, "sedimentary")}${TAGN(814, 534, "metamorphic")}` };
const stop = (at, c, q) => `<stop offset="${at}" stop-color="${v(c)}" stop-opacity="${q}"/>`;
const CLIP = (id, s) => `<clipPath id="~${id}">${s}</clipPath>`;
export const svg = `<svg class="ro-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>${CLIP("ln", '<circle r="148"/>')}${CLIP("wi", '<circle cx="410" cy="150" r="74"/>')}${["a", "b", "c"].map((n) => CLIP(`c${n}`, `<path d="${SHAPE[n]}"/>`)).join("")}${CLIP("ch", `<path d="${CHAM}"/>`)}${CLIP("cg", `<path d="${CH}"/>`)}${CLIP("hi", '<path d="M-1500 330C-500 250 100 270 300 200C420 156 470 116 566 108L720 116C800 122 860 190 980 240C1200 300 1900 290 2700 340V1700H-1500Z"/>')}
<linearGradient id="~ht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${v("mag")}" stop-opacity="0"/><stop offset=".5" stop-color="${v("mag")}" stop-opacity=".34"/></linearGradient><radialGradient id="~ev" gradientUnits="userSpaceOnUse" cx="750" cy="360" r="560">${stop(0, "night", 0)}${stop(0.45, "night", 0.24)}${stop(1, "night", 0.5)}</radialGradient>
<g id="~gr">${seen(GR)}</g><g id="~me">${seen(ME)}</g><g id="~gn">${seen(GN)}</g><g id="~sg">${SAND}</g><g id="~la">${LAND}</g><g id="~wl">${WALL}</g><g id="~sh">${SHELF}</g><g id="~tb">${TABLE}</g><g id="~bs">${BASALT}</g>${STONES}</defs>
${Object.values(VIEWS).join("\n")}
${k("ro-names", Object.entries(NAMES).map(([n, s]) => k(`ro-n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ro-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
export const css = `${S}{${vars(LIGHT)};--ro-ink0:#1B1A2A;--ro-white:#FBFAF7;--ro-night:#16203F;--ro-dusk:#5F6FA0}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.ro-${n}`).join()},.ro-more,${Object.keys(NAMES).map((n) => `.ro-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.ro-${n}`, SHOW)).join("")}${Object.keys(NAMES).map((n) => on("view", [n], `.ro-n${n}`, SHOW)).join("")}${on("step", [1], ".ro-more", SHOW)}${on("step", [1], ".ro-less", HIDE)}
${S}.is-live${sel("view", "stream")} .ro-roll{animation:ro-roll 2.6s ease-out 1}${S}.is-live${sel("view", "eve")} .ro-glint{animation:ro-glint 1.6s ease-out 1}
@keyframes ro-roll{0%{transform:translate(-130px,18px) rotate(-60deg)}60%{transform:translate(-30px,-22px) rotate(-14deg)}100%{transform:translate(0,0) rotate(0)}}@keyframes ro-glint{0%{opacity:0}60%{opacity:0}100%{opacity:1}}
${S}${sel("names", "off")} .ro-names{opacity:0}${S}[data-box="narrow"] .ro-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "room", step: 0 };
export const story = {
  id: "rocks", title: "Rocks", after: "", ages: "Age 11 and up", grain: "line",
  about: "An armadillo has three stones, and one grain of quartz goes from rock to river to rock again.",
  start: { set: { ...START }, look: "A small room in a burrow, with a round window. An armadillo looks at three stones on a shelf. One is speckled, one is sandy and in layers, and one has stripes." },
  pages: [
    { lines: ["Most rocks are made of minerals, and some of shells or plants."], beats: [
      b(0, 5, { view: "stone" }, "A mineral is a solid that forms in nature, and is the same stuff all through. The speckled stone is granite, and it is made of quartz, feldspar, and mica.", "", "turn"),
      b(0, 11, { view: "room", step: 1 }, "So a rock is most often a mixture of minerals. The pale stone on the table is limestone, made of old shells. The black one is coal, made of old plants.", "", "pop")] },
    { lines: ["Hardness runs from 1 to 10: quartz is 7, and mica is 2.5."], beats: [
      b(0, 5, { view: "scale", step: 0 }, "The harder of two things scratches the softer. On this scale talc is 1, a steel nail is 6.5, and diamond is 10.", "", "turn"),
      b(0, 12, { step: 1 }, "Quartz is harder than the nail, and is slow to wear away. Mica is about as hard as a fingernail, and it splits into thin, shiny flakes.", "", "pop")] },
    { lines: ["Melted rock below the ground is called magma."], beats: [
      b(0, 4, { view: "ground", step: 0 }, "The ground is cut open here. Deep down it is hot, and in some places a part of the rock melts.", "", "turn"),
      b(0, 7, { step: 1 }, "This magma has gathered in a chamber, with solid rock all around it. There is no sea of magma under the ground. Nearly all the rock down there is solid, even where it is hot.", "", "low")] },
    { lines: ["Magma that cools slowly, deep underground, makes large crystals, as in granite."], beats: [
      b(0, 3, { view: "cham", step: 0 }, "The rock around the magma holds the heat in, as a blanket does. So the magma cools very slowly, and crystals begin to grow in it.", "", "turn"),
      b(0, 11, { step: 1 }, "They had a long time to grow, and the eye can see them. One grain of quartz is colored gold here, so that it can be followed. Real quartz is most often clear, white, or gray.", "", "bright")] },
    { lines: ["Magma that comes out is lava, and cools fast, so basalt has tiny crystals."], beats: [
      b(0, 5, { view: "lava", step: 0 }, "This lava has run out over the ground, and the air cools it. Its crystals have only a short time to grow.", "", "low"),
      b(0, 13, { view: "pair" }, "Basalt and granite lie side by side under a lens. The crystals in most basalt are too small to see without one. Some lava cools so fast that it has no crystals at all, and becomes glass.", "", "pop")] },
    { lines: ["Rock that forms as magma or lava cools is igneous, from the Latin for fire."], beats: [
      b(0, 9, { view: "cross" }, "Granite and basalt are both igneous. One cooled below the ground, and the other above it.", "", "turn"),
      b(0, 14, { view: "ignis" }, "The Latin word is ignis. But nothing burned to make these stones. Rock melted, and then it cooled.", "", "pop")] },
    { lines: ["Ice and water break rock into pieces, and rivers carry them toward the sea."], beats: [
      b(0, 6, { view: "hill" }, "Over millions of years the land rose, and the rock above the granite wore away. Water freezes in a crack, takes up more room, and splits the stone.", "", "turn"),
      b(0, 13, { view: "stream" }, "The gold grain has come loose, and a stream rolls it along. Most sand like this is made far from the beach. The way to the sea may take thousands of years.", "", "low")] },
    { lines: ["Sand grains are up to 2 millimeters wide, and pebbles are larger."], beats: [
      b(0, 7, { view: "ruler", step: 0 }, "Beside the ruler, the gold grain is 1 millimeter wide. It was larger in the granite, but it has broken and worn on the way.", "", "turn"),
      b(0, 11, { step: 1 }, "Smaller than sand are silt, and then clay, whose grains are too small to see. Much larger than pebbles are boulders.", "", "pop")] },
    { lines: ["Buried sand is pressed and cemented into sandstone, a sedimentary rock."], beats: [
      b(0, 3, { view: "shore", step: 0 }, "Sand and mud that settle are called sediment. New layers cover the old ones, and their weight presses the grains together.", "", "turn"),
      b(0, 10, { view: "sand" }, "Water between the grains leaves minerals behind, and these hold the grains fast, like glue. The gold grain is inside now, among other quartz, with some feldspar and clay.", "", "pop")] },
    { lines: ["Heat and pressure can change a rock without melting it, and make it metamorphic."], beats: [
      b(0, 9, { view: "deep" }, "The sandstone lies very deep now, where it is hot and squeezed from the sides. If it melted, it would be magma, and not metamorphic rock.", "", "low"),
      b(0, 13, { view: "both" }, "Metamorphic means changed in form. New minerals grow out of the old ones, and the rock stays solid. The grains of quartz grow into one another, and lose their round shapes.", "", "bright")] },
    { lines: ["In gneiss, heat and pressure have sorted the minerals into light and dark stripes."], beats: [
      b(0, 8, { view: "gneiss" }, "Gneiss is said like the word nice. Flakes of mica have grown in it, and the squeezing has made them lie side by side, all one way.", "", "turn"),
      b(0, 13, { view: "banded" }, "The gold grain is in one of the light stripes, with quartz and feldspar. The dark stripes have more mica. Sandstone that is nearly all quartz becomes quartzite, which has no such stripes.", "", "bright")] },
    { lines: ["Any kind of rock can become another, but most changes are very slow."], beats: [
      b(0, 6, { view: "ring" }, "The arrows go every way, for there is no set order. Gneiss can wear away to sand, or melt. If it melts, the gold grain will be gone, and new crystals may grow.", "", "turn"),
      b(0, 12, { view: "eve" }, "A rock may also stay as it is, and some gneiss is 2.7 billion years old. The armadillo's three stones look as if they had always been so. But each was something else once.", "The burrow at evening, with a lamp lit. The armadillo sits below her shelf and looks up at the three stones, the speckled one, the sandy one, and the striped one. Small bits of quartz glint in all three. Through the round window a stream runs down from a hill of granite.", "bright")] },
  ],
  cover: { ...START },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
