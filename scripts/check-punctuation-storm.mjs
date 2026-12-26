#!/usr/bin/env node
/* Punctuation Storm (games/storm.js, engine/punct-fragments.js): gate
   the mechanic, not the markup.

   Every section types real fragments and demands an exact number back,
   or measures the storm over game time. Every .every() is paired with a
   length check, since [].every() is true.

     1. The page: a real page in the games' shell, with four modes.
     2. The pool: printable ASCII, punctuation in every fragment, no
        duplicates, nothing over 20 characters, and the three modes'
        sets as stated (Code is code, Prose has none, Mixed is both, and
        Numbers is figures, in no other mode).
     3. Typing a fragment exactly clears it the moment it matches, with
        no key after it, and scores 10 a punctuation mark plus 1 a
        character, then 10% more for each fragment already in the combo.
     4. A key that starts no fragment is counted and not typed, and
        Enter empties the line without a penalty.
     5. A phone's smart punctuation types the plain key: a curly quote
        types ", an em dash from "--" types two hyphens.
     6. A leak costs one lamp and the combo, and no points; three end
        the round, and the round is kept under its mode's key.
     7. The storm (games/storm-rules.js): one short fragment at a time for
        20 seconds, its hardest key shown beside it, with a hand only
        where there is a keyboard; then more and faster with game time
        alone, by the round's pace. Whoever keeps a lamp for 90 seconds
        has won. How hard it is at each pace is the balance gate's.
     10. Points are worth the round's pace, and the board's bound with
        them (games/game-check.js).
     8. Skip punctuation is overridden, and the start screen says so
        only when it is on.
     9. Lanes: two on a phone, three on a tablet, four on a computer,
        and every fragment fits its lane at 16 px or more.

     11. Endless, the storm as it was before December 22, 2026: its own
        curve, no pace and no end, under the keys it always had, so an
        old best is an endless best and is compared with nothing else.

     12. <= and -> are shown as they are typed, never joined into a sign.

     13. Nothing flashes more than twice in a second, typed as fast as can be.
         A key is seen in time on a slow phone with its keyboard up.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-punctuation-storm.mjs */
import { fastest, inTime, lateness, sharpLines } from "./lib/stage-flash.mjs";
import { judging, leave } from "./lib/yardstick.mjs";
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const timed = judging(chk);

/* The scoring rule as the page states it, written out again. */
const puncts = (s) => (String(s).match(/[^A-Za-z0-9 ]/g) || []).length;
const expectedBase = (s) => 10 * puncts(s) + String(s).length;
const expectedScore = (s, comboAfter) => Math.round(expectedBase(s) * (1 + 0.1 * (Math.max(1, comboAfter) - 1)));

const R = await import(pathToFileURL(resolve(ROOT, "src/assets/js/games/storm-rules.js")).href);
const F = await import(pathToFileURL(resolve(ROOT, "src/assets/js/engine/punct-fragments.js")).href);

