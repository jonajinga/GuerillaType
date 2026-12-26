/* A table set out in a garden by day, seen from the front and a little above:
   a checked cloth, a picket fence with flowers, and round trees behind. A
   small snail rests on the table's front edge.

   Fifteen letters draw three things:
     glass  1 the empty clear glass on its thick base, 2 orange juice, 3 a
            striped straw, 4 a slice of orange on the rim, 5 two ice cubes and
            a shine.
     flask  6 the tall body, 7 the shoulder and stopper, 8 the cup on top as a
            lid, 9 a band and a handle, 10 a second cup, full and steaming.
     salad  11 the bowl, 12 green leaves, 13 tomatoes, 14 cucumber, 15 a
            wooden fork and spoon. */
import { v, sky, pine, tent, sparks, finish, shade } from "../places.js";

const part = (n, s) => `<g class="fkw" data-n="${n}">${s}</g>`;
const line = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const oval = (cx, cy, rx, ry, c, more = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
const shape = (d, c, more = "") => `<path d="${d}" fill="${c}"${more}/>`;
const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
/* What a thing casts on the cloth, down and to the right. */
const cast = (cx, cy, rx, ry) => oval(cx, cy, rx, ry, "#1B2340", ' opacity=".22"');

/* ---- the garden ---- */

const roundTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shape("M-9 90L-6 0H6L9 90Z", v("trunk"))}${shape("M1 0H6L9 90H3Z", v("trunkd"))}
  <circle cx="-38" cy="6" r="40" fill="${v("leafd")}"/><circle cx="38" cy="10" r="38" fill="${v("leafd")}"/><circle cy="-24" r="52" fill="${v("leafd")}"/>
  <circle cx="-40" cy="0" r="33" fill="${v("leaf")}"/><circle cx="-6" cy="-30" r="45" fill="${v("leaf")}"/><circle cx="32" cy="2" r="30" fill="${v("leaf")}"/>
  <circle cx="-22" cy="-48" r="21" fill="${v("leafl")}"/><circle cx="-50" cy="-8" r="13" fill="${v("leafl")}"/></g>`;

const bloom = (x, y, c) => `${line(`M${x} ${y}v30`, v("stem"), 4)}${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 7}" rx="5" ry="8" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="4.5" fill="${v("key")}"/>`;

function fence() {
  let s = [322, 354].map((y) => `<rect y="${y}" width="1200" height="10" fill="${v("trunk")}"/>`).join("");
  for (let x = 10; x < 1200; x += 40) s += shape(`M${x} 386V308l10-12l10 12v78z`, v("trunkl")) + shape(`M${x + 12} 386V299l8 9v78z`, v("trunk"));
  return s;
}

function garden() {
  const lawn = "M0 374Q300 362 600 372T1200 368V500H0Z";
  const bushes = [30, 118, 214, 292, 910, 1004, 1096, 1180].map((x, i) => `<circle cx="${x}" cy="${366 - (i % 3) * 5}" r="${27 + (i % 2) * 8}" fill="${v("leafd")}"/><circle cx="${x - 6}" cy="${359 - (i % 3) * 5}" r="${20 + (i % 2) * 7}" fill="${v("leaf")}"/>`).join("");
  const tufts = [60, 150, 250, 352, 858, 946, 1050, 1140].map((x, i) => shape(`M${x} ${458 + (i % 3) * 14}l-7-18l6 10l2-20l4 20l6-12l-5 20z`, v("neard"))).join("");
  return `${shape("M0 280Q150 204 300 252Q420 196 560 250Q700 206 820 258Q960 196 1080 244Q1150 224 1200 232V500H0Z", v("mtnd"))}
    <rect class="pf" y="160" width="1200" height="160" fill="url(#fkp-haze)"/>
    ${shape("M0 296Q200 246 420 284T840 280T1200 270V500H0Z", v("far"))}
    <g class="fkp-far">${tent(462, 254, .62)}</g>${pine(502, 282, .8)}${pine(524, 290, .55)}${pine(742, 284, .8)}
    ${roundTree(322, 248, 1)}${roundTree(190, 268, .75)}${roundTree(622, 278, .62)}${roundTree(872, 238, 1.1)}${roundTree(1040, 270, .8)}
    ${fence()}${bushes}
    ${both(lawn, "near", "ground")}
    ${bloom(120, 392, v("red"))}${bloom(232, 414, v("petal"))}${bloom(280, 388, v("gold"))}${bloom(926, 392, v("petal"))}${bloom(968, 418, v("red"))}${bloom(1090, 396, v("gold"))}${tufts}`;
}

