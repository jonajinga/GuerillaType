/* Atoms: a unit of nine sentences, each with what it draws (plans/stories-and-courses.md, C3).

   The state, on the root:
     data-view    leaf, hair, atom, mass, three, even, water
     data-leaf    0 to 4      a ladybug, a drop at the leaf's tip, light in it, and its molecule beside it
     data-hair    0 to 2      the row of atoms across one hair, and the mark of its width
     data-core    0 to 2      the protons, and the neutrons between them
     data-cloud   0 to 2      the cloud of electrons, and the signs of its charge
     data-plus    0 to 2      the sign on each proton, and a ring round one neutron
     data-far     0, 1        the nucleus drawn back to a dot
     data-kind    0 to 3      hydrogen, carbon, oxygen
     data-even    0 to 3      a row of minus signs, a row of plus signs, and the balance of the two
     data-join    0 to 3      the hydrogen atoms marked, the oxygen atom, the whole
     data-names   off         the check takes the names away

   Electrons are a cloud with no edge, no ring, and no track, and no sign in it marks a place. No electron is
   joined to a proton. A molecule is shown whole: its atoms never fly together. Atoms have no such colors.
   That a drop holds more molecules than anybody could count is our own arithmetic, from the width of an atom. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--a-${n})`;
const LIGHT = { paper: "#F4F1E6", ink: "#26304E", sky: "#CBE8EE", hill: "#B9D69A", grass: "#93C26E", grassd: "#74A955", leaf: "#58A44B", leafd: "#2F7436", leafl: "#8ECB74", stem: "#8A6440", stone: "#A9AFBB", stoned: "#7F8795", stonel: "#C9CED6", bug: "#D8442F", drop: "#8FD0EE", dropd: "#3E93C4", dropl: "#F2FBFF", space: "#E7EEF6", spaced: "#C6D3E4", hair: "#9A6B43", haird: "#6E4829", hairl: "#C39468", pro: "#E4643C", prod: "#A63C1B", neu: "#F0D9A6", neud: "#A98A4E", el: "#3F7FD0", oxy: "#7A5FC7", hyd: "#3F9FC0", brass: "#C99A3C", brassd: "#8E6A1E" };
const DARK = { paper: "#1C2540", ink: "#EDEFF7", sky: "#23406A", hill: "#355C4B", grass: "#3B6B49", grassd: "#2F573C", leaf: "#4E9446", leafd: "#275C2F", leafl: "#7FBA68", stem: "#7A5A3C", stone: "#6F788C", stoned: "#50586A", stonel: "#8F98AB", bug: "#CF4632", drop: "#6BB6DC", dropd: "#A9DDF5", dropl: "#F2FBFF", space: "#141C33", spaced: "#2B385C", hair: "#8A5F3C", haird: "#5A3A21", hairl: "#B2855C", pro: "#EF7A50", prod: "#FFC0A5", neu: "#D9C08B", neud: "#7E6532", el: "#6CA6F2", oxy: "#A48CEB", hyd: "#5FC1E0", brass: "#D3A84E", brassd: "#7C5C1C" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--a-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const all = (c) => p(c, "M-1500-900H2700V1700H-1500Z");



const NOTE = say(930, 612, "Not to scale", "end", 21);
/* A cloud thins out from the middle and has no edge. */
const fade = (id, c) => `<radialGradient id="~${id}"><stop offset="0" style="stop-color:${v(c)};stop-opacity:.72"/><stop offset=".55" style="stop-color:${v(c)};stop-opacity:.4"/><stop offset="1" style="stop-color:${v(c)};stop-opacity:0"/></radialGradient>`;
const DEFS = `<defs>${fade("e", "el")}${fade("o", "oxy")}${fade("h", "hyd")}</defs>`;
const cloud = (x, y, r, id = "e") => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#~${id})"/>`;

