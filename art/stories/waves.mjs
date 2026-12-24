/* Waves: the fourth unit of Physics (plans/stories-and-courses.md).

   A pond cut open from the side, two ropes, and the air about a frog who sings. One meter of pond or rope
   is M wide. The water is a true wave of 2 meters, 0.12 high each way. The dots of the air stand evenly
   until each is moved a little along its line from the thing that shakes, as in a real sound; where they
   crowd, the air is squeezed.

   The state, on the root:
     data-view    pond, ropes, sing, strings, pluck, medium, jar
     data-pond    flat, waves, drops, duck, past, crests, trough, bar, length
     data-count   0, 1       seconds counted at the ropes
     data-board   0, 1       the frequency on the first board
     data-second  0, 1       the second rope
     data-sums    0, 1, 2    the wavelength and the speed on the first board, and on both
     data-air     0, 1       the dots as they are when a sound goes by
     data-hear    0, 1       who hears it, through what
     data-pump    0, 1       the jar full of air; nearly empty
     data-names   off        the check takes the names away */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--wv-${n})`;
const LIGHT = { sky: "#CFEAF1", skyl: "#F4F6DE", sun: "#FFE9A0", cloud: "#FFFFFF", hill: "#B5D495", hilld: "#93BC74", reed: "#6FA057", reedd: "#527F40", brn: "#8A5C3A", water: "#8CCBE0", waterd: "#5FA9C8", waterl: "#C5E8F1", mud: "#B99D77", mudd: "#977C58", ink: "#22405A", paper: "#FFFDF6", stone: "#A9AFBA", stoned: "#838A98", stonel: "#C9CED6",
  frog: "#6DB24C", frogd: "#4C8A33", frogl: "#94CE73", bel: "#F2EFC0", sac: "#F7E9A0", sacd: "#DCC76E", toad: "#C0A052", toadd: "#93783A", toadl: "#DABF77", duck: "#A97C55", duckd: "#7F5A3B", duckl: "#D3AE86", head: "#9A7250", headd: "#74523A", bill: "#F0A93A", billd: "#C98320", red: "#D8453A", redd: "#A83229", yel: "#F6C32E", yeld: "#B98A10", rope: "#A5774A", roped: "#7A5531", wood: "#B98350", woodd: "#8A5C35", woodl: "#D8AC78", blue: "#3E6FB8", air: "#4F7FA0", fish: "#F08A4B", fishd: "#C5632A", bug: "#9A3E57", bugd: "#6F2A3E", glass: "#EAF6F9", glassd: "#7FAFC0", bell: "#EDB53C", belld: "#BE881E", belll: "#FBD879", metal: "#9BA6B5", metald: "#6D788A" };
const DARK = { sky: "#1F2D57", skyl: "#35497A", sun: "#F6E7BC", cloud: "#40568C", hill: "#315A4E", hilld: "#28493F", reed: "#4E7E55", reedd: "#3A6142", brn: "#6B4830", water: "#2F6486", waterd: "#5A9ABC", waterl: "#7DB8D2", mud: "#5E5146", mudd: "#494037", ink: "#EEF1F8", paper: "#1B2442", stone: "#6F7789", stoned: "#565D70", stonel: "#8C94A6",
  frog: "#62A048", frogd: "#447A31", frogl: "#87C069", bel: "#DEDBAE", sac: "#E6D891", sacd: "#BFAE61", toad: "#AC8F4B", toadd: "#806932", toadl: "#C8AE6B", duck: "#986E4C", duckd: "#6E4E34", duckl: "#C09C78", head: "#8C6646", headd: "#664830", bill: "#E39F36", billd: "#B5751C", red: "#E0564A", redd: "#A83A30", yel: "#F6CB4A", yeld: "#8A6A10", rope: "#BE9361", roped: "#8C673F", wood: "#94683F", woodd: "#6C4A2B", woodl: "#B5885A", blue: "#7FAEE8", air: "#9CC6DE", fish: "#E08048", fishd: "#B0582A", bug: "#B0506A", bugd: "#7C3248", glass: "#2C4470", glassd: "#8FBACA", bell: "#E3AB38", belld: "#AC7A1A", belll: "#F3CD6C", metal: "#8792A6", metald: "#5D687C" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--wv-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;

/* ---------- The measure ---------- */
const M = 112, X = (m) => 446 + m * M, WY = 392, A = 0.12 * M;
const wave = (m) => WY - A * Math.cos(Math.PI * (m - 1));          /* 2 meters from crest to crest, crests at 1 and 3 */
const PART = (m) => (m < 2.5 ? WY : m < 3 ? WY + (wave(m) - WY) * (m - 2.5) * 2 : wave(m));
const shape = (f, a = -5, z = 8) => { const n = (z - a) * 8; return list(n + 1, (i) => { const m = a + i / 8; return `${i ? "L" : "M"}${r1(X(m))} ${r1(f(m))}`; }); };
const WATER = (f) => `<path fill="${v("water")}" fill-opacity=".86" d="${shape(f)}V560H${X(-5)}Z"/>${l("waterl", 5, shape(f))}`;

/* ---------- The country ---------- */
const LAND = `${p("sky", "M-1500-900H2700V460H-1500Z")}${p("skyl", "M-1500 180H2700V400H-1500Z", ' opacity=".8"')}${o("sun", 1110, 92, 56, ' opacity=".4"')}${o("sun", 1110, 92, 36)}${p("cloud", "M130 110C136 86 164 82 178 94C192 68 234 72 242 98C264 92 280 108 274 124H136C124 124 124 114 130 110Z", ' opacity=".9"')}${p("hill", "M-1500 330C-400 270 200 330 560 300S1200 290 2700 330V460H-1500Z")}${p("hilld", "M-1500 360C-200 330 400 362 900 340S1700 350 2700 352V460H-1500Z")}`;
const REED = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${l("reedd", 6, "M0 0C-4-50 2-90-6-140M16 0C22-60 14-100 28-150")}${l("reed", 5, "M-12 0C-24-40-22-70-36-100M28 0C36-40 34-70 52-104")}${rect("brn", -12, -166, 13, 40, 6)}${rect("brn", 22, -178, 13, 40, 6)}`);
const FLOOR = `${p("mud", "M-1500 552C-300 540 300 562 700 550S1800 556 2700 552V1700H-1500Z")}${p("mudd", "M-1500 582C-300 572 300 590 700 580S1800 584 2700 582V1700H-1500Z")}${[[120, 560, 26], [250, 566, 16], [980, 562, 22], [1150, 566, 30]].map(([x, y, r]) => el("stoned", x, y, r, r * 0.5)).join("")}`;
const POSTS = list(5, (m) => `${rect("woodd", X(m) - 5, 288, 11, 272, 3)}${rect("wood", X(m) - 5, 288, 7, 272, 3)}${rect("woodd", X(m) - 21, 250, 44, 42, 8)}${rect("paper", X(m) - 19, 252, 38, 37, 7)}${T(X(m), 279, 28, m)}`);

