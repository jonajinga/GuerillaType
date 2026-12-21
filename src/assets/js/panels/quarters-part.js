/* The room's shelves and rows, loaded only while the room is shown
   (src/_data/site.js, quarters.shown; put away on December 20, 2026).

   panels/depot-quarters.js imports panels/depot.js, so depot.js, the
   items panel and Trades cannot import it themselves (a top-level await
   in a cycle would never finish). Their page scripts call loadRoom()
   first, and the panels read `room.mod`: the module, or null while the
   room is put away, when its code is never fetched. */
import { quartersShown } from "../util/quarters-switch.js";

export const room = { mod: null };
export async function loadRoom() {
  if (!quartersShown()) return null;
  if (!room.mod) room.mod = await import("./depot-quarters.js");
  return room.mod;
}
