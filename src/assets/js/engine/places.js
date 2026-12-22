/* Who is placed where in a race (plans/race-results.md, sections 1 and 2).

   One place for the rule, so a list, its verdict and its replay cannot
   disagree: before this, the finish list worked out ties for itself while
   the verdict read the service's bare place, and could say "You finished
   2nd of 2." beside two rows marked 1.

   Pure: it touches no page, no network and no clock. */

/* Two speeds within half a wpm of the leader's are a tie. */
export const TIE_WPM = 0.5;

/* The rows of a finished race, best first, each { place, wpm, counted }:
   the same rows with `place` and `won` as they are shown. Everyone level
   with the leader is first, and then nobody has won; a race with one
   counted run has no winner. `counted` false is a run that did not count
   or finish: it keeps its place and wins nothing. When the leader is not
   among the rows (a racer left out for this viewer), nobody ties. */
export function settlePlaces(rows) {
  const counted = rows.filter((r) => r.counted);
  const lead = counted.find((r) => r.place === 1);
  const level = new Set(lead ? counted.filter((r) => Math.abs(lead.wpm - r.wpm) < TIE_WPM) : []);
  const tied = level.size > 1;
  return rows.map((r) => ({
    ...r,
    place: tied && level.has(r) ? 1 : r.place,
    won: !!r.counted && r.place === 1 && !tied && counted.length >= 2,
  }));
}

/* True until someone leads: two racers or more, all on the same letter,
   and none past the first. `i` is the letters each has typed. A replay's
   clock starts at everyone's first key, so all stand at one, not none. */
export const nobodyLeads = (rows) => rows.length > 1 && rows[0].i <= 1 && rows.every((r) => r.i === rows[0].i);
