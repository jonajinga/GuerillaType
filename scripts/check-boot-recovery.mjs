/* A page whose scripts are of two builds puts itself right, once, or says
   that it did not start (partials/head/boot-recovery.njk).

   What happened on December 23, 2026: for a moment in a deploy a new
   script's address was answered with the build before it, and that copy
   was kept. util/motion.js had no motionToken, a page's own scripts asked
   for it, and the page stood there without them. This gate serves _site
   itself, with the site's own long caching, and answers util/motion.js
   without motionToken: for the first time it is asked for, or every time.

     node scripts/check-boot-recovery.mjs     # SITE=<dir> for another build */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, extname, normalize } from "node:path";
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";

settingsAsBuilt();
const ROOT = resolve(process.env.SITE || "_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
if (!existsSync(join(ROOT, "index.html"))) { console.log(`  FAIL  ${ROOT} has no build in it: build first`); process.exit(1); }

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".xml": "application/xml" };
/* What the typing page cannot start without, and what only the end of a run
   there asks for (pages/practice-end.js) and Settings at once. */
const ENGINE = "/assets/js/engine/typing-engine.js", MOTION = "/assets/js/util/motion.js", MAIN = "/assets/js/main.js";
/* What the network answers: `old` is how many times the file `file` comes
   from the build before; `gone` is a script that does not come at all. */
