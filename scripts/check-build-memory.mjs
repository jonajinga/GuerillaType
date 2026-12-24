#!/usr/bin/env node
/* check-build-memory: the build lets go of what it has written
   (lib/build-memory.js), so that it fits the host's memory. A tiny site
   is built with this repository's Eleventy: six pages from one template,
   and a data file in each form. Node only; it needs no built site.

     A. Every template is given the same shared data, not a copy.
     B. A page's text is let go once it is written, and whoever asks for
        it afterwards is given the file's.
     C. eleventy.config.js uses both. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { shareData, letPagesGo } from "../lib/build-memory.js";

let failed = 0;
const chk = (ok, what, more = "") => { if (!ok) failed++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${more ? `  ${more}` : ""}`); };
const home = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), "gt-build-memory-"));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
put("package.json", '{"type":"module"}');
put("src/_data/words.json", '{"one":{"n":1}}');
put("src/_data/deep.js", "export default { a: { b: { c: 1 } } };");
put("src/_data/six.js", "export default [1, 2, 3, 4, 5, 6];");
put("src/_includes/base.njk", "<main>{{ content | safe }}</main>");
put("src/pages.njk", '---\nlayout: base.njk\npagination: { data: six, size: 1, alias: k }\npermalink: "/p{{ k }}/index.html"\n---\n<p>Page {{ k }}</p>{{ deep | seen }}{{ words | seen }}');
put("src/alone.njk", '---\nlayout: base.njk\npermalink: "/alone/index.html"\n---\n<p>Alone</p>{{ deep | seen }}{{ words | seen }}');
try {
  /* Eleventy takes its folder from where it is first loaded. */
  process.chdir(dir);
  const { default: Eleventy } = await import("@11ty/eleventy");
  const seen = new Set(), held = [];
  let after = null;
  await letPagesGo();
  const site = new Eleventy("src", "_site", { quietMode: true, config(c) {
    c.setUseGitIgnore(false);
    shareData(c, "src/_data");
    c.addFilter("seen", (v) => { seen.add(v); return ""; });
    c.on("eleventy.after", ({ results }) => { after = results; });
  } });
  await site.write();
  const Template = (await import(pathToFileURL(path.join(home, "node_modules/@11ty/eleventy/src/Template.js")).href)).default;
  console.log("## A. The shared data");
  chk(seen.size === 2, "seven pages from two templates read one copy of each data file", `${seen.size} objects for 2 files`);
  console.log("## B. The pages");
  chk(after && after.length === 7, "seven pages are written", String(after && after.length));
  chk(Template.prototype._write.letsGo === true, "Eleventy writes its pages by lib/build-memory.js");
  for (const e of site.writer.templateMap.getMap()) for (const p of e._pages) if (p._templateContent || p.template._cacheRenderedPromise || p.template._cacheRenderedTransformsAndLayoutsPromise) held.push(p.url);
  chk(held.length === 0, "none is held once it is written", held.join(", "));
  chk((after || []).every((r) => r.content === fs.readFileSync(r.outputPath, "utf8") && /<main><p>/.test(r.content)), "and a page asked for afterwards is its file's text");
} finally { process.chdir(home); fs.rmSync(dir, { recursive: true, force: true }); }
console.log("## C. The site's own build");
const config = fs.readFileSync("eleventy.config.js", "utf8");
chk(/shareData\(eleventyConfig, "src\/_data"\)/.test(config) && /await letPagesGo\(\)/.test(config), "eleventy.config.js uses both");
console.log(failed ? `\n${failed} failed` : "\nAll passed");
process.exit(failed ? 1 : 0);
