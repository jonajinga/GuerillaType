/* High and low: the second unit of Music (plans/music.md).

   One long string, which gives a D, over a fingerboard with eight marks. Each mark stands at its true place: the part
   from the finger to the right end is to the whole string as the D's rate is to the mark's own (PITCH, story/tune.js,
   the one table the words sound from). The lines on the paper have waves as far apart as that part is long. The red dot
   marks the middle of the part that is plucked, so it goes with the finger. On the lower paper the letters stand by
   half steps, so that a whole step is seen to be two.

   The state, on the root:
     data-at      0, E, F, G, A, B, C, H, X     where the finger is: nowhere, on a mark (H is the high D), or on the E past it
     data-pluck   0, 1                          the string is still; plucked
     data-line    0, 1, 2                       nothing on the paper; the waves; and the whole string's above them
     data-marks   0, 1, 2                       no letters; the letters; each with its mark lit
     data-steps   0, 6, 1, 2, 3, 4, 5           no; the letters on paper; one half step; both; the whole steps; the octave; a finger's way
     data-tune    0, 1                          the tune under the marks
     data-names   off                           the check takes the names away */

import { PITCH } from "../../src/assets/js/story/tune.js";
import { room, TUNE } from "./music-room.mjs";
const { r1, v, p, l, o, el, rect, g, k, T, FLOORS, FINGER, S, head } = room("hl");

/* ---------- The string and its places ---------- */
const X0 = 356, X1 = 904, SY = 176, TOP = 198, LOW = PITCH("D4");
const AT = { 0: "D4", E: "E4", F: "F4", G: "G4", A: "A4", B: "B4", C: "C5", H: "D5", X: "E5" };
const part = (n) => LOW / PITCH(n), X = (n) => X1 - (X1 - X0) * part(n);
const NAMED = [["D", "D4"], ["E", "E4"], ["F", "F4"], ["G", "G4"], ["A", "A4"], ["B", "B4"], ["C", "C5"], ["D", "D5"]];
const LX = [362, 402, 440, 488, 532, 572, 610, 650];               // where the letters stand, with room for each
const BOX = `${rect("tabled", 338, 376, 586, 16, 8, ' opacity=".5"')}${rect("boxd", 326, 236, 608, 146, 12)}${rect("box", 326, 230, 608, 138, 12)}${rect("boxl", 326, 230, 608, 16, 8)}${[290, 330, 354].map((y, i) => l("boxd", 2, `M${690 + i * 9} ${y}C740 ${y + 6} 800 ${y - 6} ${912 - i * 10} ${y + 3}`, ' opacity=".45"')).join("")}${el("boxd", 800, 300, 56, 30)}${el("hole", 800, 301, 49, 24)}
${rect("hole", X0 - 14, TOP, 352, 32, 5)}${rect("tabled", X0 - 14, TOP, 352, 8, 4)}${p("stick", `M${X0 - 12} 214L${X0 - 4} ${SY - 4}H${X0 + 4}L${X0 + 9} 214Z`)}${p("stick", `M${X1 - 15} 232L${X1 - 4} ${SY - 4}H${X1 + 4}L${X1 + 15} 232Z`)}${l("strd", 7, `M${X0} ${SY}L334 226M${X1} ${SY}L930 230`)}${l("str", 3.5, `M${X0} ${SY}L334 226M${X1} ${SY}L930 230`)}${o("metald", 334, 226, 8)}${o("metald", 928, 230, 8)}
${NAMED.map(([, n]) => rect("copl", X(n) - 2, TOP + 6, 4, 24, 1)).join("")}`;

