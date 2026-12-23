/* The Owl and the Pussy-Cat: the picture (plans/stories-and-courses.md, P4). The words are Edward
   Lear's, as "Nonsense Songs, Stories, Botany, and Alphabets" (1871) prints them, but for the accent
   on "dined", which a plain keyboard does not type.

   One drawing, first at sea and then on land, whose root carries the state (art/stories/README.md):

     data-at      quay, sea, land, wed, dine, dance   where the Owl and the Cat are
     data-sky     day, night, dawn, dusk, moon
     data-owl     out, sit, up, sing, oh, coin, ring, glad, hand
     data-cat     out, sit, shy, speak, clap, glad, hand
     data-go      0 to 4       how far the boat has come
     data-goods   0 to 3       the honey, the money, the note about it
     data-song    0 to 4       the notes over the guitar
     data-wish    0, 1         a ring thought of, and not to be had
     data-land    0 to 2       the shore, then its wood
     data-pig     out, in, turn, nod, by, far, glad
     data-ring    nose, held, worn
     data-hen     hill, wed, glad      the Turkey
     data-meal    0 to 3       the mince, the quince, the spoon
     data-step    0 to 4       the dance

   Flat shapes, no outlines, two tones for each thing. Night is laid over the sky, the sea and the
   land alone, so that the Owl and the Cat keep their colors under the moon. */
