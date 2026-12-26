/* Word and picture (plans/young-children.md, release Y2): three keys make
   a thing appear. For a child who is learning to read. A lesson is three
   words of three letters in one place, and each right key draws one more
   part of the thing its word names, so that the keys are the cause of the
   picture.

   The words are English, so these lessons stand only where the layout has
   their letters and the site is read in English. Each word passes the word
   filter (engine/wordfilter.js; npm run child-start reads them through it).

   A lesson's place is a file of its own in words/, drawn as the places of
   the letters are (places.js), with one more rule:

     .fkw[data-n]   a part of a picture. data-n runs from 1 to 9: the keys
                    of the first word draw parts 1, 2, and 3, of the second
                    4, 5, and 6, and of the third 7, 8, and 9. A part shows
                    once that many keys are right (is-on). Several shapes
                    may share a number, and nothing else may depend on it:
                    the picture after any number of keys is those parts and
                    no more, so Again and motion off are honest.
     .fkp-pet       something small and alive, as in every place.

   The whole thing must be known by its third key, and each earlier key
   must add something a child can point to. */

export const WORD_LESSONS = [
  { id: "meadow", words: ["sun", "owl", "bee"] },
  { id: "farm", words: ["hen", "egg", "pig"] },
  { id: "porch", words: ["cat", "hat", "cup"] },
  { id: "wood", words: ["fox", "log", "bug"] },
];

/* The middle row in words (release Y4): words made of the keys the fingers rest on and the two between, typed with the right fingers, with the long key between words. They stand where the layout has those letters on its middle row. A place draws one part for each letter, numbered on from 1 as above; the long key draws nothing. */
export const ROW_LESSONS = [
  { id: "picnic", words: ["dad", "lad", "flag"] },
  { id: "table", words: ["glass", "flask", "salad"] },
];

/* The keys of a lesson: the first word with each key shown, the others alone. `at` counts the letters from nought, `word` says which word a key belongs to, and `end` marks a word's last letter. */
export function wordSteps(words) {
  let n = 0;
  return words.flatMap((w, wi) => [...w].map((ch, li, all) => ({ ch, at: n++, word: wi, letter: li, end: li === all.length - 1, lit: wi === 0 })));
}
/* The same with a finger for each key (finger(ch) names it), and the long key after every word but the last. A key's finger is told the first time that key comes. */
export function rowSteps(words, finger) {
  const seen = new Set(), out = [];
  for (const s of wordSteps(words)) {
    out.push({ ...s, finger: finger(s.ch), first: !seen.has(s.ch) });
    seen.add(s.ch);
    if (s.end && s.word < words.length - 1) { out.push({ ch: " ", space: true, at: s.at, word: s.word, letter: s.letter + 1, finger: "B_thumb", first: !seen.has(" "), lit: s.lit }); seen.add(" "); }
  }
  return out;
}
