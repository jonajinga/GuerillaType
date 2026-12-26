/* Seeing and hearing: the fifth unit of The body (plans/the-body.md), drawn third, on the sheet and in the manner of the
   heart (heart.mjs) and of Eating (eat.mjs).

   One hand bell is rung once. Its light goes into an eye and its sound into an ear, each from the left, and the two halves
   are fellows: a way in, a thing that gathers, a layer of cells, a nerve, the brain. Light is a yellow band and sound is
   blue arcs, and both end where the signal begins, which is the same small mark in both. No image stands on the retina,
   only one bright spot, since no page says which way up it is; and both nerves stop at the edge of the brain, since no page
   says where in it they come to. The piece of the cochlea in line 10 is laid straight to be seen.

   The state, on the root:
     data-view    fig, eye, cells, ear, snail, strip, hair     what is seen
     data-near    0, 1             the front of the eye, near
     data-ray     0, 1, 2, 3       the light is at the cornea; through it; through the pupil; on the retina
     data-bend    0, 1             the light is seen to turn
     data-pupil   0, 1             the opening in the iris is small, or wide
     data-lens    0, 1             the lens is lit
     data-sig     0, 1             the light has become signals
     data-way     0, eye, ear, both     the way that is lit on the head
     data-wave    0, 1             the sound is in the ear canal
     data-drum    0, 1, 2, 3       the eardrum moves; and the bones are lit; and they pass it on
     data-coch    0, 1             the cochlea is lit
     data-step    0, 1             the second part of a picture
     data-names   off              the check takes the names away */
const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--se-${n})`;
const LIGHT = { page: "#F1EFE8", wallp: "#C6D5CB", wallpd: "#B5C7BB", paper: "#FBF8EF", paperd: "#E1DACA", tape: "#E6D9A8", table: "#A8683F", tabled: "#834C2B", skin: "#EADFD3", skind: "#B7A797", skinl: "#F4ECE3",
  brass: "#E3B23C", brassd: "#A3741A", brassl: "#F8DF93", wood: "#7A4A30", woodd: "#55301D", brain: "#E3B3B0", braind: "#BC8583", white: "#FFFDF8", scl: "#F4EFE6", scld: "#B9AFA0", gel: "#E6F1F4", cor: "#CDE6EE", cord: "#6FA6BC", iris: "#5F8F6B", irisd: "#3D6347", lens: "#D8EBF3", lensd: "#7FA9BE", ret: "#D98D80", retd: "#A95F52", nerve: "#E9C98F", nerved: "#B08A47",
  ray: "#F7CE4B", rayd: "#C08F14", snd: "#4A7DB8", sndl: "#9DBDE0", bone: "#FBF7EC", boned: "#B9AE96", drum: "#C9716A", drumd: "#8F4540", coch: "#C7A3CF", cochd: "#84598F", flu: "#BFDDEA", flud: "#7FAEC4", part: "#8A5B94", cell: "#F3C9BC", celld: "#B77E70", nuc: "#A8685E", cavity: "#F6E3D8", chem: "#4E9C7A" };
const DARK = { page: "#1F2A33", wallp: "#43574F", wallpd: "#3A4C45", paper: "#D9D4C5", paperd: "#B5AE9D", tape: "#B9AC7E", table: "#6B4630", tabled: "#4B2E1E", skin: "#CBBDAF", skind: "#93836F", skinl: "#D8CCBF",
  brass: "#CB9C31", brassd: "#8A6014", brassl: "#E6CA7C", wood: "#6B4029", woodd: "#452616", brain: "#C49794", braind: "#9A6967", white: "#EFEADD", scl: "#D9D3C6", scld: "#958B7C", gel: "#C3D3D8", cor: "#AECBD5", cord: "#58889C", iris: "#527C5D", irisd: "#33543C", lens: "#B9D0DA", lensd: "#668DA0", ret: "#BE776B", retd: "#8C4B40", nerve: "#CCAD75", nerved: "#927036",
  ray: "#E8BE3C", rayd: "#A87B0F", snd: "#3F6EA6", sndl: "#83A5CB", bone: "#E8E2D3", boned: "#9E947E", drum: "#AF605A", drumd: "#793733", coch: "#AC8AB4", cochd: "#6E4878", flu: "#A3C3D1", flud: "#668FA3", part: "#764C80", cell: "#D6AEA2", celld: "#9A675A", nuc: "#8C544B", cavity: "#DCC7BB", chem: "#418567" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--se-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const ps = (c, s, w, d, x = "") => p(c, d, ` stroke="${v(s)}" stroke-width="${w}" stroke-linejoin="round"${x}`);
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b2, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b2)}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, z, s, a = 0) => g(`translate(${r1(x)} ${r1(y)})${a ? ` rotate(${r1(a)})` : ""} scale(${z})`, s);
const k = (c, s) => `<g class="se-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink0") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${v(c)}">${t}</text>`;
const FULL = (c) => rect(c, -1500, -900, 4200, 2600);
const line = (pts) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;