/* ---- the table and its cloth ---- */

const BACK = 372, FRONT = 446, HEM = 476;
/* A point of the table's top: u from left to right, t from back to front. */
const at = (u, t) => `${(326 - 20 * t + (548 + 40 * t) * u).toFixed(1)} ${(BACK + (FRONT - BACK) * t).toFixed(1)}`;

function board() {
  const top = `M${at(0, 0)}L${at(1, 0)}L${at(1, 1)}L${at(0, 1)}Z`;
  let checks = "";
  for (let i = 1; i < 14; i += 2) checks += `M${at(i / 14, 0)}L${at((i + 1) / 14, 0)}L${at((i + 1) / 14, 1)}L${at(i / 14, 1)}Z`;
  let rows = "";
  for (let j = 1; j < 4; j += 2) rows += `M${at(0, j / 4)}L${at(1, j / 4)}L${at(1, (j + 1) / 4)}L${at(0, (j + 1) / 4)}Z`;
  let drop = "", hang = "M306 446H894V470";
  for (let i = 0; i < 14; i++) {
    const x = 306 + i * 42;
    if (i % 2) drop += `M${x} 446h42v24q-21 14-42 0z`;
    hang += `q-21 14-42 0`;
  }
  const leg = (x) => shape(`M${x} 450h26l-3 50h-20z`, v("trunk")) + shape(`M${x + 16} 450h10l-3 50h-7z`, v("trunkd"));
  return `${oval(600, 490, 330, 13, v("neard"), ' opacity=".6"')}
    ${leg(346)}${leg(828)}
    ${shape(hang + "Z", v("paperd"))}${shape(drop, v("red"))}
    <rect x="306" y="${FRONT}" width="588" height="7" fill="#1B2340" opacity=".14"/>
    ${shape(top, v("paper"))}${shape(checks, v("red"), ' opacity=".5"')}${shape(rows, v("red"), ' opacity=".5"')}
    ${line(`M${at(0, 1)}L${at(1, 1)}`, v("paper"), 4)}`;
}

/* ---- the glass, about 400 ---- */

const GLASS = "M342 222L355 408C356 428 444 428 445 408L458 222C440 238 360 238 342 222Z";
const EDGE = "#E9FAFF", EDGED = "#5E9DB4";

const glass = () => `${cast(414, 420, 58, 11)}
  ${shape(GLASS, "#D4F1FA", ' opacity=".45"')}
  ${shape("M354 396C366 410 434 410 446 396L445 408C444 428 356 428 355 408Z", "#A9DCEA")}
  ${line("M342 222L355 408C356 428 444 428 445 408L458 222", EDGED, 7)}
  ${line("M345 223L358 406C362 422 438 422 442 406L455 223", EDGE, 2.5)}
  <ellipse cx="400" cy="222" rx="58" ry="11" fill="none" stroke="${EDGED}" stroke-width="6"/>
  <ellipse cx="400" cy="221" rx="58" ry="11" fill="none" stroke="${EDGE}" stroke-width="2.5"/>`;

