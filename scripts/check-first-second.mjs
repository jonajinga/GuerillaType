#!/usr/bin/env node
/* The first second holds still (release 435; the audit of December 11,
   2026, notes/audit-2026-12-11.md, "The gate proposed: first-second").
   The pages the audit found moving, each loaded the way it moved, on a
   slow phone (390 wide, the CPU four times slower, slow 4G) and a
   computer (1440 wide), with the layout shifts the browser reports
   added up and held under each page's limit. In both builds.

   A. The header and the bottom bar paint whole (F6). The page's HTML is
      fed in pieces, with a pause inside the header and one inside the
      bar, and while the parser waits the gate reads the page: the
      header's contents and the bar may be seen only once the parser is
      past the bar. Exact, with no pictures.
   B. The You head's copy outlives a release (F5): it is tied to the
      head's own version, not the build's, and with a copy kept, a cold
      load of You moves nothing.
   C. The myths (F9, F10): the credits page keeps its width from 1024 px
      on, and a myth's picture keeps its room before it arrives.
   D. Pinned (F8): its list keeps its room, with no pins and with some.
   E. With accounts, signed in, the account service answering 1.5
      seconds late (F8): the boards, Ranked, Your cache and Your page.

   The site's own font files are held back in B to E: a face's late
   swap is the loading work's (audit F7), not a layout fault.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-first-second.mjs
          (npm run first-second; needs _site served; OG_SKIP=1 is fine.
          With GT_ACCOUNTS=1 it starts the account service on the port
          of GT_API_ORIGIN, as the other account gates do, and signs in.)
          FIRST_ONLY=a,b runs the named parts (A to E). */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { heavySeedSource } from "./lib/heavy-profile.mjs";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = new Set(String(process.env.FIRST_ONLY || "A,B,C,D,E").toUpperCase().split(",").map((s) => s.trim()).filter(Boolean));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Every shift the audit found ends under 0.05; most end at 0. */
const LIMIT = 0.05;

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}

const PHONE = { name: "phone", context: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, cpu: 4, net: { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 } };
const DESK = { name: "computer", context: { viewport: { width: 1440, height: 900 } }, cpu: 1, net: null };

const OBSERVE = () => {
  if (window.__fs) return;
  window.__fs = { ls: [], long: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__fs.ls.push({
          v: e.value, input: e.hadRecentInput, at: Math.round(e.startTime),
          src: (e.sources || []).map((s) => {
            const n = s.node;
            const name = !n ? "?" : n.nodeType === 1 ? (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + String(n.className || "").trim().split(/\s+/).join(".")) : "#text in " + (n.parentElement ? (n.parentElement.id ? "#" + n.parentElement.id : n.parentElement.tagName.toLowerCase() + "." + String(n.parentElement.className || "").trim().split(/\s+/)[0]) : "?");
            return `${name} ${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.y)}`;
          }).slice(0, 2).join(", "),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

const browser = await chromium.launch();
const API = ACCOUNTS ? (process.env.GT_API_ORIGIN || "").replace(/\/$/, "") : "";

/* A context of our own: third-party hosts answered empty here, since a
   context that routes turns gate-browser's own answering off. */
async function context(dev, extra = {}) {
  const ctx = await browser.newContext({ ...dev.context, serviceWorkers: "block", ...extra });
  await ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 204, body: "" }));
  /* The site's own faces are held back, as the audit's gate proposes: a
     face that arrives late changes the text's shape and can move a line
     (F7, the loading work), and that is not what this gate holds. */
  await ctx.route(/\/assets\/fonts\/.+\.woff2(\?|$)/, (r) => r.abort().catch(() => {}));
  if (API) await ctx.route((u) => u.origin === API, async (r) => { await sleep(ctx.__apiDelay || 0); r.continue().catch(() => {}); });
  await ctx.addInitScript(OBSERVE);
  return ctx;
}

/* One load, measured: the shifts not caused by input, added up. */
async function shifts(ctx, dev, path, { wait = 2500 } = {}) {
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Network.enable");
  if (dev.net) await cdp.send("Network.emulateNetworkConditions", dev.net);
  if (dev.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: dev.cpu });
  let status = 0;
  try {
    const r = await p.goto(B + path, { waitUntil: "load", timeout: 120000 });
    status = r ? r.status() : 0;
    await p.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(wait);
  } catch (e) { return { p, status, total: NaN, worst: String(e).slice(0, 160) }; }
  const ls = (await p.evaluate(() => (window.__fs || { ls: [] }).ls)).filter((e) => !e.input);
  const total = ls.reduce((n, e) => n + e.v, 0);
  const worst = ls.slice().sort((a, b) => b.v - a.v).slice(0, 2).map((e) => `${e.v.toFixed(4)} at ${e.at} ms: ${e.src}`).join(" | ");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }).catch(() => {});
  return { p, status, total, worst };
}
async function holds(ctx, dev, name, path, limit = LIMIT, opts) {
  const r = await shifts(ctx, dev, path, opts);
  chk(r.status === 200, `${name}, ${dev.name}: the page is there`, `${r.status} ${path}`);
  chk(r.total <= limit, `${name}, ${dev.name}: shifts no more than ${limit}`, `${Number.isFinite(r.total) ? r.total.toFixed(4) : "?"} ${r.worst}`);
  return r;
}

