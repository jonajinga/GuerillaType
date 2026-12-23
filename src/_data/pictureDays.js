/* The coming days' pictures (assets/js/engine/daily-picture.js), for
   /data/picture-days.json: { from, dir, days }, where `from` is the first
   day, `dir` the folder their files are in, and each day a file's name
   without its shape. From the library where the build has a data host,
   and from the museum pictures this site serves itself where it has none.

   Old maps are left out, since their lettering suits a person who chose
   one, and so are the pictures that are nearly black (`q`). */
import library from "./pictureLibrary.js";
import { BACKGROUNDS } from "../assets/js/engine/backgrounds.js";
import { dayPlan, dayOf, LIBRARY_DIR } from "../assets/js/engine/daily-picture.js";
const DAYS = 90;
export default () => {
  const lib = library();
  const names = lib.on ? lib.file.pictures.filter((p) => p.g !== "maps" && !p.q).map((p) => `${p.id}-${p.v}`) : BACKGROUNDS.map((b) => `${b.id}-${b.v}`);
  /* From yesterday, for a person west of the machine that builds. */
  const from = dayOf() - 1;
  return { from, dir: lib.on ? LIBRARY_DIR : "/assets/img/backgrounds/", days: dayPlan(names, from, DAYS) };
};
