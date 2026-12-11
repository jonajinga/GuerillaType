#!/usr/bin/env node
/* The panels (plans/world-town.md, section 3, "Panels"): the Supply Depot's stock, Your cache, the Trading Post and
   Missions, each made to mount anywhere: mount(el, opts) in src/assets/js/panels/. The markup of the last three lives in
   src/_includes/partials/town/panels.njk, each in a <template data-panel="<place>">, and the town's page script
   (pages/town-page.js) mounts them in the town's one sheet.

   The node half reads the files: each panel exports mount; no panel reads location.hash (the town's page script reads it
   and passes what it means as an option); the town's page script mounts each panel; and each template is in the town's
   panels file.

   The browser half serves the built site with a test page that is not part of it (scripts/fixtures/panels/page.js) at
   /panels-gate/, on its own port, only while it runs. For each panel the test page opens a sheet, a <dialog>, and:

     Mounts in the sheet        mount(el, { compact: true }) reads the panel's place once, copies its markup in, and
                                shows its main content, with the page's title block hidden
     Leaves nothing behind      every listener, interval and observer added from the mount on is gone after destroy():
                                on the window, the document, a media query, or any node still in the page; and the sheet
                                is empty again
     Mounts again               a second mount after a destroy shows the main content again
     Mounts twice               a mount on an element that already holds the panel destroys the first: one copy, and
                                after its destroy nothing is left either
     Its own place              the place's page opens the panel in the town's sheet from its address's fragment
     No console errors

   The Trading Post is built only with accounts: without them, the gate checks it is absent and leaves it out.
   Both builds (release-check BOTH_BUILDS); run it against each build's _site. Needs a built site.

   Usage: node scripts/check-panels.mjs   (npm run panels; PORT sets the port, 8894 by default) */

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site"), FIXTURE = join(ROOT, "scripts", "fixtures", "panels");
const PORT = Number(process.env.PORT) || 8894;
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); if (ok) pass++; else fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/* Each panel: the place it comes from, its own element, what its main content is, the options the test page gives it so it
   has something to show (the stock shows a stand), and the fragment that opens it in its place's page. The Cache shows the
   part last chosen in this visit, so any part's items or its empty line count. */
const PANELS = [
  { name: "depot-stock", page: "/town/depot/", root: "[data-depot-stock]", main: "[data-stock-grid] > li", opts: { stand: "head", inSheet: "/town/depot/" }, hash: "#head", own: "[data-depot-stock]:not([hidden]) [data-stock-grid] > li" },
  { name: "cache", opts: { without: ["#item-sheet"] }, page: "/town/cache/", root: "[data-cache]", main: "[data-cache-panel] :is(.cache-items > *, [data-cache-empty], .cache-note)", hash: "#gear", panel: "cache" },
  { name: "trading-post", opts: { without: ["#item-sheet"] }, page: "/town/trading-post/", root: "[data-trading]", main: "[data-trading] :is(.trading-list, [data-trading-way-rows], #account-signed-out)", hash: "#counter", panel: "trading", accounts: true },
  { name: "missions", opts: { without: ["#item-sheet"] }, page: "/town/central/", root: "[data-missions]", main: '[data-missions-tasks="daily"] > li', hash: "#board", panel: "missions" },
];

