/* The orchard, in the morning: one great old apple tree over rolling grass,
   with a stone wall behind it and a ladder leaning on its trunk. Each letter
   stands on an apple that hangs from the crown, green until its key is found,
   then ripe. The second time round a heap of apples fills the basket below.
   A small bird sits on the ladder. */
import { v, sky, tent, label, sparks, finish, shade } from "../places.js";

const APPLE = "M0-30C12-43 42-37 42-4C42 22 27 39 12 39C6 39 4 36 0 36C-4 36-6 39-12 39C-27 39-42 22-42-4C-42-37-12-43 0-30Z";
const LEAF = "M0 0C7-10 19-11 28-3C20 7 8 8 0 0Z";
const circles = (list, fill, dx = 0, dy = 0, dr = 0) => list.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r + dr}" fill="${fill}"/>`).join("");
const leafAt = (x, y, turn, fill, s = 1) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" d="${LEAF}" fill="${fill}"/>`;

/* The apple on its stalk, about its middle. The stalk reaches up into the leaves. */
function hanging(ch, i) {
  const top = "translate(0 -32) scale(1.17) translate(0 32)";
  return `<circle class="fkp-on ff" r="60" cy="4" fill="${v("glow")}"/><circle class="fkp-on pf" r="92" cy="4" fill="url(#fkp-glow)"/>
    <path d="M1-28C0-46 4-60 ${i % 2 ? -3 : 7}-84" fill="none" stroke="${v("trunkd")}" stroke-width="5" stroke-linecap="round"/>
    ${leafAt(2, -47, i % 2 ? 196 : -22, v("leafl"), 1.15)}
    <path d="${APPLE}" transform="translate(0 -32) scale(.88) translate(0 32)" fill="#B4CB82"/>
    <path transform="translate(0 -32) scale(.88) translate(0 32)" d="M28-28C47-10 41 34 12 39C6 39 4 36 0 36C22 30 40 6 28-28Z" fill="#94AF69"/>
    <ellipse cx="-24" cy="-17" rx="6" ry="9" transform="rotate(35 -24 -17)" fill="#D6E5AC"/>
    <g class="fkp-on"><g transform="${top}">
      <path d="${APPLE}" fill="${v("red")}"/>
      <path d="M28-28C47-10 41 34 12 39C6 39 4 36 0 36C22 30 40 6 28-28Z" fill="${v("redd")}"/>
      <ellipse cx="-27" cy="-16" rx="7" ry="13" transform="rotate(35 -27 -16)" fill="#FFC2A6"/><circle cx="-34" cy="2" r="3.5" fill="#FFC2A6"/></g>
      ${leafAt(1, -40, i % 2 ? -18 : 192, v("leaf"), 1.25)}
      <path transform="translate(37 -30) scale(.9)" d="M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z" fill="#FFE58A"/></g>
    ${label(ch, 3, 25)}<circle class="fkp-ring" cy="3" r="56"/>`;
}

