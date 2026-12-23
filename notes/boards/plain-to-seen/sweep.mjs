/* The sweep of plans/plain-to-seen.md: every page scripts/lib/calm/pages.mjs
   knows, at 390 and 1440 px, with accounts on, with an empty profile and
   with a full one. It takes a picture of each and counts four things a
   person looks for afterward: label and figure in plain rows, a lone
   underlined link standing as an action, heavy buttons of equal weight, and
   the height. The counts only say where to look.

     BASE_URL=http://127.0.0.1:8765 node notes/boards/plain-to-seen/sweep.mjs <folder> [--only=coach,stats] */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { PAGES } from "../../../scripts/lib/calm/pages.mjs";
import { heavySeedSource } from "../../../scripts/lib/heavy-profile.mjs";
import { fullerSource } from "./fuller.mjs";

const BASE = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const OUT = process.argv[2];
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
mkdirSync(OUT, { recursive: true });
/* The reports of Stats that pages.mjs has no line for. */
const REPORTS = ["progress", "keys-and-fingers", "letters-and-words", "runs-and-bests", "games", "achievements"].map((id) => ({ slug: `stats-${id}`, url: `/stats/#${id}`, builds: ["on"] }));
const pages = [...PAGES, ...REPORTS].filter((p) => p.builds.includes("on") && !p.test && !p.seed && (!only.length || only.includes(p.slug)));
const browser = await chromium.launch();

/* The two profiles, made once and handed to each page as stored state. */
async function stateOf(full) {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/privacy/`, { waitUntil: "load" });
  if (full) { await p.evaluate(`(${heavySeedSource})()`); await p.evaluate(`(${fullerSource})()`); }
  await p.evaluate(() => { localStorage.setItem("tt:theme", "light"); });
  const s = await ctx.storageState({ indexedDB: true });
  await ctx.close();
  return s;
}
const states = { empty: await stateOf(false), full: await stateOf(true) };

const look = () => {
  const main = document.querySelector("main") || document.body;
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden],[inert]") && e.checkVisibility(); };
  const W = main.getBoundingClientRect().width;
  const name = (e) => (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 60);
  const rows = [...main.querySelectorAll("dl > dt, dl > div > dt, .glist__row .glist__value")].filter(shown).filter((e) => {
    const v = e.matches(".glist__value") ? e : e.nextElementSibling;
    return v && /\d/.test(v.innerText || "") && !(e.closest(".glist__row, div, dl") || e).querySelector("svg.chart, .glist__bar") && !e.closest(".ap-tiles");
  }).map(name);
  const links = [...main.querySelectorAll("a[href]")].filter(shown).filter((a) => {
    if (a.matches(".btn, .glist__row, [class*=chip]") || a.querySelector("svg, img")) return false;
    const line = getComputedStyle(a).textDecorationLine;
    const box = a.closest("p, li, div, footer, dd, td");
    return line.includes("underline") && box && (box.innerText || "").trim() === (a.innerText || "").trim();
  }).map(name);
  const heavy = [...main.querySelectorAll("a.btn, button.btn, .btn")].filter(shown).filter((b) => b.matches(".btn--primary") || (b.getBoundingClientRect().width > W * 0.6 && b.getBoundingClientRect().height > 40)).map(name);
  return { rows, links, heavy, height: Math.round(document.documentElement.scrollHeight / innerHeight * 10) / 10 };
};

const jobs = pages.flatMap((p) => ["empty", "full"].flatMap((who) => [390, 1440].map((w) => ({ p, who, w }))));
const found = [];
async function work() {
  for (let j; (j = jobs.shift());) {
    const phone = j.w === 390;
    const ctx = await browser.newContext({ viewport: { width: j.w, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone, reducedMotion: "reduce", serviceWorkers: "block", storageState: states[j.who] });
    const page = await ctx.newPage();
    const name = `${j.p.slug}-${j.who}-${j.w}`;
    try {
      await page.goto(BASE + j.p.url, { waitUntil: "load", timeout: 20000 });
      await page.waitForTimeout(700);
      await page.evaluate(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 9000); y += 800) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
      await page.waitForTimeout(250);
      found.push({ name, slug: j.p.slug, url: j.p.url, who: j.who, w: j.w, ...(await page.evaluate(look)) });
      await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 70, clip: { x: 0, y: 0, width: j.w, height: Math.min(phone ? 3000 : 2400, await page.evaluate(() => document.documentElement.scrollHeight)) }, fullPage: true });
    } catch (e) { found.push({ name, slug: j.p.slug, fault: String(e).slice(0, 160) }); }
    await ctx.close();
  }
}
await Promise.all([1, 2, 3, 4, 5, 6].map(work));
await browser.close();
writeFileSync(join(OUT, "found.json"), JSON.stringify(found, null, 1));
console.log(`${found.length} visits, ${found.filter((f) => f.fault).length} failed`);