/* ---------- The bell, and the one mark of a signal ---------- */
const BELL = `${ps("wood", "woodd", 4, "M-9-104C-9-116 9-116 9-104V-58H-9Z")}${o("brassd", 0, 50, 13)}${ps("brass", "brassd", 5, "M-18-58H18C36-46 32 0 56 36C60 44 56 50 48 50H-48C-56 50-60 44-56 36C-32 0-36-46-18-58Z")}${p("brassl", "M-14-48C-24-40-22 0-36 34H-24C-14 4-16-36-6-50Z")}${l("brassd", 4, "M-46 30H46")}`;
const MARK = (x, y, z = 1) => at(x, y, z, `<path fill="${v("spk")}" stroke="${v("ink0")}" stroke-width="2.6" stroke-linejoin="round" d="M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z"/>`);

/* ---------- The sheet on the wall, the bell on its table, and the head ---------- */
const TORSO = "M572 170C592 152 616 150 616 132V120H644V132C644 150 668 152 688 170C700 210 684 290 676 388C650 398 610 398 584 388C576 290 560 210 572 170Z";
const HEADP = "M630 36C660 36 677 56 677 82C677 108 660 128 632 128C614 129 600 122 596 112C593 107 597 104 593 101C590 98 594 95 592 91L582 88C580 84 587 76 589 68C592 48 608 36 630 36Z";
const OUTL = (c, w) => `<g fill="${v(c)}" stroke="${v(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="${HEADP}"/><path d="${TORSO}"/><path fill="none" stroke-width="${34 + w}" d="M584 196C552 236 536 300 522 392M676 196C708 236 724 300 738 392"/></g>`;
const OPT = "M611 79C616 84 621 85 626 81", AUD = "M646 104C648 98 647 92 643 87";
const FIG = k("fig", `${FULL("wallp")}${[...Array(22)].map((_, i) => rect("wallpd", -60 + i * 66, -900, 3, 2600)).join("")}${rect("wallpd", 420, 18, 452, 640, 6)}${rect("paper", 414, 10, 452, 640, 6)}
<g clip-path="url(#~sh)"><g transform="translate(-1260 -26) scale(3.05)">${OUTL("skind", 2.4)}${OUTL("skin", 0)}
${ps("brain", "braind", 1.4, "M608 60C607 47 624 39.5 640 40C660 40 674 54 672 69C671 77 667 80 669 86C671 95 661 101 654 97C649 94 650 88 644 86C638 86 632 86 628 81C622 81 619 78 618 73C611 71 608 67 608 60Z")}${l("braind", 1.1, "M616 54C622 50 626 58 632 53M640 46C646 48 642 56 650 58M660 54C664 60 658 64 664 70M626 68C632 62 638 72 646 66M650 78C656 74 662 78 668 80M655 88C659 86 663 88 667 87M655 92C659 90 663 92 666 91")}
${el("white", 603, 76, 7.4, 4.8, ` stroke="${v("skind")}" stroke-width="1"`)}${o("iris", 599.8, 76, 3.4)}${o("ink0", 598.8, 76, 1.7)}${l("skind", 1.4, "M595 66C600 62 607 63 611 66")}${l("ink0", 1.1, "M596 105C600 107 603 107 606 106")}
${ps("skinl", "skind", 1.4, "M646 92C654 90 658 98 655 105C653 111 649 111 648 117C646 122 640 120 640 114C638 104 638 94 646 92Z")}${l("skind", 1.2, "M645 98C650 97 652 102 649 106C646 108 646 111 644 113")}
${k("wo", `${l("nerved", 4, OPT)}${l("nerve", 2.6, OPT)}${MARK(612.5, 80, 0.2)}${MARK(618.5, 83.5, 0.2)}${MARK(624.5, 82, 0.2)}`)}${k("wa", `${l("nerved", 4, AUD)}${l("nerve", 2.6, AUD)}${MARK(646.4, 102, 0.2)}${MARK(647, 95.5, 0.2)}${MARK(644, 88.5, 0.2)}`)}</g></g>
${g("rotate(-8 432 22)", rect("tape", 398, 8, 70, 22, 2, ' opacity=".9"'))}${g("rotate(9 848 22)", rect("tape", 812, 8, 70, 22, 2, ' opacity=".9"'))}
${rect("tabled", -1500, 566, 4200, 900)}${rect("table", -1500, 556, 4200, 22)}${at(392, 500, 1.02, BELL)}`);

