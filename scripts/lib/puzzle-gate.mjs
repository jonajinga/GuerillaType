/* What the gates of the modes on /modes/ share (release 114 on;
   scripts/check-proverbs.mjs and the rest; pages/puzzle-run.js): a
   browser, a run typed to its end through the practice page, the card,
   the best it keeps, and the page at a phone's width.

   Each gate passes its mode's address and what it expects to see; this
   file checks the rest the same way for every mode. */

export function counter() {
  let pass = 0, fail = 0;
  const chk = (ok, n, x = "") => {
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
    ok ? pass++ : fail++;
  };
  return { chk, done: () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); } };
}

export async function openBrowser() {
  const { chromium } = await import("./gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const page = async (viewport = { width: 1280, height: 900 }, init = null) => {
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block" });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 300)); });
    return { ctx, p };
  };
  return { browser, errors, page };
}

export const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });

/* Type the run's text to its end, a key at a time, as the engine asks
   for it: a place it passes over (punctuation, under the assists) is
   not typed. With `wrong`, one wrong key first, left uncorrected or
   taken back (`fix`). `pace` is the wait after each key in
   milliseconds: a run faster than a person types is not counted, so
   a gate that wants a best types at a person's speed. `lower` reads each place as a lower-case
   letter when capitals do not count. */
export async function typeRun(p, { wrong = false, fix = true, lower = false, onKey = null, pace = 15 } = {}) {
  const target = await p.evaluate(() => window.__tt.target);
  const arr = Array.from(target);
  if (wrong) {
    const first = arr[0] || "a";
    const bad = /[zZ]/.test(first) ? "x" : "z";
    await p.keyboard.type(bad);
    await p.waitForTimeout(30);
    if (fix) { await p.keyboard.press("Backspace"); await p.waitForTimeout(30); }
  }
  let guard = 0;
  for (;;) {
    const st = await p.evaluate(() => ({ c: window.__tt.cursor, n: window.__tt.targetArr.length, end: document.getElementById("tt-stage").dataset.state }));
    if (st.c >= st.n || st.end === "finished" || guard++ > arr.length * 3 + 20) break;
    const ch = arr[st.c];
    await p.keyboard.type(lower && /\p{L}/u.test(ch) ? ch.toLowerCase() : ch, { delay: 0 });
    if (onKey) await onKey(st.c);
    await p.waitForTimeout(pace);
  }
  return target;
}

/* A quiet card's end (proverbs, riddles and recipes since release 457):
   waits for the results buttons, then says whether the puzzle block is
   there and what notes it holds. */
export async function quietCard(p) {
  await p.waitForSelector(".results__btn.btn--primary", { timeout: 15000 });
  return p.evaluate(() => ({
    block: !!document.getElementById("tt-puzzle-card"),
    notes: [...document.querySelectorAll("#tt-puzzle-card .results__note")].map((x) => x.textContent),
    title: !!document.getElementById("tt-puzzle-title"),
    credit: !!document.getElementById("tt-puzzle-credit"),
  }));
}

/* The card, once it is drawn. */
export async function card(p) {
  await p.waitForSelector("#tt-puzzle-card", { timeout: 15000 });
  return p.evaluate(() => ({
    kind: document.getElementById("tt-puzzle-card").dataset.kind,
    title: (document.getElementById("tt-puzzle-title") || {}).textContent || "",
    setup: (document.getElementById("tt-setup-line") || {}).textContent || "",
    notes: [...document.querySelectorAll("#tt-puzzle-card .results__note")].map((x) => x.textContent),
    credit: (document.getElementById("tt-puzzle-credit") || {}).textContent || "",
    creditLink: (document.querySelector("#tt-puzzle-credit a") || {}).href || "",
    next: (document.querySelector(".results__btn.btn--primary") || {}).textContent || "",
  }));
}

export const session = (p) => p.evaluate(async () => {
  const m = await import("/assets/js/profiles.js");
  const a = m.getActive();
  const s = a.sessions[0] || {};
  return { mode: s.mode, rule: s.rule, wpm: s.wpm, acc: s.acc, errors: s.err != null ? s.err : s.errors, count: a.sessions.length, bests: a.puzzleBests || {} };
});

/* No part of the page is wider than a phone's screen. */
export const overflow = (p) => p.evaluate(() => {
  const w = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll("body *")].filter((n) => {
    const r = n.getBoundingClientRect();
    if (!r.width || getComputedStyle(n).position === "fixed") return false;
    /* The camp at the foot is a picture, wider than a phone on purpose:
       the footer cuts it at the screen's edge, and nothing in it is read. */
    if (n.closest('.site-footer [aria-hidden="true"]')) return false;
    return r.right > w + 1 && n.closest("[hidden]") === null;
  }).map((n) => `${n.tagName.toLowerCase()}#${n.id}.${String(n.className).split(" ")[0]}`);
  return { scroll: document.documentElement.scrollWidth > w + 1, wide: wide.slice(0, 5) };
});
