#!/usr/bin/env node
/* The stylesheet split (plans/app.md, building step 8; 1 November 2026).

   global.css holds every partial but the page partials; each kind of
   page links one more stylesheet, /assets/css/page-<name>.css, with the
   partials it uses and, after them, a copy of the partials that follow
   them in CSS_ORDER (eleventy.config.js, PAGE_BUNDLES). This holds the
   build to the promises that make the split safe:

     A. look.css is gone: its rules live in the partials they restyle.
     B. global.css holds no page partial, and every page partial is in
        the "all" bundle.
     C. Every bundle keeps CSS_ORDER's order, and carries every
        non-page partial that comes after its first partial, so the
        later rule in CSS_ORDER is still the later rule the browser
        reads (the cascade is unchanged). The partials of PAGE_TAIL are
        in every bundle and not in global.css; a page with no bundle
        (the offline page) uses none of their classes.
     D. Every built page links global.css and at most one bundle, after
        it, and the bundle it links exists. A page that matches no rule
        gets the "all" bundle.
     E. The pages that matter most get small bundles: the home page and
        the practice page link page-practice.css, an item page
        page-item.css, and neither is the "all" bundle.
     F. The service worker keeps the bundles of the pages it keeps
        offline.

   Usage: npm run build (any build), then node scripts/check-css-split.mjs */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

const cfgSrc = readFileSync(join(ROOT, "eleventy.config.js"), "utf8");
const ORDER = [...cfgSrc.split("const CSS_ORDER = [")[1].split("];")[0].matchAll(/^\s*"([\w/.-]+\.css)",/gm)].map((m) => m[1]);
const BUNDLES = {};
for (const m of cfgSrc.split("const PAGE_BUNDLES = {")[1].split("};")[0].matchAll(/(\w+):\s*\[([^\]]*)\]/g)) {
  BUNDLES[m[1]] = [...m[2].matchAll(/"([\w/.-]+\.css)"/g)].map((x) => x[1]);
}
const PAGE = new Set(ORDER.filter((f) => f.startsWith("pages/")));
BUNDLES.all = [...PAGE];
const TAIL = [...cfgSrc.split("const PAGE_TAIL = new Set([")[1].split("]")[0].matchAll(/"([\w/.-]+\.css)"/g)].map((m) => m[1]);

console.log("\nA. look.css is folded in");
chk(!existsSync(join(ROOT, "src/assets/css/partials/look.css")), "the file is gone");
chk(!ORDER.includes("look.css"), "and CSS_ORDER does not name it");

console.log("\nB. global.css and the page partials");
const global = existsSync(join(SITE, "assets/css/global.css")) ? readFileSync(join(SITE, "assets/css/global.css"), "utf8") : "";
chk(global.length > 1000, "global.css is built", `${global.length} bytes`);
/* The minified file keeps no comments, so the check reads class names:
   a class that only a page partial styles (no other partial names it)
   must not appear in global.css. */
