/* Eating: the fourth unit of The body (plans/the-body.md), drawn second, on the sheet and in the manner of the heart (heart.mjs).

   One bite of a sandwich goes the whole way, from the mouth to the end of the long tube. The body faces the reader and the
   head is turned to its side, so the liver is at the reader's left. The parts are flat shapes laid on an outline: nothing is
   cut open, and the figure is the same from the first picture to the last. No food is marked as good or bad, and there is
   no number anywhere.

   What the bite is made of has a shape as well as a color: starch is a chain of round beads, protein a chain of square
   blocks, and fat one piece, of a short bar and three strips. Each comes apart only where a page says that it does. A few
   crumbs never do.

   The state, on the root:
     data-view    fig, head, parts, pipe, gut, belly, wall
     data-at      wait, teeth, back, throat, eso, mid, gone     where the bite is
     data-wet     0, 1             saliva in the mouth
     data-loose   0, 1             a few beads of the starch are off
     data-flap    0, 1             the flap is folded over the windpipe
     data-push    0, 1             the bite farther down the piece of the esophagus
     data-sig     0, 1             the brain's signal
     data-ring    0, 1             the ring above the stomach is open
     data-mix     0, 1, 2          the bite above the ring; in the stomach, mixed; and the protein, near
     data-lit     0, small, in, three, juice, large, all     what is lit in the belly
     data-step    0, 1             the small parts go through the wall
     data-tract   0, 1             the whole tract is lit on the figure
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--et-${n})`;
const LIGHT = { page: "#F1EFE8", ink: "#2A3148", wallp: "#C6D5CB", wallpd: "#B5C7BB", paper: "#FBF8EF", paperd: "#E1DACA", tape: "#E6D9A8", skin: "#EADFD3", skind: "#B7A797",
  gut: "#D98D80", gutd: "#B5685C", lum: "#F7DDD0", lumd: "#EBC4B4", big: "#C9807F", bigd: "#A05D5E", bigl: "#E3A9A3", tongue: "#CF6F6C", tongued: "#AE5452", tooth: "#FFFDF6", toothd: "#D3CBB8", air: "#DCECF2", aird: "#9DBBC8",
  liver: "#A5523F", liverd: "#7F3A2B", gall: "#7FA04E", galld: "#5E7B35", panc: "#E2B45C", pancd: "#B98A34", sal: "#8EC5DE", sald: "#4F93B3", acid: "#E9D25F", acidd: "#B79E2C",
  bread: "#E3B878", breadd: "#B98848", leaf: "#86AE58", red: "#D2534A", redd: "#A2352F", lymph: "#D9DFA4", lymphd: "#A3AA64", star: "#F0B93B", stard: "#A87610", pro: "#4FB3A2", prod: "#1F6E62", vein: "#5B86C2", veind: "#41679D", lip: "#DDA99C", lipd: "#B07A6E", gum: "#E3A19A", gumd: "#B86F69", fat: "#E8875A", fatd: "#A9522A", gly: "#9A7BB8", glyd: "#69508A", cell: "#F3D3C6", nuc: "#C08C86", brain: "#E3B3B0", braind: "#BC8583", sig: "#F2C14A" };
const DARK = { page: "#1F2A33", ink: "#EDF1F8", wallp: "#43574F", wallpd: "#3A4C45", paper: "#D9D4C5", paperd: "#B5AE9D", tape: "#B9AC7E", skin: "#CBBDAF", skind: "#93836F",
  gut: "#BE776B", gutd: "#96534A", lum: "#DDBFB1", lumd: "#CCA595", big: "#AE6B6A", bigd: "#834A4B", bigl: "#C98F8A", tongue: "#B25C59", tongued: "#8E4341", tooth: "#EFEADD", toothd: "#B5AD9A", air: "#B9CFD8", aird: "#7E9DAB",
  liver: "#8C4435", liverd: "#672D21", gall: "#6E8C43", galld: "#4E682B", panc: "#C69B4B", pancd: "#94702B", sal: "#77AEC7", sald: "#3F7D9B", acid: "#CDB84F", acidd: "#948023",
  bread: "#C9A066", breadd: "#98703B", leaf: "#73984A", red: "#BC463E", redd: "#8C2C27", lymph: "#BFC68B", lymphd: "#868D50", star: "#DDA82F", stard: "#8C620C", pro: "#419788", prod: "#175A50", vein: "#4A73AC", veind: "#345585", lip: "#B58277", lipd: "#8A574D", gum: "#C38882", gumd: "#985A55", fat: "#CF754B", fatd: "#8E4322", gly: "#8469A1", glyd: "#564073", cell: "#D6B6A9", nuc: "#A17570", brain: "#C49794", braind: "#9A6967", sig: "#DDAF3F" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--et-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b2, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b2)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="et-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);
const DROP = (c, d, x, y, z = 1) => at(x, y, z, ps(c, d, 2.4, "M0-13C5-5 9 0 9 6A9 9 0 0 1-9 6C-9 0-5-5 0-13Z"));

/* ---------- What the bite is made of ---------- */
const BEAD = (x, y, r = 11) => o("star", x, y, r, ` stroke="${v("stard")}" stroke-width="${r1(r / 4)}"`);
const BLOCK = (x, y, r = 10, a = 0) => g(`translate(${r1(x)} ${r1(y)}) rotate(${a})`, rect("pro", -r, -r, 2 * r, 2 * r, r / 4, ` stroke="${v("prod")}" stroke-width="${r1(r / 3.6)}"`));
const BAR = (x, y, z = 1, a = 0) => at(x, y, z, rect("gly", -9, -28, 18, 56, 7, ` stroke="${v("glyd")}" stroke-width="3"`), a);
const STRIP = (x, y, z = 1, a = 0) => at(x, y, z, l("fatd", 16, "M0 0C10-12 20-12 30 0S50 12 60 0S80-12 90 0") + l("fat", 10, "M0 0C10-12 20-12 30 0S50 12 60 0S80-12 90 0"), a);
const chain = (pts, one, c, w) => l(c, w, `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`) + pts.map(([x, y]) => one(x, y)).join("");
const wave = (n, x, y, dx, hi) => [...Array(n)].map((_, i) => [x + i * dx, y + Math.sin(i * 0.95) * hi]);
const FATP = (x, y, z = 1, a = 0) => at(x, y, z, STRIP(12, -20) + STRIP(12, 0) + STRIP(12, 20) + BAR(0, 0), a);
const CRUMB = (x, y, z = 1) => at(x, y, z, ps("bread", "breadd", 3, "M-14-4L-4-13L10-10L15 3L4 12L-10 9Z"));
/* The bite itself, moist and small, and the sandwich that it is of. */
const LUMP = `${ps("bread", "breadd", 3.4, "M-24-6C-22-20-6-22 4-20C20-19 27-8 25 4C22 18 8 21-6 19C-20 18-27 8-24-6Z")}${o("star", -10, -6, 4)}${o("star", -2, -9, 4)}${rect("pro", 6, -8, 8, 8, 2)}${rect("fat", -12, 5, 14, 6, 3)}${o("leaf", 10, 8, 4)}`;
const SANDW = `${l("leaf", 7, "M-34 1C-26 7-18-2-8 3S14-1 34 3")}${rect("star", -33, -6, 67, 6, 1)}${ps("bread", "breadd", 3, "M-36-20C-38-23-34-25-30-23H30C35-25 38-22 36-18V-7H-36Z")}${ps("bread", "breadd", 3, "M-36 6H36V17C38 21 34 23 30 21H-30C-35 23-38 20-36 17Z")}`;

