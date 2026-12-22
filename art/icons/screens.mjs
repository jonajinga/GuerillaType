/* The real pages with a style's icons put in place of today's, and the bottom bar drawn as keys.
   It changes nothing in the site: it opens the built pages (accounts on) and swaps the drawings
   in the browser. BASE_URL=http://127.0.0.1:8765 node art/icons/screens.mjs <outdir> [part] */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright"), sharp = require("sharp");
const rd = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const J = rd("./icons.json"), X = rd("./extra.json"), MA = rd("./masters.json"), BAR_CSS = readFileSync(new URL("./bar.css", import.meta.url), "utf8");
/* The masters in the place of the first drawings, the rest of the family as it was. */
J.master = { ...J.keycap, ...MA }; X.master = X.keycap;
const B = process.env.BASE_URL || "http://127.0.0.1:8765", OUT = process.argv[2], PART = process.argv[3] || "all";
mkdirSync(OUT, { recursive: true });

/* Which drawing a place takes: by its label first, since one of today's icons serves many. */
const BY_LABEL = { Race: "races", Duels: "duels", "Weekly leagues": "leagues", "Your rival": "rival", "60 seconds": "s60", "15 seconds": "s15", "Daily 50 words": "daily", "All leaderboards": "leaderboards", "Catch the Word": "catchword", "Typing Race": "typingrace", "All games": "games", "Sign in to get ranked": "signin",
  Settings: "settings", Sound: "sound", Inbox: "inbox", Messages: "messages", Stats: "stats", "Personal bests": "bests", Achievements: "achievements", Missions: "missions", Friends: "friends", Camps: "camps", Classes: "classes", Families: "families", Keyboards: "keyboards", Shop: "shop", "Your items": "items", Trades: "trades", Account: "account",
  Practice: "practice", Compete: "compete", Library: "library", Learn: "learn", You: "you", "Profile and data": "profile", "Typing test": "typingtest", "While you type": "gauge", "After a run": "afterrun", Look: "look", Reading: "reading", Keyboard: "keycap", Accessibility: "access", "Next test": "next", Share: "share" };
const BY_ICON = { "chevron-right": "chevron", "chevron-down": "down", search: "search", x: "close", "sliders-horizontal": "sliders", pin: "pin", "rotate-ccw": "restart", compass: "compass", info: "info", "log-in": "signin", check: "check", play: "play" };

