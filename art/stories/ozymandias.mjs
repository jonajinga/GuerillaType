/* Ozymandias: the picture (plans/stories-and-courses.md, P4). The words are Percy Bysshe Shelley's
   sonnet of 1818, as the site's own poems have it (src/data/poetry.json).

   One stretch of desert, whose root carries the state (art/stories/README.md). What the traveller
   tells comes up out of the air as it is told; what is long gone comes in gold, and goes again.

     data-man     alone, hear, look, awe, gone      the one who tells us
     data-trav    out, in, tell, point, gone        the traveller, with a camel
     data-legs    0, 1        the two legs
     data-stand   0 to 2      the pedestal under them; the signs cut in it
     data-head    0 to 4      the fallen head; its frown, its lip, its sneer
     data-maker   0 to 2      the sculptor; the blow of the hammer
     data-heart   0, 1
     data-word    0 to 3      the lines on the pedestal
     data-king    0, 1        the statue as it was
     data-city    0, 1        the works
     data-sky     day, gold, dusk, night
     data-sand    0 to 5      how high the sand has come
     data-far     0, 1        the whole of it from a long way off

   Flat shapes, no outlines, two tones for each thing, light from the left. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--z-${n})`;
const LIGHT = { sky: "#8FC9D2", sky2: "#BFE0D5", sky3: "#F4E8C4", gold1: "#C9694A", gold2: "#E08A4E", gold3: "#F0AC5E", dusk1: "#6E6498", dusk2: "#C97C86", dusk3: "#F2AE7A", night: "#17224A", sun: "#FFF3CB", moon: "#FFF3CF", cloud: "#FBF6E6", far: "#E7BD83", far2: "#D9A567", sand: "#F0CB8C", sand2: "#E5B973", sand3: "#D6A35B", sandl: "#F8DDA9", stone: "#B7A79C", stoned: "#8A7A73", stonel: "#D0C2B6", dark: "#5C4F4E", ghost: "#FFE089", ghostl: "#FFF6D0", ghostd: "#D89A34",
  red: "#C9432F", redd: "#9E2F21", blue: "#3F6FA6", blued: "#2D5180", cream: "#FFF3DA", creamd: "#E2CDA5", skin: "#9A623F", skin2: "#C48E68", navy: "#26304E", camel: "#C68B4F", cameld: "#A06B37", teal: "#3E8E8C", brown: "#6E4529" };
const DARK = { sky: "#34507E", sky2: "#4C6B90", sky3: "#8D8C92", gold1: "#7E3F42", gold2: "#A35A42", gold3: "#BF7A48", dusk1: "#383262", dusk2: "#7C4A68", dusk3: "#B0705A", night: "#0E1734", sun: "#F6E3AE", moon: "#F8E9BE", cloud: "#8596B2", far: "#8D7464", far2: "#7A6257", sand: "#A88868", sand2: "#967657", sand3: "#7F6148", sandl: "#BB9B78", stone: "#978A85", stoned: "#6D615F", stonel: "#B0A39C", dark: "#443A3E", ghost: "#F2CB6C", ghostl: "#FCEBB8", ghostd: "#B98230",
  red: "#B93D2B", redd: "#8D2A1E", blue: "#3B679A", blued: "#294972", cream: "#EFE0C2", creamd: "#CDB78E", skin: "#8B5738", skin2: "#B3805D", navy: "#18203C", camel: "#AE7843", cameld: "#8A5B30", teal: "#377E7D", brown: "#5C3922" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--z-${k}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s, c = "") => `<g${c ? ` class="${c}"` : ""}${t ? ` transform="${t}"` : ""}>${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const joint = (x, y, cls, s) => g(`translate(${x} ${y})`, k(cls, s));
const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/* ---------- The sky and the far sands ---------- */
const bands = (a, b, c) => `${p(a, "M-1200-900H2600V500H-1200Z")}${p(b, "M-1200 176Q-300 136 360 166T1400 150T2600 170V500H-1200Z")}${p(c, "M-1200 292Q-200 262 500 284T1700 272T2600 290V500H-1200Z")}`;
const STARS = [[60, 74, 8], [148, 150, 6], [230, 46, 7], [330, 108, 10], [410, 52, 6], [470, 172, 6], [540, 84, 8], [640, 40, 7], [748, 70, 9], [806, 150, 6], [872, 54, 7], [936, 120, 9], [1016, 60, 6], [1090, 134, 8], [1170, 58, 9], [1226, 160, 6], [-80, 110, 8], [-190, 60, 7], [1340, 90, 8], [690, 150, 6], [590, 220, 5], [380, 236, 5], [1000, 230, 6], [180, 260, 5], [860, 250, 5], [450, 290, 4], [760, 300, 4]];
const SKY = `${bands("sky", "sky2", "sky3")}${k("z-gold", bands("gold1", "gold2", "gold3"))}${k("z-dusk", bands("dusk1", "dusk2", "dusk3"))}${k("z-night", p("night", "M-1200-900H2600V500H-1200Z") + p("dusk1", "M-1200 300Q-200 270 500 292T1700 280T2600 298V500H-1200Z", ' opacity=".35"'))}
${k("z-stars", `<path fill="${v("moon")}" d="${STARS.map(([x, y, r]) => spark(x, y, r)).join("")}"/>`)}${k("z-moon", o("moon", 0, 0, 58, ' opacity=".14"') + o("moon", 0, 0, 40) + o("gold3", -12, -9, 7, ' opacity=".6"') + o("gold3", 13, 10, 10, ' opacity=".6"'))}
${k("z-sun", o("sun", 0, 0, 74, ' opacity=".35"') + o("sun", 0, 0, 52))}${k("z-clouds", p("cloud", "M70 214h210q18-14-10-20q-22-26-58-10q-36-26-70 6q-52-4-72 24zM1010 110h170q16-12-8-18q-20-22-48-8q-30-20-58 6q-42-2-56 20z", ' opacity=".7"'))}`;
const shade = (d) => p("night", d, ' class="z-shade"');
const PYR = `${p("far2", "M-1200 420Q-600 372-120 402T560 396T1100 378T1800 400T2600 384V620H-1200Z")}${p("far", "M-1200 434Q-500 400 100 424T900 412T1700 426T2600 412V640H-1200Z")}${shade("M-1200 420Q-600 372-120 402T560 396T1100 378T1800 400T2600 384V1800H-1200Z")}`;