/* ---------- The nucleus ---------- */
/* Balls packed as closely as they go, the nearest to the middle first: the place of ball i of n, of size r. */
const PACK = Array.from({ length: 81 }, (_, k) => { const a = (k % 9) - 4, b = Math.floor(k / 9) - 4; return [a + b / 2 - 0.5, b * 0.866 - 0.2887]; }).map(([x, y]) => [x, y, Math.round((x * x + y * y) * 1000), Math.atan2(y, x)]).sort((a, b) => a[2] - b[2] || a[3] - b[3]);
const seat = (i, r, n) => (n === 1 ? [0, 0] : [r1(PACK[i][0] * r * 1.86), r1(PACK[i][1] * r * 1.86)]);
const ball = (c, x, y, r) => `${o(`${c}d`, x, y, r)}${o(c, x, y, r1(r * 0.89))}`;
const plus = (x, y, s) => l("ink0", r1(s * 0.42), `M${r1(x - s)} ${y}H${r1(x + s)}M${x} ${r1(y - s)}V${r1(y + s)}`);
const minus = (x, y, s, c = "ink") => l(c, r1(s * 0.42), `M${r1(x - s)} ${y}H${r1(x + s)}`);
/* Protons and neutrons by turns; `want` draws one kind, or all. */
const core = (p, n, r, want = "all", signs = false) => Array.from({ length: p + n }, (_, i) => { const [x, y] = seat(i, r, p + n), pro = n === 0 || i % 2 === 0; return want !== "all" && want !== (pro ? "p" : "n") ? "" : `${ball(pro ? "pro" : "neu", x, y, r)}${pro && signs ? plus(x, y, r1(r * 0.4)) : ""}`; }).join("");
const SIGNS = (p, n, r) => Array.from({ length: p + n }, (_, i) => (i % 2 ? "" : plus(...seat(i, r, p + n), r1(r * 0.4)))).join("");

/* ---------- A leaf, a stone, and a drop ---------- */
const DROP = "M0-58C8-30 38-6 38 24A38 38 0 0 1-38 24C-38-6-8-30 0-58Z";
const BUG = g("translate(790 418)", `${l("ink0", 4, "M-22 14l-8 10M0 18v10M22 14l8 10M30-8l10-10M34-2l13-5")}${o("ink0", 28, 0, 13)}${p("bug", "M-34 14C-36-22 22-34 26 14Z")}${l("ink0", 3.5, "M-6-14L-2 14")}${o("ink0", -20, 2, 5)}${o("ink0", -12, -8, 4)}${o("ink0", 10, -6, 5)}${o("ink0", 14, 7, 4)}`);
const mole = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, `${cloud(-114, 89, 118, "h")}${cloud(114, 89, 118, "h")}${cloud(0, 0, 176, "o")}${cloud(0, 0, 176, "o")}${o("pro", -114, 89, 6)}${o("pro", 114, 89, 6)}${o("prod", 0, 0, 10)}${o("pro", 0, 0, 7)}`);
const LEAF = k("a-leaf", `${all("sky")}${p("hill", "M-1500 420C-900 330-300 400 100 400S900 330 1400 400S2300 380 2700 410V1700H-1500Z")}${p("grass", "M-1500 500C-600 460 300 500 800 486S2000 470 2700 500V1700H-1500Z")}${l("grassd", 7, [380, 470, 560, 900, 960, 180, 1090, 1180].map((x, i) => `M${x} ${560 + (i % 3) * 16}q-4-22-14-32M${x} ${560 + (i % 3) * 16}q2-26 10-38`).join(""))}
${el("grassd", 800, 552, 150, 16)}${p("stoned", "M656 548C650 480 700 430 780 428C880 424 946 486 944 548Z")}${p("stone", "M668 540C666 484 710 440 782 438C866 436 924 484 930 528C860 546 740 548 668 540Z")}${p("stonel", "M700 494C716 462 750 450 786 450C770 466 730 476 700 494Z")}
${l("stem", 22, "M-1500 30C-600 20-100 60 330 84")}${l("stem", 12, "M150 66C220 76 280 92 350 118")}${p("leafd", "M340 112C400 40 560 60 640 236C500 290 370 230 340 112Z")}${p("leaf", "M350 116C410 58 552 74 630 230C508 274 384 220 350 116Z")}${l("leafl", 6, "M356 120C450 146 560 176 626 228M420 134C440 116 462 106 486 102M480 156C506 138 528 130 552 130M424 138C426 162 434 182 446 196M486 160C490 184 502 206 518 222")}
${k("a-bug", BUG)}${k("a-drop", g("translate(642 296)", `${p("dropd", DROP)}${p("drop", DROP, ' transform="translate(0 2) scale(.9)"')}${k("a-lit", `${l("dropl", 8, "M-20 24C-20 36-10 44 0 46")}${o("dropl", 13, 6, 6)}`)}`))}
${k("a-back", `${l("ink", 4, "M684 296L738 256", ' opacity=".6"')}${o("dropd", 826, 206, 104)}${o("space", 826, 206, 98)}${mole(826, 186, 0.36)}`)}`);

