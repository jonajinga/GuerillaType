#!/usr/bin/env node
/* Tooltips on a touch screen and with a mouse (src/assets/js/tooltips.js,
   the owner's request of 1 November 2026).

   On a phone (390x844, touch, a mobile viewport):
     A. A tap on an element with a tooltip opens it at once: the larger,
        outlined touch tooltip, with an X at least 44 px square, inside
        the screen, and its element marked.
        The results card's slow keys and its words in Every word do the
        same.
     B. It stays up: after a pause, and after the page scrolls a little.
     C. Its X closes it, and the mark goes.
     D. A tap anywhere else closes it; a tap on another tooltip's
        element opens that one in its place; a second tap on the same
        element closes it; Escape closes it. Only one is ever open.
     E. Off on controls: a tap on a button, a link, or a link inside an
        element with a tooltip opens none, and the button still works
        (a game's mode buttons switch the mode). A control marked
        data-tip-touch still gets its tooltip.
     F. Off during a test: once a run is under way a tap opens none.
   With a mouse (1440x900):
     G. Pointing at an element shows the plain tooltip, with no X and no
        mark, and moving away hides it; Tab onto a control shows it too;
        Escape puts away either.

   Run against a built site:
     python3 -m http.server 8765 -d _site
     BASE_URL=http://127.0.0.1:8765 node scripts/check-tooltips.mjs */

import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("BASE_URL is not set; skipping (this gate needs a built site served locally)."); process.exit(0); }

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}

const browser = await chromium.launch();
const errs = [];

/* What is showing: every visible tooltip box, and which elements are marked. */
const shown = (p) => p.evaluate(() => {
  const boxes = [...document.querySelectorAll("[data-tippy-root] .tippy-box")].filter((b) => {
    const s = getComputedStyle(b), r = b.getBoundingClientRect();
    return b.getAttribute("data-state") === "visible" && s.visibility !== "hidden" && r.width > 0;
  });
  return {
    n: boxes.length,
    boxes: boxes.map((b) => {
      const r = b.getBoundingClientRect();
      const x = b.querySelector(".tip-touch__close");
      const xr = x && x.getBoundingClientRect();
      return {
        theme: b.getAttribute("data-theme"),
        text: (b.querySelector(".tip-touch__text") || b.querySelector(".tippy-content")).textContent.replace(/\s+/g, " ").trim(),
        x: x ? { w: Math.round(xr.width), h: Math.round(xr.height), name: x.getAttribute("aria-label") } : null,
        inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
        font: parseFloat(getComputedStyle(b).fontSize),
        border: getComputedStyle(b).borderTopWidth,
      };
    }),
    marked: [...document.querySelectorAll("[data-tip-open]")].map((e) => e.id || e.className),
  };
});
const settle = (p, ms = 350) => p.waitForTimeout(ms);

/* ------------------------------------------------------------- phone */
const phone = await browser.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  serviceWorkers: "block", reducedMotion: "reduce",
});
const p = await phone.newPage();
p.on("pageerror", (e) => errs.push("phone: " + String(e).slice(0, 160)));

/* Elements of the gate's own, so each case is exact: plain text with a
   tooltip, a button with one, a link with one, a link inside text with
   one, and a button that asks for its tooltip. */
const plant = (pg) => pg.evaluate(() => {
  document.getElementById("gate-tips")?.remove();
  const d = document.createElement("div");
  d.id = "gate-tips";
  d.style.cssText = "position:fixed;left:16px;right:16px;top:45%;z-index:5;display:flex;flex-wrap:wrap;gap:24px;background:var(--bg-0);padding:12px";
  d.innerHTML = `
    <span id="g-one" data-tip="The first tip.">first</span>
    <span id="g-two" data-tip="The second tip.">second</span>
    <button type="button" id="g-btn" data-tip="A button's tip." onclick="this.dataset.pressed='1'">button</button>
    <a id="g-link" href="#g" data-tip="A link's tip.">link</a>
    <span id="g-wrap" data-tip="A wrapper's tip.">text <a id="g-inner" href="#g2">inner link</a></span>
    <button type="button" id="g-ask" data-tip="Asked for." data-tip-touch>asks</button>
    <span id="g-blank">nothing here</span>`;
  document.body.appendChild(d);
});

console.log("\nA to F. a phone");
await p.goto(B + "/privacy/", { waitUntil: "load" });
await p.waitForFunction(() => document.readyState === "complete");
await plant(p);

