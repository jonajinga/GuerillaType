/* The instruments: the sixth unit of Music, and the last (plans/music.md).

   The tune is handed from family to family. The instruments of a family stand side by side at one scale (IN below, so
   many points to an inch), by the lengths that the book gives; the scale differs from family to family, and only one
   family is seen at a time where sizes are spoken of. The strip under them shows the wave of the tone that the words
   have then, all at one pitch, each with a shape of its own (story/tune.js makes the same shapes to be heard).

   The state, on the root:
     data-view    none, all, strings, bowing, woods, reed, brass, mouth, slide, drums, two, end     what is in the room
     data-more    0, 1         the second thing in the picture
     data-tone    string, bow, flute, reed, horn, two     the wave on the strip
     data-names   off          the check takes the names away */

import { room, TUNE } from "./music-room.mjs";
import { written } from "./music-staff.mjs";
import { band, BRASS } from "./music-band.mjs";
import { PITCH, RATE, render } from "../../src/assets/js/story/tune.js";
const R = room("ob"), { r1, v, p, l, o, el, rect, g, k, T, FLOORS, S, head } = R;
const { LINES, CLEF, NOTE, TUNEROWS } = written(R);
const B = band(R);
const at = (x, y, z, s, turn = 0) => g(`translate(${r1(x)} ${r1(y)})${turn ? ` rotate(${turn})` : ""} scale(${r1(z * 1000) / 1000})`, s);
const TAG = (x, y, t, z = 25) => { const w = t.length * z * 0.56 + 18; return rect("paper", x - w / 2, y - z * 0.98, w, z * 1.34, 6) + T(x, y, z, t); };

/* ---------- The strip ---------- */
/* The wave of each tone is read from the sound itself: the G that the words sound, a third of a second after it
   begins (story/tune.js), 44 points to each time it comes round. Only its height is made alike in all. */
const PY = 536, TONES = ["string", "bow", "flute", "reed", "horn"], TURN = RATE / PITCH("G4");
const HEARD = Object.fromEntries(TONES.map((n) => {
  const s = render(n === "string" ? "G4" : `${n} G4`), read = (t) => { const i = Math.floor(t); return s[i] + (t - i) * (s[i + 1] - s[i]); };
  let from = Math.round(RATE / 3); while (!(s[from] <= 0 && s[from + 1] > 0 && s[from + 8] > s[from + 1])) from++;
  let top = 0; for (let i = 0; i < 13 * TURN; i++) top = Math.max(top, Math.abs(s[from + i]));
  return [n, (t) => read(from + t * TURN) / top];
}));
const WAVE = (tone, x0 = 366, x1 = 894, high = 34) => {
  /* Forty points to each turn, each written as its height above or below the one before, which packs small. */
  let was = Math.round(PY * 2), d = `M${x0} ${PY}`;
  for (let x = x0 + 1.1; x <= x1; x += 1.1) { const y = Math.round((PY - high * HEARD[tone]((x - x0) / 44)) * 2); d += `l1.1 ${(y - was) / 2}`; was = y; }
  return l("red", 3.5, d);
};
const STRIP = k("strip", `${rect("paperd", 345, 474, 580, 124, 5)}${rect("paper", 340, 468, 580, 124, 5)}${l("rule", 2, `M356 ${PY}H904`, ' stroke-dasharray="2 9"')}${TONES.map((n) => k(`t${n}`, WAVE(n))).join("")}${k("ttwo", WAVE("bow", 366, 604) + WAVE("horn", 656, 894))}`);

/* ---------- The families ---------- */
/* A fiddle is 331 high in its drawing, from the scroll to the foot. */
const FID = 331, IN = 4.5, tall = (inches, y) => { const z = (inches * IN) / FID; return [z, y - 176 * z]; };
const FIDDLES = [[23.5, 404, "violin", "FIDDLE"], [26, 508, "viola", "FIDDLE"], [46, 640, "cello", "CELLO"], [78, 816, "bass", "BASS"]].map(([n, x, name, kind]) => { const [z, y] = tall(n, 412); return { x, z, y, name, kind }; });
const BOWS = [[29.5, 452], [28, 562], [28, 716], [23.5, 904]];
const STRINGS = k("strings", `${FIDDLES.map(({ x, z, y, kind }) => at(x, y, z, B[kind])).join("")}${BOWS.map(([n, x]) => at(x, 412 - (n * IN) / 2, (n * IN) / 250, B.BOW, -90)).join("")}${k("lit", [FIDDLES[0], FIDDLES[3]].map(({ x, z, y }) => l("red", 5, `M${r1(x)} ${r1(y - 106 * z)}V${r1(y + 86 * z)}`)).join(""))}${k("names", FIDDLES.map(({ x, name }) => TAG(x, 452, name)).join(""))}`);
const PLAY = k("bowing", `${at(600, 226, 1.12, B.FIDDLE)}<g class="ob-arm">${at(618, 282, 1.84, B.BOW, -8)}</g>${k("names", TAG(806, 330, "bow", 32))}`);

