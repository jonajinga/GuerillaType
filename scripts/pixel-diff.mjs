#!/usr/bin/env node
/* Two builds, every kind of page, pixel by pixel.

   For changes that should look like nothing at all: the stylesheet
   split (plans/app.md, building step 8), a refactor of shared markup,
   an upgrade of the CSS minifier. Serve the build before the change and
   the build after it, and this takes the same screenshots of both and
   counts the pixels that differ.

   What it photographs: one page of each kind in the sitemap (every
   section's index, and one item page from each of the large sections),
   the practice page in each of its modes, and the stats page with a
   profile that has runs in it. Each at a phone size and a desktop size,
   in the light theme and the dark one. The page is made to hold still
   first: random numbers are seeded, the clock is fixed, motion is
   reduced, fonts are waited for, and the cursor's blink is stopped.

   Usage:
     BEFORE=http://127.0.0.1:8781 AFTER=http://127.0.0.1:8782 node scripts/pixel-diff.mjs
     ONLY=stats,practice   to photograph only pages whose path holds a word
     OUT=/tmp/pixel-diff   where the screenshots and the diffs go (default)
     KEEP=1                keep the screenshots of identical pages too

   Prints one line per page that differs, with the share of its pixels
   that changed, and writes before, after and a diff image for each. It
   exits 1 if any page differs, 0 if every one is identical. It is a
   tool, not a gate: no build is compared with another on every push. */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BEFORE = (process.env.BEFORE || "").replace(/\/$/, "");
const AFTER = (process.env.AFTER || "").replace(/\/$/, "");
const OUT = process.env.OUT || "/tmp/pixel-diff";
const ONLY = (process.env.ONLY || "").split(",").map((s) => s.trim()).filter(Boolean);
if (!BEFORE || !AFTER) { console.error("Set BEFORE and AFTER to the two served builds."); process.exit(2); }

