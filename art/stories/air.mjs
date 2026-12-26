/* Breathing: the third unit of The body (plans/the-body.md), drawn fourth, on the sheet and in the manner of the heart
   (heart.mjs) and of Eating (eat.mjs).

   One breath, in and out. A small cloud of air goes in by the nose, down the windpipe, along one way of the tree, into one
   air sac, and out again. **There is never a gap round a lung:** the dome of the diaphragm covers the lungs' lower edge
   wherever it stands, and the ribs and the lungs move as one. Nothing goes round and round: a picture moves once, slowly,
   and stands, so that nobody is led to breathe in time with it. The cloud is pale and has an outline, and is no smoke.
   Oxygen is a round mark and carbon dioxide a square one, and blue and red stand for blood as in the heart's unit.

   The state, on the root:
     data-view    fig, chest, head, sacs, gas     what is seen
     data-dia     0, 1             the diaphragm is tight, and lower
     data-rib     0, 1             the ribs are up and out
     data-dots    0, 1             the line where the dome was
     data-lit     0, dome, lungs, ribs, pipe, tree, lobes, brain, all     what is lit
     data-near    0, 1             the windpipe and its two tubes, near
     data-air     0, wait, near, nose, hollow, voice, pipe, tube, sac, up, out     where the cloud is
     data-step    0, 1             the second part of a picture
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--ai-${n})`;
const LIGHT = { page: "#F1EFE8", wallp: "#C6D5CB", wallpd: "#B5C7BB", paper: "#FBF8EF", paperd: "#E1DACA", tape: "#E6D9A8", skin: "#EADFD3", skind: "#B7A797", inner: "#E3D2C6",
  lung: "#EDBFC0", lungd: "#C48A90", lungl: "#F6D6D5", mus: "#C9726B", musd: "#A04E48", heart: "#B9544B", heartd: "#8E3932", bone: "#FBF6EA", boned: "#BDB094", pipe: "#DCECF2", piped: "#86AEBF", ring: "#A9C6D2", brain: "#E3B3B0", braind: "#BC8583",
  hollow: "#EBC4B4", hollowd: "#B5685C", throat: "#F7DDD0", throatd: "#EBC4B4", tongue: "#CF6F6C", tongued: "#AE5452", gum: "#E3A19A", gumd: "#B86F69", tooth: "#FFFDF6", toothd: "#D3CBB8", lip: "#DDA99C", lipd: "#B07A6E",
  air: "#F4FBFE", aird: "#5E93AB", warm: "#FBE3CF", blue: "#5B86C2", blued: "#41679D", red: "#C9483F", redd: "#A2352F", cellr: "#C2382F", cellb: "#8E2F3B", oxy: "#F5FBFF", co: "#4A4F63" };
const DARK = { page: "#1F2A33", wallp: "#43574F", wallpd: "#3A4C45", paper: "#D9D4C5", paperd: "#B5AE9D", tape: "#B9AC7E", skin: "#CBBDAF", skind: "#93836F", inner: "#BCA99C",
  lung: "#CFA0A2", lungd: "#9C6A70", lungl: "#DCB7B7", mus: "#AC5A54", musd: "#833C37", heart: "#9C443C", heartd: "#722C26", bone: "#E8E1D0", boned: "#9D9075", pipe: "#B9CFD8", piped: "#668C9C", ring: "#8FAEBB", brain: "#C49794", braind: "#9A6967",
  hollow: "#CCA595", hollowd: "#96534A", throat: "#DDBFB1", throatd: "#CCA595", tongue: "#B25C59", tongued: "#8E4341", gum: "#C38882", gumd: "#985A55", tooth: "#EFEADD", toothd: "#B5AD9A", lip: "#BF9085", lipd: "#8F6156",
  air: "#E3F0F5", aird: "#47788E", warm: "#EBCDB5", blue: "#4A73AC", blued: "#345585", red: "#B63F37", redd: "#8C2C27", cellr: "#A82E27", cellb: "#7A2833", oxy: "#EAF3F8", co: "#363B4A" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ai-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${a})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="ai-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);

/* The little of the air that is followed. */
const PUFF = "M-26 12C-38 10-38-8-25-10C-24-24-6-28 2-18C12-26 28-18 25-6C38-4 37 13 24 13C16 20 2 20-3 14C-10 20-22 19-26 12Z";
const CLOUD = (warm = 0) => ps(warm ? "warm" : "air", "aird", 5, PUFF) + l("aird", 3, "M-14 0C-10-6-2-6 1-1M8 4C12 0 18 1 19 5", ' opacity=".55"');

