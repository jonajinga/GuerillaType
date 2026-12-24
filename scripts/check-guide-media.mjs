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
        opened as the maker opens it and its fingerprint, the shapes of its
        icons with it, is the one in the lock. When it is not, run npm run guide-shots -- --stale.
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
import { describeDifference, sameState } from "./lib/guide/fingerprint.mjs";
import { GUIDE_ALL, GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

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
const guideFile = join(SITE, GUIDE_ALL_FILE);
const html = existsSync(guideFile) ? readFileSync(guideFile, "utf8") : "";
chk(!!html, "the built guide is there", guideFile);
const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/guide-media.css"), "utf8");
const sizes = new Map();   // class -> px
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const px = /font-size:\s*(\d+(?:\.\d+)?)px/.exec(m[2]);
  if (px) for (const sel of m[1].split(",")) for (const c of sel.matchAll(/\.([\w-]+)/g)) sizes.set(c[1], Number(px[1]));
}
const toks = tokens(html);
/* What is wrong with a set of picture tags: an address that is not the lock's,
   a stale hash, no size, no lazy loading, no words. */
function pictureProblems(imgs) {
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
  return bad;
}
const pictureTags = (tk) => tk.filter((t) => t.name === "img" && !t.close && (t.attrs.class || "").includes("gw-shot__img"));
{
  const imgs = pictureTags(toks);
  chk(imgs.length >= 1, "the guide has pictures", `${imgs.length}`);
  const bad = pictureProblems(imgs);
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
/* What is wrong with the tabs of a page's tokens. */
function tabProblems(tk) {
  const roots = tk.filter((t) => !t.close && t.name === "div" && "data-gw-tabs" in t.attrs);
  const bad = [];
  roots.forEach((r, k) => {
    let depth = 0, end = tk.length;
    for (let j = tk.indexOf(r); j < tk.length; j++) {
      if (tk[j].name !== "div") continue;
      depth += tk[j].close ? -1 : 1;
      if (depth === 0) { end = j; break; }
    }
    const inside = tk.slice(tk.indexOf(r), end);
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
  return { roots, bad };
}
const dupIds = (tk) => {
  const ids = tk.filter((t) => !t.close && t.attrs.id).map((t) => t.attrs.id);
  return [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
};
{
  const { roots, bad } = tabProblems(toks);
  chk(roots.length >= 1, "the guide has tabs", `${roots.length}`);
  chk(!bad.length, "every set of tabs has two to five tabs, matching ids, and no panel hidden in the HTML", few(bad));
  const dup = dupIds(toks);
  chk(!dup.length, "no id is on the guide twice", few(dup));
}

/* The guide's articles (plans/guide-wiki.md, W2): every part of the guide is
   also a page of its own, so its pictures, tabs, charts and flow charts are
   on the article pages too, in the same markup, with the same rules. */
const articlePages = existsSync(join(SITE, "guide"))
  ? readdirSync(join(SITE, "guide"), { withFileTypes: true })
    .filter((e) => e.isDirectory() && !["topics", "a-z", "all"].includes(e.name) && existsSync(join(SITE, "guide", e.name, "index.html")))
    .map((e) => e.name)
  : [];
const articleHtml = new Map(articlePages.map((n) => [n, readFileSync(join(SITE, "guide", n, "index.html"), "utf8")]));
console.log("\nB2. the guide's articles");
{
  chk(articlePages.length >= 40, "the articles are built", `${articlePages.length}`);
  const bad = [], tabBad = [], dups = [];
  const seen = new Set(), seenFigures = { "gw-chart": 0, "gw-flow": 0 };
  let tabSets = 0, figs = 0, noAlt = 0;
  for (const [n, h] of articleHtml) {
    const tk = tokens(h);
    const imgs = pictureTags(tk);
    for (const t of imgs) seen.add(t.attrs.src);
    bad.push(...pictureProblems(imgs).map((x) => `${n}: ${x}`));
    const tp = tabProblems(tk);
    tabSets += tp.roots.length;
    tabBad.push(...tp.bad.map((x) => `${n}: ${x}`));
    dups.push(...dupIds(tk).map((x) => `${n}: ${x}`));
    tk.forEach((t, i) => {
      if (t.close || t.name !== "figure") return;
      for (const c of ["gw-chart", "gw-flow"]) if (hasClass(t, c)) {
        seenFigures[c]++; figs++;
        let depth = 0, j = i;
        for (; j < tk.length; j++) { if (tk[j].name !== "figure") continue; depth += tk[j].close ? -1 : 1; if (depth === 0) break; }
        const next = tk[j + 1];
        if (!(next && next.name === "details" && hasClass(next, "gw-alt"))) noAlt++;
      }
    });
  }
  const onGuide = new Set(pictureTags(toks).map((t) => t.attrs.src));
  const lost = [...onGuide].filter((x) => !seen.has(x));
  chk(!lost.length, "every picture on /guide/ is on an article page", few(lost));
  chk(!bad.length, "every picture on an article points at the lock, with its hash, size, lazy loading and words", few(bad));
  const guideTabs = tabProblems(toks).roots.length;
  chk(tabSets === guideTabs, "the articles hold as many sets of tabs as /guide/", `${tabSets} and ${guideTabs}`);
  chk(!tabBad.length, "every set of tabs on an article is whole", few(tabBad));
  chk(!dups.length, "no id is on an article twice", few(dups));
  const guideFigs = figures("gw-chart").length + figures("gw-flow").length;
  chk(figs === guideFigs, "the articles hold as many charts and flow charts as /guide/", `${figs} and ${guideFigs}`);
  chk(noAlt === 0, "every chart and flow chart on an article is followed by the words that say the same", `${noAlt}`);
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
    /* Three at a time, each in a context of its own. One that differs is opened
       again alone, so a busy machine never calls a true picture stale. */
    const jobs = SHOTS.filter((s) => inBuild(s, BUILD)).flatMap((shot) => shot.sizes.flatMap((size) => THEMES.map((theme) => ({ shot, size, theme, key: keyOf(shot.name, size, theme) })))).filter((j) => lock[j.key]);
    const compare = async (j) => {
      const o = await openShot(browser, B, j.shot, j.size, j.theme);
      try {
        const now = await o.fp(), was = lock[j.key].fp?.[BUILD];
        return !was ? `${j.key}: the lock has no fingerprint for this build` : sameState(was, now) ? "" : `${j.key}: ${describeDifference(was, now)}`;
      } finally { await o.ctx.close(); }
    };
    const queue = [...jobs], again = [];
    await Promise.all([1, 2, 3].map(async () => { for (let j; (j = queue.shift());) if (await compare(j).catch(() => "unread")) again.push(j); }));
    for (const j of again) { const said = await compare(j); if (said) wrong.push(said); }
    n = jobs.length;
    chk(n >= 2, "pictures were compared", `${n}`);
    chk(!wrong.length, "each picture shows its page as it is now", `${few(wrong, 3)}. Run npm run guide-shots -- --stale`);

    /* An icon drawn anew in the same place is seen, however it comes to the
       page: in it (the tour's bar at the foot, missed once), from the sprite, which
       only closed menus use today and so is put on the page here, and by a
       stylesheet's mask. */
    const anew = (body) => body.replace(/ d="[^"]*"/g, ' d="M1 1h18v18H1z"');
    for (const [how, name, size, icon, redraw] of [
      ["the sprite", "wordlists", "phone", "practice", (o) => o.ctx.route("**/menu-icons.svg*", async (r) => { const q = await r.fetch(); return r.fulfill({ response: q, body: (await q.text()).replace(/<symbol id="practice"[\s\S]*?<\/symbol>/, anew) }); })],
      ["the page", "tour", "phone", "practice", (o) => o.page.evaluate(() => document.querySelectorAll("#tab-bar .icon--on.icon--practice path").forEach((e) => e.setAttribute("d", "M1 1h18v18H1z")))],
      ["a stylesheet", "wordlists", "phone", "outside", (o) => o.ctx.route("**/icons/outside.svg*", async (r) => { const q = await r.fetch(); return r.fulfill({ response: q, body: anew(await q.text()) }); })],
    ]) {
      const o = await openShot(browser, B, SHOTS.find((s) => s.name === name), size, "light");
      try {
        if (how === "the sprite") await o.page.evaluate(() => document.querySelector("main h1").insertAdjacentHTML("beforeend", '<svg class="icon" width="20" height="20"><use href="/assets/img/menu-icons.svg#practice"/></svg>')).then(() => o.page.waitForFunction(() => { const u = document.querySelector("main h1 use"); return !!u && u.getBBox().width > 0; }));
        const was = await o.fp(), again = await o.fp(); await redraw(o); const now = await o.fp(), said = describeDifference(was, now);
        chk(sameState(was, again) && !sameState(was, now) && new RegExp(`icons drawn anew, new or gone: .*\\b${icon}\\b`).test(said), `an icon of ${how}, drawn anew, makes its picture stale and is named`, said);
      } finally { await o.ctx.close(); }
    }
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
      await page.goto(B + GUIDE_ALL, { waitUntil: "networkidle" });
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
  /* An article that has tabs: they come ready, an arrow key moves between
     them, a picture for the theme in use is fetched and no page error. */
  {
    const withTabs = articlePages.filter((n) => /data-gw-tabs/.test(articleHtml.get(n)));
    chk(withTabs.length >= 1, "an article has tabs", `${withTabs.length}`);
    for (const [label, viewport, mobile] of sizesD) {
      const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, colorScheme: "light", reducedMotion: "reduce", serviceWorkers: "block" });
      await ctx.addInitScript(() => { try { localStorage.setItem("tt:theme", "light"); localStorage.setItem("gt:help", "off"); } catch (e) {} });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const bad = [];
      for (const n of withTabs) {
        /* Ready when the tabs say so: networkidle waited half a second on
           each of 55 articles at two sizes, past the release run's 15
           minutes once the guide grew. */
        await page.goto(`${B}/guide/${n}/`, { waitUntil: "domcontentloaded" });
        await page.waitForSelector("[data-gw-tabs][data-ready]", { timeout: 10000 }).catch(() => {});
        const t = await page.evaluate(() => {
          const root = document.querySelector("[data-gw-tabs]");
          const tabs = [...root.querySelectorAll("[role=tab]")];
          return { ready: root.hasAttribute("data-ready"), n: tabs.length, sel: tabs.findIndex((x) => x.getAttribute("aria-selected") === "true") };
        });
        if (!(t.ready && t.n >= 2 && t.sel >= 0)) { bad.push(`${n}: ${JSON.stringify(t)}`); continue; }
        const tab = page.locator("[data-gw-tabs] [role=tab]").nth(t.sel);
        await tab.scrollIntoViewIfNeeded();
        await tab.focus();
        await page.keyboard.press("ArrowRight");
        const ok = await page.evaluate((from) => {
          const tabs = [...document.querySelector("[data-gw-tabs]").querySelectorAll("[role=tab]")];
          const sel = tabs.findIndex((x) => x.getAttribute("aria-selected") === "true");
          return sel === (from + 1) % tabs.length && document.activeElement === tabs[sel];
        }, t.sel);
        if (!ok) bad.push(`${n}: ArrowRight did not move to the next tab`);
        const sw = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        if (sw[0] > sw[1]) bad.push(`${n}: scrolls sideways, ${sw[0]} in ${sw[1]}`);
      }
      chk(!bad.length, `${label}: on an article the tabs are ready and an arrow key moves between them, with no sideways scroll`, few(bad));
      chk(!errors.length, `${label}: no page errors on the articles with tabs`, few(errors));
      await ctx.close();
    }
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, serviceWorkers: "block" });
    const page = await ctx.newPage();
    await page.goto(B + GUIDE_ALL, { waitUntil: "load" });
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