import { apart } from "./apart.mjs";

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--o-${n})`;
const LIGHT = { sky: "#8CCBD9", sky2: "#B4DEDD", sky3: "#DDEFDC", warm: "#F8B878", rose: "#F6C3B4", rose2: "#FBDCC0", plum: "#9A83AE", plum2: "#DE978F", night: "#1C2850", sun: "#FFF1C4", moon: "#FFF3CF", moond: "#EBD59C", cloud: "#F8FBF3", sea: "#4FA3A5", sea2: "#2F8089", sea3: "#1F636F", seal: "#7CC0BC", foam: "#E4F3EA", sand: "#F0CF92", sandd: "#DDB06D", hill: "#8FBF6A", hilld: "#6FA557", leaf: "#4B8A4F", leafl: "#7DB356", trunk: "#B07A48", trunkd: "#8A5A32",
  pea: "#A8C648", pead: "#7E9E2E", peak: "#5F7A22", owl: "#A8744A", owld: "#7F5433", owll: "#C6946A", cream: "#FFF1D6", creamd: "#E6CFA4", navy: "#26304E", white: "#FFFDF6", catd: "#D9D0C4", catg: "#B9AFA6", pink: "#F0A79B", pinkd: "#DB8579", pinkl: "#F8C6BB", gold: "#F2B632", goldd: "#C98A1E", red: "#D2402E", redd: "#A53022", blue: "#4A7FB8", blued: "#335E90", brown: "#8A4F33", brownd: "#69381F", teal: "#5FA7A3", note: "#CFE3C4", noted: "#7FA887" };
const DARK = { sky: "#33507F", sky2: "#44658F", sky3: "#5A7C9B", warm: "#B87657", rose: "#8C6B8C", rose2: "#B58A88", plum: "#54497F", plum2: "#8C5A78", night: "#101935", sun: "#F6E3AE", moon: "#F8E9BE", moond: "#D9BF82", cloud: "#7E93B4", sea: "#2F7583", sea2: "#1F5867", sea3: "#154150", seal: "#4F939C", foam: "#9CC9C9", sand: "#A78D74", sandd: "#8B7160", hill: "#57895A", hilld: "#43714E", leaf: "#356A46", leafl: "#5F9450", trunk: "#8F6440", trunkd: "#6D472C",
  pea: "#93B03E", pead: "#6D8A29", peak: "#50681E", owl: "#98683F", owld: "#70492C", owll: "#B5845B", cream: "#F2E2C2", creamd: "#D3BB8E", navy: "#18203C", white: "#F5EFE2", catd: "#CBC1B4", catg: "#A69C94", pink: "#E0968B", pinkd: "#C5756A", pinkl: "#EBB5AA", gold: "#E8AC34", goldd: "#B97E1D", red: "#C53A2A", redd: "#96291D", blue: "#4376AC", blued: "#2D5583", brown: "#7C462D", brownd: "#5B301B", teal: "#4F9592", note: "#BDD3B3", noted: "#6E977A" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--o-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const e = (c, x, y, a, b, t = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v(c)}"${t}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
/* A joint: the outer group puts it in its place, the inner turns about nought. */
const joint = (x, y, cls, s) => g(`translate(${x} ${y})`, k(cls, s));
const heart = (c, x, y, s) => p(c, `M${x} ${y}c${-6 * s} ${-10 * s} ${-22 * s} ${-4 * s} ${-15 * s} ${9 * s}c${3 * s} ${6 * s} ${10 * s} ${10 * s} ${15 * s} ${15 * s}c${5 * s} ${-5 * s} ${12 * s} ${-9 * s} ${15 * s} ${-15 * s}c${7 * s} ${-13 * s} ${-9 * s} ${-19 * s} ${-15 * s} ${-9 * s}z`);

/* ---------- The sky and the sea ---------- */
const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const STARS = [[60, 70, 9], [150, 160, 6], [236, 52, 7], [330, 120, 10], [398, 44, 6], [452, 168, 6], [520, 74, 8], [748, 62, 9], [806, 134, 6], [872, 50, 7], [926, 108, 10], [1010, 56, 6], [1084, 120, 8], [1170, 60, 9], [1222, 150, 6], [-80, 110, 8], [-190, 60, 7], [1330, 90, 8], [1450, 50, 7], [280, 210, 5], [96, 236, 5], [560, 150, 5], [700, 190, 5]];
const wave = (y, a, h, off) => { let d = `M${-1500 + off} ${y}`; for (let x = 0; x < 4300; x += a * 2) d += `q${a} ${-h} ${a * 2} 0`; return `${d}V1700H-1500Z`; };
const SKY = `${p("sky", "M-1200-900H2600V500H-1200Z")}${p("sky2", "M-1200 210Q-300 170 300 196T1300 184T2600 206V500H-1200Z")}${p("sky3", "M-1200 306Q-200 276 500 298T1700 288T2600 304V500H-1200Z")}
<g class="o-dawn">${p("rose", "M-1200-900H2600V500H-1200Z")}${p("rose2", "M-1200 210Q-300 170 300 196T1300 184T2600 206V500H-1200Z")}${p("cream", "M-1200 306Q-200 276 500 298T1700 288T2600 304V500H-1200Z")}</g><g class="o-dusk">${p("plum", "M-1200-900H2600V500H-1200Z")}${p("plum2", "M-1200 170Q-300 130 300 156T1300 144T2600 166V500H-1200Z")}${p("warm", "M-1200 276Q-200 246 500 268T1700 258T2600 274V500H-1200Z")}</g>
<g class="o-sun">${o("sun", 800, 130, 64, ' opacity=".35"')}${o("sun", 800, 130, 46)}</g>
<g class="o-clouds">${[[250, 130, 1], [1060, 206, .8], [-240, 190, 1.1], [660, 92, .62], [1560, 120, 1]].map(([x, y, s]) => p("cloud", `M${x} ${y}c${-26 * s} 0 ${-28 * s} ${-34 * s} ${2 * s} ${-34 * s}c${4 * s} ${-34 * s} ${56 * s} ${-42 * s} ${72 * s} ${-12 * s}c${26 * s} ${-14 * s} ${52 * s} ${4 * s} ${46 * s} ${26 * s}c${20 * s} ${4 * s} ${16 * s} ${20 * s} 0 ${20 * s}z`, ' opacity=".85"')).join("")}</g>`;
const FAR = `${p("sea", "M-1200 384H2600V1700H-1200Z")}<g class="o-isle">${p("hilld", "M1130 386q40-52 96-46q40-40 92 4q46 4 62 42zM-300 386q60-40 120-26q50 0 70 26z", ' opacity=".55"')}</g>${l("seal", 5, "M-60 418h90M210 430h60M360 408h74M812 412h66M960 432h96M1160 414h60M80 452h50M700 444h60M480 440h44M1290 440h90M-240 440h90")}`;
const NIGHT = `<g class="o-night">${p("night", "M-1200-900H2600V384H-1200Z", ' opacity=".86"')}${p("night", "M-1200 384H2600V1700H-1200Z", ' opacity=".46"')}</g>
<g class="o-stars"><path fill="${v("moon")}" d="${STARS.map(([x, y, r]) => spark(x, y, r)).join("")}"/></g>
<g class="o-moon">${o("moon", 0, 0, 72, ' opacity=".14"')}${o("moon", 0, 0, 52)}${o("moond", -16, -12, 9, ' opacity=".7"')}${o("moond", 18, 12, 12, ' opacity=".7"')}${o("moond", 8, -26, 6, ' opacity=".7"')}${o("moond", -20, 22, 5, ' opacity=".7"')}</g>
<g class="o-path">${l("moon", 8, "M560 398h140M582 416h100M556 434h148M590 452h84", ' opacity=".75"')}</g>`;
const FRONT = `<g class="o-front"><g class="o-w1">${p("sea2", wave(520, 74, 24, 0))}${p("night", wave(520, 74, 24, 0), ' class="o-tint"')}${l("foam", 6, "M150 512q28-12 56 0M446 512q26-12 54 0M890 512q28-12 56 0M1190 514q26-12 52 0M-160 512q26-12 52 0", ' opacity=".8"')}</g><g class="o-w2">${p("sea3", wave(566, 96, 26, 40))}${p("night", wave(566, 96, 26, 40), ' class="o-tint"')}${l("seal", 6, "M300 588q30-12 60 0M700 596q30-12 58 0M1040 586q30-12 60 0M20 598q30-12 56 0", ' opacity=".6"')}</g></g>`;

/* ---------- The land where the Bong-tree grows ---------- */
/* Nobody knows what a Bong-tree is, so this one bears gongs. */
const bong = (x, y, s, i) => g(`translate(${x} ${y}) scale(${s})`, `<g class="o-tree o-t${i}">${p("trunk", "M-13 6C-4-80-24-150-6-250H8C-2-150 18-80 13 6Z")}${p("trunkd", "M2 6C8-80-10-150 4-250H8C-2-150 18-80 13 6Z")}${p("leaf", "M-104-226C-96-292-50-322 0-322C50-322 96-292 104-226C76-244 58-240 42-224C22-242-20-242-40-224C-58-240-78-244-104-226Z")}${p("leafl", "M-78-280C-68-334-36-362 0-362C36-362 68-334 78-280C56-294 42-292 28-278C10-292-10-292-28-278C-42-292-56-294-78-280Z")}${p("leaf", "M20-360C46-352 68-328 78-280C56-294 42-292 28-278C40-310 38-340 20-360Z")}${o("leafl", 0, -370, 14)}
${[[-72, 0], [0, 6], [72, 0]].map(([a, b]) => `${l("trunkd", 3, `M${a}-236v${26 + b}`)}${o("goldd", a, -192 + b, 19)}${o("gold", a - 2, -194 + b, 16)}${o("goldd", a - 2, -194 + b, 6)}`).join("")}</g>`);
const LAND = `<g class="o-land">${p("hilld", "M560 520C690 470 790 300 930 292C1080 284 1190 420 1400 430H2700V900H560Z")}${p("hill", "M640 520C740 480 806 330 916 312C1010 300 1060 372 1120 420C1220 470 1400 460 2700 470V900H640Z")}${l("leafl", 5, "M850 372l5-13l6 13M916 352l5-13l6 13M880 420l5-13l6 13M980 392l5-13l6 13M800 440l5-13l6 13")}
${bong(1172, 520, .92, 1)}${bong(1010, 506, .78, 2)}${bong(772, 512, .64, 3)}${bong(1340, 530, 1.05, 1)}
${p("sand", "M-1300 520C-700 470-200 520 180 500C520 480 800 474 1260 486C1700 490 2100 470 2700 480V1700H-1300Z")}${p("sandd", "M-1300 606C-500 580 100 616 520 600C900 588 1500 610 2700 590V1700H-1300Z", ' opacity=".6"')}${l("sandd", 5, "M250 548h40M420 530h26M760 540h34M1080 552h44M640 566h22M940 520h26")}
${g("translate(246 584)", `${p("pinkl", "M-20 8C-24-14-8-24 0-24S24-14 20 8Q0 16-20 8Z")}${l("pinkd", 3, "M0-20V8M-8-18L-13 8M8-18L13 8")}`)}${g("translate(1128 584)", p("warm", spark(0, 0, 22)) + o("warm", 0, 0, 10))}${l("foam", 8, "M-600 494C-300 490 0 508 190 492T520 478", ' opacity=".9"')}</g>`;

/* ---------- The boat, drawn in two, since they sit in it ---------- */
const BACK = `${p("peak", "M362 420Q630 372 898 408Q640 512 362 420Z")}${l("trunk", 9, "M396 436V236")}${p("red", "M392 238C368 230 354 254 322 242L334 262L320 282C352 292 370 270 392 278Z")}${p("redd", "M352 248C342 248 332 246 322 242L334 262L320 282C332 286 342 286 352 284Z")}`;
const HULL = `${p("pea", "M356 414Q630 516 904 402C892 520 786 580 630 580C478 580 372 530 356 414Z")}${p("pead", "M366 452C424 520 520 548 640 548C760 548 850 506 892 446C868 536 768 580 630 580C486 580 386 538 366 452Z")}${l("cream", 13, "M356 414Q630 516 904 402")}${[[430, 470], [520, 494], [630, 502], [740, 490], [832, 462]].map(([x, y]) => o("cream", x, y, 5)).join("")}`;
const JAR = `${p("gold", "M-28-4V-46Q-28-58-16-58H16Q28-58 28-46V-4Z")}${p("goldd", "M12-58H16Q28-58 28-46V-4H12Q20-30 12-58Z")}${p("cream", "M-24-70H24V-56H-24Z")}${p("cream", "M-16-44H14V-22H-16Z")}${o("goldd", -1, -33, 6)}`;
const BAG = `${p("trunk", "M-30-4C-42-36-22-54-10-60H10C22-54 42-36 30-4Z")}${p("trunkd", "M6-60H10C22-54 42-36 30-4H12C24-30 18-50 6-60Z")}${p("trunk", "M-14-78Q0-68 14-78L9-58H-9Z")}${o("gold", -14, -76, 9)}${o("gold", 2, -82, 9)}${o("goldd", 13, -75, 8)}`;
const NOTE = `${p("note", "M-40-6L-34-46L36-50L42-10Z")}${l("noted", 3, "M-32-12L-28-40L30-43L34-15Z")}${o("noted", 1, -28, 11)}${l("note", 3, "M5-33H-1L-2-28C5-31 6-22-2-23")}`;
const GOODS = `${g("translate(604 464)", k("o-honey", JAR))}${g("translate(672 464)", k("o-money", BAG + k("o-wrap", NOTE)))}`;

/* ---------- The four of them ---------- */
const eyes = (x, y, r) => `<g class="o-eye">${o("navy", -x, y, r)}${o("navy", x, y, r)}${o("white", -x + r * .35, y - r * .35, r * .32)}${o("white", x + r * .35, y - r * .35, r * .32)}</g>${l("navy", r1(r * .7), `M${r1(-x - r * 1.3)} ${y + 2}q${r1(r * 1.3)} ${r1(-r * 1.7)} ${r1(r * 2.6)} 0M${r1(x - r * 1.3)} ${y + 2}q${r1(r * 1.3)} ${r1(-r * 1.7)} ${r1(r * 2.6)} 0`, ' class="o-joy"')}`;
const wing = (s) => `<g transform="scale(${s} 1)">${p("owld", "M8-6C-22-2-34 40-26 78C-23 92-15 100-8 104C-4 96 0 94 3 92C5 86 9 82 11 76C17 50 18 14 8-6Z")}${p("owl", "M8-6C-14 0-24 34-19 62C-6 60 6 40 11 14Z")}</g>`;
const GUITAR = g("translate(6-88) rotate(-28)", `${l("trunkd", 12, "M0 0L-104 0")}${p("trunkd", "M-104-10H-130L-136 0L-130 10H-104Z")}${o("gold", 26, 0, 35)}${o("gold", -14, 0, 25)}${p("goldd", "M26-35A35 35 0 0 1 26 35A42 42 0 0 0 26-35Z")}${o("navy", 2, 0, 11)}${l("cream", 2, "M34-4H-120M34 4H-120")}${l("trunkd", 6, "M36-11V11")}`);
const OWL = `${p("goldd", "M-40 0Q-38-14-24-14T-8 0ZM8 0Q10-14 24-14T40 0Z")}${p("owld", "M-24-20L-14 4L0-8L14 4L24-20Z")}${p("owl", "M-68-74C-74-158-52-212 0-212C52-212 74-158 68-74C64-26 38-6 0-6C-38-6-64-26-68-74Z")}${p("owld", "M30-203C62-184 73-138 68-74C64-26 38-6 0-6C44-20 62-120 30-203Z", ' opacity=".6"')}${e("cream", 0, -66, 43, 53)}${l("creamd", 4, "M-22-92q5 7 10 0M-4-92q5 7 10 0M14-92q5 7 10 0M-14-72q5 7 10 0M5-72q5 7 10 0M-22-52q5 7 10 0M-4-52q5 7 10 0M14-52q5 7 10 0M-14-32q5 7 10 0M5-32q5 7 10 0")}
${g("translate(0-120)", k("o-head", g("translate(0 120)", `${p("owl", "M-60-166L-66-240L-16-208ZM60-166L66-240L16-208Z")}${p("owld", "M-56-204L-66-240L-34-220ZM56-204L66-240L34-220Z")}${p("owl", "M-68-150C-68-196-40-218 0-218C40-218 68-196 68-150C68-122 40-112 0-112C-40-112-68-122-68-150Z")}${p("owld", "M36-211C58-200 68-180 68-150C68-122 40-112 0-112C44-126 56-176 36-211Z", ' opacity=".6"')}${o("cream", -28, -160, 32)}${o("cream", 28, -160, 32)}${l("owll", 4, "M-52-160A24 24 0 0 1-28-184M52-160A24 24 0 0 0 28-184", ' opacity=".6"')}${g("translate(0-160)", eyes(25, 0, 11.5))}${p("goldd", "M-9-134Q0-116 9-134Z", ' class="o-beak"')}${p("gold", "M-12-146Q0-156 12-146L0-124Z")}`)))}
${p("red", "M0-108L-30-122V-92ZM0-108L30-122V-92Z")}${o("redd", 0, -107, 8)}<g class="o-guitar">${GUITAR}</g>${joint(-58, -122, "o-arml", wing(1))}${joint(58, -122, "o-armr", `${wing(-1)}<g class="o-coin">${o("goldd", 2, 108, 17)}${o("catd", 0, 107, 15)}${l("catg", 3, "M-5 101h9M-5 107h9M0 101v13")}</g>`)}`;
const paw = (x) => `${l("catd", 29, "M1 0V55")}${l("white", 24, `M0 0V54`)}${o("white", 0, 58, 14.5)}${l("catd", 2.4, `M-4 62v8M4 62v8`)}${x ? `<g class="o-band">${l("goldd", 7, "M-12 44H12")}${l("gold", 4, "M-12 43H12")}${o("moon", 0, 40, 5)}</g>` : ""}`;
const CAT = `<g class="o-tail">${l("white", 20, "M36-22C96-14 104-74 82-104C74-118 88-134 100-126")}${l("catg", 20, "M84-128C88-133 94-130 100-126")}${l("catg", 8, "M80-60l24 6M84-84l20-6", "")}</g>${e("white", -26, -8, 24, 11)}${e("white", 26, -8, 24, 11)}${p("white", "M-54-14C-66-78-44-140 0-140C44-140 66-78 54-14Q0 2-54-14Z")}${p("catd", "M24-132C52-112 64-66 54-14Q34-8 14-7C44-40 46-100 24-132Z")}${l("catg", 8, "M50-88l-16 6M55-66l-18 4M56-44l-18 2")}
${g("translate(0-128)", k("o-head", `<g class="o-veil">${p("white", "M-46-70C-86-20-84 60-92 106C-50 116 50 116 92 106C84 60 86-20 46-70Z", ' opacity=".72"')}</g>${p("white", "M-52-44L-54-106L-14-78ZM52-44L54-106L14-78Z")}${p("pink", "M-46-58L-48-92L-24-74ZM46-58L48-92L24-74Z")}${p("white", "M-58-34C-58-68-32-86 0-86C32-86 58-68 58-34C58-2 32 12 0 12C-32 12-58-2-58-34Z")}${p("catd", "M32-79C48-71 58-56 58-34C58-2 32 12 0 12C42 2 50-48 32-79Z")}${l("catg", 8, "M0-82v18M-16-80l3 14M16-80l-3 14")}${g("translate(0-34)", eyes(23, 0, 8))}${o("pink", -38, -14, 9, ' opacity=".55"')}${o("pink", 38, -14, 9, ' opacity=".55"')}${p("pinkd", "M-7-22H7L0-13Z")}${l("navy", 3.4, "M0-13Q-7-3-15-9M0-13Q7-3 15-9", ' class="o-shut"')}${p("redd", "M-12-10Q0-14 12-10Q10 7 0 7T-12-10Z", ' class="o-open"')}${l("catg", 2.6, "M-46-18l-28-6M-46-10l-28 4M46-18l28-6M46-10l28 4")}
<g class="o-veil">${[[-38, -72, "red"], [-20, -84, "gold"], [0, -89, "red"], [20, -84, "gold"], [38, -72, "red"]].map(([x, y, c]) => `${o("white", x - 6, y, 6)}${o("white", x + 6, y, 6)}${o("white", x, y - 6, 6)}${o("white", x, y + 6, 6)}${o(c, x, y, 5)}`).join("")}</g>`))}
${p("blue", "M0-122L-28-136V-106ZM0-122L28-136V-106Z")}${p("blued", "M8-126L28-136V-106L8-116Z")}${o("gold", 0, -118, 9)}${joint(-42, -112, "o-arml", paw(1))}${joint(42, -112, "o-armr", paw())}`;
const RING = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("goldd")}" stroke-width="7"/><circle cx="${x}" cy="${y - 1}" r="${r}" fill="none" stroke="${v("gold")}" stroke-width="5"/>`;
const PIG = `${l("pinkd", 6, "M62-60q22-4 18-20q-8-8-12 4q2 14 22 6")}${l("pink", 26, "M-26-34V-8M26-34V-8")}${p("brownd", "M-40 0V-12H-12V0ZM12 0V-12H40V0Z")}${p("pink", "M-70-70C-72-122-44-146 0-146C44-146 72-122 70-70C68-34 40-22 0-22C-40-22-68-34-70-70Z")}${p("blue", "M-66-104C-54-134-30-144-22-145C-26-100-20-60-10-26C-44-26-68-40-70-70ZM66-104C54-134 30-144 22-145C26-100 20-60 10-26C44-26 68-40 70-70Z")}${p("blued", "M46-138C64-126 72-104 70-70C68-40 44-26 24-25C50-50 60-100 46-138Z")}${o("gold", -19, -84, 4.5)}${o("gold", -15, -60, 4.5)}
${g("translate(0-140)", k("o-head", `${p("pinkd", "M-50-54L-62-96L-22-82ZM50-54L62-96L22-82Z")}${p("pink", "M-60-32C-60-68-34-88 0-88C34-88 60-68 60-32C60 0 34 14 0 14C-34 14-60 0-60-32Z")}${p("pinkd", "M32-81C50-72 60-54 60-32C60 0 34 14 0 14C44 2 52-50 32-81Z", ' opacity=".6"')}${[[-58, -44, 13], [-62, -22, 12], [-54, -64, 14], [-38, -80, 15], [-16, -90, 15], [8, -91, 15], [32, -83, 15], [50, -67, 14], [58, -46, 13], [62, -24, 12]].map(([x, y, r]) => o("cream", x, y, r) + o("creamd", x + 3, y + 3, r * .5)).join("")}${g("translate(0-40)", eyes(24, 0, 7.5))}${o("red", -40, -16, 9, ' opacity=".22"')}${o("red", 40, -16, 9, ' opacity=".22"')}${e("pinkl", 0, -16, 25, 18)}${e("pinkd", -9, -17, 4.5, 6.5)}${e("pinkd", 9, -17, 4.5, 6.5)}${l("navy", 3.4, "M-15 6Q0 14 15 6")}<g class="o-nose">${RING(0, 2)}</g><g class="o-gleam">${p("moon", spark(16, 6, 17))}</g>`))}${joint(-60, -116, "o-arml", `${l("blue", 27, "M0 0V26")}${l("pink", 20, "M0 28V50")}${p("brownd", "M-11 48H11L8 62H-8Z")}`)}${joint(60, -116, "o-armr", `${l("blued", 27, "M0 0V26")}${l("pink", 20, "M0 28V50")}${p("brownd", "M-11 48H11L8 62H-8Z")}`)}`;
const FAN = Array.from({ length: 11 }, (_, i) => { const a = -85 + i * 17; return `<g transform="rotate(${a})">${p(i % 2 ? "brown" : "brownd", "M-9 0C-26-70-24-140 0-152C24-140 26-70 9 0Z")}${p(i % 2 ? "red" : "gold", "M-18-120C-15-140-8-149 0-152C8-149 15-140 18-120Q0-134-18-120Z")}${o("cream", 0, -110, 5)}</g>`; }).join("");
const HEN = `${g("translate(0-74)", k("o-fan", FAN))}${l("goldd", 9, "M-18-20V-2M18-20V-2M-30 0h20M8 0h20")}${p("brown", "M-54-66C-56-112-32-136 0-136C32-136 56-112 54-66C52-28 30-14 0-14C-30-14-52-28-54-66Z")}${p("brownd", "M26-130C46-118 56-98 54-66C52-28 30-14 0-14C38-28 46-90 26-130Z")}${p("white", "M-22-132H22L12-106L0-120L-12-106Z")}
${g("translate(0-128)", k("o-head", `${p("teal", "M-17 0C-20-34-26-44-26-58C-26-78-14-88 0-88C14-88 26-78 26-58C26-44 20-34 17 0Z")}${p("blued", "M10-85C20-80 26-72 26-58C26-44 20-34 17 0H6C14-34 20-66 10-85Z", ' opacity=".4"')}${g("translate(0-60)", eyes(12, 0, 5))}<g fill="none" stroke="${v("navy")}" stroke-width="3"><circle cx="-12" cy="-60" r="10"/><circle cx="12" cy="-60" r="10"/><path d="M-2-60h4"/></g>${p("gold", "M-9-50H9L0-34Z")}${p("red", "M-4-42C-16-34-14-8-6-6C2-6 4-30 2-42Z")}`))}
<g class="o-book">${p("redd", "M-44-92L0-82L44-92V-44L0-34L-44-44Z")}${p("white", "M-38-96Q-18-100 0-86Q18-100 38-96V-52Q18-56 0-42Q-18-56-38-52Z")}${l("catg", 3, "M-30-84q12-2 22 5M-30-72q12-2 22 5M30-84q-12-2-22 5M30-72q-12-2-22 5M0-84V-44")}</g>${joint(-48, -104, "o-arml", p("brownd", "M6-8C-18-2-24 34-10 62C6 54 16 20 6-8Z"))}${joint(48, -104, "o-armr", p("brownd", "M-6-8C18-2 24 34 10 62C-6 54-16 20-6-8Z"))}`;
const who = (c, s) => `<g class="o-${c}"><g class="o-hop">${s}</g></g>`;

