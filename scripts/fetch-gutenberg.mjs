/* Saves the web pages of the books named in scripts/lib/gutenberg-books.json
   in .cache/gutenberg/, for scripts/import-gutenberg.mjs to read offline.

     node scripts/fetch-gutenberg.mjs

   They come from a mirror that Project Gutenberg names for reading by
   program, one page every two seconds. A page already saved is not asked
   for again. */
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";

const DIR = ".cache/gutenberg", MIRROR = "https://gutenberg.pglaf.org/cache/epub";
mkdirSync(DIR, { recursive: true });
for (const { id } of JSON.parse(readFileSync("scripts/lib/gutenberg-books.json", "utf8"))) {
  const to = `${DIR}/${id}.html`;
  if (existsSync(to) && statSync(to).size > 2000) continue;
  const code = execFileSync("curl", ["-sS", "-A", "book-check/1.0", "-m", "90", "-o", to, "-w", "%{http_code}", `${MIRROR}/${id}/pg${id}-images.html`]).toString();
  if (code !== "200") { rmSync(to, { force: true }); throw new Error(`${id}: the mirror answered ${code}`); }
  console.log(id);
  await new Promise((r) => setTimeout(r, 2000));
}
