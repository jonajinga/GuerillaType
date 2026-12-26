/* The day's constellation in Star by Star (plans/constellations.md): the same
   one for everyone, from midnight UTC. The page and the account service
   (workers/api/src/lb/games.ts, by way of game-check.js) both ask here, so
   they never differ.

   A DECK, DEALT ONE A DAY. The figures with a story are shuffled and dealt;
   when the deck is spent it is shuffled again, and the last of one deck is
   never the first of the next. A figure has the day from which it may be
   dealt, and comes in with the next shuffle, never into a deck half dealt.
   So a new one changes no day already dealt, as long as its day is after its
   release. Never take a figure out, change its day, or change the order of
   DECK: that would deal every day since again.

   Pure: no page, no clock but the day it is given. */
import { hash, seeded } from "./ciphers-rules.js";

const FIRST = "2026-12-24";
/* The second ten come in with the third deck, well after their release. */
const SECOND = "2027-01-13";
/* And the third ten with the fourth. */
const THIRD = "2027-02-02";
/* The fourth ten with the fifth. */
const FOURTH = "2027-03-04";
const from = (day, cons) => cons.map((con) => Object.freeze({ con, from: day }));
export const DECK = Object.freeze([...from(FIRST, ["Ori", "UMa", "Leo", "Cru", "Sco", "Lyr", "Cyg", "Del", "CMa", "Tau"]), ...from(SECOND, ["And", "Per", "Cas", "Peg", "Gem", "Aql", "CrB", "Ari", "Sgr", "Cen"]), ...from(THIRD, ["Boo", "Vir", "Her", "Aur", "Dra", "UMi", "Cep", "Cet", "Aqr", "Car"]), ...from(FOURTH, ["Psc", "Cnc", "Cap", "Lib", "Oph", "Ser", "CMi", "Com", "Tri", "Crv"])]);

const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
export const figureOfDay = (day, deck = DECK) => dealOfDay(day, deck, FIRST, "star-by-star-day-v1");
/* Another game's day is dealt the same way, from its own deck, first day and
   seed (Coming to Light, games/light-day.js). */
export function dealOfDay(day, deck, first, seed) {
  const START = dayNumber(first), wanted = dayNumber(day);
  if (!(wanted >= START)) return deck[0].con;
  let left = [], last = "", con = deck[0].con;
  for (let d = START; d <= wanted; d++) {
    if (!left.length) {
      left = deck.filter((f) => dayNumber(f.from) <= d).map((f) => f.con);
      const rand = seeded(hash(`${seed}:${d}`));
      for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; }
      if (left.length > 1 && left[0] === last) left.push(left.shift());
    }
    con = last = left.shift();
  }
  return con;
}
