#!/usr/bin/env node
/* Punctuation Storm (games/storm.js, engine/punct-fragments.js): gate
   the mechanic, not the markup.

   Every section types real fragments and demands an exact number back,
   or measures the storm over game time. Every .every() is paired with a
   length check, since [].every() is true.

     1. The page: a real page in the games' shell, with three modes.
     2. The pool: printable ASCII, punctuation in every fragment, no
        duplicates, nothing over 20 characters, and the three modes'
        sets as stated (Code is code, Prose has none, Mixed is both).
     3. Typing a fragment exactly clears it the moment it matches, with
        no key after it, and scores 10 a punctuation mark plus 1 a
        character, then 10% more for each fragment already in the combo.
     4. A key that starts no fragment is counted and not typed, and
        Enter empties the line without a penalty.
     5. A phone's smart punctuation types the plain key: a curly quote
        types ", an em dash from "--" types two hyphens.
     6. A leak costs one shield and the combo, and no points; three end
        the round, and the round is kept under its mode's key.
     7. The storm builds with game time: the gap between fragments and
        the time a fall takes both shrink, to their floors and no
        further; never with the score.
     8. Skip punctuation is overridden, and the start screen says so
        only when it is on.
     9. Lanes: two on a phone, three on a tablet, four on a computer,
        and every fragment fits its lane at 16 px or more.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-punctuation-storm.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

/* The scoring rule as the page states it, written out again. */
const puncts = (s) => (String(s).match(/[^A-Za-z0-9 ]/g) || []).length;
const expectedBase = (s) => 10 * puncts(s) + String(s).length;
const expectedScore = (s, comboAfter) => Math.round(expectedBase(s) * (1 + 0.1 * (Math.max(1, comboAfter) - 1)));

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
  const d = await p.evaluate(() => ({ title: document.title, slug: document.body.dataset.page, modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode), game: window.__ttGame.id }));
  chk(resp.status() === 200 && /Punctuation Storm/.test(d.title) && d.slug === "practice-storm" && d.game === "storm", "/practice/storm/ is the storm, in the games' shell", JSON.stringify(d));
  chk(d.modes.join() === "mixed,prose,code", "three modes: Mixed, Prose and Code", d.modes.join());
  await ctx.close();
}

console.log("\n## 3. Typing a fragment exactly");
{
  const { ctx, p, errors } = await game("mixed");
  const s0 = await until(p, (s) => s.fragments.length >= 2, 12000);
  chk(!!s0, "the storm puts more than one fragment on screen");
  if (s0) {
    const f1 = s0.fragments[0].text;
    const others = s0.fragments.slice(1).map((f) => f.text);
    await p.keyboard.type(f1, { delay: 10 });
    await p.waitForTimeout(60);
    const s1 = await snap(p);
    chk(s1.score === expectedBase(f1) && s1.cleared === 1 && s1.combo === 1, `typing ${f1} scores its base, ${expectedBase(f1)}, and opens the combo`, JSON.stringify({ score: s1.score, cleared: s1.cleared, combo: s1.combo }));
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
  const s = await until(p, (s) => s.fragments.some((f) => /"|--/.test(f.text)), 25000);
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
  } else chk(false, "a fragment with a quote or a dash came within 25 seconds");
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
  const before = await snap(p);
  const leak = await until(p, (s) => s.shields < 3, 20000);
  chk(!!leak && leak.shields === 2 && leak.combo === 0 && leak.score === before.score && leak.cleared === before.cleared && leak.leaks === 1, "one leak costs one shield and the combo, and no points", leak && JSON.stringify({ shields: leak.shields, combo: `${before.combo} -> ${leak.combo}`, score: `${before.score} -> ${leak.score}` }));
  const ended = await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 30000 }).then(() => true).catch(() => false);
  const end = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, focus: document.activeElement.id, stage: document.querySelectorAll("#gx-stage [data-frag]").length }));
  chk(ended && /storm wins|personal best/i.test(end.title) && end.focus === "gx-again", "three leaks end the round: the storm wins, and Play again has focus", JSON.stringify(end));
  const prof = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0]);
  const m = ((prof.gameStats || {}).byMode || {})["storm-code"];
  chk(!!m && m.rounds === 1 && m.highScore === before.score && m.bestCount === before.cleared && typeof m.lastPlayedAt === "string", "the round is kept under storm-code, with its score and its count", JSON.stringify(m));
  await ctx.close();
}

console.log("\n## 7. The storm builds with game time");
{
  chk(F.spawnIntervalMs(0) === F.STORM.SPAWN_START_MS && F.fallMs(0) === F.STORM.FALL_START_MS, "it opens at its stated rate", `${F.spawnIntervalMs(0)} ms, ${F.fallMs(0)} ms`);
  chk(F.spawnIntervalMs(45) < F.spawnIntervalMs(0) && F.fallMs(45) < F.fallMs(0), "both shrink with time");
  chk(F.spawnIntervalMs(600) === F.STORM.SPAWN_FLOOR_MS && F.fallMs(600) === F.STORM.FALL_FLOOR_MS, "and stop at their floors", `${F.spawnIntervalMs(600)} ms, ${F.fallMs(600)} ms`);
  chk(F.spawnIntervalMs(90) <= F.STORM.SPAWN_FLOOR_MS + 100 && F.spawnIntervalMs(20) > 1500, "it builds over about 90 seconds, not 20", `${F.spawnIntervalMs(20)} ms at 20 s`);
  /* In the browser: the round's own readings at game time 0 and 12 s
     (run 8 times faster), whatever the score. */
  const { ctx, p } = await game("mixed", { rate: 8 });
  const a = await snap(p);
  const b = await until(p, (s) => s.gameMs >= 12000 || s.state !== "play", 15000);
  chk(!!b && a.spawnMs > b.spawnMs && a.fallMs > b.fallMs && b.score === 0, "a round left alone grows faster with game time alone", b && JSON.stringify({ spawn: `${Math.round(a.spawnMs)} -> ${Math.round(b.spawnMs)}`, fall: `${Math.round(a.fallMs)} -> ${Math.round(b.fallMs)}` }));
  await ctx.close();
}

console.log("\n## 8. Skip punctuation, overridden out loud");
{
  const off = await game("mixed", { start: false });
  chk(await off.p.locator("#gx-notice").isHidden(), "with Skip punctuation off, no notice");
  await off.ctx.close();
  const on = await game("mixed", { start: false, prefs: { skipPunctuation: true } });
  const t = await on.p.locator("#gx-notice").textContent();
  chk(await on.p.locator("#gx-notice").isVisible() && /Skip punctuation/.test(t) && /ignores it/.test(t), "with it on, the start screen says the storm ignores it", t);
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

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
