#!/usr/bin/env node
/* check-mental-math: mental math (puzzles/math.js, pages/puzzle-run.js,
   the form on /modes/ and pages/modes-math.js).

   Node:
     A. Every operation's answers are right, worked out again here from
        the problem as shown; division's are whole; each size keeps its
        numbers to its digits; negatives appear only when chosen, and
        never in subtraction's answers without them; a seed draws the
        same problems again, and another seed others; the choices fall
        back to the defaults; a run is scored as the card scores it; two
        devices' bests merge by problems a minute.
   Browser (BASE_URL):
     B. The form starts at the defaults, opens the run it asks for,
        refuses a run with no operation, and keeps the choices of the
        last run in the profile's preferences, which set it next time.
     C. A run of problems: one problem shown at a time, its numbers and
        "×" labeled in words for a screen reader, the answers hidden;
        typed, the card counts every problem right, and the best is kept
        for these choices, by problems right a minute.
     D. A wrong key leaves its problem wrong, and the card lists it with
        its answer.
     E. Against the clock: the run ends when the clock does, an answer
        shown is counted, and such a run sets no best.
     F. At a phone's width (390 px) nothing is wider than the screen.

   Usage: node scripts/check-mental-math.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-mental-math.mjs */

import { OPS, SIZES, DEFAULTS, LENGTHS, TIMED_PROBLEMS, mathRound, normalChoices, choiceKey, choicesFromParams, scoreRun, perMinute, timeWords, lengthOf } from "../src/assets/js/puzzles/math.js";
import { bestKey } from "../src/assets/js/puzzles/kinds.js";
import { mergePuzzleBests } from "../src/assets/js/sync/merge.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();

/* A problem as shown, worked out again: numbers with a minus sign
   (U+2212), in parentheses or not, and the operators the page shows. */
