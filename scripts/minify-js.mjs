/* Post-build: minify every script under _site/assets/js, file by file.

   The site ships plain ES modules with no bundler, and they carry long
   comments, which is right for the source and wrong for a phone: on
   1 November 2026 the 151 modules came to 564 KB compressed, and the
   practice page's own script took 1.8 seconds to arrive over a slow
   connection while seventy others shared the line. Minified, they are
   284 KB (plans/app.md, section 5, fix 4).

   Each file is minified on its own, never bundled: every module stays
   a module of its own, at the same address, importing the others by
   the same specifiers (with the build's ?v=, written by
   version-js-imports.mjs before this runs), so no module is loaded
   twice and no shared state is split. Licence comments are kept.

   The target is es2022 because practice-boot.js awaits at the top level
   (release 264), which esbuild refuses for any earlier target; for five
   weeks that one file failed here and shipped unminified (December 5,
   2026). The build now fails on it (scripts/check-minify.mjs).

   Left alone: /assets/js/og/, which is lib/og copied for the replay
   page and the browser-drawn card, and must stay byte-identical to it
   (check-share-local-png); and anything esbuild cannot parse, which is
   reported and fails the build rather than shipping half-minified.

   Run inside the build, from Eleventy's eleventy.after hook in
   eleventy.config.js, after the imports are versioned: Cloudflare Pages
   runs Eleventy directly, so a package.json step never runs there. */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..", "_site", "assets", "js");
const SKIP = [/^og\//];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".js")) yield p;
  }
}

let files = 0, before = 0, after = 0;
const failed = [];
for await (const file of walk(ROOT)) {
  const rel = relative(ROOT, file).split("\\").join("/");
  if (SKIP.some((re) => re.test(rel))) continue;
  const src = await readFile(file, "utf8");
  try {
    const { code } = await esbuild.transform(src, { minify: true, format: "esm", target: "es2022", legalComments: "inline", charset: "utf8" });
    await writeFile(file, code);
    files++; before += src.length; after += code.length;
  } catch (e) {
    failed.push(`${rel}: ${String(e.message || e).split("\n")[0]}`);
  }
}
if (failed.length) {
  console.error(`[minify-js] could not minify ${failed.length} file(s):\n  ${failed.join("\n  ")}`);
  process.exit(1);
}
console.log(`[minify-js] ${files} files, ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
