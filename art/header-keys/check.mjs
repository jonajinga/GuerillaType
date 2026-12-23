/* Measures the header-keys boards on the real pages of a served build.
   BASE_URL=http://127.0.0.1:8793 node art/header-keys/check.mjs */
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { chromium } from "playwright";
const here = new URL(".", import.meta.url).pathname, base = process.env.BASE_URL || "http://127.0.0.1:8793";
const read = (f) => readFileSync(here + f, "utf8");
const css = { one: ["shared", "names", "one"], two: ["shared", "two"], three: ["shared", "names", "three"] };
const sheet = (v) => css[v].map((f) => read(f + ".css")).join("");
const min = (s) => /* data-near only draws a pointed key for a picture */ s.replace(/,\[data-near\]/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
const site = readFileSync(here + "../../_site/assets/css/global.css", "utf8");
for (const v in css) { const m = min(sheet(v)); console.log(`${v}: ${m.length} bytes, ${gzipSync(site + m, { level: 9 }).length - gzipSync(site, { level: 9 }).length} more in global.css gzipped (${(gzipSync(site + m, { level: 9 }).length / 1024).toFixed(1)} KB in all)`); }
let bad = 0; const say = (ok, t) => { if (!ok) { bad++; console.log("  FAIL", t); } };
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
const page = async (v, w, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: 700 }, serviceWorkers: "block", ...o }), p = await c.newPage(); await p.goto(base + "/library/", { waitUntil: "load" }); await p.waitForTimeout(900);
  await p.addStyleTag({ content: v ? sheet(v) : "x{}" }); await p.evaluate(() => { document.documentElement.dataset.you = "letter"; const d = document.querySelector(".you-disc"); if (!d.innerHTML) d.textContent = "W"; const n = document.querySelector(".header-pic .notice-dot"); if (n) n.hidden = false; }); return p; };