console.log("\n## 2. The pool");
{
  const pool = F.FRAGMENTS;
  chk(pool.length >= 30, "at least 30 fragments", pool.length);
  chk(pool.length > 0 && pool.every((f) => /^[\x20-\x7E]+$/.test(f)), "every fragment is printable ASCII");
  chk(pool.length > 0 && pool.every((f) => puncts(f) > 0), "every fragment has punctuation in it");
  chk(new Set(pool).size === pool.length, "no duplicates");
  chk(pool.every((f) => f.length <= 20), "nothing over 20 characters", Math.max(...pool.map((f) => f.length)));
  const { mixed, prose, code } = F.MODE_POOLS;
  chk(mixed.length === pool.length && prose.length >= 20 && code.length >= 10 && prose.length + code.length === pool.length && !prose.some((f) => code.includes(f)), "Mixed is every fragment; Prose and Code split it", `${prose.length} + ${code.length}`);
  chk(code.length > 0 && code.every((f) => /[=;{}\[\]<>&|~\/+-]/.test(f)) && !prose.some((f) => /[{}]|->|\w\[|\+=/.test(f)), "Code holds the code; Prose holds none of it", JSON.stringify(prose.filter((f) => /[{}]/.test(f))));
  const nums = F.MODE_POOLS.numbers;
  chk(nums.length >= 24 && new Set(nums).size === nums.length && nums.every((f) => /\d/.test(f) && F.isTypeable(f) && f.length <= 20 && !pool.includes(f)), "Numbers is figures: each has a digit and a mark, 20 characters or fewer, and none is in another mode", nums.length);
  const picked = new Set();
  for (let i = 0; i < 300; i++) { const f = F.pickFragment(["x = {a: 1};"], F.MODE_POOLS.code); if (f) picked.add(f); }
  chk(!picked.has("x = {a: 1};") && [...picked].every((f) => code.includes(f)), "a pick avoids what is on screen and keeps to its mode's set");
  chk(F.pickFragment(['"Wait," he said'], ['"Wait,"', "(a, b, c)"]) === "(a, b, c)", "a pick never starts another fragment on screen, nor is started by one");
}

const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
async function game(mode = "mixed", { prefs = {}, view = { width: 1366, height: 900 }, mobile = false, start = true, rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto(B + "/practice/storm/", { waitUntil: "load" });
  await p.evaluate((prefs) => {
    localStorage.clear();
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: prefs, settings: {}, sessions: [] }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, prefs);
  const resp = await p.goto(B + "/practice/storm/" + (mode === "mixed" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  }
  return { ctx, p, errors, resp };
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await snap(p); if (fn(s)) return s; await p.waitForTimeout(50); } return null; };

console.log("\n## 1. The page");
{
  const { ctx, p, resp } = await game("mixed", { start: false });
  const d = await p.evaluate(() => ({ title: document.title, slug: document.body.dataset.page, modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode), length: document.getElementById("gx-length-in").selectedOptions[0].textContent, game: window.__ttGame.id }));
  chk(resp.status() === 200 && /Punctuation Storm/.test(d.title) && d.slug === "practice-storm" && d.game === "storm", "/practice/storm/ is the storm, in the games' shell", JSON.stringify(d));
  chk(d.modes.join() === "mixed,prose,code,numbers", "four modes: Mixed, Prose, Code and Numbers", d.modes.join());
  chk(d.length === "90 seconds", "someone new gets 90 seconds", d.length);
  await ctx.close();
}

console.log("\n## 3. Typing a fragment exactly");
{
  const { ctx, p, errors } = await game("mixed", { prefs: { gamePace: { "storm-mixed-90": 40 } } });
  /* Clear the opening, 20 seconds of one at a time, then let two gather. */
  await p.evaluate(() => { window.__ttGameRate = 5; });
  for (let i = 0; i < 40; i++) {
    const s = await snap(p);
    if (s.gameMs >= 24000 || s.state !== "play") break;
    if (s.fragments[0]) await p.keyboard.type(s.fragments[0].text, { delay: 3 });
    await p.waitForTimeout(120);
  }
  /* A wrong key ends the combo, so the next clear opens one. */
  await p.keyboard.type("Z");
  const s0 = await until(p, (s) => s.fragments.length >= 2, 12000);
  await p.evaluate(() => { window.__ttGameRate = 1; });
  const b0 = await snap(p);
  chk(!!s0, "after its opening the storm puts more than one fragment on screen");
  if (s0) {
    const f1 = s0.fragments[0].text;
    const others = s0.fragments.slice(1).map((f) => f.text);
    await p.keyboard.type(f1, { delay: 10 });
    await p.waitForTimeout(60);
    const s1 = await snap(p);
    chk(s1.score - b0.score === expectedBase(f1) && s1.cleared === b0.cleared + 1 && s1.combo === 1, `typing ${f1} scores its base, ${expectedBase(f1)}, and opens the combo`, JSON.stringify({ score: s1.score, cleared: s1.cleared, combo: s1.combo }));
    chk(!s1.fragments.some((f) => f.text === f1) && others.every((o) => s1.fragments.some((f) => f.text === o)) && s1.buffer === "", "it is gone, the others stay, and the line is empty with no key pressed after it", JSON.stringify(s1.fragments.map((f) => f.text)));
    const s2 = await until(p, (s) => s.fragments.length >= 1, 8000);
    const f2 = s2.fragments[0].text;
    await p.keyboard.type(f2, { delay: 10 });
    await p.waitForTimeout(60);
    const s3 = await snap(p);
    chk(s3.score - s1.score === expectedScore(f2, 2) && s3.combo === 2, `the second, ${f2}, scores 10% more: ${expectedScore(f2, 2)}`, `${s3.score - s1.score}`);
  }

  console.log("\n## 4. A wrong key, and Enter");
  const s4 = await until(p, (s) => s.fragments.length >= 1, 8000);
  const w0 = s4.wrong, combo0 = s4.combo;
  const bad = "Z";
  const startsAny = s4.fragments.some((f) => f.text.startsWith(bad));
  await p.keyboard.type(bad);
  const s5 = await snap(p);
  chk(!startsAny && s5.wrong === w0 + 1 && s5.buffer === "" && s5.combo === 0 && s5.bad, "a key that starts no fragment is counted, not typed, breaks the combo, and turns the line red", JSON.stringify({ wrong: s5.wrong, buffer: s5.buffer, combo: `${combo0} -> ${s5.combo}`, bad: s5.bad }));
  const f = s5.fragments[0].text;
  await p.keyboard.type(f.slice(0, 2));
  await p.keyboard.press("Enter");
  const s6 = await snap(p);
  chk(s6.buffer === "" && s6.wrong === s5.wrong && s6.score === s5.score, "Enter empties the line, with no penalty", JSON.stringify({ buffer: s6.buffer, wrong: s6.wrong }));
  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 5. A phone's smart punctuation");
{
  const { ctx, p } = await game("prose");
  /* A fragment with a straight quote or two hyphens, typed as iOS sends
     it: a curly quote, an em dash. */
  const s = await (async () => {
    /* Clear what comes until one has a quote or two hyphens. */
    for (const t0 = Date.now(); Date.now() - t0 < 40000;) {
      const x = await snap(p);
      if (x.fragments.some((f) => /"|--/.test(f.text))) return x;
      if (x.fragments[0]) await p.keyboard.type(x.fragments[0].text, { delay: 3 });
      await p.waitForTimeout(100);
    }
    return null;
  })();
  if (s) {
    const f = s.fragments.find((x) => /"|--/.test(x.text)).text;
    let curly = f.replace(/--/g, "—");
    let open = true;
    curly = curly.replace(/"/g, () => { const c = open ? "“" : "”"; open = !open; return c; }).replace(/'/g, "’");
    const before = await snap(p);
    for (const ch of curly) await p.keyboard.insertText(ch);
    await p.waitForTimeout(80);
    const after = await snap(p);
    chk(after.cleared === before.cleared + 1 && after.wrong === before.wrong && !after.fragments.some((x) => x.text === f), `"${curly}", typed with smart punctuation, clears ${f}`, JSON.stringify({ cleared: after.cleared - before.cleared, wrong: after.wrong - before.wrong }));
  } else chk(false, "a fragment with a quote or a dash came within 40 seconds");
  await ctx.close();
}

console.log("\n## 6. Leaks, and the end of a round");
{
  const { ctx, p } = await game("code", { rate: 4 });
  /* Clear fragments to open a combo, then stop typing: at least ten
     keys of them, the fewest a round needs to be kept (games/shell.js,
     MIN_KEYS), since a code fragment can be shorter than that. */
  let typedKeys = 0;
  for (let n = 0; n < 6 && typedKeys < 10; n++) {
    const s0 = await until(p, (s) => s.fragments.length >= 1, 8000);
    if (!s0) break;
    await p.keyboard.type(s0.fragments[0].text, { delay: 5 });
    typedKeys += s0.fragments[0].text.length;
    await p.waitForTimeout(100);
  }
  /* The beam rests on the fragment being typed, or the one nearest the sea. */
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const s0 = await until(p, (s) => s.fragments.length >= 1 && s.beam && s.beam.on, 8000);
    if (!s0) break;
    const text = s0.fragments.slice().sort((x, y) => y.p - x.p)[0].text;
    await p.waitForTimeout(450);
    const idle = await snap(p);
    await p.keyboard.type(text.slice(0, 2), { delay: 30 });
    await p.waitForTimeout(250);
    const typing = await snap(p);
    beams.push({ text, idle: [idle.beam.on, +idle.beam.off.toFixed(3)], typing: [typing.beam.on, +typing.beam.off.toFixed(3)] });
    await p.keyboard.type(text.slice(2), { delay: 5 });
    await p.waitForTimeout(100);
  }
  chk(beams.length === 4 && beams.every((b) => b.typing[0] === b.text && b.idle[1] < 0.06 && b.typing[1] < 0.06), "the lighthouse's beam rests on the fragment being typed, and on the lowest when none is begun", JSON.stringify(beams));
  const before = await snap(p);
  chk(before.lamps === 3, "three lamps are lit, one for each fragment that may be let by", String(before.lamps));
  /* Watched from inside the page, in every frame: at this rate two fragments
     may land between two looks from outside. */
  const leak = await p.evaluate(() => new Promise((done) => { const t0 = performance.now(); const look = () => { const s = window.__ttGame.snapshot(); if (s && s.shields < 3) done(s); else if (performance.now() - t0 > 20000) done(null); else requestAnimationFrame(look); }; look(); }));
  chk(!!leak && leak.lamps === 2, "and a leak puts one out", leak && String(leak.lamps));
  chk(!!leak && leak.shields === 2 && leak.combo === 0 && leak.score === before.score && leak.cleared === before.cleared && leak.leaks === 1, "one leak costs one lamp and the combo, and no points", leak && JSON.stringify({ shields: leak.shields, combo: `${before.combo} -> ${leak.combo}`, score: `${before.score} -> ${leak.score}` }));
  const ended = await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 30000 }).then(() => true).catch(() => false);
  const end = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, focus: document.activeElement.id, stage: document.querySelectorAll("#gx-stage [data-frag]").length }));
  chk(ended && /storm wins|personal best/i.test(end.title) && end.focus === "gx-again", "three leaks end the round: the storm wins, and Play again has focus", JSON.stringify(end));
  const prof = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0]);
  const m = ((prof.gameStats || {}).byMode || {})["storm-code-90"];
  chk(!!m && m.rounds === 1 && m.highScore === before.score && m.bestCount === before.cleared && typeof m.lastPlayedAt === "string", "the round is kept under storm-code-90, with its score and its count", JSON.stringify(m));
  await ctx.close();
}

