/* The cover pictures, for their credits on /license/ (lib/covers.js;
   scripts/lib/covers.json has the record of each). Counts are computed
   from the record, never written by hand.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { loadCovers } from "../../lib/covers.js";

const rec = loadCovers();
const all = Object.entries(rec.images).map(([key, r]) => ({ key, ...r }));
const byWork = (a, b) => a.work.localeCompare(b.work);
const se = all.filter((r) => r.source === "Standard Ebooks").sort(byWork);
const art = (artist) => all.filter((r) => r.source !== "Standard Ebooks" && r.picture.artist === artist)
  .sort((a, b) => a.picture.title.localeCompare(b.picture.title));
const rackham = art("Arthur Rackham");
const winter = art("Milo Winter");

export default {
  count: all.length,
  standardEbooks: se,
  rackham,
  winter,
  /* How many parables have a picture, of how many. */
  parablesWithPicture: Object.keys(rec.parables).length,
};
