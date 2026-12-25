const ROOT = "/home/user/GuerillaType";
const { chromium } = await import(ROOT + "/scripts/lib/gate-browser.mjs");
const { madeUpPeople, serveProfiles } = await import(ROOT + "/scripts/lib/made-up-people.mjs");
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
const B = "http://localhost:8765", OUT = process.cwd() + "/shots"; mkdirSync(OUT, { recursive: true });
const srv = spawn("python3", ["-m", "http.server", "8765", "-d", ROOT + "/_site", "--bind", "localhost"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1500));
const browser = await chromium.launch();
const log = [];
const say = (...a) => { const s = a.map(x => typeof x === "string" ? x : JSON.stringify(x)).join(" "); log.push(s); console.log(s); };
let world;
try {
  world = await madeUpPeople(browser, ROOT, B);
  say("me", world.me.handle);
  const ctx = await browser.newContext({ storageState: world.state, serviceWorkers: "block", viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  await serveProfiles(ctx, B);
  const p = await ctx.newPage();
  p.on("pageerror", e => say("PAGEERROR", String(e).slice(0, 160)));
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const main = () => p.evaluate(() => { const m = document.querySelector("main") || document.body; const t = m.innerText.replace(/\s+/g, " ").trim(); return { words: t.split(" ").length, text: t.slice(0, 900) }; });
  const ready = () => p.waitForFunction(() => window.__tt && window.__tt.host && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => say("not ready"));
  async function typeRun() {
    const text = await p.evaluate(() => String(window.__tt && window.__tt.target));
    const t0 = Date.now();
    for (const ch of Array.from(text)) {
      if (await p.evaluate(() => document.getElementById("tt-stage") && document.getElementById("tt-stage").dataset.state === "done").catch(() => true)) break;
      await p.keyboard.type(ch); await p.waitForTimeout(95 + Math.floor(Math.random() * 70));
    }
    await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 20000 }).catch(() => say("no results"));
    const tCard = Date.now();
    await p.waitForFunction(() => { const v = document.getElementById("tt-ranked-verdict"); return v && v.dataset.state && v.dataset.state !== "wait"; }, null, { timeout: 8000 }).catch(() => {});
    say("typed", text.length, "chars in", Date.now() - t0, "ms; verdict", Date.now() - tCard, "ms after the card");
    await p.waitForTimeout(1500);
  }
  const card = () => p.evaluate(() => { const r = document.getElementById("tt-results"); if (!r) return null; const vis = e => e.checkVisibility(); return { words: r.innerText.replace(/\s+/g, " ").trim().split(" ").length, text: r.innerText.replace(/\s+/g, " ").trim().slice(0, 1200), buttons: [...r.querySelectorAll("button, a")].filter(vis).map(e => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean), verdict: (document.getElementById("tt-ranked-verdict") || {}).innerText, rating: (document.getElementById("tt-ranked-rating") || {}).innerText, focus: document.activeElement && (document.activeElement.id || document.activeElement.tagName) }; });

  // Road 1: home to a rated run, by the phone's bar.
  await p.goto(B + "/", { waitUntil: "load" }); await p.waitForTimeout(1500); await shot("r1-0-home");
  const bar = await p.evaluate(() => [...document.querySelectorAll("nav a, nav button")].filter(e => e.checkVisibility()).map(e => [(e.innerText || e.getAttribute("aria-label") || "").trim(), e.getAttribute("href")]).slice(0, 30));
  say("home bar", bar);
  await p.goto(B + "/menu/compete/", { waitUntil: "load" }); await p.waitForTimeout(1200); await shot("r1-1-compete"); say("compete page", await main());
  await p.goto(B + "/practice/?ranked=words-10", { waitUntil: "load" }); await ready(); await shot("r1-2-run-ready");
  say("run header", await p.evaluate(() => (document.querySelector("#tt-setup-line, .tt-setup, h1") || {}).innerText));
  await typeRun(); await shot("r1-3-card"); say("card1", await card());
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await shot("r1-3b-card-low");
  // One key for the next text.
  const before = await p.evaluate(() => String(window.__tt.target).slice(0, 40));
  const tN = Date.now(); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
  say("after Enter", { url: p.url(), state: await p.evaluate(() => window.__tt && window.__tt.host.dataset.state), changed: before !== await p.evaluate(() => String(window.__tt.target).slice(0, 40)), resultsHidden: await p.evaluate(() => document.getElementById("tt-results").hidden), ms: Date.now() - tN });
  await shot("r1-4-next");
  await typeRun(); await shot("r1-5-card2"); say("card2", await card());

  // Road 2: a quote and its board.
  await p.goto(B + "/practice/?ranked=quote-short", { waitUntil: "load" }); await ready(); await shot("r2-0-quote"); say("quote url", p.url(), await p.evaluate(() => String(window.__tt && window.__tt.target).length));
  await typeRun(); await shot("r2-1-quote-card"); say("quote card", await card());
  await p.keyboard.press("Enter"); await p.waitForTimeout(1500); say("quote next", { changed: true, state: await p.evaluate(() => window.__tt && window.__tt.host.dataset.state), len: await p.evaluate(() => String(window.__tt.target).length) });

  // The pages of Compete, signed in.
  for (const [n, u] of [["ranked", "/ranked/"], ["boards", "/leaderboards/"], ["board-w10", "/leaderboards/?board=words-10"], ["rating", "/rating/"], ["leagues", "/leagues/"], ["hour", "/weekly-hour/"], ["rival", "/you/rival/"], ["improved", "/most-improved/"], ["duels", "/d/"], ["race", "/race/"], ["profile", `/u/${world.me.handle}/`], ["profile-other", `/u/${world.others[0].handle}/`], ["quotes", "/quotes/"], ["stats", "/stats/"], ["camps", "/camps/"]]) {
    const t = Date.now(); await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(2200);
    await shot("pg-" + n); const m = await main();
    say("PAGE", n, Date.now() - t - 2200, "ms", m.words, "words", await p.evaluate(() => ({ links: [...document.querySelectorAll("main a")].filter(e => e.checkVisibility()).length, buttons: [...document.querySelectorAll("main button")].filter(e => e.checkVisibility()).length, primary: [...document.querySelectorAll("main .btn--primary")].filter(e => e.checkVisibility()).map(e => e.innerText.trim()), h: document.documentElement.scrollHeight })), m.text.slice(0, 600));
    await p.screenshot({ path: `${OUT}/pgfull-${n}.png`, fullPage: true });
  }
  writeFileSync(process.cwd() + "/state.json", JSON.stringify({ state: world.state, me: world.me, others: world.others.slice(0, 3) }));
} catch (e) { say("ERROR", String(e && e.stack || e).slice(0, 1500)); }
writeFileSync(process.cwd() + "/walk.log", log.join("\n"));
await browser.close(); try { world && world.svc.stop(); } catch {} srv.kill();
process.exit(0);