/* ---------- The meal, the songs and the rest ---------- */
const TABLE = g("translate(604 612)", `<g class="o-table">${p("trunkd", "M-96-70H-78L-84 0H-102ZM78-70H96L102 0H84Z")}${p("trunk", "M-132-84H132Q138-72 128-68H-128Q-138-72-132-84Z")}${p("white", "M-118-90H118V-80L104-52L86-74L66-50L46-74L24-50L0-74L-24-50L-46-74L-66-50L-86-74L-104-52L-118-80Z")}${l("blue", 4, "M-114-82H114")}
<g class="o-mince">${e("blued", -56, -92, 46, 9)}${e("blue", -56, -95, 46, 8)}${p("brown", "M-92-97Q-88-128-56-130Q-24-128-20-97Z")}${p("brownd", "M-44-128Q-24-122-20-97H-36Q-32-114-44-128Z")}${[[-72, -108], [-58, -118], [-48, -104], [-36, -110], [-64, -101]].map(([x, y], i) => o(i % 2 ? "red" : "leafl", x, y, 4)).join("")}</g>
<g class="o-quince">${e("creamd", 52, -92, 46, 9)}${e("white", 52, -95, 46, 8)}${[[24, -8], [46, 4], [68, -4], [84, 10]].map(([x, a], i) => g(`translate(${x}-98) rotate(${a})`, `${p("goldd", "M-18 0A18 24 0 0 1 18 0Z")}${p("gold", "M-15 0A15 20 0 0 1 15 0Z")}${p("cream", "M-6 0A6 9 0 0 1 6 0Z")}`)).join("")}</g></g>`);
/* A spoon with the tines of a fork, as the word is now taken. */
const SPOON = g("translate(530 316) rotate(7)", `<g class="o-spoon">${l("catg", 11, "M0 42V128")}${o("catg", 0, 132, 9)}${p("catd", "M-28-34L-22-8L-12-36L-4-10L4-36L13-10L22-34C34 0 30 44 0 48C-30 44-36 0-28-34Z")}${p("white", "M-17 6C-18 24-10 36-2 40C-8 26-10 14-9 4Z")}</g>`);
const quaver = (x, y, s, c) => g(`translate(${x} ${y}) scale(${s})`, `${l(c, 6, "M8 0V-42Q22-38 24-20")}<ellipse cx="0" cy="2" rx="11" ry="8" transform="rotate(-18)" fill="${v(c)}"/>`);
const SONG = `<g class="o-song"><g class="o-n1">${quaver(596, 262, 1, "gold")}</g><g class="o-n2">${quaver(642, 208, .85, "cream")}</g><g class="o-n3">${quaver(560, 176, .8, "cream")}${quaver(690, 246, .7, "gold")}</g><g class="o-n4">${heart("red", 632, 116, 1.7)}${heart("pink", 700, 164, 1)}${heart("pink", 574, 122, .9)}</g></g>`;
const WISH = g("translate(630 176)", `<g class="o-wish">${p("cloud", "M-70 34C-104 30-100-16-66-18C-62-58-10-68 10-44C38-64 84-42 74-8C104 0 96 38 64 36Z")}${o("cloud", 62, 62, 11)}${o("cloud", 80, 84, 7)}<circle r="25" cy="-2" fill="none" stroke="${v("goldd")}" stroke-width="8" stroke-dasharray="13 9"/></g>`);
const JOY = `<g class="o-petals">${[[350, 90, 20], [430, 200, 60], [505, 60, 10], [772, 96, 40], [842, 196, 80], [905, 70, 15], [250, 170, 50], [1010, 200, 30], [150, 80, 70], [1120, 100, 0], [600, 40, 35], [690, 30, 75]].map(([x, y, a], i) => `<path transform="translate(${x} ${y}) rotate(${a})" fill="${v(["pink", "gold", "white", "red"][i % 4])}" d="M0-11C10-8 10 8 0 11C-10 8-10-8 0-11Z"/>`).join("")}</g>`;

