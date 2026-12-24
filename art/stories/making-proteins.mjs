/* Making proteins: the second unit of Biology (plans/stories-and-courses.md, C2), for age 14 and up.
   One stretch of a cell from the nucleus at the left to the outside at the right, and a protein that is
   made and sent across it.

   The root carries the state (art/stories/README.md):

     data-view    chain, cell     a protein by itself; the cell it is made in
     data-fold    0, 1            the chain laid out; the chain folded
     data-dna     0, 1            the instructions for one protein lit
     data-rna     0 to 4          the copy: made, at the pore, in the cytoplasm, read, gone
     data-ribo    0 to 3          the free ribosome, and how much of a chain it has joined
     data-er      0 to 2          the endoplasmic reticulum; the ribosomes on it
     data-gol     0, 1            the Golgi apparatus
     data-prot    0 to 8          the protein: a chain on the reticulum, folded in it, in a vesicle, at the Golgi
                                  apparatus, in it, in a new vesicle, at the membrane, outside
     data-names   off             the check takes the names away

   Colors as in unit 1 (art/stories/cell.mjs), so that a part met there is known here. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--t-${n})`;
const LIGHT = { paper: "#F4F1E6", ring: "#E6E0CE", ink: "#26304E", er: "#4F86CF", er2: "#BBD5F5", gol: "#E0688C", gol2: "#F9C3D0", ves: "#E9A33B", ves2: "#FCE3B4", ribo: "#33294F", rna: "#D9561F", gold: "#F2B632", goldd: "#C98A1E", steel: "#5C6883", mem: "#3A8C99", mem2: "#A6D8D5", cyto: "#FCEBC5", cyto2: "#F3D7A0", nuc: "#C3ADE8", nucd: "#7455B2", nucl: "#E3D8F6", dna: "#4B3488", out: "#4A7FB8", prot: "#D2487C", glow: "#FFC21F" };
const DARK = { paper: "#1C2540", ring: "#26314F", ink: "#EDEFF7", er: "#5A8AD2", er2: "#27406B", gol: "#E07C9B", gol2: "#6B3049", ves: "#E3A548", ves2: "#5A4526", ribo: "#F6E7BC", rna: "#FF9A66", gold: "#E8AC34", goldd: "#B97E1D", steel: "#8C98B5", mem: "#4FA0AB", mem2: "#1F5A66", cyto: "#2E4257", cyto2: "#243648", nuc: "#8F76C6", nucd: "#C2ADEF", nucl: "#6A53A0", dna: "#F1E9FF", out: "#6FA5DC", prot: "#EE7BA6", glow: "#FFD65A" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--t-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const say = (x, y, t, a = "start", s = 25) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Inter,system-ui,sans-serif" font-size="${s}" font-weight="600" fill="${v("ink")}">${t}</text>`;
const tag = (x, y, n) => `${o("ink", x, y, 17)}<text x="${x}" y="${y + 7.5}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="21" font-weight="700" fill="${v("paper")}">${n}</text>`;

/* ---------- The nucleus, at the left, with one pore toward us ---------- */
const NX = 300, NY = 318, polar = (r, a) => [r1(NX + r * Math.cos((a * Math.PI) / 180)), r1(NY + r * Math.sin((a * Math.PI) / 180))];
const arc = (r, a, b) => `M${polar(r, a).join(" ")}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${polar(r, b).join(" ")}`;
/* Its pores: the one the copy leaves by, wide enough to follow, and others, as there are many. */
const PORES = [[-23, -9], [104, 111], [152, 159], [200, 207], [246, 253], [292, 299]];
const WALLS = PORES.map(([, b], i) => [b, i + 1 < PORES.length ? PORES[i + 1][0] : 360 + PORES[0][0]]);
const THREADS = ["M176 214q26-34 58-8t54-20t52 24", "M150 330q30-24 58 4t56-12t60 14t48-16", "M190 440q32-26 60 2t58-16t62 10"];
const NUC = `${o("nuc", NX, NY, 196)}${[["nucd", 7, 207], ["nucl", 9, 199], ["nucd", 7, 191]].map(([c, w, rad]) => l(c, w, WALLS.map(([a, b]) => arc(rad, a, b)).join(""))).join("")}${l("nucd", 7, PORES.flat().map((a) => `M${polar(191, a).join(" ")}L${polar(207, a).join(" ")}`).join(""))}
${l("dna", 9, THREADS.join(""))}${k("t-gene", l("glow", 21, "M330 262q34-26 62 0t54-14") )}${l("dna", 9, "M330 262q34-26 62 0t54-14")}`;

