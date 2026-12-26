/* The heart and the blood: the second unit of The body (plans/the-body.md), drawn first, and the look of the figure for all.

   A plain figure on a sheet of paper, neither a boy nor a girl, with its parts as flat shapes laid on an outline. Nothing
   is cut open, and no blood is outside a vessel. The figure faces the reader, so its right side is at the reader's left.

   One red blood cell has a white ring, and is the only one. It goes through the right side of the heart, by the lungs,
   through the left side, out by an artery, through a capillary, and home by a vein, and never through a wall. Blue stands
   for blood that is poor in oxygen, and red for blood that is rich in it. The valves between the chambers and the valves
   out of the heart are never open at once.

   The state, on the root:
     data-view    fig, big, sac, wall, net, near, leg, flaps
     data-fig     0, heart, round, home, new      what is lit on the figure, and the vessels
     data-lit     0, atria, vents, right, left    what is lit in the large heart, or the way through one side
     data-cell    0, ra, rv, pa, pv, la, lv, ao   where the ringed cell is in the large heart
     data-beat    1, 2                            the upper chambers squeeze, and then the lower ones
     data-spark   0, 1                            the signals
     data-step    0, 1                            the second part of a picture
     data-names   off                             the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10, r0 = Math.round;
const v = (n) => `var(--ht-${n})`;
const LIGHT = { page: "#F1EFE8", ink: "#2A3148", dim: "#8A91A0", wallp: "#C6D5CB", wallpd: "#B5C7BB", paper: "#FBF8EF", paperd: "#E1DACA", tape: "#E6D9A8",
  skin: "#EADFD3", skind: "#B7A797", lung: "#DDB4B8", lungd: "#C2939A", mus: "#C9726B", musd: "#A9544F", ves: "#C9483F", vesd: "#A2352F", blue: "#5B86C2", blued: "#41679D", bluel: "#8FB0DB", red: "#D2534A", redl: "#E88B80",
  cellr: "#C2382F", cellb: "#8E2F3B", bone: "#F7F3E6", boned: "#CFC6AE", mar: "#D98A7E", air: "#E4F0F5", aird: "#B4CFDB", body: "#EBD6C9", bodyd: "#C7A797", nuc: "#A7899B", oxy: "#F5FBFF", co: "#5D6370" };
const DARK = { page: "#1F2A33", ink: "#EDF1F8", dim: "#97A0B0", wallp: "#43574F", wallpd: "#3A4C45", paper: "#D9D4C5", paperd: "#B5AE9D", tape: "#B9AC7E",
  skin: "#CBBDAF", skind: "#93836F", lung: "#BD9096", lungd: "#9A6E76", mus: "#AC5A54", musd: "#8A403C", ves: "#B63F37", vesd: "#8C2C27", blue: "#4A73AC", blued: "#345585", bluel: "#7A9CC8", red: "#BC463E", redl: "#D07A70",
  cellr: "#A82E27", cellb: "#7A2833", bone: "#E6E0CF", boned: "#B0A78F", mar: "#BF766B", air: "#BFD2DA", aird: "#8FACB9", body: "#C9B2A4", bodyd: "#9F8374", nuc: "#8A6E80", oxy: "#EAF3F8", co: "#3E434E" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--ht-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="ht-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const MORE = (s) => k("more", s), LESS = (s) => k("less", s);
const ARROW = (x, y, a, len, w = 13) => g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M0 ${-w / 2}H${r1(len - w * 1.1)}V${r1(-w * 1.1)}L${len} 0L${r1(len - w * 1.1)} ${r1(w * 1.1)}V${w / 2}H0Z"/>`);
const WAY = (d, x, y, a) => `${l("ink0", 17, d)}${l("white", 11, d)}${g(`translate(${x} ${y}) rotate(${a})`, `<path fill="${v("white")}" stroke="${v("ink0")}" stroke-width="3" stroke-linejoin="round" d="M-4-20L28 0L-4 20Z"/>`)}`;

/* ---------- A red blood cell, and the one with the ring ---------- */
const CELL = (x, y, r = 15, c = "cellr") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}" stroke="${v("vesk")}" stroke-width="${r1(r / 7)}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.5)}" fill="${v("vesk")}" opacity=".28"/>`;
const RINGED = (x, y, r = 15, c = "cellr") => `<circle cx="${x}" cy="${y}" r="${r1(r * 1.62)}" fill="none" stroke="${v("ink0")}" stroke-width="${r1(r * 0.62)}"/><circle cx="${x}" cy="${y}" r="${r1(r * 1.62)}" fill="none" stroke="${v("white")}" stroke-width="${r1(r * 0.42)}"/>${CELL(x, y, r, c)}`;