/* ================= the node half ================= */
console.log("\nThe files");
const panelFiles = readdirSync(join(ROOT, "src/assets/js/panels")).filter((f) => f.endsWith(".js"));
for (const p of PANELS) {
  const f = `src/assets/js/panels/${p.name}.js`;
  const t = existsSync(join(ROOT, f)) ? read(f) : "";
  chk(/export\s+(const|function)\s+mount\b/.test(t), `panels/${p.name}.js exports mount`);
}
const readsHash = panelFiles.filter((f) => /location\.hash/.test(read(`src/assets/js/panels/${f}`).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")));
chk(readsHash.length === 0, "no panel reads location.hash; its page's script passes what it means", readsHash.join(", "));
const town = read("src/assets/js/pages/town-page.js"), tpl = read("src/_includes/partials/town/panels.njk");
for (const f of ["missions", "cache", "trading-post"]) chk(new RegExp(`panels/\\$\\{|panels/${f}\\.js|"${f}"`).test(town), `pages/town-page.js mounts panels/${f}.js`);
chk(/panels\/depot-stock\.js/.test(town), "pages/town-page.js mounts panels/depot-stock.js");
for (const p of PANELS.filter((x) => x.name !== "depot-stock")) chk(tpl.includes(`<template data-panel="${p.page}">`), `partials/town/panels.njk holds the template for ${p.page}`);

/* ================= the browser half ================= */
if (!existsSync(join(SITE, "town", "depot", "index.html"))) {
  console.log("\n  No built site in _site: build it first (npm run build). The browser half needs it.");
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
}
const built = existsSync(join(SITE, "town", "trading-post", "index.html")) && /data-panel="?\/town\/trading-post\//.test(readFileSync(join(SITE, "town", "trading-post", "index.html"), "utf8"));
console.log("\nThe builds");
chk(built === ACCOUNTS, ACCOUNTS ? "the Trading Post is built with accounts" : "the Trading Post is not built without accounts");

/* The test page: the Depot hall's head (its stylesheets and, with accounts, the service's address), an empty body, and the
   test page's script. */
/* the built page is minified, with no <head> tag: what comes before <body is its head */
const depotHtml = readFileSync(join(SITE, "town", "depot", "index.html"), "utf8");
const head = depotHtml.slice(0, Math.max(0, depotHtml.search(/<body\b/)) || depotHtml.length);
const keep = [...head.matchAll(/<link\b[^>]*\brel="?stylesheet\b[^>]*>|<meta\b[^>]*\bname="?gt-api\b[^>]*>/g)].map((m) => m[0]).filter((t) => !t.includes("'"));
const pageHtml = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Panels test page</title>
${keep.join("\n")}
</head><body><main id="main"></main><script type="module" src="/panels-gate/page.js"></script></body></html>`;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"), p = decodeURIComponent(u.pathname);
    if (p === "/panels-gate/" || p === "/panels-gate/index.html") { res.writeHead(200, { "content-type": TYPES[".html"] }); return res.end(pageHtml); }
    let file = p === "/panels-gate/page.js" ? join(FIXTURE, "page.js") : join(SITE, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); }
});
await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
  console.log(`  FAIL  could not serve the test page on 127.0.0.1:${PORT}: ${e.code || e.message}`);
  process.exit(1);
});
const BASE = `http://127.0.0.1:${PORT}`;

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
/* The account service is not running here: a request to it that fails is the service's, not the page's. */
const ours = (url) => !url || url.startsWith(BASE);
async function open(ctx, url) {
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" && !(/Failed to load resource/.test(m.text()) && !ours(m.location().url))) errors.push(`${url}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${url}: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400 && ours(r.url())) errors.push(`${url}: ${r.status()} for ${r.url()}`); });
  await page.goto(BASE + url);
  return page;
}
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
  const page = await open(ctx, "/panels-gate/");
  await page.waitForFunction(() => window.__panels && window.__panels.ready, null, { timeout: 30000 });
  for (const p of PANELS) {
    if (p.accounts && !built) { console.log(`\n${p.name}: built only with accounts, left out`); continue; }
    console.log(`\n${p.name}, in a sheet`);
    const r = await page.evaluate(async ([name, main, root, opts]) => {
      try { return await window.__panels.run(name, main, root, opts); } catch (e) { return { error: String(e && e.stack || e) }; }
    }, [p.name, p.main, p.root, p.opts || {}]);
    if (r.error) { chk(false, "mounts in the sheet", r.error); continue; }
    chk(r.roots === 1 && r.content > 0, "mounts in the sheet and shows its main content", `${r.content} shown`);
    chk(r.titleHidden, "compact: the page's title block is hidden");
    chk(r.left.length === 0, "destroy leaves no listener, interval or observer behind", `${r.added} added; left: ${r.left.join(", ")}`);
    chk(r.empty, "destroy empties the sheet");
    chk(r.again > 0, "mounts again after a destroy", `${r.again} shown`);
    chk(r.twice.roots === 1 && r.twice.content > 0, "a second mount on the same element destroys the first", JSON.stringify(r.twice));
    chk(r.left2.length === 0 && r.empty2, "and after its destroy nothing is left", r.left2.join(", "));
  }
  await page.close();

  console.log("\nEach place, opening its panel from its address");
  for (const p of PANELS) {
    if (p.accounts && !built) continue;
    const pg = await open(ctx, p.page + p.hash);
    await pg.waitForFunction(() => document.documentElement.dataset.townReady === "1", null, { timeout: 20000 }).catch(() => {});
    await pg.waitForSelector("#item-sheet[open]", { timeout: 10000 }).catch(() => {});
    await pg.waitForTimeout(1500);
    const r = await pg.evaluate(([panel, main, own]) => {
      const sheet = document.querySelector("#item-sheet"), slot = document.querySelector("[data-town-panel]");
      const sel = own || main;
      return {
        open: !!sheet && sheet.open,
        panel: panel ? (slot && slot.dataset.townPanel) : "stock",
        content: [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).length,
      };
    }, [p.panel || "", p.main, p.own || ""]);
    chk(r.open && (!p.panel || r.panel === p.panel) && (r.content > 0 || p.accounts), `${p.page}${p.hash} opens the sheet on its panel with its main content`, JSON.stringify(r));
    await pg.close();
  }
  await ctx.close();
  console.log("");
  chk(errors.length === 0, "no console errors", errors.slice(0, 4).join(" | "));
} finally {
  await browser.close();
  server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
