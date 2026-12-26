#!/usr/bin/env node
/* check-numpad: Number pad (release 217; puzzles/numpad.js, a kind of
   puzzles/kinds.js run by pages/puzzle-run.js, its choices in the test
   bar through puzzles/puzzle-bar.js, and Enter typed through the
   engine's enterBreaks).

   Node:
     A. Every figure of every choice and seed is digits with at most one
        point, and nothing else: no comma, sign or space. Whole numbers
        have no point, decimals one; mixed has both. A seed draws the
        same figures again. A count of figures draws that many; a time
        draws a figure and a half a second. KPH is the right keys for
        each hour (600 in 60 seconds is 36,000).
     A2. The bar's address names only what differs from the start; the
        shell has the figures, the time and the length in figures; the
        mode is listed in Every mode, the mode panel and the Practice
        menu; the guide says what KPH is and that the top row works.
   Browser (BASE_URL):
     B. A run: the figures are lines, in columns; Enter types the break,
        a space there is a wrong key, and so is Enter inside a figure.
     C. The choices change the figures: Whole, Decimals, a length in
        figures, and a time.
     D. A run typed to its end: the card shows KPH beside the speed,
        worked out right from the run's own keys and time, and the
        Number pad card; the run is kept as numpad, with a best by KPH,
        and no figure goes to the missed words.
     E. Reduced motion: the run and the card work, with nothing moving.
     F. Nothing cut off at 320, 390 and 1440 px: the text, the bar (the
        sheet on a phone), and the card.
     G. On a phone the keyboard of figures opens, but on an iPhone,
        whose keyboard of figures has no Return key.

   Usage: node scripts/check-numpad.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-numpad.mjs */

import { FIGURES, LENGTHS, DEFAULTS, FIGURE_RE, TIMED_PER_SECOND, numpadRound, normalChoices, choicesFromParams, choiceKey, kph, lengthOf } from "../src/assets/js/puzzles/numpad.js";
import { KINDS, bestKey } from "../src/assets/js/puzzles/kinds.js";
import { padAddress, padFromParams, padPill } from "../src/assets/js/puzzles/puzzle-bar.js";
import { pageSource } from "./lib/page-source.mjs";
import { counter, openBrowser, ready, card, session, overflow } from "./lib/puzzle-gate.mjs";
import { mergePuzzleBests } from "../src/assets/js/sync/merge.js";
import fs from "node:fs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => fs.readFileSync(f, "utf8");

