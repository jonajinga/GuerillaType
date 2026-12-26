#!/usr/bin/env node
/* All Hands (plans/crew-game.md; games/crew.js and its rules, mates, words
   and stage): gate the game as it is played.

   In Node, with no page:
     1. The words: no control begins like an order, no two settings share a
        first letter, each order names its control and setting, and every
        string passes the word filter.
     2. The rules: the first key picks; a wrong key takes the word, which
        another seat sees as three dots and never what was typed; a clean
        call rings; a control worked serves its order.
     3. The invariants, over whole runs, looked at every two seconds.
     4. The balance with the game's own three, at paces 20, 40, 80 and 110:
        a typist at the pace brings the mail in 35 to 70 runs in 100, at
        1.15 of it over 75, and no leg leaves the person with nothing to do
        for more than 12 parts in 100 of its time.
   In a browser, at 1440 and at 390:
     5. The start screen and its rule line.
     6. A key picks; a wrong key shows three dots and never the key; a
        clean call rings; a control worked moves its machine; pause.
     7. All hands, the live region (a finished call once and whole), the
        end card after a run made and a run lost, and what the profile
        keeps.
     8. Reduced motion: nothing drifts.
     9. A phone with its keyboard up, its own and the site's: two calls and a count, nothing cut,
        and the typing dots clear of the chips at the top.
    10. The frame: under 4 ms of the game's own work at the 95th percentile.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-crew.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { voyage, RULES } from "../src/assets/js/games/crew-rules.js";
import { CONTROLS, HANDS, LEGS, LINES, MATES } from "../src/assets/js/games/crew-words.js";
import { read, own, crewFor } from "../src/assets/js/games/crew-mates.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { run, cell } from "./lib/crew-sim.mjs";

if (!isMainThread) {
  parentPort.on("message", ({ pace, factor, n }) => parentPort.postMessage({ pace, factor, ...cell(pace, factor, n) }));
  await new Promise(() => {});
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const GONE = "\u00b7\u00b7\u00b7";

console.log("\n## 1. The words");
{
  const bad = [];
  for (const c of CONTROLS) {
    if ("sopt".includes(c.name[0])) bad.push(`${c.name} begins like an order`);
    if (new Set(c.settings.map((w) => w[0])).size !== c.settings.length) bad.push(`${c.name}: two settings share a first letter`);
    c.orders.forEach((o, i) => { const low = o.toLowerCase(); if (!/^[sopt]/.test(low) || !c.name.split(" ").every((w) => low.includes(w)) || !low.includes(c.settings[i])) bad.push(o); });
  }
  chk(!bad.length && CONTROLS.length >= 60, `${CONTROLS.length} controls and their orders are well formed`, bad.slice(0, 4).join(" | "));
  const strings = [];
  const walk = (x) => { if (typeof x === "string") strings.push(x); else if (x && typeof x === "object") Object.values(x).forEach(walk); };
  walk([CONTROLS.map((c) => [c.name, c.settings, c.orders]), HANDS, LEGS, LINES, MATES.map((m) => m.name)]);
  const caught = strings.filter((t) => blockedIn(t).length);
  chk(!caught.length, `${strings.length} strings pass the word filter`, caught.slice(0, 4).join(" | "));
  chk(!strings.some((t) => /[\u2013\u2014!]|\p{Extended_Pictographic}/u.test(t)), "no long dash, exclamation mark or emoji in them");
  chk(LINES.rule.split(/\s+/).length <= 14, "the rule line is at most 14 words", LINES.rule);
}

console.log("\n## 2. The rules");
{
  const g = voyage({ seats: crewFor(40).map((c) => ({ pace: c.pace, game: c.game })), deck: CONTROLS, hands: HANDS, solo: true, rand: mulberry32(5) });
  while (!g.view(0).order) g.step(0.1);
  const o = g.view(0).order;
  g.key(0, o.text[0]);
  chk(g.view(0).target?.kind === "order", "the order's first letter picks the order");
  g.letGo(0);
  const c = g.view(0).panel[0];
  g.key(0, c.name[0]);
  chk(g.view(0).target?.kind === "control" && g.view(0).target.name === c.name, "a control's first letter picks the control", c.name);
  g.key(0, c.name[1]); g.back(0);
  chk(g.view(0).target?.name === c.name && g.view(0).panel[0].typed === 1, "Backspace takes back a control's last letter");
  g.back(0);
  chk(g.view(0).target?.kind === "order" && !g.view(0).panel[0].typed, "and with none left lets it go, and the order begun is in hand again");
  {
    /* Picking: who is at the seat changes nothing here. */
    const v = voyage({ seats: crewFor(40).map((c2) => ({ pace: c2.pace, game: c2.game })), deck: CONTROLS, hands: HANDS, solo: true, rand: mulberry32(9) });
    while (!v.view(0).order) v.step(0.1);
    const text = v.view(0).order.text, first = text[0], panel = v.view(0).panel;
    const free = [..."abcdefghijklmnopqrstuvwxyz"].filter((x) => !"sopt".includes(x) && !panel.some((m) => m.name[0] === x));
    const tally = () => JSON.stringify([v.state.tally[0].score, v.view(0).order.lostWords, v.view(0).order.typed, v.view(0).target]);
    let was = tally();
    chk(free.every((x) => v.key(0, x) === "ignore" && v.key(0, x.toUpperCase()) === "ignore") && tally() === was, "a letter that names no machine does nothing and costs nothing, small or capital");
    chk([..."sopt"].filter((x) => x !== first.toLowerCase()).every((x) => v.key(0, x) === "ignore") && tally() === was, "so does a small s, o, p, or t that is not the order's own first letter");
    chk(v.key(0, first.toLowerCase()) === "bad" && tally() === was, "the small letter for the order's capital is a wrong key, takes no word, and picks nothing", first);
    for (const x of [panel[0].name[0], panel[0].name[0].toUpperCase()]) {
      const r = v.key(0, x), t = v.view(0);
      chk(r === "ok" && t.target?.name === panel[0].name && t.panel[0].typed === 1, "a machine's letter picks it, in either case, as its name's first letter", x);
      v.letGo(0);
    }
    v.key(0, first); v.key(0, text[1]);
    for (const m of panel) v.key(0, m.name[0] === text[2] ? "q" : m.name[0]);
    chk(v.view(0).target?.kind === "order", "while an order is begun every letter goes to it, a machine's letter too");
    const typed = v.view(0).order.typed;
    chk(v.pick(0, panel[1].name) && v.view(0).target.name === panel[1].name, "a machine picked by hand takes the order's place");
    v.letGo(0);
    chk(v.view(0).target?.kind === "order" && v.view(0).order.typed === typed, "and when it is let go the order is in hand again, where it was");
    for (const ch of `${panel[1].name} ${panel[1].settings[(panel[1].at + 1) % panel[1].settings.length]}`) { if (v.view(0).target?.kind === "order") v.pick(0, panel[1].name); v.key(0, ch); }
    chk(v.view(0).target?.kind === "order", "so it is after the machine is worked");
    v.letGo(0);
    const c3 = v.view(0).panel[2];
    chk(!v.view(0).target && v.key(0, c3.name[0]) === "ok" && v.view(0).target.name === c3.name, "only letting the order go (Enter) frees the letters for a machine", c3.name);
    v.letGo(0);
  }
  g.key(0, o.text[0]);
  const r = g.key(0, "7");
  const line = [1, 2, 3].map((i) => g.view(i).line.find((l) => l.caller === 0)).find(Boolean);
  chk(r === "bad" && line && line.said === GONE && !JSON.stringify(g.view(1)).includes("7\""), "a wrong key shows another seat three dots, and nothing typed", line && line.said);
  chk(g.view(0).order.lostWords.length === 1, "and marks the word in the caller's order");
  let rang = 0, clean = 0;
  for (let i = 1; i <= 8; i++) {
    const v = voyage({ seats: crewFor(40).map((c2) => ({ pace: c2.pace, game: c2.game })), deck: CONTROLS, hands: HANDS, solo: true, rand: mulberry32(i), on: (n, d) => { if (n === "ring") rang++; if (n === "call-done" && d.clean) clean++; } });
    while (!v.view(0).order) v.step(0.1);
    for (const ch of v.view(0).order.text) v.key(0, ch);
  }
  chk(clean === 8 && rang === 8, "a clean call rings its control", `${rang} of ${clean}`);
  const w = voyage({ seats: [{ pace: 40 }], deck: CONTROLS, hands: HANDS, rand: mulberry32(2) });
  while (!w.view(0).order) w.step(0.1);
  const order = w.state.orders[0];
  for (const ch of `${order.control.name} ${order.control.settings[order.setting]}`) w.key(0, ch);
  chk(w.state.worked === 1 && !w.state.orders.includes(order), "a control worked serves its order, called or not");
}