const juice = () => `${shape("M349 266L358 398C366 414 434 414 442 398L451 266Z", "#FA9B24")}
  ${shape("M426 268H451L442 398Q436 408 420 410Z", "#DF7612")}
  ${oval(400, 266, 51, 9, "#FFC24D")}`;

const straw = () => {
  const d = "M386 392L432 186L470 164";
  return `${line(d, "#B92A20", 15)}${line(d, "#FFF7E2", 11)}${line(d, "#D93A2B", 11, ' stroke-dasharray="13 14" style="stroke-linecap:butt"')}`;
};

const slice = () => {
  const spokes = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 0L0-25" stroke="#FFE9B8" stroke-width="3.5" transform="rotate(${a})"/>`).join("");
  return `<g transform="translate(345 222) rotate(-12)"><circle r="36" fill="#E9700F"/><circle r="30" fill="#FFE9B8"/><circle r="25" fill="#FFB02E"/>${spokes}<circle r="5" fill="#FFE9B8"/></g>`;
};

const cube = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-19" y="-19" width="38" height="38" rx="9" fill="#CDEEF8"/><rect x="-19" y="-19" width="30" height="30" rx="8" fill="#EAFBFF"/>${line("M-11-2V-9Q-11-11-8-11H0", "#FFFFFF", 4)}<rect x="-19" y="-19" width="38" height="38" rx="9" fill="none" stroke="#7FBBD0" stroke-width="2.5"/></g>`;
const ice = () => `${cube(383, 263, -13)}${cube(423, 270, 17)}
  ${line("M356 248L366 388", "#FFFFFF", 10, ' opacity=".75"')}${line("M371 362L373 388", "#FFFFFF", 6, ' opacity=".75"')}`;

/* ---- the flask, about 548 ---- */

const BLUE = "#2478BE", BLUED = "#175690", BLUEL = "#72BCEB";
const STEEL = "#D5DDEA", STEELD = "#8E9AB3", STEELL = "#F6F9FF", DARK = "#39415C";

const body = () => `${cast(566, 422, 66, 11)}
  ${shape("M499 270Q499 258 511 258H585Q597 258 597 270V412Q597 428 548 428T499 412Z", BLUE)}
  ${shape("M571 258H585Q597 258 597 270V412Q596 424 571 427Z", BLUED)}
  <rect x="510" y="270" width="13" height="138" rx="6.5" fill="${BLUEL}"/>
  ${shape("M499 402Q548 416 597 402V412Q597 428 548 428T499 412Z", STEELD)}`;

const neck = () => `${shape("M499 266C499 244 515 240 522 232H574C581 240 597 244 597 266Q548 278 499 266Z", STEEL)}
  ${shape("M564 232H574C581 240 597 244 597 266Q584 270 570 272C576 254 574 244 564 232Z", STEELD)}
  <rect x="526" y="208" width="44" height="28" rx="6" fill="${DARK}"/>
  ${line("M536 214v16M548 214v16M560 214v16", "#6B7494", 4)}`;

const lid = () => `${shape("M508 242L516 188Q517 178 530 178H566Q579 178 580 188L588 242Q548 252 508 242Z", "#D93A2B")}
  ${shape("M563 178H566Q579 178 580 188L588 242Q578 246 567 247Z", "#A92B20")}
  ${line("M524 190L519 230", "#F4806C", 8)}
  ${shape("M505 234Q548 245 591 234L592 248Q548 259 504 248Z", STEEL)}`;

const trim = () => {
  const grip = "M502 290C462 282 462 392 502 384";
  return `${line(grip, "#D93A2B", 17)}${line("M487 295C474 310 473 345 478 362", "#F4806C", 5)}
  ${shape("M499 304Q548 316 597 304V336Q548 348 499 336Z", STEEL)}
  ${shape("M571 311Q586 309 597 304V336Q586 341 571 343Z", STEELD)}
  ${line("M510 313Q526 317 540 317", STEELL, 5)}
  <rect x="494" y="283" width="14" height="15" rx="4" fill="${STEELD}"/><rect x="494" y="376" width="14" height="15" rx="4" fill="${STEELD}"/>`;
};