/* ---------- The animals ---------- */
const FROG = (c, sing = "", arm = "") => { const [a, b2, q] = c; return `${p(b2, "M-44-14C-66-20-68-44-46-46C-34-46-24-30-26-14Z")}${el(b2, -40, -5, 30, 8)}${p(b2, "M-38-10C-44-58-14-88 22-84C48-80 54-48 40-14C30 0-28 0-38-10Z")}${p(a, "M-38-12C-42-56-14-86 18-83C38-80 44-48 26-14C14-4-28-4-38-12Z")}${p("bel", "M8-12C2-40 14-58 34-56C46-46 46-24 36-10Z")}${sing}${p(b2, "M-22-84C-24-112 6-124 32-118C62-112 72-94 62-80C46-64-14-62-22-84Z")}${p(a, "M-22-86C-24-112 6-123 30-118C56-112 64-96 54-86C38-74-14-68-22-86Z")}${o(b2, 2, -120, 15)}${o(b2, 40, -118, 15)}${o(a, 1, -121, 13)}${o(a, 39, -119, 13)}${o("white", 4, -122, 9)}${o("white", 42, -120, 9)}${o("ink0", 6, -121, 5.4)}${o("ink0", 44, -119, 5.4)}${l(b2, 3.6, "M8-86C28-78 48-82 60-90")}${el(q, -12, -52, 8, 6, ' opacity=".8"')}${el(q, -24, -34, 6, 5, ' opacity=".8"')}${p(b2, "M14-16C12-6 26-2 44-4C48 2 40 6 26 5H2C-6 2-2-8 6-18Z")}${arm}`; };
const GREEN = ["frog", "frogd", "frogl"], TOAD = ["toad", "toadd", "toadl"];
const SAC = `${el("sacd", 42, -64, 27, 24)}${el("sac", 40, -66, 24, 21)}${l("white", 4, "M26-74C30-82 38-84 44-84", ' opacity=".8"')}`;
const LIMB = (c, d) => `${l(c[1], 13, d)}${l(c[0], 9, d)}`;
const SHAKE = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, l("ink", 4, "M-42-12q-7 9 0 18t0 18M42-12q7 9 0 18t0 18"));
const DUCK = `${p("duckd", "M-58-16C-54 10-30 18 4 16C40 14 64-2 80-32C58-22 44-34 18-34C-14-38-50-38-58-16Z")}${p("duck", "M-58-18C-52 4-30 10 0 8C34 6 56-8 74-28C54-20 42-32 16-34C-14-38-50-38-58-18Z")}${p("duckl", "M-14-22C4-34 42-26 54-8C38 4 6 4-10-6Z")}${p("headd", "M-56-18C-58-50-52-64-48-72H-14C-16-54-10-40-6-32C-22-40-44-34-56-18Z")}${o("headd", -30, -80, 25)}${o("head", -32, -81, 23)}${p("billd", "M-50-84C-70-86-80-78-82-70C-72-62-56-64-48-70Z")}${p("bill", "M-50-84C-68-85-78-80-82-72C-70-70-58-72-48-74Z")}${o("white", -38, -86, 6)}${o("ink0", -39, -86, 3.8)}`;
const PADDLE = `${LIMB(GREEN, "M26-54C44-50 58-44 70-46")}${l("woodd", 9, "M56-88L92 6")}${l("wood", 5, "M56-88L92 6")}${p("woodd", "M82-2L104-10C116 14 118 34 108 40C96 40 86 22 82-2Z")}${p("woodl", "M85-1L100-7C110 14 112 30 106 34C98 34 90 20 85-1Z")}`;
const STONE = `${p("stoned", "M312 560C308 440 330 396 362 392H410C430 400 436 450 440 560Z")}${p("stone", "M312 560C308 440 330 396 362 392H396C416 402 420 450 422 560Z")}${el("stonel", 370, 398, 38, 8)}`;