console.log("\n## A. The figures, and KPH");
{
  const bad = [], kinds = { whole: [], decimal: [], mixed: [] };
  for (const figures of FIGURES) for (const len of LENGTHS) for (const seed of [1, 2, 77, 4096, 999999]) {
    const r = numpadRound({ figures, len }, seed);
    for (const f of r.text) {
      if (!FIGURE_RE.test(f) || !/^[0-9.]+$/.test(f) || (f.match(/\./g) || []).length > 1) bad.push(f);
      kinds[figures].push(f);
    }
  }
  chk(!bad.length, "every figure is digits with at most one point, and nothing else", bad.slice(0, 5).join(" | "));
  chk(kinds.whole.every((f) => !f.includes(".")) && kinds.decimal.every((f) => /^\d+\.\d+$/.test(f)), "whole numbers have no point, and decimals one");
  chk(kinds.mixed.some((f) => f.includes(".")) && kinds.mixed.some((f) => !f.includes(".")), "mixed has both");
  chk(kinds.decimal.filter((f) => /\.\d\d$/.test(f)).length > kinds.decimal.length / 2, "most decimals are amounts with cents");
  const a = numpadRound({ figures: "mixed", len: "n50" }, 123), b = numpadRound({ figures: "mixed", len: "n50" }, 123), c = numpadRound({ figures: "mixed", len: "n50" }, 124);
  chk(JSON.stringify(a) === JSON.stringify(b) && a.text.join() !== c.text.join(), "a seed draws the same figures again, and another seed others");
  chk([25, 50, 100].every((n) => numpadRound({ len: `n${n}` }, 5).text.length === n) && [60, 180, 300].every((s) => numpadRound({ len: `t${s}` }, 5).text.length === Math.ceil(s * TIMED_PER_SECOND) && numpadRound({ len: `t${s}` }, 5).secs === s), "a count draws that many figures; a time a figure and a half a second, and lasts its seconds");
  chk(a.text.every((f, i) => !i || f !== a.text[i - 1]), "no figure twice in a row");
  chk(kph(600, 60000) === 36000 && kph(0, 60000) === 0 && kph(10, 0) === 0 && kph(1000, 180000) === 20000, "KPH: 600 right keys in 60 seconds is 36,000, 1,000 in 3 minutes 20,000, and none is 0");
  chk(JSON.stringify(normalChoices({})) === JSON.stringify(DEFAULTS) && normalChoices({ figures: "x", len: "t5" }).len === "t60" && lengthOf("n25").count === 25 && lengthOf("t180").secs === 180, "the start is mixed figures for 1 minute, and unknown choices fall back to it");
  chk(bestKey("numpad", choiceKey(choicesFromParams(new URLSearchParams("figures=decimal&len=n50"))), "standard") === "numpad:decimal-n50:standard", "each set of choices keeps its own best");
  const m = mergePuzzleBests({ "numpad:mixed-t60:standard": { kph: 9000, wpm: 30 } }, { "numpad:mixed-t60:standard": { kph: 8000, wpm: 60 } });
  chk(m["numpad:mixed-t60:standard"].kph === 9000, "two devices' bests merge by KPH, not speed", JSON.stringify(m));
  chk(KINDS.numpad && KINDS.numpad.enter && KINDS.numpad.window && !KINDS.numpad.hides && KINDS.numpad.badges === false, "the kind: Enter between lines, the three-line window, the text shown, no achievements of its own");
}

console.log("\n## A2. The address, the shell, the lists and the guide");
{
  const q = (u) => new URL(u, "http://x").search;
  chk(padAddress(DEFAULTS) === "/practice/?mode=numpad" && q(padAddress({ figures: "whole", len: "n50" })) === "?mode=numpad&figures=whole&len=n50" && q(padAddress({ figures: "mixed", len: "t300" })) === "?mode=numpad&len=t300", "the address names only what differs from the start");
  chk(JSON.stringify(padFromParams(new URLSearchParams("figures=decimal&len=n25"))) === '{"figures":"decimal","len":"n25"}', "and is read back");
  chk(padPill("Number pad", { len: "t180" }) === "Number pad · 3 min" && padPill("Number pad", { len: "n100" }) === "Number pad · 100 figures", "the phone's label names the length");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(/data-pad-figures=/.test(shell) && /data-pad-time=/.test(shell) && /id="tt-pad-count"/.test(shell) && /data-group="pad-options"[^>]*data-puzzle="numpad"/.test(shell), "the shell has the figures and the time in the bar, and a length in figures under Options");
  const groups = (await import("../src/_data/modeGroups.js")).default;
  const row = groups.find((g) => g.id === "numbers").rows.find((r) => r.id === "numpad");
  chk(row && row.href === "/practice/?mode=numpad" && row.name === "Number pad" && row.icon === "numpad" && fs.existsSync(`src/assets/img/icons/${row.icon}.svg`), "Every mode lists it under Numbers, with its own icon");
  const panel = (await import("../src/_data/modePanel.js")).default;
  chk(panel.groups.find((g) => g.id === "numbers").rows.some((r) => r.href === "/practice/?mode=numpad"), "the mode panel lists it");
  const nav = (await import("../src/_data/navigation.js")).default;
  const link = nav.sections.flatMap((s) => s.groups).flatMap((g) => g.items).find((i) => i.href === "/practice/?mode=numpad");
  chk(link && link.label === "Number pad" && /keystrokes per hour/.test(link.keywords), "the Practice menu links it, with words for search");
  const guide = read("src/_includes/partials/guide/number-pad.md");
  chk(/<h2 id="numpad-mode">Number pad<\/h2>/.test(guide) && /keystrokes per hour \(KPH\)/.test(guide) && /36,000 KPH/.test(guide) && /keyboard without a number pad works too/.test(guide), "the guide tells what KPH is and that a keyboard without a number pad works");
  const news = read("src/changelog/release-217.md");
  chk(/^date: 2026-11-29$/m.test(news) && /^order: 240$/m.test(news) && /New: Number pad, a mode of figures for the number pad, scored in keystrokes per hour/.test(news), "What's new has the release");
}