/* ---------- What was ---------- */
const col = (x, h, w = 16) => `${p("ghost", `M${x} 430V${430 - h}H${x + w}V430Z`)}${p("ghostd", `M${x + w * .62} 430V${430 - h}H${x + w}V430Z`, ' opacity=".5"')}`;
const temple = (x, n, h) => `${Array.from({ length: n }, (_, i) => col(x + 10 + i * 34, h)).join("")}${p("ghost", `M${x - 6} ${430 - h}V${414 - h}H${x + n * 34 + 6}V${430 - h}Z`)}${p("ghostl", `M${x - 14} ${414 - h}V${402 - h}H${x + n * 34 + 14}V${414 - h}Z`)}`;
const needle = (x, h) => `${p("ghost", `M${x - 13} 430L${x - 8} ${430 - h}L${x} ${412 - h}L${x + 8} ${430 - h}L${x + 13} 430Z`)}${p("ghostd", `M${x + 2} 430V${414 - h}L${x + 8} ${430 - h}L${x + 13} 430Z`, ' opacity=".5"')}`;
const palm = (x, h) => `${l("ghostd", 7, `M${x} 430q6-${h / 2} 0-${h}`)}${l("ghost", 9, `M${x} ${430 - h}q-22-18-40 4M${x} ${430 - h}q22-18 40 4M${x} ${430 - h}q-10-28-30-24M${x} ${430 - h}q10-28 30-24`)}`;
const CITY = k("z-city", `${p("ghost", "M-190 430L-40 210L110 430Z")}${p("ghostd", "M-40 210L110 430H-10Z", ' opacity=".5"')}${temple(120, 6, 120)}${needle(372, 210)}${palm(410, 92)}${temple(806, 5, 150)}${needle(782, 236)}${palm(1006, 100)}${p("ghost", "M1010 430L1180 180L1350 430Z")}${p("ghostd", "M1180 180L1350 430H1214Z", ' opacity=".5"')}${temple(1390, 6, 120)}${temple(-460, 6, 130)}${p("ghostl", "M-1200 430H2600V438H-1200Z")}`);
/* The king whole, from the thighs up. He stands on the same two legs. */
const KING = k("z-king", g("translate(599 330) scale(1.13)", `${p("ghost", "M-92 0L-74-88H74L92 0Q0 22-92 0Z")}${l("ghostd", 4, "M-52-82L-66 2M-26-84L-32 6M26-84L32 6M52-82L66 2", ' opacity=".6"')}${p("ghostd", "M-15-88H15L24 10H-24Z", ' opacity=".6"')}${p("ghostl", "M-76-96H76V-82H-76Z")}
${p("ghost", "M-72-96C-78-130-88-150-86-168C-70-190-34-194 0-194C34-194 70-190 86-168C88-150 78-130 72-96Z")}${p("ghostd", "M40-190C64-186 78-178 86-168C88-150 78-130 72-96H50C62-130 62-160 40-190Z", ' opacity=".45"')}${p("ghostl", "M-66-180Q0-140 66-180L56-160Q0-122-56-160Z")}${l("ghostd", 4, "M-46-164Q0-136 46-164")}
${l("ghostl", 7, "M22-112L62-206M-22-112L-62-196Q-68-216-50-216")}${l("ghostl", 5, "M62-206l16 26M62-206l4 30")}
${l("ghostd", 30, "M82-160L90-104L-10-130M-82-160L-90-104L10-124")}${l("ghost", 24, "M82-160L90-104L-10-130")}${l("ghostd", 30, "M-90-104L22-124")}${l("ghost", 24, "M-82-160L-90-104L22-124")}
${p("ghostd", "M-48-182C-46-234-36-278 0-278C36-278 46-234 48-182L27-190V-226H-27V-190Z")}${l("ghostl", 4, "M-40-196l12-4M-41-210l13-4M-39-224l12-4M40-196l-12-4M41-210l-13-4M39-224l-12-4")}${p("ghostl", "M-28-238Q0-254 28-238C30-208 18-188 0-188C-18-188-30-208-28-238Z")}${p("ghost", "M-32-238Q0-260 32-238V-250Q0-274-32-250Z")}${o("red", 0, -259, 6)}${p("ghostd", "M-7-190H7L10-164H-10Z")}${l("brown", 4, "M-21-233L-5-227M21-233L5-227M-18-221h11M7-221h11M-10-201Q0-204 10-200")}`));