/* ---------- The pond ---------- */
const DROP = (m) => { const x = X(m), y = WY, dx = r1(x - A * Math.sin(Math.PI * (m - 1))), dy = r1(y - A * Math.cos(Math.PI * (m - 1))); return `<circle cx="${r1(x)}" cy="${y}" r="${r1(A)}" fill="none" stroke="${v("ink")}" stroke-width="3" stroke-dasharray="4 5"/>${l("ink", 3.4, `M${r1(x - 3)} ${r1(y - A - 6)}l7 6l-7 6`)}${o("paper", dx, dy, 7.5)}${o("red", dx, dy, 5.5)}`; };
const FLAG = (m, c, n) => { const y = r1(wave(m)); return `${l("ink", 4, `M${X(m)} ${y}V${y - 74}`)}${p(c, `M${X(m)} ${y - 76}L${X(m) + 40} ${y - 62}L${X(m)} ${y - 48}Z`)}${k("wv-names", `${rect("paper", X(m) - 44, y - 122, 88, 36, 8)}${T(X(m), y - 96, 25, n)}`)}`; };
const DAX = X(2) + 6, floatD = (c, y, s = 0.78) => k(c, g(`translate(${DAX} ${r1(y)}) scale(${s})`, DUCK));
const POND = k("wv-pondv", `${k("wv-posts", POSTS)}${floatD("wv-d0", WY + 2)}${floatD("wv-d1", WY + A + 2)}${floatD("wv-du wv-pale", WY - A + 2)}${floatD("wv-dd", WY + A + 2)}
${k("wv-w0", WATER(() => WY))}${k("wv-w1", WATER(wave))}${k("wv-was", l("ink", 3, shape((m) => 2 * WY - wave(m), 1, 3), ' stroke-dasharray="3 9"'))}${k("wv-w2", WATER(PART))}${STONE}${g("translate(364 394)", FROG(GREEN, "", PADDLE))}
${k("wv-drops", [1.5, 3.3, 3.7].map(DROP).join(""))}${k("wv-fc", FLAG(1, "red", "crest") + FLAG(3, "red", "crest"))}${k("wv-ft", FLAG(2, "blue", "trough"))}
${k("wv-bar", `${l("paper", 13, `M${X(1)} 222H${X(3)}M${X(1)} 206V${r1(wave(1))}M${X(3)} 206V${r1(wave(3))}`)}${l("red", 6, `M${X(1)} 222H${X(3)}M${X(1)} 206V238M${X(3)} 206V238`)}${l("red", 3, `M${X(1)} 238V${r1(wave(1) - 6)}M${X(3)} 238V${r1(wave(3) - 6)}`, ' stroke-dasharray="3 8"')}`)}${k("wv-len", `${rect("paper", X(2) - 52, 198, 104, 46, 10)}${T(X(2), 232, 32, "2 m")}`)}`);

