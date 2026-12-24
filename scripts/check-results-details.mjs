#!/usr/bin/env node
/* Details, on the results card, in the order of a person's questions (the
   owner, December 22, 2026):

     A. Eight sections, under the names the owner chose on December 23, 2026:
        What to train, Against your record, Speed, Words, Replay, Earned,
        Missions, and Run log. Keys is a row of What to train, with the runs
        that practice them under it. Run log is the record of the run: Text,
        Setup, Typed, and Tags, and Arrange this card last.
     B. Each has one switch in Settings, and what a person had hidden before
        is still hidden: Keys, Missions, the last section with its replay,
        and the advice by its older switch. A section turned off and on again
        shows all of it.
     C. What to train opens by itself after a run under 90% accuracy, and is
        closed after any other. Earned and Missions, one section for a day,
        are both open for a person who left either open, until they press one.
     D. Against your record is left out until there are three runs of the test
        to stand against; then it draws the last runs as a line, the usual
        across it, and ends in All your runs. A new best is not said there
        again.
     E. Speed has its Show list and its table over it (check-chart holds the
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
     H. Tags are one button, Add a tag, that opens their list from the
        keyboard; each one chosen stands beside it as a pressed button, and
        it then says More tags; Escape closes the list, and the card stays.
        On a later run the tags used most are
        buttons, pressed or not, with their counts; a pressed one leads to
        its runs in Stats, which open filtered; and a tag of one's own can be
        made in the list.
     I. Missions says what the run moved, each task with the mission it
        belongs to and what that pays; a run that moved none shows the one
        nearest its end, today's or this week's, with a press where one run
        finishes it.
     K. The two tables. Every word is In order or a table, slowest first, a row
        for each word. Keys to work on shows the keys missed or the slow ones,
        and a table of every key; its figures are the average key and the
        slowest. Each choice is kept, nothing of them is asked for before the
        section opens, and nothing is cut at 320 or 390 px.
     L. The chart and the replay follow each other: a place read on the chart, by
        a press or a key, by the second or the word, is where the replay
        stands; as it plays the chart's line goes along; a mouse passing over
        does not move one that plays; and nothing of the line is spoken.
     J. Each heading has one icon, 20 px, 12 px before its name, and the names
        start at one edge.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-details */
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { typedOnce } from "./lib/not-first-run.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 1200) : ""}`);
};
const rd = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const ORDER = ["coaching", "compared", "chart", "words", "replay", "earned", "missions", "run"];
const NAMES = ["What to train", "Against your record", "Speed", "Words", "Replay", "Earned", "Missions", "Run log"];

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
chk(L.SECTIONS.join() === ORDER.join() && [...(/RESULT_SECTIONS = \[(.*)\];/.exec(V) || ["", ""])[1].matchAll(/\["(\w+)",/g)].map((m) => m[1]).join() === ORDER.join() && ORDER.map((id) => L.SECTION_NAMES[id]).join() === NAMES.join() && NAMES.every((n) => V.includes(`"${n}"]`)), "A. eight sections, in the order of a person's questions, by the same names on the card and in Settings", L.SECTIONS.join());
const settings = rd("src/_includes/partials/settings/after-a-run.njk");
chk(ORDER.every((id) => settings.split(`"pref-cardSection-${id}"`).length === 2) && [...settings.matchAll(/pref-cardSection-(\w+)/g)].length === 8 && !/pref-coachCard/.test(settings), "B. Settings has one switch for each");
const parts = (prefs) => (L.hiddenParts ? [...L.hiddenParts(prefs)].sort().join() : "none");
const off = (prefs) => L.hiddenSections(prefs).join();
for (const [prefs, wantParts, wantOff, what] of [
  [{}, "", "", "a person who hid nothing sees it all"],
  [{ cardSections: ["keys"] }, "keys", "", "Keys hidden before is hidden in What to train, which shows"],
  [{ cardSections: ["missions"] }, "missions", "missions", "Missions hidden before is hidden, and Earned shows"],
  [{ cardSections: ["earned", "missions", "sections:7"] }, "earned,missions", "earned,missions", "Earned hidden when it held the missions hides both"],
  [{ cardSections: ["run"] }, "replay,run", "replay,run", "the last section hidden before hides the replay it held"],
  [{ cardSections: ["run", "sections:7"] }, "run", "run", "Run log hidden now leaves the replay"],
  [{ coachCard: false }, "coaching", "", "the advice turned off by its older switch leaves the keys to work on"],
  [{ cardSections: ["coaching", "keys", "earned"] }, "coaching,earned,keys", "coaching,earned", "two parts hidden is the whole section, and Earned hidden leaves the missions"],
]) chk(parts(prefs) === wantParts && off(prefs) === wantOff, `B. ${what}`, `${parts(prefs)} | ${off(prefs)}`);

if (!B) { console.log("  (no BASE_URL: the parts that need a page are skipped)"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (w = 1440, phone = false) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  p.errs = [];
  p.asked = [];
  p.on("request", (r) => p.asked.push(new URL(r.url()).pathname));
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
/* Against your record, opened, and its chart. */
const asked = (p, re = /record-chart/) => p.asked.some((u) => re.test(u));
const record = async (p) => {
  await p.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-compared").open = true; });
  await p.waitForSelector("#results-record .run-chart__at--now", { state: "attached", timeout: 15000 }).catch(() => {});
};
const recordNow = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(`#results-record ${s}`), all = (s) => [...document.querySelectorAll(`#results-record ${s}`)], t = (e) => (e ? e.textContent.trim() : "");
  return { sum: t(q('[id$="-sum"]')), keys: all(".run-detail__key").filter((e) => e.checkVisibility()).map(t), out: t(q(".run-detail__readout")), said: q(".run-detail__chart").getAttribute("aria-valuetext"), heads: all("thead th").map(t), rows: all("tbody tr").length, first: t(q("tbody th")) };
});
const card = (p) => p.evaluate(() => {
  const secs = [...document.querySelectorAll("#tt-results .results__section")].filter((s) => !s.hidden);
  const q = (s) => document.querySelector(s), t = (s) => (q(s) ? q(s).textContent.replace(/\s+/g, " ").trim() : "");
  return {
    order: secs.map((s) => s.dataset.section), open: secs.filter((s) => s.open).map((s) => s.dataset.section),
    keysIn: (q("#results-keys-row") && q("#results-keys-row").closest(".results__section") || { dataset: {} }).dataset.section, advice: document.querySelectorAll(".coaching__item").length,
    missionsIn: (q("#results-missions") && q("#results-missions").closest(".results__section") || { dataset: {} }).dataset.section, names: secs.map((s) => t(`#results-sec-${s.dataset.section}-title`)),
    missions: [...document.querySelectorAll("#results-missions .results__mission")].map((m) => ({ of: (m.querySelector(".results__mission-of") || { textContent: "" }).textContent.replace(/\s+/g, " ").trim(), go: (m.querySelector(".results__mission-finish") || { textContent: "" }).textContent.trim(), gain: !!m.querySelector(".results__mission-gain") })), nearest: t(".results__mission-lead"),
    tallies: document.querySelectorAll("#results-sec-earned .results__tally").length,
    replayIn: (q("#tt-results-replay") && q("#tt-results-replay").closest(".results__section") || { dataset: {} }).dataset.section,
    log: [...document.querySelectorAll("#results-sec-run .results__row-title, #results-sec-run .run-tags__label")].map((e) => e.textContent.trim()), last: (() => { const b = [...document.querySelectorAll("#results-sec-run .results__more-btn")].pop(); return b ? b.textContent.trim() : ""; })(),
    text: t("#results-text"), setup: t("#results-setup-row .results__facts"), typed: t("#results-typed-row .results__facts"),
    keyRuns: [...document.querySelectorAll("#results-keys-row .results__more-btn")].map((b) => b.textContent.trim()), all: t("#results-sec-compared [data-row-last]"),
    gone: [...document.querySelectorAll("#tt-results button, #tt-results a")].map((b) => b.textContent.trim()).filter((x) => /^(View stats|Send feedback|Leave a review|Edit this card)$/.test(x)),
    more: [...document.querySelectorAll("#tt-results .results__row-title, #tt-results .results__details-summary")].filter((e) => /\bmore\b/i.test(e.textContent)).length,
    now: t("#results-against-now b"), usual: t("#results-against-usual b"), best: t("#results-against-best b"), today: t("#results-today"), runs: document.querySelectorAll("#results-record .run-chart__at").length, filled: document.querySelectorAll("#results-record .run-chart__at--now").length,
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
    chk(rough.order.join() === ORDER.filter((id) => id !== "compared").join() && rough.names.join() === NAMES.filter((n) => n !== "Against your record").join(), "A. a run's card shows them in that order, by those names, and D. none to stand against yet", JSON.stringify([rough.order, rough.names]));
    chk(rough.keysIn === "coaching" && rough.advice > 0 && rough.keyRuns.includes("Practice weak keys"), "A. the keys to work on are in What to train, under its advice, with Practice weak keys beside them", JSON.stringify(rough));
    chk(rough.missionsIn === "missions" && rough.missions.length >= 1 && rough.missions.every((m) => /^(Today|This week|This month|This year) ?(GuerillaCoin)? ?[\d,]+( [\d,]+ to go)?$/.test(m.of)), "I. Missions has the tasks, each with the mission it belongs to and what that pays", JSON.stringify(rough.missions));
    chk(rough.replayIn === "replay" && rough.log.join() === "Text,Setup,Typed,Tags" && rough.last === "Arrange this card" && rough.more === 0 && !rough.gone.length, "A. Run log is the text, the setup, when, and the tags, with Arrange this card last, and what is not about the run is gone", JSON.stringify([rough.log, rough.last, rough.gone]));
    chk(/, 25 words$/.test(rough.text) && /^Keyboard \S.* Punctuation off Numbers off Rules standard$/.test(rough.setup) && /^[A-Z][a-z]+ \d{1,2}, \d{4}, \d{1,2}:\d\d [AP]M Exact time [\d:.]+$/.test(rough.typed), "A. and says what was typed, under which rules, and when", JSON.stringify([rough.text, rough.setup, rough.typed]));
    chk(rough.open.join() === "coaching", "C. after a run under 90% accuracy What to train is open, and nothing else is", rough.open.join());
    /* What a person hid before. */
    await prefs(p, { cardSections: ["keys", "missions", "run"], resultSections: { missions: true } });
    await go(p);
    await type(p, { wrongEvery: 12, delay: 70 });
    const kept = await card(p);
    chk(kept.advice > 0 && !kept.keysIn && kept.order.includes("coaching"), "B. Keys hidden before: What to train has its advice and no keys", JSON.stringify(kept));
    chk(kept.tallies > 0 && !kept.missionsIn && !kept.order.includes("missions"), "B. Missions hidden before: no such section, and Earned is there", JSON.stringify(kept));
    chk(!kept.order.includes("run") && !kept.order.includes("replay"), "B. the last section hidden before: no replay either", kept.order.join());
    chk(!kept.open.includes("coaching"), "C. after a run of 90% or better What to train is closed", kept.open.join());
    chk(kept.open.includes("earned"), "C. Missions left open when it was in Earned: Earned is open still", kept.open.join());
    /* The older switch, and the new one that takes its place. */
    await prefs(p, { cardSections: null, coachCard: false, resultSections: null });
    await go(p);
    await type(p, { wrongEvery: 6 });
    const old = await card(p);
    chk(old.advice === 0 && old.keysIn === "coaching", "B. the advice turned off by its older switch: none, and the keys are still there", JSON.stringify(old));
    const back = await p.evaluate(async () => {
      const m = await import("/assets/js/util/results-layout.js"), { getActive } = await import("/assets/js/profiles.js");
      const now = () => getActive().preferences;
      m.writeCardSection("coaching", false); const offNow = [...m.hiddenParts(now())].sort().join();
      m.writeCardSection("coaching", true); return { offNow, onNow: [...m.hiddenParts(now())].join(), coach: now().coachCard, stored: now().cardSections || null };
    });
    chk(back.offNow === "coaching,keys" && back.onNow === "" && back.coach !== false && !back.stored, "B. one switch turns all of What to train off, and all of it on again", JSON.stringify(back));
    /* Earned left open while it held the missions, and then one pressed. */
    await prefs(p, { cardSections: null, coachCard: null, resultSections: { earned: true } });
    await go(p);
    await type(p, { wrongEvery: 14 });
    const both = await card(p);
    const apart = await p.evaluate(async () => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-earned").open = false; await new Promise((r) => setTimeout(r, 150)); return (await import("/assets/js/profiles.js")).getActive().preferences.resultSections; });
    chk(both.open.includes("earned") && both.open.includes("missions") && apart.earned === false && apart.missions === true, "C. Earned left open when it held the missions opens both, and each keeps its own once one is pressed", JSON.stringify([both.open, apart]));
    /* I. every task of today's and the year's met or far: a run that moves none. */
    const near = await p.evaluate(async () => {
      const M = await import("/assets/js/engine/missions.js"), H = await import("/assets/js/util/results-missions.js");
      const snap = { list: [{ id: "daily:x", kind: "daily", done: false, played: [], tasks: [{ t: "runs", n: 5, count: 1, met: false, text: "Finish 5 runs", progress: "1 of 5 runs" }, { t: "minutes", n: 10, count: 8, met: false, text: "Type 10 minutes", progress: "8 of 10 minutes" }] }, { id: "weekly:x", kind: "weekly", done: true, played: [], tasks: [{ t: "runs", n: 5, count: 5, met: true, text: "a", progress: "" }] }] };
      const one = M.nearestTask(snap), box = document.createElement("div");
      box.innerHTML = H.missionRowsHtml({ rows: [], nearest: one, pays: () => "10" });
      const task = (count, n, text) => ({ t: "runs", n, count, met: false, text, progress: "" });
      const fresh = { list: [{ id: "annual:x", kind: "annual", done: false, played: [], tasks: [task(9, 10, "year")] }, { id: "weekly:x", kind: "weekly", done: false, played: [], tasks: [task(0, 3, "week")] }, { id: "daily:x", kind: "daily", done: false, played: [], tasks: [task(0, 9, "first"), task(0, 2, "second")] }] };
      const begun = structuredClone(fresh); begun.list[1].tasks[0].count = 1;
      const only = M.nearestTask(fresh), week = M.nearestTask(begun);
      return { fresh: only.name, noPress: only.finish, week: week.name, year: M.nearestTask({ list: [fresh.list[0]] }), name: one.name, go: one.finish.href, none: M.nearestTask({ list: [snap.list[1]] }), lead: box.querySelector(".results__mission-lead").textContent, rows: box.querySelectorAll(".results__mission").length, press: box.querySelector(".results__mission-finish").textContent, plus: !!box.querySelector(".results__mission-gain") };
    });
    chk(near.name === "Type 10 minutes" && near.go === "/practice/?mode=time&duration=120" && near.none === null && near.lead === "Nearest" && near.rows === 1 && near.press === "Take a 2-minute test" && !near.plus, "I. a run that moved none shows the task nearest its end, under Nearest, with the run that finishes it", JSON.stringify(near));
    /* K. The keys, on a run that missed some. */
    const keysNow = () => p.evaluate(() => { const r = document.getElementById("results-keys-row"), c = (e) => e.textContent.trim(), t = r.querySelector("[data-keys-table] table"), k = [...r.querySelectorAll(".results__weakkey")].map((e) => e.dataset.tip || ""); return { on: [...r.querySelectorAll(".run-chart__bar button")].filter((b) => b.checkVisibility()).map((b) => `${c(b)} ${b.getAttribute("aria-pressed")}`), label: (r.querySelector(".results__slowkb") || { getAttribute: () => "" }).getAttribute("aria-label"), board: !!r.querySelector(".results__slowkb") && r.querySelector(".results__slowkb").checkVisibility(), marked: k, figs: c(r.querySelector(".results__weakavg")).replace(/\s+/g, " "), cap: t && t.checkVisibility() ? c(t.caption) : "", heads: t ? [...t.tHead.rows[0].cells].map(c).join() : "", rows: t ? [...t.tBodies[0].rows].map((x) => [...x.cells].map(c)) : [], side: document.documentElement.scrollWidth - innerWidth }; });
    await prefs(p, { cardSections: null, coachCard: null, resultSections: null, resultDetailsOpen: false });
    await go(p);
    p.asked.length = 0;
    await type(p, { wrongEvery: 7 });
    const early = asked(p, /run-tables/);
    await p.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-coaching").open = true; });
    await p.waitForTimeout(400);
    const k1 = await keysNow();
    chk(!early && asked(p, /run-tables/) && !asked(p, /data-table/) && k1.on.at(-1) === "Table false" && /^Average key \d+ ms Slowest \S+ \d+ ms$/.test(k1.figs) && /^Keyboard with the keys you missed marked: /.test(k1.label) && k1.marked.length > 0 && k1.marked.every((x) => /missed \d+ of \d+$/.test(x)), "K. the keyboard opens on the keys missed, with the average key and the slowest under it, and its code is asked for then", JSON.stringify([early, k1]));
    const twoLooks = k1.on.length === 3;
    if (twoLooks) {
      await p.click('[data-keys-view="slow"]');
      const k2 = await keysNow();
      chk(k1.on.join() === "Missed true,Slow false,Table false" && k2.on.join() === "Missed false,Slow true,Table false" && /^Keyboard with your slow keys marked: /.test(k2.label) && k2.marked.length > 0, "K. Slow marks the slow keys in their place", JSON.stringify(k2));
    }
    await p.click("[data-keys-as-table]");
    await p.waitForSelector("[data-keys-table] table", { timeout: 10000 }).catch(() => {});
    const k3 = await keysNow(), store = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.charts);
    chk(!k3.board && k3.on.join() === "Table true" && k3.cap === "Every key in this run" && k3.heads === "Key,Presses,Missed,Average" && k3.rows.length >= 10 && k3.rows.every((x, i) => !i || Number(x[2]) <= Number(k3.rows[i - 1][2])) && k3.side <= 0 && store.keys.table === true && (!twoLooks || store.keys.view === "slow"), "K. Table has a row for each key, most missed first, and what was chosen is kept", JSON.stringify([k3, store]));
    await p.click("[data-keys-as-table]");
    chk((await keysNow()).board, "K. and Table, pressed again, brings the keyboard back");
    chk(near.fresh === "first" && !near.noPress && near.week === "week" && near.year === null, "I. a task begun comes before one that is not, then the first of today's; the year's is left out, and there is no press where no one run finishes it", JSON.stringify(near));
    const icons = await p.evaluate(() => { document.getElementById("tt-results-details").open = true; return [...document.querySelectorAll(".results__section:not([hidden]) > summary")].map((s) => { const i = [...s.querySelectorAll("svg")].filter((x) => x !== s.lastElementChild), h = s.querySelector("h3").getBoundingClientRect(), b = i[0] ? i[0].getBoundingClientRect() : { width: 0, right: 0 }; return { n: i.length, w: Math.round(b.width), gap: Math.round(h.left - b.right), left: Math.round(h.left), hush: !!i[0] && i[0].getAttribute("aria-hidden") === "true", art: i[0] ? i[0].innerHTML : "" }; }); });
    chk(icons.length >= 6 && icons.every((i) => i.n === 1 && i.w === 20 && i.gap === 12 && i.hush && i.left === icons[0].left) && new Set(icons.map((i) => i.art)).size === icons.length, "J. each heading has one icon of its own, 20 px, 12 px before a name that starts at the same edge on every row", JSON.stringify(icons.map(({ art, ...i }) => i)));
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
    chk(d.rows.slice(0, 4).join() === "Missed words,Slowest words,Characters,Every word", "F. Words gives the missed words, the slowest, the characters, then every word", d.rows.join());
    chk(d.missed && d.missed.words.join() === [words[a], words[b]].join() && /^2\/55 /.test(d.missed.text) && d.missed.button === "Practice my mistakes", "F. the missed words by name, with Practice my mistakes beside them", JSON.stringify(d.missed));
    chk(d.slowest && d.slowest.words.length === 3 && d.slowest.words[0] === words[c] && /^\S+ \d+, \S+ \d+, \S+ \d+$/.test(d.slowest.text) && d.slowest.button === "Practice slow words", "F. the three slowest by name with their speeds, and Practice slow words beside them", JSON.stringify([words[c], d.slowest]));
    chk(!d.also.includes("Practice slow words"), "F. and it is not said again at the foot of the card", d.also.join());
    chk(/^2 mistakes ?\d+ correct 1 incorrect 0 extra 0 missed 1 fixed$/.test(d.chars), "F. the characters say the mistakes once, and how many were fixed", d.chars);
    /* K, on this run. */
    const see = (row, box) => p.evaluate(([row, box]) => { const r = document.querySelector(row), t = r.querySelector(`${box} table`), c = (e) => e.textContent.trim(); return { on: [...r.querySelectorAll(".run-chart__bar button")].filter((b) => b.checkVisibility()).map((b) => `${c(b)} ${b.getAttribute("aria-pressed")}`), high: [...r.querySelectorAll(".run-chart__bar button")].filter((b) => b.checkVisibility()).every((b) => b.getBoundingClientRect().height >= 43.5), cap: t && t.checkVisibility() ? c(t.caption) : "", heads: t ? [...t.tHead.rows[0].cells].map(c) : [], sort: t ? [...t.tHead.rows[0].cells].map((e) => e.getAttribute("aria-sort") || "").join() : "", rows: t ? [...t.tBodies[0].rows].map((x) => [...x.cells].map(c)) : [], all: (r.querySelector("[data-all]") || { textContent: "" }).textContent, side: document.documentElement.scrollWidth - innerWidth, cut: t ? [...t.querySelectorAll("th, td")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).length : 0, marked: [...r.querySelectorAll(".results__weakkey")].map((e) => e.dataset.tip), label: (r.querySelector(".results__slowkb") || { getAttribute: () => "" }).getAttribute("aria-label") }; }, [row, box]);
    const kept = () => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.charts || {});
    await p.waitForTimeout(300);
    const w0 = await see("#results-words-row", "[data-words-table]");
    await p.click('#results-words-row [data-words-as="table"]');
    await p.waitForSelector("[data-words-table] table", { timeout: 10000 }).catch(() => {});
    const w1 = await see("#results-words-row", "[data-words-table]"), w1kept = await kept();
    chk(w0.on.join() === "In order true,Table false" && !w0.cap && w1.on.join() === "In order false,Table true" && w1.high && /^Every word of this run, speed in wpm$/.test(w1.cap) && w1.heads.join() === "Word,Speed,Mistakes,Fixed" && w1.sort === ",ascending,," && w1.rows.length === 12 && w1.all === "All 55 rows" && w1.rows[0][0] === words[c] && w1.rows.every((x, i) => !i || !x[1] || Number(x[1]) >= Number(w1.rows[i - 1][1])), "K. Every word is In order, or a table that opens on the slowest", JSON.stringify([w0.on, w1]));
    await p.click('#results-words-row [data-sort="errors"]');
    const w2 = await see("#results-words-row", "[data-words-table]");
    chk(w2.rows.slice(0, 2).map((x) => `${x[0]} ${x[2]} ${x[3]}`).sort().join() === [`${words[a]} 1 Yes`, `${words[b]} 1 No`].sort().join() && w2.rows[2][2] === "0" && w2.rows[2][3] === "", "K. sorted by mistakes, the two words that had one come first, one fixed and one left in", JSON.stringify(w2.rows.slice(0, 3)));
    await p.setViewportSize({ width: 320, height: 800 });
    const w3 = await see("#results-words-row", "[data-words-table]");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click('#results-words-row [data-words-as="strip"]');
    chk(w1.side <= 0 && !w1.cut && w3.side <= 0 && !w3.cut && w1kept.words && w1kept.words.table === true, "K. nothing of it is cut at 390 or 320 px, and the choice is kept", JSON.stringify([w1.cut, w3.cut, w3.side, w1kept]));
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
    chk(slow.order.includes("compared") && slow.all === "All your runs", "D. with three runs of the test Against your record is there, and ends in All your runs", JSON.stringify([slow.order, slow.all]));
    chk(slow.runs === 0 && !asked(p), "D. nothing of its chart is there, or asked for, before the section opens", JSON.stringify(slow));
    chk(slow.now === slow.head && slow.verdict.includes(`${slow.usual} wpm`) && Number(slow.best) > Number(slow.now) && /\S/.test(slow.today), "D. its figures are the card's own: this run, the usual, the best, and the time typed today", JSON.stringify(slow));
    await record(p);
    const drawn = await card(p), line = await recordNow(p);
    chk(drawn.runs === 4 && drawn.filled === 1 && line.sum === `4 runs of this test. This run ${slow.now} wpm, your usual ${slow.usual}, your best ${slow.best}.` && line.keys.join() === `wpm,usual ${slow.usual},best ${slow.best}`, "D. open, it has a dot for each run of the test, this one filled, and the usual and the best as lines named in its key", JSON.stringify([drawn.runs, drawn.filled, line]));
    await p.focus("#results-record .run-detail__chart"); await p.keyboard.press("End");
    const last = await recordNow(p);
    await p.click('#results-record [data-view="accuracy"]');
    const acc = await recordNow(p);
    await p.click("#results-record [data-chart-table]");
    const tab = await recordNow(p);
    chk(last.out.endsWith(`, this run: ${slow.now} wpm`) && last.out === last.said && acc.keys[0] === "accuracy" && tab.heads.join() === "Run,Accuracy" && tab.rows === 4 && /, this run$/.test(tab.first), "D. a run is read by its date, Accuracy is its other view, and the table has the newest run first", JSON.stringify([last, acc, tab]));
    await p.click("#results-record [data-chart-table]"); await p.click('#results-record [data-view="speed"]');
    await again();
    await type(p, { delay: 60 });
    const best = await card(p);
    await record(p);
    const five = await card(p);
    chk(best.pr === "New personal best" && best.best === best.head && five.runs === 5, "D. a new best is the best here too, and the runs are five", JSON.stringify(best));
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
    const tags = () => p.evaluate(() => { const b = document.querySelector("#tt-run-tags .run-tags__btn"), l = document.querySelector("#tt-run-tags .run-tags__list"); return { text: b.textContent.trim(), said: b.getAttribute("aria-label"), open: b.getAttribute("aria-expanded"), shown: !!l && l.checkVisibility(), focus: document.activeElement === b ? "button" : document.activeElement.dataset.tag || "", buttons: [...document.querySelectorAll("#tt-run-tags button")].filter((e) => e.checkVisibility()).length, quick: [...document.querySelectorAll("#tt-run-tags [data-quick-tag]")].map((e) => `${e.textContent.trim()} ${e.getAttribute("aria-pressed")}`), lines: [...document.querySelectorAll("#tt-run-tags .run-tags__line")].map((e) => e.textContent.trim()), card: !document.getElementById("tt-results").hidden }; });
    const none = await tags();
    chk(none.text === "Add a tag" && none.buttons === 1 && !none.shown, "H. a run with no tag has one button, Add a tag", JSON.stringify(none));
    await p.focus("#tt-run-tags .run-tags__btn"); await p.keyboard.press("Enter");
    const list = await tags();
    chk(list.shown && list.open === "true" && !!list.focus && list.focus !== "button", "H. it opens the list, with the first tag in hand", JSON.stringify(list));
    const under = await p.evaluate(() => { const l = document.querySelector("#tt-run-tags .run-tags__list"), f = document.querySelector(".site-footer"); l.scrollIntoView({ block: "end" }); const r = l.getBoundingClientRect(), out = []; for (let y = r.top + 6; y < Math.min(r.bottom, innerHeight) - 4; y += 12) { const h = document.elementFromPoint(r.left + 30, y); if (h && !l.contains(h)) out.push(h.className || h.tagName); } return { out, over: r.bottom > f.getBoundingClientRect().top }; });
    chk(!under.out.length, "H. nothing covers the list, the footer under it least of all", JSON.stringify(under));
    await p.keyboard.press("Enter"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Space");
    const two = await tags();
    chk(two.shown && two.text === "More tags" && !two.said && two.quick.length === 2 && two.quick.every((q) => / 1 run true$/.test(q)), "H. the list stays while two are chosen, and each stands beside it as a pressed button", JSON.stringify(two));
    await p.keyboard.press("Escape");
    const shut = await tags();
    chk(!shut.shown && shut.focus === "button" && shut.card, "H. Escape closes the list, back on the button, and the card stays", JSON.stringify(shut));
    /* The next run: the tags used before are buttons, and one of one's own. */
    await again();
    await type(p, { delay: 60 });
    await p.evaluate(() => { document.getElementById("tt-results-details").open = true; document.getElementById("results-sec-run").open = true; });
    const next = await tags();
    chk(next.quick.length === 2 && next.quick.every((q) => / 1 run false$/.test(q)) && next.text === "More tags" && !next.lines.length, "H. on the next run the tags used are buttons with their counts, beside More tags", JSON.stringify(next));
    await p.focus("#tt-run-tags [data-quick-tag]"); await p.keyboard.press("Enter");
    const on = await tags(), tagged = next.quick[0].replace(/ 1 run false$/, "");
    chk(on.quick[0] === `${tagged} 2 runs true` && on.lines.length === 1 && on.lines[0].endsWith(`Runs tagged ${tagged}`) && on.card, "H. pressed, it counts this run and leads to its runs in Stats", JSON.stringify(on));
    await p.click("#tt-run-tags .run-tags__btn");
    await p.fill("#tt-run-tags .run-tags__field", "left hand"); await p.keyboard.press("Enter");
    const own = await tags();
    chk(own.shown && own.quick.some((q) => q === "left hand 1 run true") && own.text === "More tags" && own.card, "H. a tag of one's own is made in the list, and is on this run", JSON.stringify(own));
    await p.keyboard.press("Escape");
    const to = await p.evaluate(() => document.querySelector("#tt-run-tags .run-tags__line a").getAttribute("href"));
    await p.goto(B + to, { waitUntil: "load" });
    const rows = await p.waitForSelector("#history-root [data-history-count]", { state: "attached", timeout: 15000 }).then(() => p.evaluate(() => ({ tag: document.querySelector('#history-root [data-filter="tag"]').value, count: document.querySelector("#history-root [data-history-count]").textContent })), () => null);
    chk(!!rows && !!rows.tag && /^2 of \d+ runs$/.test(rows.count), "H. and Stats opens on those runs alone", JSON.stringify([to, rows]));
    chk(p.errs.length === 0, "1440: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
  (async () => {
    /* L. */
    const p = await open();
    await go(p);
    await type(p, { delay: 60 });
    await p.evaluate(() => { document.getElementById("tt-results-details").open = true; for (const id of ["chart", "replay"]) document.getElementById(`results-sec-${id}`).open = true; });
    await p.waitForSelector("#tt-results-replay [data-replay-surface] .tt-char", { state: "attached", timeout: 15000 });
    await p.waitForSelector("#results-speed .run-chart__wpm", { state: "attached", timeout: 15000 });
    const tied = () => p.evaluate(() => { const s = document.getElementById("tt-results-replay").__ttPlayer, c = document.querySelector("#results-speed .run-detail__chart"), l = document.querySelector("#results-speed .run-chart__cursor"), o = document.querySelector("#results-speed .run-detail__readout"); return { clock: s.state().clockMs, next: s.times[s.idx] ?? Infinity, playing: s.playing, cursor: s.engine ? s.engine.cursor : -1, out: o.textContent, line: !!l && !l.hasAttribute("hidden"), hush: o.getAttribute("aria-hidden"), live: !!o.closest("[aria-live]"), text: s.text }; });
    await p.focus("#results-speed .run-detail__chart"); await p.keyboard.press("Home"); await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(150);
    const second = await tied();
    chk(second.out.startsWith("2s: ") && second.clock <= 2000 && second.next > 2000 && !second.playing, "L. the second read on the chart is where the replay stands", JSON.stringify({ ...second, text: 0 }));
    await p.click('#results-speed [data-view="words"]');
    await p.focus("#results-speed .run-detail__chart"); await p.keyboard.press("Home"); for (const k of [1, 2, 3]) await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(150);
    const four = await tied(), starts = four.text.split(" ").slice(0, 3).join(" ").length + 1;
    chk(four.out.startsWith("Word 4, ") && four.cursor === starts, "L. and so is the word, at its first letter", JSON.stringify({ ...four, starts, text: 0 }));
    await p.click('#results-speed [data-view="seconds"]');
    await p.evaluate(() => document.activeElement.blur());
    await p.mouse.move(2, 2);
    await p.evaluate(() => document.getElementById("tt-results-replay").__ttPlayer.seek(0));
    const rest = await tied();
    await p.evaluate(() => document.getElementById("tt-results-replay").__ttPlayer.play(1));
    await p.waitForFunction(() => document.getElementById("tt-results-replay").__ttPlayer.state().clockMs > 2100, null, { timeout: 15000 }).catch(() => {});
    const runs = await tied();
    const plot = await p.locator("#results-speed .run-detail__chart").boundingBox();
    await p.mouse.move(plot.x + plot.width - 30, plot.y + 60); await p.waitForTimeout(150);
    const passed = await tied();
    await p.mouse.move(2, 2);
    await p.evaluate(() => document.getElementById("tt-results-replay").__ttPlayer.pause());
    chk(!rest.line && runs.playing && runs.line && runs.out.startsWith(`${Math.ceil(runs.clock / 1000)}s: `) && runs.hush === "true" && !runs.live, "L. as it plays, the chart's line and reading go with it, and none of it is spoken", JSON.stringify([rest.line, { ...runs, text: 0 }]));
    chk(passed.playing && passed.clock - runs.clock < 1500, "L. a mouse passing over the chart leaves a replay that plays where it is", JSON.stringify([runs.clock, passed.clock]));
    chk(p.errs.length === 0, "chart and replay: no page errors", p.errs.join("; "));
    await p.context().close();
  })(),
]);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
