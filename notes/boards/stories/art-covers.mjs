/* Covers for the typed picture stories: four small scenes in the picture-book manner of the
   families board. Flat shapes, no outlines, a base and a shade for each thing, light from the
   top left, and every fill a variable so that the dark theme turns each one into a night scene. */

export const P = `
:root{--v-sky:#BFE0DA;--v-sky2:#DCEEDD;--v-sun:#FFF4D2;--v-star:rgba(255,244,210,0);--v-eve:#86AEC4;--v-eve2:#B7D3D0;--v-storm:#8FA1B3;--v-storm2:#6C8098;
--v-sea1:#4FA3A5;--v-sea2:#2F8089;--v-sea3:#1F636F;--v-deep:#174A57;--v-foam:#E4F3EA;--v-sand:#EDCB8B;--v-sandd:#D6AB66;--v-sandl:#F4DFB4;--v-stone:#B3A49C;--v-stoned:#857670;
--v-wall:#F8E6BC;--v-walld:#EBCF9A;--v-floor:#E99A7E;--v-floord:#CF7A61;--v-wood:#C98B4E;--v-woodd:#A26A36;--v-glass:rgba(140,200,212,.45);--v-glassl:rgba(255,255,255,.75);
--v-leaf:#7DB356;--v-leafd:#4B8A4F;--v-red:#D2402E;--v-redd:#A53022;--v-gild:#E2A52B;--v-gildd:#B47D18;--v-cream:#FFF1D0;--v-creamd:#EBD3A2;--v-navy:#26304E;--v-navyl:#3B4870;
--v-pea:#A8C648;--v-pead:#7E9E2E;--v-owl:#A0714A;--v-owld:#7B5233;--v-cat:#FFFDF6;--v-catd:#DCD5C6;--v-pink:#EFA79B;--v-rock:#6E6A78;--v-rockd:#4E4A5A;--v-beam:rgba(255,244,210,.42)}
:root[data-theme=dark]{--v-sky:#1B2747;--v-sky2:#26365C;--v-sun:#F6E7BC;--v-star:#F6E7BC;--v-eve:#1B2747;--v-eve2:#26365C;--v-storm:#141B30;--v-storm2:#222C49;
--v-sea1:#2A6678;--v-sea2:#1E5064;--v-sea3:#153B4D;--v-deep:#0E2B3A;--v-foam:#7FB3B8;--v-sand:#545C80;--v-sandd:#414868;--v-sandl:#606A92;--v-stone:#979EB6;--v-stoned:#636A88;
--v-wall:#2A3354;--v-walld:#1F2745;--v-floor:#8A5548;--v-floord:#6B4038;--v-wood:#A87646;--v-woodd:#7E5530;--v-glass:rgba(140,195,210,.3);--v-glassl:rgba(255,255,255,.45);
--v-leaf:#679C4A;--v-leafd:#3F7A46;--v-red:#BF3B2C;--v-redd:#8F2B20;--v-gild:#DDA63A;--v-gildd:#A97A22;--v-cream:#F0DFB8;--v-creamd:#CDB585;--v-navy:#0F1730;--v-navyl:#2C3A63;
--v-pea:#8FAE3C;--v-pead:#6A8728;--v-owl:#8E6442;--v-owld:#6A462C;--v-cat:#F3EEE2;--v-catd:#C4BCAC;--v-pink:#D9938A;--v-rock:#454660;--v-rockd:#2E2F45;--v-beam:rgba(246,231,188,.22)}
.pic{display:block;width:100%;height:100%}`;

/* ---------- The pencil case ---------- */
const f = (c, d, x = "") => `<path fill="var(--v-${c})" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="var(--v-${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const c = (col, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--v-${col})"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const bg = col => f(col, "M-800-800H1600V1400H-800Z");
const waves = (y, a, col, off = 0, k = .36) => { let d = `M${-800 + off} ${y}`; for (let x = -800 + off; x < 1600; x += a * 2) d += `q${a} ${-a * k} ${a * 2} 0`; return f(col, `${d}V1400H${-800 + off}Z`); };
const dots = (col, pts) => pts.map(([x, y, r]) => c(col, x, y, r)).join("");
const spark = (col, x, y, r) => f(col, `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`);
const step = (v, hi, d) => Math.max(0, Math.min(hi, Math.round(v ?? d)));
const svg = (o, alt, body) => `<svg class="pic" data-art role="img" aria-label="${o.alt || alt}" viewBox="${o.box || "0 0 800 600"}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

