/* Scales, melody, and harmony: the fifth unit of Music (plans/music.md).

   One sheet of paper. The scale stands on it by its half steps, on a ladder and in a row of letters, so that its two
   narrow steps are seen, and on the staff. The round is three rows of marks, drawn by time: what sounds together stands
   right under one another, all three rows are at one pitch, and a band goes along them with the words, a beat to a word
   (`round` in the story's tune; story/tune.js).

   The state, on the root:
     data-view    bare, ladder, scale, sharp, tune, chord, both, round     what is on the paper
     data-more    0, 1, 2       the second thing in the picture, and the third
     data-beat    0 to 32       where the band stands in the round
     data-names   off           the check takes the names away */

import { room, TUNE } from "./music-room.mjs";
import { STEP, beats, written } from "./music-staff.mjs";
const { r1, v, p, l, o, el, rect, g, k, T, FLOORS, S, head } = room("sc");
const { LINES, CLEF, TONE, HEAD, STEM, NOTE, TUNEROWS } = written({ r1, v, p, l, o, g });

const SHEET = `${rect("paperd", 352, 40, 570, 548, 6)}${rect("paper", 344, 34, 570, 548, 6)}`;
const SCALE = [["G4", 0], ["A4", 2], ["B4", 4], ["C5", 5], ["D5", 7], ["E5", 9], ["F#5", 11], ["G5", 12]];
/* A sharp: two light upright strokes, and two heavy ones that rise to the right. */
const SHARP = (x, y, h, c = "red") => l(c, r1(h * 0.2), `M${r1(x - h * 0.36)} ${r1(y - h * 1.5)}V${r1(y + h * 1.75)}M${r1(x + h * 0.36)} ${r1(y - h * 1.75)}V${r1(y + h * 1.5)}`) + l(c, r1(h * 0.5), `M${r1(x - h * 0.8)} ${r1(y - h * 0.42)}L${r1(x + h * 0.8)} ${r1(y - h * 0.86)}M${r1(x - h * 0.8)} ${r1(y + h * 0.86)}L${r1(x + h * 0.8)} ${r1(y + h * 0.42)}`);

/* ---------- The ladder ---------- */
const LX = (i) => 408 + i * 63, LY = (s) => 484 - s * 29;
const LADDER = k("ladder", `${k("more", [-1, 1].map((side) => l("box", 11, SCALE.map(([, s], i) => `${i ? "L" : "M"}${LX(i) + side * 24} ${LY(s) + side * 30}`).join(""))).join("") + SCALE.map(([, s], i) => l("boxd", 8, `M${LX(i) - 24} ${LY(s) - 30}L${LX(i) + 24} ${LY(s) + 30}`)).join(""))}${SCALE.map(([, s], i) => o("redd", LX(i), LY(s) + 2, 21) + o("red", LX(i), LY(s), 19)).join("")}`);

/* ---------- The scale on the staff, and its steps ---------- */
const H = 15, Y = 300, NX = (i) => 468 + i * 54 + (i > 5 ? 22 : 0), y = (n) => Y - STEP(n) * H;
const SCALES = (ink) => SCALE.map(([n], i) => (n[1] === "#" ? SHARP(NX(i) - 36, y(n), H) : "") + NOTE(NX(i), n, Y, H, i < 2, ink(i))).join("");
const HX = (s) => 384 + s * 41, arc = (a, b2, c, w) => l(c, w, `M${HX(a) + 5} 478C${HX(a) + 8} 428 ${HX(b2) - 8} 428 ${HX(b2) - 5} 478`);
const STEPS = `${l("dim", 3, [...Array(13)].map((_, i) => `M${HX(i)} 480V498`).join(""))}${SCALE.map(([, s]) => o("ink", HX(s), 489, 7)).join("")}${k("names", SCALE.map(([n, s]) => T(HX(s) + (n[1] ? 0 : 0), 534, 30, n[0])).join(""))}${SHARP(HX(11) + 20, 513, 7, "ink")}${SCALE.slice(1).map(([, s], i) => { const a = SCALE[i][1]; return s - a === 1 ? arc(a, s, "red", 7) : arc(a, s, "soft", 6); }).join("")}`;
const SCALEV = k("scale", `${LINES(Y, H, 3.4, 364, 894)}${CLEF(400, Y, H)}${SCALES(() => "ink")}${k("ends", [0, 7].map((i) => HEAD(NX(i), y(SCALE[i][0]), H, "red")).join("") + l("red", 5, `M${NX(0)} ${y("G4") - 128}C${NX(0) + 20} 96 ${NX(7) - 20} 84 ${NX(7)} ${y("G5") - 34}`))}${k("more", STEPS)}`);
const SHARPV = k("sharp", `${LINES(Y, H, 3.4, 364, 894)}${CLEF(400, Y, H)}${NOTE(590, "F5", Y, H, 0)}${NOTE(770, "F#5", Y, H, 0)}${SHARP(730, y("F#5"), H)}${l("red", 7, "M606 122C640 74 730 74 758 122")}${k("names", `${T(590, 420, 38, "F")}${T(770, 420, 38, "F")}`)}${SHARP(800, 407, 9, "ink")}`);

