#!/usr/bin/env node
/* check-best-fireworks: fireworks on every new personal best (the owner,
   22 November 2026).

     A. A first test is a new best: fireworks over the page, from the
        site's own copy of fireworks-js, fixed, taking no clicks, hidden
        from screen readers, and gone after a few seconds.
     B. Settings, After a run, Fireworks on a new best: there, on by
        default; turned off, a new best has none.
     C. With reduced motion, none, and the library is never fetched.
     D. A game's new best has them too (Catch the Word, through the
        game shell).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-best-fireworks.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`); };
const browser = await chromium.launch();
const ORIGIN = new URL(B).origin;

async function fresh({ reduced = false, off = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript((o) => {
    window.__ttFireworks = true;
    /* When the card came, and the frames the fireworks were there in. */
    const t = (window.__when = { card: 0, first: 0, last: 0 });
    const watch = () => {
      const now = performance.now(), r = document.getElementById("tt-results");
      if (r && !r.hidden && !t.card) t.card = now;
      if (document.querySelector(".tt-fireworks")) { t.first ||= now; t.last = now; }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  }, { off });
  const p = await ctx.newPage();
  const reqs = [];
  p.on("response", (r) => { if (/\/vendor\/fireworks-[\d.]+\//.test(r.url())) reqs.push({ url: r.url(), status: r.status() }); });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  return { ctx, p, reqs, errs };
}
async function typeTen(p) {
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
  await p.focus("#tt-input");
  await p.keyboard.type(t, { delay: 120 });
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
  await p.waitForSelector("#tt-results .results__pr", { timeout: 5000 }).catch(() => {});
}
const layer = (p) => p.evaluate(() => {
  const b = document.querySelector(".tt-fireworks");
  if (!b) return null;
  const cs = getComputedStyle(b);
  return { canvas: !!b.querySelector("canvas"), hidden: b.getAttribute("aria-hidden"), pe: cs.pointerEvents, pos: cs.position };
});

console.log("\nA. a new best");
{
  const { ctx, p, reqs, errs } = await fresh();
  await typeTen(p);
  await p.waitForSelector(".tt-fireworks canvas", { timeout: 8000 }).catch(() => {});
  const best = await p.evaluate(() => /Your first result/.test((document.querySelector("#tt-results .results__pr") || {}).textContent || ""));
  const l = await layer(p);
  chk(best, "a first test says Your first result");
  chk(!!l && l.canvas && l.hidden === "true" && l.pe === "none" && l.pos === "fixed", "fireworks over the page, fixed, taking no clicks, hidden from screen readers", JSON.stringify(l));
  chk(reqs.length >= 1 && reqs.every((r) => r.url.startsWith(ORIGIN + "/") && r.status === 200), "fireworks-js comes from the site's own copy", JSON.stringify(reqs));
  await p.waitForTimeout(3500);
  chk((await layer(p)) === null, "and they go after a few seconds");
  /* In turn (plans/motion-2.md, M4): the numbers count for 0.6 s first. A
     busy machine may make them later, never sooner. */
  const w = await p.evaluate(() => { const t = window.__when; return { after: Math.round(t.first - t.card), for: Math.round(t.last - t.first) }; });
  chk(w.after >= 550, "they wait until the card's numbers have counted", JSON.stringify(w));
  chk(w.for <= 2300, "and are over within 2.5 s of the best", JSON.stringify(w));
  chk(errs.length === 0, "no page errors", errs.join(" | "));
  await ctx.close();
}

console.log("\nB. the switch");
{
  const { ctx, p } = await fresh();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => { const i = document.getElementById("pref-bestFireworks"); return !!i && i.checked; }, null, { timeout: 10000 }).catch(() => {});
  const row = await p.evaluate(() => { const i = document.getElementById("pref-bestFireworks"); const l = i && document.querySelector('[id="pref-bestFireworks-name"], label[for="pref-bestFireworks"]'); return i ? { checked: i.checked, label: l ? l.textContent.trim() : "" } : null; });
  chk(!!row && row.checked && /Fireworks on a new best/.test(row.label), "Settings has Fireworks on a new best, on by default", JSON.stringify(row));
  await ctx.close();
}
{
  const { ctx, p, reqs } = await fresh();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => { const i = document.getElementById("pref-bestFireworks"); return !!i && i.checked; }, null, { timeout: 10000 }).catch(() => {});
  await p.evaluate(() => { const i = document.getElementById("pref-bestFireworks"); if (i.checked) i.click(); });
  await p.waitForTimeout(400);
  const saved = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences.bestFireworks; });
  chk(saved === false, "the switch turned off is saved in the profile", String(saved));
  await typeTen(p);
  await p.waitForTimeout(1500);
  chk((await layer(p)) === null && reqs.length === 0, "turned off, a new best has none, and nothing is fetched", JSON.stringify(reqs));
  await ctx.close();
}

console.log("\nC. reduced motion");
{
  const { ctx, p, reqs } = await fresh({ reduced: true });
  await typeTen(p);
  await p.waitForTimeout(1500);
  chk((await layer(p)) === null && reqs.length === 0, "with reduced motion, none, and the library is never fetched", JSON.stringify(reqs));
  await ctx.close();
}

console.log("\nD. a game");
{
  const { ctx, p, errs } = await fresh();
  const mod = await p.goto(B + "/practice/game/", { waitUntil: "load" }).then(() => true).catch(() => false);
  chk(mod, "Catch the Word opens");
  /* The shell's end, called as a best ends it: the same call the shell makes. */
  const ok = await p.evaluate(async () => { const m = await import("/assets/js/fx/best-fireworks.js"); return m.celebrateBest({ prefs: {} }); });
  await p.waitForSelector(".tt-fireworks canvas", { timeout: 8000 }).catch(() => {});
  chk(ok === true && !!(await layer(p)), "the module the game shell calls on a best draws them", String(ok));
  const shellCalls = await (await fetch(B + "/assets/js/games/shell.js")).text();
  chk(/best-fireworks\.js/.test(shellCalls), "and the game shell calls it on every game's new best");
  chk(errs.length === 0, "no page errors", errs.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
