/* The figures of Star by Star as a page has them: a story and a picture in one
   small file for each (figures/), fetched when it is wanted and kept. Once it
   has come, the browser holds it for use offline, like any script of the site.

   A file that does not come is asked for again the next time, under a new
   address, since a browser remembers a module that failed. */
import { FILES } from "./constellations-index.js";

const held = new Map(), asked = new Map(), failed = new Map();
export const storyOf = (con) => (held.has(con) ? held.get(con).story : null);
export const pictureOf = (con) => (held.has(con) ? held.get(con).draw : null);
/* Whether it came. */
export function fetchFigure(con) {
  if (held.has(con)) return Promise.resolve(true);
  if (!FILES[con]) return Promise.resolve(false);
  if (!asked.has(con)) {
    const n = failed.get(con) || 0;
    asked.set(con, (n ? import(`./figures/${con.toLowerCase()}.js?again=${n}`) : FILES[con]())
      .then((m) => { held.set(con, m); return true; }, () => { failed.set(con, n + 1); return false; })
      .finally(() => asked.delete(con)));
  }
  return asked.get(con);
}