/* The tune under the scale. */
const TUNEV = k("tune", `${LINES(138, 8, 2, 364, 894)}${CLEF(386, 138, 8)}${SCALE.map(([n], i) => { const x = 460 + i * 58, ny = 138 - STEP(n) * 8; return n !== "F#5" ? NOTE(x, n, 138, 8, i < 2, "red") : k("not", SHARP(x - 21, ny, 8, "ink") + NOTE(x, n, 138, 8, i < 2, "red")); }).join("")}${l("rule", 3, "M364 186H894", ' stroke-dasharray="2 9"')}
${TUNEROWS(8, [[0, 10, 300, 41, 460, 0], [10, 24, 424, 33, 440, 14], [24, 32, 544, 42, 440, 0]].map((r) => r), (i) => (TUNE[i][0] === "D4" ? "soft" : "red")).join("")}${k("more", TUNE.map(([n], i) => (n === "D4" ? el("soft", 440 + (beats[i] - beats[24]) * 42, 544 + 8, 19, 17, ' opacity=".28"') : "")).join(""))}`);

/* ---------- The chord, and the melody beside it ---------- */
const CH = 19, CY = 386, cy = (n) => CY - STEP(n) * CH, TRIO = ["G4", "B4", "D5"];
const CHORD = (x) => `${l("ink", 5, `M${r1(x + CH * 1.12)} ${r1(cy("G4") - 5)}V${r1(cy("D5") - 6.6 * CH)}`)}${TRIO.map((n) => TONE(n, CY, CH, HEAD(x, cy(n), CH, "red"))).join("")}`;
const CHORDV = k("chord", `${k("lit", TRIO.map((n) => l("gold", 13, `M372 ${cy(n)}H888`)).join(""))}${LINES(CY, CH, 4, 364, 894)}${CLEF(408, CY, CH)}${CHORD(620)}${k("more", k("names", TRIO.map((n) => rect("paper", 692, cy(n) - 17, 44, 34, 4) + T(700, cy(n) + 13, 38, n[0], "ink", "start")).join("")))}
${k("place", `${[...Array(8)].map((_, i) => o(i < 5 && i % 2 === 0 ? "red" : "dim", 420 + i * 60, 494, i < 5 && i % 2 === 0 ? 15 : 9)).join("")}${k("names", [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => T(420 + i * 60, 546, 28, String(n))).join(""))}`)}`);
const BOTH = k("both", `${LINES(CY, CH, 4, 364, 894)}${CLEF(408, CY, CH)}${TRIO.map((n, i) => NOTE(500 + i * 66, n, CY, CH, i < 2, "red")).join("")}${l("red", 5, "M496 452H640M622 436L640 452L622 468")}${k("more", `${CHORD(800)}${l("red", 5, "M800 484V438M786 454L800 438L814 454")}`)}`);

