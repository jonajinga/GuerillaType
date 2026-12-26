/* Tones: the first unit of Music (plans/music.md).

   One string on a long wooden box, with a red dot at its middle, and under it a strip of paper on which a line shows
   where the dot is as time goes by. All the lines are true sines of one wavelength (STEP), since it is one string; only
   the ragged one, which a stone makes, has none. The tune is Frère Jacques in G, as it is printed in a French songbook
   of the nineteenth century; TUNE below is what the words sound (story/tune.js) and what the last picture shows.

   The state, on the root:
     data-view    string, barn, band, pitch, page, tune
     data-swing   0, mid, wide, small     how far the string swings
     data-line    0, even, once, thrice, wide, small, long, short, flat, gap     what is on the paper
     data-more    0, 1                    the second half of the picture
     data-part    0, 1, 2, 3              eight tones, on a thread, the whole tune, and the one who sleeps
     data-names   off                     the check takes the names away */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--mu-${n})`;
const LIGHT = { wall: "#F3DFC0", walld: "#E6CBA2", table: "#A8683F", tabled: "#834C2B", tablel: "#C48255", box: "#D9994F", boxd: "#A96D2C", boxl: "#EDB970", hole: "#5B3417", ink: "#2B2433", paper: "#FFFBF0", paperd: "#DCCFB4", rule: "#CDBE9F", str: "#FFF6DC", strd: "#6E5230", red: "#D93A35", redd: "#9E2320", barn: "#B4453A", barnd: "#8A2F28", barnl: "#C96254", grass: "#8DB56B", grassd: "#6C9450", sky: "#BFE0EA", stone: "#9AA1AE", stoned: "#6F7685", stonel: "#C0C6D0", cop: "#D07C45", copd: "#9C5427", copl: "#E9A470", skin: "#F7ECD4", metal: "#C9CFD8", metald: "#7F8896", metall: "#EEF1F5", blue: "#4470B4", blued: "#2C4F88", night: "#33406E", moon: "#FFE9A6", face: "#EBC19C", faced: "#C99670", hair: "#6A4327", stick: "#6E5230", linen: "#FFFDF6", linend: "#DDD2BA" };
const DARK = { wall: "#2B2A44", walld: "#232238", table: "#5E3A28", tabled: "#42271A", tablel: "#7A4E37", box: "#B67C3C", boxd: "#855321", boxl: "#D09A55", hole: "#3A2110", ink: "#F3EEE2", paper: "#3A3750", paperd: "#1E1D30", rule: "#57536F", str: "#FFF6DC", strd: "#20182C", red: "#F0574F", redd: "#A92E2A", barn: "#8E3A33", barnd: "#6A2824", barnl: "#A5524A", grass: "#3F6550", grassd: "#325242", sky: "#26345A", stone: "#7F8798", stoned: "#5B6272", stonel: "#A4ACBB", cop: "#B96C3B", copd: "#844623", copl: "#D79261", skin: "#E3D8BF", metal: "#A9B0BC", metald: "#666F7E", metall: "#D5DAE2", blue: "#4F79BC", blued: "#33558C", night: "#182040", moon: "#F4DE9C", face: "#D9AE8A", faced: "#AD7D5B", hair: "#4E3120", stick: "#A98A5E", linen: "#E4DDCF", linend: "#B4AB9B" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--mu-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="mu-${c}">${s}</g>`;
const T = (x, y, s, t, c = "ink", a = "middle") => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;

