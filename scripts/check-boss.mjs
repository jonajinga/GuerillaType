/* Boss Battle (plans/games.md, section 4; games/boss-rules.js, boss.js).

   Node half, the rules by themselves:
     A. Each boss's own rule: The Typo heals at a wrong key and never past
        full; The Slow Key strikes a pause, and not a reader or a wind-up;
        The Stuck Shift takes only the capital; The Backspace eats two
        letters and leaves a short word alone; The Deadline ends with its
        last word.
     B. The wind-up: the guard word stops the strike; a word finished in
        its time counters for three hits; one finished late does not;
        doing neither costs one heart. The guard's first key is never a
        letter still to type.
     C. One at a time: an hour of waiting changes nothing, no heart is
        ever lost, and a counter with a wrong key in it does nothing.
     D. The Deadline is always last, and the pace changes no order.
     E. The words: every guard word and sentence passes the word filter.

   Browser half, with BASE_URL:
     F. Both modes played to a win with real keys, at 390 by 500 (a phone
        with its keyboard up) and 1440 by 900, with no page error; the win
        is saved under its own key.
     G. The row: at every boss and every wind-up the word, the guard word
        and the next word are whole, on the screen, and clear of each
        other; the boss's name
          and rule stand over its picture, whole; and each boss is seen
          in the painted lair that is its own.
     H. Reduced motion: nothing on the stage moves.
     I. The live region says each boss, its rule, each word, and both
        choices of a wind-up.
     J. A round with no key ends lost, named for the boss.
     K. The game's own work in a frame is under 4 ms at the 95th
        percentile. The rounds here run at twice the speed and no more: at
        four times, a frame held four frames' work, and One at a time read
        4.2 and 4.3 ms by chance.
     L. A key is seen soon where it is hardest: 390 by 500, as a phone is
        with its keyboard up, two pixels to a point, the processor slowed
        four times before the page loads. From the
        press to the paint, at most 40 ms at the middle and under 100 at
        the slowest twentieth (plans/games-art.md). A tall window hid a
        page that took twice as long here.
     K and L read the machine's own pace before and after
        (lib/yardstick.mjs): poor figures on a slow machine are NOT
        JUDGED, which is no pass, and the gate then ends with 75. K plays
        at double time, so its frames hold twice the work of a player's.
   SHOTS=dir keeps a picture of each boss and wind-up. */
import { makeBattle, bossOrder, times, BOSSES, HEARTS, HEAL, STAGGER_MS, COUNTER, mult, letterWorth } from "../src/assets/js/games/boss-rules.js";
import { GUARDS, SENTENCES, guardFor, sentencesFor } from "../src/assets/js/games/boss-words.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { mulberry } from "./lib/balance/typist.mjs";
import { judging, leave, rate as slowed, yardstick } from "./lib/yardstick.mjs";

