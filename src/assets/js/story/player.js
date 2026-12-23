/* Plays the words of a picture story (plans/stories-and-courses.md):
   the typing engine, unchanged, and what it says about words.

     const player = createPlayer({ host, inputEl, textEl, story, engine, onWord, onPage, onEnd });
     player.start({ from: 0 });       // begin after so many words
     player.stop();                   // -> { done }: end it here, and tell nobody

     onWord(done, before)   the count of words done has changed; it goes
                            down when Backspace takes a word back
     onPage(page)           the last word of a page (a verse) is done
     onMove(ch)             the cursor is before `ch`, the next to type
     onEnd({ from, words, wpm, accuracy, ms })   the last word is done

   A story is one run of the engine, its lines as paragraphs, with wrong
   keys held. So everything before the cursor is typed right, and the
   count of finished words is read from the cursor alone. It is read in
   the engine's own frame, never in a keydown.

   The player writes nothing to a profile and shows no picture: whoever
   made it decides what a word does and what is kept. A story taken up
   again, or one that several people type by turns, starts at any word
   and stops after any word; Backspace never goes back past the start. */

import { TypingEngine } from "../engine/typing-engine.js";
import { wordsOf } from "./shape.js";

export function createPlayer({ host, inputEl, textEl, story, engine: options = {}, onWord = () => {}, onPage = () => {}, onEnd = () => {}, onMove = () => {} }) {
  const pages = [];            // the count of words at each page's end
  const lines = story.pages.flatMap((p, i) => p.lines.map((l) => ({ words: wordsOf(l), page: i })));
  let total = 0;
  for (const l of lines) { total += l.words.length; pages[l.page] = total; }

  let engine = null, from = 0, done = 0, ends = [], last = -1;

  /* How many words end at or before the cursor. */
  const count = (cursor) => {
    let i = done - from;
    while (i > 0 && ends[i - 1] > cursor) i--;
    while (i < ends.length && ends[i] <= cursor) i++;
    return from + i;
  };
  const read = () => {
    if (!engine || engine.cursor === last) return;
    last = engine.cursor;
    onMove(engine.targetArr[last]);
    const now = count(last), before = done;
    if (now === before) return;
    done = now;
    onWord(now, before);
    pages.forEach((end, i) => { if (before < end && now >= end) onPage(i); });
  };

  function stop() {
    if (engine) engine.destroy();
    engine = null;
    return { done };
  }

  function start({ from: at = 0 } = {}) {
    stop();
    from = done = Math.max(0, Math.min(total - 1, Math.floor(at) || 0));
    last = 0;
    ends = [];
    const rest = [];
    let seen = 0, place = 0;
    for (const l of lines) {
      const words = l.words.slice(Math.max(0, from - seen));
      seen += l.words.length;
      if (!words.length) continue;
      rest.push(words.join(" "));
      for (const w of words) { place += [...w].length; ends.push(place); place++; }
    }
    engine = new TypingEngine({
      ...options,
      host, inputEl, textEl,
      mode: "custom",            // a fixed text, which ends on its last letter
      freedom: false,            // a wrong key waits, with no mark against anyone
      plainLetters: true,        // a curly quote or an accent is typed with its plain key
      onTick: read,
      onFinish: (r) => {
        /* The last key: what follows it waits for the next frame, as
           every other word does. */
        const ended = engine;
        requestAnimationFrame(() => {
          if (engine !== ended) return;
          read();
          onEnd({ from, words: total - from, wpm: r.wpm, accuracy: r.accuracy, ms: r.ms });
        });
      },
      onEscape: () => {},        // a story has no early end to record; Leave leads out
    });
    engine.start(rest);
    return engine;
  }

  return {
    start,
    stop,
    focus: () => { if (engine) engine.capture.focus(); },
    /* The clock rests while the page is out of sight; the next key goes on. */
    rest: () => { if (engine && engine.running) engine.pauseTimer("hidden"); },
    get engine() { return engine; },
    get done() { return done; },
    total,
  };
}