/* ---------- The ropes ---------- */
const RA = 21, RY = [250, 492], rope = (y, L) => (m) => y - RA * Math.cos((2 * Math.PI * (m - 0.5)) / L);
const RUN = (i, L) => { const f = rope(RY[i], L), seg = (a, z) => list(25, (j) => { const m = a + ((z - a) * j) / 24; return `${j ? "L" : "M"}${r1(X(m))} ${r1(f(m))}`; }); const all = list(73, (j) => { const m = -2 + j / 12; return `${j ? "L" : "M"}${r1(X(m))} ${r1(f(m))}`; }); const ys = L === 2 ? [0.5] : [0.5, 1.5];
  const ghost = ys.map((m) => l("yel", 13, seg(m - 0.16, m + 0.16), ' opacity=".5"')).join("");
  return `<g clip-path="url(#~cl)">${k("wv-run", `${l("roped", 13, all)}${l("rope", 9, all)}${ys.map((m) => `${l("yeld", 17, seg(m - 0.17, m + 0.17))}${l("yel", 12, seg(m - 0.16, m + 0.16))}`).join("")}`)}</g>${k("wv-gh", ghost)}`; };
const RIB = (i, L) => { const y = r1(rope(RY[i], L)(2)); return `${p("redd", `M${X(2) - 9} ${y}H${X(2) + 9}V${y + 40}L${X(2)} ${y + 32}L${X(2) - 9} ${y + 40}Z`)}${p("red", `M${X(2) - 9} ${y}H${X(2) + 4}V${y + 36}L${X(2)} ${y + 32}L${X(2) - 9} ${y + 40}Z`)}`; };
const MARKS = (i) => `${l("ink", 3, `M${X(0)} ${RY[i] + 66}H${X(4)}${list(5, (m) => `M${X(m)} ${RY[i] + 60}V${RY[i] + 72}`)}`)}${list(5, (m) => T(X(m), RY[i] + 97, 24, m))}`;
const STAKE = (i) => `${rect("woodd", X(4) - 4, RY[i] - 50, 15, 114, 4)}${rect("wood", X(4) - 4, RY[i] - 50, 9, 114, 4)}`;
const HOLD = (c) => LIMB(c, "M26-52C40-54 50-60 64-62");
const BOARD = (i, hz, sum, L, z) => `${k(`wv-bd${i}`, `${rect("woodd", X(2.5), RY[i] - 134, 190, 74, 10)}${rect("wood", X(2.5), RY[i] - 134, 184, 68, 10)}${rect("paper", X(2.5) + 8, RY[i] - 127, 169, 55, 6)}`)}${k(`wv-hz${i}`, T(X(2.5) + 92, RY[i] - 88, 32, hz))}${k(`wv-su wv-su${i}`, T(X(2.5) + 92, RY[i] - 88, 32, sum))}${k(`wv-su wv-su${i}`, `${l("red", 5, `M${X(0.5)} ${RY[i] - 46}H${X(0.5 + L)}M${X(0.5)} ${RY[i] - 57}V${RY[i] - 35}M${X(0.5 + L)} ${RY[i] - 57}V${RY[i] - 35}`)}${rect("paper", X(0.5 + L / 2) - 34, RY[i] - 88, 68, 36, 8)}${T(X(0.5 + L / 2), RY[i] - 61, 26, z)}`)}`;
const CLOCK = g("translate(394 76)", `${o("belld", 2, 3, 56)}${o("bell", 0, 0, 56)}${o("paper", 0, 0, 47)}${list(12, (i) => { const a = (i * Math.PI) / 6; return l("ink", i % 3 ? 2.6 : 5, `M${r1(39 * Math.sin(a))} ${r1(-39 * Math.cos(a))}L${r1(43 * Math.sin(a))} ${r1(-43 * Math.cos(a))}`); })}${k("wv-hand", l("red", 5, "M0 8V-32"))}${o("ink", 0, 0, 5)}${rect("belld", 66, -24, 86, 48, 10)}${rect("paper", 70, -20, 78, 40, 8)}${k("wv-s0", T(109, 10, 28, "0 s"))}${k("wv-s1", T(109, 10, 28, "1 s"))}`);
const ROPES = k("wv-ropev", `<defs><clipPath id="~cl"><rect x="${X(0)}" y="-900" width="${4 * M}" height="2600"/></clipPath></defs>${rect("hill", -1500, 200, 4200, 1500)}${CLOCK}${[0, 1].map((i) => { const L = 2 - i, body = `${MARKS(i)}${STAKE(i)}${RUN(i, L)}${RIB(i, L)}${g(`translate(384 ${RY[i] + 64})`, FROG(i ? TOAD : GREEN, "", HOLD(i ? TOAD : GREEN)))}${BOARD(i, i ? "2 hertz" : "1 hertz", i ? "1 \u00d7 2 = 2" : "2 \u00d7 1 = 2", L, i ? "1 m" : "2 m")}`; return i ? k("wv-two", body) : body; }).join("")}`);

