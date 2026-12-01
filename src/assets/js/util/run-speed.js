/* A saved run's or best's exact speed (releases 257 and 277; the
   owner, December 1, 2026).

   A record keeps its speed to a tenth in `wpm` and `raw`. Since release
   241 a run also keeps the net characters (`nc`), raw characters (`rk`)
   and time (`ms`) behind them, and since release 257 a personal best
   does too, so its speed is worked out from those exactly, as the card
   does. Since release 277 every best a threshold reads (a lesson's, a
   drill's, a challenge's, an endurance length's, a mode's on /modes/)
   keeps them, and the achievements, a lesson's pass, a mission's usual
   speed and sync's choice between two bests all judge the exact speed:
   a run shown at 79.96 wpm, kept as 80.0, earns no 80 wpm mark. A
   record from before keeps its tenth alone and is judged on it.

   No imports, so the engine, sync and the account service's shared
   files can all use it. util/speed-unit.js passes runWpm and runRaw on
   to the pages. */

function exactFrom(chars, ms) {
  if (chars == null || chars === "") return null;
  const c = Number(chars), t = Number(ms);
  return Number.isFinite(c) && c >= 0 && t > 0 ? (c / 5) / (t / 60000) : null;
}

/* The record's speed in wpm: exact where it keeps its characters and
   time, else its tenth. */
export function runWpm(run) {
  if (!run) return 0;
  const x = exactFrom(run.nc, run.ms);
  return x == null ? Number(run.wpm) || 0 : x;
}
export function runRaw(run) {
  if (!run) return 0;
  const x = exactFrom(run.rk, run.ms);
  return x == null ? Number(run.raw) || 0 : x;
}

/* A finished run's exact speed: the practice page rounds a result to
   the record's tenth and keeps the exact speeds beside it (_wpmExact,
   _rawExact); a page that does not keeps the exact speed in `wpm`. */
export const resultWpm = (r) => (r && Number.isFinite(r._wpmExact) ? r._wpmExact : Number(r && r.wpm) || 0);
export const resultRaw = (r) => (r && Number.isFinite(r._rawExact) ? r._rawExact : Number(r && r.raw) || 0);

/* Keep the characters behind a best's speeds on its record: `wpm` and
   `raw` exact, `ms` the run's time. Each count is kept only when it
   gives the speed back, to a thousandth of a wpm, so a record never
   claims a speed its run did not have. Returns the record. */
export function keepChars(rec, { wpm, raw, ms } = {}) {
  const t = Number(ms);
  if (!rec || !(t > 0)) return rec;
  const count = (w) => (Number.isFinite(Number(w)) && w !== null && w !== "" ? Math.round(Number(w) * t / 12000) : null);
  const fits = (n, w) => n != null && n >= 0 && Math.abs((n / 5) / (t / 60000) - Number(w)) < 0.001;
  const nc = count(wpm), rk = count(raw);
  if (fits(nc, wpm)) { rec.nc = nc; rec.ms = t; }
  if (fits(rk, raw)) { rec.rk = rk; rec.ms = t; }
  return rec;
}
