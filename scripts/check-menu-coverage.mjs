/* Everything a visitor can use is one or two clicks from the megamenu.

   Jon: every mode, challenge and page should be reachable from a
   megamenu. One click is a megamenu link; two clicks is that link and
   then any link in the main content of the page it opens. The header
   and the footer are on every page, so their links do not count: a page
   that only the footer reaches fails here.

   What must hold:
     A. Every megamenu link opens a page that was built, and every link
        to a part of a page (#id) names an element that page has.
     B. Every page in sitemap.xml is reachable in at most two clicks,
        apart from the few listed in EXEMPT with the reason.
     C. Every practice mode has a megamenu link of its own, and with
        accounts on so does the daily ranked run.
     D. Every lesson, drill and challenge in the data is reachable in at
        most two clicks.
     E. The menu links none of the pages taken off the public site.

   The corpus index pages (quotes, idioms, poetry, parables) draw their
   lists in the browser, so the second click is measured on the rendered
   page, not on the built HTML.

   Usage:
     OG_SKIP=1 npm run build                    # or GT_ACCOUNTS=1 ...
     node scripts/check-menu-coverage.mjs       # same GT_ACCOUNTS as the build
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const TASK = "menu-coverage";
const PORT = Number(process.env.PORT) || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
});

/* Pages that are fine to leave out of the menu, and why. */
const EXEMPT = {
  "/": "the home page: the logo on every page links it",
  "/404.html": "shown for a missing page, never linked",
  "/contact-thanks/": "shown after the contact form is sent",
};
/* Taken off the public site (owner decision, 2026-10-08), and the blog
   with its feed (owner decision, 31 October 2026). */