const WI = 7.2;                                                             // points to an inch, for the woodwinds
const long = (inches, high) => (inches * WI) / high;
const WOODS = k("woods", `${k("glow", rect("gold", 372, 42, 214, 76, 16))}${at(478, 80, long(26.5, 340), B.FLUTE)}${at(414, 298, long(24.5, 304), B.OBOE)}${at(566, 286, long(28, 306), B.CLARINET)}${at(770, 214, long(51.5, 336), B.BASSOON)}${k("names", TAG(478, 148, "flute") + TAG(414, 432, "oboe") + TAG(566, 432, "clarinet") + TAG(770, 442, "bassoon"))}`);
const REED = k("reed", `${g("translate(640 236) rotate(-62)", `${rect("copd", -28, 180, 66, 40, 5)}${p("woodd", "M-44-192C-40-198-32-198-28-190C-2-120 46-60 54 10V148H62V190H-44Z")}${p("wood", "M-44-192C-42-196-38-196-36-190C-18-110 8-50 14 10V190H-44Z")}`)}${g("translate(640 236) rotate(-62)", k("cane", `${p("copd", "M-43-196L-48-196C-52-90-66-10-66 50V160H-43Z")}${p("copl", "M-45-188L-48-188C-51-90-61-10-61 50V155H-45Z")}${[50, 106].map((y0) => rect("metald", -72, y0, 134, 26, 5) + rect("metal", -72, y0, 134, 15, 4)).join("")}`))}${k("names", `${l("ink", 4, "M558 404L596 288")}${TAG(548, 440, "reed", 34)}`)}`);

const BRASSV = k("brass", `${at(430, 118, 0.578, B.HORN)}${at(610, 112, 0.479, B.TRUMPET)}${at(500, 346, 0.812, B.TROMBONE())}${at(826, 296, 0.878, B.TUBA)}${k("names", TAG(430, 230, "horn") + TAG(610, 176, "trumpet") + TAG(500, 440, "trombone") + TAG(822, 446, "tuba"))}`);
const MOUTH = k("mouth", `${p("brassd", "M330 206H470L520 236H700C716 236 716 276 700 276H520L470 306H330Z")}${p("metald", "M396 150C440 150 470 214 520 230H640V282H520C470 298 440 362 396 362Z")}${p("metal", "M396 158C434 158 462 216 512 230H640V262H512C462 262 434 330 396 330Z")}${rect("brassd", 640, 224, 280, 64, 6)}${rect("brass", 640, 224, 280, 46, 6)}${el("metald", 396, 256, 26, 106)}${el("hole", 396, 256, 18, 88)}`.replace(/^<path[^>]*>/, ""));
const SLIDE = k("slide", `${k("in", at(560, 220, 1.1, B.TROMBONE()))}${k("out", at(560, 220, 1.1, B.TROMBONE(100)) + l("red", 6, "M784 330H890M872 314L890 330L872 346"))}`);
const DRUMS = k("drums", `${at(470, 274, 0.84, B.KETTLE)}${at(796, 136, 0.55, B.SIDEDRUM)}${at(640, 396, 0.56, B.TRIANGLE)}${at(824, 366, 0.8, B.BELLS)}${k("cym", at(584, 92, 0.7, B.CYMBALS) + at(650, 98, 0.7, B.CYMBALS) + k("names", TAG(618, 186, "cymbals")))}${k("names", TAG(470, 456, "kettledrum") + TAG(796, 206, "side drum") + TAG(646, 456, "triangle") + TAG(820, 456, "bells"))}`);

