#!/usr/bin/env node
/* The board's screenshots (plans/search.md): the proposed panel drawn
   over pages of both builds, at 390 and 1440, light and dark, with
   results from the build's own data. Usage:
     node shots.mjs <off base url> <on base url> <off index.json> <on index.json> <out dir>
   Also prints how long a key takes on the board's index. Not shipped. */
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../..");
const [OFF, ON, IDX_OFF, IDX_ON, OUT] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const icons = {};
for (const f of readdirSync(resolve(repo, "src/assets/img/icons"))) {
  if (!f.endsWith(".svg")) continue;
  icons[f.slice(0, -4)] = readFileSync(resolve(repo, "src/assets/img/icons", f), "utf8")
    .replace(/<!--[\s\S]*?-->\s*/g, "").replace(/class="lucide lucide-([a-z0-9-]+)"/, 'class="icon icon--$1" aria-hidden="true" focusable="false"').replace(/\s*\n\s*/g, " ").trim();
}
const synonyms = JSON.parse(readFileSync(resolve(here, "synonyms.json"), "utf8"));
const device = JSON.parse(readFileSync(resolve(here, "device.json"), "utf8"));
const css = readFileSync(resolve(here, "ui.css"), "utf8");
const match = readFileSync(resolve(here, "match.js"), "utf8");
const ui = readFileSync(resolve(here, "ui.js"), "utf8");

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
const SIZES = { 390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, 1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } };

async function open({ build, width, theme, visitor = "back", path = "/" }) {
  const ctx = await browser.newContext({ ...SIZES[width], serviceWorkers: "block", reducedMotion: "reduce", colorScheme: theme });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const page = await ctx.newPage();
  await page.goto((build === "on" ? ON : OFF) + path, { waitUntil: "load" });
  await page.waitForTimeout(600);
  const idx = JSON.parse(readFileSync(build === "on" ? IDX_ON : IDX_OFF, "utf8"));
  const dev = visitor === "new" ? device.new : device.back;
  await page.evaluate((s) => { window.__ssp = s; }, { near: idx.near, far: idx.far, icons, synonyms, device: dev, accounts: build === "on" });
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: match });
  await page.addScriptTag({ content: ui });
  return { ctx, page };
}
async function shot(name, o, q = "", arrow = 0) {
  const { ctx, page } = await open(o);
  await page.evaluate(([qq, a]) => window.__sspOpen(qq, a), [q, arrow]);
  await page.waitForTimeout(700);
  /* The board's own check of the one-line rule: every title and group
     name of the panel on one line, except a name (a book, a mission). */
  const wrapped = await page.evaluate(() => [...document.querySelectorAll(".ssp .site-search__title, .ssp .ssp-group__title, .ssp .site-search__close, .ssp .site-search__see-all")].filter((e) => {
    if (!e.getClientRects().length) return false;
    const r = document.createRange(); r.selectNodeContents(e);
    return new Set([...r.getClientRects()].map((x) => Math.round(x.top / 6))).size > 1;
  }).map((e) => e.textContent));
  const small = await page.evaluate(() => [...document.querySelectorAll(".ssp [role=option], .ssp button, .ssp .site-search__see-all")].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length);
  const side = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: resolve(OUT, name + ".jpg"), type: "jpeg", quality: 74 });
  console.log(`${name}: wrapped ${JSON.stringify(wrapped)}, under 44 px ${small}, sideways ${side}`);
  await ctx.close();
}

/* Today's panel, as it opens now. */
{
  const ctx = await browser.newContext({ ...SIZES[390], serviceWorkers: "block", reducedMotion: "reduce", colorScheme: "dark" });
  await ctx.addInitScript(() => { try { localStorage.setItem("tt:theme", "dark"); } catch {} });
  const page = await ctx.newPage();
  await page.goto(ON + "/", { waitUntil: "load" });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.openSearch());
  await page.waitForTimeout(800);
  await page.screenshot({ path: resolve(OUT, "before-390-dark-on.jpg"), type: "jpeg", quality: 74 });
  await ctx.close();
}

const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const jobs = [];
const add = (name, o, q, arrow) => { if (!only || only.test(name)) jobs.push(() => shot(name, o, q, arrow)); };
for (const build of ["off", "on"]) for (const width of [390, 1440]) for (const theme of ["light", "dark"]) {
  add(`empty-${width}-${theme}-${build}`, { build, width, theme });
  add(`typing-${width}-${theme}-${build}`, { build, width, theme }, build === "on" ? "lead" : "quote", width === 1440 ? 1 : 0);
}
add("new-390-light-off", { build: "off", width: 390, theme: "light", visitor: "new" });
add("new-1440-dark-on", { build: "on", width: 1440, theme: "dark", visitor: "new" });
add("typo-390-light-off", { build: "off", width: 390, theme: "light" }, "chirstmas carol");
add("typo-1440-dark-on", { build: "on", width: 1440, theme: "dark" }, "setings");
add("synonym-390-dark-off", { build: "off", width: 390, theme: "dark" }, "dark mode");
add("synonym-1440-light-on", { build: "on", width: 1440, theme: "light" }, "caret");
add("setting-390-light-on", { build: "on", width: 390, theme: "light" }, "font size");
add("action-390-dark-on", { build: "on", width: 390, theme: "dark" }, "60");
add("action-1440-light-off", { build: "off", width: 1440, theme: "light" }, "60 sec", 0);
add("none-390-light-off", { build: "off", width: 390, theme: "light" }, "zzyzx");
add("none-390-dark-on", { build: "on", width: 390, theme: "dark" }, "zzyzx");
add("none-1440-light-on", { build: "on", width: 1440, theme: "light" }, "zzyzx");
add("dictionary-390-light-off", { build: "off", width: 390, theme: "light" }, "lucid");
add("plural-390-light-off", { build: "off", width: 390, theme: "light" }, "poems");
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((j) => j()));

/* How long a key takes: the panel's whole answer, both indexes, for a
   word typed a letter at a time, on a phone slowed four times. */
{
  const { ctx, page } = await open({ build: "on", width: 390, theme: "light" });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const times = await page.evaluate(() => {
    const out = {};
    for (const w of ["christmas carol", "dark mode", "chirstmas", "numpad", "zzyzx"]) {
      let worst = 0;
      for (let i = 1; i <= w.length; i++) { window.__sspOpen(w.slice(0, i)); worst = Math.max(worst, window.__sspTook); }
      out[w] = Math.round(worst);
    }
    return out;
  });
  console.log("worst key, ms, CPU slowed 4 times:", JSON.stringify(times));
  await ctx.close();
}
await browser.close();
