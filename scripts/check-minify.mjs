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

   Node only. Usage: node scripts/check-minify.mjs */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import * as lightningcss from "lightningcss";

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
/* Minifying again saves under 3% of a file already minified. A bundle's
   smallest files (a chunk that only passes names on) can lose a few bytes to
   renaming alone, so a saving under 32 bytes never counts. */
const slack = (a, b) => b.length < a.length * 0.97 && a.length - b.length >= 32;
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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
