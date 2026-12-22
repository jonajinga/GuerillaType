/* The balance gate: each game's rules, played by a scripted typist
   (plans/games.md, section 10).

   A game's difficulty is a handful of constants, and a small change to
   one can make the game unwinnable at one speed while it still feels
   right at another. So each game that has a pace has a file in
   scripts/lib/balance/ that plays its rules, with no page and no
   browser, at 0.85, 1 and 1.15 of the pace, and says which figures must
   hold. The bands are written there, beside the player.

   What it cannot tell: whether a round is fun, or how a person's
   attention truly wanders. The typist's guess at that is named in
   scripts/lib/balance/typist.mjs.

   Node only. BALANCE_ONLY=boss plays one game. */
import { readdirSync } from "node:fs";

const dir = new URL("./lib/balance/", import.meta.url);
const only = (process.env.BALANCE_ONLY || "").split(",").filter(Boolean);
let failed = 0, passed = 0;
const chk = (ok, what, seen = "") => {
  if (ok) passed++;
  else { failed++; console.log(`  FAIL  ${what}${seen ? `: ${seen}` : ""}`); }
};
for (const f of readdirSync(dir).filter((x) => x.endsWith(".mjs") && x !== "typist.mjs").sort()) {
  const game = f.replace(".mjs", "");
  if (only.length && !only.includes(game)) continue;
  console.log(game);
  const m = await import(new URL(f, dir));
  m.check(chk, (line) => console.log("  " + line));
}
console.log(failed ? `balance: ${failed} of ${passed + failed} checks failed` : `balance: all ${passed} checks pass`);
process.exit(failed ? 1 : 0);
