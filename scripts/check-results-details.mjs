#!/usr/bin/env node
/* Details, on the results card, in the order of a person's questions (the
   owner, December 22, 2026):

     A. Seven sections: what to practice, was it good for me, its shape,
        its words, let me watch it, what it earned, and this run. Keys is a
        row of Coaching, Missions the last part of Earned, and the replay
        has a section of its own.
     B. Each has one switch in Settings, Coaching too, and what a person
        had hidden before is still hidden: Keys, Missions, This run with
        its replay, and Coaching by its older switch. A section turned off
        and on again shows all of it.
     C. Coaching opens by itself after a run under 90% accuracy, and is
        closed after any other. Missions left open opens Earned.
     D. Compared with you draws the last runs of the test as a line, the
        usual across it; a new best is not said there again.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-details */
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`);
};
const rd = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const ORDER = ["coaching", "compared", "chart", "words", "replay", "earned", "run"];

/* ---- A and B, from the sources ---- */
const L = await import("../src/assets/js/util/results-layout.js");
const V = rd("src/assets/js/util/results-card-view.js");
chk(L.SECTIONS.join() === ORDER.join() && [...(/RESULT_SECTIONS = \[(.*)\];/.exec(V) || ["", ""])[1].matchAll(/\["(\w+)",/g)].map((m) => m[1]).join() === ORDER.join(), "A. seven sections, in the order of a person's questions, on the card and in Settings", L.SECTIONS.join());
const settings = rd("src/_includes/partials/settings/after-a-run.njk");
chk(ORDER.every((id) => settings.split(`"pref-cardSection-${id}"`).length === 2) && [...settings.matchAll(/pref-cardSection-(\w+)/g)].length === 7 && !/pref-coachCard/.test(settings), "B. Settings has one switch for each, and one for Coaching");
const parts = (prefs) => (L.hiddenParts ? [...L.hiddenParts(prefs)].sort().join() : "none");
const off = (prefs) => L.hiddenSections(prefs).join();
for (const [prefs, wantParts, wantOff, what] of [
  [{}, "", "", "a person who hid nothing sees it all"],
  [{ cardSections: ["keys"] }, "keys", "", "Keys hidden before is hidden in Coaching, and Coaching shows"],
  [{ cardSections: ["missions"] }, "missions", "", "Missions hidden before is hidden in Earned, and Earned shows"],
  [{ cardSections: ["run"] }, "replay,run", "replay,run", "This run hidden before hides the replay it held"],
  [{ cardSections: ["run", "sections:7"] }, "run", "run", "This run hidden now leaves the replay"],
  [{ coachCard: false }, "coaching", "", "Coaching turned off by its older switch leaves the keys to work on"],
  [{ cardSections: ["coaching", "keys", "earned"] }, "coaching,earned,keys", "coaching", "two parts hidden is the whole section, and Earned hidden leaves the missions"],
]) chk(parts(prefs) === wantParts && off(prefs) === wantOff, `B. ${what}`, `${parts(prefs)} | ${off(prefs)}`);

if (!B) { console.log("  (no BASE_URL: the parts that need a page are skipped)"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (w = 1440, phone = false) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  return p;
};
const type = async (p, { delay = 60, wrongEvery = 0 } = {}) => {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
  let k = 0;
  for (const c of t) {
    if (wrongEvery && ++k % wrongEvery === 0) { await p.keyboard.type(c === "x" ? "q" : "x", { delay }); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(c, { delay });
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await p.waitForTimeout(200);
};
const card = (p) => p.evaluate(() => {
  const secs = [...document.querySelectorAll("#tt-results .results__section")].filter((s) => !s.hidden);
  const q = (s) => document.querySelector(s), t = (s) => (q(s) ? q(s).textContent.replace(/\s+/g, " ").trim() : "");
  return {
    order: secs.map((s) => s.dataset.section), open: secs.filter((s) => s.open).map((s) => s.dataset.section),
    keysIn: (q("#results-keys-row") && q("#results-keys-row").closest(".results__section") || { dataset: {} }).dataset.section, advice: document.querySelectorAll(".coaching__item").length,
    missionsIn: (q("#results-missions") && q("#results-missions").closest(".results__section") || { dataset: {} }).dataset.section, missionsLast: !!q("#results-missions") && !q("#results-missions").nextElementSibling,
    tallies: document.querySelectorAll("#results-sec-earned .results__tally").length,
    replayIn: (q("#tt-results-replay") && q("#tt-results-replay").closest(".results__section") || { dataset: {} }).dataset.section,
    also: [...document.querySelectorAll("#results-sec-run .results__row-title")].map((e) => e.textContent.trim()).pop(),
    more: [...document.querySelectorAll("#tt-results .results__row-title, #tt-results .results__details-summary")].filter((e) => /\bmore\b/i.test(e.textContent)).length,
    best: t("#tt-compare-best"), trend: t("#tt-compare-speed .results__trend-key"), points: q("#tt-compare-speed polyline") ? q("#tt-compare-speed polyline").getAttribute("points").trim().split(/\s+/).length : 0,
    pr: t("#tt-results .results__pr"), head: t("#tt-results .results__title-num"), verdict: t("#tt-verdict"),
  };
});
const prefs = (p, mut) => p.evaluate(async (m) => { (await import("/assets/js/profiles.js")).updateActive((x) => { x.preferences = { ...(x.preferences || {}), ...m }; for (const k of Object.keys(m)) if (m[k] === null) delete x.preferences[k]; return x; }); }, mut);
const go = (p, q = "mode=words&words=25") => p.goto(`${B}/practice/?${q}`);

await Promise.all([
  (async () => {
    const p = await open(390, true);
    await go(p);
    await type(p, { wrongEvery: 6 });
    const rough = await card(p);
    chk(rough.order.join() === ORDER.join(), "A. a run's card shows them in that order", rough.order.join());
    chk(rough.keysIn === "coaching" && rough.advice > 0, "A. the keys to work on are in Coaching, under its advice", JSON.stringify(rough));
    chk(rough.missionsIn === "earned" && rough.missionsLast, "A. Missions is the last part of Earned", JSON.stringify([rough.missionsIn, rough.missionsLast]));
    chk(rough.replayIn === "replay" && rough.also === "Also" && rough.more === 0, "A. the replay has its own section, This run ends in Also, and nothing is headed More", JSON.stringify([rough.replayIn, rough.also, rough.more]));
    chk(rough.open.join() === "coaching", "C. after a run under 90% accuracy Coaching is open, and nothing else is", rough.open.join());
    /* What a person hid before. */
    await prefs(p, { cardSections: ["keys", "missions", "run"], resultSections: { missions: true } });
    await go(p);
    await type(p, { wrongEvery: 12, delay: 70 });
    const kept = await card(p);
    chk(kept.advice > 0 && !kept.keysIn && kept.order.includes("coaching"), "B. Keys hidden before: Coaching has its advice and no keys", JSON.stringify(kept));
    chk(kept.tallies > 0 && !kept.missionsIn, "B. Missions hidden before: Earned has no missions", JSON.stringify(kept));
    chk(!kept.order.includes("run") && !kept.order.includes("replay"), "B. This run hidden before: no replay either", kept.order.join());
    chk(!kept.open.includes("coaching"), "C. after a run of 90% or better Coaching is closed", kept.open.join());
    chk(kept.open.includes("earned"), "C. Missions left open before opens Earned", kept.open.join());
    /* The older switch, and the new one that takes its place. */
    await prefs(p, { cardSections: null, coachCard: false, resultSections: null });
    await go(p);
    await type(p, { wrongEvery: 6 });
    const old = await card(p);
    chk(old.advice === 0 && old.keysIn === "coaching", "B. Coaching turned off by its older switch: no advice, and the keys are still there", JSON.stringify(old));
    const back = await p.evaluate(async () => {
      const m = await import("/assets/js/util/results-layout.js"), { getActive } = await import("/assets/js/profiles.js");
      const now = () => getActive().preferences;
      m.writeCardSection("coaching", false); const offNow = [...m.hiddenParts(now())].sort().join();
      m.writeCardSection("coaching", true); return { offNow, onNow: [...m.hiddenParts(now())].join(), coach: now().coachCard, stored: now().cardSections || null };
    });
    chk(back.offNow === "coaching,keys" && back.onNow === "" && back.coach !== false && !back.stored, "B. one switch turns all of Coaching off, and all of it on again", JSON.stringify(back));
    chk(p.errs.length === 0, "390: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
  (async () => {
    const p = await open();
    const again = () => p.evaluate(() => window.ttRestart());
    await go(p, "mode=words&words=10");
    for (const d of [90, 95, 92]) { await type(p, { delay: d }); await again(); }
    await type(p, { delay: 140 });
    const slow = await card(p);
    const usual = (/Usual ([\d.]+)/.exec(slow.trend) || [])[1];
    chk(slow.points === 4 && !!usual && slow.trend === `Usual ${usual} This run ${slow.head}`, "D. the last runs are one line with this run at its end, and its key gives the usual and this run", JSON.stringify(slow));
    chk(slow.verdict.includes(`${usual} wpm`) && /under your best of/.test(slow.best), "D. the usual is the card's own, and the best is said beside it", JSON.stringify([slow.verdict, slow.best]));
    await again();
    await type(p, { delay: 60 });
    const best = await card(p);
    chk(best.pr === "New personal best" && !best.best && best.points === 5, "D. a new best is said under the speed, and not again here", JSON.stringify(best));
    chk(p.errs.length === 0, "1440: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
]);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
