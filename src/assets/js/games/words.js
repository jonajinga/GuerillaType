/* The words the games ask for (notes/games-review.md).

   The common words of the language of the person's word list (the one
   chosen in Settings or on the practice page): that language's 1k list,
   read from the site. A list that is not a language's (code, numbers,
   capitals) means English. When the language's list has too few words
   of the lengths a game asks for (WORD_NEEDS, below), the game falls
   back to English 1k and says so on its start screen: Vietnamese words
   are short, so Catch the Word is in English for it.
   A language written right to left plays in English too, and the start
   screen says so. The word filter applies to the games as it does to every word list
   (CLAUDE.md), in the words' own language.

   Mixed in, when the profile has at least eight, are the words this
   person has missed in tests, so the games work on what needs work: in
   English, any of them; in another language, those in its list. If no
   list can be read (offline, before it was ever cached) a short list
   here stands in, so a game still starts.

   A plain letter types its accented form in every game (typesLetter,
   below, as library texts do): the games keep no rules and one assist,
   Ignore capitalization, and the site's typing keyboard has plain letters. The accented key
   itself is right too. */

import { oneOfMix } from "../engine/list-mix.js";
import { isBlocked } from "../engine/wordfilter.js";
import { getActive } from "../profiles.js";
import { baseLetter } from "../engine/plain-keys.js";
import { RTL_LANGS } from "../engine/text-direction.js";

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

/* The lengths of word each game asks for, as [min, max] letters, from
   its own rules (catch.js lengths and defuseLengths, race.js,
   boss-rules.js BOSSES and guardLengths, stars-rules.js LENGTHS, and
   skyline-rules.js LENGTHS). A language's list serves a game only
   when each range holds at least NEED_PER_RANGE of its words. */
export const WORD_NEEDS = {
  catch: [[3, 5], [3, 7], [4, 9], [5, 12], [6, 12]],
  race: [[2, 8]],
  /* A race of two: games/two/rules.js. */
  two: [[2, 8]],
  boss: [[3, 5], [5, 7], [4, 7], [5, 8], [3, 4], [4, 5]],
  /* Star Shooter: stars-rules.js LENGTHS. */
  stars: [[3, 6], [3, 8], [4, 10], [5, 12]],
  /* Skyline Guard: skyline-rules.js LENGTHS. */
  skyline: [[3, 5], [3, 6], [4, 7], [4, 8], [5, 9]],
  /* Keep the Fire: fire-rules.js KINDS. */
  fire: [[2, 4], [5, 7], [8, 10]],
  /* Its watch, with four more creatures: fire-rules.js MORE. */
  "fire-watch": [[2, 4], [5, 7], [8, 10], [4, 6], [3, 5], [6, 8], [7, 9]],
};
export const NEED_PER_RANGE = 40;

/* The language of a word list: "es-5k" is Spanish ("es"); a list that
   is not a language's is English. */
export function listLang(id) {
  const m = /^([a-z]{2,3})-(1k|5k|10k|20k|50k|advanced)$/.exec(String(id || ""));
  return m ? m[1] : "en";
}

/* The letters of a word, as a person counts them. */
export const letters = (w) => [...w].length;

/* A list's words that a game may ask for: one word of lowercase letters
   (no apostrophe, hyphen or space), not blocked in its language.
   `other` is the language's set from wordfilter-langs.js; English
   needs none. */
export function cleanWords(list, { lang = "en", other = null } = {}) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    if (typeof raw !== "string") continue;
    const w = raw.normalize("NFC");
    if (!(lang === "en" ? /^[a-z]+$/.test(w) : /^\p{Ll}+$/u.test(w))) continue;
    if (lang === "en" ? isBlocked(w) : isBlocked(w, other || new Set())) continue;
    out.push(w);
  }
  return out;
}

/* Does a pool hold enough words of every length a game asks for? */
export function fits(words, game) {
  const need = WORD_NEEDS[game] || [[2, 12]];
  return need.every(([a, b]) => words.filter((w) => letters(w) >= a && letters(w) <= b).length >= NEED_PER_RANGE);
}

const fetchList = (lang) => fetch(`/data/words/${lang}-1k.json`, { cache: "default" })
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => (Array.isArray(j) ? j : j && Array.isArray(j.words) ? j.words : null))
  .catch(() => null);
const lists = new Map();
/* A language's clean common words, loaded once; null when they cannot
   be read (asked again next time). */
function wordsOf(lang) {
  if (!lists.has(lang)) {
    lists.set(lang, (async () => {
      const raw = await fetchList(lang);
      let other = null;
      if (raw && lang !== "en") {
        try { other = (await import("../engine/wordfilter-langs.js")).BLOCKED_BY_LANG[lang] || null; }
        catch { lists.delete(lang); return null; }
      }
      if (!raw) { lists.delete(lang); return null; }
      return cleanWords(raw, { lang, other });
    })());
  }
  return lists.get(lang);
}

