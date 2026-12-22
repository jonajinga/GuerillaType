/* Whether friends can play together yet: PLAY_ON in workers/api/
   wrangler.jsonc, the service's own switch and the only one. The build
   reads it (src/_data/site.js, site.playRooms): while it is off there is no
   Play together page, no guide article about it and no word of it on Games,
   Camps, Stats or the privacy page, so nothing leads to a room the service
   would refuse.
   GT_PLAY_ROOMS=1 builds them as if it were on, for the gates.
   The service's tests load this through the guide's index, in the Workers
   runtime, which has no such file to read; there the rooms are closed. */
import { readFileSync } from "node:fs";

function switchedOn() {
  if (globalThis.navigator?.userAgent === "Cloudflare-Workers") return false;
  const src = readFileSync(new URL("../../workers/api/wrangler.jsonc", import.meta.url), "utf8");
  const on = src.match(/^\s*"PLAY_ON":\s*"([01])"/m);
  if (!on) throw new Error("wrangler.jsonc has no PLAY_ON");
  return on[1] === "1";
}
export const ROOMS_ON = process.env.GT_PLAY_ROOMS === "1" || switchedOn();
