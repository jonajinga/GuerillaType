/* First keys (plans/families.md, "A young child's start"; F3): which key
   comes next, and the words said for it. Pure, so that the gate reads it
   as the page does. A key is always the layout's own: the letters of a
   name wherever that layout has them, and the two keys with bumps
   wherever its pointing fingers rest. */

import { fingerForKey, getLayout, keyCellFor, layoutRows } from "../engine/layouts.js";
import { ROW_LESSONS, WORD_LESSONS } from "./words.js";

/* A name longer than this is a long time for somebody of five. */
export const MOST = 12;
const isLetter = (c) => /^\p{L}$/u.test(c || "");
const plain = (c) => c.normalize("NFD").replace(/\p{M}+/gu, "");

/* The letters of a name that this layout can type, in order, small. A
   letter with a mark the layout has no key for is its plain letter. */
export function lettersOf(name, layout = "qwerty") {
  const cells = new Map(layoutRows(layout).flat().filter((k) => isLetter(k.ch)).map((k) => [k.ch.toLowerCase(), k]));
  return [...String(name || "").normalize("NFC").toLowerCase()].filter(isLetter)
    .map((c) => (cells.has(c) ? c : plain(c))).filter((c) => cells.has(c) && keyCellFor(c, layout)).slice(0, MOST);
}

/* Twice through the name: first with the key lit, then without, where a
   wrong key or Again lights it. */
export function nameSteps(name, layout) {
  const l = lettersOf(name, layout);
  return [...l.map((ch, at) => ({ ch, at, lit: true })), ...l.map((ch, at) => ({ ch, at, lit: false }))];
}

/* The two keys with bumps, then the keys beside them. */
export function bumpSteps(layout = "qwerty") {
  const at = (code) => ((getLayout(layout) || getLayout("qwerty")).codes[code] || {}).base;
  const [f, j, d, k] = ["KeyF", "KeyJ", "KeyD", "KeyK"].map(at);
  const once = (ch, first = false) => ({ ch, finger: fingerForKey(ch, layout), bump: ch === f || ch === j, lit: true, first });
  return [once(f, true), once(j, true), once(f), once(j), once(j), once(f), once(d, true), once(k, true), once(d), once(k), once(f), once(j)];
}

const FINGERS = { index: "pointing", middle: "middle", ring: "ring", pinky: "little" };
export function fingerSaid(bucket) {
  const [side, finger] = String(bucket || "").split("_");
  return FINGERS[finger] ? `${side === "L" ? "left" : "right"} ${FINGERS[finger]} finger` : "";
}

/* What is said, and shown, for a key: as it is asked for, and after a
   wrong one. No word for the mistake itself. */
export const big = (ch) => ch.toLocaleUpperCase();
export function asks(step) {
  const K = big(step.ch);
  /* A key of a word is asked for plainly each time: the word itself is what the voice says. */
  if (step.space) return "Press the long key with a thumb.";
  if (step.word != null && step.finger) return step.first ? `Press ${K} with your ${fingerSaid(step.finger)}.` : `Press ${K}.`;
  if (step.word != null) return `Find the ${K}.`;
  if (step.finger) return step.first ? `${step.bump ? `${K} has a small bump. ` : ""}Press ${K} with your ${fingerSaid(step.finger)}.` : `Press ${K}.`;
  return step.lit ? `Find the ${K}.` : `Now find the ${K} by yourself.`;
}
export const shows = (step) => (step.space ? asks(step) : `Here is the ${big(step.ch)}.`);
export const ends = (name) => (name ? `You found them all, ${name}!` : "You found them all!");

/* The keyboard as it is drawn: the three rows of letters, each to its last
   letter, and how far in it begins, in widths of a key. */
export function drawnRows(layout) {
  const rows = layoutRows(layout).slice(1).map((r) => r.slice(0, r.length - [...r].reverse().findIndex((k) => isLetter(k.ch))));
  const least = Math.min(...rows.map((r) => r[0].x));
  return rows.map((r) => ({ in: r[0].x - least, keys: r.map((k) => ({ ch: k.ch.toLowerCase(), code: k.code, letter: isLetter(k.ch) })) }));
}

/* ---- the letters of the whole keyboard, a few at a time (plans/young-children.md, stage 2) ---- */

/* The plainest shapes and the commonest letters first. A layout's other
   letters follow in the order of its rows. */