/* ---------- What is ---------- */
const leg = (h, cut) => `${p("stone", `M-52 0C-54-18-44-30-34-34C-42-80-46-116-42-${h - 60}L-46-${h}${cut}L42-${h - 60}C44-116 40-80 34-34C44-30 54-18 52 0Z`)}${p("stoned", `M52 0C54-18 44-30 34-34C40-80 44-116 42-${h - 60}L46-${h - 8}L20-${h - 26}C24-120 14-80 10-34L16 0Z`)}${l("stoned", 4, "M-36 0V-12M-22 0V-15M-7 0V-16")}${l("stonel", 5, `M-34-60C-37-90-37-110-34-${h - 66}`, ' opacity=".8"')}${l("stoned", 4, `M-26-${h - 78}Q-6-${h - 66} 16-${h - 78}`, ' opacity=".8"')}`;
const LEGS = k("z-legs", `${g("translate(546 462)", `${leg(176, "L-22-188L-8-166L14-182L30-168L46-168")}${l("dark", 3.4, "M-14-160l8 26l-10 18l6 20", ' opacity=".5"')}`)}${g("translate(652 462)", `${leg(146, "L-24-136L-8-152L12-134L28-148L46-138")}${l("dark", 3.4, "M8-130l-10 22l8 16", ' opacity=".5"')}`)}`);
const mark = (x, y, i) => ["h14", "l7-9l7 9", "v-10m8 10v-10m8 10v-10", "q7-14 14 0", "h12m-6 0v-11", "l12-9m-12 0l12 9"][i % 6].replace(/^/, `M${x} ${y}`);
const words = (n, y, from) => `<g class="z-w${n}">${l("dark", 4, Array.from({ length: 10 }, (_, i) => mark(478 + i * 25, y, i + from)).join(""))}${l("ghost", 4, Array.from({ length: 10 }, (_, i) => mark(478 + i * 25, y, i + from)).join(""), ` class="z-lit"`)}</g>`;
const STAND = k("z-stand", `${p("stone", "M442 480H756V640H442Z")}${p("stoned", "M724 480H756V640H724Z")}${p("stonel", "M426 458H760V482H426Z")}${p("stoned", "M724 458H772V482H724ZM442 482H724V489H442Z")}${p("sky3", "M426 458h20l-9 14l-11 4z", ' opacity="0"')}${l("dark", 3.4, "M740 500l-12 24l10 22", ' opacity=".5"')}${words(1, 510, 0)}${words(2, 532, 3)}${words(3, 554, 1)}`);
/* The head lies on its side a little, and sunk to the lip. */
const HEAD = g("translate(862 474)", k("z-head", g("rotate(15)", `${p("stoned", "M-86 96C-100-40-66-112 0-112C66-112 100-40 86 96Z")}${l("stone", 10, "M-80 40l22-6M-82 14l22-6M-80-12l22-6M-74-38l20-4M-62-64l16 0M80 40l-22-6M82 14l-22-6M80-12l-22-6M74-38l-20-4M62-64l-16 0")}${p("stone", "M-54-58Q0-84 54-58C60 20 44 74 0 90C-44 74-60 20-54-58Z")}${p("stoned", "M24-70Q42-66 54-58C60 20 44 74 0 90C30 60 38 0 24-70Z", ' opacity=".75"')}${p("stonel", "M-60-54Q0-88 60-54L58-72Q0-104-58-72Z")}
${p("stoned", "M-7-26L-13 22Q0 32 13 22L7-26Z")}${p("dark", "M-42-16Q-27-26-12-14Q-27-6-42-16ZM42-16Q27-26 12-14Q27-6 42-16Z")}${l("dark", 5, "M-20 46H20")}<g class="z-f1">${l("dark", 7, "M-46-38L-12-26M46-38L12-26")}${l("dark", 4, "M-5-34v-12M5-34v-12")}</g><g class="z-f2">${l("dark", 4, "M-24 34q-8 8-6 18M24 34q8 8 6 18M-14 56q14 5 28 0")}</g><g class="z-f3">${l("dark", 6, "M-20 46Q4 48 24 36")}</g>${l("dark", 4, "M30-96l-12 26l14 18l-8 20", ' opacity=".7"')}`)));
const MAKER = g("translate(764 452)", k("z-maker", `${l("ghostd", 7, "M-46 6H34M-40 6V70M28 6V70M-40 60L28 14")}${l("ghost", 15, "M-14 4L-10-34M6 4L2-34")}${p("ghost", "M-24-30C-26-66-20-84-4-84C12-84 18-66 16-30Z")}${p("ghostd", "M-24-34H16V-18H-24Z")}${o("ghost", -2, -102, 17)}${p("ghostd", "M-19-104Q-16-124 0-122Q16-120 15-102Q4-112-19-104Z")}${l("ghost", 11, "M10-72L40-60")}${l("ghostl", 6, "M38-62L62-54")}${joint(4, -74, "z-blow", `${l("ghost", 11, "M0 0L26-26")}${p("ghostl", "M16-44L30-56L44-38L30-26Z")}`)}${k("z-chips", p("ghostl", `${spark(72, -58, 13)}${spark(86, -78, 7)}${spark(60, -84, 6)}`))}${k("z-heart", p("red", "M-4-52c-4-7-15-3-10 6c2 4 7 7 10 11c3-4 8-7 10-11c5-9-6-13-10-6z"))}`));

