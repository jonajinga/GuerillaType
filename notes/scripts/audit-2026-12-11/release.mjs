/* A release while people have the site open (notes/audit-2026-12-11.md, part 5).
   The server on BASE serves whatever LINK points at; SITE_A is the build, SITE_B the same build under a new version.
   node release.mjs BASE LINK SITE_A SITE_B */
import { chromium, devices } from "playwright";
import { symlinkSync, unlinkSync } from "node:fs";
const [BASE, LINK, A, B] = process.argv.slice(2);
const point = (to) => { try { unlinkSync(LINK); } catch {} symlinkSync(to, LINK); };
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });
const COUNT = () => { try { const n = Number(sessionStorage.getItem("__loads") || 0) + 1; sessionStorage.setItem("__loads", String(n)); window.__loadNo = n; } catch {} };
const open = async () => {
  const ctx = await browser.newContext({ ...devices["iPhone 14"], deviceScaleFactor: 1, ignoreHTTPSErrors: true, serviceWorkers: "allow" });
  await ctx.addInitScript(COUNT);
  const page = await ctx.newPage();
  const log = { docs: [], errors: [], old: 0, neu: 0 };
  page.on("request", (r) => { if (r.isNavigationRequest()) log.docs.push(r.url().replace(BASE, "")); });
  page.on("console", (m) => { if (m.type() === "error") log.errors.push(m.text().slice(0, 100)); });
  page.on("pageerror", (e) => log.errors.push("pageerror " + String(e).slice(0, 100)));
  await page.route(/umami|bunny\.net|cloudflareinsights|api\.guerillatype\.com/, (r) => r.fulfill({ status: 204, body: "" }));
  return { ctx, page, log };
};
const controlled = (page) => page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((r) => { if (navigator.serviceWorker.controller) r(true); else { navigator.serviceWorker.addEventListener("controllerchange", () => r(true)); setTimeout(() => r(false), 6000); } })));
const ver = (page) => page.evaluate(() => ({ title: document.title.slice(0, 14), v: window.__cssVersion, loads: Number(sessionStorage.getItem("__loads")), sw: !!navigator.serviceWorker.controller, scripts: [...new Set(performance.getEntriesByType("resource").map((r) => (r.name.match(/[?&]v=(\d+)/) || [])[1]).filter(Boolean))] }));

/* X. Come back after a release: one navigation, or two? */
{
  point(A); const s = await open();
  await s.page.goto(BASE + "/", { waitUntil: "load" }); await controlled(s.page); await s.page.waitForTimeout(3000);
  const before = await ver(s.page);
  point(B); s.log.docs.length = 0;
  await s.page.goto(BASE + "/", { waitUntil: "load" }); await s.page.waitForTimeout(9000);
  const after = await ver(s.page);
  console.log(JSON.stringify({ probe: "X. the home page opened again after a release", before, after, documentsAskedFor: s.log.docs, loadsInThisTab: after.loads - before.loads, errors: s.log.errors.slice(0, 3) }));
  /* then the tab is hidden and shown again */
  s.log.docs.length = 0;
  const cdp = await s.ctx.newCDPSession(s.page);
  await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false }).catch(() => {});
  const p2 = await s.ctx.newPage(); await p2.goto("about:blank"); await p2.bringToFront(); await s.page.waitForTimeout(2500); await s.page.bringToFront(); await s.page.waitForTimeout(4000);
  console.log(JSON.stringify({ probe: "X2. that tab hidden, then shown", documentsAskedFor: s.log.docs, after: await ver(s.page).catch((e) => String(e).slice(0, 80)) }));
  await s.ctx.close();
}
/* Y. A tab left open across a release: a lazy part opened afterwards, then the next page. */
{
  point(A); const s = await open();
  await s.page.goto(BASE + "/", { waitUntil: "load" }); await controlled(s.page); await s.page.waitForTimeout(3000);
  await s.page.goto(BASE + "/lessons/", { waitUntil: "load" }); await s.page.waitForTimeout(2500);
  point(B); s.log.docs.length = 0; s.log.errors.length = 0;
  /* a part of the page that loads on first use, on the old page */
  await s.page.tap("[data-search-open]").catch(() => {}); await s.page.waitForTimeout(2500);
  const lazy = await ver(s.page);
  await s.page.keyboard.press("Escape");
  await s.page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.update())).catch(() => {}); await s.page.waitForTimeout(6000);
  const afterUpdate = await ver(s.page);
  await s.page.goto(BASE + "/stats/", { waitUntil: "load" }); await s.page.waitForTimeout(6000);
  const next = await ver(s.page);
  console.log(JSON.stringify({ probe: "Y. a tab left open across a release", lazyPartOnOldPage: lazy, afterWorkerUpdate: afterUpdate, documentsAskedFor: s.log.docs, nextPage: next, errors: s.log.errors.slice(0, 4) }));
  await s.ctx.close();
}
point(A);
await browser.close();