/* ---------- A Sad Salad ---------- */
const flag = (x, y) => l("wood", 7, `M${x} ${y}v-112`) + f("red", `M${x + 3} ${y - 116}l62 22l-62 22Z`) + f("redd", `M${x + 3} ${y - 94}h62l-62 22Z`);
const greens = (pts) => pts.map(([x, y, r, k]) => k === 2 ? c("red", x, y, r) + c("cream", x - r * .35, y - r * .35, r * .22, ` opacity=".7"`) : k === 3 ? c("leafd", x, y, r) + c("cream", x, y, r - 4) : c(k ? "leafd" : "leaf", x, y, r)).join("");
/* The bowl stands on 0,0. */
const bowl = (t, full, flagged) => g(t, (full ? (flagged ? flag(18, -176) : "") + f("leafd", "M-112-150C-112-70-62-26 0-26C62-26 112-70 112-150Z")
  + greens([[-74, -160, 36], [84, -158, 32, 1], [-22, -186, 46], [42, -176, 44], [8, -150, 30, 1], [-50, -148, 17, 2], [64, -142, 15, 2], [6, -206, 15, 3]]) : "")
  + f("glass", "M-125-150C-125-60-70-12 0-12C70-12 125-60 125-150ZM-42 0H42L34-14H-34Z") + f("glassl", "M-132-158H132V-146H-132Z") + l("glassl", 9, "M-100-120C-96-84-78-54-52-38")
  + (full ? c("navy", -28, -96, 7) + c("navy", 28, -96, 7) + l("navy", 6, "M-22-58Q0-76 22-58") : ""));
export function salad(o = {}) {
  const s = step(o.step, 3, 2);
  const alt = ["A glass bowl of salad on a kitchen table, with a flask beside it", "A bowl of salad on a kitchen table with a small flag stuck in it", "A bowl of salad with a flag in it, tipping off the edge of a kitchen table", "The salad in a heap on the kitchen floor, with the flag still standing in it"][s];
  return svg(o, alt, bg("wall")
    + f("cream", "M574 44Q574 34 584 34H756Q766 34 766 44V214H574Z") + f("sky", "M588 48H752V200H588Z") + c("sun", 708, 92, 26) + dots("star", [[616, 80, 3], [650, 160, 4], [726, 170, 3]]) + f("cream", "M664 48H676V200H664ZM588 118H752V130H588Z") + f("creamd", "M564 212H776V228H564Z")
    + f("walld", "M-800 426H1600V446H-800Z") + f("floor", "M-800 444H1600V1400H-800Z") + `<ellipse cx="250" cy="548" rx="270" ry="16" fill="var(--v-floord)"/>`
    + f("wood", "M30 340H60V548H30ZM430 340H460V548H430Z") + f("woodd", "M49 340H60V548H49ZM449 340H460V548H449ZM14 340H476V380H14Z")
    + f("wood", "M-10 316H490Q503 316 503 330T490 344H-10Q-23 344-23 330T-10 316Z") + f("woodd", "M-17 337H497Q495 344 490 344H-10Q-15 344-17 337Z")
    /* the flask */
    + g("translate(0 -14)", f("gild", "M63 290A47 47 0 0 0 157 290Z") + f("gildd", "M120 290H157A47 47 0 0 1 112 330C132 322 130 300 120 290Z")
    + f("glass", "M96 196H124V244A48 48 0 1 1 96 244Z") + f("glassl", "M90 192H130V203H90Z") + l("glassl", 7, "M78 266C74 284 78 298 86 308") + f("wood", "M99 176H121L119 196H101Z"))
    + (s < 2 ? bowl("translate(300 316)", 1, s) : s < 3 ? bowl("translate(474 317) rotate(30)", 1, 1) + greens([[690, 322, 17], [668, 392, 16, 2], [716, 440, 18, 1], [650, 480, 13]])
      : bowl("translate(340 175) rotate(97)", 0) + `<ellipse cx="640" cy="552" rx="170" ry="14" fill="var(--v-floord)"/>` + g("translate(0 -8)", f("leafd", "M500 558C506 496 570 452 640 452C710 452 770 496 778 558Z")
      + flag(646, 470) + greens([[560, 520, 36], [640, 484, 44], [712, 520, 36], [612, 530, 30, 1], [684, 536, 24, 1], [574, 540, 17, 2], [716, 542, 16, 2], [534, 552, 14, 3], [450, 554, 16, 2]])
      + c("navy", 618, 496, 7) + c("navy", 662, 496, 7) + l("navy", 6, "M622 530Q640 516 658 530"))));
}

