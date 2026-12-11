import { chromium, applyVariant } from "./lib.mjs";
import { mkdirSync, renameSync } from "node:fs";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.OUT || "./rec";
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const SIZES = [{ w: 390, h: 760, touch: true }, { w: 1440, h: 900, touch: false }];
const browser = await chromium.launch();
for (const variant of ["today", "a", "b", "c"]) for (const s of SIZES) for (const theme of ["light", "dark"]) {
  const id = `${variant}-${s.w}-${theme}`;
  if (only && !id.startsWith(only)) continue;
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, hasTouch: s.touch, isMobile: s.touch, serviceWorkers: "block",
    colorScheme: theme, recordVideo: { dir: OUT + "/raw", size: { width: s.w, height: s.h } } });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  await applyVariant(ctx, variant);
  const page = await ctx.newPage();
  const t0 = Date.now(); const marks = [];
  const mark = (n) => marks.push([n, Date.now() - t0]);
  const tap = (sel) => s.touch ? page.tap(sel) : page.click(sel);
  try {
    await page.goto(BASE + "/lessons/", { waitUntil: "load" });
    await page.waitForTimeout(900); mark("start");
    // page changes
    if (s.touch) { await tap('.tab-bar [data-tab="library"]'); } else { await page.click('main a[href^="/"]:not([href="/lessons/"])').catch(() => page.goto(BASE + "/library/")); }
    await page.waitForLoadState("load"); await page.waitForTimeout(900);
    await page.goBack(); await page.waitForLoadState("load"); await page.waitForTimeout(900); mark("pages");
    // search
    if (s.touch) await tap("#header-search").catch(() => page.keyboard.press("/")); else await page.keyboard.press("/");
    await page.waitForTimeout(700); await page.keyboard.type("quo", { delay: 90 }); await page.waitForTimeout(600);
    await page.keyboard.press("Escape"); await page.waitForTimeout(700); mark("search");
    // You menu
    await tap(s.touch ? "#you-tab" : "#section-button-you").catch(() => {});
    await page.waitForTimeout(900); await page.keyboard.press("Escape"); await page.waitForTimeout(700); mark("menu");
    // a short test and its results
    await page.goto(BASE + "/practice/?mode=words&count=10", { waitUntil: "load" });
    await page.waitForSelector(".tt-char"); await page.waitForTimeout(600);
    const text = await page.evaluate(() => { const w = document.querySelector("#tt-words,.tt-words,.tt-text") ; return [...document.querySelectorAll(".tt-word")].map((x) => [...x.querySelectorAll(".tt-char")].map((c) => c.textContent).join("")).join(" "); });
    await page.keyboard.type(text.replace(/ /g, " ").replace(/\s+/g, " ").trim(), { delay: 25 });
    await page.waitForTimeout(2200); mark("results");
  } catch (e) { console.log(id, "ERR", String(e).slice(0, 200)); }
  const video = page.video();
  await ctx.close();
  renameSync(await video.path(), `${OUT}/${id}.webm`);
  console.log(id, JSON.stringify(marks));
}
await browser.close();