/* ---------- The endoplasmic reticulum: folded sheets around the nucleus ---------- */
const SHEETS = [[238, 12, 74], [276, 8, 68], [314, 6, 62]];
const RIBS = SHEETS.flatMap(([r, a, b], i) => Array.from({ length: 7 - i }, (_, j) => polar(r + 14, a + 7 + (j * (b - a - 14)) / (6 - i))));
const ER = `${SHEETS.map(([r, a, b]) => l("er", 25, arc(r, a, b))).join("")}${l("er", 15, `${arc(257, 73, 79)}M${polar(238, 74).join(" ")}L${polar(276, 68).join(" ")}M${polar(276, 8).join(" ")}L${polar(314, 6).join(" ")}M${polar(210, 40).join(" ")}L${polar(238, 40).join(" ")}`)}${SHEETS.map(([r, a, b]) => l("er2", 11, arc(r, a, b))).join("")}`;

/* ---------- The Golgi apparatus ---------- */
const SACS = [[-52, 56], [-26, 68], [0, 74], [26, 66], [50, 50]];
const GOLGI = g("translate(720 318)", SACS.map(([x, h]) => `${l("gol", 22, `M${x - 12} ${-h}Q${x + 16} 0 ${x - 12} ${h}`)}${l("gol2", 9, `M${x - 12} ${-h}Q${x + 16} 0 ${x - 12} ${h}`)}`).join(""));

/* ---------- The membrane and the outside ---------- */
const EDGE = "M858-60C876 90 880 210 874 330S858 560 842 700";
const OUT = `${p("paper", `${EDGE}L2700 700V-60Z`)}<path fill="none" stroke="${v("mem")}" stroke-width="22" d="${EDGE}"/><path fill="none" stroke="${v("mem2")}" stroke-width="7" d="${EDGE}"/>`;

/* ---------- The protein, the copy, and what carries them ---------- */
const BEADS = [[-20, 6], [-6, -14], [14, -16], [24, 0], [10, 12], [-4, 20], [-22, 24], [6, -2], [26, 18]];
const FOLDED = `${l("steel", 5, `M${BEADS.map((b) => b.join(" ")).join("L")}`)}${BEADS.map(([x, y], i) => o(["prot", "gold", "out"][i % 3], x, y, 10.5)).join("")}`;
/* A vesicle has the color of what it came from: the reticulum, and then the Golgi apparatus. */
const VES = (a, b) => `${o(a, 0, 2, 45)}${o(b, 0, 2, 37)}`;
const RNA = l("rna", 8, "M-58 0q15-17 29 0t29 0t29 0t29 0");
const RIBO = `${p("ribo", "M-46-2C-48-38-24-50 2-50C32-50 50-34 46-2Q0 8-46-2Z")}${p("ribo", "M-34 8Q0 16 34 8C38 30 20 38 0 38S-38 30-34 8Z")}`;
const LONG = Array.from({ length: 12 }, (_, i) => [398 + i * 42, 318 + 34 * Math.sin(i * 0.95)]);
const CURL = [[560, 330], [578, 290], [618, 268], [662, 276], [690, 310], [676, 352], [634, 362], [596, 346], [612, 306], [650, 316], [700, 268], [722, 306]];
const chain = (pts, r) => `${l("steel", 9, `M${pts.map((b) => b.map(r1).join(" ")).join("L")}`)}${pts.map(([x, y], i) => o(["prot", "gold", "out"][i % 3], r1(x), r1(y), r)).join("")}`;
const name = (c, t, x, y, a, d, tx, ty) => k(c, `${say(x, y, t, a)}${l("ink", 3, d, ' opacity=".6"')}${o("ink", tx, ty, 6)}`);

