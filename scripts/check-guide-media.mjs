#!/usr/bin/env node
/* check-guide-media: the guide's pictures, charts, flow charts and tabs
   (plans/guide-wiki.md, 2.5 and 3; the shortcodes are in
   scripts/lib/guide/shortcodes.mjs, the pictures are made by
   scripts/guide-shots.mjs).

   Node (the built site, SITE or _site):
     A. The lock (scripts/lib/guide/shots.lock.json) and the pictures:
        every picture is in src/assets/guide/shots and in the built site
        with the hash the lock records; no file there is missing from the
        lock; no picture is over its ceiling (60 KB a phone, 95 KB a
        computer).
     B. The built guide: every picture points at a lock entry, with the
        hash in its address, width, height, loading=lazy and words for
        alt; every chart and flow chart is followed by the words that say
        the same; no text in one is under 12 px; every set of tabs has two
        to five tabs whose ids match their panels, and no panel is hidden
        in the HTML; no id is on the page twice. Floors, so that an empty
        read cannot pass: a picture, a chart, a flow chart, a set of tabs.
   Browser (BASE_URL; GT_ACCOUNTS=1 for the build with accounts):
     C. Each picture in this build shows its page still: the page is
        opened as the maker opens it and its fingerprint is the one in
        the lock. When it is not, run npm run guide-shots -- --stale.
     D. The guide at 390 and 1440 px: the arrow keys move between tabs
        and show the right panel; a choice moves every list of its label
        and is kept for the visit; no horizontal scroll; the picture of
        the theme not in use is never fetched, scrolling the whole page,
        in either theme. With scripts off every panel shows.

   Usage: node scripts/check-guide-media.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-guide-media.mjs
          SITE=<folder>  the build to read (default _site) */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { chromium } from "./lib/gate-browser.mjs";
import { readLock, SHOT_DIR, SHOT_URL, THEMES, CEILING, keyOf } from "./lib/guide/lock.mjs";
import { SHOTS, inBuild } from "./lib/guide/shots.mjs";
import { openShot } from "./lib/guide/capture.mjs";
import { describeDifference } from "./lib/guide/fingerprint.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const BUILD = ACCOUNTS ? "on" : "off";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const few = (a, n = 4) => a.slice(0, n).join("; ") + (a.length > n ? `; and ${a.length - n} more` : "");
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

/* A light reader of the built page's tags: the minifier may drop quotes
   and end tags, so an attribute is read either way. */