/* ---------- The sheet on the wall, and the figure, with its head turned ---------- */
const LIMBS = "M584 196C552 236 536 300 522 392M676 196C708 236 724 300 738 392M606 372C604 440 600 500 598 574M654 372C656 440 660 500 662 574";
const TORSO = "M572 170C592 152 616 150 616 132V120H644V132C644 150 668 152 688 170C700 210 684 290 676 388C650 398 610 398 584 388C576 290 560 210 572 170Z";
const HEADP = "M630 36C660 36 677 56 677 82C677 108 660 128 632 128C614 129 600 122 596 112C593 107 597 104 593 101C590 98 594 95 592 91L582 88C580 84 587 76 589 68C592 48 608 36 630 36Z";
const OUTL = (c, w) => `<g fill="${v(c)}" stroke="${v(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="${HEADP}"/><path d="${TORSO}"/><path fill="none" stroke-width="${34 + w}" d="${LIMBS}"/><ellipse cx="588" cy="590" rx="24" ry="10"/><ellipse cx="672" cy="590" rx="24" ry="10"/><circle cx="520" cy="404" r="19"/><circle cx="740" cy="404" r="19"/></g>`;
const SHEET = (s) => `${FULL("wallp")}${[...Array(22)].map((_, i) => rect("wallpd", -60 + i * 66, -900, 3, 2600)).join("")}${rect("wallpd", 408, 18, 452, 600, 6)}${rect("paper", 402, 10, 452, 600, 6)}${s}${g("rotate(-8 420 22)", rect("tape", 386, 8, 70, 22, 2, ' opacity=".9"'))}${g("rotate(9 836 22)", rect("tape", 800, 8, 70, 22, 2, ' opacity=".9"'))}`;
const TWAY = "M596 101C612 100 626 100 630 116V236", TSMALL = `M622 280C608 280 606 294 616 294${[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = 294 + i * 8; return i % 2 ? `H616C607 ${y} 607 ${y + 8} 616 ${y + 8}` : `H649C658 ${y} 658 ${y + 8} 649 ${y + 8}`; }).join("")}H616C608 350 604 354 602 358`, TLARGE = "M600 360V290C600 280 606 278 614 279H652C664 278 668 284 667 294V352C667 366 650 362 640 366C632 369 630 376 630 390";
const TSTOM = "M626 232H637C644 226 666 228 667 248C668 270 648 286 624 284V272C636 272 640 266 636 256C632 248 627 244 626 232Z";
const TRACT = (a, d, w = 0) => `${l(d, 13 + w, TLARGE)}${l(a, 9 + w, TLARGE)}${l(d, 6.6 + w, TSMALL)}${l(a, 3.4 + w, TSMALL)}${ps(a, d, 2.4, TSTOM)}${l(d, 11 + w, TWAY)}${l(a, 7 + w, TWAY)}`;
/* The parts of the body that use the nutrients: cells in the head, the arms, and the legs, drawn far too large, each with a small part that has come to it. */
const USERS = [[648, 60], [560, 236], [700, 236], [546, 288], [716, 288], [532, 344], [728, 344], [604, 424], [656, 424], [602, 484], [660, 484], [600, 544], [660, 544]];
const USER = (x, y, i) => `${o("cell", x, y, 13, ` stroke="${v("nuc")}" stroke-width="2.4"`)}${o("nuc", x + 5, y + 4, 3.4)}${at(x - 4, y - 3, 1, i % 3 === 0 ? BEAD(0, 0, 4.2) : i % 3 === 1 ? BLOCK(0, 0, 3.6, 20) : at(-6, 0, 0.14, STRIP(0, 0)))}`;
const FIG = k("fig", SHEET(`${OUTL("skind", 7)}${OUTL("skin", 0)}${o("ink0", 606, 74, 4.2)}${l("ink0", 3, "M596 104C600 107 604 107 608 105")}
${k("brainy", `${ps("brain", "braind", 3, "M612 66C608 48 626 40 640 44C658 44 668 58 666 72C664 86 650 90 640 86C630 90 616 84 612 66Z")}${l("braind", 2.4, "M624 56C632 52 636 62 644 58M632 74C640 68 648 76 656 68")}<path d="M642 88C652 120 650 150 638 176" fill="none" stroke="${v("sig")}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/><path d="M640 160L636 182L654 172" fill="none" stroke="${v("sig")}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)}
${k("pale", TRACT("lum", "gut"))}${k("bright", TRACT("gut", "gutd", 1))}
${k("fwait", at(556, 100, 0.52, SANDW))}${k("fmid", `<circle cx="630" cy="190" r="17" fill="none" stroke="${v("ink0")}" stroke-width="7"/><circle cx="630" cy="190" r="17" fill="none" stroke="${v("white")}" stroke-width="4"/>${at(630, 190, 0.5, LUMP)}`)}
${k("fgone", USERS.map(([x, y], i) => USER(x, y, i)).join("") + ARROW(630, 404, 90, 34, 9))}`));

/* ---------- The head, large, from its side ---------- */
const GLAND = (x, y, a, z = 1) => at(x, y, z, [[-16, 0], [0, -9], [14, 0], [0, 9], [-4, -1]].map(([q, r]) => o("sal", q, r, 11, ` stroke="${v("sald")}" stroke-width="2.4"`)).join(""), a);
const TEETH = (y, down) => [0, 1, 2, 3, 4, 5].map((i) => { const x = 450 + i * 25, h = i < 2 ? 27 : 23; return rect("tooth", x, down ? y : y - h, 22, h, 6, ` stroke="${v("toothd")}" stroke-width="2.4"`); }).join("");
const TNG = "M470 330C478 296 540 288 596 290C642 294 662 330 658 392C640 424 590 430 556 408C518 392 476 372 470 330Z", TNGB = "M486 332C500 306 556 298 590 276C628 256 662 284 662 344C664 376 660 390 656 396C638 426 594 430 556 408C522 392 484 370 486 332Z";
const HEAD = k("head", `${FULL("page")}
${ps("skin", "skind", 7, "M620 -300C500 -120 452 30 440 100C436 130 404 168 388 196C384 210 412 214 424 218C426 230 412 240 408 252C410 264 424 266 432 272C420 280 412 292 414 304C420 316 432 316 434 326C424 346 432 380 456 396C500 420 570 424 604 440C616 500 606 580 600 900H900C890 620 900 480 930 380C980 240 980 60 900 -300Z")}
${p("skind", "M900 -300C980 60 980 240 930 380C900 480 890 620 900 900H846C842 620 852 470 884 370C930 240 930 60 846 -300Z", ' opacity=".38"')}${p("skind", "M456 396C500 420 570 424 604 440C616 500 606 580 600 900H634C642 600 642 500 630 452C600 422 520 408 440 376C442 386 448 392 456 396Z", ' opacity=".38"')}
${o("ink0", 498, 84, 9)}${l("skind", 6, "M470 54C486 42 506 42 522 52")}
${ps("skin", "skind", 6, "M838 96C872 84 900 110 894 146C890 172 870 180 866 204C862 226 836 230 828 210C820 180 818 112 838 96Z")}${l("skind", 5, "M838 120C858 112 874 126 868 146C862 160 850 166 850 184")}
${ps("lumd", "gutd", 4, "M418 209C430 190 446 158 482 146C540 130 640 132 700 150V214C660 190 560 172 500 182C470 188 444 208 418 209Z")}
${ps("lum", "lumd", 5, "M428 262C450 250 470 236 500 224C560 206 640 210 672 236C676 220 676 170 690 150H748C756 200 762 330 772 392C784 420 786 460 786 900H736C736 520 736 470 730 440C728 424 716 414 706 414V900H660V440C660 420 644 412 630 408C560 390 440 330 428 276Z")}
${ps("air", "aird", 5, "M660 438C660 420 672 414 684 414C698 414 710 422 710 438V900H660Z")}${[470, 506, 542, 578, 614].map((y) => l("aird", 6, `M668 ${y}H702`)).join("")}
${ps("gum", "gumd", 3, "M446 250C450 230 474 220 510 216H590C608 218 612 236 606 248H450Z")}${k("tfront", ps("tongue", "tongued", 5, TNG))}${k("tback", ps("tongue", "tongued", 5, TNGB))}
${GLAND(518, 400, 14, 0.62)}${GLAND(646, 238, -10, 0.8)}
${ps("gum", "gumd", 3, "M448 314H606C614 326 606 342 592 344C540 350 482 348 456 338C446 332 444 320 448 314Z")}${TEETH(264, 0)}${TEETH(300, 1)}${ps("lip", "lipd", 4, "M423 230C408 236 401 248 408 257C418 265 438 262 448 254C446 244 436 232 423 230Z")}${ps("lip", "lipd", 4, "M420 290C409 294 407 304 414 311C424 317 440 313 448 303C446 295 434 289 420 290Z")}
${k("wetd", [[520, 336], [556, 330], [632, 244], [612, 256], [498, 288], [566, 284], [632, 274]].map(([x, y], i) => DROP("sal", "sald", x, y, i > 3 ? 0.7 : 0.9)).join(""))}
${k("up", ps("tongued", "ink0", 3, "M658 412C652 384 654 358 666 338C678 354 680 388 674 412Z"))}${k("down", ps("tongued", "ink0", 3, "M654 400C676 390 712 396 726 416C708 424 676 422 654 416Z"))}
${k("bteeth", [[482, 282, 0], [510, 281, 60], [540, 283, 120], [572, 281, 200]].map(([x, y, a]) => at(x, y, 0.42, LUMP, a)).join(""))}${k("bback", at(690, 262, 0.9, LUMP))}${k("bthroat", at(728, 334, 0.9, LUMP))}${k("beso", at(761, 512, 0.84, LUMP, 70))}
${k("sandy", at(330, 268, 0.95, SANDW))}`);

/* ---------- What the bite is made of, near ---------- */
const S1 = wave(17, 386, 150, 30, 26), S2 = S1.slice(0, 13);
const P1 = wave(11, 396, 306, 32, 22);
const PARTS = k("parts", `${FULL("lum")}${[[380, 60, 90], [880, 560, 110], [900, 80, 70], [360, 560, 80], [1100, 300, 120], [160, 300, 120]].map(([x, y, r]) => o("lumd", x, y, r, ' opacity=".4"')).join("")}
${k("whole", chain(S1, (x, y) => BEAD(x, y, 17), "stard", 9))}${k("some", `${chain(S2, (x, y) => BEAD(x, y, 17), "stard", 9)}${BEAD(808, 190, 17)}${BEAD(846, 146, 17)}${BEAD(884, 206, 17)}${BEAD(896, 112, 17)}${[[790, 112], [852, 240], [772, 214]].map(([x, y]) => DROP("sal", "sald", x, y, 1.9)).join("")}`)}
<g opacity=".34">${chain(P1, (x, y) => BLOCK(x, y, 15, 8), "prod", 9)}${FATP(480, 470, 1.35, -6)}${CRUMB(740, 440, 1.7)}${CRUMB(800, 500, 1.4)}${CRUMB(700, 520, 1.2)}</g>`);

/* ---------- A piece of the esophagus: the wide place goes down, and the squeeze behind it ---------- */
const WIDE = (y) => { const near = (m, w, h) => h * Math.exp(-(((y - m) / w) ** 2)); return 32 - near(140, 62, 26) + near(272, 74, 42) + near(372, 80, 10); };
const EDGE = [-900, -300, ...Array.from({ length: 70 }, (_, i) => -20 + i * 9), 1500], WAVY = `M${EDGE.map((y) => `${r1(630 - WIDE(y))} ${y}`).join("L")}L${[...EDGE].reverse().map((y) => `${r1(630 + WIDE(y))} ${y}`).join("L")}Z`;
const PIPE = k("pipe", `${FULL("skin")}${rect("gutd", 490, -900, 280, 2600)}${rect("gut", 498, -900, 264, 2600)}${[...Array(20)].map((_, i) => l("gutd", 3, `M502 ${-60 + i * 38}C520 ${-50 + i * 38} 540 ${-50 + i * 38} 552 ${-56 + i * 38}M758 ${-60 + i * 38}C740 ${-50 + i * 38} 720 ${-50 + i * 38} 708 ${-56 + i * 38}`)).join("")}
<g class="et-wavy">${ps("lum", "lumd", 6, WAVY)}${at(630, 266, 2.3, LUMP)}${ARROW(524, 142, 0, 62, 15)}${ARROW(736, 142, 180, 62, 15)}</g>`);

/* ---------- The stomach, with the ring above it ---------- */
const STOM = "M528 186C540 236 596 320 562 384C538 420 480 418 396 404V484C470 500 530 540 606 544C750 552 872 480 894 340C910 220 876 96 764 70C680 54 606 92 592 172Z";
const GUT = k("gut", `${FULL("skin")}
${l("gutd", 124, "M560 -80V170M440 444H-80")}${l("gut", 114, "M560 -80V170M440 444H-80")}${ps("lum", "gutd", 58, STOM)}${ps("lum", "gut", 48, STOM)}${l("lum", 62, "M560 -80V190")}${l("lum", 60, "M470 446H-80")}
<g class="et-churn">${l("gutd", 4, "M640 96C660 120 700 120 716 100M824 180C800 200 800 236 828 250M812 392C780 390 762 414 776 440M650 508C644 480 612 474 596 492")}${[[676, 122], [770, 132], [836, 216], [838, 314], [792, 400], [706, 470], [612, 470], [600, 300]].map(([x, y]) => DROP("acid", "acidd", x, y, 1.25)).join("")}</g>
${k("rshut", `${ps("gutd", "ink0", 3, "M520 158H557V190H520C512 180 512 168 520 158Z")}${ps("gutd", "ink0", 3, "M600 158H563V190H600C608 180 608 168 600 158Z")}`)}${k("ropen", `${ps("gutd", "ink0", 3, "M516 158H532V190H516C508 180 508 168 516 158Z")}${ps("gutd", "ink0", 3, "M604 158H588V190H604C612 180 612 168 604 158Z")}`)}