/* ---------- One hair ---------- */
/* Thin as it is, and in a round window a short piece of it, enlarged, with the scales it is covered in. */
const SCALES = [70, 128, 186, 244, 302, 360, 418, 476, 534, 592].map((y, i) => `M500 ${y + 16}C524 ${y - 20} 560 ${y - 22} ${584 + (i % 3) * 14} ${y + 4}S${640 + (i % 2) * 26} ${y + 24} ${672 + (i % 3) * 10} ${y - 4}S744 ${y - 12} 760 ${y + 18}`).join("");
const HAIR = k("a-hair", `<clipPath id="~w"><circle cx="630" cy="315" r="262"/></clipPath>${all("space")}${l("hair", 6, "M-200 520C100 380 300 600 520 360M740 300C900 100 1100 260 1500 60")}${o("spaced", 630, 315, 262)}
<g clip-path="url(#~w)">${p("haird", "M500-20H760V660H500Z")}${p("hair", "M508-20H752V660H508Z")}${p("hairl", "M560-20H640V660H560Z", ' opacity=".35"')}${l("haird", 5, SCALES)}${l("hairl", 3, SCALES, ' opacity=".5" transform="translate(0 6)"')}${k("a-row", `<path fill="none" stroke="${v("dropl")}" stroke-width="5" d="M500 352H760"/>`)}</g><circle cx="630" cy="315" r="262" fill="none" stroke="${v("ink")}" stroke-width="7"/>
${k("a-span", l("ink", 6, "M500 232V270M760 232V270M500 251H760M518 239L500 251L518 263M742 239L760 251L742 263"))}`);

/* ---------- One atom ---------- */
/* The signs lie scattered: in rows or rings they would look like tracks. The second set shows once the nucleus is a dot. */
const R = 38, SPREAD = [[-60, -168], [38, -262], [118, -186], [232, -128], [178, 52], [262, 96], [96, 158], [170, 214], [4, 228], [-92, 152], [-128, 250], [-214, 148], [-172, 8], [-262, 10], [-150, -176], [-236, -132]], INNER = [[-48, -70], [66, -34], [24, 84], [-88, 36], [92, -104]];
const signs = (at) => at.map(([x, y]) => minus(x, y, 11)).join("");
const ATOM = k("a-atom", `${all("space")}${g("translate(630 315)", `${k("a-cloud", `${cloud(0, 0, 330)}${cloud(0, 0, 240)}`)}${k("a-minus", `${signs(SPREAD)}${k("a-inner", signs(INNER))}`)}${k("a-core", `<circle r="136" fill="none" stroke="${v("ink")}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13" class="a-wait"/>${k("a-pro", core(6, 6, R, "p"))}${k("a-neu", core(6, 6, R, "n"))}${k("a-plus", SIGNS(6, 6, R))}${k("a-ring", `<circle cx="${seat(9, R, 12)[0]}" cy="${seat(9, R, 12)[1]}" r="${R + 6}" fill="none" stroke="${v("ink")}" stroke-width="6"/>`)}`)}${k("a-dot", o("pro", 0, 0, 5))}`)}${NOTE}`);

