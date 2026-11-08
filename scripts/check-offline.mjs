/* Offline: a page opened once with a connection opens again without one.

   The guide's "Offline and installing" section promises it (the blog
   post "Type without an internet connection" did, until the blog was
   folded into the guide on 31 October 2026). On
   2026-10-15 it held for five minutes at most: the service worker
   passed every script straight through to the browser, the browser's
   own copy of a script is good for five minutes (must-revalidate, in
   src/_headers), and after that a page opened offline showed its text
   with no scripts behind it. No typing surface, no stats, no menus.
   Scripts are now network-first in the worker, with the copy kept for
   offline use, the same rule as the data files.

   How: this gate serves _site itself, with the Cache-Control that
   src/_headers gives scripts, styles and data on Cloudflare Pages, but
   with the five minutes cut to one second so the browser's copies go
   stale inside the test. A browser visits a few pages online, waits
   for those copies to go stale, and then the server is SHUT DOWN: a
   real lost connection, which Playwright's setOffline() is not
   (requests the service worker makes ignore it).

   What must hold, with the server gone:
     A. The practice page draws its text, and typing into it works.
     B. The stats page draws its numbers.
     C. The lessons page lists its lessons.
     D. A page never opened online gets the offline page, not an error.
     E. No page error on any of them.
   And the guide itself:
     F. The guide does not promise that every page is stored on the
        first visit, and says that pages never opened need a connection.

   Usage:
     OG_SKIP=1 npm run build
     node scripts/check-offline.mjs            # SITE=<dir> to test another build,
                                               # SHOTS=<dir> to keep a picture of each page
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

const TASK = "offline";
const PORT = Number(process.env.PORT) || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve(process.env.SITE || "_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + String(extra).slice(0, 200) : ""}`);
  ok ? pass++ : fail++;
};

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};
/* src/_headers, with 300 seconds cut to 1. */
function cacheControl(p) {
  if (/^\/(assets\/(js|css)|data)\//.test(p)) return "public, max-age=1, must-revalidate";
  if (/^\/assets\/(fonts|img)\//.test(p)) return "public, max-age=31536000, immutable";
  return null;
}
try { await stat(join(ROOT, "index.html")); } catch {
  console.log(`  FAIL  ${ROOT}/index.html is missing: build first`);
  console.log("\n0 passed, 1 failed"); process.exit(1);
}
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const cc = cacheControl(p);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", ...(cc ? { "cache-control": cc } : {}) });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });

console.log("\nonline: open the pages once");
{
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  const controlled = await p.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return false;
    await navigator.serviceWorker.ready;
    return true;
  });
  /* The first page a worker installs on is not yet under its control. */
  await p.reload({ waitUntil: "load" });
  const ctl = await p.evaluate(() => !!navigator.serviceWorker.controller);
  chk(controlled && ctl, "the service worker installs and takes control");
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 }).catch(() => {});
  await p.goto(B + "/stats/", { waitUntil: "load" });
  await p.waitForFunction(() => /\d+ of \d+ unlocked/.test((document.getElementById("achievements-count") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
  await p.goto(B + "/lessons/", { waitUntil: "load" });
  await p.waitForSelector(".lesson-card", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(800);
  await p.close();
}

/* Past the one-second lifetime of every copy the browser itself keeps. */
await new Promise((r) => setTimeout(r, 2500));
server.closeAllConnections();
await new Promise((r) => server.close(r));
console.log("\noffline: the server is gone");

async function visit(path, probe) {
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  let gotoErr = "";
  try { await p.goto(B + path, { waitUntil: "load", timeout: 15000 }); } catch (e) { gotoErr = e.message.split("\n")[0]; }
  await p.waitForTimeout(1500);
  const out = gotoErr ? { gotoErr } : await probe(p);
  if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `offline${path.split("?")[0].replace(/\//g, "-").replace(/-$/, "")}.png`) }).catch(() => {});
  await p.close();
  return { ...out, errors };
}

const prac = await visit("/practice/?mode=time&duration=30", async (p) => {
  const chars = await p.locator("#tt-text .tt-char").count();
  let typed = 0;
  if (chars) {
    const text = await p.$$eval("#tt-text .tt-char", (els) => els.slice(0, 8).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type(text, { delay: 40 });
    await p.waitForTimeout(300);
    typed = await p.locator("#tt-text .tt-char--correct").count();
  }
  return { chars, typed };
});
chk(prac.chars > 0, "A. the practice page draws its text", JSON.stringify(prac));
chk(prac.typed >= 6, "A. and typing into it works", `${prac.typed} letters marked correct`);
chk(!prac.errors.length, "E. no page error on the practice page", prac.errors.join(" | "));

const stats = await visit("/stats/", async (p) => ({
  count: ((await p.$("#achievements-count")) ? await p.textContent("#achievements-count") : "") || "",
}));
chk(/\d+ of \d+ unlocked/.test(stats.count), "B. the stats page draws its numbers", JSON.stringify(stats));
chk(!stats.errors.length, "E. no page error on the stats page", stats.errors.join(" | "));

const lessons = await visit("/lessons/", async (p) => ({ cards: await p.locator(".lesson-card").count() }));
chk(lessons.cards > 10, "C. the lessons page lists its lessons", JSON.stringify(lessons));
chk(!lessons.errors.length, "E. no page error on the lessons page", lessons.errors.join(" | "));

const never = await visit("/drills/", async (p) => ({ h1: ((await p.textContent("h1").catch(() => "")) || "").trim() }));
chk(/offline/i.test(never.h1 || ""), "D. a page never opened online gets the offline page", JSON.stringify(never));

await browser.close();

console.log("\nthe guide");
{
  const guide = readFileSync(resolve("src/guide.md"), "utf8");
  chk(!/The first time you visit, a service worker stores/i.test(guide) && !/HTML for every main page/i.test(guide),
    "F. the guide does not promise every page on the first visit");
  chk(/Pages you have never opened need a connection/i.test(guide), "F. it says that pages never opened need a connection");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