/* Layout boxes, which a moved cap must not change. */
const boxes = () => JSON.stringify([...document.querySelectorAll(".site-header, .site-header__inner > *, .section-nav__item, .section-nav__button, .header-button, main")].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 100) / 100); }));
const cut = () => [...document.querySelectorAll(".section-nav__label, .header-search__label, .site-brand__name")].filter((e) => e.getClientRects().length && (e.scrollWidth > Math.ceil(e.getBoundingClientRect().width) + 1)).map((e) => e.textContent);
const hits = () => { const r = [...document.querySelectorAll(".site-header__inner > *, .section-nav__button, .header-button")].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]); const o = []; for (const [a, x] of r) for (const [c, y] of r) if (a !== c && !a.contains(c) && !c.contains(a) && x.right - y.left > 0.5 && y.right - x.left > 0.5) o.push(a.className + "/" + c.className); return o; };
const ends = () => { /* how far each cap, edge and all, stands from the header's ends */ const h = document.querySelector(".site-header").getBoundingClientRect(); return [...document.querySelectorAll(".section-nav__label")].map((e) => { const r = e.getBoundingClientRect(); return r.top - 1 >= h.top && r.bottom + parseFloat(getComputedStyle(e).getPropertyValue("--ke") || 0) <= h.bottom - 1; }).every(Boolean); };
for (const v in css) {
  for (const w of [768, 834, 1024, 1280, 1440, 1920]) {
    const was = await page(null, w), h0 = await was.evaluate(() => document.querySelector(".site-header").offsetHeight); await was.context().close();
    const p = await page(v, w), rest = await p.evaluate(boxes);
    say(await p.evaluate(() => document.querySelector(".site-header").offsetHeight) === h0, `${v} ${w}: the header's height`);
    say(!(await p.evaluate(cut)).length, `${v} ${w}: a word is cut`); const o = await p.evaluate(hits); say(!o.length, `${v} ${w}: two buttons overlap ${o}`);
    for (const q of [".section-nav__item:nth-child(1) button", ".section-nav__item:nth-child(3) button", ".header-search", ".header-pic"]) {
      await p.hover(q); await p.waitForTimeout(200); say(await p.evaluate(boxes) === rest, `${v} ${w} ${q}: pointing moves something`); say(await p.evaluate(ends), `${v} ${w} ${q}: a cap leaves the header`);
      const u = await p.evaluate((q) => { const e = document.querySelector(q), c = e.querySelector(".section-nav__label"), g = () => c ? getComputedStyle(c).translate : getComputedStyle(e, "::before").translate; e.dataset.down = ""; const d = g(); delete e.dataset.down; return d; }, q);
      if (v !== "two" || !q.includes("item")) say(/[12]px$/.test(u), `${v} ${w} ${q}: down is not at once (${u})`);
    }
    await p.context().close();
  }
  for (const o of [{ reducedMotion: "reduce" }, { off: 1 }]) { const { off, ...rest } = o, p = await page(v, 1440, rest); if (off) await p.evaluate(() => { document.documentElement.dataset.motion = "off"; });
    for (const q of [".section-nav__item:nth-child(1) button", ".header-search", ".header-pic"]) { await p.hover(q); await p.waitForTimeout(60); const t = await p.evaluate((q) => { const e = document.querySelector(q), c = e.querySelector(".section-nav__label"), s = c ? getComputedStyle(c) : getComputedStyle(e, "::before"); return s.translate + " " + s.transitionDuration + " " + s.transitionProperty; }, q); if (v !== "two" || !q.includes("item")) say(/^none/.test(t) && !/0\.0?8s|80ms/.test(t), `${v} motion off ${q}: ${t}`); } await p.context().close(); }
  /* Every theme: words on caps 4.5 to 1, the ring and the cap's outline measured. */
  const p = await page(v, 1440); let low = 99, ring = 99, at = "", rat = ""; const themes = readdirSync(here + "../../_site/assets/css/themes").filter((f) => f.endsWith(".css")).map((f) => f.slice(0, -4));
  for (const t of ["light", "dark", ...themes]) {
    if (themes.includes(t)) await p.addStyleTag({ content: readFileSync(here + `../../_site/assets/css/themes/${t}.css`, "utf8") });
    const r = await p.evaluate(async ([t, one, names]) => { document.documentElement.dataset.theme = t; document.documentElement.style.setProperty("--t-key", "0s"); document.documentElement.style.setProperty("--t-fast", "0s"); await new Promise((r) => setTimeout(r, 60));
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = (...l) => { cv.clearRect(0, 0, 1, 1); for (const c of l) { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); } return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = (c) => { const [r, g, b] = c.map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
      const bg = getComputedStyle(document.body).backgroundColor, out = [];
      for (const q of [".section-nav__item:nth-child(1) button", ".section-nav__item:nth-child(3) button", ".header-search", ".header-pic"]) for (const st of ["", "near", "down"]) { const e = document.querySelector(q); if (st) e.dataset[st] = ""; const c = e.querySelector(".section-nav__label"), s = c ? getComputedStyle(c) : getComputedStyle(e, "::before"), under = c ? getComputedStyle(document.querySelector(".section-nav__list")).backgroundColor : bg;
        /* At rest board 1 is the site as it is, and says nothing of keys. */ if (!q.includes("pic") && (st || !one || q.includes("(3)")) && (names || !q.includes("nav"))) out.push(con(rgb(bg, under, s.backgroundColor, getComputedStyle(c || e).color), rgb(bg, under, s.backgroundColor))); if (st) delete e.dataset[st]; }
      const f = document.createElement("i"); f.style.color = "var(--focus)"; document.body.append(f); const ringc = getComputedStyle(f).color, pl = getComputedStyle(document.querySelector(".section-nav__list")).backgroundColor; f.remove();
      return [Math.min(...out), Math.min(con(rgb(ringc), rgb(bg)), con(rgb(ringc), rgb(bg, pl)))].map(Number); }, [t, v === "one", v !== "two"]);
    if (r[0] < low) { low = r[0]; at = t; } if (r[1] < ring) { ring = r[1]; rat = t; }
  }
  console.log(`${v}: ${themes.length + 2} themes, lowest word on a key ${low.toFixed(2)} (${at}), lowest focus ring ${ring.toFixed(2)} (${rat})`); say(low >= 4.5, `${v}: a word under 4.5`); /* The ring is the theme's own color; a few fall under 3 to 1 on their own page already, so it is told, not judged. */ await p.context().close();
}
await b.close(); console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
