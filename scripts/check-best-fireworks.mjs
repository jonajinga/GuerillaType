#!/usr/bin/env node
/* check-best-fireworks: the show on every new personal best (the owner,
   November 22 and December 23, 2026; assets/js/fx/best-fireworks.js).

     P. The plan (fx/best-show.js), with no browser: each deed gets its own
        step and a larger deed never a shorter show; a round number in every
        unit; one sitting; nothing opens before the number has counted;
        glows never three in a second; nothing opens over what is written;
        and every spark's color stands 3 to 1 on any ground (fx/shell-sky.js).
     A. A first test: a layer behind the card's words and buttons, taking no
        clicks and hidden from screen readers, that adds nothing to the
        page's size, has sound, comes from our own files, and is gone when
        its time is up. Once for a best.
     B. The switches in Settings: the show and its sound, on by default; off,
        no show and nothing fetched, or a show with no sound; Mute all sounds
        silences it; and Settings can play one. All of it one level down
        from After a run.
     C. With less motion: one still mark behind the number, no sound.
     D. A game's new best has it too (through the game shell).
     E. It ends at once, picture and sound: a key typed, the next run. The
        keys still landing as a run ends do not end it. A press on the
        card's words gives it again.
     F. The greatest show on a phone, four times slower: no frame costs
        12 ms to draw, and it ends on time.
     H. No show flashes more than three times in a second (WCAG 2.3.1):
        measured frame by frame, from a phone to a large screen, on a dark
        ground and a light one. The rule is broken when four flashes in one
        second cover a quarter of a ten-degree part of the view; the gate
        stops at a fifth, since every show has a seed of its own.
     G. Every step's sound, rendered: heard, under 0.9, and over in time.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-best-fireworks.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import * as Show from "../src/assets/js/fx/best-show.js";
import { colorsOn, contrast, writing } from "../src/assets/js/fx/shell-sky.js";
import { flashCount } from "./lib/flash-count.mjs";
import { COUNT_MS } from "../src/assets/js/fx/count-up.js";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 240) : ""}`); };

console.log("\nP. the plan");
{
  const step = (d) => Show.stepOf(d).step;
  chk(step({ now: 61, prev: 0 }) === "first" && step({ now: 82.4, prev: 80.1, top: 88, kinds: 3 }) === "best" && step({ now: 88.1, prev: 80.1, top: 88.4, kinds: 3 }) === "leap"
    && step({ now: 88.6, prev: 87.9, top: 88.4, kinds: 2 }) === "top" && step({ now: 101.2, prev: 98.7, top: 98.7 }) === "round" && step({ place: 1 }) === "place", "each deed has its own step");
  chk(step({ now: 82.4, prev: 80.1, top: 80.1, kinds: 1 }) === "best", "with one kind of test, a small best is not the fastest of all kinds");
  chk(step({ now: 101, prev: 80, top: 104, kinds: 2 }) === "leap" && step({ now: 101, prev: 0, top: 98 }) === "round", "a round number counts once, over every kind of test");
  chk(Show.roundPassed(98, 101, "wpm") === 100 && Show.roundPassed(490, 503, "cpm") === 500 && Show.roundPassed(1.9, 2.1, "wps") === 2 && Show.roundPassed(8.8, 9.2, "cps") === 9 && Show.roundPassed(5900, 6010, "wph") === 6000 && Show.roundPassed(98, 101, "") === 0, "round numbers are told in the person's own unit, and a score has none");
  const lasts = Show.STEPS.map((s) => Show.LASTS[s]);
  chk(lasts.every((v, i) => !i || v > lasts[i - 1]) && Show.LASTS.best <= 2.7 && lasts.at(-1) <= 5.6, "a larger deed has a longer show, and none is over 5.6 s", lasts.join(" "));
  const now = 1e12, rank = (s) => Show.STEPS.indexOf(s), ago = (m, s) => ({ at: now - m * 60000, rank: rank(s) });
  chk(Show.inSitting("leap", [], now) === "leap" && Show.inSitting("leap", [ago(5, "leap")], now) === "best" && Show.inSitting("leap", [ago(9, "leap"), ago(5, "leap")], now) === "first"
    && Show.inSitting("top", [ago(5, "leap")], now) === "top" && Show.inSitting("round", [ago(9, "place"), ago(5, "place")], now) === "round" && Show.inSitting("leap", [ago(31, "leap")], now) === "leap", "in one sitting, a show no larger than one before it is smaller; a larger deed is whole");
  const bad = [];
  for (const [w, h, room] of [[1440, 900, { x: 962, y: 176, w: 270, h: 170 }], [390, 844, { x: 14, y: 600, w: 362, h: 170 }]]) for (const s of Show.STEPS) for (let seed = 1; seed < 60; seed++) {
    const say = { leap: "+12.40", round: "100", place: "1st" }[s] || "";
    const p = Show.planShow(s, { w, h, fig: { x: w / 2, y: 200 }, room, say, seed });
    const shells = p.events.filter((e) => e.kind === "shell"), opens = shells.map((e) => e.t + e.lift).sort((a, b) => a - b), glows = shells.filter((e) => e.glow).map((e) => e.t + e.lift).sort((a, b) => a - b);
    if (Math.abs(opens[0] * 1000 - COUNT_MS) > 1) bad.push(`${s}: opens at ${opens[0]}`);
    if (glows.some((t, i) => i && t - glows[i - 1] < 1 / 3)) bad.push(`${s}: glows too close`);
    if (opens.at(-1) > p.lasts - 0.9) bad.push(`${s}: a shell opens ${opens.at(-1)} of ${p.lasts}`);
    if (say && !p.events.some((e) => e.kind === "write" && e.text === say)) bad.push(`${s}: writes nothing`);
    if (JSON.stringify(p) !== JSON.stringify(Show.planShow(s, { w, h, fig: { x: w / 2, y: 200 }, room, say, seed }))) bad.push(`${s}: a seed gives two shows`);
  }
  chk(!bad.length, "every plan: the first shell opens as the number lands, glows are never three in a second, and it ends in time", bad.slice(0, 3).join("; "));
  const dim = [];
  for (let r = 0; r <= 255; r += 51) for (let g = 0; g <= 255; g += 51) for (let b = 0; b <= 255; b += 51) for (const c of colorsOn([r, g, b]).colors) if (contrast(c, [r, g, b]) < 3) dim.push([r, g, b, "|", ...c].join(" "));
  chk(!dim.length, "every spark's color stands 3 to 1 on any ground", dim.slice(0, 3).join("; "));
  chk([..."0123456789+.,st"].every((c) => writing(c).signs.length === 1 && writing(c).signs[0].dots.length > 0), "the shells can write every sign they are asked for");
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log(`\n${pass} passed, ${fail} failed   (the rest needs BASE_URL)`); process.exit(fail ? 1 : 0); }
const browser = await chromium.launch();

async function fresh({ reduced = false, prefs = null, phone = false } = {}) {
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript((prefs) => {
    window.__ttFireworks = true;
    if (prefs && !localStorage.getItem("tt:profiles")) {
      localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: prefs, settings: {}, sessions: [], achievements: [] }]));
      localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
    }
    /* The sounds the show sets down: each noise and each note started, and
       how many are still to end. */
    window.__heard = { started: 0, going: 0 };
    for (const C of [AudioBufferSourceNode, OscillatorNode]) {
      const start = C.prototype.start;
      C.prototype.start = function (...a) { if (!(this.context instanceof OfflineAudioContext)) { __heard.started++; __heard.going++; this.addEventListener("ended", () => { __heard.going--; }); } return start.apply(this, a); };
    }
    /* When the card came, and the frames the layer was there in. */
    const t = (window.__when = { card: 0, first: 0, last: 0, shows: 0 });
    let had = false;
    const watch = () => {
      const now = performance.now(), r = document.getElementById("tt-results"), on = !!document.querySelector(".tt-fireworks");
      if (r && !r.hidden && !t.card) t.card = now;
      if (on) { t.first ||= now; t.last = now; if (!had) t.shows++; }
      had = on;
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  }, prefs);
  const p = await ctx.newPage();
  const reqs = [], errs = [];
  p.on("response", (r) => { if (/\/vendor\/fireworks|\/fx\/(best-(show|stage)|shell-)/.test(r.url())) reqs.push(r.url()); });
  p.on("pageerror", (e) => errs.push(String(e)));
  return { ctx, p, reqs, errs };
}
async function typeTen(p, delay = 60, last = null) {
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
  await p.focus("#tt-input");
  await p.keyboard.type(t.slice(0, -1), { delay });
  if (last) last();
  await p.keyboard.type(t.slice(-1));
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
}
const shown = (p) => p.waitForSelector(".tt-fireworks", { state: "attached", timeout: 8000 }).then(() => true, () => false);
const gone = (p, timeout = 8000) => p.waitForSelector(".tt-fireworks", { state: "detached", timeout }).then(() => true, () => false);
const layer = (p) => p.evaluate(() => {
  const b = document.querySelector(".tt-fireworks");
  if (!b) return null;
  const cs = getComputedStyle(b), card = document.getElementById("tt-results");
  return { inCard: b.parentElement === card, first: card.firstElementChild === b, z: cs.zIndex, isolated: getComputedStyle(card).isolation, hidden: b.getAttribute("aria-hidden"), pe: cs.pointerEvents, focus: b.tabIndex, canvas: b.localName };
});

