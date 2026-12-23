#!/usr/bin/env node
/* check-class-rush: a whole class joins at once (plans/classes.md, C1).
   Forty pupils find and join within ten seconds from one address, ten of
   them after a mistyped code; all forty are in, under forty names, and
   the forty-first is told the class is full. The test is the account
   service's (workers/api/test/class-rush.test.ts), against a stand-in
   limiter with the real numbers; this runs it.

   Usage: node scripts/check-class-rush.mjs   (needs no build) */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const api = fileURLToPath(new URL("../workers/api/", import.meta.url));
const r = spawnSync("npx", ["vitest", "run", "test/class-rush.test.ts"], { cwd: api, stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status === 0 ? 0 : 1);
