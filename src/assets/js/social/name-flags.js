/* The country flag beside a codename (release flags; plans/guerrilla-
   theme.md, "Country flags"). Accounts only, since only an account has a
   codename.

   A person who wears a country flag from the Supply Depot shows it
   beside their codename, unless they turn off Show my flag beside my
   codename in the Cache (it starts on). The account service puts it
   beside every codename it names (`flagCc` beside `handle`, `fromFlagCc`
   beside `from`, `withFlagCc` beside `with`; workers/api/src/social/
   codename-flag.ts), and net/api.js hands every answer here, so
   social/rank-tag.js finds a codename's flag without each page passing
   it on. Your own codename takes this browser's own choice, at once.

   A flag says nothing about where a person lives: anyone may fly any
   flag. The drawing is the flag's own small file (lib/og/flags.js),
   loaded only where a flag is shown; its name, for a screen reader,
   comes with engine/countries.js, loaded then too. */

import { flagSrc, ownFlag } from "../og/flags.js";

const seen = new Map();
const KEYS = { handle: "flagCc", from: "fromFlagCc", with: "withFlagCc" };
const CC = /^[a-z]{2}$/;

/* Remember the flags an answer carries. An answer that names a person
   without one says they show none (any more). */
export function noteFlags(data, depth = 0) {
  if (!data || typeof data !== "object" || depth > 12) return;
  if (Array.isArray(data)) { for (const x of data) noteFlags(x, depth + 1); return; }
  for (const key in KEYS) {
    const h = data[key];
    if (typeof h !== "string" || !h) continue;
    const cc = data[KEYS[key]];
    if (typeof cc === "string" && CC.test(cc)) seen.set(h, cc); else seen.delete(h);
  }
  for (const k in data) if (data[k] && typeof data[k] === "object") noteFlags(data[k], depth + 1);
}

/* The flag your own codename shows (lib/og/flags.js): the country flag
   the open profile wears and holds, while the switch is on; else "". */
export { ownFlag };

export const flagOfHandle = (handle) => seen.get(String(handle || "")) || "";

/* The small flag: an image, its name filled in once the list of names
   has loaded. */
export function flagNode(cc) {
  const src = flagSrc(cc);
  if (!src) return null;
  const img = document.createElement("img");
  img.className = "name-flag";
  img.src = src;
  img.width = 16;
  img.height = 12;
  img.alt = "";
  img.decoding = "async";
  img.dataset.flag = cc;
  import("../engine/countries.js").then((m) => { const t = m.flagOfText(cc); if (t) img.alt = t.replace(/^the f/, "F"); }).catch(() => {});
  return img;
}