async function partA() {
  const { ctx, p, reqs, errs } = await fresh();
  let early = -1;
  await typeTen(p, 60, () => { early = reqs.length; });
  const on = await shown(p);
  chk(early === 0, "A. nothing of the show is fetched before the best is made", `${early} files at the last key`);
  const l = await layer(p);
  chk(on && l && l.canvas === "canvas" && l.inCard && l.first && l.z === "-1" && l.isolated === "isolate" && l.hidden === "true" && l.pe === "none" && l.focus === -1, "A. a first test: the layer lies behind the card's words, takes no clicks and no focus, and is hidden from screen readers", JSON.stringify(l));
  const size = () => p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight].join(" "));
  const during = await size();
  await p.waitForFunction(() => window.__heard.started > 4, null, { timeout: 4000 }).catch(() => {});
  chk((await p.evaluate(() => __heard.started)) > 4, "A. it has a sound");
  const out = await gone(p);
  const w = await p.evaluate(() => { const t = window.__when; const came = Math.max(0, ...performance.getEntriesByType("resource").filter((e) => /\/fx\/(best-(show|stage)|shell-)/.test(e.name)).map((e) => e.responseEnd)); return { from: Math.round(t.first - Math.max(t.card, came)), files: Math.round(came - t.card), for: Math.round(t.last - t.first), shows: t.shows }; });
  chk(out && w.for <= Show.LASTS.first * 1000 + 300, "A. a first result's show is the small one, and goes when its time is up", JSON.stringify(w));
  chk(w.from < 600, "A. it begins with the card, or as soon as its files have come", JSON.stringify(w));
  const after = await size();
  chk(during === after, "A. the page is no wider and no taller for it", `${during}, then ${after}`);
  chk(reqs.length >= 3 && reqs.every((u) => !/vendor/.test(u) && u.startsWith(new URL(B).origin + "/")), "A. it comes from our own files alone", reqs.join(" "));
  /* A card laid out again, as a late line does, starts nothing. */
  await p.evaluate(() => window.dispatchEvent(new CustomEvent("gt:results-card")));
  await p.waitForTimeout(500);
  chk((await p.evaluate(() => __when.shows)) === 1, "A. one best, one show");
  chk(errs.length === 0, "A. no page errors", errs.join(" | "));
  await ctx.close();
}