/* ---------- Those who tell it ---------- */
const MAN = k("z-man", g("scale(.86)", `${l("navy", 13, "M-9-4V-44M9-4V-44")}${p("brown", "M-22 0Q-22-9-8-9H-2V0ZM4 0Q4-9 16-9H22V0Z")}${p("blue", "M-26-30C-26-88-20-106 0-106C20-106 26-88 26-30Q0-22-26-30Z")}${p("blued", "M10-103C22-98 26-80 26-30Q18-26 8-26C16-60 16-86 10-103Z")}${p("cream", "M-7-106H7L0-84Z")}${joint(0, -106, "z-h", `${o("skin2", 0, -18, 19)}${p("brown", "M-20-20Q-20-36 0-38Q20-36 20-20Q12-28 0-28T-20-20Z")}${p("creamd", "M-34-27Q0-19 34-27L20-32C18-52 10-56 0-56S-18-52-20-32Z")}${p("red", "M-20-32Q0-26 20-32V-38Q0-32-20-38Z")}${o("navy", 3, -15, 2.4)}${o("navy", 14, -15, 2.4)}`)}${joint(-19, -94, "z-a", `${l("blued", 12, "M0 0V32")}${o("skin2", 0, 39, 6)}`)}${joint(19, -94, "z-b", `${l("blue", 12, "M0 0V32")}${o("skin2", 0, 39, 6)}`)}`));
const CAMEL = g("translate(-104 0) scale(1.05)", `${l("cameld", 9, "M-46-6V-60M34-6V-58")}${l("camel", 10, "M-34-4V-60M46-4V-58")}${p("camel", "M-62-58C-66-84-50-94-34-94C-26-120-4-124 6-96C20-126 40-118 44-92C62-90 66-96 74-122C78-142 92-150 108-144C120-140 126-134 122-126C112-122 102-124 96-118C92-88 84-62 56-52C20-44-30-44-62-58Z")}${p("cameld", "M-62-58C-30-50 20-54 60-70C70-76 80-90 84-100C82-76 76-60 56-52C20-44-30-44-62-58Z")}${l("cameld", 5, "M-62-76q-12 10-10 26")}${p("red", "M-40-92C-28-98-26-108-14-110C-4-108 0-96 6-94C14-96 16-108 26-110C36-108 38-96 46-92L42-66H-36Z")}${p("redd", "M-37-74H43L42-66H-36Z")}${l("ghost", 4, "M-36-82H44")}${o("navy", 102, -134, 2.8)}${p("camel", "M88-144l-2-12l10 8z")}`);
const TRAV = k("z-trav", `${CAMEL}${g("scale(.9)", `${l("skin", 9, "M-8 0V-20M8 0V-20")}${p("cream", "M-30-10C-26-70-22-108 0-108C22-108 26-70 30-10Q0-2-30-10Z")}${p("creamd", "M8-106C22-100 27-66 30-10Q18-6 6-6C16-50 16-84 8-106Z")}${p("teal", "M-24-62Q0-54 24-62L25-52Q0-44-25-52Z")}${joint(0, -106, "z-h", `${o("skin", 0, -18, 19)}${p("brown", "M-12-8Q0 4 14-8Q12 12 2 14Q-10 10-12-8Z")}${p("red", "M-24-16C-26-40-14-46 0-46C16-46 24-38 22-22Q0-32-24-16Z")}${p("redd", "M-24-18C-28-2-28 8-32 20Q-18 18-14 6Q-18-4-17-22Z")}${l("ghost", 4, "M-22-26Q0-38 21-28")}${o("navy", 4, -17, 2.4)}${o("navy", 14, -17, 2.4)}`)}${joint(-20, -94, "z-a", `${l("creamd", 13, "M0 0V30")}${o("skin", 0, 39, 6.5)}`)}${joint(20, -94, "z-b", `${l("cream", 13, "M0 0V32")}${o("skin", 0, 41, 6.5)}`)}`)}`);

