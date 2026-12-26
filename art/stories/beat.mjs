/* Beat and measure: the fourth unit of Music (plans/music.md).

   A drum on a table, and a sheet of paper over it. The beats are round marks, always at even distances, and a note stands
   over the mark on which it begins, so the notes are spaced by their time. The larger a mark, the stronger its beat, and
   all have their middles on one line. The bars of the tune, and where its staffs break, are worked out from the lengths
   in TUNE: it begins on the third beat of four, as the print does.

   The state, on the root:
     data-view    bare, marks, two, start, values, sign, rows, rest, whole     what is on the paper
     data-size    0, 1, 2       the marks alike; the first larger; the third as well
     data-more    0, 1          the second half of the picture
     data-part    0, 1, 2, 3, 4  at the start of the tune: one measure lit; no marks; the count from 1; its numbers
     data-hit     0, 1, 2       the stick lies still, taps, strikes hard
     data-names   off           the check takes the names away */

import { room, TUNE } from "./music-room.mjs";
import { STEP, upAt, written } from "./music-staff.mjs";
const { r1, v, p, l, o, el, rect, g, k, T, FLOORS, S, head } = room("pu");
const { LINES, CLEF, TONE, HEAD, NOTE } = written({ r1, v, p, l, o, g });

/* ---------- The drum ---------- */
const DRUM = g("translate(612 500) scale(.78)", `${el("tabled", 0, 104, 122, 20, ' opacity=".6"')}${p("blued", "M-104-58V78C-104 112 104 112 104 78V-58Z")}${p("blue", "M-104-58V72C-104 98 60 106 60 72V-58Z")}${l("linen", 6, "M-104-46L-60 92L-12-30L36 96L80-40L104 60")}${el("hole", 0, -56, 110, 34)}${el("skin", 0, -60, 102, 27)}${l("hole", 10, "M-106 76C-104 112 104 112 106 76")}`);
const STICK = `${l("stick", 9, "M0 0L112-66")}${o("stick", 0, 0, 13)}`;
const STICKS = `${k("lies", g("translate(742 556) rotate(16)", STICK.replaceAll("stick", "copl")))}${k("taps", `<g class="pu-arm">${g("translate(628 442)", STICK.replaceAll("stick", "copl"))}</g>`)}${k("hard", l("ink", 6, "M540 424L520 402M612 412V384M560 408L548 382"))}`;

/* ---------- The paper ---------- */
const SHEET = `${rect("paperd", 352, 24, 570, 356, 6)}${rect("paper", 344, 18, 570, 356, 6)}`;
const BIG = 19, MID = 14, LOW = 9;
/* One mark: alike with the rest, and as large as its beat is strong, by the state. */
const MARK = (x, y, n, s = 1) => { const at = ((n - 1) % 4) + 1, one = (c, r) => `<g class="${c}">${o("red", x, y, r1(r * s))}</g>`; return at === 1 ? one("pu-m0", LOW) + one("pu-m1", BIG) : at === 3 ? one("pu-m0", LOW) + one("pu-m3", LOW) + one("pu-m2", MID) : one("pu-m0", LOW) + one("pu-m1", LOW); };
const FIX = (x, y, n, s = 1) => o("red", x, y, r1([BIG, LOW, MID, LOW][(n - 1) % 4] * s));
const NUM = (x, y, n, z = 30) => T(x, y, z, String(((n - 1) % 4) + 1));
const H = 13, Y = 214, MY = 290;
const SIGN = (x, y0, h, c = "ink") => `<path fill="none" stroke="${v(c)}" stroke-width="${r1(h * 0.62)}" stroke-linecap="round" d="M${r1(x + h * 1.35)} ${r1(y0 - 5.35 * h)}A${r1(h * 1.75)} ${r1(h * 1.9)} 0 1 0 ${r1(x + h * 1.35)} ${r1(y0 - 2.65 * h)}"/>`;
const BARLINE = (x, y0, h, w = 4) => l("ink", w, `M${r1(x)} ${y0 - 8 * h}V${y0}`);

const MARKS = k("marks", [0, 1, 2, 3].map((i) => MARK(440 + i * 126, 196, i + 1, 1.6)).join(""));
const TWOS = k("two", `${[0, 4].map((a) => rect("paperd", 366 + (a / 4) * 268, 130, 258, 132, 16)).join("")}${[...Array(8)].map((_, i) => o("red", 405 + i * 65.5, 196, i % 4 ? 10 : 22)).join("")}`);