async function partB() {
  const { ctx, p } = await fresh();
  await p.goto(B + "/settings/after-a-run/#pref-bestFireworks", { waitUntil: "load" });
  await p.waitForFunction(() => { const i = document.getElementById("pref-bestFireworks"), s = document.getElementById("pref-bestSound"); const v = document.getElementById("best-show-value"); return !!i && i.checked && !!s && s.checked && !!v && v.textContent === "On"; }, null, { timeout: 10000 }).catch(() => {});
  const row = await p.evaluate(() => ["pref-bestFireworks", "pref-bestSound"].map((id) => { const i = document.getElementById(id), l = document.getElementById(id + "-name"); return i ? `${i.checked} ${l && l.textContent.trim()}` : "missing"; }).join("; "));
  chk(row === "true Fireworks on a new best; true Sound of the fireworks", "B. Settings has the show and its sound, both on by default", row);
  await p.click("#best-preview").catch(() => {});
  const on = await shown(p);
  await p.waitForFunction(() => window.__heard.started > 4, null, { timeout: 4000 }).catch(() => {});
  chk(on && (await p.evaluate(() => __heard.started)) > 4 && await gone(p), "B. Show the fireworks plays one, with its sound, and it goes");
  await p.evaluate(() => { for (const id of ["pref-bestFireworks", "pref-bestSound"]) { const i = document.getElementById(id); if (i.checked) i.click(); } });
  const saved = await p.waitForFunction(async () => { const v = (await import("/assets/js/profiles.js")).getActive().preferences; return v.bestFireworks === false && v.bestSound === false; }, null, { timeout: 4000 }).then(() => true, () => false);
  chk(saved, "B. turned off, both are saved in the profile");
  await ctx.close();
}
async function partOff(prefs, label, want) {
  const { ctx, p, reqs } = await fresh({ prefs });
  await typeTen(p);
  const on = want.show ? await shown(p) : (await p.waitForTimeout(1500), !!(await layer(p)));
  if (want.show) await p.waitForTimeout(900);
  const started = await p.evaluate(() => __heard.started);
  chk(on === want.show && started === 0 && (want.show || reqs.length === 0), label, JSON.stringify({ on, started, reqs }));
  await ctx.close();
}