/* ---------- The nucleus and the cloud, weighed ---------- */
const pan = (x, y) => `${l("brassd", 4, `M${x} ${y - 130}L${x - 92} ${y}M${x} ${y - 130}L${x + 92} ${y}`)}${p("brassd", `M${x - 104} ${y}H${x + 104}C${x + 84} ${y + 44} ${x - 84} ${y + 44} ${x - 104} ${y}Z`)}${p("brass", `M${x - 104} ${y}H${x + 104}C${x + 88} ${y + 32} ${x - 88} ${y + 32} ${x - 104} ${y}Z`)}`;
const MASS = k("a-mass", `${all("space")}${p("spaced", "M-1500 560H2700V1700H-1500Z")}${p("brassd", "M620 130H640V548H620Z")}${p("brassd", "M520 566C530 540 580 540 630 540S730 540 740 566Z")}${l("brass", 16, "M438 262L822 142")}${o("brassd", 630, 202, 17)}${pan(438, 392)}${pan(822, 272)}${g("translate(438 338)", core(6, 6, 19))}${g("translate(822 214)", `${cloud(0, 0, 88)}${cloud(0, 0, 66)}`)}${NOTE}`);

/* ---------- Three elements ---------- */
const THREE = k("a-three", `${all("space")}${[[415, 1, 0, 1], [618, 6, 6, 2], [828, 8, 8, 3]].map(([x, pr, ne, i]) => k(`a-k${i}`, `${g(`translate(${x} 268)`, core(pr, ne, 23, "all", true))}`)).join("")}${NOTE}`);
const TAGS = k("a-tags", `${k("a-tt", [[415, "1", "Hydrogen", 1], [618, "6", "Carbon", 2], [828, "8", "Oxygen", 3]].map(([x, n, t, i]) => k(`a-k${i}`, `${say(x, 470, n, "middle", 64)}${say(x, 516, t, "middle", 30)}`)).join(""))}${k("a-tw", say(630, 118, 'H<tspan font-size="36" dy="12">2</tspan><tspan dy="-12">O</tspan>', "middle", 58))}`);

/* ---------- As many of one as of the other ---------- */
const six = (f) => Array.from({ length: 6 }, (_, i) => f(405 + i * 90)).join("");
const EVEN = k("a-even", `${all("space")}${k("a-em", six((x) => `${o("el", x, 232, 34)}${minus(x, 232, 15, "ink0")}`))}${k("a-ep", six((x) => `${ball("pro", x, 384, 34)}${plus(x, 384, 15)}`))}${k("a-eq", `${l("ink", 6, "M352 292V324M908 292V324M352 308H908")}`)}`);