console.log("\n## 7. The storm");
{
  const L = [0, 10, 30, 60, 90].map((t) => R.loadAt(t * 1000, 40));
  chk(L.every((x, i) => !i || x > L[i - 1]) && L[0] < 0.4 && L[4] > 1.2 && R.loadAt(300000, 40) === L[4], "it asks for more with time, from under half of what the typist can do to more than all", L.map((x) => x.toFixed(2)).join(" "));
  chk([20, 40, 80].every((p, i, a) => !i || R.gapMs("(a, b, c)", 50000, p) < R.gapMs("(a, b, c)", 50000, a[i - 1])) && R.fallMs("(sic!)", 80000, 40) < R.fallMs("(sic!)", 0, 40), "a higher pace brings them closer together, and they fall faster toward the end");
  /* No plate ever lies on the keeper. The game's own rule for where a plate
     stands (plateSpot in games/storm.js) is asked for every place a fragment
     can be, on a phone and on a wide screen, with the keeper where the stage
     itself says it stands: the plate is always inside the stage and never
     meets the figure, with room for the tallest build and what it wears. */
  for (const [name, view, mobile] of [["a phone", { width: 390, height: 844 }, true], ["a wide screen", { width: 1440, height: 900 }, false]]) {
    const g = await game("mixed", { view, mobile });
    const seen = await g.p.evaluate(async () => {
      const s = window.__ttGame.snapshot(), url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/js\/games\/storm\.js/.test(u)) || "/assets/js/games/storm.js";
      const { plateSpot, PLATE_H } = await import(url), [W, H] = s.stage, k = s.keeper; let asked = 0, on = 0, out = 0, worst = "";
      for (const w of [48, 96, 150]) for (const pw of [54, 146]) for (let x = 4; x <= W - w - 4; x += 5) for (let y = 0; y <= H - 40; y += 5) {
        asked++; const [hx, hy] = plateSpot(x, y, w, 40, W, pw, PLATE_H, k);
        if (hx < 0 || hx + pw > W || hy < 0) { out++; worst ||= `outside at ${x},${y}`; }
        if (hx < k[2] && hx + pw > k[0] && hy < k[3] && hy + PLATE_H > k[1]) { on++; worst ||= `on the keeper at ${x},${y}`; }
      }
      const hat = document.querySelector(".gx-storm__hint");
      return { asked, on, out, worst, keeper: k.map(Math.round), stage: [W, H], keeperInStage: k[0] >= 0 && k[2] <= W && k[1] >= 0 && k[3] <= H + 4, tall: Math.round(k[3] - k[1]), hint: !!hat };
    });
    chk(seen.asked > 2000 && seen.on === 0 && seen.out === 0 && seen.keeperInStage && seen.tall > 40, `on ${name}, the plate of a key and its hand never lies on the keeper, wherever its fragment is (${seen.asked} places)`, JSON.stringify(seen));
    await g.ctx.close();
  }
  /* The round below is kept going across several steps, so nothing else is opened while it runs. */
  const { ctx, p } = await game("mixed", { rate: 6, prefs: { gamePace: { "storm-mixed-90": 40 } } });
  let most = 0, long = 0, hints = 0, wrongKey = [];
  for (;;) {
    const s = await snap(p);
    if (s.state !== "play" || s.gameMs >= 19000) break;
    most = Math.max(most, s.fragments.length);
    if (s.fragments[0]) {
      const t = s.fragments[0].text;
      if (R.costOf(t) > R.STORM.SHORT) long++;
      const key = await p.evaluate(() => { const k = document.querySelector(".gx-storm__hint kbd"), f = document.querySelector("[data-frag]:not(.is-caught)"); if (!k || !f) return null; /* not one still fading */ const a = k.getBoundingClientRect(), b = f.getBoundingClientRect(), st = document.getElementById("gx-stage").getBoundingClientRect(); return { ch: k.textContent, hand: document.querySelector(".gx-storm__hint span")?.textContent || "", px: parseFloat(getComputedStyle(k).fontSize), clear: a.left >= b.right - 1 || a.right <= b.left + 1, inside: a.left >= st.left - 1 && a.right <= st.right + 1 }; });
      if (key) { hints++; if (!t.includes(key.ch) || !/[^A-Za-z0-9 ]/.test(key.ch) || !/^(left|right) hand$/.test(key.hand) || key.px < 24 || !key.clear || !key.inside) wrongKey.push([t, key]); }
      await p.keyboard.type(t, { delay: 3 });
    }
    await p.waitForTimeout(60);
  }
  chk(most === 1 && long === 0, "the first 20 seconds bring one short fragment at a time", JSON.stringify({ most, long }));
  chk(hints >= 3 && !wrongKey.length, "its hardest key stands beside it, large, over nothing, with the hand that reaches it", JSON.stringify({ hints, wrong: wrongKey.slice(0, 2) }));
  /* The opening's last piece keeps its key until it is typed; no later
     piece has one. */
  let withKey = 0, seen = 0;
  for (;;) {
    const s = await snap(p);
    if (s.state !== "play" || s.gameMs > 45000) break;
    if (s.gameMs > 21000 && s.fragments[0]) {
      if (seen && s.hint) withKey++;
      seen++;
    }
    if (s.fragments[0]) await p.keyboard.type(s.fragments[0].text, { delay: 1 });
    await p.waitForTimeout(60);
  }
  chk(seen >= 4 && withKey === 0, "and after them no piece has one", JSON.stringify({ seen, withKey }));
  /* Type on to the end: a fast hand outlasts pace 40. */
  for (;;) {
    const s = await snap(p);
    if (s.state !== "play") break;
    const f = s.fragments.slice().sort((x, y) => (1 - x.p) * x.fallMs - (1 - y.p) * y.fallMs)[0];
    if (f) await p.keyboard.type(f.text, { delay: 1 }); else await p.waitForTimeout(20);
  }
  await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 8000 }).catch(() => {});
  const w = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, ms: window.__ttGame.snapshot().gameMs, m: JSON.parse(localStorage.getItem("tt:profiles"))[0].gameStats.byMode["storm-mixed-90"], next: document.getElementById("gx-next").textContent }));
  chk(w.m && w.m.wins === 1 && w.m.topPace === 40 && w.ms >= 90000 && w.ms <= 90301 && w.next === "Try 45 wpm", "whoever keeps a lamp for 90 seconds has outlasted it, and is offered the next pace", JSON.stringify(w));
  await ctx.close();
  const ph = await game("mixed", { view: { width: 390, height: 844 }, mobile: true });
  const s = await until(ph.p, (x) => x.fragments.length >= 1, 8000);
  const h = await ph.p.evaluate(() => { const k = document.querySelector(".gx-storm__hint"), r = k.getBoundingClientRect(); return { key: k.querySelector("kbd").textContent, hand: !!k.querySelector("span"), inside: r.left >= 0 && r.right <= 390 }; });
  chk(!!s && h.key && !h.hand && h.inside, "on a phone the key is shown, and no hand is named", JSON.stringify(h));
  await ph.ctx.close();
}

