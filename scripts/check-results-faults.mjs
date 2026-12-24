#!/usr/bin/env node
/* The results card's faults, each found by typing a real run (the
   evaluation of December 22, 2026), and each held here so that it does
   not come back:

     A. Practice my mistakes leaves the test as it was: the next test has
        the length and the kind it had before, from the page and after a
        choice in the test bar.
     B. A tag pressed with the keyboard keeps the focus: Enter puts it on,
        Enter again takes it off, and the card stays.
     C. After mental math there is no run of words to practice, and no
        coaching that offers a words test.
     D. One name for one figure: What to train says how far a run was under its
        raw speed; what mistakes cost is the replay's figure alone.
     E. One usual speed: the middle of the recent runs, on the card and in
        Against your record.
     F. The chart's summary, and the replay played to its end, give the
        speed the card shows.
     G. Arabic reads from the right in Words and in the replay's list of
        mistakes, and a keyboard that cannot show the keys typed is not
        drawn.
     H. With the text twice as large, on a phone, no two numbers overlap,
        no word of a button breaks, and nothing leaves its panel.
     I. The numbers count up on the card itself, and end on the figure.
     J. The card shows where the keyboard is when it opens, and Turn saving
        on hands the focus to what takes its place.
     K. The guide says what the card does.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-faults */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { openChart } from "./lib/test-bar.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`);
};

/* ---- K: the guide, read from its sources ---- */
{
  const g = (n) => readFileSync(new URL(`../src/_includes/partials/guide/${n}.md`, import.meta.url), "utf8");
  const untrue = [
    ["the-results-card", /other actions such as \*\*Practice weak keys\*\*/, "Practice weak keys is not in the More menu"],
    ["the-results-card", /\*\*Previous text\*\* sits after \*\*Next\*\*/, "Previous text does not come right after Next"],
    ["the-results-card", /sections open one at a time/, "any number of sections stay open"],
    ["the-results-card", /The warmer the key, the slower it was/, "a missed key is warm too"],
    ["results-card-layout", /every layout shows the same sections/, "Minimal shows no sections"],
    ["after-a-run-settings", /Earned section: what the run did to your measured speed/, "Earned holds coins, service points, and achievements too"],
    ["after-a-run-settings", /Words section: how many words had a wrong key/, "Words holds more than a count"],
    ["auto-advance", /strip under the text/, "the strip is above the text"],
    ["sharing-a-run", /On a phone, \*\*Share\*\* opens your phone's own share menu/, "the sheet opens first on a phone"],
    ["practice-my-mistakes", /\*\*Practice slow words\*\* is in More\./, "Practice slow words is beside the slowest words"],
  ];
  for (const [page, re, why] of untrue) chk(!re.test(g(page)), `K. ${page}: ${why}, and the guide does not say so`);
}

if (!B) {
  console.log("  SKIP  A to J need BASE_URL, a served build");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const browser = await chromium.launch();
const open = async ({ width = 1440, height = 900, phone = false, motion = "reduce", init = null, context = {} } = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: motion, ...context });
  const p = await ctx.newPage();
  if (init) await p.addInitScript(init);
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  return p;
};
const ready = async (p) => {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
};
const textOf = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
/* Type the text on the page. `slips` places get a wrong key first, put
   right with Backspace; `left` places keep it. */