function swap([J, X, st, BY_LABEL, BY_ICON, css, bar]) {
  if (css) { const s = document.createElement("style"); s.textContent = css; document.head.append(s); document.documentElement.dataset.keys = bar || ""; }
  if (st === "today") return [];
  /* The chevron at a menu row's end is drawn by the stylesheet, not by a file. */
  if (!document.getElementById("rows-chev")) { const s = document.createElement("style"), u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${J[st].chevron[16]}"/></svg>`)}")`; s.id = "rows-chev"; s.textContent = `.mc-row::after{border:0!important;transform:none!important;width:16px!important;height:16px!important;background:currentColor!important;mask:${u} center/16px no-repeat!important}`; document.head.append(s); }
  const miss = [];
  for (const e of document.querySelectorAll("svg.icon,svg.results__icon")) {
    if (e.closest("[hidden]")) continue;
    const name = ((e.getAttribute("class") || "").match(/icon--([\w-]+)/) || [])[1] || "";
    const host = e.closest("a,button,summary,label"), text = (host ? host.textContent : "").replace(/\s+/g, " ").trim();
    let id = BY_ICON[name];
    if (!id) { const k = Object.keys(BY_LABEL).filter((l) => text.startsWith(l)).sort((a, b) => b.length - a.length)[0]; id = k && BY_LABEL[k]; }
    if (!id && e.classList.contains("results__icon")) id = "down";
    if (!id) { if (e.getBoundingClientRect().width) miss.push(name + ":" + text.slice(0, 20)); continue; }
    const plain = bar === "caps" || bar === "flat";
    const w = e.getBoundingClientRect().width || 18, on = !!(host && host.hasAttribute("aria-current")), sign = BY_ICON[name] || id === "down";
    const px = w >= 24 ? 24 : (sign && w < 20) || w < 17 ? 16 : 20;
    const set = J[st][id]; let d, v = "0 0 24 24";
    if (set && px === 16) { d = set[16]; v = "0 0 16 16"; }
    else if (set && px === 20 && set[20]) { d = set[on ? "20on" : 20]; v = "0 0 20 20"; }
    else if (set) d = set[on && st !== "stamp" ? "24on" : 24]; else d = X[st][id];
    /* The stamp's mark for the page you are on: the 16 px drawing reversed out of a tile. */
    if (on && st === "stamp" && set && !plain) { d = "M-2.25-4H18.25L20-2.25V18.25L18.25 20H-2.25L-4 18.25V-2.25Z" + set[16]; v = "-4 -4 24 24"; }
    e.setAttribute("viewBox", v); e.innerHTML = `<path d="${d}" fill="currentColor" stroke="none" fill-rule="evenodd"/>`;
    e.setAttribute("fill", "currentColor"); e.setAttribute("stroke", "none");
    e.style.width = e.style.height = px + "px"; e.style.flex = "none";
    if (!sign && host && /row|link|tab|item/.test(host.className)) e.style.color = "var(--fg-0)";
  }
  return miss;
}
const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined });
async function page(w, h, theme, extra = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: "reduce", ...extra });
  await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, body: "" })));
  const p = await c.newPage(); p.theme = theme; return p;
}
const dress = async (p, st, bar = "") => { await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), p.theme); const m = await p.evaluate(swap, [J, X, st, BY_LABEL, BY_ICON, bar ? BAR_CSS : "", bar]); if (m.length) console.log("no drawing for", m.join(", ")); await p.evaluate(() => document.fonts.ready); };
const shot = async (p, name, clip) => { const buf = await p.screenshot(clip ? { clip } : {}); await sharp(buf).webp({ quality: 84 }).toFile(`${OUT}/${name}.webp`); };
const STY = ["today", "stamp", "keycap", "lamp"];
const signed = (p) => p.evaluate(() => { document.documentElement.setAttribute("data-signed-in", ""); const d = document.querySelector("#tab-bar [data-notice-dot]"); if (d) d.hidden = false; });

async function run10(p) {
  await p.goto(B + "/practice/?mode=words&words=10"); await p.waitForSelector('#tt-stage[data-state="ready"]'); await p.waitForTimeout(700); await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (const ch of t) await p.keyboard.type(ch, { delay: Math.max(75, 6000 / t.length) });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])"); await p.waitForTimeout(700);
}
async function theme(t) {
  await Promise.all(STY.map(async (st) => {
    const p = await page(390, 844, t);
    await p.goto(B + "/menu/compete/"); await p.waitForTimeout(500); await signed(p); await dress(p, st); await shot(p, `menu-${st}-${t}-390`);
    await p.click("#you-tab"); await p.waitForTimeout(500); await signed(p); await dress(p, st); await shot(p, `you-${st}-${t}-390`);
    await p.goto(B + "/settings/"); await p.waitForTimeout(500); await dress(p, st); await shot(p, `settings-${st}-${t}-390`);
    const q = await page(1440, 900, t);
    await q.goto(B + "/menu/compete/"); await q.waitForTimeout(500); await signed(q); await q.click("#section-button-you"); await q.waitForTimeout(500); await dress(q, st); await shot(q, `you-${st}-${t}-1440`, { x: 900, y: 56, width: 380, height: 600 });
    await q.goto(B + "/settings/"); await q.waitForTimeout(500); await dress(q, st); await shot(q, `settings-${st}-${t}-1440`, { x: 370, y: 56, width: 700, height: 600 });
    await q.click("#section-button-compete"); await q.waitForTimeout(500); await dress(q, st); await shot(q, `panel-${st}-${t}-1440`, { x: 170, y: 0, width: 1100, height: 412 });
    await Promise.all([[q, 1440], [p, 390]].map(async ([z, w]) => { await run10(z); await dress(z, st); await shot(z, `results-${st}-${t}-${w}`, w === 1440 ? { x: 170, y: 60, width: 1100, height: 640 } : undefined); if (w === 1440) await shot(z, `test-${st}-${t}-1440`, { x: 170, y: 80, width: 1100, height: 70 }); }));
    await p.context().close(); await q.context().close();
  }));
}
const BARS = ["today", "caps", "quiet", "long", "flat", "pressed", "owned"];
async function bars(t) {
  await Promise.all(BARS.map(async (k) => {
    for (const st of ["today", "stamp", "keycap", "lamp"]) {
      const p = await page(390, 844, t); await p.goto(B + "/menu/compete/"); await p.waitForTimeout(400); await signed(p); await p.evaluate(() => scrollTo(0, 130)); await dress(p, st, k);
      await shot(p, `bar-${k}-${st}-${t}`, { x: 0, y: 700, width: 390, height: 144 });
      if (st === "keycap") {
        console.log(k, t, JSON.stringify(await p.evaluate(() => { const b = document.getElementById("tab-bar").getBoundingClientRect(); return { bar: Math.round(b.height * 10) / 10, up: Math.round(innerHeight - b.top), tabs: [...document.querySelectorAll(".tab-bar__tab")].map((e) => { const r = e.getBoundingClientRect(); return `${r.width.toFixed(0)}x${r.height.toFixed(0)}`; }).join(" ") }; })));
        await p.evaluate(() => document.documentElement.setAttribute("data-press", "library")); await shot(p, `press-${k}-${t}`, { x: 0, y: 740, width: 390, height: 104 });
        if (t === "light") {
          await p.setViewportSize({ width: 320, height: 640 }); await p.evaluate(() => document.documentElement.removeAttribute("data-press"));
          for (const big of ["", "130%", "200%"]) {
            await p.evaluate((f) => { document.documentElement.style.fontSize = f; const b = document.documentElement.dataset; if (f && b.keys !== "today") b.rows = "2"; }, big); await p.waitForTimeout(80);
            console.log(" 320", k, big || "100%", await p.evaluate(() => { const b = document.getElementById("tab-bar"); return Math.round(b.getBoundingClientRect().height) + " " + [...b.querySelectorAll(".tab-bar__label")].map((l) => `${l.textContent}:${Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight))}l${l.scrollWidth > l.clientWidth + 1 ? "CUT" : ""}`).join(" "); }));
            await shot(p, `bar320-${k}-${big ? parseInt(big) : 100}`, { x: 0, y: 500, width: 320, height: 140 });
          }
        }
        if (k === "caps" && t === "light") {
          /* A phone with no button: the bar keeps today's distance above the strip at its foot. */
          const g = await page(390, 844, t); await g.goto(B + "/menu/compete/"); await g.waitForTimeout(400); await signed(g); await dress(g, st, k); await g.addStyleTag({ content: `.tab-bar{bottom:44px!important}body::after{content:"";position:fixed;z-index:99;left:126px;bottom:8px;width:138px;height:5px;border-radius:3px;background:#111}` }); await shot(g, "safe-caps", { x: 0, y: 664, width: 390, height: 180 }); await g.context().close(); const f = await page(390, 844, t, { forcedColors: "active" }); await f.goto(B + "/menu/compete/"); await f.waitForTimeout(400); await signed(f); await dress(f, st, k); await shot(f, "forced-caps", { x: 0, y: 440, width: 390, height: 404 }); await f.context().close(); }
      }
      await p.context().close();
    }
  }));
}
if (PART === "all" || PART === "screens-light") await theme("light");
if (PART === "all" || PART === "screens-dark") await theme("dark");
if (PART === "all" || PART === "masters") await Promise.all(["light", "dark"].map(async (t) => {
  const p = await page(390, 844, t); await p.goto(B + "/menu/compete/"); await p.waitForTimeout(500); await signed(p); await dress(p, "master", "caps"); await shot(p, `m-menu-${t}`);
  await p.click("#you-tab"); await p.waitForTimeout(500); await signed(p); await dress(p, "master", "caps"); await shot(p, `m-you-${t}`); await p.context().close();
  const q = await page(1440, 900, t); await q.goto(B + "/settings/"); await q.waitForTimeout(500); await q.click("#section-button-compete"); await q.waitForTimeout(500); await dress(q, "master"); await shot(q, `m-panel-${t}`, { x: 170, y: 0, width: 1100, height: 412 }); await q.context().close();
}));
if (PART === "all" || PART === "hero") for (const t of ["light", "dark"]) { const p = await page(390, 844, t); await p.goto(B + "/menu/compete/"); await p.waitForTimeout(500); await signed(p); await dress(p, "keycap", "caps"); await shot(p, `hero-${t}`); await p.context().close(); }
if (PART === "all" || PART === "bars-light") await bars("light");
if (PART === "all" || PART === "bars-dark") await bars("dark");
await b.close();
