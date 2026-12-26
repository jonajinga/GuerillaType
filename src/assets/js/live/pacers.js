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

/* Who will sit, before the text is known: for a lobby. The name stands
   where a person's codename does, so a list draws a pacer as it draws
   anyone; `pacer: true` is what tells them apart. */
export function seatsOf(race = {}) {
  return fillSeats(race).map((p, k) => ({ n: PACER_N + k, id: p.id, name: p.name, handle: p.name, pic: p.pic, look: p.look, manner: p.manner, wpm: p.wpm, rank: null, pacer: true, here: true }));
}

/* The same racers with how each types this text: its time, and a track
   of places and times. */
export function pacersOf(text, race = {}) {
  const chars = Array.from(String(text || "")).length;
  if (!chars) return [];
  const seed = Math.floor(Number(race.seed)) || 0;
  return seatsOf(race).map((p, k) => {
    const made = pace(text, { wpm: p.wpm, manner: p.manner, seed: seed + k * 7919 });
    return { ...p, ms: made.ms, acc: made.acc, tr: { samples: made.samples.map(([ms, good]) => ({ i: good, ms })), fin: made.ms, pacer: true } };
  });
}