/* ---------- The eye, large, facing the bell ---------- */
const CY = 315, HALF = (s) => [-1, 1].map(s).join("");
const IRISB = (open) => HALF((m) => ps("iris", "irisd", 5, `M524 ${CY + m * 118}C508 ${CY + m * 96} 506 ${CY + m * (open + 20)} 516 ${CY + m * open}C526 ${CY + m * (open + 8)} 534 ${CY + m * 90} 536 ${CY + m * 122}Z`));
const BAND = (a) => `M${a.map(([x, y]) => `${x} ${CY - y}`).join("L")}L${[...a].reverse().map(([x, y]) => `${x} ${CY + y}`).join("L")}Z`;
const EYE = k("eye", `${FULL("page")}<g class="se-ball">
${ps("skin", "skind", 7, "M2600 -900H560C540 -260 462 -80 470 30C472 90 424 130 432 186C442 204 470 198 484 178L668 315H2600Z")}${ps("skin", "skind", 7, "M2600 1700H600C580 900 492 640 474 566C464 520 428 496 434 446C446 428 472 436 486 454L668 315H2600Z")}${rect("skin", 700, 290, 1900, 50)}${l("skind", 5, "M474 60C500 96 506 124 498 150M476 548C500 520 504 500 498 482")}
${k("lash", l("ink0", 5, "M434 180C420 176 404 164 396 146M431 188C414 190 396 184 384 172M436 194C420 202 402 202 388 196M434 450C420 454 408 464 402 478M432 442C416 440 402 444 392 452"))}
${l("nerved", 62, "M838 356C900 368 1000 372 1500 372")}${l("nerve", 50, "M838 356C900 368 1000 372 1500 372")}
${o("scld", 668, CY, 206)}${o("scl", 668, CY, 200)}
<path fill="none" stroke="${v("retd")}" stroke-width="21" d="M610 ${CY - 170}A180 180 0 1 1 610 ${CY + 170}"/><path fill="none" stroke="${v("ret")}" stroke-width="15" d="M610 ${CY - 170}A180 180 0 1 1 610 ${CY + 170}"/>
${o("gel", 668, CY, 170)}
${p("gel", `M532 ${CY - 128}C452 ${CY - 96} 426 ${CY - 44} 426 ${CY}S452 ${CY + 96} 532 ${CY + 128}Z`)}${l("cord", 22, `M524 ${CY - 124}C452 ${CY - 96} 432 ${CY - 44} 432 ${CY}S452 ${CY + 96} 524 ${CY + 124}`)}${l("cor", 14, `M524 ${CY - 124}C452 ${CY - 96} 432 ${CY - 44} 432 ${CY}S452 ${CY + 96} 524 ${CY + 124}`)}
${k("lensl", ps("ray", "rayd", 12, `M564 ${CY - 70}C596 ${CY - 40} 596 ${CY + 40} 564 ${CY + 70}C536 ${CY + 40} 536 ${CY - 40} 564 ${CY - 70}Z`, ' opacity=".55"'))}${ps("lens", "lensd", 5, `M564 ${CY - 70}C596 ${CY - 40} 596 ${CY + 40} 564 ${CY + 70}C536 ${CY + 40} 536 ${CY - 40} 564 ${CY - 70}Z`)}
${k("ra", p("ray", BAND([[204, 3], [430, 40]]), ' opacity=".85"') + l("rayd", 5, `M316 ${CY - 10}L326 ${CY}L316 ${CY + 10}M386 ${CY - 10}L396 ${CY}L386 ${CY + 10}`))}
${k("rb", p("ray", BAND([[430, 40], [510, 24]]), ' opacity=".85"') + l("rayd", 5, `M464 ${CY - 11}L475 ${CY}L464 ${CY + 11}`) + HALF((m) => l("ray", 5, `M206 ${CY + m * 3}L442 ${CY + m * 64}L508 ${CY + m * 40}`)))}
${k("rc", p("ray", BAND([[508, 24], [552, 20]]), ' opacity=".85"'))}${k("rd", `${p("ray", BAND([[552, 20], [576, 20], [842, 0]]), ' opacity=".85"')}${o("rayd", 844, CY, 13)}${o("ray", 844, CY, 9)}`)}
${k("bends", `${l("rayd", 4, `M206 ${CY - 3}L430 ${CY - 40}L510 ${CY - 24}M206 ${CY + 3}L430 ${CY + 40}L510 ${CY + 24}`)}${l("ink0", 3, `M430 ${CY - 40}L500 ${CY - 67}M430 ${CY + 40}L500 ${CY + 67}`, ' stroke-dasharray="3 9"')}`)}
${k("small", IRISB(26))}${k("wide", IRISB(54) + HALF((m) => l("ray", 5, `M506 ${CY + m * 40}L548 ${CY + m * 30}`)))}
</g>${k("ebell", at(356, 326, 0.46, BELL))}`);