let passed = 0, failed = 0;
const chk = (ok, what, seen = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${!ok && seen !== "" ? `: ${seen}` : ""}`); };
/* What is timed is judged by the machine's own pace too (lib/yardstick.mjs). */
const timed = judging(chk);

/* ---- the rules ---- */
const LIST = { 3: ["cat", "sun"], 4: ["lamp", "wind"], 5: ["bread", "table"], 6: ["garden", "winter"], 7: ["morning", "kitchen"], 8: ["mountain", "question"] };
function start(id, more = {}) {
  const rand = mulberry(11), seen = [];
  const i = BOSSES.findIndex((b) => b.id === id);
  let n = 0;
  const b = makeBattle({ pace: 50, rand, order: id === "dead" ? [4] : [i, 4], word: ({ max }) => LIST[max][n++ % 2], guard: (k, avoid) => guardFor(k, avoid, rand), sentences: (k) => sentencesFor(k, rand), on: (name, d) => seen.push([name, d]), ...more });
  const run = (ms) => { for (let t = 0; t < ms; t += 10) b.step(10); };
  while (b.s.phase !== "fight") b.step(10);
  return { b, s: b.s, run, seen, type: (w) => [...w].map((c) => b.key(c)).pop(), word: () => [...b.s.word].slice(b.s.typed).map((c) => b.key(c)).pop() };
}
const toWind = (g) => { let k = 0; while (!g.s.wind && k++ < 5000) { g.b.step(10); if (g.b.boss().id === "slow" && k % 40 === 0) { g.b.key(g.s.word[g.s.typed]); if (g.s.typed > 2) g.b.back(true); } } };
{
  const g = start("typo");
  g.b.key("~"); chk(g.s.hp === g.s.hpMax, "A. The Typo is never healed past full");
  g.word(); g.word(); const hp = g.s.hp; g.b.key("~");
  chk(g.s.hp === hp + HEAL && g.s.combo === 0, "A. a wrong key heals The Typo and breaks the combo", `${hp} to ${g.s.hp}`);
}
{
  const g = start("slow"), P = times(50).patience;
  g.run(500); chk(g.s.hearts === HEARTS, "A. The Slow Key lets a new word be read");
  g.b.key(g.s.word[0]); g.run(P - 100); const kept = g.s.hearts; g.run(800);
  chk(kept === HEARTS && g.s.hearts === HEARTS - 1 && g.s.lost[0].why === "pause", "A. The Slow Key strikes when a pause outlasts it, and not before", `${kept}, ${g.s.hearts}`);
  const h = start("slow"); toWind(h); const was = h.s.idle; h.run(400);
  chk(h.s.idle === was, "A. The Slow Key's patience rests while it winds up");
}
{
  const g = start("shift"), w = g.s.word;
  chk(/^[A-Z][a-z]+$/.test(w), "A. The Stuck Shift's words are capitalized", w);
  chk(g.b.key(w[0].toLowerCase()) === "bad" && g.b.key(w[0]) === "ok", "A. only the capital is the right key");
  const all = []; for (let i = 0; i < 6 && g.s.phase === "fight"; i++) { all.push(g.s.word); g.word(); }
  const caps = (o) => { const x = start("shift", o); const l = []; for (let i = 0; i < 8 && x.s.phase === "fight"; i++) { l.push(x.s.next); x.word(); } return l.some((v) => v.length > 1 && v === v.toUpperCase()); };
  chk(caps({}) && !caps({ capitals: false }), "A. a word is all capitals now and then, and never on a phone");
}
{
  const g = start("back"), B = times(50).bite;
  while (g.s.word.length < 6) g.word();
  g.s.bite = B - 30; [0, 1, 2, 3, 4].forEach((i) => g.b.key(g.s.word[i])); g.run(50);
  chk(g.s.typed === 3, "A. The Backspace eats the last two letters", g.s.typed);
  g.s.bite = B - 10; g.run(30); chk(g.s.typed === 3, "A. and leaves a word of three alone", g.s.typed);
}
{
  const g = start("dead"); const n = g.s.lines.flat().length;
  chk(g.s.lines.length >= 2, "A. The Deadline brings two sentences or more", g.s.lines.length);
  for (let i = 0; i < n && g.s.phase === "fight"; i++) g.word();
  chk(g.s.phase === "fall", "A. The Deadline falls with its last word");
}
{
  const g = start("typo"); toWind(g);
  const { guard, hearts } = { ...g.s }; g.type(guard); g.run(100);
  chk(g.s.guards === 1 && !g.s.wind && g.s.stagger > STAGGER_MS - 200 && g.s.hearts === hearts, "B. the guard word stops the strike and staggers the boss");
  const h = start("typo"); toWind(h); const hp = h.s.hp, w = h.s.word; h.word();
  chk(h.s.counters === 1 && !h.s.wind && Math.abs(hp - h.s.hp - w.length * letterWorth(50) * COUNTER * mult(1)) < 1e-9, "B. the word in hand, finished in time, counters for three hits", hp - h.s.hp);
  const k = start("typo"); toWind(k); k.run(times(50).line + 40); k.word();
  chk(k.s.counters === 0 && k.s.wind, "B. finished after its line is gone, it is an ordinary hit and the strike still comes");
  const l = start("typo"); toWind(l); l.run(l.s.windMs + 50);
  chk(l.s.hearts === HEARTS - 1 && !l.s.wind, "B. neither one costs one heart", l.s.hearts);
  let clash = 0;
  for (let seed = 1; seed < 400; seed++) {
    const rand = mulberry(seed), w2 = Object.values(LIST).flat()[seed % 12], at = seed % 3;
    const g2 = guardFor(3 + (seed % 5), (c) => w2.slice(at).includes(c), rand);
    if (w2.slice(at).includes(g2[0])) clash++;
  }
  chk(clash === 0, "B. a guard word's first key is never a letter still to type", clash);
}
{
  const g = start("typo", { calm: true }); g.word();
  const before = JSON.stringify(g.s, (k, v) => (k === "t" ? 0 : v)); g.run(3600000 / 60); 
  chk(before === JSON.stringify(g.s, (k, v) => (k === "t" ? 0 : v)), "C. One at a time: waiting changes nothing");
  g.word(); g.word(); chk(g.s.wind, "C. the wind-up comes after three words, and waits");
  const hp = g.s.hp; g.b.key("~"); const healed = g.s.hp; g.word();
  chk(g.s.counters === 0 && g.s.hp === healed && !g.s.wind && healed >= hp, "C. a counter with a wrong key in it does nothing");
  let k = 0; while (g.s.phase !== "over" && k++ < 9000) { if (g.s.phase !== "fight") g.b.step(50); else if (g.s.wind && k % 2) g.type(g.s.guard); else g.word(); }
  chk(g.s.over === "won" && !g.s.lost.length, "C. it is always won, and no heart is lost");
}
{
  const g = start("typo"); g.word();
  const part = g.b.score(); g.run(60000);
  chk(g.s.over === "lost" && part > 0 && g.b.score() >= part, "B. a round that is lost keeps the points of the boss still standing", `${part}, then ${g.b.score()}`);
}
{
  const orders = Array.from({ length: 60 }, (_, i) => bossOrder(mulberry(i + 1), true));
  chk(orders.every((o) => o[4] === 4 && [...o].sort().join() === "0,1,2,3,4") && new Set(orders.map(String)).size > 10 && bossOrder(Math.random, false).join() === "0,1,2,3,4", "D. The Deadline is always last; the rest shuffle after a first win");
}
{
  const bad = [...GUARDS, ...SENTENCES.flatMap((x) => x.toLowerCase().replace(/[^a-z ]/g, "").split(" "))].filter((w) => isBlocked(w));
  chk(!bad.length && new Set(GUARDS).size === GUARDS.length, "E. the guard words and the sentences pass the word filter", bad.join(", "));
  const off = []; for (let p = 15; p <= 130; p += 5) for (let i = 1; i < 30; i++) { const want = 30000 / (12000 / p), n = sentencesFor(want, mulberry(i * p)).join(" ").length + 1; if (Math.abs(n - want) > Math.max(12, want * 0.15)) off.push(`${p}: ${n} for ${want}`); }
  chk(!off.length, "E. The Deadline's sentences fit every pace", off.slice(0, 3).join("; "));
}

/* ---- the page ---- */
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) console.log("(no BASE_URL: the page's half is skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const SHOTS = process.env.SHOTS || "";
  const browser = await chromium.launch(), rod = await yardstick(browser), work = []; let before = await rod.read();
  const VIEWS = { phone: { width: 390, height: 500 }, desk: { width: 1440, height: 900 } };
  async function open(view, { mode = "battle", theme = "light", reduced = false, rate = 1, touch = false, dots = SHOTS ? 2 : 1, slow = 1 } = {}) {
    const ctx = await browser.newContext({ viewport: VIEWS[view], deviceScaleFactor: dots, colorScheme: theme, reducedMotion: reduced ? "reduce" : "no-preference", hasTouch: touch });
    const p = await ctx.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.addInitScript((r) => { window.__ttGameRate = r; }, rate);
    if (slow > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow }); }
    await p.goto(`${B}/practice/boss/?mode=${mode}`);
    await p.waitForFunction(() => window.__ttGame);
    return { ctx, p, errors };
  }
  const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
  /* Everything that must be whole and clear, measured in the page. */
  const row = () => {
    const box = (q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length || !e.textContent.trim()) return null; const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, q }; };
    const all = [".gx-bl__guard", ".gx-bl__word", ".gx-bl__next"].map(box).filter(Boolean), out = [];
    for (const x of all) if (x.l < 0 || x.r > innerWidth + 0.5 || x.b > innerHeight + 0.5) out.push(`${x.q} leaves the screen`);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (all[i].l < all[j].r - 1 && all[j].l < all[i].r - 1) out.push(`${all[i].q} meets ${all[j].q}`);
    const stage = document.getElementById("gx-stage").getBoundingClientRect(), top = document.querySelector(".gx-boss__top"), s = window.__ttGame.snapshot();
    for (const q of [".gx-boss__name", ".gx-boss__rule"]) { const r = box(q); if (!r || r.l < stage.left || r.r > stage.right + 0.5 || r.t < stage.top || r.b > stage.bottom) out.push(`${q} is not whole`); }
    if (!(Number(getComputedStyle(top).zIndex) > 0)) out.push("the picture may cover the rule");
    if (!s.art || s.art.lair !== s.bossId) out.push(`the lair is ${s.art ? s.art.lair : "not there"}`);
    return out;
  };
  async function playOut(view, opts, name) {
    const { ctx, p, errors } = await open(view, { rate: 2, ...opts });
    const faults = new Set(), said = [], seen = new Set();
    await p.exposeFunction("__said", (t) => said.push(t));
    await p.evaluate(() => new MutationObserver(() => { const t = document.getElementById("gx-live").textContent.trim(); if (t) window.__said(t); }).observe(document.getElementById("gx-live"), { childList: true, characterData: true, subtree: true }));
    await p.click("#game-start");
    const t0 = Date.now(); let s = await snap(p), moving = [];
    while (Date.now() - t0 < 110000) {
      s = await snap(p);
      if (s.state === "end") break;
      if (s.state !== "play" || s.phase !== "fight" || !s.word) { await p.waitForTimeout(30); continue; }
      const key = s.bossId + (s.wind ? "-wind" : "");
      if (!seen.has(key)) {
        seen.add(key);
        if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${key}.png` });
        if (opts.reduced) moving.push(...await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect.target.closest("#gx-stage, #gx-line")).map((a) => `${a.effect.target.className} ${a.animationName || a.transitionProperty}`)));
      }
      (await p.evaluate(row)).forEach((x) => faults.add(`${key}: ${x}`));
      const guarding = s.target === "guard" || (s.wind && [...s.word].length - s.typed > 3);
      const word = guarding ? [...s.guard].slice(s.guarded) : [...s.word].slice(s.typed, s.wind || s.bossId === "back" ? undefined : s.typed + 3);
      /* About 50 wpm in the round's own time, so the bosses get to wind up. */
      for (const c of word) { await p.keyboard.press(c); await p.waitForTimeout(opts.mode === "calm" ? 30 : 95); }
    }
    await p.waitForTimeout(300);
    const end = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, costs: window.__ttGame.frameCosts().sort((a, b) => a - b), by: ((JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /profiles/.test(k) && localStorage.getItem(k).includes("byMode"))) || "null") || {}), JSON.stringify(localStorage)) }));
    if (SHOTS) { await p.waitForTimeout(1200); await p.screenshot({ path: `${SHOTS}/${name}-end.png` }); }
    chk(s.state === "end" && s.defeated !== 0 && /You won|New personal best/.test(end.title), `F. ${name}: five bosses beaten with real keys`, `${end.title}, ${JSON.stringify(s).slice(0, 200)}`);
    chk(end.by.includes(opts.mode === "calm" ? "boss-calm" : "boss-battle"), `F. ${name}: the round is saved under its own mode`);
    chk(!errors.length, `F. ${name}: no page error`, errors[0]);
    /* Every boss, and in a battle the wind-ups its luck brings. */
    const winds = [...seen].filter((k) => k.endsWith("-wind")).length, enough = seen.size - winds === 5 && winds >= (opts.mode === "calm" ? 5 : 2);
    chk(!faults.size && enough, `G. ${name}: the words are whole and clear at every boss and wind-up`, [...faults].slice(0, 4).join("; ") + ` (${seen.size} seen)`);
    const heard = said.join(" | ");
    chk(BOSSES.every((b) => heard.includes(b.name)) && /capital [A-Z]/.test(heard) && (opts.mode === "calm" ? /to counter, or type \w+ to guard/ : /Guard: \w+\. Or finish/).test(heard), `I. ${name}: the live region says the bosses, the capitals and both choices`, heard.slice(0, 200));
    const p95 = end.costs[Math.floor(end.costs.length * 0.95)] || 0;
    work.push([p95 < 4, `K. ${name}: a frame's own work is under 4 ms at the 95th percentile`, `${p95} ms`]);
    if (opts.reduced) chk(!moving.length, `H. ${name}: with reduced motion nothing moves`, moving.join(", "));
    await ctx.close();
  }
  async function lose() {
    const { ctx, p } = await open("phone", { rate: 8 });
    await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 60000 }).catch(() => {});
    const title = await p.textContent("#gx-end-title");
    chk(title === "The Typo beat you", "J. a round with no key ends lost, named for the boss", title);
    await ctx.close();
  }
  await Promise.all([
    playOut("phone", { theme: "light" }, "phone-light"),
    playOut("desk", { theme: "dark" }, "desk-dark"),
  ]);
  /* Not all at once: each times its own frames. */
  await Promise.all([
    playOut("phone", { mode: "calm", theme: "dark", reduced: true }, "calm-phone-dark-still"),
    playOut("desk", { mode: "calm", theme: "light" }, "calm-desk-light"),
    lose(),
  ]);
  /* By itself, since it times keys. */
  {
    let after = await rod.read(); for (const [ok, name, was] of work) timed(ok, name, was, [before, after]); before = after;
    /* Slowed before the page loads, as a slow phone is, with uneven gaps between
       the keys, the same each time. */
    const { ctx, p } = await open("phone", { rate: 1, dots: 2, slow: slowed() }); let seed = 501;
    await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight", null, { timeout: 30000 });
    /* The words of the fight stand over its picture, whose layers have an
       order of their own (.gx-boss__lair, isolation). */
    const under = await p.evaluate(() => {
      const css = document.createElement("style"); css.textContent = ".gx-stage *{pointer-events:auto!important}"; document.head.append(css);
      const shout = document.querySelector(".gx-boss__shout"), was = [shout.hidden, shout.textContent]; shout.hidden = false; shout.textContent = "Guarded";
      const out = [".gx-boss__shout", ".gx-boss__name", ".gx-boss__hp"].filter((c) => { const e = document.querySelector(c), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !(t && (e === t || e.contains(t))); });
      [shout.hidden, shout.textContent] = was; css.remove(); return out;
    });
    chk(!under.length, "L. the shout, the boss's name, and its health stand over the picture", under.join(", "));
    await p.evaluate(() => { window.__keys = []; window.__pressed = 0; addEventListener("keydown", () => { window.__pressed++; }, true); new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "keydown") window.__keys.push(e.duration); }).observe({ type: "event", durationThreshold: 16 }); });
    for (const t0 = Date.now(); Date.now() - t0 < 25000;) {
      const s = await snap(p);
      if (s.state !== "play") break;
      if (s.phase !== "fight" || !s.word) { await p.waitForTimeout(25); continue; }
      await p.keyboard.press([...s.word][s.typed]);
      seed = (seed * 16807) % 2147483647; await p.waitForTimeout(50 + (seed / 2147483647) * 60);
    }
    /* The browser leaves out a key seen in under 16 ms. */
    const { keys, pressed } = await p.evaluate(() => ({ keys: window.__keys, pressed: window.__pressed }));
    const all = [...keys, ...Array(Math.max(0, pressed - keys.length)).fill(16)].sort((a, b) => a - b), at = (q) => all[Math.floor((all.length - 1) * q)];
    after = await rod.read();
    timed(all.length > 60 && at(0.5) <= 40 && at(0.95) < 100, "L. on a slow phone with its keyboard up, a key is seen in 40 ms at the middle and under 100 at the slowest twentieth", `${at(0.5)} and ${at(0.95)} ms over ${all.length} keys`, [before, after]);
    console.log(`      a key to its paint: ${at(0.5)} ms at the middle, ${at(0.95)} at the slowest twentieth, ${all.length} keys`);
    await ctx.close();
  }
  await browser.close();
}
console.log(`${passed} passed, ${failed} failed`);
leave(failed, timed.owed);
