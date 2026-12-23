/* The cell: the first unit of Biology (plans/stories-and-courses.md, C1). A drawing that gains the
   part each sentence speaks of. The nine sentences are those of the sample unit
   (notes/boards/stories/unit-the-cell.md), read against their sources by a second reader.

   One field of view, whose root carries the state (art/stories/README.md):

     data-view    land, lens, cell, trio     living things; what they are made of; one cell; three
     data-mem     0, 1, 2     the membrane; the membrane pressed
     data-trade   0, 1, 2     what goes in; what goes out
     data-cyto    0, 1, 2     the cytoplasm; the place left for the nucleus
     data-nuc     0, 1, 2     the nucleus; its two membranes marked
     data-dna     0, 1, 2     the DNA; the DNA lit
     data-prot    0, 1        a protein
     data-mito    0, 1
     data-fuel    0 to 3      food; small molecules; the same at work in the cell
     data-plant   0 to 4      the cell, its wall, its chloroplasts, its vacuole
     data-bact    0 to 2      the bacterium; its DNA lit

   The parts carry the numbers that the check asks by. Where the picture is narrow the words are
   left out, and the numbers stay; the check takes them out everywhere (data-names="off"). The membrane is drawn whole: a gap would teach that it has holes. The
   bacterium has a membrane too, with its wall outside. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--u-${n})`;
const LIGHT = { paper: "#F4F1E6", ring: "#E6E0CE", ink: "#26304E", sky: "#BFE1E6", hill: "#9CC77A", hilld: "#78AC5E", trunk: "#A9713F", trunkd: "#855530", leaf: "#7DB356", leafd: "#4B8A4F", leafl: "#B9D97C", pond: "#5FAFBA", pondd: "#3E8C9A", shell: "#E08A4C", shelld: "#B9652F", snail: "#F0C98E", petal: "#FFFDF6", gold: "#F2B632", goldd: "#C98A1E", steel: "#5C6883", glass: "#FFFDF6",
  mem: "#3A8C99", mem2: "#A6D8D5", cyto: "#FCEBC5", cyto2: "#F3D7A0", nuc: "#C3ADE8", nucd: "#7455B2", nucl: "#E3D8F6", dna: "#4B3488", mito: "#F6BC92", mitod: "#CF5C28", out: "#4A7FB8", prot: "#D2487C", fuel: "#2F9E6B", wall: "#5E9A3E", walll: "#A8CF6E", vac: "#A9D4EE", vacd: "#7FB6DB", bact: "#F1B7A6", bactd: "#C9654E", glow: "#FFC21F" };
const DARK = { paper: "#1C2540", ring: "#26314F", ink: "#EDEFF7", sky: "#2D476C", hill: "#4F8157", hilld: "#3D6A49", trunk: "#8F6038", trunkd: "#6D4627", leaf: "#679C4A", leafd: "#3F7A46", leafl: "#9CC065", pond: "#35788A", pondd: "#265D6D", shell: "#C97840", shelld: "#9C5427", snail: "#D6AE76", petal: "#F3EEDF", gold: "#E8AC34", goldd: "#B97E1D", steel: "#8C98B5", glass: "#25304F",
  mem: "#4FA0AB", mem2: "#1F5A66", cyto: "#2E4257", cyto2: "#243648", nuc: "#8F76C6", nucd: "#C2ADEF", nucl: "#6A53A0", dna: "#F1E9FF", mito: "#E9A374", mitod: "#B9501F", out: "#6FA5DC", prot: "#EE7BA6", fuel: "#5CCB97", wall: "#7DB457", walll: "#3F6B33", vac: "#3F6F9A", vacd: "#5C92C2", bact: "#8E5148", bactd: "#E08E78", glow: "#FFD65A" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--u-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;

/* A soft closed outline about nought. */
const soft = (rx, ry, s = 1) => {
  const m = 28, at = (i) => { const t = (i / m) * 2 * Math.PI, w = 1 + 0.022 * Math.sin(3 * t + 0.2) + 0.012 * Math.sin(5 * t + 2.1); return [rx * w * s * Math.cos(t), ry * w * s * Math.sin(t)]; };
  let d = `M${at(0).map(r1).join(" ")}`;
  for (let i = 0; i < m; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`; }
  return `${d}Z`;
};
const EDGE = soft(236, 246), IN = soft(236, 246, 0.9);
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const tag = (x, y, n) => `${o("ink", x, y, 17)}<text x="${x}" y="${y + 7.5}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="21" font-weight="700" fill="${v("paper")}">${n}</text>`;

/* ---------- Living things, and what they are made of ---------- */
const hex = (x, y, r, a = "leaf", b = "leafd") => { const q = (s) => Array.from({ length: 6 }, (_, i) => { const t = (Math.PI / 3) * i + 0.5; return `${i ? "L" : "M"}${r1(x + r * s * Math.cos(t))} ${r1(y + r * s * Math.sin(t))}`; }).join("") + "Z"; return `${p(b, q(1))}${p(a, q(0.84))}${o(b, x + r * 0.2, y - r * 0.15, r * 0.24)}`; };
const HEXES = Array.from({ length: 7 }, (_, j) => Array.from({ length: 7 }, (_, i) => hex(-150 + i * 47 + (j % 2) * 23, -130 + j * 41, 28, (i + j) % 3 ? "leaf" : "leafl")).join("")).join("");
const glass = (x, y, r, inner, id) => `<clipPath id="~${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>${l("steel", 22, `M${x + r * 0.74} ${y + r * 0.74}l${r1(r * 0.62)} ${r1(r * 0.62)}`)}${o("glass", x, y, r)}<g clip-path="url(#~${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("steel")}" stroke-width="13"/>`;
const LAND = k("u-land", `${p("sky", "M-1200-900H2600V1700H-1200Z")}${p("hilld", "M-1200 470Q-200 380 420 440T1500 400T2600 440V1700H-1200Z")}${p("hill", "M-1200 520Q-100 440 600 492T1700 470T2600 500V1700H-1200Z")}
${k("u-alive", `${p("trunk", "M418 520C432 440 428 380 420 320H470C462 380 466 440 484 520Z")}${p("trunkd", "M450 320H470C462 380 466 440 484 520H458C456 440 452 380 450 320Z")}${[[446, 210, 92], [372, 262, 66], [524, 262, 68], [446, 286, 78]].map(([x, y, r]) => o("leafd", x, y, r)).join("")}${[[430, 196, 74], [364, 250, 50], [506, 246, 50], [440, 270, 54]].map(([x, y, r]) => o("leaf", x, y, r)).join("")}${o("leafl", 402, 170, 26, ' opacity=".7"')}
${l("leafd", 7, "M598 560V468")}${p("leaf", "M598 540q34-6 40-34q-34 0-40 34zM598 524q-32-4-38-30q32-2 38 30z")}${Array.from({ length: 8 }, (_, i) => `<ellipse cx="598" cy="428" rx="11" ry="22" fill="${v("petal")}" transform="rotate(${i * 45} 598 452)"/>`).join("")}${o("gold", 598, 452, 15)}
${g("translate(684 548)", `${p("snail", "M-58 12C-52-6-18-4 6 0C30 4 52-6 60-34C66-50 86-44 82-26C76 2 60 14 40 14H-54Z")}${l("snail", 5, "M66-40l-6-22M78-40l4-22")}${o("ink", 60, -64, 4)}${o("ink", 82, -64, 4)}${o("shell", 4, -28, 40)}${l("shelld", 7, "M4-28q14-2 12-16t-24-8t-10 32t40-2t2-40")}`)}
<ellipse cx="896" cy="556" rx="134" ry="34" fill="${v("pondd")}"/><ellipse cx="892" cy="550" rx="122" ry="28" fill="${v("pond")}"/>${l("sky", 5, "M800 546h44M900 558h52M856 534h30")}`)}
${k("u-lens", `${glass(486, 214, 118, g("translate(486 214)", HEXES), "la")}${glass(828, 372, 92, `${p("pond", "M700 250H960V500H700Z")}${g("translate(826 372) rotate(-22)", `${p("cyto2", "M-58 0C-58-28-24-36 6-32C44-28 62-14 62 2C62 22 36 34 0 34C-34 34-58 24-58 0Z")}<path fill="none" stroke="${v("mem")}" stroke-width="6" d="M-58 0C-58-28-24-36 6-32C44-28 62-14 62 2C62 22 36 34 0 34C-34 34-58 24-58 0Z"/>${o("nucd", 6, 2, 13)}${l("mem", 4, "M-40-26l-8-12M-14-34l-4-14M14-32l2-14M40-24l8-12M-40 26l-8 12M-10 34l-2 14M20 32l4 14M46 22l10 10")}`)}`, "lb")}`)}`);

/* ---------- One animal cell ---------- */
const bean = "M-30 4Q0-15 30 4";
const mito = (x, y, a, s = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, `${l("mitod", 54, bean)}${l("mito", 40, bean)}${l("mitod", 6.5, "M-36-10V6M-18-18V2M0-21V0M18-18V2M36-10V6M-27 20V5M-9 14V-2M9 14V-2M27 20V5")}`);
const MITO = [[96, -138, 18], [142, 28, 78], [-84, 132, -20], [48, 160, 6]];
const threads = (s, w) => `<path fill="none" stroke="${v("dna")}" stroke-width="${w}" stroke-linecap="round" transform="scale(${s})" d="M-46-20q14-26 34-8t30-14t26 18M-52 14q12-14 26 0t28-8t30 6t22-14M-34 42q16-16 32 0t30-12t20-4"/>`;
const helix = Array.from({ length: 7 }, (_, i) => `M${-60 + i * 20} ${i % 2 ? -11 : 11}V${i % 2 ? 11 : -11}`).join("");
const star = (x, y) => p("fuel", `M${x} ${y - 11}L${x + 9.5} ${y - 5.5}V${y + 5.5}L${x} ${y + 11}L${x - 9.5} ${y + 5.5}V${y - 5.5}Z`);
const ANIMAL = k("u-animal", `<path class="u-ghost" fill="none" stroke="${v("steel")}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 15" d="${EDGE}"/>
${k("u-press", `${k("u-cyto", `${p("cyto2", EDGE)}${p("cyto", IN)}${[[70, -40, 15], [-150, 60, 12], [120, 110, 13], [-20, 206, 11], [-168, -80, 10], [8, -190, 12]].map(([x, y, r]) => o("cyto2", x, y, r, ' opacity=".75"')).join("")}`)}${k("u-mem", `<path fill="none" stroke="${v("mem")}" stroke-width="22" d="${EDGE}"/><path fill="none" stroke="${v("mem2")}" stroke-width="7" d="${EDGE}"/>`)}`)}
<circle class="u-hole" cx="-58" cy="-44" r="92" fill="none" stroke="${v("steel")}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 14"/>
${k("u-nuc", g("translate(-58 -44)", `<circle class="u-two" r="104" fill="none" stroke="${v("glow")}" stroke-width="14"/>${o("nucd", 0, 0, 94)}${o("nucl", 0, 0, 87)}${o("nucd", 0, 0, 79)}${o("nuc", 0, 0, 72)}${k("u-dna", `<g class="u-lit"><path fill="none" stroke="${v("glow")}" stroke-width="17" stroke-linecap="round" d="M-46-20q14-26 34-8t30-14t26 18M-52 14q12-14 26 0t28-8t30 6t22-14M-34 42q16-16 32 0t30-12t20-4"/></g>${threads(1, 7)}`)}`))}
${k("u-prot", `${l("steel", 5, "M46 2q34 14 38 44m-13-10l13 13l9-16")}${[[62, 78], [84, 92], [104, 78], [96, 56], [118, 48], [136, 64], [130, 88]].map(([x, y], i) => o(i % 2 ? "prot" : "gold", x - 26, y + 6, 13)).join("")}`)}
${k("u-mito", MITO.map((a) => mito(...a)).join(""))}
${k("u-food", MITO.slice(0, 3).map(([x, y], i) => `${o("gold", x + [62, 58, -64][i], y + [-6, -34, 6][i], 11)}${o("goldd", x + [80, 66, -82][i], y + [12, -10, -10][i], 8)}`).join(""))}
${k("u-fuel", MITO.map(([x, y], i) => star(x + [-62, -46, 62, 62][i], y + [8, 34, -26, -10][i]) + star(x + [-46, -60, 74, 78][i], y + [34, 4, -2, 12][i])).join(""))}
${k("u-work", [[-170, 20], [-150, -130], [20, 90], [0, -200], [170, -70], [14, 214], [-168, 92], [60, -80]].map(([x, y]) => star(x, y)).join(""))}
${k("u-in", [[-330, -120], [-352, -78], [-318, -40]].map(([x, y]) => o("gold", x, y, 13)).join(""))}${k("u-exit", [[130, 78], [158, 112], [120, 122]].map(([x, y]) => o("out", x, y, 13)).join(""))}
${k("u-tags", `${k("u-g1", tag(-204, 126, 1))}${k("u-g2", tag(-8, 118, 2))}${k("u-g3", tag(-58, -138, 3))}${k("u-g4", tag(104, 188, 4))}`)}`);

/* ---------- A plant cell and a bacterium ---------- */
const BOX = "M-118-164H118Q140-164 140-142V142Q140 164 118 164H-118Q-140 164-140 142V-142Q-140-164-118-164Z";
const green = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `<ellipse rx="25" ry="15" fill="${v("leafd")}"/><ellipse rx="19" ry="10" fill="${v("leaf")}"/>${l("leafd", 4, "M-9-6V6M0-8V8M9-6V6")}`);
const PLANT = k("u-plant", `${k("u-wall", `<path d="${BOX}" fill="none" stroke="${v("wall")}" stroke-width="42" stroke-linejoin="round"/><path d="${BOX}" fill="none" stroke="${v("walll")}" stroke-width="26" stroke-linejoin="round"/>`)}${p("cyto", BOX)}<path d="${BOX}" fill="none" stroke="${v("mem")}" stroke-width="12"/><path d="${BOX}" fill="none" stroke="${v("mem2")}" stroke-width="4"/>
${k("u-vac", `${p("vacd", "M-34-84C10-112 96-100 108-50C120 6 118 84 90 112C50 136-40 134-66 108C-92 74-92 24-70-6C-52-28-64-62-34-84Z")}${p("vac", "M-28-74C10-98 84-88 96-46C108 6 106 78 82 100C46 122-34 120-56 98C-80 68-80 28-60 2C-44-20-54-56-28-74Z")}`)}
${g("translate(-84 -106)", `${o("nucd", 0, 0, 38)}${o("nucl", 0, 0, 34)}${o("nucd", 0, 0, 30)}${o("nuc", 0, 0, 26)}${threads(0.36, 9)}`)}${mito(4, -134, 6, 0.6)}${mito(-112, 14, 84, 0.55)}${mito(20, 142, 0, 0.5)}
${k("u-green", [[78, -132, 16], [113, -74, 82], [113, 60, 96], [92, 138, -12], [-54, 140, 8], [-114, 92, 78]].map((a) => green(...a)).join(""))}`);
const ROD = "M-86-46H86A46 46 0 0 1 86 46H-86A46 46 0 0 1-86-46Z";
const BACT = k("u-bact", `${l("bactd", 7, "M130 0q22-26 44 0t44 0t40-6")}${p("bact", ROD)}<path d="${ROD}" fill="none" stroke="${v("bactd")}" stroke-width="16"/><path d="${ROD}" fill="none" stroke="${v("mem")}" stroke-width="7" transform="scale(.91 .82)"/>${o("bactd", -92, 20, 5, ' opacity=".6"')}${o("bactd", 96, -20, 5, ' opacity=".6"')}${o("bactd", 88, 22, 5, ' opacity=".6"')}
<g class="u-lit"><path fill="none" stroke="${v("glow")}" stroke-width="17" stroke-linecap="round" d="M-60 6C-54-24-34-26-24 0S0 26 8 2S34-26 42-2S20 24 2 12S-30-24-46-12S-34 24-14 18"/></g><path fill="none" stroke="${v("dna")}" stroke-width="7" stroke-linecap="round" d="M-60 6C-54-24-34-26-24 0S0 26 8 2S34-26 42-2S20 24 2 12S-30-24-46-12S-34 24-14 18"/>`);

/* ---------- The names, where there is room ---------- */
const name = (c, t, x, y, a, d, tx, ty) => k(c, `${say(x, y, t, a)}${l("ink", 3, d, ' opacity=".6"')}${o("ink", tx, ty, 6)}`);
const NAMES = k("u-names", `${name("u-l1", "Cell membrane", 312, 466, "end", "M324 458L420 440", 420, 440)}${name("u-l2", "Cytoplasm", 948, 466, "start", "M936 458L752 474", 752, 474)}${name("u-l3", "Nucleus", 312, 246, "end", "M324 238L512 262", 512, 262)}${name("u-l5", "DNA", 312, 316, "end", "M324 308L548 292", 548, 292)}${name("u-l6", "Protein", 948, 386, "start", "M936 378L742 402", 742, 402)}${name("u-l4", "Mitochondria", 948, 186, "start", "M936 178L752 184", 752, 184)}
${name("u-l7", "Cell wall", 1008, 130, "start", "M996 122L914 140", 914, 140)}${name("u-l8", "Chloroplasts", 1008, 214, "start", "M996 206L874 200", 874, 200)}${name("u-l9", "Vacuole", 1008, 312, "start", "M996 304L800 304", 800, 304)}${name("u-l0", "DNA", 262, 536, "end", "M274 528L424 524", 424, 524)}`);
const KINDS = `${k("u-ka", say(470, 350, "Animal cell", "middle", 24))}${k("u-kp", say(766, 466, "Plant cell", "middle", 24))}${k("u-kb", say(470, 604, "Bacterium", "middle", 24))}${k("u-scale", say(930, 612, "Not to scale", "end", 21))}`;

export const svg = `<svg class="u-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${p("paper", "M-1200-900H2600V1700H-1200Z")}${o("ring", 630, 318, 304)}${o("paper", 630, 318, 290)}${ANIMAL}${PLANT}${BACT}${KINDS}${NAMES}${LAND}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".u-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("paper")}}
${S}.is-still *{transition:none!important}
${S} g[class],${S} .u-ghost,${S} .u-hole,${S} .u-two{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .5s}
:is(.u-lens,.u-mem,.u-cyto,.u-hole,.u-nuc,.u-two,.u-dna,.u-lit,.u-prot,.u-mito,.u-food,.u-fuel,.u-work,.u-in,.u-exit,.u-plant,.u-bact,.u-wall,.u-green,.u-vac,.u-g1,.u-g2,.u-g3,.u-g4,.u-l0,.u-l1,.u-l2,.u-l3,.u-l4,.u-l5,.u-l6,.u-l7,.u-l8,.u-l9,.u-ka,.u-kp,.u-kb,.u-scale){opacity:0}
.u-alive{transform:translateY(700px)}${on("view", ["life", "lens", "cell", "trio"], ".u-alive", "transform:none")}${on("view", ["lens"], ".u-lens", "opacity:1;transform:none")}.u-lens{transform:scale(.9)}${on("view", ["cell", "trio"], ".u-land", "opacity:0;transform:scale(1.6)")}.u-land{transform-origin:630px 318px}
.u-animal{transform:translate(630px,318px)}${on("view", ["trio"], ".u-animal", "transform:translate(470px,196px) scale(.5)")}${on("mem", [1, 2], ":is(.u-mem,.u-g1,.u-l1)", "opacity:1")}${on("mem", [1, 2], ".u-ghost", "opacity:0")}${on("mem", [2], ".u-press", "transform:scale(1.07,.93)")}
.u-in{transform:translateX(-30px)}${on("trade", [1], ".u-in", "opacity:1;transform:translate(150px,20px)")}${on("trade", [2], ".u-in", "opacity:1;transform:translate(170px,24px)")}${on("trade", [2], ".u-exit", "opacity:1;transform:translate(132px,34px)")}
${on("cyto", [1, 2], ":is(.u-cyto,.u-g2,.u-l2)", "opacity:1")}${on("cyto", [2], ".u-hole", "opacity:1")}.u-nuc{transform:translate(-58px,-44px) scale(.4) translate(58px,44px)}${on("nuc", [1, 2], ".u-nuc", "opacity:1;transform:none")}${on("nuc", [1, 2], ":is(.u-g3,.u-l3)", "opacity:1")}${on("nuc", [2], ".u-two", "opacity:1")}
${on("dna", [1, 2], ":is(.u-dna,.u-l5)", "opacity:1")}${on("dna", [2], ".u-animal .u-lit", "opacity:1")}${on("prot", [1], ":is(.u-prot,.u-l6)", "opacity:1;transform:none")}.u-prot{transform:translate(-30px,-24px)}
.u-mito{transform:scale(.9)}${on("mito", [1], ".u-mito", "opacity:1;transform:none")}${on("mito", [1], ":is(.u-g4,.u-l4)", "opacity:1")}.u-food{transform:scale(1.2)}${on("fuel", [1], ".u-food", "opacity:1;transform:none")}${on("fuel", [2], ".u-fuel", "opacity:1")}.u-work{transform:scale(.7)}${on("fuel", [3], ".u-work", "opacity:1;transform:none")}
.u-plant{transform:translate(1500px,266px) scale(.95)}${on("plant", [1, 2, 3, 4], ".u-plant", "opacity:1;transform:translate(766px,266px) scale(.95)")}${on("plant", [2, 3, 4], ":is(.u-wall,.u-l7)", "opacity:1")}${on("plant", [3, 4], ":is(.u-green,.u-l8)", "opacity:1")}${on("plant", [4], ":is(.u-vac,.u-l9)", "opacity:1")}
.u-bact{transform:translate(-400px,524px)}${on("bact", [1, 2], ".u-bact", "opacity:1;transform:translate(470px,524px)")}${on("bact", [1, 2], ".u-kb", "opacity:1")}${on("bact", [2], ".u-bact .u-lit", "opacity:1")}${on("bact", [2], ".u-l0", "opacity:1")}
${on("view", ["trio"], ":is(.u-ka,.u-kp,.u-scale)", "opacity:1")}${S}${at("view", "trio")} :is(.u-l1,.u-l2,.u-l3,.u-l4,.u-l5,.u-l6){opacity:0}${S}${at("view", "trio")} .u-tags{opacity:0}${S}${at("box", "cover")} .u-tags{opacity:0}${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .u-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "cell", title: "The cell", after: "", ages: "Age 11 and up", grain: "line",
  about: "The parts of an animal cell and what each one does, with a plant cell and a bacterium beside it.",
  start: { set: { view: "land", mem: 0, trade: 0, cyto: 0, nuc: 0, dna: 0, prot: 0, mito: 0, fuel: 0, plant: 0, bact: 0 }, look: "A green field under a blue sky, with nothing on it yet." },
  pages: [
    { lines: ["Every living thing is made of one or more cells, the smallest units of life."], beats: [
      b(0, 2, { view: "life" }, "A tree, a daisy, a snail, and a pond stand on the field.", "", "pop"),
      b(0, 9, { view: "lens" }, "Two magnifying glasses bring small things close: part of a leaf, made of many cells, and a living thing in the pond that is one cell alone.", "", "pop", 4),
      b(0, 14, { view: "cell" }, "The field gives way to an empty circle, where one cell will be drawn.", "A round field of view, empty but for a dotted outline where a cell will be drawn.", "turn")] },
    { lines: ["The cell membrane is a thin, flexible layer that surrounds the whole cell."], beats: [
      b(0, 2, { mem: 1 }, "Part 1, the cell membrane, is drawn: one thin band, whole, all the way around.", "", "pop"),
      b(0, 6, { mem: 2 }, "It is pressed from above, and gives.", "", "low"),
      b(0, 12, { mem: 1 }, "It springs back.", "The cell so far: part 1, the cell membrane, a thin band all the way around, with nothing inside it yet.", "low", 4)] },
    { lines: ["It controls which substances enter the cell and which ones leave."], beats: [
      b(0, 4, { trade: 1 }, "Three yellow dots cross the membrane from outside to inside.", "", "pop", 2),
      b(0, 10, { trade: 2 }, "Three blue dots cross from inside to outside.", "The cell membrane, with three yellow dots that have come in and three blue dots that have gone out.", "pop", 5)] },
    { lines: ["The cytoplasm is everything inside the cell membrane except the nucleus."], beats: [
      b(0, 1, { trade: 0, cyto: 1 }, "Part 2, the cytoplasm, fills the inside of the cell.", "", "pop"),
      b(0, 10, { cyto: 2 }, "A dotted circle marks the place left for the nucleus.", "The cell so far: part 1, the membrane, around part 2, the cytoplasm. A dotted circle inside marks where the nucleus will be.", "pop", 2)] },
    { lines: ["The nucleus holds most of the cell's DNA inside a double membrane."], beats: [
      b(0, 1, { cyto: 1, nuc: 1 }, "Part 3, the nucleus, fills the dotted circle: a round body near the middle of the cell.", "", "pop"),
      b(0, 7, { dna: 1 }, "Threads of DNA appear inside it.", "", "pop", 3),
      b(0, 11, { nuc: 2 }, "A ring of light marks its edge, which is two lines, one inside the other.", "The cell so far: the membrane, the cytoplasm, and part 3, the nucleus, a round body with a double line for its edge and threads of DNA inside.", "pop", 5)] },
    { lines: ["DNA carries the instructions the cell uses to build its proteins."], beats: [
      b(0, 0, { nuc: 1, dna: 2 }, "The threads of DNA light up.", "", "pop", 3),
      b(0, 10, { prot: 1 }, "Outside the nucleus a protein is built, a folded chain of small beads.", "The cell with its DNA lit up inside the nucleus. The DNA stays there. An arrow shows its instructions going out to the cytoplasm, where a protein has been built, drawn as a folded chain of beads.", "pop", 6)] },
    { lines: ["Mitochondria move the energy in food into a small molecule the cell can use."], beats: [
      b(0, 0, { dna: 1, prot: 0, mito: 1 }, "Part 4, the mitochondria: four bean shapes with folds inside.", "", "pop"),
      b(0, 5, { fuel: 1 }, "Yellow dots come to them, which stand for nutrients from food.", "", "pop", 2),
      b(0, 9, { fuel: 2 }, "Small green shapes stand beside them, which are the new molecule.", "", "pop", 5),
      b(0, 13, { fuel: 3 }, "The green shapes spread through the cell.", "The animal cell with four of its parts: 1, the membrane; 2, the cytoplasm; 3, the nucleus with its DNA; and 4, four bean-shaped mitochondria. Small green molecules are spread through it.", "bright")] },
    { lines: ["Plant cells have these parts too, plus a cell wall, chloroplasts, and a large vacuole."], beats: [
      b(0, 1, { view: "trio", plant: 1, fuel: 0 }, "The animal cell moves aside, and a plant cell stands beside it with the same four parts.", "", "turn"),
      b(0, 9, { plant: 2 }, "A thick green wall goes around it, outside the membrane.", "", "pop"),
      b(0, 10, { plant: 3 }, "Six green chloroplasts appear inside.", "", "pop", 2),
      b(0, 14, { plant: 4 }, "A great blue space fills the middle: the vacuole.", "An animal cell and a plant cell side by side, not to scale. The plant cell is boxy. It has a green wall outside its membrane, six green chloroplasts, and a large blue vacuole in the middle.", "pop", 5)] },
    { lines: ["Bacteria have no nucleus, so their DNA sits in the cytoplasm."], beats: [
      b(0, 0, { bact: 1 }, "A bacterium appears below them: a short rod with a thin tail.", "", "pop"),
      b(0, 6, { bact: 2 }, "Its DNA lights up, a loose tangle with no membrane around it.", "", "pop", 4),
      b(0, 10, { bact: 1 }, "All three stand together.", "An animal cell, a plant cell, and a bacterium, not to scale. The first two keep most of their DNA in a round nucleus. The bacterium, a short rod with a tail, has no nucleus, and its DNA lies in the cytoplasm.", "bright")] },
  ],
  cover: { view: "cell", mem: 1, trade: 0, cyto: 1, nuc: 1, dna: 1, prot: 0, mito: 1, fuel: 0, plant: 0, bact: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
