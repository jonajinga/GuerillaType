/* Word picker — given a word list and an AdaptiveModel, generates a
   stream of words that bias toward the user's weak chars/bigrams.
   Cold-start (no model data yet) falls back to uniform sampling.

   Two rankings, one picker:
     - no `opts.allowed`  → weakness ranked across the WHOLE keyboard
                            (top-15 chars / top-30 bigrams). This is the
                            whole-keyboard adaptive review, unchanged.
     - `opts.allowed` set → weakness ranked WITHIN that key set, so a
                            lesson over "fj" or "fjdksla;eitn" gets a
                            real signal instead of an empty top-15.
   Same weak() scores underneath either way. */
import { scoreWord, scoreInKeySet } from "./adaptive.js";
import { sampleN, shuffle, weightedChooser } from "../util/rng.js";
import { listKeys } from "./weak-keys.js";

const POOL_SIZE = 500;

export function buildPicker(words, model, opts = {}) {
  if (opts.allowed) return keySetPicker(words, model, opts.allowed);
  /* Only the keys these words can give (engine/weak-keys.js): a weak
     key the list never holds would leave the picker with nothing. */
  const weakChars = model.weakChars(15, listKeys(words));
  const weakBigrams = model.weakBigrams(30);
  const weakMap = new Map(weakChars);
  const weakBgMap = new Map(weakBigrams);
  const cold = weakMap.size === 0;

  if (cold) {
    return {
      cold: true,
      next(n) { return sampleN(words, n).join(" "); }
    };
  }

  const scored = [];
  for (const w of words) {
    const s = scoreWord(w, weakMap, weakBgMap);
    if (s > 0) scored.push([w, s]);
  }
  scored.sort((a, b) => b[1] - a[1]);
  const pool = scored.slice(0, POOL_SIZE);
  const total = pool.reduce((s, [, v]) => s + v, 0);

  function pickOne() {
    if (!pool.length) return words[Math.floor(Math.random() * words.length)];
    let r = Math.random() * total;
    for (const [w, s] of pool) {
      r -= s;
      if (r <= 0) return w;
    }
    return pool[0][0];
  }

  return {
    cold: false,
    weakChars, weakBigrams,
    next(n) {
      const out = [];
      let last = "";
      for (let i = 0; i < n; i++) {
        let w = pickOne();
        // Avoid two-in-a-row repeats.
        let tries = 0;
        while (w === last && tries < 4) { w = pickOne(); tries++; }
        out.push(w);
        last = w;
      }
      return out.join(" ");
    }
  };
}

/* Weighted picker over a list already restricted to one lesson's keys.
   No POOL_SIZE truncation here: every weight is >= 1 so no word is
   ever starved, and dropping the "cleanest" tail would quietly shrink
   the lesson's own key coverage — the opposite of the point. */
function keySetPicker(words, model, allowed) {
  const list = words || [];
  const keyMap = model.keyWeights(allowed);
  const bgMap = model.bigramWeights(allowed);
  const flat = !hasSpread(keyMap) && !hasSpread(bgMap);
  // flat === no usable in-set signal yet. All-1 weights make the
  // weighted draw identical to a uniform one, so there is no separate
  // cold branch to keep in sync — only an honest `cold` flag.
  const weights = list.map((w) => (flat ? 1 : scoreInKeySet(w, keyMap, bgMap)));
  const pickOne = weightedChooser(list, weights);

  return {
    cold: flat,
    keyWeights: keyMap,
    next(n) {
      const out = [];
      let last = "";
      for (let i = 0; i < n; i++) {
        let w = pickOne();
        // Avoid two-in-a-row repeats.
        let tries = 0;
        while (w === last && tries < 4) { w = pickOne(); tries++; }
        out.push(w);
        last = w;
      }
      return out.join(" ");
    }
  };
}

function hasSpread(map) {
  for (const v of map.values()) if (v > 1 + 1e-9) return true;
  return false;
}