/* ---------- A small piece of the retina, near ---------- */
const ROD = (y) => `${ps("cell", "celld", 5, `M486 ${y - 30}H718C752 ${y - 30} 752 ${y + 30} 718 ${y + 30}H486C452 ${y + 30} 452 ${y - 30} 486 ${y - 30}Z`)}${el("nuc", 602, y, 17, 15)}`;
const ROWS = [54, 146, 238, 330, 422, 514, 606];
const CELLS = k("cells", `${FULL("ret")}${rect("gel", -1500, -900, 1930, 2600)}${ROWS.map(ROD).join("")}${ROWS.map((y, i) => rect("ray", -1500, y - 11, 1950 + (i % 2) * 8, 22, 6, ' opacity=".9"')).join("")}
${k("sigs", ROWS.map((y) => MARK(668, y, 1.05) + MARK(712, y, 1.05)).join(""))}`);

/* ---------- The ear, large, from its outside at the left ---------- */
const ARCS = (xs, y, h, c = "snd", w = 7) => xs.map((x, i) => l(c, w, `M${x} ${y - h - i * 6}Q${x + 18 + i * 3} ${y} ${x} ${y + h + i * 6}`)).join("");
const SPIRAL = (cx, cy, a, turns, from = 0, way = 1, round = 48) => { const n = Math.round(turns * round); return [...Array(n + 1)].map((_, i) => { const t = from + way * (i / round) * 2 * Math.PI, r = a * (1 - (i / n) ** 1.18 / 1.12); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }); };
const BONES = `${ps("bone", "boned", 4, "M668 272C660 258 668 244 682 246C696 248 698 264 690 274C684 292 676 312 662 326C656 326 654 320 656 314C664 300 668 286 668 272Z")}${ps("bone", "boned", 4, "M694 256C704 246 722 250 722 264C720 276 714 282 716 300C716 308 708 308 706 302C704 286 694 282 690 272Z")}${ps("bone", "boned", 4, "M716 298C728 290 752 292 756 300V316C752 322 728 324 716 312C710 308 710 302 716 298ZM728 302V311H746V302Z", ' fill-rule="evenodd"')}`;
const EAR = k("ear", `${FULL("page")}${rect("skin", 476, -900, 2400, 2600)}${l("skind", 7, "M476 -900V130M476 452V1500")}
${ps("skin", "skind", 7, "M486 420C470 470 440 500 404 486C372 470 384 420 372 376C356 318 338 240 366 176C396 116 470 108 500 168C512 200 506 236 494 262Z")}${l("skind", 6, "M470 246C478 196 452 160 420 172C388 188 384 244 396 300C404 340 404 380 412 414C420 440 444 440 452 414")}${rect("skin", 476, 170, 60, 250)}
${ps("cavity", "skind", 5, "M430 268C470 262 540 272 652 262V338C560 332 480 340 430 336C418 316 418 288 430 268Z")}${ps("cavity", "skind", 5, "M652 232C690 216 744 220 764 250V350C740 372 690 372 652 356Z")}
${k("cochpale", `${ps("coch", "cochd", 5, "M760 284C780 250 810 236 850 240C906 246 926 300 908 346C890 392 832 400 800 372C780 356 776 336 760 322Z")}${l("cochd", 5, line(SPIRAL(846, 316, 58, 2.1, 2.9)))}`)}
${l("nerved", 40, "M900 356C940 392 1000 404 1500 404")}${l("nerve", 30, "M900 356C940 392 1000 404 1500 404")}
${k("cochlit", `${ps("coch", "ink0", 7, "M760 284C780 250 810 236 850 240C906 246 926 300 908 346C890 392 832 400 800 372C780 356 776 336 760 322Z")}${l("cochd", 6, line(SPIRAL(846, 316, 58, 2.1, 2.9)))}`)}
<g class="se-bones">${BONES}</g>${k("bonelit", `<g opacity=".9">${BONES.replaceAll(v("boned"), v("ink0"))}</g>`)}
<g class="se-drum">${l("drumd", 13, "M650 260C642 284 642 314 652 340")}${l("drum", 7, "M650 260C642 284 642 314 652 340")}</g>
${ARCS([180, 204, 228, 252, 276, 300, 324, 346], 300, 0).replace(/M(\d+) (-?\d+)Q(\d+) 300 (\d+) (\d+)/g, (_, x) => `M${x} 262Q${+x + 20} 300 ${x} 338`)}${k("canal", ARCS([448, 486, 524, 562, 600], 300, 14).replace(/M(\d+) (-?\d+)Q(\d+) 300 (\d+) (\d+)/g, (_, x) => `M${x} 280Q${+x + 16} 300 ${x} 320`))}
${k("shake", `${l("drumd", 4, "M630 272C626 288 626 310 632 326")}${l("drumd", 4, "M664 344C668 350 676 352 682 350", ' opacity="0"')}`)}
${k("onward", `${[[676, 232, -30], [716, 236, 0], [754, 276, 40]].map(([x, y, a], i) => at(x, y, 1 + i * 0.22, l("drumd", 4, "M-12 0C-8-9 8-9 12 0M-7 7C-4 2 4 2 7 7"), a)).join("")}`)}`);

