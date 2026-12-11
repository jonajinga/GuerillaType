import { chromium } from "/home/user/GuerillaType/scripts/lib/gate-browser.mjs";
import sharp from "/home/user/GuerillaType/node_modules/sharp/lib/index.js";
import { mkdirSync } from "node:fs";
const OUT = "/tmp/claude-0/s/551949364853/scratchpad/board/shots"; mkdirSync(OUT, { recursive: true });
const BASE = { off: "http://127.0.0.1:8765", on: "http://127.0.0.1:8766" };
const only = process.argv[2] ? process.argv[2].split(",") : null;
const VIEWS = [
  { name: "article", url: "/guide-proto/coin/" },
  { name: "hub", url: "/guide-proto/" },
  { name: "category", url: "/guide-proto/topics/progress-and-rewards/" },
  { name: "az", url: "/guide-proto/a-z/" },
  { name: "tabs", url: "/guide-proto/coin/", sel: "#open-the-depot", pad: [8, 12], until: "#buying" },
  { name: "flow", url: "/guide-proto/coin/", sel: "#where-coins-go", pad: [8, 12], until: "#open-the-depot" },
  { name: "chart", url: "/guide-proto/coin/", sel: "#earning", pad: [8, 12], until: "#supply-drops" },
  { name: "shot", url: "/guide-proto/coin/", sel: "#your-cache", pad: [8, 12], until: ".gw-also" },
];
const SIZES = { 390: { width: 390, height: 844, isMobile: true, hasTouch: true }, 1440: { width: 1440, height: 900 } };
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const measures = [];
for (const [build, base] of Object.entries(BASE)) for (const [size, vp] of Object.entries(SIZES)) for (const theme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); localStorage.setItem("gt:help", "off"); } catch (e) {} }, theme);
  for (const v of VIEWS) {
    if (only && !only.includes(v.name)) continue;
    const page = await ctx.newPage();
    const errs = []; page.on("pageerror", (e) => errs.push(e.message));
    await page.goto(base + v.url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    let png;
    if (v.sel) {
      const box = await page.evaluate(async ({ sel, until }) => {
        const a = document.querySelector(sel), b = document.querySelector(until);
        for (const e of document.querySelectorAll("body *")) { const p = getComputedStyle(e).position; if ((p === "fixed" || p === "sticky") && !e.closest(".article-body")) e.style.visibility = "hidden"; }
        a.scrollIntoView({ block: "start" }); window.scrollBy(0, -90);
        for (const i of document.querySelectorAll("img[loading=lazy]")) if (i.offsetParent && !i.complete) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); });
        await new Promise((r) => setTimeout(r, 250));
        const body = document.querySelector(".article-body").getBoundingClientRect();
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return { x: body.left + scrollX, y: ra.top + scrollY, w: body.width, h: rb.top - ra.top };
      }, v);
      png = await page.screenshot({ type: "png", fullPage: true, clip: { x: Math.max(0, box.x - v.pad[1]), y: box.y - v.pad[0], width: box.w + v.pad[1] * 2, height: box.h + v.pad[0] } });
    } else png = await page.screenshot({ type: "png" });
    if (!v.sel) measures.push(await page.evaluate((n) => ({ n, side: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll(".article-body a, .article-body button, .article-body summary, .article-body input")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44) && !e.closest("p,li:not(.glist__rows li),td,figcaption"); }).map((e) => e.className + ":" + Math.round(e.getBoundingClientRect().height)).slice(0, 5) }), `${v.name} ${build} ${size} ${theme}`));
    await sharp(png).webp({ quality: 80 }).toFile(`${OUT}/${v.name}-${build}-${size}-${theme}.webp`);
    if (errs.length) console.log("ERR", v.name, build, size, errs[0]);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
for (const m of measures) if (m.side || m.small.length) console.log(JSON.stringify(m));
console.log("done");