const ORDER = "amostenirldhucpbgfwykvjxqz";
export const AT_ONCE = 6;
export function findGroups(layout = "qwerty") {
  const have = drawnRows(layout).flatMap((r) => r.keys).filter((k) => k.letter).map((k) => k.ch);
  const all = [...new Set([...[...ORDER].filter((c) => have.includes(c)), ...have.filter((c) => !ORDER.includes(c))])];
  const out = [];
  for (let i = 0; i < all.length; i += AT_ONCE) out.push(all.slice(i, i + AT_ONCE));
  /* A last group of one or two takes from the one before it, so that none is too short to be a lesson. */
  while (out.length > 1 && out[out.length - 1].length < 3) out[out.length - 1].unshift(out[out.length - 2].pop());
  return out;
}
/* Each key once with its key lit, then the same keys alone in another order. */
export function findSteps(letters) {
  const n = letters.length, alone = letters.map((_, i) => (i * 2 + 3) % n).filter((v, i, a) => a.indexOf(v) === i);
  for (let i = 0; i < n; i++) if (!alone.includes(i)) alone.push(i);
  return [...letters.map((ch, at) => ({ ch, at, lit: true })), ...alone.map((at) => ({ ch: letters[at], at, lit: false }))];
}
/* The stops of the path, in order: play, the name, each group of letters in a place of its own, the words that three keys make, and the two bumps where there is a keyboard to feel them on. */
export const PLACES = ["meadow", "pond", "orchard", "hill", "brook"];
/* The eight keys the fingers rest on, by their place on the keyboard, and each one's letter in a layout. */
export const HOME_CODES = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon"];
/* The middle row whole: the resting keys and the two between them. */
const ROW_CODES = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"];
export function homeKeys(layout = "qwerty") {
  const codes = (getLayout(layout) || getLayout("qwerty")).codes;
  return Object.fromEntries(HOME_CODES.map((c) => [c, (codes[c] || {}).base || ""]));
}
/* `touch` is kept for callers of old; the stops are the same with or without a keyboard, and the page says which lessons need one. */
export function stops(layout = "qwerty", touch = false) {
  void touch;
  const out = [{ id: "play", kind: "play" }, { id: "name", kind: "name" }, ...findGroups(layout).map((letters, i) => ({ id: `find-${letters.join("")}`, kind: "find", letters, place: PLACES[i % PLACES.length] }))];
  /* The words are English: they stand where the layout has every one of their letters. */
  const have = new Set(drawnRows(layout).flatMap((r) => r.keys).filter((k) => k.letter).map((k) => k.ch));
  for (const l of WORD_LESSONS) if ([...l.words.join("")].every((c) => have.has(c))) out.push({ id: `word-${l.id}`, kind: "word", words: l.words, letters: [...new Set(l.words.join(""))], place: `word-${l.id}` });
  for (const st of out) st.hill = 1;
  /* The second hill is the hands: the two bumps, a tune of four keys, and where the hands rest. Its lessons need a keyboard to feel; on a screen without one they stand there and say so. */
  const at = (code) => ((getLayout(layout) || getLayout("qwerty")).codes[code] || {}).base;
  out.push({ id: "bumps", kind: "bumps", hill: 2, letters: bumpSteps(layout).slice(0, 2).map((s) => s.ch) },
    { id: "echo", kind: "echo", hill: 2, letters: ["KeyD", "KeyF", "KeyJ", "KeyK"].map(at) },
    { id: "rest", kind: "rest", hill: 2, letters: HOME_CODES.map(at).filter((c) => [...(c || "")].length === 1) });
  /* The middle row in words, and the story written for it: English, and only where the layout's middle row has their letters. */
  const row = new Set(ROW_CODES.map(at));
  const rows = ROW_LESSONS.filter((l) => [...l.words.join("")].every((c) => row.has(c)));
  for (const l of rows) out.push({ id: `row-${l.id}`, kind: "row", hill: 2, words: l.words, letters: [...new Set(l.words.join(""))], place: `row-${l.id}` });
  if (rows.length === ROW_LESSONS.length) out.push({ id: "story-salad", kind: "story", hill: 2, place: "story", title: "A Sad Salad", href: "/picture-stories/play/?s=salad&from=first-keys", letters: ROW_CODES.map(at).filter((c) => /^\p{L}$/u.test(c || "")) });
  return out;
}
