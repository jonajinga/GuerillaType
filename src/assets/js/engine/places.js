/* Who is placed where in a race or a duel (plans/race-results.md, section
   2). One place for the rule, called by the room and the duels' routes
   when a result is judged; the pages show what they are sent, so a list,
   its verdict and its replay cannot disagree.

   The rule (the owner, December 22, 2026: "Only the exact same time").
   Runs typed for the same race are ordered by the service's own time, in
   whole milliseconds, and two share a place only when that time is the
   same. A recording was not typed under the race's rule (a leaderboard run
   may end with a wrong word), so it is placed by its speed, and ties only
   at the same speed to two decimals.

   Pure: it touches no page, no network and no clock. */

const speedOf = (r) => Math.round((Number(r && r.wpm) || 0) * 100);
const timeOf = (r) => { const t = Math.round(Number(r && r.ms) || 0); return t > 0 ? t : null; };

/* Two runs of one text, typed for the same duel or race: "a", "b" or
   "tie" by their times, or null when either has none (a run typed before
   times were kept), which keeps the rule it was judged by. */
export function judgeTimes(a, b) {
  const x = timeOf(a), y = timeOf(b);
  if (x === null || y === null) return null;
  return x === y ? "tie" : x < y ? "a" : "b";
}
/* A run against a recording: by speed, to two decimals. */
export function judgeSpeeds(a, b) {
  const x = speedOf(a), y = speedOf(b);
  return x === y ? "tie" : x > y ? "a" : "b";
}
/* A race's rows, each { wpm, ms, rec, counted }, best first and placed:
   `place` skips after a tie (1, 1, 3), `tied` says the place is shared,
   and `won` is the one first of two or more. A run that did not count or
   did not finish comes after every one that did, in the order given, and
   shares no place. */
export function placeRows(rows) {
  const both = (a, b) => (a.rec || b.rec ? null : judgeTimes(a, b));
  const counted = rows.filter((r) => r.counted).sort((a, b) => {
    const t = both(a, b);
    if (t) return t === "a" ? -1 : t === "b" ? 1 : 0;
    return speedOf(b) - speedOf(a) || Number(!!a.rec) - Number(!!b.rec);
  });
  const same = (a, b) => (both(a, b) || judgeSpeeds(a, b)) === "tie";
  const out = [];
  counted.forEach((r, k) => out.push({ ...r, place: k && same(counted[k - 1], r) ? out[k - 1].place : k + 1 }));
  rows.filter((r) => !r.counted).forEach((r) => out.push({ ...r, place: out.length + 1 }));
  return markTies(out);
}
/* Rows that carry their places already (the room's result, a replay): who
   shares one, and who won. */
export function markTies(rows) {
  const n = new Map();
  for (const r of rows) if (r.counted) n.set(r.place, (n.get(r.place) || 0) + 1);
  const counted = rows.filter((r) => r.counted).length;
  return rows.map((r) => {
    const tied = !!r.counted && n.get(r.place) > 1;
    return { ...r, tied, won: !!r.counted && r.place === 1 && !tied && counted >= 2 };
  });
}

/* A race as its finish shows it (plans/good-company.md, sections 7 and
   9): the rows of placeRows, and with them any pacer, a row with
   `pacer: true`, which the site played. A place is between people. So:

   - With fewer than two people in the race, counting neither a recording
     nor a pacer, nobody has a place and nobody won: every `place` is 0,
     which a list shows as no number. The order is still best first.
   - With two people or more, people and recordings are placed as
     placeRows places them, and a pacer has no place: it stands where its
     time falls, with `place` 0, and takes no number from anyone.

   A pacer types the race's own text to the end, so it is set among the
   others by its time, as a person is. */
export function placeRace(rows) {
  const tagged = rows.map((r, k) => ({ ...r, _k: k }));
  const order = placeRows(tagged);
  const people = tagged.filter((r) => r.counted && !r.rec && !r.pacer).length;
  const bare = ({ _k, ...r }) => r;
  if (people < 2) return order.map((r) => bare({ ...r, place: 0, tied: false, won: false }));
  const real = new Map(placeRows(tagged.filter((r) => !r.pacer)).map((r) => [r._k, r]));
  return order.map((r) => bare(r.pacer ? { ...r, place: 0, tied: false, won: false } : { ...r, ...real.get(r._k) }));
}
/* How many people a race's rows hold. */
export const peopleIn = (rows) => rows.filter((r) => r && r.counted && !r.rec && !r.pacer).length;

/* True until someone leads: two racers or more, all on the same letter,
   and none past the first. `i` is the letters each has typed. A replay's
   clock starts at everyone's first key, so all stand at one, not none. */
export const nobodyLeads = (rows) => rows.length > 1 && rows[0].i <= 1 && rows.every((r) => r.i === rows[0].i);
