/* check-lockfile: every package the build installs comes from the
   public npm registry, with its hash (plans/open-source.md, angle 10,
   "A poisoned dependency").

   Node only. For both lockfiles, every package that is not a link to a
   folder of this repository:
     A. is resolved from https://registry.npmjs.org/, never from a Git
        address, a tarball elsewhere or a file on someone's disk;
     B. carries a sha512 integrity hash, so npm ci refuses a file that
        differs from the one the lockfile was made with;
     C. is named in the lockfile the same as in its address, so a
        package cannot hide under another's name.
   A pull request that changes a lockfile is still read line by line;
   this gate catches only what a reader could miss.

   Usage: npm run lockfile */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY = "https://registry.npmjs.org/";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

for (const lock of ["package-lock.json", "workers/api/package-lock.json"]) {
  const j = JSON.parse(readFileSync(join(ROOT, lock), "utf8"));
  const elsewhere = [], unhashed = [], misnamed = [];
  let n = 0;
  for (const [path, pkg] of Object.entries(j.packages || {})) {
    if (!path || pkg.link) continue;
    n++;
    const name = pkg.name || path.slice(path.lastIndexOf("node_modules/") + "node_modules/".length);
    const resolved = String(pkg.resolved || "");
    if (!resolved.startsWith(REGISTRY)) { elsewhere.push(`${path} (${resolved || "no address"})`); continue; }
    if (!/^sha512-[A-Za-z0-9+/=]{80,}$/.test(String(pkg.integrity || ""))) unhashed.push(path);
    if (!resolved.startsWith(`${REGISTRY}${name}/-/`)) misnamed.push(`${path} (${resolved})`);
  }
  chk(n > 0 && elsewhere.length === 0, `${lock}: every package comes from the public registry (${n} packages)`, elsewhere.slice(0, 6).join(", "));
  chk(unhashed.length === 0, `${lock}: every package carries a sha512 hash`, unhashed.slice(0, 6).join(", "));
  chk(misnamed.length === 0, `${lock}: every package's address names the package itself`, misnamed.slice(0, 6).join(", "));
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("A package from anywhere but the public registry is refused. Install it from the registry with npm, or say in the pull request why it cannot be.");
process.exit(fail ? 1 : 0);