async function partC() {
  const { ctx, p } = await fresh({ reduced: true });
  await typeTen(p);
  const on = await shown(p);
  const print = () => p.evaluate(() => { const c = document.querySelector(".tt-fireworks"); return c ? c.toDataURL() : ""; });
  const one = await print();
  await p.waitForTimeout(3200);
  const two = await print(), l = await layer(p);
  chk(on && one.length > 400 && one === two && l && l.inCard && l.z === "-1", "C. with less motion, one still mark stands behind the number and does not move");
  chk((await p.evaluate(() => __heard.started)) === 0, "C. and makes no sound");
  chk(await p.locator("[data-best-again]").count() === 0, "C. and the words are no button, since nothing would play");
  await ctx.close();
}

async function partD() {
  const { ctx, p, errs } = await fresh();
  await p.goto(B + "/practice/game/", { waitUntil: "load" });
  const ok = await p.evaluate(async () => { const m = await import("/assets/js/fx/best-fireworks.js"); return m.celebrateBest({ prefs: {}, deed: { now: 40, prev: 20, unit: "" } }); });
  chk(ok === true && await shown(p), "D. the module the game shell calls on a best plays a show", String(ok));
  const shell = await (await fetch(B + "/assets/js/games/shell.js")).text(), stars = await (await fetch(B + "/assets/js/games/stars.js")).text();
  chk(/best-fireworks\.js/.test(shell) && /celebrateBest/.test(shell) && !/celebrate/.test(stars), "D. the shell calls it on every game's new best, Star Shooter's too");
  /* Two asked for at once: the second waits for the first. */
  const both = await p.evaluate(async () => {
    const m = await import("/assets/js/fx/best-fireworks.js");
    let most = 0; const id = setInterval(() => { most = Math.max(most, document.querySelectorAll(".tt-fireworks").length); }, 20);
    const place = m.celebrateBest({ prefs: {}, deed: { place: 1 } });
    const early = await Promise.race([place.then(() => "began"), new Promise((r) => setTimeout(() => r("waits"), 500))]);
    const late = await place; clearInterval(id); m.stopFireworks();
    return { early, late, most };
  });
  chk(both.early === "waits" && both.late === true && both.most === 1, "D. a first place that comes while a best is in the air waits its turn", JSON.stringify(both));
  chk(errs.length === 0, "D. no page errors", errs.join(" | "));
  await ctx.close();
}

