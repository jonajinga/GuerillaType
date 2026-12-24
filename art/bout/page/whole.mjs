/* Counts the flashing of the trial's games as scripts/check-boss-flash.mjs
   does the site's: whole rounds, on a clock of the script's own, one frame
   for each sixtieth of a second however long the drawing takes, with the
   picture at its fullest and chance from a seed.
     node art/bout/page/whole.mjs <page.html> "raid0 1440 900 60 1 strong" ...
   (game and place, the window, wpm, seed, and typist; one who is struck
   answers no wind-up, and in Tug of War types nothing half the time).
   MAP=file.png draws the worst second: six moments, and on the first the
   points that went through three or more. */
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
import { counter as plain } from "../../../scripts/lib/flash.mjs";
import { writeFileSync } from "node:fs";
const counter = plain.toString().replace("sum(secs) {", "map(at) { return L.times.map((l) => l.filter((t) => t >= at && t < at + 1).length >> 1); }, sum(secs) {");
const [, , page, ...asked] = process.argv, b = await chromium.launch(); let bad = 0;
const clock = () => {
  window.__ttFullShow = true; const V = (window.__V = { on: false, t: 0, q: [], raf: [], id: 1e6 }), P = performance.now.bind(performance), T = window.setTimeout.bind(window), CT = window.clearTimeout.bind(window), I = window.setInterval.bind(window), CI = window.clearInterval.bind(window), R = window.requestAnimationFrame.bind(window);
  performance.now = () => (V.on ? V.t : P()); V.rest = () => new Promise((r) => T(r)); V.start = () => { V.t = P(); V.on = true; };
  const add = (f, ms, every) => { const id = ++V.id; V.q.push({ id, f, at: V.t + Math.max(1, ms || 0), every }); return id; }, drop = (id) => { V.q = V.q.filter((x) => x.id !== id); };
  window.setTimeout = (f, ms, ...a) => (V.on ? add(() => f(...a), ms) : T(f, ms, ...a)); window.setInterval = (f, ms) => (V.on ? add(f, ms, Math.max(1, ms)) : I(f, ms)); window.clearTimeout = (id) => { drop(id); CT(id); }; window.clearInterval = (id) => { drop(id); CI(id); };
  window.requestAnimationFrame = (f) => (V.on ? (V.raf.push(f), 0) : R((t) => (V.on ? V.raf.push(f) : f(t))));
  V.frame = () => { const end = V.t + 1000 / 60; for (;;) { const n = V.q.filter((x) => x.at <= end).sort((x, y) => x.at - y.at)[0]; if (!n) break; V.t = Math.max(V.t, n.at); if (n.every) n.at += n.every; else drop(n.id); n.f(); } V.t = end; for (const f of V.raf.splice(0)) f(end); };
};
async function whole(what) {
  const [g, w, h, wpm, seed, who] = what.split(" ").map((v, i) => (i && i < 5 ? Number(v) : v)), c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), errors = []; p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.addInitScript(clock); await p.goto("file://" + page + "#" + g.replace(/\d/, "")); await p.waitForTimeout(1200); await p.click(`[data-${g.startsWith("tug") ? "tug" : "boss"}="${g.slice(-1)}"]`); await p.waitForTimeout(1500);
  const r = await p.evaluate(async ([src, wpm, seed, who]) => {
    const T = window.__trial, V = window.__V, make = new Function(`return (${src})`)(); let s = seed * 7919; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
    const S = document.getElementById("stage"), z = 5, W = S.clientWidth, H = S.clientHeight, cw = Math.round(W / z), ch = Math.round(H / z), cv = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = cv.getContext("2d", { willReadFrequently: true }), f = make(cw, ch, z); x.imageSmoothingQuality = "high";
    let t = 0, frames = 0, longest = 0, was = "", ended = 0; const log = [], shots = new Map(), rest = async (n) => { for (let i = 0; i < n; i++) await V.rest(); };
    T.pace = wpm; T.onframe = (dt) => { frames++; longest = Math.max(longest, dt); T.stage.picture(x, cw, ch); const d = x.getImageData(0, 0, cw, ch); if (frames % 6 === 0) shots.set(Math.round(t * 10), d); f.see(d.data, t); };
    V.start(); T.play({ typist: true }); await rest(12);
    /* The page's typist goes no slower than 45 wpm; a slower one misses its turns. */
    const slow = () => { const q = T.round; if (!q || q.slow || wpm >= 45) return; q.slow = true; const want = q.want; let owed = 0; q.want = () => { owed += wpm / 45; if (owed < 1) return null; owed -= 1; return want(); }; };
    const sulk = () => { const q = T.round; if (!q || q.sulks || who !== "struck") return; q.sulks = true; const want = q.want; q.want = () => (q.kind === "tug" ? Math.floor(t / 4) % 2 : q.round.battle.s.wind) ? null : want(); };
    while (t < 200 && (!ended || t < ended + 7)) { t += 1 / 60; slow(); sulk(); V.frame(); if (Math.round(t * 60) % 20 === 0) await rest(1); if (T.state === "over" && !ended) ended = t; const k = T.round && T.round.hud ? T.round.hud() : null, now = k ? (T.round.kind === "tug" ? `pulls ${k.sides}, rope ${Math.round(T.round.room.rules.s.rope)}` : `${T.stage.beast.pose}, health ${Math.round(k.hp * 100)}`) : ""; if (now !== was) log.push([t, (was = now)]); }
    const sum = f.sum(t), M = f.map(sum.light.at), out = Object.assign(document.createElement("canvas"), { width: cw * 3, height: ch * 2 }), o = out.getContext("2d"); for (let i = 0; i < 6; i++) { const d = shots.get(Math.round((sum.light.at + i * 0.2) * 10)); if (d) o.putImageData(d, (i % 3) * cw, (i > 2) * ch); } M.forEach((n, i) => { if (n > 2) { o.fillStyle = n > 3 ? "#f0f" : "#ff0"; o.fillRect(i % cw, Math.floor(i / cw), 1, 1); } }); return { ...sum, url: out.toDataURL(), t, frames, longest, ended, tier: T.stage.tier, size: [W, H], then: log.filter(([a]) => a > sum.light.at - 0.3 && a < sum.light.at + 1).map(([a, v]) => `${a.toFixed(2)} ${v}`) };
  }, [counter, wpm, seed, who]);
  if (process.env.MAP) writeFileSync(process.env.MAP, Buffer.from(r.url.split(",")[1], "base64")); await c.close(); const ok = r.light.most <= 2 && r.red.most <= 2 && r.tier === 0 && r.ended && !errors.length; if (!ok) bad++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${what} (${r.size.join(" by ")}): ${r.light.most} at ${r.light.at} s, ${r.light.from}, ${r.light.next} goes one further; red ${r.red.most}; step ${r.tier}; ended at ${r.ended && r.ended.toFixed(0)} s, ${r.frames} frames in ${r.t.toFixed(0)} s, longest ${(r.longest * 1000).toFixed(0)} ms ${errors.join("; ")}`); if (!ok) for (const l of r.then) console.log("        " + l);
}
const left = asked.slice(); await Promise.all(Array.from({ length: Math.min(4, left.length) }, async () => { while (left.length) await whole(left.shift()); })); await b.close(); process.exit(bad ? 1 : 0);