/* One note over two instruments, and the end. */
const ONE = (x) => `${rect("paperd", x - 108, 42, 220, 150, 6)}${rect("paper", x - 112, 36, 220, 150, 6)}${LINES(152, 11, 3, x - 100, x + 96)}${CLEF(x - 70, 152, 11)}${NOTE(x + 28, "G4", 152, 11, 1, "red")}`;
const TWO = k("two", `${ONE(470)}${ONE(776)}${at(470, 324, 0.72, B.FIDDLE)}${at(772, 326, 0.88, B.HORN)}`);
const SMALL = (y, z) => `${at(366, y + 24 * z, z * 0.44, B.FIDDLE)}${at(424, y - 24 * z, z * 0.8, B.CELLO)}${at(504, y + 10 * z, z * 0.52, B.CLARINET)}${at(552, y - 14 * z, z * 0.66, B.BASSOON)}${at(618, y + 34 * z, z * 0.46, B.HORN)}${at(702, y + 4 * z, z * 0.56, B.TUBA)}${at(824, y + 20 * z, z * 0.48, B.KETTLE)}${at(890, y + 62 * z, z * 0.36, B.SIDEDRUM)}`;
const ALL = k("all", `${SMALL(262, 1.05)}${k("names", TAG(398, 436, "strings", 23) + TAG(530, 436, "woodwinds", 23) + TAG(676, 436, "brass", 23) + TAG(844, 436, "percussion", 23))}`);
const END = k("end", `${rect("paperd", 352, 18, 570, 236, 6)}${rect("paper", 344, 12, 570, 236, 6)}${TUNEROWS(5.2, [[0, 10, 72, 41, 456, 0], [10, 24, 146, 33, 440, 14], [24, 32, 222, 42, 440, 0]], () => "red").join("")}${SMALL(364, 0.78)}`);

export const svg = `<svg class="ob-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${FLOORS}${ALL}${STRINGS}${PLAY}${WOODS}${REED}${BRASSV}${MOUTH}${SLIDE}${DRUMS}${TWO}${STRIP}${END}</svg>`;