console.log("\n## 3. The invariants");
{
  const broken = new Set();
  const must = (ok, what) => { if (!ok) broken.add(what); };
  const second = (c) => c.name.split(" ")[1];
  const sharing = (p, q) => p.some((x) => q.some((y) => x !== y && second(x) === second(y)));
  let ended = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const known = new Set();
    const r = run({ pace: [20, 40, 80, 110][seed % 4], factor: seed % 3 ? 1.15 : 0.9, seed, watch: (game) => {
      const { panels, leg, orders } = game.state;
      const names = panels.flat().map((c) => c.name);
      must(new Set(names).size === names.length, "a control is on two panels");
      for (const p of panels) must(p.every((c) => !"sopt".includes(c.name[0])) && new Set(p.map((c) => c.name[0])).size === p.length, "a panel breaks the first-letter rule");
      if (leg >= 1) must(panels.some((p, i) => panels.some((q, j) => j > i && sharing(p, q))), "no near pair across panels");
      if (leg >= 2) must(panels.some((p) => sharing(p, p)), "no near pair on one panel");
      for (let i = 0; i < 4; i++) {
        must(orders.filter((o) => o.caller === i && !o.called).length <= 1, "a seat holds two orders");
        must(orders.filter((o) => o.caller === i && o.called).length <= RULES.WAITING + 1, "too many calls wait");
        must(orders.filter((o) => o.holder === i).length <= RULES.AGAINST, "too many orders against a panel");
        const v = game.view(i);
        must(v.line.length <= RULES.LINE_MOST[v.leg], "a line holds too many calls");
        const mine = orders.filter((o) => o.holder === i && o.caller !== i && (o.typed || o.lost.size));
        must(mine.every((o) => v.line.some((c) => c.id === o.id)), "a line lacks a call for its panel");
        must(!/"(holder|control|setting|decoy)":/.test(JSON.stringify(v)), "a view tells whose control a call is for");
        const two = game.view(i, { places: 2 });
        must(two.line.length <= 2 && two.line.length + two.more === v.line.length, "the fold loses a call");
      }
      for (const o of orders) if (!known.has(o.id)) { known.add(o.id); must(o.setting !== o.control.at, "an order asks for the current setting"); }
    } });
    if (r.over) ended++;
  }
  chk(!broken.size && ended === 40, "40 runs end, and every invariant holds", [...broken].join(" | "));
}

console.log("\n## 4. The balance");
{
  const jobs = [];
  for (const pace of [20, 40, 80, 110]) for (const factor of [1, 1.15]) jobs.push({ pace, factor, n: factor === 1 ? 120 : 60 });
  const done = [];
  const pool = Array.from({ length: Math.min(jobs.length, availableParallelism()) }, () => new Worker(new URL(import.meta.url)));
  await Promise.all(pool.map((w) => new Promise((ok, no) => {
    const next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else ok(); };
    w.on("message", (m) => { done.push(m); next(); });
    w.on("error", no);
    next();
  })));
  await Promise.all(pool.map((w) => w.terminate()));
  done.sort((a, b) => a.factor - b.factor || a.pace - b.pace);
  const pct = (x) => Math.round(x * 100);
  const at = done.filter((c) => c.factor === 1), quick = done.filter((c) => c.factor > 1);
  chk(at.every((c) => c.won >= 0.35 && c.won <= 0.7), "at the pace the mail comes in 35 to 70 runs in 100", at.map((c) => `${c.pace}: ${pct(c.won)}`).join(", "));
  chk(quick.every((c) => c.won > 0.75), "at 1.15 of the pace, over 75", quick.map((c) => `${c.pace}: ${pct(c.won)}`).join(", "));
  chk(at.every((c) => c.idle <= 0.12), "no leg strands the person: at the pace, at most 12 parts in 100 with nothing to do", at.map((c) => `${c.pace}: ${pct(c.idle)}`).join(", "));
}

/* PARTS=9,9c runs only those of the browser's parts (5 to 12), for work on
   one of them; a run for a release names none. */
