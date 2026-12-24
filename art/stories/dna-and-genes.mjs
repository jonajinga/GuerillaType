/* DNA and genes: the third unit of Biology (plans/stories-and-courses.md, C2), for age 14 and up. The view
   comes closer and closer: the chromosomes of a cell, one of them, the thread it is wound from, and the
   letters along the thread.

   The root carries the state (art/stories/README.md):

     data-view    dark, set, coil, helix, ladder     what is looked at
     data-hist    0, 1          the proteins the thread is wound about
     data-rungs   0, 1          the pairs between the strands
     data-pair    0 to 3        A with T lit; C with G lit; one pair numbered
     data-gene    0, 1          one stretch marked
     data-split   0, 1, 2       the strands apart; each with a new one
     data-new     0, 1          one pair changed
     data-names   off           the check takes the names away

   A base is told by its letter and never by its color alone. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--n-${n})`;
const LIGHT = { paper: "#F4F1E6", ring: "#E6E0CE", ink: "#26304E", steel: "#5C6883", cyto: "#FCEBC5", nuc: "#C3ADE8", nucd: "#7455B2", nucl: "#E3D8F6", dna: "#4B3488", glow: "#FFC21F", one: "#4B3488", two: "#2F7F8C", m1: "#2C4F96", m2: "#D9661F", hist: "#E9A33B", histd: "#B97716", a: "#D8432F", t: "#3F74B5", c: "#2F8F62", g: "#B4781A", letter: "#FFFFFF", gene: "#FFE9A8", geneb: "#E2A52B" };
const DARK = { paper: "#1C2540", ring: "#26314F", ink: "#EDEFF7", steel: "#8C98B5", cyto: "#2E4257", nuc: "#8F76C6", nucd: "#C2ADEF", nucl: "#6A53A0", dna: "#F1E9FF", glow: "#FFD65A", one: "#C9B5F5", two: "#6CC3CF", m1: "#BDE2FF", m2: "#FFB27D", hist: "#E3A548", histd: "#FFD98C", a: "#F0806E", t: "#82B0EA", c: "#6CCB9C", g: "#E8B85C", letter: "#141A2C", gene: "#4F4420", geneb: "#E8B040" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--n-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25, c = "ink", w = 600) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="${w}" fill="${v(c)}">${t}</text>`;
const tag = (x, y, n) => `${o("ink", x, y, 17)}${say(x, y + 7.5, n, "middle", 21, "paper", 700)}`;
const name = (c, t, x, y, a, d, tx, ty) => k(c, `${say(x, y, t, a)}${l("ink", 3, d, ' opacity=".6"')}${o("ink", tx, ty, 6)}`);

/* ---------- The chromosomes of a cell: 23 pairs, one of each pair from each parent ---------- */
const rod = (x, y, h, c, w = 15) => { const m = y - h * 0.16; return `${l(c, w, `M${x} ${r1(y - h / 2)}V${r1(m - w * 0.55)}M${x} ${r1(m + w * 0.55)}V${r1(y + h / 2)}`)}${l(c, w * 0.55, `M${x} ${r1(m - w * 0.6)}V${r1(m + w * 0.6)}`)}`; };
const PAIRS = Array.from({ length: 23 }, (_, i) => { const row = i < 8 ? 0 : i < 16 ? 1 : 2, n = row === 2 ? 7 : 8, j = i - row * 8, h = 98 - i * 3.1; return [630 + (j - (n - 1) / 2) * 53, [190, 330, 452][row], h]; });
const SET = `${o("nucd", 630, 318, 288)}${o("nucl", 630, 318, 280)}${o("nucd", 630, 318, 270)}${o("nuc", 630, 318, 262)}${PAIRS.map(([x, y, h], i) => (i === 22 ? rod(x - 10, y, 82, "m1") + rod(x + 10, y + 22, 38, "m2") : rod(x - 10, y, h, "m1") + rod(x + 10, y, h, "m2"))).join("")}`;

/* ---------- One of them, unwinding ---------- */
const HIST = [[470, 520], [548, 536], [626, 520], [700, 480], [752, 416], [780, 338]];
const wind = (x, y) => `${o("histd", x, y, 27)}${o("hist", x, y, 22)}`;
const loop = (x, y) => l("one", 8, `M${x - 26} ${y + 6}q26 22 52 0M${x - 26} ${y - 8}q26 22 52 0`);
const twist = (x0, x1, y, amp, per, from = 0, ph = 0) => { let d = ""; for (let x = x0; x <= x1 + 0.01; x += per / 40) d += `${d ? "L" : "M"}${r1(x)} ${r1(y + amp * Math.sin(((x - from) / per) * 2 * Math.PI + ph))}`; return d; };
/* Two strands about each other, right-handed as DNA is: wherever they cross, the one in front is the one
   that goes down from left to right. */
