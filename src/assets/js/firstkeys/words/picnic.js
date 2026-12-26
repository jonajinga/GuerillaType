/* A picnic on a grassy hill by day: round trees behind, a checked cloth on
   the grass with a basket, a plate, and fruit, and room on the left for two
   people and on the right for a flag. A small dog sits by the basket.

   Ten letters draw three things:
     dad   1 a grown man's legs and body (trousers and a shirt), 2 his head
           with hair and a moustache, 3 his arms, one raised in a wave.
     lad   4 a small boy's legs and body (shorts and a striped shirt), 5 his
           head with a cap, 6 his arms, one hand in the man's and a ball in
           the other.
     flag  7 the pole, set in the grass, 8 the cloth, a pointed pennant, 9 a
           broad band on it, 10 a knob on top and a streamer. The pennant is
           orange with a green band and bears no star, cross, or crescent,
           so that it is no country's flag. */
import { v, sky, tent, flower, shade, finish, sparks } from "../places.js";

const part = (n, s) => `<g class="fkw" data-n="${n}">${s}</g>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (cx, cy, rx, ry, c, more = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
const path = (d, c, more = "") => `<path fill="${c}" d="${d}"${more}/>`;
const both = (d, flat) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-ground)" d="${d}"/>`;

/* ---- the hill ---- */

/* A round tree, about the foot of its trunk. */
const roundTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-8 0L-5-60H5L9 0Z", v("trunk"))}${path("M2 0L1-60H5L9 0Z", v("trunkd"))}
  ${oval(0, -92, 52, 48, v("leafd"))}${oval(-28, -72, 30, 26, v("leafd"))}${oval(30, -74, 32, 26, v("leafd"))}${oval(-7, -99, 42, 37, v("leaf"))}${oval(-19, -111, 20, 17, v("leafl"))}</g>`;

const tuft = (x, y) => path(`M${x} ${y}l-8-17l7 9l2-19l4 19l7-12l-5 20z`, v("neard"));

function hill() {
  const far = "M0 318Q180 262 390 300T790 292T1200 286V500H0Z";
  const mid = "M0 356Q220 318 460 340T900 332T1200 346V500H0Z";
  const near = "M0 420Q280 366 600 378T1200 414V500H0Z";
  return `${path("M0 300Q130 210 270 262Q400 200 530 264Q660 222 780 268Q900 196 1030 254Q1120 220 1200 244V500H0Z", v("mtn"))}
    <rect class="pf" y="180" width="1200" height="140" fill="url(#fkp-haze)"/>
    ${path(far, v("far"))}<g class="fkp-far">${tent(806, 284, .6)}</g>
    ${roundTree(150, 326, 1.25)}${roundTree(232, 330, .8)}${roundTree(315, 322, .62)}${roundTree(586, 330, .72)}${roundTree(646, 332, .98)}${roundTree(700, 330, .55)}${roundTree(960, 326, 1.1)}${roundTree(1056, 334, 1.35)}
    ${path(mid, v("mid"))}
    ${both(near, "near")}`;
}

/* The cloth, checked, lying flat: its far edge is shorter than its near one. */
function cloth() {
  const whole = "M462 408H728L752 478H420Z";
  const at = (t, u) => [462 + 266 * t + (-42 + (24 + 42) * t) * u, 408 + 70 * u];
  const quad = (a, b, c, d) => `M${[a, b, c, d].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
  let s = oval(588, 479, 178, 9, v("neard"), ' opacity=".55"') + path(whole, "#FFF3DA");
  for (let i = 0; i < 7; i += 2) s += path(quad(at(i / 7, 0), at((i + 1) / 7, 0), at((i + 1) / 7, 1), at(i / 7, 1)), "#E2604C", ' opacity=".55"');
  for (let j = 0; j < 5; j += 2) s += path(quad(at(0, j / 5), at(1, j / 5), at(1, (j + 1) / 5), at(0, (j + 1) / 5)), "#E2604C", ' opacity=".55"');
  return s;
}

