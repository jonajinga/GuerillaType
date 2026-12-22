/* The pools two games draw their texts from, built from the proverbs'
   data alone, so the page (src/_data/cipherLines.js and golfHoles.js)
   and the account service (workers/api/src/lb/games.ts) build the very
   same lists from the same file. The game boards (plans/boards.md,
   "Game boards") rebuild a Ciphers round, or Typing Golf's short
   course, from the ticket's seed and these lists, and replay the keys.

   Pure: no file is read here, and nothing touches a page. The caller
   hands in the parsed src/data/proverbs.json. */

import { blockedIn } from "../engine/wordfilter.js";

/* Every n-th of a list, the same way on every build. */
export function every(list, n) {
  if (list.length <= n) return list;
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
}

const proverbsOf = (json) => (json && Array.isArray(json.proverbs) ? json.proverbs : []);

/* ---- Ciphers ----
   Each line is one line any keyboard types: letters, spaces, and plain
   commas, periods, semicolons, apostrophes, and question and
   exclamation marks, which are shown and passed over. Each has ten
   different letters or more, so there is something to decode, and no
   word longer than twelve letters, so a word fits on a phone's line.
   The owner asked for the word filter here (engine/wordfilter.js), so a
   line with a blocked word is left out, a proverb too. */
export const CIPHER_PROVERBS = 120;
const CIPHER_PLAIN = /^[A-Za-z ,.;!?']+$/;

/* Written for the game, in the site's plain voice. */
export const CIPHER_OWN = [
  "Meet at the old mill when the bell rings twice.",
  "The bridge is out, so take the north road.",
  "Bring the maps and leave the lanterns behind.",
  "The fox is in the garden; wait for my signal.",
  "Light no fires tonight and keep the radio low.",
  "The supplies arrive at dawn by the river path.",
  "Change the password at noon and tell no one.",
  "Our friend at the bakery has the next message.",
  "Cross the valley before the fog lifts.",
  "The owl calls three times when the way is clear.",
  "Hide the key under the blue flower pot.",
  "Follow the stream until you reach the stone wall.",
  "The train leaves at six; be on the last car.",
  "Send the letter by the mountain pass, not the coast.",
  "Keep your hands on the home row and your eyes up.",
  "The garden gate squeaks, so use the side door.",
  "Pack light, walk softly, and trust the compass.",
  "Our camp moves west after the full moon.",
  "The baker knows the code, so ask for rye bread.",
  "Two crows on the fence mean the road is watched.",
  "Do not open the crate until the captain arrives.",
  "The snow will hide our tracks by morning.",
  "Wait by the lighthouse with a red scarf.",
  "Quick fingers and calm minds carry the day.",
  "The orchard is quiet and the apples are ready.",
  "Bring a pencil, a candle, and a spare map.",
  "Tune the radio to the station that plays a waltz.",
  "A gray horse waits behind the chapel.",
  "The message is under the third stone of the bridge.",
  "Walk to the market and buy a yellow umbrella.",
];

export const cipherOk = (t, min, max) => typeof t === "string" && t.length >= min && t.length <= max && CIPHER_PLAIN.test(t)
  && !/\s\s/.test(t) && t === t.trim()
  && t.split(" ").every((w) => w.replace(/[^A-Za-z]/g, "").length <= 12)
  && new Set(t.toLowerCase().replace(/[^a-z]/g, "")).size >= 10
  && blockedIn(t).length === 0;

/* About a hundred and twenty proverbs, chosen the same way on every
   build (every n-th of those that qualify, in the file's order), and
   every line of the game's own. */
export function cipherPool(proverbsJson) {
  const proverbs = proverbsOf(proverbsJson)
    .map((p) => (p && typeof p.text === "string" ? p.text.replace(/’/g, "'") : ""))
    .filter((t) => cipherOk(t, 24, 60))
    .map((text) => ({ text, by: "A proverb" }));
  const own = CIPHER_OWN.filter((t) => cipherOk(t, 24, 60)).map((text) => ({ text, by: "A dispatch" }));
  return [...every(proverbs, CIPHER_PROVERBS), ...own];
}

/* ---- Typing Golf ----
   A hole is one line a person can type on any keyboard: letters,
   digits, spaces and plain punctuation, with curly quotes and
   apostrophes, which the plain key types. Literature is never
   word-filtered (CLAUDE.md). */
export const GOLF_POOL = 90;
const GOLF_PLAIN = /^[A-Za-z0-9 ,.;:!?'"‘’“”-]+$/;
export const golfOk = (t, min, max) => typeof t === "string" && t.length >= min && t.length <= max && GOLF_PLAIN.test(t) && !/\s\s/.test(t) && t === t.trim();
/* The two courses' shapes: a proverb of 18 to 48 characters, a quote of 50 to 110. */
export const GOLF_SHORT = [18, 48];
export const GOLF_LONG = [50, 110];

/* The short course: about ninety proverbs, every n-th of those that qualify. */
export function golfShortPool(proverbsJson) {
  return every(proverbsOf(proverbsJson).filter((p) => p && golfOk(p.text, ...GOLF_SHORT)).map((p) => ({ text: p.text, by: "A proverb" })), GOLF_POOL);
}

export default { cipherPool, golfShortPool, every, cipherOk, golfOk };