/* ---------- The air: dots on a sunflower's plan, each moved along its line from the middle ---------- */
const AIR = (cx, cy, R, s, c, n, hole = 0, box = null) => { let d = ""; for (let i = 1; i <= n; i++) { const r0 = R * Math.sqrt(i / n), a = i * 2.39996, r = r0 - ((Math.min(c, 1) * s) / (2 * Math.PI)) * Math.sin((2 * Math.PI * r0) / s), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (r < hole || (box && (x < box[0] || x > box[1] || y < box[2] || y > box[3]))) continue; d += `M${Math.round(x)} ${Math.round(y)}h0`; } const f = Math.abs(c), rings = f ? list(Math.floor(R / s), (i) => `<circle cx="${cx}" cy="${cy}" r="${(i + 1) * s}" fill="none" stroke="${v("air")}" stroke-width="${r1(s * 0.3)}" opacity="${r1(f * 2.4) / 10}"${box ? ` clip-path="url(#~b${box[0]})"` : ""}/>`) : ""; return `${rings}${l("air", 4.8, d)}`; };
const BOX = (q) => `<clipPath id="~b${q[0]}"><rect x="${q[0]}" y="${q[2]}" width="${q[1] - q[0]}" height="${q[3] - q[2]}"/></clipPath>`;
const GROUND = (y) => `${rect("hilld", -1500, 400, 4200, 300)}${rect("hill", -1500, y, 4200, 1500)}${rect("hilld", -1500, y, 4200, 8)}`;
const half = (i) => (i ? [640, 944, 60, 590] : [316, 620, 60, 590]);
const SING = k("wv-singv", `<defs>${BOX([320, 940, 20, 500])}${BOX(half(0))}${BOX(half(1))}</defs>${GROUND(520)}${k("wv-loud", AIR(640, 396, 310, 80, 0.85, 800, 60, [320, 940, 20, 500]))}${g("translate(598 516) scale(1.24)", FROG(GREEN, SAC))}${SHAKE(650, 430, 1.3)}`);
const STRING = (x, y, h, w) => `${rect("woodd", x - 26, y - h / 2 - 16, 52, 16, 4)}${rect("woodl", x - 26, y - h / 2 - 16, 46, 10, 4)}${rect("woodd", x - 26, y + h / 2, 52, 16, 4)}${rect("woodl", x - 26, y + h / 2, 46, 10, 4)}${p("yel", `M${x} ${y - h / 2}Q${x - w * 2} ${y} ${x} ${y + h / 2}Q${x + w * 2} ${y} ${x} ${y - h / 2}Z`, ' opacity=".42"')}${l("yeld", 3.4, `M${x} ${y - h / 2}Q${x - w * 2} ${y} ${x} ${y + h / 2}Q${x + w * 2} ${y} ${x} ${y - h / 2}`)}${l("ink", 2.4, `M${x} ${y - h / 2}V${y + h / 2}`, ' stroke-dasharray="2 7"')}`;
const SPLIT = rect("paper", 627, -900, 6, 2600), PANEL = `${rect("skyl", -1500, -900, 4200, 2600)}`;
const STRINGS = k("wv-strv", `${PANEL}${k("wv-loud", AIR(470, 320, 330, 80, 0.85, 820, 34, half(0)) + AIR(790, 320, 330, 40, 0.85, 820, 34, half(1)))}${SPLIT}${STRING(470, 320, 220, 12)}${STRING(790, 320, 110, 12)}`);
const PLUCK = k("wv-pluv", `${PANEL}${k("wv-loud", AIR(470, 320, 330, 80, 0.42, 820, 34, half(0)) + AIR(790, 320, 330, 80, 1.3, 820, 34, half(1)))}${SPLIT}${STRING(470, 320, 220, 6)}${STRING(790, 320, 220, 18)}`);

