#!/usr/bin/env node
/* The keys beyond the header (plans/keys.md; the owner's yes of December
   23, 2026). In the build it is given (release-check runs it in both):

     A. In the source, a filled button that starts typing is marked
        (data-start-key), and nothing else is: by its words, with the few
        exceptions named here.
     B. Such a button is always up, 2 px with a 4 px edge, on a book, a
        game, and a page of words, at 390 and 1440 px. It goes down from
        the press itself and stays down while its page is on its way. A
        plain primary button (Send) is flat.
     C. On the results card the first action is up, and the others are
        quiet, come up under the pointer or the focus, and go down with the
        press. On a phone a finger puts one down at once.
     D. Nothing round a key moves.
     E. With motion off, nothing moves by itself or by a press.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-start-key.mjs
          (npm run start-key; needs _site served, an OG_SKIP=1 build is fine) */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}

console.log("A. The source");
{
  const STARTS = /^(Start|Type|Play|Practice|Resume|Race (now|this|again)|Take a (test|call|30)|Try again|Continue|Next (call|test))\b/;
  /* Words that sound like it and are not: a step of a bridge, a room for a
     race, a page read again after an error, and the way on from a list. */
  const NOT = /^(Start with the first step|Race live|Practice slow)/;
  const EXEMPT = new Set(["src/assets/js/pages/duel-run.js:Try again", "src/assets/js/pages/duel-run.js:Take a test"]);
  const files = execFileSync("git", ["ls-files", "src/*.njk", "src/_includes", "src/assets/js", "src/guide"], { encoding: "utf8" }).split("\n").filter((f) => /\.(njk|js)$/.test(f));
  const missing = [], wrong = []; let marked = 0;
  for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/<(a|button)\b((?:[^<>]|\{%[^%]*%\}|\$\{[^}]*\})*btn--primary(?:[^<>]|\{%[^%]*%\}|\$\{[^}]*\})*)>((?:\{%[^%]*%\}|<span[^>]*>|\s)*)([^<{$]*)/g)) {
    const words = m[4].trim(), on = /data-start-key/.test(m[2]); if (on) marked++;
    if (STARTS.test(words) && !NOT.test(words) && !on && !EXEMPT.has(`${f}:${words}`)) missing.push(`${f}: ${words}`);
    if (on && /^(Save|Send|Sign|Share|Buy|Done|Open|Delete|Search|Add)\b/.test(words)) wrong.push(`${f}: ${words}`);
  }
  chk(marked >= 40, "the marked buttons were read", String(marked));
  chk(!missing.length, "every filled button that starts typing is marked", missing.join("; "));
  chk(!wrong.length, "and none that does something else", wrong.join("; "));
}

const browser = await chromium.launch();
async function open(path, width, more = {}) {
  const c = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block", ...more }), p = await c.newPage();
  await p.goto(B + path, { waitUntil: "load" }); await p.waitForTimeout(900); return p;
}
const key = (p, q) => p.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); if (!e) return null; const s = getComputedStyle(e), edge = s.boxShadow === "none" ? 0 : parseFloat((s.boxShadow.replace(/(rgba?|color|oklab)\([^)]*\)/g, "").trim().split(/\s+/))[1]); return { y: s.translate === "none" ? 0 : parseFloat(s.translate.split(" ")[1] || 0), edge, down: "down" in e.dataset, going: "going" in e.dataset }; }, q);
const boxes = (p) => p.evaluate(() => JSON.stringify([...document.querySelectorAll("main *")].filter((e) => !e.closest("svg, .btn")).slice(0, 1200).map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })));
const START = "main [data-start-key]";