/* The person's word list, from the active profile; of a mix, the first
   list in a language. */
export function chosenList() {
  const p = getActive() || {};
  return oneOfMix((p.settings && p.settings.language) || "en-1k", (id) => /^[a-z]{2}-/.test(id));
}

/* What loadWords last found for a game, for a page that cannot wait: a round's
   keys are chosen in the tap that starts it. Null until it is known. */
const got = new Map();
export const wordsGot = (game) => { const src = got.get(game); return src && src.wanted === listLang(chosenList()) ? src : null; };
/* The letters a round asks for: those of its words, and the game's own. */
const lettersIn = new WeakMap();
export function roundLetters(src, own = "") {
  if (!lettersIn.has(src.words)) lettersIn.set(src.words, [...new Set(src.words.join(""))].join(""));
  return [...new Set(lettersIn.get(src.words) + own)].join("");
}

/* The words for one game ("catch", "race", "boss" or "stars"): { words, lang,
   wanted, why }. `lang` is the language the words are in, `wanted` the
   language of the person's list, and `why` says why they differ:
   "small" (the list has too few words of the lengths this game asks
   for), "unread" (it could not be read) or "rtl" (it is written right
   to left). Never rejects. */
export async function loadWords(game) {
  const src = await findWords(game);
  got.set(game, src);
  return src;
}
async function findWords(game) {
  const wanted = listLang(chosenList());
  let why = null;
  /* The games draw their words left to right; a language written the
     other way (Arabic, Hebrew, Persian, Urdu) plays in English. */
  if (RTL_LANGS.has(wanted)) why = "rtl";
  else if (wanted !== "en") {
    const own = await wordsOf(wanted);
    if (own && fits(own, game)) return { words: own, lang: wanted, wanted, why };
    why = own ? "small" : "unread";
  }
  const en = await wordsOf("en");
  return { words: en && en.length >= 200 ? en : cleanWords(FALLBACK), lang: "en", wanted, why };
}

/* The common English words, whatever the person's list: for a round that
   must be the same for everyone (Keep the Fire's Tonight). */
export async function commonWords() {
  const en = await wordsOf("en");
  return en && en.length >= 200 ? en : cleanWords(FALLBACK);
}

/* One of the site's English lists by its id ("en-5k", "en-birds"), as a
   game can draw it: clean words of one lowercase word each, 2 to 12
   letters. Null when it cannot be read. */
export async function listWords(id) {
  if (!/^en-[a-z0-9-]+$/.test(String(id))) return null;
  try {
    const r = await fetch(`/data/words/${id}.json`, { cache: "default" });
    const j = r.ok ? await r.json() : null, raw = Array.isArray(j) ? j : j && Array.isArray(j.words) ? j.words : null;
    if (!raw) return null;
    return [...new Set(cleanWords(raw.filter((w) => typeof w === "string" && /^[a-z]{2,12}$/.test(w))))];
  } catch { return null; }
}

/* Does the key `typed` type the letter `want`? (letters.js) */
export { typesLetter } from "./letters.js";

/* The key a word starts with, for Catch the Word's rule that no two
   words on screen start with the same key: é and e are one key. */
export const firstKey = (w) => baseLetter(String(w || "")[0] || "");

/* The words this person has missed, most missed first, clean ones
   only. With `pool` (a game in a language other than English), only
   those in it. */
export function missedWords(pool = null) {
  const p = getActive() || {};
  const inPool = pool ? new Set(pool) : null;
  return Object.entries(p.missedWords || {})
    .map(([w, v]) => [String(w).normalize("NFC"), v])
    .filter(([w]) => (inPool ? inPool.has(w) : cleanWords([w]).length === 1) && letters(w) >= 2 && letters(w) <= 12)
    .sort((a, b) => ((b[1] && b[1].n) || 0) - ((a[1] && a[1].n) || 0))
    .slice(0, 60)
    .map(([w]) => w);
}

/* A picker: pick({ min, max, avoid }) gives a word of `min` to `max`
   letters that `avoid(word)` does not refuse, or null. A missed word
   comes up about one time in three when there are eight or more. */
export function makePicker(words, { useMissed = true, lang = "en" } = {}) {
  const missed = useMissed ? missedWords(lang === "en" ? null : words) : [];
  const byLen = new Map();
  for (const w of words) {
    const n = letters(w);
    if (!byLen.has(n)) byLen.set(n, []);
    byLen.get(n).push(w);
  }
  let last = [];
  return function pick({ min = 2, max = 12, avoid = null } = {}) {
    const ok = (w) => w && letters(w) >= min && letters(w) <= max && !last.includes(w) && !(avoid && avoid(w));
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