console.log("\n## 8. Skip punctuation, overridden out loud");
{
  const off = await game("mixed", { start: false });
  chk(await off.p.locator("#gx-notice").isHidden(), "with Skip punctuation off, no notice");
  await off.ctx.close();
  const on = await game("mixed", { start: false, prefs: { skipPunctuation: true } });
  const t = await on.p.locator("#gx-notice").textContent();
  chk(await on.p.locator("#gx-notice").isVisible() && /Skip punctuation/.test(t) && /is off in this game/.test(t), "with it on, the start screen says it is off in this game", t);
  await on.p.click("#game-start");
  await on.p.waitForFunction(() => window.__ttGame.state === "play");
  const s = await until(on.p, (s) => s.fragments.length >= 1, 8000);
  const f = s.fragments[0].text;
  await on.p.keyboard.type(f.replace(/[^A-Za-z0-9 ]/g, ""), { delay: 5 });
  const s2 = await snap(on.p);
  chk(s2.cleared === 0, "and typing a fragment without its punctuation clears nothing", JSON.stringify({ f, cleared: s2.cleared }));
  await on.ctx.close();
}

console.log("\n## 9. Lanes");
for (const [view, mobile, lanes] of [[{ width: 390, height: 844 }, true, 2], [{ width: 768, height: 1024 }, true, 3], [{ width: 1280, height: 800 }, false, 4]]) {
  const { ctx, p } = await game("mixed", { view, mobile, rate: 3 });
  const s = await until(p, (s) => s.fragments.length >= 2, 15000);
  const fit = await p.evaluate(() => {
    const st = document.getElementById("gx-stage").getBoundingClientRect();
    return [...document.querySelectorAll("#gx-stage [data-frag]")].map((e) => { const r = e.getBoundingClientRect(); return { inside: r.left >= st.left - 1 && r.right <= st.right + 1, font: parseFloat(getComputedStyle(e).fontSize) }; });
  });
  const used = new Set(((await snap(p)).fragments || []).map((f) => f.lane));
  chk(!!s && Math.max(...used) < lanes && fit.length >= 2 && fit.every((f) => f.inside && f.font >= 16), `${view.width} px: ${lanes} lanes, every fragment inside the stage at 16 px or more`, JSON.stringify({ lanes: [...used], fit }));
  await ctx.close();
}

