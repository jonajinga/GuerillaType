/* Who sits in the seats of a race that nobody and no recording fills
 * (plans/good-company.md, sections 4 and 8).
 *
 * One rule, counted each time from what is there, so that nobody has to
 * switch it off: a person comes before a recording, a recording before
 * the person's own earlier run, and a pacer takes only a seat still
 * empty after those. A pacer sits only where one person races, and never
 * in a room a person made. This file knows no page and no service. */

/* The cast, each with the one manner it types in (live/pacer-hand.js)
   and how it is drawn: its picture, as a person's is written
   (og/picture.js), and a face, a kind, a bandana of the free eight, and
   a body (og/body-record.js). */
export const CAST = Object.freeze({
  moss: Object.freeze({ id: "moss", name: "Moss", manner: "steady", pic: "m:head:calm:green", look: Object.freeze({ face: "calm", who: "gorilla", band: "green", body: "b1:oak:kmlkk:moss:-:-:ready" }) }),
  lichen: Object.freeze({ id: "lichen", name: "Lichen", manner: "lead", pic: "m:head:determined:teal:female", look: Object.freeze({ face: "determined", who: "female", band: "teal", body: "b1:cedar:mkikk:slate:-:-:typing" }) }),
  pebble: Object.freeze({ id: "pebble", name: "Pebble", manner: "careful", pic: "m:head:original:blue:chimpanzee", look: Object.freeze({ face: "original", who: "chimpanzee", band: "blue", body: "b1:sapling:ikkkk:ash:-:-:typing" }) }),
  thistle: Object.freeze({ id: "thistle", name: "Thistle", manner: "quick", pic: "m:head:grin:purple:female-tuft", look: Object.freeze({ face: "grin", who: "female-tuft", band: "purple", body: "b1:reed:kjilm:plum:-:-:proud" }) }),
  bramble: Object.freeze({ id: "bramble", name: "Bramble", manner: "late", pic: "m:head:sleepy:orange", look: Object.freeze({ face: "sleepy", who: "gorilla", band: "orange", body: "b1:boulder:kooki:umber:-:-:relaxed" }) }),
  acorn: Object.freeze({ id: "acorn", name: "Acorn", manner: "new", pic: "m:head:surprised:gold:orangutan", look: Object.freeze({ face: "surprised", who: "orangutan", band: "gold", body: "b1:sapling:gkmkh:ink:-:-:ready" }) }),
});

export const MOST = 3; // pacers in one race, at most
export const SLOWEST = 10;
export const FASTEST = 150;
export const ACORN_TOP = 30; // Acorn is new to the keys, and stays so
export const LEAD = 1.04; // Lichen runs this far ahead of the person
/* A first visit has no speed yet: Moss, Lichen, and Acorn at these. */
export const FIRST = Object.freeze({ moss: 35, lichen: 50, acorn: 20 });

const whole = (wpm, top = FASTEST) => Math.max(SLOWEST, Math.min(top, Math.round(wpm)));

/* How many pacers a race takes. `seats` counts the person's own.
   `others` are people here now, whether they began earlier or not. */
export function emptySeats({ seats = 4, others = 0, recordings = 0, own = false, made = false, on = true } = {}) {
  if (!on || made || others > 0) return 0;
  const left = seats - 1 - Math.max(0, recordings) - (own ? 1 : 0);
  return Math.max(0, Math.min(MOST, left));
}

/* The pacers for those seats, in the order they are seated. Lichen is
   first, a little ahead; Moss next, at the person's own speed; then one
   more, by the seed, or Acorn where the person is slow. */
export function pacersFor(count, { speed = 0, seed = 0 } = {}) {
  const n = Math.max(0, Math.min(MOST, Math.floor(count) || 0));
  if (!n) return [];
  const known = speed > 0;
  const mine = known ? whole(speed) : 0;
  const out = [{ ...CAST.lichen, wpm: known ? Math.max(mine + 1, whole(mine * LEAD)) : FIRST.lichen }];
  if (n > 1) out.push({ ...CAST.moss, wpm: known ? mine : FIRST.moss });
  if (n > 2) {
    if (!known) out.push({ ...CAST.acorn, wpm: FIRST.acorn });
    else if (mine <= ACORN_TOP) out.push({ ...CAST.acorn, wpm: whole(mine * 0.8, ACORN_TOP) });
    else {
      const third = [CAST.pebble, CAST.thistle, CAST.bramble][(((Math.floor(seed) || 0) % 3) + 3) % 3];
      out.push({ ...third, wpm: whole(mine * (third.id === "pebble" ? 0.97 : 1.02)) });
    }
  }
  return out.map((p) => ({ ...p, wpm: whole(p.wpm, p.id === "acorn" ? ACORN_TOP : FASTEST) }));
}

/* Both at once. */
export function fillSeats(race = {}) {
  return pacersFor(emptySeats(race), race);
}