/* The start of the tune, from the third beat. */
const BX = (n) => 368 + n * 55;                                        // beat n of the count: 1 and 2 have no note
const OPENS = k("start", `${k("full", rect("paperd", BX(5) - 23, Y - 8 * H - 16, 4 * 55 - 4, 8 * H + 122, 10, ' opacity=".7"'))}${LINES(Y, H, 3, 364, 894)}${CLEF(392, Y, H)}${TUNE.slice(0, 7).map(([n], i) => NOTE(BX(i + 3), n, Y, H, 1, i < 2 ? "red" : "ink")).join("")}${k("more", SIGN(452, Y, H))}${BARLINE(BX(4) + 32, Y, H)}${k("bar2", BARLINE(BX(8) + 32, Y, H))}
${k("under", [3, 4, 5, 6, 7, 8, 9].map((n) => MARK(BX(n), MY, n)).join(""))}${k("count", `${[1, 2].map((n) => MARK(BX(n), MY, n)).join("")}${k("names", [1, 2].map((n) => NUM(BX(n), MY + 60, n)).join("") + k("tail", [3, 4, 5, 6, 7, 8, 9].map((n) => NUM(BX(n), MY + 60, n)).join("")))}`)}`);

/* How many beats each kind of note has. */
const VX = (n) => 470 + n * 92;
const VALUES = k("values", `${LINES(Y, H, 3, 364, 894)}${CLEF(392, Y, H)}${NOTE(VX(0), "G4", Y, H, 1)}${k("more", `${NOTE(VX(1), "G4", Y, H, 1, "ink", "half")}${NOTE(VX(3), "G4", Y, H, 1)}${NOTE(VX(3) + 46, "G4", Y, H, 1)}${l("ink", 9, `M${r1(VX(3) + H * 1.12)} ${Y - 9 * H + 4}H${r1(VX(3) + 46 + H * 1.12)}`)}`)}${[0, 1, 2, 3].map((i) => FIX(VX(i), MY, i + 1)).join("")}`);
const SIGNS = k("sign", `${LINES(Y, H, 3, 364, 894)}${CLEF(392, Y, H)}${k("circle", SIGN(464, Y, H, "red"))}${k("more", k("names", `<text class="pu-num" x="464" y="${Y - 4 * H - 2}" font-size="${H * 5.4}" text-anchor="middle" fill="${v("red")}">4</text><text class="pu-num" x="464" y="${Y - 2}" font-size="${H * 5.4}" text-anchor="middle" fill="${v("red")}">4</text>`))}${[0, 1, 2, 3].map((i) => NOTE(560 + i * 88, "G4", Y, H, 1) + FIX(560 + i * 88, MY, i + 1)).join("")}`);
const ROWS = k("rows", `${[0, 1, 2, 3].map((i) => FIX(410 + i * 136, 126, i + 1, 1.3)).join("")}${[0, 1, 2, 3].map((i) => FIX(410 + i * 70, 262, i + 1, 1.3)).join("")}${l("dim", 4, "M410 178H818M410 314H620")}${l("dim", 4, "M806 168L818 178L806 188M608 304L620 314L608 324")}`);
const RESTS = (x, y, s) => g(`translate(${x} ${y}) scale(${s})`, p("ink", "M-6-38L12-14C2-4 2 2 12 16C0 10-8 14 4 34C-20 22-16 4 0 8L-14-10C-2-20-2-26-6-38Z"));
const REST = k("rest", `${LINES(Y, H, 3, 364, 894)}${CLEF(392, Y, H)}${NOTE(VX(0), "A4", Y, H, 1)}${RESTS(VX(1), Y - 4 * H, 1.15)}${NOTE(VX(2), "F4", Y, H, 1)}${NOTE(VX(3), "A4", Y, H, 1)}${[0, 1, 2, 3].map((i) => FIX(VX(i), MY, i + 1)).join("")}${k("more", l("red", 4, `M${VX(1) - 24} ${MY + 38}H${VX(1) + 24}`))}`);

