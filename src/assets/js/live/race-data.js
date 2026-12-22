/* A race's kept logs, asked for once and read by everything that shows them
   (release RR4; plans/race-results.md, section 6): the chart, the replay,
   and the line about where the race was won. Loaded only at a finish or a
   replay.

   prepareRace(data, marks) fills in the service's answer (GET /live/replay
   /<code>, or a duel's own) in place and returns it: `text`, and for each
   racer `n`, `mark` and `tl`, the log played once to a timeline
   (live/replay-plan.js). `marks`, when given, is (racer) -> the mark that
   racer already wears on the page.
   storyOf(data) -> engine/race-story.js raceStory's answer. */
import { timelineOf } from "./replay-plan.js";
import { raceStory, wonAt } from "../engine/race-story.js";
import { rankedText } from "../engine/ranked.js";
import { ensureBoardTexts } from "../engine/board-texts.js";
import { marksFor } from "../util/racer-mark.js";

export async function prepareRace(data, marks = null) {
  if (data.ready) return data;
  /* A duel made from a run's own words (release 583) brings its text. */
  const own = typeof data.text === "string" && data.text;
  if (!own) { await ensureBoardTexts(data.board); data.text = rankedText(data.board, data.seed); }
  data.racers = Array.isArray(data.racers) ? data.racers : [];
  data.racers.forEach((r, k) => { r.n = k + 1; });
  const kept = new Map(data.racers.map((r) => [r.n, marks ? marks(r) : undefined]).filter(([, k]) => k !== undefined && k !== null));
  const me = data.racers.find((r) => r.you);
  const worn = marksFor(data.racers.map((r) => r.n), me ? me.n : null, kept);
  for (const r of data.racers) {
    r.mark = worn.get(r.n);
    r.tl = r.shown !== false && r.log ? await timelineOf({ log: r.log, text: data.text, board: data.board }).catch(() => null) : null;
  }
  data.ready = true;
  return data;
}

export { wonAt };
export const storyOf = (data) => raceStory({ text: data.text, racers: data.racers });

/* The word a racer had finished `t` ms into the shared clock, or null
   before the first; and the time they finished one. The replay and the
   chart are tied by you, or by the first racer when you did not race. */
const tied = (story) => story.racers.find((r) => r.you) || story.racers[0] || null;
export function wordAt(story, t) {
  const r = tied(story);
  if (!r) return null;
  let w = -1;
  while (w + 1 < r.at.length && r.at[w + 1] <= t) w++;
  return w < 0 ? null : w;
}
export const timeOf = (story, w) => { const r = tied(story); return r ? r.at[Math.max(0, Math.min(r.at.length - 1, w))] : 0; };