/* A wicker basket, empty until the second time round. */
function basket(i) {
  const heap = [[-20, -5, 14], [20, -5, 14], [0, -8, 15], [-10, -21, 13], [12, -20, 13]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${v("redd")}"/><circle cx="${x - 2}" cy="${y - 2}" r="${r - 3}" fill="${v("red")}"/><circle cx="${x - 5}" cy="${y - 5}" r="3" fill="#FFC2A6"/>`).join("");
  return `<g class="fkp-b" data-at="${i}">
    <ellipse cy="33" rx="46" ry="8" fill="${v("neard")}" opacity=".7"/>
    <ellipse rx="39" ry="10" fill="#6E4A2C"/>
    <g class="fkp-head">${heap}${leafAt(8, -30, -30, v("leafl"), .8)}</g>
    <path d="M-39 0Q0 17 39 0L31 29Q29 35 20 35H-20Q-29 35-31 29Z" fill="#B88A52"/>
    <path d="M17 9Q29 6 39 0L31 29Q29 35 20 35H12Q22 26 17 9Z" fill="#93683C"/>
    <path d="M-35 14Q0 28 35 14M-33 25Q0 36 33 25M-22 8L-18 33M0 10V35M22 8L18 33" fill="none" stroke="#93683C" stroke-width="3"/>
    <path d="M-40 0Q0 18 40 0" fill="none" stroke="#D3AA70" stroke-width="7" stroke-linecap="round"/></g>`;
}

/* A number from 0 to 1 that is the same every time, to scatter the leaves. */
const rnd = (i) => Math.abs(Math.sin(i * 91.7 + 13.1) * 4375.85) % 1;

/* The crown: a dark mass, then clumps from the top down, each with its own
   shade under it and light on its upper left, then single leaves. */
function crown() {
  const mass = [[352, 140, 68], [420, 102, 82], [512, 90, 78], [602, 104, 92], [692, 88, 76], [778, 104, 82], [848, 142, 68], [780, 152, 66], [692, 158, 62], [600, 158, 64], [508, 156, 62], [420, 152, 66], [304, 158, 38], [896, 160, 38]];
  const clumps = [[512, 74, 58], [690, 72, 56], [602, 68, 52], [420, 90, 60], [784, 94, 60], [558, 116, 58], [652, 120, 60], [466, 130, 56], [742, 134, 54], [356, 132, 54], [846, 134, 52], [312, 158, 34], [890, 160, 34], [410, 164, 46], [518, 168, 46], [612, 164, 48], [704, 170, 44], [798, 166, 46]];
  const clump = ([x, y, r]) => `<circle cx="${x + 3}" cy="${y + 7}" r="${r}" fill="${v("leafd")}"/><circle cx="${x - 2}" cy="${y - 2}" r="${r - 6}" fill="${v("leaf")}"/><path d="M${x - r * .74} ${y - r * .06}A${r * .74} ${r * .74} 0 0 1 ${x + r * .22} ${y - r * .72}C${x - r * .2} ${y - r * .46} ${x - r * .48} ${y - r * .34} ${x - r * .74} ${y - r * .06}Z" fill="${v("leafl")}"/>`;
  const leaves = clumps.map(([x, y, r], c) => Array.from({ length: 5 }, (_, i) => {
    const k = c * 5 + i, a = rnd(k) * 6.28, d = r * (.2 + rnd(k + 99) * .65), up = Math.sin(a) - Math.cos(a) * -.6 < 0;
    return leafAt((x + Math.cos(a) * d).toFixed(0), (y + Math.sin(a) * d).toFixed(0), (rnd(k + 7) * 360).toFixed(0), up ? v("leafl") : v("leafd"), (.6 + rnd(k + 3) * .35).toFixed(2));
  }).join("")).join("");
  const under = Array.from({ length: 30 }, (_, i) => leafAt(312 + i * 20, (192 + rnd(i) * 20).toFixed(0), (45 + rnd(i + 40) * 90).toFixed(0), i % 3 ? v("leafd") : v("leaf"), 1)).join("");
  return `${circles(mass, v("leafd"))}${under}${circles(mass, v("leaf"), -4, -8, -14)}${clumps.map(clump).join("")}${leaves}
    <g class="pf fkp-warms">${circles([[420, 176, 30], [560, 188, 34], [700, 182, 30], [820, 174, 28]], "url(#fkp-glow)", 0, 0, 26)}</g>`;
}

/* A small apple tree far off. */
const farTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-22" width="8" height="26" rx="3" fill="${v("trunk")}"/><circle cy="-38" r="26" fill="${v("leafd")}"/><circle cx="-4" cy="-42" r="21" fill="${v("leaf")}"/><circle cx="-10" cy="-49" r="9" fill="${v("leafl")}"/><circle cx="-10" cy="-31" r="4" fill="${v("red")}"/><circle cx="10" cy="-45" r="4" fill="${v("red")}"/><circle cx="12" cy="-27" r="4" fill="${v("red")}"/></g>`;

/* The low stone wall, two courses over the fold of the hill. */
function wall() {
  const y = (x) => 372 + Math.sin(x / 170) * 7;
  return [0, 1].map((row) => Array.from({ length: 29 }, (_, i) => {
    const x = i * 43 - row * 21, w = 39 + (i % 3) * 2, top = (y(x) + row * 15).toFixed(1);
    return `<rect x="${x}" y="${top}" width="${w}" height="14" rx="6" fill="${v("stoned")}"/><rect x="${x}" y="${top}" width="${w - 6}" height="9" rx="4.5" fill="${v("stone")}"/>`;
  }).join("")).join("");
}

function ladder() {
  const rail = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}L${x1} ${y1}" fill="none" stroke="${v("trunkd")}" stroke-width="11" stroke-linecap="round"/><path d="M${x0 - 2} ${y0}L${x1 - 2} ${y1}" fill="none" stroke="${v("trunkl")}" stroke-width="6" stroke-linecap="round"/>`;
  const rungs = [426, 392, 358, 324, 290, 256].map((y) => `<path d="M${(712 - (436 - y) * .47).toFixed(1)} ${y}L${(758 - (436 - y) * .53).toFixed(1)} ${y}" stroke="${v("trunkl")}" stroke-width="7" stroke-linecap="round"/>`).join("");
  return `<ellipse cx="736" cy="437" rx="44" ry="7" fill="${v("neard")}" opacity=".6"/>${rungs}${rail(712, 436, 604, 206)}${rail(758, 436, 636, 206)}`;
}

/* The pet: a small blue bird, its feet on a rung. */
const bird = (x, y) => `<g class="fkp-pet" transform="translate(${x} ${y})"><g class="fkp-hop">
  <path d="M-6-8V1M7-8V1M-10 1H-2M3 1H11" stroke="${v("gold")}" stroke-width="3" stroke-linecap="round"/>
  <path d="M13-20L37-30L34-18L17-10Z" fill="#35648F"/>
  <ellipse cy="-21" rx="21" ry="17" fill="#4F8FC4"/><ellipse cx="-6" cy="-16" rx="13" ry="10" fill="#F6CDA0"/>
  <circle cx="-8" cy="-35" r="14" fill="#4F8FC4"/><path d="M-13-47q3-9 11-8q-4 3-3 8z" fill="#4F8FC4"/>
  <path d="M-20-37L-33-33L-20-29Z" fill="${v("gold")}"/>
  <path d="M0-28C14-30 22-20 24-12C12-8 1-13 0-28Z" fill="#35648F"/>
  <circle cx="-10" cy="-37" r="5.5" fill="#FFF7E2"/><circle cx="-11" cy="-37" r="3" fill="#1B2340"/>
  <rect class="fkp-lid" x="-17" y="-43.5" width="14" height="13" rx="6" fill="#4F8FC4"/></g></g>`;