const TAG = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
const ATTR = /([^\s"'=<>\/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
function attrsOf(s) {
  const a = {};
  for (const m of s.matchAll(ATTR)) a[m[1].toLowerCase()] = m[2] === undefined ? "" : m[2].replace(/^["']|["']$/g, "");
  return a;
}
function tokens(html) {
  const out = [];
  for (const m of html.matchAll(TAG)) out.push({ close: !!m[1], name: m[2].toLowerCase(), attrs: m[1] ? {} : attrsOf(m[3]), at: m.index, end: m.index + m[0].length });
  return out;
}
const hasClass = (t, c) => (t.attrs.class || "").split(/\s+/).includes(c);

/* ---------------------------------------------------------------- A */
console.log("\nA. the lock and the pictures");
const lock = readLock();
const entries = Object.entries(lock);
chk(entries.length >= 2, "the lock has pictures", `${entries.length}`);
const lockFiles = new Map();   // file -> { sha, key, size }
{
  const size = (p) => statSync(p).size;
  const bad = [];
  for (const [key, e] of entries) {
    const size = /-(phone|computer)-/.exec(key)?.[1];
    for (const [file, want, bytes] of [[e.file, e.sha, e.bytes], ...(e.onFile ? [[e.onFile, e.onSha, e.onBytes]] : [])]) {
      lockFiles.set(file, { sha: want, key, size });
      const src = join(SHOT_DIR, file), built = join(SITE, "assets", "guide", "shots", file);
      if (!existsSync(src)) { bad.push(`${file} is not in src/assets/guide/shots`); continue; }
      if (sha(src) !== want) bad.push(`${file} is not the picture the lock recorded`);
      if (!existsSync(built)) bad.push(`${file} is not in the built site`);
      else if (sha(built) !== want) bad.push(`${file} in the built site differs from the lock`);
      if (bytes > CEILING[size]) bad.push(`${file} is ${bytes} bytes; a ${size} picture may be ${CEILING[size]}`);
    }
  }
  chk(!bad.length, "every picture is in src and in the built site as the lock records it, under its ceiling", few(bad));
  const stray = existsSync(SHOT_DIR) ? readdirSync(SHOT_DIR).filter((f) => !lockFiles.has(f)) : [];
  chk(!stray.length, "no file in src/assets/guide/shots is missing from the lock", few(stray));
  const missingKeys = [];
  for (const shot of SHOTS) for (const z of shot.sizes) for (const t of THEMES) if (!lock[keyOf(shot.name, z, t)]) missingKeys.push(keyOf(shot.name, z, t));
  chk(!missingKeys.length, "every picture of the registry is in the lock", few(missingKeys));
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the built guide");
const guideFile = join(SITE, "guide", "index.html");
const html = existsSync(guideFile) ? readFileSync(guideFile, "utf8") : "";
chk(!!html, "the built guide is there", guideFile);
const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/guide-media.css"), "utf8");
const sizes = new Map();   // class -> px
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const px = /font-size:\s*(\d+(?:\.\d+)?)px/.exec(m[2]);
  if (px) for (const sel of m[1].split(",")) for (const c of sel.matchAll(/\.([\w-]+)/g)) sizes.set(c[1], Number(px[1]));
}
const toks = tokens(html);
{
  const imgs = toks.filter((t) => t.name === "img" && !t.close && (t.attrs.class || "").includes("gw-shot__img"));
  chk(imgs.length >= 1, "the guide has pictures", `${imgs.length}`);
  const bad = [];
  for (const t of imgs) {
    const a = t.attrs, m = /^\/assets\/guide\/shots\/([^?]+)\?v=([0-9a-f]{8})$/.exec(a.src || "");
    if (!m) { bad.push(`an address that is not a picture's: ${a.src}`); continue; }
    const rec = lockFiles.get(m[1]);
    if (!rec) bad.push(`${m[1]} is not in the lock`);
    else if (!rec.sha.startsWith(m[2])) bad.push(`${m[1]} has a stale hash in its address`);
    if (!(Number(a.width) > 0 && Number(a.height) > 0)) bad.push(`${m[1]} has no width and height`);
    if (a.loading !== "lazy") bad.push(`${m[1]} is not lazy`);
    if (!String(a.alt || "").trim()) bad.push(`${m[1]} has no alt`);
  }
  chk(!bad.length, "every picture points at the lock, with its hash, size, lazy loading and words", few(bad));
  const pairs = new Set(imgs.map((t) => (/shots\/(.+)-(light|dark)(-on)?\.webp/.exec(t.attrs.src) || []).slice(1, 2).join("")));
  const both = [...pairs].filter((p) => imgs.some((t) => t.attrs.src.includes(`/${p}-light`)) && imgs.some((t) => t.attrs.src.includes(`/${p}-dark`)));
  chk(both.length === pairs.size, "each picture comes in a light and a dark one", few([...pairs].filter((p) => !both.includes(p))));
}
function figures(cls) {
  const out = [];
  toks.forEach((t, i) => {
    if (t.close || t.name !== "figure" || !hasClass(t, cls)) return;
    let depth = 0, j = i;
    for (; j < toks.length; j++) {
      if (toks[j].name !== "figure") continue;
      depth += toks[j].close ? -1 : 1;
      if (depth === 0) break;
    }
    const next = toks[j + 1];
    out.push({ open: t, html: html.slice(t.end, toks[j]?.at ?? t.end), next });
  });
  return out;
}
for (const [cls, what] of [["gw-chart", "chart"], ["gw-flow", "flow chart"]]) {
  const fs = figures(cls);
  chk(fs.length >= 1, `the guide has a ${what}`, `${fs.length}`);
  chk(fs.every((f) => f.next && f.next.name === "details" && hasClass(f.next, "gw-alt")), `every ${what} is followed by the words that say the same`);
  const small = [];
  for (const f of fs) for (const m of f.html.matchAll(/<text\b([^>]*)>/g)) {
    const a = attrsOf(m[1]), px = Math.max(0, ...(a.class || "").split(/\s+/).map((c) => sizes.get(c) || 0));
    const inline = /font-size:\s*(\d+(?:\.\d+)?)px/.exec(a.style || "") || (a["font-size"] ? [0, a["font-size"]] : null);
    if (px < 12 || (inline && Number(inline[1]) < 12)) small.push(`${a.class || "text"} (${px}px)`);
  }
  chk(!small.length, `no text in a ${what} is under 12 px`, few([...new Set(small)]));
  chk(fs.every((f) => /<figcaption/.test(f.html) && /<svg\b[^>]*\bviewBox/.test(f.html)), `every ${what} has its drawing and its caption`);
}
{
  const roots = toks.filter((t) => !t.close && t.name === "div" && "data-gw-tabs" in t.attrs);
  chk(roots.length >= 1, "the guide has tabs", `${roots.length}`);
  const bad = [];
  roots.forEach((r, k) => {
    let depth = 0, end = toks.length;
    for (let j = toks.indexOf(r); j < toks.length; j++) {
      if (toks[j].name !== "div") continue;
      depth += toks[j].close ? -1 : 1;
      if (depth === 0) { end = j; break; }
    }
    const inside = toks.slice(toks.indexOf(r), end);
    const tabs = inside.filter((t) => !t.close && t.attrs.role === "tab");
    const panels = inside.filter((t) => !t.close && t.attrs.role === "tabpanel");
    const label = `the tabs "${inside.find((t) => t.attrs.role === "tablist")?.attrs["aria-label"] || k + 1}"`;
    if (tabs.length < 2 || tabs.length > 5) bad.push(`${label} have ${tabs.length} tabs`);
    if (panels.length !== tabs.length) bad.push(`${label} have ${panels.length} panels for ${tabs.length} tabs`);
    for (const t of tabs) {
      const p = panels.find((x) => x.attrs.id === t.attrs["aria-controls"]);
      if (!p) bad.push(`${label}: ${t.attrs.id} controls ${t.attrs["aria-controls"]}, and no panel has that id`);
      else if (p.attrs["aria-labelledby"] !== t.attrs.id) bad.push(`${label}: ${p.attrs.id} is not labelled by its tab`);
    }
    for (const p of panels) if ("hidden" in p.attrs) bad.push(`${label}: a panel is hidden in the HTML`);
  });
  chk(!bad.length, "every set of tabs has two to five tabs, matching ids, and no panel hidden in the HTML", few(bad));
  const ids = toks.filter((t) => !t.close && t.attrs.id).map((t) => t.attrs.id);
  const dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  chk(!dup.length, "no id is on the guide twice", few(dup));
}

/* ------------------------------------------------------------ C, D */
if (!B) {
  console.log("\nC and D need BASE_URL: skipped");
} else {
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
  console.log(`\nC. each picture still shows its page (build ${BUILD})`);
  {
    const wrong = [];
    let n = 0;
    for (const shot of SHOTS) {
      if (!inBuild(shot, BUILD)) continue;
      for (const size of shot.sizes) for (const theme of THEMES) {
        const key = keyOf(shot.name, size, theme), e = lock[key];
        if (!e) continue;
        const o = await openShot(browser, B, shot, size, theme);
        try {
          const now = await o.fp();
          const was = e.fp?.[BUILD];
          n++;
          if (!was) wrong.push(`${key}: the lock has no fingerprint for this build`);
          else if (was.hash !== now.hash) wrong.push(`${key}: ${describeDifference(was, now)}`);
        } finally { await o.ctx.close(); }
      }
    }
    chk(n >= 2, "pictures were compared", `${n}`);
    chk(!wrong.length, "each picture shows its page as it is now", `${few(wrong, 3)}. Run npm run guide-shots -- --stale`);
  }

  console.log("\nD. the guide at 390 and 1440 px");
  const sizesD = [["390", { width: 390, height: 844 }, true], ["1440", { width: 1440, height: 900 }, false]];
  for (const [label, viewport, mobile] of sizesD) {
    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, colorScheme: theme, reducedMotion: "reduce", serviceWorkers: "block" });
      await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); localStorage.setItem("gt:help", "off"); } catch (e) {} }, theme);
      const page = await ctx.newPage();
      const asked = [];
      page.on("request", (r) => { if (r.url().includes(SHOT_URL)) asked.push(new URL(r.url()).pathname.split("/").pop()); });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(B + "/guide/", { waitUntil: "networkidle" });
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h + 900; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(60); }
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(300);
      const other = theme === "light" ? "dark" : "light";
      chk(asked.some((f) => f.includes(`-${theme}`)), `${label} ${theme}: a picture for the theme in use was fetched`, `${asked.length} requests`);
      chk(!asked.some((f) => f.includes(`-${other}`)), `${label} ${theme}: no ${other} picture was fetched`, few(asked.filter((f) => f.includes(`-${other}`))));
      if (theme === "light") {
        const sw = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        chk(sw[0] <= sw[1], `${label}: no horizontal scroll`, `${sw[0]} wide in ${sw[1]}`);
        const t = await page.evaluate(() => {
          const root = document.querySelector("[data-gw-tabs]");
          const tabs = [...root.querySelectorAll("[role=tab]")];
          return { ready: root.hasAttribute("data-ready"), n: tabs.length, sel: tabs.findIndex((x) => x.getAttribute("aria-selected") === "true") };
        });
        chk(t.ready && t.n >= 2 && t.sel >= 0, `${label}: the tabs are ready, one chosen`, JSON.stringify(t));
        const tab = page.locator("[data-gw-tabs] [role=tab]").nth(t.sel);
        await tab.scrollIntoViewIfNeeded();
        await tab.focus();
        await page.keyboard.press("ArrowRight");
        const after = await page.evaluate((from) => {
          const root = document.querySelector("[data-gw-tabs]");
          const tabs = [...root.querySelectorAll("[role=tab]")];
          const sel = tabs.findIndex((x) => x.getAttribute("aria-selected") === "true");
          const panel = (i) => document.getElementById(tabs[i].getAttribute("aria-controls"));
          const shown = (el) => { const r = el.getBoundingClientRect(); return !el.hidden && r.width > 0 && r.height > 0; };
          return { sel, expected: (from + 1) % tabs.length, now: shown(panel(sel)), before: shown(panel(from)), focus: document.activeElement === tabs[sel], tabindex: tabs.map((x) => x.tabIndex) };
        }, t.sel);
        chk(after.sel === after.expected && after.now && !after.before && after.focus, `${label}: ArrowRight selects and shows the next panel, hides the other`, JSON.stringify(after));
        await page.keyboard.press("Home");
        const home = await page.evaluate(() => document.querySelector("[data-gw-tabs] [role=tab][aria-selected=true]") === document.querySelector("[data-gw-tabs] [role=tab]"));
        chk(home, `${label}: Home selects the first tab`);
        /* The choice is kept for the visit and moves every list of its label. */
        const chosen = () => page.evaluate(() => [...document.querySelectorAll("[data-gw-tabs]")].map((r) => (r.querySelector("[role=tab][aria-selected=true]") || {}).textContent));
        await page.locator("[data-gw-tabs] [role=tab]", { hasText: "On a computer" }).first().click();
        const moved = await chosen();
        chk(moved.length >= 2 && moved.every((n) => n === "On a computer"), `${label}: choosing On a computer moves every Device list`, JSON.stringify(moved));
        await page.reload({ waitUntil: "networkidle" });
        const kept = await chosen();
        chk(kept.every((n) => n === "On a computer"), `${label}: the choice is kept for the visit, after a reload`, JSON.stringify(kept));
        await page.locator("[data-gw-tabs] [role=tab]", { hasText: "On a phone" }).first().click();
        chk((await chosen()).every((n) => n === "On a phone"), `${label}: choosing On a phone moves them back`);
      }
      chk(!errors.length, `${label} ${theme}: no page errors`, few(errors));
      await ctx.close();
    }
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, serviceWorkers: "block" });
    const page = await ctx.newPage();
    await page.goto(B + "/guide/", { waitUntil: "load" });
    const panels = page.locator(".gw-tabs__panel");
    const n = await panels.count();
    let shown = 0;
    for (let i = 0; i < n; i++) if (await panels.nth(i).isVisible()) shown++;
    chk(n >= 2 && shown === n, "scripts off: every panel shows", `${shown} of ${n}`);
    const names = await page.locator(".gw-tabs__name").evaluateAll((els) => els.every((e) => e.getBoundingClientRect().height > 0));
    chk(names, "scripts off: every panel shows its own name");
    await ctx.close();
  }
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
