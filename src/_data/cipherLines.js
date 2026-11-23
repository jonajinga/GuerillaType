/* Ciphers' dispatches (games/ciphers.js): the short sentences the game
   puts in cipher, as its page carries them.

   Two kinds. Proverbs, from Preston's dictionary of 1880
   (src/data/proverbs.json), which the site already has; and short lines
   written for this game, as an intercepted dispatch might read. Each is
   one line any keyboard types: letters, spaces, and plain commas,
   periods, semicolons, apostrophes, and question and exclamation marks,
   which are shown and passed over. Each has ten different letters or
   more, so there is something to decode, and no word longer than
   twelve letters, so a word fits on a phone's line. The owner asked for
   the word filter here (engine/wordfilter.js), so a line with a blocked
   word is left out, a proverb too.

   About a hundred and twenty proverbs, chosen the same way on every
   build (every n-th of those that qualify, in the file's order), and
   every line of the game's own. Daily picks from this list by the date
   (games/ciphers-rules.js, dailyDispatch). */

import fs from "node:fs";
import path from "node:path";
import { blockedIn } from "../assets/js/engine/wordfilter.js";

const PROVERBS = 120;
const PLAIN = /^[A-Za-z ,.;!?']+$/;

/* Written for the game, in the site's plain voice. */
const OWN = [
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

const ok = (t, min, max) => typeof t === "string" && t.length >= min && t.length <= max && PLAIN.test(t)
  && !/\s\s/.test(t) && t === t.trim()
  && t.split(" ").every((w) => w.replace(/[^A-Za-z]/g, "").length <= 12)
  && new Set(t.toLowerCase().replace(/[^a-z]/g, "")).size >= 10
  && blockedIn(t).length === 0;

function every(list, n) {
  if (list.length <= n) return list;
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
}

function proverbs() {
  try {
    const j = JSON.parse(fs.readFileSync(path.resolve("src/data/proverbs.json"), "utf8"));
    return (j.proverbs || [])
      .map((p) => p && typeof p.text === "string" ? p.text.replace(/’/g, "'") : "")
      .filter((t) => ok(t, 24, 60))
      .map((text) => ({ text, by: "A proverb" }));
  } catch {
    return [];
  }
}

const own = OWN.filter((t) => ok(t, 24, 60)).map((text) => ({ text, by: "A dispatch" }));

export default [...every(proverbs(), PROVERBS), ...own];
