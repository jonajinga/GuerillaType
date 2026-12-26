/* Every family of garments. Import this before asking body(), side(), or
   whole() for one of them. A family is a file of this folder that exports
   FAMILY = { id, name, garments: [ids] }; one listed here whose file is not
   written yet is skipped. */
import { WEAR3, WEAR_SIDE } from "./shared.mjs";

const NAMES = ["camp", "field", "winter", "rain", "workshop", "sport", "parade", "evening", "desk"];
const load = async (name) => {
  try { return (await import(`./${name}.mjs`)).FAMILY; }
  catch (e) {
    /* Not written yet: say nothing. Anything else wrong with it is said, and the rest still load. */
    if (!(e && e.code === "ERR_MODULE_NOT_FOUND" && String(e.message).includes(`/${name}.mjs`))) console.warn(`wear/${name}.mjs did not load:`, e);
    return null;
  }
};
const loaded = (await Promise.all(NAMES.map(load))).filter(Boolean);

export const FAMILIES = Object.freeze(Object.fromEntries(loaded.map((f) => [f.id, f])));
/* The order garments are drawn over each other, lowest first, from the z of
   each one's side drawing. The front reads the same z from its own entry. */
const ids = loaded.flatMap((f) => f.garments), z = (id) => WEAR_SIDE[id]?.z ?? WEAR3[id]?.z ?? 0;
for (const id of ids) if (WEAR3[id] && WEAR_SIDE[id]) WEAR3[id].z = WEAR_SIDE[id].z;
export const LAYER = Object.freeze([...ids].sort((a, b) => z(a) - z(b)));