/* ---------- The sheet on the wall, and the figure ---------- */
const LIMBS = "M584 196C552 236 536 300 522 392M676 196C708 236 724 300 738 392M606 372C604 440 600 500 598 574M654 372C656 440 660 500 662 574";
const TORSO = "M572 170C592 152 616 150 616 132V120H644V132C644 150 668 152 688 170C700 210 684 290 676 388C650 398 610 398 584 388C576 290 560 210 572 170Z";
const OUTL = (c, w) => `<g fill="${v(c)}" stroke="${v(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><circle cx="630" cy="82" r="46"/><path d="${TORSO}"/><path fill="none" stroke-width="${34 + w}" d="${LIMBS}"/><ellipse cx="588" cy="590" rx="24" ry="10"/><ellipse cx="672" cy="590" rx="24" ry="10"/><circle cx="520" cy="404" r="19"/><circle cx="740" cy="404" r="19"/></g>`;
const LUNGS = `${p("lung", "M612 192C586 188 574 226 572 288C584 304 610 296 618 280C614 250 618 220 612 192Z")}${p("lung", "M650 192C676 188 686 226 688 288C676 304 662 298 656 284C664 262 654 220 650 192Z")}${l("lungd", 3, "M602 214C596 236 594 256 594 276M664 214C670 236 672 254 674 272")}${l("aird", 7, "M631 136V186M631 186L614 204M631 186L648 204")}`;
const HEARTS = `${p("vesd", "M622 226C608 242 614 272 646 290C666 276 672 246 660 228C650 216 632 214 622 226Z")}${p("red", "M625 229C613 243 619 268 646 284C662 272 667 247 657 231C648 221 634 219 625 229Z")}`;
const BODYV = `${l("blue", 6, "M620 236C616 210 618 160 616 134C612 116 592 104 590 70M618 268C612 330 610 380 606 420C602 480 600 520 600 566M616 176C584 190 566 230 548 300L528 390M612 392C632 400 648 420 652 470L654 566M616 196C660 178 694 210 706 270L728 392")}
${l("ves", 6, "M644 230C642 190 642 160 644 134C648 116 668 104 670 70M640 262C634 330 634 372 628 392C616 420 614 480 612 566M640 190C600 184 580 220 562 290L542 392M632 384C654 400 666 430 666 470L668 566M644 180C690 184 712 220 720 280L742 390")}
${l("blue", 5, "M628 240C612 232 602 236 590 250M640 234C654 228 666 236 672 250")}${l("ves", 5, "M592 264C608 268 618 262 630 256M672 266C664 270 660 264 652 256")}`;
const SHEET = (s) => `${FULL("wallp")}${[...Array(22)].map((_, i) => rect("wallpd", -60 + i * 66, -900, 3, 2600)).join("")}${rect("wallpd", 408, 18, 452, 600, 6)}${rect("paper", 402, 10, 452, 600, 6)}${s}${g("rotate(-8 420 22)", rect("tape", 386, 8, 70, 22, 2, ' opacity=".9"'))}${g("rotate(9 836 22)", rect("tape", 800, 8, 70, 22, 2, ' opacity=".9"'))}`;
const FIG = k("fig", SHEET(`${OUTL("skind", 7)}${OUTL("skin", 0)}${o("ink0", 615, 78, 4.4)}${o("ink0", 645, 78, 4.4)}${l("ink0", 3.4, "M617 98C624 105 636 105 643 98")}
${k("lungs", LUNGS)}${k("vessels", BODYV)}${HEARTS}${k("hlit", `<circle cx="642" cy="254" r="52" fill="none" stroke="${v("ink0")}" stroke-width="4"/>${LEAD0()}`)}
${k("legb", `${l("ink0", 3, "M528 494L646 476")}<g transform="translate(470 502) scale(.82) translate(-484 -506)"><circle cx="484" cy="506" r="74" fill="${v("ink0")}"/><circle cx="484" cy="506" r="69" fill="${v("skin")}"/><g clip-path="url(#~bn)">${rect("bone", 432, 420, 104, 180, 4)}${rect("boned", 432, 420, 5, 180)}${rect("boned", 531, 420, 5, 180)}${rect("mar", 450, 420, 68, 180)}${[[466, 552], [496, 562], [484, 528], [462, 512], [504, 506], [480, 488], [502, 464], [466, 460]].map(([x, y]) => CELL(x, y, 8)).join("")}</g></g>${rect("bone", 654, 420, 15, 108, 7, ` stroke="${v("boned")}" stroke-width="3"`)}`)}
${k("dot1", RINGED(634, 330, 7))}${k("dot2", RINGED(627, 250, 7, "cellb"))}${k("dot3", RINGED(613, 512, 7))}`));
function LEAD0() { return l("ink0", 4, "M690 236L760 196"); }