const poured = () => {
  const wisp = (d) => `${line(d, "#FFF7E2", 9)}`;
  return `${cast(649, 424, 36, 8)}
  ${line("M664 380C688 378 686 408 660 409", "#A92B20", 9)}
  ${shape("M613 374L618 418Q619 428 641 428T664 418L669 374Z", "#D93A2B")}
  ${shape("M652 376L669 374L664 418Q662 424 652 427Z", "#A92B20")}
  ${line("M623 386L626 414", "#F4806C", 6)}
  ${oval(641, 374, 28, 8, STEEL)}${oval(641, 374.5, 22, 5.5, "#8A4F24")}
  ${wisp("M630 358C614 342 644 332 630 314C623 304 628 296 635 294")}${wisp("M655 354C670 338 642 326 657 308C664 298 660 290 653 288")}`;
};

/* ---- the salad, about 776 ---- */

const BOWL = "#FFF1D2", BOWLD = "#E0C592", WOOD = "#C98A45", WOODD = "#97602A", WOODL = "#E8B472";

const bowl = () => `${cast(790, 424, 78, 12)}
  ${shape("M686 346C688 394 720 420 750 422V428H802V422C832 420 864 394 866 346Z", BOWL)}
  ${shape("M866 346C864 394 832 420 802 422V428H784V422C826 408 852 386 850 352Z", BOWLD)}
  ${oval(776, 346, 90, 17, BOWLD)}${oval(776, 346, 80, 12, "#B89A66")}
  ${line("M692 368Q776 398 860 368", BLUE, 9)}
  ${line("M702 372q6 22 24 34", "#FFFDF4", 8)}
  ${line("M688 348Q700 362 776 363T864 348", "#FFFDF4", 4)}`;

const LEAF = "M0 0C-8-6-28-8-28-24Q-36-32-24-38Q-26-52-10-50Q-4-64 8-54Q24-60 24-44Q38-38 28-28Q32-10 14-8Q8 0 0 0Z";
const leaf = (x, y, turn, s, c, rib) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${shape(LEAF, c)}${line("M0-4Q-2-24 2-44M0-20l-13-11M1-30l12-10", rib, 3)}</g>`;
const greens = () => {
  const D = "#3F8A34", M = "#62AB3B", L = "#97CC4A";
  return `${leaf(712, 350, -52, 1.05, D, M)}${leaf(842, 350, 52, 1.05, D, M)}${leaf(750, 340, -18, 1.15, D, M)}${leaf(806, 340, 20, 1.15, D, M)}
  ${leaf(778, 342, 2, 1.1, M, L)}${leaf(725, 355, -40, .9, M, L)}${leaf(828, 355, 38, .9, M, L)}
  ${leaf(752, 362, -12, .85, L, "#C9E77E")}${leaf(804, 362, 14, .85, M, L)}${leaf(778, 364, -2, .7, L, "#C9E77E")}`;
};

const half = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D93A2B"/><circle cx="${x}" cy="${y}" r="${r * .74}" fill="#F4705C"/>${line(`M${x - r * .5} ${y}H${x + r * .5}M${x} ${y - r * .5}V${y + r * .5}`, "#FFC9A8", 3)}${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${x + a * r * .3}" cy="${y + b * r * .3}" r="2.4" fill="#FFE58A"/>`).join("")}`;
const wedge = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})">${shape("M-24-4Q0 34 24-4Q0 6-24-4Z", "#D93A2B")}${shape("M-24-4Q0-12 24-4Q0 6-24-4Z", "#F4705C")}${line("M-10-4h2M2-5h2M11-3h1", "#FFE58A", 3.5)}${line("M-13 8q6 8 14 9", "#F8927C", 3.5)}</g>`;
const tomatoes = () => `${half(737, 334, 20)}${wedge(792, 314, -16)}${half(827, 345, 17)}${wedge(766, 356, 10)}`;

