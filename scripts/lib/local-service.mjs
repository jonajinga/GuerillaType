/* The account service on this machine, for a gate: a local database and
   local rooms in a temporary folder, reached by nobody else, gone when the
   gate ends. Never the real one: a build that points anywhere but this
   machine is refused. As scripts/check-live.mjs runs its own. */
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { gateWorkerConfig } from "./gate-worker-config.mjs";

export function apiOf(root) {
  const tag = (readFileSync(join(root, "_site", "settings", "index.html"), "utf8").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=["']?([^"'\s>]+)/i);
  return m ? m[1].replace(/\/$/, "") : null;
}
export async function localService(root, base, vars = []) {
  const api = apiOf(root), url = new URL(api);
  if (url.hostname !== "localhost" || url.protocol !== "http:") throw new Error(`this build points at ${api}, not at this machine`);
  const cwd = join(root, "workers", "api"), wrangler = join(cwd, "node_modules", "wrangler", "bin", "wrangler.js");
  const state = mkdtempSync(join(tmpdir(), "gt-service-")), env = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, config = gateWorkerConfig(root);
  await promisify(execFile)(process.execPath, [wrangler, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", state], { cwd, env, maxBuffer: 2 ** 28 });
  let log = "";
  const p = spawn(process.execPath, [wrangler, "dev", "--config", config.path, "--port", url.port, "--persist-to", state, "--local-upstream", url.host, "--upstream-protocol", "http",
    ...[`APP_ORIGIN:${base}`, "STATE_SECRET:local-gate-state-secret-0123456789", "DEV_LINKS:1", ...vars].flatMap((v) => ["--var", v]), "--show-interactive-dev-session=false"], { cwd, env });
  for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { log += d; });
  const stop = () => { try { p.kill("SIGTERM"); } catch { /* gone */ } config.remove(); try { rmSync(state, { recursive: true, force: true }); } catch { /* gone */ } };
  process.on("exit", stop);
  /* Cut short, it still takes the service with it. */
  for (const sig of ["SIGTERM", "SIGINT", "SIGHUP"]) process.once(sig, () => { stop(); process.exit(1); });
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(`${api}/health`)).ok) return { api, stop, state, log: () => log }; } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  stop();
  throw new Error("the local service did not come up: " + log.slice(-800));
}
/* An account, by the sign-in link the local service hands back. */
export async function signIn(page, base, api, email) {
  await page.goto(`${base}/you/account/`, { waitUntil: "load" });
  const { devLink } = await page.evaluate(async ([a, e]) => (await fetch(`${a}/auth/email`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, redirect: "/you/account/" }) })).json(), [api, email]);
  await page.goto(devLink, { waitUntil: "load" });
  await Promise.all([page.waitForURL((u) => u.origin === new URL(base).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
  await page.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return page.evaluate(async (a) => (await (await fetch(`${a}/auth/me`, { credentials: "include" })).json()).user, api);
}
