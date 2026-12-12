/* A copy of the account service's wrangler.jsonc for a gate's local
   Worker, with one rate limit raised.

   A gate signs in as one account and does in four minutes what a person
   does in an hour, so it passes the service's 60 social requests a minute
   (SOCIAL_LIMIT, src/social/common.ts) and is refused with a 429. The page
   then shows what it shows when a request fails, and a check that reads
   the page fails at whichever step the minute ran out on: the inbox gate's
   failures of December 12, 2026 were twelve such refusals. The limit
   itself is tested in workers/api/test; here it only gets in the way, so
   the gate's Worker runs with it out of reach. Nothing else in the
   configuration changes, and the real file is never written.

   The copy sits beside wrangler.jsonc, because the paths in it are read
   from where it is. Call the returned remove() when the Worker stops. */
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function gateWorkerConfig(root, { name = "SOCIAL_LIMIT", limit = 100000 } = {}) {
  const dir = join(root, "workers", "api");
  const src = readFileSync(join(dir, "wrangler.jsonc"), "utf8");
  const line = new RegExp(`(\\{\\s*"name":\\s*"${name}"[^}]*"simple":\\s*\\{\\s*"limit":\\s*)\\d+`);
  if (!line.test(src)) throw new Error(`wrangler.jsonc has no rate limit named ${name}`);
  const path = join(dir, `wrangler.gate-${process.pid}.jsonc`);
  writeFileSync(path, src.replace(line, `$1${limit}`));
  return { path, remove: () => { try { rmSync(path, { force: true }); } catch {} } };
}
