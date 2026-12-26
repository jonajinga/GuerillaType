/* The wood, toward evening: a clearing with far hills, tall trunks at the
   sides, light falling between them, ferns, toadstools, and a mossy floor. A
   broad empty leaf waits at the right, and a snail sits on a stone and
   stretches up at each right key.
     fox  1 its sitting body and pale chest, 2 its bushy tail, 3 its head.
     log  4 the long round log, 5 its ringed end and a branch stub,
          6 its moss and a small twig in leaf. (It had two toadstools, which a child might name in place of the log.)
     bug  7 a ladybug's red shell, 8 its spots and the line down its back,
          9 its head, feelers, eyes, and six legs. */
import { v, sky, tree, pine, tent, shade, finish, sparks } from "../places.js";

const FOX = "#E47B2C", FOXD = "#B9551D", PALE = "#FFF1DC", SOCK = "#5A3126";
const BARK = "#90603A", BARKD = "#6B422A", BARKL = "#B07E4E", CUT = "#EBC68C", RING = "#B98450";
const MOSS = "#7DA63C", MOSSL = "#AACB55";
const EYE = "#1B2340", WHITE = "#FFF7E2";

const line = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const both = (d, flat, paint) => `<path class="ff" fill="${v(flat)}" d="${d}"/><path class="pf" fill="url(#fkp-${paint})" d="${d}"/>`;
const dots = (list) => list.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"/>`).join("");
const part = (n, inner) => `<g class="fkw" data-n="${n}">${inner}</g>`;