/* ---------- Ozymandias ---------- */
const leg = (x, s) => g(`translate(${x} 400) scale(${s})`, f("stone", "M-82 0C-82-16-66-24-48-26L-30-44H32V0ZM-24-34C-30-100-40-150-40-190C-44-240-52-300-54-350L-24-334L-6-364L18-338L50-358C52-300 48-240 42-190C52-150 46-90 24-34L32 0H-30Z")
  + f("stoned", "M8 0V-40C14-100 18-150 16-190C20-240 24-300 24-342L50-358C52-300 48-240 42-190C52-150 46-90 24-34L32 0Z") + l("stoned", 4, "M-72-3V-13M-61-3V-17M-50-3V-20"));
export function statue(o = {}) {
  const s = step(o.sand, 4, 1), h = 27 * s, k = 34 * s;
  const alt = ["Two vast legs of stone on a pedestal in the desert, and a shattered face half sunk in the sand", "Two vast legs of stone in the desert; the sand has begun to cover the pedestal and the fallen face", "Two vast legs of stone in the desert; the sand is halfway up the pedestal and over the eyes of the fallen face", "Two vast legs of stone in the desert; the sand has nearly covered the pedestal and the fallen face", "Two vast legs of stone standing in level sand; only the brow of the fallen face still shows"][s];
  return svg(o, alt, bg("sky") + f("sky2", "M-800 330Q-300 296 100 322T800 306T1600 330V500H-800Z") + c("sun", 138, 120, 54) + dots("star", [[330, 70, 4], [470, 150, 3], [560, 60, 3], [660, 190, 4], [740, 90, 3], [40, 250, 3], [590, 280, 3]])
    + f("sandd", "M-800 420H1600V440H-800Z") + f("sandl", "M-800 430H1600V1400H-800Z") + f("sand", "M-800 452Q-200 440 60 450T520 446T1600 452V470Q900 458 520 462T-800 470Z")
    + g("translate(30 0)", leg(286, 1) + leg(398, .9)
    + f("stone", "M176 400H486V426H176ZM192 426H470V560H192Z") + f("stoned", "M410 400H486V426H470V560H400V426H410ZM192 426H400V436H192Z") + l("stoned", 5, "M222 462H356M222 480H330M222 498H346", ` opacity=".7"`))
    + g("translate(650 505) rotate(13)", f("stoned", "M-122 70C-128-60-82-142 0-142C82-142 128-60 122 70L100 130H-100Z") + l("stone", 9, "M-104 50C-108-48-72-112-22-124M-88-30C-78-72-56-98-30-108", ` opacity=".55"`)
      + f("stone", "M-72-62Q0-88 72-62C78 20 60 100 0 120C-60 100-78 20-72-62Z") + f("stoned", "M30-70Q52-68 72-62C78 20 60 100 0 120C40 80 50 0 30-70ZM0-24L18 40H-6Z")
      + l("stoned", 9, "M-58-28Q-32-44-8-24M10-24Q32-44 58-30") + f("stoned", "M-52-8Q-32-22-12-6Q-32 4-52-8ZM14-6Q34-22 54-8Q34 4 14-6Z"))
    + f("sand", `M-800 ${512 - h}C-300 ${500 - h} 60 ${494 - h} 300 ${502 - h}S${520} ${548 - k} 660 ${540 - k}S1100 ${520 - k} 1600 ${530 - k}V1400H-800Z`)
    + f("sandd", `M-800 ${584 - h * .6}C-200 ${556 - h * .6} 180 ${590 - h * .5} 420 ${584 - h * .5}S760 ${560 - k * .4} 1600 ${590 - k * .4}V1400H-800Z`)
    + g(`translate(520 ${548 - k})`, f("stone", "M-30 6L-18-16L6-22L26 6Z") + f("stoned", "M6-22L26 6H4Z"))
    + g(`translate(84 ${506 - h}) scale(1.5)`, l("navy", 2.5, "M10 0V-34") + f("navy", "M-7 2L-5-18Q0-25 5-18L8 2Z") + c("navy", 0, -28, 5)));
}