/* ---------- The round ---------- */
const BX = 366, BW = 16.4, ROWY = [178, 344, 510], INK = ["red", "soft", "gold2"], ENTER = [0, 8, 16];
const PART = (row) => { let t = ENTER[row], out = ""; for (const [n, d] of TUNE) { if (t >= 32) break; out += rect(INK[row], BX + t * BW, ROWY[row] - (STEP(n) + 1) * 13, Math.min(d, 32 - t) * BW - 2.4, 13, 5); t += d; } return out; };
const ROUND = k("round", `${k("band", rect("gold", BX - 1, 54, BW, 508, 5))}${[3, 7, 11, 15, 19, 23, 27, 31].map((n) => ROWY.map((y0) => l("rule", 2.5, `M${r1(BX + (n - 1) * BW - 1.2)} ${y0 - 116}V${y0 + 18}`)).join("")).join("")}${ROWY.map((y0) => l("rule", 2, `M${BX} ${y0 + 24}H${BX + 32 * BW}`)).join("")}${[0, 1, 2].map(PART).join("")}${k("more", [1, 2].map((r) => l(INK[r], 4, `M${BX + 4} ${ROWY[r] - 40}H${r1(BX + ENTER[r] * BW - 12)}M${r1(BX + ENTER[r] * BW - 26)} ${ROWY[r] - 52}L${r1(BX + ENTER[r] * BW - 12)} ${ROWY[r] - 40}L${r1(BX + ENTER[r] * BW - 26)} ${ROWY[r] - 28}`)).join(""))}`);

export const svg = `<svg class="sc-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${FLOORS}${SHEET}${k("bare", LINES(Y, H, 3.4, 364, 894) + CLEF(400, Y, H))}${LADDER}${SCALEV}${SHARPV}${TUNEV}${CHORDV}${BOTH}${ROUND}</svg>`;

