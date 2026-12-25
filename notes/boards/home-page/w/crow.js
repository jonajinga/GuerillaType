/* Copied unchanged from art/stories/crow.mjs (the project's own picture story).
   Only this comment is added. */
/* The Crow and the Pitcher, after Aesop: the picture (plans/stories-and-courses.md, P1).

   One drawing that holds every part. Its root carries the state of the story as data
   attributes, and the style sheet below shows and moves the parts, so nothing is drawn again
   while a person types:

     data-fly      0 to 8   the crow's way across the land; at 8 the yard is in view
     data-pose     fly, land, see, lean, reach, sad, think, pick, drop, toss, sip, drink, full, rest
     data-open     0, 1     the front of the pitcher, and then the pitcher cut away
     data-pebbles  0 to 8   how many lie in the pitcher; the water stands by the same number
     data-drunk    0, 1     the water after she has had her fill
     data-bloom    0 to 6   the flowers that the spilled water wakes
     data-day      0 to 6   the sun, from noon to evening

   Every color is on the drawing's own root, so several can stand on one page, and data-by="day"
   keeps one by day in either theme, for print. An id begins with "~", which art/stories/shape.mjs
   makes unique for each drawing.

   Flat shapes, no outlines, two or three tones for each thing, light from the top left. Dark is
   the same yard by moonlight. A moving part turns about a joint: an outer group puts the joint
   in its place, and the group inside it, which has a class, turns about nought. */

const r1 = (n) => Math.round(n * 10) / 10;
const v = (n) => `var(--c-${n})`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
/* Selectors for "this number or more". */
const from = (name, n, max) => `:is(${Array.from({ length: max - n + 1 }, (_, i) => `[data-${name}="${n + i}"]`).join()})`;

/* ---------- Colors ---------- */
const LIGHT = { sky: "#BFE0DA", dusk: "#FBD3A4", sun: "#FFF4D2", glow: "rgba(255,244,210,.4)", star: "transparent", cloud: "#F1F7EC", far: "#DDECD6", hill: "#C9DDB0", hilld: "#B4CD9A", field: "#EBD596", fieldd: "#DDC27C", ground: "#E0BF78", groundd: "#C9A25B",
  leaf: "#7FA76B", leafd: "#5B8656", trunk: "#A87A4E", wall: "#FFF6E4", walld: "#EADBBF", roof: "#C8553A", roofd: "#A5412B", mortar: "#BDB09A", st1: "#E6DCC9", st2: "#D8CBB4", st3: "#F1EADB", cap: "#F6F0E3", capd: "#CFC2AB",
  gate: "#3E86AE", gated: "#2C6788", clay: "#D0693F", clayl: "#E58A5C", clayd: "#A24A2A", slip: "#FFE9C4", ink: "#26304E", in: "#7C3822", ind: "#6A2D1B", water: "#4FAFC9", waterl: "#B5E4E8", waterd: "#3C97B4",
  crow: "#232B49", crow2: "#435083", belly: "#333C64", crow3: "#5E6DA6", beak: "#F0A93A", beakd: "#CF8420", eye: "#FFF9E8", leg: "#CF8420", scarf: "#D8432F", scarfd: "#AC2F20", dry: "#C6A05A", stem: "#5B8656", red: "#D8432F", redd: "#AC2F20", gold: "#F2B632", pale: "#FFF6E4", liz: "#6FA24F", lizd: "#4C7C38", fire: "transparent" };
const DARK = { sky: "#24335E", dusk: "#4A3C74", sun: "#F6E7BC", glow: "rgba(246,231,188,.13)", star: "#F6E7BC", cloud: "#3A4C80", far: "#2E4270", hill: "#2C4A68", hilld: "#26415C", field: "#3A5A66", fieldd: "#314E5B", ground: "#34525C", groundd: "#294450",
  leaf: "#35695C", leafd: "#285048", trunk: "#6F5A4C", wall: "#AEB8CC", walld: "#8490AB", roof: "#8E4636", roofd: "#6F3428", mortar: "#46526E", st1: "#75819B", st2: "#66728E", st3: "#8792AA", cap: "#9BA6BC", capd: "#5A6682",
  gate: "#33698F", gated: "#264F70", clay: "#B65E3A", clayl: "#CC7A52", clayd: "#853F26", slip: "#EED9AE", ink: "#1A2344", in: "#4A2219", ind: "#3D1A13", water: "#3F9ABA", waterl: "#A4DAE4", waterd: "#2F7F9F",
  crow: "#0D1329", crow2: "#3F4F8A", belly: "#34437A", crow3: "#6A7CBD", beak: "#E3A03A", beakd: "#B87420", eye: "#FBF1D3", leg: "#B87420", scarf: "#C93F2E", scarfd: "#962A1D", dry: "#7D8069", stem: "#4B8268", red: "#D24C3A", redd: "#A03223", gold: "#E8B040", pale: "#E9E3D0", liz: "#6B9C5E", lizd: "#47744A", fire: "#FFE58A" };
const vars = (o) => Object.entries(o).map(([k, c]) => `--c-${k}:${c}`).join(";");

