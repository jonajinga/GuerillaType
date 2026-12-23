#!/usr/bin/env node
/* check-group-cost: what a lesson costs the account service
   (plans/groups.md, "Cost"). Thirty pupils type twenty-five runs each in
   forty minutes; their browsers send on social/send-soon.js's times, and
   the test counts the rows the database says were written. A pupil may
   cost a dozen requests and a dozen rows at most, and a page only looked
   at writes nothing. The test is the account service's
   (workers/api/test/group-cost.test.ts); this runs it, and holds the
   three places that send to the one schedule.

   Usage: node scripts/check-group-cost.mjs   (needs no build) */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = (p) => readFileSync(new URL(`../src/assets/js/${p}`, import.meta.url), "utf8");
let fails = 0;
const chk = (ok, what) => { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) fails++; };

for (const f of ["social/week-send.js", "social/place-send.js"]) {
  const js = src(f);
  chk(/from "\.\/send-soon\.js"/.test(js) && !/setTimeout|pagehide|visibilitychange/.test(js), `${f} sends on send-soon's times and keeps none of its own`);
}
chk(/export const GAP_MS = 5 \* 60_000;/.test(src("social/send-soon.js")), "send-soon waits five minutes between two summaries");

const api = fileURLToPath(new URL("../workers/api/", import.meta.url));
const r = spawnSync("npx", ["vitest", "run", "test/group-cost.test.ts"], { cwd: api, stdio: "inherit", shell: process.platform === "win32" });
chk(r.status === 0, "a lesson of thirty stays under its ceilings");
process.exit(fails ? 1 : 0);
