/* Starred leaderboards (release 95, board posts 3 and 7).

   A star is a pin of a board (engine/pins.js, kind "board"; the board's
   own Pin button, pin-here.js), kept in the profile like every pin, so
   it works without an account. The leaderboards page lists them first,
   as Your boards.

   Signed in, with Starred boards reset on in the inbox, the account
   service keeps a copy of the list so its hourly sweep can say when
   they reset (workers/api/src/lb/stars.ts). The copy is sent when the
   switch is turned on, and again when a star is added or taken away
   while it is on; the service forgets it when the switch goes off. */

import { pinsNow } from "../pins.js";
import { isBoard } from "./boards.js";

/* The starred boards, in the order the pins are, by their board ids. */
export function starredBoards(pins = pinsNow()) {
  const out = [];
  for (const p of pins || []) {
    if (!p || p.kind !== "board") continue;
    let id = null;
    try { id = new URL(p.url, "https://x.invalid").searchParams.get("board"); } catch {}
    if (id && isBoard(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

/* Send the list to the account service. Quiet: a star still works on
   this device whatever the service says. */
export async function syncStars() {
  try {
    if (!document.querySelector('meta[name="gt-api"]')) return false;
    /* Signed out there is no copy to keep. */
    try { if (!localStorage.getItem("tt:session.v1")) return false; } catch { return false; }
    const api = await import("../net/lb-api.js");
    await api.putStars(starredBoards().slice(0, 12));
    return true;
  } catch { return false; }
}
