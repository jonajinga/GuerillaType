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
     E. Chart has its Show list and its table over it (check-chart holds the
        chart itself), and one line of figures under it, with the fastest second;
        its speed line starts at the first whole word, it has eight time
        labels at most, one cross for five seconds of a long run, and it
        is not drawn for a run under five seconds.
     F. Words answers first: the missed words and the three slowest by
        name, each with the run that practices them beside it; the words
        of a long run fold behind a button; and a mistake put right is
        marked apart from one left in.
     G. The replay shows no figures of its own until it moves, says what
        its tint and keys mean behind an i, and each of its controls is
        spoken as it is written.
     H. Tags are one button, Add a tag, that says the run's tags once it
        has some, and opens their list from the keyboard; Escape closes
        it, and the card stays.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-details */
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { typedOnce } from "./lib/not-first-run.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`);
};
const rd = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const ORDER = ["coaching", "compared", "chart", "words", "replay", "earned", "run"];

/* ---- E, the drawing ---- */
const D = await import("../src/assets/js/stats/run-detail.js");
const widths = [250, 330, 700, 1200];
const crowded = [];
for (const n of [5, 9, 17, 30, 45, 60, 120, 600, 3600, 36000]) for (const w of widths) { const t = D.tickSeconds(n, w); if (t.length > 8 || !t.length) crowded.push(`${n} s at ${w} px: ${t.length}`); }
chk(crowded.length === 0, "E. never more than eight time labels, whatever the run and the width", crowded.join("; "));
const errs30 = Array.from({ length: 30 }, (_, i) => (i % 2 ? 1 : 0)), errs120 = Array.from({ length: 120 }, (_, i) => (i % 5 === 3 ? 3 : i % 2));
chk(!!D.crossesOf && D.crossesOf(errs30).length === 15 && D.crossesOf(errs120).length === 24 && D.crossesOf(errs120).every((i) => i % 5 === 3) && D.crossesOf(Array(120).fill(0)).length === 0, "E. a cross for each second with a mistake, and in a run over 30 seconds one for each five");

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
const inside = (p) => p.evaluate(async () => {
  document.getElementById("tt-results-details").open = true;
  for (const id of ["chart", "words"]) { const s = document.getElementById(`results-sec-${id}`); if (s) s.open = true; }
  await new Promise((r) => setTimeout(r, 700));
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  const shown = (e) => !!e && e.checkVisibility();
  const q = (s) => document.querySelector(s);
  const row = (id) => { const r = q(id); return shown(r) ? { words: [...r.querySelectorAll("bdi")].map((b) => b.textContent), text: t(r.querySelector(".results__named-words")), button: t(r.querySelector("[data-practice-words]")) } : null; };
  for (let k = 0; k < 200 && q("#results-speed figure") && !q("#results-speed .run-chart__wpm"); k++) await new Promise((r) => setTimeout(r, 25));
  const line = q("#results-speed .run-chart__wpm"), raw = q("#results-speed .run-chart__raw");
  const startOf = (e) => (e ? Number((/^M\s*([\d.]+)/.exec(e.getAttribute("d")) || [])[1]) : null), lowest = (e) => (e ? Math.max(...[...e.getAttribute("d").matchAll(/[\d.]+[ ,]([\d.]+)/g)].map((m) => Number(m[1]))) : null);
  const axis = [...document.querySelectorAll("#results-speed .chart__axis")].pop();
  const all = q("#results-words-all");
  return {
    rows: [...document.querySelectorAll("#results-sec-words .results__row")].filter(shown).map((r) => t(r.querySelector(".results__row-title"))),
    missed: row("#results-missed-row"), slowest: row("#results-slowest-row"), chars: t(q("#results-chars-row .results__row-body")),
    controls: [...document.querySelectorAll("#results-speed .run-chart__bar .run-chart__btn")].filter(shown).map(t),
    readingUnder: (() => { const c = q("#results-speed .run-detail__chart"), o = q("#results-speed .run-detail__readout"); return !!c && !!o && o.getBoundingClientRect().top >= c.getBoundingClientRect().bottom - 1; })(),
    figures: t(q("#results-figures-row")), chart: shown(q("#results-chart-row")), startsLater: startOf(line) >= startOf(raw), low: lowest(line), base: axis ? Number(axis.getAttribute("y1")) : null,
    also: [...document.querySelectorAll("#results-sec-run .results__more-btn")].map(t),
    tiles: shown(q("#results-words")), all: shown(all) ? { text: t(all), open: all.getAttribute("aria-expanded") } : null,
    marks: [...document.querySelectorAll(".run-words__word--err")].map((e) => [e.textContent, /typed/.test(e.dataset.detail), getComputedStyle(e).textDecorationStyle]),
  };
});
const prefs = (p, mut) => p.evaluate(async (m) => { (await import("/assets/js/profiles.js")).updateActive((x) => { x.preferences = { ...(x.preferences || {}), ...m }; for (const k of Object.keys(m)) if (m[k] === null) delete x.preferences[k]; return x; }); }, mut);
const go = (p, q = "mode=words&words=25") => p.goto(`${B}/practice/?${q}`);