/* ---------- The sheet on the wall, and the figure, with its head turned ---------- */
const LIMBS = "M584 196C552 236 536 300 522 392M676 196C708 236 724 300 738 392M606 372C604 440 600 500 598 574M654 372C656 440 660 500 662 574";
const TORSO = "M572 170C592 152 616 150 616 132V120H644V132C644 150 668 152 688 170C700 210 684 290 676 388C650 398 610 398 584 388C576 290 560 210 572 170Z";
const HEADP = "M630 36C660 36 677 56 677 82C677 108 660 128 632 128C614 129 600 122 596 112C593 107 597 104 593 101C590 98 594 95 592 91L582 88C580 84 587 76 589 68C592 48 608 36 630 36Z";
const OUTL = (c, w) => `<g fill="${v(c)}" stroke="${v(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="${HEADP}"/><path d="${TORSO}"/><path fill="none" stroke-width="${34 + w}" d="${LIMBS}"/><ellipse cx="588" cy="590" rx="24" ry="10"/><ellipse cx="672" cy="590" rx="24" ry="10"/><circle cx="520" cy="404" r="19"/><circle cx="740" cy="404" r="19"/></g>`;
const SHEET = (s) => `${FULL("wallp")}${[...Array(22)].map((_, i) => rect("wallpd", -60 + i * 66, -900, 3, 2600)).join("")}${rect("wallpd", 408, 18, 452, 600, 6)}${rect("paper", 402, 10, 452, 600, 6)}${s}${g("rotate(-8 420 22)", rect("tape", 386, 8, 70, 22, 2, ' opacity=".9"'))}${g("rotate(9 836 22)", rect("tape", 800, 8, 70, 22, 2, ' opacity=".9"'))}`;
const BRAINP = "M608 60C607 47 624 39.5 640 40C660 40 674 54 672 69C671 77 667 80 669 86C671 95 661 101 654 97C649 94 650 88 644 86C638 86 632 86 628 81C622 81 619 78 618 73C611 71 608 67 608 60Z";
const BRAIN = `${ps("brain", "braind", 2.4, BRAINP)}${l("braind", 1.8, "M616 54C622 50 626 58 632 53M640 46C646 48 642 56 650 58M660 54C664 60 658 64 664 70M626 68C632 62 638 72 646 66M655 88C659 86 663 88 667 87")}`;
const SMALLL = (c, d) => `${ps(c, d, 2.6, "M620 178C606 172 588 200 582 240C580 256 579 270 579 284C592 274 606 268 620 266C624 240 626 196 620 178Z")}${ps(c, d, 2.6, "M642 178C656 172 674 200 680 240C682 256 683 270 683 284C672 276 660 270 648 267C656 256 654 246 644 238C638 220 636 196 642 178Z")}`;
const FIG = k("fig", SHEET(`${OUTL("skind", 7)}${OUTL("skin", 0)}${k("fbrain", BRAIN)}${o("ink0", 604, 76, 4)}${l("ink0", 3, "M596 105C600 108 604 108 607 106")}
${l("piped", 9, "M600 92C616 88 628 94 630 112V186M630 184L618 200M630 184L644 200")}${l("pipe", 5, "M600 92C616 88 628 94 630 112V186M630 184L618 200M630 184L644 200")}
${k("fpale", SMALLL("lung", "lungd") + l("musd", 7, "M577 288C592 270 612 266 631 268C650 266 670 270 685 288"))}${k("flit", SMALLL("lungl", "ink0") + l("ink0", 12, "M577 288C592 270 612 266 631 268C650 266 670 270 685 288") + l("mus", 7, "M577 288C592 270 612 266 631 268C650 266 670 270 685 288"))}
${k("cwait", at(548, 88, 0.62, CLOUD()))}`));

