#!/usr/bin/env node
/* check-site-hygiene: what the audit of 21 November 2026 put right stays
   right. Node only, against a build in _site (or SITE).

     A. The sitemap lists every page of a paginated list (the shelves,
        each language's drills, first and last lines, the further pages
        of the library and the quotes), and leaves out the 404 page and
        the thanks page, which say noindex.
     B. Endurance, the long run's page and Dictation link their own small
        stylesheet, not the fallback of every page partial.
     C. main.js loads the debug overlay only when asked for.
     D. The theme builder's name field has a name for a screen reader.
     E. The guide's answers say nothing the site has stopped being true
        of: no "no free text from people anywhere", no leaderboards that
        "break the privacy model", no "serif display headers".
     F. No stray folder named "undefined" is in the repository.
     G. Every address of a script or stylesheet the site names carries the
        build's ?v= (release 433). src/_headers keeps /assets/js/ and
        /assets/css/ a year, immutable, which is right only because a file
        at one address never changes: an address without its ?v= would be
        kept a year under the old build's file. Read in every built page,
        script and stylesheet: links, script tags, static and dynamic
        imports, and quoted addresses in the scripts.
     H. The scripts as bundled (release 452, plans/bundling.md): every
        import in every built script, static or a plain dynamic one, names
        a file the build has, and every entry and chunk in the bundle's
        manifest (.js-bundle.json) is there.

   Usage: node scripts/check-site-hygiene.mjs   (after a build) */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";

const SITE = process.env.SITE || "_site";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };
const read = (p) => { try { return readFileSync(join(SITE, p), "utf8"); } catch { return ""; } };

console.log("\nA. the sitemap");
{
  const xml = read("sitemap.xml");
  const urls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  const want = [];
  const dirs = (d) => (existsSync(join(SITE, d)) ? readdirSync(join(SITE, d), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(SITE, d, e.name, "index.html"))).map((e) => `/${d}/${e.name}/`) : []);
  want.push(...dirs("shelves"));
  want.push(...dirs("drills").filter((p) => /^\/drills\/[a-z]{2}\/$/.test(p)));
  for (const p of ["/first-lines/", "/last-lines/", "/library/page/2/", "/quotes/page/2/"]) if (existsSync(join(SITE, p, "index.html"))) want.push(p);
  const missing = want.filter((p) => !urls.has(p));
  chk(want.length > 10 && !missing.length, `every page of a paginated list is in the sitemap (${want.length} checked)`, missing.slice(0, 8).join(" "));
  chk(!urls.has("/404.html") && !urls.has("/contact-thanks/"), "the 404 page and the thanks page are not");
  const noindex = /<meta(?=[^>]*name="?robots)(?=[^>]*content="?noindex)[^>]*>/;
  chk(noindex.test(read("404.html")) && noindex.test(read("contact-thanks/index.html")), "and both say noindex");
}

console.log("\nB. the stylesheets of three pages");
for (const p of ["endurance", "long-run", "dictation"]) {
  const html = read(`${p}/index.html`);
  if (!html) { chk(false, `/${p}/ is built`); continue; }
  chk(/page-tools\.css/.test(html) && !/page-all\.css/.test(html), `/${p}/ links page-tools.css, not page-all.css`);
}