/* ---------- The Owl and the Pussy-Cat ---------- */
const owl = (x, y, guitar) => g(`translate(${x} ${y})`, f("owl", "M-54 20C-60-60-46-140 0-146C46-140 60-60 54 20ZM-44-124L-48-166L-12-142ZM44-124L48-166L12-142Z") + f("owld", "M20-143C46-130 60-60 54 20H26C42-50 40-110 20-143ZM44-124L48-166L30-150Z")
  + `<ellipse cx="-2" cy="-36" rx="30" ry="44" fill="var(--v-cream)"/>` + c("cream", -20, -102, 20) + c("cream", 20, -102, 20) + c("navy", -17, -101, 9) + c("navy", 17, -101, 9) + f("gild", "M-8-88H8L0-72Z")
  + (guitar ? l("wood", 10, "M0-36L-78-112") + f("gildd", "M-92-112L-76-130L-62-116L-78-98Z") + c("gild", 16, -16, 29) + c("gild", -10, -44, 20) + f("gildd", "M33-40A29 29 0 0 1 16 13A36 36 0 0 0 33-40Z") + c("navy", 6, -28, 8) + l("cream", 2, "M6-28L-76-112") + f("owld", "M34-66C58-48 56-14 36 4C40-20 38-44 34-66Z") : ""));
const cat = (x, y) => g(`translate(${x} ${y})`, l("cat", 15, "M36 4C82-6 88-58 64-82") + f("cat", "M-46 20C-50-50-30-92 0-94C34-92 52-40 48 20Z") + f("catd", "M18-92C42-80 52-40 48 20H22C36-30 36-70 18-92Z")
  + f("cat", "M-44-134L-40-176L-10-152ZM4-154L32-178L34-136Z") + f("pink", "M-38-142L-36-164L-20-152ZM12-152L28-166L29-144Z") + c("cat", -6, -118, 40) + f("catd", "M14-153A40 40 0 0 1 14-83A52 52 0 0 0 14-153Z")
  + c("navy", -26, -122, 5) + c("navy", 4, -122, 5) + f("pink", "M-17-112H-5L-11-104Z"));
export function boat(o = {}) {
  const s = step(o.step, 3, 3);
  const alt = ["An empty pea-green boat on a calm sea", "An owl and a cat in a pea-green boat on a calm sea, with a jar of honey", "An owl with a small guitar and a cat in a pea-green boat, under the moon and the stars", "An owl and a cat in a pea-green boat under the moon, holding a ring between them"][s];
  return svg(o, alt, bg("eve") + f("eve2", "M-800 310Q-200 276 200 300T900 290T1600 310V500H-800Z")
    + (s > 1 ? c("sun", 128, 106, 60) + c("creamd", 110, 88, 11, ` opacity=".5"`) + c("creamd", 150, 128, 7, ` opacity=".5"`) + dots("sun", [[300, 60, 4], [390, 150, 3], [470, 70, 5], [560, 180, 3], [640, 90, 4], [730, 190, 4], [760, 50, 3], [40, 230, 3], [300, 230, 3]]) + spark("sun", 560, 76, 13) + spark("sun", 700, 126, 10) : "")
    + f("eve2", "M560 250C544 250 544 226 568 226C570 200 610 192 624 212C640 194 676 200 676 226C702 220 720 250 694 250ZM250 300C240 300 240 284 256 284C258 266 286 262 294 276C306 264 328 270 328 286C346 282 356 300 340 300Z", ` opacity=".7"`) + f("sea1", "M-800 392H1600V1400H-800Z") + (s > 1 ? l("sun", 7, "M68 412H188M90 432H166M108 452H148", ` opacity=".55"`) : "")
    + g("translate(400 470) rotate(-2) scale(1.2) translate(-400 -450)", (s ? owl(292, 392, s > 1) + cat(516, 396)
      + f("gild", "M374 360Q374 342 392 342H420Q438 342 438 360V410H374Z") + f("gildd", "M420 342Q438 342 438 360V410H418Q426 376 420 342Z") + f("cream", "M378 326H434Q438 326 438 330V342H374V330Q374 326 378 326ZM386 364H418V388H386Z") + c("gild", 402, 376, 6)
      + (s > 2 ? l("owld", 17, "M336 330Q368 322 386 292") + l("cat", 15, "M476 334Q444 324 426 292") + `<circle cx="406" cy="272" r="21" fill="none" stroke="var(--v-gild)" stroke-width="9"/>` + spark("sun", 440, 240, 14) : "") : "")
      + f("pea", "M126 362Q400 420 676 350C660 470 540 512 400 512C260 512 150 470 126 362Z") + f("pead", "M136 404C196 462 300 482 400 482C500 482 610 462 666 398C640 478 532 512 400 512C264 512 160 476 136 404Z")
      + l("cream", 13, "M126 362Q400 420 676 350"))
    + waves(500, 70, "sea2", -20, .22) + l("foam", 6, "M120 516q26-12 52 0M600 512q28-12 56 0M40 566q24-10 48 0M700 570q26-10 52 0") + waves(556, 90, "sea3", 10, .2));
}