/* ---------- The cochlea by itself, and a piece of it laid straight ---------- */
const SP = `M-300 552H${line(SPIRAL(636, 314, 238, 2.6, Math.PI / 2, -1, 110)).slice(1)}`;
const SNAIL = k("snail", `${FULL("skin")}${[["cochd", 80], ["coch", 70], ["flu", 50], ["part", 7]].map(([c, w]) => l(c, w, SP)).join("")}`);
const WV = (y, a, len = 210, from = -300, to = 1560, ph = 0) => { const q = []; for (let x = from; x <= to; x += 15) { const e = Math.exp(-(((x - 640) / 210) ** 2)); q.push([x, y + a * e * Math.sin(((x + ph) / len) * 2 * Math.PI)]); } return q; };
const STRIPV = k("strip", `${FULL("cochd")}${rect("coch", -1500, 60, 4200, 510)}${rect("flu", -1500, 92, 4200, 446)}${[136, 186, 430, 480].map((y, i) => l("flud", 6, line(WV(y, 22, 210, -300, 1560, i * 20)))).join("")}
<g class="se-wavea">${l("part", 24, line(WV(312, 46)))}</g>`);

/* ---------- Hair cells, on the partition ---------- */
const HAIRC = (lean) => `${ps("cell", "celld", 5, "M-34-86C-34-100 34-100 34-86L30 10C28 34-28 34-30 10Z")}${el("nuc", 0, -10, 14, 16)}${[-20, -7, 7, 20].map((x, i) => l("celld", 7, `M${x}-94C${x}-108 ${r1(x + lean * 0.4)}-116 ${r1(x + lean)}-${r1(128 + i * 6 - Math.abs(lean) * 0.5)}`)).join("")}`;
const PARTW = WV(446, 40, 420, -600, 1860, 60), hAt = (x) => 446 + 40 * Math.exp(-(((x - 640) / 210) ** 2)) * Math.sin(((x + 60) / 420) * 2 * Math.PI);
const HAIR = k("hair", `${FULL("flu")}
${k("row", `${l("cochd", 28, "M-300 188H1560")}${l("coch", 18, "M-300 188H1560")}${l("part", 44, line(PARTW))}${[-40, 70, 180, 290, 400, 510, 620, 730, 840, 950, 1060, 1170, 1280].map((x) => at(x, hAt(x) - 34, 0.92, HAIRC(0))).join("")}`)}
${k("one", `${FULL("flu")}${l("cochd", 40, "M-300 148H1560")}${l("coch", 26, "M-300 148H1560")}${rect("part", -1500, 520, 4200, 60)}${at(630, 480, 2.35, HAIRC(26))}${at(270, 500, 2.2, HAIRC(24), -2)}${at(990, 500, 2.2, HAIRC(24), 2)}
${[[552, 196], [530, 226], [566, 232], [752, 192], [774, 222], [738, 234]].map(([x, y]) => o("chem", x, y, 8, ` stroke="${v("ink0")}" stroke-width="2"`)).join("")}${[[618, 286], [652, 312], [604, 338], [640, 360]].map(([x, y]) => o("chem", x, y, 8, ` stroke="${v("ink0")}" stroke-width="2"`)).join("")}
${l("nerved", 26, "M630 548V1400")}${l("nerve", 17, "M630 548V1400")}${MARK(630, 516, 1.5)}${MARK(630, 566, 1.5)}${MARK(630, 612, 1.5)}`)}`);