async function partE() {
  const { ctx, p } = await fresh();
  await typeTen(p);
  await shown(p);
  /* A hand still typing as the run ends: the card holds its guard. */
  const kept = await p.evaluate(() => { const r = document.getElementById("tt-results"), had = r.hasAttribute("data-guard"); r.setAttribute("data-guard", ""); dispatchEvent(new KeyboardEvent("keydown", { key: "e", bubbles: true })); if (!had) r.removeAttribute("data-guard"); return !!document.querySelector(".tt-fireworks"); });
  chk(kept, "E. the last keys of the run do not end it");
  await p.waitForFunction(() => window.__heard.started > 4 && !document.querySelector("#tt-results[data-guard]"), null, { timeout: 4000 }).catch(() => {});
  const quiet = () => p.waitForFunction(() => window.__heard.going === 0, null, { timeout: 600 }).then(() => true, () => false);
  const before = await p.evaluate(() => __heard.going);
  await p.keyboard.press("x");
  chk((await layer(p)) === null && before > 0 && await quiet(), "E. a key typed ends the picture and the sound at once", `${before} sounds were still to come`);
  const words = p.locator("[data-best-again]");
  chk(await words.count() === 1 && /^Your first result$/.test((await words.textContent()).trim()), "E. the words on the card are a button, and keep their words");
  const box = await words.evaluate((e) => { const s = getComputedStyle(e, "::after"); return parseFloat(s.height); });
  chk(box >= 44, "E. with 44 px to press", box);
  await words.click();
  chk(await shown(p), "E. a press on them gives the show again");
  await p.evaluate(() => window.ttRestart());
  chk((await layer(p)) === null && await quiet(), "E. the next run ends it at once");
  await p.waitForTimeout(400);
  chk((await layer(p)) === null, "E. and nothing starts over the new words");
  await ctx.close();
}

async function partF() {
  const { ctx, p } = await fresh({ phone: true });
  await typeTen(p);
  await shown(p); await gone(p);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const r = await p.evaluate(async () => {
    const m = await import("/assets/js/fx/best-stage.js"), t = performance.now();
    const s = m.openStage({ host: document.getElementById("tt-results"), step: "place", say: "1st", seed: 5 });
    const whole = await s.over;
    return { whole, took: Math.round(performance.now() - t), ...s.stats };
  });
  chk(r.whole && r.p95 <= 12 && r.took <= Show.LASTS.place * 1000 + 500, "F. on a phone four times slower, a frame costs 12 ms at most to draw, 95 times in 100, and the show ends on time", JSON.stringify(r));
  await ctx.close();
}