/* Drill text: every word at least once, then extra repetitions weighted
   toward the weakest material IN THIS DRILL.

   A drill is not a lesson. Its word set IS the curriculum -- the
   character inventory was chosen deliberately -- so coverage is not
   negotiable, and both obvious approaches get that wrong.

   buildPicker draws with replacement, so it simply misses part of the
   set. And its whole-keyboard ranking is the wrong ranking: it scores
   against the user's global top-15 weak chars, which for a restricted
   drill usually contains none of the drill's own keys. What survives
   then is scoreWord's 0.05-per-character length term, so the draw is
   biased by word LENGTH and carries no signal about the drill at all.

   So: shuffle the full list for coverage, then top up to `target` with
   draws weighted inside the drill's own key set, where every weight is
   >= 1 and no word is ever starved. A drill runs 40 items, and most
   drills hold fewer words than that: the plain drill (testText) fills
   the rest with even repeats, and these extra reps go instead to the
   weak material. The extra reps are the adaptation.

   Returns null when there is no in-set signal yet, and the caller keeps
   the plain drill: until the model has something to say about the
   drill's keys, there is nothing to weight. */
export function drillText(words, model, allowed, target) {
  const list = (words || []).filter(Boolean);
  if (!list.length) return null;

  const keyMap = model.keyWeights(allowed);
  const bgMap = model.bigramWeights(allowed);
  if (!hasSpread(keyMap) && !hasSpread(bgMap)) return null;

  const covered = shuffle(list).slice(0, target);
  const need = Math.max(0, target - covered.length);
  if (!need) return covered.join(" ");

  const weights = list.map((w) => scoreInKeySet(w, keyMap, bgMap));
  const pickOne = weightedChooser(list, weights);

  /* Cap repetitions per word. Unbounded weighting let one word take
     more than half the slots, which makes back-to-back repeats
     arithmetically unavoidable and turns the drill into a stutter. At a
     quarter of the session no word can ever force an adjacency, and the
     weighting still has plenty of room to express itself. */
  /* A drill of fewer than four words needs a higher cap to reach its
     length at all: then every word may take an equal share. */
  const maxPer = Math.max(2, Math.ceil(target / 4), Math.ceil(target / list.length));
  const count = new Map(covered.map((w) => [w, (0)]));
  for (const w of covered) count.set(w, (count.get(w) || 0) + 1);
  const reps = [];
  for (let i = 0; i < need; i++) {
    let w = pickOne(), tries = 0;
    while ((count.get(w) || 0) >= maxPer && tries < 12) { w = pickOne(); tries++; }
    if ((count.get(w) || 0) >= maxPer) {
      // Weighted draw kept landing on words already at the cap; take
      // any word still under it rather than exceeding it.
      const room = list.filter((x) => (count.get(x) || 0) < maxPer);
      if (!room.length) break;
      w = room[Math.floor(Math.random() * room.length)];
    }
    count.set(w, (count.get(w) || 0) + 1);
    reps.push(w);
  }
  const bag = shuffle(covered.concat(reps));

  /* Lay them out with no adjacent duplicates. Emitting coverage first
     and the reps after would front-load the unique words and leave a
     tail of repeats, which reads as a stutter rather than practice.

     Always take the word with the most copies LEFT that is not the one
     just emitted. Greedily taking any different word is not enough: it
     happily spends the scarce words early and strands the last two
     copies of a frequent one side by side, which is what it did in
     roughly one run in ten. Draining the most common first guarantees
     no adjacency whenever no word holds more than half the slots, and
     maxPer caps it at a quarter. */
  const remaining = new Map();
  for (const w of bag) remaining.set(w, (remaining.get(w) || 0) + 1);

  const out = [];
  let last = "";
  for (let k = 0; k < bag.length; k++) {
    let best = null, bestN = 0;
    for (const [w, n] of remaining) {
      if (n <= 0 || w === last) continue;
      if (n > bestN) { best = w; bestN = n; }
    }
    if (best === null) break;      // only `last` is left; stop rather than stutter
    out.push(best);
    remaining.set(best, bestN - 1);
    last = best;
  }
  return out.join(" ");
}

export function uniformText(words, n) {
  return shuffle(words).slice(0, n).join(" ");
}

/* The words of a timed or word test: the list, shuffled, and once it
   runs out, shuffled again, so a test always gets every word it asks
   for. uniformText() above stops at the end of the list, which made a
   1,000-word test on the 824 words of English 1k a test of 824 words,
   while the counter said 1,000 and the best was filed under 824 (notes/
   test-mode-proposal.md, finding 6). The seam between two shuffles
   never puts the same word twice in a row when the list has a choice.
   The inline script in partials/practice/typing-shell.njk draws the
   first test the same way, by hand: change both. */