/* The basket, the plate, and the fruit. */
function food() {
  const apple = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#D93A2B"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#F5897A"/>${line(`M${x} ${y - 9}l2-6`, "#6E4526", 2.5)}`;
  return `${oval(624, 442, 46, 7, "#8A4B32", ' opacity=".35"')}
    ${line("M596 408C598 362 650 362 652 408", "#9A6A34", 8)}
    ${path("M606 408L614 384L630 388L622 408Z", "#D9A05B")}${oval(622, 385, 9, 6, "#F0C27E", ' transform="rotate(14 622 385)"')}
    <circle cx="640" cy="403" r="11" fill="#D93A2B"/>
    ${path("M584 405H664L654 436Q652 442 644 442H604Q596 442 594 436Z", "#C98F45")}
    ${path("M638 405H664L654 436Q652 442 644 442H634Z", "#AD7532")}
    ${line("M592 418H657M596 430H652", "#8F5E27", 3)}${line("M604 410V440M624 410V440M644 410V440", "#E3B26C", 3)}
    <rect x="580" y="400" width="88" height="11" rx="5.5" fill="#E0AB60"/>
    ${oval(580, 462, 40, 10, "#C9D3E0")}${oval(580, 460, 36, 8, "#FFFFFF")}
    ${path("M556 460L572 442L586 460Z", "#F3CF85")}${line("M562 456H582", "#6FA644", 3.5)}
    ${path("M580 462L598 446L608 462Z", "#E5B766")}
    ${apple(674, 462)}${apple(694, 468)}`;
}

/* ---- the man, his feet at 440 ---- */
const SKIN = "#F0BD91", SKIND = "#D99E70", HAIR = "#6B3F28";

const dadBody = `${oval(392, 441, 52, 7, v("neard"), ' opacity=".6"')}
  ${path("M362 312H422L426 432H400L393 350L386 432H360Z", "#4C629C")}
  ${path("M422 312L426 432H408L404 312Z", "#3B4D80")}
  ${path("M358 431H386V441H350Q348 433 358 431ZM400 431H428Q438 433 436 441H400Z", "#4A2F22")}
  ${path("M352 236Q354 217 376 214H408Q430 217 432 236L424 318H360Z", "#E98A2E")}
  ${path("M408 214Q430 217 432 236L424 318H402Z", "#CC6F1D")}
  ${path("M377 214L392 236L407 214Z", "#FFF3DA")}
  <rect x="360" y="311" width="64" height="11" rx="3" fill="#6E4526"/><rect x="386" y="311" width="12" height="11" rx="2" fill="#F2B632"/>
  <circle cx="392" cy="254" r="3" fill="#FFF3DA"/><circle cx="392" cy="276" r="3" fill="#FFF3DA"/><circle cx="392" cy="297" r="3" fill="#FFF3DA"/>`;

const dadHead = `<rect x="382" y="198" width="20" height="22" rx="6" fill="${SKIND}"/>
  <circle cx="358" cy="184" r="8" fill="${SKIND}"/><circle cx="426" cy="184" r="8" fill="${SKIND}"/>
  ${oval(392, 180, 34, 37, SKIN)}
  ${path("M356 183C350 146 370 137 394 138C420 137 436 150 428 183L421 180C420 166 416 160 410 156C396 168 376 164 366 160C362 166 362 172 362 181Z", HAIR)}
  ${line("M370 171q8-4 14 0M401 171q8-4 14 0", HAIR, 3.5)}
  <circle cx="378" cy="181" r="4" fill="#1B2340"/><circle cx="407" cy="181" r="4" fill="#1B2340"/>
  ${path("M392 192C384 186 372 190 368 201C378 205 387 203 392 199C397 203 406 205 416 201C412 190 400 186 392 192Z", HAIR)}
  ${line("M383 207q9 6 18 0", "#8E3F32", 3.5)}
  ${oval(369, 195, 6, 4, "#E8876F", ' opacity=".55"')}${oval(416, 195, 6, 4, "#E8876F", ' opacity=".55"')}`;

