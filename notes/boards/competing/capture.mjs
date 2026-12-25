const ROOT = "/home/user/GuerillaType", OUT = "/tmp/claude-0/s/108957692445/scratchpad/cap";
const { chromium } = await import(ROOT + "/scripts/lib/gate-browser.mjs");
const { madeUpPeople, serveProfiles } = await import(ROOT + "/scripts/lib/made-up-people.mjs");
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const B = "http://localhost:8765";
const srv = spawn("python3", ["-m", "http.server", "8765", "-d", ROOT + "/_site", "--bind", "localhost"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 1500));
const browser = await chromium.launch(); let world; const log = [];
try {
  world = await madeUpPeople(browser, ROOT, B);
  const ctx = await browser.newContext({ storageState: world.state, serviceWorkers: "block", viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  await serveProfiles(ctx, B);
  const p = await ctx.newPage();
  const assets = new Set();
  p.on("response", r => { const u = new URL(r.url()); if (u.origin === B && /\.(css|woff2|svg|png|webp|jpg)$/.test(u.pathname)) assets.add(u.pathname); });
  const snap = async (name) => {
    const html = await p.evaluate(() => {
      const d = document.documentElement.cloneNode(true);
      d.querySelectorAll("script, noscript, link[rel=preload], link[rel=modulepreload], link[rel=manifest], link[rel=canonical], link[rel=alternate], meta[name^=agent], meta[property], meta[name=description], meta[name=gt-api]").forEach(e => e.remove());
      return "<!doctype html>" + d.outerHTML;
    });
    writeFileSync(`${OUT}/${name}.html`, html); log.push(`${name} ${html.length}`);
  };
  const ready = () => p.waitForFunction(() => window.__tt && window.__tt.host && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
  for (const [n, u] of [["compete", "/menu/compete/"], ["ranked", "/ranked/"], ["boards", "/leaderboards/?board=quote-short"], ["rating", "/rating/"], ["leagues", "/leagues/"], ["race", "/race/"], ["duels", "/d/"], ["profile", `/u/${world.me.handle}/`], ["hour", "/weekly-hour/"], ["home", "/"]]) {
    await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(2500); await snap(n);
  }
  await p.goto(B + "/practice/?ranked=quote-medium", { waitUntil: "load" }); await ready(); await p.waitForTimeout(800); await snap("run-ready");
  const text = await p.evaluate(() => String(window.__tt.target)); log.push("TEXT " + text);
  let i = 0; for (const ch of Array.from(text)) { if (i++ === 40) await snap("run-mid"); await p.keyboard.type(ch); await p.waitForTimeout(60 + Math.floor(Math.random() * 110)); }
  await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(2500); await snap("run-card"); await p.screenshot({ path: OUT + "/run-card.png" });
  log.push("ASSETS\n" + [...assets].sort().join("\n"));
} catch (e) { log.push("ERROR " + String(e && e.stack || e).slice(0, 1200)); }
writeFileSync(OUT + "/cap.log", log.join("\n")); console.log(log.join("\n").slice(0, 6000));
await browser.close(); try { world && world.svc.stop(); } catch {} srv.kill(); process.exit(0);