/* ---------- The chest, large ---------- */
const TORSOB = "M420 -300C430 -40 372 40 372 200C374 340 384 440 392 560C396 620 398 700 398 900H862C862 700 864 620 868 560C876 440 886 340 888 200C888 40 830 -40 840 -300Z";
const RLUNG = "M598 124C560 100 500 168 474 268C456 344 450 430 452 520H608C610 440 604 400 600 336C602 262 618 158 598 124Z", LLUNG = "M664 124C700 100 760 168 786 268C804 344 810 430 808 520H664C680 470 704 446 706 408C704 364 662 352 656 300C650 236 644 158 664 124Z";
const TREE = (w) => [[w, "M630 -120V196"], [w * 0.7, "M630 192L566 248M630 192L698 246"], [w * 0.42, "M566 248L520 262M566 248L556 330M698 246L742 262M698 246L716 322"], [w * 0.28, "M520 262L500 236M520 262L492 292M556 330L520 350M556 330L574 384M742 262L760 236M742 262L772 294M716 322L752 344M716 322L728 384M566 248L560 190M698 246L704 190"], [w * 0.2, "M492 292L476 322M492 292L508 322M520 350L496 372M520 350L526 390M574 384L560 408M772 294L786 324M772 294L754 316M752 344L776 366M752 344L746 392M560 190L544 172M560 190L576 164M704 190L720 172M704 190L690 164"]];
const TREES = (c, d) => TREE(34).map(([w, q]) => l(d, w + 6, q)).join("") + TREE(34).map(([w, q]) => l(c, w, q)).join("");
const RINGS = [...Array(12)].map((_, i) => l("piped", 5, `M617 ${-40 + i * 19}H643`)).join("") + [[-64, 56], [68, 54]].map(([a, b2]) => [0.3, 0.46, 0.62, 0.78].map((q) => { const n = Math.hypot(a, b2), x = 630 + a * q, y = 192 + b2 * q; return l("piped", 4, `M${r1(x + (b2 / n) * 8)} ${r1(y - (a / n) * 8)}L${r1(x - (b2 / n) * 8)} ${r1(y + (a / n) * 8)}`); }).join("")).join("");
const RIBY = [150, 206, 262, 318, 374, 430], RIBP = (i, m, back) => { const y = RIBY[i], s = i > 2 ? 58 + (i - 2) * 9 : 40, a = [40, 78, 100, 114, 122, 124][i], q = [[s, y - 20], [s + (a + 72 - s) * 0.35, y - 44], [a + 56, y - 26], [a + 72, y + 16]].map(([x, z]) => `${r1(630 + m * x)} ${r1(z)}`); return back ? `L${q[3]}C${q[2]} ${q[1]} ${q[0]}Z` : `M${q[0]}C${q[1]} ${q[2]} ${q[3]}`; };
const SIDES = [-1, 1], RIBS = RIBY.map((_, i) => SIDES.map((m) => RIBP(i, m)).join("")).join(""), BETWEEN = RIBY.slice(1).map((_, i) => SIDES.map((m) => RIBP(i, m) + RIBP(i + 1, m, 1)).join("")).join("");
const FIBERS = RIBY.slice(1).map((y, i) => SIDES.map((m) => [0.18, 0.38, 0.58, 0.78].map((q) => { const s = i > 2 ? 72 : 46, e = [40, 78, 100, 114, 122][i] + 62, x = s + (e - s) * q, z = y - 58 - Math.sin(q * 2.6) * 14 + q * q * 26; return `M${r1(630 + m * x)} ${r1(z)}l${m * -7} 34`; }).join("")).join("")).join("");
const DOMEL = "M440 474C466 410 550 388 630 396C710 388 794 410 820 474";
const LOBES = "M462 366C500 350 560 354 604 330M476 272C520 306 560 300 602 286M792 298C756 330 722 376 706 420";
const CHEST = k("chest", `${FULL("page")}<g class="ai-near">${ps("skin", "skind", 8, TORSOB)}
<g class="ai-cage">
${ps("lung", "lungd", 5, RLUNG)}${ps("lung", "lungd", 5, LLUNG)}${k("lunglit", `${ps("lungl", "ink0", 7, RLUNG)}${ps("lungl", "ink0", 7, LLUNG)}`)}
${ps("heart", "heartd", 5, "M634 306C668 294 702 336 700 384C698 428 668 452 648 444C620 430 606 380 612 340C614 322 622 310 634 306Z")}
${k("treepale", TREES("lungl", "lungd"))}${k("treelit", TREES("pipe", "piped"))}${k("lobel", l("ink0", 5, LOBES))}
${k("between", `<path fill="${v("mus")}" d="${BETWEEN}"/>${l("musd", 3, FIBERS)}`)}${l("boned", 17, RIBS, ' opacity=".55"')}${l("bone", 11, RIBS, ' opacity=".72"')}</g>
<g style="stroke-linecap:butt"><path stroke="${v("piped")}" stroke-width="40" d="M630 -120V176"/><path stroke="${v("pipe")}" stroke-width="34" d="M630 -120V176"/></g>${k("rings", RINGS)}
<g class="ai-dome">${p("skin", `${DOMEL}V480H440Z`)}${k("domepale", `${l("musd", 25, DOMEL)}${l("mus", 18, DOMEL)}`)}${k("domelit", `${l("ink0", 32, DOMEL)}${l("mus", 20, DOMEL)}`)}</g>
<g clip-path="url(#~ab)">${rect("skin", 384, 474, 492, 1000)}</g>${l("skind", 8, "M386 470C388 500 390 530 392 560C396 620 398 700 398 900M874 470C872 500 870 530 868 560C864 620 862 700 862 900")}
${k("was", l("ink0", 5, DOMEL, ' stroke-dasharray="4 13"'))}
${k("cpipe", at(630, 96, 0.42, CLOUD(1)))}${k("ctube", at(562, 252, 0.36, CLOUD(1)))}${k("cup", at(630, 96, 0.7, CLOUD(1)) + ARROW(630, 70, -90, 54, 13))}</g>`);