const coin = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})">${oval(0, 0, 21, 19, "#2F6B2C")}${oval(-1, -1, 17, 15, "#CFEA9E")}${oval(-1, -1, 8, 7, "#E9F7C6")}${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="-1" cy="-9" rx="1.8" ry="3" fill="#8FB85C" transform="rotate(${a} -1 -1)"/>`).join("")}</g>`;
const cucumber = () => `${coin(773, 331, -10)}${coin(715, 353, -28)}${coin(805, 355, 18)}${coin(848, 328, 30)}`;

const stick = (d) => `${line(d, WOODD, 14)}${line(d, WOOD, 9)}`;
const servers = () => `${stick("M790 340L724 254")}
  <g transform="translate(715 242) rotate(-37)">${oval(0, 0, 22, 31, WOODD)}${oval(-2, -1, 19, 28, WOOD)}${oval(-2, -2, 11, 19, WOODL)}</g>
  ${stick("M768 340L826 258")}
  <g transform="translate(837 242) rotate(35)">${shape("M-21-32Q-21-37-16-37T-11-32V-9H-5V-33Q-5-38 0-38T5-33V-9H11V-32Q11-37 16-37T21-32V0Q21 22 0 24Q-21 22-21 0Z", WOOD, ` stroke="${WOODD}" stroke-width="3"`)}${line("M-13 2Q-8 14 2 15", WOODL, 5)}</g>`;

/* The pet: a small snail on the front edge of the table, looking right. */
const snail = () => `<g class="fkp-pet" transform="translate(478 470) scale(.74)">${cast(2, 2, 36, 5)}<g class="fkp-hop">
  ${shape("M-36 1Q-28-10-8-9L14-10C16-22 18-30 28-30S40-20 38-10Q37 1 24 1Z", "#F2C57C")}
  ${shape("M-36 1H24Q34 1 37-6Q20-2 0-4T-36 1Z", "#D59E52")}
  <circle cx="-7" cy="-27" r="22" fill="#B0521F"/><circle cx="-8" cy="-28" r="18" fill="#D9772F"/>
  ${line("M-8-28q7 0 6 7q-3 8-12 4q-9-7-1-16q11-9 19 1q7 10 0 20", "#8A3C14", 3.5)}
  ${line("M26-28L22-44M33-27L39-43", "#D59E52", 4)}
  <circle cx="22" cy="-47" r="7" fill="#FFF7E2"/><circle cx="40" cy="-46" r="7" fill="#FFF7E2"/><circle cx="23" cy="-47" r="3.6" fill="#1B2340"/><circle cx="41" cy="-46" r="3.6" fill="#1B2340"/>
  <rect class="fkp-lid" x="14.5" y="-54.5" width="15" height="14" rx="7" fill="#F2C57C"/><rect class="fkp-lid" x="32.5" y="-53.5" width="15" height="14" rx="7" fill="#F2C57C"/>
  ${line("M27-15q5 4 9-1", "#8A3C14", 2.4)}</g></g>`;

export default function table() {
  return { says: "A table in a garden.", body: `${sky(1200, 500, { sun: [690, 80] })}
    ${garden()}${board()}
    ${shade()}
    ${part(1, glass())}${part(2, juice())}${part(3, straw())}${part(4, slice())}${part(5, ice())}
    ${part(6, body())}${part(7, neck())}${part(8, lid())}${part(9, trim())}${part(10, poured())}
    ${part(11, bowl())}${part(12, greens())}${part(15, servers())}${part(13, tomatoes())}${part(14, cucumber())}
    ${snail()}${finish()}
    ${sparks([[340, 300], [380, 160], [470, 230], [560, 130], [620, 250], [700, 190], [780, 140], [860, 270], [520, 320], [890, 180]])}` };
}