/* ---------- Through air, water, and wood ---------- */
const ARC = (x, y, a, c = "ink", n = 3, w = 5) => g(`translate(${x} ${y}) rotate(${a})`, l(c, w, list(n, (i) => { const r = 26 + i * 22; return `M${r1(r * 0.8)} ${r1(-r * 0.6)}A${r} ${r} 0 0 1 ${r1(r * 0.8)} ${r1(r * 0.6)}`; })));
const FISH = `${p("fishd", "M36 0L66-22C62-6 62 8 68 24Z")}${p("fishd", "M-44 2C-26-30 22-30 42 0C22 30-26 32-44 2Z")}${p("fish", "M-44 0C-26-28 18-28 36-2C18 18-26 22-44 0Z")}${o("white", -24, -5, 7)}${o("ink0", -25, -4, 4.4)}${l("fishd", 4, "M-6-14C2-6 2 6-6 14")}`;
const BEETLE = `${l("bugd", 4, "M-20-6L-32 4M-4-4L-8 6M14-6L24 4M-24-20L-38-30M-22-24L-30-38")}${el("bugd", 0, -16, 29, 17)}${el("bug", -2, -18, 26, 14)}${l("bugd", 3, "M-2-32V-4")}${o("bugd", -26, -16, 10)}${o("white", -29, -19, 4)}${o("ink0", -30, -19, 2.4)}`;
const LOG = `${rect("woodd", 336, 368, 350, 56, 28)}${rect("wood", 336, 368, 350, 44, 22)}${el("woodl", 668, 392, 15, 22)}${el("woodd", 668, 392, 7, 11, ' opacity=".5"')}${l("woodd", 4, "M372 384H470M500 396H600", ' opacity=".6"')}`;
const MEDIUM = k("wv-medv", `${LOG}${g("translate(850 394) scale(.86)", DUCK)}${WATER(() => WY)}${g("translate(640 368) scale(1.1)", BEETLE)}${g("translate(700 494)", FISH)}${g("translate(440 372) scale(1.06)", FROG(GREEN, SAC))}${ARC(500, 300, -14, "ink", 3)}${k("wv-hear", `${ARC(700, 316, 6, "ink", 3)}${ARC(548, 436, 36, "waterl", 3, 6)}${g("translate(452 390) scale(.46)", ARC(0, 0, 0, "yel", 3, 11))}${g("translate(520 390) scale(.46)", ARC(0, 0, 0, "yel", 3, 11))}`)}`);

/* ---------- The bell in the jar ---------- */
const BELL = `${l("ink", 3, "M0-96V-46")}${o("belld", 0, -46, 7)}${p("belld", "M-46 30C-34 14-34-40 0-42S34 14 46 30Z")}${p("bell", "M-46 30C-34 14-34-40-2-42C18-38 20 10 26 30Z")}${p("belll", "M-24 16C-18-4-18-24-6-32C-10-14-10 2-12 16Z")}${rect("belld", -50, 28, 100, 10, 5)}${o("belld", 0, 44, 9)}`;
const JARDOTS = (n) => list(n, (i) => { const q = Math.sin(i * 12.9898) * 43758.5453, w = Math.sin(i * 78.233) * 12543.8547, x = Math.round(460 + (q - Math.floor(q)) * 204), y = Math.round(222 + (w - Math.floor(w)) * 296); return Math.abs(x - 562) < 66 && y > 270 && y < 424 ? "" : `M${x} ${y}h0`; });
const JAR = k("wv-jarv", `${rect("hilld", -1500, 400, 4200, 300)}${rect("hill", -1500, 556, 4200, 1500)}${rect("woodd", 352, 556, 590, 26, 8)}${rect("wood", 352, 556, 580, 18, 8)}${rect("metald", 434, 540, 262, 18, 6)}<path d="M446 542V292C446 206 500 172 562 172S678 206 678 292V542Z" fill="${v("glass")}" fill-opacity=".7" stroke="${v("glassd")}" stroke-width="6"/>${o("glassd", 562, 164, 12)}${k("wv-full", l("air", 6, JARDOTS(64)))}${k("wv-thin", l("air", 6, "M486 300h0M632 470h0"))}${g("translate(562 338) scale(1.16)", BELL)}${SHAKE(562, 330, 1.55)}${l("star", 7, "M470 306C474 256 494 228 520 214", ' opacity=".8"')}${k("wv-out", ARC(684, 356, 22, "ink", 5))}
${k("wv-pumpg", `${l("metald", 11, "M690 550H716C730 550 730 540 730 530")}${rect("metald", 706, 470, 52, 64, 9)}${rect("metal", 706, 470, 44, 56, 9)}${l("metald", 7, "M730 470V442M712 440H748")}`)}${g("translate(852 556) scale(-1.16 1.16)", FROG(GREEN, "", LIMB(GREEN, "M10-50C34-40 26-64 -8-94")))}`);