/* ---- A. The header and the bar paint whole ---- */
if (ONLY.has("A")) {
  console.log("\n## A. The header and the bottom bar paint whole (F6)");
  /* A server in front of the build that feeds an HTML page in pieces:
     a pause inside the header, one inside the bar, one after it. */
  const PAUSE = 700;
  const slow = http.createServer(async (req, res) => {
    try {
      const up = await fetch(B + req.url, { headers: { accept: req.headers.accept || "*/*" } });
      const type = up.headers.get("content-type") || "";
      const body = Buffer.from(await up.arrayBuffer());
      res.writeHead(up.status, { "content-type": type, "cache-control": "no-store" });
      if (!/text\/html/.test(type)) { res.end(body); return; }
      const s = body.toString("utf8");
      /* The built HTML drops the quotes around a plain attribute. */
      const at1 = s.search(/class=["']?site-header__tools\b/), at2 = s.search(/class=["']?tab-bar__tab\b/), bar = s.search(/id=["']?tab-bar\b/);
      const cuts = [at1, at2, bar >= 0 ? s.indexOf("</nav>", bar) + 6 : -1]
        .filter((i) => i > 0).sort((a, b) => a - b);
      let at = 0;
      for (const c of cuts) { res.write(Buffer.from(s.slice(at, c), "utf8")); at = c; await sleep(PAUSE); }
      res.end(Buffer.from(s.slice(at), "utf8"));
    } catch (e) { res.writeHead(502); res.end(String(e)); }
  });
  await new Promise((r) => slow.listen(0, "127.0.0.1", r));
  const S = `http://127.0.0.1:${slow.address().port}`;
  for (const [name, path] of [["home", "/"], ["lessons", "/lessons/"], ["You", "/menu/you/"], ["a guide page", "/guide/"]]) {
    for (const dev of [PHONE, DESK]) {
      const ctx = await browser.newContext({ ...dev.context, serviceWorkers: "block" });
      await ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 204, body: "" }));
      /* What the next frame would show, read every 20 ms in the page
         itself while it arrives: the parser waits on the network, so the
         timers run. */
      await ctx.addInitScript(() => {
        const seen = (window.__shell = []);
        const vis = (el) => !!el && getComputedStyle(el).visibility === "visible" && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0;
        const look = () => {
          const head = document.querySelector(".site-header__inner"), bar = document.getElementById("tab-bar");
          seen.push({ head: vis(head), bar: vis(bar), barWhole: !!bar && !!bar.nextElementSibling, ready: document.readyState });
          if (document.readyState !== "loading") clearInterval(t);
        };
        const t = setInterval(look, 20);
      });
      const p = await ctx.newPage();
      await p.goto(S + path, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
      const seen = await p.evaluate(() => window.__shell || []);
      const partHead = seen.filter((s) => s.head && !s.barWhole);
      const partBar = seen.filter((s) => s.bar && !s.barWhole);
      const waited = seen.filter((s) => !s.barWhole).length;
      chk(waited >= 3, `${name}, ${dev.name}: the gate saw the page while its markup was still arriving`, `${waited} looks before the bar was whole`);
      chk(!partHead.length, `${name}, ${dev.name}: the header's contents show only once the header and the bar are whole`, partHead.length ? JSON.stringify(partHead[0]) : "");
      if (dev === PHONE) chk(!partBar.length, `${name}, ${dev.name}: the bottom bar shows only once it is whole`, partBar.length ? JSON.stringify(partBar[0]) : "");
      const end = await p.evaluate(() => { const h = document.querySelector(".site-header__inner"); return { wait: document.documentElement.hasAttribute("data-shell-wait"), head: h ? getComputedStyle(h).visibility : "missing" }; });
      chk(!end.wait && end.head === "visible", `${name}, ${dev.name}: once loaded, the header is shown`, JSON.stringify(end));
      await ctx.close();
    }
  }
  /* Without scripts nothing holds them. */
  {
    const ctx = await browser.newContext({ ...PHONE.context, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(B + "/lessons/", { waitUntil: "load" });
    const st = await p.evaluate(() => ({ wait: document.documentElement.hasAttribute("data-shell-wait"), head: getComputedStyle(document.querySelector(".site-header__inner")).visibility, bar: getComputedStyle(document.getElementById("tab-bar")).visibility }));
    chk(!st.wait && st.head === "visible" && st.bar === "visible", "with scripts off, the header and the bar show", JSON.stringify(st));
    await ctx.close();
  }
  slow.close();
}

/* The states the pages are loaded in: a person with a year of runs
   (scripts/lib/heavy-profile.mjs), saved once and reused cold. */
let heavyState = null;
async function heavy() {
  if (heavyState) return heavyState;
  const ctx = await context(DESK);
  const p = await ctx.newPage();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.evaluate(`(${heavySeedSource})()`);
  await p.waitForTimeout(500);
  heavyState = await ctx.storageState();
  await ctx.close();
  return heavyState;
}

/* ---- B. The You head ---- */
if (ONLY.has("B")) {
  console.log("\n## B. The You head's copy outlives a release (F5)");
  const st = await heavy();
  /* Keep a copy: open You once and let pages/you-head.js keep it. */
  let kept = null;
  {
    const ctx = await context(DESK, { storageState: st });
    const p = await ctx.newPage();
    await p.goto(B + "/menu/you/", { waitUntil: "load" });
    await p.waitForFunction(() => !!localStorage.getItem("tt:you-head-kept"), null, { timeout: 20000 }).catch(() => {});
    const k = await p.evaluate(() => ({ kept: JSON.parse(localStorage.getItem("tt:you-head-kept") || "null"), head: document.querySelector("[data-you-head]").getAttribute("data-head-v"), build: window.__cssVersion }));
    chk(!!k.kept, "a visit to You keeps the head as drawn");
    chk(!!k.head && k.kept && k.kept.v === k.head && k.head !== k.build, "the copy is tied to the head's own version, not the build's", JSON.stringify({ v: k.kept && k.kept.v, head: k.head, build: k.build }));
    kept = await ctx.storageState();
    await ctx.close();
  }
  for (const dev of [PHONE, DESK]) {
    const ctx = await context(dev, { storageState: kept });
    const r = await holds(ctx, dev, "You, cold, with a kept head", "/menu/you/");
    const used = await r.p.evaluate(() => document.querySelector("[data-you-head]").hasAttribute("data-kept"));
    chk(used, `You, ${dev.name}: the kept head was put back before the first paint`);
    await ctx.close();
  }
}

/* ---- C. The myths ---- */
if (ONLY.has("C")) {
  console.log("\n## C. The myths (F9, F10)");
  for (const dev of [PHONE, DESK]) {
    const ctx = await context(dev);
    const r = await holds(ctx, dev, "the myths' credits", "/myths/credits/");
    const w = await r.p.evaluate(() => { const a = document.querySelector(".article-body"); return a ? Math.round(a.getBoundingClientRect().width) : 0; });
    chk(w >= Math.min(600, (dev === PHONE ? 390 : 1440) - 64), `the myths' credits, ${dev.name}: the article keeps its width`, `${w} px`);
    await ctx.close();
  }
  for (const dev of [PHONE, DESK]) {
    const ctx = await context(dev);
    /* The picture held back 2 seconds, so it arrives after the text. */
    await ctx.route(/\/assets\/img\/myths\/[a-z0-9-]+\.webp/, async (r) => { await sleep(2000); r.continue().catch(() => {}); });
    const r = await holds(ctx, dev, "a myth, its picture late", "/read/?myth=prometheus-and-pandora", LIMIT, { wait: 3500 });
    const img = await r.p.evaluate(() => { const i = document.querySelector(".myth-pic__img"); return i ? { w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height), done: i.complete && i.naturalWidth > 0 } : null; });
    chk(!!img && img.done && img.h > 40 && img.h <= 26 * 16 + 1, `a myth, ${dev.name}: the picture is shown, no taller than 26rem`, JSON.stringify(img));
    await ctx.close();
  }
}