/* ---------- Water ---------- */
const mark = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("ink")}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>`;
const WATER = k("a-water", `${all("space")}${mole(630, 292, 1.12)}${k("a-hy", `${mark(502, 392, 74)}${mark(758, 392, 74)}`)}${k("a-ox", mark(630, 286, 122))}${NOTE}`);

/* ---------- The names, where there is room ---------- */
const plate = (x, y, w, t, d = "", tx = 0, ty = 0, c = "ink") => `${rect("paper", x, y, w, 42, 21, ' opacity=".92"')}${d ? `${l(c, 3, d, ' opacity=".6"')}${o(c, tx, ty, 6)}` : ""}${say(x + 24, y + 30, t)}`;
const NAMES = k("a-names", `${k("a-nh", k("a-n1", plate(960, 309, 268, "Hydrogen atoms", "M960 330C900 340 840 352 772 352", 764, 352)))}${k("a-na", `${k("a-n2", plate(60, 180, 160, "Protons", "M220 201L488 281", 494, 283))}${k("a-n3", plate(60, 390, 174, "Neutrons", "M234 411L544 362", 552, 361))}${k("a-n4", plate(976, 240, 232, "Electron cloud", "M976 261L812 292", 804, 294))}`)}${k("a-nm", `${plate(60, 330, 156, "Nucleus", "M216 351H372", 380, 351)}${plate(976, 190, 232, "Electron cloud", "M976 211H896", 888, 211)}`)}${k("a-ne", `${k("a-n5", plate(60, 211, 172, "Electrons", "M232 232H350", 358, 232))}${k("a-n6", plate(60, 363, 160, "Protons", "M220 384H350", 358, 384))}`)}${k("a-nw", `${k("a-n7", plate(60, 371, 178, "Hydrogen", "M238 392H414", 422, 392))}${k("a-n8", plate(976, 265, 146, "Oxygen", "M976 286H764", 756, 286))}`)}`);

export const svg = `<svg class="a-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}
${WATER}${EVEN}${THREE}${MASS}${ATOM}${HAIR}${LEAF}${TAGS}${NAMES}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".a-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const VIEW = { hair: ":is(.a-hair,.a-nh)", atom: ":is(.a-atom,.a-na)", mass: ":is(.a-mass,.a-nm)", three: ":is(.a-three,.a-tt)", even: ":is(.a-even,.a-ne)", water: ":is(.a-water,.a-nw,.a-tw)" };
export const css = `${S}{${vars(LIGHT)};--a-ink0:#26223A}[data-theme="dark"] ${S}{${vars(DARK)};--a-ink0:#1B1826}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class],${S} .a-wait{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.a-hair,.a-atom,.a-mass,.a-three,.a-even,.a-water,.a-bug,.a-drop,.a-lit,.a-back,.a-row,.a-span,.a-cloud,.a-minus,.a-inner,.a-pro,.a-neu,.a-plus,.a-ring,.a-dot,.a-k1,.a-k2,.a-k3,.a-em,.a-ep,.a-eq,.a-hy,.a-ox,.a-tt,.a-tw,.a-nh,.a-na,.a-nm,.a-ne,.a-nw,.a-n1,.a-n2,.a-n3,.a-n4,.a-n5,.a-n6,.a-n7,.a-n8){opacity:0}
${on("view", Object.keys(VIEW), ".a-leaf", "opacity:0")}${Object.entries(VIEW).map(([n, c]) => on("view", [n], c, "opacity:1")).join("")}
.a-bug{transform:translate(120px,-90px)}${on("leaf", [1, 2, 3, 4], ".a-bug", "opacity:1;transform:none")}.a-drop{transform:scale(.2);transform-origin:642px 236px}${on("leaf", [2, 3, 4], ".a-drop", "opacity:1;transform:none")}${on("leaf", [3, 4], ".a-lit", "opacity:1")}${on("leaf", [4], ".a-back", "opacity:1")}
${on("hair", [1, 2], ":is(.a-row,.a-n1)", "opacity:1")}${on("hair", [2], ".a-span", "opacity:1")}
:is(.a-pro,.a-neu){transform:scale(1.6)}${on("core", [1, 2], ":is(.a-pro,.a-n2)", "opacity:1;transform:none")}${on("core", [2], ":is(.a-neu,.a-n3)", "opacity:1;transform:none")}${on("core", [1, 2], ".a-wait", "opacity:0")}
.a-cloud{transform:scale(.6)}${on("cloud", [1, 2], ":is(.a-cloud,.a-n4)", "opacity:1;transform:none")}${on("cloud", [2], ".a-minus", "opacity:.62")}
${on("plus", [1, 2], ".a-plus", "opacity:1")}${on("plus", [2], ".a-ring", "opacity:1")}
${on("far", [1], ".a-core", "transform:scale(.03);opacity:0")}${on("far", [1], ":is(.a-dot,.a-inner)", "opacity:1")}${on("far", [1], ":is(.a-n2,.a-n3)", "opacity:0")}
${on("kind", [1, 2, 3], ".a-k1", "opacity:1")}${on("kind", [2, 3], ".a-k2", "opacity:1")}${on("kind", [3], ".a-k3", "opacity:1")}
${on("even", [1, 2, 3], ":is(.a-em,.a-n5)", "opacity:1")}${on("even", [2, 3], ":is(.a-ep,.a-n6)", "opacity:1")}${on("even", [3], ".a-eq", "opacity:1")}
${on("join", [1], ":is(.a-hy,.a-n7)", "opacity:1")}${on("join", [2], ":is(.a-ox,.a-n7,.a-n8)", "opacity:1")}${on("join", [3], ":is(.a-n7,.a-n8)", "opacity:1")}
${on("names", ["off"], ".a-tags", "opacity:0")}
${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .a-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "atoms", title: "Atoms", after: "", ages: "Age 11 and up", grain: "line",
  about: "What everything you can touch is made of, down to a drop of water.",
  start: { set: { view: "leaf", leaf: 0, hair: 0, core: 0, cloud: 0, plus: 0, far: 0, kind: 0, even: 0, join: 0 }, look: "A green leaf hangs over a gray stone in the grass." },
  pages: [
    { lines: ["Everything you can touch is made of atoms, even a drop of water."], beats: [
      b(0, 3, { leaf: 1 }, "A ladybug lands on the stone.", "", "pop", 1),
      b(0, 10, { leaf: 2 }, "A drop of water swells at the tip of the leaf.", "", "pop", 4),
      b(0, 12, { leaf: 3 }, "Light shines in the drop.", "A green leaf hangs over a gray stone in the grass. A ladybug sits on the stone, and a drop of water hangs from the tip of the leaf.", "bright")] },
    { lines: ["Atoms are tiny: hundreds of thousands of hydrogen atoms, side by side, would span a hair."], beats: [
      b(0, 2, { view: "hair" }, "One thin hair crosses the picture. A round window shows a short piece of it, enlarged.", "", "turn"),
      b(0, 8, { hair: 1 }, "A thin pale line runs across the hair. It stands for a row of hydrogen atoms, too small to be told apart.", "", "pop", 2),
      b(0, 15, { hair: 2 }, "An arrow marks the width of the hair, which the row spans from side to side.", "A round window shows a short piece of one hair, enlarged. A thin pale line across it stands for a row of hydrogen atoms, too small to be told apart, and an arrow marks the width of the hair.", "pop", 5)] },
    { lines: ["At the center is the nucleus, with protons and, in most kinds of atom, neutrons too."], beats: [
      b(0, 2, { view: "atom" }, "A dotted ring marks the center of one atom, a carbon atom.", "", "turn"),
      b(0, 7, { core: 1 }, "Six orange balls stand there, the protons. Atoms have no such colors: these are only to tell the parts apart.", "", "pop", 1),
      b(0, 14, { core: 2 }, "Six cream balls fill the spaces between them, the neutrons.", "The nucleus of a carbon atom: six orange protons and six cream neutrons, packed close together. It is not drawn to scale.", "pop", 4)] },
    { lines: ["Electrons form a cloud around the nucleus, and each one has a negative charge."], beats: [
      b(0, 3, { cloud: 1 }, "A soft blue cloud spreads around the nucleus. It is thickest near the middle, and it has no edge. There are no rings in this picture, only a cloud.", "", "bright"),
      b(0, 13, { cloud: 2 }, "Minus signs stand all through the cloud, for the charge of the whole of it. They do not show where an electron is, or how many there are.", "The nucleus of an atom in the middle of a soft blue cloud of electrons. Faint minus signs stand all through the cloud, for its charge.", "low")] },
    { lines: ["Each proton has a positive charge, and a neutron has no charge at all."], beats: [
      b(0, 5, { plus: 1 }, "A plus sign appears on each of the six protons.", "", "pop", 5),
      b(0, 8, { plus: 2 }, "A ring is drawn around one neutron. It has no sign.", "The nucleus of an atom in its blue cloud. Each of the six orange protons has a plus sign, and the six cream neutrons have none. A ring marks one of the neutrons.", "low")] },
    { lines: ["The nucleus is a tiny part of the atom, yet it holds nearly all the mass."], beats: [
      b(0, 4, { far: 1 }, "The nucleus is drawn smaller, until it is a dot in the middle of the cloud. Even this dot is far too large. At the true size, the nucleus could not be seen here.", "", "turn"),
      b(0, 15, { view: "mass" }, "A make-believe balance has the nucleus in one pan and the whole cloud in the other. The pan with the nucleus hangs low. Nobody could weigh a cloud this way: the picture only compares the two.", "A make-believe brass balance. The nucleus of an atom lies in the left pan, which hangs low, and the cloud of electrons in the right pan, which is high.", "low")] },
    { lines: ["The count of protons decides the element: 1 is hydrogen, 6 is carbon, 8 is oxygen."], beats: [
      b(0, 9, { view: "three", kind: 1 }, "One orange proton stands alone, with the number 1 under it. It is the nucleus of a hydrogen atom.", "", "turn"),
      b(0, 12, { kind: 2 }, "Beside it is the nucleus of a carbon atom, with the number 6. Count the orange balls with a plus: the cream ones are neutrons.", "", "pop", 3),
      b(0, 15, { kind: 3 }, "The third is the nucleus of an oxygen atom, with the number 8.", "Three nuclei in a row. The hydrogen nucleus has 1 proton and no neutron. The carbon nucleus has 6 protons and 6 neutrons. The oxygen nucleus has 8 protons and 8 neutrons. The number under each is the count of its protons.", "bright")] },
    { lines: ["When an atom has as many electrons as protons, their charges balance: it is neutral."], beats: [
      b(0, 6, { view: "even", even: 1 }, "Six blue balls with minus signs stand in a row, for the six electrons of a carbon atom. The balls are only for counting: they do not show what an electron looks like.", "", "turn"),
      b(0, 8, { even: 2 }, "Under them are six plus signs, for its six protons. The rows are of one length.", "", "pop", 3),
      b(0, 14, { even: 3 }, "A level line is drawn between the two rows. The six minus charges balance the six plus charges, so the whole atom has no charge.", "Two rows of one length, one above the other: six minus signs for the electrons of a carbon atom, and six plus signs for its protons. A level line stands between them.", "bright")] },
    { lines: ["Two hydrogen atoms and one oxygen atom join to make one molecule of water, H2O."], beats: [
      b(0, 2, { view: "water", join: 1 }, "One molecule of water is shown whole. A dot marks the nucleus of each atom, and the colors only tell the atoms apart. Dotted rings mark the two hydrogen atoms, the small ones.", "", "turn"),
      b(0, 6, { join: 2 }, "Now a dotted ring marks the oxygen atom, the large one between them.", "", "pop", 3),
      b(0, 11, { join: 3 }, "The rings go. The three clouds run into one another, with no line between them.", "One molecule of water: a large oxygen atom, with two small hydrogen atoms at its lower sides. Their clouds run into one another.", "pop", 5),
      b(0, 14, { view: "leaf", leaf: 4 }, "The drop hangs from the leaf again, and beside it a round window shows one molecule. The drop holds more of them than anybody could count.", "A drop of water hangs from the tip of a green leaf, and a round window beside it shows one molecule of the water. Below are a gray stone and a ladybug.", "bright")] },
  ],
  cover: { view: "atom", leaf: 0, hair: 0, core: 2, cloud: 1, plus: 0, far: 0, kind: 0, even: 0, join: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
