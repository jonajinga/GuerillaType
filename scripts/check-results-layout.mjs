#!/usr/bin/env node
/* What a person can leave out of the results card (the owner, December 22,
   2026):

     A. Earned is a part like the others: on in Standard and Everything,
        off in Minimal, hidden and moved in a layout of one's own, and in
        its old place in a layout stored before it was a part.
     B. Minimal keeps Details, closed.
     C. With the actions hidden, a touch screen keeps the first button, and
        a computer, which has Enter, keeps none.
     D. On a phone the editor's preview stays in view while its switches
        are changed.
     E. With auto-advance on, the note after a run counts the achievements
        and lists no name, and has no star.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-layout */
import { chromium } from "./lib/gate-browser.mjs";
import { typedOnce } from "./lib/not-first-run.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`);
};
const L = await import("../src/assets/js/util/results-layout.js");
const on = (l, id) => (l.parts.find((p) => p.id === id) || {}).on;
chk(on(L.presetLayout("standard"), "earned") === true && on(L.presetLayout("everything"), "earned") === true && on(L.presetLayout("minimal"), "earned") === false, "A. Earned is on in Standard and Everything, and off in Minimal");
chk(on(L.presetLayout("minimal"), "details") === true, "B. Minimal keeps Details");
const old = L.cardLayout({ resultsCard: "custom", cardParts: ["speed", "details", "accuracy", "actions", "pb:off", "raw:off", "time:off", "consistency:off"] }).parts.map((p) => p.id);
chk(old.indexOf("earned") === 1 && on(L.cardLayout({ resultsCard: "custom", cardParts: ["speed", "actions"] }), "earned") === true, "A. a layout stored before has it, shown, over what stood under it", old.join());
if (!B) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (phone) => {
  const ctx = await browser.newContext({ viewport: { width: phone ? 390 : 1440, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  return p;
};
const type = async (p) => {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  await p.keyboard.type(await p.evaluate(() => window.__tt.targetArr.join("")), { delay: 85 });
};
const done = (p) => p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
const prefs = (p, o) => p.evaluate(async (m) => { (await import("/assets/js/profiles.js")).updateActive((x) => { x.preferences = { ...(x.preferences || {}), ...m }; return x; }); }, o);
const look = (p) => p.evaluate(() => {
  const vis = (e) => !!e && e.checkVisibility(), q = (s) => document.querySelector(s), top = (e) => (e ? e.getBoundingClientRect().top : null);
  return { earned: vis(q("#tt-results .results__earned-link")), details: vis(q("#tt-results-details > summary")), open: q("#tt-results-details").open,
    buttons: [...document.querySelectorAll("#tt-results .results__actions .results__btn")].filter(vis).map((b) => b.textContent.trim().replace(/Enter$/, "")), under: top(q(".results__earned-link")) > top(q(".results__details")) };
});
await Promise.all([true, false].map(async (phone) => {
  const at = phone ? "390" : "1440", p = await open(phone);
  await p.goto(B + "/practice/?mode=words&words=10");
  await p.waitForFunction(() => window.__tt);
  await prefs(p, { resultsCard: "minimal" });
  await type(p); await done(p);
  const mi = await look(p);
  chk(!mi.earned && mi.details && !mi.open, `B. ${at}: Minimal has no Earned, and Details closed`, JSON.stringify(mi));
  await prefs(p, { resultsCard: "custom", cardParts: ["speed", "accuracy", "details", "earned", "actions:off"] });
  await p.evaluate(() => window.ttRestart());
  await type(p); await done(p);
  const cu = await look(p);
  chk(cu.earned && cu.under, `A. ${at}: Earned moves with the other parts`, JSON.stringify(cu));
  chk(phone ? cu.buttons.length === 1 && /^Next test/.test(cu.buttons[0]) : cu.buttons.length === 0, `C. ${at}: with the actions hidden, ${phone ? "the first button stays" : "no button shows"}`, JSON.stringify(cu.buttons));
  if (phone) {
    await prefs(p, { resultsCard: "standard" });
    await p.goto(B + "/settings/after-a-run/#results-card");
    await p.waitForSelector("#card-preview .results__title", { timeout: 20000 });
    await p.evaluate(() => document.getElementById("pref-cardSection-run").scrollIntoView({ block: "end" }));
    await p.waitForTimeout(300);
    const v = await p.evaluate(() => { const r = document.querySelector(".card-editor__preview").getBoundingClientRect(), s = document.getElementById("pref-cardSection-run").closest(".settings__row").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), row: Math.round(s.top), vh: innerHeight }; });
    chk(v.top >= 0 && v.bottom < v.row && v.row < v.vh && v.bottom < v.vh * 0.55, "D. the preview is still in view at the last switch, and leaves the switches room", JSON.stringify(v));
  } else {
    const q = await open(false);
    await q.goto(B + "/practice/?mode=words&words=25");
    await q.waitForFunction(() => window.__tt);
    await prefs(q, { autoAdvance: { words: true } });
    await typedOnce(q);
    await q.evaluate(() => { window.__said = []; new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.textContent && /^(New personal best|Your first result)/.test(n.textContent.trim())) window.__said.push(n.textContent.trim()); }).observe(document.body, { childList: true, subtree: true }); });
    await type(q);
    await q.waitForFunction(() => window.__said.length > 0, null, { timeout: 8000 }).catch(() => {});
    const said = await q.evaluate(() => ({ said: window.__said[window.__said.length - 1] || "", card: !document.getElementById("tt-results").hidden }));
    chk(!said.card && /^Your first result: [\d.]+ wpm · \d+ achievements$/.test(said.said), "E. the note says the best and a count", JSON.stringify(said));
    await q.context().close();
  }
  chk(p.errs.length === 0, `${at}: no page errors`, p.errs.join("; "));
  await p.context().close();
}));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
