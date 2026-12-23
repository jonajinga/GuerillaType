/* Saves the books of verse named in scripts/verse/sources.mjs in
   .cache/poems/, for scripts/import-verse.mjs and
   scripts/check-verse-source.mjs to read offline.

     node scripts/fetch-verse.mjs

   Standard Ebooks' editions come from their public repositories on
   GitHub, never from the site. Project Gutenberg's come from a mirror it
   names for reading by program, one file every two seconds. A book
   already saved is not asked for again. */
import { existsSync, mkdirSync, statSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { SE, PG, MANY } from "./verse/sources.mjs";

const DIR = ".cache/poems", MIRROR = "https://gutenberg.pglaf.org/cache/epub";
const wait = () => new Promise((r) => setTimeout(r, 2000));
for (const d of ["se", "pg"]) mkdirSync(`${DIR}/${d}`, { recursive: true });

for (const [repo] of SE) {
  const to = `${DIR}/se/${repo}`;
  if (existsSync(`${to}/src/epub/text`)) continue;
  rmSync(to, { recursive: true, force: true });
  execFileSync("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--sparse", `https://github.com/standardebooks/${repo}`, to], { stdio: "inherit" });
  execFileSync("git", ["-C", to, "sparse-checkout", "set", "src/epub/text"], { stdio: "inherit" });
  console.log(repo);
  await wait();
}
const seen = new Set();
for (const b of [...PG, ...MANY]) {
  const id = b[0], o = b[b.length - 1], txt = typeof o === "object" && o.txt, to = `${DIR}/pg/${id}.${txt ? "txt" : "html"}`;
  if (seen.has(to) || (existsSync(to) && statSync(to).size > 2000)) continue;
  seen.add(to);
  const code = execFileSync("curl", ["-sS", "-A", "book-check/1.0", "-m", "90", "-o", to, "-w", "%{http_code}", `${MIRROR}/${id}/pg${id}${txt ? ".txt" : "-images.html"}`]).toString();
  if (code !== "200") { rmSync(to, { force: true }); throw new Error(`${id}: the mirror answered ${code}`); }
  console.log(id);
  await wait();
}