/* ---------- The style sheet ---------- */
const sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1";
const VIEWS = ["all", "strings", "bowing", "woods", "reed", "brass", "mouth", "slide", "drums", "two", "end"];
const EXTRA = { ...BRASS, gold: ["#F6E3A6", "#5A5470"] };
const add = (i) => Object.entries(EXTRA).map(([n, c]) => `--ob-${n}:${i < 2 ? c[i] : `light-dark(${c.join()})`}`).join(";");
export const css = `${head}
${S}{${add(0)}}[data-theme="dark"] ${S}{${add(1)}}${S}[data-by="day"]{${add(0)}}
@supports (color:light-dark(#000,#fff)){${S}{${add(2)}}}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${VIEWS.map((n) => `.ob-${n}`).join()},.ob-lit,.ob-glow,.ob-out,.ob-cym,.ob-ttwo,${TONES.map((n) => `.ob-t${n}`).join()}){opacity:0}
${VIEWS.map((n) => on("view", [n], `.ob-${n}`, SHOW)).join("")}${on("more", [1], ":is(.ob-lit,.ob-glow,.ob-out,.ob-cym)", SHOW)}${on("more", [1], ".ob-in", HIDE)}
${[...TONES, "two"].map((n) => on("tone", [n], `.ob-t${n}`, SHOW)).join("")}
@keyframes ob-bow{0%{transform:translate(-46px,6.5px)}50%{transform:translate(46px,-6.5px)}100%{transform:none}}
${S}.is-live${sel("view", "bowing")} .ob-arm{animation:ob-bow 1.5s ease-in-out 1}
${S}${sel("names", "off")} .ob-names{opacity:0}${S}[data-box="narrow"] .ob-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { view: "none", more: 0, tone: "string" };
export const story = {
  id: "band", title: "The instruments", after: "", ages: "Age 11 and up", grain: "line",
  about: "One tune is handed from family to family of an orchestra.",
  start: { set: { ...START }, look: "A room with a strip of paper along the bottom. A line runs along the strip in even waves. No instrument of the orchestra is there yet." },
  pages: [
    { lines: ["The four families of an orchestra are strings, woodwinds, brass, and percussion, with its drums."], beats: [
      b(0, 5, { view: "all" }, "An orchestra is a company of musicians who play together. Their instruments stand here in four groups."),
      b(0, 10, {}, "The line on the paper shows the true shape of a sound, the G that some words play when the sounds are on. When the words change their tone, the line changes with them."),
      b(0, 14, {}, "The harp has strings too, but it stands apart from the four families. It is not in the picture.")] },
    { lines: ["The strings are the violin, the viola, the cello, and the bass."], beats: [
      b(0, 0, { tone: "bow" }),
      b(0, 4, { view: "strings", tone: "bow" }, "The violin is the smallest. It has four strings, and so has each of the others."),
      b(0, 11, {}, "They are one kind of instrument in four sizes, though the shoulders of the largest slope. Its full name is the double bass.")] },
    { lines: ["A bow draws tones from them."], beats: [
      b(0, 5, { view: "bowing" }, "The bow goes across a string of the violin. For a special effect the player plucks the string instead.")] },
    { lines: ["The larger of them have longer strings, and so they give the lower tones."], beats: [
      b(0, 6, { view: "strings", more: 1 }, "Two strings are lit, one on the bass and one on the violin. The one on the bass is much the longer."),
      b(0, 13, { more: 0 }, "The viola is lower than the violin, and the cello is lower than the viola. The bass is the lowest of all.")] },
    { lines: ["The woodwinds are the flute, the oboe, the clarinet, and the bassoon."], beats: [
      b(0, 0, { tone: "flute" }),
      b(0, 6, { view: "woods", tone: "flute" }, "The oboe is a little shorter than the flute."),
      b(0, 11, {}, "The bassoon is the longest of the four, and often plays the lowest part.")] },
    { lines: ["Not all of them are wood."], beats: [
      b(0, 5, { more: 1 }, "Flutes were once always made of wood. Now they are often made of metal, and they are woodwinds still.")] },
    { lines: ["A clarinet has a reed, a strip of cane that vibrates as you blow."], beats: [
      b(0, 0, { tone: "reed" }),
      b(0, 4, { view: "reed", more: 0, tone: "reed" }, "This is the end of the clarinet that goes to the mouth, drawn large. The reed is the thin strip on it."),
      b(0, 13, {}, "The player holds the reed against the lower lip. The oboe and the bassoon have two strips together, called a double reed.")] },
    { lines: ["The brass are the horn, the trumpet, the trombone, and the tuba."], beats: [
      b(0, 0, { tone: "horn" }),
      b(0, 4, { view: "brass", tone: "horn" }, "The horn is one long tube. It is bent into a circle, so that it is easier to hold."),
      b(0, 11, {}, "The tuba plays the lowest part of the four.")] },
    { lines: ["A brass instrument has no reed."], beats: [
      b(0, 5, { view: "mouth" }, "This is the mouthpiece of a horn, drawn large, and there is no reed in it. The player stretches the lips across it, and blows.")] },
    { lines: ["The trombone has a slide that makes its tube longer, and its tone lower."], beats: [
      b(0, 4, { view: "slide" }, "The slide is all the way in now. One part of the tube fits into the other."),
      b(0, 13, { more: 1 }, "The slide has been pulled out, and the air goes a longer way. When it is pushed in, the tone is higher again.")] },
    { lines: ["Drums belong to the percussion, and so do the triangle and the bells."], beats: [
      b(0, 0, { tone: "string" }),
      b(0, 4, { view: "drums", more: 0, tone: "string" }, "The larger drum is a kettledrum. The player tunes it by making its skin tighter or looser. The other is a side drum."),
      b(0, 12, { more: 1 }, "The two round plates are cymbals, and they are percussion too.")] },
    { lines: ["Each instrument has its own quality."], beats: [
      b(0, 0, { tone: "bow" }),
      b(0, 1, { view: "two", more: 0, tone: "two" }, "The violin and the horn have the same note over them. When they give the same tone, a listener can still tell the one from the other."),
      b(0, 5, { view: "end", tone: "string" }, "Quality here is the kind of sound, and not how good it is. All four families are here again, and the whole tune is above them.", "The four families of the orchestra stand together in the room. Above them is the whole tune, on three staffs with bars, and below them a line runs along a strip of paper in even waves.")] },
  ],
  cover: { ...START, view: "strings", tone: "bow" },
  /* What the words sound (story/tune.js): the tune four times through, handed on from tone to tone, and a drum. */
  tune: { notes: TUNE, words: { "1.15": "drum", "11.1": "drum" }, tones: [["2.1", "bow"], ["5.1", "flute"], ["7.1", "reed"], ["8.1", "horn"], ["11.1", "string"], ["12.1", "bow"], ["12.2", "horn"], ["12.3", "bow"], ["12.4", "horn"], ["12.5", "bow"], ["12.6", "string"]] },
};