const PAD = (q) => `/practice/?mode=numpad${q ? `&${q}` : ""}`;
/* Type the run's text, Enter at each break. */
async function typePad(p, { pace = 25, upTo = Infinity } = {}) {
  const arr = Array.from(await p.evaluate(() => window.__tt.target));
  let guard = 0;
  for (;;) {
    const st = await p.evaluate(() => ({ c: window.__tt.cursor, n: window.__tt.targetArr.length, done: window.__tt.finished }));
    if (st.done || st.c >= st.n || st.c >= upTo || guard++ > arr.length * 3) break;
    const ch = arr[st.c];
    if (ch === " ") await p.keyboard.press("Enter"); else await p.keyboard.type(ch, { delay: 0 });
    await p.waitForTimeout(pace);
  }
}
/* Anything whose text is cut: wider inside than it shows, or ended
   with an ellipsis. */
const cut = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((n) => {
  if (!n.getClientRects().length || n.closest("[hidden]")) return false;
  const cs = getComputedStyle(n);
  if (cs.visibility === "hidden" || cs.display === "none") return false;
  /* A label kept for a screen reader alone is clipped on purpose. */
  if (cs.position === "absolute" && /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(cs.clip)) return false;
  return n.scrollWidth > n.clientWidth + 1 && cs.overflowX !== "visible" || (cs.textOverflow === "ellipsis" && n.scrollWidth > n.clientWidth + 1);
}).map((n) => `${n.tagName.toLowerCase()}#${n.id}.${String(n.className).split(" ")[0]}: ${n.textContent.trim().slice(0, 40)}`), sel);

