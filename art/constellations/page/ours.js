/* Figures of our own, placed by hand, so that the sketch can be played while
   the true sky waits for a star file whose terms allow any use
   (plans/constellations.md). Nothing here is measured: the stars, the
   scattered field behind them, and the brightness are all made up.

   A figure is where it hangs, its stars as [x, y, brightness, tint] in a
   circle of radius 1 with y down, its links, its story, and its drawing
   (pictures.js). It gives out what a file of true stars would. */
import { unlens } from "./place.js";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";
const mirror = (half) => { const p = half.split(" "); return [...p, ...p.slice(1, -1).reverse().map((v) => { const [x, y] = v.split(","); return `${-x},${y}`; })].join(" "); };

const OURS = [
  { con: "gorilla", name: "The Gorilla", ra: 80, dec: 32,
    stars: [[0, -1, 1.2], [-0.55, -0.8, 2.4, 2], [0.55, -0.8, 2.4, 2], [-0.86, -0.2, 2], [0.86, -0.2, 2], [-0.62, 0.5, 2.8, 2], [0.62, 0.5, 2.8, 2], [-0.25, 0.9, 2.5], [0.25, 0.9, 2.5], [-0.28, -0.1, 0.7, 1], [0.28, -0.1, 0.7, 1]],
    links: [[0, 1], [1, 3], [3, 5], [5, 7], [7, 8], [8, 6], [6, 4], [4, 2], [2, 0], [9, 10]],
    lines: ["A gorilla sat down one night to type a letter.", "The keys were small, and his fingers were not.", "He struck two at a time, and sometimes three.", "So he slowed down, and looked at each one.", "He typed a line, and there was a star over the lake.", "He typed another, and there were two.", "By midnight he had stopped looking at his hands.", "By one he had stopped counting.", "The letter was not long, but it was right.", "He signed it, and looked up,", "and there he was."],
    after: "He kept no copy of the letter. He says that the sky has it.",
    draw: { body: [mirror("0,-1.12 0.30,-1.07 0.58,-0.90 0.78,-0.62 0.90,-0.32 0.92,0.02 0.82,0.32 0.72,0.60 0.52,0.84 0.28,1.00 0,1.05"), "0.92,-0.30 1.04,-0.32 1.11,-0.20 1.09,-0.04 1.00,0.04 0.92,0.02", "-0.92,-0.30 -1.04,-0.32 -1.11,-0.20 -1.09,-0.04 -1.00,0.04 -0.92,0.02"],
      marks: ["-0.60,-0.12 -0.52,-0.36 -0.28,-0.42 0,-0.30 0.28,-0.42 0.52,-0.36 0.60,-0.12 0.50,0.10 0.34,0.18 0.52,0.40 0.50,0.66 0.28,0.84 0,0.88 -0.28,0.84 -0.50,0.66 -0.52,0.40 -0.34,0.18 -0.50,0.10 -0.60,-0.12", "-0.50,-0.27 -0.26,-0.31 -0.06,-0.20", "0.50,-0.27 0.26,-0.31 0.06,-0.20", "-0.18,0.28 -0.10,0.21 -0.03,0.28", "0.18,0.28 0.10,0.21 0.03,0.28", "-0.32,0.56 -0.14,0.63 0.14,0.63 0.32,0.56", "1.00,-0.22 1.03,-0.12 0.99,-0.04", "-1.00,-0.22 -1.03,-0.12 -0.99,-0.04"],
      fur: [["-0.46,-0.82 -0.22,-0.94 0,-0.98 0.22,-0.94 0.46,-0.82", 0.09, 2.2], ["-0.52,-0.64 -0.26,-0.76 0,-0.80 0.26,-0.76 0.52,-0.64", 0.09, 2.2], ["-0.74,0.12 -0.68,0.36 -0.58,0.60", 0.08, 1.9], ["0.74,0.12 0.68,0.36 0.58,0.60", 0.08, 1.2]] } },
  { con: "key", name: "The Key", ra: 150, dec: 48,
    stars: [[-0.8, -0.86, 1.3], [0.8, -0.86, 1.8, 2], [1, 0.86, 1.5], [-1, 0.86, 2, 2], [-0.54, -0.62, 3, 2], [0.54, -0.62, 2.8], [0.64, 0.4, 2.9, 2], [-0.64, 0.4, 0.8, 1]],
    links: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]],
    lines: ["Here is a key, as you see it from above.", "It goes down when you press it,", "and then it comes back.", "That is all it knows how to do.", "It does not mind who you are", "or how fast you went yesterday.", "Press one well, and you have a letter.", "Press enough of them, and you have a book."],
    after: "It is the G. The gorilla would not hear of any other.",
    draw: { body: ["-0.78,-0.98 0.78,-0.98 0.92,-0.84 1.12,0.84 1.02,0.98 -1.02,0.98 -1.12,0.84 -0.92,-0.84"], marks: ["-0.50,-0.74 0.50,-0.74 0.60,-0.64 0.76,0.42 0.66,0.53 -0.66,0.53 -0.76,0.42 -0.60,-0.64 -0.50,-0.74", "-0.92,-0.84 -0.60,-0.64", "0.92,-0.84 0.60,-0.64", "-1.12,0.84 -0.76,0.42", "1.12,0.84 0.76,0.42", "0.22,-0.34 0.10,-0.44 -0.08,-0.44 -0.22,-0.32 -0.25,-0.10 -0.20,0.12 -0.06,0.23 0.12,0.21 0.24,0.10! 0.24,-0.07! 0.04,-0.07"] } },
  { con: "beret", name: "The Beret", ra: 25, dec: 38,
    stars: [[-0.96, 0.2, 1.8], [-0.7, -0.34, 2.2, 2], [-0.1, -0.6, 1.4], [0.56, -0.48, 2.3, 2], [0.98, 0, 1.6], [0.7, 0.32, 2.5], [0.1, 0.44, 2.8, 2], [-0.5, 0.44, 2.4], [0, -0.88, 0.9, 1]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [2, 8]],
    lines: ["A beret blew off somebody's head one fall evening.", "It sailed over the lake like a plate.", "A fish looked up at it, and went down again.", "It passed the pines, and did not stop.", "It crossed the hill, and then the dome,", "where a woman at the telescope lost her place.", "She wrote in her book that she had seen a hat.", "For years nobody believed her.", "Then somebody joined up the stars."],
    after: "Whoever lost it has not asked for it back.",
    draw: { body: ["-1.08,0.20 -1.06,-0.06 -0.88,-0.34 -0.56,-0.58 -0.14,-0.72 0.28,-0.70 0.66,-0.56 0.96,-0.30 1.10,0.00 1.04,0.22 0.82,0.36 0.72,0.40 0.70,0.54 0.40,0.62 0.02,0.64 -0.36,0.62 -0.64,0.54 -0.66,0.40 -0.92,0.34", "-0.06,-0.71 -0.05,-0.86 0.00,-0.98 0.07,-0.96 0.05,-0.84 0.06,-0.71"], marks: ["-0.66,0.40 -0.36,0.48 0.02,0.50 0.40,0.48 0.72,0.40", "-0.02,-0.66 -0.34,-0.44 -0.58,-0.12 -0.66,0.18", "0.04,-0.66 0.10,-0.34 0.10,0.00 0.04,0.32", "0.12,-0.66 0.46,-0.42 0.68,-0.12 0.76,0.18", "-0.92,0.10 -0.86,-0.10 -0.72,-0.28"] } },
  { con: "typewriter", name: "The Typewriter", ra: 215, dec: -40,
    stars: [[-0.94, 0.78, 1.5], [0.94, 0.78, 1.8, 2], [0.74, 0.04, 2.2], [-0.74, 0.04, 2.4, 2], [-0.96, -0.22, 2], [0.96, -0.22, 1.2, 1], [-0.44, -0.24, 2.9], [-0.44, -0.94, 2.3, 2], [0.44, -0.94, 2.3], [0.44, -0.24, 2.9, 2], [0, 0.42, 0.9]],
    links: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [2, 5], [4, 6], [6, 7], [7, 8], [8, 9], [9, 5], [6, 9]],
    lines: ["The old typewriter had not been used for years.", "Someone set it on the table by the window.", "A mouse ran over the keys, and wrote one word.", "It was not a good word.", "But the bell still rang at the end of the line,", "and there was some ink left in the ribbon.", "So a child put in a clean sheet,", "and typed a name, and then a street,", "and then all that had happened that day.", "It took until the lamps were lit.", "The mouse listened, and learned to spell."],
    after: "It has a good place now, by the window, with the mouse underneath.",
    draw: { body: ["-1.06,0.94! -1.04,0.76 -0.84,0.04 -0.76,-0.06 0.76,-0.06 0.84,0.04 1.04,0.76 1.06,0.94!", "-0.94,-0.34 0.94,-0.34 1.00,-0.22 0.94,-0.10 -0.94,-0.10 -1.00,-0.22", "-0.50,-0.34! -0.50,-1.02! 0.50,-1.02! 0.50,-0.34!", "-1.00,-0.32 -1.12,-0.34 -1.14,-0.22 -1.12,-0.10 -1.00,-0.12", "1.00,-0.32 1.12,-0.34 1.14,-0.22 1.12,-0.10 1.00,-0.12"], marks: ["-0.34,-0.86 0.34,-0.86", "-0.34,-0.74 0.30,-0.74", "-0.34,-0.62 0.36,-0.62", "-0.34,-0.50 0.10,-0.50", "-0.62,0.10 0.62,0.10", ...[[0.24, 0.56, 8], [0.42, 0.66, 9], [0.6, 0.76, 9]].flatMap(([y, w, n]) => Array.from({ length: n }, (_, i) => { const x = -w + (2 * w * i) / (n - 1), r = 0.055; return Array.from({ length: 9 }, (_, q) => `${(x + Math.cos((q / 8) * 6.2832) * r).toFixed(3)},${(y + Math.sin((q / 8) * 6.2832) * r).toFixed(3)}`).join(" "); })), "-0.44,0.80 0.44,0.80 0.46,0.85 0.44,0.89 -0.44,0.89 -0.46,0.85 -0.44,0.80"] } },
  { con: "crow", name: "The Crow", ra: 320, dec: -34,
    stars: [[0.32, -0.8, 0.8], [0.72, -0.68, 1.9, 1], [0.34, -0.36, 2.4], [-0.08, -0.46, 2.6, 2], [-0.56, -0.1, 2, 2], [-0.96, 0.22, 1.5], [0.06, -0.02, 2.9], [0.74, 0.16, 2.2, 2], [0.6, 0.94, 1.7], [0.02, 0.94, 2, 2], [-0.1, 0.16, 2.6]],
    links: [[1, 0], [0, 2], [0, 3], [3, 4], [4, 5], [4, 6], [2, 6], [6, 10], [10, 7], [7, 8], [8, 9], [9, 10]],
    lines: ["A crow was so thirsty that she could hardly fly.", "She found a pitcher with a little water in it,", "but it was too low for her beak to reach.", "She pushed, and the pitcher would not tip.", "Then she saw some pebbles on the ground.", "She dropped one in, and the water rose a little.", "She dropped in another, and then another.", "It was slow work, and she did not hurry.", "At last the water came up near the brim,", "and she drank as much as she liked.", "A small thing done again is a large thing."],
    after: "The fable is Aesop's, and the words here are new.", from: "E",
    draw: { body: ["0.98,-0.64! 0.76,-0.60 0.60,-0.58 0.56,-0.42 0.50,-0.22 0.36,-0.06 0.18,0.02 0.00,0.02 -0.20,0.02 -0.42,0.08 -0.66,0.20 -0.92,0.34 -1.12,0.40! -1.02,0.26 -1.14,0.24! -0.98,0.12 -0.76,-0.06 -0.54,-0.26 -0.30,-0.44 -0.10,-0.56 0.04,-0.72 0.14,-0.88 0.30,-0.96 0.48,-0.92 0.60,-0.80 0.74,-0.76", "-0.22,0.08 0.30,0.12 0.84,0.06 0.90,0.12 0.78,0.22 0.74,0.36 0.82,0.52 0.84,0.70 0.76,0.88 0.66,1.04! -0.04,1.04! -0.16,0.88 -0.22,0.68 -0.16,0.50 -0.06,0.34 -0.12,0.20"], marks: ["0.98,-0.64 0.76,-0.68 0.60,-0.68", "-0.02,-0.42 -0.26,-0.30 -0.52,-0.08 -0.72,0.10", "0.14,-0.38 -0.06,-0.20 -0.32,-0.04 -0.60,0.12", "0.10,-0.46 0.20,-0.30 0.14,-0.16 -0.04,-0.06", "0.10,0.02 0.10,0.10 0.04,0.12", "0.10,0.10 0.18,0.12", "0.22,0.02 0.24,0.11 0.32,0.13", "-0.18,0.62 0.06,0.58 0.30,0.62 0.56,0.58 0.82,0.60", "0.80,0.40 0.98,0.42 1.02,0.58 0.94,0.72 0.82,0.74", "0.06,0.92 0.13,0.85 0.21,0.91 0.15,0.98 0.06,0.92", "0.24,0.95 0.31,0.88 0.40,0.93 0.34,0.99 0.24,0.95", "0.44,0.90 0.52,0.83 0.60,0.90 0.53,0.97 0.44,0.90", "0.18,0.79 0.26,0.73 0.34,0.79 0.27,0.85 0.18,0.79"], dots: [[0.4, -0.78, 0.02]] } },
];
const FAR = 0.21, letter = (i) => "abcdefghijklmnopqrst"[i];
export const FIGURES = OURS.map((f) => { const back = unlens(f.ra, f.dec); return { con: f.con, name: f.name, ra: f.ra, dec: f.dec, links: f.links, stars: f.stars.map(([x, y, mag, tint], i) => { const [ra, dec] = back(x * FAR, y * FAR); return [((ra % 360) + 360) % 360, dec, mag, tint || 0, letter(i)]; }) }; });
export const STORIES = OURS.map((f) => ({ con: f.con, lines: f.lines.map((l, i) => [letter(i), l, f.from || ""]), after: f.after }));
export const SOURCES = { E: ["Aesop's Fables, The Crow and the Pitcher, in English prose", "https://www.gutenberg.org/ebooks/21"] };
/* The drawings are made in the figure's plain units, and place.js centers a
   figure on its stars, so the drawing is moved and sized with them. */