console.log("\n## 12. What is shown is what is typed");
{
  const { ctx, p } = await game("code");
  await until(p, (s) => s.fragments.length >= 1, 8000);
  const lig = await p.evaluate(() => ["#gx-stage [data-frag]", "#gx-stage .gx-fall__rest", "#gx-typed"].map((q) => getComputedStyle(document.querySelector(q)).fontVariantLigatures));
  chk(lig.length === 3 && lig.every((x) => x === "none"), "the typing font joins no two marks into one, on the stage or in the line", lig.join(", "));
  await ctx.close();
}

console.log("\n## 10. The pace, in the points and on the board");
{
  const { ctx, p } = await game("numbers", { prefs: { gamePace: { "storm-numbers": 80 } } });
  const s0 = await until(p, (s) => s.fragments.length >= 1, 8000);
  const f = s0.fragments[0].text;
  await p.keyboard.type(f, { delay: 5 });
  const s1 = await snap(p);
  chk(s1.pace === 80 && s1.score === Math.round(expectedBase(f) * 2), `at pace 80 ${f} is worth twice its base`, `${s1.score}, base ${expectedBase(f)}`);
  await ctx.close();
  const { checkRound } = await import(pathToFileURL(resolve(ROOT, "src/assets/js/games/game-check.js")).href);
  const gaps = [130, 170, 230, 270], n = 200;
  const log = { t: Array.from({ length: n }, (_, i) => gaps[i % 4]), k: "a".repeat(n), r: "r".repeat(n) };
  const judge = (score, pace, board = "storm-mixed-90") => checkRound({ board, log, claimed: { score, ms: 41000, count: 1, ...(pace ? { pace } : {}) } });
  chk(judge(2200).ok && !judge(2300).ok && judge(4400, 80).ok && !judge(4500, 80).ok && !judge(20000, 9999).ok && judge(2200, 130, "storm").ok && !judge(2300, 130, "storm").ok, "the board takes a score its keys could earn at its pace, and no more; a round with no pace, and every endless one, counts at one", JSON.stringify([judge(2200), judge(2300), judge(4400, 80), judge(4500, 80)].map((x) => x.reason)));
}