await p.tap("#g-one");
await settle(p);
let s = await shown(p);
const b0 = s.boxes[0] || {};
chk(s.n === 1 && /touch/.test(b0.theme || "") && b0.text === "The first tip.", "A. one tap opens the tooltip, at once and without a hold", JSON.stringify(s));
chk(b0.x && b0.x.w >= 44 && b0.x.h >= 44 && b0.x.name === "Close", "A. it has an X, named Close, at least 44 px square", JSON.stringify(b0.x));
chk(b0.inside && b0.font >= 16 && b0.border === "1px", "A. it is inside the screen, in 16 px type, with an outline", JSON.stringify({ inside: b0.inside, font: b0.font, border: b0.border }));
chk(s.marked.length === 1 && s.marked[0] === "g-one", "A. and its element is marked", JSON.stringify(s.marked));

await p.waitForTimeout(1500);
await p.evaluate(() => window.scrollBy(0, 40));
await settle(p);
s = await shown(p);
chk(s.n === 1 && s.boxes[0].text === "The first tip.", "B. it stays up after a pause and a scroll", JSON.stringify(s));

await p.tap("[data-tippy-root] .tip-touch__close");
await settle(p);
s = await shown(p);
chk(s.n === 0 && s.marked.length === 0, "C. its X closes it, and the mark goes", JSON.stringify(s));

await p.tap("#g-one"); await settle(p);
await p.tap("#g-blank"); await settle(p);
s = await shown(p);
chk(s.n === 0, "D. a tap anywhere else closes it", JSON.stringify(s));

await p.tap("#g-one"); await settle(p);
await p.tap("#g-two"); await settle(p);
s = await shown(p);
chk(s.n === 1 && s.boxes[0].text === "The second tip." && s.marked.join() === "g-two", "D. a tap on another opens that one in its place", JSON.stringify(s));
await p.tap("#g-two"); await settle(p);
s = await shown(p);
chk(s.n === 0, "D. a second tap on the same one closes it", JSON.stringify(s));
await p.tap("#g-one"); await settle(p);
await p.keyboard.press("Escape"); await settle(p);
s = await shown(p);
chk(s.n === 0 && s.marked.length === 0, "D. Escape closes it", JSON.stringify(s));

for (const id of ["g-btn", "g-link", "g-inner"]) {
  await p.tap("#" + id); await settle(p);
  s = await shown(p);
  chk(s.n === 0, `E. a tap on ${id === "g-btn" ? "a button" : id === "g-link" ? "a link" : "a link inside text that has a tooltip"} opens none`, JSON.stringify(s));
}
chk(await p.evaluate(() => document.getElementById("g-btn").dataset.pressed === "1"), "E. and the button still does its job");
await p.tap("#g-ask"); await settle(p);
s = await shown(p);
chk(s.n === 1 && s.boxes[0].text === "Asked for.", "E. a control marked data-tip-touch still gets its tooltip", JSON.stringify(s));
await p.tap("#g-blank"); await settle(p);

/* A real page's controls: a game's mode buttons switch the mode, with no tooltip. */
await p.goto(B + "/practice/game/", { waitUntil: "load" });
await p.waitForFunction(() => document.readyState === "complete");
await p.waitForTimeout(600);
await p.tap('[data-gx-fold="gx-modes"]'); await p.tap('[data-gx-mode="sprint"]'); await settle(p);
s = await shown(p);
const sprint = await p.evaluate(() => document.querySelector('[data-gx-mode="sprint"]').getAttribute("aria-pressed") === "true");
chk(s.n === 0 && sprint, "E. on a game, tapping Sprint switches the mode and opens no tooltip", JSON.stringify({ s, sprint }));

/* A. The results card's slow keys, the case that asked for all this. */
/* Twenty-five words, and the slow letter is the text's most frequent one,
   so the card's rule (at least five presses of three keys) is always met,
   whatever words are drawn: ten words sometimes held too few. */