/* ---------- The head, large, from its side, as in Eating ---------- */
const TEETH = (y, down) => [0, 1, 2, 3, 4, 5].map((i) => { const h = i < 2 ? 27 : 23; return rect("tooth", 450 + i * 25, down ? y : y - h, 22, h, 6, ` stroke="${v("toothd")}" stroke-width="2.4"`); }).join("");
const HEAD = k("head", `${FULL("page")}
${ps("skin", "skind", 7, "M620 -300C500 -120 452 30 440 100C436 130 404 168 388 196C384 210 412 214 424 218C426 230 412 240 408 252C410 264 424 266 432 272C420 280 412 292 414 304C420 316 432 316 434 326C424 346 432 380 456 396C500 420 570 424 604 440C616 500 606 580 600 900H900C890 620 900 480 930 380C980 240 980 60 900 -300Z")}
${p("skind", "M900 -300C980 60 980 240 930 380C900 480 890 620 900 900H846C842 620 852 470 884 370C930 240 930 60 846 -300Z", ' opacity=".38"')}
${o("ink0", 498, 84, 9)}${l("skind", 6, "M470 54C486 42 506 42 522 52")}${ps("skin", "skind", 6, "M838 96C872 84 900 110 894 146C890 172 870 180 866 204C862 226 836 230 828 210C820 180 818 112 838 96Z")}${l("skind", 5, "M838 120C858 112 874 126 868 146C862 160 850 166 850 184")}
${ps("throat", "throatd", 5, "M428 262C450 250 470 236 500 224C560 206 640 210 672 236C676 220 676 170 690 150H748C756 200 762 330 772 392C784 420 786 460 786 900H736C736 520 736 470 730 440C728 424 716 414 706 414V900H660V440C660 420 644 412 630 408C560 390 440 330 428 276Z")}
${p("hollow", "M418 209C430 190 446 158 482 146C540 130 640 132 700 150V214C660 190 560 172 500 182C470 188 444 208 418 209Z")}${l("hollowd", 4, "M700 150C640 132 540 130 482 146C446 158 430 190 418 209C444 208 470 188 500 182C560 172 660 190 700 214")}
${ps("pipe", "piped", 5, "M660 438C660 420 672 414 684 414C698 414 710 422 710 438V900H660Z")}${[520, 552, 584, 616].map((y) => l("piped", 6, `M668 ${y}H702`)).join("")}
${ps("ring", "piped", 5, "M652 440C650 426 664 420 684 420S718 426 718 440L712 494H658Z")}
${ps("gum", "gumd", 3, "M446 250C450 230 474 220 510 216H590C608 218 612 236 606 248H450Z")}${ps("tongue", "tongued", 5, "M470 330C478 296 540 288 596 290C642 294 662 330 658 392C640 424 590 430 556 408C518 392 476 372 470 330Z")}
${ps("gum", "gumd", 3, "M448 314H606C614 326 606 342 592 344C540 350 482 348 456 338C446 332 444 320 448 314Z")}${TEETH(272, 0)}${TEETH(290, 1)}
${ps("lip", "lipd", 4, "M423 230C408 236 401 248 408 257C418 265 438 262 448 254C446 244 436 232 423 230Z")}${ps("lip", "lipd", 4, "M418 278C408 284 406 298 414 308C424 314 440 311 448 300C446 290 434 279 418 278Z")}
${ps("tongued", "ink0", 3, "M658 412C652 384 654 358 666 338C678 354 680 388 674 412Z")}
${k("hnose", at(356, 222, 1, CLOUD()))}${k("hin", ARROW(392, 226, -28, 46, 12))}${k("hhollow", at(566, 160, 0.72, CLOUD(1)))}${k("hvoice", at(685, 452, 0.62, CLOUD(1)))}${k("hout", at(364, 246, 0.9, CLOUD(1)) + ARROW(428, 210, 150, 44, 12))}`);