/* ---------- The sand, which rises ---------- */
const BACK = `${p("sandl", "M-1200 452Q-300 430 300 446T1200 438T2600 450V1800H-1200Z")}${l("sand2", 5, "M120 474q40-10 80 0M980 468q46-10 92 0M330 482q26-7 52 0", ' opacity=".7"')}${shade("M-1200 452Q-300 430 300 446T1200 438T2600 450V1800H-1200Z")}`;
const RISE = `${p("sand", "M-1200 566C-600 540-160 580 240 566C420 560 520 574 640 572C740 570 780 534 870 536C980 540 1060 572 1300 560C1800 544 2200 570 2600 556V2100H-1200Z")}${p("sandl", "M716 562C764 554 800 536 868 538C930 540 980 556 1040 562C960 554 900 552 850 554C800 556 760 562 716 562Z", ' opacity=".8"')}${shade("M-1200 566C-600 540-160 580 240 566C420 560 520 574 640 572C740 570 780 534 870 536C980 540 1060 572 1300 560C1800 544 2200 570 2600 556V2100H-1200Z")}`;
const FRONT = `${p("sand2", "M-1200 606C-500 580 60 626 480 604C860 584 1200 624 1500 606S2300 590 2600 604V2100H-1200Z")}${l("sand3", 5, "M80 622q40-9 80 0M420 620q36-9 72 0M900 616q44-9 88 0", ' opacity=".7"')}${shade("M-1200 606C-500 580 60 626 480 604C860 584 1200 624 1500 606S2300 590 2600 604V2100H-1200Z")}`;
const LEVEL = k("z-level", `${p("sandl", "M-1200 452Q-300 446 300 450T1200 446T2600 452V2100H-1200Z")}${p("sand", "M-1200 494C-400 476 200 508 700 488S1700 498 2600 484V2100H-1200Z")}${p("sand2", "M-1200 552C-500 530 60 572 560 546S1500 566 2600 540V2100H-1200Z")}${l("sand3", 6, "M200 578q50-10 100 0M560 592q50-10 100 0M960 574q50-10 100 0M340 522q36-8 72 0M800 520q36-8 72 0M60 526q36-8 72 0M1130 526q36-8 72 0", ' opacity=".6"')}${shade("M-1200 452Q-300 446 300 450T1200 446T2600 452V2100H-1200Z")}`);

