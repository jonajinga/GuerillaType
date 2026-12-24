/* A night's sky, for Star by Star (plans/constellations.md): which figures
   are up, how they stand, and when. No page and no canvas here.

   THE NIGHT IS TODAY'S. Where the sun is on the day it is played says when
   it grows dark and light, and so which part of the sky goes over: Orion in
   the winter of the north, the Swan in its summer. It is seen from 40 degrees
   north, or from 35 degrees south. Night begins and ends with the sun 12
   degrees under the horizon. A night of any length takes the same time to
   play, so a winter's sky turns further than a summer's.

   Low precision is enough: the sun to a tenth of a degree or so, and no
   account of the slow turning of the Earth's pole since 2000. */
const D = Math.PI / 180, turn = (d) => ((d % 360) + 360) % 360;
export const PLACES = Object.freeze({ north: 40, south: -35 });
/* A figure low on the horizon is behind the trees. */
export const LOW = 14;

/* The sun's right ascension and declination on a day, in degrees. */
export function sun(date) {
  const d = date.getTime() / 86400000 - 10957.5, g = turn(357.529 + 0.98560028 * d) * D, l = turn(280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D, e = 23.439 * D;
  return [turn(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / D), Math.asin(Math.sin(e) * Math.sin(l)) / D];
}
/* Height over the horizon, and how far the top of the sky leans from north:
   the angle between the pole and the point overhead. */
export function stands(ra, dec, lat, lst) {
  const h = (lst - ra) * D, d = dec * D, p = lat * D;
  return { high: Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h)) / D, lean: Math.atan2(Math.sin(h), Math.tan(p) * Math.cos(d) - Math.sin(d) * Math.cos(h)) };
}
export function nightOf({ date = new Date(), place = "north", figures }) {
  const lat = PLACES[place], [ra, dec] = sun(date), c = (Math.sin(-12 * D) - Math.sin(lat * D) * Math.sin(dec * D)) / (Math.cos(lat * D) * Math.cos(dec * D)), dark = Math.acos(Math.max(-1, Math.min(1, c))) / D;
  /* `k` runs from 0, nightfall, to 1, dawn. */
  const hour = (k) => dark + (360 - 2 * dark) * k, lst = (k) => turn(ra + hour(k)), at = (f, k) => stands(f.ra, f.dec, lat, lst(k));
  /* How much of the night is left to a figure that is up. */
  const left = (f, k) => { let q = k; while (q < 1 && at(f, q).high > LOW) q += 0.01; return q - k; };
  return {
    place, lat, at,
    clock(k) { const m = Math.round((12 + hour(k) / 15) * 60) % 1440, h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; },
    up: (k) => figures.filter((f) => at(f, k).high > LOW),
    /* The next to tell: one not told tonight, and of those the first to set.
       When all that are up have been told, the one told longest ago. `told`
       is a list of names, the latest last. */
    pick(k, told = []) {
      const up = this.up(k), fresh = up.filter((f) => !told.includes(f.con));
      if (fresh.length) return fresh.sort((a, b) => left(a, k) - left(b, k) || at(b, k).high - at(a, k).high)[0];
      if (up.length > 1 || (up.length && up[0].con !== told.at(-1))) return up.sort((a, b) => told.lastIndexOf(a.con) - told.lastIndexOf(b.con))[0];
      return figures.filter((f) => f.con !== told.at(-1)).sort((a, b) => at(b, k).high - at(a, k).high)[0];
    },
  };
}