/* ---- D. Pinned ---- */
if (ONLY.has("D")) {
  console.log("\n## D. Pinned keeps its list's room (F8)");
  for (const dev of [PHONE, DESK]) {
    const ctx = await context(dev);
    await holds(ctx, dev, "Pinned, nothing pinned", "/you/pinned/");
    await ctx.close();
  }
  /* Three pins, made through the site's own module. */
  let pinned = null;
  {
    const ctx = await context(DESK, { storageState: await heavy() });
    const p = await ctx.newPage();
    await p.goto(B + "/you/pinned/", { waitUntil: "load" });
    await p.evaluate(async () => {
      const m = await import("/assets/js/pins.js");
      for (const [url, label] of [["/practice/?mode=time&duration=30", "Time, 30 seconds"], ["/practice/?mode=words&words=50", "Words, 50"], ["/lessons/", "Lessons"]]) m.addPin(url, label);
    }).catch((e) => console.log("  (pins)", String(e).slice(0, 200)));
    pinned = await ctx.storageState();
    await ctx.close();
  }
  for (const dev of [PHONE, DESK]) {
    const ctx = await context(dev, { storageState: pinned });
    const r = await holds(ctx, dev, "Pinned, three pins", "/you/pinned/");
    await r.p.waitForSelector("#pinned-list .pinned-row", { timeout: 20000 }).catch(() => {});
    const rows = await r.p.evaluate(() => document.querySelectorAll("#pinned-list .pinned-row").length);
    chk(rows >= 1, `Pinned, ${dev.name}: the pins are listed`, `${rows} rows`);
    await ctx.close();
  }
}