const num = (t) => Number(String(t).replace(/[()]/g, "").replace("−", "-"));
function solve(shown) {
  let m;
  if ((m = /^(−?\d+) ([+−×÷]) (\(−\d+\)|\d+)$/.exec(shown))) {
    const a = num(m[1]), b = num(m[3]);
    return { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[m[2]];
  }
  if ((m = /^(\d+)²$/.exec(shown))) return Number(m[1]) ** 2;
  if ((m = /^√(\d+)$/.exec(shown))) return Math.sqrt(Number(m[1]));
  if ((m = /^(\d+)% of (\d+)$/.exec(shown))) return (Number(m[1]) * Number(m[2])) / 100;
  return NaN;
}
const digits = (n) => String(Math.abs(n)).length;
const operands = (shown) => (shown.match(/−?\d+/g) || []).map(num);

console.log("\n## A. The problems");
{
  const wrong = [], notWhole = [], tooBig = [], negs = [], said = [];
  for (const op of OPS) for (const size of SIZES) for (const neg of [false, true]) {
    for (const seed of [1, 2, 77, 4096]) {
      const r = mathRound({ ops: [op], size, neg, len: "n50" }, seed);
      for (const it of r.items) {
        const v = solve(it.shown);
        if (v !== it.answer || it.typed !== String(it.answer)) wrong.push(`${it.shown} = ${it.typed} (${v})`);
        if (!Number.isInteger(it.answer)) notWhole.push(it.shown);
        const ns = operands(it.shown);
        /* The size: the first number of addition, subtraction and
           multiplication, a square's number, and the answer of division
           and a square root have the digits chosen. */
        const sized = op === "div" || op === "root" ? it.answer : op === "pct" ? null : ns[0];
        if (sized !== null && digits(sized) !== size) tooBig.push(`${op} ${size}: ${it.shown}`);
        if (op === "pct" && !(ns[1] <= 10 ** (size + 1) && ns[1] >= (size === 1 ? 10 : 10 ** size))) tooBig.push(`pct ${size}: ${it.shown}`);
        if (!neg && (it.answer < 0 || /−\d/.test(it.shown.replace(/ − /, " ")))) negs.push(it.shown);
        if (/[×÷−√²%]/.test(it.said) || !/^[a-z0-9 ]+$/.test(it.said)) said.push(it.said);
      }
    }
  }
  chk(!wrong.length, "every operation's answers are right, worked out again from the problem shown", wrong.slice(0, 4).join(" | "));
  chk(!notWhole.length, "every answer is whole, division's and percentages' included", notWhole.slice(0, 4).join(" | "));
  chk(!tooBig.length, "each size keeps its numbers to its digits", tooBig.slice(0, 4).join(" | "));
  chk(!negs.length, "without negatives no number or answer is below zero", negs.slice(0, 4).join(" | "));
  chk(!said.length, "each problem is said in words and figures, with no sign", said.slice(0, 4).join(" | "));
  const withNeg = mathRound({ ops: ["add", "sub", "mul", "div"], size: 2, neg: true, len: "n50" }, 5);
  chk(withNeg.items.some((it) => it.answer < 0) && withNeg.items.some((it) => /negative/.test(it.said)), "with negatives some numbers and answers are below zero, said as negative");
  const m = mathRound({ ops: ["mul"], size: 1, len: "n10" }, 3);
  chk(m.items.every((it) => /^\d × \d$/.test(it.shown) && /^\d+ times \d+$/.test(it.said)), "multiplication is shown with × and said with times", m.items[0].shown + " / " + m.items[0].said);
  const d = mathRound({ ops: ["div"], size: 2, len: "n10" }, 3);
  chk(d.items.every((it) => / ÷ /.test(it.shown) && / divided by /.test(it.said)), "division is shown with ÷ and said as divided by", d.items[0].shown + " / " + d.items[0].said);

  const a = mathRound({ ops: ["add", "mul", "pct"], size: 2, neg: true, len: "n20" }, 123), b = mathRound({ ops: ["pct", "mul", "add"], size: 2, neg: true, len: "n20" }, 123);
  const c = mathRound({ ops: ["add", "mul", "pct"], size: 2, neg: true, len: "n20" }, 124);
  chk(JSON.stringify(a) === JSON.stringify(b) && a.text !== c.text, "a seed draws the same problems again, and another seed others");
  chk(new Set(a.items.map((it) => it.op)).size === 3, "chosen together, the operations are mixed", [...new Set(a.items.map((it) => it.op))].join(","));
  const t = Array.from(a.text);
  chk(a.items.length === 20 && a.items.every((it, i) => t.slice(it.start, it.start + it.typed.length).join("") === it.typed && (i === a.items.length - 1 ? it.end === t.length : t[it.end - 1] === " ")), "twenty problems, each answer in its place in the typed text");
  const timed = mathRound({ len: "t30" }, 9);
  chk(timed.secs === 30 && timed.count === 0 && timed.items.length === TIMED_PROBLEMS && lengthOf("n50").count === 50, "a timed run lasts its seconds and draws more problems than anyone answers");

  const def = normalChoices({});
  chk(JSON.stringify(def) === JSON.stringify({ ...DEFAULTS, ops: DEFAULTS.ops.slice() }) && def.ops.join() === "add,sub" && def.size === 2 && def.neg === false && def.len === "t60", "the defaults: addition and subtraction, two digits, no negatives, 60 seconds");
  chk(normalChoices({ ops: ["nope"], size: 9, len: "t5" }).ops.join() === "add,sub" && normalChoices({ ops: "div,sq" }).ops.join() === "div,sq" && LENGTHS.length === 6, "unknown choices fall back to the defaults; operations may be joined by commas");
  const q = new URLSearchParams("mode=math&ops=sq&ops=add&size=3&neg=1&len=n20");
  chk(choiceKey(choicesFromParams(q)) === "add.sq-3-n-n20" && bestKey("math", "add.sq-3-n-n20", "standard") === "math:add.sq-3-n-n20:standard", "the choices in an address make the key the best is kept under");

  const r = mathRound({ ops: ["add"], size: 1, len: "n10" }, 7);
  const all = scoreRun(r, { endCursor: r.text.length });
  const second = r.items[1];
  const one = scoreRun(r, { endCursor: r.text.length, errored: [second.start] });
  const shownOne = scoreRun(r, { endCursor: r.text.length, told: [[r.items[2].start, r.items[2].start + r.items[2].typed.length]] });
  const part = scoreRun(r, { endCursor: r.items[3].start });
  chk(all.answered === 10 && all.right === 10 && one.right === 9 && one.missed[0] === second && shownOne.right === 9 && part.answered === 3, "a run is scored: a wrong key or a shown answer leaves its problem wrong, and only answers typed in full count");
  const merged = mergePuzzleBests({ "math:add-1-p-n10:standard": { ppm: 30, wpm: 20 }, "proverb:standard": { wpm: 50 } }, { "math:add-1-p-n10:standard": { ppm: 25, wpm: 60 }, "proverb:standard": { wpm: 55 } });
  chk(merged["math:add-1-p-n10:standard"].ppm === 30 && merged["proverb:standard"].wpm === 55, "two devices' bests merge: mental math's by problems a minute, the others' by speed", JSON.stringify(merged));
  chk(perMinute(12, 60000) === 12 && perMinute(5, 30000) === 10 && timeWords(60000) === "1 minute" && timeWords(125000) === "2 minutes 5 seconds" && timeWords(30000) === "30 seconds", "problems right a minute, and the time in words");
}

if (B) {
  const { browser, errors, page } = await openBrowser();

  console.log("\n## B. The form, and the choices kept");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const start = await p.evaluate(() => {
      const f = document.getElementById("modes-math");
      return { ops: [...f.querySelectorAll('input[name="ops"]:checked')].map((x) => x.value), size: f.elements.size.value, neg: f.elements.neg.checked, len: f.elements.len.value };
    });
    chk(start.ops.join() === "add,sub" && start.size === "2" && !start.neg && start.len === "t60", "the form starts at addition and subtraction, two digits, no negatives, 60 seconds", JSON.stringify(start));
    /* A switch is pressed as a person presses it, on its row: the
       checkbox itself sits under the drawn track. */
    const turn = async (sel, on) => { if ((await p.isChecked(sel)) !== on) await p.click(`label:has(${sel})`); };
    for (const k of ["add", "sub"]) await turn(`#modes-math-${k}`, false);
    await p.click("#modes-math button[type=submit]");
    await p.waitForTimeout(200);
    chk(new URL(p.url()).pathname === "/modes/" && /at least one operation/.test(await p.textContent("#modes-math-note")), "with no operation chosen, the run does not start and the form says why");
    await turn("#modes-math-mul", true);
    await turn("#modes-math-div", true);
    await p.selectOption("#modes-math-size", "1");
    await turn("#modes-math-neg", true);
    await p.selectOption("#modes-math-len", "n20");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#modes-math button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=math&ops=mul&ops=div&size=1&neg=1&len=n20", "the form opens multiplication and division, one digit, with negatives, 20 problems", p.url());
    await ready(p);
    const kept = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return (m.getActive().preferences || {}).mentalMath || null; });
    chk(kept && kept.ops.join() === "mul,div" && kept.size === 1 && kept.neg === true && kept.len === "n20", "the choices are kept in the profile's preferences", JSON.stringify(kept));
    await p.goto(B + "/modes/", { waitUntil: "load" });
    await p.waitForTimeout(300);
    const again = await p.evaluate(() => {
      const f = document.getElementById("modes-math");
      return { ops: [...f.querySelectorAll('input[name="ops"]:checked')].map((x) => x.value), size: f.elements.size.value, neg: f.elements.neg.checked, len: f.elements.len.value };
    });
    chk(again.ops.join() === "mul,div" && again.size === "1" && again.neg && again.len === "n20", "and set the form the next time", JSON.stringify(again));
    const guide = await (await p.goto(B + "/guide/")).text();
    chk(/id="?math-mode/.test(guide) && /17 times 6/.test(guide) && /problems right a minute/.test(guide), "the guide's section tells how the mode works");
    await ctx.close();
  }

  console.log("\n## C. A run of problems");
  const want = mathRound({ ops: ["mul", "div"], size: 1, neg: false, len: "n10" }, 4242);
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=math&ops=mul&ops=div&size=1&len=n10&pz=4242", { waitUntil: "load" });
    await ready(p);
    const st = await p.evaluate(() => ({
      target: window.__tt.target,
      items: [...document.querySelectorAll("#tt-puzzle-prompt .tt-puzzle__item")].map((n) => ({ text: n.textContent, label: n.getAttribute("aria-label"), role: n.getAttribute("role") })),
      label: document.getElementById("tt-puzzle-label").textContent,
      hidden: document.getElementById("tt-text").getAttribute("aria-hidden"),
      hide: document.documentElement.hasAttribute("data-puzzle-hide"),
      show: document.getElementById("tt-puzzle-show").textContent,
    }));
    chk(st.target === want.text, "the text is the answers of the seed's problems", st.target);
    chk(st.items.length === 1 && st.items[0].text === want.items[0].shown && st.items[0].label === want.items[0].said && st.items[0].role === "img" && st.label === "Problem 1 of 10", "one problem is shown, labeled in words for a screen reader", JSON.stringify(st.items));
    chk(st.hidden === "true" && st.hide && st.show === "Show the answer", "the answers are hidden, and the button shows an answer");
    await typeRun(p, {
      pace: 60,
      onKey: async (c) => {
        if (c !== want.items[0].end - 1) return;
        await p.waitForTimeout(40);
        const next = await p.evaluate(() => ({ text: document.querySelector("#tt-puzzle-prompt .tt-puzzle__item").textContent, label: document.getElementById("tt-puzzle-label").textContent, status: document.getElementById("tt-puzzle-status").textContent, seen: (() => { const n = document.querySelector("#tt-puzzle-status > .visually-hidden"); if (!n) return null; const r = n.getBoundingClientRect(); return r.width > 1 || r.height > 1; })() }));
        chk(next.text === want.items[1].shown && next.label === "Problem 2 of 10" && next.status === `Next: ${want.items[1].said}` && next.seen === false, "after an answer and its space, the next problem follows; a screen reader is told it, and the line is not shown", JSON.stringify(next));
      },
    });
    const c = await card(p);
    chk(c.kind === "math" && c.title === "Mental math" && c.notes.some((n) => /^10 of 10 problems right in /.test(n)), "the card counts the problems right and the time", c.notes.join(" | "));
    const head = await p.evaluate(() => ({
      num: (document.querySelector(".results__head .results__title-num") || {}).textContent || "",
      unit: (document.querySelector(".results__head .results__title-unit") || {}).textContent || "",
      measure: (document.querySelector(".results__head .results__title") || {}).dataset?.measure || "",
      acc: [...document.querySelectorAll(".results__head .results__side .results__metric")].map((m) => [m.querySelector(".results__value").textContent, m.querySelector(".results__label").textContent]),
      typing: (document.getElementById("tt-math-typing") || {}).textContent || "",
    }));
    await p.waitForTimeout(1500);
    head.num = await p.evaluate(() => (document.querySelector(".results__head .results__title-num") || {}).textContent || "");
    chk(head.measure === "speed" && head.unit === "problems a minute" && /^\d+(\.\d)?$/.test(head.num) && Number(head.num) > 0, "the card's large figure is problems right a minute, styled as the speed is", JSON.stringify(head));
    chk(head.acc.some(([v, l]) => v === "100%" && l === "answers right") && /^Typed at [\d.,]+ wpm, with [\d.]+% of keys right\.$/.test(head.typing), "beside it the share of answers right, and the typing speed is a small line under them", JSON.stringify(head));
    const s1 = await session(p);
    const key = "math:mul.div-1-p-n10:standard";
    chk(s1.mode === "math" && s1.bests[key] && s1.bests[key].right === 10 && s1.bests[key].ppm > 0 && c.notes.some((n) => /^Your first best for these choices: [\d.]+ problems a minute\.$/.test(n)), "the run is kept as mental math, with a best for its choices by problems right a minute", JSON.stringify(s1.bests));
    const missed = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return Object.keys(m.getActive().missedWords || {}); });
    chk(!missed.some((w) => /^-?\d+$/.test(w)), "no answer goes to the missed words", missed.join(","));
    await ctx.close();
  }

  console.log("\n## D. A wrong key");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=math&ops=add&size=1&len=n10&pz=31", { waitUntil: "load" });
    await ready(p);
    const r = mathRound({ ops: ["add"], size: 1, len: "n10" }, 31);
    await typeRun(p, { wrong: true, fix: false, pace: 40 });
    const c = await card(p);
    const s = await session(p);
    chk(s.errors >= 1 && c.notes.some((n) => /^9 of 10 problems right/.test(n)), "a wrong key is counted, and its problem is wrong", c.notes.join(" | "));
    chk(c.notes.some((n) => n.startsWith("Missed: ") && n.includes(`${r.items[0].shown} = ${r.items[0].typed}`) && n.includes(`${r.items[0].said} is ${r.items[0].typed}`)), "the card lists it with its answer, in words for a screen reader", c.notes.join(" | "));
    await ctx.close();
  }

  console.log("\n## E. Against the clock");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=math&ops=sub&size=1&len=t30&pz=8", { waitUntil: "load" });
    await ready(p);
    const r = mathRound({ ops: ["sub"], size: 1, len: "t30" }, 8);
    for (let i = 0; i < 3; i++) { await p.keyboard.type(r.items[i].typed + " ", { delay: 80 }); }
    await p.keyboard.press("Control+Enter");
    await p.waitForTimeout(50);
    await p.keyboard.type(r.items[3].typed + " ", { delay: 80 });
    await p.waitForSelector("#tt-puzzle-card", { timeout: 45000 });
    const c = await card(p);
    const s = await session(p);
    chk(c.notes.some((n) => /^3 of 4 problems right in 30 seconds\.$/.test(n)), "the run ends with the clock, and the shown answer is not right", c.notes.join(" | "));
    chk(c.notes.some((n) => n === "1 answer was shown to you, so this run sets no best.") && !Object.keys(s.bests).some((k) => k.startsWith("math:sub-1-p-t30")), "a run with an answer shown sets no best", JSON.stringify(s.bests));
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 });
    await p.goto(B + "/practice/?mode=math&ops=div&size=3&neg=1&len=n10&pz=99", { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the largest problems fit at 390 px", JSON.stringify(o1));
    await typeRun(p);
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does the card", JSON.stringify(o2));
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const o3 = await overflow(p);
    chk(!o3.scroll && !o3.wide.length, "and the form", JSON.stringify(o3));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to F are skipped)");
}
done();