/* ---------- The end of one tube, with its air sacs; and many of them ---------- */
const BUNCH = [[0, 0, 74], [-96, 34, 66], [92, 40, 66], [-52, 122, 70], [52, 128, 72], [-140, 128, 54], [140, 132, 54], [0, 210, 62]];
/* Where the tubes go among many clusters. Each cluster has a tube: to a branch, or off the edge of the picture. */
const BRANCHES = "M640 -200C636 -20 610 60 520 130M632 20C660 80 720 110 780 130M600 80C580 220 600 300 610 340M520 130C460 170 430 240 420 300M780 130C830 170 850 240 852 300M500 145C512 160 516 176 515 200M765 122C748 150 742 176 742 210", STEM = (b) => `M${b * 3}-1100C${b * 2}-700 ${b}-420 0-90V10`;
const CLUST = (z = 1) => `${BUNCH.map(([x, y, r]) => o("lungd", x, y, r + 7)).join("")}${l("lungd", 74, "M0-400V0")}${l("lungl", 60, "M0-400V10")}${BUNCH.map(([x, y, r]) => o("lungl", x, y, r)).join("")}${o("lungl", 0, 73, 14)}${BUNCH.map(([x, y, r]) => l("lungd", 4 / z ** 0.3, `M${x - r * 0.62} ${y + r * 0.42}A${r1(r * 0.75)} ${r1(r * 0.75)} 0 0 0 ${x + r * 0.62} ${y + r * 0.42}`, ' opacity=".5"')).join("")}`;
const SACS = k("sacs", `${FULL("lung")}
${k("oneb", `${at(630, 226, 1.12, CLUST())}${at(572, 366, 1.3, CLOUD(1))}`)}
${k("manyb", `<g opacity=".72">${[[236, 150, 0.4, -14, 60], [1024, 160, 0.4, 16, -60], [170, 400, 0.44, -68, -80], [1092, 404, 0.44, 66, 80], [318, 520, 0.4, 196, 70], [500, 545, 0.36, 178, -50], [766, 522, 0.4, 172, 60], [962, 545, 0.38, 160, -70]].map(([x, y, z, a, b]) => at(x, y, z, CLUST(z).replace("M0-400V0", STEM(b)).replace("M0-400V10", STEM(b)), a)).join("")}</g>${l("lungd", 60, BRANCHES)}${[[515, 236, 0.34, 0], [420, 330, 0.46, 8], [610, 378, 0.48, 0], [742, 246, 0.36, 0], [850, 336, 0.46, -6]].map(([x, y, z, a]) => at(x, y, z, CLUST(z).replace("M0-400V0", "M0-90V0").replace("M0-400V10", "M0-90V10"), a)).join("")}${l("lungl", 46, BRANCHES)}`)}`);