export default function orchard(letters) {
  const n = letters.length, step = Math.min(130, 500 / Math.max(1, n - 1));
  const at = (i) => 600 + (i - (n - 1) / 2) * step;
  const apples = letters.map((ch, i) => `<g class="fkp-h" data-at="${i}" transform="translate(${at(i).toFixed(1)} ${[268, 282, 272, 286, 270, 278][i % 6]})">${hanging(ch, i)}</g>`).join("");
  const baskets = letters.map((_, i) => `<g transform="translate(${at(i).toFixed(1)} 440)">${basket(i)}</g>`).join("");
  const grass = "M0 408Q260 384 600 402T1200 394V500H0Z";
  const dapples = [[402, 424, 40, 7], [486, 412, 26, 5], [548, 440, 34, 7], [668, 416, 30, 6], [792, 430, 44, 8], [850, 408, 22, 5], [340, 452, 26, 6], [610, 468, 40, 7], [736, 466, 24, 5], [466, 470, 22, 5]];
  const tufts = [70, 190, 292, 405, 505, 800, 902, 1015, 1128].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${466 + (i % 3) * 7}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
  const daisies = [[120, 444], [236, 470], [322, 428], [548, 484], [884, 456], [958, 432], [1076, 472]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${v("petal")}"/><circle cx="${x}" cy="${y}" r="2" fill="${v("key")}"/>`).join("");
  return { says: "A great old apple tree in the morning, with apples hanging from its crown over a row of baskets. A small bird sits on a ladder that leans on the trunk. A stone wall, hills, and a far camp lie behind.", body: `${sky(1200, 500, { sun: [150, 214] })}
    <path fill="${v("mtnd")}" d="M0 310Q110 206 240 276Q340 214 470 288Q600 234 730 282Q860 208 990 272Q1090 226 1200 262V500H0Z"/>
    <rect class="pf" y="170" width="1200" height="180" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 334Q190 272 400 320T800 312T1200 306V500H0Z"/>
    ${farTree(96, 322, .9)}${farTree(172, 318, 1.15)}${farTree(246, 326, .7)}${farTree(955, 320, 1)}${farTree(1036, 316, 1.2)}${farTree(1130, 324, .8)}${farTree(820, 322, .55)}${farTree(492, 326, .5)}
    <g class="fkp-far">${tent(400, 336, .7)}</g>
    <path fill="${v("mid")}" d="M0 376Q260 336 520 366T1000 356T1200 364V500H0Z"/>
    ${wall()}
    <path class="ff" fill="${v("near")}" d="${grass}"/><path class="pf" fill="url(#fkp-ground)" d="${grass}"/>
    <ellipse cx="600" cy="433" rx="290" ry="34" fill="${v("neard")}" opacity=".55"/>
    ${dapples.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${v("nearl")}" opacity=".85"/><ellipse class="pf fkp-warms" cx="${x}" cy="${y}" rx="${rx * 1.5}" ry="${ry * 2}" fill="url(#fkp-glow)"/>`).join("")}
    ${tufts}${daisies}
    <path fill="${v("trunk")}" d="M530 438C566 428 574 396 573 340C572 270 566 220 524 172L556 158C578 184 588 196 592 210C594 180 592 150 586 110H620C616 150 618 184 622 208C636 190 654 172 686 152L708 172C654 214 634 256 632 320C630 390 640 424 678 440Q646 446 628 436Q612 450 600 440Q584 450 570 438Q552 446 530 438Z"/>
    <path fill="${v("trunkd")}" d="M686 152L708 172C654 214 634 256 632 320C630 390 640 424 678 440Q646 446 628 436C612 404 610 360 612 310C614 250 640 200 686 152Z"/>
    <path d="M584 250C590 300 588 360 578 412M600 232C602 270 598 300 601 330M594 372Q590 404 592 426" fill="none" stroke="${v("trunkl")}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="600" cy="352" rx="8" ry="13" fill="${v("trunkd")}"/>
    <path class="pf fkp-warms" fill="${v("warm")}" d="M573 340C572 270 566 220 524 172C576 220 586 270 586 340C586 390 580 420 560 434C572 410 573 380 573 340Z"/>
    ${crown()}
    ${ladder()}${bird(712, 392)}
    ${shade()}${apples}${baskets}${finish()}
    ${sparks([[360, 340], [430, 250], [500, 360], [570, 220], [640, 350], [710, 240], [790, 355], [860, 260], [330, 240], [900, 330]])}` };
}