const PARTS = (process.env.PARTS || "").split(",").map((x) => x.trim()).filter(Boolean), want = (n) => !PARTS.length || PARTS.includes(n);
if (!B) { console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 }, KEYS = { width: 390, height: 480 };
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
async function open({ view = WIDE, reduced = false, scheme = "light", rate = 1, start = true, prefs = null, mobile = view.width < 640 } = {}) {
  /* A short window stands for a phone whose own keyboard has taken its room, so
     the site's is closed there; the site's comes up in the whole of the screen. */
  if (mobile && view.height < 560) prefs = { mobileKeyboard: "off", ...prefs };
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error" && !/bunny|umami/.test(m.location()?.url || "")) errors.push(`${m.text().slice(0, 200)} ${m.location()?.url || ""}`); });
  await p.route(/bunny\.net|umami/, (r) => r.fulfill({ body: "" }));
  await p.goto(`${B}/practice/all-hands/`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  if (prefs) {
    await p.evaluate(async (x) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = { ...pr.preferences, ...x }; return pr; }); }, prefs);
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  }
  await p.evaluate((r) => {
    window.__ttGameRate = r; window.__gtLive = [];
    /* The crew's finished calls, as the game counts them while a round is played. */
    setInterval(() => { try { const x = window.__ttGame.snapshot(); if (x && x.callsDone !== undefined) window.__gtDone = x.callsDone; } catch { /* between rounds */ } }, 80);
    new MutationObserver((recs) => { for (const x of recs) for (const n of x.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(document.getElementById("gx-live"), { childList: true, subtree: true });
  }, rate);
  if (start) {
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  }
  return { ctx, p, errors };
}
const rate = (p, r) => p.evaluate((x) => { window.__ttGameRate = x; }, r);
/* One step of play from what the page tells: all hands, a control on the
   panel that is wanted, or else the order. */
/* On the site's keyboard a finger types, with Shift before a capital: keys from a
   real one put it away. */
const tapped = async (p, t) => {
  const tap = async (q) => { const at = await p.evaluate((x) => { const k = document.querySelector(x), r = k && k.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, `#tt-vkbd ${q}`); if (at) await p.touchscreen.tap(...at); };
  for (const ch of t) {
    if (ch === "\n") { await tap(".vkbd__key--return"); continue; }
    if (ch !== ch.toLowerCase()) await tap('[data-action="shift"]');
    await tap(`[data-k="${ch}"]`);
  }
};
async function turn(p, n = 60) {
  const s = await snap(p);
  if (!s || s.state !== "play" || s.over || s.rest > 0) { await p.waitForTimeout(30); return s; }
  const type = (t) => (p.taps ? tapped(p, t.slice(0, n)) : p.keyboard.type(t.slice(0, n)));
  if (s.hands && !s.hands.landed) { await type(s.hands.word.slice(s.hands.typed)); return s; }
  const found = [...s.panel.filter((c) => c.rung >= 0 && c.rung !== c.at).map((c) => ({ name: c.name, setting: c.rung })), ...own(s), ...read(s, true)];
  if (s.target?.kind === "control") {
    const c = s.panel.find((x) => x.name === s.target.name), g = found.find((x) => x.name === c.name);
    if (!g) await (p.taps ? tapped(p, "\n") : p.keyboard.press("Enter")); else await type(`${c.name} ${c.settings[g.setting]}`.slice(c.typed));
    return s;
  }
  if (s.target?.kind === "order") { if (s.order) await type(s.order.text.slice(s.order.typed)); return s; }
  if (found[0]) { const c = s.panel.find((x) => x.name === found[0].name); await type(`${c.name} ${c.settings[found[0].setting]}`); return s; }
  if (s.order) { await type(s.order.text.slice(s.order.typed)); return s; }
  await p.waitForTimeout(40);
  return s;
}
const until = async (p, ok, ms = 60000, n = 60) => { const t0 = Date.now(); let s; while (Date.now() - t0 < ms) { s = await snap(p); if (ok(s)) return s; await turn(p, n); } return null; };
/* Words cut or off the screen among the stage's own texts. */
const cut = (p) => p.evaluate(() => {
  const arena = document.getElementById("gx-arena").getBoundingClientRect(), box = document.querySelector(".gx-crew__console").getBoundingClientRect();
  const out = [];
  for (const e of document.querySelectorAll(".gx-crew p, .gx-crew .ctl-name, .gx-crew .ctl-set, .gx-crew__said, .gx-crew__who, .gx-crew__waitstate, .gx-crew__done")) {
    if (!e.textContent.trim() || getComputedStyle(e).visibility === "hidden" || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2) continue;
    const floor = e.closest(".gx-crew__console") ? box.bottom : arena.bottom;
    if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > floor + 1 || (getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 2)) out.push(e.textContent.trim().slice(0, 40));
  }
  for (const e of document.querySelectorAll(".gx-crew .ctl")) if (e.getBoundingClientRect().bottom > box.bottom + 1) out.push(`machine ${e.getAttribute("aria-label")}`);
  return out;
});

/* Every window's room for its dots (the stage draws them on the canvas)
   against the leg's name and the mail count. */
const dotsUnder = (p) => p.evaluate(() => {
  const s = window.__ttGame.snapshot(), sky = document.querySelector(".gx-crew__sky").getBoundingClientRect();
  const chips = [...document.querySelectorAll(".gx-crew__top .gx-crew__chip")].map((e) => [e.className.split(" ").pop(), e.getBoundingClientRect()]);
  const hit = [];
  (s.dots || []).forEach((d, i) => {
    const x = sky.left + d.x, y = sky.top + d.y;
    for (const [name, c] of chips) if (x < c.right && x + d.w > c.left && y < c.bottom && y + d.h > c.top) hit.push(`seat ${i + 1} under ${name}`);
  });
  return { dots: (s.dots || []).length, hit };
});

if (want("5")) {
console.log("\n## 5. The start screen");
for (const view of [WIDE, PHONE]) {
  const { ctx, p, errors } = await open({ view, start: false });
  const u = await p.evaluate(() => ({ rule: document.getElementById("gx-rule").textContent.trim(), pace: !document.getElementById("gx-pace").hidden, sound: !!document.getElementById("gx-sound"), wide: document.documentElement.scrollWidth > innerWidth, tabs: [...document.querySelectorAll(".gx-mode__label")].map((e) => e.textContent) }));
  chk(u.rule === LINES.rule && u.pace && u.sound && !u.wide && u.tabs.join() === "Mail run", `${view.width}: the rule line, the pace, the sound switch and the Mail run`, JSON.stringify(u));
  chk(!errors.length, `${view.width}: no console errors`, errors.join(" | "));
  await ctx.close();
}

}
if (want("6")) {
console.log("\n## 6. A round");
for (const [view, scheme] of [[WIDE, "light"], [PHONE, "dark"]]) {
  const tag = String(view.width), { ctx, p, errors } = await open({ view, scheme, rate: 2, prefs: { outfit: ["head-cap"] } });
  let s = await until(p, (x) => x.order && !x.target, 20000, 0);
  await rate(p, 0.01);
  s = await snap(p);
  await p.keyboard.type(s.order.text[0]);
  const t1 = (await snap(p)).target;
  await p.keyboard.press("Backspace");
  const c = s.panel[0];
  await p.keyboard.type(c.name[0]);
  const t2 = (await snap(p)).target;
  await p.keyboard.press("Backspace");
  chk(t1?.kind === "order" && t2?.name === c.name && !(await snap(p)).target, `${tag}: a key picks the order or a control, and Backspace lets go`, JSON.stringify({ t1, t2 }));
  await p.keyboard.type(s.order.text[0]);
  await p.keyboard.type("7");
  await p.waitForTimeout(150);
  const w = await p.evaluate(() => ({ gone: document.querySelectorAll(".gx-crew__sentence .gx-crew__w.is-gone").length, sentence: document.querySelector(".gx-crew__sentence").textContent, line: document.querySelector(".gx-crew__line").textContent, live: window.__gtLive.join(" ") }));
  chk(w.gone === 1 && !/7/.test(w.sentence + w.line + w.live), `${tag}: a wrong key marks the word, and the key typed shows nowhere`, JSON.stringify(w).slice(0, 200));
  await p.keyboard.type((await snap(p)).order.text.slice(1));
  await rate(p, 2);
  s = await until(p, (x) => x.order && x.order.typed === 0 && !x.target && x.waiting.length < 2 && !x.hands && !(x.fog > 0), 30000, 0);
  await rate(p, 0.01);
  const text = (await snap(p)).order.text;
  await p.keyboard.type(text);
  await p.waitForTimeout(150);
  /* A call that rang stands on its machine, or, for a mate's, as a bare clock
     along the order's foot. */
  const bars = await p.evaluate(() => [...document.querySelectorAll(".gx-crew__away .gx-crew__clock")].filter((e) => !e.hidden).length);
  const mine = await snap(p);
  chk(bars > 0 || mine.panel.some((x) => x.rung >= 0), `${tag}: a clean call rings`, `${bars} bars; ${JSON.stringify(mine.waiting)}`);
  /* A machine moves when its control is worked. */
  const panel = (await snap(p)).panel, m = panel[0], to = m.settings.findIndex((_, i) => i !== m.at);
  const look = () => p.evaluate((name) => { const e = [...document.querySelectorAll(".gx-crew .ctl")].find((x) => x.getAttribute("aria-label").startsWith(`${name},`)); return { label: e.getAttribute("aria-label"), pose: [...e.querySelectorAll("[data-m]")].map((x) => `${x.style.transform}|${x.style.opacity}`).join(";") }; }, m.name);
  const before = await look();
  await p.keyboard.type(`${m.name} ${m.settings[to]}`);
  await p.waitForTimeout(150);
  const after = await look();
  chk(after.label.includes(`at ${m.settings[to]}`) && after.pose !== before.pose, `${tag}: a control worked moves its machine`, `${before.label} to ${after.label}`);
  const o = await p.evaluate(() => document.querySelector(".gx-crew__orders").getAttribute("aria-label"));
  chk(/^Orders worked: \d+ of \d+$/.test(o), `${tag}: the orders ring has a mail mark and says what it counts`, o);
  const fig = await snap(p);
  chk(new Set(fig.heads).size === 4 && fig.figures === 4, `${tag}: four figures, no two heads alike, the person's with what is worn`, JSON.stringify({ heads: fig.heads, figures: fig.figures }));
  await p.keyboard.press("Escape");
  const t = (await snap(p)).gameMs;
  await p.waitForTimeout(400);
  const paused = await p.evaluate(() => ({ menu: !document.getElementById("gx-pause-menu").hidden, ms: window.__ttGame.snapshot().gameMs }));
  chk(paused.menu && paused.ms === t, `${tag}: pause stops the flight`);
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}

}
if (want("7")) {
console.log("\n## 7. All hands, the live region, and the end of a run");
for (const [view, scheme] of [[WIDE, "dark"], [PHONE, "light"]]) {
  const tag = String(view.width), { ctx, p, errors } = await open({ view, scheme, rate: 6 });
  /* The calls the crew finished, by their own numbers: two orders in a row can
     have the same words (4 runs in 400), and each is spoken. */
  await p.evaluate(() => { const ids = window.__gtCalls = new Set(), look = () => { for (const o of window.__ttCrew?.run?.orders || []) if (o.called && o.caller !== 0) ids.add(o.id); requestAnimationFrame(look); }; look(); });
  const h = await until(p, (x) => x.hands && !x.hands.landed, 120000, 12);
  const band = h && await p.evaluate(() => ({ shown: !document.querySelector(".gx-crew__hands").hidden, cry: document.querySelector(".gx-crew__cry").textContent, seats: document.querySelectorAll(".gx-crew__seats li").length }));
  chk(band && band.shown && band.seats === 4 && /All hands/.test(band.cry), `${tag}: all hands is called, with a place for each seat`, JSON.stringify(band));
  if (h) {
    await rate(p, 0.5);
    await p.keyboard.type((await snap(p)).hands.word);
    const landed = await p.evaluate(() => { const s = window.__ttGame.snapshot(); return s.hands ? s.hands.landed : true; });
    chk(landed, `${tag}: typing the word lands it`);
    await rate(p, 6);
  }
  const end = await until(p, (x) => x.state === "end" || x.over, 240000, 14);
  await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 30000 }).catch(() => {});
  const e = await p.evaluate(() => ({ done: window.__gtDone, live: window.__gtLive.slice(), finished: window.__gtCalls.size, title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, rows: [...document.querySelectorAll("#gx-end-card tbody tr")].map((r) => r.textContent), wide: document.documentElement.scrollWidth > innerWidth, kept: ((JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).gameStats || {}).byMode || {} }));
  const calls = e.live.filter((t) => t.includes("A call on the line")).flatMap((t) => t.match(/A call on the line for anyone: [^.]*\./g) || []);
  const whole = calls.every((t) => /: ([SOPT][a-z]+|blank)( [a-z]+){2,}\.$/.test(t));
  const odd = calls.filter((t) => !/: ([SOPT][a-z]+|blank)( [a-z]+){2,}\.$/.test(t));
  chk(calls.length >= 5 && whole && calls.length <= e.finished && !e.live.some((t) => t.includes(GONE)), `${tag}: a finished call is spoken once and whole`, `${calls.length} spoken, ${e.finished} finished; ${[...odd, ...calls].slice(0, 3).join(" ")}`);
  /* None is left unsaid. The end's own line takes the place of what was
     still waiting to be said, so the last one or two may be missing, and the count is read
     every 80 ms, so it may be one behind. */
  /* A call that rang the person's own machine is spoken by its ring alone. */
  const rings = e.live.flatMap((t) => t.match(/The [a-z ]+ rang\. Set it to [a-z]+\./g) || []).length;
  chk(e.done >= 5 && calls.length <= e.done + 1 && calls.length + rings >= e.done - 2, `${tag}: every finished call of the crew is spoken, whether the line had a place for it or not`, `${calls.length} spoken and ${rings} rings, of ${e.done} finished`);
  const m = e.kept["crew-mail"] || {};
  const made = end && /Legs made5 of 5/.test(e.stats);
  chk(made && /personal best|mail is in/i.test(e.title), `${tag}: a quick typist brings the mail in`, `${e.title}: ${e.stats}`);
  chk(e.rows.length === 4 && e.rows.filter((r) => r.includes("played by the game")).length === 3 && !e.wide, `${tag}: the card has a row for each seat, and says who the game played`, e.rows.join(" | "));
  chk(m.highScore > 0 && m.rounds === 1 && m.wins === 1 && m.topPace === 40 && m.bestCount === 5 && m.early > 0, `${tag}: the profile keeps the score, the win, the pace and the legs made`, JSON.stringify(m));
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, p } = await open({ rate: 12 });
  await p.keyboard.type("x");
  await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 90000 });
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, note: document.getElementById("gx-end-note").textContent }));
  chk(e.title === LINES.end.down, "left alone, the ship settles in the treetops", JSON.stringify(e));
  await ctx.close();
}

