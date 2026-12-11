// Prototype of the guide's screenshot maker: real pages of the built site,
// both themes, phone and computer, written as WebP.
import { chromium } from "/home/user/GuerillaType/scripts/lib/gate-browser.mjs";
import sharp from "/home/user/GuerillaType/node_modules/sharp/lib/index.js";
import { mkdirSync, writeFileSync, statSync } from "node:fs";
const BUILDS = { off: ["http://127.0.0.1:8765", "/home/user/GuerillaType/_site"], on: ["http://127.0.0.1:8766", "/home/user/gt-on/_site"] };
const SHOTS = [
  { name: "depot", url: "/you/depot/" },
  { name: "cache", url: "/you/cache/" },
];
const SIZES = { phone: { width: 390, height: 844, isMobile: true, hasTouch: true }, computer: { width: 1440, height: 900 } };
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const report = [];
for (const [build, [base, dir]] of Object.entries(BUILDS)) {
  mkdirSync(`${dir}/guide-proto/media`, { recursive: true });
  for (const [size, vp] of Object.entries(SIZES)) for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: theme, reducedMotion: "reduce" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); localStorage.setItem("gt:help", "off"); } catch (e) {} }, theme);
    for (const s of SHOTS) {
      const page = await ctx.newPage();
      await page.goto(base + s.url, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const png = await page.screenshot({ type: "png" });
      const out = `${dir}/guide-proto/media/${s.name}-${size}-${theme}.webp`;
      await sharp(png).webp({ quality: 78 }).toFile(out);
      report.push(`${build} ${s.name} ${size} ${theme} png ${png.length} webp ${statSync(out).size}`);
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
console.log(report.join("\n"));
