/* The second sweep of plans/plain-to-seen.md: the pages a person sees
   signed in, as one made-up person with friends, a camp, a class, a family
   and places on the boards (scripts/lib/made-up-people.mjs). The service is
   the gates' own, on this machine, with a throwaway database.

     BASE_URL=http://localhost:8765 node notes/boards/plain-to-seen/signed-in.mjs <folder> [--only=camps] [--themes=light,dark] */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { madeUpPeople, serveProfiles } from "../../../scripts/lib/made-up-people.mjs";
import { fullerSource } from "./fuller.mjs";
const BASE = process.env.BASE_URL.replace(/\/$/, ""), OUT = process.argv[2], arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || `--${n}=${d}`).split("=")[1].split(",").filter(Boolean);
const only = arg("only", ""), themes = arg("themes", "light");
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(), people = await madeUpPeople(browser, process.cwd(), BASE, { more: fullerSource });
const found = [];
try {
  const jobs = people.pages.filter((x) => !only.length || only.includes(x[0])).flatMap((x) => [390, 1440].flatMap((w) => themes.map((t) => [...x, w, t])));
  const work = async () => { for (let j; (j = jobs.shift());) {
    const [slug, url, w, theme] = j, phone = w === 390;
    const ctx = await browser.newContext({ storageState: people.state, viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 2, reducedMotion: "reduce", serviceWorkers: "block" }), page = await ctx.newPage(), said = [];
    await ctx.addInitScript((t) => localStorage.setItem("tt:theme", t), theme);
    await serveProfiles(ctx, BASE);
    page.on("pageerror", (e) => said.push(String(e).slice(0, 120)));
    page.on("requestfailed", (r) => { if (r.url().startsWith(people.svc.api)) said.push(`${r.failure().errorText} ${r.url().slice(people.svc.api.length)}`); });
    page.on("response", (r) => { if (r.url().startsWith(people.svc.api) && r.status() >= 400) said.push(`${r.status()} ${new URL(r.url()).pathname}`); });
    try {
      await page.goto(BASE + url, { waitUntil: "load", timeout: 25000 });
      for (let n = -1, same = 0, i = 0; i < 30 && same < 4; i++) { await page.waitForTimeout(300); const k = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.length); same = k === n ? same + 1 : 0; n = k; }
      await page.addStyleTag({ content: "[data-tab-bar],.tab-bar{display:none!important}" });
      const at = await page.evaluate(() => { const f = document.querySelector(".site-footer"), m = document.querySelector("main"); return { foot: Math.min(f ? f.getBoundingClientRect().top : 9e9, m ? [...m.querySelectorAll("*")].reduce((y, e) => (e.checkVisibility() && e.childElementCount === 0 ? Math.max(y, e.getBoundingClientRect().bottom) : y), 0) + 24 : 9e9), wide: document.documentElement.scrollWidth > innerWidth }; });
      found.push({ slug, w, theme, wide: at.wide, said });
      await page.screenshot({ path: join(OUT, `${slug}-${w}-${theme}.jpg`), type: "jpeg", quality: 78, fullPage: true, clip: { x: 0, y: 56, width: w, height: Math.min(phone ? 2400 : 1500, Math.max(300, at.foot - 56)) } });
    } catch (e) { found.push({ slug, w, theme, fault: String(e).slice(0, 160) }); }
    await ctx.close();
  } };
  await Promise.all([1, 2, 3, 4].map(work));
} finally { await browser.close(); people.svc.stop(); }
writeFileSync(join(OUT, "found.json"), JSON.stringify(found, null, 1));
for (const f of found) if (f.fault || f.wide || f.said.length) console.log(f.slug, f.w, f.theme, f.fault || "", f.wide ? "WIDE" : "", [...new Set(f.said || [])].join("; "));
console.log(`${found.length} pictures`);
process.exit(0);