await p.goto(B + "/practice/?mode=words&words=25", { waitUntil: "load" });
await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
await p.waitForFunction(() => window.__tt && window.__tt.target);
await p.tap(".tt-stage").catch(() => {});
{
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const counts = {};
  for (const ch of text) if (/[a-z]/.test(ch)) counts[ch] = (counts[ch] || 0) + 1;
  const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const slow = ranked[0], missed = ranked[1];
  let mSeen = 0;
  for (const ch of text) {
    if (ch === missed && mSeen++ % 2 === 0) { await p.keyboard.type(missed === "x" ? "q" : "x"); await p.keyboard.press("Backspace"); }
    await p.waitForTimeout(ch === slow ? 400 : 80);
    await p.keyboard.type(ch);
  }
}
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
await p.evaluate(() => { const d = document.getElementById("tt-results-details"); if (d) d.open = true; for (const s of document.querySelectorAll("#tt-results-details .results__section")) s.open = true; });
await p.waitForTimeout(400);
const chip = await p.$(".results__weakkey");
if (chip) {
  await chip.scrollIntoViewIfNeeded();
  await chip.tap();
  await settle(p);
  s = await shown(p);
  chk(s.n === 1 && /^'.+': \d+ ms, /.test(s.boxes[0].text) && s.boxes[0].x && s.boxes[0].inside, "A. a slow key on the results card opens its numbers on a tap, with an X, on screen", JSON.stringify(s));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.tap("[data-tippy-root] .tip-touch__close"); await settle(p);
  chk((await shown(p)).n === 0, "C. and its X closes it");
  /* Each word in the strip: a button, but its only job is its numbers,
     so a tap opens them, the same way. */
  const word = await p.$("#tt-results .run-words__word");
  await word.scrollIntoViewIfNeeded();
  const wtext = (await word.textContent()).trim();
  await word.tap(); await settle(p);
  s = await shown(p);
  chk(s.n === 1 && s.boxes[0].text.startsWith(wtext + ": ") && /\d+ wpm|not finished/.test(s.boxes[0].text) && s.boxes[0].x, "A. a word in the strip under Every word opens its speed on a tap, with an X", JSON.stringify(s));
  const line = await p.$eval("#tt-results [data-run-word-detail]", (el) => el.hidden);
  chk(line, "A. and the line that used to say it under the strip is gone");
  await p.tap("[data-tippy-root] .tip-touch__close"); await settle(p);
} else {
  chk(false, "A. the run left a slow key to tap", "no .results__weakkey on the card");
}

/* F. During a run. */
await p.goto(B + "/practice/?mode=words&words=25", { waitUntil: "load" });
await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
await p.waitForFunction(() => window.__tt && window.__tt.target);
await plant(p);
await p.tap(".tt-stage").catch(() => {});
const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
await p.keyboard.type(t.slice(0, 3), { delay: 90 });
await p.waitForFunction(() => document.body.hasAttribute("data-running"), null, { timeout: 4000 }).catch(() => {});
await p.tap("#g-one", { force: true }); await settle(p);
s = await shown(p);
const running = await p.evaluate(() => document.body.hasAttribute("data-running"));
chk(running && s.n === 0, "F. once a run is under way, a tap opens no tooltip", JSON.stringify({ running, s }));
await phone.close();

/* ------------------------------------------------------------- mouse */
console.log("\nG. a mouse and a keyboard");
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
const d = await desk.newPage();
d.on("pageerror", (e) => errs.push("desktop: " + String(e).slice(0, 160)));
await d.goto(B + "/privacy/", { waitUntil: "load" });
await d.waitForFunction(() => document.readyState === "complete");
await plant(d);
await d.hover("#g-one");
await d.waitForTimeout(500);
s = await shown(d);
chk(s.n === 1 && s.boxes[0].theme === "guerilla" && !s.boxes[0].x && s.marked.length === 0, "G. pointing shows the plain tooltip, with no X and no mark", JSON.stringify(s));
await d.mouse.move(5, 5);
await d.waitForTimeout(500);
s = await shown(d);
chk(s.n === 0, "G. moving away hides it", JSON.stringify(s));
await d.hover("#g-btn");
await d.waitForTimeout(500);
s = await shown(d);
chk(s.n === 1 && s.boxes[0].text === "A button's tip.", "G. a button's tooltip still shows for a mouse", JSON.stringify(s));
await d.mouse.move(5, 5);
await d.waitForTimeout(400);
await d.focus("#g-link");
await d.keyboard.press("Shift+Tab");
await d.keyboard.press("Tab");
await d.waitForTimeout(500);
s = await shown(d);
chk(s.n === 1 && s.boxes[0].text === "A link's tip.", "G. Tab onto a link shows its tooltip", JSON.stringify(s));
await d.keyboard.press("Escape");
await d.waitForTimeout(400);
chk((await shown(d)).n === 0, "G. Escape puts it away");
await d.hover("#g-two");
await d.waitForTimeout(500);
await d.keyboard.press("Escape");
await d.waitForTimeout(400);
chk((await shown(d)).n === 0, "G. Escape puts away one shown by pointing, too");
await desk.close();

chk(errs.length === 0, "no page errors", errs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