/* ---------- The style sheet ---------- */
const sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, SHOW = "opacity:1";
const VIEWS = ["bare", "ladder", "scale", "sharp", "tune", "chord", "both", "round"];
const EXTRA = { gold: ["#F6E3A6", "#5A5470"], gold2: ["#C98A12", "#F0BC4A"] };
const add = (i) => Object.entries(EXTRA).map(([n, c]) => `--sc-${n}:${i < 2 ? c[i] : `light-dark(${c.join()})`}`).join(";");
export const css = `${head}
${S}{${add(0)}}[data-theme="dark"] ${S}{${add(1)}}${S}[data-by="day"]{${add(0)}}
@supports (color:light-dark(#000,#fff)){${S}{${add(2)}}}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(${VIEWS.map((n) => `.sc-${n}`).join()},.sc-more,.sc-ends,.sc-lit,.sc-place,.sc-band){opacity:0}
${VIEWS.map((n) => on("view", [n], `.sc-${n}`, SHOW)).join("")}${on("more", [1, 2, 3], ".sc-more", SHOW)}${on("more", [2], ":is(.sc-ends,.sc-place)", SHOW)}${on("more", [3], ".sc-lit", SHOW)}${on("more", [1], ".sc-not", "opacity:.3")}
${S} g.sc-band{transition:transform .16s ease-out,opacity .3s}${[...Array(32)].map((_, i) => on("beat", [i + 1], ".sc-band", `opacity:1;transform:translateX(${r1(i * BW)}px)`)).join("")}
${S}${sel("names", "off")} .sc-names{opacity:0}${S}[data-box="narrow"] .sc-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { view: "bare", more: 0, beat: 0 };
export const story = {
  id: "scale", title: "Scales, melody, and harmony", after: "", ages: "Age 11 and up", grain: "line",
  about: "The tune comes from one scale, and at last three voices share it.",
  start: { set: { ...START }, look: "A sheet of paper with a staff on it, and a clef at the left. No note stands on it yet." },
  pages: [
    { lines: ["A scale is a row of tones going up or down, step by step."], beats: [
      b(0, 6, { view: "ladder" }, "Eight round marks stand in a row. Each is a little higher than the one before."),
      b(0, 13, { more: 1 }, "They climb like the steps of a ladder. The word scale comes from the Latin word for a ladder.")] },
    { lines: ["Here is the major scale of G: G A B C D E F sharp G."], beats: [
      b(0, 6, { view: "scale", more: 0 }, "The marks are notes on the staff now. They go from G up to the next G."),
      b(0, 15, { more: 1 }, "From B to C is a half step, and so is F sharp to G. The other steps are whole. Every major scale has its half steps in these two places, after the third tone and after the seventh.")] },
    { lines: ["F sharp is a half step above F."], beats: [
      b(0, 7, { view: "sharp", more: 0 }, "The small sign on the top line is a sharp. With it, the line stands for F sharp and not for F. The printed tune has this sign at the start of every staff, to show its key.")] },
    { lines: ["The first tone names the scale."], beats: [
      b(0, 5, { view: "scale", more: 2 }, "The first tone here is G, so this is the scale of G. The last is a G as well, an octave higher.")] },
    { lines: ["The tune takes its tones from this scale in another order."], beats: [
      b(0, 7, { view: "tune", more: 0 }, "The tune is written under the scale. Each of its notes has a letter that is in the scale."),
      b(0, 10, { more: 1 }, "The tune never comes to F sharp. It has a low D besides, an octave under the D of this scale.")] },
    { lines: ["When several tones sound at once, they make a chord."], beats: [
      b(0, 5, { view: "chord", more: 0 }, "Three notes stand one above another, on one stem. Notes that are written so are sounded together."),
      b(0, 9, { more: 1 }, "These three are G, B, and D.")] },
    { lines: ["G, B, and D together make up a triad, which is the simplest kind of chord."], beats: [
      b(0, 8, { more: 2 }, "They are the first tone of the scale of G, the third, and the fifth. Three tones that are chosen in this way are a triad."),
      b(0, 15, { more: 3 }, "On the staff they stand on three lines, one right above another.")] },
    { lines: ["A melody is one tone after another, and harmony is several tones at once."], beats: [
      b(0, 6, { view: "both", more: 0 }, "At the left, G, B, and D stand side by side. They are to be sounded one after another."),
      b(0, 13, { more: 1 }, "At the right, the same three stand one above another, to be sounded together. The same tones can serve for both.")] },
    { lines: ["In a round, all voices sing one tune, but start in turn."], beats: [
      b(0, 7, { view: "round", more: 0 }, "There are three rows of marks now, one under another, each in a color of its own. All three have the same tune."),
      b(0, 11, { more: 1 }, "Each row begins farther to the right than the one above it. That voice starts later. The paper ends before the lower two rows are done.")] },
    { lines: ["This tune is an old round."], beats: [
      b(0, 5, { more: 0 }, "It is Fr\u00e8re Jacques, from a French book of old songs. The book gives it to three voices, and each begins two measures after the one before.")] },
    { lines: ["First, one voice sings alone for eight beats, and then a second voice begins the tune."], beats: [
      b(0, 7, {}, "The first row goes on alone. Eight beats are two measures of this tune."),
      b(0, 15, {}, "The second voice sings the start of the tune, while the first voice goes on with the rest of it.")] },
    { lines: ["A third voice comes in, and three different parts of one tune sound together as harmony."], beats: [
      b(0, 4, {}, "It comes in eight beats after the second voice, and it too begins at the start."),
      b(0, 15, {}, "The first voice has come to the end of the tune, and can begin it again. So the tune can go round and round, and that gives a round its name.", "Three rows of marks stand one under another, in red, blue, and gold. All three have the same tune, and each begins farther to the right than the row above it. In each row a higher mark is a higher tone, and a longer mark is a longer one.")] },
  ],
  cover: { ...START, view: "round", beat: 17 },
  /* What the words sound (story/tune.js): the tune three times through, the tones of the scale, a chord, and a round. */
  tune: { notes: TUNE, words: { "2.7": "G4", "2.8": "G4", "2.9": "A4", "2.10": "B4", "2.11": "C5", "2.12": "D5", "2.13": "E5", "2.14": "F#5", "2.15": "rest", "2.16": "G5", "3.1": "F#5", "3.8": "F5", "6.10": "G4+B4+D5", "7.1": "G4", "7.2": "B4", "7.4": "D5", "7.16": "G4+B4+D5" }, round: { line: 11, enter: ENTER } },
};
/* The band goes on with every word of the round, a beat to a word. */
story.pages.slice(10).forEach((page, i) => {
  for (let w = 0; w < 16; w++) {
    const at = page.beats.find((x) => x.at[1] === w), beat = i * 16 + w + 1;
    if (at) at.set.beat = beat; else page.beats.push(b(0, w, { beat }));
  }
  page.beats.sort((x, y2) => x.at[1] - y2.at[1]);
});