console.log("\nC. the debug overlay");
{
  const main = readFileSync("src/assets/js/main.js", "utf8");
  chk(!/^import\s+["']\.\/debug-overlay\.js["']/m.test(main) && /import\(["']\.\/debug-overlay\.js["']\)/.test(main), "main.js imports it only when the flag is on");
}

console.log("\nD. the theme builder's name");
{
  /* Settings is a page for each group since release 128: all of them. */
  const html = settingsPagesHtml();
  const tag = (html.match(/<input[^>]*id="?theme-builder-name"?[^>]*>/) || [""])[0];
  chk(!!tag && /aria-label="?Theme name/.test(tag), "the name field has a name for a screen reader", tag.slice(0, 160));
}

console.log("\nE. the guide's answers");
{
  const faq = readFileSync("src/_includes/partials/guide/faq.md", "utf8");
  const stale = ["no free text from people anywhere", "breaks the privacy model", "serif display headers"].filter((s) => faq.includes(s));
  chk(!stale.length, "no answer says what is no longer true", stale.join("; "));
}

console.log("\nF. the repository");
{
  const tracked = execSync("git ls-files undefined", { encoding: "utf8" }).trim();
  chk(tracked === "", "no stray folder named undefined", tracked.split("\n").slice(0, 3).join(" "));
}

console.log("\nG. every script and stylesheet address carries the build's ?v=");
{
  const files = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) { if (!["og", "data"].includes(e.name) || d !== SITE) walk(f); } else if (/\.(html|js|css)$/.test(e.name)) files.push(f); } };
  if (existsSync(SITE)) walk(SITE);
  /* A quoted or url() address under /assets/js/ or /assets/css/ that ends
     in .js or .css, and a relative import of a .js file. What follows it
     must be ?v=. An address built in pieces (a theme's file, a page's
     own sheet) is not a literal and is read where it is built. */
  const ABS = /["'`(](\/assets\/(?:js|css)\/[^"'`()\s?#<>{}$]+\.(?:js|css))(.?.?.?)/g;
  const REL = /(?:\bfrom\s*|\bimport\s*\(\s*|^[ \t]*import\s*)["'](\.\.?\/[^"'?]+\.js)(.?.?.?)/gm;
  /* Two ways the version is added as the page runs, each checked here
     instead: the head's list of modules to preload once the first frame
     is drawn (base.njk, data-late-modules), whose script adds "?v=" to
     each; and a script's import of a path plus its version variable,
     read from window.__cssVersion (or Stats' VQ, made from it), which
     every page that loads the scripts sets before them, or from the
     script's own address (import.meta.url, as a worker's is). The
     bundle (release 452) writes such names as absolute addresses. */
  const bad = [], noVersion = [], lateBad = [];
  let seen = 0, late = 0;
  for (const f of files) {
    let text = readFileSync(f, "utf8");
    const isJs = f.endsWith(".js") && f.startsWith(join(SITE, "assets", "js"));
    if (f.endsWith(".html")) {
      text = text.replace(/<script data-late-modules>([\s\S]*?)<\/script>/g, (all, body) => { late++; if (!/v="\?v=[\w.-]+"/.test(body) || !/l\.href=m\[i\]\+v/.test(body)) lateBad.push(f.slice(SITE.length)); return ""; });
      if (/<script type="module" src="\/assets\/js\/main\.js/.test(text) && !/window\.__cssVersion="[\w.-]+"/.test(text)) noVersion.push(f.slice(SITE.length));
    }
    const runtime = isJs && /window\.__cssVersion|\bVQ\b|import\.meta\.url/.test(text);
    for (const re of isJs ? [ABS, REL] : [ABS]) {
      for (const m of text.matchAll(re)) {
        seen++;
        if (m[2].startsWith("?v=")) continue;
        if (runtime && /^"\s*\+/.test(m[2])) continue;
        /* In such a script, an address held as a plain string (Stats'
           list of parts, a worker's URL) is a name the code versions when
           it fetches it; only an import's own address must carry ?v=. */
        if (runtime && !/(?:\bfrom|\bimport)\s*\(?\s*$/.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;
        bad.push(`${f.slice(SITE.length)}: ${m[1]}${m[2]}`);
      }
    }
  }
  chk(seen > 1000 && !bad.length, `${seen} addresses in ${files.length} files carry ?v=, or a version read as the page runs`, bad.slice(0, 8).join("  |  "));
  chk(late > 0 && !lateBad.length, `each of ${late} pages' late module lists adds the build's ?v= to every module`, lateBad.slice(0, 5).join(" "));
  chk(!noVersion.length, "every page that loads main.js sets window.__cssVersion", noVersion.slice(0, 5).join(" "));
  const headers = readFileSync("src/_headers", "utf8");
  chk(/\/assets\/js\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(headers) && /\/assets\/css\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(headers), "src/_headers keeps scripts and stylesheets a year, immutable");
}

console.log("\nH. every script's imports name a file the build has");
{
  const root = join(SITE, "assets", "js");
  const js = [];
  const walk = (d) => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith(".js")) js.push(f); } };
  walk(root);
  /* og/ is lib/og as it is written (check-share-local-png), for the
     replay page and the card; it is not bundled and not read here. */
  js.splice(0, js.length, ...js.filter((f) => !f.startsWith(join(root, "og"))));
  const IMP = /(?:\bfrom\s*|\bimport\s*\(\s*|(?:^|[;}])\s*import\s*)["']((?:\.\.?\/|\/assets\/js\/)[^"'?]+\.js)(?:\?[^"']*)?["']/gm;
  const missing = [];
  let n = 0;
  for (const f of js) {
    for (const m of readFileSync(f, "utf8").matchAll(IMP)) {
      n++;
      const target = m[1].startsWith("/") ? join(SITE, m[1]) : join(f, "..", m[1]);
      if (!existsSync(target)) missing.push(`${f.slice(SITE.length)} -> ${m[1]}`);
    }
  }
  chk(n > 1000 && !missing.length, `${n} imports in ${js.length} scripts name a file the build has`, missing.slice(0, 6).join("  |  "));
  const mf = join(SITE, ".js-bundle.json");
  if (existsSync(mf)) {
    const man = JSON.parse(readFileSync(mf, "utf8"));
    const absent = Object.keys(man.outputs).filter((o) => !existsSync(join(root, o)));
    chk(Object.keys(man.entries).length > 50 && !absent.length, `the bundle's ${Object.keys(man.outputs).length} files are all in the build`, absent.slice(0, 6).join(" "));
  } else console.log("  (no .js-bundle.json: a build without the bundle, GT_BUNDLE=0)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