/* His left hand (on our left) waves; the other comes down to the boy. */
const dadArms = `${line("M361 232L332 226", "#E98A2E", 24)}${line("M332 226L323 184", SKIN, 16)}
  <g transform="translate(321 172) rotate(-12)">${oval(0, 0, 13, 14, SKIN)}${line("M-8-8L-11-20M-2-11L-3-25M4-11L6-24M9-7L14-18", SKIN, 6)}${line("M10 5L20 0", SKIN, 7)}</g>
  ${line("M299 160q-6 11-2 23M344 152q9 7 10 18", v("petal"), 4)}
  ${line("M422 232L444 272", "#CC6F1D", 24)}${line("M444 272L464 323", SKIN, 15)}<circle cx="466" cy="328" r="11" fill="${SKIN}"/>`;

/* ---- the boy, his feet at 448 ---- */
const ladBody = `${oval(522, 449, 36, 6, v("neard"), ' opacity=".6"')}
  ${line("M510 412V440M534 412V440", SKIN, 13)}
  ${line("M510 432V440M534 432V440", "#FFF7E2", 14)}
  ${path("M500 440H517V449H495Q493 442 500 440ZM527 440H544Q551 442 549 449H527Z", "#C8372B")}
  ${path("M500 394H544L546 422H526L522 408L518 422H498Z", "#2F6FA8")}
  ${path("M499 366Q501 355 512 353H532Q543 355 545 366L544 398H500Z", "#FFD24A")}
  ${path("M499.5 366H544.5L544.3 375H499.6ZM499.8 385H544.2L544 394H500Z", "#D9452F")}`;

const ladHead = `<rect x="516" y="344" width="12" height="13" rx="4" fill="${SKIND}"/>
  <circle cx="496" cy="328" r="6" fill="${SKIND}"/><circle cx="548" cy="328" r="6" fill="${SKIND}"/>
  <circle cx="522" cy="324" r="27" fill="${SKIN}"/>
  ${path("M495 322C494 310 500 303 508 303H538C546 305 550 313 549 322C544 318 541 314 540 310C528 316 512 312 505 309C503 315 500 319 495 322Z", "#A8622E")}
  ${path("M495 310C494 288 508 282 522 282S550 288 549 310Z", "#2E78C8")}
  ${path("M522 282C536 282 550 288 549 310H534C536 298 532 288 522 282Z", "#22609F")}
  ${path("M494 305H550Q566 306 567 314Q548 318 522 311H494Z", "#22609F")}<circle cx="522" cy="282" r="4.5" fill="#FFD24A"/>
  <circle cx="512" cy="327" r="3.8" fill="#1B2340"/><circle cx="534" cy="327" r="3.8" fill="#1B2340"/>
  ${line("M512 337q10 10 21 0", "#8E3F32", 3.5)}
  ${oval(503, 336, 5.5, 3.8, "#E8876F", ' opacity=".6"')}${oval(542, 336, 5.5, 3.8, "#E8876F", ' opacity=".6"')}`;

const ladArms = `${line("M503 368L488 354", "#FFD24A", 16)}${line("M488 354L469 334", SKIN, 11)}<circle cx="468" cy="333" r="8" fill="${SKIN}"/>
  ${line("M541 368L556 381", "#FFD24A", 16)}${line("M556 381L564 394", SKIN, 11)}
  <circle cx="570" cy="390" r="18" fill="#3FA66A"/>${path("M553 385Q570 396 587 385L588 394Q570 406 553 395Z", "#FFF7E2")}<circle cx="564" cy="380" r="4" fill="#A6E0B4"/>
  <circle cx="564" cy="398" r="8" fill="${SKIN}"/>`;

/* ---- the flag ---- */
const CLOTH = "M752 162C790 170 840 190 892 209C840 228 790 248 752 256Z";

