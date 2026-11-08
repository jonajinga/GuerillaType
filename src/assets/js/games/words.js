/* The words the games ask for (notes/games-review.md).

   The 1,000 most common English words, the list the practice page's
   English 1k is, read from the site; the word filter applies to the
   games as it does to every word list (CLAUDE.md). Mixed in, when the
   profile has at least eight, are the words this person has missed in
   tests, so the games work on what needs work. If the list cannot be
   read (offline, before it was ever cached) a short list here stands
   in, so a game still starts. */

import { isBlocked } from "../engine/wordfilter.js";
import { getActive } from "../profiles.js";

const FALLBACK = [
  "about", "after", "again", "air", "also", "always", "answer", "around", "away", "back",
  "because", "before", "began", "below", "between", "book", "both", "call", "came", "change",
  "city", "close", "could", "country", "day", "different", "does", "down", "each", "earth",
  "even", "every", "eyes", "far", "father", "few", "find", "first", "follow", "food",
  "form", "found", "garden", "give", "good", "great", "group", "hand", "hard", "head",
  "help", "here", "high", "home", "house", "idea", "important", "just", "keep", "kind",
  "land", "large", "last", "learn", "left", "letter", "life", "light", "line", "list",
  "little", "live", "long", "look", "made", "make", "many", "might", "mile", "more",
  "most", "mother", "mountain", "move", "much", "music", "name", "near", "need", "never",
  "next", "night", "number", "often", "only", "open", "other", "over", "page", "paper",
  "part", "people", "picture", "place", "plant", "play", "point", "put", "question", "quick",
  "read", "real", "river", "road", "round", "same", "school", "second", "sentence", "should",
  "show", "side", "small", "something", "sound", "spell", "start", "state", "still", "stop",
  "story", "study", "such", "take", "tell", "than", "their", "there", "these", "thing",
  "think", "those", "thought", "three", "through", "time", "together", "took", "tree", "turn",
  "under", "until", "very", "walk", "want", "watch", "water", "where", "which", "while",
  "white", "without", "word", "work", "world", "would", "write", "year", "young", "your",
];

let common = null;
let loading = null;

const clean = (w) => typeof w === "string" && /^[a-z]+$/.test(w) && !isBlocked(w);

/* The common words, loaded once. */
export function loadWords() {
  if (common) return Promise.resolve(common);
  if (!loading) {
    loading = fetch("/data/words/en-1k.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((list) => {
        const words = Array.isArray(list) ? list.filter(clean) : [];
        common = words.length >= 200 ? words : FALLBACK.filter(clean);
        return common;
      });
  }
  return loading;
}

/* The words this person has missed, most missed first, clean ones only. */
export function missedWords() {
  const p = getActive() || {};
  return Object.entries(p.missedWords || {})
    .filter(([w]) => clean(w) && w.length >= 2 && w.length <= 12)
    .sort((a, b) => ((b[1] && b[1].n) || 0) - ((a[1] && a[1].n) || 0))
    .slice(0, 60)
    .map(([w]) => w);
}

/* A picker: pick({ min, max, avoid }) gives a word of `min` to `max`
   letters that `avoid(word)` does not refuse, or null. A missed word
   comes up about one time in three when there are eight or more. */
export function makePicker(words, { useMissed = true } = {}) {
  const missed = useMissed ? missedWords() : [];
  const byLen = new Map();
  for (const w of words) {
    if (!byLen.has(w.length)) byLen.set(w.length, []);
    byLen.get(w.length).push(w);
  }
  let last = [];
  return function pick({ min = 2, max = 12, avoid = null } = {}) {
    const ok = (w) => w && w.length >= min && w.length <= max && !last.includes(w) && !(avoid && avoid(w));
    if (missed.length >= 8 && Math.random() < 0.34) {
      for (let i = 0; i < 6; i++) {
        const w = missed[Math.floor(Math.random() * missed.length)];
        if (ok(w)) return remember(w);
      }
    }
    const pool = [];
    for (let n = min; n <= max; n++) if (byLen.has(n)) pool.push(...byLen.get(n));
    for (let i = 0; i < 30 && pool.length; i++) {
      const w = pool[Math.floor(Math.random() * pool.length)];
      if (ok(w)) return remember(w);
    }
    const any = pool.find(ok);
    return any ? remember(any) : null;
  };
  function remember(w) {
    last.push(w);
    if (last.length > 12) last = last.slice(-12);
    return w;
  }
}
