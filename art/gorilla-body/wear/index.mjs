/* Every family of garments. Import this before asking body(), side(), or
   whole() for one of them. */
import { IDS as camp } from "./camp.mjs";
import { IDS as winter } from "./winter.mjs";
import { IDS as rain } from "./rain.mjs";
import { IDS as evening } from "./evening.mjs";
import { WEAR_SIDE } from "./shared.mjs";

export const FAMILIES = Object.freeze({ camp, winter, rain, evening });
/* The order garments are drawn over each other, lowest first, from each one's
   z. side() draws in it; the front draws in the order the caller lists. */
export const LAYER = Object.freeze(Object.values(FAMILIES).flat().sort((a, b) => (WEAR_SIDE[a]?.z ?? 0) - (WEAR_SIDE[b]?.z ?? 0)));
