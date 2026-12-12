// usage: node shoot.mjs <base> <outdir> <tag> <paths,comma> [open]
import { chromium } from "playwright";
const [base, out, tag, paths, extra] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
const sizes = [[390, 844, true], [1440, 900, false]];
for (const [w, h, touch] of sizes) for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1, colorScheme: theme });
  await ctx.route((u) => !u.href.startsWith(base), (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); localStorage.setItem("theme", t); } catch {} }, theme);
  const page = await ctx.newPage();
  for (const p of paths.split(",")) {
    await page.goto(base + p, { waitUntil: "load" });
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await page.waitForTimeout(500);
    const name = `${tag}-${p.replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}-${w}-${theme}`;
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    if (w === 390) {
      const d = await page.$("#everything");
      if (d) { await page.evaluate(() => { document.getElementById("everything").open = true; }); await page.waitForTimeout(200); await page.screenshot({ path: `${out}/${name}-open.png`, fullPage: true }); }
    }
  }
  await ctx.close();
}
await b.close();