/* The string with the finger at a place: from the left end down to the fingerboard, and the rest free. */
const SHAPE = (id) => {
  const open = id === "0", x = open ? X0 : X(AT[id]), y = open ? SY : TOP - 2, mid = (x + X1) / 2, my = (y + SY) / 2, a = 6 + 22 * part(AT[id]);
  const bow = (z) => `M${r1(x)} ${y}Q${r1(mid)} ${r1(my - 2 * z)} ${X1} ${SY}`, left = open ? "" : `M${X0} ${SY}L${r1(x)} ${y}`;
  const dot = (z) => `${o("redd", mid, my - z, 13)}${o("red", mid, my - z, 10)}`;
  return k(`a${id}`, `${left ? l("strd", 8, left) + l("str", 4, left) : ""}${k("still", `${l("strd", 8, bow(0))}${l("str", 4, bow(0))}${dot(0)}`)}${k("swing", `${p("str", `${bow(a)}Q${r1(mid)} ${r1(my + 2 * a)} ${r1(x)} ${y}Z`, ' opacity=".34"')}${l("strd", 2.5, bow(-a), ' opacity=".5"')}<g class="hl-go" style="transform-origin:${r1(mid)}px ${r1(my)}px">${l("strd", 8, bow(a))}${l("str", 4, bow(a))}${dot(a)}</g>`)}`);
};
const HAND = k("hand", `<g transform="translate(${r1(-767 * 0.72)} ${r1(-218 * 0.8)}) scale(.72 .8)">${p("blued", "M700-60H812V0H700Z")}${FINGER}</g>`);
const LETTERS = k("letters", `${k("names", NAMED.map(([c, n], i) => `${l("paper", 2.5, `M${r1(X(n))} ${TOP + 34}L${LX[i]} 258`)}${rect("paper", LX[i] - 16, 256, 32, 38, 6)}${T(LX[i], 285, 27, c)}`).join(""))}`);
const LIT = k("lit", NAMED.map(([, n]) => o("red", X(n), TOP + 18, 7)).join(""));

/* ---------- The papers ---------- */
const PX0 = 372, PX1 = 888, WAVE = 58, UP = 468, DOWN = 538, SOLO = 506;
const PAPER = (top = 426, h = 152, w = 580) => `${rect("paperd", 345, top + 6, w, h, 5)}${rect("paper", 340, top, w, h, 5)}`;
const sine = (y, w, a) => { let d = ""; for (let x = 0; x <= PX1 - PX0 + 0.01; x += w / 8) d += `${d ? "L" : "M"}${r1(PX0 + x)} ${r1(y - a * Math.sin((x / w) * 2 * Math.PI))}`; return d; };
const RULE = (y) => l("rule", 2, `M356 ${y}H904`, ' stroke-dasharray="2 9"');
const WAVES = `${PAPER()}${k("one", `${RULE(SOLO)}${Object.keys(AT).map((id) => k(`w${id}`, l("red", 5, sine(SOLO, WAVE * part(AT[id]), 28)))).join("")}`)}${k("two", `${RULE(UP)}${RULE(DOWN)}${l("soft", 5, sine(UP, WAVE, 22))}${Object.keys(AT).filter((id) => id !== "0").map((id) => k(`w${id}`, l("red", 5, sine(DOWN, WAVE * part(AT[id]), 22)))).join("")}`)}`;
const HALF = { D4: 0, E4: 2, F4: 3, G4: 5, A4: 7, B4: 9, C5: 10, D5: 12 }, HX = (n) => 384 + HALF[n] * 41;
const arc = (a, b2, c, w, h) => l(c, w, `M${HX(a) + 5} 516C${HX(a) + 8} ${516 - h} ${HX(b2) - 8} ${516 - h} ${HX(b2) - 5} 516`);
const PAIRS = NAMED.slice(1).map(([, n], i) => [NAMED[i][1], n]);
const STEPS = k("steps", `${PAPER(410, 172)}${l("dim", 3, [...Array(13)].map((_, i) => `M${384 + i * 41} 517V535`).join(""))}${NAMED.map(([, n]) => o("ink", HX(n), 526, 6)).join("")}${k("names", NAMED.map(([c, n]) => T(HX(n), 568, 30, c)).join(""))}
${k("h1", arc("E4", "F4", "red", 7, 50))}${k("h2", arc("B4", "C5", "red", 7, 50))}${k("whole", PAIRS.filter(([a, b2]) => HALF[b2] - HALF[a] === 2).map(([a, b2]) => arc(a, b2, "soft", 6, 50)).join(""))}${k("oct", `${l("ink", 6, `M${HX("D4")} 508C${HX("D4") + 30} 412 ${HX("D5") - 30} 412 ${HX("D5")} 508`)}${o("red", HX("D4"), 526, 10)}${o("red", HX("D5"), 526, 10)}`)}${k("way", `${NAMED.map(([, n]) => o("red", HX(n), 526, 10)).join("")}${l("red", 5, `M${HX("D4") + 20} 470H${HX("D5") - 20}M${HX("D5") - 38} 454L${HX("D5") - 20} 470L${HX("D5") - 38} 486`)}`)}`);
/* The tune, from the top of the paper down, each note under the place that makes it. */
const ROW = 5, at = TUNE.map(([n], i) => [X(n), 430 + i * ROW]);
const TUNES = k("tunes", `${PAPER(398, 196, 352)}${[...new Set(TUNE.map(([n]) => n))].map((n) => l("rule", 2, `M${r1(X(n))} 424V590`, ' stroke-dasharray="2 7"') + k("names", T(X(n), 418, 20, n[0]))).join("")}${l("ink", 2, at.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join(""), ' opacity=".55"')}${at.map(([x, y]) => o("red", x, y, 4)).join("")}`);

