/* The Moon: the second unit of Astronomy (plans/stories-and-courses.md).

   A badger and a bat watch the Moon from a hill for a month. From above the North Pole the sunlight comes
   from the left, and everything turns counterclockwise: the Moon around the Earth, the Moon on its axis,
   and the Earth on its own. The Moon's ground and its flag turn with its path, and its lit half does not:
   that is the left half at every moment. The Earth is 100 to the Moon's 27, and the way between is not to
   scale. In the sky the Moon never slides from one phase to the next, since it would seem to go backward.

   The state, on the root:
     data-view    hill, moon, eight, path, tide
     data-day     m, new, a, b, q, full, l      which day it is on the hill: before dawn; new Moon; 3 and
                                                5 days after it; first quarter; full; last quarter
     data-at      0, 1, 2, 4, 7, 8, 12     how many eighths of its path the Moon has gone; 8 is once around
     data-round   0, 1, 2    1 and 2: it goes once around as it plays
     data-gaze    0, 1       the line from the Earth to the Moon
     data-shadow  0, 1       the Earth's shadow; seen from the side, with the Moon above it
     data-side    0, 1, 2    the side toward the Earth; the side away from it
     data-word    0, 1       day and night by name
     data-shore   0, 1       the shore in the bulge toward the Moon; half a turn on
     data-end     0, 1       the last picture, with the water high
     data-names   off        the check takes the names away

   Nobody faces the Sun, and no star stands where the Moon is. */

const r1 = (n) => Math.round(n * 10) / 10, D = Math.PI / 180;
const v = (n) => `var(--mo-${n})`;
const LIGHT = { space: "#1F2850", star: "#FFFFFF", ray: "#FFE28A", sea: "#4C9BD6", land: "#77B960", landd: "#5A9B49", ice: "#F4F8FC", night: "#0B1030", line: "#FFFFFF", way: "#C9D2EA", moon: "#F1EFE4", moond: "#C9C6B8", dim: "#56608A", dimd: "#4A5379", gray: "#C4C6CC", grayd: "#A2A5AE", flag: "#FF7A45", hot: "#FFB454", shad: "#0B1030",
  n1: "#202B5C", n2: "#3A4A86", e1: "#33417E", e2: "#D98F72", d1: "#8FCBEE", d2: "#D6EFF8", w1: "#2C3A74", w2: "#C77F78", m1: "#9CCDEA", m2: "#F6E3C4", hill: "#5E9A4F", hilld: "#4A7F3E", hilll: "#79B565", far: "#3F6E8A", water: "#3E83B4", waterl: "#7FB9DB", sand: "#D9C08E", sandd: "#BFA26C", bark: "#6C4A33", barkd: "#543826", leaf: "#4C8A45", leafd: "#3A6E36",
  bd: "#8A8F9C", bdd: "#6B707E", bk: "#33333D", wh: "#FAF7EF", whd: "#D9D5C9", vest: "#C4663F", vestd: "#9E4D2C", bat: "#6A4A5E", batd: "#4F3546", batl: "#8C6780", ear: "#E0A3A0", lamp: "#7A5236", glow: "#FFD35A", glowl: "#FFF2B8", ink: "#FFFFFF" };
const DARK = { space: "#0F1530", star: "#E6ECF8", ray: "#F6D777", sea: "#3F86BE", land: "#649F52", landd: "#4B823D", ice: "#DEE6F0", night: "#060919", line: "#F3F6FC", way: "#B6C1DC", moon: "#EAE7DA", moond: "#BFBBAC", dim: "#38426A", dimd: "#2F385C", gray: "#B3B6BE", grayd: "#8F939E", flag: "#FF7A45", hot: "#F5A948", shad: "#04060F",
  n1: "#111839", n2: "#253160", e1: "#1D2753", e2: "#9A5F52", d1: "#5C94B8", d2: "#93BACC", w1: "#19224A", w2: "#8A5458", m1: "#6A9CBC", m2: "#C4B196", hill: "#3F6F3B", hilld: "#305830", hilll: "#54864A", far: "#2C4E66", water: "#2C6590", waterl: "#5F95B7", sand: "#A08B63", sandd: "#85704A", bark: "#4E3627", barkd: "#3B281C", leaf: "#376A36", leafd: "#29532A",
  bd: "#7D8290", bdd: "#5F6472", bk: "#26262F", wh: "#EDE9DE", whd: "#C3BEB0", vest: "#B25A37", vestd: "#8C4427", bat: "#76546A", batd: "#5A3F51", batl: "#96718A", ear: "#CF9390", lamp: "#694530", glow: "#FFCF52", glowl: "#FFEFAE", ink: "#F3F6FC" };