/* One frond of a fern, from its foot at 0 over to (dx, dy). */
function frond(dx, dy, c) {
  const cx = dx * .2, cy = dy * 1.35;
  const leaves = [.24, .4, .56, .72, .86].map((t) => {
    const x = 2 * t * (1 - t) * cx + t * t * dx, y = 2 * t * (1 - t) * cy + t * t * dy;
    const a = Math.atan2(2 * (1 - t) * cy + 2 * t * (dy - cy), 2 * (1 - t) * cx + 2 * t * (dx - cx)) * 180 / Math.PI;
    const l = 10 * (1.25 - t * .7);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><ellipse rx="${(l * .42).toFixed(1)}" ry="${l.toFixed(1)}" cy="${(-l * .8).toFixed(1)}" transform="rotate(28)"/><ellipse rx="${(l * .42).toFixed(1)}" ry="${l.toFixed(1)}" cy="${(l * .8).toFixed(1)}" transform="rotate(-28)"/></g>`;
  }).join("");
  return `<g fill="${c}">${line(`M0 0Q${cx} ${cy} ${dx} ${dy}`, c, 3)}${leaves}</g>`;
}
const fern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${frond(-52, -30, v("leafd"))}${frond(50, -34, v("leafd"))}${frond(-24, -58, v("leaf"))}${frond(28, -52, v("leaf"))}${frond(2, -40, v("leafl"))}</g>`;

/* A trunk deep in the wood. */
const bole = (x, w, o, foot = 330) => `<path fill="${v("trunkd")}" opacity="${o}" d="M${x - w * .9} ${foot}Q${x - w / 2} ${foot - 20} ${x - w * .4} 0H${x + w * .4}Q${x + w / 2} ${foot - 20} ${x + w} ${foot}Z"/>`;

/* A little toadstool of the floor, muted beside the three things. */
const toad = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${v("paper")}" d="M-6 0Q-3-10-4-18H4Q3-10 6 0Z"/><path fill="${v("redd")}" d="M-18-15C-16-36 16-36 18-15Q0-9-18-15Z"/><path fill="${v("red")}" d="M-17-17C-15-34 9-36 14-22Q-2-14-17-17Z"/><circle cx="-7" cy="-25" r="3" fill="${v("petal")}"/><circle cx="6" cy="-28" r="2.4" fill="${v("petal")}"/></g>`;

/* The broad leaf the ladybug comes to. */
function leaf() {
  const d = "M702 420C686 342 718 278 790 262C846 250 896 262 920 244C924 310 920 388 856 424C808 450 746 446 702 420Z";
  return `<g transform="translate(792 350) scale(.93) translate(-808 -350)"><ellipse cx="808" cy="462" rx="80" ry="11" fill="${v("neard")}" opacity=".7"/>
    ${line("M806 466Q790 450 752 424", v("stem"), 11)}
    <path fill="${v("leafd")}" d="${d}" transform="translate(3 9)"/>
    <path fill="${v("leaf")}" d="${d}"/>
    <path fill="${v("leafl")}" d="M702 420C686 342 718 278 790 262C846 250 896 262 920 244C868 292 788 368 702 420Z" opacity=".75"/>
    ${line("M706 418Q800 372 906 258M746 396Q726 364 724 330M794 364Q768 328 772 290M842 324Q828 298 832 272M762 387Q806 398 848 396M812 351Q852 360 892 346", v("stem"), 3.5, ' opacity=".8"')}</g>`;
}

/* ---- fox ---- */
const foxTail = `
  <path fill="${FOX}" d="M392 424C342 440 304 414 306 368C308 332 326 306 350 290C350 314 362 326 372 340C386 362 378 384 404 396Z"/>
  <path fill="${FOXD}" d="M404 396L392 424C342 440 304 414 306 372C318 408 356 422 404 396Z"/>
  <path fill="${PALE}" d="M350 290C326 306 310 330 307 360L320 350L325 363L338 349L346 360L355 341L364 346C358 330 350 316 350 290Z"/>`;
const foxBody = `
  <ellipse cx="416" cy="430" rx="68" ry="9" fill="${v("neard")}" opacity=".75"/>
  <path fill="${FOX}" d="M386 300C380 328 356 356 356 392C356 418 372 430 394 430H450C468 430 478 416 476 394C474 356 456 328 450 300Z"/>
  <path fill="${FOXD}" d="M450 300C456 328 474 356 476 394C478 416 468 430 450 430H434C456 396 452 346 434 304Z"/>
  <path fill="${PALE}" d="M394 308C386 344 396 376 418 394C440 376 450 344 442 308Z"/>
  <ellipse cx="377" cy="406" rx="26" ry="24" fill="${FOX}"/>${line("M366 388Q396 388 398 422", FOXD, 4)}
  <ellipse cx="373" cy="427" rx="17" ry="7" fill="${SOCK}"/>
  <path fill="${SOCK}" d="M396 382H412V424Q416 432 406 432H392Q390 424 398 420ZM424 382H440L438 420Q448 424 444 432H430Q420 432 424 424Z"/>`;
const foxHead = `
  <path fill="${FOX}" d="M370 266L362 204Q364 198 370 201L412 236ZM466 266L474 204Q472 198 466 201L424 236Z"/>
  <path fill="${SOCK}" d="M376 248L371 215L398 237ZM460 248L465 215L438 237Z"/>
  <path fill="${FOX}" d="M418 226C448 226 472 246 476 276L492 296L466 302C454 320 436 332 418 334C400 332 382 320 370 302L344 296L360 276C364 246 388 226 418 226Z"/>
  <path fill="${FOXD}" d="M418 226C448 226 472 246 476 276L492 296L466 302C466 270 448 238 418 226Z"/>
  <path fill="${PALE}" d="M344 296L364 280Q392 280 410 298L418 296L426 298Q444 280 472 280L492 296L466 302C454 320 436 332 418 334C400 332 382 320 370 302Z"/>
  <circle cx="394" cy="271" r="8.5" fill="${EYE}"/><circle cx="442" cy="271" r="8.5" fill="${EYE}"/><circle cx="391" cy="268" r="3" fill="${WHITE}"/><circle cx="439" cy="268" r="3" fill="${WHITE}"/>
  <path fill="${EYE}" d="M406 300Q418 294 430 300Q428 310 418 313Q408 310 406 300Z"/>
  ${line("M418 313v5M408 319q5 5 10-1q5 6 10 1", EYE, 2.4)}`;

/* ---- log ---- */
const LOG = "M526 358H656C680 358 690 376 690 395C690 416 678 434 656 434H526C506 434 496 416 496 396C496 374 508 358 526 358Z";
const logBody = `
  <ellipse cx="594" cy="434" rx="108" ry="11" fill="${v("neard")}" opacity=".75"/>
  <path fill="${BARK}" d="${LOG}"/>
  <path fill="${BARKD}" d="M498 408C502 424 512 434 526 434H656C676 434 686 422 689 406Q660 418 620 414H540Q512 416 498 408Z"/>
  <path fill="${BARKL}" d="M504 374C510 362 518 358 526 358H656Q668 358 676 366Q640 374 600 370Q550 368 504 374Z"/>
  ${line("M516 386q22-5 44 0M580 397q24 5 50-1M532 410q16 3 34 0M602 380h30M506 398h12", BARKD, 4.5)}
  ${line("M520 392h22M590 405h22", BARKL, 3)}`;
const logEnd = `
  <path fill="${BARKD}" d="M540 364L530 326Q542 317 556 323L566 364Z"/>
  <ellipse cx="543" cy="325" rx="14" ry="7" transform="rotate(-12 543 325)" fill="${CUT}"/><ellipse cx="543" cy="325" rx="7" ry="3" transform="rotate(-12 543 325)" fill="none" stroke="${RING}" stroke-width="2"/>
  <ellipse cx="660" cy="396" rx="31" ry="39" fill="${BARKD}"/>
  <ellipse cx="660" cy="395" rx="25" ry="33" fill="${CUT}"/>
  <g fill="none" stroke="${RING}" stroke-width="3.2"><ellipse cx="660" cy="395" rx="17" ry="24"/><ellipse cx="661" cy="396" rx="9" ry="14"/></g>
  <ellipse cx="662" cy="397" rx="3" ry="5" fill="${RING}"/>`;
const cap = (x, y, s, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">
  <path fill="${PALE}" d="M-9 4Q-5-12-7-26H7Q5-12 9 4Z"/><path fill="#E3CBA4" d="M2-26H7Q5-12 9 4H2Z"/>
  <path fill="#C23C2A" d="M-30-22C-28-60 28-60 30-22Q0-12-30-22Z"/><path fill="#E45538" d="M-29-25C-27-56 14-62 24-36Q0-22-29-25Z"/>
  <circle cx="-13" cy="-38" r="5.5" fill="${WHITE}"/><circle cx="6" cy="-45" r="4" fill="${WHITE}"/><circle cx="13" cy="-28" r="4.5" fill="${WHITE}"/></g>`;
const logMoss = `
  <path fill="${MOSS}" d="M502 374C504 360 516 352 530 354Q542 346 556 354Q574 346 590 356Q608 350 620 358Q640 352 652 360Q658 368 648 368Q640 380 632 370Q614 372 604 368Q598 384 588 370Q566 372 552 368Q546 386 536 372Q518 370 514 382Q506 390 502 374Z"/>
  <path fill="${MOSSL}" d="M510 364Q516 354 530 357Q542 349 554 358Q540 362 528 362ZM562 357Q576 350 588 360Q574 360 562 357Z"/>
  <path d="M606 366q2-20 16-30" fill="none" stroke="${v("trunkd")}" stroke-width="5" stroke-linecap="round"/><path fill="${v("leafl")}" d="M622 336q14-10 26-2q-10 12-26 2z"/><path fill="${v("leaf")}" d="M612 350q-14-6-22 4q12 8 22-4z"/>`;

/* ---- bug: a ladybug seen from above, its head up and leaning left ---- */
const lift = (inner) => `<g transform="translate(-8 -6)">${inner}</g>`;
const onLeaf = (inner) => `<g transform="translate(792 350) rotate(-14)">${inner}</g>`;
const bugShell = `
  <ellipse cx="7" cy="10" rx="66" ry="68" fill="${v("pined")}" opacity=".55"/>
  <ellipse rx="66" ry="68" fill="#B92D22"/>
  <ellipse cx="-4" cy="-4" rx="60" ry="62" fill="#E5402F"/>
  <ellipse cx="-34" cy="-30" rx="9" ry="17" transform="rotate(42 -34 -30)" fill="#FF9B86"/>`;
const spot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${EYE}"/>`;
const bugSpots = `
  ${line("M0-64V66", EYE, 5)}
  ${spot(-31, -15, 13)}${spot(31, -15, 13)}${spot(-40, 22, 11)}${spot(40, 22, 11)}${spot(-18, 44, 12)}${spot(18, 44, 12)}`;
const legs = [[-1, 1], [1, 1]].map(([s]) => line(`M${s * 52} -30L${s * 74} -40L${s * 82} -56M${s * 60} 6L${s * 84} 6L${s * 94} -4M${s * 50} 38L${s * 70} 48L${s * 76} 66`, EYE, 9)).join("");
const bugHead = `
  ${line("M-14-92Q-20-118-40-122M14-92Q20-118 40-122", EYE, 5)}
  <circle cx="-41" cy="-122" r="7" fill="${EYE}"/><circle cx="41" cy="-122" r="7" fill="${EYE}"/>
  <path fill="${EYE}" d="M-36-55C-46-112 46-112 36-55Q0-70-36-55Z"/>
  <circle cx="-15" cy="-79" r="10.5" fill="${WHITE}"/><circle cx="15" cy="-79" r="10.5" fill="${WHITE}"/><circle cx="-13.5" cy="-78" r="5.5" fill="${EYE}"/><circle cx="16.5" cy="-78" r="5.5" fill="${EYE}"/><circle cx="-15.5" cy="-80.5" r="2" fill="${WHITE}"/><circle cx="14.5" cy="-80.5" r="2" fill="${WHITE}"/>`;

/* The pet: a small snail on its stone. */
function snail(x, y) {
  const skin = "#E8C27A", shad = "#C89A55";
  const eye = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7" fill="${WHITE}"/><circle cx="${cx + 1}" cy="${cy}" r="3.6" fill="${EYE}"/><g class="fkp-lid"><circle cx="${cx}" cy="${cy}" r="7.5" fill="${skin}"/>${line(`M${cx - 4} ${cy}q4 4 8 0`, EYE, 2)}</g>`;
  return `<g class="fkp-pet" transform="translate(${x} ${y})"><g transform="scale(.9)">
    <ellipse cy="10" rx="44" ry="8" fill="${v("neard")}" opacity=".7"/><path fill="${v("stoned")}" d="M-40 11Q-38-7 0-7T40 11Q20 14 0 13T-40 11Z"/><path fill="${v("stone")}" d="M-37 6Q-28-7 0-7T35 4Q8 8-37 6Z"/>
    <g class="fkp-hop">
      <path fill="${skin}" d="M-34-2Q-36-10-22-11H10Q12-32 26-31Q36-29 32-14Q30-2 16-2Z"/><path fill="${shad}" d="M-34-2Q-10-8 32-12Q30-2 16-2Z"/>
      ${line("M20-28L16-43M28-28L34-42", skin, 4.5)}
      <circle cx="-10" cy="-25" r="20" fill="#9C5A78"/><circle cx="-12" cy="-27" r="17" fill="#BD7794"/>
      ${line("M-10-24c5-2 5-10-2-10c-9 0-11 14-1 17c11 3 18-10 12-18", "#F0BFCF", 3.2)}
      ${eye(15, -46)}${eye(35, -45)}
      ${line("M22-17q4 4 8 0", EYE, 2)}
    </g></g></g>`;
}

export default function wood() {
  const floor = "M0 398Q180 382 360 402T700 396Q900 384 1200 400V500H0Z";
  const beams = [[470, 30, 330, 80], [640, 46, 540, 110], [800, 30, 760, 90]].map(([x, w, to, wide]) => `<path class="pf" fill="${v("sun")}" opacity=".13" d="M${x} 0h${w}L${to + wide} 440H${to}Z"/>`).join("");
  const moss = [[330, 452, 40, 8], [470, 446, 52, 9], [620, 450, 70, 11], [790, 480, 56, 8], [900, 430, 36, 7], [560, 482, 40, 6], [130, 448, 60, 9], [1080, 440, 60, 9]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${v("nearl")}" opacity=".8"/>`).join("");
  const tufts = [60, 180, 318, 458, 640, 884, 1020, 1140].map((x, i) => `<path fill="${v("neard")}" d="M${x} ${474 + (i % 3) * 5}l-7-18l6 10l2-20l4 20l6-12l-5 20z"/>`).join("");
  return { says: "A clearing in a wood at evening.", body: `${sky(1200, 500, { sun: [690, 168] })}
    <path fill="${v("mtnd")}" d="M0 286Q120 190 250 250Q360 196 470 262Q580 216 700 268Q830 186 960 252Q1080 200 1200 236V500H0Z"/>
    <rect class="pf" y="150" width="1200" height="190" fill="url(#fkp-haze)"/>
    <path fill="${v("far")}" d="M0 320Q200 262 400 306T800 298T1200 292V500H0Z"/>
    ${pine(452, 302, .9)}${pine(478, 308, .62)}${pine(722, 302, .7)}${pine(750, 298, 1.05)}${pine(778, 306, .7)}${pine(540, 304, .55)}
    <g class="fkp-far">${tent(644, 286, .66)}</g>
    ${bole(56, 30, .7)}${bole(140, 18, .5)}${bole(346, 24, .7, 350)}${bole(512, 12, .35, 320)}${bole(704, 10, .3, 318)}${bole(856, 22, .65, 350)}${bole(1066, 18, .5)}${bole(1148, 30, .7)}
    ${dots([[20, 4, 80, "leafd"], [120, -10, 74, "leafd"], [346, -18, 62, "leafd"], [396, -28, 52, "leaf"], [312, 10, 34, "leaf"], [512, -40, 56, "leaf"], [650, -46, 54, "leafd"], [850, -20, 64, "leafd"], [800, -30, 50, "leaf"], [906, -4, 46, "leaf"], [1090, -12, 74, "leafd"], [1190, 10, 84, "leafd"], [380, 8, 20, "leafl"], [822, 14, 18, "leafl"]])}
    ${beams}
    <path fill="${v("mid")}" d="M0 362Q210 316 430 350T820 342T1200 348V500H0Z"/>
    ${fern(326, 372, .8)}${fern(500, 362, .62)}${fern(690, 360, .7)}${fern(888, 368, .85)}
    ${both(floor, "near", "ground")}
    ${moss}
    ${tree(214)}${tree(986, 0, 1, true)}
    ${fern(150, 446, 1.4)}${fern(262, 470, .95)}${fern(940, 470, 1)}${fern(1052, 444, 1.45)}${fern(902, 428, .7)}
    ${toad(262, 462, 1.1)}${toad(288, 470, .7)}${toad(926, 466, .9)}${toad(96, 470, 1.2)}
    ${tufts}
    ${leaf()}
    ${snail(490, 473)}
    <g class="pf fkp-warms">${[[410, 430], [594, 432], [808, 450]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="120" ry="30" fill="url(#fkp-glow)"/>`).join("")}</g>
    ${shade()}
    ${part(2, foxTail)}${part(1, foxBody)}${part(3, foxHead)}
    ${lift(`${part(4, logBody)}${part(5, logEnd)}${part(6, logMoss)}`)}
    ${part(9, onLeaf(legs))}${part(7, onLeaf(bugShell))}${part(8, onLeaf(bugSpots))}${part(9, onLeaf(bugHead))}
    ${finish()}
    ${sparks([[340, 250], [480, 230], [530, 320], [610, 240], [690, 330], [740, 220], [860, 250], [310, 340], [650, 180], [890, 330]])}` };
}