if (B) {
  const { browser, errors, page } = await openBrowser();

  console.log("\n## B. A run: lines, and Enter");
  {
    const { ctx, p } = await page({ width: 1440, height: 900 });
    await p.goto(B + PAD("len=n25&pz=4242"), { waitUntil: "load" });
    await ready(p);
    const want = numpadRound({ figures: "mixed", len: "n25" }, 4242);
    const st = await p.evaluate(() => {
      const paras = [...document.querySelectorAll("#tt-text .tt-paragraph")];
      const tops = new Set(paras.slice(0, 8).map((n) => Math.round(n.getBoundingClientRect().top)));
      return { target: window.__tt.target, paras: paras.map((n) => n.textContent.replace(/ /g, "")), kind: document.getElementById("tt-text").dataset.kind, perLine: 8 / tops.size, full: document.getElementById("tt-text").classList.contains("tt-text--full"), name: document.getElementById("tt-mode-pick-name").textContent.trim() };
    });
    chk(st.target === want.text.join(" ") && JSON.stringify(st.paras) === JSON.stringify(want.text), "the figures are the seed's, one a line", JSON.stringify(st.paras.slice(0, 4)));
    chk(st.kind === "numpad" && st.perLine > 1 && !st.full && st.name === "Number pad", "set in columns, several to a row, in the three-line window, the bar naming the mode", JSON.stringify({ perLine: st.perLine, full: st.full, name: st.name }));
    const first = want.text[0];
    await p.keyboard.type(first, { delay: 20 });
    const e0 = await p.evaluate(() => window.__tt.errors);
    /* Space types the break as Enter does (owner, December 19, 2026). */
    await p.keyboard.press("Space");
    const e1 = await p.evaluate(() => ({ errors: window.__tt.errors, cursor: window.__tt.cursor, ok: window.__tt.typed[Array.from(window.__tt.target).indexOf(" ")] }));
    chk(e0 === 0 && e1.errors === 0 && e1.cursor === Array.from(first).length + 1 && e1.ok && e1.ok.correct, "Space types the break, and the cursor moves to the next figure", JSON.stringify(e1));
    await p.keyboard.press("Backspace").catch(() => {});
    const c0 = await p.evaluate(() => window.__tt.cursor);
    if (c0 > Array.from(first).length) await p.keyboard.press("Backspace");
    await p.keyboard.press("Enter");
    const e2 = await p.evaluate(() => ({ errors: window.__tt.errors, cursor: window.__tt.cursor, ok: window.__tt.typed[Array.from(window.__tt.target).indexOf(" ")] }));
    chk(e2.cursor === Array.from(first).length + 1 && e2.errors === 0 && e2.ok && e2.ok.correct, "Enter types the break too", JSON.stringify(e2));
    await p.keyboard.press("Enter");
    const e3 = await p.evaluate(() => window.__tt.errors);
    chk(e3 === 1, "Enter inside a figure is a wrong key", String(e3));
    await p.keyboard.press("Backspace").catch(() => {});
    await p.keyboard.press("Space");
    const e4 = await p.evaluate(() => window.__tt.errors);
    chk(e4 === 2, "and so is a space inside a figure", String(e4));
    /* The columns sit close: each as wide as the round's longest figure. */
    const gap = await p.evaluate(() => {
      const t = document.getElementById("tt-text");
      const longest = Math.max(...window.__tt.target.split(" ").map((f) => f.length));
      return { w: t.style.getPropertyValue("--pad-w"), longest };
    });
    chk(gap.w === `${gap.longest}ch`, "each column is as wide as the round's longest figure", JSON.stringify(gap));
    await ctx.close();
  }

  console.log("\n## C. The choices change the figures");
  {
    const { ctx, p } = await page({ width: 1440, height: 900 });
    await p.goto(B + PAD(""), { waitUntil: "load" });
    await ready(p);
    const lines = () => p.evaluate(() => window.__tt.target.split(" "));
    const settle = async (want) => { await p.waitForFunction((w) => location.search === w, want, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300); await ready(p); };
    const groups = await p.evaluate(() => [...document.querySelectorAll('#tt-mode-bar [role="radiogroup"][data-group^="pad"]')].map((g) => ({ name: document.getElementById(g.getAttribute("aria-labelledby")).textContent, stops: [...g.querySelectorAll('[role="radio"]')].filter((r) => r.tabIndex === 0).length, checked: [...g.querySelectorAll('[role="radio"]')].filter((r) => r.getAttribute("aria-checked") === "true").length })));
    chk(groups.map((g) => g.name).join() === "Figures,Time" && groups.every((g) => g.stops === 1 && g.checked === 1), "the figures and the time are two radio groups, each one Tab stop with one checked", JSON.stringify(groups));
    const start = await lines();
    chk(start.length === 90 && start.some((f) => f.includes(".")) && start.some((f) => !f.includes(".")), "the start: mixed figures for 1 minute", String(start.length));
    await p.click('[data-pad-figures="whole"]');
    await settle("?mode=numpad&figures=whole");
    const w = await lines();
    chk(new URL(p.url()).search === "?mode=numpad&figures=whole" && w.every((f) => /^\d+$/.test(f)), "Whole: no point in any figure, and the address says so", new URL(p.url()).search);
    await p.click('[data-pad-figures="decimal"]');
    await settle("?mode=numpad&figures=decimal");
    chk((await lines()).every((f) => /^\d+\.\d+$/.test(f)), "Decimals: a point in every figure");
    await p.click('[data-pad-time="t180"]');
    await settle("?mode=numpad&figures=decimal&len=t180");
    chk((await lines()).length === 270 && (await p.evaluate(() => window.__tt.timeLimitSec || window.__tt.duration / 1000 || 0)) >= 0, "3 minutes draws 270 figures", String((await lines()).length));
    await p.click("#tt-options");
    await p.selectOption("#tt-pad-count", "n50");
    await settle("?mode=numpad&figures=decimal&len=n50");
    const ow = await p.textContent("#tt-options-puzzle");
    chk((await lines()).length === 50 && ow === "50 figures", "50 figures under Options takes the place of the time, and Options names it", ow);
    await ctx.close();
  }

  console.log("\n## D. A run to its end, and the card");
  {
    const { ctx, p } = await page({ width: 1440, height: 900 });
    await p.goto(B + PAD("figures=whole&len=n25&pz=77"), { waitUntil: "load" });
    await ready(p);
    await typePad(p, { pace: 60 });
    const c = await card(p);
    await p.waitForTimeout(1200);
    const head = await p.evaluate(() => ({
      measure: (document.querySelector(".results__head .results__title") || {}).dataset?.measure || "",
      unit: (document.querySelector(".results__head .results__title-unit") || {}).textContent || "",
      side: [...document.querySelectorAll(".results__head .results__side .results__metric")].map((m) => [m.dataset.measure, m.querySelector(".results__value").textContent, m.querySelector(".results__label").textContent]),
    }));
    const s = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { ...(a.sessions[0] || {}), bests: a.puzzleBests || {}, missed: Object.keys(a.missedWords || {}) }; });
    const want = kph(s.correctChars, s.ms);
    const shown = head.side.find((x) => x[0] === "kph");
    chk(head.measure === "speed" && head.unit === "wpm" && head.side[0] && head.side[0][0] === "kph", "the speed stays the large figure in wpm, and KPH is the first number beside it", JSON.stringify(head));
    chk(shown && shown[2] === "KPH" && Number(shown[1].replace(/,/g, "")) === want && want > 0, "KPH is the run's right keys for each hour of its time", JSON.stringify({ shown, want, cc: s.correctChars, ms: s.ms }));
    chk(c.kind === "numpad" && c.title === "Number pad" && c.notes.some((n) => /^25 figures entered in .+, 25 of them with no wrong key\.$/.test(n)) && c.notes.some((n) => /^KPH is keystrokes per hour: /.test(n)), "the Number pad card counts the figures and says what KPH is", c.notes.join(" | "));
    const key = "numpad:whole-n25:standard";
    chk(s.mode === "numpad" && s.bests[key] && s.bests[key].kph === want && c.notes.some((n) => /^Your first best for these choices: [\d,]+ KPH\.$/.test(n)), "the run is kept as Number pad, with a best for its choices by KPH", JSON.stringify(s.bests));
    chk(!s.missed.some((x) => /^[\d.]+$/.test(x)), "no figure goes to the missed words", s.missed.join(","));
    const acc = s.acc;
    chk(acc === 100 && s.chars === Array.from(await p.evaluate(() => window.__tt.target)).length, "accuracy counts every key, Enter with the rest", JSON.stringify({ acc, chars: s.chars }));
    await ctx.close();
  }

  console.log("\n## E. Reduced motion");
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    await p.goto(B + PAD("len=n25&pz=5"), { waitUntil: "load" });
    await ready(p);
    const rm = await p.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    await typePad(p, { pace: 40, upTo: 30 });
    const moving = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-text") && (a.effect.getComputedTiming().duration || 0) > 20).length);
    const inner = await p.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-text__inner")).transitionDuration);
    chk(rm && moving === 0 && String(inner).split(", ").every((d) => parseFloat(d) < 0.01), "with reduced motion nothing in the text moves as it is typed", JSON.stringify({ moving, inner }));
    await typePad(p, { pace: 40 });
    const c = await card(p);
    chk(c.kind === "numpad", "and the run ends on its card");
    await ctx.close();
  }

  console.log("\n## F. Nothing cut off");
  for (const [w, h] of [[320, 700], [390, 844], [1440, 900]]) {
    const phone = w < 600;
    const { ctx, p } = await page({ width: w, height: h });
    await p.goto(B + PAD("figures=decimal&len=n25&pz=31"), { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    const t1 = await cut(p, "#tt-text .tt-paragraph, #tt-mode-bar .mode-bar__opt, #tt-mode-bar .mode-bar__label, #tt-mode-summary-text, #tt-mode-pick-name");
    chk(!o1.scroll && !o1.wide.length && !t1.length, `${w} px: the figures and the bar fit, nothing cut`, JSON.stringify({ o1, t1 }));
    if (phone) {
      await p.click("#tt-mode-summary");
      await p.waitForSelector("#tt-mode-sheet[open]");
      await p.waitForTimeout(350);
      const vis = await p.evaluate(() => ["[data-pad-figures=\"whole\"]", "[data-pad-time=\"t300\"]", "#tt-pad-count"].map((s) => { const n = document.querySelector(`#tt-mode-sheet ${s}`); return !!(n && n.getClientRects().length); }));
      const t2 = await cut(p, "#tt-mode-sheet .mode-bar__opt, #tt-mode-sheet .mode-bar__label, #tt-mode-sheet .glist__label, #tt-mode-sheet select");
      chk(vis.every(Boolean) && !t2.length, `${w} px: the sheet holds the figures, the time and the length in figures, nothing cut`, JSON.stringify({ vis, t2 }));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(400);
      await p.evaluate(() => document.getElementById("tt-mode-sheet").open && document.getElementById("tt-mode-sheet").close && document.getElementById("tt-mode-sheet").close());
      await p.click("#tt-text").catch(() => {});
    } else {
      await p.click("#tt-options");
      const t2 = await cut(p, "#tt-options-panel .glist__label, #tt-options-panel select, #tt-options");
      chk(!t2.length, `${w} px: Options holds the length in figures, nothing cut`, JSON.stringify(t2));
      await p.click("#tt-options");
    }
    await p.focus("#tt-input").catch(() => {});
    await typePad(p, { pace: 15 });
    await card(p);
    await p.waitForTimeout(900);
    const o2 = await overflow(p);
    const t3 = await cut(p, "#results .results__metric, #results .results__value, #results .results__label, #results .results__title, #tt-puzzle-card .results__note, #results .results__btn");
    chk(!o2.scroll && !o2.wide.length && !t3.length, `${w} px: the card fits, KPH and its label whole`, JSON.stringify({ o2, t3 }));
    await ctx.close();
  }

  console.log("\n## G. A phone's keyboard");
  {
    const android = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
    const modeOf = async (ua, url) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: ua, isMobile: true, hasTouch: true, serviceWorkers: "block" });
      await ownKeyboard(ctx, B);
      const p = await ctx.newPage();
      await p.goto(B + url, { waitUntil: "load" });
      await ready(p);
      const m = await p.evaluate(() => document.getElementById("tt-input").getAttribute("inputmode"));
      await ctx.close();
      return m;
    };
    const a = await modeOf(android, PAD("")), i = await modeOf(iphone, PAD("")), t = await modeOf(android, "/practice/?mode=time&duration=30");
    chk(a === "decimal" && i === "text" && t === "text", "Number pad asks a phone for its keyboard of figures, but an iPhone, and other tests keep the usual keyboard", JSON.stringify({ a, i, t }));
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to G are skipped)");
}
done();