const VIEWS = { fig: FIG, eye: EYE, cells: CELLS, ear: EAR, snail: SNAIL, strip: STRIPV, hair: HAIR };
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.55 + 20; return rect("white0", x - w / 2, y - z * 0.98, w, z * 1.38, 6) + T(x, y, z, t); };
const LEAD = (d) => l("white0", 7, d) + l("ink0", 3, d);
const NAMES = {
  corn: `${LEAD("M563 296L470 470")}${TAG(452, 494, "cornea")}`, corn2: TAG(430, 90, "cornea"),
  iris: `${LEAD("M637 242L520 92")}${TAG(506, 86, "iris")}`, pup: `${LEAD("M626 316L560 536")}${TAG(552, 560, "pupil")}`, lens: `${LEAD("M668 366L684 548")}${TAG(686, 572, "lens")}`, ret: `${LEAD("M864 210L872 112")}${TAG(872, 104, "retina")}`,
  light: TAG(376, 569, "light"), sigs: `${LEAD("M728 514L800 514")}${TAG(850, 523, "signals")}`, brain: `${LEAD("M758 116L806 74")}${TAG(816, 62, "brain")}`, opt: `${LEAD("M628 230L500 90")}${TAG(490, 78, "optic nerve", 23)}`, aud: `${LEAD("M714 266L800 336")}${TAG(832, 352, "auditory nerve", 22)}`,
  waves: TAG(414, 90, "sound waves"), canal: TAG(540, 384, "ear canal", 23), drum: `${LEAD("M650 346L626 440")}${TAG(610, 462, "eardrum", 23)}`,
  bones: `${LEAD("M680 246L640 176M712 250L716 150M738 292L806 196")}${TAG(604, 168, "malleus", 23)}${TAG(716, 142, "incus", 23)}${TAG(826, 190, "stapes", 23)}`, coch: TAG(842, 440, "cochlea"),
  part: `${LEAD("M452 100L520 150")}${TAG(410, 92, "partition")}`, part2: TAG(640, 400, "partition"), hairt: TAG(630, 584, "hair cells"),
};
export const svg = `<svg class="se-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~sh"><rect x="414" y="10" width="452" height="640" rx="6"/></clipPath></defs>
${Object.values(VIEWS).join("\n")}
${k("names", Object.entries(NAMES).map(([n, s]) => k(`n${n}`, s)).join(""))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".se-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", all = Object.keys(VIEWS);
const two = (a, x, b2, y, c, css = SHOW) => `${S}${sel(a, ...[x].flat())}${sel(b2, ...[y].flat())} ${c}{${css}}`;
const HID = ["wo", "wa", "lensl", "rb", "rc", "rd", "bends", "wide", "sigs", "cochlit", "bonelit", "canal", "shake", "onward", "one"];
export const css = `${S}{${vars(LIGHT)};--se-ink0:#1B1A2A;--se-white0:#FBFAF7;--se-spk:#FFF1B8}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("page")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${[...all, ...HID].map((n) => `.se-${n}`).join()},${Object.keys(NAMES).map((n) => `.se-n${n}`).join()}){opacity:0}
${all.map((n) => on("view", [n], `.se-${n}`, SHOW)).join("")}
${S} g.se-ball{transition:transform .9s ease-in-out}${S} .se-ball{transform:translate(216px,63px) scale(.8)}${on("near", [1], ".se-ball", "transform:translate(-560px,-409px) scale(2.3)")}${on("near", [1], ".se-ebell", HIDE)}${on("near", [1], ".se-lash", HIDE)}
${on("ray", [1, 2, 3], ".se-rb", SHOW)}${on("ray", [2, 3], ".se-rc", SHOW)}${on("ray", [3], ".se-rd", SHOW)}${on("bend", [1], ".se-bends", SHOW)}${on("pupil", [1], ".se-wide", SHOW)}${on("pupil", [1], ".se-small", HIDE)}${on("lens", [1], ".se-lensl", SHOW)}
${on("sig", [1], ".se-sigs", SHOW)}${on("way", ["eye", "both"], ".se-wo", SHOW)}${on("way", ["ear", "both"], ".se-wa", SHOW)}
${on("wave", [1], ".se-canal", SHOW)}${on("drum", [1, 2, 3], ".se-shake", SHOW)}${on("drum", [2, 3], ".se-bonelit", SHOW)}${on("drum", [3], ".se-onward", SHOW)}${on("coch", [1], ".se-cochlit", SHOW)}${on("step", [1], ".se-one", SHOW)}${on("step", [1], ".se-row", HIDE)}
@keyframes se-shake{0%,100%{transform:none}20%,60%{transform:translateX(5px)}40%,80%{transform:translateX(-4px)}}${S}.is-live${sel("view", "ear")}${sel("drum", 1)} .se-drum,${S}.is-live${sel("view", "ear")}${sel("drum", 3)} .se-bones{animation:se-shake .7s ease-in-out 1}
@keyframes se-along{from{transform:translateX(-90px)}to{transform:none}}${S}.is-live${sel("view", "strip")} .se-wavea{animation:se-along 1.4s ease-out 1}
${two("view", "eye", "near", 1, ".se-ncorn2")}${two("view", "eye", "ray", 2, ":is(.se-niris,.se-npup)")}${two("view", "eye", "lens", 1, ":is(.se-nlens,.se-nret,.se-ncorn)")}${two("view", "eye", "near", 0, ".se-ncorn")}
${on("view", ["cells"], ".se-nlight", SHOW)}${two("view", "cells", "sig", 1, ".se-nsigs")}${two("view", "fig", "way", ["eye", "ear", "both"], ".se-nbrain")}${two("view", "fig", "way", ["eye", "both"], ".se-nopt")}${two("view", "fig", "way", ["ear", "both"], ".se-naud")}
${two("view", "ear", "drum", 0, ".se-nwaves")}${two("view", "ear", "wave", 1, ":is(.se-ncanal,.se-ndrum)")}${two("view", "ear", "drum", 2, ".se-nbones")}${two("view", "ear", "coch", 1, ".se-ncoch")}${on("view", ["snail"], ".se-npart", SHOW)}${on("view", ["strip"], ".se-npart2", SHOW)}${two("view", "hair", "step", 0, ".se-nhairt")}
${S}${sel("names", "off")} .se-names{opacity:0}${S}[data-box="narrow"] .se-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look, sound, step) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "fig", near: 0, ray: 0, bend: 0, pupil: 0, lens: 0, sig: 0, way: 0, wave: 0, drum: 0, coch: 0, step: 0 };
export const story = {
  id: "see", title: "Seeing and hearing", after: "", ages: "Age 11 and up", grain: "line",
  about: "One bell is rung once. Its light goes into an eye and its sound into an ear, and both reach the brain as signals.",
  start: { set: { ...START }, look: "A hand bell stands on a table. On a large sheet of paper on the wall is the outline of a person, whose head is turned to its side, toward the bell. An eye and an ear are drawn on the head." },
  pages: [
    { lines: ["Light passes through the cornea, the clear front layer of the eye."], beats: [
      b(0, 4, { view: "eye" }, "The bell has been rung once. This is an eye, large, and seen from its side. The light of the bell comes to it from the left.", "", "bell"),
      b(0, 11, { ray: 1 }, "The cornea covers the front of the eye. It is clear, and the light goes through it.", "", "pop")] },
    { lines: ["The cornea is shaped like a dome, and it bends the light."], beats: [
      b(0, 6, { near: 1 }, "Seen from its side, the dome is a curve.", "", "turn"),
      b(0, 11, { bend: 1 }, "The dotted lines show where the light was heading. The bend helps the eye to focus it.", "", "pop")] },
    { lines: ["Some of the light enters the eye through the pupil, an opening in the iris."], beats: [
      b(0, 9, { near: 0, bend: 0, ray: 2, pupil: 1 }, "The pupil is not a spot on the eye. It is an opening, at the center of the iris.", "", "turn"),
      b(0, 14, { pupil: 0 }, "The iris is the colored part of the eye. It makes the pupil larger or smaller, and so it controls how much light gets in.", "", "low")] },
    { lines: ["The lens works together with the cornea to focus the light on the retina."], beats: [
      b(0, 1, { lens: 1 }, "The lens is a clear part of the eye, behind the iris.", "", "pop"),
      b(0, 13, { ray: 3 }, "The light comes together on the retina. The retina lines the back of the eye, and is sensitive to light.", "", "bright")] },
    { lines: ["Special cells in the retina turn the light into electrical signals."], beats: [
      b(0, 4, { view: "cells" }, "Here is a small piece of the retina, drawn large. The cells are called photoreceptors.", "", "turn"),
      b(0, 10, { sig: 1 }, "Light came in, and it has been turned into signals. It is the signals that go to the brain.", "", "bright")] },
    { lines: ["The optic nerve carries the signals to the brain, which turns them into images."], beats: [
      b(0, 2, { view: "fig", way: "eye" }, "The optic nerve goes from the back of the eye to the brain. It is a bundle of more than a million nerve fibers.", "", "turn"),
      b(0, 13, {}, "So the eye does not do it all. Seeing depends on the brain as much as on the eyes.", "", "pop")] },
    { lines: ["Sound waves enter the outer ear, and travel through the ear canal to the eardrum."], beats: [
      b(0, 5, { view: "ear", way: 0 }, "This is an ear, large, from its outside at the left to its inside at the right. The outer ear is the part that shows on the head, and the ear canal. It catches the sound of the bell.", "", "bell"),
      b(0, 14, { wave: 1 }, "The sound waves came through the air. The ear canal is narrow, and leads to the eardrum.", "", "pop")] },
    { lines: ["The eardrum vibrates, and sends the vibrations to three tiny bones."], beats: [
      b(0, 2, { drum: 1 }, "It is the sound waves that make it vibrate.", "", "low"),
      b(0, 10, { drum: 2 }, "The bones are in the middle ear. They are called the malleus, the incus, and the stapes.", "", "pop")] },
    { lines: ["The bones increase the vibrations, and send them to the cochlea."], beats: [
      b(0, 4, { drum: 3 }, "The vibrations move through the three bones, and go on farther into the ear.", "", "low"),
      b(0, 10, { coch: 1 }, "The cochlea is in the inner ear.", "", "pop")] },
    { lines: ["The cochlea is shaped like a snail, and the fluid inside it ripples."], beats: [
      b(0, 6, { view: "snail" }, "A partition that can stretch runs through the cochlea, from its beginning to its end. It splits it into an upper part and a lower part.", "", "turn"),
      b(0, 12, { view: "strip" }, "Here a piece of the cochlea is drawn straight. The vibrations make the fluid ripple, and a wave travels along the partition.", "", "low")] },
    { lines: ["Cells called hair cells ride the wave, and make an electrical signal."], beats: [
      b(0, 3, { view: "hair" }, "Hair cells are not hairs. They are cells that sit on the partition, and each has tiny parts like hairs on its top.", "", "turn"),
      b(0, 11, { step: 1 }, "As a cell goes up and down, these tiny parts bend. The bending opens channels at their tips. Chemicals rush in, and that makes the signal.", "", "bright")] },
    { lines: ["The auditory nerve carries the signal to the brain, which turns it into a sound."], beats: [
      b(0, 8, { view: "fig", way: "ear" }, "Sound waves in the air came as far as the ear. What goes on to the brain is an electrical signal. So hearing depends on the brain too.", "", "turn"),
      b(0, 14, { way: "both" }, "The light and the sound of one bell have both come to the brain, and both as electrical signals. The brain makes an image of the one, and a sound of the other.", "The sheet of paper on the wall again, and the bell on its table. On the outline of the head two lines are lit. One goes from the back of the eye to the brain, and the other from inside the ear to the brain.", "bright")] },
  ],
  cover: { ...START, view: "eye", ray: 3, lens: 1 },
  sounds: {
    bell: { ms: 900, parts: [["tone", { from: 880, ms: 820, peak: 0.1 }], ["tone", { from: 1766, ms: 520, peak: 0.05 }], ["tone", { from: 2420, ms: 300, peak: 0.03 }]] },
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
