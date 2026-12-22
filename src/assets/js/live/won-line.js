/* The line about where the race was won, and the button beside it (section
   6): { text, at, rate, button }, `at` a time in the replay, or null.
     won    engine/race-story.js wonAt's answer
     story  the story it came from
     some   true when somebody did not finish: they may have led, so the
            line says whose race it speaks of
     costs  your mistakes' costs, or null
   It states what happened and leaves the conclusion to the reader. Pure, so
   check-race-chart reads its sentences in node. */
import { gapTime } from "../util/exact-time.js";

export function wonLine({ won, story, some = false, costs = null }) {
  if (!won) return null;
  const { racers, words } = story;
  const who = racers.find((r) => r.n === won.n);
  const name = who.you ? "you" : who.handle;
  const did = won.word === null ? "led from the first word." : `led from word ${won.word + 1}, ${words[won.word]}.`;
  let text = some ? `Of those who finished, ${name} ${did}` : `${who.you ? "You" : name} ${did}`;
  /* Your dearest mistake, when it took longer than you finished behind. */
  const me = racers.findIndex((r) => r.you);
  const worst = me > 0 && costs && costs.list[0];
  if (worst) {
    const spent = worst.notice + worst.fix;
    if (spent > racers[me].ms - racers[me - 1].ms) text += ` Your mistake on ${worst.word} cost ${gapTime(spent)}.`;
  }
  const end = who.at[who.at.length - 1];
  if (won.word !== null) return { text, button: "Play from there", at: Math.max(0, who.at[won.word] - 2000), rate: 1 };
  if (racers[1].at[racers[1].at.length - 1] - end <= 500) return { text, button: "Watch the finish", at: Math.max(0, end - 5000), rate: 0.5 };
  return { text, button: "", at: null, rate: 1 };
}