const pole = `${oval(749, 450, 24, 7, v("neard"))}
  <rect x="743" y="152" width="12" height="298" rx="5" fill="#B98552"/><rect x="749" y="152" width="6" height="298" rx="3" fill="#8F6038"/>
  ${tuft(738, 456)}${tuft(761, 458)}`;
const flagCloth = `${path(CLOTH, "#F28C28")}
  ${path("M752 209H892C840 230 790 246 752 254Z", "#D97418")}
  ${line("M762 170C790 176 818 186 846 196", "#FFB45E", 5)}`;
const band = `${path("M770 168L800 176V242L770 250Z", "#2F8F83")}${path("M770 209H800V242L770 250Z", "#237268")}`;
const top = `${path("M748 152C722 140 708 172 682 162C672 158 664 160 656 166L668 172L660 184C674 178 684 180 692 184C716 192 726 160 748 166Z", "#FFD24A")}
  ${path("M748 160C726 154 714 184 692 184C716 192 726 160 748 166Z", "#E5A91F")}
  <circle cx="749" cy="146" r="13" fill="#F2B632"/><circle cx="745" cy="142" r="4.5" fill="#FFF1C9"/>`;

/* The pet: a small dog, sitting, that looks toward the basket. */
const dog = `<g class="fkp-pet" transform="translate(704 448)">${oval(2, 1, 30, 6, v("neard"), ' opacity=".6"')}<g class="fkp-hop">
  ${line("M20-10Q38-14 34-32", "#D99A55", 8)}
  ${path("M-14 0C-18-22-10-38 4-38C22-36 28-16 24 0Z", "#D99A55")}
  ${path("M10-36C24-28 28-14 24 0H10C16-12 16-24 10-36Z", "#BD7F3E")}
  ${line("M-11-14V-3M2-14V-3", "#F3D3A6", 9)}
  <circle cx="-6" cy="-46" r="20" fill="#D99A55"/>
  ${oval(-15, -39, 13, 10, "#F8E3C2")}${oval(-25, -43, 5, 4, "#4A2F22")}
  ${line("M-21-34q6 4 12 0", "#4A2F22", 2.4)}
  <circle cx="-11" cy="-52" r="3.6" fill="#1B2340"/><circle cx="3" cy="-52" r="3.6" fill="#1B2340"/>
  <rect class="fkp-lid" x="-16" y="-57" width="10" height="9" rx="4" fill="#D99A55"/><rect class="fkp-lid" x="-2" y="-57" width="10" height="9" rx="4" fill="#D99A55"/>
  ${path("M5-63C20-66 24-46 17-36C9-40 5-50 5-63Z", "#8A5530")}${path("M-17-63C-28-62-31-50-27-44C-20-48-16-54-14-61Z", "#8A5530")}</g></g>`;

export default function picnic() {
  const tufts = [70, 190, 312, 862, 955, 1060, 1140].map((x, i) => tuft(x, 466 + (i % 3) * 11)).join("");
  return { says: "A picnic on a hill.", body: `${sky(1200, 500, { sun: [612, 92] })}
    ${hill()}
    ${flower(0, 262, 430, true)}${flower(1, 868, 424, true)}${flower(2, 960, 410, true)}${flower(3, 150, 418, true)}${tufts}
    ${cloth()}${food()}
    ${shade()}
    <g transform="translate(8 0)">${part(1, dadBody)}${part(2, dadHead)}${part(3, dadArms)}</g>
    <g transform="translate(8 0)">${part(4, ladBody)}${part(5, ladHead)}${part(6, ladArms)}</g>
    ${part(7, pole)}${part(8, flagCloth)}${part(9, band)}${part(10, top)}
    ${dog}${finish()}
    ${sparks([[330, 280], [430, 130], [500, 240], [560, 180], [640, 270], [700, 120], [830, 320], [870, 130], [600, 330], [330, 390]])}` };
}