/* ---------- One air sac, and the blood that goes past it, as in the heart's unit ---------- */
const CELL = (x, y, r = 15, c = "cellr") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}" stroke="${v("vesk")}" stroke-width="${r1(r / 7)}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.5)}" fill="${v("vesk")}" opacity=".28"/>`;
const OX = (list) => list.map(([x, y]) => o("oxy", x, y, 8, ` stroke="${v("ink0")}" stroke-width="2"`)).join("");
const CO = (list) => list.map(([x, y]) => g(`rotate(18 ${x} ${y})`, rect("co", x - 7.5, y - 7.5, 15, 15, 2, ` stroke="${v("ink0")}" stroke-width="2"`))).join("");
const ARC = (r, a) => [r1(630 + r * Math.cos(a)), r1(236 + r * Math.sin(a))], VES = "M250 40C330 60 385 130 392 236A238 238 0 0 0 868 236C875 130 930 60 1010 40";
const GAS = k("gas", `${FULL("lung")}<path d="${VES}" fill="none" stroke="${v("redd")}" stroke-width="84"/><path d="${VES}" fill="none" stroke="url(#~gb)" stroke-width="72"/>
${p("lungd", "M592 -60H668V72A184 184 0 1 1 592 72Z")}${p("air", "M602 -60H658V80A174 174 0 1 1 602 80Z")}
${OX([[560, 150], [640, 130], [700, 180], [540, 230], [620, 220], [690, 260], [590, 300], [650, 330], [720, 310]])}${[2.7, 2.36, 2.02, 1.62, 1.28, 0.8, 0.42, 0.1].map((a, i) => CELL(...ARC(238, a), 17, i < 3 ? "cellb" : "cellr")).join("")}
${ARROW(700, 356, 50, 84, 15)}${OX([[742, 436], [764, 412], [716, 452]])}${k("cos", `${ARROW(516, 452, -52, 84, 15)}${CO([[482, 416], [506, 446], [566, 368], [540, 350], [452, 380]])}`)}`);