console.log("\n## 11. Endless");
{
  chk(R.endlessGapMs(0) === 2000 && R.endlessGapMs(45000) === 1370 && R.endlessGapMs(600000) === 700 && R.endlessFallMs(0) === 10000 && R.endlessFallMs(40000) === 7800 && R.endlessFallMs(600000) === 5000, "it keeps its curve: 2 seconds apart to 0.7, and 10 seconds of fall to 5");
  let done = "";
  const e = R.makeEndless({ on: (what) => { if (what !== "spawn") done = what; } });
  for (let t = 0; t < 600000; t += 20) { e.step(20, t); for (const f of e.live.slice()) if (f.p > 0.5) e.clear(f); }
  chk(!e.over && !done, "with every fragment cleared it is still going after ten minutes");
  const old = { storm: { highScore: 5120, bestStreak: 30, bestCount: 41, rounds: 7, totalCaught: 200, lastPlayedAt: "2026-12-01T00:00:00.000Z" } };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.addInitScript((old) => {
    if (localStorage.getItem("tt:profiles")) return;
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, settings: {}, sessions: [], gameStats: { rounds: 7, byMode: old } }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, old);
  await p.goto(B + "/practice/storm/", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  const face = () => p.evaluate(() => ({ best: document.querySelector('[data-gx-mode="mixed"] [data-gx-best]').textContent, on: document.querySelector('[data-gx-mode][aria-pressed="true"]').dataset.gxMode, length: document.getElementById("gx-length-in").selectedOptions[0].textContent, shown: !document.getElementById("gx-length").hidden, pace: !document.getElementById("gx-pace").hidden, h: document.getElementById("gx-length-in").getBoundingClientRect().height, url: location.search }));
  const back = await face();
  chk(back.length === "Endless" && /5,120/.test(back.best) && !back.pace, "a person whose only bests are endless finds Endless chosen, with their best in view", JSON.stringify(back));
  await p.selectOption("#gx-length-in", "timed");
  const a = await face();
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  const again = await face();
  await p.goto(B + "/practice/storm/", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  const plain = await face();
  chk(again.length === "90 seconds" && plain.length === "90 seconds" && a.url === "?length=90", "90 seconds, once chosen, is remembered", JSON.stringify({ again, plain, url: a.url }));
  await p.selectOption("#gx-length-in", "endless");
  const b = await face();
  await p.goto(B + "/practice/storm/", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  chk((await face()).length === "Endless", "and so is Endless", JSON.stringify(await face()));
  await p.goto(B + "/practice/storm/?mode=prose&length=90", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  const named = await face();
  await p.goto(B + "/practice/storm/?mode=prose", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  const kept = await face();
  chk(named.length === "90 seconds" && named.on === "prose" && kept.length === "Endless" && kept.on === "prose", "a link that names 90 seconds opens it, and one that names only a mode opens the length you chose", JSON.stringify({ named: named.length, kept: kept.length }));
  /* The modes are behind one picture (games/folds.js). */
  const pick = async (id) => { await p.tap('[data-gx-fold="gx-modes"]'); await p.tap(`[data-gx-mode="${id}"]`); };
  await pick("mixed");
  await pick("numbers");
  const n = await p.evaluate(() => ({ mode: window.__ttGame.mode, hidden: document.getElementById("gx-length").hidden }));
  await pick("mixed");
  chk(a.length === "90 seconds" && a.pace && a.best === "" && a.h >= 44, "under 90 seconds, an old best is not shown as one of its own", JSON.stringify(a));
  chk(b.length === "Endless" && b.on === "mixed" && !b.pace && /5,120/.test(b.best) && b.url === "?mode=mixed-endless", "Endless shows the old best, and has no pace", JSON.stringify(b));
  chk(n.mode === "numbers" && n.hidden, "Numbers has no endless form, and offers none", JSON.stringify(n));
  await p.evaluate(() => { window.__ttGameRate = 4; });
  await p.tap("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  const s0 = await until(p, (s) => s.fragments.length >= 1, 8000);
  await p.keyboard.type(s0.fragments[0].text, { delay: 3 });
  const s1 = await until(p, (s) => s.fragments.length >= 1, 8000);
  if (s1) await p.keyboard.type(s1.fragments[0].text, { delay: 3 });
  const mid = { pace: s0.pace, weight: s0.weight, hud: await p.evaluate(() => [...document.querySelectorAll("#gx-stats [data-hud]")].map((e) => e.dataset.hud).join()) };
  await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 40000 }).catch(() => {});
  const by = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].gameStats.byMode);
  chk(mid.pace === null && mid.weight === 1 && mid.hud === "score,combo" && by.storm.rounds === 8 && by.storm.highScore === 5120 && !("storm-mixed-90" in by), "an endless round has no clock, and is kept beside the old rounds with the old best still standing", JSON.stringify({ mid, by }));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const tile = await p.evaluate(() => document.querySelector('.game-tile[data-game-id="storm"] [data-game-top]').textContent);
  chk(tile === "Best 5,120", "the games page shows an endless best on the storm's tile", tile);
  await ctx.close();
}

/* The fastest typing, 35 ms between keys, with everything at its fullest: the
   beam once flashed three times in a second there, and two is the most. */
console.log("\n## 13. Flashes");
{
  const r = await fastest(browser, B + "/practice/storm/");
  chk(r.typed > 30 && r.frames >= 20 && r.light <= 2 && r.red <= 2, "typed as fast as can be, nothing flashes more than twice in a second", JSON.stringify(r));
  const s = await fastest(browser, B + "/practice/storm/", { wide: 390, tall: 844 });
  chk(s.typed > 30 && s.frames >= 20 && s.light <= 2 && s.red <= 2, "nor on a phone, where small pictures move", JSON.stringify(s));
}
/* A phone with its keyboard up, slowed four times: the median key is seen in
   40 ms, and the slowest twentieth in under 100. */
{
  const r = await lateness(browser, B + "/practice/storm/");
  timed(r.keys > 15 && inTime(r), "at 390 by 500, slowed four times, a key is seen in time", JSON.stringify(r), r.reads);
  for (const [ok, what, r2] of await sharpLines(browser, B + "/practice/storm/", { far: 2, wide: true })) chk(ok, what, JSON.stringify(r2));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
leave(fail, timed.owed);
