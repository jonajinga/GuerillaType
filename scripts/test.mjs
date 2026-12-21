/* npm test: the node-only gates a first change most often needs
   (plans/open-source.md, angle 3), one after another, with a summary.
   Each reads the repository; voice, anchors, changelog and public-clean
   also read the built site in _site when there is one, so build first
   for the whole check. The gates that open a browser are not here:
   npm run release-check -- --changed runs those (CONTRIBUTING.md,
   "Checks"). */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const GATES = ["licenses", "lockfile", "rules", "accounts-api", "public-clean", "voice", "changelog", "anchors"];
if (!existsSync("_site")) console.log("test: no _site yet, so the gates read the repository only. Build first (GT_SMALL=1 npm run build) to check the built pages too.\n");
const failed = [];
for (const g of GATES) {
  console.log(`\n── npm run ${g}`);
  const r = spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "-s", g], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) failed.push(g);
}
console.log(`\n${GATES.length - failed.length} of ${GATES.length} gates passed${failed.length ? `; failed: ${failed.join(", ")}. Each gate's last lines say why and what to do.` : "."}`);
process.exit(failed.length ? 1 : 0);
