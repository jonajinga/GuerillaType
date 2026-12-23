/* check-worker-size: the account service stays well inside the size the
   free plan takes. A Worker may be 3,072 KiB once compressed; past that a
   deploy is refused, and by then the site is already waiting on it. This
   fails at 2,800, while there is still room to move something out.

   Needs no browser and no site. It bundles workers/api as a deploy would
   and sends nothing (wrangler's --dry-run), so it needs npm ci there.

   A. The bundle, compressed, is under the ceiling.
   B. The largest pieces are named when it is not.

   Usage: npm run worker-size */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const API = join(dirname(fileURLToPath(import.meta.url)), "../workers/api");
const CEILING = 2800, LIMIT = 3072; // KiB, compressed
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

const out = mkdtempSync(join(tmpdir(), "worker-size-"));
try {
  const said = execFileSync("npx", ["--no-install", "wrangler", "deploy", "--dry-run", "--outdir", out, "--metafile", join(out, "meta.json")], {
    cwd: API, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 110000,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" },
  });
  const size = said.match(/gzip:\s*([\d.]+)\s*KiB/);
  chk(!!size, "wrangler says how large the bundle is", said.slice(-400));
  if (size) {
    const kib = Number(size[1]);
    let big = "";
    try {
      const outs = Object.values(JSON.parse(readFileSync(join(out, "meta.json"), "utf8")).outputs);
      const parts = outs.flatMap((o) => Object.entries(o.inputs || {})).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput);
      big = parts.slice(0, 6).map(([f, v]) => `${Math.round(v.bytesInOutput / 1024)} KiB before compression  ${f}`).join("\n      ");
    } catch { big = "(the list of its pieces could not be read)"; }
    chk(kib <= CEILING, `the account service is ${Math.round(kib)} KiB compressed, under ${CEILING} (a deploy is refused at ${LIMIT})`, big);
  }
} catch (e) {
  chk(false, "the account service bundles", String(e.stderr || e.message).slice(-600));
} finally {
  rmSync(out, { recursive: true, force: true });
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
