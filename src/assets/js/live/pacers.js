/* The pacers of one race, ready for the page that draws it
 * (plans/good-company.md, sections 6 to 8).
 *
 * It asks the rule which seats are left (fill-seats.js) and the hand how
 * each pacer types this text (pacer-hand.js), and gives back racers in
 * the shape the race's page keeps for a lane: a seat number, a name, and
 * a track of places and times. Each carries `pacer: true`, a flag of
 * its own, and never a recording's. Nothing here is sent anywhere. */
import { pace } from "./pacer-hand.js";
import { fillSeats } from "./fill-seats.js";

/* Pacers' seat numbers, apart from people's (from 0), recordings' (from
   100), people who began earlier (from 200), and the others on the
   open track (from 300). */
export const PACER_N = 400;

/* `race` is what fill-seats.js reads: seats, others, recordings, own,
   made, on, speed, and seed. */
export function pacersOf(text, race = {}) {
  const chars = Array.from(String(text || "")).length;
  if (!chars) return [];
  const seed = Math.floor(Number(race.seed)) || 0;
  return fillSeats(race).map((p, k) => {
    const made = pace(text, { wpm: p.wpm, manner: p.manner, seed: seed + k * 7919 });
    return {
      n: PACER_N + k, id: p.id, name: p.name, look: p.look, wpm: p.wpm, ms: made.ms, pacer: true, here: true,
      tr: { samples: made.samples.map(([ms, good]) => ({ i: good, ms })), fin: made.ms, pacer: true },
    };
  });
}