export const svg = `<svg class="hl-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${FLOORS}${BOX}${LETTERS}${LIT}${Object.keys(AT).map(SHAPE).join("")}${HAND}${k("waves", WAVES)}${STEPS}${TUNES}</svg>`;

/* ---------- The style sheet ---------- */
const sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1", ids = Object.keys(AT);
export const css = `${head}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .3s}
:is(${ids.map((n) => `.hl-a${n},.hl-w${n}`).join()},.hl-swing,.hl-hand,.hl-letters,.hl-lit,.hl-one,.hl-two,.hl-steps,.hl-h1,.hl-h2,.hl-whole,.hl-oct,.hl-way,.hl-tunes){opacity:0}
${ids.map((n) => on("at", [n], `:is(.hl-a${n},.hl-w${n})`, SHOW)).join("")}${on("at", ids.slice(1), ".hl-hand", SHOW)}
${S} g.hl-hand{transition:transform .5s ease-in-out,opacity .3s;transform:translate(${r1(X("E4"))}px,${TOP}px)}${ids.slice(1).map((n) => on("at", [n], ".hl-hand", `transform:translate(${r1(X(AT[n]))}px,${TOP}px)`)).join("")}
${on("pluck", [1], ".hl-swing", SHOW)}${on("pluck", [1], ".hl-still", HIDE)}${on("line", [1], ".hl-one", SHOW)}${on("line", [2], ".hl-two", SHOW)}
${on("marks", [1, 2], ".hl-letters", SHOW)}${on("marks", [2], ".hl-lit", SHOW)}
${on("steps", [1, 2, 3, 4, 5, 6], ".hl-steps", SHOW)}${on("steps", [1, 2, 3], ".hl-h1", SHOW)}${on("steps", [2, 3], ".hl-h2", SHOW)}${on("steps", [3], ".hl-whole", SHOW)}${on("steps", [4], ".hl-oct", SHOW)}${on("steps", [5], ".hl-way", SHOW)}${on("tune", [1], ".hl-tunes", SHOW)}${on("tune", [1], ".hl-waves", HIDE)}
@keyframes hl-swing{0%{transform:scaleY(1)}50%{transform:scaleY(-1)}100%{transform:scaleY(1)}}
${S}.is-live${sel("pluck", 1)} .hl-go{animation:hl-swing .34s ease-in-out 5}
${S}${sel("names", "off")} .hl-names{opacity:0}${S}[data-box="narrow"] .hl-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { at: 0, pluck: 0, line: 0, marks: 0, steps: 0, tune: 0 };
export const story = {
  id: "high", title: "High and low", after: "", ages: "Age 11 and up", grain: "line",
  about: "A finger makes one string shorter, and higher, from letter to letter.",
  start: { set: { ...START }, look: "A long wooden box stands on a table, with one string stretched over it. Under the string lies a strip called the fingerboard, with eight marks on it. The string is still, and a red dot marks its middle." },
  pages: [
    { lines: ["Hold the string down on the fingerboard, and pluck a shorter part of it."], beats: [
      b(0, 2, {}, "This string is longer than the one before. The strip that lies under it is called the fingerboard."),
      b(0, 13, { at: "F", pluck: 1, line: 1 }, "A finger holds the string down. The part at the right of the finger has been plucked, and goes to and fro.")] },
    { lines: ["The shorter the part you pluck, the higher the pitch it gives."], beats: [
      b(0, 5, { at: "B" }, "The waves lie closer together now."),
      b(0, 11, { line: 2 }, "Above them are the waves of the whole string, to compare. Those lie farther apart, and their pitch is lower.")] },
    { lines: ["Let go, and the pitch falls."], beats: [
      b(0, 5, { at: 0, line: 1 }, "The whole string has been plucked again. Its waves are as far apart as they were at first.")] },
    { lines: ["Seven letters are used to name the tones: A B C D E F G."], beats: [
      b(0, 7, { pluck: 0, line: 0, marks: 1 }, "Beside each mark on the fingerboard is the letter of the tone that it gives."),
      b(0, 14, { marks: 2 }, "This string begins at D. From left to right the marks are D, E, F, G, A, B, C, and D, and each is higher than the last.")] },
    { lines: ["After G the letters begin again, with A."], beats: [
      b(0, 7, { at: "A", pluck: 1, line: 1, marks: 1 }, "The next mark after G is A.")] },
    { lines: ["From one letter to the next is a step up or down."], beats: [
      b(0, 11, { at: "B", steps: 6 }, "The finger goes from one mark to the next. How far apart two tones are in pitch is called an interval, and a step is a small one.")] },
    { lines: ["From E to F is a half step, and so is B to C."], beats: [
      b(0, 3, { at: "F", steps: 1 }, "The marks of E and F stand close together."),
      b(0, 13, { at: "C", steps: 2 }, "So do the marks of B and C.")] },
    { lines: ["The others are whole steps, each worth two half steps."], beats: [
      b(0, 4, { at: 0, pluck: 0, steps: 3 }, "The other marks stand farther apart. On the paper below, each small line is a half step from the next."),
      b(0, 9, { marks: 2 }, "There are five whole steps here, and two half steps.")] },
    { lines: ["From a letter up to the next like it is an octave."], beats: [
      b(0, 11, { marks: 1, steps: 4 }, "Here are eight letters, counted with the first and the last. The two at the ends are the same letter.")] },
    { lines: ["From the low D to the high D on this string there is just one octave."], beats: [
      b(0, 3, { pluck: 1 }, "No finger holds the string, and it gives its lowest tone."),
      b(0, 7, { at: "H" }, "The finger is at the last mark now. The tone has the same letter, and it is higher.")] },
    { lines: ["This string can give every letter, if a finger finds the places."], beats: [
      b(0, 11, { steps: 5, marks: 2 }, "The finger goes from mark to mark, up to the last.")] },
    { lines: ["A player who knows them can play this tune on one string."], beats: [
      b(0, 6, { at: 0, pluck: 0, steps: 0, marks: 0, tune: 1 }, "The tune runs down the paper, each of its dots under the place that makes it. One tone, an E, lies a little past the last mark."),
      b(0, 11, { at: "G", pluck: 1 }, "The finger goes from place to place, as the tune goes up and down.", "The long box on its table again. A finger holds the string down on the fingerboard, and the part at its right goes to and fro. On the paper below run the red dots of the tune, each under the place that makes it.")] },
  ],
  cover: { ...START, at: "A", pluck: 1, line: 1 },
  /* What the words sound (story/tune.js): the tune four times through, and each lone letter its own pitch. */
  tune: { notes: TUNE, words: { "4.9": "A4", "4.10": "B4", "4.11": "C5", "4.12": "D5", "4.13": "E5", "4.14": "F5", "4.15": "G5", "5.2": "G4", "5.8": "A4", "7.2": "E4", "7.4": "F4", "7.12": "B4", "7.14": "C5", "10.4": "D4", "10.8": "D5" } },
};