const VIEWS = { fig: FIG, chest: CHEST, head: HEAD, sacs: SACS, gas: GAS };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.55 + 20; return rect("white", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const LEAD = (d) => l("white", 7, d) + l("ink0", 3, d);
const NAMES = {
  dome: TAG(630, 552, "diaphragm"), lungs: `${TAG(520, 232, "lung")}${TAG(740, 232, "lung")}`, heart: TAG(658, 386, "heart", 22), ribs: `${LEAD("M794 206L872 128")}${TAG(884, 120, "rib")}`,
  hollow: `${LEAD("M600 146L640 54")}${TAG(650, 46, "nasal cavity")}`, voice: `${LEAD("M700 462L800 462")}${TAG(850, 470, "voice box")}`,
  pipe: `${LEAD("M650 60L760 60")}${TAG(822, 68, "windpipe")}`, tubes: `${LEAD("M596 334L612 452M676 332L650 452")}${TAG(636, 476, "bronchial tubes")}`,
  sac: `${LEAD("M734 372L816 470")}${TAG(842, 492, "air sac")}`, sacs: TAG(630, 610, "air sacs"),
  oxy: TAG(806, 366, "oxygen"), co: TAG(440, 560, "carbon dioxide"), cap: `${LEAD("M630 474L630 556")}${TAG(660, 582, "capillary")}`, brain: `${LEAD("M664 52L728 40")}${TAG(768, 46, "brain")}`,
};
export const svg = `<svg class="ai-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~ab"><path d="${TORSOB}"/></clipPath><linearGradient id="~gb" gradientUnits="userSpaceOnUse" x1="500" x2="760"><stop stop-color="${v("blue")}"/><stop offset="1" stop-color="${v("red")}"/></linearGradient></defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ai-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["fbrain", "flit", "cwait", "lunglit", "treelit", "lobel", "between", "rings", "domelit", "was", "cpipe", "ctube", "cup", "hnose", "hin", "hhollow", "hvoice", "hout", "manyb", "cos"];
export const css = `${S}{${vars(LIGHT)};--ai-ink0:#1B1A2A;--ai-white:#FBFAF7;--ai-vesk:#6E1C1E}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.ai-${n}`).join()},${Object.keys(NAMES).map((n) => `.ai-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.ai-${n}`, SHOW)).join("")}
${S} g:is(.ai-dome,.ai-cage){transition:transform 1.8s ease-in-out}${S} .ai-dome{transform-origin:630px 474px}${S} .ai-cage{transform-origin:630px 474px}
${on("dia", [1], ".ai-dome", "transform:scaleY(.42)")}${on("rib", [1], ".ai-cage", "transform:translateY(-6px) scale(1.055,1.02)")}${on("dots", [1], ".ai-was", SHOW)}
${S} g.ai-near{transition:transform 1s ease-in-out}${on("near", [1], ".ai-near", "transform:translate(-630px,-60px) scale(2)")}${on("near", [1], ".ai-rings", SHOW)}
${on("lit", ["dome", "all"], ".ai-domelit", SHOW)}${on("lit", ["lungs"], ".ai-lunglit", SHOW)}${on("lit", ["ribs"], ".ai-between", SHOW)}${on("lit", ["pipe", "tree", "lobes"], ".ai-treelit", SHOW)}${on("lit", ["lobes"], ".ai-lobel", SHOW)}${on("lit", ["brain", "all"], ".ai-fbrain", SHOW)}${on("lit", ["all"], ".ai-flit", SHOW)}
${on("air", ["wait"], ".ai-cwait", SHOW)}${on("air", [0, "sac"], ".ai-cwait", HIDE)}${on("air", ["near", "nose"], ".ai-hnose", SHOW)}${on("air", ["nose"], ".ai-hin", SHOW)}${on("air", ["hollow"], ".ai-hhollow", SHOW)}${on("air", ["voice"], ".ai-hvoice", SHOW)}${on("air", ["pipe"], ".ai-cpipe", SHOW)}${on("air", ["tube"], ".ai-ctube", SHOW)}${on("air", ["up"], ".ai-cup", SHOW)}${on("air", ["out"], ".ai-hout", SHOW)}
${two("view", "sacs", "step", 1, ".ai-manyb")}${two("view", "sacs", "step", 1, ".ai-oneb", HIDE)}${two("view", "gas", "step", 1, ".ai-cos")}
${two("view", "chest", "lit", "dome", ".ai-ndome")}${two("view", "chest", "lit", "lungs", ":is(.ai-nlungs,.ai-nheart)")}${two("view", "chest", "lit", "ribs", ".ai-nribs")}${two("view", "head", "air", ["nose", "hollow"], ".ai-nhollow")}${two("view", "head", "air", "voice", ".ai-nvoice")}${two("view", "chest", "near", 1, ".ai-npipe")}${two("near", 1, "air", "tube", ".ai-ntubes")}
${two("view", "sacs", "step", 0, ".ai-nsac")}${two("view", "sacs", "step", 1, ".ai-nsacs")}${on("view", ["gas"], ":is(.ai-noxy,.ai-ncap)", SHOW)}${two("view", "gas", "step", 1, ".ai-nco")}${two("view", "fig", "lit", ["brain", "all"], ".ai-nbrain")}
${S}${sel("names", "off")} .ai-names{opacity:0}${S}[data-box="narrow"] .ai-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "fig", dia: 0, rib: 0, dots: 0, lit: 0, near: 0, air: "wait", step: 0 };
export const story = {
  id: "air", title: "Breathing", after: "", ages: "Age 11 and up", grain: "line",
  about: "One breath goes in by the nose, down to the tiny air sacs of the lungs, and out again.",
  start: { set: { ...START }, look: "A large sheet of paper on a wall, with the outline of a person drawn on it. The body faces the reader, and the head is turned to its side. In the chest are the two lungs, with a dome of muscle below them. A small cloud of air waits by the nose." },
  pages: [
    { lines: ["When air is breathed in, a muscle called the diaphragm tightens and moves down."], beats: [
      b(0, 9, { view: "chest", lit: "dome", air: 0 }, "This is the chest, large. The diaphragm is shaped like a dome, and lies below the lungs. It is the main muscle used for breathing.", "", "turn"),
      b(0, 13, { dia: 1, dots: 1 }, "The dotted line shows where the dome was. The diaphragm lies between the chest, where the lungs are, and the abdomen.", "", "low")] },
    { lines: ["The space in the chest grows, and the lungs expand into it."], beats: [
      b(0, 5, { lit: "lungs" }, "There is a lung on each side of the heart. The left lung, at the right of the picture, is slightly smaller, since the heart takes up some space there.", "", "pop"),
      b(0, 11, {}, "The lungs are like sponges, and cannot get bigger on their own. It is the muscles that make the space.")] },
    { lines: ["Muscles between the ribs help, and pull the rib cage up and outward."], beats: [
      b(0, 4, { lit: "ribs", dots: 0 }, "These muscles contract, which is another word for tighten. The ribs are drawn short, so that the heart can be seen.", "", "pop"),
      b(0, 12, { rib: 1 }, "This makes the space in the chest larger still.", "", "low")] },
    { lines: ["As the lungs expand, air flows in through the nose or the mouth."], beats: [
      b(0, 5, { view: "head", lit: 0, air: "near" }, "Here is the head, seen from its side. The small cloud is a little of the air, drawn so that it can be followed.", "", "turn"),
      b(0, 12, { air: "nose" }, "This is called breathing in, or inhaling. This time the air goes in by the nose.", "", "pop")] },
    { lines: ["The nose or the mouth warms the air and makes it moist."], beats: [
      b(0, 5, { air: "hollow" }, "The nose is linked to air passages called the nasal cavity. The cloud is there now.", "", "pop"),
      b(0, 11, { air: "voice" }, "The air goes on past the voice box, which is also called the larynx.", "", "pop")] },
    { lines: ["The windpipe branches into two bronchial tubes, which carry air to the lungs."], beats: [
      b(0, 1, { view: "chest", near: 1, lit: "pipe", air: "pipe" }, "The air goes down the windpipe. Another name for it is the trachea.", "", "turn"),
      b(0, 12, { air: "tube" }, "There is one tube for each lung. Rings of cartilage, a tough tissue, are a support that keeps the tubes open.", "", "pop")] },
    { lines: ["In the lungs the tubes branch like a tree into thousands of thinner ones."], beats: [
      b(0, 8, { near: 0, lit: "tree", air: 0 }, "It is a tree upside down, with the windpipe for its trunk. The thinner tubes are called bronchioles.", "", "turn"),
      b(0, 13, { lit: "lobes" }, "Only a few are drawn here. The right lung has three parts, called lobes, and the left lung has two.", "", "pop")] },
    { lines: ["The thinner tubes end in clusters of tiny air sacs, called alveoli."], beats: [
      b(0, 5, { view: "sacs", lit: 0, air: "sac" }, "This is the end of one tube, drawn large. The cloud has come into one of the air sacs.", "", "turn"),
      b(0, 11, { step: 1 }, "There are many millions of them in the lungs. So the lungs are spongy, and are not two empty bags.", "", "pop")] },
    { lines: ["In the air sacs oxygen passes into the blood, and carbon dioxide leaves it."], beats: [
      b(0, 8, { view: "gas", step: 0 }, "Oxygen is a gas in the air. It passes through the thin wall of the sac into a capillary, a tiny blood vessel, and red blood cells pick it up.", "", "turn"),
      b(0, 13, { step: 1 }, "Carbon dioxide is a waste gas. It goes the other way, from the blood into the air in the sac. Blue stands for blood that is poor in oxygen, and red for blood that is rich in it.", "", "bright")] },
    { lines: ["Then the muscles relax, and the space in the chest gets smaller."], beats: [
      b(0, 3, { view: "chest", step: 0, dots: 1, air: 0 }, "The diaphragm relaxes, and so do the muscles between the ribs.", "", "turn"),
      b(0, 11, { dia: 0, rib: 0 }, "The dome is back at the dotted line, and the ribs are back where they were.", "", "low")] },
    { lines: ["The lungs get smaller too, and air flows out through the windpipe."], beats: [
      b(0, 3, { dots: 0, air: "up" }, "This is called breathing out, or exhaling. The lungs let the air go, much as a balloon does when it is left open.", "", "pop"),
      b(0, 11, { view: "head", air: "out" }, "It goes out by the nose or the mouth. It is still air, and it takes carbon dioxide from the blood with it.", "", "turn")] },
    { lines: ["The brain senses what the body needs, and adjusts breathing to match."], beats: [
      b(0, 6, { view: "fig", lit: "brain", air: "wait" }, "The brain is part of the nervous system, which controls breathing. So breathing usually needs no thought.", "", "turn"),
      b(0, 11, { lit: "all" }, "The muscles tighten, and air flows in. They relax, and air flows out. That is one breath.", "The sheet of paper on the wall again, with the outline of the person. The brain is lit, and so are the two lungs and the dome of muscle below them. The small cloud of air is outside once more, by the nose.", "bright")] },
  ],
  cover: { ...START, view: "chest", lit: "tree", air: 0 },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
