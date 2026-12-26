/* The porch of a small cabin in the afternoon, seen from the yard: a plank
   floor, two posts and a rail, a wall of boards with a window and a row of
   pegs, a mat, a small table, and beyond the rail hills, pines, and sky. A
   small mouse peeks from beside the right post.

   Nine keys draw three things:
     cat  1 its sitting body and curled tail, 2 its head with two ears,
          3 its face and the stripes on its back.
     hat  4 the wide brim of a straw hat (hung by its cord on the middle
          peg), 5 its crown, 6 a red band with a small feather.
     cup  7 the cup on its saucer, 8 its handle, 9 steam in two curls and a
          spoon on the saucer. */
import { v, sky, pine, tent, sparks, finish, shade } from "../places.js";

const part = (n, s) => `<g class="fkw" data-n="${n}">${s}</g>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (cx, cy, rx, ry, c, more = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
const box = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;

/* ---- the porch ---- */

function yard() {
  const land = "M0 326Q200 290 380 318T820 312T1200 308V500H0Z";
  return `<path fill="${v("mtnd")}" d="M0 290Q120 206 250 258Q370 196 500 262Q640 214 780 270Q900 204 1010 250Q1110 214 1200 246V500H0Z"/>
    <rect class="pf" y="170" width="1200" height="150" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 292Q190 236 400 278T800 270T1200 262V500H0Z"/>
    <g class="fkp-far">${tent(408, 213, .62)}</g>
    ${pine(120, 300, 1.1)}${pine(156, 308, .8)}${pine(344, 306, .8)}${pine(446, 300, .95)}${pine(470, 308, .65)}${pine(940, 292, 1)}${pine(978, 300, .7)}${pine(1090, 290, 1.1)}
    <path class="ff" fill="${v("mid")}" d="${land}"/><path class="pf" fill="url(#fkp-ground)" d="${land}"/>`;
}

function rail(x0, x1) {
  let s = "";
  for (let x = x0 + 14; x < x1 - 8; x += 34) s += box(x, 312, 11, 56, v("trunk"), 4) + box(x, 312, 4, 56, v("trunkl"), 2);
  return `${s}${box(x0, 302, x1 - x0, 17, v("trunk"), 6)}${box(x0, 302, x1 - x0, 7, v("trunkl"), 3.5)}`;
}

function wall() {
  let s = box(468, 44, 444, 320, v("trunk"));
  for (let y = 76, i = 0; y < 350; y += 32, i++) {
    s += box(468, y, 444, 4, v("trunkd")) + box(468, y + 4, 444, 3, v("trunkl")).replace("/>", ` opacity=".45"/>`);
    s += box(i % 2 ? 540 : 700, y - 28, 3.5, 28, v("trunkd")) + box(i % 2 ? 816 : 884, y - 28, 3.5, 28, v("trunkd"));
  }
  return `${s}${box(458, 44, 22, 320, v("trunkd"), 3)}${box(458, 44, 9, 320, v("trunkl"), 3)}${box(900, 44, 22, 320, v("trunkd"), 3)}${box(900, 44, 9, 320, v("trunkl"), 3)}`;
}

function windowBox() {
  const curtain = (d) => `<path fill="${v("red")}" d="${d}"/>`;
  const blooms = [744, 766, 790, 814, 838, 856].map((x, i) => `${oval(x, 168 - (i % 2) * 5, 10, 8, v("leaf"))}<circle cx="${x + 2}" cy="${160 - (i % 2) * 5}" r="6.5" fill="${i % 2 ? v("petal") : v("red")}"/><circle cx="${x + 2}" cy="${160 - (i % 2) * 5}" r="2.4" fill="${v("key")}"/>`).join("");
  return `${box(732, 62, 136, 108, v("paperd"), 7)}${box(732, 62, 130, 102, v("paper"), 6)}
    ${box(742, 72, 116, 88, v("sun"), 3)}
    <ellipse class="pf" cx="800" cy="116" rx="120" ry="92" fill="url(#fkp-glow)" opacity=".5"/>
    ${box(796, 72, 7, 88, v("paper"))}${box(742, 112, 116, 7, v("paper"))}
    ${curtain("M742 72H778Q772 104 742 126Z")}${curtain("M858 72H822Q828 104 858 126Z")}
    ${blooms}${box(736, 168, 130, 15, v("cap"), 4)}${box(736, 178, 130, 5, v("capd"), 2)}`;
}

function pegs() {
  const peg = (x) => `${oval(x + 3, 156, 10, 10, v("trunkd"))}<circle cx="${x}" cy="151" r="9" fill="${v("paperd")}"/><circle cx="${x - 2.5}" cy="148.5" r="3.5" fill="${v("paper")}"/>`;
  return `${box(490, 142, 226, 22, v("trunkd"), 7)}${box(490, 140, 222, 18, v("trunkl"), 7)}${peg(512)}${peg(600)}${peg(690)}`;
}

function floor() {
  let s = box(0, 360, 1200, 112, v("trunkl"));
  s += box(0, 360, 1200, 9, v("trunkd"));
  /* The seams run toward a point far behind the wall. */
  for (let x = -90; x <= 1290; x += 92) s += line(`M${(600 + (x - 600) * .76).toFixed(0)} 369L${x} 470`, v("trunk"), 4);
  [[270, 402], [520, 438], [640, 392], [760, 446], [970, 410], [130, 450]].forEach(([x, y]) => (s += box(x, y, 46, 3.5, v("trunk"), 1.7)));
  return `${s}${box(0, 470, 1200, 14, v("trunk"))}${box(0, 470, 1200, 4, v("paperd"))}
    ${box(0, 484, 1200, 16, v("near"))}${[60, 190, 300, 396, 512, 610, 708, 800, 930, 1060].map((x, i) => `<path fill="${v("neard")}" d="M${x} 500l-12-${14 + (i % 3) * 3}l10 6l3-16l5 16l10-9l-5 19z"/>`).join("")}`;
}

function mat() {
  const fringe = Array.from({ length: 6 }, (_, i) => line(`M${327 - (i % 2) * 2} ${436 + i * 4.6}h-11M${517 + (i % 2) * 2} ${436 + i * 4.6}h11`, v("petal"), 2.6)).join("");
  return `${fringe}<path fill="${v("waterd")}" d="M338 428H506L524 464H320Z"/><path fill="${v("water")}" d="M346 433H498L511 458H333Z"/>${line("M341 446H503", v("petal"), 4)}`;
}

function table() {
  return `${oval(774, 456, 92, 9, v("trunkd"), ' opacity=".55"')}
    ${line("M734 370L716 452", v("leafd"), 14)}${line("M810 370L828 452", v("leafd"), 14)}${line("M772 372V440", v("leafd"), 13)}
    ${line("M724 418H820", v("leafd"), 8)}
    <path fill="${v("leafd")}" d="M672 362v9a100 18 0 00200 0v-9z"/>${oval(772, 362, 100, 18, v("leaf"))}${oval(762, 359, 78, 11, v("leafl"), ' opacity=".55"')}`;
}

const roof = () => `${box(0, 0, 1200, 30, v("capd"))}${Array.from({ length: 31 }, (_, i) => `<path fill="${i % 2 ? v("cap") : v("capd")}" d="M${i * 40 - 20} 0h40v26a20 17 0 01-40 0z"/>`).join("")}
  ${box(0, 40, 1200, 18, v("trunkd"))}${box(0, 40, 1200, 6, v("trunk"))}`;

const post = (x) => `${oval(x, 472, 25, 6, v("trunkd"), ' opacity=".6"')}${box(x - 11, 56, 22, 416, v("trunk"), 3)}${box(x - 11, 56, 8, 416, v("trunkl"), 3)}${box(x + 5, 56, 6, 416, v("trunkd"), 2)}
  <path fill="${v("trunkd")}" d="M${x - 11} 96L${x - 40} 58H${x - 26}L${x - 11} 76ZM${x + 11} 96L${x + 40} 58H${x + 26}L${x + 11} 76Z"/>${box(x - 15, 458, 30, 14, v("trunkd"), 3)}`;

/* The pet: a small mouse, half behind the right post. */
const mouse = () => `<g class="fkp-pet" transform="translate(864 468)"><g class="fkp-hop">
  ${line("M14-6C30 8 2 8-20 2", "#E59AA6", 4)}
  ${oval(8, -18, 24, 19, "#9298AB")}${oval(3, -20, 18, 15, "#B4BACB")}
  <circle cx="-22" cy="-48" r="14" fill="#9298AB"/><circle cx="-22" cy="-48" r="8.5" fill="#F2A7B0"/>
  <circle cx="8" cy="-49" r="14" fill="#9298AB"/><circle cx="8" cy="-49" r="8.5" fill="#F2A7B0"/>
  <path fill="#B4BACB" d="M-34-24C-30-46 4-50 10-30C10-12-14-10-34-24Z"/>
  <circle cx="-34" cy="-24" r="4.5" fill="#E5707F"/>
  ${line("M-28-21l-16 1M-28-18l-14 8", "#FFF7E2", 1.6)}
  <circle cx="-17" cy="-33" r="5" fill="#FFF7E2"/><circle cx="-18" cy="-33" r="3.2" fill="#1B2340"/><circle cx="-3" cy="-34" r="4.4" fill="#FFF7E2"/><circle cx="-4" cy="-34" r="2.8" fill="#1B2340"/>
  <rect class="fkp-lid" x="-23" y="-39" width="12" height="12" rx="6" fill="#B4BACB"/><rect class="fkp-lid" x="-9" y="-39.5" width="11" height="11" rx="5.5" fill="#B4BACB"/>
  ${oval(-8, -1, 8, 4, "#F2A7B0")}</g></g>`;

/* ---- the cat ---- */
const FUR = "#EE9A3A", FURD = "#C9701F", FURL = "#FBBE66", CREAM = "#FDEBC8", STRIPE = "#A9561A";

const catBody = () => {
  const tail = "M462 436C506 442 522 408 508 382C500 366 478 366 478 384C478 394 488 397 494 392";
  return `${oval(424, 447, 76, 9, "#1B2340", ' opacity=".22"')}
    ${line(tail, FURD, 24)}${line(tail, FUR, 17)}
    <path fill="${FUR}" d="M366 440C350 402 366 350 392 330H448C474 350 494 402 478 440Q450 450 422 448Q390 450 366 440Z"/>
    <path fill="${FURD}" d="M448 330C474 350 494 402 478 440Q466 445 452 446C468 410 466 364 438 332Z"/>
    ${oval(420, 392, 27, 42, CREAM)}
    ${oval(440, 438, 29, 17, FURD)}${oval(394, 438, 29, 17, FURD, "")}
    ${oval(402, 442, 17, 11, CREAM)}${oval(436, 442, 17, 11, CREAM)}
    ${line("M397 446v5M407 446v5M431 446v5M441 446v5", FURD, 2.4)}`;
};

const catHead = () => `<path fill="${FUR}" d="M364 300L366 232Q368 224 376 229L414 262ZM476 300L474 232Q472 224 464 229L426 262Z"/>
  <path fill="#F59AA0" d="M373 281L374 244L399 265ZM467 281L466 244L441 265Z"/>
  ${oval(420, 304, 66, 53, FUR)}
  <path fill="${FURD}" d="M462 263C490 285 494 326 470 342C454 356 430 358 414 357C462 346 482 312 462 263Z"/>
  ${oval(398, 274, 22, 11, FURL, ' transform="rotate(-24 398 274)"')}`;

const catFace = () => `${oval(406, 328, 19, 15, CREAM)}${oval(434, 328, 19, 15, CREAM)}
  ${oval(396, 302, 12, 14, "#FFF7E2")}${oval(444, 302, 12, 14, "#FFF7E2")}
  ${oval(397, 304, 8, 11, "#1B2340")}${oval(443, 304, 8, 11, "#1B2340")}
  <circle cx="394" cy="299" r="3.4" fill="#FFF7E2"/><circle cx="440" cy="299" r="3.4" fill="#FFF7E2"/>
  <path fill="#D9536F" d="M411 317H429Q427 326 420 328Q413 326 411 317Z"/>
  ${line("M420 327v5M420 332q-7 9-15 2M420 332q7 9 15 2", "#7A3A18", 2.8)}
  ${line("M392 323L346 315M392 330L344 334M394 337L352 350M448 323L494 315M448 330L496 334M446 337L488 350", "#FFF7E2", 3)}
  ${line("M420 254v22M401 258l5 17M439 258l-5 17", STRIPE, 7)}
  ${line("M369 374q14 2 24 11M364 398q14 1 24 9M471 374q-14 2-24 11M476 398q-14 1-24 9", STRIPE, 8)}
  ${line("M505 418l13 3M509 395l14-4M495 373l5-12", STRIPE, 6)}`;

/* ---- the straw hat, hung a little askew ---- */
const STRAW = "#EFC55C", STRAWD = "#BF8C2F", STRAWL = "#FBE091";
const askew = (s) => `<g transform="rotate(-7 600 236)">${s}</g>`;
const CROWN = "M546 246C545 196 558 168 600 168C642 168 655 196 654 246Q600 268 546 246Z";

const brim = () => `${line("M600 152L540 244M600 152L662 236", v("capd"), 4)}${askew(`
  ${oval(603, 254, 100, 36, STRAWD)}${oval(600, 247, 100, 35, STRAW)}
  <path fill="${STRAWL}" d="M504 243C510 224 548 213 594 212C552 220 520 230 512 254Z"/>
  <ellipse cx="600" cy="247" rx="84" ry="27" fill="none" stroke="${STRAWD}" stroke-width="3" stroke-dasharray="11 8"/>
  ${oval(600, 245, 56, 17, STRAWD)}`)}`;

const crown = () => askew(`<path fill="${STRAW}" d="${CROWN}"/>
  <path fill="${STRAWD}" d="M620 171C648 182 655 210 654 246Q642 252 628 255C636 222 636 194 620 171Z"/>
  ${oval(576, 190, 12, 21, STRAWL, ' transform="rotate(30 576 190)"')}
  ${line("M568 182q32 9 64 0M554 204q46 12 92 0", STRAWD, 3)}`);

const band = () => askew(`<path fill="${v("red")}" d="M546 220Q600 242 654 220V246Q600 268 546 246Z"/>
  <path fill="${v("redd")}" d="M626 232Q642 228 654 220V246Q642 252 626 255Z"/>
  <path fill="#3F87C9" d="M642 232C640 198 660 168 698 158C702 192 682 222 642 232Z"/>
  <path fill="#8CC6EE" d="M642 232C640 198 660 168 698 158C672 184 658 206 642 232Z"/>
  ${line("M640 238Q660 202 692 165", "#FFF7E2", 3)}<circle cx="641" cy="236" r="7" fill="${v("key")}"/>`);

/* ---- the cup ---- */
const BLUE = "#3F87C9", BLUED = "#2C649B", BLUEL = "#8CC6EE";

const cup = () => `${oval(772, 364, 86, 17, "#C9BC9C")}${oval(772, 359, 86, 16, "#FFF7E2")}${oval(772, 357, 56, 9, "#E4D8BA")}
  <path fill="${BLUE}" d="M716 276H828C828 326 810 358 772 358C734 358 716 326 716 276Z"/>
  <path fill="${BLUED}" d="M806 276H828C828 326 810 358 772 358C798 346 810 318 806 276Z"/>
  ${line("M729 292q1 28 14 43", BLUEL, 9)}
  <circle cx="757" cy="316" r="7" fill="#FFF7E2"/><circle cx="786" cy="307" r="7" fill="#FFF7E2"/><circle cx="780" cy="335" r="7" fill="#FFF7E2"/>
  ${oval(772, 276, 56, 11, "#FFF7E2")}${oval(772, 277, 47, 7.5, "#7A4326")}`;

const handle = () => {
  const d = "M824 290C868 280 868 342 808 336";
  return `${line(d, BLUED, 16)}${line("M827 288C858 284 862 312 848 324", BLUE, 8)}`;
};

const steam = () => {
  const a = "M755 262C732 242 776 226 756 206C746 195 750 184 760 184", b = "M792 262C816 242 772 228 794 206C804 196 800 186 791 187";
  return `${line(a, "#FFF7E2", 11)}${line(b, "#FFF7E2", 11)}
  ${line("M730 364L762 372", "#7F8CA6", 8)}${line("M730 362L762 370", "#D5DDEA", 5)}
  ${oval(719, 361, 15, 8, "#7F8CA6", ' transform="rotate(14 719 361)"')}${oval(718, 359.5, 12, 6, "#D5DDEA", ' transform="rotate(14 718 359.5)"')}`;
};

export default function porch() {
  return { says: "A cabin porch in the afternoon.", body: `${sky(1200, 500, { sun: [386, 128] })}
    ${yard()}
    ${rail(0, 462)}${rail(918, 1200)}
    ${wall()}<g transform="translate(-16 0)">${windowBox()}</g>${pegs()}
    ${floor()}${mat()}${table()}
    ${roof()}${mouse()}${post(322)}${post(888)}
    ${shade()}
    ${part(1, catBody())}${part(2, catHead())}${part(3, catFace())}
    ${part(4, brim())}${part(5, crown())}${part(6, band())}
    ${part(7, cup())}${part(8, handle())}${part(9, steam())}
    ${finish()}
    ${sparks([[350, 250], [420, 200], [500, 310], [560, 120], [640, 340], [690, 260], [720, 130], [820, 230], [860, 300], [530, 390]])}` };
}
