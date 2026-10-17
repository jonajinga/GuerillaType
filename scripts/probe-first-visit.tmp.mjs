// Temporary probe (not committed): what does a fresh visit to each page store?
import { chromium } from "playwright";
import { readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
const B = process.env.BASE_URL || "http://localhost:8768";
const site = "_site";
const pages = new Set(["/"]);
for (const d of readdirSync(site)) {
  const p = join(site, d);
  if (statSync(p).isDirectory() && existsSync(join(p, "index.html"))) pages.add("/" + d + "/");
}
const extra = (process.env.EXTRA || "").split(",").filter(Boolean);
extra.forEach((x) => pages.add(x));
const b = await chromium.launch();
let dirty = 0;
for (const path of pages) {
  if (/^\/(og|assets|u|r|api)\//.test(path)) continue;
  const ctx = await b.newContext({ serviceWorkers: "block" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  try { await p.goto(B + path, { waitUntil: "load", timeout: 20000 }); } catch (e) { console.log(path, "LOAD FAIL", String(e).slice(0, 100)); await ctx.close(); continue; }
  await p.waitForTimeout(1200);
  const ks = await p.evaluate(() => Object.keys(localStorage).sort());
  if (ks.length || errs.length) { dirty++; console.log(path, JSON.stringify(ks), errs.length ? "ERR " + errs.join(" | ").slice(0, 200) : ""); }
  await ctx.close();
}
console.log(`${pages.size} pages, ${dirty} stored something or threw`);
await b.close();