${k("babove", at(560, 92, 1.12, LUMP))}${k("bthrough", at(584, 236, 1.12, LUMP))}${k("bin", `${at(700, 300, 1.2, LUMP)}${at(752, 360, 0.7, LUMP, 60)}${at(650, 372, 0.8, LUMP, 140)}`)}
${k("lens", `${l("ink0", 4, "M650 372L506 326")}<g transform="translate(-22 104) scale(1)"><circle cx="440" cy="190" r="98" fill="${v("ink0")}"/><circle cx="440" cy="190" r="93" fill="${v("lum")}"/>${chain(wave(5, 362, 176, 26, 14), (x, y) => BLOCK(x, y, 11, 8), "prod", 7)}${BLOCK(500, 210, 11, 30)}${BLOCK(512, 172, 11, -20)}${BLOCK(476, 240, 11, 50)}${DROP("acid", "acidd", 478, 130, 1.2)}${DROP("acid", "acidd", 410, 244, 1.1)}</g>`)}`);

/* ---------- The belly, large ---------- */
const TORSOB = "M420 -300C430 -40 392 60 394 200C396 340 398 440 402 560C404 620 406 700 406 900H854C854 700 856 620 858 560C862 440 864 340 866 200C868 60 830 -40 840 -300Z";
const DUO = "M590 268C556 262 536 284 538 316C540 346 562 354 596 352", COIL = `M596 352C650 350 752 360 752 386C752 404 740 405 728 405${[0, 1, 2, 3, 4, 5].map((i) => { const y = 405 + i * 20; return i % 2 ? `C600 ${y + 6} 670 ${y - 6} 728 ${y}C754 ${y} 754 ${y + 20} 728 ${y + 20}` : `C670 ${y + 6} 600 ${y - 6} 542 ${y}C516 ${y} 516 ${y + 20} 542 ${y + 20}`; }).join("")}C670 531 600 519 542 525C522 525 514 546 500 546`;
const COLON = "M494 548C470 520 480 440 476 384C474 344 500 338 540 350C600 372 690 368 740 338C780 316 800 340 798 384C796 440 812 500 786 548C764 584 712 562 676 572C640 582 632 606 632 720";
const LUMEN = (d, w, c, e) => l(e, w + 8, d) + l(c, w, d);
const BELLY = k("belly", `${FULL("page")}${ps("skin", "skind", 8, TORSOB)}
${k("gpanc", `${ps("panc", "pancd", 4, "M552 322C548 300 570 292 596 300C660 306 720 286 776 258C796 252 806 268 792 284C740 320 660 338 600 340C574 344 556 342 552 322Z")}`)}
${k("gsmall", `${LUMEN(DUO, 24, "gut", "gutd")}${LUMEN(COIL, 10, "gut", "gutd")}${l("gut", 24, DUO)}`)}
${k("glarge", `${LUMEN(COLON, 38, "big", "bigd")}<path d="${COLON}" fill="none" stroke="${v("bigd")}" stroke-width="38" stroke-dasharray="3 31"/>${l("bigl", 6, COLON, ' opacity=".55"')}`)}
${k("gstom", `${l("gutd", 34, "M632 -80V110")}${l("gut", 26, "M632 -80V110")}${ps("gut", "gutd", 5, "M616 108H648C654 74 700 54 744 72C800 96 806 178 772 226C736 278 662 294 590 288V248C640 250 664 236 656 200C650 170 620 150 616 108Z")}`)}
${k("gliver", `${ps("liver", "liverd", 5, "M424 150C420 90 500 56 590 66C650 72 690 92 676 116C650 150 610 160 580 190C548 222 520 262 476 264C436 262 426 204 424 150Z")}${l("liverd", 4, "M592 70C584 110 584 150 576 188")}`)}
${k("ggall", `${l("galld", 12, "M560 262C566 280 552 296 548 320M596 180C590 220 572 240 562 270")}${l("gall", 6, "M560 262C566 280 552 296 548 320M596 180C590 220 572 240 562 270")}${ps("gall", "galld", 4, "M556 254C538 262 516 256 512 238C510 222 526 214 540 224C552 232 560 240 556 254Z")}${l("pancd", 10, "M760 276C700 306 620 320 556 326")}${l("acid", 4, "M760 276C700 306 620 320 556 326")}`)}
${k("gin", [[572, 268], [540, 294], [544, 332], [582, 353]].map(([x, y], i) => at(x, y, 0.42, LUMP, i * 50)).join(""))}
${k("gjuice", [[578, 236, "gall"], [562, 290, "gall"], [549, 328, "gall"], [700, 302, "acid"], [640, 318, "acid"], [586, 326, "acid"]].map(([x, y, c]) => DROP(c, c === "gall" ? "galld" : "acidd", x, y, 0.8)).join("") + `${l("ink0", 4, "M640 404L720 470")}<circle cx="800" cy="506" r="112" fill="${v("ink0")}"/><circle cx="800" cy="506" r="107" fill="${v("lum")}"/>${chain(wave(3, 724, 466, 25, 8), (x, y) => BEAD(x, y, 9), "stard", 6)}${chain([[808, 452], [832, 462]], (x, y) => BEAD(x, y, 9), "stard", 6)}${BEAD(866, 464, 9)}${chain([[720, 516], [744, 522]], (x, y) => BLOCK(x, y, 8.5, 12), "prod", 6)}${chain([[778, 508], [800, 516]], (x, y) => BLOCK(x, y, 8.5, 12), "prod", 6)}${BLOCK(832, 500, 8.5, 30)}${BAR(750, 566, 0.62)}${STRIP(772, 552, 0.62, -10)}${STRIP(768, 572, 0.62, 8)}${STRIP(826, 540, 0.55, 24)}${CRUMB(870, 516, 0.8)}`)}
${k("gwater", `${[[440, 430], [446, 500], [836, 420], [834, 500], [560, 398], [690, 398]].map(([x, y]) => DROP("sal", "sald", x, y, 1.3)).join("")}${ARROW(456, 464, 180, 38, 13)}${ARROW(818, 464, 0, 38, 13)}`)}`);

/* ---------- The wall of the small intestine, near ---------- */
const CELLS = [...Array(17)].map((_, i) => { const x = 20 + i * 76; return `${rect("cell", x, 262, 70, 86, 16, ` stroke="${v("nuc")}" stroke-width="4"`)}${el("nuc", x + 35, 316, 12, 15)}`; }).join("");
const FREE = (list) => list.map(([c, x, y, a = 0]) => (c === "s" ? BEAD(x, y, 13) : c === "a" ? BLOCK(x, y, 11, a) : c === "g" ? BAR(x, y, 0.62, a) : c === "f" ? STRIP(x, y, 0.6, a) : CRUMB(x, y, 1.15))).join("");
const WALLI = k("wall", `${FULL("lum")}${rect("skin", -1500, 340, 4200, 1400)}${CELLS}
${LUMEN("M-1500 452H560C640 452 668 490 668 570V1500", 74, "vein", "veind")}${LUMEN("M2700 452H860C790 452 764 490 764 570V1500", 62, "lymph", "lymphd")}
${FREE([["c", 350, 60], ["c", 900, 210], ["c", 610, 40], ["s", 430, 210], ["a", 800, 70, 20], ["g", 600, 200, 40], ["f", 790, 206, -8]])}
${k("pre", FREE([["s", 380, 140], ["s", 470, 90], ["s", 560, 150], ["a", 420, 40, 10], ["a", 660, 110, 40], ["a", 850, 150, -10], ["f", 700, 50, 12], ["f", 500, 226, -10], ["g", 720, 196, 20], ["s", 900, 60], ["s", 740, 130]]))}
${k("post", `${FREE([["s", 352, 452], ["a", 410, 452, 20], ["s", 470, 452], ["g", 530, 452, 80], ["s", 590, 456], ["a", 646, 496, -10], ["s", 668, 560], ["s", 260, 452], ["a", 200, 452, 30], ["f", 850, 452, 0], ["f", 930, 452, 4], ["f", 1040, 452, -4], ["f", 764, 540, 90], ["s", 450, 304], ["a", 602, 300, 12], ["f", 890, 286, 90]])}${ARROW(398, 226, 90, 176, 15)}${ARROW(550, 226, 90, 176, 15)}${ARROW(830, 226, 90, 186, 15)}`)}`);

const VIEWS = { fig: FIG, head: HEAD, parts: PARTS, pipe: PIPE, gut: GUT, belly: BELLY, wall: WALLI };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.55 + 20; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const NAMES = {
  sal: TAG(530, 446, "saliva"), starch: TAG(470, 226, "starch"), throat: TAG(828, 292, "throat"), two: `${TAG(574, 560, "windpipe")}${TAG(866, 560, "esophagus")}`, flap: `${l("ink0", 3, "M722 412L792 412")}${TAG(866, 420, "epiglottis", 23)}`,
  muscle: `${l("ink0", 3, "M742 72L810 72")}${TAG(856, 80, "muscle")}`, stom: TAG(742, 214, "stomach"), protein: TAG(400, 176, "protein"),
  small: `${TAG(742, 150, "stomach", 23)}${TAG(640, 600, "small intestine")}`, three: `${TAG(488, 130, "liver")}${TAG(404, 300, "gallbladder", 23)}${TAG(842, 250, "pancreas", 23)}`,
  large: TAG(630, 470, "large intestine"), blood: `${TAG(470, 540, "blood", 25)}${TAG(856, 540, "lymph vessel", 22)}`,
};
export const svg = `<svg class="et-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".et-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["brainy", "bright", "fwait", "fmid", "fgone", "tback", "wetd", "down", "bteeth", "bback", "bthroat", "beso", "sandy", "some", "ropen", "babove", "bthrough", "bin", "lens", "churn", "gin", "gjuice", "gwater", "ggall", "post"];
export const css = `${S}{${vars(LIGHT)};--et-ink0:#1B1A2A;--et-white:#FBFAF7}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.et-${n}`).join()},${Object.keys(NAMES).map((n) => `.et-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.et-${n}`, SHOW)).join("")}
${on("at", ["wait"], ":is(.et-fwait,.et-sandy)", SHOW)}${on("at", ["teeth"], ".et-bteeth", SHOW)}${on("at", ["back"], ":is(.et-bback,.et-tback)", SHOW)}${on("at", ["back"], ".et-tfront", HIDE)}${on("at", ["throat"], ".et-bthroat", SHOW)}${on("at", ["eso"], ".et-beso", SHOW)}${on("at", ["mid"], ".et-fmid", SHOW)}${on("at", ["gone"], ".et-fgone", SHOW)}
${on("wet", [1], ".et-wetd", SHOW)}${on("loose", [1], ".et-some", SHOW)}${on("loose", [1], ".et-whole", HIDE)}${on("flap", [1], ".et-down", SHOW)}${on("flap", [1], ".et-up", HIDE)}
${S} g.et-wavy{transition:transform 1.1s ease-in-out}${on("push", [1], ".et-wavy", "transform:translateY(190px)")}
${on("sig", [1], ".et-brainy", SHOW)}${on("tract", [1], ".et-bright", SHOW)}${on("tract", [1], ".et-pale", HIDE)}
${on("ring", [1], ".et-ropen", SHOW)}${on("ring", [1], ".et-rshut", HIDE)}${two("ring", 0, "mix", 0, ".et-babove")}${two("ring", 1, "mix", 0, ".et-bthrough")}${on("mix", [1, 2], ":is(.et-bin,.et-churn)", SHOW)}${on("mix", [2], ".et-lens", SHOW)}
${S} :is(.et-gsmall,.et-glarge,.et-gstom,.et-gliver,.et-gpanc){opacity:.3}${on("lit", ["small", "in", "all"], ":is(.et-gsmall,.et-gstom)", SHOW)}${on("lit", ["three", "juice", "all"], ":is(.et-gliver,.et-gpanc,.et-ggall)", SHOW)}${on("lit", ["three", "juice"], ".et-gsmall", SHOW)}${on("lit", ["large", "all"], ".et-glarge", SHOW)}${on("lit", ["in"], ".et-gin", SHOW)}${on("lit", ["juice"], ".et-gjuice", SHOW)}${on("lit", ["large"], ".et-gwater", SHOW)}
${on("step", [1], ".et-post", SHOW)}${on("step", [1], ".et-pre", HIDE)}
@keyframes et-churn{0%,100%{transform:none}25%{transform:translate(-10px,8px)}50%{transform:translate(8px,-6px)}75%{transform:translate(-6px,-8px)}}${S}.is-live${sel("mix", 1)} :is(.et-churn,.et-bin){animation:et-churn 1.4s ease-in-out 1}
${two("view", "head", "wet", 1, ".et-nsal")}${on("view", ["parts"], ".et-nstarch", SHOW)}${two("view", "head", "at", "throat", ":is(.et-nthroat,.et-ntwo)")}${two("view", "head", "flap", 1, ":is(.et-nflap,.et-ntwo)")}${two("view", "head", "flap", 1, ".et-nthroat", HIDE)}
${on("view", ["pipe"], ".et-nmuscle", SHOW)}${on("view", ["gut"], ".et-nstom", SHOW)}${two("view", "gut", "mix", 2, ".et-nprotein")}${two("view", "belly", "lit", ["small", "in"], ".et-nsmall")}${two("view", "belly", "lit", ["three", "juice"], ".et-nthree")}${two("view", "belly", "lit", "large", ".et-nlarge")}${two("view", "wall", "step", 1, ".et-nblood")}
${S}${sel("names", "off")} .et-names{opacity:0}${S}[data-box="narrow"] .et-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "fig", at: "wait", wet: 0, loose: 0, flap: 0, push: 0, sig: 0, ring: 0, mix: 0, lit: 0, step: 0, tract: 0 };
export const story = {
  id: "eat", title: "Eating", after: "", ages: "Age 11 and up", grain: "line",
  about: "One bite of a sandwich goes the whole way through the body, and comes apart as it goes.",
  start: { set: { ...START }, look: "A large sheet of paper on a wall, with the outline of a person drawn on it. The body faces the reader, and the head is turned to its side. A long tube runs from the mouth down through the body, and winds about in the belly. A bite of a sandwich waits by the mouth." },
  pages: [
    { lines: ["Chewing breaks the food into smaller parts, and saliva makes it moist."], beats: [
      b(0, 5, { view: "head", at: "teeth" }, "The head is large here, and turned to its side. The bite of the sandwich is between the teeth. Teeth are made of a hard material, somewhat like bone.", "", "turn"),
      b(0, 11, { wet: 1 }, "Glands in the mouth make the saliva. It is a digestive juice, and moist food moves on more easily.", "", "pop")] },
    { lines: ["Saliva also begins to break down the starch in the food."], beats: [
      b(0, 7, { view: "parts" }, "Starch is made of many simple sugars, strung together, and is drawn as a chain here. Bread is one of the foods that have it. The pale shapes are other parts of the bite.", "", "turn"),
      b(0, 10, { loose: 1 }, "A substance in the saliva, an enzyme, does this. A few links of the chain have come apart.", "", "pop")] },
    { lines: ["When food is swallowed, the tongue pushes it into the throat."], beats: [
      b(0, 6, { view: "head", wet: 0, at: "back" }, "The tongue has pushed the bite out of the mouth.", "", "turn"),
      b(0, 10, { at: "throat" }, "The throat is a tube for food and for air. It carries food to the esophagus, and air to the windpipe.", "", "low")] },
    { lines: ["A small flap folds over the windpipe, and the food passes into the esophagus."], beats: [
      b(0, 6, { flap: 1 }, "The flap is called the epiglottis. The windpipe is one part of the way that air takes to the lungs.", "", "pop"),
      b(0, 13, { at: "eso" }, "The esophagus is the tube that carries food from the throat to the stomach.", "", "low")] },
    { lines: ["Muscle behind the food squeezes, and muscle in front of it relaxes."], beats: [
      b(0, 4, { view: "pipe" }, "This is a piece of the esophagus, drawn large. A layer of muscle in its wall lets the wall move.", "", "turn"),
      b(0, 11, { push: 1 }, "The squeeze pushes the food forward, and the muscle in front gives it room to move.", "", "low")] },
    { lines: ["This movement is called peristalsis, and it pushes food through the digestive tract."], beats: [
      b(0, 4, { view: "fig", at: "mid", sig: 1 }, "Once a swallow has begun, the rest goes on by itself. The brain signals the muscles of the esophagus.", "", "turn"),
      b(0, 12, { sig: 0, tract: 1 }, "The digestive tract is the long, twisting tube that begins at the mouth. Its organs are hollow, and are joined one after another.", "", "bright")] },
    { lines: ["A ring of muscle relaxes, and lets the food pass into the stomach."], beats: [
      b(0, 4, { view: "gut" }, "The ring is at the end of the esophagus. It usually stays closed.", "", "turn"),
      b(0, 12, { ring: 1 }, "The bite is in the stomach now. The stomach stores the food that has been swallowed.", "", "pop")] },
    { lines: ["The stomach mixes the food with acid and enzymes, which break it down."], beats: [
      b(0, 8, { ring: 0, mix: 1 }, "Glands in the lining of the stomach make these juices. The muscles of the stomach do the mixing.", "", "low"),
      b(0, 12, { mix: 2 }, "Protein begins to be digested here. It is made of smaller building blocks, called amino acids.", "", "pop")] },
    { lines: ["The stomach slowly empties into the small intestine, the next part of the tube."], beats: [
      b(0, 7, { view: "belly", lit: "small" }, "The small intestine is the longest part of the digestive system. It folds many times, and so it fits inside the belly.", "", "turn"),
      b(0, 13, { lit: "in" }, "It does most of the work of digesting the food.", "", "low")] },
    { lines: ["There, juices from the pancreas and the liver help to break down the food."], beats: [
      b(0, 7, { lit: "three" }, "The juice of the liver is called bile, and it helps to digest fats. The gallbladder stores it, and squeezes it out into the small intestine.", "", "turn"),
      b(0, 13, { lit: "juice" }, "The juices come in through small tubes called ducts. The liver, the gallbladder, and the pancreas are not parts of the tube that the food goes through.", "", "pop")] },
    { lines: ["Through the walls of the small intestine, nutrients pass into the blood."], beats: [
      b(0, 6, { view: "wall" }, "Most of the nutrients in food are taken in here. They have been broken into parts that are small enough: simple sugars, amino acids, fatty acids, and glycerol.", "", "turn"),
      b(0, 11, { step: 1 }, "The blood carries sugars and amino acids to the liver, which sends nutrients on to the rest of the body. Fatty acids are taken in by other vessels, those of the lymph system. Blue and green are only this picture's colors for the two.", "", "bright")] },
    { lines: ["The large intestine takes in water, and the waste leaves the body."], beats: [
      b(0, 5, { view: "belly", lit: "large" }, "Waste is made of parts of the food that were not digested, fluid, and old cells from the lining of the tract. As water goes out of it, it turns from a liquid into stool.", "", "turn"),
      b(0, 11, { view: "fig", at: "gone" }, "The lower end of the large intestine stores the stool, and then pushes it out of the body. The long tube ends there.", "The sheet of paper on the wall again, with the outline of the person and the whole of the long tube, from the mouth to its end. The bite of the sandwich is gone. A few cells are drawn large, in the head, the arms, and the legs, and in each is one small part of the bite.", "bright")] },
  ],
  cover: { ...START, view: "belly", lit: "all", at: "gone" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