export const svg = `<svg class="z-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${SKY}${PYR}${CITY}${BACK}<g class="z-ruin">${KING}${LEGS}${STAND}${HEAD}${MAKER}</g><g class="z-rise">${RISE}</g><g class="z-front">${FRONT}</g>${LEVEL}
${TRAV}${MAN}${k("z-wind", l("sandl", 6, "M-60 500q80-26 150 0t150 0M420 540q70-24 130 0t130 0M860 480q80-26 150 0t150 0", ' opacity=".9"'))}</svg>`;

/* ---------- The style sheet ---------- */
const S = ".z-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, cls, css) => `${S}${at(n, ...xs)} ${cls}{${css}}`;
const BODY = { man: { alone: [10, -10, 0], hear: [12, -30, 0], look: [14, -14, -14], awe: [112, -112, -14], gone: [10, -10, 0] }, trav: { in: [10, -10, 0], tell: [70, -78, 0], point: [12, -152, -6], gone: [10, -10, 0], out: [10, -10, 0] } };
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")}}
${S}.is-still *{transition:none!important}
${S} g[class]{transition:transform .8s cubic-bezier(.3,.7,.3,1),opacity .6s}${S} :is(.z-gold,.z-dusk,.z-night,.z-stars,.z-shade,.z-sun,.z-moon,.z-rise,.z-front,.z-ruin,.z-level,.z-city,.z-king){transition:transform 1.3s cubic-bezier(.3,.6,.3,1),opacity 1s}${S} .z-lit{transition:opacity .6s}
:is(.z-gold,.z-dusk,.z-night,.z-stars,.z-shade,.z-moon,.z-city,.z-king,.z-legs,.z-stand,.z-head,.z-maker,.z-chips,.z-heart,.z-f1,.z-f2,.z-f3,.z-w1,.z-w2,.z-w3,.z-lit,.z-level,.z-wind){opacity:0}
${on("sky", ["gold"], ".z-gold", "opacity:1")}${on("sky", ["dusk"], ".z-dusk", "opacity:1")}${on("sky", ["night"], ":is(.z-night,.z-stars)", "opacity:1")}${on("sky", ["night"], ".z-shade", "opacity:.4")}${on("sky", ["dusk"], ".z-shade", "opacity:.14")}
.z-sun{transform:translate(430px,130px)}${on("sky", ["gold"], ".z-sun", "transform:translate(598px,96px) scale(1.9)")}${on("sky", ["dusk"], ".z-sun", "transform:translate(890px,382px)")}${on("sky", ["night"], ".z-sun", "transform:translate(960px,560px);opacity:0")}.z-moon{transform:translate(800px,420px)}${on("sky", ["night"], ".z-moon", "transform:translate(820px,140px);opacity:1")}${on("sky", ["night"], ".z-clouds", "opacity:0")}
.z-legs{transform:translateY(150px)}${on("legs", [1], ".z-legs", "opacity:1;transform:none")}.z-stand{transform:translateY(120px)}${on("stand", [1, 2], ".z-stand", "opacity:1;transform:none")}.z-head{transform:translateY(110px)}${on("head", [1, 2, 3, 4], ".z-head", "opacity:1;transform:none")}${[1, 2, 3].map((n) => on("head", [2, 3, 4].slice(n - 1), `.z-f${n}`, "opacity:1")).join("")}
${on("maker", [1, 2], ".z-maker", "opacity:.92;transform:none")}.z-maker{transform:translateY(30px)}${on("maker", [2], ".z-blow", "transform:rotate(56deg)")}${on("maker", [2], ".z-chips", "opacity:1")}${on("heart", [1], ".z-heart", "opacity:1")}
${[1, 2, 3].map((n) => `${S}${at("stand", 2)} .z-w${n}{opacity:1}${on("word", [1, 2, 3].slice(n - 1), `.z-w${n} .z-lit`, "opacity:1")}`).join("")}
.z-king{transform:translateY(20px)}${on("king", [1], ".z-king", "opacity:.86;transform:none")}.z-city{transform:translateY(60px)}${on("city", [1], ".z-city", "opacity:.8;transform:none")}
.z-rise{transform:translateY(12px)}${[1, 2, 3, 4, 5].map((n) => `${on("sand", [n], ".z-rise", `transform:translateY(${12 - 13 * n}px)`)}${on("sand", [n], ".z-front", `transform:translateY(${-6 * n}px)`)}`).join("")}
${on("far", [1], ".z-ruin", "transform:translate(299px,226px) scale(.52)")}${on("far", [1], ".z-level", "opacity:1")}${on("far", [1], ":is(.z-rise,.z-front)", "opacity:0")}
.z-man{transform:translate(560px,600px) scale(1.5)}${on("man", ["look", "awe"], ".z-man", "transform:translate(414px,608px)")}${on("man", ["gone"], ".z-man", "transform:translate(-420px,600px)")}
.z-trav{transform:translate(-460px,600px) scale(1.5)}${on("trav", ["in", "tell"], ".z-trav", "transform:translate(400px,598px) scale(1.5)")}${on("trav", ["point"], ".z-trav", "transform:translate(348px,602px)")}${on("trav", ["gone"], ".z-trav", "transform:translate(-520px,600px)")}
${["man", "trav"].map((w) => `${Object.entries(BODY[w]).map(([m, [a, b, h]]) => `${S}${at(w, m)} .z-${w}{--a:${a}deg;--b:${b}deg;--h:${h}deg}`).join("")}.z-${w} .z-a{transform:rotate(var(--a,10deg))}.z-${w} .z-b{transform:rotate(var(--b,-10deg))}.z-${w} .z-h{transform:rotate(var(--h,0deg))}`).join("")}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