console.log("B. The start");
for (const [path, name] of [["/library/39-steps/", "a book"], ["/practice/fireworks/", "a game"], ["/about/", "About"]]) for (const w of [390, 1440]) {
  const p = await open(path, w), at = `${name}, ${w} px`;
  const k = await key(p, START); chk(k && k.y === -2 && k.edge === 4, `${at}: up`, JSON.stringify(k));
  const n = await p.evaluate(() => [...document.querySelectorAll("main .btn--primary[data-start-key]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("dialog")).length);
  chk(n === 1, `${at}: one`, String(n));
  await p.evaluate((q) => { [...document.querySelectorAll(q)].find((x) => x.getClientRects().length).scrollIntoView({ block: "center" }); addEventListener("click", (e) => e.preventDefault(), true); }, START); await p.waitForTimeout(150);
  const b = await p.evaluate((q) => { const r = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, START), rest = await boxes(p);
  await p.mouse.move(...b); await p.mouse.down(); const d = await key(p, START); chk(d.down && d.y === 2 && d.edge === 0, `${at}: down at once`, JSON.stringify(d));
  chk(await boxes(p) === rest, `${at}: nothing round it moves`); await p.mouse.move(5, 5); await p.waitForTimeout(150); chk((await key(p, START)).y === -2, `${at}: up again when the pointer slides off`); await p.mouse.up();
  await p.context().close();
}
{
  /* Stopped after the site has seen the click, so that the page never comes. */
  const p = await open("/about/", 1440); await p.evaluate(() => addEventListener("click", (e) => e.preventDefault()));
  await p.click(START); await p.waitForTimeout(400); const k = await key(p, START); chk(k.going && k.y === 2, "it stays down while its page is on its way", JSON.stringify(k)); await p.context().close();
  const q = await open("/contact/", 1440), s = await key(q, ".contact__send"); chk(!s || (s.y === 0 && s.edge === 0), "Send is flat", JSON.stringify(s)); await q.context().close();
}

console.log("C. The results card");
async function run(width, more) {
  const p = await open("/practice/?mode=words&words=10", width, more); await p.click("#tt-text"); await p.waitForTimeout(250);
  for (let i = 0; i < 400; i++) { const ch = await p.evaluate(() => { if (document.querySelector("#tt-results .results__actions")?.getClientRects().length) return null; const c = [...document.querySelectorAll("#tt-text .tt-char")].find((e) => !/tt-char--(correct|incorrect)/.test(e.className)); return c ? (c.classList.contains("tt-char--space") ? " " : c.textContent) : null; }); if (ch === null) break; await p.keyboard.type(ch === "\u00a0" ? " " : ch); await p.waitForTimeout(45); }
  await p.waitForSelector("#tt-results .results__actions .btn--primary", { state: "visible", timeout: 15000 }); await p.waitForTimeout(1500); return p;
}
const FIRST = "#tt-results .results__actions .btn--primary", REST = "#tt-results .results__actions .results__btn:not(.btn--primary)";
{
  const p = await run(1440), a = await key(p, FIRST), o = await key(p, REST);
  chk(a.y === -2 && a.edge === 4, "the first action is up", JSON.stringify(a)); chk(o.y === 0 && o.edge === 0, "the others are quiet", JSON.stringify(o));
  const l = p.locator(REST).first(); await l.scrollIntoViewIfNeeded(); await p.mouse.move(5, 300); await p.waitForTimeout(200); const rest = await boxes(p);
  await l.hover(); await p.waitForTimeout(200); const h = await key(p, REST); chk(h.y === -2 && h.edge === 3, "the pointer brings one up", JSON.stringify(h)); chk(await boxes(p) === rest, "and nothing round it moves");
  await p.mouse.down(); const d = await key(p, REST); chk(d.down && d.y === 1 && d.edge === 0, "a press puts it down at once", JSON.stringify(d)); await p.mouse.move(5, 300); await p.mouse.up(); await p.waitForTimeout(200); chk((await key(p, REST)).y === 0, "and it is quiet again");
  await p.focus(FIRST); await p.keyboard.press("Tab"); await p.waitForTimeout(200); const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { btn: e.matches(".results__btn"), y: s.translate, ring: s.outlineStyle }; }); chk(f.btn && f.y === "0px -2px" && f.ring === "solid", "the focus brings one up, with its ring", JSON.stringify(f));
  await p.context().close();
  const m = await run(390, { isMobile: true, hasTouch: true }), cdp = await m.context().newCDPSession(m); await m.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "center" }), REST); await m.waitForTimeout(300);
  const r = await m.evaluate((q) => { const x = [...document.querySelectorAll(q)].find((e) => e.getClientRects().length).getBoundingClientRect(); return { x: x.x + x.width / 2, y: x.y + x.height / 2 }; }, REST);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [r] }); const t = await key(m, REST); chk(t.down && t.y === 1, "a finger puts one down at once", JSON.stringify(t)); await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] }); await m.waitForTimeout(150); chk(!(await key(m, REST)).down, "and a scroll lets it up");
  await m.context().close();
}

console.log("E. Motion off");
for (const [what, more] of [["reduced motion", { reducedMotion: "reduce" }], ["Motion off", {}]]) {
  const p = await open("/library/39-steps/", 1440, more); if (!more.reducedMotion) await p.evaluate(() => { document.documentElement.dataset.motion = "off"; });
  const u = await key(p, START), d = await p.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); e.dataset.down = ""; const y = getComputedStyle(e).translate; delete e.dataset.down; return y; }, START);
  chk(u.y === 0 && u.edge === 4 && /^(none|0px)( 0px)?$/.test(d), `${what}: the start changes and does not move`, JSON.stringify({ u, d })); await p.context().close();
}
await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