const classesOf = (f) => new Set([...readFileSync(join(ROOT, "src/assets/css/partials", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]));
const coreClasses = new Set(ORDER.filter((f) => !PAGE.has(f) && !TAIL.includes(f)).flatMap((f) => [...classesOf(f)]));
const leaked = [...PAGE].filter((f) => [...classesOf(f)].some((c) => !coreClasses.has(c) && new RegExp(`\\.${c}(?![\\w-])`).test(global)));
chk(leaked.length === 0, "no page partial's rules are in global.css", leaked.join(", "));
chk(Object.keys(BUNDLES).length >= 10 && BUNDLES.all.length === PAGE.size, `${Object.keys(BUNDLES).length} bundles; "all" holds every page partial (${PAGE.size})`);

console.log("\nC. each bundle keeps the cascade");
for (const [name, own] of Object.entries(BUNDLES)) {
  const missing = own.filter((f) => !ORDER.includes(f));
  const first = ORDER.findIndex((f) => own.includes(f));
  const expected = ORDER.filter((f, i) => i >= first && (own.includes(f) || !PAGE.has(f)));
  const file = join(SITE, "assets/css", `page-${name}.css`);
  chk(missing.length === 0 && existsSync(file) && statSync(file).size > 0, `page-${name}.css is built from partials CSS_ORDER names`, missing.join(", "));
  const tail = expected.filter((f) => !PAGE.has(f));
  chk(tail.every((f) => ORDER.indexOf(f) > first), `page-${name}.css repeats the ${tail.length} later non-page partials after its own`, tail.join(", "));
}
/* PAGE_TAIL: classes only its partials style. */
const tailOnly = new Set(TAIL.flatMap((f) => [...classesOf(f)]).filter((c) => !coreClasses.has(c) && ![...PAGE].some((f) => classesOf(f).has(c))));
const named = (css, c) => new RegExp(`\\.${c}(?![\\w-])`).test(css);
chk(TAIL.length > 0 && tailOnly.size > 20 && [...tailOnly].every((c) => !named(global, c)), `global.css holds none of ${TAIL.join(" and ")}`, [...tailOnly].filter((c) => named(global, c)).join(", "));
{
  const short = Object.keys(BUNDLES).filter((n) => { const f = join(SITE, "assets/css", `page-${n}.css`); const css = existsSync(f) ? readFileSync(f, "utf8") : ""; return [...tailOnly].some((c) => !named(css, c)); });
  chk(short.length === 0, "and every bundle carries them whole", short.join(", "));
}

console.log("\nD. every page links global.css and one bundle");
const pages = [];
const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); const st = statSync(p); if (st.isDirectory()) { if (!/^(assets|data|og)$/.test(e)) walk(p); } else if (e.endsWith(".html")) pages.push(p); } };
walk(SITE);
const bad = [], unknown = [], bare = [], counts = {};
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]).filter((t) => /rel="?stylesheet/.test(t))
    .map((t) => (t.match(/href="?\/assets\/css\/([\w-]+)\.css/) || [])[1]).filter((n) => n && n !== "fonts");
  if (!html.includes("/assets/css/global.css")) continue;   // a redirect stub or a fragment
  const bundles = links.filter((n) => n.startsWith("page-"));
  if (links[0] !== "global" || bundles.length > 1 || (bundles[0] && links.indexOf(bundles[0]) < links.indexOf("global"))) bad.push(p.slice(SITE.length));
  if (!bundles.length) { const has = new Set([...html.matchAll(/class="?([^">]+)/g)].flatMap((m) => m[1].split(/\s+/))); const uses = [...tailOnly].filter((c) => has.has(c)); if (uses.length) bare.push(`${p.slice(SITE.length)} (${uses.join(" ")})`); }
  for (const b of bundles) { counts[b] = (counts[b] || 0) + 1; if (!existsSync(join(SITE, "assets/css", b + ".css"))) unknown.push(b); }
}
chk(pages.length > 1000, `the built pages are read (${pages.length})`);
chk(bad.length === 0, "each links global.css first and at most one bundle after it", bad.slice(0, 5).join(", "));
chk(bare.length === 0, "a page with no bundle uses nothing that only the bundles style", bare.slice(0, 5).join(", "));
chk(unknown.length === 0, "every bundle a page links is built", [...new Set(unknown)].join(", "));
console.log("        " + Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · "));

console.log("\nE. the pages that matter most get small bundles");
const linkOf = (rel) => { const f = join(SITE, rel); if (!existsSync(f)) return null; const m = readFileSync(f, "utf8").match(/\/assets\/css\/(page-[\w-]+)\.css/); return m ? m[1] : ""; };
chk(linkOf("index.html") === "page-practice", "the home page links page-practice.css", linkOf("index.html"));
chk(linkOf("practice/index.html") === "page-practice", "the practice page links page-practice.css", linkOf("practice/index.html"));
const poem = readdirSync(join(SITE, "poetry")).find((d) => existsSync(join(SITE, "poetry", d, "index.html")));
chk(linkOf(`poetry/${poem}/index.html`) === "page-item", "a poem's page links page-item.css", linkOf(`poetry/${poem}/index.html`));
const { pageCssFor } = await import(pathToFileURL(join(ROOT, "eleventy.config.js")).href);
chk(pageCssFor("/a-page-nobody-mapped/") === "all", "a page no rule names gets the \"all\" bundle");
const size = (n) => statSync(join(SITE, "assets/css", n)).size;
chk(size("page-practice.css") < size("page-all.css") / 2, "page-practice.css is under half the size of page-all.css", `${size("page-practice.css")} / ${size("page-all.css")}`);

console.log("\nF. the service worker keeps the bundles of the pages it keeps");
const sw = readFileSync(join(ROOT, "src/sw.njk"), "utf8");
for (const n of ["practice", "stats", "settings"]) chk(sw.includes(`/assets/css/page-${n}.css`), `sw.js pre-caches page-${n}.css`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
