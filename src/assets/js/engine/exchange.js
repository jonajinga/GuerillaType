/* A gift exchange among friends: Secret Santa in December, Gift exchange
   the rest of the year (the owner, December 22, 2026). The figures, the
   name and the draw, for the browser and the account service
   (workers/api/src/social/exchanges.ts). */
export const MIN_PEOPLE = 3;
export const MIN_INVITED = 3, MAX_INVITED = 20;
/* The most to spend: a step the starter moves by, and its ends. */
export const SPEND_STEP = 50, SPEND_MIN = 50, SPEND_MAX = 400, SPEND_FIRST = 150;
/* The day it opens, from the day it is started. It opens at noon UTC, so
   it is the same day for nearly everyone, and at once for all. */
export const OPENS_MIN_DAYS = 2, OPENS_MAX_DAYS = 60;
/* Names are drawn when everyone has answered, when the starter says so,
   and a day before it opens at the latest. */
export const DRAW_BEFORE_DAYS = 1;
export const MAX_LIVE = 3;
export const opensAt = (day) => `${day}T12:00:00.000Z`;
export const nameFor = (at) => (new Date(at).getUTCMonth() === 11 ? "Secret Santa" : "Gift exchange");
export const isDay = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(opensAt(d))) && opensAt(d) === new Date(Date.parse(opensAt(d))).toISOString();

/* Draw who gives to whom: one circle through everybody, so nobody has
   themselves and no two people only trade presents. `apart(a, b)` says
   two may not be drawn for each other; `was` ({ giver: receiver }) keeps
   as many pairs as it can. A Map, or null when there is no such circle. */
export function drawNames(ids, { apart = () => false, was = {}, random = Math.random, tries = 400 } = {}) {
  const n = ids.length;
  if (n < MIN_PEOPLE) return null;
  const good = (o) => o.every((a, i) => !apart(a, o[(i + 1) % n]));
  const kept = (o) => o.reduce((k, a, i) => k + (was[a] === o[(i + 1) % n] ? 1 : 0), 0);
  const keep = Object.keys(was).length > 0;
  let best = null, score = -1;
  const look = (o) => { if (!good(o)) return false; const k = keep ? kept(o) : 0; if (k > score) { best = [...o]; score = k; } return !keep; };
  if (n <= 7) {
    /* Few enough to look at every circle; the first of them at random. */
    const [first, ...rest] = shuffled(ids, random), all = [];
    const walk = (o, left) => { if (!left.length) { all.push(o); return; } left.forEach((x, i) => walk([...o, x], [...left.slice(0, i), ...left.slice(i + 1)])); };
    walk([first], rest);
    for (const o of all) if (look(o)) break;
  } else {
    for (let t = 0; t < tries; t++) if (look(shuffled(ids, random))) break;
    /* Keeping pairs: put the ones cut loose back in at every place. */
    if (keep) for (let t = 0; t < tries; t++) {
      const o = [...(best || shuffled(ids, random))], i = Math.floor(random() * n), [x] = o.splice(i, 1);
      o.splice(Math.floor(random() * n), 0, x);
      look(o);
    }
    if (keep) look(chain(ids, was));
  }
  return best && new Map(best.map((a, i) => [a, best[(i + 1) % n]]));
}
function shuffled(list, random) {
  const o = [...list];
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
/* The old circle, walked in its order, with whoever is loose at the end. */
function chain(ids, was) {
  const set = new Set(ids), out = [], seen = new Set();
  for (const s of ids) for (let x = s; x && set.has(x) && !seen.has(x); x = was[x]) { seen.add(x); out.push(x); }
  return out;
}
