/* Tells a picture story in words (plans/stories-and-courses.md): the same
   sentences under the picture and to a screen reader, so that nobody has
   to see the picture to follow it.

     const tell = createTeller({ caption, story, reader });
     tell.word(done, before)   a word done or taken back
     tell.describe()           the whole picture as it stands

   Under the picture stands the last thing that happened. The reader
   (a11y/test-reader.js, with its queue on) says a word as the person
   reaches it, so a sentence said in the middle of a line would talk over
   the next word: what happened in a line is said once, when the line is
   done, and nothing is lost. Settings > Read the test aloud > Nothing
   while you type is kept to here too; Describe the picture always speaks,
   since it was asked for. */

import { beatsOf, countWords, stateAt, wordsOf, linesOf } from "./shape.js";

export function createTeller({ caption, story, reader = null, aloud = true }) {
  const beats = beatsOf(story).filter((b) => b.say);
  const lineEnds = [];
  linesOf(story).reduce((n, l) => (lineEnds.push(n + wordsOf(l).length), lineEnds[lineEnds.length - 1]), 0);
  let done = 0, told = 0;            // told: the words whose sentences the reader has had

  const show = (text) => { if (caption.textContent !== text) caption.textContent = text; };
  const now = () => stateAt(story, done);

  return {
    /* Begin after so many words, with nothing told again. */
    from(n) {
      done = told = n;
      show(now().say || now().look);
    },
    word(n) {
      done = n;
      show(now().say || story.start.look);
      if (n < told) return;                       // taken back: it has been told
      const end = lineEnds.filter((e) => e <= n).pop() || 0;
      if (end <= told) return;
      const said = beats.filter((b) => b.after > told && b.after <= end).map((b) => b.say).join(" ");
      told = end;
      if (reader && aloud && said) reader.describe(said);
    },
    describe() {
      const { look } = now();
      show(look);
      if (reader) reader.describe(look);
      return look;
    },
    get total() { return countWords(story); },
  };
}