export function testText(words, n) {
  const list = Array.isArray(words) ? words.filter(Boolean) : [];
  const want = Math.max(0, Math.floor(Number(n) || 0));
  if (!list.length || !want) return "";
  const out = [];
  while (out.length < want) {
    const round = shuffle(list);
    if (out.length && round.length > 1 && round[0] === out[out.length - 1]) [round[0], round[1]] = [round[1], round[0]];
    for (let i = 0; i < round.length && out.length < want; i++) out.push(round[i]);
  }
  return out.join(" ");
}

/* decorate(words, { punctuation, numbers, lang }, rng) -> words

   The punctuation and numbers toggles of a plain word test. Takes the
   list of words a test would have shown and returns a list of the same
   length (so a 25-word test stays 25 words) dressed as prose:

   numbers      about one word in nine becomes a number of one to four
                digits.
   punctuation  the stream is cut into sentences of 4 to 12 words. Each
                opens with a capital and closes with a full stop (most
                of the time), a question mark or an exclamation mark.
                Inside a sentence a word now and then takes a comma, is
                wrapped in double quotes, or is joined to the next one
                with a hyphen. The very last word always closes its
                sentence, so a test never ends mid-thought.

   Rates are deliberately modest: the point is to bring the shift key
   and the punctuation row into an ordinary test, not to turn it into a
   symbols drill (there is a challenge for that). `rng` is injectable
   (a function returning [0, 1)) so a gate can ask for the same output
   twice; it defaults to Math.random. Pure: no DOM, no storage. */
/* The marks and digits of a language whose own keyboard has no key for
   the Latin ones (layout-registry.js): Arabic, Persian and Urdu write
   their own comma and question mark, Urdu its own full stop, Persian
   its guillemets and its own digits. Every mark here is on that
   language's layout. Any other language takes the Latin marks and
   Western digits; so do Arabic and Urdu digits, which their layouts
   type in the number row. */
export const LANG_MARKS = {
  ar: { comma: "\u060C", question: "\u061F", stop: ".", open: "\"", close: "\"" },
  fa: { comma: "\u060C", question: "\u061F", stop: ".", open: "\u00AB", close: "\u00BB", digits: "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9" },
  ur: { comma: "\u060C", question: "\u061F", stop: "\u06D4", open: "\"", close: "\"" },
};
const LATIN_MARKS = { comma: ",", question: "?", stop: ".", open: "\"", close: "\"" };

export function decorate(words, opts = {}, rng = Math.random) {
  const src = (words || []).filter(Boolean);
  const { punctuation, numbers } = opts;
  const marks = LANG_MARKS[opts.lang] || LATIN_MARKS;
  const digit = marks.digits ? (d) => marks.digits[d] : (d) => String(d);
  if (!punctuation && !numbers) return src.slice();
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  let out = src.slice();
  if (numbers) {
    out = out.map((w) => {
      if (rng() >= 0.11) return w;
      const digits = int(1, 4);
      let s = digit(int(1, 9));
      for (let i = 1; i < digits; i++) s += digit(int(0, 9));
      return s;
    });
  }
  if (!punctuation) return out;
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  let left = 0;          // words left in the current sentence
  let start = true;      // the next word opens a sentence
  for (let i = 0; i < out.length; i++) {
    let w = out[i];
    if (start) { w = cap(w); left = int(4, 12); start = false; }
    left--;
    const last = i === out.length - 1;
    if (left <= 0 || last) {
      const r = rng();
      w += r < 0.75 ? marks.stop : r < 0.9 ? marks.question : "!";
      start = true;
    } else {
      const r = rng();
      if (r < 0.12) w += marks.comma;
      else if (r < 0.15) w = marks.open + w + marks.close;
      else if (r < 0.18 && left >= 1 && /^[a-z]+$/i.test(w) && /^[a-z]+$/i.test(out[i + 1] || "")) {
        /* A hyphen joins this word to the next: one token fewer, so
           borrow the join without changing the count by leaving the
           next slot to be filled from the front of the list. */
        w = w + "-" + out[i + 1];
        out[i + 1] = src[(i * 7 + 3) % src.length];
      }
    }
    out[i] = w;
  }
  return out;
}
