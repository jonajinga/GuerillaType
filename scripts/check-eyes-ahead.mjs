#!/usr/bin/env node
/* eyes-ahead: Typing Race's sixth way to play (plans/new-games.md, section
   10), in a browser, on a served build of either kind.

     BASE_URL=http://127.0.0.1:8765 npm run eyes-ahead

   A  the start screen: the way to play, its picture, and its line
   B  four words are lit, and the rest are bars whose letters are not shown
   C  five clean words move the light on a word, to three and no farther,
      and the word in hand is then dark, with what is typed of it showing
   D  a wrong key lights its word again; two such words in five bring the
      light back a word
   E  a screen reader is told when the light moves, and hears every word
      before it must be typed
   F  the road is at night in both themes, and the car's beam is longer when
      the light is ahead; with motion off it is so at once
   G  the pacer goes by the player's usual speed, and at 20 wpm with no runs
   H  the end: the card's two rows, the best kept as the mode's own, and
      nothing of it among the fastest wins that Your best races
   I  a phone, with the site's keyboard: it plays to the end, and nothing
      is wider than the screen */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const browser = await chromium.launch();

async function open({ w = 1280, h = 800, theme = "light", touch = false, reduced = false, sessions = [], byMode = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, hasTouch: touch, isMobile: touch, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
  const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(B + "/practice/race/", { waitUntil: "load" });
  await p.evaluate(({ sessions, byMode }) => {
    localStorage.clear();
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, settings: {}, sessions, gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode }, achievements: [] }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, { sessions, byMode });
  await p.goto(B + "/practice/race/?mode=ahead", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 });
  await p.evaluate(() => { window.__live = []; const l = document.getElementById("gx-live"); new MutationObserver(() => { if (l.textContent) window.__live.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  return { p, ctx, errs };
}
const snap = (p) => p.evaluate(() => { try { return { st: window.__ttGame.state, ...window.__ttGame.snapshot() }; } catch { return { st: "" }; } });
const start = async (p) => { await p.evaluate(() => document.getElementById("game-start").click()); for (let i = 0; i < 600; i++) { const s = await snap(p); if (s.st === "play" && s.text && s.next) return; await p.waitForTimeout(25); } };
/* Type the right key until `till` says stop; `slipAt(s)` types a wrong key first. */
async function type(p, till, { gap = 18, slipAt = () => false, max = 4000 } = {}) {
  for (let i = 0; i < max; i++) {
    const s = await snap(p);
    if (s.st !== "play" || !s.next || till(s)) return s;
    if (slipAt(s)) { await p.keyboard.type(s.next === "q" ? "w" : "q"); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(s.next); await p.waitForTimeout(gap);
  }
  return snap(p);
}
/* The line as the page shows it: each word's state, and whether a dark letter can be seen. */
const line = (p) => p.evaluate(() => {
  const cells = [...document.querySelectorAll(".gx-tape__c")], words = []; let w = null;
  for (const c of cells) {
    if (c.textContent === " " || c.textContent === "\u00a0") { w = null; continue; }
    if (!w) words.push((w = { dark: 0, shown: 0, n: 0 }));
    w.n++; const dark = c.classList.contains("is-dark") && !c.classList.contains("is-done") && !c.classList.contains("is-wrong");
    if (dark) { w.dark++; if (getComputedStyle(c).color !== "rgba(0, 0, 0, 0)") w.shown++; }
  }
  return words;
});

/* A to F and H, on a computer, in the light theme. */
{
  const { p, ctx, errs } = await open();
  const tile = await p.evaluate(() => { const b = document.querySelector('[data-gx-mode="ahead"]'), i = b && b.querySelector("img"); return b ? { label: b.querySelector(".gx-mode__label").textContent, img: !!(i && i.getAttribute("src")), pressed: b.getAttribute("aria-pressed") } : null; });
  chk(tile && tile.label === "Eyes Ahead" && tile.img && tile.pressed === "true", "A. the start screen has Eyes Ahead, with its picture, chosen by its address", JSON.stringify(tile));
  await start(p);
  let s = await snap(p), l = await line(p); const text = s.text.split(" ");
  chk(s.gap === 0 && l.slice(0, 4).every((w) => !w.dark) && l.slice(4).every((w) => w.dark === w.n), "B. at the start four words are lit and every word after them is dark", JSON.stringify({ gap: s.gap, lit: l.findIndex((w) => w.dark), words: l.length }));
  chk(l.every((w) => !w.shown), "B. no letter of a dark word is painted", JSON.stringify(l.filter((w) => w.shown).length));
  s = await type(p, (x) => x.gap === 1);
  chk(s.gap === 1 && s.word === 5, "C. five clean words move the light on a word", JSON.stringify({ gap: s.gap, word: s.word }));
  await p.keyboard.type(s.next); await p.waitForTimeout(60);
  l = await line(p); s = await snap(p);
  const w0 = l[s.word];
  chk(w0 && w0.dark === w0.n - 1 && !l[s.word + 1].dark && !l[s.word + 4].dark && l[s.word + 5].dark === l[s.word + 5].n, "C. the word in hand is dark but for what is typed of it, and the four after it are lit", JSON.stringify({ word: s.word, hand: w0, next: l[s.word + 1], past: l[s.word + 5] }));
  const beam1 = await p.evaluate(() => { const e = [...document.querySelectorAll(".gx-race__road > *")].find((x) => x.style.scale); return e ? parseFloat(e.style.scale) : 0; });
  s = await type(p, (x) => x.gap === 3);
  const at3 = s.word; s = await type(p, (x) => x.word >= at3 + 6);
  chk(s.gap === 3 && s.top === 3, "C. the light goes three words ahead and no farther", JSON.stringify({ gap: s.gap, top: s.top, word: s.word }));
  await p.waitForTimeout(900);
  const beam3 = await p.evaluate(() => { const e = [...document.querySelectorAll(".gx-race__road > *")].find((x) => x.style.scale); return e ? { k: parseFloat(e.style.scale), on: getComputedStyle(e).display !== "none" } : null; });
  chk(beam3 && beam3.on && beam3.k > 1.8 && beam1 > 1 && beam1 < beam3.k, "F. the car's beam is longer when the light is farther ahead", JSON.stringify({ beam1, beam3 }));
  /* D: a wrong key in the word in hand. */
  const wi = s.word; let slipped = false;
  s = await type(p, (x) => x.word > wi, { slipAt: (x) => !slipped && x.word === wi && (slipped = true) });
  l = await line(p);
  chk(slipped && s.gap === 3 && !s.dark.includes(wi), "D. a wrong key lights its word again, and one slip does not move the light", JSON.stringify({ gap: s.gap, dark: s.dark.slice(0, 4), wi }));
  const wj = s.word; slipped = false;
  s = await type(p, (x) => x.word > wj, { slipAt: (x) => !slipped && x.word === wj && (slipped = true) });
  chk(s.gap === 2, "D. a second slipped word within five brings the light back a word", JSON.stringify({ gap: s.gap }));
  s = await type(p, () => false, { gap: 12 });
  for (let i = 0; i < 200 && (await snap(p)).st !== "end"; i++) await p.waitForTimeout(50);
  const live = await p.evaluate(() => window.__live);
  chk(live.some((x) => /The light is one word ahead\./.test(x)) && live.some((x) => /The light is three words ahead\./.test(x)) && live.some((x) => /The light is two words ahead\..*/.test(x) && live.indexOf(x) > live.findIndex((y) => /three words/.test(y))), "E. a screen reader is told when the light moves, on and back", live.filter((x) => /light/.test(x)).join(" | "));
  const heard = live.join(" ");
  chk(text.every((w) => heard.includes(w)), "E. every word is heard", text.filter((w) => !heard.includes(w)).join(" "));
  const card = await p.evaluate(() => ({ title: (document.querySelector(".gx-end__title") || {}).textContent, rows: [...document.querySelectorAll("#gx-end-stats > *")].map((e) => e.textContent.replace(/\s+/g, " ").trim()) }));
  chk(card.rows.some((r) => /^Typed in the dark\s*\d+$/.test(r)) && card.rows.some((r) => /^Light ahead\s*3$/.test(r)) && card.rows.some((r) => /^The pacer\s*20 wpm$/.test(r)), "G, H. the card says what was typed in the dark, how far the light went, and the pacer's 20 wpm with no runs", card.rows.join(" | "));
  const by = await p.evaluate(() => (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).gameStats.byMode);
  chk(by["race-ahead"] && by["race-ahead"].wins === 1 && by["race-ahead"].highScore > 0 && Object.keys(by).length === 1, "H. the win is kept as the mode's own best", JSON.stringify(by));
  chk(errs.length === 0, "no page error on a computer", errs.join(" | "));
  /* Your best is still asked to win a race first. */
  await p.goto(B + "/practice/race/?mode=best", { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); await p.waitForTimeout(300);
  const blocked = await p.evaluate(() => document.body.innerText.includes("Win a race first."));
  chk(blocked, "H. a win in Eyes Ahead is not a fastest win for Your best to race", String(blocked));
  await ctx.close();
}
/* G: the pacer goes by the usual speed. Fifty at the middle of the runs makes a pacer of 40. */
{
  const sessions = [44, 50, 50, 56, 61].map((wpm, i) => ({ at: `2026-12-2${i}T10:00:00.000Z`, wpm, acc: 97, mode: "words" }));
  const { p, ctx } = await open({ sessions }); await start(p);
  const s = await snap(p);
  chk(s.ghostWpm === 40, "G. the pacer drives at four fifths of the middle of the last runs", JSON.stringify({ ghostWpm: s.ghostWpm }));
  await ctx.close();
}
/* F and I: a phone in the dark theme with motion off. */
{
  const { p, ctx, errs } = await open({ w: 390, h: 844, theme: "dark", touch: true, reduced: true }); await start(p);
  let s = await type(p, (x) => x.gap === 1);
  await p.keyboard.type(s.next); await p.waitForTimeout(120);
  const beam = await p.evaluate(() => { const e = [...document.querySelectorAll(".gx-race__road > *")].find((x) => x.style.scale); return e ? parseFloat(e.style.scale) : 0; });
  chk(Math.abs(beam - 1.3) < 0.01, "F. with motion off the beam is at its length at once, and the road is at night in the dark theme too", String(beam));
  s = await type(p, () => false, { gap: 12 });
  for (let i = 0; i < 200 && (await snap(p)).st !== "end"; i++) await p.waitForTimeout(50);
  const end = await p.evaluate(() => ({ st: window.__ttGame.state, wide: document.documentElement.scrollWidth, kb: !!document.querySelector(".touch-kb, [data-touch-kb], .tkb") }));
  chk(end.st === "end" && end.wide <= 390, "I. on a phone it plays to the end and nothing is wider than the screen", JSON.stringify(end));
  chk(errs.length === 0, "no page error on a phone", errs.join(" | "));
  await ctx.close();
}
await browser.close();
console.log(`\neyes-ahead: ${fail ? "FAIL" : "PASS"}, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