/* ---------- The heart, large: flat shapes, with a wall between the two sides ---------- */
const OUTER = "M462 236C424 290 430 366 470 432C516 510 596 578 664 598C746 574 806 500 828 410C846 334 842 262 806 212C770 172 706 166 648 166C578 166 502 180 462 236Z";
const RA = "M484 246C458 292 466 342 490 358H588C602 322 602 264 584 236C552 216 508 220 484 246Z", RV = "M496 388C520 456 582 522 632 552C642 500 642 440 640 388Z";
const LA = "M694 238C682 272 684 330 694 358H790C814 326 814 272 792 236C760 212 714 216 694 238Z", LV = "M654 388C660 440 668 500 682 550C742 522 788 462 800 388Z";
const FLAP = (x1, x2, y, open, down = 1) => { const m = (x1 + x2) / 2; return open ? l("white", 7, `M${x1} ${y}C${x1 + 3} ${y + 12 * down} ${x1 + 5} ${y + 24 * down} ${x1 + 4} ${y + 34 * down}M${x2} ${y}C${x2 - 3} ${y + 12 * down} ${x2 - 5} ${y + 24 * down} ${x2 - 4} ${y + 34 * down}`) : l("white", 7, `M${x1} ${y}Q${m - 6} ${y + 6 * down} ${m} ${y + 20 * down}Q${m + 6} ${y + 6 * down} ${x2} ${y}`); };
const BIG = k("big", `${FULL("page")}
${l("ves", 44, "M1500 286H790")}${l("blue", 44, "M452 700V420C452 380 456 350 480 336")}
${l("ves", 42, "M661 400V-60")}
${p("musd", OUTER, ` stroke="${v("musd")}" stroke-width="8"`)}${p("mus", OUTER)}
${l("blue", 40, "M452 430C450 372 462 336 500 318")}${rect("ves", 780, 264, 62, 44)}${k("up", `${p("blue", RA)}${p("red", LA)}`)}${rect("blue", 512, 346, 70, 54)}${rect("red", 706, 346, 70, 54)}${k("lo", `${p("blue", RV)}${p("red", LV)}`)}
${rect("ves", 642, 160, 38, 236)}${l("blue", 40, "M620 410V130M620 130C620 108 640 104 700 104H1500")}
${k("b1", `${FLAP(514, 580, 366, 1)}${FLAP(708, 774, 366, 1)}${FLAP(602, 638, 374, 0, -1)}${FLAP(643, 679, 374, 0, -1)}`)}${k("b2", `${FLAP(514, 580, 366, 0)}${FLAP(708, 774, 366, 0)}${FLAP(602, 638, 374, 1, -1)}${FLAP(643, 679, 374, 1, -1)}`)}
${k("lup", `<path d="${RA}${LA}" fill="none" stroke="${v("white")}" stroke-width="7"/>`)}${k("llo", `<path d="${RV}${LV}" fill="none" stroke="${v("white")}" stroke-width="7"/>`)}
${k("wr", WAY("M452 606V420C452 330 476 268 510 268S547 330 547 390C549 460 562 486 588 486C616 484 620 440 620 170C620 116 650 104 700 104H880", 886, 104, 0))}${k("wl", WAY("M930 286H790C742 292 742 400 726 470C700 506 661 470 661 420V54", 661, 48, -90))}
${k("spark", [[566, 262], [716, 262], [600, 470], [704, 470]].map(([x, y]) => `<path fill="${v("spk")}" stroke="${v("ink0")}" stroke-width="2.6" stroke-linejoin="round" d="M${x} ${y - 24}L${x + 6} ${y - 6}L${x + 24} ${y}L${x + 6} ${y + 6}L${x} ${y + 24}L${x - 6} ${y + 6}L${x - 24} ${y}L${x - 6} ${y - 6}Z"/>`).join(""))}
${k("cell", RINGED(0, 0, 15))}`);

