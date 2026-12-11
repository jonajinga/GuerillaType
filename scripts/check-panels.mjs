#!/usr/bin/env node
/* The panels: the Supply Depot (with its Keyboards and Quarters parts), Your cache, the Trading Post and Missions. Each is
   mount(el, opts) in src/assets/js/panels/, with the page's own script a thin wrapper that mounts it on the page.

   The node half reads the files: each panel exports mount; no panel reads location.hash (its page's script reads it and
   passes what it means as an option); and each page's script mounts its panel.

   The browser half serves the built site on its own port, only while it runs, and opens each panel's page: the page
   shows its title and its main content (the Trading Post only with accounts), with no console errors.

   The Trading Post is built only with accounts: without them, the gate checks it is absent and leaves it out.
   Both builds (release-check BOTH_BUILDS); run it against each build's _site. Needs a built site.

   Usage: node scripts/check-panels.mjs   (npm run panels; PORT sets the port, 8894 by default) */

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const PORT = Number(process.env.PORT) || 8894;
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); if (ok) pass++; else fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/* Each panel: its page, its page's script, its own element, and what its main content is. The Cache shows the part last
   chosen in this visit, which the Depot shares, so any part's items or its empty line count. */
const PANELS = [
  { name: "depot", page: "/you/depot/", script: "depot-page.js", root: "[data-depot]", main: '[data-depot-panel="you"] [data-depot-catalog] .depot-sec' },
  { name: "depot-keyboards", page: "/you/depot/", script: "depot-page.js", root: "[data-depot]", main: '[data-depot-panel="keyboards"] [data-depot-keyboards] .depot-sec' },
  { name: "depot-quarters", page: "/you/depot/", script: "depot-page.js", root: "[data-depot]", main: '[data-depot-panel="quarters"] [data-depot-quarters] .depot-sec' },
  { name: "cache", page: "/you/cache/", script: "cache-page.js", root: "[data-cache]", main: "[data-cache-panel] :is(.cache-items > *, [data-cache-empty], .cache-note)" },
  { name: "trading-post", page: "/you/trading-post/", script: "trading-post-page.js", root: "[data-trading]", main: "[data-trading] :is(.trading-list, [data-trading-way-rows], #account-signed-out)", accounts: true },
  { name: "missions", page: "/you/missions/", script: "missions-page.js", root: "[data-missions]", main: '[data-missions-tasks="daily"] > li' },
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
for (const s of [...new Set(PANELS.map((p) => p.script))]) {
  const t = read(`src/assets/js/pages/${s}`);
  const panel = PANELS.find((p) => p.script === s).name;
  chk(new RegExp(`from "\\.\\./panels/${panel}\\.js"`).test(t) && t.split("\n").length < 60, `pages/${s} is a thin wrapper that mounts panels/${panel}.js`);
}

/* ================= the browser half ================= */
if (!existsSync(join(SITE, "you", "depot", "index.html"))) {
  console.log("\n  No built site in _site: build it first (npm run build). The browser half needs it.");
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
}
const built = existsSync(join(SITE, "you", "trading-post", "index.html"));
console.log("\nThe builds");
chk(built === ACCOUNTS, ACCOUNTS ? "the Trading Post is built with accounts" : "the Trading Post is not built without accounts");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"), p = decodeURIComponent(u.pathname);
    let file = join(SITE, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); }
});
await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
  console.log(`  FAIL  could not serve the site on 127.0.0.1:${PORT}: ${e.code || e.message}`);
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
  console.log("\nEach page, mounting its own panel");
  for (const p of PANELS.filter((x, i, a) => a.findIndex((y) => y.page === x.page) === i)) {
    if (p.accounts && !built) continue;
    const pg = await open(ctx, p.page);
    await pg.waitForTimeout(1500);
    const r = await pg.evaluate(([root, main]) => ({
      content: [...document.querySelectorAll(main)].filter((e) => e.getClientRects().length).length,
      title: !!document.querySelector(`${root} :is(.ap-title, header.page-title)`)?.getClientRects().length,
    }), [p.root, p.main]);
    chk(r.title && (r.content > 0 || p.accounts), `${p.page} shows its title and its main content`, JSON.stringify(r));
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