await Promise.all([
  (async () => {
    const p = await open(390, true);
    await go(p);
    /* A first run holds its missions back. */
    await typedOnce(p);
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
    /* A run of 55 words, one mistake put right and one left in, one word slow. */
    const p = await open(390, true);
    await go(p, "mode=words&words=55");
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
    const words = t.trim().split(" "), at = (n) => words.slice(0, n).join(" ").length + (n ? 1 : 0);
    const pick = (from, not = []) => words.findIndex((w, i) => i >= from && w.length >= 4 && !not.includes(w) && words.indexOf(w) === i);
    const a = pick(2), b = pick(a + 2, [words[a]]), c = pick(b + 3, [words[a], words[b]]);
    const wrong = (ch) => (ch === "x" ? "q" : "x");
    for (let i = 0; i < t.length; i++) {
      if (i === at(b) + 1) { await p.keyboard.type(wrong(t[i])); continue; }
      if (i === at(a) + 1) { await p.keyboard.type(wrong(t[i])); await p.keyboard.press("Backspace"); }
      await p.keyboard.type(t[i], { delay: i >= at(c) && i < at(c) + words[c].length ? 260 : 45 });
    }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    const d = await inside(p);
    chk(d.rows.slice(0, 4).join() === "Missed words,Slowest words,Characters,Each word", "F. Words gives the missed words, the slowest, the characters, then every word", d.rows.join());
    chk(d.missed && d.missed.words.join() === [words[a], words[b]].join() && /^2\/55 /.test(d.missed.text) && d.missed.button === "Practice my mistakes", "F. the missed words by name, with Practice my mistakes beside them", JSON.stringify(d.missed));
    chk(d.slowest && d.slowest.words.length === 3 && d.slowest.words[0] === words[c] && /^\S+ \d+, \S+ \d+, \S+ \d+$/.test(d.slowest.text) && d.slowest.button === "Practice slow words", "F. the three slowest by name with their speeds, and Practice slow words beside them", JSON.stringify([words[c], d.slowest]));
    chk(!d.also.includes("Practice slow words"), "F. and it is not said again at the foot of the card", d.also.join());
    chk(/^2 mistakes ?\d+ correct 1 incorrect 0 extra 0 missed 1 fixed$/.test(d.chars), "F. the characters say the mistakes once, and how many were fixed", d.chars);
    chk(!d.tiles && d.all && d.all.text === "All 55 words" && d.all.open === "false", "F. the words of a long run are behind a button that says how many", JSON.stringify([d.tiles, d.all]));
    await p.click("#results-words-all");
    const opened = await inside(p);
    chk(opened.tiles && opened.all.open === "true", "F. which shows them", JSON.stringify([opened.tiles, opened.all]));
    chk(opened.marks.length === 2 && opened.marks.find((m) => m[1])[2] === "wavy" && opened.marks.find((m) => !m[1])[2] === "dotted", "F. a mistake left in and one put right are marked apart", JSON.stringify(opened.marks));
    chk(/^Raw [\d.]+ Consistency [\d.]+% Fastest second [\d.]+ Exact time [\d:.]+$/.test(d.figures), "E. one line of figures under the chart, the fastest second among them", d.figures);
    chk(d.chart && d.startsLater && d.low < d.base - 2, "E. the speed line starts at the first whole word, not at nothing", JSON.stringify([d.startsLater, d.low, d.base]));
    chk(d.controls.join() === "Show,Table" && d.readingUnder, "E. Show and Table stand over the chart, and a reading under it, never on it", JSON.stringify([d.controls, d.readingUnder]));
    await p.click('[data-practice-words="slow"]');
    await p.waitForFunction((w) => window.__tt && window.__tt.target && !window.__tt.finished && document.getElementById("tt-stage").dataset.state === "ready" && document.getElementById("tt-text").textContent.includes(w), words[c], { timeout: 10000 }).then(() => chk(true, "F. Practice slow words starts a run of them"), () => chk(false, "F. Practice slow words starts a run of them"));
    await go(p, "mode=words&words=10");
    await type(p, { delay: 25 });
    const quick = await inside(p);
    chk(!quick.chart, "E. a run under five seconds has no chart", JSON.stringify([quick.chart, quick.figures]));
    chk(p.errs.length === 0, "words and chart: no page errors", p.errs.join("; "));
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
    /* G and H, on this card. */
    await p.evaluate(() => { document.getElementById("tt-results-details").open = true; for (const id of ["replay", "run"]) document.getElementById(`results-sec-${id}`).open = true; });
    await p.waitForSelector("#tt-results-replay [data-replay-surface] .tt-char", { state: "attached", timeout: 15000 });
    const film = () => p.evaluate(() => {
      const root = document.getElementById("tt-results-replay"), t = (e) => e.textContent.replace(/\s+/g, " ").trim();
      return { live: root.querySelector("[data-replay-live]").checkVisibility(), hint: !!root.querySelector(".replay__hint"), i: (root.querySelector(".info-btn") || { getAttribute: () => "" }).getAttribute("data-tip"),
        names: [...root.querySelectorAll("button:not(.info-btn)")].filter((b) => t(b) && b.getAttribute("aria-label")).map((b) => [t(b), b.getAttribute("aria-label")]) };
    });
    const still = await film();
    chk(!still.live && !still.hint && /tint/.test(still.i) && /Space plays or pauses/.test(still.i), "G. at rest the replay has no figures and no sentence of help, and an i that says what it means", JSON.stringify(still));
    chk(still.names.length >= 6 && still.names.every(([seen, said]) => said.toLowerCase().replace(/\u00a0/g, " ").includes(seen.toLowerCase().replace(/\.$/, ""))), "G. each control is spoken as it is written", JSON.stringify(still.names));
    await p.focus("#tt-replay-play"); await p.keyboard.press("ArrowRight");
    chk((await film()).live, "G. its figures show once it moves");
    const tags = () => p.evaluate(() => { const b = document.querySelector("#tt-run-tags button"), l = document.querySelector("#tt-run-tags .run-tags__list"); return { text: b.textContent.trim(), said: b.getAttribute("aria-label"), open: b.getAttribute("aria-expanded"), shown: !!l && l.checkVisibility(), focus: document.activeElement === b ? "button" : document.activeElement.dataset.tag || "", buttons: [...document.querySelectorAll("#tt-run-tags button")].filter((e) => e.checkVisibility()).length, card: !document.getElementById("tt-results").hidden }; });
    const none = await tags();
    chk(none.text === "Add a tag" && none.buttons === 1 && !none.shown, "H. a run with no tag has one button, Add a tag", JSON.stringify(none));
    await p.focus("#tt-run-tags button"); await p.keyboard.press("Enter");
    const list = await tags();
    chk(list.shown && list.open === "true" && !!list.focus && list.focus !== "button", "H. it opens the list, with the first tag in hand", JSON.stringify(list));
    const under = await p.evaluate(() => { const l = document.querySelector("#tt-run-tags .run-tags__list"), f = document.querySelector(".site-footer"); l.scrollIntoView({ block: "end" }); const r = l.getBoundingClientRect(), out = []; for (let y = r.top + 6; y < Math.min(r.bottom, innerHeight) - 4; y += 12) { const h = document.elementFromPoint(r.left + 30, y); if (h && !l.contains(h)) out.push(h.className || h.tagName); } return { out, over: r.bottom > f.getBoundingClientRect().top }; });
    chk(!under.out.length, "H. nothing covers the list, the footer under it least of all", JSON.stringify(under));
    await p.keyboard.press("Enter"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Space");
    const two = await tags();
    chk(two.shown && two.text.split(", ").length === 2 && two.said === `Tags on this run: ${two.text}`, "H. the list stays while two are chosen, and the button says them", JSON.stringify(two));
    await p.keyboard.press("Escape");
    const shut = await tags();
    chk(!shut.shown && shut.focus === "button" && shut.card, "H. Escape closes the list, back on the button, and the card stays", JSON.stringify(shut));
    chk(p.errs.length === 0, "1440: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
]);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