/* ---------- An air sac, and the blood that goes past it ---------- */
const DOTS = (c, r, pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}" stroke="${v("ink0")}" stroke-width="2"/>`).join("");
const ARC = (r, a) => [r1(630 + r * Math.cos(a)), r1(236 + r * Math.sin(a))];
const SAC = k("sac", `${FULL("page")}${rect("lung", -1500, -900, 4200, 2600, 0, ' opacity=".45"')}${[[250, 120, 90], [1010, 130, 90], [180, 420, 110], [1090, 430, 110]].map(([x, y, r]) => o("lungd", x, y, r, ' opacity=".5"') + o("air", x, y, r - 9, ' opacity=".7"')).join("")}
<path d="M250 40C330 60 385 130 392 236A238 238 0 0 0 868 236C875 130 930 60 1010 40" fill="none" stroke="${v("vesd")}" stroke-width="84"/><path d="M250 40C330 60 385 130 392 236A238 238 0 0 0 868 236C875 130 930 60 1010 40" fill="none" stroke="url(#~gb)" stroke-width="72"/>
${p("lungd", "M592 -60H668V72A184 184 0 1 1 592 72Z")}${p("air", "M602 -60H658V80A174 174 0 1 1 602 80Z")}${DOTS("oxy", 8, [[560, 150], [640, 130], [700, 180], [540, 230], [620, 220], [690, 260], [590, 300], [650, 330], [560, 330], [720, 310]])}
${[2.7, 2.36, 1.62, 1.28, 0.42, 0.1].map((a, i) => CELL(...ARC(238, a), 17, i < 2 ? "cellb" : "cellr")).join("")}
${MORE(`${ARROW(700, 356, 50, 84, 15)}${DOTS("oxy", 8, [[742, 436], [764, 412], [716, 452]])}${ARROW(516, 452, -52, 84, 15)}${DOTS("co", 8, [[482, 416], [506, 444], [560, 372], [540, 354]])}`)}${LESS(RINGED(...ARC(238, 2.02), 17, "cellb"))}${MORE(RINGED(...ARC(238, 0.76), 17))}`);

/* ---------- An artery and a vein, cut across ---------- */
const DISC = (c, d, wall, lum, q) => `${o(d, 0, 0, 132)}${o(c, 0, 0, 126)}${[...Array(26)].map((_, i) => { const a = i * 0.2417, r = 126 - wall / 2; return l(d, 3, `M${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}A${r} ${r} 0 0 1 ${r1(r * Math.cos(a + 0.14))} ${r1(r * Math.sin(a + 0.14))}`); }).join("")}${o(d, 0, 0, 126 - wall + 4)}${o(lum, 0, 0, 126 - wall)}${q}`;
const WALLV = k("wall", `${FULL("page")}<g class="ht-art">${DISC("mus", "musd", 48, "red", `${CELL(-38, -30, 14)}${CELL(34, -40, 14)}${CELL(-40, 28, 14)}${CELL(6, 50, 14)}${CELL(50, 6, 14)}${RINGED(0, 0, 14)}`)}</g>${MORE(g("translate(784 300)", DISC("mus", "musd", 15, "blue", `${CELL(-60, -40, 14, "cellb")}${CELL(20, -72, 14, "cellb")}${CELL(66, -10, 14, "cellb")}${CELL(-70, 30, 14, "cellb")}${CELL(-6, 4, 14, "cellb")}${CELL(36, 60, 14, "cellb")}${CELL(-24, 74, 14, "cellb")}`)))}`);

