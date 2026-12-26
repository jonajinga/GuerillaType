/* Notes on the staff: the third unit of Music (plans/music.md).

   One sheet of paper, and one note with a red head. A tone's place on the staff is worked out from its letter alone
   (STEP: half a space for each letter), and each note says in the markup which tone it stands for (data-tone), so that
   the gate can hold the picture to the pitch that the word sounds. The stems follow the rule of the book: up below the
   middle line, down above it, and on it with the note that follows. The tune is that of TUNE (music-room.mjs).

   The state, on the root:
     data-view    one, start, whole       the big staff; its first eight notes; the tune on two staffs
     data-staff   0, 1, 2                 bare paper; the lines; their spaces marked
     data-clef    0, 1                    the clef
     data-at      0, D4 to F5, S          where the red note is; S is on the line of G, further left
     data-kind    quarter, half, eighth   its shape
     data-names   off                     the check takes the names away
     data-more    0, trail, all, low, parts, two, bar, pair, letters     what stands beside it */

import { room, TUNE } from "./music-room.mjs";
const { r1, v, p, l, o, el, rect, g, k, T, FLOORS, S, head } = room("nt");

const NAMES = ["D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5"];
const STEP = (n) => "CDEFGAB".indexOf(n[0]) + 7 * n[1] - 30;            // 0 on the bottom line, which is E
/* One staff: its bottom line at y, and `h` for half a space. */
const LINES = (y, h, w, x0 = 372, x1 = 888) => l("ink", w, [0, 2, 4, 6, 8].map((i) => `M${x0} ${y - i * h}H${x1}`).join(""));
/* The clef, whose curl goes around the line of G. Its own shape, by strokes, in half spaces of 22. */
const CLEF = (x, y, h) => g(`translate(${x} ${r1(y - 2 * h)}) scale(${r1((h / 22) * 1000) / 1000})`, `${l("ink", 9, "M8 17C-19 18-22-29 5-33C43-37 50 36 6 41C-42 45-61-9-34-50C-13-80 21-100 19-133C17-156 0-154-5-132C-11-102 3-22 13 52C18 86-6 98-20 82")}${o("ink", -14, 78, 12)}`);
/* What stands for a tone says so: the tone, its height, the bottom line, and half a space, for the gate. */
const TONE = (n, y0, h, s) => `<g data-tone="${n} ${r1(y0 - STEP(n) * h)} ${y0} ${h}">${s}</g>`;
/* A note at x, for a tone, on a staff. */
const HEAD = (x, y, h, c, open) => { const a = h * 1.17, b = h * 0.86; return open ? `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a - h * 0.13)}" ry="${r1(b - h * 0.13)}" transform="rotate(-20 ${r1(x)} ${r1(y)})" fill="none" stroke="${v(c)}" stroke-width="${r1(h * 0.27)}"/>` : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" transform="rotate(-20 ${r1(x)} ${r1(y)})" fill="${v(c)}"/>`; };
const STEM = (x, y, h, up, c = "ink", w = h * 0.24, len = 7) => l(c, r1(w), up ? `M${r1(x + h * 1.12)} ${r1(y - h * 0.3)}V${r1(y - len * h)}` : `M${r1(x - h * 1.12)} ${r1(y + h * 0.3)}V${r1(y + len * h)}`);
const HOOK = (x, y, h, c = "ink") => { const X = x + h * 1.12, Y = y - 7 * h; return p(c, `M${r1(X)} ${r1(Y)}C${r1(X + h * 0.1)} ${r1(Y + h * 1.7)} ${r1(X + h * 1.9)} ${r1(Y + h * 1.9)} ${r1(X + h * 1.35)} ${r1(Y + h * 4.3)}C${r1(X + h * 1.35)} ${r1(Y + h * 2.7)} ${r1(X + h * 0.5)} ${r1(Y + h * 2.2)} ${r1(X - h * 0.05)} ${r1(Y + h * 1.9)}Z`); };
const NOTE = (x, n, y0, h, up, c = "ink", kind = "quarter") => { const y = y0 - STEP(n) * h; return TONE(n, y0, h, `${STEM(x, y, h, up, "ink")}${kind === "eighth" ? HOOK(x, y, h) : ""}${HEAD(x, y, h, c, kind === "half")}`); };

/* ---------- The big staff ---------- */
const Y = 372, H = 18, COL = (n) => 458 + NAMES.indexOf(n) * 45.5, y = (n) => Y - STEP(n) * H;
const SHEET = `${rect("paperd", 352, 40, 570, 548, 6)}${rect("paper", 344, 34, 570, 548, 6)}`;
const SPACES = k("spaces", [0, 1, 2, 3].map((i) => rect("gold", 376, Y - (i + 1) * 2 * H + 4, 508, 2 * H - 8, 4)).join("") + [-1, 4].map((i) => rect("gold", 376, Y - (i + 1) * 2 * H + 4, 508, 2 * H - 8, 4, ' opacity=".5"')).join(""));
const UPS = ["D4", "E4", "F4", "G4", "A4", "B4"];
const RED = k("red", `${k("up", STEM(0, 0, H, 1))}${k("down", STEM(0, 0, H, 0))}${k("hook", HOOK(0, 0, H))}${k("full", HEAD(0, 0, H, "red"))}${k("ring", HEAD(0, 0, H, "red", 1))}`);
const LET = (n) => `${l("dim", 2, `M${COL(n)} ${y(n) + 22}V436`, ' stroke-dasharray="2 7"')}${T(COL(n), 472, 32, n[0])}`;
const TRAIL = k("trail", ["A4", "B4", "C5", "D5", "E5"].map((n) => HEAD(COL(n), y(n), H, "dim")).join("") + l("red", 5, `M${COL("A4") + 4} ${y("A4") - 50}L${COL("E5") - 6} ${y("E5") - 50}M${COL("E5") - 32} ${y("E5") - 54}L${COL("E5") - 6} ${y("E5") - 50}L${COL("E5") - 16} ${y("E5") - 26}`));
const ALL = k("all", NAMES.slice(1).map((n) => TONE(n, Y, H, HEAD(COL(n), y(n), H, "ink"))).join("") + k("names", NAMES.slice(1).map(LET).join("")));
const LOW = k("low", k("names", LET("D4")));
const G = "G4", BAR = (x, w, c) => rect(c, x, 452, w, 26, 8), U = 84;
const PARTS = k("parts", `${NOTE(700, G, Y, H, 1, "ink", "eighth")}${k("names", `${rect("paper", 662, y(G) + 26, 76, 34, 4)}${T(700, y(G) + 52, 30, "head")}${rect("paper", 632, y(G) - 84, 80, 34, 4)}${T(708, y(G) - 58, 30, "stem", "ink", "end")}${rect("paper", 754, y(G) - 118, 80, 34, 4)}${T(758, y(G) - 92, 30, "hook", "ink", "start")}`)}`);
const TWO = k("two", `${NOTE(752, G, Y, H, 1)}${NOTE(840, G, Y, H, 1)}${BAR(728, U - 4, "ink")}${BAR(728 + U, U - 4, "ink")}`);
const ONEQ = k("bar", `${NOTE(752, G, Y, H, 1)}${BAR(728, U - 4, "ink")}`);
const PAIR = k("pair", (() => { const a = 816, b2 = 862, t = y(G) - 7 * H; return `${NOTE(a, G, Y, H, 1)}${NOTE(b2, G, Y, H, 1)}${l("ink", 13, `M${r1(a + H * 1.12)} ${t + 5}H${r1(b2 + H * 1.12)}`)}${BAR(a - 4, U / 2 - 4, "ink")}${BAR(a - 4 + U / 2, U / 2 - 4, "ink")}`; })());
const TIME = `${k("thalf", BAR(516, 2 * U - 4, "red"))}${k("teighth", BAR(516, U / 2 - 4, "red"))}`;
const EIGHT = k("start", TUNE.slice(0, 8).map(([n], i) => NOTE(490 + i * 52, n, Y, H, 1, i ? "ink" : "red")).join(""));
const ONE = k("one", `${SPACES}${k("lines", LINES(Y, H, 4))}${k("clef", CLEF(414, Y, H))}${TRAIL}${ALL}${LOW}${PARTS}${TWO}${ONEQ}${PAIR}${TIME}${RED}${EIGHT}`);

/* ---------- The whole tune, on two staffs ---------- */
const h2 = 9.8, ROWS = [[0, 14, 238, 8], [14, 32, 462, 20]];
const upAt = (i) => { for (let j = i; j < 32; j++) { const s = STEP(TUNE[j][0]); if (s !== 4) return s < 4; } return true; };
const WHOLE = k("whole", ROWS.map(([a, b2, y0, turn]) => {
  const gap = 450 / (b2 - a - 0.4), X = (i) => 432 + (i - a + (i >= turn ? 0.6 : 0)) * gap; let out = LINES(y0, h2, 2.5, 364, 894) + CLEF(396, y0, h2);
  for (let i = a; i < b2; i++) {
    const [n, d] = TUNE[i], ny = y0 - STEP(n) * h2;
    if (d === 0.5) { out += TONE(n, y0, h2, l("ink", 2.4, `M${r1(X(i) - h2 * 1.12)} ${r1(ny + 3)}V${y0 + 18}`) + HEAD(X(i), ny, h2, "ink")); if (TUNE[i - 1][1] !== 0.5) out += l("ink", 6, `M${r1(X(i) - h2 * 1.12)} ${y0 + 18}H${r1(X(i + 3) - h2 * 1.12)}`); }
    else out += NOTE(X(i), n, y0, h2, upAt(i), i ? "ink" : "red", d === 2 ? "half" : "quarter");
  }
  return out + k("letters", k("names", TUNE.slice(a, b2).map(([n], i) => T(X(a + i), y0 + 70, 22, n[0])).join("")));
}).join(""));

export const svg = `<svg class="nt-pic" viewBox="0 0 1260 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
${FLOORS}${SHEET}${ONE}${WHOLE}</svg>`;

/* ---------- The style sheet ---------- */
const sel = (n, ...xs) => (xs.length > 1 ? `:is(${xs.map((x) => `[data-${n}="${x}"]`).join()})` : `[data-${n}="${xs[0]}"]`);
const on = (n, xs, c, css) => `${S}${sel(n, ...xs)} ${c}{${css}}`, HIDE = "opacity:0", SHOW = "opacity:1";
const MORE = ["trail", "all", "low", "parts", "two", "bar", "pair"];
export const css = `${head}
${S}{--nt-gold:#F6E3A6}[data-theme="dark"] ${S}{--nt-gold:#5A5470}${S}[data-by="day"]{--nt-gold:#F6E3A6}
@supports (color:light-dark(#000,#fff)){${S}{--nt-gold:light-dark(#F6E3A6,#5A5470)}}
${S}.is-still *{transition:none!important;animation:none!important}
${S} g[class]{transition:opacity .4s}
:is(.nt-start,.nt-whole,.nt-lines,.nt-spaces,.nt-clef,.nt-red,.nt-down,.nt-hook,.nt-ring,.nt-letters,.nt-thalf,.nt-teighth,${MORE.map((n) => `.nt-${n}`).join()}){opacity:0}
${on("view", ["whole"], ".nt-whole", SHOW)}${on("view", ["whole"], ".nt-one", HIDE)}${on("view", ["start"], ".nt-start", SHOW)}
${on("staff", [1, 2], ".nt-lines", SHOW)}${on("staff", [2], ".nt-spaces", SHOW)}${on("clef", [1], ".nt-clef", SHOW)}
${S} .nt-red{transition:transform .7s ease-in-out,opacity .4s;transform:translate(${COL(G)}px,${y(G)}px)}${NAMES.map((n) => on("at", [n], ".nt-red", `opacity:1;transform:translate(${COL(n)}px,${y(n)}px)`)).join("")}${on("at", ["S"], ".nt-red", `opacity:1;transform:translate(540px,${y(G)}px)`)}
${on("at", NAMES.filter((n) => !UPS.includes(n)), ".nt-up", HIDE)}${on("at", NAMES.filter((n) => !UPS.includes(n)), ".nt-down", SHOW)}
${on("kind", ["half"], ":is(.nt-ring,.nt-thalf)", SHOW)}${on("kind", ["half"], ".nt-full", HIDE)}${on("kind", ["eighth"], ":is(.nt-hook,.nt-teighth)", SHOW)}
${MORE.map((n) => on("more", [n], `.nt-${n}`, SHOW)).join("")}${on("more", ["low"], ".nt-all", SHOW)}${on("more", ["pair"], ".nt-bar", SHOW)}${on("more", ["letters"], ".nt-letters", SHOW)}
${S}${sel("names", "off")} .nt-names{opacity:0}${S}[data-box="narrow"] .nt-names text{font-weight:800}`;

export const boxes = { wide: "0 0 1260 630", narrow: "315 0 630 630", cover: "210 0 840 630" };
export const scene = { css, svg, boxes };

const b = (line2, word, set, say, look) => ({ at: [line2, word], set, ...(say ? { say } : {}), ...(look ? { look } : {}) });
const START = { view: "one", staff: 0, clef: 0, at: 0, kind: "quarter", more: 0 };
export const story = {
  id: "staff", title: "Notes on the staff", after: "", ages: "Age 11 and up", grain: "line",
  about: "One red note climbs a staff, and then its shape changes.",
  start: { set: { ...START }, look: "A wide sheet of paper lies open, and nothing is written on it yet." },
  pages: [
    { lines: ["Here music is written on five lines and their spaces, together called a staff."], beats: [
      b(0, 6, { staff: 1 }, "Five lines run across the sheet, one above the other."),
      b(0, 13, { staff: 2 }, "Four spaces lie between the lines. There is one more below them, and one above.")] },
    { lines: ["The sign at the left is a clef, and this one marks G."], beats: [
      b(0, 7, { staff: 1, clef: 1 }, "It is put at the start of the staff."),
      b(0, 12, { at: "G4" }, "Its curl goes around the second line from the bottom, and that line stands for G. A note with a red head is on it.")] },
    { lines: ["The next line above it is B."], beats: [
      b(0, 6, { at: "B4" }, "The red note has moved up to it. This is the middle line of the five.")] },
    { lines: ["Between them is a space, and a note in it is A."], beats: [
      b(0, 11, { at: "A4" }, "The red note sits in the space, between the line of G and the line of B.")] },
    { lines: ["The higher a note stands, the higher its tone."], beats: [
      b(0, 8, { at: "F5", more: "trail" }, "The red note goes up step by step, from space to line and from line to space, as far as the top line.")] },
    { lines: ["Upward, the lines and spaces are E F G A B C D E F."], beats: [
      b(0, 5, { at: "E4", more: 0 }, "The red note begins again, on the bottom line."),
      b(0, 14, { at: "F5", more: "all" }, "The lines are E, G, B, D, and F, and the spaces between them are F, A, C, and E. Another kind of clef would give them other letters.")] },
    { lines: ["The low D hangs below the lines."], beats: [
      b(0, 6, { at: "D4", more: "low" }, "The red note is in the space just under the bottom line. It touches that line from below.")] },
    { lines: ["The shape of a note says how long it lasts, compared with the others."], beats: [
      b(0, 4, { at: "S", more: 0 }, "The red note is back on the line of G, and stays there. Its place tells which tone it is."),
      b(0, 13, { more: "parts" }, "Its shape can have three parts. They are a head, a stem, and a hook.")] },
    { lines: ["A half note has an open head, and lasts as long as two quarter notes."], beats: [
      b(0, 6, { kind: "half", more: 0 }, "The head of the red note is only a ring now. It has a stem, and no hook. The longer the strip under a note, the longer the note lasts."),
      b(0, 14, { more: "two" }, "Two quarter notes stand beside it. Each has a filled head and a stem.")] },
    { lines: ["An eighth note, with its hook, lasts half as long as a quarter note."], beats: [
      b(0, 5, { kind: "eighth", more: "bar" }, "The head is filled again. The hook is at the end of the stem, on the right side."),
      b(0, 13, { more: "pair" }, "Two eighth notes take the time of one quarter note. Side by side, they are often joined by one stroke in place of their hooks.")] },
    { lines: ["These eight notes are the start of the tune."], beats: [
      b(0, 8, { view: "start", at: 0, kind: "quarter", more: 0 }, "All eight are quarter notes. They are G, A, B, and G, and then the same four again.")] },
    { lines: ["This is one way to write music down, and there are others."], beats: [
      b(0, 7, { view: "whole" }, "The whole tune is here, on two staffs, and the second goes on where the first ends. Printed music often has more signs, such as one for the key."),
      b(0, 11, { more: "letters" }, "Under each note is the letter of its tone. Long ago the Greeks wrote tones with letters of their own. Some singers have read music from the first letters of do, re, and mi.", "A sheet of paper with two staffs, one above the other. A clef stands at the left of each. The whole tune runs along them in notes, with the letter of each tone under it, and the first note has a red head.")] },
  ],
  cover: { ...START, staff: 1, clef: 1, at: "B4" },
  /* What the words sound (story/tune.js): the tune four times through, and each lone letter its own pitch. */
  tune: { notes: TUNE, words: { "2.13": "G4", "3.7": "B4", "4.12": "A4", "6.7": "E4", "6.8": "F4", "6.9": "G4", "6.10": "A4", "6.11": "B4", "6.12": "C5", "6.13": "D5", "6.14": "E5", "6.15": "F5", "7.3": "D4" } },
};