const vars = (q) => Object.entries(q).map(([n, c]) => `--mo-${n}:${c}`).join(";");
const p = (c, d, x = "") => `<path fill="${v(c)}" d="${d}"${x}/>`;
const l = (c, w, d, x = "") => `<path fill="none" stroke="${v(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const o = (c, x, y, r, e = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${v(c)}"${e}/>`;
const el = (c, x, y, a, b, e = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${v(c)}"${e}/>`;
const rect = (c, x, y, w, h, r = 0, e = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${v(c)}"${e}/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const k = (c, s) => `<g class="${c}">${s}</g>`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const T = (x, y, s, t, c = "star", a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${v(c)}">${t}</text>`;
const arrow = (c, x, y, a, n, w = 5) => g(`translate(${r1(x)} ${r1(y)}) rotate(${a})`, `${l(c, w, `M0 0H${r1(n - w)}`)}${p(c, `M${r1(n - w * 2.6)}-${r1(w * 1.7)}L${r1(n)} 0L${r1(n - w * 2.6)} ${r1(w * 1.7)}Z`)}`);
const stars = (n, clear = []) => list(n, (i) => { const x = -60 + ((i * 263) % 1380), y = 12 + ((i * 149) % 606); return (y > 575 && x > 530 && x < 730) || clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".85"'); });
const SPACE = (clear) => `${rect("space", -1500, -900, 4200, 2600)}${stars(46, clear)}`;
const RAYS = (x, n = 5, gap = 62, y = 315, len = 44) => list(n, (i) => arrow("ray", x, y + (i - (n - 1) / 2) * gap, 0, len, 4.4));

/* ---------- The Moon as it looks from the hill, with its north up; 100 from its middle to its edge ---------- */
const MARKS = (c) => `${p(c, "M-62-30C-70-58-40-74-18-66C-2-60-6-40-22-34C-34-22-52-14-62-30Z")}${p(c, "M-74 0C-80 28-60 52-40 48C-22 42-30 18-44 8C-54-4-68-12-74 0Z")}${o(c, 26, -44, 19)}${p(c, "M34-20C52-30 74-16 68 4C60 20 40 14 32 4C26-6 26-14 34-20Z")}${o(c, 72, -30, 9)}${o(c, 4, 18, 9)}${o(c, 22, 62, 6)}${o(c, -14, 74, 5)}`;
/* The edge of the light is half an ellipse from the top of the disk to the bottom; e is how far out it stands. */
const LIT = (e, side) => `M0-100A100 100 0 0 ${side > 0 ? 1 : 0} 0 100A${r1(Math.abs(e) * 100)} 100 0 0 ${(e > 0) === (side > 0) ? (side > 0 ? 0 : 1) : (side > 0 ? 1 : 0)} 0-100Z`;
const defs = [];
/* e: how far the edge of the light is toward the lit side; under 0, past the middle. dark: the night part is seen. */
const DISK = (e, side, dark = true) => {
  if (e === null) return `${o("dim", 0, 0, 100)}${MARKS("dimd")}`;
  if (e === -1) return `${o("moon", 0, 0, 100)}${MARKS("moond")}`;
  const id = `~p${defs.length}`; defs.push(`<clipPath id="${id}"><path d="${LIT(e * side, side)}"/></clipPath>`);
  return `${dark ? `${o("dim", 0, 0, 100)}${MARKS("dimd")}` : ""}<g clip-path="url(#${id})">${o("moon", 0, 0, 100)}${MARKS("moond")}</g>`;
};

/* ---------- The badger, seen from his left, and the bat, who hangs head down ---------- */
const BADGER = `${el("hilld", 4, 2, 66, 8)}${p("bdd", "M-54-8C-78-16-82-34-70-40C-62-34-56-26-46-26Z")}${p("bdd", "M-52 0C-68-62-44-116-4-118C36-114 52-58 42 0Z")}${p("bd", "M-52 0C-66-60-44-112-8-116C22-108 30-54 22 0Z")}${p("vestd", "M-56-34C-58-70-42-98-24-108H22C40-90 46-60 44-30C20-20-24-20-56-34Z")}${p("vest", "M-56-34C-58-70-42-98-24-108H4C18-88 24-56 22-25C-8-20-34-24-56-34Z")}${el("bk", 24, -3, 30, 9)}${l("bk", 17, "M18-82C38-76 48-62 54-50")}${o("bk", 55, -48, 9)}${p("whd", "M-34-146C-28-176 14-182 36-164C52-152 74-144 80-134C80-122 60-116 38-114C6-108-34-116-34-146Z")}${p("wh", "M-32-148C-26-174 12-180 34-163C50-151 70-144 76-136C60-128 38-126 16-124C-8-122-32-128-32-148Z")}${p("bk", "M-34-140C-30-160-4-168 22-158C40-150 60-142 76-140C60-132 34-132 14-134C-8-134-24-130-34-140Z")}${o("bk", -17, -169, 10)}${o("wh", -17, -171, 5)}${o("bk", 79, -134, 6.4)}${o("wh", 26, -149, 5)}${o("ink0", 27.4, -149, 3.2)}${l("bk", 2.6, "M74-124C66-119 58-118 50-119")}`;
const LAMP = `${rect("lamp", -15, -6, 30, 6, 2)}${k("mo-lit", `${o("glow", 0, -24, 52, ' opacity=".18"')}${o("glow", 0, -24, 32, ' opacity=".32"')}`)}${rect("glowl", -11, -40, 22, 34, 3)}${p("glow", "M0-34C8-24 6-12 0-11C-6-12-8-24 0-34Z")}${rect("lamp", -14, -45, 28, 6, 2)}${l("lamp", 3.4, "M-12-6V-40M12-6V-40M-9-46C-8-60 8-60 9-46")}`;
const BAT = `${l("batd", 4, "M-9-4V12M9-4V12M-13-5H-5M5-5H13")}${p("batd", "M-14 8C-40 20-46 62-26 92C-12 104 12 104 26 92C46 62 40 20 14 8Z")}${p("bat", "M-14 8C-40 20-46 60-28 88C-14 70-4 40-2 9Z")}${p("batl", "M14 8C40 20 46 60 28 88C14 70 4 40 2 9Z", ' opacity=".6"')}${l("batd", 3, "M-12 14C-26 34-32 62-28 86M12 14C26 34 32 62 28 86")}${p("batd", "M-24 122L-32 158L-7 138ZM24 122L32 158L7 138Z")}${p("ear", "M-22 128L-28 150L-13 138ZM22 128L28 150L13 138Z")}${o("bat", 0, 112, 28)}${el("batl", 0, 104, 15, 11)}${o("wh", -10, 119, 6)}${o("wh", 10, 119, 6)}${o("ink0", -8, 118, 3.6)}${o("ink0", 12, 118, 3.6)}${el("ink0", 0, 108, 4, 3)}${l("ink0", 2.4, "M-7 101C-3 96 3 96 7 101")}`;

/* ---------- The hill above the bay; 7 units up for each degree over the sea ---------- */
const HZ = 440, MX = 800, EAST = ["m", "q", "full"], mx = (d) => (EAST.includes(d) ? 1260 - MX : MX), up = (d) => HZ - 7 * d;
const WAYS = { m: [up(16), DISK(0.8, -1), -45], a: [up(16), DISK(0.8, 1), 45], b: [up(32), DISK(0.49, 1), 37], q: [up(31), DISK(0, 1, false), -37], full: [up(11), DISK(-1, 1), -46], l: [up(45), DISK(0, -1, false), 16] };
const SKY = (a, b2) => `${rect(a, -1500, -900, 4200, 1500)}${p(b2, "M-1500 330H2700V470H-1500Z", ' opacity=".55"')}${p(b2, "M-1500 392H2700V470H-1500Z", ' opacity=".8"')}`;
const IN = (d, ...c) => c.map((x) => `mo-${x}`).join(" ");
const clear = Object.entries(WAYS).map(([d, [y]]) => [mx(d), y, 66]);
const HILL = k("mo-hill", `${SKY("n1", "n2")}${k("mo-dawn", SKY("w1", "w2"))}${k("mo-eve", SKY("e1", "e2"))}${k("mo-stars", list(44, (i) => { const x = -60 + ((i * 263) % 1380), y = 10 + ((i * 149) % 360); return clear.some(([a, b2, r]) => Math.hypot(x - a, y - b2) < r) || Math.hypot(x - 690, y - 100) < 74 ? "" : o("star", x, y, 1.4 + (i % 3) * 0.6, ' opacity=".9"'); }))}${k("mo-noon", SKY("d1", "d2"))}${k("mo-morn", SKY("m1", "m2"))}
${Object.entries(WAYS).map(([d, [y, disk, turn]]) => k(`mo-d${d}`, g(`translate(${mx(d)} ${y}) rotate(${turn}) scale(.52)`, disk))).join("")}
${k("mo-land", `${rect("water", -1500, HZ, 4200, 1300)}${p("far", `M900 ${HZ}C960 ${HZ - 26} 1060 ${HZ - 34} 1130 ${HZ - 18}S1500 ${HZ - 30} 2700 ${HZ - 20}V${HZ + 2}H900Z`)}${l("waterl", 4, "M760 462H830M900 478H960M820 500H880M1010 466H1080M940 520H1000M1100 506H1180", ' opacity=".7"')}
${p("sandd", "M440 474C600 484 770 540 884 650H560Z")}${p("sand", "M440 474C594 488 754 546 866 650H560Z")}${k("mo-low", l("waterl", 5, "M452 473C606 483 776 539 890 650"))}${k("mo-high", `${p("water", "M470 480C590 494 690 552 742 650H1700V486H900C780 470 600 466 470 480Z")}${l("waterl", 5, "M480 481C594 495 692 552 744 650")}`)}
${p("hilld", "M-1500 520C-300 470 200 440 420 470C560 488 660 540 720 640H-1500Z")}${p("hill", "M-1500 536C-300 486 200 456 412 484C540 502 640 552 694 640H-1500Z")}${l("hilll", 4, "M340 530l-5-12M348 530v-14M356 530l5-12M520 566l-5-12M528 566v-14M536 566l5-12M200 540l-5-12M208 540v-14M216 540l5-12")}
${p("barkd", "M250 540C270 400 262 200 230-40H300C306 80 310 200 312 300C314 400 320 480 340 536Z")}${p("bark", "M250 540C270 400 262 200 230-40H280C288 80 290 200 290 300C292 400 296 480 306 538Z")}${l("bark", 19, "M286 120C380 74 480 66 594 74")}${l("bark", 9, "M420 74C450 52 470 40 500 34M510 70C540 80 560 92 580 108")}${[[330, 30, 60], [250, 0, 80], [420, 20, 46], [500, 24, 34], [600, 70, 22], [584, 112, 18]].map(([x, y, r]) => `${o("leafd", x + 6, y + 6, r)}${o("leaf", x, y, r - 4)}`).join("")}
${g("translate(548 82)", BAT)}${g("translate(440 536) scale(1.14)", BADGER)}${g("translate(566 552) scale(1.05)", LAMP)}`)}
${k("mo-as", `${l("line", 4, "M590 190C616 176 628 160 640 144", ' stroke-dasharray="1 10"')}${o("n1", 690, 100, 62)}${g("translate(690 100) rotate(217) scale(.46)", DISK(0.49, 1))}<circle cx="690" cy="100" r="62" fill="none" stroke="${v("line")}" stroke-width="4"/>`)}`);

/* ---------- The Moon close by, from space ---------- */
const CRATERS = `${MARKS("grayd")}${[[-20, -86, 6], [52, 40, 8], [40, 74, 5], [-56, 66, 6], [84, 10, 4], [-88, -20, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${v("grayd")}" stroke-width="2.4"/>`).join("")}`;
const nightHalf = (r, op = 0.76) => `<path fill="${v("night")}" fill-opacity="${op}" d="M0-${r}A${r} ${r} 0 0 1 0 ${r}Z"/>`;
const NEARBY = k("mo-moon", `${SPACE([[650, 315, 200]])}${RAYS(350, 5, 76, 315, 70)}${g("translate(650 315)", `${g("scale(1.9)", `${o("gray", 0, 0, 100)}${CRATERS}`)}${nightHalf(190)}`)}`);

/* ---------- From above the North Pole ---------- */
const ER = 84, MR = 0.27 * ER, WR = 222;
const FROMTOP = (r) => g(`scale(${r1(r) / 100})`, `${p("land", "M-70-46C-52-78-10-90 14-74C30-60 8-46-6-40C-24-34-22-16-44-12C-66-10-80-26-70-46ZM30-30C54-52 82-34 86-6C84 20 62 34 44 22C30 10 18-14 30-30ZM-54 24C-34 14-8 26-4 46C-8 72-26 88-44 74C-60 60-70 36-54 24ZM16 54C30 46 46 54 44 66C34 80 18 82 12 72Z")}${p("landd", "M46-22C58-28 68-18 66-6C58 0 46-8 46-22ZM-40-60C-28-68-16-62-18-54C-26-48-38-50-40-60Z")}${o("ice", 0, 0, 20)}`);
const EARTH = (r) => `${o("sea", 0, 0, r)}${k("mo-spin", FROMTOP(r))}${nightHalf(r)}${o("line", 0, 0, 3.6)}`;
const FLAG = (x) => `${l("line", 3.4, `M${x} 0H${x + 24}`)}${p("flag", `M${x + 25}-1L${x + 23}-15L${x + 10}-1Z`)}`;
/* Drawn at the left, where the new Moon stands. The path turns it; what is held still is turned back by as much. */
const MOONAT = `${k("mo-gaze", l("ray", 3.4, `M${-WR + MR + 8} 0H-${ER + 8}`, ' stroke-dasharray="2 9"'))}${g(`translate(-${WR} 0)`, `${g(`scale(${r1(MR) / 100})`, `${o("gray", 0, 0, 100)}${p("grayd", "M20-50C46-60 70-30 62-6C50 6 30-4 22-20ZM-60 10C-40 0-24 20-34 40C-50 54-66 34-60 10ZM10 40C24 34 40 44 34 58C22 66 8 56 10 40Z")}`)}${k("mo-held", nightHalf(MR))}${k("mo-flag", FLAG(MR - 1))}${k("mo-near", l("hot", 6, `M0-${MR + 6}A${MR + 6} ${MR + 6} 0 0 1 0 ${MR + 6}`))}${k("mo-far", l("hot", 6, `M0-${MR + 6}A${MR + 6} ${MR + 6} 0 0 0 0 ${MR + 6}`))}`)}`;
const PATHC = `<circle r="${WR}" fill="none" stroke="${v("way")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${[22, 112, 202, 292].map((a) => g(`rotate(${-a}) translate(${WR} 0) rotate(-90)`, p("way", "M-9-9L11 0L-9 9Z"))).join("")}`;
const ASIDE = g("translate(856 528)", `${o("n1", 0, 0, 78)}<g clip-path="url(#~as)">${p("shad", "M-34-26H90V22L-34 26Z", ' opacity=".85"')}${l("way", 3, "M-90 29L90-65", ' stroke-dasharray="1 8"')}</g>${o("sea", -34, 0, 26)}<path fill="${v("night")}" fill-opacity=".76" d="M-34-26A26 26 0 0 1-34 26Z"/>${g("translate(48 -43) scale(.07)", `${o("moon", 0, 0, 100)}${nightHalf(100)}`)}<circle r="78" fill="none" stroke="${v("line")}" stroke-width="4"/>`);
const PATHV = k("mo-path", `${SPACE([[630, 315, 100]])}${RAYS(322, 5, 100, 315, 40)}${g("translate(630 315)", `${k("mo-shade", p("shad", `M0-${ER}L793 0L0 ${ER}Z`, ' opacity=".8"'))}${PATHC}${EARTH(ER)}${k("mo-orb", MOONAT)}`)}${k("mo-aside", ASIDE)}`);

/* ---------- Eight places, and the Moon as the badger sees it from each ---------- */
const SEEN = [[null, 1], [0.71, 1], [0, 1], [-0.71, 1], [-1, 1], [-0.71, -1], [0, -1], [0.71, -1]];
const list8 = (R, c) => SEEN.map((_, i) => [630 + R * Math.cos((180 + 45 * i) * D), 315 - R * Math.sin((180 + 45 * i) * D), c]);
const EIGHT = k("mo-eight", `${SPACE([[630, 315, 60], ...list8(232, 46), ...list8(136, 20)])}${RAYS(318, 5, 60, 315, 32)}${g("translate(630 315)", `<circle r="136" fill="none" stroke="${v("way")}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>${EARTH(50).replace("mo-spin", "mo-still")}${SEEN.map(([e, s], i) => { const a = (180 + 45 * i) * D, x = Math.cos(a), y = -Math.sin(a); return `${g(`translate(${r1(x * 136)} ${r1(y * 136)})`, `${o("gray", 0, 0, 13.5)}${nightHalf(13.5)}`)}${g(`translate(${r1(x * 232)} ${r1(y * 232)}) scale(.38)`, `${e === null ? `<circle r="100" fill="none" stroke="${v("way")}" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>` : ""}${e === null ? `<g opacity=".4">${DISK(e, s)}</g>` : DISK(e, s)}`)}`; }).join("")}`)}`);

/* ---------- The tides: the sea is 130 by 106 around an Earth of 100, and its long way is ahead of the Moon by 10 degrees ---------- */
const TIDE = k("mo-tide", `${SPACE([[560, 315, 150], [872, 315, 50]])}${g("translate(560 315)", `${g("rotate(-10)", el("sea", 0, 0, 130, 106))}${k("mo-turn", `${g("scale(.98)", `${o("land", 0, 0, 100)}${p("landd", "M-70-46C-52-78-10-90 14-74C30-60 8-46-6-40C-24-34-22-16-44-12C-66-10-80-26-70-46ZM30-30C54-52 82-34 86-6C84 20 62 34 44 22C30 10 18-14 30-30ZM-54 24C-34 14-8 26-4 46C-8 72-26 88-44 74C-60 60-70 36-54 24Z")}${o("ice", 0, 0, 18)}`)}${g("rotate(-10) translate(98 0)", `${l("line", 4, "M0 0H42")}${p("flag", "M43-1L41-20L20-1Z")}${o("line", 0, 0, 6)}`)}`)}${l("way", 4, "M-46-160A166 166 0 0 0-108-126")}${p("way", "M-122-114L-114-138L-98-120Z")}`)}${g("translate(872 315) scale(.27)", `${o("gray", 0, 0, 100)}${CRATERS}`)}`);

const SCALE = k("mo-scale", T(630, 613, 24, "Not to scale"));
export const svg = `<svg class="mo-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><clipPath id="~as"><circle r="78"/></clipPath>@DEFS@</defs>
${HILL}${NEARBY}${PATHV}${EIGHT}${TIDE}${SCALE}
${k("mo-names", `${k("mo-words", `${T(566, 330, 34, "day", "ink0")}${T(742, 330, 34, "night")}`)}${k("mo-nearw", T(420, 372, 25, "near side"))}${k("mo-farw", k("mo-farat", T(420, 372, 25, "far side")))}${k("mo-farw", k("mo-farto", T(840, 372, 25, "far side")))}`)}</svg>`.replace("@DEFS@", () => defs.join(""));

/* ---------- The style sheet ---------- */
const S = ".mo-pic", at = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${at(n, ...xs)} ${c}{${css}}`;
const HIDE = "opacity:0", SHOW = "opacity:1", VIEWS = ["hill", "moon", "eight", "path", "tide"], EIGHTHS = [1, 2, 4, 7, 8, 12];
export const css = `${S}{${vars(LIGHT)};--mo-ink0:#1B1A2A}[data-theme="dark"] ${S}{${vars(DARK)}}${S}[data-by="day"]{color-scheme:light;${vars(LIGHT)}}
@supports (color:light-dark(#000,#fff)){${S}{${vars(Object.fromEntries(Object.entries(LIGHT).map(([n, c]) => [n, `light-dark(${c},${DARK[n]})`])))}}}
${S}{display:block;width:100%;height:100%;background:${v("space")}}
${S} text{font-family:ui-sans-serif,system-ui,sans-serif;font-weight:700}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:transform 1.8s cubic-bezier(.4,.1,.4,1),opacity .4s}
:is(${VIEWS.map((n) => `.mo-${n}`).join()},.mo-dawn,.mo-eve,.mo-noon,.mo-morn,${Object.keys(WAYS).map((d) => `.mo-d${d}`).join()},.mo-as,.mo-high,.mo-shade,.mo-aside,.mo-gaze,.mo-flag,.mo-near,.mo-far,.mo-scale,.mo-words,.mo-nearw,.mo-farw,.mo-farto){opacity:0}
${VIEWS.map((n) => on("view", [n], `.mo-${n}`, SHOW)).join("")}${on("view", ["eight", "path", "tide"], ".mo-scale", SHOW)}
${Object.keys(WAYS).map((d) => on("day", [d], `.mo-d${d}`, SHOW)).join("")}${on("day", ["m"], ".mo-dawn", SHOW)}${on("day", ["a", "b"], ".mo-eve", SHOW)}${on("day", ["q"], ".mo-noon", SHOW)}${on("day", ["l"], ".mo-morn", SHOW)}${on("day", ["new"], ".mo-stars", SHOW)}${on("day", ["q", "l"], ".mo-lit", HIDE)}${S} g.mo-land{transition:none}${on("day", ["m", "q", "full"], ".mo-land", "transform:translateX(1260px) scaleX(-1)")}${S}${at("day", "b")}${at("end", 0)} .mo-as{opacity:1}
${EIGHTHS.map((n) => `${on("at", [n], ".mo-orb", `transform:rotate(${-45 * n}deg)`)}${on("at", [n], ".mo-held", `transform:rotate(${45 * n}deg)`)}`).join("")}
${S}:not([data-view="path"]) :is(.mo-orb,.mo-held){transition:transform 0s .4s}
${[1, 2].map((n) => `${S}.is-live${at("view", "path")}${at("round", n)} .mo-orb{animation:mo-go${n} 9s linear 1}${S}.is-live${at("view", "path")}${at("round", n)} .mo-held{animation:mo-back${n} 9s linear 1}${S}.is-live${at("view", "path")}${at("round", n)} .mo-spin{animation:mo-day${n} 9s linear 1}`).join("")}
${on("gaze", [1], ".mo-gaze", SHOW)}${on("shadow", [1], ".mo-shade", SHOW)}${on("shadow", [2], ".mo-aside", SHOW)}${on("side", [1, 2, 3], ".mo-flag", SHOW)}${on("side", [2], ":is(.mo-near,.mo-nearw)", SHOW)}${on("side", [3], ":is(.mo-far,.mo-farw)", SHOW)}${S}${at("at", 12)} .mo-farat{opacity:0}${S}${at("at", 12)} .mo-farto{opacity:1}
${on("word", [1], ".mo-words", SHOW)}${on("shore", [1], ".mo-turn", "transform:rotate(-180deg);transition-duration:4s")}${on("end", [1], ".mo-high", SHOW)}${on("end", [1], ".mo-low", HIDE)}
@keyframes mo-go1{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}@keyframes mo-back1{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}@keyframes mo-day1{100%{transform:rotate(-3600deg)}}@keyframes mo-go2{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}@keyframes mo-back2{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}@keyframes mo-day2{100%{transform:rotate(-3600deg)}}
${S}[data-box="narrow"] text{font-weight:800}${S}${at("box", "cover")} .mo-scale{opacity:0}${S}${at("names", "off")} .mo-names{opacity:0}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line, word, set, say, look, sound, step) => ({ at: [line, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}), ...(sound ? { sound } : {}), ...(step ? { step } : {}) });
const START = { view: "hill", day: "m", at: 0, round: 0, gaze: 0, shadow: 0, side: 0, word: 0, shore: 0, end: 0 };
export const story = {
  id: "moon", title: "The Moon", after: "", ages: "Age 11 and up", grain: "line",
  about: "A badger and a bat watch the Moon from a hill for a month.",
  start: { set: { ...START }, look: "A hill, just before dawn. A badger sits by a small lantern, and a bat hangs head down from a branch. A thin crescent Moon is low in the east, lit on its left side." },
  pages: [
    { lines: ["The Moon makes no light of its own: it shines because sunlight bounces off it."], beats: [
      b(0, 7, {}, "The lantern makes its own light. The Moon is a ball of gray rock, and makes none."),
      b(0, 14, {}, "The Sun has not risen here yet, but its light reaches the Moon. Some of that light bounces off and comes to the hill.")] },
    { lines: ["The Sun lights half of the Moon, and the other half is dark."], beats: [
      b(0, 3, { view: "moon" }, "Here is the Moon from space. The Sun is far off to the left, and its light falls on the half that faces it. There it is day.", "", "turn"),
      b(0, 12, { word: 1 }, "On the other half it is night.", "", "low")] },
    { lines: ["As the Moon goes around the Earth, we see more or less of its lit half."], beats: [
      b(0, 6, { view: "path", word: 0, round: 1 }, "We look down from above the North Pole. The Moon goes around the Earth once in about a month. The picture is not to scale: about 30 Earths would fit in between.", "", "turn"),
      b(0, 15, { at: 1, round: 0, gaze: 1 }, "The Sun lights the left half of the Moon all the way around. But we look from the Earth, so we see that half from a new side each night.", "", "pop")] },
    { lines: ["The shapes we see are called phases, and the Earth's shadow does not make them."], beats: [
      b(0, 6, { view: "eight", at: 7, gaze: 0 }, "Eight small pictures show the Moon as the badger sees it from each place on its path.", "", "turn"),
      b(0, 14, { view: "path", shadow: 1 }, "The Earth's shadow points away from the Sun. When we see a crescent, the Moon is on the other side, far from the shadow.", "", "low")] },
    { lines: ["At new Moon the lit half faces away from us, and we cannot see it."], beats: [
      b(0, 5, { at: 8, shadow: 0, gaze: 1 }, "The Moon is on the Sun's side of the Earth. Its lit half faces the Sun, and its dark half faces us.", "", "pop"),
      b(0, 14, { view: "hill", day: "new", at: 0, gaze: 0 }, "There is no Moon in the night sky over the hill, only stars. The new Moon is up by day, close to the Sun. Do not look for it there: the Sun can hurt your eyes.", "", "low")] },
    { lines: ["Then we see a thin crescent, which grows a little from night to night."], beats: [
      b(0, 5, { day: "a" }, "It is evening, three days after new Moon. A crescent is low in the west, lit on its right side. Nothing has eaten the rest: it is all there, but it is night on that part.", "", "bright"),
      b(0, 13, { day: "b" }, "Two nights later the crescent is thicker. The bat hangs head down, so she sees it lit on the left. So does the wombat, who lives in the Southern Hemisphere.", "", "pop")] },
    { lines: ["About a week after new Moon, we see half of the lit half."], beats: [
      b(0, 5, { view: "path", at: 2, gaze: 1 }, "The Moon has gone a quarter of the way around the Earth. This phase is called first quarter.", "", "turn"),
      b(0, 12, { view: "hill", day: "q" }, "It is afternoon, and the badger is up early. The Moon is in the blue sky, and half of its disk is bright. It is up as much by day as by night.", "", "bright")] },
    { lines: ["At full Moon we see the whole lit half: the Moon is opposite the Sun."], beats: [
      b(0, 8, { day: "full" }, "The Sun has set in the west, behind the badger. The full Moon has just come up in the east, in front of him.", "", "bright"),
      b(0, 14, { view: "path", at: 4, shadow: 2 }, "The Earth is between the Sun and the Moon. The round picture looks from the side: the Moon mostly passes a little above or below the Earth's shadow, so sunlight still reaches it.", "", "turn")] },
    { lines: ["Then we see less and less: new Moon comes again about every 29.5 days."], beats: [
      b(0, 5, { view: "hill", day: "l", shadow: 0 }, "It is morning, a week after full Moon. Half of the disk is bright again, but now it is the left half.", "", "turn"),
      b(0, 13, { view: "path", at: 8 }, "The Moon has come back to the Sun's side of the Earth. Its lit half faces away from us, and the phases begin again.", "", "pop")] },
    { lines: ["The Moon spins once in each trip, so the same side always faces us."], beats: [
      b(0, 6, { side: 1, gaze: 0, round: 2 }, "A flag stands on the side that faces the Earth. As the Moon goes around, it also turns on its own axis, just fast enough to keep the flag toward us.", "", "turn"),
      b(0, 13, { side: 2, round: 0 }, "This is called the near side. If the Moon did not spin, we should see all of its sides in the course of a month.", "", "pop")] },
    { lines: ["The far side is not always dark: it has day and night too."], beats: [
      b(0, 6, { side: 3 }, "The far side is the one that we never see from the Earth. At new Moon it is in full sunlight.", "", "bright"),
      b(0, 12, { at: 12 }, "At full Moon the far side has night. In a month it gets as much sunlight as the near side.", "", "low")] },
    { lines: ["The Moon's pull raises the sea, and most shores have two high tides a day."], beats: [
      b(0, 5, { view: "tide", side: 0 }, "The sea bulges on the side toward the Moon, and on the side away from it too. The bulges are drawn far larger than they are.", "", "turn"),
      b(0, 12, { shore: 1 }, "As the Earth spins, it carries this shore through one bulge and then the other. High tide comes a little more than 12 hours after the last.", "", "low"),
      b(0, 14, { view: "hill", day: "a", end: 1 }, "Now it is high tide in the badger's bay. The Sun pulls on the sea too, but the Moon does more.", "Evening again, on the hill above a bay. A thin crescent Moon is low in the west. The badger's lantern is lit, and the bat hangs from her branch. The water is high on the shore.", "bright")] },
  ],
  cover: { ...START, day: "a" },
  sounds: {
    pop: { ms: 160, parts: [["tone", { from: 330, to: 392, ms: 130, peak: 0.12, wave: "triangle" }]] },
    low: { ms: 220, parts: [["tone", { from: 196, to: 165, ms: 190, peak: 0.12, wave: "triangle" }]] },
    turn: { ms: 380, parts: [["noise", { band: 700, ms: 340, peak: 0.07 }], ["tone", { from: 262, to: 392, ms: 340, peak: 0.07 }]] },
    bright: { ms: 380, parts: [["tone", { from: 392, ms: 180, peak: 0.11, wave: "triangle" }], ["tone", { from: 523, ms: 250, peak: 0.11, wave: "triangle", at: 110 }]] },
  },
};