/* ---------- From an artery, by the capillaries, to a vein; and one capillary, near ---------- */
const NETP = ["M430 300C500 250 530 150 630 150S760 250 830 300", "M430 300C500 280 540 220 630 224S760 280 830 300", "M430 300H830", "M430 300C500 320 540 380 630 376S760 320 830 300", "M430 300C500 350 530 450 630 450S760 350 830 300", "M530 212C560 260 560 280 580 300M700 172C690 230 720 260 700 300M700 300C690 330 710 340 720 352M580 300C600 280 610 250 630 224"];
const NET = k("net", `${FULL("body")}${[...Array(60)].map((_, i) => { const x = 10 + (i % 12) * 110 + (Math.floor(i / 12) % 2) * 55, y = 60 + Math.floor(i / 12) * 122; return `<ellipse cx="${x}" cy="${y}" rx="50" ry="54" fill="${v("bodyl")}" stroke="${v("bodyd")}" stroke-width="3"/>${o("nuc", x + 4, y + 2, 13)}`; }).join("")}
${l("vesd", 72, "M-60 300H380")}${l("blued", 72, "M880 300H1320")}<g fill="none" stroke="${v("vesd")}" stroke-width="24" stroke-linecap="round">${NETP.map((d) => `<path d="${d}"/>`).join("")}</g><g fill="none" stroke="url(#~rb)" stroke-width="16" stroke-linecap="round">${NETP.map((d) => `<path d="${d}"/>`).join("")}</g>
${p("vesd", "M370 264C410 264 420 286 446 288V312C420 314 410 336 370 336Z")}${p("blued", "M890 264C850 264 840 286 814 288V312C840 314 850 336 890 336Z")}${l("ves", 46, "M-60 300H376")}${p("ves", "M370 277C404 277 416 292 440 292V308C416 308 404 323 370 323Z")}${l("blue", 60, "M884 300H1320")}${p("blue", "M890 270C856 270 844 292 820 292V308C844 308 856 330 890 330Z")}
${CELL(344, 288, 10)}${CELL(376, 310, 10)}${CELL(900, 290, 10, "cellb")}${CELL(930, 312, 10, "cellb")}${RINGED(408, 299, 9)}`);
const FLAT = (y) => [...Array(12)].map((_, i) => `<rect x="${-60 + i * 116}" y="${y}" width="112" height="17" rx="8" fill="${v("mus")}" stroke="${v("musd")}" stroke-width="3"/>${el("nuc", -4 + i * 116, y + 8, 15, 5)}`).join("");
const NEAR = k("near", `${FULL("body")}${[[130, 90], [330, 70], [530, 96], [730, 72], [930, 94], [1130, 74], [130, 540], [330, 560], [530, 536], [730, 558], [930, 538], [1130, 560]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="94" ry="78" fill="${v("bodyl")}" stroke="${v("bodyd")}" stroke-width="4"/>${o("nuc", x + 10, y - 4, 24)}`).join("")}
<rect x="-1500" y="232" width="4200" height="164" fill="url(#~rb)"/>${FLAT(218)}${FLAT(392)}${CELL(390, 314, 40)}${CELL(510, 314, 40)}${CELL(790, 314, 40, "cellb")}${CELL(912, 314, 40, "cellb")}${CELL(250, 314, 40)}${CELL(1050, 314, 40, "cellb")}${RINGED(650, 314, 38)}
${DOTS("oxy", 9, [[420, 254], [470, 196], [520, 150], [560, 252], [440, 372], [500, 432], [556, 474], [604, 196]])}${DOTS("co", 9, [[830, 150], [800, 196], [770, 254], [840, 478], [800, 430], [760, 374], [880, 256], [720, 190]])}${ARROW(460, 244, -72, 74, 13)}${ARROW(488, 384, 68, 74, 13)}${ARROW(852, 180, 108, 74, 13)}${ARROW(860, 450, -108, 74, 13)}`);

/* ---------- The leg, and the flaps in its vein ---------- */
const LEG = k("leg", `${FULL("page")}${l("skind", 222, "M610 -140C606 120 612 300 618 492")}${p("skind", "M506 470C500 560 520 604 600 610H800C850 604 846 566 800 548C760 534 740 520 728 470Z")}${l("skin", 210, "M610 -140C606 120 612 300 618 492")}${p("skin", "M514 470C508 554 528 596 604 602H798C836 598 834 572 794 556C750 540 730 520 722 470Z")}
${l("ves", 26, "M560 -60C558 180 566 360 580 500C590 548 640 566 740 574")}${l("blue", 34, "M664 -60C662 180 660 340 652 470C652 520 690 540 740 574")}${l("ves", 8, "M740 574C772 572 790 580 806 578")}${l("blue", 8, "M740 574C770 582 790 586 806 578")}
${[40, 170, 300, 410].map((y) => l("white", 5, `M${647 - (y > 300 ? 4 : 0)} ${y + 14}Q${656} ${y - 4} ${660} ${y - 14}M${681 - (y > 300 ? 6 : 0)} ${y + 14}Q${672} ${y - 4} ${668} ${y - 14}`)).join("")}${ARROW(760, 360, -90, 190, 20)}${CELL(662, 110, 11, "cellb")}${CELL(660, 350, 11, "cellb")}${CELL(560, 130, 10)}${CELL(566, 300, 10)}${RINGED(662, 236, 12, "cellb")}`);
const TUBE = (x, s) => g(`translate(${x} 0)`, `${l("blued", 156, "M0 -120V760")}${l("musd", 148, "M0 -120V760")}${l("blue", 128, "M0 -120V760")}${s}`);
const FLAPS = k("flaps", `${FULL("page")}${TUBE(474, `${l("white", 11, "M-60 370C-40 350-34 300-36 250M60 370C40 350 34 300 36 250")}${CELL(-14, 440, 17, "cellb")}${CELL(20, 510, 17, "cellb")}${CELL(-22, 160, 17, "cellb")}${CELL(24, 90, 17, "cellb")}${RINGED(0, 306, 16, "cellb")}${ARROW(0, 240, -90, 100, 20)}`)}${TUBE(786, `${l("white", 11, "M-60 370C-50 320-20 306 0 300M60 370C50 320 20 306 0 300")}${CELL(-30, 262, 17, "cellb")}${CELL(12, 254, 17, "cellb")}${CELL(-8, 212, 17, "cellb")}${CELL(34, 208, 17, "cellb")}${CELL(-34, 160, 17, "cellb")}${CELL(8, 150, 17, "cellb")}${CELL(20, 480, 17, "cellb")}${CELL(-26, 560, 17, "cellb")}`)}`);

const VIEWS = { fig: FIG, big: BIG, sac: SAC, wall: WALLV, net: NET, near: NEAR, leg: LEG, flaps: FLAPS };
const TG = (x, y, t, c = "ink0", a = "middle") => T(x, y, 26, t, c, a);
const PLATE = (x, y, w, t) => rect("white", x - w / 2, y - 27, w, 37, 6) + TG(x, y, t);
const TWO = (x, y, a, b2, z = 25) => T(x, y, z, a, "white") + T(x, y + z + 2, z, b2, "white");
const NAMES = {
  heart: PLATE(790, 196, 80, "heart"),
  atria: `${TWO(536, 288, "right", "atrium")}${TWO(744, 288, "left", "atrium")}`, vents: `${TWO(584, 424, "right", "ventricle", 20)}${TWO(716, 424, "left", "ventricle", 20)}`,
  sac: `${MORE(`${PLATE(770, 350, 112, "oxygen")}${PLATE(446, 556, 206, "carbon dioxide")}`)}${LESS(PLATE(630, 196, 104, "air sac"))}`,
  wall: `${LESS(PLATE(630, 490, 100, "artery"))}${MORE(`${PLATE(476, 490, 100, "artery")}${PLATE(784, 490, 72, "vein")}`)}`,
  net: `${PLATE(366, 236, 100, "artery")}${PLATE(630, 526, 152, "capillaries")}${PLATE(900, 236, 66, "vein")}`,
  near: `${PLATE(404, 178, 112, "oxygen")}${PLATE(826, 526, 206, "carbon dioxide")}`,
  leg: `${PLATE(470, 60, 100, "artery")}${PLATE(780, 60, 66, "vein")}`,
  flaps: `${PLATE(474, 606, 76, "open")}${PLATE(786, 606, 96, "closed")}`,
  marrow: rect("white", 408, 570, 154, 32, 6) + T(485, 593, 22, "bone marrow"),
};
const GR = (id, x1, x2, a, b2) => `<linearGradient id="~${id}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}"><stop stop-color="${v(a)}"/><stop offset="1" stop-color="${v(b2)}"/></linearGradient>`;
export const svg = `<svg class="ht-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~bn"><circle cx="484" cy="506" r="69"/></clipPath>${GR("gb", 500, 760, "blue", "ves")}${GR("rb", 500, 770, "ves", "blue")}</defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".ht-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const AT = { ra: [534, 300], rv: [566, 448], pa: [880, 104], pv: [900, 286], la: [740, 300], lv: [728, 450], ao: [661, 40] };
const tr = ([x, y]) => `transform:translate(${x}px,${y}px)`;
const TRIP = (n, ...q) => `${S}.is-live${sel("cell", n)} .ht-cell{animation:ht-${n} 2.4s ease-in-out 1}@keyframes ht-${n}{${q.map((a, i) => `${r0((i / q.length) * 100)}%{${tr(a)}}`).join("")}100%{${tr(AT[n])}}}`;
export const css = `${S}{${vars(LIGHT)};--ht-ink0:#1B1A2A;--ht-white:#FBFAF7;--ht-vesk:#6E1C1E;--ht-spk:#FFF1B8;--ht-bodyl:#F6E9E0}[data-theme="dark"] ${S}{${vars(DARK)};--ht-bodyl:#D8C6BA}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)};--ht-bodyl:#F6E9E0}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))};--ht-bodyl:light-dark(#F6E9E0,#D8C6BA)}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${all.map((n) => `.ht-${n}`).join()},.ht-more,.ht-vessels,.ht-hlit,.ht-legb,.ht-dot1,.ht-dot2,.ht-dot3,.ht-b2,.ht-lup,.ht-llo,.ht-wr,.ht-wl,.ht-spark,.ht-cell,${Object.keys(NAMES).map((n) => `.ht-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.ht-${n}`, SHOW)).join("")}${on("step", [1], ".ht-more", SHOW)}${on("step", [1], ".ht-less", HIDE)}
${on("fig", ["heart"], ".ht-hlit", SHOW)}${on("fig", ["0", "heart"], ".ht-vessels", "opacity:.35")}${on("fig", ["round", "home", "new"], ".ht-vessels", SHOW)}${on("fig", ["0", "heart"], ".ht-dot1", SHOW)}${on("fig", ["round", "home"], ".ht-dot2", SHOW)}${on("fig", ["new"], ":is(.ht-legb,.ht-dot3)", SHOW)}
${on("lit", ["atria"], ".ht-lup", SHOW)}${on("lit", ["vents"], ".ht-llo", SHOW)}${on("lit", ["right"], ".ht-wr", SHOW)}${on("lit", ["left"], ".ht-wl", SHOW)}${on("spark", [1], ".ht-spark", SHOW)}
${on("beat", [2], ".ht-b2", SHOW)}${on("beat", [2], ".ht-b1", HIDE)}${S} g:is(.ht-up,.ht-lo){transition:transform .5s ease-in-out}
${on("cell", Object.keys(AT), ".ht-cell", SHOW)}${S} .ht-cell{${tr(AT.ra)}}${Object.entries(AT).map(([n, q]) => on("cell", [n], ".ht-cell", tr(q))).join("")}
${TRIP("rv", AT.ra, [546, 372])}${TRIP("pa", AT.rv, [620, 400], [620, 150], [660, 106])}${TRIP("pv", [1000, 286])}${TRIP("la", AT.pv, [800, 296])}${TRIP("lv", AT.pv, [770, 292], [741, 330], [741, 380])}${TRIP("ao", AT.lv, [661, 400], [661, 130])}
${S} g.ht-art{transform:translate(630px,300px);transition:transform .8s ease-in-out}${two("view", "wall", "step", 1, ".ht-art", "transform:translate(476px,300px)")}
${two("view", "fig", "fig", "heart", ".ht-nheart")}${two("view", "big", "lit", ["atria", "vents"], ":is(.ht-natria,.ht-nvents)")}${["sac", "wall", "net", "near", "leg", "flaps"].map((n) => on("view", [n], `.ht-n${n}`, SHOW)).join("")}${two("view", "fig", "fig", "new", ".ht-nmarrow")}
${S}${sel("names", "off")} .ht-names{opacity:0}${S}[data-box="narrow"] .ht-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "fig", fig: "0", lit: 0, cell: 0, beat: 1, spark: 0, step: 0 };
export const story = {
  id: "heart", title: "The heart and the blood", after: "", ages: "Age 11 and up", grain: "line",
  about: "One red blood cell with a white ring goes all the way around the body, and twice through the heart.",
  start: { set: { ...START }, look: "A large sheet of paper on a wall, with the outline of a person drawn on it, facing the reader. In the chest are the heart, small and red, and the two lungs. One red blood cell has a white ring around it, so that it can be followed." },
  pages: [
    { lines: ["The heart is a muscle, and it pumps blood around the whole body."], beats: [
      b(0, 4, { fig: "heart" }, "The figure faces the reader, so its right side is at the reader's left. The heart lies next door to the lungs.", "", "pop"),
      b(0, 12, { fig: "round" }, "The blood goes through tubes called blood vessels, which reach all through the body. One red blood cell has a white ring here, so that it can be followed.", "", "turn")] },
    { lines: ["It has four chambers: an atrium and a ventricle on each side."], beats: [
      b(0, 5, { view: "big", lit: "atria" }, "The two atria are the upper chambers. They receive the blood that comes to the heart.", "", "turn"),
      b(0, 11, { lit: "vents" }, "The two ventricles are the lower chambers. They pump the blood out of the heart.", "", "pop")] },
    { lines: ["The two sides work as two pumps, side by side."], beats: [
      b(0, 6, { lit: "right" }, "One pump receives blood from the body, and pushes it to the lungs.", "", "low"),
      b(0, 9, { lit: "left" }, "The other receives blood back from the lungs, and pushes it out to the body. Both ventricles pump at the same time.", "", "low")] },
    { lines: ["The right side sends blood that is poor in oxygen to the lungs."], beats: [
      b(0, 3, { lit: 0, cell: "rv" }, "The ringed cell has come into the right atrium. A valve opens, and the blood is pumped down into the right ventricle.", "", "pop"),
      b(0, 12, { cell: "pa", beat: 2 }, "The right ventricle pumps it out of the heart, to the lungs. Vessels that carry blood away from the heart are arteries, so this artery carries blood that is poor in oxygen. Blue is only this picture's color for such blood.", "", "turn")] },
    { lines: ["There, red blood cells pick up oxygen and drop off carbon dioxide."], beats: [
      b(0, 3, { view: "sac", step: 0 }, "The smallest tubes in the lungs end in tiny sacs of air, called alveoli. The ringed cell goes past one of them.", "", "turn"),
      b(0, 11, { step: 1 }, "Oxygen passes from the lungs into the blood. Carbon dioxide passes from the blood into the lungs, and is breathed out. In this picture red stands for blood that is rich in oxygen.", "", "bright")] },
    { lines: ["The blood comes back to the left side of the heart."], beats: [
      b(0, 3, { view: "big", cell: "pv", step: 0 }, "The ringed cell has left the lungs, and is on its way to the heart again. The blood around it is rich in oxygen.", "", "turn"),
      b(0, 10, { cell: "lv", beat: 1 }, "It comes into the left atrium. A valve opens, and the blood is pumped down into the left ventricle.", "", "pop")] },
    { lines: ["The left ventricle pumps it out through the aorta, the main artery."], beats: [
      b(0, 5, { beat: 2 }, "Another valve opens, and the ventricle pumps the blood out.", "", "low"),
      b(0, 11, { cell: "ao" }, "The aorta carries the blood away from the heart. The ringed cell is on its way to the body.", "", "bright")] },
    { lines: ["Arteries carry blood away from the heart, and have thick, strong walls."], beats: [
      b(0, 6, { view: "wall", step: 0 }, "An artery has muscle in its wall. The wall takes the high pressure of the blood that has just been pumped.", "", "turn"),
      b(0, 11, { step: 1 }, "Here an artery and a vein lie side by side, cut across. The muscle in the wall of the vein is much thinner.", "", "pop")] },
    { lines: ["In the capillaries oxygen passes to the cells, through walls one cell thick."], beats: [
      b(0, 2, { view: "net", step: 0 }, "Capillaries are tiny blood vessels. They take blood from the arteries to the cells of the body, and then to the veins.", "", "turn"),
      b(0, 12, { view: "near" }, "The ringed cell drops off oxygen here, and picks up carbon dioxide. Nutrients pass through the thin walls too.", "", "pop")] },
    { lines: ["Veins bring the blood back to the heart, and some of them have valves."], beats: [
      b(0, 7, { view: "leg" }, "The ringed cell is in a vein now, on its way up from the toes. The blood in this vein is poor in oxygen.", "", "turn"),
      b(0, 13, { view: "flaps" }, "Veins in the arms and legs have valves like little flaps. They help to keep the blood from flowing backward.", "", "pop")] },
    { lines: ["Signals make the chambers squeeze, and valves open to let the blood through."], beats: [
      b(0, 4, { view: "big", cell: "ra", beat: 1, spark: 1 }, "The signals are electrical, and the heart makes them. They tell the four chambers to squeeze in a set rhythm.", "", "turn"),
      b(0, 12, { beat: 2, spark: 0 }, "One set of valves opens to let the blood down into the ventricles. Another set, open in this picture, lets the ventricles pump it out of the heart.", "", "low")] },
    { lines: ["A red blood cell lives about 120 days, and new ones are always made."], beats: [
      b(0, 6, { view: "fig", fig: "home" }, "The ringed cell has come back to the right atrium, where the round began. In one round it went through the heart twice: once on the right side, and once on the left.", "", "turn"),
      b(0, 13, { fig: "new" }, "Bone marrow, the spongy material inside the bones, makes new blood cells. A bone is drawn large here, with new red ones in it, and the ringed cell goes around again.", "The sheet of paper on the wall again, with the outline of the person. Red vessels go out from the heart, and blue ones come back to it. A bone in the leg is drawn large, with new red blood cells inside, and the cell with the white ring is on its way around once more.", "bright")] },
  ],
  cover: { ...START, fig: "round" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
