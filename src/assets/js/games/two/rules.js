/* A race of two at one keyboard (plans/families.md, F7), without a page.

   Two people share the keys. The left half of the keyboard is one player's
   and the right half the other's, so each has words that their own half can
   type in the layout chosen, and a key says by itself who pressed it. Where
   a half has too few words, as in a layout with every vowel on one side,
   the two race by turns, each with the whole keyboard.

   Each one's road is as long as what they usually type in RACE seconds, so a
   child of six and a grown person reach the line together when both do as
   they usually do. The train goes at that pace. No speed is kept or sent. */
import { getLayout, ROW_CODES } from "../../engine/layouts.js";

export const RACE = 30, WARM = 10, LATE = 1.8;
/* The fewest words a half may have, and the longest word anybody gets. */
export const ENOUGH = 24, LONGEST = 8;
const isLetter = (c) => /^\p{L}$/u.test(c || "");

/* Whose key it is: 0 the left hand's columns, 1 the right hand's, by the key
   itself and not by its letter; -1 for a key that is nobody's. */
const SIDES = new Map(ROW_CODES.slice(1).flatMap((row) => row.map((code, i) => [code, i < 5 ? 0 : 1])));
SIDES.set("IntlBackslash", 0);
export const sideOf = (code) => SIDES.get(code) ?? -1;

/* The letters as they are drawn: two halves of three rows, each key with its
   letter and its code. A key with no letter is left out. */
export function halvesOf(layout) {
  const { codes } = getLayout(layout) || getLayout("qwerty");
  return [0, 1].map((side) => ROW_CODES.slice(1).map((row) => row.filter((c) => sideOf(c) === side && isLetter((codes[c] || {}).base)).map((code) => ({ code, ch: codes[code].base.toLowerCase() }))));
}
/* The words each half can type, or null where one half has too few. */
export function wordsFor(layout, words) {
  const sets = halvesOf(layout).map((h) => new Set(h.flat().map((k) => k.ch))), short = words.filter((w) => [...w].length >= 2 && [...w].length <= LONGEST);
  const each = sets.map((s) => short.filter((w) => [...w].every((c) => s.has(c))));
  return each.every((l) => l.length >= ENOUGH) ? each : null;
}

/* Words without end, none again until all have come. `most` keeps them short
   for somebody slow, to whom a long word is a long time. */
export function picker(words, most = LONGEST, rand = Math.random) {
  const near = words.filter((w) => [...w].length <= most), fit = near.length >= 8 ? near : words; let bag = [], last = "";
  return () => {
    if (!bag.length) { bag = fit.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last) bag.unshift(bag.pop()); }
    return (last = bag.pop());
  };
}

/* What a key does, where `rest` is what is left to type: 1 the right key, 0 a
   wrong one, and 2 where the letter before it never came. Some keyboards lose
   a key when two are pressed at once. So a key that skips one letter while
   the other player has a key down is taken for the next, and the lost one is
   given back: it was nobody's mistake. */
export function judge(rest, types, busy) {
  if (types(rest[0])) return 1;
  return busy && rest.length > 1 && types(rest[1]) ? 2 : 0;
}
/* So many lost that the two had better take turns. */
export const loses = (lost, typed) => lost >= 4 && lost / Math.max(1, typed) > 0.05;

/* Keys a second, from the first key to the last, so that a slow start is not
   held against anyone. Too few keys say little, and then a beginner's pace
   stands in. */
export const paceOf = (n, secs) => (n >= 4 && secs > 1 ? Math.max(0.35, Math.min(14, (n - 1) / secs)) : 0.6);
const middle = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/* The usual: the middle of the warm-up and every race since, the last ten.
   It lives as long as the page. */
export const usualOf = (paces) => middle(paces.slice(-10));
export const roadOf = (usual) => Math.max(8, usual * RACE);

/* What is said at the end. The train is what there was to beat, and who came
   home first is in the picture alone. */
export function said(names, beat) {
  if (beat[0] && beat[1]) return "You both beat the train!";
  const i = beat.indexOf(true);
  return i < 0 ? "The train got there first." : `${names[i] || ["The gold car", "The blue car"][i]} beat the train!`;
}

/* ---- the names ----
   Typed for the race and kept on this computer alone: in no profile, so never
   synced and never sent. They go 90 days after the last race, and with Delete
   everything. A child's place and the adult's own find the same two. */
export const KEY_TWO = "gt:two", KEPT_DAYS = 90, NAME_MAX = 14;
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
export function readTwo(now = Date.now()) {
  try {
    const t = JSON.parse(localStorage.getItem(KEY_TWO) || "null"); if (!t) return null;
    if (!Array.isArray(t.names) || !(Date.parse(t.last) + KEPT_DAYS * 86400000 > now)) { localStorage.removeItem(KEY_TWO); return null; }
    return { names: [0, 1].map((i) => clean(t.names[i])), how: t.how === "turns" ? "turns" : "together" };
  } catch { return null; }
}
export function keepTwo(names, how, now = new Date().toISOString()) {
  try { localStorage.setItem(KEY_TWO, JSON.stringify({ names: names.map(clean), how, last: now })); } catch { /* it is typed again next time */ }
}