/* The whole tune, on three staffs that end at a bar. */
const h2 = 7, BREAKS = [[0, 10, 99, 41, 470, 0], [10, 24, 249, 33, 440, 14], [24, 32, 347, 42, 440, 0]];
const beats = []; { let t = 3; for (const [, d] of TUNE) { beats.push(t); t += d; } beats.push(t); }       // the first note is on beat 3
const WHOLE = k("whole", BREAKS.map(([a, b2, y0, gap, x0, pad], row) => {
  const barsTo = (i) => Math.floor((beats[i] - 1) / 4) - Math.floor((beats[a] - 1) / 4), X = (i) => x0 + (beats[i] - beats[a]) * gap + barsTo(i) * pad; let out = LINES(y0, h2, 2, 364, 894) + CLEF(386, y0, h2) + (row ? "" : SIGN(422, y0, h2));
  for (let i = a; i < b2; i++) {
    const [n, d] = TUNE[i], ny = y0 - STEP(n) * h2, last = i === b2 - 1;
    if (d === 0.5) { out += TONE(n, y0, h2, l("ink", 2, `M${r1(X(i) - h2 * 1.12)} ${r1(ny + 2)}V${y0 + 10}`) + HEAD(X(i), ny, h2, "ink")); if (TUNE[i - 1][1] !== 0.5) out += l("ink", 5, `M${r1(X(i) - h2 * 1.12)} ${y0 + 10}H${r1(X(i + 3) - h2 * 1.12)}`); }
    else out += NOTE(X(i), n, y0, h2, upAt(i), "ink", d === 2 ? "half" : "quarter");
    if ((beats[i + 1] - 1) % 4 === 0 && !last) out += BARLINE(X(i + 1) - 17, y0, h2, 2.5);
  }
  const end = 892; return out + (row < 2 ? BARLINE(end, y0, h2, 2.5) : l("ink", 2.5, `M${end - 10} ${y0 - 8 * h2}V${y0}`) + l("ink", 7, `M${end - 1} ${y0 - 8 * h2 + 2}V${y0 - 2}`));
}).join("") + [...Array(12)].map((_, i) => FIX(388 + i * 41, 134, i + 1, 0.62)).join("") + k("names", [...Array(12)].map((_, i) => T(388 + i * 41, 167, 21, String((i % 4) + 1))).join("")));

export const svg = `<svg class="pu-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${FLOORS}${SHEET}${MARKS}${TWOS}${OPENS}${VALUES}${SIGNS}${ROWS}${REST}${WHOLE}${DRUM}${STICKS}</svg>`;