/* ---------------- the pages ---------------- */
function pagesFromSitemap() {
  const file = join(ROOT, "_site", "sitemap.xml");
  if (!existsSync(file)) return [];
  const locs = [...readFileSync(file, "utf8").matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
  const bySection = new Map();
  for (const p of locs) {
    const parts = p.split("/").filter(Boolean);
    const key = parts.length <= 1 ? p : parts[0] + "/*";
    if (!bySection.has(key)) bySection.set(key, p);   // the first of each kind
  }
  return [...bySection.values()];
}
const PRACTICE = [
  "/practice/", "/practice/?mode=words&words=25", "/practice/?mode=quote", "/practice/?mode=zen",
  "/practice/?lesson=1", "/practice/?challenge=sprint", "/practice/?drill=home-row",
];
const EXTRA = ["/", "/404.html", "/stats/#seeded"];
let pages = [...new Set([...EXTRA, ...pagesFromSitemap(), ...PRACTICE])];
if (ONLY.length) pages = pages.filter((p) => ONLY.some((w) => p.includes(w)));

const SIZES = [["phone", { width: 390, height: 844 }, true], ["desktop", { width: 1280, height: 900 }, false]];
const THEMES = ["light", "dark"];

/* ---------------- holding a page still ---------------- */
const STILL = `
  (() => {
    let s = 20261101;
    Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const FIXED = new Date("2026-11-01T15:00:00Z").getTime();
    const RealDate = Date;
    class FixedDate extends RealDate { constructor(...a) { super(...(a.length ? a : [FIXED])); } static now() { return FIXED; } }
    globalThis.Date = FixedDate;
  })();
`;
const FREEZE_CSS = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
.tt-caret,.caret{opacity:1!important}`;

/* A profile with runs in it, so the stats page draws its charts. */
const SEED = `
  (() => {
    if (!location.hash.includes("seeded")) return;
    const runs = [];
    for (let i = 0; i < 40; i++) {
      const at = new Date(Date.UTC(2026, 9, 1 + (i % 30), 9 + (i % 10))).toISOString();
      runs.push({ id: "r" + i, at, mode: i % 3 ? "time" : "words", duration: 30, len: i % 3 ? "d:30" : "w:25", lang: "en-1k",
        wpm: 40 + (i % 17) * 2, raw: 44 + (i % 17) * 2, acc: 92 + (i % 8), cons: 70 + (i % 20), chars: 150 + i, ms: 30000 });
    }
    const p = { id: "p_seed01", name: "Seed", createdAt: "2026-09-01T00:00:00.000Z", sessions: runs,
      lifetime: { sessions: runs.length, chars: 6000, ms: 1200000, streakDays: 3 }, daily: {}, achievements: ["first-session"], settings: {}, preferences: {} };
    for (const r of runs) { const d = r.at.slice(0, 10); p.daily[d] = p.daily[d] || { sessions: 0, chars: 0, timeMs: 0 }; p.daily[d].sessions++; p.daily[d].chars += r.chars; p.daily[d].timeMs += r.ms; }
    try { localStorage.setItem("tt:profiles", JSON.stringify([p])); localStorage.setItem("tt:active-profile", JSON.stringify(p.id)); } catch {}
  })();
`;

async function shoot(browser, base, path, [sizeName, viewport, mobile], theme) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
    colorScheme: theme, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.addInitScript(STILL);
  await ctx.addInitScript(SEED);
  await ctx.addInitScript(`try { localStorage.setItem("tt:theme", ${JSON.stringify(theme)}); } catch {}`);
  const page = await ctx.newPage();
  try {
    await page.goto(base + path, { waitUntil: "networkidle", timeout: 45000 });
  } catch { await page.waitForTimeout(1500); }
  await page.addStyleTag({ content: FREEZE_CSS }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForTimeout(500);
  const buf = await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" });
  await ctx.close();
  return buf;
}

async function compare(a, b) {
  const A = sharp(a), B = sharp(b);
  const [ma, mb] = await Promise.all([A.metadata(), B.metadata()]);
  const width = Math.max(ma.width, mb.width), height = Math.max(ma.height, mb.height);
  const pad = (img, m) => img.extend({ right: width - m.width, bottom: height - m.height, background: { r: 255, g: 0, b: 255, alpha: 1 } }).ensureAlpha().raw().toBuffer();
  const [ra, rb] = await Promise.all([pad(sharp(a), ma), pad(sharp(b), mb)]);
  const diff = Buffer.alloc(width * height * 4);
  let changed = 0;
  for (let i = 0; i < ra.length; i += 4) {
    const d = Math.abs(ra[i] - rb[i]) + Math.abs(ra[i + 1] - rb[i + 1]) + Math.abs(ra[i + 2] - rb[i + 2]);
    if (d > 24) { changed++; diff[i] = 255; diff[i + 1] = 0; diff[i + 2] = 0; diff[i + 3] = 255; }
    else { const g = Math.round((ra[i] + ra[i + 1] + ra[i + 2]) / 3 * 0.3 + 178); diff[i] = diff[i + 1] = diff[i + 2] = g; diff[i + 3] = 255; }
  }
  return { changed, total: width * height, sameSize: ma.width === mb.width && ma.height === mb.height, size: `${ma.width}x${ma.height} / ${mb.width}x${mb.height}`,
    diffPng: await sharp(diff, { raw: { width, height, channels: 4 } }).png().toBuffer() };
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
let differ = 0, same = 0;
const slug = (s) => s.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home";
for (const path of pages) {
  for (const size of SIZES) for (const theme of THEMES) {
    const name = `${slug(path)}--${size[0]}-${theme}`;
    const [a, b] = await Promise.all([shoot(browser, BEFORE, path, size, theme), shoot(browser, AFTER, path, size, theme)]);
    const r = await compare(a, b);
    if (r.changed === 0 && r.sameSize) { same++; if (process.env.KEEP) await sharp(b).toFile(join(OUT, name + ".png")); continue; }
    differ++;
    await sharp(a).toFile(join(OUT, name + ".before.png"));
    await sharp(b).toFile(join(OUT, name + ".after.png"));
    await sharp(r.diffPng).toFile(join(OUT, name + ".diff.png"));
    console.log(`  DIFF  ${path}  ${size[0]} ${theme}  ${(100 * r.changed / r.total).toFixed(3)}% of pixels${r.sameSize ? "" : "  size " + r.size}`);
  }
}
await browser.close();
console.log(`\n${same} identical, ${differ} different (${pages.length} pages, ${SIZES.length} sizes, ${THEMES.length} themes). Images in ${OUT}`);
process.exit(differ ? 1 : 0);