export const svg = `<svg class="wv-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${LAND}${k("wv-green", `${REED(90, 420, 1)}${REED(1130, 420, 1.05)}${REED(1040, 410, 0.7)}`)}${FLOOR}${POND}${MEDIUM}${ROPES}${SING}${STRINGS}${PLUCK}${JAR}${k("wv-names", "")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".wv-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1";
export const css = `${S}{${vars(LIGHT)};--wv-ink0:#15202E;--wv-white:#FFFFFF;--wv-star:#FFFFFF}[data-theme="dark"] ${S}{${vars(DARK)};--wv-ink0:#0E1622;--wv-white:#F1F3F8;--wv-star:#DCE6F2}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform 1.2s linear,opacity .4s}
:is(.wv-pondv,.wv-ropev,.wv-singv,.wv-strv,.wv-pluv,.wv-medv,.wv-jarv,.wv-d0,.wv-d1,.wv-du,.wv-dd,.wv-w0,.wv-w1,.wv-w2,.wv-was,.wv-drops,.wv-fc,.wv-ft,.wv-bar,.wv-len,.wv-two,.wv-su,.wv-gh,.wv-s1,.wv-loud,.wv-hear,.wv-thin,.wv-pumpg){opacity:0}
${[["pond", "pondv"], ["ropes", "ropev"], ["sing", "singv"], ["strings", "strv"], ["pluck", "pluv"], ["medium", "medv"], ["jar", "jarv"]].map(([n, c]) => on("view", [n], `.${"wv-"}${c}`, SHOW)).join("")}
${on("pond", ["flat"], ":is(.wv-w0,.wv-d0)", SHOW)}${on("pond", ["waves", "drops"], ":is(.wv-w1,.wv-d1)", SHOW)}${on("pond", ["drops"], ".wv-drops", SHOW)}${on("pond", ["duck"], ".wv-w1", SHOW)}${on("pond", ["duck"], ".wv-pale", "opacity:.42")}${on("pond", ["duck"], ":is(.wv-dd,.wv-was)", SHOW)}${on("pond", ["past"], ":is(.wv-w2,.wv-d0)", SHOW)}
${on("pond", ["crests", "trough", "bar", "length"], ":is(.wv-w1,.wv-fc)", SHOW)}${on("pond", ["trough"], ".wv-ft", SHOW)}${on("pond", ["bar", "length"], ".wv-bar", SHOW)}${on("pond", ["bar", "length"], ".wv-fc", HIDE)}${on("pond", ["length"], ".wv-len", SHOW)}${on("pond", ["crests", "trough", "bar", "length"], ".wv-posts", "opacity:.3")}
${on("count", [1], ".wv-run", `transform:translateX(${2 * M}px)`)}${on("count", [1], ".wv-hand", "transform:rotate(30deg)")}${on("count", [1], ":is(.wv-gh,.wv-s1)", SHOW)}${on("count", [1], ".wv-s0", HIDE)}${on("count", [0], ".wv-run", "transform:none")}
${on("second", [1], ".wv-two", SHOW)}${on("sums", [1, 2], ".wv-su0", SHOW)}${on("sums", [2], ".wv-su1", SHOW)}${on("board", [0], ":is(.wv-hz0,.wv-bd0)", HIDE)}${on("board", [1], ".wv-hz0", SHOW)}${on("sums", [1, 2], ".wv-hz0", "opacity:0!important")}${on("sums", [2], ".wv-hz1", HIDE)}
${on("air", [1], ".wv-loud", SHOW)}${on("hear", [1], ".wv-hear", SHOW)}${on("pump", [1], ":is(.wv-thin,.wv-pumpg)", SHOW)}${on("pump", [1], ":is(.wv-full,.wv-out)", HIDE)}
${on("box", ["narrow"], ".wv-green", HIDE)}${S}:is(${at("box", "cover")},${at("names", "off")}) .wv-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "pond", pond: "flat", count: 0, board: 0, second: 0, sums: 0, air: 0, hear: 0, pump: 0 };
export const story = {
  id: "waves", title: "Waves", after: "", ages: "Age 11 and up", grain: "line",
  about: "A frog makes waves on a pond, on a rope, and in the air.",
  start: { set: { ...START }, look: "A pond on a summer morning, cut open from the side. A duck floats on flat water beside a post. A frog sits on a stone at one end, with a paddle in his hand." },
  pages: [
    { lines: ["A wave on a pond carries energy with it, but leaves the water behind."], beats: [
      b(0, 6, { pond: "waves" }, "The frog pats the water with his paddle, and waves go out across the pond.", "", "turn"),
      b(0, 13, { pond: "drops" }, "Three drops of water are marked. As the waves pass, each goes round in a small circle and comes back to about where it was.", "", "pop")] },
    { lines: ["As a wave goes by, the duck rises, sinks, and ends up where she was."], beats: [
      b(0, 8, { pond: "duck" }, "The duck is at the bottom of a wave. A pale figure shows her a little earlier, at the top of one, and a dotted line shows where the water was. She is beside the same post both times.", "", "pop", 2),
      b(0, 14, { pond: "past" }, "The wave has gone on. The duck is still beside her post.", "", "low")] },
    { lines: ["A wave's high places are its crests, and the low places are its troughs."], beats: [
      b(0, 6, { pond: "crests" }, "Small flags mark two crests.", "", "pop", 3),
      b(0, 13, { pond: "trough" }, "Another flag marks the trough between them.", "", "low")] },
    { lines: ["Measure from one crest to the next, and you have the wavelength."], beats: [
      b(0, 6, { pond: "bar" }, "A bar reaches from one crest to the next.", "", "pop"),
      b(0, 11, { pond: "length" }, "It is 2 meters long, so the wavelength is 2 meters.", "", "bright")] },
    { lines: ["Frequency tells how many waves go past a place each second."], beats: [
      b(0, 4, { view: "ropes" }, "The frog shakes one end of a long rope, and waves run along it. A red ribbon hangs from the rope at one place, and one crest is painted yellow.", "", "turn"),
      b(0, 10, { count: 1 }, "The clock has counted 1 second. The yellow crest has gone past the ribbon, and no other has.", "", "pop")] },
    { lines: ["One wave each second is 1 hertz, and two are 2 hertz."], beats: [
      b(0, 6, { board: 1 }, "A board beside the rope shows 1 hertz.", "", "pop"),
      b(0, 11, { second: 1 }, "Below, a toad shakes a rope just like it, twice as fast. In 1 second two yellow crests have gone past his ribbon, so his board shows 2 hertz.", "", "pop", 5)] },
    { lines: ["Multiply wavelength by frequency, and you have the speed of the wave."], beats: [
      b(0, 4, { sums: 1 }, "On the first rope the wavelength is 2 meters, and 2 times 1 is 2 meters per second.", "", "pop"),
      b(0, 11, { sums: 2 }, "On the second it is 1 meter, and 1 times 2 is 2 meters per second as well. Faster shakes make shorter waves on a rope, but the waves run no faster.", "", "bright")] },
    { lines: ["Sound is a wave too: a thing shakes, and it squeezes and stretches the air."], beats: [
      b(0, 7, { view: "sing" }, "The frog sings. His throat shakes, and so does the air beside it.", "", "turn"),
      b(0, 14, { air: 1 }, "Dots stand for the air. Where they crowd together, the air is squeezed, and those places do what crests do on a pond. A band is drawn behind each, to help the eye. They go out on all sides.", "", "bright")] },
    { lines: ["The faster a thing shakes, the higher the note we hear."], beats: [
      b(0, 4, { view: "strings", air: 0 }, "Two strings are alike, but one is shorter. The short one shakes faster.", "", "low"),
      b(0, 10, { air: 1 }, "Its squeezed places are closer together, and its note is higher: it has a higher pitch. The two sounds are equally loud.", "", "pop", 7)] },
    { lines: ["When a thing shakes harder, not faster, its sound is louder, not higher."], beats: [
      b(0, 4, { view: "pluck", air: 0 }, "Here is one string, plucked softly and then hard. The second time it swings wider, but just as fast.", "", "low"),
      b(0, 12, { air: 1 }, "The squeezed places are as far apart as before, so the pitch is the same. But more dots crowd into each, and the sound is louder.", "", "low")] },
    { lines: ["Sound needs something to travel through, such as air, water, or wood."], beats: [
      b(0, 5, { view: "medium" }, "The frog sings again. What a sound travels through is called its medium.", "", "turn"),
      b(0, 11, { hear: 1 }, "The duck hears him through the air, a fish through the water, and a beetle through the log that he sits on.", "", "bright")] },
    { lines: ["Sound cannot cross empty space, so a bell with nothing around it cannot be heard."], beats: [
      b(0, 4, { view: "jar" }, "A bell hangs by a thread in a glass jar full of air. It rings, and the frog hears it.", "", "turn"),
      b(0, 14, { pump: 1 }, "A pump has taken out nearly all the air. The bell still shakes, and the frog can see it, but he hears hardly a sound. A little still comes by the thread and the last of the air.", "A bell hangs by a thread in a glass jar, with a pump beside it. Nearly all the air is gone. The bell shakes, and the frog, with a hand at his ear, hears hardly a sound.", "low")] },
  ],
  cover: { ...START, pond: "waves" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