const braid = (x0, x1, y, amp, per, from, w) => {
  const over = [], h = per / 2;
  for (let n = Math.ceil((x0 - from) / h); from + n * h <= x1; n++) if (n % 2) { const x = from + n * h, a = Math.max(x0, x - h * 0.32), b = Math.min(x1, x + h * 0.32); over.push(twist(a, b, y, amp, per, from, Math.PI)); }
  return `${l("two", w, twist(x0, x1, y, amp, per, from, Math.PI))}${l("one", w, twist(x0, x1, y, amp, per, from))}${over.map((d) => `<path fill="none" stroke="${v("two")}" stroke-width="${w}" d="${d}"/>`).join("")}`;
};
const COIL = `${rod(392, 300, 400, "one", 74)}${l("one", 8, "M392 500C400 540 440 530 470 522S520 548 548 538S600 536 626 522S676 506 700 482S744 448 752 418S782 372 780 340S790 300 806 282")}
${k("n-hist", HIST.map(([x, y]) => wind(x, y) + loop(x, y)).join(""))}
<g transform="translate(806 282) rotate(-58)">${braid(0, 232, 0, 24, 116, 0, 9)}</g>`;

/* ---------- The twisted ladder ---------- */
const RUNGS = Array.from({ length: 118 }, (_, i) => -1200 + i * 33).map((x) => [x, 118 * Math.sin(((x - 465) / 330) * 2 * Math.PI)]).filter(([, h]) => Math.abs(h) > 30);
const HELIX = `${k("n-rungs", RUNGS.map(([x, h], i) => { const [a, b] = [["a", "t"], ["c", "g"], ["t", "a"], ["g", "c"]][i % 4]; return `${l(a, 11, `M${r1(x)} ${r1(318 + h)}V318`)}${l(b, 11, `M${r1(x)} 318V${r1(318 - h)}`)}`; }).join(""))}${braid(-1185, 2610, 318, 118, 330, 465, 21)}`;

/* ---------- The ladder laid flat, with its letters ---------- */
const TOP = "ACGTTAGCAT", MATE = { A: "T", T: "A", C: "G", G: "C" }, X = (i) => 346 + i * 63, MORE = "GATCCATGAC";
const at = (i) => (i >= 0 && i < TOP.length ? TOP[i] : MORE[((i % 10) + 10) % 10]);
const ODD = 4;                                     // the pair that changes: T with A becomes C with G
const half = (x, y, up, ch, faded = "") => { const s = up ? 1 : -1; return `<g${faded}>${p(ch.toLowerCase(), `M${x - 21} ${y}h42v${s * 62}l-21 ${s * 14}l-21 ${-s * 14}z`)}${say(x, y + s * 40 + 10, ch, "middle", 29, "letter", 700)}</g>`; };
const COLS = Array.from({ length: 34 }, (_, k0) => k0 - 12);
const strand = (y, up, letter, c) => `${COLS.map((i) => `<g${i === ODD ? ' class="n-old"' : ""}>${half(X(i), y, up, letter(i))}</g>`).join("")}${l(c, 21, `M-1200 ${y}H2600`)}`;
const T0 = 232, B0 = 404;
const LADDER = `${k("n-gene", `<rect x="${X(2) - 32}" y="${T0 - 44}" width="${X(7) - X(2) + 64}" height="${B0 - T0 + 88}" rx="20" fill="${v("gene")}" stroke="${v("geneb")}" stroke-width="6"/>`)}
${[["n-hi1", "AT"], ["n-hi2", "CG"]].map(([c, kind]) => k(c, COLS.filter((i) => kind.includes(at(i))).map((i) => `<rect x="${X(i) - 28}" y="${T0 - 6}" width="56" height="${B0 - T0 + 12}" rx="12" fill="${v("glow")}"/>`).join(""))).join("")}
${k("n-top", `${k("n-mate1", strand(B0, false, (i) => MATE[at(i)], "steel"))}${strand(T0, true, at, "one")}`)}
${k("n-bot", `${k("n-mate2", strand(T0, true, at, "steel"))}${strand(B0, false, (i) => MATE[at(i)], "two")}`)}
${k("n-odd", `<rect x="${X(ODD) - 30}" y="${T0 - 8}" width="60" height="${B0 - T0 + 16}" rx="12" fill="${v("glow")}"/>${half(X(ODD), T0, true, "C")}${half(X(ODD), B0, false, "G")}${l("one", 21, `M${X(ODD) - 30} ${T0}h60`)}${l("two", 21, `M${X(ODD) - 30} ${B0}h60`)}`)}`;
const plain = (s) => p("paper", "M-1500-900H2700V1700H-1500Z") + s;

