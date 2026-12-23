#!/usr/bin/env node
/* A layout of a person's own, and what judges it (engine/own-layout.js,
   engine/layout-judge.js, pages/own-layout-page.js, keyboards/jobs.js `types`;
   plans/keyboards-free.md, release 6).

   BASE_URL=http://127.0.0.1:8765 node scripts/check-own-layout.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { getLayout, LAYOUT_LIST, LAYOUTS, translateCode, keyCellFor } from "../src/assets/js/engine/layouts.js";
import { KEYS, isOwn, readOwn, withSwap, ownId, mapOf, baseOf } from "../src/assets/js/engine/own-layout.js";
import { pairsOf, judge, bestSwap, effort, ENOUGH } from "../src/assets/js/engine/layout-judge.js";
import { stepsBetween, canCross, stepId } from "../src/assets/js/engine/bridge.js";
import { cleanKeyJobs, HOLD_MARKS } from "../src/assets/js/keyboards/jobs.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };

console.log("\nAn address for every layout");
{
  const bad = []; let long = 0;
  for (const l of LAYOUT_LIST) {
    const L = getLayout(l.id); if (!L) continue;
    for (let t = 0; t < 12; t++) {
      let id = l.id; const at = Object.fromEntries(KEYS.map((c) => [c, c]));
      for (let i = 0; i < 1 + rnd(60); i++) { const a = KEYS[rnd(47)], b = KEYS[rnd(47)]; if (a === b) continue; id = withSwap(id, a, b); [at[a], at[b]] = [at[b], at[a]]; }
      long = Math.max(long, id.length);
      const O = getLayout(id);
      if (!O) { bad.push(`${id} is no layout`); continue; }
      for (const c of KEYS) if (L.codes[c] && (O.codes[c].base !== L.codes[at[c]].base || O.codes[c].shift !== L.codes[at[c]].shift)) { bad.push(`${id}: ${c}`); break; }
      if (ownId(l.id, mapOf((readOwn(id) || { swaps: [] }).swaps)) !== id) bad.push(`${id} has another address`);
    }
  }
  chk(!bad.length, "828 layouts made by trading keys: each is what it says, capitals too, and has one address", bad.slice(0, 5).join("; "));
  chk(long < 130, `the longest address is ${long} letters`);
  chk(withSwap(withSwap("qwerty", "KeyA", "KeyB"), "KeyB", "KeyA") === "qwerty" && baseOf("qwerty~own~aB") === "qwerty", "traded back, it is the layout it began as");
  chk(["qwerty~own~", "qwerty~own~a", "none~own~ab", "qwerty~own~aa", "qwerty~own~a1", "qwerty~own~ba", "<b>~own~ab"].every((x) => getLayout(x) === null && LAYOUTS[x] === undefined), "what is not an address is no layout", ["qwerty~own~", "qwerty~own~a", "none~own~ab", "qwerty~own~aa", "qwerty~own~a1", "qwerty~own~ba"].filter((x) => getLayout(x)).join());
  const mine = withSwap(withSwap("qwerty", "KeyE", "KeyJ"), "KeyT", "KeyF"), S = stepsBetween(getLayout("qwerty"), getLayout(mine));
  chk(canCross(getLayout("qwerty"), getLayout(mine)) && S.length >= 2 && getLayout(stepId("qwerty", mine, 1)) && !isOwn(stepId("qwerty", mine, 1)), "the bridge leads to one, step by step");
}

console.log("\nThe judge");
{
  const { pairs, own } = pairsOf({}), J = (x) => judge(x, pairs);
  chk(!own && ["dvorak", "colemak", "workman"].every((x) => J(x).home > 2 * J("qwerty").home && J(x).same < J("qwerty").same && J(x).travel < J("qwerty").travel / 2) && effort(J("azerty")) > effort(J("qwerty")), "it finds what is known: Dvorak, Colemak and Workman ask less of the hands than QWERTY");
  let id = "qwerty", e = effort(J(id)); const down = [];
  for (let i = 0; i < 8; i++) { const s = bestSwap(id, pairs); if (!s) break; const now = effort(judge(s.id, pairs)); down.push(now < e && Math.abs(now - effort(s.after)) < 1e-6); id = s.id; e = now; }
  chk(down.length > 4 && down.every(Boolean) && e < effort(J("qwerty")) / 2, "each trade it offers is one that helps, and is what it said it would be", `${down.length} ${e}`);
  chk(bestSwap("qwerty", pairs, new Set(["e"])).letters.every((c) => c !== "e"), "a letter turned down is not offered again");
  const mine = pairsOf({ "ju": { n: 900, sumMs: 900 * 300 }, "um": { n: 400, sumMs: 400 * 100 }, "th": { n: 400, sumMs: 400 * 90 }, "he": { n: 300, sumMs: 300 * 90 }, " a": { n: 999, sumMs: 9 } });
  chk(mine.own && mine.pairs.find((p) => p[0] === "ju")[2] === 1 && !mine.pairs.some((p) => p[0] === " a") && !pairsOf({ th: { n: ENOUGH - 1, sumMs: 1 } }).own && bestSwap("qwerty", mine.pairs).letters.some((c) => "ju".includes(c)), "it judges by the person's own pairs once there are enough, and by the slow ones most", JSON.stringify(bestSwap("qwerty", mine.pairs)));
  chk(judge("russian", pairs) === null && bestSwap("russian", pairs) === null, "a layout that does not type them is not judged");
  chk(JSON.stringify(cleanKeyJobs({ hold: "F13", types: { KeyJ: "(", KeyK: "ab", KeyL: "é", F5: "(", ShiftLeft: "(", KeyA: 3 } }).types) === '{"KeyJ":"("}' && ![...HOLD_MARKS].some((m) => /[a-z<>]/i.test(m) && !"<>".includes(m)), "a held key types one mark from the site's list, and no letter");
}

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 950 } }), p = await ctx.newPage();
await pageModules(ctx);
p.on("pageerror", (e) => errors.push(e.message));
const line = () => p.locator("#br-line").textContent();
const me = () => p.evaluate(async () => { const q = (await import(__mod("/assets/js/profiles.js"))).getActive(); return { layout: q.settings.layout, pr: q.preferences, last: (q.sessions || []).at(-1) || null }; });
const raw = (code, type) => p.evaluate(([c, t]) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(t, { code: c, key: c, bubbles: true, cancelable: true })), [code, type]);
console.log("\nThe page");
{
  await p.goto(`${BASE}/lessons/layout/`, { waitUntil: "load" }); await p.waitForSelector("#br-own"); await p.click("#br-own");
  await p.locator('#tt-live-keyboard-svg [data-code="KeyE"]').click();
  chk(/^E trades with which key\?/.test(await line()), "a press takes a key up", await line());
  await p.locator('#tt-live-keyboard-svg [data-code="KeyF"]').click();
  let m = await me();
  chk((await line()) === "E and F trade places." && m.pr.ownLayout === withSwap("qwerty", "KeyE", "KeyF") && m.layout === "qwerty", "a second press trades them, and nothing else changes yet", await line());
  chk(/from 33 percent/.test(await p.locator("#own-table").textContent()), "the page says what it asks of the hands, beside what it was", await p.locator("#own-table").textContent());
  await p.click("#own-undo"); chk(!(await me()).pr.ownLayout, "Undo puts them back");
  await p.click("#own-suggest");
  const why = await p.locator("#own-why").textContent();
  chk(/^[A-Z;'] and [A-Z;,./']: your fingers would go \d+ percent less far/.test(why), "it offers one trade, with its reason", why);
  await p.click("#own-other"); chk((await p.locator("#own-why").textContent()) !== why, "and another");
  await p.click("#own-take"); await p.selectOption("#own-a", "KeyR"); await p.selectOption("#own-b", "KeyK");
  chk((await line()) === "R and K trade places.", "keys can be chosen by name", await line());
  const mine = (await me()).pr.ownLayout;
  await p.setViewportSize({ width: 390, height: 844 });
  const small = await p.evaluate(() => [...document.querySelectorAll("#br-room button, #br-room select, #br-room summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 43.9; }).map((e) => e.id || e.textContent));
  chk(!small.length && (await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), "on a phone every control is 44 px tall and nothing runs off the side", small.join());
  await p.setViewportSize({ width: 1280, height: 950 });
  await p.click("#own-type"); chk((await me()).layout === mine, "Type on it now makes it the layout");
  await p.evaluate(async () => { const x = await import(__mod("/assets/js/profiles.js")); x.updateActive((q) => { q.preferences = { ...q.preferences, keyJobs: { keys: {}, hold: "F13", types: { KeyD: "'" } } }; return q; }); });
  await p.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 20000 }); await p.waitForTimeout(500);
  const text = await p.evaluate(() => window.__tt.targetArr.join("")), press = async (ch) => p.keyboard.press(ch === " " ? "Space" : keyCellFor(ch, mine).code);
  /* Stop inside a word: at its end a wrong mark is a letter too many, shown
     after the word, and the cursor rightly stays (plans/slips.md). */
  const inside = /\S\S/.exec(text).index + 1;
  for (const ch of text.slice(0, inside)) await press(ch);
  const c0 = await p.evaluate(() => window.__tt.cursor);
  await raw("F13", "keydown"); await raw("KeyD", "keydown"); await raw("F13", "keyup"); await p.waitForTimeout(100);
  const typed = await p.evaluate((i) => { const e = window.__tt; const t = e.typed || e.typedArr || []; return { c: e.cursor, ch: Array.isArray(t) ? t[i] : null }; }, c0);
  chk(typed.c === c0 + 1 && typed.ch && typed.ch.ch === "'", "with the hold key down a key types its mark, once", JSON.stringify([c0, typed]));
  await p.keyboard.press("Backspace");
  for (const ch of text.slice(inside)) await press(ch);
  await p.waitForTimeout(1500);
  m = await me();
  chk(m.last && m.last.layout === mine && m.last.acc > 85, "a run on it is marked with it, and typed by its keys", JSON.stringify(m.last && [m.last.layout, m.last.acc]));
  await p.goto(`${BASE}/lessons/layout/`, { waitUntil: "load" }); await p.waitForSelector("#br-own"); await p.click("#br-own"); await p.click("#own-cross");
  m = await me();
  chk(m.pr.bridge && m.pr.bridge.to === mine && /^Step 1 of/.test(await line()) && m.layout === stepId("qwerty", mine, 1), "and the bridge takes a person there from where they were", `${await line()} ${m.layout}`);
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