export const DRAWINGS = Object.fromEntries(OURS.map((f) => {
  const xs = f.stars.map((s) => s[0]), ys = f.stars.map((s) => s[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, far = Math.max(...f.stars.map((s) => Math.hypot(s[0] - cx, s[1] - cy)));
  const move = (t) => t.trim().split(/\s+/).map((v) => { const hard = v.endsWith("!") ? "!" : "", [x, y] = v.replace("!", "").split(",").map(Number); return `${((x - cx) / far).toFixed(4)},${((y - cy) / far).toFixed(4)}${hard}`; }).join(" "), d = f.draw;
  return [f.con, { body: d.body.map(move), marks: (d.marks || []).map(move), fur: (d.fur || []).map(([t, l, a]) => [move(t), l / far, a]), dots: (d.dots || []).map(([x, y, s]) => [(x - cx) / far, (y - cy) / far, s / far]) }];
}));
/* A scatter of stars, evenly over the whole sky, few bright and many faint. */
const rand = mulberry32(88);
export const FIELD = Array.from({ length: 3000 }, () => [Math.round(rand() * 36000), Math.round((Math.asin(rand() * 2 - 1) * 18000) / Math.PI), Math.round(Math.min(5.6, 5.8 + Math.log2(rand() + 0.02) * 0.9 + 0.1) * 10), rand() < 0.14 ? 1 : rand() < 0.35 ? 2 : 0]).flat();