/* ---------- The style sheet ---------- */
const sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1";
const VIEWS = ["marks", "two", "start", "values", "sign", "rows", "rest", "whole"];
export const css = `${head}
${S} .pu-num{font-family:Georgia,"Times New Roman",serif;font-weight:700;font-style:normal}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${VIEWS.map((n) => `.pu-${n}`).join()},.pu-more,.pu-m1,.pu-m2,.pu-m3,.pu-full,.pu-count,.pu-tail,.pu-taps,.pu-hard){opacity:0}
${VIEWS.map((n) => on("view", [n], `.pu-${n}`, SHOW)).join("")}${on("more", [1, 2, 3], ".pu-more", SHOW)}${on("view", ["sign"], ".pu-circle", SHOW)}${S}[data-view="sign"]${sel("more", 1)} .pu-circle{opacity:0}
${on("size", [1, 2], ".pu-m0", HIDE)}${on("size", [1, 2], ".pu-m1", SHOW)}${on("size", [1], ".pu-m3", SHOW)}${on("size", [2], ".pu-m2", SHOW)}
${on("part", [1], ":is(.pu-full,.pu-bar2)", SHOW)}${on("part", [2, 3, 4], ".pu-bar2", SHOW)}${on("part", [2], ".pu-under", HIDE)}${on("part", [3, 4], ".pu-count", SHOW)}${on("part", [4], ".pu-tail", SHOW)}
${on("hit", [1, 2], ".pu-taps", SHOW)}${on("hit", [1, 2], ".pu-lies", HIDE)}${on("hit", [2], ".pu-hard", SHOW)}
@keyframes pu-tap{0%{transform:rotate(0deg)}45%{transform:rotate(22deg)}100%{transform:rotate(0deg)}}
@keyframes pu-strike{0%,20%,40%,60%,80%,100%{transform:rotate(0deg)}9%,89%{transform:rotate(38deg)}29%,49%,69%{transform:rotate(12deg)}}
@keyframes pu-burst{0%,19%{opacity:0}20%,32%{opacity:1}37%,98%{opacity:0}100%{opacity:1}}
${S} .pu-arm{transform-origin:740px 376px}${S}.is-live${sel("hit", 1)} .pu-arm{animation:pu-tap .6s ease-in-out 4}${S}.is-live${sel("hit", 2)} .pu-arm{animation:pu-strike 3s ease-in-out}${S}.is-live${sel("hit", 2)} .pu-hard{animation:pu-burst 3s linear}
${S}${sel("names", "off")} .pu-names{opacity:0}${S}[data-box="narrow"] .pu-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { view: "bare", size: 0, more: 0, part: 0, hit: 0 };
export const story = {
  id: "beat", title: "Beat and measure", after: "", ages: "Age 11 and up", grain: "line",
  about: "One strong drumbeat, and the line that stands before it.",
  start: { set: { ...START }, look: "A drum stands on a table, and a stick lies beside it. A sheet of paper hangs above them, with nothing on it." },
  pages: [
    { lines: ["Tap evenly to a tune, and each one of the taps is called a beat."], beats: [
      b(0, 4, { hit: 1 }, "The stick taps the drum again and again. The time from one tap to the next is always the same."),
      b(0, 14, { view: "marks" }, "Four round marks on the paper stand for four beats. They are all alike.")] },
    { lines: ["The first beat of a group is stronger, and that is its accent."], beats: [
      b(0, 2, { size: 1 }, "The first mark is larger now. It stands for a stronger beat."),
      b(0, 12, { hit: 2 }, "The drum is struck harder on that beat than on the other three.")] },
    { lines: ["A measure is one group of beats."], beats: [
      b(0, 6, { view: "two", hit: 0 }, "Here are two measures, one after the other. Each has four beats, and the first of the four is the strongest.")] },
    { lines: ["A bar is a line that stands right before the strongest beat."], beats: [
      b(0, 4, { view: "start", size: 1 }, "Here is the staff, with the start of the tune. Two bars go across it, and each is an upright line."),
      b(0, 11, { hit: 2 }, "The largest marks are under the notes that come right after a bar. Some people call a whole measure a bar as well.")] },
    { lines: ["This tune has four beats in each of its measures."], beats: [
      b(0, 9, { part: 1, hit: 1 }, "This is the first full measure of the tune, from one bar to the next. It has four quarter notes, each over its own mark.")] },
    { lines: ["The first beat is the strongest, and the third is strong as well."], beats: [
      b(0, 5, { part: 0 }, "The first of the four marks is the largest."),
      b(0, 12, { size: 2 }, "The third mark is smaller than the first, and larger than the second and the fourth.")] },
    { lines: ["Here a quarter note lasts for one beat, and a half note lasts for two beats."], beats: [
      b(0, 7, { view: "values", hit: 0 }, "The quarter note stands over one mark."),
      b(0, 15, { more: 1 }, "The half note has two marks to itself. Two eighth notes share one mark, with half a beat for each.")] },
    { lines: ["The measure sign after the clef tells how many beats a measure has."], beats: [
      b(0, 5, { view: "sign", more: 0 }, "Many people call it a time signature. This one looks like the letter C, but it is a circle with a gap in it. It stands for four beats, each as long as a quarter note."),
      b(0, 12, { more: 1 }, "Two numbers can stand in its place, one over the other. A 4 over a 4 says the same: four beats, each as long as a quarter note.")] },
    { lines: ["Tempo is how fast the beats go."], beats: [
      b(0, 6, { view: "rows", more: 0, hit: 1 }, "There are two rows of marks. In the lower row they stand closer together, for beats that come faster.")] },
    { lines: ["The tune begins in the middle of a measure, on the third of its beats."], beats: [
      b(0, 8, { view: "start", part: 2, more: 1, hit: 0 }, "Here is the start of the tune again. Only two notes stand before the first bar."),
      b(0, 14, { part: 0 }, "They fall on the third beat and the fourth. The next note comes right after the bar, on the strongest beat.")] },
    { lines: ["A rest takes up beats as well, though nothing is heard in it."], beats: [
      b(0, 4, { view: "rest", more: 0 }, "This sign is a quarter rest. It takes up one beat, as a quarter note does here."),
      b(0, 12, { more: 1, hit: 1 }, "The marks go on under it, as even as before.")] },
    { lines: ["Count two beats, and begin on three."], beats: [
      b(0, 2, { view: "start", more: 1, part: 3 }, "Two marks come first, with the numbers 1 and 2. No note stands over them."),
      b(0, 6, { view: "whole" }, "The tune comes in with the numbers 3 and 4. Then comes the bar, and the count begins again at 1.", "A drum with its stick stands on the table. On the paper above it is the whole tune, on three staffs, with an upright line before each strongest beat. Under the first staff is a row of round marks with numbers, from 1 to 4 again and again, and the first of each four is the largest.")] },
  ],
  cover: { ...START, view: "start", size: 2, hit: 1 },
  /* What the words sound (story/tune.js): the tune four times through, and the drum at each "beat". */
  tune: { notes: TUNE, words: { "1.15": "drum", "2.3": "drum", "3.7": "drum", "4.12": "drum", "5.5": "drum", "6.3": "drum", "7.8": "drum", "7.16": "drum", "8.10": "drum", "9.6": "drum", "10.15": "drum", "11.5": "drum", "12.3": "drum" } },
};