const REMOVED = ["/analytics/", "/community-stats/", "/cost/", "/tech-stack/", "/style-guide/", "/roadmap/", "/changelog/", "/blog/", "/feed.xml"];

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
};
try { await stat(join(ROOT, "index.html")); } catch {
  console.log("  FAIL  _site/index.html is missing: build first");
  console.log("\n0 passed, 1 failed"); process.exit(1);
}
const fileOf = (p) => normalize(join(ROOT, decodeURIComponent(p.endsWith("/") ? p + "index.html" : p)));
const server = createServer(async (req, res) => {
  const file = fileOf(new URL(req.url, "http://x").pathname);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;

// ------------------------------------------------------------------ data
const imp = (f) => import(pathToFileURL(resolve(f)).href).then((m) => m.default);
const megamenu = await imp("src/_data/megamenu.js");
const site = await imp("src/_data/site.js");
const lessons = await imp("src/_data/lessons.js");
const drills = await imp("src/_data/drills.js");
const challenges = await imp("src/_data/challenges.js");
const modes = await imp("src/_data/modes.js");

/* A link as a site path plus query, without the #part. Off-site links,
   mail links and links to a part of the same page are null. */
const norm = (u, base = "/") => {
  if (!u || /^(https?:|mailto:|tel:|javascript:|#)/i.test(u) && !u.startsWith(B)) return null;
  const x = new URL(u, B + base);
  if (x.origin !== B) return null;
  let p = x.pathname;
  if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
  return p + x.search;
};
const pathOf = (u) => u.split("?")[0];
const params = (u) => new URLSearchParams(u.split("?")[1] || "");

const menuLinks = [];
for (const s of megamenu) for (const g of s.groups || []) for (const i of g.items || []) menuLinks.push(i.url);
const one = new Set(menuLinks.map((u) => norm(u)).filter(Boolean));

// ------------------------------------------------- A. every link is built
const missing = [], badHash = [];
for (const u of menuLinks) {
  const n = norm(u);
  if (!n) continue;
  let html = "";
  try { html = await readFile(fileOf(pathOf(n)), "utf8"); } catch { missing.push(u); continue; }
  const hash = u.includes("#") ? u.split("#")[1] : "";
  if (hash && !new RegExp(`id=["']?${hash.replace(/[-]/g, "\\-")}["'\\s>]`).test(html)) badHash.push(u);
}
chk(menuLinks.length > 80, "A. the menu data has its links (sanity)", `${menuLinks.length} links, ${one.size} distinct`);
chk(missing.length === 0, "A. every megamenu link opens a built page", missing.join(" "));
chk(badHash.length === 0, "A. every #part a megamenu link names is on its page", badHash.join(" "));

// ------------------------------------------ the second click, rendered
const browser = await chromium.launch();
const ctx = await browser.newContext();
/* Nothing here may reach the network beyond this server. */
await ctx.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
const page = await ctx.newPage();
const two = new Set(one);
const hubs = [...new Set([...one].filter((u) => !u.includes("?")))];
let rendered = 0;
for (const u of hubs) {
  await page.goto(B + u, { waitUntil: "load" });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  if (await page.$("[data-corpus-url]")) {
    await page.waitForFunction(() => document.querySelector("#corpus-list a[href]"), null, { timeout: 10000 }).catch(() => {});
  }
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")));
  for (const h of hrefs) { const n = norm(h, u); if (n) two.add(n); }
  rendered++;
}
await browser.close();
server.close();
const reachPaths = new Set([...two].map(pathOf));
console.log(`  ....  ${one.size} pages in one click, ${hubs.length} of them opened, ${reachPaths.size} paths in two clicks`);

// ---------------------------------------------- B. every sitemap page
const sitemap = [...(await readFile(join(ROOT, "sitemap.xml"), "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]).pathname);
const lost = sitemap.filter((p) => !reachPaths.has(p) && !EXEMPT[p]);
const byDir = {};
for (const p of lost) { const k = "/" + (p.split("/")[1] || "") + "/"; (byDir[k] = byDir[k] || []).push(p); }
chk(sitemap.length > 1000, "B. the sitemap lists the site (sanity)", `${sitemap.length} pages`);
chk(lost.length === 0, "B. every page in the sitemap is at most two clicks from the megamenu",
  Object.entries(byDir).map(([k, v]) => `${k} ${v.length} (e.g. ${v[0]})`).join("; "));

// ------------------------------------------------ C. every practice mode
const modeIds = [...modes.map((m) => m.id), "tape", "tape-zen"];
const linksMode = (m) => m === "custom"
  ? one.has("/custom/") || [...one].some((u) => params(u).get("mode") === "custom")
  : [...one].some((u) => pathOf(u) === "/practice/" && params(u).get("mode") === m);
const noMode = modeIds.filter((m) => !linksMode(m));
chk(noMode.length === 0, "C. every practice mode has a megamenu link", `modes ${modeIds.join(" ")}; missing ${noMode.join(" ") || "none"}`);
if (site.accounts.enabled) {
  chk(one.has("/practice/?ranked=daily") && one.has("/leaderboards/"), "C. with accounts on, the daily ranked run and the leaderboards are in the menu");
} else {
  chk(![...one].some((u) => u.startsWith("/leaderboards/") || params(u).has("ranked")), "C. with accounts off, the menu links no leaderboard");
}

// ---------------------------------- D. every lesson, drill and challenge
const reachedBy = (key) => new Set([...two].filter((u) => pathOf(u) === "/practice/").map((u) => params(u).get(key)).filter(Boolean));
const L = reachedBy("lesson"), Dr = reachedBy("drill"), C = reachedBy("challenge");
const noL = lessons.map((l) => String(l.id)).filter((id) => !L.has(id));
const noD = drills.map((d) => d.id).filter((id) => !Dr.has(id));
const noC = challenges.map((c) => c.id).filter((id) => !C.has(id));
chk(noL.length === 0, "D. every lesson is at most two clicks away", `${lessons.length} lessons; missing ${noL.slice(0, 8).join(" ") || "none"}`);
chk(noD.length === 0, "D. every drill is at most two clicks away", `${drills.length} drills; missing ${noD.slice(0, 8).join(" ") || "none"}`);
chk(noC.length === 0, "D. every challenge is at most two clicks away", `${challenges.length} challenges; missing ${noC.slice(0, 8).join(" ") || "none"}`);

// ------------------------------------------------- E. no removed pages
const stray = [...one].filter((u) => REMOVED.includes(pathOf(u)));
chk(stray.length === 0, "E. the menu links none of the pages taken off the site", stray.join(" "));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