async function type(p, { delay = 60, slips = [], left = [], click = true } = {}) {
  await ready(p);
  if (click) await p.click(".tt-stage").catch(() => {});
  const t = await textOf(p);
  const arabic = /\p{Script=Arabic}/u.test(t);
  const wrongFor = (c) => (arabic ? (c === "ث" ? "ض" : "ث") : c === "x" ? "q" : "x");
  for (let i = 0; i < t.length; i++) {
    if (left.includes(i)) { await p.keyboard.type(wrongFor(t[i]), { delay }); continue; }
    if (slips.includes(i)) { await p.keyboard.type(wrongFor(t[i]), { delay }); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(t[i], { delay });
  }
  return t;
}
const card = (p) => p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
const section = async (p, id) => {
  await p.evaluate((x) => { document.getElementById("tt-results-details").open = true; const s = document.getElementById(`results-sec-${x}`); if (s) s.open = true; }, id);
  await p.waitForTimeout(120);
};
const wordsNow = async (p) => { await ready(p); return (await textOf(p)).trim().split(/\s+/).length; };
const num = (s) => Number((/[\d,]+(?:\.\d+)?/.exec(String(s || "")) || ["NaN"])[0].replace(/,/g, ""));
const headSpeed = (p) => p.$eval("#tt-results .results__title-num", (e) => e.textContent.trim());

const parts = {
  async A() {
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=10");
    await type(p, { slips: [1] });
    await card(p);
    await p.click("#tt-practice-missed");
    const n = await wordsNow(p);
    chk(n !== 10, "A. Practice my mistakes is a run of its own length", n);
    await type(p);
    await card(p);
    await p.keyboard.press("Enter");
    chk((await wordsNow(p)) === 10, "A. and the test after it has the 10 words it had before", await wordsNow(p));
    /* A repeat of the practice run is still that run, and the test comes
       back after it. */
    await type(p, { slips: [1] });
    await card(p);
    await p.click("#tt-practice-missed");
    const m = await wordsNow(p);
    await type(p);
    await card(p);
    await p.click("#tt-repeat");
    chk((await wordsNow(p)) === m, "A. Repeat after a practice run is the same practice words", `${m}, ${await wordsNow(p)}`);
    /* A choice in the test bar stands: punctuation is asked of the test,
       not of the practice run. */
    const toggle = await p.evaluate(async () => { if (!window.ttToggleDecor) return null; await window.ttToggleDecor("punctuation"); return true; });
    if (toggle) chk((await wordsNow(p)) === 10, "A. and a choice in the test's Options is made of the test, not of the practice run", await wordsNow(p));
    await p.context().close();

    const q = await open();
    await q.goto(B + "/practice/?mode=time&duration=5");
    await ready(q);
    const secs = await q.evaluate(() => window.__tt.duration);
    await q.click(".tt-stage").catch(() => {});
    const t = await textOf(q);
    await q.keyboard.type("x", { delay: 60 });
    await q.keyboard.press("Backspace");
    for (const c of t) { if (await q.evaluate(() => window.__tt.finished)) break; await q.keyboard.type(c, { delay: 60 }); }
    await card(q);
    await q.click("#tt-practice-missed, #tt-practice-slow");
    await type(q);
    await card(q);
    await q.keyboard.press("Enter");
    await ready(q);
    const back = await q.evaluate(() => ({ mode: window.__tt.mode, d: window.__tt.duration }));
    chk(back.mode === "time" && back.d === secs, "A. after a timed test, the next test is timed again, and as long", JSON.stringify({ back, secs }));
    await q.context().close();
  },

  async B() {
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=10");
    await type(p);
    await card(p);
    await section(p, "run");
    const at = () => p.evaluate(() => ({ tag: document.activeElement && document.activeElement.dataset.tag, on: document.activeElement && document.activeElement.getAttribute("aria-pressed"), card: !document.getElementById("tt-results").hidden }));
    /* Since December 22, 2026 the tags are in a pop-up button's list. */
    const pop = await p.$("#tt-run-tags .run-tags__btn");
    if (pop) { await pop.focus(); await p.keyboard.press("Enter"); }
    await p.focus("#tt-run-tags [data-tag]");
    await p.keyboard.press("Enter");
    const one = await at();
    chk(!!one.tag && one.on === "true" && one.card, "B. Enter puts a tag on the run, and the focus stays on it", JSON.stringify(one));
    await p.keyboard.press("Enter");
    await p.waitForTimeout(200);
    const two = await at();
    chk(two.tag === one.tag && two.on === "false" && two.card, "B. Enter again takes it off, and the card is still there", JSON.stringify(two));
    await p.keyboard.press("Space");
    const three = await at();
    chk(three.tag === one.tag && three.on === "true" && three.card, "B. and Space does the same", JSON.stringify(three));
    await p.context().close();
  },

  async C() {
    const p = await open();
    await p.goto(B + "/practice/?mode=math");
    await ready(p);
    await p.click(".tt-stage").catch(() => {});
    const from = Date.now();
    /* Long enough for the coaching to read (15 seconds), some of it wrong. */
    let i = 0;
    while (Date.now() - from < 17000) {
      const next = await p.evaluate(() => { const e = window.__tt; return e && !e.finished ? (Array.isArray(e.targetArr) ? e.targetArr[e.cursor] : String(e.target)[e.cursor]) : null; });
      if (next == null) break;
      if (++i % 9 === 0) { await p.keyboard.type(next === "1" ? "2" : "1", { delay: 90 }); await p.keyboard.press("Backspace"); }
      await p.keyboard.type(next, { delay: 110 });
    }
    await p.keyboard.press("Escape");
    await card(p);
    const has = await p.evaluate(() => ({ words: !!document.querySelector("#tt-practice-missed, #tt-practice-slow"), coach: [...document.querySelectorAll("#results-sec-coaching a[href]")].map((a) => a.getAttribute("href")) }));
    chk(!has.words, "C. after mental math the card offers no run of words made of its numbers", JSON.stringify(has));
    chk(has.coach.every((h) => !/mode=(time|words)/.test(h) && !/drill=/.test(h)), "C. and no coaching that opens a test of words", has.coach.join(", "));
    await p.context().close();
  },

  async D() {
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=25&lang=en-1k");
    await ready(p);
    const n = (await textOf(p)).length;
    const every = (k, off) => Array.from({ length: Math.floor(n / k) }, (_, j) => j * k + off);
    await type(p, { delay: 110, slips: every(12, 2), left: every(24, 7) });
    await card(p);
    await section(p, "coaching");
    const said = await p.evaluate(() => { const li = [...document.querySelectorAll(".coaching__item")].find((x) => /^Mistakes$/.test(x.querySelector(".coaching__name").textContent)); return li ? li.querySelector(".coaching__fig").textContent.trim() : null; });
    chk(!!said && /under raw$/.test(said) && !/lost|cost/.test(said), "D. What to train says how far the run was under its raw speed", said);
    await section(p, "run");
    await section(p, "replay");
    await p.waitForSelector(".replay__costs-total", { timeout: 15000 }).catch(() => {});
    const costs = await p.evaluate(() => (document.getElementById("tt-results").textContent.match(/\bcosts? you\b/g) || []).length);
    chk(costs === 1, "D. and the cost of mistakes is said once on the card, by the replay", costs);

    /* F, on the same run: it was not timed, so its length is its keys'. */
    const speed = await headSpeed(p);
    await openChart(p);
    const sum = await p.evaluate(() => (document.querySelector('#results-speed [id$="-sum"]') || {}).textContent || "");
    chk(num((/finished at ([^,]+)/.exec(sum) || [])[1]) === num(speed), "F. the chart's summary ends on the speed the card shows", `${speed} / ${sum}`);
    await p.evaluate(() => { const s = document.querySelector("[data-replay-scrub]"); s.value = s.max; s.dispatchEvent(new Event("input", { bubbles: true })); });
    await p.waitForTimeout(300);
    const live = await p.$eval('[data-replay-live] [data-live="wpm"]', (e) => e.textContent.trim());
    chk(num(live) === num(speed), "F. and so does the replay, played to its end", `${speed} / ${live}`);
    chk(p.errs.length === 0, "D. with no error on the page", p.errs.join("; "));
    await p.context().close();
  },

  async E() {
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=10");
    /* The first is the best; the slow third pulls the average away from
       the middle, and the last is no best. */
    for (const delay of [45, 60, 170, 70, 80]) {
      await type(p, { delay });
      await card(p);
      if (delay !== 80) await p.keyboard.press("Enter");
    }
    await section(p, "compared");
    const at = await p.evaluate(() => ({ head: document.querySelector("#tt-results .results__head").textContent.replace(/\s+/g, " "), row: (document.querySelector("#results-against-usual") || {}).textContent || "", acc: (document.querySelector("#results-against-acc") || {}).textContent || "", all: document.getElementById("results-sec-compared").textContent }));
    const usual = num((/your usual, ([\d.,]+)/.exec(at.head) || [])[1]);
    const row = num((/Usual ([\d.,]+)/.exec(at.row) || [])[1]);
    chk(Number.isFinite(usual) && usual === row, "E. the card and Against your record name the same usual speed", JSON.stringify(at));
    const middle = await p.evaluate(async () => {
      const s = (await import("/assets/js/profiles.js")).getActive().sessions.slice(1, 5).map((x) => x.wpm).sort((a, b) => a - b);
      return (s[1] + s[2]) / 2;
    });
    chk(Math.abs(middle - row) < 0.06, "E. and it is the middle of the runs before this one", `${middle} / ${row}`);
    chk(!/average/i.test(at.all), "E. and there is no second word for it", at.all.slice(0, 300));
    await p.context().close();
  },

  async G() {
    const p = await open({ width: 390, height: 844 });
    await p.goto(B + "/practice/?mode=words&words=10&lang=ar-1k");
    await type(p, { slips: [1, 9, 16] });
    await card(p);
    await section(p, "words");
    const dir = await p.$eval("[data-run-words]", (e) => getComputedStyle(e).direction);
    const order = await p.$$eval("[data-run-words] .run-words__word", (els) => els.slice(0, 2).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
    chk(dir === "rtl" && (order[0][1] < order[1][1] || order[0][0] > order[1][0]), "G. the words of an Arabic run read from the right", JSON.stringify({ dir, order }));
    await section(p, "run");
    await section(p, "replay");
    await p.waitForSelector(".replay__cost", { timeout: 15000 });
    /* Where the pieces are drawn: the word, then the time to notice, each
       to the right of the one before, as in every other language. */
    const row = await p.$eval(".replay__cost", (b) => {
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nodes = [];
      while (w.nextNode()) nodes.push(w.currentNode);
      const all = nodes.map((n) => n.nodeValue).join("");
      const at = (i) => { let k = i; for (const n of nodes) { if (k < n.nodeValue.length) { const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + 1); const x = r.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top)]; } k -= n.nodeValue.length; } return null; };
      const colon = all.indexOf(":"), digit = all.search(/\d/), to = all.indexOf("to notice");
      return { text: all, word: at(0), colon: at(colon), digit: at(digit), to: at(to) };
    });
    chk(row.digit[1] > row.colon[1] || (row.word[0] < row.digit[0] && row.colon[0] < row.digit[0]), "G. a mistake's word stands before its figures, and does not turn them around", JSON.stringify(row));
    chk((await p.$(".replay__kb")) === null, "G. the replay draws no keyboard that lacks the letters typed");
    await section(p, "coaching");
    await section(p, "keys");
    const kb = await p.$$eval("svg.results__slowkb", (els) => els.filter((e) => e.getClientRects().length).length);
    chk(kb === 0, "G. and neither does the card", kb);
    await p.context().close();
  },

  async H() {
    const p = await open({ width: 390, height: 844, phone: true });
    await p.goto(B + "/practice/?mode=words&words=10");
    for (let i = 0; i < 4; i++) { await type(p, { delay: i ? 60 : 45, slips: [1] }); await card(p); if (i < 3) await p.click('.results__actions [aria-keyshortcuts="Enter"]'); }
    await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; document.getElementById("tt-results-details").open = true; document.querySelectorAll(".results__section").forEach((s) => { s.open = true; }); });
    await p.waitForSelector(".replay__speed", { timeout: 15000 });
    await p.waitForTimeout(700);
    const at = await p.evaluate(() => {
      const boxes = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 24), l: r.left, r: r.right, y: r.top, b: r.bottom }; });
      const lap = (a) => { const out = []; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i].l < a[j].r - 1 && a[j].l < a[i].r - 1 && a[i].y < a[j].b - 1 && a[j].y < a[i].b - 1) out.push(`${a[i].t} over ${a[j].t}`); return out; };
      /* A word drawn on two lines is a word broken. */
      const broken = [];
      for (const el of document.querySelectorAll("#tt-results .results__btn-label, #tt-results .replay__speed, #tt-results .replay__controls .btn, #tt-results .btn, #tt-results .coaching__fig, #tt-results .results__head, #tt-results .results__mission-head, #tt-results .results__range-end")) {
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) for (const m of w.currentNode.nodeValue.matchAll(/\S+/g)) {
          const r = document.createRange(); r.setStart(w.currentNode, m.index); r.setEnd(w.currentNode, m.index + m[0].length);
          if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) broken.push(m[0]);
        }
      }
      const cardR = document.getElementById("tt-results").getBoundingClientRect();
      const panel = document.querySelector(".replay").getBoundingClientRect();
      return {
        figures: lap(boxes("#tt-results .results__head .results__value, #tt-results .results__head .results__label, #tt-results .results__title-num, #tt-results .results__title-unit")),
        broken: [...new Set(broken)],
        outCard: boxes("#tt-results *:not(svg *, .visually-hidden, .sr-only, .results__heading)").filter((b) => b.r > cardR.right + 1 || b.l < cardR.left - 1).map((b) => b.t),
        outPanel: boxes(".replay__controls *:not(.visually-hidden)").filter((b) => b.r > panel.right + 1 || b.l < panel.left - 1).map((b) => b.t),
        side: document.documentElement.scrollWidth - innerWidth,
      };
    });
    chk(at.figures.length === 0, "H. at twice the text size no figure stands over another", at.figures.join("; "));
    chk(at.broken.length === 0, "H. no word of a figure or a button is broken", at.broken.join(", "));
    chk(at.outCard.length === 0, "H. everything, with every section open, stays on the card", at.outCard.join("; "));
    chk(at.outPanel.length === 0, "H. the replay's buttons stay in their panel", at.outPanel.join("; "));
    chk(at.side <= 0, "H. and the page does not scroll sideways", at.side);
    await p.context().close();
  },

  async I() {
    const p = await open({
      motion: "no-preference",
      init: () => {
        /* The count goes by the clock, so a machine that stalls draws only a
           few of its steps. countUp asks for this flag as it starts: from then
           on the page's clock goes one frame, 17 ms at most, at each frame that
           is drawn, and every step the count has is there to be seen. */
        let slow = 0, frame = 0;
        const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window);
        Object.defineProperty(window, "__ttCountUp", { get() { if (!slow) { slow = frame = now(); performance.now = () => slow; } return true; } });
        window.requestAnimationFrame = (f) => raf((t) => { if (slow && t > frame) { slow += Math.min(17, t - frame); frame = t; } f(slow || t); });
        window.__seen = [];
        const watch = () => { const e = document.querySelector("#tt-results:not([hidden]) .results__title-num"), u = document.querySelector("#tt-results .results__title-unit"); if (e && u) (window.__at ||= []).push(Math.round((u.getBoundingClientRect().left - e.closest(".results__title").getBoundingClientRect().left) * 10) / 10); if (e && window.__seen[window.__seen.length - 1] !== e.textContent.trim()) window.__seen.push(e.textContent.trim()); requestAnimationFrame(watch); };
        requestAnimationFrame(watch);
      },
    });
    await p.goto(B + "/practice/?mode=words&words=10");
    await type(p);
    await card(p);
    await p.waitForTimeout(1600);
    await p.waitForFunction(() => { const e = document.querySelector("#tt-results .results__title-num"); return e && !e.hasAttribute("aria-hidden") && window.__seen[window.__seen.length - 1] === e.textContent.trim(); }, null, { timeout: 8000 }).catch(() => {});
    const r = await p.evaluate(async () => ({ seen: window.__seen, at: window.__at, last: document.querySelector("#tt-results .results__title-num").textContent.trim(), said: document.querySelector("#tt-results .results__title-num").getAttribute("aria-hidden") }));
    const v = r.seen.map(num), end = num(r.last);
    chk(v.filter((x) => x < end).length >= 5, "I. the speed counts up on the card", r.seen.slice(0, 12).join(" "));
    chk(v[v.length - 1] === end && end > 0 && r.said === null, "I. and ends on the run's figure, which a screen reader reads", JSON.stringify(r).slice(-200));
    /* plans/motion-2.md, M4: it showed the true speed for 90 ms, dropped to
       zero and counted, and its unit stepped sideways with its width. */
    chk(v.every((x, i) => i === 0 || x >= v[i - 1]) && v[0] < end, "I. and never shows it, takes it away and counts again", r.seen.slice(0, 4).join(" "));
    chk(Math.max(...r.at) - Math.min(...r.at) <= 1, "I. what stands beside it holds still while it counts", [...new Set(r.at)].slice(0, 6).join(" "));
    await p.context().close();
    /* On a phone the card is put in its place once: measured while it rose,
       it was put 16 px too low, and moved up under a thumb 0.7 s later. */
    const f = await open({ width: 390, height: 760, phone: true, motion: "no-preference" });
    await f.goto(B + "/practice/?mode=words&words=10");
    await type(f);
    await f.waitForSelector("#tt-results:not([hidden])", { timeout: 20000 });
    const tops = await f.evaluate(() => new Promise((done) => {
      const out = [], t0 = performance.now();
      const read = () => {
        const b = document.querySelector("#tt-results .results__actions .btn"), t = performance.now() - t0;
        if (b && t > 500) out.push(Math.round(b.getBoundingClientRect().top));
        if (t < 1500) requestAnimationFrame(read); else done(out);
      };
      requestAnimationFrame(read);
    }));
    chk(tops.length > 5 && Math.max(...tops) - Math.min(...tops) <= 1, "I. on a phone the card's buttons hold still once it has come", [...new Set(tops)].join(" "));
    await f.context().close();
  },

  async J() {
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=10");
    /* The ring is for a person who moves by keyboard (partials/base.css). */
    await p.evaluate(() => sessionStorage.setItem("gt:keys", "1"));
    await p.reload();
    await type(p, { click: false });
    await card(p);
    const ring = await p.evaluate(() => { const c = document.getElementById("tt-results"), s = getComputedStyle(c); return { in: c.contains(document.activeElement), w: parseFloat(s.outlineWidth), style: s.outlineStyle, clear: /^(transparent|rgba\(.*, 0\))$/.test(s.outlineColor) }; });
    chk(ring.in && !ring.clear && ring.style !== "none" && ring.w >= 2, "J. when the card opens after typing, a ring on it shows that the keyboard is there", JSON.stringify(ring));
    await p.keyboard.press("Tab");
    const off = await p.evaluate(() => getComputedStyle(document.getElementById("tt-results")).outlineStyle);
    chk(off === "none", "J. and the ring moves on with Tab", off);

    await p.evaluate(async () => { (await import("/assets/js/profiles.js?v=" + (window.__cssVersion || ""))).updateActive((x) => { x.preferences = { ...(x.preferences || {}), saveResults: false }; return x; }); });
    await p.reload();
    await type(p);
    await card(p);
    await p.focus("#tt-save-on");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(200);
    const at = await p.evaluate(() => ({ t: document.activeElement.textContent.trim().slice(0, 60), in: document.getElementById("tt-results").contains(document.activeElement), card: !document.getElementById("tt-results").hidden }));
    chk(at.in && at.card && /^Saving is on again/.test(at.t), "J. Turn saving on hands the focus to the line that takes its place", JSON.stringify(at));
    await p.context().close();
  },
};
const only = (process.env.ONLY || Object.keys(parts).join("")).toUpperCase();
/* Four at a time: the runs are typed at a person's pace, so side by side
   they cost little. */
const queue = Object.keys(parts).filter((k) => only.includes(k));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let k; (k = queue.shift());) {
    try { await parts[k](); } catch (e) { chk(false, `${k}. ran to its end`, String(e && e.stack || e).slice(0, 380)); }
  }
}));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
