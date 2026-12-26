#!/usr/bin/env node
/* Every script and stylesheet minifies (December 5, 2026).

   For weeks practice-boot.js (a top-level await esbuild refused at the
   old target) and two page stylesheets (a stray closing brace) failed to
   minify and shipped as they were, behind a warning in the build log.
   The build now fails on such a file; this gate says which one, without
   a build, and, when _site exists, that what shipped is minified.

     A. Every script under src/assets/js (but og/, copied as it is)
        transforms with the options scripts/minify-js.mjs uses.
     B. Every stylesheet under src/assets/css transforms with
        lightningcss, minified.
     C. With a build: every shipped script and stylesheet is already
        minified, so minifying it again saves almost nothing (an unminified file
        loses a tenth or more).
     D. The pages' minifier (scripts/lib/html-min-cache.mjs): its worker
        threads answer every page as the plugin itself does, and a page
        whose worker dies is still minified.
     E. The ids of a drawing (lib/drawing-ids.js): each copy its own, the
        same however many pages were drawn before, no two pages alike;
        and, with a build, no mark left where an id belongs.

   Node only. Usage: node scripts/check-minify.mjs */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import * as lightningcss from "lightningcss";
import pluginTinyHtml from "@sardine/eleventy-plugin-tinyhtml";
import { transformOf, minifierPool } from "./lib/html-min-cache.mjs";
import { mark, drawingIds } from "../lib/drawing-ids.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

function files(dir, ext) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...files(p, ext));
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out;
}
const rel = (root, p) => relative(root, p).split("\\").join("/");
const JS_OPTS = { minify: true, format: "esm", target: "es2022", legalComments: "inline", charset: "utf8" };
const minJs = (s) => esbuild.transformSync(s, JS_OPTS).code;
const minCss = (name, s) => lightningcss.transform({ filename: name, code: Buffer.from(s), minify: true, sourceMap: false }).code.toString("utf8");
/* Minifying again saves under 3% of a file already minified. */
const slack = (a, b) => b.length < a.length * 0.97;
const why = (e) => String(e.message || e).split("\n").slice(0, 2).join(" ");

console.log("A. scripts");
const jsRoot = join(ROOT, "src/assets/js");
const bad = [];
let n = 0;
for (const f of files(jsRoot, ".js")) {
  const r = rel(jsRoot, f);
  if (/^og\//.test(r)) continue;
  n++;
  try { minJs(readFileSync(f, "utf8")); } catch (e) { bad.push(`${r}: ${why(e)}`); }
}
chk(n > 100, "the scripts are found", `${n}`);
chk(bad.length === 0, "every script minifies", bad.join(" | "));

console.log("B. stylesheets");
const cssRoot = join(ROOT, "src/assets/css");
const badCss = [];
let c = 0;
for (const f of files(cssRoot, ".css")) {
  c++;
  try { minCss(f, readFileSync(f, "utf8")); } catch (e) { badCss.push(`${rel(cssRoot, f)}: ${why(e)}`); }
}
chk(c > 20, "the stylesheets are found", `${c}`);
chk(badCss.length === 0, "every stylesheet minifies", badCss.join(" | "));

console.log("C. the build");
const site = join(ROOT, "_site/assets");
if (!existsSync(join(site, "js"))) {
  console.log("  (no _site: build first to check what shipped)");
} else {
  const loose = [];
  let shipped = 0;
  for (const f of files(join(site, "js"), ".js")) {
    const r = rel(join(site, "js"), f);
    if (/^og\//.test(r)) continue;
    shipped++;
    const s = readFileSync(f, "utf8");
    try { if (slack(s, minJs(s))) loose.push(r); } catch (e) { loose.push(`${r} (${why(e)})`); }
  }
  chk(shipped > 100, "the shipped scripts are found", `${shipped}`);
  chk(loose.length === 0, "every shipped script is minified", loose.slice(0, 8).join(", "));
  const looseCss = [];
  let sc = 0;
  /* css/themes/ is written as generated, one small rule set each. */
  for (const f of files(join(site, "css"), ".css")) {
    if (/\/css\/themes\//.test(f.split("\\").join("/"))) continue;
    sc++;
    const s = readFileSync(f, "utf8");
    try { if (slack(s, minCss(f, s))) looseCss.push(rel(join(site, "css"), f)); } catch (e) { looseCss.push(`${rel(join(site, "css"), f)} (${why(e)})`); }
  }
  chk(sc > 5, "the shipped stylesheets are found", `${sc}`);
  chk(looseCss.length === 0, "every shipped stylesheet is minified", looseCss.slice(0, 8).join(", "));
}

console.log("D. the pages' minifier");
{
  const plain = transformOf(pluginTinyHtml);
  const pages = Array.from({ length: 24 }, (_, i) => `<!doctype html><html><head><title>Page ${i}</title></head><body class="b a">\n  <p data-n="${i}">One   two</p><!-- gone -->\n  <input disabled="disabled">${"<p>Text </p>\n".repeat(i * 20)}</body></html>`);
  const want = pages.map((p) => plain(p, "x.html"));
  const pool = minifierPool(plain, 2);
  const got = await Promise.all(pages.map((p) => pool.run(p, "x.html")));
  pool.close();
  chk(want[3].length < pages[3].length && got.every((g, i) => g === want[i]), "the workers answer every page as the plugin does", `${pages.length} pages`);
  const dying = new URL(`data:text/javascript,${encodeURIComponent('import { parentPort } from "node:worker_threads"; parentPort.on("message", () => process.exit(1));')}`);
  const poor = minifierPool(plain, 2, dying);
  const saved = await Promise.all(pages.slice(0, 6).map((p) => poor.run(p, "x.html")));
  poor.close();
  chk(saved.every((g, i) => g === want[i]), "a page whose worker dies is still minified");
}

console.log("E. the drawings' ids");
{
  const page = (from) => `<i id="a-${mark("lb", from)}"></i><i href="#a-${mark("lb", from)}"></i><i id="a-${mark("lb", from + 1)}"></i><i id="b-${mark("pg", from)}"></i>`;
  const one = drawingIds(page(1), "_site/a/index.html"), ids = [...one.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  chk(new Set(ids).size === 3 && one.includes(`href="#${ids[0]}"`), "each copy has its own, and what names it follows", ids.join(" "));
  chk(drawingIds(page(4000), "_site/a/index.html") === one, "a page's ids do not hang on the pages drawn before it");
  chk(drawingIds(page(1), "_site/b/index.html") !== one, "another page's ids are others");
  const pagesDir = join(ROOT, "_site");
  if (existsSync(pagesDir)) {
    /* One reading of every page answers two questions. A value a template
       printed that is not text shows as "[object Object]"; the welcome's
       story door did (December 26, 2026). */
    const left = [], scraps = [];
    for (const f of [".html", ".json", ".md"].flatMap((x) => files(pagesDir, x))) {
      const s = readFileSync(f, "utf8");
      if (/-(?:pg|lb|h)-n\d+n-/.test(s)) left.push(f);
      if (f.endsWith(".html") && s.includes("[object Object]")) scraps.push(rel(pagesDir, f));
    }
    chk(left.length === 0, "no mark is left in the build", left.slice(0, 5).map((f) => rel(pagesDir, f)).join(", "));
    chk(scraps.length === 0, "no page prints a value that is not text", scraps.slice(0, 5).join(", "));
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
