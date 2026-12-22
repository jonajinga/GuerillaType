/* Every id the catalogs sell or award, as the Shop's portraits name them
   (plans/shop-items.md, section 8, check B): a Shop item by its own id
   (gear, flags, looks, the picture's parts, typing's, keyboards), and a
   thing of the quarters as "q:<id>", the key its purchase is kept under
   (engine/quarters.js). What is free and never on a shelf (the first kind
   of quarters, the plain frame) has no portrait to draw. */
import { ITEMS } from "../../src/assets/js/engine/depot.js";
import { THINGS, KINDS, STYLES, FRAMES, PET_ANIMALS, PREFIX } from "../../src/assets/js/engine/quarters.js";

/* A country's flag is drawn by rule and has no drawing of its own to list.
   A pet is a character: it stays the theme's ink and paper, drawn by the
   pets' own code, and has no portrait in fixed colors. */
export const byRule = (id) => /^flag-cc-[a-z]{2}$/.test(id) || /^q:animal-/.test(id);
export function catalogIds() {
  const paid = (x) => x.grade !== "free";
  return [
    ...ITEMS.map((it) => it.id),
    ...THINGS.map((t) => PREFIX + t.id),
    ...KINDS.filter(paid).map((k) => `${PREFIX}kind-${k.id}`),
    ...STYLES.filter(paid).map((s) => PREFIX + s.id),
    ...FRAMES.filter(paid).map((f) => PREFIX + f.id),
    ...PET_ANIMALS.map((a) => `${PREFIX}animal-${a.id}`),
  ].filter((id, i, all) => all.indexOf(id) === i);
}