let net = {};
const mend = (o) => { net = { old: 0, file: ENGINE, gone: "", asked: 0, ...o }; };
mend();
const before = (p, b) => {
  const s = b.toString(), name = p === MOTION ? "motionToken" : p === ENGINE ? "SHORT_RUN_MESSAGE" : "bootStarted";
  /* The built file is minified: one export list at its end. */
  const out = s.replace(/export\s*\{([^}]*)\}/, (m, l) => `export{${l.split(",").filter((x) => !new RegExp(`(^|\\s)${name}\\s*$`).test(x)).join(",")}}`);
  if (out === s) throw new Error(`${p} has no ${name} to lose`);
  return Buffer.from(out);
};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT) || p === net.gone) { res.writeHead(404, { "cache-control": "no-store" }); return res.end(); }
  try {
    let body = await readFile(file);
    if (p === net.file) { net.asked++; if (net.asked <= net.old) try { body = before(p, body); } catch (e) { console.log(`  FAIL  ${e.message}`); process.exit(1); } }
    res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream", "cache-control": /^\/assets\/(js|css)\//.test(p) ? "public, max-age=31536000, immutable" : "no-cache" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${server.address().port}`;
const LINE = "This page did not start. A new version may be going out. Try again in a few minutes.";

const browser = await chromium.launch();
async function open(path, { init, worker = false, wait = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: worker ? "allow" : "block" });
  const p = await ctx.newPage();
  p.loads = 0; p.said = [];
  /* Each time the page is asked for, not each load that ends: a page can
     load itself again before its pictures are in. */
  p.on("request", (r) => { if (r.isNavigationRequest() && r.frame() === p.mainFrame()) p.loads++; });
  p.on("console", (m) => { if (/export named/.test(m.text())) p.said.push(m.text().slice(0, 160)); });
  p.on("pageerror", (e) => { if (/export named/.test(e.message)) p.said.push(e.message.slice(0, 160)); });
  if (init) await p.addInitScript(init);
  await p.goto(B + path, { waitUntil: "load" });
  if (wait) await p.waitForTimeout(wait);
  return { ctx, p };
}
/* What stands on each page once its own scripts have run. */
const UP = {
  "/": () => !!(window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char")),
  "/practice/?mode=words&words=10": () => !!(window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char")),
  /* Its search finds something. */
  "/settings/": () => { const s = document.getElementById("settings-search"); s.value = "cursor"; s.dispatchEvent(new Event("input", { bubbles: true })); return !!document.querySelector("#settings-results-list a"); },
};
const comes = (p, fn, ms = 15000) => p.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
const note = (p) => p.evaluate(() => { const n = document.getElementById("boot-note"); if (!n) return null; const r = n.getBoundingClientRect(); return { text: n.querySelector("p").textContent, role: n.getAttribute("role"), top: r.top, fits: n.scrollWidth <= innerWidth, button: n.querySelector("button").textContent, tall: n.querySelector("button").getBoundingClientRect().height, room: innerWidth - n.querySelector("button").getBoundingClientRect().right, first: document.body.firstElementChild === n }; });
const OFF = () => { Object.defineProperty(window, "gtBoot", { configurable: true, get: () => undefined, set() {} }); };

const late = (path, file) => (file === MOTION && path !== "/settings/" ? ", in the part a run ends with" : "");
console.log("\n## A. The fault itself, and the way out of it");
for (const [path, file] of ["/", "/practice/?mode=words&words=10", "/settings/", "/practice/?mode=words&words=10"].map((x, i) => [x, i > 1 ? MOTION : ENGINE])) {
  mend({ old: 1, file });
  let o = await open(path, { init: OFF, wait: 2500 });
  await o.p.reload({ waitUntil: "load" }); await o.p.waitForTimeout(2500);
  chk(o.p.said.length > 0, `${path}${late(path, file)}: with nothing to recover it, a wrong copy stops the page's scripts, and a reload does not help`, JSON.stringify(o.p.said));
  await o.ctx.close();
  mend({ old: 1, file });
  o = await open(path);
  for (let i = 0; i < 100 && o.p.loads < 2; i++) await o.p.waitForTimeout(200);
  const up = await comes(o.p, UP[path], 25000);
  await o.p.waitForTimeout(1500);
  chk(up && o.p.loads === 2 && !(await note(o.p)), `${path}${late(path, file)}: it fetches its scripts again, loads once more, and starts`, JSON.stringify({ up, loads: o.p.loads, note: await note(o.p), said: o.p.said }));
  await o.ctx.close();
}

console.log("\n## B. When it cannot");
{
  mend({ old: Infinity });
  const { ctx, p } = await open("/practice/?mode=words&words=10");
  await comes(p, () => !!document.getElementById("boot-note"));
  await p.waitForTimeout(2500);
  const n = await note(p);
  chk(p.loads === 2, "a wrong copy that stays: one more load, and no loop", String(p.loads));
  chk(n && n.text === LINE && n.role === "alert" && n.first && n.top >= 0 && n.fits && n.button === "Try again" && n.tall >= 44 && n.room >= 8, "and one line at the top says so, with Try again, 44 px tall and clear of the edge", JSON.stringify(n));
  mend();
  await p.click("#boot-again");
  chk(await comes(p, UP["/"]) && !(await note(p)), "Try again starts the page once the right file is there");
  await ctx.close();
}
{
  mend({ old: Infinity, file: "/assets/js/util/boot-failed.js" });
  let o = await open("/privacy/");
  await comes(o.p, () => !!document.getElementById("boot-note"), 20000);
  chk(o.p.loads === 2 && (await note(o.p))?.text === LINE, "main.js itself stopped the same way: one more load, then the line", JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
  await o.ctx.close();
  for (const path of ["/practice/?mode=words&words=10", "/settings/"]) {
    mend({ gone: MOTION });
    o = await open(path);
    await comes(o.p, () => !!document.getElementById("boot-note"), 20000);
    chk(o.p.loads === 2 && (await note(o.p))?.text === LINE, `${path}: a script further in did not come: the same`, JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
    await o.ctx.close();
  }
  mend({ gone: MAIN });
  o = await open("/privacy/");
  await comes(o.p, () => !!document.getElementById("boot-note"), 20000);
  chk(o.p.loads === 2 && (await note(o.p))?.text === LINE, "main.js did not come at all: the same", JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
  await o.p.evaluate(() => scrollTo(0, 1500)); await o.p.waitForTimeout(400);
  const seen = await o.p.evaluate(() => { const r = document.getElementById("boot-note").getBoundingClientRect(), b = document.getElementById("boot-again").getBoundingClientRect(); return { y: scrollY, top: r.top, over: document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.id }; });
  chk(seen.y > 500 && seen.top === 0 && seen.over === "boot-again", "the line stays in view, over the header, on a page scrolled down", JSON.stringify(seen));
  await o.ctx.close();
}

console.log("\n## C. When it must not");
for (const [what, act] of [["a key", (p) => p.keyboard.press("a")], ["a press", (p) => p.mouse.click(200, 400)]]) {
  mend({ old: Infinity });
  /* Hold the second fetch back, so the person is first. */
  const { ctx, p } = await open("/practice/?mode=words&words=10", { init: () => { const f = window.fetch; window.fetch = (u, o) => (o && o.cache === "reload" && /assets\/js/.test(String(u)) ? new Promise((r) => setTimeout(r, 2500)).then(() => f(u, o)) : f(u, o)); } });
  await act(p);
  await comes(p, () => !!document.getElementById("boot-note"));
  chk(p.loads === 1 && (await note(p))?.text === LINE, `after ${what}, the page is not loaded again, and the line is there`, JSON.stringify({ loads: p.loads, note: await note(p) }));
  await ctx.close();
}
{
  mend({ old: Infinity });
  let o = await open("/practice/?mode=words&words=10", { init: () => { Object.defineProperty(window, "sessionStorage", { get() { throw new Error("refused"); } }); } });
  await comes(o.p, () => !!document.getElementById("boot-note"));
  chk(o.p.loads === 1 && (await note(o.p))?.text === LINE, "with no sessionStorage it does not try, and says so", JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
  await o.ctx.close();
  /* No loop: what is not kept is not tried. */
  for (const [what, init] of [
    ["storage that refuses to be written, as a private window's may", () => { Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }; }],
    ["storage that takes the note and forgets it", () => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k !== "gt:boot") set.call(this, k, v); }; }],
  ]) {
    mend({ old: Infinity });
    o = await open("/practice/?mode=words&words=10", { init });
    await comes(o.p, () => !!document.getElementById("boot-note"));
    await o.p.waitForTimeout(2500);
    chk(o.p.loads === 1 && (await note(o.p))?.text === LINE, `${what}: it does not try, and says so`, JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
    await o.ctx.close();
  }
  mend({ old: Infinity });
  o = await open("/practice/?mode=words&words=10");
  await comes(o.p, () => !!document.getElementById("boot-note"));
  const second = await o.ctx.newPage();
  let loads = 0; second.on("request", (r) => { if (r.isNavigationRequest() && r.frame() === second.mainFrame()) loads++; });
  await second.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
  await comes(second, () => !!document.getElementById("boot-note"));
  await second.waitForTimeout(2500);
  chk(loads === 2 && o.p.loads === 2, "a second tab has its own one try, and gives the first no other", JSON.stringify({ first: o.p.loads, second: loads }));
  /* Builds that change places under a tab: each is tried once, and kept. */
  await o.p.evaluate(() => { sessionStorage.setItem("gt:boot", "1700000000000"); });
  o.p.loads = 0;
  await o.p.reload({ waitUntil: "load" });
  await comes(o.p, () => !!document.getElementById("boot-note"));
  await o.p.waitForTimeout(2500);
  const kept = await o.p.evaluate(() => [sessionStorage.getItem("gt:boot"), window.__cssVersion]);
  chk(o.p.loads === 2 && kept[0] === `1700000000000 ${kept[1]}`, "after another build's try, this one has its own, and both are remembered", JSON.stringify({ loads: o.p.loads, kept }));
  await o.ctx.close();
  mend({ old: Infinity });
  o = await open("/practice/?mode=words&words=10", { init: () => { Object.defineProperty(Navigator.prototype, "onLine", { get: () => false }); }, wait: 5000 });
  chk(o.p.said.length > 0 && o.p.loads === 1 && !(await note(o.p)), "offline it does nothing", JSON.stringify({ loads: o.p.loads, note: await note(o.p) }));
  await o.ctx.close();
}

console.log("\n## D. What it takes for the fault");
{
  mend();
  const { ctx, p } = await open("/privacy/", { wait: 1200 });
  chk(p.loads === 1 && !(await note(p)) && await p.evaluate(() => window.gtBoot.on === true && sessionStorage.getItem("gt:boot") === null), "a page whose scripts belong together loads once, and nothing is kept");
  /* Each asked in a page of its own state: used, so nothing is loaded again. */
  await p.keyboard.press("Shift");
  const ask = (m) => p.evaluate(async (m) => { const r = window.gtBoot.failed(new SyntaxError(m)); await new Promise((f) => setTimeout(f, 30)); const n = !!document.getElementById("boot-note"); if (n) document.getElementById("boot-note").remove(); return r && n; }, m);
  const YES = {
    Chromium: ["The requested module './util/motion.js?v=1' does not provide an export named 'motionToken'", "Failed to fetch dynamically imported module: https://guerillatype.com/assets/js/pages/practice-boot.js"],
    Firefox: ["The requested module 'https://guerillatype.com/assets/js/util/motion.js' doesn't provide an export named: 'motionToken'", "import not found: motionToken", "ambiguous indirect export: motionToken", "error loading dynamically imported module: https://guerillatype.com/assets/js/pages/practice-boot.js"],
    Safari: ["Importing binding name 'motionToken' is not found.", "Indirectly exported binding name 'motionToken' is not found.", "Importing a module script failed."],
  };
  for (const [who, list] of Object.entries(YES)) { const miss = []; for (const m of list) if (!(await ask(m))) miss.push(m); chk(!miss.length, `the words of ${who} (${list.length})`, miss.join(" | ")); }
  const NO = ["Unexpected token '}'", "Cannot read properties of null (reading 'target')", "Failed to fetch", "motionToken is not defined"], wrong = [];
  for (const m of NO) if (await ask(m)) wrong.push(m);
  chk(!wrong.length, "any other error is left alone", wrong.join(" | "));
  await ctx.close();
}

console.log("\n## E. Under the service worker");
{
  mend();
  const { ctx, p } = await open("/privacy/", { worker: true });
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.waitForTimeout(1500);
  mend({ old: 1 });
  await p.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
  p.loads = 1;
  chk(await comes(p, UP["/"], 25000) && !(await note(p)), "a returning visitor's page puts itself right too", JSON.stringify({ loads: p.loads, note: await note(p), said: p.said, asked: net.asked }));
  await ctx.close();
}

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