export const svg = `<svg class="t-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${p("cyto", "M-1500-900H2700V1700H-1500Z")}${[[600, 70, 16], [700, 560, 14], [820, 120, 12], [560, 590, 12], [790, 500, 15], [120, 60, 18], [70, 560, 14]].map(([x, y, r]) => o("cyto2", x, y, r)).join("")}
${OUT}${k("t-er", ER)}${NUC}${k("t-dots", RIBS.map(([x, y]) => `${o("ribo", x, y, 9)}`).join(""))}${k("t-gol", GOLGI)}
${k("t-rna", RNA)}${k("t-free", `${k("t-grow", `${k("t-b2", `${l("steel", 4, "M0-52L-1-62L6-78L22-92L42-102L62-106")}${[[-1, -62], [6, -78], [22, -92], [42, -102]].map(([x, y], i) => o(["gold", "prot", "out", "gold"][i], x, y, 9)).join("")}`)}${k("t-b1", `${l("steel", 4, "M62-106L80-100")}${o("prot", 62, -106, 9)}${o("out", 80, -100, 9)}`)}`)}${RIBO}${l("rna", 8, "M-74 4q14-13 27 0M47 4q14 13 27 0")}`)}
${k("t-new", `${l("steel", 4, `M${polar(328, 24).join(" ")}l16-6l14-14l18-4l16 8`)}${[[16, -6], [30, -20], [48, -24], [64, -16]].map(([x, y], i) => o(["gold", "prot", "out", "gold"][i], polar(328, 24)[0] + x, polar(328, 24)[1] + y, 9)).join("")}${o("ribo", ...polar(328, 24), 12)}`)}
${k("t-open", `${p("paper", "M886 320H858C808 326 808 412 858 418H886Z")}${l("gol", 8, "M862 320C806 326 806 412 862 418")}`)}
${k("t-prot", `${k("t-va", VES("er", "er2"))}${k("t-vb", VES("gol", "gol2"))}${FOLDED}`)}
${k("t-tags", `${k("t-g1", tag(0, -26, 1))}${k("t-g2", tag(700, 158, 2))}${k("t-g3", tag(...polar(338, 52), 3))}${k("t-g4", tag(720, 224, 5))}${k("t-g5", tag(0, 62, 4))}`)}
${say(838, 612, "Not to scale", "end", 21)}
${k("t-names", `${say(96, 92, "Nucleus")}${k("t-l0", `${say(236, 566, "DNA", "end")}${l("ink", 3, "M248 558L280 446", ' opacity=".6"')}${o("ink", 280, 446, 6)}`)}${name("t-l1", "Messenger RNA", 1000, 70, "start", "M988 62L666 138", 666, 138)}${name("t-l8", "Messenger RNA", 1000, 70, "start", "M988 62L540 250", 540, 250)}${name("t-l2", "Ribosome", 1000, 134, "start", "M988 126L652 160", 652, 160)}${k("t-l3", `${say(1000, 540, "Endoplasmic")}${say(1000, 570, "reticulum")}${l("ink", 3, "M988 532L566 508", ' opacity=".6"')}${o("ink", 566, 508, 6)}`)}${name("t-l4", "Golgi apparatus", 1000, 262, "start", "M988 254L764 292", 764, 292)}${name("t-l5", "Vesicle", 1000, 200, "start", "M988 192L672 356", 672, 356)}${name("t-l6", "Vesicle", 1000, 406, "start", "M988 398L822 374", 822, 374)}${k("t-l7", say(1000, 330, "Outside the cell"))}`)}
${k("t-alone", `${p("paper", "M-1500-900H2700V1700H-1500Z")}${o("ring", 630, 318, 304)}${o("paper", 630, 318, 290)}${k("t-long", chain(LONG, 19))}${k("t-curl", chain(CURL, 22))}`)}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".t-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
/* Where the protein is, step by step. */
const PATH = { 2: [560, 470, 0.85], 3: [640, 374, 0.95], 4: [650, 330, 0.9], 5: [722, 322, 0.95], 6: [812, 372, 0.82], 7: [852, 369, 0.82], 8: [921, 350, 0.62] };
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("cyto")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .45s}
:is(.t-curl,.t-gene,.t-rna,.t-free,.t-b1,.t-b2,.t-er,.t-dots,.t-gol,.t-prot,.t-open,.t-va,.t-vb,.t-new,.t-l8,.t-g1,.t-g2,.t-g3,.t-g4,.t-g5,.t-l0,.t-l1,.t-l2,.t-l3,.t-l4,.t-l5,.t-l6,.t-l7){opacity:0}
${on("fold", [1], ".t-curl", "opacity:1;transform:none")}.t-curl{transform:scale(1.3);transform-origin:630px 318px}.t-long{transform-origin:630px 318px}${on("fold", [1], ".t-long", "opacity:0;transform:scale(.5)")}${on("view", ["cell"], ".t-alone", "opacity:0")}${on("view", ["cell"], ":is(.t-l0,.t-l7)", "opacity:1")}
${on("dna", [1], ".t-gene", "opacity:1")}.t-rna{transform:translate(388px,262px)}${on("rna", [1, 2, 3], ":is(.t-rna,.t-g1)", "opacity:1")}${on("rna", [1], ".t-rna", "transform:translate(392px,300px)")}${on("rna", [2], ".t-rna", "transform:translate(492px,262px) rotate(-16deg)")}${on("rna", [3], ".t-rna", "transform:translate(616px,156px)")}.t-g1{transform:translate(392px,352px)}${on("rna", [2], ".t-g1", "transform:translate(478px,236px)")}${on("rna", [3], ".t-g1", "transform:translate(616px,146px)")}${on("rna", [4], ".t-rna", "opacity:0")}${on("rna", [3], ".t-l1", "opacity:1")}${on("rna", [2], ".t-l8", "opacity:1")}
.t-free{transform:translate(616px,40px)}${on("ribo", [1, 2, 3], ".t-free", "opacity:1;transform:translate(616px,176px)")}${on("ribo", [1, 2, 3], ":is(.t-g2,.t-l2)", "opacity:1")}.t-b1{transform:translate(-64px,40px)}${on("ribo", [2, 3], ".t-b1", "opacity:1")}${on("ribo", [3], ".t-b1", "transform:none")}${on("ribo", [3], ".t-b2", "opacity:1")}
${on("er", [1, 2], ":is(.t-er,.t-g3,.t-l3)", "opacity:1")}${on("er", [2], ".t-dots", "opacity:1")}${on("gol", [1], ":is(.t-gol,.t-g4,.t-l4)", "opacity:1;transform:none")}.t-gol{transform:translateX(24px)}
.t-prot{transform:translate(576px,446px) scale(.3)}${Object.entries(PATH).map(([n, [x, y, s]]) => on("prot", [n], ".t-prot", `opacity:1;transform:translate(${x}px,${y}px) scale(${s})`)).join("")}${on("prot", [1], ".t-new", "opacity:1")}${on("prot", [3, 4], ".t-va", "opacity:1")}${on("prot", [6], ".t-vb", "opacity:1")}${on("prot", [3], ":is(.t-g5,.t-l5)", "opacity:1;transform:translate(640px,378px)")}${on("prot", [3], ".t-l5", "transform:none")}${on("prot", [6], ".t-g5", "opacity:1;transform:translate(812px,378px)")}${on("prot", [6], ".t-l6", "opacity:1")}
${on("prot", [7], ".t-open", "opacity:1")}
${S}${at("box", "cover")} .t-tags{opacity:0}${S}:is(${at("box", "narrow", "cover")},${at("names", "off")}) .t-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The unit ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "making-proteins", title: "Making proteins", after: "", ages: "Age 14 and up", grain: "line",
  about: "How a cell makes a protein from the instructions in its DNA, and sends some proteins out.",
  start: { set: { view: "chain", fold: 0, dna: 0, rna: 0, ribo: 0, er: 0, gol: 0, prot: 0 }, look: "A round field of view with a chain of twelve small beads in three colors laid across it." },
  pages: [
    { lines: ["Proteins are made of chains of small parts called amino acids, folded into shape."], beats: [
      b(0, 10, { fold: 0 }, "The chain is a protein laid out, and each bead is one amino acid. It is cut short here. Many proteins have hundreds."),
      b(0, 13, { fold: 1 }, "The chain folds up into a small knot of beads.", "A protein: a chain of beads folded into a small knot.", "pop", 4)] },
    { lines: ["In the nucleus, the cell copies the instructions for a protein from DNA into RNA."], beats: [
      b(0, 2, { view: "cell" }, "The view opens on part of a cell. The nucleus is at the left, and the cell membrane at the right.", "", "turn"),
      b(0, 11, { dna: 1 }, "One stretch of DNA lights up in the nucleus.", "", "pop", 2),
      b(0, 14, { rna: 1 }, "A short wavy strand is made beside it: part 1, the copy.", "Part of a cell. In the nucleus one stretch of DNA is lit, and beside it is part 1, a short wavy strand of RNA.", "pop", 5)] },
    { lines: ["The copy is messenger RNA, and it leaves through pores in the nuclear membrane."], beats: [
      b(0, 9, { dna: 0, rna: 2 }, "The strand slips out by a pore, one of many in the nuclear membrane. The DNA stays behind.", "", "pop", 2),
      b(0, 13, { rna: 3 }, "It comes to rest in the cytoplasm.", "The messenger RNA, part 1, lies in the cytoplasm outside the nucleus. The DNA is still inside.", "pop", 4)] },
    { lines: ["In the cytoplasm, a ribosome reads the copy and joins amino acids in order."], beats: [
      b(0, 4, { rna: 4, ribo: 1 }, "Part 2, a ribosome, closes about the strand like the two halves of a bun.", "", "pop"),
      b(0, 11, { ribo: 2 }, "Beads begin to join above it, one after another.", "", "pop", 3),
      b(0, 13, { ribo: 3 }, "Six beads are now joined in a chain.", "Part 2, a ribosome, sits on the messenger RNA in the cytoplasm. A chain of six amino acids grows from it.", "pop", 5)] },
    { lines: ["Some ribosomes sit on the endoplasmic reticulum, a network of membranes joined to the nucleus."], beats: [
      b(0, 6, { ribo: 0, er: 1 }, "Part 3, the endoplasmic reticulum: three long folds that curve around the nucleus.", "", "pop"),
      b(0, 14, { er: 2 }, "Small dots cover the folds. They are ribosomes.", "Part 3, the endoplasmic reticulum, curves around the lower side of the nucleus in three folds, dotted with ribosomes.", "pop", 3)] },
    { lines: ["Proteins made there move through it, many bound for the cell membrane or outside."], beats: [
      b(0, 0, { prot: 1 }, "A new chain grows from a ribosome on the outermost fold.", "", "pop", 2),
      b(0, 5, { prot: 2 }, "It passes inside, and there it folds into shape.", "A folded protein is inside the endoplasmic reticulum.", "low")] },
    { lines: ["Small sacs called vesicles carry them to the Golgi apparatus, a stack of flat sacs."], beats: [
      b(0, 3, { prot: 3 }, "Part 4, a vesicle, buds off with the protein inside: a small round bubble.", "", "pop", 3),
      b(0, 9, { gol: 1, prot: 4 }, "It comes to part 5, the Golgi apparatus, five curved sacs side by side.", "The vesicle with its protein touches part 5, the Golgi apparatus, a stack of five curved sacs between the nucleus and the edge of the cell.", "pop", 5)] },
    { lines: ["There the proteins are finished and packed into new vesicles."], beats: [
      b(0, 4, { prot: 5 }, "The protein passes through the sacs.", "", "low"),
      b(0, 9, { prot: 6 }, "It comes out on the far side in a new vesicle.", "A new vesicle with the protein inside has left the Golgi apparatus and is close to the cell membrane.", "pop", 4)] },
    { lines: ["Some vesicles then join the cell membrane and let their proteins out."], beats: [
      b(0, 6, { prot: 7 }, "The vesicle meets the membrane and opens to the outside.", "", "low"),
      b(0, 11, { prot: 8 }, "The protein is out of the cell.", "The path the protein took to leave the cell: part 3, the endoplasmic reticulum; part 5, the Golgi apparatus; and the protein, now outside the cell membrane. The nucleus still holds its DNA.", "bright")] },
  ],
  cover: { view: "cell", fold: 1, dna: 0, rna: 3, ribo: 0, er: 2, gol: 1, prot: 6 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