/* ---------- The tune ---------- */
const half = [["G4", 1], ["A4", 1], ["B4", 1], ["G4", 1]], up = [["B4", 1], ["C5", 1], ["D5", 2]];
const bells = [["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 1], ["G4", 1]], din = [["G4", 1], ["D4", 1], ["G4", 2]];
export const TUNE = [...half, ...half, ...up, ...up, ...bells, ...bells, ...din, ...din];

/* ---------- The room, the string, and the paper ---------- */
/* What hangs at the two ends of a wide picture: a window with the bell tower in it, and a guitar. */
const TOWER = `${rect("tabled", 34, 60, 150, 236, 10)}${rect("night", 44, 70, 130, 216, 5)}${o("moon", 148, 100, 15)}${p("copd", "M66 172L96 116L126 172Z")}${rect("stone", 70, 170, 52, 116)}${rect("night", 82, 184, 28, 34, 14)}${p("copl", "M86 212C90 208 88 194 96 194S102 208 106 212Z")}${l("tabled", 6, "M109 70V286M44 178H174")}`;
const GUITAR = g("translate(1150 190) rotate(7)", `${l("stick", 4, "M0-150V-132")}${rect("tabled", -9, -132, 18, 150, 3)}${rect("tabled", -15, -146, 30, 34, 5)}${p("boxd", "M0-10C34-14 42 14 34 36C28 54 58 66 56 100C54 140 24 150 0 150S-54 140-56 100C-58 66-28 54-34 36C-42 14-34-14 0-10Z")}${p("box", "M0-4C28-8 36 14 28 36C22 58 50 68 49 100C47 134 22 142 0 142S-47 134-49 100C-50 68-22 58-28 36C-36 14-28-8 0-4Z")}${o("hole", 0, 58, 17)}${rect("tabled", -22, 106, 44, 8, 3)}${l("str", 1.6, "M-4-128V108M0-128V108M4-128V108")}`);
const FLOORS = `${rect("wall", -1500, -900, 4260, 1300)}${[...Array(30)].map((_, i) => rect("walld", -1480 + i * 140, -900, 6, 1290)).join("")}${rect("tabled", -1500, 384, 4260, 1200)}${rect("table", -1500, 384, 4260, 16)}${rect("tablel", -1500, 384, 4260, 4)}${TOWER}${GUITAR}`;
const X0 = 392, X1 = 868, SY = 216, MID = (X0 + X1) / 2;
const bow = (a) => `M${X0} ${SY}Q${MID} ${r1(SY - 2 * a)} ${X1} ${SY}`;
const SWING = (n, a) => k(`s${n}`, `${p("str", `${bow(a)}Q${MID} ${r1(SY + 2 * a)} ${X0} ${SY}Z`, ' opacity=".34"')}${l("strd", 2.5, bow(-a), ' opacity=".5"')}${o("red", MID, SY + a, 13, ' opacity=".35"')}${k("go", `${l("strd", 8, bow(a))}${l("str", 4, bow(a))}`)}${k("dot", `${o("redd", MID, SY - a, 14)}${o("red", MID, SY - a, 11)}`)}`);
const BOX = `${rect("tabled", 356, 376, 560, 16, 8, ' opacity=".5"')}${rect("boxd", 340, 268, 580, 114, 12)}${rect("box", 340, 262, 580, 106, 12)}${rect("boxl", 340, 262, 580, 16, 8)}${[300, 326, 350].map((y, i) => l("boxd", 2, `M${362 + i * 9} ${y}C500 ${y + 8} 600 ${y - 7} ${890 - i * 12} ${y + 3}`, ' opacity=".45"')).join("")}${el("boxd", 630, 324, 58, 28)}${el("hole", 630, 325, 51, 22)}
${p("stick", `M${X0 - 16} 264L${X0 - 4} ${SY - 4}H${X0 + 4}L${X0 + 16} 264Z`)}${p("stick", `M${X1 - 16} 264L${X1 - 4} ${SY - 4}H${X1 + 4}L${X1 + 16} 264Z`)}${l("strd", 7, `M${X0} ${SY}L352 262M${X1} ${SY}L908 262`)}${l("str", 3.5, `M${X0} ${SY}L352 262M${X1} ${SY}L908 262`)}${o("metald", 352, 262, 8)}${o("metald", 908, 262, 8)}`;
const STILL = k("s0", `${l("strd", 8, `M${X0} ${SY}H${X1}`)}${l("str", 4, `M${X0} ${SY}H${X1}`)}${o("redd", MID, SY, 14)}${o("red", MID, SY, 11)}`);

const PY = 506, PX0 = 372, PX1 = 888, STEP = 34, PEAK = 38;
const PAPER = (x = 340, w = 580) => `${rect("paperd", x + 5, 432, w, 152, 5)}${rect("paper", x, 426, w, 152, 5)}${l("rule", 2, `M${x + 16} ${PY}H${x + w - 16}`, ' stroke-dasharray="2 9"')}`;
/* A sine by its own points, `a` saying how high it is at each place. */
const sine = (a, from = PX0, to = PX1) => { let d = ""; for (let x = from; x <= to + 0.01; x += STEP / 8) d += `${d ? "L" : "M"}${r1(x)} ${r1(PY - a(x) * Math.sin(((x - from) / STEP) * 2 * Math.PI))}`; return d; };
const flat = (a, b2) => `M${a} ${PY}H${b2}`;
const die = (from, len) => (x) => PEAK * Math.exp(-(x - from) / len);
const third = (PX1 - PX0) / 3;
const LINES = {
  even: sine(() => PEAK * 0.72),
  once: sine(die(PX0, 70), PX0, PX0 + 136) + `H${r1(PX0 + third - 6)}`,
  thrice: [0, 1, 2].map((i) => sine(die(PX0 + i * third, 70), PX0 + i * third, PX0 + i * third + 136) + `H${r1(PX0 + (i + 1) * third - (i < 2 ? 6 : 0))}`).join(""),
  wide: sine(() => 58), small: sine(() => 15),
  long: sine(die(PX0, 330)),
  short: `${sine(() => PEAK, PX0, PX0 + 4 * STEP)}H${PX1}`,
  flat: flat(PX0, PX1),
  gap: `${sine(() => PEAK * 0.72, PX0, PX0 + 5 * STEP)}H${PX0 + 10 * STEP}${sine(() => PEAK * 0.72, PX0 + 10 * STEP, PX0 + 15 * STEP).replace("M", "L")}`,
};
const RAG = [0, 22, -9, 44, -52, 12, -20, 31, 6, -38, 58, -14, 9, -46, 26, -5, 17, -29, 40, -11, 3, -22, 13, -34, 20, -7, 11, -13, 6, -9, 4, -3, 2, 0];
const RAGGED = RAG.map((y, i) => `${i ? "L" : "M"}${r1(PX0 + (i * (PX1 - PX0)) / 33 + (i % 3) * 3)} ${PY - y}`).join("");
const REST = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, p("ink", "M-6-38L12-14C2-4 2 2 12 16C0 10-8 14 4 34C-20 22-16 4 0 8L-14-10C-2-20-2-26-6-38Z"));
/* A finger, from above, which stops the string. */
const FINGER = `${p("blued", "M700-20H812V44H700Z")}${rect("linen", 694, 34, 124, 24, 8)}${p("faced", "M704 58H808C814 96 806 124 792 138L784 144C786 170 786 192 782 212C780 226 756 226 754 212L748 150C718 148 702 110 704 58Z")}${p("face", "M708 58H796C800 94 794 122 780 134L776 138C778 168 778 190 775 210C772 219 760 219 758 210L752 142C724 142 708 104 708 58Z")}${l("faced", 3, "M744 100C742 116 744 130 752 142M772 104C772 118 774 128 776 138")}${rect("linen", 760, 188, 14, 20, 6)}`;
const STRING = k("string", `${FLOORS}${BOX}${STILL}${SWING("mid", 26)}${SWING("wide", 46)}${SWING("small", 10)}${k("lfinger", FINGER)}${PAPER()}${Object.entries(LINES).map(([n, d]) => k(`l${n}`, l("red", 5, d))).join("")}${k("more", l("ink", 4, [...Array(15)].map((_, i) => `M${r1(PX0 + STEP / 4 + i * STEP)} ${r1(PY - PEAK * 0.72 - 12)}v-14`).join("")))}${k("lsign", `${o("paper", MID, PY - 4, 47)}${REST(MID, PY - 2, 1.05)}`)}`);

/* ---------- A stone and a barn ---------- */
const TREE = (x, y, q) => g(`translate(${x} ${y}) scale(${q})`, `${rect("stick", -8, -40, 16, 44)}${o("grassd", 0, -88, 54)}${o("grass", -12, -98, 40)}`);
const BARN = k("barn", `${rect("sky", -1500, -900, 4260, 1400)}${TREE(110, 376, 1.5)}${TREE(232, 376, 1)}${TREE(1120, 376, 1.7)}${rect("grassd", -1500, 372, 4260, 1300)}${rect("grass", -1500, 372, 4260, 26)}
${p("barnd", "M560 160L760 22L960 160V380H560Z")}${p("barn", "M572 166L760 38L948 166V380H572Z")}${[...Array(12)].map((_, i) => l("barnd", 3, `M${600 + i * 30} ${r1(52 + Math.abs(5.33 - i) * 21)}V378`)).join("")}${l("stonel", 14, "M548 170L760 24L972 170")}${rect("barnd", 712, 236, 104, 144, 4)}${l("stonel", 6, "M716 240H812V378M716 240V378M716 240L812 378M812 240L716 378")}
${l("ink", 4, "M380 330C420 236 500 200 566 226", ' stroke-dasharray="3 14"')}${p("stoned", "M556 214C574 206 592 218 590 236C588 252 566 256 556 246C548 238 546 220 556 214Z")}${p("stone", "M558 214C574 208 586 218 584 232C580 244 566 248 558 242C550 234 548 220 558 214Z")}${l("ink", 6, "M604 190L622 168M612 226H642M604 262L624 282")}${PAPER()}${l("red", 5, RAGGED)}`);

/* ---------- A kettledrum and castanets ---------- */
const KET = `${l("metald", 12, "M-60 96L-84 176M60 96L84 176M0 116V176")}${p("copd", "M-112-40C-112 70-60 122 0 122S112 70 112-40Z")}${p("cop", "M-112-40C-112 58-66 108-12 114C40 100 76 40 84-40Z")}${p("copl", "M-92-26C-90 26-68 66-44 84C-60 46-66 10-64-26Z")}${rect("metald", -120, -56, 240, 26, 8)}${el("metal", 0, -56, 120, 28)}${el("skin", 0, -58, 108, 22)}${l("stick", 9, "M150-176L38-72")}${o("linend", 34, -70, 17)}${o("linen", 32, -73, 14)}${[-84, -28, 28, 84].map((x) => rect("metald", x - 5, -52, 10, 40, 4)).join("")}`;
const KETTLE = `${g("translate(424 214) scale(.6)", KET)}${g("translate(546 276) scale(.72)", KET)}`;
const SHELL = (c, d) => `${p(d, "M0-58C44-58 66-24 60 14C54 46 26 58 0 58S-54 46-60 14C-66-24-44-58 0-58Z")}${p(c, "M-3-51C34-50 54-22 49 10C44 36 20 47-4 47S-47 36-51 10C-55-22-37-51-3-51Z")}`;
const CAST = g("translate(786 236)", `${g("translate(24 46) rotate(24)", SHELL("tablel", "tabled"))}${g("translate(-16 -22) rotate(-10)", `${SHELL("table", "tabled")}${el("tablel", -16, -14, 20, 13)}`)}${l("red", 7, "M-24-76C-10-104 40-100 46-70C52-44 50-26 46-8M-24-76C-54-92-66-70-50-60")}${l("ink", 6, "M88-46L112-62M98-6H128M84-84L98-108")}`);
const mini = (x, w, wave2, a) => { let d = ""; for (let i = 0; i <= w; i += Math.min(wave2 / 8, 5)) d += `${d ? "L" : "M"}${r1(x + i)} ${r1(PY - a * Math.sin((i / wave2) * 2 * Math.PI))}`; return d; };
const BAND = k("band", `${FLOORS}${KETTLE}${PAPER(340, 280)}${l("red", 5, mini(366, 228, 38, 28))}${k("more", `${CAST}${PAPER(640, 280)}${l("red", 5, RAG.slice(0, 26).map((y, i) => `${i ? "L" : "M"}${r1(666 + i * 9.1)} ${r1(PY - y * 0.85)}`).join(""))}`)}`);

/* ---------- High and low ---------- */
const WHIST = g("translate(478 230)", `${l("red", 8, "M-84 6C-130 20-140 90-96 128")}${rect("metald", -32, -46, 148, 44, 8)}${p("metald", "M-20-46C40-46 62-14 62 22C62 62 30 90-10 90S-82 60-82 22C-82-20-54-46-20-46Z")}${p("metal", "M-22-38C28-38 52-10 52 20C52 54 26 80-12 80S-74 54-74 22C-74-14-50-38-22-38Z")}${rect("metal", 20, -40, 90, 32, 5)}${rect("ink", 6, -46, 28, 16, 2)}${o("metald", -12, 22, 32)}${o("metall", -14, 19, 26)}${o("metald", -84, 8, 11)}${l("ink", 6, "M20-70L30-92M-8-72L-8-98M-34-68L-46-90")}`);
const DRUM = g("translate(782 240)", `${p("blued", "M-104-58V78C-104 112 104 112 104 78V-58Z")}${p("blue", "M-104-58V72C-104 98 60 106 60 72V-58Z")}${l("skin", 6, "M-104-46L-60 92L-12-30L36 96L80-40L104 60")}${el("tabled", 0, -56, 110, 34)}${el("skin", 0, -60, 102, 27)}${el("tabled", 0, 82, 0, 0)}${l("stick", 9, "M118-168L22-72")}${o("stick", 20, -70, 13)}${l("tabled", 10, "M-106 76C-104 112 104 112 106 76")}`);
const PITCHV = k("pitch", `${FLOORS}${WHIST}${PAPER(340, 280)}${l("red", 5, mini(366, 228, 15.2, 28))}${k("more", `${DRUM}${PAPER(640, 280)}${l("red", 5, mini(666, 228, 114, 28))}`)}`);

/* ---------- Loud and soft on a page ---------- */
const NOTE = (x, y, up2 = 1, c = "ink", s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${l(c, 5, up2 ? "M15-4V-74" : "M-15 4V74")}<ellipse rx="18" ry="13" transform="rotate(-20)" fill="${v(c)}"/></g>`;
const SY0 = 330, GAP = 26;
const STAFF = (i) => SY0 - 110 + i * GAP, HEADS = [[424, 3], [478, 2.5], [562, 2], [616, 3], [670, 3], [724, 2.5], [808, 2], [858, 3]];
const PAGE = k("page", `${FLOORS}${rect("paperd", 352, 40, 570, 548, 6)}${rect("paper", 344, 34, 570, 548, 6)}${l("ink", 3, [0, 1, 2, 3, 4].map((i) => `M376 ${STAFF(i)}H882`).join(""))}${l("ink", 4, [376, 520, 766].map((x) => `M${x} ${STAFF(0)}V${STAFF(4)}`).join(""))}${HEADS.map(([x, n]) => NOTE(x, STAFF(n))).join("")}
${k("names", `<text class="mu-sign" x="430" y="430" font-size="124" text-anchor="middle" fill="${v("red")}">f</text>${T(430, 520, 34, "loud")}`)}${k("more", k("names", `<text class="mu-sign" x="670" y="430" font-size="124" text-anchor="middle" fill="${v("blue")}">p</text>${T(670, 520, 34, "soft")}`))}`);

/* ---------- The tune, and the one who sleeps ---------- */
const LADDER = { D4: 0, E4: 1, F4: 2, G4: 3, A4: 4, B4: 5, C5: 6, D5: 7, E5: 8 }, BX = 372, BW = 33;
const at = []; { let t = 0; for (const [n, d] of TUNE) { at.push([t, n, d]); t += d; } }
const BARS = (a, b2) => at.slice(a, b2).map(([t, n, d]) => rect("red", BX + (t % 16) * BW, (t < 16 ? 144 : 292) - LADDER[n] * 12, d * BW - 4, 14, 6)).join("");
const BIG = (a, b2) => at.slice(a, b2).map(([t, n]) => `${o("redd", 408 + t * 63.4, 398 - LADDER[n] * 34, 25)}${o("red", 408 + t * 63.4, 395 - LADDER[n] * 34, 22)}`).join("");
const SCROLL = (y, h) => `${rect("paperd", 348, y + 6, 574, h, 6)}${rect("paper", 342, y, 574, h, 6)}`;
const BELL = `${l("stick", 6, "M0-92V-58")}${p("copd", "M-66 48C-44 20-54-56 0-60S44 20 66 48Z")}${p("cop", "M-66 48C-44 20-54-56-4-60C22-56 24 14 36 48Z")}${p("copl", "M-34 30C-24 4-30-34-12-46C-20-16-16 10-20 30Z")}${rect("copd", -72, 44, 144, 14, 7)}${o("stick", 0, 66, 12)}`;
const BED = k("bed", `${rect("tabled", 356, 372, 30, 210, 8)}${rect("table", 356, 372, 22, 210, 8)}${rect("tabled", 372, 520, 420, 34, 6)}${rect("tabled", 772, 440, 26, 142, 8)}${rect("table", 772, 440, 18, 142, 8)}${rect("linend", 380, 446, 130, 62, 26)}${rect("linen", 380, 440, 126, 60, 26)}
${p("hair", "M424 430C420 388 450 366 484 370C516 374 530 398 528 428L516 440H434Z")}${p("faced", "M432 432C430 396 456 380 482 382C512 384 526 408 522 436C518 468 498 482 474 480C448 478 434 460 432 432Z")}${p("face", "M432 430C430 396 454 380 478 382C504 384 516 406 512 432C508 462 490 474 468 472C446 470 434 456 432 430Z")}${p("face", "M446 392C452 374 494 372 506 394C492 384 462 384 446 392Z")}${l("ink", 4, "M446 430C452 436 460 436 464 430M484 430C490 436 498 436 502 430M464 456C470 460 478 460 484 456")}${o("faced", 474, 442, 6)}
${p("blued", "M494 470C560 430 700 430 780 474V540H440C444 500 462 484 494 470Z")}${p("blue", "M494 464C560 424 700 424 780 468V528H440C444 494 462 478 494 464Z")}${p("linen", "M440 498C446 476 470 462 498 460L512 482C488 486 466 500 460 520L438 522Z")}${T(556, 398, 26, "z")}${T(580, 372, 34, "z")}`);
const TUNEV = k("tune", `${FLOORS}${k("first", `${SCROLL(130, 240)}${k("thread", l("ink", 4, at.slice(0, 8).map(([t, n], i) => `${i ? "L" : "M"}${r1(408 + t * 63.4)} ${395 - LADDER[n] * 34}`).join("")))}${BIG(0, 8)}`)}${k("whole", `${SCROLL(26, 294)}${l("rule", 2, "M366 172H892", ' stroke-dasharray="2 9"')}${BARS(0, 32)}`)}${k("asleep", `${rect("tabled", 792, 336, 124, 176, 12)}${rect("night", 800, 344, 108, 160, 8)}${g("translate(854 432) rotate(14) scale(.7)", BELL)}${BED}`)}`);

const VIEWS = { string: STRING, barn: BARN, band: BAND, pitch: PITCHV, page: PAGE, tune: TUNEV };
export const svg = `<svg class="mu-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${Object.values(VIEWS).join("\n")}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".mu-pic", sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1";
const SW = ["mid", "wide", "small"];
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("wall")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S} .mu-sign{font-family:Georgia,"Times New Roman",serif;font-style:italic}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${Object.keys(VIEWS).map((n) => `.mu-${n}`).join()},.mu-more,${SW.map((n) => `.mu-s${n}`).join()},${Object.keys(LINES).map((n) => `.mu-l${n}`).join()},.mu-lsign,.mu-lfinger,.mu-thread,.mu-whole,.mu-asleep){opacity:0}
${Object.keys(VIEWS).map((n) => on("view", [n], `.mu-${n}`, SHOW)).join("")}${on("more", [1], ".mu-more", SHOW)}${on("part", [1], ".mu-thread", SHOW)}${on("part", [2, 3], ".mu-whole", SHOW)}${on("part", [2, 3], ".mu-first", HIDE)}${on("part", [3], ".mu-asleep", SHOW)}
${SW.map((n) => on("swing", [n], `.mu-s${n}`, SHOW)).join("")}${on("swing", SW, ".mu-s0", HIDE)}${Object.keys(LINES).map((n) => on("line", [n], `.mu-l${n}`, SHOW)).join("")}${on("line", ["gap"], ".mu-lsign", SHOW)}${on("line", ["short"], ".mu-lfinger", SHOW)}
@keyframes mu-swing{0%{transform:scaleY(1)}50%{transform:scaleY(-1)}100%{transform:scaleY(1)}}
${S} :is(.mu-go,.mu-dot){transform-origin:${MID}px ${SY}px}${SW.map((n) => `${S}.is-live${sel("swing", n)} .mu-s${n} :is(.mu-go,.mu-dot){animation:mu-swing .36s ease-in-out 5}`).join("")}
${S}${sel("names", "off")} .mu-names{opacity:0}${S}[data-box="narrow"] .mu-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { view: "string", swing: 0, line: 0, more: 0, part: 0 };
export const story = {
  id: "tones", title: "Tones", after: "", ages: "Age 11 and up", grain: "line",
  about: "One string on a wooden box is plucked, and each word sounds a note of an old tune.",
  start: { set: { ...START }, look: "A wooden box stands on a table, with one string stretched over it from end to end. At the middle of the string is a painted red dot. The string is still." },
  pages: [
    { lines: ["Pluck a string, and it vibrates: it goes to and fro, again and again."], beats: [
      b(0, 2, {}, "A string is stretched over a wooden box, with a red dot painted at its middle. With the sounds on, most words play the next note of a tune when they are finished."),
      b(0, 13, { swing: "mid" }, "The string has been plucked, and the red dot goes up and down with it, very quickly. It is drawn here much slower than it goes.")] },
    { lines: ["When the vibrations are regular, the sound you hear is a tone."], beats: [
      b(0, 3, { line: "even" }, "Under the string runs a line. It shows how the dot moves as time goes by."),
      b(0, 11, { more: 1 }, "Every swing takes as long as the one before it, so the line makes even waves.")] },
    { lines: ["Irregular vibrations make another sound, a noise."], beats: [
      b(0, 6, { view: "barn", more: 0, swing: 0, line: 0 }, "A stone has hit the side of a barn. The line beneath it is ragged, and has no set pattern.")] },
    { lines: ["Music is mostly made of tones, with a few noises among them."], beats: [
      b(0, 5, { view: "band" }, "These are kettledrums. Players tune each one to a tone that the music needs."),
      b(0, 9, { more: 1 }, "These are castanets. They are used now and then, for a special effect.")] },
    { lines: ["A tone has pitch: it is high or low."], beats: [
      b(0, 6, { view: "pitch", more: 0 }, "The pitch of a whistle is high."),
      b(0, 8, { more: 1 }, "The pitch of a drum beat is much lower.")] },
    { lines: ["Pluck one string again and again, and it gives the same pitch."], beats: [
      b(0, 2, { view: "string", more: 0, swing: "mid", line: "once" }, "The string is plucked once."),
      b(0, 11, { line: "thrice" }, "It has been plucked twice more, and nothing about the string has changed. The waves are as close together as before, so the pitch is the same.")] },
    { lines: ["A player can make the same tone loud, or make it soft."], beats: [
      b(0, 7, { swing: "wide", line: "wide" }, "The string is plucked hard, and the waves are tall."),
      b(0, 11, { swing: "small", line: "small" }, "Now it is plucked gently, and the waves are low. The pitch is the same.")] },
    { lines: ["In written music, the letter f means loud, and the letter p means soft."], beats: [
      b(0, 7, { view: "page", swing: 0, line: 0 }, "The f stands for forte, an Italian word."),
      b(0, 13, { more: 1 }, "The p stands for piano, another Italian word. Just how loud or how soft is left to the player.")] },
    { lines: ["Some tones last a long time, and some are over very soon."], beats: [
      b(0, 5, { view: "string", more: 0, swing: "mid", line: "long" }, "This tone goes on for a long while."),
      b(0, 11, { swing: 0, line: "short" }, "This one is stopped by a finger on the string.")] },
    { lines: ["Music has silences in it as well, and the sign for one is a rest."], beats: [
      b(0, 6, { line: "flat" }, "The string is still, and the line is flat. Nothing sounds."),
      b(0, 14, { line: "gap" }, "This is one of the signs, a quarter rest.")] },
    { lines: ["A melody is single tones, one after another, that make one whole."], beats: [
      b(0, 7, { view: "tune", line: 0 }, "Eight dots stand for eight tones, and a higher dot is a higher tone."),
      b(0, 11, { part: 1 }, "They are the start of the tune that these words play.")] },
    { lines: ["These words have the melody of an old song about Brother Jacques."], beats: [
      b(0, 5, { part: 2 }, "Here is the whole tune, with thirty-two notes. The words of this unit go through it four times."),
      b(0, 11, { part: 3 }, "The song is Fr\u00e8re Jacques, from a French book of old songs for little children. It asks Brother Jacques whether he is asleep, and tells him to ring the bells.", "A sheet of paper hangs on the wall, with thirty-two red marks in two rows. A higher mark is a higher tone, and a longer mark is a longer one. Under it a man is asleep in his bed, with the blanket drawn up, and a bell swings in the window beside him.")] },
  ],
  cover: { ...START, swing: "mid", line: "even" },
  /* What the words sound (story/tune.js): the tune four times through, and a few words that do as they say. */
  tune: { notes: TUNE, words: { "3.7": "knock", "4.10": "knock", "6.*": "G4", "7.8": "loud", "7.12": "soft", "8.8": "loud", "8.14": "soft", "9.6": "long", "9.12": "short", "10.15": "rest" } },
};