async function partG() {
  const { ctx, p } = await fresh();
  await p.goto(B + "/404.html", { waitUntil: "load" });
  const rows = await p.evaluate(async () => {
    const A = await import("/assets/js/fx/best-show.js"), S = await import("/assets/js/fx/shell-sound.js"), out = [];
    for (const step of A.STEPS) {
      const plan = A.planShow(step, { w: 1440, h: 900, fig: { x: 720, y: 260 }, room: { x: 960, y: 180, w: 270, h: 170 }, say: { leap: "+8.05", round: "100", place: "1st" }[step] || "", seed: 5 });
      const c = new OfflineAudioContext(2, 24000 * 9, 24000);
      S.soundShow(c, plan, { t0: 0, width: 1440, level: 1 });
      const d = (await c.startRendering()).getChannelData(0);
      let peak = 0, tail = 0;
      for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); peak = Math.max(peak, v); if (i > (plan.lasts + 1.6) * 24000) tail = Math.max(tail, v); }
      out.push({ step, peak: +peak.toFixed(2), tail: +tail.toFixed(3) });
    }
    return { out, level: S.LEVEL };
  });
  chk(rows.out.every((r) => r.peak > 0.3 && r.peak < 0.9 && r.tail < 0.01) && rows.level <= 0.4, "G. every step is heard, never clips, and falls silent; the whole is set low", JSON.stringify(rows));
  await ctx.close();
}

async function partH() {
  const jobs = [];
  for (const [w, h] of [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [600, 900], [390, 844]]) {
    for (const step of ["first", "leap", "round", "place"]) jobs.push({ w, h, step, ground: [27, 27, 27], seed: w + step.length });
    jobs.push({ w, h, step: "place", ground: [244, 244, 243], seed: w });
  }
  const rows = [], all = jobs.length;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const { ctx, p } = await fresh();
    await p.goto(B + "/404.html", { waitUntil: "load" });
    let j;
    while ((j = jobs.shift())) {
      const share = await p.evaluate(async ({ w, h, step, ground, seed, count }) => {
        const A = await import("/assets/js/fx/best-show.js"), K = await import("/assets/js/fx/shell-sky.js");
        const wide = w >= 900, fig = { x: w / 2, y: wide ? 253 : 152 };
        const room = wide ? { x: w / 2 + 242, y: 176, w: Math.min(270, w / 2 - 260), h: 170 } : { x: 14, y: 595, w: w - 28, h: 163 };
        const plan = A.planShow(step, { w, h, fig, room, say: { leap: "+8.05", round: "100", place: "1st" }[step] || "", seed });
        const canvas = document.createElement("canvas"), sky = K.createShellSky(canvas, { ground }), edge = [];
        for (let i = 0; i < 150; i++) edge.push([fig.x + ((i % 25) / 25 - 0.5) * (wide ? 350 : 260), fig.y + (Math.floor(i / 25) / 5 - 0.5) * 70]);
        sky.resize(w, h); sky.load(plan, edge);
        return (0, eval)(`(${count})`)({ canvas, w, h, ground, seconds: plan.lasts, draw: (t) => sky.draw(t) });
      }, { ...j, count: flashCount.toString() });
      rows.push({ at: `${j.w} ${j.ground[0] < 99 ? "dark" : "light"} ${j.step}`, share: +share.toFixed(3) });
    }
    await ctx.close();
  }));
  rows.sort((a, b) => b.share - a.share);
  chk(rows.length === all && rows[0].share > 0 && rows[0].share < 0.2, "H. no show flashes more than three times in a second, at any size, on a dark ground or a light one", rows.slice(0, 4).map((r) => `${r.at}: ${r.share}`).join("; "));
}

console.log("\nIn the browser");
await Promise.all([partA(), partB(), partC(), partD()]);
await Promise.all([
  partE(),
  partOff({ bestFireworks: false }, "B. with the show off, a new best has none, and nothing is fetched", { show: false }),
  partOff({ bestSound: false }, "B. with its sound off, the show is silent", { show: true }),
  partOff({ soundMuted: true }, "B. with Mute all sounds on, the show is silent", { show: true }),
  partG(),
]);
await partF();
await partH();

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