/* ---------- The keeper's night ---------- */
export function lighthouse(o = {}) {
  const lit = o.lamp ?? true;
  const alt = lit ? "A lighthouse on a rock in a storm, its lamp lit and its beam reaching a small boat far out" : "A lighthouse on a rock in a storm, its lamp dark, one window lit, and a small boat in trouble far out";
  const rain = [[380, 150], [470, 230], [560, 130], [650, 250], [730, 150], [100, 190], [40, 300], [420, 320], [770, 330], [130, 60]].map(([x, y]) => `M${x} ${y}l-12 36`).join("");
  return svg(o, alt, bg("storm") + f("storm2", "M-800-800H1600V96C1420 150 1300 70 1150 112C1010 160 900 84 770 106C650 138 560 70 430 96C300 136 200 60 70 88C-60 122-300 70-800 110ZM520 236C500 236 500 206 530 206C534 172 584 160 604 188C626 162 676 172 676 204C712 196 734 236 702 236Z")
    + l("foam", 3, rain, ` opacity=".4"`)
    + waves(404, 46, "sea2", 0, .5)
    + g("translate(632 398) rotate(-19)", l("navy", 5, "M0 0V-56") + f("cream", "M5-52L34-6H5Z") + f("creamd", "M5-24L34-6H5Z") + f("red", "M-40-4H40L28 20H-28Z"))
    + waves(432, 58, "sea3", -36, .5) + l("foam", 5, "M580 430q22-14 44-2M690 428q20-12 40 0M470 440q18-10 36 0")
    + (lit ? f("beam", "M250 138L1600 240V900Z") + f("beam", "M250 138L1600 420V660ZM250 138L-800 60V250Z") + c("beam", 250, 138, 48) : "")
    + f("rock", "M40 620C52 530 96 480 150 456L196 434H316L372 462C426 486 456 548 474 620Z") + f("rockd", "M316 434L372 462C426 486 456 548 474 620H350C376 548 362 486 316 434ZM150 456L196 434L176 480Z")
    + f("cream", "M194 440L216 176H284L306 440Z") + f("red", "M211 236H289L294 296H206ZM201 356H299L304 416H196Z")
    + f("creamd", "M262 176H284L306 440H270Z") + f("redd", "M264 236H289L294 296H266ZM268 356H299L304 416H270Z")
    + f("navy", "M238 440V410A12 12 0 0 1 262 410V440ZM228 306H252V340H228ZM200 164H300V178H200ZM204 144H296V149H204ZM206 144H210V166H206ZM290 144H294V166H290Z") + f("gild", "M232 310H248V336H232Z")
    + f(lit ? "sun" : "navyl", "M226 110H274V164H226Z") + f("navy", "M240 110H244V164H240ZM256 110H260V164H256Z")
    + f("red", "M216 114Q250 66 284 114Z") + f("redd", "M250 90Q270 96 284 114H258Q258 100 250 90Z") + l("navy", 4, "M250 90V70") + c("navy", 250, 68, 5)
    + waves(520, 84, "deep", -30, .46) + l("foam", 7, "M440 520q24-16 50-2M610 536q30-16 60 0M10 540q26-14 52 0M700 580q24-12 48 0") + dots("foam", [[468, 498, 9], [486, 486, 6], [452, 484, 5], [76, 508, 8], [58, 494, 5]]));
}
