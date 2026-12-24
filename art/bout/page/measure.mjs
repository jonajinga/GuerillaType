/* Measures the trial: how soon a key is seen, and how much flashes.
     node art/bout/page/measure.mjs <page.html> speed|floor|flash [boss|raid|tug]
   Speed: a phone's page, 390 by 844 at 3 pixels to one, its processor slowed
   four times from the first screen on, as a slow phone's is, a person typing 10 keys a second. A key's time is the
   browser's own, from the press to the paint that shows it.
   Flash: scripts/lib/flash.mjs on the whole stage at 60 frames a second,
   through a round typed fast, with its strikes, its breaks, and its end. */
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { counter } from "../../../scripts/lib/flash.mjs";
/* boss0 to boss4 and raid0 to raid4 are the five bosses, tug0 to tug2 the three places. */
const [, , page, what, only] = process.argv, games = only ? only.split(",") : ["boss0", "boss1", "boss2", "boss3", "boss4", "raid0", "raid1", "raid2", "raid3", "raid4", "tug0", "tug1", "tug2"], open = async (p, g) => { await p.goto("file://" + page + "#" + g.replace(/\d/, "")); await p.waitForTimeout(1200); if (/\d/.test(g)) { await p.click(`[data-${g.startsWith("tug") ? "tug" : "boss"}="${g.slice(-1)}"]`); await p.waitForTimeout(900); } }, q = (a, p) => { const s = [...a].sort((x, y) => x - y); return +(s[Math.floor(s.length * p)] ?? 0).toFixed(1); };
const b = await chromium.launch();
/* The other game on the page is put away, as in the site. */
const speed = async (g, bare) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), p = await c.newPage(); await open(p, g);
  await p.evaluate(() => { window.__ev = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "keydown") window.__ev.push(e.duration); }).observe({ type: "event", durationThreshold: 16, buffered: false }); window.__all = 0; addEventListener("keydown", () => { window.__all++; }, true); __trial.pace = 60; });
  const cdp = await c.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await p.evaluate(() => { document.getElementById("today").style.display = "none"; }); await p.waitForTimeout(3000); await p.click("#go"); await p.waitForTimeout(3600); await p.evaluate(() => { __trial.costs.length = 0; __trial.keys.length = 0; window.__fr = []; let l = performance.now(); const f = (t) => { window.__fr.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  if (bare) await p.evaluate(() => { __trial.hold = true; const f = () => { if (__trial.round) __trial.round.frame(16); requestAnimationFrame(f); }; f(); });
  for (let t0 = Date.now(), n = 0; Date.now() - t0 < 9000; n++) { const k = await p.evaluate(() => __trial.round && __trial.round.want()); if (k) await p.keyboard.press(n % 41 === 40 ? "'" : k === " " ? "Space" : k); await p.waitForTimeout(60); }
  const r = await p.evaluate(() => ({ ev: window.__ev, all: window.__all, costs: __trial.costs, keys: __trial.keys, fr: window.__fr.slice(3), tier: __trial.stage.tier })); const ev = [...r.ev, ...Array(Math.max(0, r.all - r.ev.length)).fill(16)];
  console.log(`${g}${bare ? ", with no stage at all" : ""}: ${r.all} keys; key to paint ${q(ev, 0.5)} ms at the middle, ${q(ev, 0.95)} at the slowest twentieth; a key's own work ${q(r.keys, 0.5)} and ${q(r.keys, 0.95)}; a frame's work ${q(r.costs, 0.5)} and ${q(r.costs, 0.95)}; between frames ${q(r.fr, 0.5)} and ${q(r.fr, 0.95)}; pixels, step ${r.tier}`); await c.close();
};
const flash = async (g, near) => { /* always the fullest picture */
  const [w, h] = near === "phone" ? [390, 844] : [1100, 900], c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); await p.addInitScript(() => { window.__ttFullShow = true; }); await open(p, g);
  const r = await p.evaluate(async ([src, near]) => {
    const T = window.__trial, make = new Function(`return (${src})`)(); T.pace = 100; const S = document.getElementById("stage"), W = S.clientWidth, H = S.clientHeight, z = 4, cw = Math.round(W / z), ch = Math.round(H / z), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; const f = make(cw, ch, z); let t = 0, n = 0;
    /* What is seen between two frames that came late is put down as often as
       it would have been shown, so a slow machine cannot hide a flash. */
    T.onframe = (dt) => { T.stage.picture(x, cw, ch); const d = x.getImageData(0, 0, cw, ch).data; for (const e = t + dt; t < e - 1e-6; t += Math.min(1 / 60, e - t)) f.see(d, t); n++; };
    if (near === "beaten") setTimeout(() => { const q = T.round, s = q && q.kind === "boss" && q.round.battle.s; if (s) { s.hp = Math.min(s.hp, s.hpMax * 0.2); T.stage.taken(0.2); } }, 5000);
    T.play({ typist: true, near: near === "win" ? true : near === "loss" ? false : null }); await new Promise((r) => setTimeout(r, near === "loss" ? 13000 : near === "beaten" ? 14000 : near === "win" ? 16000 : 21000)); T.onframe = null; return { ...f.sum(t), secs: +t.toFixed(1), n, state: T.state, tier: T.stage.tier };
  }, [counter.toString(), near]);
  console.log(`${g}, ${near}: light ${r.light.most} in a second at most (${Math.round(r.light.next * 100)}% of a part goes one further), red ${r.red.most}; worst at ${r.light.at} s, ${r.light.from}; ${r.n} frames in ${r.secs} s, ended ${r.state}, pixels, step ${r.tier}`); await c.close();
};
if (what === "speed") for (const g of games) await speed(g); else if (what === "floor") for (const g of games) await speed(g, true); else await Promise.all(games.flatMap((g) => (/boss/.test(g) ? ["beaten", "loss"] : /\d/.test(g) ? ["win", "loss"] : ["win", "loss", "phone"]).map((k) => [g, k])).map(([g, k]) => flash(g, k)));
await b.close();