export const svg = `<svg class="n-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${p("cyto", "M-1500-900H2700V1700H-1500Z")}${o("nucd", 630, 318, 288)}${o("nucl", 630, 318, 280)}${o("nucd", 630, 318, 270)}${o("nuc", 630, 318, 262)}${k("n-set", SET)}${k("n-coil", plain(COIL))}${k("n-helix", plain(HELIX))}${k("n-ladder", plain(LADDER))}
${k("n-tags", `${k("n-g1", tag(392, 72, 1))}${k("n-g2", tag(548, 580, 2))}${k("n-g3", tag(X(0), T0 - 40, 3))}${k("n-g4", tag((X(2) + X(7)) / 2, T0 - 44, 4))}`)}
${k("n-names", `${name("n-l1", "Chromosome", 282, 180, "end", "M294 172L356 190", 356, 190)}${name("n-l2", "Histones", 1000, 560, "start", "M988 552L644 528", 644, 528)}${name("n-l3", "DNA", 1000, 150, "start", "M988 142L912 124", 912, 124)}${k("n-l4", say(630, 560, "Pairs of bases", "middle"))}${k("n-l5", say((X(2) + X(7)) / 2, B0 + 84, "Gene", "middle"))}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".n-pic", is = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${is(n, ...xs)} ${cls}{${css}}`;
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("cyto")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .5s}
:is(.n-set,.n-coil,.n-helix,.n-ladder,.n-hist,.n-rungs,.n-gene,.n-hi1,.n-hi2,.n-mate1,.n-mate2,.n-odd,.n-g1,.n-g2,.n-g3,.n-g4,.n-l1,.n-l2,.n-l3,.n-l4,.n-l5){opacity:0}
.n-coil,.n-helix,.n-ladder{transform:scale(.86);transform-origin:630px 318px}
${on("view", ["set", "coil", "helix", "ladder"], ".n-set", "opacity:1")}${on("view", ["coil", "helix", "ladder"], ".n-coil", "opacity:1;transform:none")}${on("view", ["helix", "ladder"], ".n-helix", "opacity:1;transform:none")}${on("view", ["ladder"], ".n-ladder", "opacity:1;transform:none")}
${on("view", ["coil"], ":is(.n-g1,.n-l1,.n-l3)", "opacity:1")}${on("hist", [1], ".n-hist", "opacity:1")}${S}${is("view", "coil")}${is("hist", 1)} :is(.n-g2,.n-l2){opacity:1}
${on("rungs", [1], ".n-rungs", "opacity:1")}${on("pair", [1], ".n-hi1", "opacity:.75")}${on("pair", [2], ".n-hi2", "opacity:.75")}
${on("gene", [1], ":is(.n-gene,.n-g4,.n-l5)", "opacity:1")}${S}${is("view", "ladder")}${is("pair", 1, 2, 3)} :is(.n-g3,.n-l4){opacity:1}${on("gene", [1], ".n-l4", "opacity:0!important")}
${on("split", [1, 2], ".n-top", "transform:translateY(-132px)")}${on("split", [1, 2], ".n-bot", "transform:translateY(132px)")}${on("split", [2], ":is(.n-mate1,.n-mate2)", "opacity:1;transform:none")}.n-mate1{transform:translateY(40px)}.n-mate2{transform:translateY(-40px)}
${on("new", [1], ".n-odd", "opacity:1")}
${S}${is("box", "cover")} .n-tags{opacity:0}${S}:is(${is("box", "narrow", "cover")},${is("names", "off")}) .n-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "dna-and-genes", title: "DNA and genes", after: "", ages: "Age 14 and up", grain: "line",
  about: "What a chromosome is wound from, how DNA is spelled, what a gene is, and how DNA is copied.",
  start: { set: { view: "dark", hist: 0, rungs: 0, pair: 0, gene: 0, split: 0, new: 0 }, look: "The nucleus of a cell, a large round body with a double line for its edge and nothing drawn in it yet." },
  pages: [
    { lines: ["A human cell with a nucleus usually holds 46 chromosomes, in 23 pairs."], beats: [
      b(0, 9, { view: "set" }, "Short rods appear, in three rows. They are drawn so that you can count them. In a nucleus they are threads, which even a microscope does not show until the cell divides.", "", "pop"),
      b(0, 12, { view: "set" }, "They stand two by two. One of each pair, in blue, comes from one parent, and the other, in orange, from the other parent.", "The nucleus, with 23 pairs of rods in three rows, set out for counting. In each pair one rod is blue and one is orange, one from each parent. The last pair is drawn as an X and a Y, which differ in size.", "pop", 4)] },
    { lines: ["In each chromosome, a single molecule of DNA winds around proteins called histones."], beats: [
      b(0, 2, { view: "coil" }, "The view comes closer. Part 1 is one chromosome, and a thread runs from its end.", "", "turn"),
      b(0, 7, { view: "coil" }, "At the far end of the thread, two strands can be seen."),
      b(0, 12, { hist: 1 }, "Six round beads appear along the thread, which goes around each of them. Part 2 is one bead, a group of eight histones.", "Part 1, a chromosome, is a thick rod with a thread unwound from its lower end. The thread goes around six round beads, each a group of histones, part 2. At its far end the thread is drawn larger, to show its two twisted strands.", "pop", 4)] },
    { lines: ["DNA has two strands, which twist around each other in a double helix."], beats: [
      b(0, 3, { view: "helix" }, "The view comes closer still: two thick strands, one purple and one green.", "", "turn"),
      b(0, 12, { view: "helix" }, "They cross over and under each other, all along the picture.", "Two thick strands wind around each other from one side of the picture to the other.")] },
    { lines: ["The strands are joined by pairs of bases, of four kinds: A, C, G, and T."], beats: [
      b(0, 5, { rungs: 1 }, "Thin bars join one strand to the other, like the rungs of a ladder.", "", "pop"),
      b(0, 15, { view: "ladder", pair: 3 }, "The ladder is laid flat, so that the letters can be read. They stand for adenine, cytosine, guanine, and thymine. Part 3 is one pair.", "DNA laid out flat as a ladder. Each rung is two letters that face each other, and part 3 is one such pair.", "turn")] },
    { lines: ["In a pair, A goes with T, and C goes with G."], beats: [
      b(0, 6, { pair: 1 }, "Every rung of A and T lights up.", "", "pop", 2),
      b(0, 11, { pair: 2 }, "Now every rung of C and G does.", "The ladder with its rungs of C and G lit. The rungs between them are of A and T.", "pop", 5)] },
    { lines: ["The order of the bases holds the cell's instructions."], beats: [
      b(0, 1, { pair: 3 }, "The light goes out. From part 3, the upper strand reads A, C, G, T, T, A, G, C, A, T.", "The ladder laid flat. In the middle of the picture the upper strand reads A, C, G, T, T, A, G, C, A, T.", "low")] },
    { lines: ["A gene is a stretch of DNA, and many genes tell how to make a protein."], beats: [
      b(0, 1, { gene: 1, pair: 0 }, "A box is drawn around part of the ladder. Part 4 stands for a gene.", "", "pop"),
      b(0, 14, { gene: 1 }, "It holds six pairs here. A real gene has hundreds or more.", "The ladder with a box around six of its pairs. The box is part 4, and it stands for a gene.")] },
    { lines: ["Before a cell divides, the strands part, and a new one forms along each."], beats: [
      b(0, 6, { gene: 0, split: 1 }, "The ladder comes apart down the middle, and the strands move away from each other.", "", "low", 3),
      b(0, 13, { split: 2 }, "Beside each old strand is a new gray one, pair for pair. Now there are two ladders.", "Two ladders, one above the other, with the same letters in the same order. Each has one old strand, purple or green, and one new strand, gray. Until the cell divides, one chromosome holds both.", "bright")] },
    { lines: ["A change in the order of the bases is called a variant, or a mutation."], beats: [
      b(0, 1, { split: 0 }, "One ladder is shown again.", "", "turn"),
      b(0, 11, { new: 1 }, "One rung lights up. It was T with A, and now it is C with G.", "", "pop", 3),
      b(0, 14, { new: 1 }, "The rest of the ladder is as it was.", "The ladder laid flat, with one rung lit, where T with A has become C with G. Every other pair is the same.", "low")] },
  ],
  cover: { view: "ladder", hist: 1, rungs: 1, pair: 3, gene: 1, split: 0, new: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