/* ---------- The story ---------- */
const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
/* The lines are long, and a small phone with its keyboard up has room for one at a time. They are
   written here in pairs, as they are read, and each has a page of its own. */
const apart = (pages) => pages.flatMap((p) => p.lines.map((l, i) => ({ lines: [l], beats: p.beats.filter((x) => x.at[0] === i).map((x) => ({ ...x, at: [0, x.at[1]] })) })));
export const story = {
  id: "ozymandias", title: "Ozymandias", after: "Percy Bysshe Shelley", ages: "Age 12 and up", grain: "line", poem: true,
  about: "A traveller tells of a broken statue in the desert, and of the king who had it made.",
  start: { set: { man: "alone", trav: "out", legs: 0, stand: 0, head: 0, maker: 0, heart: 0, word: 0, king: 0, city: 0, sky: "day", sand: 0, far: 0 },
    look: "A man in a blue coat and a straw hat stands alone in a desert, under a high sun." },
  pages: apart([
    { lines: ["I met a traveller from an antique land,", "Who said\u2014\u201CTwo vast and trunkless legs of stone"], beats: [
      b(0, 3, { trav: "in", man: "hear" }, "A bearded traveller in a white robe comes to him, leading a camel.", "", "step"),
      b(1, 1, { trav: "tell" }, "The traveller spreads his hands and begins to tell what he saw."),
      b(1, 7, { legs: 1, stand: 1, trav: "point", man: "look" }, "Two great legs of gray stone rise on a block. Above the thigh there is nothing.", "Two broken legs of stone, many times the height of a man, stand in the desert. The traveller points up at them, and the man in the blue coat looks.", "stone")] },
    { lines: ["Stand in the desert.... Near them, on the sand,", "Half sunk a shattered visage lies, whose frown,"], beats: [
      b(0, 3, { stand: 2 }, "Three rows of signs are cut in the block.", "", "tap"),
      b(0, 8, { sand: 1 }, "A little sand has drifted against its foot.", "", "sand"),
      b(1, 5, { head: 1 }, "A huge stone face lies next to it, cracked, and buried to the chin.", "", "stone", 4),
      b(1, 7, { head: 2 }, "Its brows are drawn down.", "Two broken legs stand on a block cut with signs. Beside them a huge stone face lies half in the sand, cracked and frowning. The two men look on, small as toys.")] },
    { lines: ["And wrinkled lip, and sneer of cold command,", "Tell that its sculptor well those passions read"], beats: [
      b(0, 2, { head: 3 }, "There are hard lines about its mouth."),
      b(0, 7, { head: 4 }, "One corner of the mouth curls up.", "", "low"),
      b(1, 3, { maker: 1 }, "A golden shape appears at the face: the sculptor, long dead, with his hammer raised.", "The sculptor, all in gold like a figure made of light, stands on a small scaffold with his hammer raised over the stone face.", "gold")] },
    { lines: ["Which yet survive, stamped on these lifeless things,", "The hand that mocked them, and the heart that fed;"], beats: [
      b(0, 7, { maker: 2 }, "The hammer falls, and chips fly.", "", "tap"),
      b(1, 1, { maker: 1 }, "He lifts his hand again."), b(1, 4, { maker: 2 }, "He strikes.", "", "tap", 2),
      b(1, 9, { heart: 1 }, "A red heart shows in his breast.", "The golden sculptor strikes the stone face with his hammer, and a red heart shows in his breast.", "low", 5)] },
    { lines: ["And on the pedestal, these words appear:", "My name is Ozymandias, King of Kings;"], beats: [
      b(0, 3, { maker: 0, heart: 0 }, "The sculptor fades away."),
      b(0, 6, { word: 1 }, "The first row of signs on the block begins to shine.", "", "gold"),
      b(1, 3, { king: 1, sky: "gold" }, "The king himself stands on the stone legs, whole and golden, with his arms crossed. The sky turns red behind him.", "", "king"),
      b(1, 6, { word: 2 }, "The second row shines.", "The sky is red. The statue is whole again: a golden king with his arms crossed stands on the stone legs, with the sun behind his head.", "gold", 3)] },
    { lines: ["Look on my Works, ye Mighty, and despair!", "Nothing beside remains. Round the decay"], beats: [
      b(0, 3, { city: 1 }, "A golden city rises to the left and the right of him.", "", "king", 3),
      b(0, 7, { word: 3, man: "awe" }, "The last row shines, and the man in the blue coat throws up his hands.", "The golden king towers over a golden city of temples, pointed pillars, palms, and pyramids. Every row of signs on the block shines. The man in the blue coat has thrown up his hands."),
      b(1, 2, { king: 0, city: 0, word: 0, sky: "dusk", man: "look" }, "King and city are gone. The sun is setting on the broken legs.", "", "fall"),
      b(1, 5, { sand: 2 }, "The sand has come higher.", "It is evening. The two broken legs and the fallen face stand in the sand as before, and there is no city.", "sand")] },
    { lines: ["Of that colossal Wreck, boundless and bare", "The lone and level sands stretch far away.\u201D"], beats: [
      b(0, 3, { sand: 3 }, "It climbs the block and the fallen face.", "", "sand"),
      b(0, 6, { man: "gone", trav: "gone", sand: 4 }, "The two men are gone, and the camel with them."),
      b(1, 1, { sky: "night" }, "Night falls. The stars come out.", "", "low"),
      b(1, 4, { sand: 5 }, "The sand has the block now, and most of the face.", "", "sand"),
      b(1, 7, { far: 1 }, "From far away the great legs are two small stones.", "It is night in an empty desert. Far off, under the moon and the stars, the broken legs and the top of the stone head are small as pebbles, and the sand lies level all around them.", "rest")] },
  ]),
  cover: { man: "look", trav: "point", legs: 1, stand: 2, head: 4, maker: 0, heart: 0, word: 3, king: 1, city: 1, sky: "gold", sand: 1, far: 0 },
  sounds: {
    step: { ms: 130, parts: [["noise", { low: 480, ms: 60, peak: 0.1 }], ["noise", { low: 520, ms: 50, peak: 0.08, at: 75 }]] },
    stone: { ms: 390, parts: [["noise", { low: 260, ms: 370, peak: 0.2 }], ["tone", { from: 82, to: 70, ms: 340, peak: 0.12 }]] },
    sand: { ms: 390, parts: [["noise", { band: 2100, ms: 380, peak: 0.05 }]] },
    low: { ms: 380, parts: [["tone", { from: 196, to: 175, ms: 340, peak: 0.12, wave: "triangle" }]] },
    gold: { ms: 380, parts: [["tone", { from: 587, ms: 320, peak: 0.07 }], ["tone", { from: 880, ms: 260, peak: 0.05, at: 60 }]] },
    tap: { ms: 90, parts: [["tone", { from: 1050, to: 900, ms: 50, peak: 0.1 }], ["noise", { band: 2600, ms: 30, peak: 0.07 }]] },
    king: { ms: 1000, long: true, parts: [["tone", { from: 147, ms: 940, peak: 0.13, wave: "triangle" }], ["tone", { from: 220, ms: 840, peak: 0.1, wave: "triangle", at: 90 }], ["tone", { from: 294, ms: 700, peak: 0.08, wave: "triangle", at: 180 }]] },
    fall: { ms: 900, long: true, parts: [["tone", { from: 220, to: 73, ms: 820, peak: 0.13, wave: "triangle" }], ["noise", { low: 420, ms: 860, peak: 0.1 }]] },
    rest: { ms: 1200, long: true, parts: [["tone", { from: 294, ms: 1100, peak: 0.08 }], ["tone", { from: 440, ms: 900, peak: 0.05, at: 160 }]] },
  },
};