{
  /* Two calls in a row with the same words: the region is emptied and a new
     line written, or a screen reader would say nothing the second time. */
  const { ctx, p } = await open({ view: PHONE, rate: 2 });
  await p.waitForFunction(() => window.__ttCrew.run.orders.some((o) => o.called && o.caller !== 0 && !(o.holder === 0 && o.rang)), null, { timeout: 60000, polling: "raf" }).catch(() => {});
  await rate(p, 0.01);
  await p.waitForTimeout(600);
  const said = await p.evaluate(async () => {
    /* Not one that rang the person's own machine: that is heard by its ring. */
    const { run, tell } = window.__ttCrew, order = run.orders.find((o) => o.called && o.caller !== 0 && !(o.holder === 0 && o.rang)), region = document.getElementById("gx-live"), seen = [];
    if (!order) return null;
    const watch = new MutationObserver((list) => { for (const m of list) { if (m.removedNodes.length && !region.textContent) seen.push("empty"); for (const n of m.addedNodes) if (n.textContent.trim()) seen.push(n.textContent); } });
    watch.observe(region, { childList: true, subtree: true });
    for (let i = 0; i < 2; i++) { tell("call-done", { order, clean: true }); await new Promise((r) => setTimeout(r, 600)); }
    watch.disconnect();
    return seen;
  });
  /* Another call may finish between the two, and is spoken too. */
  const lines = (said || []).filter((x) => x.includes("A call on the line")), twin = lines.find((x, i) => lines.indexOf(x) !== i), at = (said || []).flatMap((x, i) => (x === twin ? [i] : []));
  chk(at.length === 2 && said.slice(at[0] + 1, at[1]).includes("empty"), "a second call with the same words is a new line in an emptied region", JSON.stringify(said));
  await ctx.close();
}

}
if (want("8")) {
console.log("\n## 8. Reduced motion");
{
  const still = async (reduced) => {
    const { ctx, p, errors } = await open({ reduced });
    await p.waitForTimeout(1500);
    const shot = () => p.evaluate(() => { const c = document.querySelector(".gx-crew__sky"); const d = document.createElement("canvas"); d.width = c.width; d.height = Math.round(c.height * 0.2); d.getContext("2d").drawImage(c, 0, 0); return d.toDataURL(); });
    const a = await shot(); await p.waitForTimeout(1500); const b = await shot();
    await ctx.close();
    return { same: a === b, errors };
  };
  const [r, m] = [await still(true), await still(false)];
  chk(r.same && !r.errors.length, "with motion off the sky stands still");
  chk(!m.same, "with motion on it drifts");
}

}
if (want("9")) {
console.log("\n## 9. A phone with its keyboard up");
for (const [view, scheme] of [[KEYS, "light"], [{ width: 360, height: 460 }, "dark"], [{ width: 390, height: 664 }, "light"]]) {
  const own = view.height < 560, tag = `${view.width} by ${view.height}, ${own ? "the phone's keyboard" : "the site's"}`, { ctx, p, errors } = await open({ view, scheme, rate: 4 });
  p.taps = !own;
  const seen = [], most = { calls: 0, more: 0 }, under = [];
  let looks = 0, dotted = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 100000) {
    const s = await turn(p, 10);
    if (!s || s.state !== "play" || s.over || s.leg >= 3) break;
    const u = await p.evaluate(() => ({ calls: [...document.querySelectorAll(".gx-crew__call:not(.is-empty)")].filter((e) => e.getClientRects().length).length, more: document.querySelector(".gx-crew__more").hidden ? "" : document.querySelector(".gx-crew__more").textContent }));
    most.calls = Math.max(most.calls, u.calls);
    if (/^\d+ more$/.test(u.more)) most.more++;
    if (++looks % 3 === 0) seen.push(...await cut(p));
    const d = await dotsUnder(p);
    dotted += d.dots;
    under.push(...d.hit);
    if (most.more > 2 && s.leg >= 2) break;
  }
  chk(await p.evaluate(() => { const k = document.getElementById("tt-vkbd"); return !!k && !k.hidden; }) === !own, `${tag}: it is the one that is up, to the end`);
  chk(most.calls <= 2 && most.more > 0, `${tag}: at most two calls, and the rest as a count`, JSON.stringify(most));
  chk(looks > 30 && !seen.length, `${tag}: no text or machine is cut off`, [...new Set(seen)].slice(0, 5).join(" | "));
  /* A plate holds its words away from its edges. */
  const tight = await p.evaluate(() => [...document.querySelectorAll(".gx-crew__chip, .gx-crew__fog, .gx-crew__more")].filter((e) => parseFloat(getComputedStyle(e).paddingLeft) < 8).map((e) => e.className));
  chk(!tight.length, `${tag}: every plate over the picture has room at its sides`, tight.join(" | "));
  chk(dotted > 0 && !under.length, `${tag}: the typing dots over the windows stand clear of the chips at the top`, `${under.length} overlaps: ${[...new Set(under)].slice(0, 3).join(" | ")}`);
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}
for (const view of [PHONE, { width: 360, height: 740 }, { width: 440, height: 956 }]) {
  const { ctx, p } = await open({ view, rate: 6 });
  await until(p, (x) => x.panel.length >= 5 && x.waiting.length >= 1, 150000, 14);
  await rate(p, 0.01);
  await p.waitForTimeout(200);
  const seen = await cut(p);
  chk((await snap(p)).panel.length >= 5 && !seen.length, `${view.width}: five machines and a waiting call, all whole`, seen.join(" | "));
  await ctx.close();
}

}
if (want("9c")) {
console.log("\n## 9c. Small phones with a keyboard up: every machine in sight");
/* A machine that cannot be seen cannot be worked. 360 by 389 and 320 by
   340 are what a keyboard, the site's own or the phone's, leaves of 360 by
   640 and 320 by 568. A whole run is played, so that every count of
   machines a leg has is looked at, with a waiting call, and once on the site's own keys in the whole of 320 by
   568. Nothing scrolls there. */
for (const [width, tall, scheme, sites = tall >= 560] of [[360, 389, "light"], [320, 340, "dark"], [320, 568, "light"], [844, 390, "light", true], [667, 375, "dark", true], [768, 1024, "light"]]) {
  const tag = `${width} by ${tall}${sites ? ", on the site's keys" : ""}`, { ctx, p, errors } = await open({ view: { width, height: tall }, scheme, rate: 4, ...(sites ? { mobile: true, prefs: { mobileKeyboard: "auto" } } : {}) });
  p.taps = sites;
  const seen = [], counts = new Set(), withWait = new Set();
  let looks = 0, scrolls = 0, stageMin = 1e9, stageMax = 0;
  const worst = {};
  const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const s = await turn(p, 10);
    if (!s || s.state !== "play" || s.over) break;
    if (++looks % 2) continue;
    const m = await p.evaluate(() => {
      const box = document.querySelector(".gx-crew__console"), shown = (q) => [...document.querySelectorAll(q)].some((e) => e.getClientRects().length && e.textContent.trim() && getComputedStyle(e).visibility !== "hidden");
      return { n: document.querySelectorAll(".gx-crew__panel > li").length, wait: shown(".gx-crew__wait:not(.is-empty)"), scroll: box.scrollHeight > box.clientHeight + 1, over: box.scrollHeight - box.clientHeight, stage: document.querySelector(".gx-crew__scene").getBoundingClientRect().height };
    });
    counts.add(m.n); if (m.wait) withWait.add(m.n);
    if (m.scroll) scrolls++;
    worst[m.n] = Math.max(worst[m.n] || 0, m.over);
    stageMin = Math.min(stageMin, m.stage); stageMax = Math.max(stageMax, m.stage);
    seen.push(...(await cut(p)).map((x) => `${m.n} machines${m.wait ? ", a call waiting" : ""}: ${x}`));
  }
  const list = (x) => [...x].sort().join(", ");
  chk([4, 5, 6].every((n) => counts.has(n)) && withWait.size >= 1, `${tag}: panels of four, five, and six machines were looked at, with a call waiting`, `machines ${list(counts)}; waiting with ${list(withWait)}; ${looks} turns`);
  chk(!seen.length, `${tag}: no machine and no word is cut off`, [...new Set(seen)].slice(0, 6).join(" | "));
  chk(!scrolls, `${tag}: the machines do not scroll`, `${scrolls} looks; most over, by machines: ${JSON.stringify(worst)}`);
  chk(stageMin >= 44, `${tag}: the stage keeps a height the ship can be seen in`, `${Math.round(stageMin)} to ${Math.round(stageMax)} px`);
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}
}
if (want("9d")) {
console.log("\n## 9d. Small phones: the worst words the game can put together");
/* 9c plays with the words chance deals, and so sees the worst only now and
   then. Here the round is paused and the page is filled with the widest
   words there are, measured in the page's own type: the widest names on
   four machines and on six, the widest settings, the longest order with
   its state, two calls of the longest order, each finished, and two calls
   waiting, each with its face. Every machine must still stand whole, and
   no lettering on one is under 11 px. */
for (const [width, tall, scheme] of [[360, 389, "light"], [320, 340, "dark"], [393, 400, "light"], [320, 400, "light"], [340, 400, "dark"], [390, 844, "light"], [1440, 900, "dark"]]) {
  const { ctx, p, errors } = await open({ view: { width, height: tall }, scheme });
  await p.waitForTimeout(1500);
  await (width < 640 ? p.tap("#game-pause") : p.click("#game-pause"));
  await p.waitForFunction(() => window.__ttGame.state === "pause", null, { timeout: 5000 });
  for (const n of [4, 6]) {
    const m = await p.evaluate(async (count) => {
      const { CONTROLS } = await import("/assets/js/games/crew-typed.js"), { LINES, MATES } = await import("/assets/js/games/crew-words.js");
      const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
      const el = (tag, cls, text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
      const { controlTile } = await import("/assets/js/games/crew-controls.js");
      const meter = document.createElement("canvas").getContext("2d");
      const widest = (list, like, k) => { const c = getComputedStyle(like); meter.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return [...new Set(list)].sort((a, b) => meter.measureText(b).width - meter.measureText(a).width).slice(0, k); };
      /* The machines themselves, drawn as the game draws them: those of
         the widest names, the one of the widest setting, and one of three
         settings, each rung and new on the panel. */
      const panel = $(".gx-crew__panel"), byName = (x) => CONTROLS.find((c) => c.name === x);
      const wideSet = widest(CONTROLS.flatMap((c) => c.settings), $(".gx-crew .ctl-set"), 1)[0];
      const picked = [...new Set([CONTROLS.find((c) => c.settings.includes(wideSet)), CONTROLS.filter((c) => c.settings.length === 3).sort((x, y) => y.name.length - x.name.length)[0], ...widest(CONTROLS.map((c) => c.name), $(".gx-crew .ctl-name"), count).map(byName)])].slice(0, count);
      const names = picked.map((c) => c.name);
      panel.replaceChildren(...picked.map((c) => { const li = document.createElement("li"), t = controlTile(c); t.update({ at: 0, wanted: c.settings.length - 1 }); li.className = "is-new"; t.el.append(el("kbd", "gx-crew__cap", c.name[0].toUpperCase())); li.append(t.el); return li; }));
      panel.dataset.n = String(count);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const order = widest(CONTROLS.flatMap((c) => c.orders), $(".gx-crew__sentence"), 1)[0];
      const sentence = $(".gx-crew__sentence"); sentence.className = "gx-crew__sentence"; sentence.textContent = order;
      $(".gx-crew__order").classList.add("has-state"); $(".gx-crew__orderstate").textContent = widest(Object.values(LINES.labels), $(".gx-crew__orderstate"), 1)[0];
      const who = MATES.map((x) => x.name).sort((a, b) => b.length - a.length)[0];
      all(".gx-crew__call").slice(0, 2).forEach((li) => { li.hidden = false; li.className = "gx-crew__call gx-crew__slip"; const face = () => Object.assign(el("img", "gx-crew__face"), { alt: "", src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'/>" }), by = el("span", "gx-crew__who", who); by.prepend(face()); li.replaceChildren(by, el("span", "gx-crew__said", order), el("span", "gx-crew__clock"), el("span", "gx-crew__done", LINES.labels.called)); });
      const more = $(".gx-crew__more"); more.hidden = false; more.textContent = "8 more";
      all(".gx-crew__wait").forEach((li) => { li.className = "gx-crew__wait gx-crew__slip"; li.replaceChildren(Object.assign(el("img", "gx-crew__face"), { alt: "", src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'/>" }), el("span", "gx-crew__said", order), el("span", "gx-crew__waitstate", LINES.labels.rang), el("span", "gx-crew__clock")); });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const arena = document.getElementById("gx-arena").getBoundingClientRect(), box = $(".gx-crew__console");
      const low = Math.max(...all(".gx-crew .ctl").map((e) => e.getBoundingClientRect().bottom));
      const clip = all(".gx-crew .ctl-name, .gx-crew .ctl-set, .gx-crew__said, .gx-crew__sentence, .gx-crew__waitstate, .gx-crew__done, .gx-crew__orderstate").filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.bottom > arena.bottom + 1 || (getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 2); }).map((e) => `${e.className.split(" ").pop()}: ${e.textContent.slice(0, 24)}`);
      /* Every letter on a tile, the ringing machine's too: at least 11 px. */
      const small = all(".gx-crew .ctl *").filter((e) => !e.closest("svg") && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 11).map((e) => `${e.textContent} ${getComputedStyle(e).fontSize}`);
      const stageTop = $(".gx-crew__scene").getBoundingClientRect().top, listTop = Math.min(...all(".gx-crew__call:not(.is-empty), .gx-crew__wait:not(.is-empty)").map((e) => e.getBoundingClientRect().top));
      return { names, order, small, listOver: Math.round(stageTop - listTop),
        over: Math.round(Math.max(low - box.getBoundingClientRect().bottom, low - arena.bottom, box.scrollHeight - box.clientHeight)), clip, stage: Math.round($(".gx-crew__scene").getBoundingClientRect().height), tiles: all(".gx-crew .ctl").length };
    }, n);
    chk(!m.small.length, `${width} by ${tall}, ${n} machines: no lettering on a tile is under 11 px`, [...new Set(m.small)].slice(0, 6).join(" | "));
    chk(m.tiles === n && m.over <= 0 && !m.clip.length, `${width} by ${tall}, ${n} machines with the widest words: every machine stands whole and no word is cut`, `over by ${m.over} px; stage ${m.stage} px; ${m.clip.slice(0, 4).join(" | ")}; names: ${m.names.join(", ")}; order: ${m.order}`);
  }
  chk(!errors.length, `${width} by ${tall}: no console errors`, errors.join(" | "));
  await ctx.close();
}
}
if (want("9b")) {
console.log("\n## 9b. A phone with its keyboard up: the whole ship in sight");
/* The owner, December 25, 2026: "Can't see the air ship in full on
   mobile". Her whole box, balloon, pennants, keel and sack, stands inside
   the stage and clear of every plate over it, at three widths, high, in
   the middle and low, listing as she does there, in both themes. */
/* 400 px tall is a phone's own keyboard; 510 is the site's, which is shorter. */
for (const [width, tall, scheme] of [[320, 340, "light"], [360, 389, "dark"], [360, 400, "dark"], [390, 400, "light"], [430, 400, "dark"], [390, 510, "dark"], [360, 510, "light"]]) {
  const { ctx, p, errors } = await open({ view: { width, height: tall }, scheme });
  if (width === 360 && tall === 400) {
    const wide = await p.evaluate(async () => { const { windowBox } = await import("/assets/js/games/crew-ship.js"); return [4, 8].map((n) => Math.max(...[0, n - 1].map((i) => { const b = windowBox(i, n); return Math.max(Math.abs(b.x), Math.abs(b.x + b.w)); }))); });
    chk(wide.every((x) => x < 296), "the windows of 4 and of 8 seats lie inside the gondola, so the ship's box is the same for any crew", wide.join(" and "));
  }
  for (const height of [100, 50, 15]) {
    await p.evaluate((h) => { window.__ttCrew.run.height = h; }, height);
    await p.waitForTimeout(2600);
    const m = await p.evaluate(() => {
      const box = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom, name: e.className.split(" ").pop() }; };
      const sky = box(document.querySelector(".gx-crew__sky")), s = window.__ttGame.snapshot().ship;
      const ship = { x: sky.x + s.x, y: sky.y + s.y, r: sky.x + s.x + s.w, b: sky.y + s.y + s.h };
      const plates = [...document.querySelectorAll(".gx-hud__pause, .gx-stat, .gx-crew__chip, .gx-crew__gauge, .gx-crew__fog, .gx-crew__more")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 2).map(box);
      return { sky, ship, hit: plates.filter((q) => q.x < ship.r && q.r > ship.x && q.y < ship.b && q.b > ship.y).map((q) => q.name), plates: plates.length, short: document.querySelector("#gx-arena").hasAttribute("data-short") };
    });
    const r = (n) => Math.round(n), inside = m.ship.x >= m.sky.x + 2 && m.ship.r <= m.sky.r - 2 && m.ship.y >= m.sky.y + 2 && m.ship.b <= m.sky.b - 2;
    chk(m.short && inside, `${width} by ${tall}, height ${height}: the whole ship stands inside the stage`, `ship ${r(m.ship.x)},${r(m.ship.y)} to ${r(m.ship.r)},${r(m.ship.b)}; stage ${r(m.sky.x)},${r(m.sky.y)} to ${r(m.sky.r)},${r(m.sky.b)}`);
    chk(m.plates >= 4 && !m.hit.length, `${width} by ${tall}, height ${height}: no plate stands over the ship`, m.hit.join(" | "));
  }
  chk(!errors.length, `${width} by ${tall}: no console errors`, errors.join(" | "));
  await ctx.close();
}

}
if (want("10")) {
console.log("\n## 10. Nothing of the scenery over a window");
/* The stage draws each moment twice, with and without what stands in front
   of the ship, and counts the points that differ in each window. */
for (const [view, scheme] of [[KEYS, "dark"], [{ width: 360, height: 460 }, "light"], [WIDE, "light"]]) {
  const tag = `${view.width} by ${view.height}`, { ctx, p, errors } = await open({ view, scheme });
  await p.waitForTimeout(1500);
  const worst = [], drawn = { front: 0 };
  let looks = 0, points = Infinity;
  /* The camp near, so that it stands on the stage too. */
  const pin = (h) => p.evaluate((height) => {
    clearInterval(window.__pin);
    window.__pin = setInterval(() => { const s = window.__ttCrew.run; s.height = height; s.worked = s.need - 1; s.orders = s.orders.filter((o) => o.left > 2); }, 10);
  }, h);
  const look = async (what) => {
    const r = await p.evaluate(() => window.__ttCrew.look());
    if (!r) { worst.push(`${what}: no picture`); return; }
    looks++;
    drawn.front += r.elsewhere;
    points = Math.min(points, r.points);
    if (r.windows.some((n) => n > 0)) worst.push(`${what}: ${r.windows.join(",")}`);
  };
  for (const height of [2, 100]) {
    await pin(height);
    await p.waitForTimeout(3500);
    for (let i = 0; i < 3; i++) { await look(`height ${height}, play`); await p.waitForTimeout(350); }
    for (const cause of ["pine", "geese", "gust"]) {
      await p.evaluate(async (why) => {
        const { HANDS } = await import("/assets/js/games/crew-words.js");
        const { run: s, tell } = window.__ttCrew, word = HANDS[0].word;
        s.hands = { word, seats: s.tally.map(() => ({ typed: 0, landed: false, left: 30 })) };
        tell("hands-start", { word, cause: why });
      }, cause);
      /* The pine and the geese cross the stage: looked at all the way. */
      for (let i = 0; i < 10; i++) { await p.waitForTimeout(400); await look(`height ${height}, all hands, ${cause}`); }
      await p.evaluate(() => { const { run: s, tell } = window.__ttCrew; s.hands = null; tell("hands-end", { inStep: true, missed: [] }); });
      await p.waitForTimeout(600);
    }
  }
  chk(looks >= 60 && points > 1000 && drawn.front > 1000 && !worst.length, `${tag}: low and high, in play and all hands, no scenery is drawn over a window`, `${looks} looks, ${drawn.front} points of foreground elsewhere; ${worst.slice(0, 4).join(" | ")}`);
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}

}
if (want("11")) {
console.log("\n## 11. The gates' hook");
{
  const hook = (driven) => async () => {
    const ctx = await browser.newContext({ viewport: WIDE, serviceWorkers: "block" });
    if (!driven) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { configurable: true, get: () => false }));
    const p = await ctx.newPage();
    await p.route(/bunny\.net|umami/, (r) => r.fulfill({ body: "" }));
    await p.goto(`${B}/practice/all-hands/`, { waitUntil: "load" });
    await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
    await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.state === "play" && !!window.__ttCrew, null, { timeout: 12000 });
    const u = await p.evaluate(() => {
      const c = window.__ttCrew, a = c.state;
      try { c.state = null; c.tell = () => {}; } catch { /* frozen */ }
      a.height = 1; a.over = "lost"; a.orders.length = 0; a.tally[0].score = 999999;
      const b = c.state;
      return { driven: navigator.webdriver, keys: Object.keys(c).sort().join(), frozen: Object.isFrozen(c), copy: a !== b, height: b.height, over: b.over, score: b.tally[0].score };
    });
    await ctx.close();
    return u;
  };
  const u = await hook(false)();
  chk(u.driven === false && u.keys === "state" && u.frozen, "with no driven browser the hook only reads", JSON.stringify(u));
  chk(u.copy && u.height > 1 && !u.over && u.score !== 999999, "and what it hands out is a copy: writing to it changes nothing in the run", JSON.stringify(u));
  const d = await hook(true)();
  chk(d.driven === true && d.keys === "hand,look,run,state,tell", "a driven browser is handed the run, its hand, its events and the probe", d.keys);
}

}
if (want("12")) {
console.log("\n## 12. The frame");
{
  const { ctx, p } = await open({});
  await p.waitForTimeout(2000);
  await p.evaluate(() => window.__ttGame.resetCosts());
  const t0 = Date.now();
  while (Date.now() - t0 < 20000) { await turn(p, 3); await p.waitForTimeout(120); }
  const c = await p.evaluate(() => window.__ttGame.frameCosts().sort((x, y) => x - y)), at = (q) => c[Math.floor(c.length * q)];
  chk(c.length > 200 && at(0.95) < 4, "the game's own work is under 4 ms a frame at the 95th percentile", `median ${at(0.5).toFixed(2)}, 95th ${at(0.95).toFixed(2)} ms, ${c.length} frames`);
  await ctx.close();
}

}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