export const svg = `<svg class="o-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${SKY}${FAR}${LAND}${NIGHT}${g("", who("hen", HEN))}${who("pig", PIG)}
<g class="o-boat"><g class="o-bob">${BACK}${GOODS}</g></g>${who("owl", OWL)}${who("cat", CAT)}<g class="o-boat"><g class="o-bob">${HULL}</g></g>
${TABLE}${SPOON}<g class="o-ring">${RING(0, 0, 17)}${p("moon", spark(17, -15, 13))}</g>${SONG}${WISH}${FRONT}${JOY}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".o-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
/* Arms (left, right), head, and how high they hop. */
const BODY = {
  owl: { sit: [8, -8, 0, 0], up: [16, -16, -9, 0], sing: [74, 32, -7, 0], oh: [116, -116, 0, -8], coin: [8, -92, 5, 0], show: [10, -150, 5, 0], glad: [126, -126, 0, -10], hand: [16, -82, 5, 0] },
  cat: { sit: [10, -10, 0, 0], shy: [152, -10, 9, 0], speak: [84, -14, -6, 0], clap: [-52, 52, -4, 0], glad: [136, -136, 0, -10], hand: [82, -16, -5, 0] },
  pig: { in: [12, -12, 0, 0], turn: [44, -44, -9, -6], nod: [64, -20, -7, 0], by: [28, -28, -5, 0], far: [12, -12, 0, 0], glad: [134, -134, 0, -12] },
  hen: { hill: [8, -8, 0, 0], wed: [-24, 24, 0, 0], glad: [104, -104, 0, -10] },
};
/* Where the two stand, and the boat with them. */
const PLACE = { quay: [506, 480, 754, 480], sea: [506, 480, 754, 480], land: [440, 604, 640, 608], wed: [424, 608, 734, 610], dine: [424, 610, 790, 612], dance: [524, 608, 750, 610] };
const DANCE = { 1: ["-22px,-14px", "-4deg"], 2: ["22px,-14px", "4deg"], 3: ["0,-30px", "0deg"], 4: ["0,-12px", "0deg"] };
const all = ["owl", "cat", "pig", "hen"];
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .6s cubic-bezier(.3,.7,.3,1),opacity .4s}${S} :is(.o-tint,.o-beak,.o-open,.o-shut,.o-joy){transition:opacity .25s,transform .25s}
${S} :is(.o-sun,.o-night,.o-stars,.o-moon,.o-dawn,.o-dusk,.o-tint,.o-path){transition:transform 1.2s cubic-bezier(.3,.6,.3,1),opacity .9s}${S} :is(.o-land,.o-front,.o-boat,.o-w1,.o-w2,.o-isle,.o-clouds){transition:transform 1.3s cubic-bezier(.3,.6,.3,1),opacity .5s}
:is(.o-dawn,.o-dusk,.o-night,.o-stars,.o-path,.o-tint,.o-joy,.o-open,.o-beak,.o-guitar,.o-coin,.o-veil,.o-gleam,.o-nose,.o-book,.o-petals,.o-wish,.o-n1,.o-n2,.o-n3,.o-n4,.o-ring,.o-band,.o-wrap,.o-honey,.o-money,.o-table,.o-mince,.o-quince,.o-spoon){opacity:0}
${on("sky", ["dawn"], ".o-dawn", "opacity:1")}${on("sky", ["dusk"], ".o-dusk", "opacity:1")}${on("sky", ["night", "moon"], ":is(.o-night,.o-stars,.o-path)", "opacity:1")}${on("sky", ["night", "moon"], ".o-tint", "opacity:.5")}
.o-sun{transform:translate(0,0)}${on("sky", ["dawn"], ".o-sun", "transform:translate(-460px,150px)")}${on("sky", ["dusk"], ".o-sun", "transform:translate(-460px,190px)")}${on("sky", ["night", "moon"], ".o-sun", "transform:translate(-600px,420px);opacity:0")}
.o-moon{transform:translate(630px,470px);opacity:0}${on("sky", ["night"], ".o-moon", "transform:translate(870px,196px);opacity:1")}${on("sky", ["moon"], ".o-moon", "transform:translate(630px,190px) scale(2.1);opacity:1")}${on("sky", ["night"], ".o-path", "transform:translateX(240px)")}${on("sky", ["night", "moon"], ".o-clouds", "opacity:.12")}
${[1, 2, 3, 4].map((n) => `${on("go", [n], ".o-w1", `transform:translateX(${-120 * n}px)`)}${on("go", [n], ".o-w2", `transform:translateX(${-200 * n}px)`)}${on("go", [n], ".o-isle", `transform:translateX(${-190 * n}px)`)}${on("go", [n], ".o-clouds", `transform:translateX(${-60 * n}px)`)}${on("go", [n], ".o-bob", `transform:translateY(${n % 2 ? 7 : -3}px)`)}`).join("")}
.o-land{transform:translateX(1500px);opacity:0}${on("land", [1, 2], ".o-land", "transform:none;opacity:1")}.o-tree{transform:scale(.7,0)}${on("land", [2], ".o-tree", "transform:none")}${on("land", [1, 2], ".o-front", "transform:translateY(1200px)")}${on("land", [1, 2], ".o-boat", "transform:translate(-385px,92px) scale(.74)")}${on("land", [1, 2], ".o-isle", "opacity:0")}
${on("goods", [1, 2, 3], ".o-honey", "opacity:1;transform:none")}${on("goods", [2, 3], ".o-money", "opacity:1;transform:none")}${on("goods", [3], ".o-wrap", "opacity:1")}.o-honey,.o-money{transform:translateY(-90px)}
${["owl", "cat"].map((w, i) => `${Object.entries(PLACE).map(([a, q]) => `${S}${at("at", a)} .o-${w}{transform:translate(${q[i * 2]}px,${q[i * 2 + 1]}px)}`).join("")}`).join("")}${on("owl", ["out"], ".o-owl", "transform:translate(300px,-300px) rotate(20deg)")}${on("cat", ["out"], ".o-cat", "transform:translate(1500px,300px) rotate(-14deg)")}
.o-pig{transform:translate(866px,608px)}${on("pig", ["out"], ".o-pig", "transform:translate(1960px,608px)")}${on("pig", ["by"], ".o-pig", "transform:translate(912px,604px)")}${on("pig", ["far"], ".o-pig", "transform:translate(1080px,596px)")}${on("pig", ["glad"], ".o-pig", "transform:translate(924px,604px)")}
.o-hen{transform:translate(896px,322px) scale(.42);opacity:0}${on("land", [2], ".o-hen", "opacity:1")}${on("hen", ["wed"], ".o-hen", "transform:translate(580px,566px);opacity:1")}${on("hen", ["glad"], ".o-hen", "transform:translate(366px,592px) scale(.94);opacity:1")}
${all.map((w) => `${Object.entries(BODY[w]).map(([m, [a, b, h, y]]) => `${S}${at(w, m)} .o-${w}{--a:${a}deg;--b:${b}deg;--h:${h}deg;--y:${y}px}`).join("")}.o-${w} .o-arml{transform:rotate(var(--a,10deg))}.o-${w} .o-armr{transform:rotate(var(--b,-10deg))}.o-${w} .o-head{transform:rotate(var(--h,0deg))}`).join("")}.o-hop{transform:translateY(var(--y,0px))}
${on("owl", ["up"], ".o-owl .o-eye", "transform:translate(4px,-13px)")}${on("owl", ["sing"], ":is(.o-guitar,.o-beak)", "opacity:1")}${on("owl", ["coin"], ".o-coin", "opacity:1")}${on("cat", ["speak"], ".o-open", "opacity:1")}${on("cat", ["speak"], ".o-shut", "opacity:0")}
${[["owl", "sing", "glad"], ["cat", "shy", "clap", "glad"], ["pig", "turn", "nod", "glad"], ["hen", "glad", "glad"]].map(([w, ...m]) => `${on(w, m, `.o-${w} .o-joy`, "opacity:1")}${on(w, m, `.o-${w} .o-eye`, "opacity:0")}`).join("")}
${[1, 2, 3, 4].map((n) => on("song", [1, 2, 3, 4].slice(n - 1), `.o-n${n}`, "opacity:1;transform:none")).join("")}.o-n1,.o-n2,.o-n3,.o-n4{transform:translateY(44px)}
.o-wish{transform:scale(.5)}${on("wish", [1], ".o-wish", "opacity:1;transform:none")}
${on("ring", ["nose"], ".o-nose", "opacity:1")}${on("pig", ["turn"], ".o-gleam", "opacity:1")}.o-ring{transform:translate(866px,460px)}${on("ring", ["held"], ".o-ring", "opacity:1;transform:translate(560px,376px)")}${on("ring", ["off"], ".o-ring", "opacity:0")}${on("ring", ["worn"], ".o-band", "opacity:1")}
${on("hen", ["wed"], ".o-book", "opacity:1")}${on("at", ["wed", "dine", "dance"], ".o-veil", "opacity:1")}.o-fan{transform:scale(.72)}${on("hen", ["wed", "glad"], ".o-fan", "transform:none")}
.o-table{transform:translateY(240px)}${on("meal", [1, 2, 3], ":is(.o-table,.o-mince)", "opacity:1;transform:none")}${on("meal", [2, 3], ".o-quince", "opacity:1")}.o-spoon{transform:translateY(-60px)}${on("meal", [3], ".o-spoon", "opacity:1;transform:none")}
${Object.entries(DANCE).map(([n, [t, a]]) => on("step", [n], ":is(.o-owl,.o-cat) .o-hop", `transform:translate(${t}) rotate(${a})`)).join("")}.o-petals{transform:translateY(-160px)}${on("step", [4], ".o-petals", "opacity:1;transform:none")}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The story ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
export const story = {
  id: "owl", title: "The Owl and the Pussy-Cat", after: "Edward Lear", ages: "Age 8 and up", grain: "line",
  /* The words are the poem's own, so the word filter, which never touches a poem, reads only what
     is told about it. */
  poem: true,
  about: "An owl and a cat go to sea in a green boat, and look for a ring.",
  start: { set: { at: "quay", sky: "day", owl: "out", cat: "out", go: 0, goods: 0, song: 0, wish: 0, land: 0, pig: "out", ring: "nose", hen: "hill", meal: 0, step: 0 },
    look: "A small green boat with a red flag rests on a calm blue sea. The sun is out, and there is nobody aboard." },
  pages: apart([
    { lines: ["The Owl and the Pussy-Cat went to sea", "In a beautiful pea-green boat,"], beats: [
      b(0, 1, { owl: "sit" }, "A brown owl in a red bow tie flies down into the boat.", "", "land"),
      b(0, 4, { cat: "sit" }, "A white cat with a blue bow climbs in and sits across from him.", "", "land", 3),
      b(1, 4, { at: "sea", go: 1 }, "The boat moves off over the waves.", "The Owl and the Cat sit face to face in the green boat, out on the open sea.", "wave")] },
    { lines: ["They took some honey, and plenty of money", "Wrapped up in a five-pound note."], beats: [
      b(0, 3, { goods: 1 }, "A jar of honey stands between them.", "", "set"),
      b(0, 7, { goods: 2 }, "Beside it is a bag full of coins.", "", "set", 2),
      b(1, 5, { goods: 3 }, "A green bank note is folded about the bag.", "The Owl and the Cat sit in the green boat. Between them are a jar of honey and a bag of coins with a bank note about it.", "swish")] },
    { lines: ["The Owl looked up to the stars above,", "And sang to a small guitar,"], beats: [
      b(0, 3, { owl: "up" }, "The Owl tips back his head."),
      b(0, 6, { sky: "night" }, "Night has come. The sky is full of stars, and the moon is over the sea.", "", "night"),
      b(1, 5, { owl: "sing", song: 1 }, "He plays a small guitar and sings, with his eyes shut.", "It is night. The Owl plays a small guitar in the boat and sings to the Cat, under the moon and the stars.", "strum")] },
    { lines: ["\u201CO lovely Pussy! O Pussy, my love,", "What a beautiful Pussy you are,"], beats: [
      b(0, 6, { song: 2, cat: "shy" }, "Notes rise over the boat. The Cat lifts a paw and smiles.", "", "strum", 2),
      b(1, 5, { song: 3 }, "More notes rise.", "", "strum", 4)] },
    { lines: ["You are,", "You are!"], beats: [
      b(0, 1, { go: 2 }, "The boat rocks to the tune.", "", "strum", 5),
      b(1, 1, { cat: "glad" }, "The Cat throws up her paws.", "", "strum", 7)] },
    { lines: ["What a beautiful Pussy you are!\u201D"], beats: [
      b(0, 5, { song: 4, cat: "shy" }, "Three hearts float up among the notes.", "The Owl sings with his guitar, and notes and hearts float over the boat. The Cat smiles with one paw in the air.", "strum", 9)] },
    { lines: ["Pussy said to the Owl, \u201CYou elegant fowl!", "How charmingly sweet you sing!"], beats: [
      b(0, 1, { song: 0, owl: "sit", cat: "speak" }, "The Owl puts his guitar away, and the Cat holds out a paw to him."),
      b(1, 4, { cat: "clap" }, "She claps.", "", "land", 5)] },
    { lines: ["O let us be married! too long we have tarried:", "But what shall we do for a ring?\u201D"], beats: [
      b(0, 4, { owl: "oh", cat: "speak" }, "She asks him to marry her, and the Owl spreads his wings.", "", "bright"),
      b(1, 7, { wish: 1 }, "She thinks of a ring, but they have none.", "The Owl's wings are wide. The Cat is speaking, and over her head is a cloud with the outline of a ring in it.", "low")] },
    { lines: ["They sailed away, for a year and a day,", "To the land where the Bong-tree grows"], beats: [
      b(0, 2, { wish: 0, owl: "sit", cat: "sit", go: 3 }, "They sail on through the night.", "", "wave"),
      b(0, 8, { sky: "day" }, "The sun is up again, and still they sail."),
      b(1, 2, { go: 4, land: 1, at: "land" }, "They come to a sandy shore and step out of the boat.", "", "set"),
      b(1, 6, { land: 2 }, "Tall trees stand there, hung with golden gongs.", "The Owl and the Cat stand on a sandy shore, with their boat behind them. Tall trees hung with golden gongs grow on a green hill, and a small turkey stands at the top.", "gong")] },
    { lines: ["And there in a wood a Piggy-wig stood", "With a ring at the end of his nose,"], beats: [
      b(0, 7, { pig: "in" }, "A pig comes out of the wood in a blue coat and a curly wig.", "", "land"),
      b(1, 8, { pig: "turn" }, "He has a gold ring in his nose, and it shines.", "", "ring")] },
    { lines: ["His nose,", "His nose,"], beats: [
      b(0, 1, { pig: "in", owl: "up" }, "The Owl looks at it."), b(1, 1, { cat: "speak" }, "The Cat looks at it.")] },
    { lines: ["With a ring at the end of his nose."], beats: [
      b(0, 8, { pig: "turn", owl: "oh" }, "It is just the ring they want.", "The pig stands before the Owl and the Cat with his eyes shut, proud of the gold ring in his nose. The Owl's wings are wide.", "ring", 3)] },
    { lines: ["\u201CDear pig, are you willing to sell for one shilling", "Your ring?\u201D Said the Piggy, \u201CI will.\u201D"], beats: [
      b(0, 9, { owl: "coin", cat: "sit", pig: "in" }, "The Owl holds out a silver coin.", "", "ring", 7),
      b(1, 1, { cat: "speak" }), b(1, 6, { pig: "nod", cat: "clap", ring: "held", owl: "show" }, "The pig nods. The Owl holds up the ring, and the Cat claps.", "The Owl holds the gold ring high. The Cat claps her paws, and the pig smiles.", "bright")] },
    { lines: ["So they took it away, and were married next day", "By the Turkey who lives on the hill."], beats: [
      b(0, 4, { owl: "sit", cat: "sit", ring: "off", pig: "by" }, "The pig makes way for them."),
      b(0, 9, { sky: "dawn", at: "wed" }, "It is a pink morning. The Cat wears a veil and a crown of flowers."),
      b(1, 2, { hen: "wed" }, "The turkey comes down between them with a book and his spectacles.", "", "land"),
      b(1, 7, { owl: "hand", cat: "hand", ring: "worn" }, "They join hands, and the Cat has the ring.", "Under a pink sky the Owl and the Cat join hands. The turkey stands between them with an open book, and the pig looks on.", "wed")] },
    { lines: ["They dined on mince, and slices of quince,", "Which they ate with a runcible spoon;"], beats: [
      b(0, 3, { sky: "day", at: "dine", hen: "hill", pig: "far", owl: "sit", cat: "sit", meal: 1 }, "A table is laid on the sand, with a dish of mince.", "", "set"),
      b(0, 7, { meal: 2 }, "Next to it are four yellow slices of quince.", "", "set", 2),
      b(1, 6, { meal: 3, owl: "show", cat: "clap" }, "The Owl holds up a great spoon with the points of a fork.", "The Owl and the Cat sit at a small table on the sand, with mince and quince before them. The Owl holds up a great spoon with the points of a fork.", "ring")] },
    { lines: ["And hand in hand, on the edge of the sand,", "They danced by the light of the moon,"], beats: [
      b(0, 3, { meal: 0, at: "dance", owl: "hand", cat: "hand" }, "They leave the table, hand in hand."),
      b(0, 9, { sky: "dusk" }, "The sun goes down behind the sea.", "", "low"),
      b(1, 1, { step: 1 }, "They lean to one side.", "", "dance"),
      b(1, 7, { sky: "moon", step: 2 }, "They lean to the other. A great moon has come up behind them.", "The Owl and the Cat dance hand in hand on the sand, before a great yellow moon.", "dance", 2)] },
    { lines: ["The moon,", "The moon,"], beats: [
      b(0, 1, { step: 1 }, "To one side again.", "", "dance", 4), b(1, 1, { step: 3 }, "And up!", "", "dance", 7)] },
    { lines: ["They danced by the light of the moon."], beats: [
      b(0, 1, { step: 2, pig: "glad" }, "The pig dances too.", "", "dance", 4), b(0, 4, { hen: "glad", step: 1 }, "So does the turkey.", "", "dance", 7),
      b(0, 7, { step: 4, owl: "glad", cat: "glad" }, "Petals fall over them all.", "Under a great moon and a sky of stars, the turkey, the Owl, the Cat, and the pig dance on the sand with their eyes shut and their arms in the air. Petals fall over them.", "rest")] },
  ]),
  cover: { at: "sea", sky: "night", owl: "sing", cat: "shy", go: 1, goods: 3, song: 4, wish: 0, land: 0, pig: "out", ring: "nose", hen: "hill", meal: 0, step: 0 },
  sounds: {
    land: { ms: 130, parts: [["tone", { from: 190, to: 140, ms: 90, peak: 0.14 }], ["noise", { low: 520, ms: 60, peak: 0.08 }]] },
    wave: { ms: 380, parts: [["noise", { low: 520, ms: 360, peak: 0.13 }]] },
    set: { ms: 150, parts: [["tone", { from: 220, to: 165, ms: 110, peak: 0.15 }], ["noise", { low: 640, ms: 40, peak: 0.08 }]] },
    swish: { ms: 200, parts: [["noise", { band: 900, ms: 180, peak: 0.09 }]] },
    night: { ms: 390, parts: [["tone", { from: 392, ms: 360, peak: 0.08, wave: "triangle" }], ["tone", { from: 587, ms: 300, peak: 0.06, wave: "triangle", at: 80 }]] },
    strum: { ms: 390, parts: [["tone", { from: 196, ms: 330, peak: 0.12, wave: "triangle" }], ["tone", { from: 247, ms: 310, peak: 0.1, wave: "triangle", at: 35 }], ["tone", { from: 294, ms: 290, peak: 0.1, wave: "triangle", at: 70 }]] },
    bright: { ms: 380, parts: [["tone", { from: 440, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 587, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
    low: { ms: 380, parts: [["tone", { from: 294, to: 262, ms: 340, peak: 0.1, wave: "triangle" }]] },
    gong: { ms: 900, long: true, parts: [["tone", { from: 131, ms: 860, peak: 0.16 }], ["tone", { from: 311, ms: 520, peak: 0.05 }]] },
    ring: { ms: 340, parts: [["tone", { from: 784, ms: 300, peak: 0.07 }], ["tone", { from: 1175, ms: 220, peak: 0.04, at: 30 }]] },
    wed: { ms: 900, long: true, parts: [["tone", { from: 392, ms: 300, peak: 0.11, wave: "triangle" }], ["tone", { from: 494, ms: 300, peak: 0.11, wave: "triangle", at: 170 }], ["tone", { from: 587, ms: 480, peak: 0.11, wave: "triangle", at: 340 }]] },
    dance: { ms: 300, parts: [["tone", { from: 330, ms: 220, peak: 0.11, wave: "triangle" }], ["tone", { from: 165, ms: 140, peak: 0.1 }]] },
    rest: { ms: 1100, long: true, parts: [["tone", { from: 392, ms: 280, peak: 0.11, wave: "triangle" }], ["tone", { from: 494, ms: 280, peak: 0.11, wave: "triangle", at: 160 }], ["tone", { from: 587, ms: 280, peak: 0.11, wave: "triangle", at: 320 }], ["tone", { from: 784, ms: 560, peak: 0.11, wave: "triangle", at: 480 }]] },
  },
};