/* ---- E. Signed in, the account service late ---- */
if (ONLY.has("E") && ACCOUNTS) {
  console.log("\n## E. Signed in, the account service answering 1.5 seconds late (F8)");
  if (!API) { chk(false, "GT_API_ORIGIN names the account service"); }
  else {
    const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
    if (!existsSync(WRANGLER)) { console.error("workers/api/node_modules is missing. Run: npm --prefix workers/api ci"); process.exit(1); }
    const apiUrl = new URL(API);
    const stateDir = mkdtempSync(join(tmpdir(), "gt-api-"));
    const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
    const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
    if (mig.status !== 0) { console.error("Could not apply the local D1 migrations:\n" + mig.stdout + mig.stderr); process.exit(1); }
    let apiLog = "";
    const api = spawn(process.execPath, [WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
      "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
      "--var", `APP_ORIGIN:${B}`, "--var", "STATE_SECRET:local-gate-state-secret-0123456789", "--var", "DEV_LINKS:1",
      "--show-interactive-dev-session=false"], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
    api.stdout.on("data", (d) => { apiLog += d; });
    api.stderr.on("data", (d) => { apiLog += d; });
    const stopApi = () => { try { api.kill("SIGTERM"); } catch {} try { rmSync(stateDir, { recursive: true, force: true }); } catch {} };
    process.on("exit", stopApi);
    let up = false;
    for (let i = 0; i < 120 && !up; i++) { try { const r = await fetch(`${API}/health`); up = r.ok; await r.text(); } catch {} if (!up) await sleep(500); }
    if (!up) { stopApi(); console.error("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); process.exit(1); }

    /* Signed in through the service's own link, with a year of runs. */
    const ctx0 = await context(DESK, { storageState: await heavy() });
    const p0 = await ctx0.newPage();
    await p0.goto(B + "/you/account/", { waitUntil: "load" });
    await p0.waitForTimeout(500);
    const body = await p0.evaluate(async ([api, email]) => (await fetch(api + "/auth/email", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, redirect: "/you/account/" }) })).json(), [API, `gate-first-${Date.now()}@example.com`]);
    await p0.goto(body.devLink, { waitUntil: "load" });
    await Promise.all([p0.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), p0.click("button[type=submit]")]);
    await p0.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
    /* Let the first sync and the pages' own first answers settle. */
    for (const path of ["/menu/you/", "/leaderboards/", "/ranked/", "/you/page/", "/town/cache/"]) { await p0.goto(B + path, { waitUntil: "load" }); await p0.waitForLoadState("networkidle").catch(() => {}); await p0.waitForTimeout(1200); }
    const signed = await ctx0.storageState();
    await ctx0.close();

    const PAGES = [
      ["the leaderboards", "/leaderboards/"],
      ["the games' board", "/leaderboards/games/"],
      ["the endless board", "/leaderboards/endless/"],
      ["Ranked", "/ranked/"],
      ["Your cache", "/town/cache/"],
      ["Your page", "/you/page/"],
      ["Pinned", "/you/pinned/"],
    ];
    /* FIRST_PAGES=/a/,/b/ narrows the list, for iteration. */
    const only = process.env.FIRST_PAGES ? new Set(process.env.FIRST_PAGES.split(",")) : null;
    for (const dev of [PHONE, DESK]) {
      for (const [name, path] of PAGES.filter(([, x]) => !only || only.has(x))) {
        const ctx = await context(dev, { storageState: signed });
        ctx.__apiDelay = 1500;
        await holds(ctx, dev, `${name}, signed in`, path, LIMIT, { wait: 3500 });
        await ctx.close();
      }
    }
    stopApi();
  }
}

await browser.close();
console.log(`\nfirst-second: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