/* ---------- The pitcher: half its width at each height above the base ---------- */
const PX = 600, PY = 592, TOP = 304;
const PROFILE = [[0, 48], [14, 54], [66, 86], [120, 94], [170, 80], [212, 54], [246, 43], [276, 45], [304, 58]];
function half(t) {
  const p = PROFILE, n = p.length;
  if (t <= 0) return p[0][1];
  if (t >= TOP) return p[n - 1][1];
  let i = 0;
  while (t > p[i + 1][0]) i++;
  const slope = (k) => (p[Math.min(n - 1, k + 1)][1] - p[Math.max(0, k - 1)][1]) / (p[Math.min(n - 1, k + 1)][0] - p[Math.max(0, k - 1)][0]);
  const h = p[i + 1][0] - p[i][0], u = (t - p[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p[i][1] + (u3 - 2 * u2 + u) * h * slope(i) + (-2 * u3 + 3 * u2) * p[i + 1][1] + (u3 - u2) * h * slope(i + 1);
}
/* A band between two heights; `l` and `r` are how far in from the clay's edge each side runs,
   or, as a function, where it runs. */
function band(t0, t1, l = 0, r = l) {
  const ts = [], L = typeof l === "function" ? l : (t) => l - half(t), R = typeof r === "function" ? r : (t) => half(t) - r;
  for (let t = t0; t < t1; t += 9) ts.push(t);
  ts.push(t1);
  return `M${ts.map((t) => `${r1(R(t))} ${r1(-t)}`).join("L")}L${ts.slice().reverse().map((t) => `${r1(L(t))} ${r1(-t)}`).join("L")}Z`;
}
const WALL = 11, FLOOR = 13, HOLLOW = band(FLOOR, TOP, WALL);
/* How high the water stands with n pebbles in. */
const LEVELS = [52, 84, 112, 138, 164, 192, 224, 260, 294];
const DRUNK = 262;

/* ---------- Eight pebbles, each its own ---------- */
const PEB = [
  ["#C9CED6", "#9AA3B2", `<path fill="none" stroke="#FFF9E8" stroke-width="3.4" d="M-15-3Q0 4 15-4"/>`],
  ["#D98C6F", "#B2674E", `<g fill="#FBE3CB"><circle cx="-6" cy="-3" r="2.4"/><circle cx="3" cy="-6" r="1.9"/><circle cx="6" cy="1" r="2.2"/></g>`],
  ["#6F83A8", "#52658A", `<path fill="none" stroke="#C6D3EA" stroke-width="2.6" d="M-9-9Q-3 0-8 9M0-11Q6 0 1 11"/>`],
  ["#F4EBD8", "#D3C3A2", `<g fill="#A88F68"><circle cx="-7" cy="-2" r="1.7"/><circle cx="0" cy="-6" r="1.5"/><circle cx="5" cy="0" r="1.8"/><circle cx="-2" cy="3" r="1.4"/></g>`],
  ["#7FA08A", "#5E7F6B", `<path fill="none" stroke="#DCE9D2" stroke-width="3" d="M-16 1Q0-7 16 1"/>`],
  ["#B79BB8", "#927596", `<ellipse cx="-2" cy="-2" rx="7" ry="4.4" fill="none" stroke="#F0E2EE" stroke-width="2.4"/>`],
  ["#E3B75A", "#BE9038", `<path fill="none" stroke="#FFF1C9" stroke-width="2.8" d="M-13-6L-4 6M-4-10L6 6M6-9L13 2"/>`],
  ["#8B93A1", "#6A7281", `<path fill="#EFF2F5" d="M-4-8L-2-4L2-4L-1-1L0 3L-4 1L-8 3L-7-1L-10-4L-6-4Z"/>`],
];
const pebble = (i) => `<ellipse rx="17" ry="12.6" fill="${PEB[i][0]}"/><path fill="${PEB[i][1]}" d="M-16 3.6C-8 10 8 9.6 16.8 1.6C15.6 8.6 8.4 12.6 0 12.6C-7.6 12.6-14 9.4-16 3.6Z"/>${PEB[i][2]}`;
/* On the pier at her feet, in the order she takes them, the top of the pile first; and in the pitcher, as they come to rest. */
const OUT = [[782, 289], [818, 289], [853, 290], [728, 308], [764, 309], [800, 308], [836, 309], [871, 308]];
const IN = [[596, 567, 4], [562, 565, -10], [632, 566, 12], [579, 545, -6], [617, 544, 8], [545, 542, -22], [653, 541, 20], [598, 524, -3]];
const MOUTH = [600, 250];

/* ---------- Stones, laid by a small seeded chance so that every build lays them alike ---------- */
function stones(x0, x1, y0, y1, rows, seed, w = 58) {
  let s = seed, out = `<path fill="${v("mortar")}" d="M${x0} ${y0}H${x1}V${y1}H${x0}Z"/>`;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, h = (y1 - y0) / rows, by = { st1: "", st2: "", st3: "" };
  for (let r = 0; r < rows; r++) for (let x = x0 + 3; x < x1 - 8;) {
    let ww = w * (.6 + rnd() * .9);
    if (x1 - 3 - x - ww < w * .5) ww = x1 - 3 - x;
    const y = y0 + r * h + 2.5, hh = h - 5, q = Math.min(9, hh / 2.4), k = rnd();
    by[k < .45 ? "st1" : k < .75 ? "st2" : "st3"] += `M${r1(x + q)} ${r1(y + rnd() * 2)}H${r1(x + ww - q)}q${q} 0 ${q} ${q}V${r1(y + hh - q)}q0 ${q}-${q} ${q}H${r1(x + q)}q-${q} 0-${q}-${q}V${r1(y + q)}q0-${q} ${q}-${q}z`;
    x += ww + 5;
  }
  return out + Object.entries(by).map(([k, d]) => `<path fill="${v(k)}" d="${d}"/>`).join("");
}

/* ---------- The land ---------- */
const STARS = [[430, 120], [505, 210], [620, 100], [742, 150], [820, 90], [905, 190], [960, 120], [70, 130], [210, 90], [300, 230], [1060, 100], [1150, 210], [140, 300], [1010, 280], [-200, 150], [1420, 130], [390, 300]];
const cloud = (x, y, s) => `<path fill="${v("cloud")}" transform="translate(${x} ${y}) scale(${s})" d="M-90 24C-108 24-108-4-82-4C-80-34-38-44-22-20C-4-42 36-34 36-6C66-14 86 24 58 24Z"/>`;
const olive = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${v("trunk")}" d="M-9 4C-4-20-14-34-20-50L-8-54C-4-44 0-40 3-32C6-44 12-52 20-60L28-54C14-38 8-20 12 4Z"/><path fill="${v("leafd")}" d="M-62-66C-74-96-46-120-28-112C-20-140 24-146 36-120C62-126 78-98 62-78C54-54-46-46-62-66Z"/><path fill="${v("leaf")}" d="M-62-70C-72-98-46-120-28-112C-20-140 24-146 36-120C48-122 57-117 62-108C50-92 36-96 26-86C8-72-10-86-26-74C-40-64-56-62-62-70Z"/></g>`;
const cypress = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="${v("trunk")}" stroke-width="8" d="M0 4V-20"/><path fill="${v("leaf")}" d="M0-190C22-140 30-84 24-40C20-14-20-14-24-40C-30-84-22-140 0-190Z"/><path fill="${v("leafd")}" d="M0-190C22-140 30-84 24-40C20-14-8-16-12-26C14-50 16-120 0-190Z"/></g>`;
const house = (x, y, s, w = 60) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${v("wall")}" d="M0 0V-46H${w}V0Z"/><path fill="${v("walld")}" d="M${w - 18} 0V-46H${w}V0Z"/><path fill="${v("roof")}" d="M-7-44L${w / 2}-70L${w + 7}-44Z"/><path fill="${v("roofd")}" d="M${w / 2}-70L${w + 7}-44H${w - 18}Z"/><rect x="${w / 2 - 17}" y="-32" width="13" height="16" rx="6.5" fill="${v("gated")}"/></g>`;
const tuft = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})" fill="${v("dry")}" d="M-4 2C-8-14-16-24-28-32C-14-28-6-20-2-12C-4-26-6-36-12-46C-1-36 4-24 5-12C8-24 14-34 26-40C18-28 14-14 12 2Z"/>`;
const scarecrow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="${v("trunk")}" stroke-width="11" stroke-linecap="round" d="M0 30V-150M-92-112L92-122"/><path fill="${v("gate")}" d="M-84-126L82-136L84-104L34-98L40-24C14-14-20-14-42-22L-34-94L-82-96Z"/><path fill="${v("gated")}" d="M34-98L40-24C28-19 16-17 4-16L10-100L84-104L83-116Z"/><path fill="${v("gold")}" d="M-84-126L-104-136L-98-120L-112-112L-96-106L-102-94L-82-96ZM82-136L104-146L98-130L112-124L98-116L104-104L84-104Z"/><path fill="${v("slip")}" d="M-30-146C-36-186-20-200 2-200C24-200 36-182 30-150C16-138-16-136-30-146Z"/><path fill="${v("scarf")}" d="M-32-146C-12-134 14-136 32-150L36-138C16-122-14-120-34-132Z"/><path fill="${v("ink")}" d="M-15-172a5 5 0 1 0 10 0a5 5 0 1 0-10 0M9-174a5 5 0 1 0 10 0a5 5 0 1 0-10 0"/><path fill="none" stroke="${v("ink")}" stroke-width="4" stroke-linecap="round" d="M-10-156Q4-148 16-158"/><path fill="${v("roofd")}" d="M-56-186C-20-200 26-204 58-194L56-184C24-192-20-188-52-176Z"/><path fill="${v("roof")}" d="M-34-190C-34-222-14-236 6-234C28-232 36-216 36-196C14-200-14-198-34-190Z"/><rect x="-28" y="-72" width="24" height="24" rx="3" fill="${v("scarf")}" transform="rotate(-6 -16 -60)"/></g>`;
/* A well gone dry, its bucket on its side. */
const dryWell = `<g transform="translate(2130 640)"><path stroke="${v("trunk")}" stroke-width="13" stroke-linecap="round" d="M-74-60V-196M74-60V-196"/><path fill="${v("roof")}" d="M-112-184L0-250L112-184Z"/><path fill="${v("roofd")}" d="M0-250L112-184H34Z"/><path stroke="${v("trunk")}" stroke-width="9" stroke-linecap="round" fill="none" d="M-74-140H92V-122"/><path fill="${v("cap")}" d="M-104-84H104V-64H-104Z"/>${stones(-94, 94, -66, 4, 3, 77, 40)}<g transform="translate(-150-14) rotate(-72)"><path fill="${v("clay")}" d="M-24-24H24L18 24H-18Z"/><path fill="${v("clayd")}" d="M6-24H24L18 24H6Z"/><path fill="none" stroke="${v("ink")}" stroke-width="4" d="M-24-24C-20-54 20-54 24-24"/></g></g>`;

const FAR = `<path fill="${v("far")}" d="M-1200 420Q-900 380-600 408T-60 396Q160 352 380 398T820 388Q1080 344 1300 392T1900 384T2600 400V720H-1200Z"/>
<path fill="${v("hill")}" d="M-1200 470Q-700 420-320 462T240 452Q520 420 760 446T1240 430Q1500 396 1760 446T2600 440V720H-1200Z"/>${house(150, 438, .9)}${house(206, 446, 1.05, 74)}${house(292, 450, .8)}${cypress(136, 452, .52)}${cypress(352, 456, .44)}${house(960, 442, .9)}${house(1016, 440, .72, 80)}${cypress(1090, 440, .5)}${house(1380, 428, 1)}${cypress(1360, 434, .6)}${cypress(1470, 432, .46)}`;
const MID = `<path fill="${v("hilld")}" d="M-1200 520Q-700 480-240 512T420 500Q700 476 960 500T1500 488T2600 500V720H-1200Z"/>${olive(60, 536, .92)}${olive(424, 530, .8)}${olive(1010, 524, .74)}${olive(1180, 532, 1)}${olive(1660, 528, .9)}
<path fill="${v("field")}" d="M-1200 552Q-500 528 0 544T1100 538T2600 548V760H-1200Z"/><path fill="${v("fieldd")}" d="M-1200 586Q-400 566 100 580T1200 574T2600 584V760H-1200Z"/>${scarecrow(1370, 600, .92)}${list(9, (i) => tuft(1180 + i * 88 + (i % 3) * 17, 606 - (i % 2) * 20, (i % 2 ? -1 : 1) * .72))}`;

/* ---------- The yard ---------- */
const plank = (x) => `<path fill="${v("gate")}" d="M${x} 640V432Q${x + 19} 404 ${x + 38} 432V640Z"/><path fill="${v("gated")}" d="M${x + 28} 640V417Q${x + 34} 424 ${x + 38} 432V640Z"/>`;
const ivy = [[892, 352, 1], [878, 378, .8], [896, 396, 1.05], [880, 424, .9], [897, 446, .8], [884, 470, .95], [894, 494, .7], [906, 372, .8], [908, 424, .75]].map(([x, y, s], i) => `<path fill="${v(i % 3 === 1 ? "leaf" : "leafd")}" transform="translate(${x} ${y}) rotate(${i * 47 % 70 - 35}) scale(${s})" d="M0-15C5-20 13-16 13-8C20-6 20 4 12 8C8 14 2 14 0 20C-2 14-8 14-12 8C-20 4-20-6-13-8C-13-16-5-20 0-15Z"/>`).join("");
const YARD = `<g>
<path fill="${v("ground")}" d="M-1200 634H2700V1600H-1200Z"/>${dryWell}
<g>${list(6, (i) => plank(906 + i * 41))}<path fill="${v("gated")}" d="M900 472H1156V490H900ZM900 578H1156V596H900Z"/>${stones(1150, 1206, 420, 640, 7, 31, 34)}<rect x="1140" y="402" width="76" height="22" rx="7" fill="${v("cap")}"/></g>
${stones(-1200, 712, 598, 646, 2, 1234)}<path fill="${v("cap")}" d="M-1200 586H712V602H-1200Z"/><path fill="${v("capd")}" d="M-1200 599H712V605H-1200Z"/>
${stones(702, 900, 340, 648, 9, 4242, 52)}<path fill="${v("capd")}" opacity=".5" d="M866 340H900V648H866Z"/>
<rect x="690" y="320" width="222" height="26" rx="8" fill="${v("cap")}"/><path fill="${v("capd")}" d="M690 337H912V338Q912 346 904 346H698Q690 346 690 338Z"/>${ivy}
<path fill="${v("groundd")}" d="M-1200 644H900L968 672H-1200Z" opacity=".55"/>
<g fill="${v("groundd")}"><path d="M250 700l40-8 22 10-34 4zM1010 706l52-6 18 8-44 6zM1330 690l60-8 20 9-52 6zM1800 704l44-7 26 9-46 5z"/></g>
${[[96, 684, 1.1], [292, 672, -1], [986, 676, 1], [1120, 690, -1.1], [1296, 676, 1], [1700, 684, -1.1], [1850, 672, 1], [1990, 690, 1.1], [2290, 678, -1]].map((t) => tuft(...t)).join("")}</g>`;

/* ---------- The pitcher ---------- */
const zig = (t, h, n) => { const w = half(t) - 5, s = 2 * w / n; return `<path fill="${v("slip")}" d="${list(n, (i) => `M${r1(-w + i * s + 1)} ${-t}L${r1(-w + (i + .5) * s)} ${-t - h}L${r1(-w + (i + 1) * s - 1)} ${-t}Z`)}"/>`; };
const ring = (t, h, c = "slip") => `<path fill="${v(c)}" d="${band(t, t + h, 0)}"/>`;
/* On the front: a painted bird between two bands, as a potter would have it. */
const FRONT = `<path fill="${v("clay")}" d="${band(0, TOP)}"/><path fill="${v("clayl")}" d="${band(24, 262, 9, (t) => -half(t) * .56)}"/><path fill="${v("clayd")}" d="${band(0, TOP, (t) => half(t) * .58, 0)}"/>
${ring(62, 5)}${zig(70, 15, 13)}${ring(154, 5)}${zig(134, 15, 13)}${ring(163, 9, "ink")}${ring(228, 5)}${ring(238, 8, "ink")}${ring(251, 5)}${ring(286, 9, "ink")}
<path fill="${v("ink")}" d="M-34-112C-20-128 6-126 16-112C26-116 36-114 46-104C32-104 26-98 14-94C-4-90-22-96-34-112ZM-6-112C0-124 12-128 24-130C20-120 14-112 6-108Z"/><circle cx="-24" cy="-111" r="2.6" fill="${v("slip")}"/><path fill="${v("ink")}" d="M-62-102q6-10 12 0q-6 10-12 0zM54-124q5-8 10 0q-5 8-10 0z"/>`;
const PITCHER = `<g transform="translate(${PX} ${PY})">
<ellipse cx="46" cy="4" rx="92" ry="9" fill="${v("capd")}"/>
<path fill="none" stroke="${v("clayd")}" stroke-width="20" stroke-linecap="round" d="M-46-276C-112-300-140-214-82-150"/><path fill="none" stroke="${v("clay")}" stroke-width="13" stroke-linecap="round" d="M-47-279C-110-301-139-217-84-153"/><path fill="none" stroke="${v("slip")}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13" d="M-60-281C-108-288-128-222-90-164"/>
<path fill="${v("clay")}" d="${band(0, TOP)}"/><path fill="${v("clayd")}" d="${band(0, TOP, (t) => half(t) - 15, 0)}"/><path fill="${v("clayd")}" d="${band(0, 7)}"/>
<path fill="${v("in")}" d="${HOLLOW}"/><path fill="${v("ind")}" d="${band(FLOOR, TOP, (t) => half(t) * .3, WALL)}"/>
<g clip-path="url(#~hollow)"><g class="c-water"><path fill="${v("water")}" d="M-130 0H130V340H-130Z"/><path fill="${v("waterd")}" d="M34 0H130V340H34Z"/><path fill="${v("waterl")}" d="M-130 0H130V8H-130Z"/><g class="c-ripple"><path fill="${v("pale")}" d="M-26 0Q0-9 26 0Q0 5-26 0Z"/></g></g></g>
</g>`;
const FACE = `<g transform="translate(${PX} ${PY})"><g class="c-front">${FRONT}</g></g>`;
const LIP = `<g transform="translate(${PX} ${PY})"><path fill="${v("clayl")}" d="M-64-${TOP}a9 9 0 0 1 0-15H64a9 9 0 0 1 0 15Z" transform="translate(0 6)"/><path fill="${v("clayd")}" d="M24-${TOP + 15}H64a9 9 0 0 1 0 15H24Z" transform="translate(0 6)"/></g>`;

/* ---------- The crow ----------
   She faces left. Nought is between her feet, on the pier; her hip is the joint of the body,
   and her neck the joint of the head. */
const FX = 726, FY = 322;
const WINGUP = "M-40-40C-58-104-34-176 34-226C40-214 40-202 35-192C50-204 66-208 80-206C78-192 72-180 62-172C78-178 92-178 104-174C98-160 88-150 76-144C90-146 102-143 112-138C102-124 88-116 74-112C86-110 94-106 102-100C84-82 66-64 46-36C22-14-26-14-40-40Z";
const HEAD = `<g class="c-jaw"><path fill="${v("beakd")}" d="M-26-22L-84-14C-70-2-46 2-20-6Z"/></g><g class="c-bite">${list(8, (i) => `<g class="c-b c-b${i + 1}">${pebble(i)}</g>`)}</g>
<path fill="${v("crow")}" d="M22-64C34-72 46-74 58-72C50-66 46-62 44-57C54-58 62-55 68-50C58-48 50-44 46-38L20-30Z"/>
<circle cx="0" cy="-32" r="41" fill="${v("crow")}"/><path fill="${v("crow2")}" d="M-41-32A41 41 0 0 1 15-70C-8-66-26-54-32-30Z"/>
<path fill="${v("beak")}" d="M-24-50C-52-56-84-44-104-14C-82-22-52-20-22-14C-32-26-32-40-24-50Z"/><path fill="${v("beakd")}" d="M-104-14C-82-22-52-20-22-14C-24-17-26-20-27-24C-54-30-84-26-104-14Z"/>
<g class="c-eye"><circle cx="-7" cy="-40" r="15" fill="${v("eye")}"/><g class="c-pupil"><circle cx="-10" cy="-39" r="8" fill="${v("ink")}"/><circle cx="-13" cy="-43" r="2.8" fill="${v("eye")}"/></g>
<g clip-path="url(#~eye)"><g class="c-lid"><path fill="${v("crow2")}" d="M-28-90H14V-56H-28Z"/></g></g></g><path class="c-smile" fill="none" stroke="${v("eye")}" stroke-width="5" stroke-linecap="round" d="M-21-36Q-8-52 6-37"/>`;
const CROW = `<g transform="translate(${FX} ${FY})"><g class="c-crow">
<g class="c-legs"><path fill="none" stroke="${v("leg")}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" d="M-6-42L-12-4M-30-3H2M18-42L22-4M6-3H36"/></g>
<g class="c-tuck"><path fill="none" stroke="${v("leg")}" stroke-width="7" stroke-linecap="round" d="M30-44L58-24M46-48L74-30"/></g>
<g transform="translate(6-56)"><g class="c-body"><g class="c-breath">
<g transform="translate(-8-26)"><g class="c-wing c-wingb"><path fill="${v("crow")}" d="${WINGUP}"/></g></g>
<path fill="${v("crow")}" d="M52-34L186 18L176 28L190 36L172 42L178 54L46 28Z"/>
<path fill="${v("crow")}" d="M-94-84C-108-46-100 2-62 26C-30 46 24 42 58 22C78 10 92 4 104 2L92-30C62-46 18-60-20-96C-38-116-84-114-94-84Z"/><path class="c-belly" fill="${v("belly")}" d="M-99.7-35.8C-96.8-11.4-84.8 11.6-62 26C-30 46 24 42 58 22C6 32-62 18-99.7-35.8Z"/>
<g class="c-fold"><path fill="${v("crow2")}" d="M-50-52C-30-82 26-64 72-24L156 30C132 36 116 36 104 32C100 40 84 40 70 34C62 42 44 40 34 32C2 32-26 16-42-8C-52-24-56-40-50-52Z"/><path fill="${v("crow3")}" d="M-50-52C-30-82 26-64 72-24C40-38 2-46-22-40C-36-36-46-42-50-52Z"/><path fill="none" stroke="${v("crow")}" stroke-width="4" stroke-linecap="round" d="M8-14C40-4 72 12 104 32M-6 4C24 10 48 20 70 34M-14 18C4 20 20 24 34 32"/></g>
<g transform="translate(-58-86)"><g class="c-head">${HEAD}</g></g>
<g transform="translate(-34-74)"><g class="c-tails"><path fill="${v("scarfd")}" d="M0-8C24-14 50-6 74 12L66 20L72 30C48 24 20 18-2 10Z"/><path fill="${v("scarf")}" d="M0-4C20 2 40 18 52 42L42 44L40 54C22 40 6 26-6 10Z"/></g></g>
<path fill="${v("scarf")}" d="M-104-84C-96-64-60-52-24-76C-18-80-14-88-18-96C-46-72-80-76-98-98C-106-98-108-92-104-84Z"/><path fill="${v("scarfd")}" d="M-40-68C-34-71-29-73-24-76C-18-80-14-88-18-96C-26-89-34-85-42-83Z"/>
<g transform="translate(-8-26)"><g class="c-wing c-wingf"><path fill="${v("crow2")}" d="${WINGUP}"/><path fill="${v("crow3")}" d="M-40-40C-58-104-34-176 34-226C10-170-6-100 8-26C-12-20-32-24-40-40Z"/><path fill="none" stroke="${v("crow")}" stroke-width="4" stroke-linecap="round" d="M35-192C24-150 22-110 26-70M62-172C48-136 40-106 40-76M76-144C62-118 54-96 52-72"/></g></g>
</g></g></g></g></g>`;

/* ---------- What the water wakes ---------- */
const petals = (kind) => kind === "poppy" ? `<path fill="${v("redd")}" d="M-24-2C-30-24-12-36 0-28C12-36 30-24 24-2C16 14-16 14-24-2Z"/><path fill="${v("red")}" d="M-24-4C-28-24-12-34-2-24C8-14 6 4-4 10C-14 10-22 6-24-4ZM24-4C28-22 16-32 8-28C16-16 14 0 6 10C16 8 22 4 24-4Z"/><circle cy="-2" r="7" fill="${v("ink")}"/>`
  : `<g fill="${v(kind === "daisy" ? "pale" : "gold")}">${list(8, (i) => `<ellipse rx="7" ry="13" transform="rotate(${i * 45}) translate(0-16)"/>`)}</g><circle r="9" fill="${v(kind === "daisy" ? "gold" : "roofd")}"/>`;
const FLOWERS = [[470, 690, 76, "poppy", 1], [664, 696, 64, "daisy", 2], [548, 700, 88, "gold", 3], [402, 698, 60, "daisy", 4], [786, 692, 88, "poppy", 5], [866, 700, 66, "gold", 6], [610, 706, 54, "poppy", 4], [726, 706, 52, "gold", 2], [936, 698, 84, "poppy", 4], [330, 702, 74, "poppy", 3], [240, 694, 60, "gold", 5], [1010, 704, 62, "daisy", 5], [1080, 698, 80, "gold", 6], [160, 702, 70, "daisy", 6]];
const flower = ([x, y, h, kind, at]) => `<g transform="translate(${x} ${y})"><g class="c-fl c-f${at}"><path fill="none" stroke="${v("dry")}" stroke-width="5" stroke-linecap="round" d="M0 0C2 ${r1(-h * .4)} 8 ${r1(-h * .55)} 26 ${r1(-h * .5)}"/><path fill="${v("dry")}" d="M20 ${r1(-h * .56)}q16-2 14 16q-14 2-14-16z"/></g><g class="c-up c-f${at}"><path fill="none" stroke="${v("stem")}" stroke-width="6" stroke-linecap="round" d="M0 0C-4 ${r1(-h * .4)} 4 ${r1(-h * .7)} 0 ${-h}"/><path fill="${v("stem")}" d="M0-8C-22-10-30-26-30-38C-12-34-2-24 0-8ZM1-16C18-18 28-30 28-42C12-38 2-30 1-16Z"/><g transform="translate(0 ${-h})">${petals(kind)}</g></g></g>`;
const SPILL = `<g class="c-spill"><path fill="${v("water")}" d="M536 592C540 584 662 584 668 592C700 594 690 604 664 603H652C652 616 654 624 650 632C646 638 640 634 640 626V603H548C548 612 550 618 546 622C541 626 537 620 537 612V603C512 602 514 594 536 592Z"/><path fill="${v("waterl")}" d="M544 592C574 587 626 587 656 592C626 595 574 595 544 592Z"/></g><g class="c-trick"><path fill="${v("water")}" d="M539 292C532 300 536 322 542 344C534 340 526 322 528 300ZM541 356a6 8 0 1 0 1 0z"/></g>`;
const LIZARD = `<g transform="translate(436 588)"><g class="c-liz"><g transform="scale(1.25)"><path fill="none" stroke="${v("lizd")}" stroke-width="7" stroke-linecap="round" d="M-30-6L-40 0M14-6L24 0"/><path fill="${v("liz")}" d="M44-12C52-26 34-32 22-24C6-26-14-24-30-18C-54-12-66-20-60-34C-58-40-66-42-69-36C-80-12-56 0-30-2C-10 0 14-2 26-6C34-2 40-4 44-12Z"/><path fill="${v("lizd")}" d="M-30-18C-14-24 6-26 22-24C6-20-14-16-34-12C-54-8-68-16-69-30C-64-20-50-14-30-18Z"/><circle cx="33" cy="-19" r="4" fill="${v("ink")}"/></g></g></g>`;
const FLUTTER = `<g class="c-flies">${[[470, 540, "red"], [560, 214, "gold"], [956, 380, "pale"]].map(([x, y, c], i) => `<g transform="translate(${x} ${y}) rotate(${[-16, 14, 8][i]})"><path fill="${v(c)}" d="M0 0C-6-20-26-22-24-6C-23 2-12 4 0 2C12 4 23 2 24-6C26-22 6-20 0 0ZM0 2C-10 2-18 8-14 16C-10 22-2 14 0 4C2 14 10 22 14 16C18 8 10 2 0 2Z"/><path stroke="${v("ink")}" stroke-width="4" stroke-linecap="round" d="M0-4V12"/></g>`).join("")}</g><g class="c-flies" fill="${v("fire")}">${[[430, 500], [520, 640], [690, 660], [820, 600], [930, 470], [1040, 560], [300, 560], [180, 470], [960, 330]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 5 : 7}"/>`).join("")}</g>`;

const PEBBLES = `<g>${list(8, (i) => `<g class="c-peb c-p${i + 1}" style="--x:${IN[i][0]}px;--y:${IN[i][1]}px;--r:${IN[i][2]}deg;--ox:${OUT[i][0]}px;--oy:${OUT[i][1]}px"><g>${pebble(i)}</g></g>`)}</g>`;

const DEFS = `<defs><clipPath id="~hollow"><path d="${HOLLOW}"/></clipPath><clipPath id="~eye"><circle cx="-7" cy="-40" r="16"/></clipPath></defs>`;

export const svg = `<svg class="c-pic" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}
<path fill="${v("sky")}" d="M-1200-900H2400V1600H-1200Z"/><path class="c-dusk" fill="${v("dusk")}" d="M-1200-900H2400V1600H-1200Z"/>
<g class="c-stars" fill="${v("star")}">${STARS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3 : 5}"/>`).join("")}</g>
<g class="c-sun"><circle cx="446" cy="172" r="92" fill="${v("glow")}" class="c-glow"/><circle cx="446" cy="172" r="60" fill="${v("sun")}"/></g>
<g class="c-far">${cloud(250, 190, .9)}${cloud(980, 150, 1.05)}${cloud(1300, 250, .8)}${FAR}</g><g class="c-mid">${MID}</g>
<g class="c-near">${YARD}${LIZARD}${PITCHER}
${FACE}${SPILL}</g>
${CROW}
<g class="c-near">${LIP}${PEBBLES}${FLOWERS.map(flower).join("")}</g>${FLUTTER}</svg>`;

/* ---------- The style sheet: each state, and the way from one to the next ---------- */
const POSES = {
  /*        body  head  jaw  dx   dy   tails lid pupil */
  fly:   { b: -46, h: 30, j: 0, x: -20, y: 62, t: -14, l: 6 },
  land:  { b: -13, h: 13, j: 0, t: 6, l: 12 },
  see:   { b: -18, h: -12, j: 10, t: 4, l: 0 },
  lean:  { b: -36, h: -42, j: 0, t: 24, l: 0 },
  reach: { b: -55, h: -42, j: 5, y: -14, t: 50, l: 0 },
  sad:   { b: -8, h: -22, j: 0, t: 0, l: 20 },
  think: { b: -14, h: 24, j: 0, t: 4, l: 0 },
  pick:  { b: -15, h: -36, j: 9, t: 22, l: 0 },
  drop:  { b: -19, h: -36, j: 11, t: 26, l: 0 },
  toss:  { b: -19, h: -36, j: 11, t: 26, l: 0 },
  sip:   { b: -46, h: -48, j: 6, t: 36, l: 8 },
  drink: { b: -53, h: -42, j: 4, y: -12, t: 46, l: 0 },
  full:  { b: -4, h: 26, j: 14, t: -4, l: 0 },
  rest:  { b: -10, h: 8, j: 0, t: 2, l: 0 },
};
const HAPPY = ["drink", "full", "rest"];
const S = ".c-pic";
const pose = (p) => `[data-pose="${p}"]`;
/* Movement, which only a state that has just changed forward has: the player puts is-live on the
   root for it, never with motion reduced. A pebble falls from her beak (drop), or goes from the
   wall by her beak (toss); the water answers when it lands; she nods. Names go by turns, odd and
   even, so that the same movement can begin again. */
const L = `${S}.is-live`, odd = (n) => (n % 2 ? "a" : "b");
const MOVES = `${L} .c-water{transition-delay:.26s}${L} .c-front{transition-duration:.9s}${L} .c-liz{transition-duration:1.4s}
${Array.from({ length: 8 }, (_, i) => `${L}[data-pebbles="${i + 1}"]${pose("drop")} .c-p${i + 1}{animation:c-fall .46s cubic-bezier(.5,0,.8,.6)}${L}[data-pebbles="${i + 1}"]${pose("toss")} .c-p${i + 1}{animation:c-toss .62s linear}${L}[data-pebbles="${i + 1}"]:is(${pose("drop")},${pose("toss")}) .c-ripple{animation:c-ring-${odd(i)} .5s .36s ease-out}${L}[data-pebbles="${i + 1}"]${pose("toss")} .c-breath{animation:c-nod-${odd(i)} .5s ease-out}`).join("")}
${L}[data-day="6"] .c-flies{transition-duration:1.2s}
@keyframes c-fall{0%{transform:translate(${MOUTH[0] - 14}px,${MOUTH[1] + 28}px)}}
@keyframes c-toss{0%{transform:translate(var(--ox),var(--oy))}26%{transform:translate(${MOUTH[0] + 50}px,${MOUTH[1] - 22}px)}42%{transform:translate(${MOUTH[0]}px,${MOUTH[1] + 30}px);animation-timing-function:cubic-bezier(.5,0,.8,.6)}}
${["a", "b"].map((k) => `@keyframes c-ring-${k}{0%{opacity:.9;transform:scale(.3,1)}100%{opacity:0;transform:scale(2.6,1.3)}}@keyframes c-nod-${k}{0%{transform:rotate(9deg) translate(8px,-8px)}55%{transform:rotate(-4deg)}}`).join("")}`;
export const css = `${S}{${vars(LIGHT)}}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([k, c]) => [k, c === DARK[k] ? c : `light-dark(${c},${DARK[k]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("sky")};--b:0deg;--h:0deg;--j:0deg;--x:0px;--y:0px;--t:0deg;--l:0px;--w:0;--go:0}
${S}.is-still *{transition:none!important}
${S} :is(.c-near,.c-mid,.c-far,.c-sun,.c-crow,.c-body,.c-head,.c-jaw,.c-lid,.c-tails,.c-water,.c-wing,.c-up,.c-fl,.c-front,.c-fold,.c-legs,.c-tuck,.c-dusk,.c-spill,.c-trick,.c-flies,.c-glow,.c-eye,.c-smile,.c-breath,.c-liz){transition:transform var(--ms,.5s) cubic-bezier(.3,.7,.3,1),opacity .4s}
${Array.from({ length: 9 }, (_, n) => `${S}[data-fly="${n}"]{--go:${r1(1 - n / 8) || 0};--bob:${(n % 2 ? 14 : -8) - Math.max(0, n - 4) * 14}px;--flap:${n % 2 ? -.62 : .82};--flapr:${n % 2 ? 14 : 0}deg}${n === 8 ? `${S}[data-fly="8"]:not([data-pose="fly"]){--bob:0px}` : ""}`).join("")}
.c-near{transform:translateX(calc(var(--go)*-1250px))}.c-mid{transform:translateX(calc(var(--go)*-900px))}.c-far{transform:translateX(calc(var(--go)*-240px))}
${Object.entries(POSES).map(([k, o]) => `${S}${pose(k)}{--b:${o.b}deg;--h:${o.h}deg;--j:${-o.j}deg;--x:${o.x || 0}px;--y:${o.y || 0}px;--t:${o.t}deg;--l:${o.l}px}`).join("")}
.c-crow{transform:translate(var(--x),calc(var(--y) + var(--bob,0px)))}.c-body{transform:rotate(var(--b))}.c-head{transform:rotate(var(--h))}.c-jaw{transform:rotate(var(--j))}.c-tails{transform:rotate(calc(var(--t) - var(--b)*.55))}.c-lid{transform:translateY(var(--l))}
.c-smile,.c-tuck,.c-wing{opacity:0}${S}:is(${HAPPY.map(pose)}) .c-smile{opacity:1}${S}:is(${HAPPY.map(pose)}) .c-eye{opacity:0}
.c-wingf{transform:rotate(26deg) scale(.5)}.c-wingb{transform:rotate(40deg) scale(.5)}
${S}${pose("fly")} :is(.c-tuck,.c-wing){opacity:1}${S}${pose("fly")} :is(.c-legs,.c-fold){opacity:0}
${S}${pose("fly")} .c-wingf{transform:rotate(calc(34deg + var(--flapr,0deg))) scale(.86,calc(var(--flap,1)*.86))}${S}${pose("fly")} .c-wingb{transform:rotate(calc(66deg + var(--flapr,0deg))) scale(.8,calc(var(--flap,1)*.78))}
${S}${pose("reach")} .c-wing{opacity:1}${S}${pose("reach")} .c-fold{opacity:0}${S}${pose("reach")} .c-wingf{transform:rotate(64deg) scale(.68)}${S}${pose("reach")} .c-wingb{transform:rotate(96deg) scale(.62)}
${S}${pose("full")} .c-breath,${S}${pose("rest")} .c-breath{transform:scale(1.05,1.09)}
${S}[data-open="1"] .c-front{opacity:0}
.c-water{transform:translateY(${-LEVELS[0]}px)}${LEVELS.slice(1).map((y, i) => `${S}[data-pebbles="${i + 1}"] .c-water{transform:translateY(${-y}px)}`).join("")}${S}[data-drunk="1"] .c-water{transform:translateY(${-DRUNK}px)}
.c-ripple,.c-b{opacity:0}.c-b{transform:translate(-88px,-10px) scale(.9)}
.c-peb{transform:translate(var(--ox),var(--oy))}${Array.from({ length: 8 }, (_, i) => `${S}${from("pebbles", i + 1, 8)} .c-p${i + 1}{transform:translate(var(--x),var(--y)) rotate(var(--r))}`).join("")}
${Array.from({ length: 8 }, (_, i) => `${S}${pose("pick")}[data-pebbles="${i}"] .c-b${i + 1}{opacity:1}${S}${pose("pick")}[data-pebbles="${i}"] .c-p${i + 1}{opacity:0}`).join("")}
${Array.from({ length: 6 }, (_, i) => `${S}[data-day="${i + 1}"]{--d:${r1((i + 1) / 6 * 100) / 100}}`).join("")}
.c-sun{transform:translate(calc(var(--d,0)*-28px),calc(var(--d,0)*236px))}.c-dusk{opacity:calc(var(--d,0)*var(--d,0)*.95)}
.c-up{transform:scale(.2);opacity:0}.c-spill,.c-trick,.c-flies{opacity:0}
${Array.from({ length: 6 }, (_, i) => `${S}${from("bloom", i + 1, 6)} .c-up.c-f${i + 1}{transform:none;opacity:1}${S}${from("bloom", i + 1, 6)} .c-fl.c-f${i + 1}{transform:scale(.7);opacity:0}`).join("")}
${S}:is(${pose("drink")},[data-drunk="1"]) :is(.c-spill,.c-trick){opacity:1}${S}[data-bloom="6"] .c-flies{opacity:1}
.c-liz{transform:translateX(-1400px)}${S}[data-drunk="1"] .c-liz{transform:translateX(28px)}
${MOVES}`;

/* Which part of the land each place shows: beside the words on a computer, above them on a phone. */
export const boxes = { wide: "-30 84 1260 630", narrow: "364 84 630 630", cover: "250 84 840 630" };

/* ---------- The story ----------
   A beat: when this word is typed right, the picture takes this state (`set`), and `say` tells
   what just happened. `look` tells the whole picture as it then stands, for Describe the picture
   and Words only. A small change, such as a wingbeat, needs no sentence of its own. */
const flown = (n, more = {}) => ({ at: [0, n - 1], set: { fly: n, ...more.set }, ...(more.say ? { say: more.say } : {}), ...(more.look ? { look: more.look } : {}) });
const b = (line, word, set, say, look) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
export const story = {
  id: "crow", title: "The Crow and the Pitcher", after: "Aesop", ages: "Age 7 and up", grain: "word",
  about: "A thirsty crow, a tall pitcher, and eight pebbles.",
  start: { set: { fly: 0, pose: "fly", open: 0, pebbles: 0, drunk: 0, bloom: 0, day: 0 },
    look: "A dry field under a wide sky, with houses on a far hill. A crow in a red scarf flies over a scarecrow and a well with no water." },
  pages: [
    { lines: ["A crow flew far in the summer heat."], beats: [
      flown(1), flown(2, { say: "The crow beats her wings." }), flown(3), flown(4, { say: "The scarecrow and the dry well fall behind." }), flown(5), flown(6), flown(7),
      flown(8, { set: { day: 1 }, say: "She comes to a yard with a stone wall.", look: "A yard with a stone wall, a blue gate, and a row of wilted flowers. A tall painted pitcher stands on the wall. The crow is about to land." })] },
    { lines: ["She found a pitcher with a little water."], beats: [
      b(0, 1, { pose: "land" }, "She lands on the wall, beside eight pebbles."),
      b(0, 3, { pose: "see" }, "She looks at the pitcher. A bird like her is painted on it."),
      b(0, 7, { open: 1 }, "Now the inside shows. The water lies far down.", "The crow stands on the wall beside the tall pitcher. Eight pebbles lie at her feet. The pitcher has a little water at the bottom.")] },
    { lines: ["Her beak could not reach so low."], beats: [
      b(0, 1, { pose: "lean" }, "She leans over and puts her beak in."),
      b(0, 4, { pose: "reach" }, "She stretches, with her wings up behind her. It is no use."),
      b(0, 6, { pose: "sad", day: 2 }, "She stands back, and her eyes droop.", "The crow stands by the pitcher with her eyes half shut. The water is still far down. Eight pebbles lie at her feet.")] },
    { lines: ["She dropped a pebble in. Then another."], beats: [
      b(0, 0, { pose: "think" }, "She lifts her head. She has a thought."),
      b(0, 3, { pose: "pick" }, "She holds a white-banded pebble over the pitcher."),
      b(0, 4, { pose: "drop", pebbles: 1 }, "It falls in, and the water rises a little."),
      b(0, 5, { pose: "pick" }, "She takes a red one with spots."),
      b(0, 6, { pose: "drop", pebbles: 2, day: 3 }, "It falls in, and the water rises again.", "The crow leans over the pitcher. Two pebbles lie in the water, which has risen. Six are left on the wall.")] },
    { lines: ["Pebble by pebble, the water rose."], beats: [
      ...["Three pebbles are in.", "Four. The pitcher is almost half full.", "Five.", "Six.", "Seven. The water is in the neck."].map((say, i) => b(0, i, { pose: "toss", pebbles: 3 + i }, say)),
      b(0, 5, { pose: "toss", pebbles: 8, day: 4 }, "Eight. The water is at the brim.", "All eight pebbles lie in the pitcher, and the water is at the brim. The sun is going down.")] },
    { lines: ["At last she drank her fill."], beats: [
      b(0, 1, { pose: "sip" }, "She bends to the water."),
      b(0, 3, { pose: "drink", day: 5 }, "She drinks. Water runs over the lip and down to the dry ground."),
      b(0, 5, { pose: "full", drunk: 1 }, "She lifts her head, with her eyes shut. A green lizard comes to the puddle.", "The crow stands on the wall with her head up and her eyes shut. Water runs down the pitcher, and a lizard has come to the puddle.")] },
    { lines: ["Little by little does the work."], beats: [
      b(0, 0, { pose: "rest", bloom: 1 }, "Where the water fell, a poppy stands up."),
      b(0, 1, { bloom: 2 }), b(0, 2, { bloom: 3 }, "One by one the flowers open."), b(0, 3, { bloom: 4 }), b(0, 4, { bloom: 5 }),
      b(0, 5, { bloom: 6, day: 6 }, "The whole yard is in bloom.", "Evening. The crow rests on the wall, full. Red, white, and gold flowers stand along the wall, and butterflies have come. All eight pebbles lie in the pitcher.")] },
  ],
  cover: { fly: 8, pose: "drop", open: 1, pebbles: 5, drunk: 0, bloom: 0, day: 3 },
};

/* ---------- Its sounds ----------
   Few and low, and each belongs to a beat whose sentence carries the same news. A sound is a list
   of the two voices of games/sounds.js, so it is made in the browser and nothing is downloaded. */
story.sounds = {
  wing: { ms: 170, parts: [["noise", { band: 620, ms: 150, peak: 0.1 }]] },
  land: { ms: 120, parts: [["noise", { low: 520, ms: 90, peak: 0.16 }], ["tone", { from: 190, to: 140, ms: 80, peak: 0.1 }]] },
  open: { ms: 380, parts: [["tone", { from: 523, ms: 300, peak: 0.1 }], ["tone", { from: 784, ms: 300, peak: 0.08, at: 70 }]] },
  plop: { ms: 360, parts: [["tone", { from: 300, to: 620, ms: 90, peak: 0.24, at: 220 }], ["noise", { band: 1500, ms: 60, peak: 0.07, at: 220 }]] },
  sip: { ms: 300, parts: [["tone", { from: 420, to: 640, ms: 70, peak: 0.12 }], ["tone", { from: 460, to: 700, ms: 70, peak: 0.12, at: 120 }], ["tone", { from: 500, to: 760, ms: 70, peak: 0.1, at: 220 }]] },
  bloom: { ms: 340, parts: [["tone", { from: 523, ms: 300, peak: 0.12, wave: "triangle" }]] },
  rest: { ms: 900, long: true, parts: [["tone", { from: 523, ms: 300, peak: 0.12, wave: "triangle" }], ["tone", { from: 659, ms: 300, peak: 0.12, wave: "triangle", at: 160 }], ["tone", { from: 784, ms: 520, peak: 0.12, wave: "triangle", at: 320 }]] },
};
/* `step` raises it by so many half steps: each pebble rings a little higher, as a filling pitcher does. */
for (const beat of story.pages.flatMap((p) => p.beats)) {
  const { fly, pose: to, pebbles, open, bloom } = beat.set;
  const [sound, step = 0] = fly ? ["wing"] : pebbles ? ["plop", pebbles] : open ? ["open"] : to === "land" ? ["land"] : to === "drink" ? ["sip"] : bloom === 6 ? ["rest"] : bloom ? ["bloom", [0, 0, 2, 4, 7, 9][bloom]] : [];
  if (sound) Object.assign(beat, { sound, step });
}

export const scene = { css, svg, boxes };
