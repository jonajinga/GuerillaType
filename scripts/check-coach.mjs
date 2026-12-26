#!/usr/bin/env node
/* check-coach: the Coach on the device (plans/coach.md; engine/coach/).

     A. Every made-up history (scripts/lib/coach/histories.mjs) gives its
        kinds, and the findings it must have, must lack, and the
        strongest first: the sample histories fix the thresholds.
     B. Figures: every number in a finding's title, sub and facts is
        recomputed here from the profile, with the site's own functions,
        and must be the one the sentence says.
     C. Voice: every sentence and label passes plans/copy.md's rules.
     D. Links: every button is a link the practice page parses; every
        report link is an id that Stats has.
     E. The summary: under 2 KB, one or two characters or an id from a
        fixed list for every string, and no marked word from a profile
        reaches it or any finding.
     F. runCoaching: the Coaching section of the results card (which
        starts closed, release 469).
     G. Determinism and purity: the same answer twice, and nothing in
        engine/coach reaches a page, storage, the network or a clock.
     H. The browser half (added with the page): skipped without BASE_URL.
     I. Plans: the steps each history gets, and their links.
     J. Progress: what counts toward a step, sittings, the local week.
     K. Outcomes, last week's words, the second prescription, the log.
     L. The plan's item on the results card, and runCoaching with it.
     M. The voice of every plan sentence, and the purity of plan.js.
     N. Ask the coach (release 433), in node: the summary's plan field, the
        rows of What is sent, the number check, the practice buttons, the
        turns kept, and the source links.
     Q. The speed of each quarter of a run (release 498): how a run's
        quarters are worked out and kept, the fades finding and its merge
        with late mistakes, the summary's field, the results card's item.
     S. Noticing a mistake late (polish S2): the finding fires over 20 runs
        that kept what their mistakes cost, and stays quiet under 20 and
        when fixing takes longer.
     T. Counts are whole and in order: with a skill track whose counts
        have faded, no finding, here or in Stats' own lists, says a part
        of a press; and the mix-ups lead with the one made most, though a
        newer one weighs more in the drill.
     U. The drawings (plans/plain-to-seen.md): every finding of every
        history has one, made of figures its own facts hold; bars are in
        proportion; and the page draws the week with no finding.
     O. Ask the coach in the browser, with the service stubbed: only in the
        build with accounts. In the build without, the page and the scripts
        and styles it loads hold no word of it.
     P. The answer's shape (release 469), in node: no sentence is cut and no
        character dropped, a decimal is one number, both replies of the
        service are read, the challenges the service may name are current,
        and the newest run is in the summary.

   Usage: node scripts/check-coach.mjs            (npm run coach)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-coach.mjs */

process.env.TZ = "UTC";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { coach, runCoaching, checkSummary, SUMMARY_FIELDS, makePlan, matches, progress, outcome, advance, remake, lastWeek, planCoaching, aimLine, coachState, weekOf, LOG_WEEKS, PRACTICE_IDS, AIM_LABELS, PAGE, lastWeekWords, altWords } from "../src/assets/js/engine/coach/index.js";
import { planWords } from "../src/assets/js/engine/coach/words.js";
import { targetFor } from "../src/assets/js/engine/coach/findings.js";
import { KIND_IDS, AIM_IDS, UNIT_IDS, FINDING_IDS, MEASURE_IDS, NEW_RUNS } from "../src/assets/js/engine/coach/kinds.js";
import { MODE_IDS, LAYOUT_IDS, TREND_STATES, summarize } from "../src/assets/js/engine/coach/summary.js";
import { scopedMaps, keyMaps, scopeId, SCOPE_MIN } from "../src/assets/js/engine/keys-by.js";
import { feedRun, newTrack } from "../src/assets/js/engine/skill.js";
import { KINDS } from "../src/assets/js/engine/error-kinds.js";
import { makeHistories, NOW, markers, runRecord } from "./lib/coach/histories.mjs";
import { counted } from "../src/assets/js/stats/kept-range.js";
import { countsAsRun } from "../src/assets/js/engine/run-counts.js";
import { weakestKeys } from "../src/assets/js/engine/weak-keys.js";
import { slowPairs, pairTriples } from "../src/assets/js/stats/slow-pairs.js";
import { keyNumbers } from "../src/assets/js/stats/key-numbers.js";
import { confusionPairs } from "../src/assets/js/engine/confusions.js";
import { dayNumber } from "../src/assets/js/engine/typed-instead.js";
import { measuredReadings, trendOf } from "../src/assets/js/stats/measured-view.js";
import { reviewDue, courseOrder, COURSE_STAGES, stageIds, stageOf, passRule } from "../src/assets/js/engine/course.js";
import { readSplits, fatigueOf } from "../src/assets/js/engine/endurance-analysis.js";
import { buildSnapshot } from "../src/assets/js/stats/progress-snapshot.js";
import { speedFigure } from "../src/assets/js/util/speed-figure.js";
import { analyseRun } from "../src/assets/js/engine/metrics.js";
import { errorKinds, runQ4 } from "../src/assets/js/engine/error-kinds.js";
import { PRACTICE_KINDS } from "../src/assets/js/engine/session-recorder.js";
import { askSummary, planPart, sentRows, numbersIn, checkNumbers, practiceLinks, localPath, unverified, lastTurns, readTurns, answerLines, cleanSteps, readReply, spoken, sameWords, challengeButton, challengeFigures, turnParts, UNCHECKED, TURNS } from "../src/assets/js/engine/coach/ask.js";
import { build as buildChallenges, aimOf, LIMIT as CHALLENGE_LIMIT } from "./coach-challenges.mjs";
import { aboutOwnStats } from "../src/assets/js/help/coach-handover.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
const DAY = 86400000;

const histories = makeHistories();
const results = new Map(histories.map((h) => [h.name, coach(h.profile, { now: NOW })]));
const textOf = (f) => [f.title, f.sub, ...f.facts.flat()].join("\n");

/* ---- A. Kinds and findings ---- */
console.log("A. Kinds and findings");
for (const h of histories) {
  const r = results.get(h.name), e = h.expect, ids = r.findings.map((f) => f.id);
  chk(JSON.stringify(r.kinds) === JSON.stringify(e.kinds), `A. ${h.name}: kinds ${JSON.stringify(e.kinds)}`, JSON.stringify(r.kinds));
  chk(e.has.every((id) => ids.includes(id)), `A. ${h.name}: has ${e.has.join(", ") || "nothing required"}`, ids.join(","));
  chk(e.lacks.every((id) => !ids.includes(id)), `A. ${h.name}: lacks ${e.lacks.length} findings`, e.lacks.filter((id) => ids.includes(id)).join(","));
  if (e.first !== undefined) chk((ids[0] ?? null) === e.first, `A. ${h.name}: strongest first is ${e.first}`, ids[0] ?? "none");
  chk(r.findings.every((f, i) => i === 0 || r.findings[i - 1].strength >= f.strength) && r.findings.every((f) => f.strength > 0 && f.strength <= 1), `A. ${h.name}: strongest first, strength in 0 to 1`);
  chk(r.enough === !e.kinds.includes("new") && r.runsToGo === Math.max(0, NEW_RUNS - h.profile.sessions.filter((s) => countsAsRun(s) && counted(s)).length), `A. ${h.name}: enough and runsToGo`, `${r.enough} ${r.runsToGo}`);
  chk(r.findings.every((f) => f.facts.length >= 2 && f.facts.length <= 4 && FINDING_IDS.includes(f.id)), `A. ${h.name}: two to four facts for each finding`);
}
{
  const covered = new Set(histories.flatMap((h) => results.get(h.name).findings.map((f) => f.id)));
  chk(FINDING_IDS.every((id) => covered.has(id)), "A. every finding id is produced by some history", FINDING_IDS.filter((id) => !covered.has(id)).join(","));
  const kc = new Set(histories.flatMap((h) => results.get(h.name).kinds));
  chk(KIND_IDS.every((k) => kc.has(k)), "A. every kind is produced by some history", KIND_IDS.filter((k) => !kc.has(k)).join(","));
}

/* ---- B. Figures, recomputed from the profile ---- */
console.log("B. Figures");
const R = (x) => Math.round(x);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs) => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const t = (s) => Date.parse(s.at);
function scopeOf(p) {
  const layout = p.settings.layout;
  const all = p.sessions.filter((s) => counted(s) && !s.failed && countsAsRun(s)).sort((a, b) => t(b) - t(a));
  const on = all.filter((s) => (s.layout || "qwerty") === layout);
  const touch = !!(on[0] || all[0]).tch;
  return { all, layout, runs: on.filter((s) => !!s.tch === touch).slice(0, 30) };
}
const pct1 = (x) => `${(Math.round(x * 10) / 10).toFixed(1)}%`;
const overallKeys = (p) => { let n = 0, e = 0; for (const k of Object.values(p.perKey)) { n += k.n; e += Math.min(k.n, k.errors); } return Math.round((1 - e / n) * 100); };
const expectFor = {
  "mistakes-cost"(p) {
    const { runs } = scopeOf(p);
    const w = mean(runs.map((s) => s.wpm)), r = mean(runs.map((s) => s.raw)), a = mean(runs.map((s) => s.acc));
    return [`Mistakes cost you ${R(r) - R(w)} wpm`, `You type at ${R(r)} wpm and score ${R(w)}.`, pct1(a), `${R(w)} wpm`, String(runs.length)];
  },
  "weak-keys"(p) {
    const rows = weakestKeys(p.perKey, { layout: p.settings.layout, max: 8 }).filter((r) => r.n >= 20);
    const k = rows[0], e = p.perKey[k.ch];
    return [`${Math.round((1 - e.errors / e.n) * 100)}% on ${k.ch}, against ${overallKeys(p)}% on all keys.`, k.ch];
  },
  "weak-pairs"(p) {
    const sp = slowPairs(p.perBigram), r = sp.rows[0];
    return [`${r.ab} take`, `${r.ab} takes ${r.ms} ms, against ${R(sp.usual)} ms for your usual pair.`];
  },
  "mix-ups"(p) {
    const rows = confusionPairs(p.typedInstead, { layout: p.settings.layout, last: p.typedInsteadDay, today: dayNumber(NOW) });
    const phone = scopeOf(p).runs[0].tch;
    const shown = rows.filter((r) => !phone || r.tags.includes("neighbor")).slice(0, 3);
    const n = (want, typed) => Object.entries(p.typedInstead).reduce((a, [x, inner]) => a + (x.toLowerCase() === want ? Object.entries(inner).filter(([y]) => y.toLowerCase() === typed).reduce((b, [, c]) => b + c, 0) : 0), 0);
    const [want, typed, c] = shown.map((row) => { const ab = n(row.a, row.b), ba = n(row.b, row.a); return ab >= ba ? [row.a, row.b, ab] : [row.b, row.a, ba]; }).sort((x, y) => y[2] - x[2])[0];
    return [`You pressed ${typed} for ${want} ${c} times.`, `You press ${typed} for ${want}`];
  },
  "kind-of-mistake"(p) {
    const { runs } = scopeOf(p);
    const sums = KINDS.map(() => 0);
    for (const s of runs) s.ek.forEach((n, i) => { sums[i] += n; });
    const total = sums.reduce((a, b) => a + b, 0), top = Math.max(...sums.slice(0, 6));
    return [`${Math.round((top / total) * 100)}% of your mistakes are`, String(total), String(runs.length)];
  },
  "late-mistakes"(p) {
    const { runs } = scopeOf(p);
    const h = [0, 0, 0, 0];
    for (const s of runs) s.eh.forEach((n, i) => { h[i] += n; });
    return [`1 key in ${R(h[2] / h[3])} late, against 1 in ${R(h[0] / h[1])} early.`];
  },
  "notice-late"(p) {
    const runs = scopeOf(p).runs.slice(0, 30).filter((s) => Array.isArray(s.mc));
    const cost = mean(runs.map((s) => s.mc[2]));
    const secs = (k) => (Math.round(mean(runs.map((s) => s.mc[k])) / 100) / 10).toFixed(1);
    return [`They cost you ${cost.toFixed(1)} wpm a run`, `${secs(0)} s`, `${secs(1)} s`, String(runs.length)];
  },
  hesitation(p) {
    const hist = (e) => [0, 1, 2, 3, 4, 5].map((i) => e["h" + i] || 0);
    let slow = 0, all = 0;
    for (const e of Object.values(p.perCharDetail)) { const h = hist(e); slow += h[5]; all += h.reduce((a, b) => a + b, 0); }
    const b = hist(p.perCharDetail.b);
    return [`You pause before b`, `1 press in ${R(b.reduce((a, c) => a + c, 0) / b[5])} on b takes over half a second, against 1 in ${R(all / slow)} on all keys.`];
  },
  unsteady(p) {
    const { runs } = scopeOf(p);
    return [`consistency averages ${R(mean(runs.map((s) => s.cons)))}%`];
  },
  plateau(p) {
    const { runs } = scopeOf(p);
    const tr = trendOf(measuredReadings(p, NOW).points, NOW);
    return [`held at ${R(mean(runs.map((s) => s.wpm)))} wpm for ${tr.weeks} weeks`];
  },
  rising(p) {
    const tr = trendOf(measuredReadings(p, NOW).points, NOW);
    return [`about ${speedFigure(Math.abs(tr.slope * 7), 1)} wpm a week over the last ${tr.weeks} weeks`];
  },
  slipping(p) { return expectFor.rising(p); },
  "short-runs"(p) {
    const { runs } = scopeOf(p);
    return [`Most of your runs are ${R(median(runs.map((s) => s.ms / 1000)))} seconds`];
  },
  "few-days"(p) {
    const { all } = scopeOf(p);
    const from = Math.floor(NOW / DAY) * DAY - 13 * DAY;
    const days = new Set(all.filter((s) => t(s) >= from).map((s) => Math.floor(t(s) / DAY)));
    return [`You typed on ${days.size} of the last 14 days`];
  },
  "mode-gap"(p) {
    const { runs } = scopeOf(p);
    const plain = mean(runs.filter((s) => s.mode === "words" || s.mode === "time").map((s) => s.wpm));
    const quote = mean(runs.filter((s) => s.mode === "quote").map((s) => s.wpm));
    return [`Quotes are ${R(((plain - quote) / plain) * 100)}% slower than plain words`, `plain words at ${R(plain)} wpm and quotes at ${R(quote)}.`];
  },
  fatigue(p) {
    const fs = scopeOf(p).runs.filter((s) => Array.isArray(s.sp)).map((s) => fatigueOf(readSplits(s).splits, s.ms));
    const first = mean(fs.map((f) => f.first)), last = mean(fs.map((f) => f.last));
    return [`Your speed falls ${R(((first - last) / first) * 100)}% over a long run`, `from ${R(first)} to ${R(last)} wpm.`];
  },
  fades(p) {
    const rs = scopeOf(p).runs.filter((x) => Array.isArray(x.q4) && !x.sp && x.ms >= 30000);
    const first = mean(rs.map((x) => x.q4[0])), last = mean(rs.map((x) => x.q4[3]));
    return [`You start at ${R(first)} wpm and end at ${R(last)}.`, `${R(first)} wpm`, `${R(last)} wpm`, String(rs.length)];
  },
  "review-due"(p) {
    const order = courseOrder(COURSE_STAGES.flatMap(stageIds));
    const due = reviewDue(p.lessonResults, p.lessonBests, NOW).map((id) => order.indexOf(id) + 1).sort((a, b) => a - b);
    return [`${due.length} lessons are waiting for a second try`, `Lesson ${due[0]} is the first`];
  },
  "next-lesson"(p) {
    const order = courseOrder(COURSE_STAGES.flatMap(stageIds));
    const passed = Object.keys(p.lessonBests).map((id) => order.indexOf(Number(id)));
    const next = order[Math.max(...passed) + 1], rule = passRule(next);
    return [`Lesson ${order.indexOf(next) + 1} is next`, `A pass asks ${rule.acc}% accuracy at ${rule.wpm} wpm.`, stageOf(next).name, `${passed.length} of ${order.length}`];
  },
  "welcome-back"(p) {
    const { all } = scopeOf(p);
    const days = Math.floor((NOW - t(all[0])) / DAY);
    return [`Your last run was ${days} days ago`, `you typed at ${R(mean(all.slice(0, 30).map((s) => s.wpm)))} wpm before that.`];
  },
  "new-layout"(p) {
    const { all, layout } = scopeOf(p);
    const mine = all.filter((s) => (s.layout || "qwerty") === layout).slice(0, 30), other = all.filter((s) => (s.layout || "qwerty") !== layout).slice(0, 30);
    return [`On Colemak you type at ${R(mean(mine.map((s) => s.wpm)))} wpm`, `On QWERTY you type at ${R(mean(other.map((s) => s.wpm)))} wpm`];
  },
};
let shown = 0;
for (const h of histories) {
  for (const f of results.get(h.name).findings) {
    const text = textOf(f);
    const want = expectFor[f.id](h.profile);
    const miss = want.filter((w) => !text.includes(w));
    shown++;
    chk(miss.length === 0, `B. ${h.name}: ${f.id} says what the profile says`, miss.length ? `missing ${JSON.stringify(miss)} in ${JSON.stringify(text)}` : "");
  }
}
chk(shown >= 25, "B. at least 25 findings were checked", shown);
{
  /* The sample sentences of the plan, word for word. */
  const f = results.get("improver-mistakes").findings.find((x) => x.id === "mistakes-cost");
  chk(f.title === "Mistakes cost you 7 wpm" && f.sub === "You type at 61 wpm and score 54." && f.go.label === "Start a 60-second test at 96%", "B. the improver: Mistakes cost you 7 wpm / You type at 61 wpm and score 54.");
  const l = results.get("layout-colemak").findings[0];
  chk(l.title === "On Colemak you type at 23 wpm", "B. the layout history says 23 on Colemak", l.title);
  chk(results.get("returning-34").findings[0].sub.startsWith("Your last run was 34 days ago"), "B. the returning history is 34 days away");
  chk(results.get("fast-flat").findings[0].title === "Your speed has held at 96 wpm for 6 weeks", "B. the fast typist's line has held at 96 wpm for 6 weeks", results.get("fast-flat").findings[0].title);
  const s = results.get("learner-37").findings.find((x) => x.id === "next-lesson");
  chk(s.title === "Lesson 38 is next", "B. the learner at lesson 37 is offered lesson 38", s.title);
}
{
  /* The summary's speed and accuracy are the progress link's, for a profile with one layout and one kind of input. */
  let n = 0;
  for (const h of histories) {
    const p = h.profile;
    if (!p.sessions.every((s) => s.layout === p.sessions[0].layout && !!s.tch === !!p.sessions[0].tch) || p.sessions.length < NEW_RUNS) continue;
    const snap = buildSnapshot(p), sum = results.get(h.name).summary;
    n++;
    chk(snap && Math.abs(snap.acc - sum.acc.now) <= 0.1 && Math.abs(snap.wpm - sum.speed.now) <= 0.1, `B. ${h.name}: speed and accuracy now are the progress snapshot's`, snap ? `${snap.wpm} ${snap.acc} / ${sum.speed.now} ${sum.acc.now}` : "no snapshot");
  }
  chk(n >= 10, "B. at least 10 histories compared with the progress snapshot", n);
}
{
  /* The person's unit follows through. */
  const p = histories.find((h) => h.name === "improver-mistakes").profile;
  const c = coach(p, { now: NOW, unit: "cpm" });
  const f = c.findings.find((x) => x.id === "mistakes-cost");
  chk(c.summary.unit === "cpm" && c.summary.speed.now === 270 && /cpm/.test(f.sub) && f.title === "Mistakes cost you 35 cpm", "B. in cpm the figures are in cpm", `${f.title} | ${f.sub}`);
  const a = coach(p, { now: NOW, aim: "accuracy" });
  chk(a.summary.aim === "accuracy" && a.findings[0].id === "mistakes-cost", "B. the aim passes through to the summary");
}

/* ---- C. Voice ---- */
console.log("C. Voice");
const BAD = [[/[—–]/, "a dash"], [/!/, "an exclamation mark"], [/&/, "an ampersand"], [/\+/, "a plus"], [/\b(session|caret|insights?|dashboard)s?\b/i, "a banned word"], [/\b(we|our|us)\b/i, "we, our or us"], [/\bWPM\b/, "WPM in capitals"], [/\bcustom text\b/i, "custom text"]];
const VERBS = new Set(["Start", "Drill", "Practice", "Take", "Review", "Open", "Test"]);
function voice(name, items) {
  const bad = [];
  for (const [kind, s] of items) {
    for (const [re, why] of BAD) if (re.test(s)) bad.push(`${why} in ${JSON.stringify(s)}`);
    if ((kind === "sub" || kind === "tip") && (!/\.$/.test(s) || /\.\s/.test(s))) bad.push(`not one sentence ending in a period: ${JSON.stringify(s)}`);
    if (["title", "label", "name", "go", "stats"].includes(kind) && /\.$/.test(s)) bad.push(`a period at the end of ${JSON.stringify(s)}`);
    if ((kind === "go" || kind === "stats") && s.length > 40) bad.push(`over 40 characters: ${JSON.stringify(s)}`);
    if (kind === "name" && s.length > 18) bad.push(`over 18 characters: ${JSON.stringify(s)}`);
    if (kind === "go" && !VERBS.has(s.split(" ")[0])) bad.push(`a go label that does not start with a verb: ${JSON.stringify(s)}`);
    if (kind === "title" && /^[a-z]{3,}/.test(s) && !/^[a-z] /.test(s)) bad.push(`a title not in sentence case: ${JSON.stringify(s)}`);
  }
  chk(bad.length === 0, name, bad.slice(0, 3).join("; "));
}
const itemsOf = (f) => [["title", f.title], ["sub", f.sub], ...f.facts.flatMap(([a, b]) => [["label", a], ["value", b]]), ...(f.go ? [["go", f.go.label]] : []), ["stats", f.stats.label]];
for (const h of histories) voice(`C. ${h.name}: every sentence and label keeps the voice`, results.get(h.name).findings.flatMap(itemsOf));
for (const unit of UNIT_IDS) {
  const p = histories.find((h) => h.name === "improver-mistakes").profile;
  voice(`C. ${unit}: the sentences keep the voice`, coach(p, { now: NOW, unit }).findings.flatMap(itemsOf));
}
{
  /* Every sentence of every kind of mistake. */
  const all = [];
  for (const k of ["next", "missed", "extra", "swapped", "doubled", "case"]) {
    const ek = [0, 0, 0, 0, 0, 0, 0];
    ek[KINDS.indexOf(k)] = 20;
    const base = histories.find((h) => h.name === "gap-near").profile;
    const p = { ...base, sessions: base.sessions.map((s) => ({ ...s, ek })) };
    const f = coach(p, { now: NOW }).findings.find((x) => x.id === "kind-of-mistake");
    if (f) all.push(...itemsOf(f)); else chk(false, `C. kind ${k} gives a finding`);
  }
  voice("C. every kind of mistake has its sentence", all);
}

/* ---- D. Links ---- */
console.log("D. Links");
const GO = [
  /^\/practice\/\?drill=you-(keys(&keys=[^&\s]{1,60})?|pairs)$/,
  /^\/practice\/\?practice=confusions&pairs=\p{L}\p{L}(,\p{L}\p{L}){0,2}$/u,
  /^\/practice\/\?practice=slow$/,
  /^\/practice\/\?mode=time&duration=(30|60)&coach=[a-z-]+$/,
  /^\/practice\/\?mode=words&punctuation=1&coach=[a-z-]+$/,
  /^\/practice\/\?lesson=\d+$/,
  /^\/practice\/\?review=\d+$/,
  /^\/practice\/\?mode=letters$/,
  /^\/practice\/\?endurance=1$/,
];
const stats = readFileSync(join(ROOT, "src/stats.njk"), "utf8");
{
  let n = 0;
  const bad = [];
  for (const h of histories) for (const f of results.get(h.name).findings) {
    n++;
    if (f.go && !GO.some((re) => re.test(f.go.href))) bad.push(`${f.id}: ${f.go.href}`);
    if (f.go && f.go.href.includes("mode=") && /mode=(time|words)/.test(f.go.href) && !f.go.href.endsWith(`coach=${f.id}`)) bad.push(`${f.id}: no coach=${f.id} on ${f.go.href}`);
    if (!f.stats || !f.stats.href.startsWith("/stats/#")) bad.push(`${f.id}: stats ${f.stats && f.stats.href}`);
    else if (!stats.includes(`id="${f.stats.href.slice(8)}"`)) bad.push(`${f.id}: Stats has no ${f.stats.href}`);
    if (f.measure && !(typeof f.measure.id === "string" && Number.isFinite(f.measure.value))) bad.push(`${f.id}: measure`);
  }
  chk(n > 0 && bad.length === 0, "D. every go link is one the practice page parses, every stats link is a section of Stats", bad.slice(0, 4).join("; "));
  const gos = new Set(histories.flatMap((h) => results.get(h.name).findings.filter((f) => f.go).map((f) => GO.findIndex((re) => re.test(f.go.href)))));
  chk(gos.size >= 8, "D. the histories use at least 8 of the 9 link forms", [...gos].join(","));
}

/* ---- E. The summary ---- */
console.log("E. The summary");
const ALLOWED = new Set([...KIND_IDS, ...AIM_IDS, ...UNIT_IDS, ...FINDING_IDS, ...MODE_IDS, ...LAYOUT_IDS, ...TREND_STATES, ...KINDS, ...PRACTICE_IDS, ...MEASURE_IDS]);
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") for (const x of Object.values(v)) strings(x, out);
  return out;
}
for (const h of histories) {
  const s = results.get(h.name).summary;
  const json = JSON.stringify(checkSummary(s));
  const bad = strings(s).filter((x) => Array.from(x).length > 2 && !ALLOWED.has(x));
  chk(new TextEncoder().encode(json).length <= 2048 && json === JSON.stringify(s), `E. ${h.name}: summary under 2 KB and already clean`, new TextEncoder().encode(json).length);
  chk(bad.length === 0 && Object.keys(s).every((k) => SUMMARY_FIELDS.includes(k)), `E. ${h.name}: every string is one or two characters or an id`, bad.join(","));
}
{
  const h = histories.find((x) => x.name === "markers");
  const p = h.profile, res = results.get("markers");
  const blob = JSON.stringify(p).toUpperCase();
  chk(markers.every((m) => blob.includes(m)), "E. the marked words are in the profile (name, missed, slow, instead, texts, works, books, runs)");
  chk(p.missedWords && p.slowWords && p.typedInstead.ZEBRAQUARTZ && p.customTexts.length && Object.keys(p.works).length, "E. each place the markers were planted holds them");
  const out = JSON.stringify(res).toUpperCase();
  chk(markers.every((m) => !out.includes(m)), "E. no marked word is in the summary, the kinds or any finding");
  chk(res.findings.some((f) => f.id === "mix-ups") && res.summary.mixups.join() === "rt,ei", "E. a typed-instead key longer than one character is ignored; the pairs stand", res.summary.mixups.join());
  const s = coach(p, { now: NOW, aim: "speed" });
  chk(s.summary.aim === "speed" && !JSON.stringify(s).toUpperCase().includes("ZEBRA"), "E. the aim is an id, and the profile's name is never read");
}
{
  const dirty = { name: "ZEBRAQUARTZ", kind: ["improver", "ZEBRAQUARTZ"], aim: "OXJUMPVELD", unit: "wpm", layout: "qwerty", keys: [{ k: "abc", acc: NaN, ms: 5 }, { k: "b", acc: 88.04, ms: 120 }], pairs: [{ p: "th", ms: Infinity }], mixups: ["rt", "OXJUMPVELD"], speed: { now: 54.26, extra: 1 }, modes: [{ m: "ZEBRAQUARTZ", n: 1, wpm: 1, acc: 1 }], runs: "many" };
  const c = checkSummary(dirty);
  chk(!("name" in c) && c.kind.join() === "improver" && !("aim" in c) && c.keys.length === 1 && c.keys[0].acc === 88 && c.speed.now === 54.3 && !("extra" in c.speed) && c.pairs.length === 0 && c.mixups.join() === "rt" && c.modes.length === 0 && !("runs" in c), "E. checkSummary drops what is not on the list and rounds to one decimal", JSON.stringify(c));
  let threw = false;
  try { checkSummary(results.get("improver-mistakes").summary, 100); } catch { threw = true; }
  chk(threw, "E. checkSummary throws over its byte limit");
  chk(SUMMARY_FIELDS.includes("kind") && SUMMARY_FIELDS.includes("findings") && !SUMMARY_FIELDS.includes("name") && SUMMARY_FIELDS.length === 28 && SUMMARY_FIELDS.includes("fade") && SUMMARY_FIELDS.includes("last") && SUMMARY_FIELDS.includes("plan"), "E. the fields are the plan's table, and the plan's part (release 433)", SUMMARY_FIELDS.length);
}

/* ---- F. What to train, on the results card ---- */
console.log("F. runCoaching");
{
  const run = { id: "s_x", at: new Date(NOW).toISOString(), mode: "time", duration: 60, wpm: 74.19, raw: 78.15, acc: 94.9, cons: 80, chars: 390, errors: 20, ms: 60000, eh: [200, 4, 190, 3] };
  const items = runCoaching(run, {}, { now: NOW });
  const m = items.find((i) => i.id === "mistakes");
  chk(m && m.name === "Mistakes" && m.strong === "4 wpm" && m.rest === "under raw" && m.tip === "You typed at 78 wpm and scored 74.", "F. raw 78.15, speed 74.19: Mistakes, 4 wpm under raw", JSON.stringify(m));
  chk(runCoaching({ ...run, raw: 75.4 }, {}, {}).every((i) => i.id !== "mistakes"), "F. a gap under 3 gives no Mistakes item");
  const keys = [{ k: "d", ms: 200, n: 7, missed: 1 }, { k: "a", ms: 150, n: 9, missed: 1 }, { k: "z", ms: 400, n: 3, missed: 2 }, { k: "b", ms: 180, n: 8, missed: 1 }, { k: "c", ms: 170, n: 6, missed: 1 }];
  const key = runCoaching(run, {}, { runKeys: keys }).find((i) => i.id === "key");
  chk(key && key.strong === "d" && key.rest === "1/7" && key.go.label === "Drill d, b, and c" && key.go.href === "/practice/?drill=you-keys&keys=dbc" && key.name === "Most missed key", "F. the key item: the most missed, then the slowest; z under 5 presses is left out", JSON.stringify(key));
  const late = runCoaching({ ...run, eh: [200, 2, 190, 6] }, {}, {}).find((i) => i.id === "late");
  chk(late && late.name === "Second half" && late.strong === "6/8" && late.rest === "mistakes late" && late.tip === "6 of your 8 mistakes came in the second half.", "F. the late item: 6/8 mistakes late", JSON.stringify(late));
  chk(!runCoaching({ ...run, eh: [200, 3, 190, 4] }, {}, {}).some((i) => i.id === "late"), "F. a late ratio under 1.5 gives no Second half item");
  chk(!runCoaching({ ...run, eh: [200, 1, 190, 2] }, {}, {}).some((i) => i.id === "late"), "F. under 4 mistakes in all gives no Second half item");
  chk(runCoaching({ ...run, failed: true }, {}, { runKeys: keys }).length === 0, "F. a failed run has no Coaching");
  chk(runCoaching({ ...run, ms: 5000, chars: 30 }, {}, { runKeys: keys }).length === 0, "F. a 5-second run has no Coaching");
  chk(runCoaching({ ...run, mode: "lesson" }, {}, { runKeys: keys }).length === 0, "F. a lesson's run has no Coaching");
  chk(runCoaching(null, {}, {}).length === 0 && runCoaching(run, {}, {}).length >= 1, "F. no run, no items; no runKeys is allowed");
  const full = runCoaching({ ...run, eh: [200, 2, 190, 6] }, {}, { runKeys: keys });
  chk(full.length === 3 && full.length <= 3, "F. never more than 3 items", full.length);
  const v = full.flatMap((i) => [["name", i.name], ["tip", i.tip], ["go", i.go.label], ["label", i.strong], ["label", i.rest]]);
  voice("F. every item keeps the voice", v);
  chk(full.every((i) => i.name.length <= 18 && GO.some((re) => re.test(i.go.href)) || /coach=(mistakes|late)$/.test(i.go.href)), "F. names are at most 18 characters and links are parseable");
  chk(runCoaching(run, {}, { unit: "cpm" })[0].strong === "20 cpm", "F. in cpm the figure is in cpm", runCoaching(run, {}, { unit: "cpm" })[0].strong);
}

/* ---- G. Determinism and purity ---- */
console.log("G. Determinism and purity");
for (const h of histories) {
  const a = JSON.stringify(coach(h.profile, { now: NOW })), b = JSON.stringify(coach(h.profile, { now: NOW }));
  if (a !== b) { chk(false, `G. ${h.name}: the same answer twice`); break; }
}
chk(true, "G. the same profile and clock give the same answer, twice, for every history");
{
  const before = JSON.stringify(histories[4].profile);
  coach(histories[4].profile, { now: NOW });
  chk(JSON.stringify(histories[4].profile) === before, "G. the profile is never changed");
  const dir = join(ROOT, "src/assets/js/engine/coach");
  const files = readdirSync(dir).filter((f) => f.endsWith(".js"));
  chk(["summary.js", "kinds.js", "findings.js", "words.js", "run.js", "index.js"].every((f) => files.includes(f)), "G. the six modules are there", files.join(","));
  for (const f of files) {
    const src = readFileSync(join(dir, f), "utf8");
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    const imports = [...code.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    chk(!imports.some((i) => /\/(pages|sync|net|lb|social)\//.test(i)), `G. ${f}: imports nothing from pages, sync or net`, imports.filter((i) => /\/(pages|sync|net|lb|social)\//.test(i)).join(","));
    chk(!/\b(document|window|localStorage|sessionStorage|navigator|fetch|XMLHttpRequest|indexedDB)\b/.test(code), `G. ${f}: no page, storage or network`);
    const clocks = code.split("\n").filter((l) => /Date\.now\(\)|new Date\(\)|Math\.random/.test(l) && !/(now = Date\.now\(\)|opts\.now : Date\.now\(\))/.test(l));
    chk(clocks.length === 0, `G. ${f}: no clock but a default argument, no random`, clocks.join(" | "));
  }
}

/* ---- I. The week's plan ---- */
console.log("I. Plans");
const planOf = (name, opts = {}) => { const h = histories.find((x) => x.name === name); return makePlan(opts.aim ? coach(h.profile, { now: NOW, aim: opts.aim }) : results.get(name), h.profile, { now: NOW, ...opts }); };
const PLAN_GO = [
  /^\/practice\/\?drill=you-(keys(&keys=[^&\s]{1,60})?|pairs)&coach=[a-z0-9-]+$/,
  /^\/practice\/\?practice=confusions&pairs=\p{L}\p{L}(,\p{L}\p{L}){0,2}&coach=[a-z0-9-]+$/u,
  /^\/practice\/\?practice=slow&coach=[a-z0-9-]+$/,
  /^\/practice\/\?mode=time&duration=(30|60)&coach=[a-z0-9-]+$/,
  /^\/practice\/\?mode=words&punctuation=1&coach=[a-z0-9-]+$/,
  /^\/practice\/\?mode=(letters|adaptive|quote)&coach=[a-z0-9-]+$/,
  /^\/practice\/\?(lesson|review)=\d+&coach=[a-z0-9-]+$/,
  /^\/practice\/\?endurance=1&coach=[a-z0-9-]+$/,
];
const daysTyped14 = (p) => {
  const from = Math.floor(NOW / DAY) * DAY - 13 * DAY;
  return new Set(p.sessions.filter((s) => counted(s) && !s.failed && countsAsRun(s) && t(s) >= from).map((s) => Math.floor(t(s) / DAY))).size;
};
const plans = new Map();
for (const h of histories) {
  const plan = makePlan(results.get(h.name), h.profile, { now: NOW });
  plans.set(h.name, plan);
  const want = h.expect.plan;
  if (want === null) { chk(plan === null, `I. ${h.name}: no plan for a person the Coach cannot yet read`); continue; }
  const ids = plan ? plan.steps.map((s) => s.id) : null;
  chk(JSON.stringify(ids) === JSON.stringify(want), `I. ${h.name}: the steps are ${want.join(", ")}`, JSON.stringify(ids));
  if (!plan) continue;
  chk(plan.v === 1 && plan.week === "2026-12-07" && plan.made === NOW && plan.aim === "auto" && plan.steps.length >= 1 && plan.steps.length <= 3, `I. ${h.name}: version, week, made, aim, one to three steps`);
  const sittings = Math.max(3, Math.min(6, Math.round(daysTyped14(h.profile) / 2)));
  chk(Number.isInteger(plan.sittings) && plan.sittings >= 3 && plan.sittings <= 6 && plan.sittings === sittings, `I. ${h.name}: ${sittings} sittings, from the days typed`, plan.sittings);
  chk([5, 10, 15].includes(plan.minutes) && (plan.minutes === 5) === h.expect.kinds.includes("bursts"), `I. ${h.name}: minutes 5 for bursts, else 10 or 15`, plan.minutes);
  const bad = [];
  for (const s of plan.steps) {
    if (!PRACTICE_IDS.includes(s.id)) bad.push(`id ${s.id}`);
    if (![1, 2, 3].includes(s.count)) bad.push(`${s.id}: count ${s.count}`);
    if (typeof s.label !== "string" || !s.label || typeof s.value !== "string") bad.push(`${s.id}: label or value`);
    if (!PLAN_GO.some((re) => re.test(s.href)) || !s.href.endsWith(`&coach=${s.id}`)) bad.push(`${s.id}: ${s.href}`);
    if (s.alt !== false) bad.push(`${s.id}: alt`);
    if (!(s.measure && typeof s.measure.id === "string" && Array.isArray(s.measure.keys) && Number.isFinite(s.measure.value))) bad.push(`${s.id}: measure ${JSON.stringify(s.measure)}`);
    if (s.finding !== null && !FINDING_IDS.includes(s.finding)) bad.push(`${s.id}: finding ${s.finding}`);
    if (s.aim !== null && !(s.aim && Number.isFinite(s.aim.acc))) bad.push(`${s.id}: aim`);
  }
  chk(bad.length === 0, `I. ${h.name}: every step has its count, label, link (with coach=), measure`, bad.slice(0, 3).join("; "));
  if (h.expect.kinds.includes("phone")) chk(plan.steps.every((s) => !["drill-keys", "drill-pairs", "letters"].includes(s.id)), `I. ${h.name}: the phone kind gets no key, pair or letter drill`);
  if (h.expect.kinds.includes("bursts")) chk(plan.steps.length <= 2, `I. ${h.name}: the bursts kind keeps at most 2 steps`, plan.steps.length);
}
chk([...plans.values()].filter(Boolean).length === histories.filter((h) => h.expect.plan).length, "I. a plan for every history that has one");
chk(new Set([...plans.values()].filter(Boolean).flatMap((p) => p.steps.map((s) => s.id))).size >= 12, "I. the histories use at least 12 kinds of step", [...new Set([...plans.values()].filter(Boolean).flatMap((p) => p.steps.map((s) => s.id)))].join(","));
{
  const imp = plans.get("improver-mistakes");
  const [d, tst, q] = imp.steps;
  chk(d.label === "Drill y, b, and p" && d.value === "3 minutes" && d.finding === "weak-keys" && d.href === "/practice/?drill=you-keys&keys=ybp&coach=drill-keys" && d.count === 1 && d.measure.id === "keys-acc" && d.measure.keys.join() === "y,b,p", "I. improver: Drill y, b, and p, 3 minutes, keys-acc on y, b, p", JSON.stringify(d));
  chk(tst.label === "Two 60-second tests at 96% or better" && tst.count === 2 && tst.aim && tst.aim.acc === 96 && tst.finding === "mistakes-cost" && tst.measure.id === "acc" && tst.measure.value === 93.8 && tst.href === "/practice/?mode=time&duration=60&coach=test-accuracy", "I. improver: Two 60-second tests at 96% or better, aim 96, measure acc 93.8", JSON.stringify(tst));
  chk(q.label === "One quote" && q.href === "/practice/?mode=quote&coach=quote" && q.count === 1 && q.measure.id === "speed" && q.measure.value === 54, "I. improver: One quote, measure speed 54", JSON.stringify(q));
  const keyStep = results.get("improver-mistakes").findings.find((f) => f.id === "weak-keys");
  chk(d.measure.value === keyStep.measure.value, "I. the keys measure is the finding's own figure", `${d.measure.value} ${keyStep.measure.value}`);
  const l = plans.get("learner-37");
  chk(l.steps[0].href.startsWith("/practice/?review=") && l.steps[1].href.startsWith("/practice/?lesson=") && l.steps[0].label === "Review lesson 20" && l.steps[1].label === "Take lesson 38", "I. learner: review lesson 20, then lesson 38", l.steps.map((s) => s.label).join(" | "));
  const r = plans.get("returning-34");
  chk(r.steps.length === 1 && r.steps[0].label === "One 60-second test" && r.steps[0].count === 1, "I. returning: one 60-second test and nothing else");
  const m = plans.get("mix-ups");
  chk(/^\/practice\/\?practice=confusions&pairs=rt,ei&coach=mix-ups$/.test(m.steps[0].href) && m.steps[0].measure.id === "mixups" && m.steps[0].measure.keys.join() === "rt,ei" && m.steps[0].measure.value > 5, "I. mix-ups: the pairs of the finding, measure mixups", JSON.stringify(m.steps[0]));
  const w = (n) => plans.get(n).steps.map((s) => s.label).join(" | ");
  chk(w("fast-flat") === "Three 30-second sprints | One quote" && plans.get("fast-flat").steps[0].count === 3, "I. fast with a plateau and no cost: Three 30-second sprints", w("fast-flat"));
  chk(w("late-mistakes") === "Two 30-second tests | One quote" && plans.get("late-mistakes").steps[0].measure.id === "late", "I. late mistakes: Two 30-second tests, measure late", w("late-mistakes"));
  chk(w("mode-gap") === "Two 60-second tests | Words with punctuation" && w("fatigue") === "Two 60-second tests | One stamina run", "I. a mode gap gives punctuation; fatigue gives a stamina run");
  chk(w("hesitation") === "Practice letters | Two 60-second tests | One quote" && w("unsteady").startsWith("Practice your slow words | ") && w("kind-swapped").startsWith("Drill your slowest pairs | "), "I. hesitation gives letters, unsteady slow words, swapped letters pairs");
  chk(plans.get("layout-colemak").steps[0].href === "/practice/?mode=letters&coach=letters", "I. a new layout gives letter practice");
}
{
  /* The aim reorders. */
  const ids = (name, aim) => { const p = planOf(name, { aim }); return p ? p.steps.map((s) => s.id).join() : null; };
  chk(ids("improver-mistakes", "accuracy") === "test-accuracy,drill-keys,quote", "I. aim accuracy: the tests come first", ids("improver-mistakes", "accuracy"));
  chk(ids("improver-mistakes", "speed") === "drill-keys,sprints,quote", "I. aim speed: sprints for step 2", ids("improver-mistakes", "speed"));
  chk(ids("improver-mistakes", "steadiness") === "slow-words,drill-keys,test-accuracy", "I. aim steadiness: slow words first", ids("improver-mistakes", "steadiness"));
  chk(ids("improver-mistakes", "keys") === "drill-keys,test-accuracy,quote", "I. aim keys: the key drill first", ids("improver-mistakes", "keys"));
  chk(ids("gap-near", "keys") === "letters,test-60,quote", "I. aim keys with no weak key: letters first", ids("gap-near", "keys"));
  chk(ids("learner-37", "keys") === "review,next-lesson,drill-keys", "I. aim keys with lessons in progress: as a learner", ids("learner-37", "keys"));
  chk(planOf("improver-mistakes", { aim: "speed" }).aim === "speed" && planOf("improver-mistakes", { aim: "nonsense" }).aim === "auto", "I. the plan records its aim; an unknown aim is auto");
  chk(ids("phone", "keys") === "mix-ups,test-accuracy,quote", "I. a phone is never given key drills, whatever the aim", ids("phone", "keys"));
}
{
  /* In another unit the plan is still in wpm; a long typing day gives 15 minutes. */
  const h = histories.find((x) => x.name === "improver-mistakes");
  const c = coach(h.profile, { now: NOW, unit: "cpm" });
  const p = makePlan(c, h.profile, { now: NOW });
  chk(p.steps[2].measure.value === 54 && p.speed === 54 && p.steps[1].measure.value === 93.8, "I. in cpm the plan's speeds are still wpm", `${p.steps[2].measure.value} ${p.speed}`);
  const long = { ...h.profile, sessions: h.profile.sessions.map((s) => ({ ...s, am: s.ms * 4 })) };
  chk(makePlan(coach(long, { now: NOW }), long, { now: NOW }).minutes === 15 && plans.get("improver-mistakes").minutes === 10, "I. a median typing day of 20 minutes or more gives 15 minutes");
}

/* ---- J. Progress ---- */
console.log("J. Progress");
const impPlan = plans.get("improver-mistakes");
const at12 = (day, hour = 12) => Date.UTC(2026, 11, day, hour);
const test60 = (ms, over = {}) => runRecord(ms, over);
const drillRun = (ms, id = "you-keys") => runRecord(ms, { mode: "drill", duration: null, link: { v: 1, drillId: id }, chars: 150 });
const quoteRun = (ms, over = {}) => runRecord(ms, { mode: "quote", duration: null, len: "q:medium", end: 1, ...over });
const prog = (sessions, plan = impPlan, now = NOW) => progress(plan, { sessions }, { now });
{
  const p0 = prog([]);
  chk(p0.today.steps.join() === "0,0,0" && p0.today.done === 0 && p0.today.of === 3 && p0.today.next.id === "drill-keys" && p0.sittings.done === 0 && p0.sittings.of === impPlan.sittings, "J. nothing typed: 0 of 3, the drill is next", JSON.stringify(p0.today));
  const p1 = prog([test60(NOW)]);
  chk(p1.today.steps.join() === "0,1,0" && p1.today.done === 0 && p1.today.next.id === "drill-keys", "J. one test toward count 2 is not done", JSON.stringify(p1.today.steps));
  const p2 = prog([test60(NOW), test60(NOW - 600000)]);
  chk(p2.today.steps.join() === "0,2,0" && p2.today.done === 1, "J. two tests make count 2 done", JSON.stringify(p2.today.steps));
  chk(prog([test60(NOW), test60(NOW - 1000), test60(NOW - 2000)]).today.steps.join() === "0,2,0", "J. a third test does not count past 2");
  chk(prog([test60(NOW, { failed: true }), test60(NOW - 1000, { failed: true })]).today.steps.join() === "0,0,0", "J. a failed run does not count");
  chk(prog([test60(NOW, { suspect: true })]).today.steps.join() === "0,0,0", "J. a flagged run does not count");
  chk(prog([test60(NOW, { duration: 30 })]).today.steps.join() === "0,0,0", "J. a 30-second test is not a 60-second test");
  chk(prog([test60(NOW, { ms: 5000, chars: 20 })]).today.steps.join() === "0,0,0", "J. a run too short to count does not count");
  chk(prog([drillRun(NOW, "you-pairs")]).today.steps.join() === "0,0,0" && prog([drillRun(NOW)]).today.steps.join() === "1,0,0", "J. the pairs drill is not the keys drill");
  chk(prog([quoteRun(NOW)]).today.steps.join() === "0,0,1", "J. a quote run counts for One quote");
  const all = prog([drillRun(NOW), test60(NOW - 1000), test60(NOW - 2000), quoteRun(NOW - 3000)]);
  chk(all.today.done === 3 && all.today.next === null && all.sittings.done === 1, "J. all three done: 3 of 3, nothing next, one sitting", JSON.stringify(all));
  chk(prog([test60(NOW, { layout: "dvorak" })]).today.steps.join() === "0,1,0" && prog([test60(NOW, { layout: "dvorak", mode: "words", duration: null })]).today.steps.join() === "0,0,0", "J. a run on another layout counts when it matches, and only then");
  chk(prog([test60(NOW - DAY)]).today.steps.join() === "0,0,0", "J. yesterday's run is not today's");
}
{
  /* Sittings: at least half the steps, rounded up. */
  const day = (d) => [drillRun(at12(d, 9)), test60(at12(d, 10)), test60(at12(d, 11)), quoteRun(at12(d, 13))];
  const s = [...day(7), test60(at12(8, 10)), test60(at12(8, 11)), ...[test60(at12(9, 10)), test60(at12(9, 11)), quoteRun(at12(9, 12))], ...day(6), ...day(14)];
  const p = prog(s);
  chk(p.sittings.done === 2 && p.sittings.of === impPlan.sittings, "J. three steps: 2 done is a sitting, 1 is not; Sunday before and Monday after are outside the week", JSON.stringify(p.sittings));
  const two = plans.get("gap-near");
  chk(two.steps.length === 2 && progress(two, { sessions: [quoteRun(at12(8))] }, { now: NOW }).sittings.done === 1, "J. two steps: one done is a sitting (half, rounded up)");
  const one = plans.get("returning-34");
  chk(one.steps.length === 1 && progress(one, { sessions: [test60(at12(8))] }, { now: NOW }).sittings.done === 1 && progress(one, { sessions: [] }, { now: NOW }).sittings.done === 0, "J. one step: one run is a sitting");
  const three = { ...impPlan, steps: [...impPlan.steps, { ...impPlan.steps[2], id: "stamina", href: "/practice/?endurance=1&coach=stamina" }] };
  chk(progress(three, { sessions: [quoteRun(at12(8)), test60(at12(8, 13)), test60(at12(8, 14))] }, { now: NOW }).sittings.done === 1 && progress(three, { sessions: [quoteRun(at12(8))] }, { now: NOW }).sittings.done === 0, "J. four steps: 2 done is a sitting, 1 is not");
}
{
  /* A run goes to one step. */
  const dup = { ...impPlan, steps: [{ ...impPlan.steps[1], count: 1 }, { ...impPlan.steps[1], id: "test-60", count: 1 }] };
  const p = progress(dup, { sessions: [test60(NOW)] }, { now: NOW });
  chk(p.today.steps.join() === "1,0", "J. one run counts toward one step, the first with room", JSON.stringify(p.today.steps));
}
{
  /* matches(): what each step counts in the record. */
  const step = (id, href = "") => ({ id, href, count: 1 });
  const m = (id, run, href) => matches(step(id, href), run);
  chk(m("drill-keys", drillRun(NOW)) && !m("drill-keys", drillRun(NOW, "you-pairs")) && m("drill-pairs", drillRun(NOW, "you-pairs")), "J. matches: drills by the drill id in the link");
  chk(m("letters", runRecord(NOW, { mode: "letters", duration: null })) && m("adaptive", runRecord(NOW, { mode: "adaptive", duration: null })) && !m("letters", runRecord(NOW, { mode: "adaptive", duration: null })), "J. matches: letters and adaptive by mode");
  chk(m("test-60", test60(NOW)) && m("test-accuracy", test60(NOW)) && !m("test-60", test60(NOW, { duration: 30 })) && m("test-30", test60(NOW, { duration: 30 })) && m("sprints", test60(NOW, { duration: 30 })), "J. matches: tests by mode and duration");
  const words = (over) => runRecord(NOW, { mode: "words", duration: null, len: "w:25", ...over });
  chk(m("punctuation", words({ extras: "p" })) && m("punctuation", words({ extras: "pn" })) && !m("punctuation", words()) && !m("punctuation", words({ extras: "n" })) && !m("punctuation", words({ extras: "p", noBest: "practice" })), "J. matches: punctuation by the extras the record keeps");
  chk(m("slow-words", words({ noBest: "practice" })) && m("mix-ups", words({ noBest: "practice" })) && m("review", words({ noBest: "practice" })) && !m("slow-words", words()), "J. matches: slow words, mix-ups and review are the one practice word test the record shows");
  /* release 497: a practice run says which practice it was */
  const pk = (k) => words({ noBest: "practice", pk: k });
  chk(m("slow-words", pk("slow")) && m("mix-ups", pk("mixups")) && m("review", pk("review")), "J. matches: a marked practice run counts for its own step");
  chk(!m("slow-words", pk("mixups")) && !m("slow-words", pk("review")) && !m("mix-ups", pk("slow")) && !m("mix-ups", pk("review")) && !m("review", pk("slow")) && !m("review", pk("mixups")), "J. matches: and for neither of the other two");
  chk(!m("slow-words", pk("missed")) && !m("mix-ups", pk("missed")) && !m("review", pk("missed")) && !m("slow-words", pk("other")), "J. matches: Practice my mistakes, or a kind not known, counts for none of the three");
  chk(!m("slow-words", words({ pk: "slow" })) && !m("punctuation", pk("slow")), "J. matches: the mark alone, on a run that is not practice, counts for nothing");
  chk(PRACTICE_KINDS.join() === "missed,slow,mixups,review,line" && !m("slow-words", pk("line")) && !m("mix-ups", pk("line")) && !m("review", pk("line")), "J. the kinds a run may be marked as are the four word practices, and a line of the welcome, which counts for no step");
  chk(m("next-lesson", runRecord(NOW, { mode: "lesson", duration: null, link: { v: 1, lessonId: "412" } }), "/practice/?lesson=412&coach=next-lesson") && !m("next-lesson", runRecord(NOW, { mode: "lesson", duration: null, link: { v: 1, lessonId: "413" } }), "/practice/?lesson=412&coach=next-lesson") && !m("next-lesson", runRecord(NOW, { mode: "lesson", duration: null }), "/practice/?lesson=412&coach=next-lesson"), "J. matches: the lesson by its id");
  chk(m("stamina", runRecord(NOW, { sp: [[50, 96], [50, 96], [49, 96], [48, 96]], duration: 1800, ms: 240000 })) && !m("stamina", test60(NOW)), "J. matches: a stamina run by its splits");
  chk(!m("quote", quoteRun(NOW, { failed: true })) && !m("quote", null) && !m("nonsense", quoteRun(NOW)) && !matches(null, quoteRun(NOW)), "J. matches: a failed run, no run, an unknown step never match");
}
{
  /* The week turns on local Monday, east and west of Greenwich. */
  const loc = (y, mo, d, h = 0, mi = 0, s = 0) => new Date(y, mo, d, h, mi, s).getTime();
  const quoteStep = { id: "quote", count: 1, href: "/practice/?mode=quote&coach=quote" };
  const zones = { "Pacific/Auckland": -780, "America/Los_Angeles": 480, UTC: 0 };
  for (const [tz, offset] of Object.entries(zones)) {
    process.env.TZ = tz;
    chk(new Date(2026, 11, 7).getTimezoneOffset() === offset, `J. ${tz}: the zone is in force`, new Date(2026, 11, 7).getTimezoneOffset());
    chk(weekOf(loc(2026, 11, 6, 23, 59, 59)) === "2026-11-30" && weekOf(loc(2026, 11, 7, 0, 0, 0)) === "2026-12-07" && weekOf(loc(2026, 11, 12, 12)) === "2026-12-07" && weekOf(loc(2026, 11, 13, 23, 59, 59)) === "2026-12-07" && weekOf(loc(2026, 11, 14)) === "2026-12-14", `J. ${tz}: the week runs from local Monday to local Sunday`, [weekOf(loc(2026, 11, 6, 23, 59, 59)), weekOf(loc(2026, 11, 7)), weekOf(loc(2026, 11, 13, 23, 59, 59))].join(" "));
    const plan = { v: 1, week: "2026-11-30", made: loc(2026, 10, 30, 9), aim: "auto", sittings: 3, minutes: 10, steps: [{ ...quoteStep, measure: { id: "speed", value: 54, keys: [] } }] };
    const now = loc(2026, 11, 8, 10);
    const sun = progress(plan, { sessions: [quoteRun(loc(2026, 11, 6, 23, 30))] }, { now }).sittings.done;
    const mon = progress(plan, { sessions: [quoteRun(loc(2026, 11, 7, 0, 30))] }, { now }).sittings.done;
    chk(sun === 1 && mon === 0, `J. ${tz}: Sunday 11:30 pm is last week's sitting, Monday 12:30 am is not`, `${sun} ${mon}`);
    const today = progress({ ...plan, week: "2026-12-07" }, { sessions: [quoteRun(loc(2026, 11, 8, 0, 5)), quoteRun(loc(2026, 11, 7, 23, 55))] }, { now });
    chk(today.today.steps.join() === "1" && today.sittings.done === 2, `J. ${tz}: today is the local day`, JSON.stringify(today));
  }
  process.env.TZ = "UTC";
}

/* ---- K. Outcomes and the second prescription ---- */
console.log("K. Outcomes");
const impHistory = histories.find((h) => h.name === "improver-mistakes");
const impResult = results.get("improver-mistakes");
const keyStep = impPlan.steps[0];
const listOf = (xs) => (xs.length === 2 ? `${xs[0]} and ${xs[1]}` : xs.length > 2 ? `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}` : xs.join());
const accOf = (pk, keys) => mean(keys.map((k) => Math.round((1 - pk[k].errors / pk[k].n) * 100)));
const improvedKeys = JSON.parse(JSON.stringify(impHistory.profile.perKey));
for (const k of keyStep.measure.keys) improvedKeys[k].errors = Math.round(improvedKeys[k].errors * 0.4);
const week = (monday, days) => days.flatMap((d) => { const ms = Date.UTC(2026, 10, monday + d, 12); return [drillRun(ms - 3000), test60(ms - 2000), test60(ms - 1000), quoteRun(ms)]; });
const prev = { ...impPlan, week: "2026-11-30" };
const base = { ...impHistory.profile };
{
  const better = outcome(prev, { ...base, perKey: improvedKeys, sessions: week(30, [0, 1, 2]) }, { now: NOW });
  const mk = better.measures.find((m) => m.id === "keys-acc");
  const afterWant = Math.round(accOf(improvedKeys, keyStep.measure.keys) * 10) / 10;
  chk(better.week === "2026-11-30" && better.aim === "auto" && better.followed === true && better.sittings.done === 3 && better.sittings.of === impPlan.sittings && better.steps.join() === "drill-keys,test-accuracy,quote", "K. a followed week: 3 of 5 sittings, the step ids kept", JSON.stringify(better));
  chk(mk && mk.before === keyStep.measure.value && mk.after === afterWant && mk.better === true && mk.keys.join() === "y,b,p" && mk.finding === "weak-keys", "K. the keys' accuracy rose: before, after recomputed, better", JSON.stringify(mk));
  chk(better.measures.map((m) => m.id).join() === "keys-acc,acc,speed", "K. a measure for each step, once, and speed beside them", better.measures.map((m) => m.id).join());
  const ma = better.measures.find((m) => m.id === "acc"), ms = better.measures.find((m) => m.id === "speed");
  chk(ma.before === 93.8 && ma.after === 93.8 && ma.better === false && ms.before === 54 && ms.after === 54 && ms.better === false, "K. accuracy and speed after are the week's means of the counted runs", JSON.stringify([ma, ms]));
  const w = lastWeekWords(better, "wpm");
  const R0 = (x) => Math.round(x);
  chk(w.title === `${listOf(keyStep.measure.keys)} went from ${R0(mk.before)}% to ${R0(mk.after)}%` && w.sub === "You did 3 of 5 sittings. Speed held at 54 wpm.", "K. last week, followed and better: the keys went from x% to y%", JSON.stringify(w));
  chk(lastWeekWords(better, "cpm").sub === "You did 3 of 5 sittings. Speed held at 270 cpm.", "K. the speed sentence follows the person's unit", lastWeekWords(better, "cpm").sub);
  chk(lastWeek({ coach: { aim: "auto", plan: null, log: [better] } }, { now: NOW }) === better || JSON.stringify(lastWeek({ coach: { aim: "auto", plan: null, log: [better] } }, { now: NOW })) === JSON.stringify(better), "K. lastWeek: the newest outcome when it is the week before");
}
{
  const flatOutcome = outcome(prev, { ...base, sessions: week(30, [0, 1, 2]) }, { now: NOW });
  const mk = flatOutcome.measures.find((m) => m.id === "keys-acc");
  const w = lastWeekWords(flatOutcome, "wpm");
  chk(flatOutcome.followed && mk.after === mk.before && mk.better === false && w.title === `${listOf(keyStep.measure.keys)} stayed at ${Math.round(mk.after)}%` && w.sub === "You did 3 of 5 sittings.", "K. followed, no better: the keys stayed at x%", JSON.stringify([mk, w]));
  const lazy = outcome(prev, { ...base, perKey: improvedKeys, sessions: week(30, [0]) }, { now: NOW });
  const wl = lastWeekWords(lazy, "wpm");
  chk(lazy.followed === false && lazy.sittings.done === 1 && wl.title === "Last week's plan is still good" && wl.sub === "You did 1 of 5 sittings.", "K. not followed: the plan is still good, no blame, even when the keys rose", JSON.stringify(wl));
  const few = outcome(prev, { ...base, sessions: [test60(Date.UTC(2026, 10, 30, 12)), test60(Date.UTC(2026, 10, 30, 13))] }, { now: NOW });
  chk(few.measures.find((m) => m.id === "acc").after === null && few.measures.find((m) => m.id === "speed").after === null && few.measures.every((m) => m.after === null ? m.better === false : true), "K. under 3 runs in the week: after is null and better is false");
  const none = lastWeekWords({ ...flatOutcome, measures: flatOutcome.measures.map((m) => ({ ...m, after: null })) }, "wpm");
  chk(none.title === "Last week's plan is still good", "K. a followed week with nothing to measure says the plan is still good");
}
{
  /* Other measures. */
  const lateStep = { id: "test-30", finding: "late-mistakes", label: "x", value: "", href: "/practice/?mode=time&duration=30&coach=test-30", count: 2, aim: null, alt: false, measure: { id: "late", value: 2.2, keys: [] } };
  const lp = plans.get("late-mistakes");
  const lh = histories.find((h) => h.name === "late-mistakes");
  const o1 = outcome({ ...lp, week: "2026-11-30" }, lh.profile, { now: NOW });
  const late = o1.measures.find((m) => m.id === "late");
  chk(late && late.before === lp.steps[0].measure.value && late.before > 2 && late.after === late.before && late.better === false, "K. the late measure is the late ratio; unchanged is not better", JSON.stringify(late));
  const evened = { ...lh.profile, sessions: lh.profile.sessions.map((s) => ({ ...s, eh: [100, 5, 100, 5] })) };
  const o1b = outcome({ ...lp, week: "2026-11-30" }, evened, { now: NOW }).measures.find((m) => m.id === "late");
  chk(o1b.after === 1 && o1b.better === true && lastWeekWords({ week: "x", aim: "auto", sittings: { done: 3, of: 4 }, followed: true, steps: [], measures: [o1b] }, "wpm").title === `Late mistakes went from ${o1b.before.toFixed(1)} to 1.0 times the early rate`, "K. the late ratio falls to 1.0: better, and the title says it", JSON.stringify(o1b));
  const mp = plans.get("mix-ups"), mh = histories.find((h) => h.name === "mix-ups");
  const mended = { ...mh.profile, typedInstead: { t: { r: 1 }, i: { e: 1 } }, sessions: [] };
  const o2 = outcome({ ...mp, week: "2026-11-30" }, mended, { now: NOW });
  const mix = o2.measures.find((m) => m.id === "mixups");
  chk(mix && mix.before === mp.steps[0].measure.value && mix.after < mix.before - 1 && mix.better === true, "K. mix-ups mended: the faded count falls, better", JSON.stringify(mix));
  const o3 = outcome({ ...mp, week: "2026-11-30" }, { ...mh.profile, sessions: [] }, { now: NOW });
  chk(o3.measures.find((m) => m.id === "mixups").better === false, "K. mix-ups unchanged: not better");
  const wt = lastWeekWords({ week: "x", aim: "auto", sittings: { done: 3, of: 4 }, followed: true, steps: [], measures: [{ id: "mixups", finding: "mix-ups", keys: ["rt"], before: 16, after: 9, better: true }] }, "wpm");
  chk(wt.title === "Your mix-ups went from 16 to 9" && wt.sub === "You did 3 of 4 sittings.", "K. the mix-ups title", JSON.stringify(wt));
  void lateStep;
}
{
  /* The second prescription, over three weeks. */
  const profile0 = { ...base, sessions: [...week(23, [0, 1, 2]), ...week(30, [0, 1, 2])] };
  const c1 = advance(profile0, impResult, { now: NOW - 14 * DAY });
  chk(c1.changed && c1.coach.plan.week === "2026-11-23" && c1.coach.log.length === 0 && c1.coach.plan.steps.map((s) => s.id).join() === "drill-keys,test-accuracy,quote", "K. advance with no plan makes one, the log empty", JSON.stringify(c1.coach.plan.week));
  const prof1 = { ...profile0, coach: c1.coach };
  const c2 = advance(prof1, impResult, { now: NOW - 7 * DAY });
  chk(c2.changed && c2.coach.log.length === 1 && c2.coach.log[0].week === "2026-11-23" && c2.coach.log[0].followed && c2.coach.plan.week === "2026-11-30" && c2.coach.plan.steps[0].id === "drill-keys" && !c2.coach.plan.steps[0].alt, "K. a new week closes the old plan into the log; one week without a gain is not yet two", JSON.stringify(c2.coach.log.map((o) => o.week)));
  const prof2 = { ...profile0, coach: c2.coach };
  const c3 = advance(prof2, impResult, { now: NOW });
  const [a1, a2, a3] = c3.coach.plan.steps;
  chk(c3.changed && c3.coach.log.length === 2 && c3.coach.log[0].week === "2026-11-30" && c3.coach.log[1].week === "2026-11-23" && c3.coach.plan.week === "2026-12-07", "K. after two weeks the log holds both, newest first");
  chk(a1.id === "adaptive" && a1.alt === true && a1.label === "Adaptive practice on y, b, and p" && a1.href === "/practice/?mode=adaptive&coach=adaptive" && a1.measure.id === "keys-acc" && a1.finding === "weak-keys", "K. two followed weeks with no gain: the keys come in adaptive practice", JSON.stringify(a1));
  chk(altWords(a1) === "Two weeks of drills did not move y, b, and p. This week they come in adaptive practice.", "K. altWords for adaptive practice", altWords(a1));
  chk(a2.id === "test-30" && a2.alt === true && a2.count === 2 && a2.aim && a2.aim.acc === 96 && a2.label === "Two 30-second tests at 96% or better" && a2.href === "/practice/?mode=time&duration=30&coach=test-30", "K. the accuracy tests become 30-second tests at the same aim", JSON.stringify(a2));
  chk(altWords(a2) === "Two weeks of 60-second tests did not move your accuracy. This week the tests are 30 seconds." && a3.id === "quote" && a3.alt === false && altWords(a3) === "", "K. altWords for the tests; a step with no alternative says nothing");
  const sprintsLog = [0, 1].map((i) => ({ week: `2026-11-${i ? 23 : 30}`, aim: "auto", sittings: { done: 3, of: 5 }, followed: true, steps: ["sprints", "quote"], measures: [{ id: "speed", finding: "plateau", keys: [], before: 54, after: 54, better: false }] }));
  const fast = histories.find((h) => h.name === "fast-flat");
  const pf = makePlan(results.get("fast-flat"), fast.profile, { now: NOW, log: sprintsLog });
  chk(pf.steps[0].id === "test-60" && pf.steps[0].alt === true && pf.steps[0].count === 2 && altWords(pf.steps[0]) === "Two weeks of sprints did not move your speed. This week you test for 60 seconds.", "K. sprints that did not move speed become 60-second tests", JSON.stringify(pf.steps[0]));
  /* Controls: no alternative when a week was better, not followed, or the keys changed. */
  const prof2b = { ...profile0, perKey: improvedKeys, coach: c2.coach };
  const c3b = advance(prof2b, impResult, { now: NOW });
  chk(c3b.coach.plan.steps[0].id === "drill-keys" && !c3b.coach.plan.steps[0].alt && c3b.coach.log[0].measures.find((m) => m.id === "keys-acc").better, "K. when the newest week gained, the drill stays");
  const lazy0 = { ...base, sessions: [...week(23, [0]), ...week(30, [0, 1, 2])] };
  const d1 = advance(lazy0, impResult, { now: NOW - 14 * DAY });
  const d2 = advance({ ...lazy0, coach: d1.coach }, impResult, { now: NOW - 7 * DAY });
  const d3 = advance({ ...lazy0, coach: d2.coach }, impResult, { now: NOW });
  chk(d3.coach.log[1].followed === false && d3.coach.plan.steps[0].id === "drill-keys", "K. a week not followed is not a failed week: no alternative");
  const otherKeys = makePlan(impResult, base, { now: NOW, log: c3.coach.log.map((o) => ({ ...o, measures: o.measures.map((m) => (m.id === "keys-acc" ? { ...m, keys: ["q"] } : m)) })) });
  chk(otherKeys.steps[0].id === "drill-keys" && !otherKeys.steps[0].alt, "K. other keys than the ones that did not move: the drill stays");
  const longer = makePlan(impResult, base, { now: NOW, log: [c3.coach.log[0], { ...c3.coach.log[1], steps: ["adaptive", "test-30", "quote"] }] });
  chk(longer.steps[0].id === "drill-keys", "K. the drill must have been the step both weeks");
  /* The same week twice. */
  const again = advance({ ...profile0, coach: c3.coach }, impResult, { now: NOW });
  const later = advance({ ...profile0, coach: c3.coach }, impResult, { now: NOW + DAY });
  chk(again.changed === false && JSON.stringify(again.coach) === JSON.stringify(c3.coach) && later.changed === false, "K. advance twice in the same week changes nothing");
  chk(advance({}, results.get("new-3"), { now: NOW }).changed === false && advance({}, results.get("new-3"), { now: NOW }).coach.plan === null, "K. a new typist: no plan, nothing to save");
  chk(JSON.stringify(coachState({})) === JSON.stringify({ aim: "auto", plan: null, log: [] }) && coachState(null).plan === null && coachState({ coach: { aim: "bogus", plan: 5, log: "x" } }).aim === "auto" && coachState({ coach: c3.coach }).log.length === 2, "K. coachState: defaults, never null");
  /* A change of aim, and a new plan. */
  const withPlan = { ...base, sessions: [], coach: { aim: "auto", plan: impPlan, log: [lastWeekOf(c3)] } };
  function lastWeekOf(c) { return c.coach.log[0]; }
  const accRes = coach(base, { now: NOW, aim: "accuracy" });
  const changed = advance(withPlan, accRes, { now: NOW, aim: "accuracy" });
  chk(changed.changed && changed.coach.aim === "accuracy" && changed.coach.plan.aim === "accuracy" && changed.coach.plan.steps[0].id === "test-accuracy" && JSON.stringify(changed.coach.log) === JSON.stringify(withPlan.coach.log) && changed.coach.plan.week === impPlan.week, "K. changing the aim remakes this week's plan and keeps the log", JSON.stringify(changed.coach.plan.steps.map((s) => s.id)));
  const same = advance(withPlan, impResult, { now: NOW, aim: "auto" });
  chk(same.changed === false && JSON.stringify(same.coach) === JSON.stringify(withPlan.coach), "K. the same aim in the same week: unchanged");
  const kept = advance(withPlan, impResult, { now: NOW });
  chk(kept.changed === false && kept.coach.aim === "auto", "K. no aim passed: the stored aim stands");
  const fresh = remake(withPlan, impResult, { now: NOW + DAY });
  chk(fresh.coach.plan.made === NOW + DAY && fresh.coach.plan.week === impPlan.week && JSON.stringify(fresh.coach.log) === JSON.stringify(withPlan.coach.log) && fresh.changed, "K. remake: a fresh plan for this week, the log kept", String(fresh.coach.plan.made));
  const stale = remake({ ...base, sessions: week(23, [0, 1, 2]), coach: c1.coach }, impResult, { now: NOW - 7 * DAY });
  chk(stale.coach.log.length === 1 && stale.coach.log[0].week === "2026-11-23", "K. remake in a later week closes the old plan first");
  const lw = c3.coach;
  chk(lastWeek(lw, { now: NOW }) === lw.log[0] && lastWeek(lw, { now: NOW + 7 * DAY }) === null && lastWeek({ coach: lw }, { now: NOW }) === lw.log[0] && lastWeek({}, { now: NOW }) === null && lastWeek(null, { now: NOW }) === null, "K. lastWeek: the newest outcome only in the week after it");
}
{
  /* The log never exceeds 12. */
  let prof = { ...base, sessions: [] }, ok = true, worst = 0;
  for (let i = 0; i < 16; i++) {
    const c = advance(prof, impResult, { now: NOW + i * 7 * DAY });
    prof = { ...prof, coach: c.coach };
    worst = Math.max(worst, c.coach.log.length);
    if (c.coach.log.length !== Math.min(i, LOG_WEEKS)) ok = false;
  }
  chk(ok && worst === LOG_WEEKS && prof.coach.log[0].week === weekOf(NOW + 14 * 7 * DAY) && prof.coach.log.every((o, i, a) => i === 0 || a[i - 1].week > o.week), "K. the log never exceeds 12, newest first", `${worst} ${prof.coach.log[0].week}`);
}

/* ---- L. The card's plan item ---- */
console.log("L. The plan on the results card");
{
  const planNow = { ...impPlan };
  const tp = (sessions, extra = {}) => ({ ...base, sessions, coach: { aim: "auto", plan: planNow, log: [], ...extra } });
  const run1 = test60(NOW - 1000, { id: "s_t1" });
  chk(planCoaching(run1, {}, { now: NOW }) === null && planCoaching(run1, { coach: { plan: null } }, { now: NOW }) === null && planCoaching(run1, tp([run1], { plan: { ...planNow, week: "2026-11-30" } }), { now: NOW }) === null, "L. no plan, or a plan of another week: no item");
  const odd = test60(NOW - 900, { id: "s_odd", duration: 120, ms: 120000 });
  chk(planCoaching(odd, tp([odd]), { now: NOW }) === null && planCoaching(test60(NOW, { failed: true, id: "s_f" }), tp([]), { now: NOW }) === null && planCoaching(null, tp([]), { now: NOW }) === null, "L. a run that matches no step, a failed run, no run: no item");
  const d0 = drillRun(NOW - 5000, "you-keys"); d0.id = "s_d0";
  const profile = tp([d0, run1]);
  const item = planCoaching(run1, profile, { now: NOW });
  const pr = progress(planNow, profile, { now: NOW });
  chk(item && item.id === "plan" && item.name === "This week's plan" && item.rest === "today" && item.go.label === "Open Coach" && item.go.href === "/coach/", "L. the item: This week's plan, today, Open Coach", JSON.stringify(item));
  const tip = /^This run was step (\d+) of today's (\d+)\. You have done (\d+) of this week's (\d+) sittings\.$/.exec(item.tip);
  chk(tip && Number(tip[1]) === 2 && Number(tip[2]) === pr.today.of && Number(tip[3]) === pr.sittings.done && Number(tip[4]) === pr.sittings.of && item.strong === `${pr.today.done}/${pr.today.of}`, "L. the tip and the figure are progress(): step 2 of today's 3", `${item.tip} ${item.strong} ${JSON.stringify(pr)}`);
  const run2 = test60(NOW - 500, { id: "s_t2" });
  const profile2 = tp([d0, run1, run2]);
  const item2 = planCoaching(run2, profile2, { now: NOW });
  const pr2 = progress(planNow, profile2, { now: NOW });
  const tip2 = /step (\d+) of today's (\d+)\. You have done (\d+) of this week's (\d+)/.exec(item2.tip);
  chk(pr2.today.done === 2 && pr2.sittings.done === 1 && item2.strong === "2/3" && Number(tip2[1]) === 2 && Number(tip2[3]) === 1 && Number(tip2[4]) === impPlan.sittings, "L. the next test: 2/3 today, one sitting", `${item2.strong} ${item2.tip}`);
  const q = quoteRun(NOW, { id: "s_q" });
  const itemQ = planCoaching(q, tp([d0, run1, run2, q]), { now: NOW });
  chk(itemQ.strong === "3/3" && /step 3 of today's 3/.test(itemQ.tip), "L. the quote finishes the day: 3/3", itemQ && itemQ.strong);
  const unsaved = planCoaching(run2, tp([d0, run1]), { now: NOW });
  chk(unsaved && /step 2 of today's 3/.test(unsaved.tip), "L. a run not yet in the profile still finds its step");
  chk(planCoaching(run1, tp([d0, run1]), { now: NOW + 7 * DAY }) === null, "L. next week the plan is not this week's: no item");
}
{
  /* runCoaching: at most 3, the plan item last and never dropped. */
  const run = { id: "s_x", at: new Date(NOW).toISOString(), mode: "time", duration: 60, wpm: 74.19, raw: 78.15, acc: 94.9, cons: 80, chars: 390, errors: 20, ms: 60000, eh: [200, 2, 190, 6] };
  const keys = [{ k: "d", ms: 200, n: 7, missed: 1 }, { k: "a", ms: 150, n: 9, missed: 1 }];
  const withPlan = { sessions: [run], coach: { aim: "auto", plan: impPlan, log: [] } };
  const items = runCoaching(run, withPlan, { now: NOW, runKeys: keys });
  chk(items.length === 3 && items[2].id === "plan" && items.slice(0, 2).map((i) => i.id).join() === "mistakes,key", "L. three findings and a plan: 3 items, the plan last, the third finding gave way", items.map((i) => i.id).join());
  const two = runCoaching({ ...run, eh: [200, 3, 190, 4] }, withPlan, { now: NOW, runKeys: keys });
  chk(two.length === 3 && two.map((i) => i.id).join() === "mistakes,key,plan", "L. two findings and a plan: all three", two.map((i) => i.id).join());
  chk(runCoaching(run, { sessions: [run] }, { now: NOW, runKeys: keys }).map((i) => i.id).join() === "mistakes,key,late" && runCoaching(run, {}, { runKeys: keys }).length === 3, "L. no plan: the findings as before");
  const noMatch = { ...run, duration: 120, id: "s_y" };
  chk(runCoaching(noMatch, { sessions: [noMatch], coach: withPlan.coach }, { now: NOW, runKeys: keys }).every((i) => i.id !== "plan"), "L. a run that matches no step has no plan item");
  const lessonPlan = { ...impPlan, steps: [{ ...impPlan.steps[2], id: "next-lesson", href: "/practice/?lesson=412&coach=next-lesson", count: 1 }] };
  const lesson = { ...run, id: "s_l", mode: "lesson", duration: null, link: { v: 1, lessonId: "412" } };
  const li = runCoaching(lesson, { sessions: [lesson], coach: { aim: "auto", plan: lessonPlan, log: [] } }, { now: NOW, runKeys: keys });
  chk(li.length === 1 && li[0].id === "plan" && runCoaching(lesson, { sessions: [lesson] }, { now: NOW }).length === 0, "L. a lesson's run has no findings, only the plan item when it is the plan's lesson");
  chk(runCoaching({ ...run, failed: true }, withPlan, { now: NOW, runKeys: keys }).length === 0, "L. a failed run has nothing, a plan or not");
  const v = items.filter((i) => i.id === "plan").flatMap((i) => [["name", i.name], ["go", i.go.label], ["label", i.rest]]);
  voice("L. the plan item keeps the voice", v);
  chk(items.every((i) => i.name.length <= 18) && /^\d+\/\d+$/.test(items[2].strong), "L. the name fits 18 characters and the count is written 2/3");
}

/* ---- M. Voice and purity of the plan ---- */
console.log("M. Plan voice and purity");
{
  const items = [];
  for (const p of plans.values()) if (p) for (const s of p.steps) items.push(["label", s.label], ["label", s.value || "x"]);
  const kinds = Object.keys(AIM_LABELS);
  voice("M. every step label and value of every history keeps the voice", items);
  voice("M. every id's label keeps the voice", PRACTICE_IDS.flatMap((id) => { const w = planWords(id, { keys: ["b", "y"], acc: 96, count: 2, num: 12 }); return [["label", w.label], ["label", w.value || "x"]]; }));
  voice("M. the aims and the page's words keep the voice", [...Object.values(AIM_LABELS).map((x) => ["label", x]), ...Object.values(PAGE).map((x) => ["label", x])]);
  chk(JSON.stringify(kinds) === JSON.stringify(AIM_IDS) && Object.values(AIM_LABELS).every((x) => typeof x === "string") && AIM_LABELS.auto === "Let the coach choose" && PAGE.start === "Start today's practice" && PAGE.remake === "New plan", "M. every aim has its label; the page's words are the contract's");
  const outs = [{ id: "keys-acc", keys: ["b", "y"], before: 84, after: 88 }, { id: "acc", keys: [], before: 93.2, after: 95.1 }, { id: "speed", keys: [], before: 54, after: 57 }, { id: "late", keys: [], before: 2.2, after: 1.6 }, { id: "mixups", keys: ["rt"], before: 16, after: 9 }];
  const ws = [];
  for (const unit of UNIT_IDS) for (const m of outs) for (const better of [true, false]) for (const after of [m.after, m.before]) for (const followed of [true, false]) {
    const o = { week: "x", aim: "auto", sittings: { done: followed ? 3 : 1, of: 4 }, followed, steps: [], measures: [{ ...m, after, finding: null, better }, { id: "speed", finding: null, keys: [], before: 54, after: 55, better: false }] };
    const w = lastWeekWords(o, unit);
    ws.push(["title", w.title], ["text", w.sub]);
  }
  voice("M. every title and sub of last week keeps the voice", ws);
  const sub = ws.filter(([k]) => k === "text").map(([, s]) => s);
  chk(sub.every((s) => /^You did \d of \d sittings\.( Speed (held at|rose to) [\d.,]+ (wpm|cpm|wps|cps|wph)\.)?$/.test(s)), "M. last week's sub: the sittings, then speed when it held or rose", sub.find((s) => !/^You did \d of \d sittings\./.test(s)));
  const alts = [{ id: "adaptive", alt: true, measure: { keys: ["b", "y"] } }, { id: "test-30", alt: true, measure: { keys: [] } }, { id: "test-60", alt: true, measure: { keys: [] } }].map((s) => ["text", altWords(s)]);
  voice("M. the alternative's sentences keep the voice", alts);
  chk(alts.every(([, s]) => s.startsWith("Two weeks of ") && s.split(". ").length === 2 && s.endsWith(".")), "M. each alternative's sentence says what did not move and what changes");
  voice("M. the aim line keeps the voice", [["text", aimLine("test-accuracy", { coach: { plan: impPlan } }, { now: NOW })]]);
  chk(aimLine("test-accuracy", { coach: { plan: impPlan } }, { now: NOW }) === "Coach: aim for 96% or better." && aimLine("quote", { coach: { plan: impPlan } }, { now: NOW }) === "" && aimLine("test-accuracy", {}, { now: NOW }) === "" && aimLine("test-accuracy", { coach: { plan: { ...impPlan, week: "2026-11-30" } } }, { now: NOW }) === "", "M. aimLine: the line for a step with an aim, otherwise nothing");
  const dir = join(ROOT, "src/assets/js/engine/coach");
  const src = readFileSync(join(dir, "plan.js"), "utf8");
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  const imports = [...code.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  chk(!imports.some((i) => /\/(pages|sync|net|lb|social)\//.test(i)) && !/\b(document|window|localStorage|sessionStorage|navigator|fetch|indexedDB)\b/.test(code) && !/Date\.now\(\)|new Date\(\)|Math\.random/.test(code), "M. plan.js: no page, sync, net, storage, clock or random", imports.join(","));
  const throws = (f) => { try { f(); return false; } catch (e) { return e instanceof TypeError; } };
  const res0 = results.get("improver-mistakes");
  chk([() => weekOf(), () => makePlan(res0, {}, {}), () => makePlan(res0, {}), () => progress(impPlan, {}, {}), () => outcome(impPlan, {}, {}), () => advance({}, res0, {}), () => remake({}, res0, {}), () => lastWeek({}, {}), () => planCoaching({}, {}, {}), () => aimLine("quote", {}, {}), () => weekOf(NaN), () => weekOf("2026-12-07")].every(throws), "M. `now` is required: a TypeError without it, never a default clock");
  chk(makePlan(res0, impHistory.profile, { now: NOW }) && JSON.stringify(makePlan(res0, impHistory.profile, { now: NOW })) === JSON.stringify(makePlan(res0, impHistory.profile, { now: NOW })), "M. the same answer twice");
  const before = JSON.stringify(impHistory.profile);
  advance(impHistory.profile, res0, { now: NOW }); outcome(impPlan, impHistory.profile, { now: NOW }); progress(impPlan, impHistory.profile, { now: NOW });
  chk(JSON.stringify(impHistory.profile) === before, "M. the profile is never changed");
}


/* ---- N. Ask the coach, in node ---- */
console.log("N. Ask the coach");
{
  const h = histories.find((x) => x.name === "improver-mistakes");
  const res = results.get("improver-mistakes");
  const adv = advance(h.profile, res, { now: NOW });
  const view = { ...h.profile, coach: adv.coach };
  /* The plan's part */
  const part = planPart(view, { now: NOW });
  chk(part && part.steps.length >= 1 && part.steps.length <= 3 && part.steps.every((st) => PRACTICE_IDS.includes(st.id) && Number.isFinite(st.done) && st.of >= 1 && st.done <= st.of) && part.sittings.of >= 3 && part.sittings.done === 0 && part.last === null, "N. the plan's part holds the steps' ids with runs done and asked, the sittings, and no last week yet", JSON.stringify(part));
  chk(JSON.stringify(part.steps.map((st) => st.id)) === JSON.stringify(adv.coach.plan.steps.map((st) => st.id)), "N. the steps are the plan's steps, in its order");
  const sent = askSummary(view, res, { now: NOW });
  const json = JSON.stringify(sent);
  chk(new TextEncoder().encode(json).length <= 2048 && json === JSON.stringify(checkSummary(sent)) && sent.plan && sent.kind.join() === res.summary.kind.join(), "N. the summary sent is under 2 KB, already clean, and carries the plan", new TextEncoder().encode(json).length);
  chk(!("plan" in res.summary) && askSummary(h.profile, res, { now: NOW }).plan === undefined, "N. the engine's own summary has no plan, and a profile with no plan for this week sends none");
  const noPlan = askSummary({ ...h.profile, coach: { aim: "auto", plan: null, log: [] } }, res, { now: NOW });
  chk(noPlan && !("plan" in noPlan), "N. no plan, no plan field");
  /* No word of a plan's labels, and no marked word, in what is sent */
  const mk = histories.find((x) => x.name === "markers");
  const mres = results.get("markers");
  const madv = advance(mk.profile, mres, { now: NOW });
  const msent = JSON.stringify(askSummary({ ...mk.profile, coach: madv.coach }, mres, { now: NOW })).toUpperCase();
  chk(markers.every((m) => !msent.includes(m)), "N. no marked word reaches what is sent, plan included");
  chk(!/[a-z]+ [a-z]+/i.test(JSON.stringify(sent.plan).replace(/"[a-z-]+"/g, "")) && JSON.stringify(sent.plan).indexOf("Drill") < 0, "N. no label of a step is sent, only ids");
  /* Last week */
  const week = (n) => { const d = new Date(NOW - n * 7 * DAY); return weekOf(d.getTime()); };
  const lastLog = { week: week(1), aim: "auto", sittings: { done: 3, of: 4 }, followed: true, measures: [{ id: "keys-acc", finding: "weak-keys", keys: ["b"], before: 84, after: 88, better: true }, { id: "speed", finding: null, keys: [], before: 54, after: 54, better: false }], steps: ["drill-keys"] };
  const withLast = { ...h.profile, coach: { ...adv.coach, log: [lastLog] } };
  const pl = planPart(withLast, { now: NOW });
  chk(pl.last && pl.last.followed === 1 && pl.last.better === 1 && pl.last.measure === "keys-acc" && pl.last.before === 84 && pl.last.after === 88 && pl.last.done === 3 && pl.last.of === 4, "N. last week's result: followed, better, one measure before and after, the sittings", JSON.stringify(pl.last));
  const cpmLast = planPart({ ...h.profile, coach: { ...adv.coach, log: [{ ...lastLog, measures: [{ id: "speed", keys: [], before: 50, after: 54, better: true }] }] } }, { now: NOW, unit: "cpm" });
  chk(cpmLast.last.before === 250 && cpmLast.last.after === 270, "N. a speed measure is sent in the person's unit", JSON.stringify(cpmLast.last));
  const withSent = askSummary(withLast, res, { now: NOW });
  chk(withSent.plan.last && checkSummary(withSent).plan.last.measure === "keys-acc" && new TextEncoder().encode(JSON.stringify(withSent)).length <= 2048, "N. the service's check (the same function) takes the whole, last week included");
  /* A dirty plan field is cleaned the way the service cleans it */
  const dirty = checkSummary({ ...res.summary, plan: { steps: [{ id: "ZEBRAQUARTZ", done: 1, of: 1 }, { id: "quote", done: 0, of: 1, label: "Drill ZEBRAQUARTZ" }], sittings: { done: 1, of: 3 }, note: "ZEBRAQUARTZ" } });
  chk(!JSON.stringify(dirty).includes("ZEBRA") && dirty.plan.steps.length === 1 && dirty.plan.steps[0].id === "quote", "N. a plan field off the list is cleaned: unknown ids, labels and notes never pass");
  chk(!("plan" in checkSummary({ ...res.summary, plan: { steps: [], sittings: { done: 1, of: 3 }, last: { measure: "ZEBRAQUARTZ" } } })), "N. a plan with a field of the wrong kind is dropped whole");

  /* What is sent, in rows */
  for (const x of histories) {
    const r = results.get(x.name);
    const a = advance(x.profile, r, { now: NOW });
    const sm = askSummary({ ...x.profile, coach: a.coach }, r, { now: NOW });
    const rows = sentRows(sm);
    const fields = new Set(rows.map((q) => q.field));
    const holds = Object.entries(sm).filter(([k, v]) => v !== null && !(Array.isArray(v) && !v.length) && !(typeof v === "object" && !Array.isArray(v) && Object.values(v).every((y) => y === null || (Array.isArray(y) && !y.length) || (typeof y === "object" && y !== null && !Object.keys(y).length))) && !(k === "letters" && v.open === 0) && !(k === "long" && v.minutes == null)).map(([k]) => k);
    const missing = holds.filter((k) => !fields.has(k));
    chk(missing.length === 0 && rows.every((q) => q.label && q.value && !/undefined|NaN|\[object/.test(q.value)), `N. ${x.name}: What is sent has a row for every field the summary holds`, missing.join(","));
  }
  {
    const rows = sentRows(withSent);
    const text = rows.map((q) => `${q.label}: ${q.value}`).join("\n");
    chk(rows.some((q) => q.field === "plan" && q.label === "Last week's result") && rows.some((q) => q.label === "Keys you mix up" && q.value === "rt, ei") && /Weakest keys: y at 85%/.test(text), "N. the rows say what each field holds, in words", text.slice(0, 200));
    voice("N. What is sent keeps the voice", rows.flatMap((q) => [["label", q.label]]));
  }

  /* The number check */
  const S = res.summary;
  chk(numbersIn("You type 54.3 wpm, on 1,200 keys, 7 of 10.") .join() === "54.3,1200,7,10", "N. numbersIn reads decimals, thousands and plain numbers");
  chk(checkNumbers(`Your speed is ${S.speed.now} wpm and accuracy ${S.acc.now}%.`, S, "why am I stuck").ok, "N. numbers that are in the summary pass");
  chk(checkNumbers(`Your speed is ${Math.round(S.speed.now)} wpm.`, S, "").ok && checkNumbers(`You type on ${Math.round(S.days.d28)} days.`, S, "").ok, "N. a summary figure rounded to a whole number passes");
  chk(checkNumbers("Do 15 minutes a day, as you said.", S, "is 15 minutes a day enough").ok && !checkNumbers("Do 17 minutes a day.", S, "is 15 minutes a day enough").ok, "N. a number the question gave passes, another does not");
  const bad = checkNumbers(`Your speed is ${S.speed.now} wpm, so type 999 words and 41 keys.`, S, "");
  chk(!bad.ok && bad.bad.join() === "999,41", "N. a number the summary does not hold fails, and is named", JSON.stringify(bad));
  chk(checkNumbers("Try a 60-second test, then a 30 second one.", { ...S, runs: {} }, "").ok && !checkNumbers("Try a 45-second test.", S, "").ok, "N. the length of a test the site offers (30 or 60 seconds) needs no figure");
  chk(checkNumbers("Over the last 28 days, and the last 7 days, and your last 30 runs.", { ...S, days: {}, runs: {} }, "").ok && !checkNumbers("Over the last 45 days and 31 runs.", S, "").ok && !checkNumbers("You typed 28 times.", { ...S, days: {}, runs: {} }, "").ok, "N. the windows the summary is worked out over (7, 14 and 28 days, the last 30 runs) need no figure");
  chk(checkNumbers(`Aim for ${targetFor(S.acc.now)}% for two weeks.`, S, "").ok && !checkNumbers(`Aim for ${targetFor(S.acc.now) + 1}% for two weeks.`, { acc: S.acc }, "").ok && !checkNumbers(`You are at ${targetFor(S.acc.now)} runs.`, { acc: S.acc }, "").ok, "N. the accuracy the Coach would aim at may be said as a percent, and no other target");
  chk(checkNumbers("Slow down and type clean.", S, "").ok && checkNumbers("", S, "").ok, "N. an answer with no number passes");
  chk(!checkNumbers(`Your share of mistakes is ${S.mistakes.shares.next + 40}%.`, S, "").ok, "N. a figure worked out from two others is not in the summary and fails");
  chk(checkNumbers(`${Math.round(S.touch * 100)}% of your runs are on a phone.`, { ...S, touch: 0.4 }, "").ok, "N. a share held as a fraction may be said as a percent");

  /* Practice buttons */
  const links = practiceLinks(["drill-keys", "ZEBRA", "test-accuracy", "drill-keys", "../evil", "mix-ups", "quote", "stamina"], view, { now: NOW, unit: "wpm" });
  chk(links.length === 3 && links.map((l) => l.id).join() === "drill-keys,test-accuracy,mix-ups", "N. the buttons keep the order, drop ids outside PRACTICE_IDS and repeats, and stop at three", links.map((l) => l.id).join());
  const FORMS = [/^\/practice\/\?drill=you-(keys(&keys=[^&\s]{1,60})?|pairs)$/, /^\/practice\/\?practice=confusions&pairs=\p{L}\p{L}(,\p{L}\p{L}){0,2}$/u, /^\/practice\/\?practice=slow$/, /^\/practice\/\?mode=time&duration=(30|60)$/, /^\/practice\/\?mode=words&punctuation=1$/, /^\/practice\/\?lesson=\d+$/, /^\/practice\/\?review=\d+$/, /^\/practice\/\?mode=letters$/, /^\/practice\/\?mode=adaptive$/, /^\/practice\/\?mode=quote$/, /^\/practice\/\?endurance=1$/];
  const every = [];
  for (const x of histories) {
    const r = results.get(x.name);
    for (const l of practiceLinks(PRACTICE_IDS, { ...x.profile, coach: advance(x.profile, r, { now: NOW }).coach }, { now: NOW, unit: "wpm" }).concat(practiceLinks(PRACTICE_IDS.slice(6), x.profile, { now: NOW }), practiceLinks(["next-lesson", "review", "mix-ups"], x.profile, { now: NOW }))) every.push(l);
  }
  const off = every.filter((l) => !FORMS.some((re) => re.test(l.href)) || !l.label || /undefined|NaN/.test(l.label));
  chk(every.length > 20 && off.length === 0, "N. every button's address is one the practice page parses, and every label is made", off.slice(0, 3).map((l) => `${l.id} ${l.href} ${l.label}`).join("; "));
  voice("N. every practice button's label keeps the voice", [...new Set(every.map((l) => l.label))].map((t) => ["label", t]));
  const lrn = histories.find((x) => x.name === "learner-37");
  const ll = practiceLinks(["next-lesson", "review", "letters"], lrn.profile, { now: NOW });
  chk(ll.some((l) => l.id === "next-lesson" && /^\/practice\/\?lesson=\d+$/.test(l.href)), "N. next-lesson names the course's next lesson, from the profile", JSON.stringify(ll));
  const nw = practiceLinks(["next-lesson", "review", "mix-ups"], histories.find((x) => x.name === "new-3").profile, { now: NOW });
  chk(nw.every((l) => l.id === "next-lesson") && nw.length <= 1, "N. a button with nothing to open (no due review, no mix-ups) is dropped", JSON.stringify(nw));
  chk(practiceLinks("drill-keys", view, { now: NOW }).length === 0 && practiceLinks(null, view, { now: NOW }).length === 0, "N. a reply with no list of ids gives no button");

  /* Sources, the strongest finding, the turns */
  chk(localPath("/guide/#stats") === "/guide/#stats" && localPath("/practice/?mode=quote") && !localPath("https://evil.example/x") && !localPath("//evil.example/x") && !localPath("javascript:alert(1)") && !localPath("guide/x") && !localPath("/a b") && !localPath(null), "N. a source is a link only when it is a path on this site");
  const u = unverified(res);
  chk(u && u.title === res.findings[0].title && u.sub === res.findings[0].sub && unverified({ findings: [] }) === null, "N. the device coach's words for an answer that fails the check are its strongest finding's");
  voice("N. the line about an unchecked answer keeps the voice", [["line", UNCHECKED]]);
  const turns = Array.from({ length: 7 }, (_, i) => ({ q: `question ${i}`, a: `answer ${i}`, unchecked: i === 6 }));
  const hist = lastTurns(turns);
  chk(TURNS === 4 && hist.length === 4 && hist[0].q === "question 2" && hist[3].q === "question 5" && hist.every((t) => Object.keys(t).join() === "q,a"), "N. the last four turns that were shown go with a question, as q and a only; an unchecked answer is not sent back", JSON.stringify(hist));
  chk(lastTurns("x").length === 0 && lastTurns([{ q: "a" }, null, 5]).length === 0, "N. turns that are not turns are not sent");
  const back = readTurns(JSON.stringify([{ q: "Q", a: "A", practice: ["quote", "ZEBRA"], sources: [{ url: "/guide/", title: "T", heading: "H" }, { url: "https://evil.example/", title: "x" }], extra: "ZEBRAQUARTZ" }, 5, null]));
  chk(back.length === 1 && back[0].practice.join() === "quote" && back[0].sources.length === 1 && !("extra" in back[0]) && readTurns("not json").length === 0, "N. a turn read back from the tab keeps only its own fields");
  chk(aboutOwnStats("Why am I stuck at 54 wpm?") && aboutOwnStats("how can I fix my mistakes") && aboutOwnStats("is my accuracy good enough") && !aboutOwnStats("How do I turn off the sound?") && !aboutOwnStats("What are the best keys for a gaming keyboard?") && !aboutOwnStats("How does accuracy work?"), "N. the guide's hand-over: a question about your own stats, and not one about how something works");
}

/* ---- P. The answer's shape, in node ---- */
console.log("P. The answer's shape");
{
  /* The page cuts nothing: a line break starts a paragraph, and that is all. */
  for (const text of ["Your accuracy is 93.4% now.", "You are at 97.5%, so a 98% accuracy challenge would also help."]) {
    chk(answerLines(text).length === 1 && answerLines(text)[0] === text, `P. "${text}" is shown whole, in one paragraph`, JSON.stringify(answerLines(text)));
  }
  const ANSWERS = [
    "Your accuracy is 93.4% now.",
    "You are at 97.5%, so a 98% accuracy challenge would also help.",
    "Slow down. Then try again! Is that clear? Yes. It is 54.3 wpm, not 54. Mr. Smith says v1.2 is fine... or e.g. this.",
    "First line.\nSecond line, with 3.14 in it.\n\nThird line after a blank one.",
    "  Padded line.  \n  Another.  ",
    "No end mark",
    "93.4",
    ".5% is not a sentence, and 1,200.5 is one number.",
    "Line one.\r\nLine two.",
    "",
  ];
  const norm = (t) => String(t).split(/\n+/).map((x) => x.trim()).filter(Boolean).join("\n");
  const bad = ANSWERS.filter((t) => answerLines(t).join("\n") !== norm(t) || answerLines(t).join("").replace(/\s+/g, "") !== t.replace(/\s+/g, ""));
  chk(bad.length === 0, "P. for every answer the shown text, joined, is the input with only its line breaks changed", JSON.stringify(bad));
  chk(answerLines(null).length === 0 && answerLines(undefined).length === 0 && answerLines("\n\n").length === 0, "P. nothing, or only line breaks, is no paragraph");
  /* A challenge's own figures (release 496) */
  {
    const LIST = [{ id: "ac-50-97-40", name: "Accuracy, 50 words at 97%, 40 wpm", blurb: "Type 50 words at 97% accuracy or better, at 40 wpm." }, { id: "old", alias: "ac-50-97-40", name: "Old 12" }];
    const steps = [{ text: "This one asks for 97% at 40 wpm over 50 words.", practice: "", challenge: "ac-50-97-40" }];
    const said = "Try a challenge.\n" + steps[0].text;
    chk(!checkNumbers(said, { acc: { now: 93.4 } }, "").ok, "P. a challenge's figures fail the check when nothing vouches for them");
    chk(checkNumbers(said, { acc: { now: 93.4 } }, "", challengeFigures(steps, LIST)).ok, "P. an answer may say the figures of a challenge it offers: its name's and its blurb's");
    chk(!checkNumbers(said + " You will reach 70 wpm.", { acc: { now: 93.4 } }, "", challengeFigures(steps, LIST)).ok, "P. and no other figure with them");
    chk(challengeFigures(steps, []) === "" && challengeFigures(steps, null) === "" && challengeFigures([{ text: "x", practice: "drill-keys", challenge: "" }], LIST) === "" && challengeFigures([{ text: "x", challenge: "old" }], LIST) === "" && challengeFigures([{ text: "x", challenge: "nope" }], LIST) === "", "P. a challenge the site's list does not hold, an old id, or a step with none vouches for nothing");
    chk(!checkNumbers("It asks for 97%.", {}, "", challengeFigures([{ text: "It asks for 97%.", practice: "drill-keys", challenge: "" }], LIST)).ok, "P. a challenge the answer does not offer vouches for nothing");
  }
  chk(numbersIn("Your accuracy is 93.4% now.").join() === "93.4" && checkNumbers("Your accuracy is 93.4% now.", { acc: { now: 93.4 } }, "").ok, "P. 93.4% is one number, 93.4 (not 93 and 4)");
  chk(!checkNumbers("Your accuracy is 93.4% now.", { acc: { now: 94 } }, "").ok && checkNumbers("Your accuracy is 93.4% now.", { acc: { now: 93.4 } }, "").ok && checkNumbers("Your accuracy is 93.4% now.", {}, "is it 93.4% yet").ok, "P. 93.4% passes when the summary or the question holds 93.4, and fails when it holds 94");

  /* Both replies are read. */
  const newer = readReply({ found: true, opening: "  Slow down.\nThen type clean. ", steps: [{ text: " Drill  q. ", practice: "drill-keys", challenge: "" }, { text: "Try one.", practice: "", challenge: "ac-50-98-40" }, { text: "", practice: "quote", challenge: "" }, { text: "Both.", practice: "quote", challenge: "ac-50-98-40" }, { text: "Over three.", practice: "", challenge: "" }, { text: 5 }, null], sources: [], answer: "ignored", practice: ["test-60"] });
  chk(newer && newer.opening === "Slow down.\nThen type clean." && newer.steps.length === 3 && newer.steps[0].text === "Drill q." && newer.steps[1].challenge === "ac-50-98-40" && newer.steps[2].practice === "quote" && newer.steps[2].challenge === "" && newer.practice.length === 0 && newer.text === spoken(newer.opening, newer.steps), "P. a reply with an opening and steps: one line to a step, at most three, no empty step, and practice over a challenge", JSON.stringify(newer));
  chk(readReply({ opening: "Only this.", steps: [] }).steps.length === 0 && readReply({ steps: [{ text: "Only a step.", practice: "", challenge: "" }] }).opening === "", "P. an answer may be an opening alone, or steps alone");
  const olderReply = readReply({ found: true, answer: "First.\nSecond.", practice: ["drill-keys", "ZEBRA", "quote", "drill-keys", "stamina", "mix-ups"], sources: [] });
  chk(olderReply && olderReply.opening === "First.\nSecond." && olderReply.steps.length === 0 && olderReply.practice.join() === "drill-keys,quote,stamina" && olderReply.text === "First.\nSecond.", "P. a reply from a service from before (answer and practice): the answer is the opening, its practice buttons stand under it", JSON.stringify(olderReply));
  chk(readReply(null) === null && readReply({}) === null && readReply({ answer: "  " }) === null && readReply({ opening: " ", steps: [{ text: "", practice: "quote", challenge: "" }] }) === null && readReply("x") === null, "P. a reply with no answer is none");
  chk(cleanSteps("x").length === 0 && cleanSteps([{ text: "A", practice: "../evil", challenge: "../evil" }])[0].practice === "" && cleanSteps([{ text: "A", challenge: "../evil" }])[0].challenge === "" && cleanSteps([{ text: "A", challenge: "mountain-climb" }])[0].challenge === "mountain-climb", "P. a practice id outside the list, and a challenge id of no id's shape, are dropped");
  chk(sameWords("Drill your weakest keys.", "drill your weakest keys") && sameWords("One 60-second test at 96% or better", "one 60 second test at 96 or better!") && !sameWords("Drill your weakest keys", "Drill your weakest keys now") && !sameWords("", "") && !sameWords("...", "!!"), "P. a step and a button are the same when they differ only in case and punctuation");
  const list = [{ id: "ac-50-98-40", name: "Accuracy, 50 words at 98%, 40 wpm", mode: "words", words: 50 }, { id: "sp-60-90", name: "Speed, 1 minute, 90 wpm", mode: "time", durationSec: 60 }, { id: "old-one", alias: "sp-60-90" }];
  const cb = challengeButton("sp-60-90", list);
  chk(cb && cb.label === "Speed, 1 minute, 90 wpm" && cb.href === "/practice/?mode=time&duration=60&challenge=sp-60-90" && challengeButton("ac-50-98-40", list).href === "/practice/?mode=words&words=50&challenge=ac-50-98-40", "P. a challenge's button is its own name and the address the challenges page gives it");
  chk(challengeButton("nope", list) === null && challengeButton("old-one", list) === null && challengeButton("sp-60-90", null) === null && challengeButton(5, list) === null, "P. an id the site's list does not hold gives no button");
  {
    const live = JSON.parse(readFileSync(join(ROOT, "_site/data/challenges.json"), "utf8"));
    const ids = [...new Set(["sp-60-90", "ac-50-98-40", "mk-numbers-50-40", "yk-45", "mountain-climb"])];
    chk(ids.every((id) => { const b = challengeButton(id, live); return b && /^\/practice\/\?mode=\w+(&duration=\d+)?(&words=\d+)?&challenge=[a-z0-9-]+$/.test(b.href) && b.label.length > 3; }), "P. real challenges from the built site's list have buttons that name them and open them");
  }
  const t0 = turnParts({ q: "Q", a: "Old answer.", practice: ["quote", "ZEBRA"] });
  const t1 = turnParts({ q: "Q", a: "Open.\nStep.", opening: "Open.", steps: [{ text: "Step.", practice: "quote", challenge: "" }], practice: [] });
  chk(t0.opening === "Old answer." && t0.steps.length === 0 && t0.practice.join() === "quote" && t1.opening === "Open." && t1.steps.length === 1 && t1.practice.length === 0, "P. a turn kept before steps draws its answer as the opening, with its buttons under it", JSON.stringify([t0, t1]));
  const back2 = readTurns(JSON.stringify([{ q: "Q", a: "Open.\nStep.", opening: "Open.", steps: [{ text: "Step.", practice: "quote", challenge: "ZEBRA" }, { text: "" }], practice: [], sources: [], unchecked: false }, { q: "Old", a: "Old answer.", practice: ["quote"] }]));
  chk(back2[0].opening === "Open." && back2[0].steps.length === 1 && back2[0].steps[0].practice === "quote" && back2[0].steps[0].challenge === "" && !("opening" in back2[1]) && !("steps" in back2[1]), "P. a turn read back keeps its opening and steps, and an old turn gains none");
  const sentBack = lastTurns([{ q: "Q1", a: spoken("Opening one.", [{ text: "Step one.", practice: "", challenge: "" }, { text: "Step two.", practice: "", challenge: "" }]), opening: "Opening one.", steps: [] }]);
  chk(sentBack.length === 1 && sentBack[0].a === "Opening one.\nStep one.\nStep two.", "P. a turn goes back as history with what the coach said: the opening and the steps' texts, one to a line", JSON.stringify(sentBack));

  /* A page from before this release against this release's service: it reads `answer` as a string and `practice` as a list of known ids. */
  {
    const service = { found: true, opening: "Slow down.", steps: [{ text: "Drill q.", practice: "drill-keys", challenge: "" }, { text: "Try one.", practice: "", challenge: "ac-50-98-40" }], sources: [], answer: "Slow down.\nDrill q.\nTry one.", practice: ["drill-keys"] };
    const oldPage = (r) => ({ answer: r && typeof r.answer === "string" ? r.answer.trim() : "", practice: Array.isArray(r.practice) ? r.practice.filter((id) => typeof id === "string" && PRACTICE_IDS.includes(id)).slice(0, 3) : [] });
    const seen = oldPage(service);
    chk(seen.answer === "Slow down.\nDrill q.\nTry one." && seen.practice.join() === "drill-keys" && Array.isArray(service.sources), "P. a page from before this release still reads this release's reply: answer as a string, practice as a list of ids");
    chk(spoken(service.opening, service.steps) === service.answer, "P. the reply's answer is the opening and the steps' texts, one to a line");
  }

  /* The challenges the service may name */
  {
    const want = await buildChallenges();
    const have = readFileSync(join(ROOT, "workers/api/src/coach/challenges.gen.ts"), "utf8");
    chk(want === have, "P. workers/api/src/coach/challenges.gen.ts is current (node scripts/coach-challenges.mjs)");
    const rows = [...have.matchAll(/^  (\{"id":.*\}),$/gm)].map((m) => JSON.parse(m[1]));
    const live = JSON.parse(readFileSync(join(ROOT, "_site/data/challenges.json"), "utf8")).filter((c) => !c.alias);
    chk(rows.length === CHALLENGE_LIMIT && new Set(rows.map((r) => r.id)).size === rows.length, `P. ${rows.length} challenges, each once`);
    chk(rows.every((r) => { const c = live.find((x) => x.id === r.id); return c && c.name === r.name && r.aim && r.aim.split(" ").length <= 10 && c.blurb.startsWith(r.aim.slice(0, 12)) && !/[.,;]$/.test(r.aim); }), "P. each is in the site's list with the same name, and its aim (10 words or fewer) is the front of its own blurb");
    const fam = new Set(rows.map((r) => live.find((x) => x.id === r.id).family));
    chk(["speed", "accuracy", "endurance", "marks", "yours", "texts", "code", "language", "consistency", "nofix"].every((f) => fam.has(f)) && rows.some((r) => /^mk-punctuation/.test(r.id)) && rows.some((r) => /^yk-/.test(r.id)), "P. the choice covers speed, accuracy, stamina, punctuation and a person's own keys", [...fam].join());
    chk(aimOf("Type for 15 seconds at 20 wpm or faster, with 95% accuracy.") === "Type for 15 seconds at 20 wpm or faster" && aimOf("Short one.") === "Short one" && aimOf("The cursor stops at every wrong key until it is right. 50 words.") === "The cursor stops at every wrong key", "P. an aim is the front of the blurb, cut at a phrase and never on a small word");
    const block = rows.map((r) => `${r.id}: ${r.name}. ${r.aim}`).join("\n");
    console.log(`  (the challenges block is ${new TextEncoder().encode(block).length} bytes for ${rows.length} of ${live.length} challenges)`);
  }

  /* The newest run in the summary */
  {
    const withLast = histories.filter((x) => results.get(x.name).summary.last);
    chk(withLast.length >= 10, "P. the summary holds the newest run for every history that has runs", withLast.length);
    const x = histories.find((h) => h.name === "improver-mistakes");
    const sm = results.get(x.name).summary;
    const newest = x.profile.sessions.filter((s) => counted(s) && !s.failed && countsAsRun(s)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
    chk(sm.last && sm.last.wpm === Math.round(newest.wpm * 10) / 10 && sm.last.acc === Math.round(newest.acc * 10) / 10 && sm.last.days === sm.since && Object.keys(sm.last).every((k) => ["wpm", "acc", "secs", "mode", "days"].includes(k)) && (sm.last.mode === undefined || MODE_IDS.includes(sm.last.mode)), "P. last is the newest counted run: speed, accuracy, seconds, kind as an id, days since it", JSON.stringify(sm.last));
    const cpm = summarize(x.profile, { now: NOW, unit: "cpm" });
    chk(cpm.last.wpm === Math.round(newest.wpm * 5 * 10) / 10, "P. last's speed is in the person's unit", JSON.stringify(cpm.last));
    const dirty = checkSummary({ ...sm, last: { wpm: 50, acc: 90, secs: 60, mode: "ZEBRAQUARTZ", days: 1 } });
    chk(!("last" in dirty), "P. a last run with a kind that is not an id is dropped whole");
    const ok = checkSummary({ ...sm, last: { wpm: 50, acc: 90, secs: 60, mode: "time", days: 1, extra: "ZEBRAQUARTZ" } });
    chk(JSON.stringify(ok.last) === JSON.stringify({ wpm: 50, acc: 90, secs: 60, mode: "time", days: 1 }), "P. a last run keeps only its five fields");
    chk(checkSummary({ ...sm, last: "ZEBRAQUARTZ" }).last === undefined && checkSummary({ ...sm, last: null }).last === null, "P. a last run that is not an object is dropped");
    const row = sentRows(sm).find((r) => r.field === "last");
    chk(row && row.label === "Your last run" && /\d+ ?(wpm|cpm|cps)/.test(row.value) && /%/.test(row.value) && /seconds/.test(row.value) && /ago$/.test(row.value) && !/undefined|NaN/.test(row.value), "P. What is sent has a row for the newest run", row && row.value);
    voice("P. the newest run's row keeps the voice", [["label", "Your last run"]]);
    const worst = Math.max(...histories.map((h) => new TextEncoder().encode(JSON.stringify(askSummary({ ...h.profile, coach: advance(h.profile, results.get(h.name), { now: NOW }).coach }, results.get(h.name), { now: NOW }))).length));
    chk(worst <= 2048, `P. the largest summary sent, with the plan and the newest run, is ${worst} bytes, under 2 KB`);
  }
}

/* ---- S. Noticing a mistake late (polish S2) ---- */
console.log("S. Notice late");
{
  const f = results.get("notice-late").findings.find((x) => x.id === "notice-late");
  chk(f && f.title === "You notice mistakes late" && f.sub === "They cost you 2.6 wpm a run, and you take longer to see one than to fix it." && f.go.href === "/practice/?mode=time&duration=60&coach=notice-late" && f.stats.href === "/stats/#error-kinds", "S. fires over 20 runs that kept the cost: the words, the practice and the link", JSON.stringify(f && [f.title, f.sub]));
  chk(f && f.facts.map((x) => x.join(": ")).join("|") === "Noticing, a run: 0.9 s|Fixing, a run: 0.4 s|Cost, a run: 2.6 wpm|Runs counted: 30", "S. its facts: the means of noticing and fixing, the cost, the runs", JSON.stringify(f && f.facts));
  voice("S. the finding keeps the voice", itemsOf(f));
  chk(results.get("notice-late").summary.findings.join() === "notice-late", "S. the summary names it");
  chk(!results.get("notice-few").findings.some((x) => x.id === "notice-late"), "S. nineteen runs that kept the cost: quiet");
  chk(!results.get("notice-fixing").findings.some((x) => x.id === "notice-late"), "S. fixing takes longer than noticing: quiet");
  chk(results.get("improver-mistakes").findings.every((x) => x.id !== "notice-late"), "S. a history of runs from before has none");
}

/* ---- Q. The speed of each quarter of a run (release 498) ---- */
console.log("Q. Speed by quarter");
{
  /* A run of 40 seconds typed at 60, 48, 36 and 24 wpm in its four quarters.
     Speed counts whole words (release 561), so the text is words of four
     letters and a space, and each quarter ends at the end of a word. */
  const target = "aaaa ".repeat(80);
  const log = [];
  const stretch = (keys, dt) => { for (let k = 0; k < keys; k++) log.push([target[log.length], dt]); };
  stretch(50, 200); stretch(40, 250); stretch(30, 333); stretch(20, 500);
  const run = analyseRun(log, target, { ms: 40000 });
  chk(run.ms === 40000 && JSON.stringify(run.quarters) === "[60,48,36,24]", "Q. the quarters of a run are its net speed in each quarter of its time, whole wpm", JSON.stringify(run.quarters));
  const kinds = errorKinds(log, target, { ms: 40000 });
  chk(kinds && JSON.stringify(kinds.q4) === "[60,48,36,24]" && kinds.eh.length === 4, "Q. errorKinds keeps q4 beside eh", JSON.stringify(kinds && kinds.q4));
  /* A wrong key and a backspace take nothing; a backspaced letter takes its credit back. */
  const slipLog = [["a", 1000], ["b", 1000], ["Backspace", 1000], ["a", 1000]];
  const slipRun = analyseRun(slipLog, "aa", { ms: 4000 });
  chk(slipRun.quarters.every((n) => Number.isInteger(n) && n >= 0), "Q. every quarter is a whole number, never negative", JSON.stringify(slipRun.quarters));
  const back = [];
  for (let k = 0; k < 8; k++) back.push(["a", 500]);
  for (let k = 0; k < 8; k++) back.push(["Backspace", 500]);
  chk(analyseRun(back, "a".repeat(20), { ms: 8000 }).quarters.every((n) => n >= 0), "Q. a quarter of backspaces is never below zero");
  /* Left out: under 20 seconds, under 40 keys. */
  const short = []; for (let k = 0; k < 80; k++) short.push(["a", 150]);
  chk(errorKinds(short, target, { ms: 12000 }).q4 === undefined, "Q. a run under 20 seconds has no q4");
  const few = []; for (let k = 0; k < 39; k++) few.push(["a", 700]);
  const enough = []; for (let k = 0; k < 40; k++) enough.push(["a", 700]);
  chk(errorKinds(few, target, { ms: 30000 }).q4 === undefined && Array.isArray(errorKinds(enough, target, { ms: 30000 }).q4), "Q. 39 keys have no q4 and 40 keys have");
  const exact20 = []; for (let k = 0; k < 60; k++) exact20.push(["a", 333]);
  chk(Array.isArray(errorKinds(exact20, target, { ms: 20000 }).q4) && errorKinds(exact20, target, { ms: 19999 }).q4 === undefined, "Q. 20 seconds is the least");
  chk(errorKinds([], target, { ms: 30000 }) === null, "Q. a run with no key has no kinds, so no q4 either");
  /* The reader. */
  chk(runQ4({ q4: [1, 2, 3, 4] }) && runQ4({ q4: [0, 500, 0, 500] }) && !runQ4({}) && !runQ4(null) && !runQ4({ q4: [1, 2, 3] }) && !runQ4({ q4: [1, 2, 3, 501] }) && !runQ4({ q4: [1, 2, 3, 1.5] }) && !runQ4({ q4: [1, 2, 3, -1] }) && !runQ4({ q4: "1234" }) && !runQ4({ q4: [1, 2, 3, null] }), "Q. runQ4 reads four whole numbers from 0 to 500 and takes anything else, or nothing, as not known");

  /* The finding. */
  const fin = (name, id) => results.get(name).findings.find((f) => f.id === id);
  const f = fin("fades", "fades");
  chk(f && f.title === "Your speed fades late in a test" && f.sub === "You start at 60 wpm and end at 52." && f.go.label === "Start a stamina run" && f.go.href === "/practice/?endurance=1" && f.stats.label === "Speed in Stats" && f.stats.href === "/stats/#trend", "Q. fades: the title, the sub with the figures, the practice and the link", JSON.stringify(f && [f.title, f.sub]));
  chk(f && f.facts.map((x) => x.join(": ")).join("|") === "First quarter: 60 wpm|Last quarter: 52 wpm|Runs counted: 30" && f.measure.id === "fade" && f.measure.value === 13.3, "Q. fades: its facts, and the fall as a percent of the first quarter", JSON.stringify(f && [f.facts, f.measure]));
  chk(f && f.strength >= 0.594 && f.strength <= 0.66 && results.get("fades").findings.length === 1, "Q. fades: a strength under late-mistakes' weight, and the only finding", f && f.strength);
  chk(!results.get("fades").findings.some((x) => x.id === "late-mistakes"), "Q. fades alone does not call late mistakes");
  chk(results.get("fades").summary.findings.join() === "fades" && JSON.stringify(results.get("fades").summary.fade) === '{"first":60,"last":52}', "Q. the summary names it and holds the two means", JSON.stringify(results.get("fades").summary.fade));
  /* Both: one finding, the sub says speed and mistakes. */
  const both = results.get("fades-late").findings;
  const m = both.find((x) => x.id === "late-mistakes");
  chk(both.length === 1 && m && !both.some((x) => x.id === "fades"), "Q. a fall in speed and more mistakes late make one finding, not two", both.map((x) => x.id).join());
  chk(m && /^You start at 60 wpm and end at 52, with 1 key in \d+ late, against 1 in \d+ early\.$/.test(m.sub) && m.title === "Your speed and accuracy slip late in a test" && m.facts.length === 4 && m.facts.some((x) => x[0] === "First quarter" && x[1] === "60 wpm") && m.go.href === "/practice/?mode=time&duration=30&coach=late-mistakes", "Q. the one finding names the speed and the mistakes", m && m.sub);
  voice("Q. the one finding keeps the voice", itemsOf(m));
  chk(JSON.stringify(results.get("fades-late").summary.findings) === '["late-mistakes"]' && results.get("fades-late").summary.fade.first === 60, "Q. its summary lists late-mistakes only");
  /* Late mistakes with quarters that hold steady keep their own words and gain the speed as a fact. */
  const steadyLate = coach({ ...histories.find((h) => h.name === "late-mistakes").profile, sessions: histories.find((h) => h.name === "late-mistakes").profile.sessions.map((x) => ({ ...x, q4: [57, 57, 57, 57] })) }, { now: NOW }).findings;
  chk(steadyLate.length === 1 && steadyLate[0].id === "late-mistakes" && steadyLate[0].title === "More mistakes late in a test" && steadyLate[0].facts.length === 4 && steadyLate[0].facts[3][0] === "First to last quarter" && steadyLate[0].facts[3][1] === "57 to 57 wpm", "Q. late-mistakes with steady quarters keeps its words and adds the speed to its facts", JSON.stringify(steadyLate[0] && steadyLate[0].facts));
  chk(results.get("late-mistakes").findings[0].facts.length === 3, "Q. without q4 late-mistakes is as it was");
  /* Floors. */
  chk(results.get("quarters-steady").findings.length === 0 && JSON.stringify(results.get("quarters-steady").summary.fade) === '{"first":57,"last":57}', "Q. steady quarters: no finding");
  chk(results.get("quarters-few").findings.length === 0 && results.get("quarters-few").summary.fade === null, "Q. 7 runs with q4: no finding, no field");
  chk(results.get("quarters-eight").findings.map((x) => x.id).join() === "fades" && results.get("quarters-eight").summary.fade.first === 60, "Q. 8 runs with q4: the finding holds");
  chk(results.get("improver-mistakes").summary.fade === null && results.get("late-mistakes").summary.fade === null, "Q. a run from before has no q4, and a history of them has no field");
  const base = histories.find((h) => h.name === "fades").profile;
  const withRuns = (fn) => coach({ ...base, sessions: base.sessions.map(fn) }, { now: NOW }).findings.map((x) => x.id);
  const edge = (last) => withRuns((x) => ({ ...x, q4: [100, 98, 96, last] }));
  chk(edge(94).includes("fades") && !edge(95).includes("fades") && edge(0).includes("fades"), "Q. the last quarter must be 6% or more under the first", `${edge(94)} | ${edge(95)}`);
  chk(!withRuns((x) => ({ ...x, sp: [[58, 96]] })).includes("fades"), "Q. endurance runs are left out of fades");
  chk(!withRuns((x) => ({ ...x, ms: 29000, duration: 29 })).includes("fades") && withRuns((x) => ({ ...x, ms: 30000, duration: 30 })).includes("fades"), "Q. a run under 30 seconds is left out of fades");
  chk(!withRuns((x) => (x.q4 && x.id.endsWith("_3") ? x : { ...x, q4: [60, 57, 55] })).includes("fades"), "Q. a q4 that is not four numbers is not read");
  chk(!withRuns((x) => ({ ...x, q4: [60, 57, 55, 520] })).includes("fades") && !withRuns((x) => ({ ...x, q4: [60.5, 57, 55, 40] })).includes("fades"), "Q. a q4 over 500 or not whole is not read");
  const older = coach({ ...base, sessions: base.sessions.map((x, i) => (i >= 30 ? { ...x, q4: [60, 60, 60, 60] } : x)) }, { now: NOW });
  chk(older.summary.fade.last === 52 && older.summary.fade.first === 60, "Q. only the newest 30 runs that hold q4 are read", JSON.stringify(older.summary.fade));
  const cpm = coach(base, { now: NOW, unit: "cpm" });
  chk(cpm.findings[0].sub === "You start at 300 cpm and end at 260." && cpm.summary.fade.first === 300, "Q. in cpm the finding and the summary speak cpm", cpm.findings[0].sub);
  for (const unit of UNIT_IDS) voice(`Q. ${unit}: fades keeps the voice`, coach(base, { now: NOW, unit }).findings.flatMap(itemsOf));
  /* The summary. */
  chk(checkSummary({ ...results.get("fades").summary, fade: { first: 60, last: 52, extra: 1 } }).fade.last === 52 && !("extra" in checkSummary({ ...results.get("fades").summary, fade: { first: 60, last: 52, extra: 1 } }).fade) && !("fade" in checkSummary({ fade: { first: "x", last: 1 } })) && !("fade" in checkSummary({ fade: [60, 52] })), "Q. checkSummary keeps the two means and nothing else of fade");
  const rows = sentRows(askSummary(base, results.get("fades"), { now: NOW }));
  const row = rows.find((q) => q.field === "fade");
  chk(row && row.label === "Speed in the first and last quarter of a test" && row.value === "60 and 52 wpm", "Q. What is sent has its row", JSON.stringify(row));
  voice("Q. its row keeps the voice", [["label", row.label]]);
  chk(sentRows({ unit: "cpm", fade: { first: 300, last: 260 } }).find((q) => q.field === "fade").value === "300 and 260 cpm" && !sentRows({ unit: "wpm", fade: null }).some((q) => q.field === "fade"), "Q. the row speaks the unit and is left out with no field");
  chk(checkNumbers("You start at 60 wpm and end at 52.", results.get("fades").summary, "").ok && !checkNumbers("You start at 60 wpm and end at 49.", results.get("fades").summary, "").ok, "Q. a figure from the field passes the number check, another does not");
  const privacy = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
  chk(/the share of each kind of mistake, your speed in the first and the last quarter of a test,/.test(privacy), "Q. the privacy page's summary sentence names it");

  /* The card. */
  const run0 = { id: "s_x", at: new Date(NOW).toISOString(), mode: "time", duration: 60, wpm: 74.19, raw: 74.5, acc: 99, cons: 80, chars: 390, errors: 2, ms: 60000, eh: [200, 1, 190, 1] };
  const item = (r, o = {}) => runCoaching(r, {}, o).find((i) => i.id === "fade");
  const fi = item({ ...run0, q4: [60, 58, 56, 54] });
  chk(fi && fi.name === "Late in the run" && fi.strong === "6 wpm" && fi.rest === "slower" && fi.tip === "You started at 60 wpm and ended at 54." && fi.go.label === "Test for 30 seconds" && /^\/practice\/\?mode=time&duration=30&coach=fade$/.test(fi.go.href), "Q. the card: Late in the run, 6 wpm, slower", JSON.stringify(fi));
  chk(!item({ ...run0, q4: [60, 58, 56, 55] }) && !item({ ...run0 }) && !item({ ...run0, q4: [60, 58, 56] }) && !item({ ...run0, q4: [0, 0, 0, 0] }) && !item({ ...run0, q4: [60, 58, 56, 54.5] }) && !item({ ...run0, q4: [60, 58, 56, 600] }), "Q. under 10% down, no q4, a q4 of the wrong shape or zeros: no item");
  chk(item({ ...run0, q4: [60, 58, 56, 54] }, { unit: "cpm" }).strong === "30 cpm" && item({ ...run0, q4: [60, 58, 56, 54] }, { unit: "cpm" }).tip === "You started at 300 cpm and ended at 270.", "Q. in cpm the item speaks cpm");
  const four = runCoaching({ ...run0, raw: 80, eh: [200, 2, 190, 6], q4: [60, 58, 56, 50] }, {}, { runKeys: [{ k: "d", ms: 200, n: 7, missed: 1 }] });
  chk(four.length === 3 && four.map((i) => i.id).join() === "mistakes,key,late", "Q. with a fourth item ready, still three, in the card's order", four.map((i) => i.id).join());
  const two = runCoaching({ ...run0, raw: 80, q4: [60, 58, 56, 50] }, {}, {});
  chk(two.map((i) => i.id).join() === "mistakes,fade", "Q. the item stands with the others", two.map((i) => i.id).join());
  chk(item({ ...run0, mode: "lesson", q4: [60, 58, 56, 40] }) === undefined && runCoaching({ ...run0, failed: true, q4: [60, 58, 56, 40] }, {}, {}).length === 0, "Q. a lesson's run and a failed run have no item");
  voice("Q. the card's item keeps the voice", [["name", fi.name], ["tip", fi.tip], ["go", fi.go.label], ["label", fi.strong], ["label", fi.rest]]);
  chk(fi.name.length <= 18, "Q. its name is at most 18 characters");
}

/* ---- R. Weak keys and pairs by layout and by input (release 510) ---- */
console.log("R. Keys by layout and input");
{
  const TEXT = "the quick brown fox jumps over the lazy dog and packs my box with five dozen liquor jugs ";
  const pressesOf = (weak, slowPair) => {
    const out = []; let prev = null, k = 0;
    for (const ch of TEXT.repeat(4)) {
      const miss = ch === weak && (k++ % 3 === 0);
      out.push({ prev, ch, ok: !miss, ms: prev && prev + ch === slowPair ? 520 : 200 });
      prev = ch;
    }
    return out;
  };
  const trackOf = (weak, slowPair, runs = 6) => {
    let t = newTrack();
    for (let i = 0; i < runs; i++) {
      const keys = pressesOf(weak, slowPair);
      t = feedRun(t, { keys, seconds: keys.length * 0.2, at: NOW - (runs - i) * 6e5, cons: 80, lang: "en", script: "latn", suspect: false, failed: false, rule: "standard", mods: "" }).track;
    }
    return t;
  };
  const kb = trackOf("q", "ox"), touch = trackOf("p", "th"), thin = trackOf("z", "la", 1);
  const prof = { skill: { tracks: { "qwerty|keyboard": kb, "qwerty|touch": touch, "dvorak|keyboard": thin } }, perKey: { x: { n: 300, errors: 150, sumMs: 60000 } }, perBigram: {} };
  const K = scopedMaps(prof, { layout: "qwerty", touch: false }), T = scopedMaps(prof, { layout: "qwerty", touch: true });
  chk(K && T && K.id === "qwerty|keyboard" && T.id === "qwerty|touch" && K.presses >= SCOPE_MIN, "R. a track with enough presses is read for its layout and input", K && K.presses);
  const top = (m) => weakestKeys(m.perKey, { layout: "qwerty", max: 3 }).map((r) => r.ch);
  chk(top(K)[0] === "q" && !top(K).includes("p") && top(T)[0] === "p" && !top(T).includes("q"), "R. the key missed on the keyboard is weak there, the key missed on the phone is weak there, and neither on the other", JSON.stringify([top(K), top(T)]));
  chk(Math.abs(K.perKey.q.errors / K.perKey.q.n - 18 / 48) < 0.01 && K.perKey.e.errors === 0, "R. presses and misses are the track's own", JSON.stringify(K.perKey.q));
  chk(Math.abs(K.perKey.e.sumMs / K.perKey.e.n - 200) < 5, "R. a key typed at 200 ms reads as 200 ms", K.perKey.e.sumMs / K.perKey.e.n);
  const sp = (m) => slowPairs(m.perBigram).rows[0];
  chk(sp(K).ab === "ox" && sp(T).ab === "th" && Math.abs(sp(K).ms - 520) < 30 && Math.abs(slowPairs(K.perBigram).usual - 200) < 15, "R. the slow pair of each is its own, near the time it was typed at", JSON.stringify([sp(K), sp(T)]));
  chk(scopedMaps(prof, { layout: "dvorak" }) === null && scopedMaps(prof, { layout: "colemak" }) === null && scopedMaps({}, { layout: "qwerty" }) === null && scopedMaps(null, {}) === null, "R. a track still provisional, or no track, gives nothing");
  const fall = keyMaps(prof, { layout: "dvorak" });
  chk(fall.scoped === false && fall.perKey === prof.perKey && keyMaps(prof, { layout: "qwerty" }).scoped === true, "R. without a track that can speak, the profile's own table is read, as before");
  chk(scopeId("qwerty", true) === "qwerty|touch" && scopeId("dvorak", false, "cyrl") === "dvorak|keyboard|cyrl", "R. a scope is the level system's track id");
  chk(scopedMaps({ skill: { tracks: { "qwerty|keyboard": { pace: kb.pace, keys: { a: "x", b: [1, 2], cd: kb.keys.e, e: kb.keys.e }, bg: { th: null, abc: kb.bg.th } } } } }, { layout: "qwerty" }).perKey.e && Object.keys(scopedMaps({ skill: { tracks: { "qwerty|keyboard": { pace: kb.pace, keys: { a: "x", b: [1, 2], cd: kb.keys.e, e: kb.keys.e }, bg: { th: null, abc: kb.bg.th } } } } }, { layout: "qwerty" }).perKey).join() === "e", "R. an entry that is not six numbers, or not one key, is left out");
  /* The Coach reads the track of the newest run's layout and input. */
  const h = histories.find((x) => x.name === "improver-mistakes");
  const withTracks = (tch) => ({ ...h.profile, sessions: h.profile.sessions.map((s) => { const r = { ...s }; if (tch) r.tch = 1; else delete r.tch; return r; }), skill: { tracks: { "qwerty|keyboard": kb, "qwerty|touch": touch } } });
  const onKb = coach(withTracks(false), { now: NOW }), onTouch = coach(withTracks(true), { now: NOW }), plain = coach(h.profile, { now: NOW });
  const ks = (x) => (x.summary.keys || []).map((k) => k.k);
  chk(ks(onKb)[0] === "q" && !ks(onKb).includes("p") && ks(onTouch)[0] === "p" && !ks(onTouch).includes("q"), "R. the Coach names the keyboard's weak key at the keyboard and the phone's on the phone", JSON.stringify([ks(onKb), ks(onTouch)]));
  chk(JSON.stringify(ks(plain)) !== JSON.stringify(ks(onKb)) && ks(plain).length > 0, "R. a profile with no track reads its whole table, as before", JSON.stringify(ks(plain)));
  chk((onKb.summary.pairs || []).some((x) => x.p === "ox") && !(onKb.summary.pairs || []).some((x) => x.p === "th"), "R. and the slow pairs likewise", JSON.stringify(onKb.summary.pairs));
  /* ---- T. Counts are whole, and the most comes first ---- */
  console.log("T. Counts");
  {
    /* A count with a part: "102.2 presses", "3.5 times", "over 12.4 runs",
       or a fact that is a bare number with a part. */
    const parts = (f) => [f.title, f.sub, ...f.facts.map((x) => x.join(": "))].filter((x) => /\d\.\d+ (?:press|time|run|day|week|mistake|word|lesson)/.test(x) || /: \d+\.\d+$/.test(x) || /1 (?:key|press) in \d+\.\d/.test(x));
    const all = histories.flatMap((x) => results.get(x.name).findings.flatMap(parts));
    chk(all.length === 0, "T. no finding of any history says a part of a count", all.join(" | "));
    const fade = (t, by) => { const c = structuredClone(t); for (const m of [c.keys, c.bg]) for (const k of Object.keys(m)) m[k] = m[k].map((v, i) => (i < 5 ? v * by : v)); return c; };
    const faded = { ...withTracks(false), skill: { tracks: { "qwerty|keyboard": fade(trackOf("q", "ox", 20), 0.6387) } } };
    const m = scopedMaps(faded, { layout: "qwerty" });
    const r = coach(faded, { now: NOW });
    const keys = r.findings.find((f) => f.id === "weak-keys"), pairs = r.findings.find((f) => f.id === "weak-pairs");
    chk(!Number.isInteger(m.perKey.q.n) && !!keys && !!pairs, "T. a track that has faded holds counts with a part, and the keys and pairs are still found", `${m.perKey.q.n} ${r.findings.map((f) => f.id)}`);
    chk(keys && keys.facts[0][1].endsWith(` over ${Math.round(m.perKey.q.n)} presses`), "T. a weak key's presses are said whole", keys && JSON.stringify(keys.facts));
    chk(r.findings.flatMap(parts).length === 0, "T. and no finding from the faded track says a part of a count", r.findings.flatMap(parts).join(" | "));
    const e = { n: 41.3, errors: 3.7, sumMs: 8260.4, t: 40.6, tMs: 8120.2 };
    const pr = slowPairs({ th: e, he: e }).rows, tr = pairTriples({ eth: e }, "th"), kn = keyNumbers({ q: { ...e, h0: 1.5 } }, {}).q;
    chk(pr.every((x) => Number.isInteger(x.n) && Number.isInteger(x.timed)) && tr.length === 1 && Number.isInteger(tr[0].n) && [kn.n, kn.errors, kn.timedN, ...kn.hist].every(Number.isInteger), "T. the pairs, triples and keys that Stats lists are whole too", JSON.stringify([pr[0], tr[0], kn]));
    /* As on the owner's page of December 23, 2026: w for e weighs most now, since
       t for y, made more often, was made two weeks ago. */
    const today = dayNumber(NOW);
    const mixed = coach({ ...h.profile, typedInstead: { g: { f: 5 }, y: { t: 7 }, e: { w: 6 } }, typedInsteadDay: { g: { f: today }, y: { t: today - 14 }, e: { w: today - 5 } } }, { now: NOW }).findings.find((f) => f.id === "mix-ups");
    chk(mixed && mixed.title === "You press t for y, w for e, and f for g" && mixed.sub === "You pressed t for y 7 times.", "T. the mix-ups lead with the most, in the title and the sentence", mixed && `${mixed.title} | ${mixed.sub}`);
    chk(mixed && mixed.facts.slice(0, 3).map((x) => x.join(": ")).join("|") === "t for y: 7 times|w for e: 6 times|f for g: 5 times", "T. and in the rows", mixed && JSON.stringify(mixed.facts));
    chk(mixed && mixed.go.href.endsWith("pairs=ew,ty,fg"), "T. the drill still starts with the pair that weighs most now", mixed && mixed.go.href);
  }
}

/* ---- U. The drawings ---- */
console.log("U. The drawings");
{
  const { viewHtml, boardHtml, barsHtml, marksHtml } = await import("../src/assets/js/util/figures.js");
  const KINDS_OF = ["bars", "usual", "pairs", "line", "part", "marks", "big"];
  const bad = [], seen = new Set();
  for (const h of histories) for (const unit of UNIT_IDS) {
    for (const f of coach(h.profile, { now: NOW, unit }).findings) {
      const v = f.view;
      seen.add(f.id);
      if (!v || !KINDS_OF.includes(v.kind) || !Array.isArray(v.more)) { bad.push(`${f.id}: no view`); continue; }
      const html = viewHtml(v, { words: f.sub, tag: "span" });
      if (/undefined|NaN|null|Infinity/.test(html + boardHtml(h.profile.settings.layout, v.board || {}))) bad.push(`${f.id} ${unit}: a hole in the drawing`);
      if (/<(div|p|dl|ul)\b/.test(html)) bad.push(`${f.id}: a block inside the summary`);
      if (!html.includes('class="visually-hidden"') || !html.includes('aria-hidden="true"')) bad.push(`${f.id}: no words for a screen reader`);
      /* Every figure drawn, or shown once open, is one the finding's own words hold. */
      const own = `${f.title} ${f.sub} ${f.facts.flat().join(" ")}`.replace(/,/g, "");
      const texts = [...(v.rows || []).map((r) => r.text), v.usual && v.usual.text, v.from, v.to, v.text, ...v.more.flat()].filter(Boolean).join(" ").replace(/,/g, "");
      const nums = (texts.match(/\d+(?:\.\d+)?/g) || []).filter((n) => !own.includes(n));
      if (nums.length && f.id !== "unsteady") bad.push(`${f.id} ${unit}: ${nums} not in its facts`);
      if ((v.rows || []).some((r) => !(r.v >= 0) || (!r.name && !(r.keys || []).length))) bad.push(`${f.id}: a bar with no name or size`);
    }
  }
  chk(bad.length === 0, "U. every finding of every history, in every unit, has a drawing made of its own figures, with its words", [...new Set(bad)].slice(0, 5).join(" | "));
  chk(FINDING_IDS.every((id) => seen.has(id)), "U. and all the findings were drawn", FINDING_IDS.filter((id) => !seen.has(id)).join());
  const two = barsHtml([{ name: "Before", v: 76, text: "76 wpm" }, { name: "After", v: 57, text: "57 wpm" }], { gap: true });
  chk(/width:100%/.test(two) && /width:75%/.test(two) && /left:75%;width:25%/.test(two), "U. a bar of 57 beside one of 76 is three quarters as long, and the gap is the rest", two);
  chk((marksHtml(3, 5).match(/is-on/g) || []).length === 3 && (marksHtml([true, false], 2).match(/<i /g) || []).length === 2, "U. three of five marks are filled");
  chk(["dvorak", "colemak", "azerty"].every((l) => (boardHtml(l, { marks: [["q", 3]] }).match(/is-3/g) || []).length === 1) && boardHtml("numpad", { marks: [["q", 3]] }) === "" && /<text[^>]*>1</.test(boardHtml("qwerty", { marks: [["1", 2]] })) && !/<text[^>]*>1</.test(boardHtml("qwerty", { marks: [["q", 2]] })), "U. the small keyboard is the person's layout, with the number row only when a key on it is meant");
}

/* ---- H. The browser half ---- */
/* The histories are written up to NOW, and the engine's findings above are
   read at NOW, so every page of this gate opens at NOW and its clock runs
   on from there. On the real date the history grows older each day, and
   what the Coach finds in it changes (few-days, then welcome-back). */
const atNow = (ctx, days = 0) => ctx.addInitScript((off) => {
  const Real = Date, now = () => Real.now() + off;
  window.Date = new Proxy(Real, {
    construct: (t, args) => new t(...(args.length ? args : [now()])),
    apply: () => new Real(now()).toString(),
    get: (t, k) => (k === "now" ? now : t[k]),
  });
}, NOW + days * DAY - Date.now());
console.log("H. Browser");
if (!process.env.BASE_URL) console.log("  browser half: skipped, no BASE_URL");
else {
  const BASE = process.env.BASE_URL.replace(/\/$/, "");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const improver = histories.find((h) => h.name === "improver-mistakes");
  const engineOf = results.get("improver-mistakes");
  const lessonId = JSON.parse(readFileSync(join(ROOT, "_site/data/course-order.json"), "utf8"))[0];
  const SKIPPED_HOSTS = ["cloud.umami.is", "gateway.umami.is", "api-gateway.umami.dev", "fonts.bunny.net"];

  const open = async (size, mobile, init, days = 0) => {
    const ctx = await browser.newContext({ viewport: size, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
    await atNow(ctx, days);
    const page = await ctx.newPage();
    const errs = [], reqs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    /* The build with accounts asks a service this gate does not run: a refused connection is not the page's error. */
    page.on("console", (m) => { if (m.type() === "error" && !/ERR_CONNECTION_REFUSED/.test(m.text())) errs.push(m.text()); });
    page.on("request", (r) => reqs.push(r.url()));
    if (init) await page.addInitScript(init);
    return { ctx, page, errs, reqs };
  };
  const geometry = (page, scope) => page.evaluate((sel) => {
    const root = document.querySelector(sel) || document.body;
    const out = { hs: document.documentElement.scrollWidth > innerWidth + 1, small: [], clipped: [], wrapped: [] };
    for (const el of root.querySelectorAll("a, button, summary")) {
      if (el.closest("[hidden]")) continue;
      const b = el.getBoundingClientRect();
      if (b.width && (b.width < 43.5 || b.height < 43.5)) out.small.push(`${el.textContent.trim().slice(0, 24)} ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    for (const el of root.querySelectorAll("*")) {
      if (el.closest("[hidden]") || el.closest("svg") || el.classList.contains("visually-hidden") || !el.clientWidth) continue;
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline") out.clipped.push(`${el.tagName}.${el.className}`);
    }
    return out;
  }, scope);
  const oneLine = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => {
    const r = document.createRange(); r.selectNodeContents(el);
    return new Set([...r.getClientRects()].filter((b) => b.width > 1).map((b) => Math.round(b.top / 6))).size > 1;
  }).map((el) => el.textContent.trim()), sel);

  /* One run of 25 words, typed at `delay` ms a key; with `slip`, every
     17th key from the fifth is a wrong one. */
  const typeRun = async (page, url, { slip, delay, mobile }) => {
    await page.goto(BASE + url, { waitUntil: "load" });
    await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 20000 });
    const text = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    if (mobile) await page.locator("#tt-text").tap().catch(() => {}); else await page.locator("#tt-text").click().catch(() => {});
    let i = 0;
    for (const ch of text) { i++; await page.keyboard.type(slip && i % 17 === 5 && ch !== " " ? (ch === "x" ? "z" : "x") : ch); await page.waitForTimeout(delay); }
    await page.waitForSelector("#tt-results:not([hidden])", { timeout: 30000 });
    await page.waitForTimeout(1200);
    const sum = page.locator("#tt-results-details > summary");
    if (!(await page.evaluate(() => document.getElementById("tt-results-details").open))) await sum.click();
    await page.waitForTimeout(400);
  };
  const card = (page) => page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const { runCoaching } = await import("/assets/js/engine/coach/run.js");
    const { speedUnit } = await import("/assets/js/util/speed-unit.js");
    const p = m.getActive();
    const secs = [...document.querySelectorAll("#tt-results .results__section")].filter((s) => !s.hidden);
    const sec = document.getElementById("results-sec-coaching");
    const wasOpen = !!(sec && sec.open);
    const items = sec && !sec.hidden ? [...sec.querySelectorAll(".coaching__item")].map((li) => ({ name: li.querySelector(".coaching__name").textContent, fig: li.querySelector(".coaching__fig").textContent.replace(/\s+/g, " ").trim(), tip: li.querySelector(".coaching__fig").getAttribute("data-tip"), label: li.querySelector(".coaching__fig").getAttribute("aria-label"), go: li.querySelector(".coaching__go").getAttribute("href"), goText: li.querySelector(".coaching__go").textContent.trim() })) : [];
    /* Missed, and then Slow: the keys on the two keyboards, each once. */
    const keysNow = () => [...document.querySelectorAll("#results-keys-row .results__weakkey")].map((k) => /'(.)': (?:(\d+) ms, )?(?:missed (\d+) of (\d+)|(\d+) typed)/.exec(k.getAttribute("data-tip") || "")).filter(Boolean)
      .map((x) => ({ k: x[1], ms: Number(x[2] || 0), n: Number(x[4] || x[5] || 0), missed: Number(x[3] || 0) }));
    const first = keysNow(), slow = document.querySelector('[data-keys-view="slow"][aria-pressed="false"]');
    if (slow) { document.getElementById("tt-results-details").open = true; if (sec) sec.open = true; await new Promise((r) => setTimeout(r, 400)); slow.click(); }
    const keys = [...first, ...(slow ? keysNow() : [])].filter((k, i, l) => l.findIndex((q) => q.k === k.k) === i);
    const rec = p.sessions[0];
    const want = runCoaching(rec, p, { unit: speedUnit(p), runKeys: keys }).map((i) => ({ name: i.name, fig: `${i.strong} ${i.rest}`, tip: i.tip, go: i.go.href, goText: i.go.label }));
    return { first: secs[0] && secs[0].dataset.section, open: wasOpen, has: !!(sec && !sec.hidden && items.length), acc: rec.acc, items, want };
  });

  for (const [size, mobile, tag] of [[{ width: 390, height: 844 }, true, "390"], [{ width: 1440, height: 900 }, false, "1440"]]) {
    /* (a) the Coach as a new visitor */
    {
      const { ctx, page, errs, reqs } = await open(size, mobile);
      await page.goto(BASE + "/coach/", { waitUntil: "load" });
      await page.waitForTimeout(600);
      const foreign = reqs.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(BASE).host && !SKIPPED_HOSTS.includes(new URL(u).host));
      const st = await page.evaluate(() => ({ line: document.querySelector(".ap-empty__line").textContent, shown: !document.getElementById("coach-empty").hidden, n: document.querySelectorAll(".coach-finding").length, btns: [...document.querySelectorAll("#coach-empty .btn")].map((b) => b.getAttribute("href")) }));
      chk(st.shown && st.line === "10 more runs, and the coach can start." && st.n === 0 && st.btns.join() === "/", `H. ${tag}: a new visitor sees the empty line, one button and no finding`, JSON.stringify(st));
      chk(foreign.length === 0, `H. ${tag}: the Coach makes no request to another host`, foreign.join(" "));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: the empty page has no sideways scroll, no small control, nothing cut`, JSON.stringify(g));
      chk(errs.length === 0, `H. ${tag}: no error on the empty page`, errs.join(" | "));
      /* The information sheet (release 469): plain words, and true in this build. */
      const sheet = await page.evaluate(() => {
        const d = document.getElementById("coach-about");
        /* "accounts" here is whether Ask the coach is in the build (site.coach.askOn; put away on December 15, 2026). */
        return { accounts: !!document.querySelector('meta[name="gt-coach-ask"]'), parts: d ? [...d.querySelectorAll(".info-sheet__text > p, .info-sheet__text dt, .info-sheet__text dd")].map((x) => x.textContent.replace(/\s+/g, " ").trim()) : null };
      });
      const SHEET = [
        "The coach reads your runs and tells you what stands out, with one way to practice each. It starts once you have 10 runs.",
        "What it uses", "Only the stats in this browser: your speed, your accuracy, and the keys that slow you down or go wrong. Press a finding to see its numbers.",
        "Your week", "On your first visit each week, the coach makes a short plan, and its steps tick themselves as you type.",
        ...(sheet.accounts
          ? ["When you ask a question", "Your question goes out with a summary of your stats, never the words of a run. To turn questions off, go to Settings, then Profile and data, then Privacy, and turn off Ask the coach."]
          : ["What is sent", "Nothing. The coach works in this browser."]),
      ];
      chk(sheet.parts && JSON.stringify(sheet.parts) === JSON.stringify(SHEET), `H. ${tag}: the information sheet is the decided copy for this build (${sheet.accounts ? "with" : "without"} Ask the coach)`, JSON.stringify(sheet.parts));
      voice(`H. ${tag}: the information sheet keeps the voice`, SHEET.map((t) => ["text", t]));
      await ctx.close();
    }
    /* (b) the Coach with the improver's history */
    {
      const { ctx, page, errs } = await open(size, mobile);
      await page.goto(BASE + "/coach/", { waitUntil: "load" });
      await page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.saveProfiles([p]); m.setActiveId(p.id); }, improver.profile);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-finding", { timeout: 10000 });
      const shown = await page.evaluate(() => ({ n: document.querySelectorAll(".coach-finding").length, more: document.querySelector("[data-coach-more]")?.textContent, black: [...document.querySelectorAll("main .btn--primary")].filter((b) => b.checkVisibility()).length, drawn: [...document.querySelectorAll(".coach-finding summary")].every((x) => x.querySelector(".fig")) }));
      chk(shown.n === 3 && shown.more === `Show ${engineOf.findings.length - 3} more` && shown.drawn, `H. ${tag}: three findings, each with its drawing, and a button that counts the rest`, JSON.stringify(shown));
      await page.locator(".coach-finding summary").first().click();
      const f0 = engineOf.findings[0];
      const body = await page.evaluate(() => { const d = document.querySelector(".coach-finding"); return { open: d.open, facts: [...d.querySelectorAll(".coach-facts > div")].map((x) => [x.querySelector("dt").textContent, x.querySelector("dd").textContent]), said: d.querySelector("summary .visually-hidden").textContent, black: [...document.querySelectorAll("main .btn--primary")].filter((b) => b.checkVisibility()).length, go: d.querySelector(".coach-finding__go")?.getAttribute("href"), goText: d.querySelector(".coach-finding__go")?.textContent, stats: d.querySelector(".coach-finding__more")?.getAttribute("href") }; });
      chk(body.open && JSON.stringify(body.facts) === JSON.stringify(f0.view.more) && body.said === f0.sub && body.black === 1 && body.go === f0.go.href && body.goText === f0.go.label && body.stats === (f0.stats && f0.stats.href), `H. ${tag}: a finding opens with the figures its drawing does not hold, keeps its sentence for a screen reader, has the button the engine gives, and the page has one black button`, JSON.stringify(body));
      await page.locator("[data-coach-more]").click();
      const after = await page.evaluate(() => ({ n: document.querySelectorAll(".coach-finding").length, more: !!document.querySelector("[data-coach-more]"), focus: document.activeElement.closest("summary") ? document.activeElement.closest("details").dataset.finding : "" }));
      chk(after.n === engineOf.findings.length && !after.more && after.focus === engineOf.findings[3].id, `H. ${tag}: More findings reveals the rest and moves focus to the first of them`, JSON.stringify(after));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: the findings have no sideways scroll, every control is 44 px, nothing is cut`, JSON.stringify(g));
      chk(errs.length === 0, `H. ${tag}: no error with findings`, errs.join(" | "));
      await ctx.close();
    }
    /* (b2) four runs, and runs enough with nothing that stands out */
    for (const [name, want] of [["new-3", "marks"], ["quarters-steady", "week"]]) {
      const { ctx, page, errs } = await open(size, mobile);
      await page.goto(BASE + "/coach/", { waitUntil: "load" });
      await page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.saveProfiles([p]); m.setActiveId(p.id); }, histories.find((h) => h.name === name).profile);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(want === "week" ? ".coach-nothing" : "#coach-empty .fig-marks", { timeout: 10000 }).catch(() => {});
      const st = await page.evaluate(() => ({ line: document.querySelector(".ap-empty__line").textContent, empty: !document.getElementById("coach-empty").hidden, on: document.querySelectorAll("#coach-empty .fig-marks .is-on").length, of: document.querySelectorAll("#coach-empty .fig-marks i").length, week: !!document.querySelector(".coach-step-row"), nothing: (document.querySelector(".coach-nothing") || {}).textContent || "" }));
      if (want === "marks") chk(st.empty && st.on === 3 && st.of === 10 && st.line === "7 more runs, and the coach can start." && !st.week, `H. ${tag}: three runs show as three of ten marks, and how many are to go`, JSON.stringify(st));
      else chk(!st.empty && st.week && st.nothing === PAGE.nothing, `H. ${tag}: with nothing that stands out the week's plan still shows`, JSON.stringify(st));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length && !errs.length, `H. ${tag}: that page has no sideways scroll, no small control, nothing cut and no error`, JSON.stringify(g) + errs.join());
      await ctx.close();
    }
    /* (c) the results card */
    {
      const { ctx, page, errs } = await open(size, mobile);
      await typeRun(page, "/practice/?mode=words&words=25", { slip: true, delay: 140, mobile });
      const c = await card(page);
      chk(c.has && c.first === "coaching" && c.acc >= 90 && !c.open, `H. ${tag}: a run with mistakes at 90% accuracy or better has What to train, first and closed (the owner, December 12, 2026)`, JSON.stringify({ has: c.has, first: c.first, open: c.open, acc: c.acc }));
      /* Closed, its items are not drawn on screen: open it to measure them. */
      await page.locator("#results-sec-coaching > summary").click();
      await page.waitForTimeout(250);
      chk(c.items.length >= 1 && c.items.length <= 3, `H. ${tag}: one to three items`, c.items.length);
      chk(JSON.stringify(c.items.map((i) => ({ name: i.name, fig: i.fig, tip: i.tip, go: i.go, goText: i.goText }))) === JSON.stringify(c.want), `H. ${tag}: the items are the engine's for the saved run`, JSON.stringify(c.items) + " vs " + JSON.stringify(c.want));
      chk(c.items.every((i) => i.label === `${i.fig}. ${i.tip}`), `H. ${tag}: each figure is spoken with its sentence`);
      const wrapped = await oneLine(page, ".coaching__name, .coaching__fig, .coaching__go");
      chk(wrapped.length === 0, `H. ${tag}: every name, figure and button is on one line`, wrapped.join(" | "));
      const g = await geometry(page, "#results-sec-coaching");
      chk(!g.small.length && !g.clipped.length, `H. ${tag}: What to train's buttons are 44 px and nothing is cut`, JSON.stringify(g));
      /* it opens and closes by hand, and neither is remembered */
      const opened = await page.evaluate(() => document.getElementById("results-sec-coaching").open);
      await page.locator("#results-sec-coaching > summary").click();
      const closed = await page.evaluate(() => document.getElementById("results-sec-coaching").open);
      const stored = await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const rs = (m.getActive().preferences || {}).resultSections; return !!(rs && Object.hasOwn(rs, "coaching")); });
      chk(opened === true && closed === false, `H. ${tag}: What to train opens and closes by hand`);
      chk(stored === false, `H. ${tag}: its open state is not remembered`);
      chk(errs.length === 0, `H. ${tag}: no error on the card`, errs.join(" | "));
      await ctx.close();
    }
    /* (d) The week's plan (release C2): Working on, This week, Last week, the practice page's line, Stats' row */
    {
      const ACCOUNTS = !!process.env.GT_ACCOUNTS;
      /* A run record as the recorder writes it, for the step it must count toward. */
      const RUN_FN = `(step, n, at) => {
        const base = { id: "s_h_" + n, at, mode: "time", duration: 60, wpm: 55, raw: 58, acc: 96, cons: 80, chars: 300, correctChars: 290, errors: 10, ms: 60000, lang: "en-1k", layout: "qwerty", suspect: false, cs: [290, 10, 0, 0], rule: "standard" };
        switch (step.id) {
          case "drill-keys": return { ...base, mode: "drill", duration: null, link: { drillId: "you-keys" } };
          case "drill-pairs": return { ...base, mode: "drill", duration: null, link: { drillId: "you-pairs" } };
          case "test-30": case "sprints": return { ...base, duration: 30, ms: 30000 };
          case "quote": return { ...base, mode: "quote", duration: null };
          case "letters": return { ...base, mode: "letters", duration: null };
          case "adaptive": return { ...base, mode: "adaptive", duration: null };
          case "mix-ups": case "slow-words": case "review": return { ...base, mode: "words", duration: null, noBest: "practice" };
          case "punctuation": return { ...base, mode: "words", duration: null, extras: "p" };
          default: return base;
        }
      }`;
      const LIB = `
        const m = await import("/assets/js/profiles.js");
        const P = await import("/assets/js/engine/coach/plan.js");
        const C = await import("/assets/js/engine/coach/index.js");
        const W = await import("/assets/js/engine/coach/words.js");
        const { speedUnit } = await import("/assets/js/util/speed-unit.js");
        const runFor = ${RUN_FN};
        const view = (aim) => { const p = m.getActive(); const now = Date.now(); const r = C.coach(p, { now, layout: p.settings.layout, unit: speedUnit(p), aim }); return { p, now, r }; };
      `;
      const ev = (page, body, arg) => page.evaluate(`(async (arg) => { ${LIB} ${body} })(${JSON.stringify(arg === undefined ? null : arg)})`);
      const fresh = async (size, mobile) => {
        /* The Monday after the history's last run (NOW is a Friday): a new
           week, with nothing typed yet that a step would count as done. */
        const o = await open(size, mobile, null, 3);
        await o.page.goto(BASE + "/coach/", { waitUntil: "load" });
        await o.page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.saveProfiles([p]); m.setActiveId(p.id); }, improver.profile);
        return o;
      };
      const rowsOf = (page) => page.evaluate(() => ({
        steps: [...document.querySelectorAll(".coach-step-row")].map((a) => ({ label: a.querySelector(".coach-step__label").textContent.trim(), href: a.getAttribute("href"), done: !!a.querySelector(".coach-step[data-done]") })),
        go: (() => { const b = document.querySelector(".coach-week__go"); return b ? { href: b.getAttribute("href"), text: b.textContent.trim() } : null; })(),
        done: (document.querySelector(".coach-week__done") || {}).textContent || "",
        sittings: (document.querySelector("[data-coach-sit] p") || {}).textContent || "",
        track: [document.querySelectorAll("[data-coach-sit] .fig-marks .is-on").length, document.querySelectorAll("[data-coach-sit] .fig-marks i").length].join("/"),
        remake: (document.querySelector("[data-coach-remake]") || {}).textContent || "",
        aim: { label: (document.getElementById("coach-aim-label") || {}).textContent, text: (document.querySelector(".coach-aim .pop__text") || {}).textContent, value: (document.getElementById("coach-aim") || {}).value, options: [...document.querySelectorAll("#coach-aim option")].map((o) => o.textContent) },
        weekHidden: document.querySelector("[data-coach-week]").hidden,
        lastHidden: document.querySelector("[data-coach-last]").hidden,
      }));
      const { ctx, page, errs, reqs } = await fresh(size, mobile);
      const expected = await ev(page, `
        const { p, now, r } = view("auto");
        const plan = P.makePlan(r, p, { now, aim: "auto", log: [] });
        const pr = P.progress(plan, p, { now });
        return { steps: plan.steps.map((s) => ({ label: s.label, href: s.href, count: s.count, value: s.value })), sittings: plan.sittings, aims: W.AIM_LABELS, page: W.PAGE, start: pr.today.next && pr.today.next.href };
      `);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-step-row", { timeout: 10000 });
      let rows = await rowsOf(page);
      const foreign = reqs.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(BASE).host && !SKIPPED_HOSTS.includes(new URL(u).host));
      chk(rows.aim.label === expected.page.workingOn && rows.aim.text === "Let the coach choose" && rows.aim.value === "auto" && JSON.stringify(rows.aim.options) === JSON.stringify(Object.values(expected.aims)) && rows.aim.options.length === 5, `H. ${tag}: Working on shows "Let the coach choose" and has the five aims`, JSON.stringify(rows.aim));
      chk(rows.steps.length >= 1 && rows.steps.length <= 3 && JSON.stringify(rows.steps.map((s) => [s.label, s.href])) === JSON.stringify(expected.steps.map((s) => [s.label, s.href])), `H. ${tag}: This week shows the steps makePlan makes, with their links`, JSON.stringify(rows.steps) + " vs " + JSON.stringify(expected.steps));
      chk(rows.go && rows.go.href === expected.start && rows.go.href === expected.steps[0].href && rows.go.text === expected.page.start && !rows.steps.some((s) => s.done), `H. ${tag}: the filled button is Start today's practice and links to the first step`, JSON.stringify(rows.go));
      chk(rows.sittings === `0 of ${expected.sittings} sittings` && rows.track === `0/${expected.sittings}` && rows.remake === expected.page.remake && rows.lastHidden, `H. ${tag}: the sittings as a track at 0 of ${expected.sittings}, New plan, and no Last week`, JSON.stringify([rows.sittings, rows.remake, rows.lastHidden]));
      chk(!foreign.length || ACCOUNTS, `H. ${tag}: with a plan, the page makes no request to another host (build without accounts)`, foreign.join(" "));
      /* the plan is stored once and holds across a reload */
      const stored1 = await ev(page, `return JSON.stringify(m.getActive().coach.plan);`);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-step-row");
      chk(stored1 === await ev(page, `return JSON.stringify(m.getActive().coach.plan);`) && stored1 !== "null", `H. ${tag}: the plan is made on the first visit and held on the next`);
      /* geometry */
      let g = await geometry(page, "main");
      const small = await page.evaluate(() => [...document.querySelectorAll(".pop, .coach-week .btn")].filter((el) => !el.closest("[hidden]")).map((el) => el.getBoundingClientRect()).filter((b) => b.width < 43.5 || b.height < 43.5).length);
      const wrapped = await oneLine(page, ".coach-week .btn, .coach-step__value, .coach-aim .pop__text, .coach-aim__label, .coach-week .coach__title");
      chk(!g.hs && !g.small.length && !g.clipped.length && !small, `H. ${tag}: the plan has no sideways scroll, every control is 44 px, nothing is cut`, JSON.stringify(g) + small);
      chk(wrapped.length === 0, `H. ${tag}: each button and value is on one line`, wrapped.join(" | "));
      /* choosing Accuracy */
      await page.selectOption("#coach-aim", "accuracy");
      await page.waitForFunction(() => document.querySelector(".coach-aim .pop__text").textContent === "Accuracy");
      const acc = await ev(page, `
        const { p, now } = view("accuracy");
        const c = p.coach;
        const { r } = view("accuracy");
        const want = P.makePlan(r, { ...p, coach: { aim: "accuracy", plan: null, log: [] } }, { now, aim: "accuracy", log: c.log });
        return { aim: c.aim, planAim: c.plan.aim, steps: c.plan.steps.map((s) => [s.label, s.href]), want: want.steps.map((s) => [s.label, s.href]) };
      `);
      rows = await rowsOf(page);
      chk(acc.aim === "accuracy" && acc.planAim === "accuracy" && JSON.stringify(acc.steps) === JSON.stringify(acc.want) && JSON.stringify(rows.steps.map((s) => [s.label, s.href])) === JSON.stringify(acc.want), `H. ${tag}: choosing Accuracy stores the aim and remakes the plan`, JSON.stringify(acc));
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-step-row");
      rows = await rowsOf(page);
      chk(rows.aim.value === "accuracy" && rows.aim.text === "Accuracy" && JSON.stringify(rows.steps.map((s) => [s.label, s.href])) === JSON.stringify(acc.want), `H. ${tag}: the choice survives a reload`, JSON.stringify(rows.aim));
      /* runs that match step 1 tick it and move the button */
      const step1 = await ev(page, `
        const { p, now } = view("accuracy");
        const steps = p.coach.plan.steps;
        const at = new Date(now - 60000).toISOString();
        m.updateActive((x) => { for (let i = 0; i < (steps[0].count || 1); i++) x.sessions.unshift(runFor(steps[0], "a" + i, at)); x.lifetime.sessions = x.sessions.length; return x; });
        const q = view("accuracy"); const pr = P.progress(q.p.coach.plan, q.p, { now: q.now });
        return { next: pr.today.next && pr.today.next.href, sittings: pr.sittings.done + "/" + pr.sittings.of, n: steps.length };
      `);
      await page.waitForFunction(() => document.querySelector(".coach-step-row .coach-step[data-done]"), null, { timeout: 5000 });
      rows = await rowsOf(page);
      chk(rows.steps[0].done && rows.go && rows.go.href === step1.next && (rows.steps.length < 2 || rows.go.href === rows.steps[1].href) && rows.track === step1.sittings, `H. ${tag}: runs that match step 1 tick it and the button moves to the next step`, JSON.stringify([rows.steps.map((s) => s.done), rows.go, rows.sittings, step1]));
      /* the rest of today's steps */
      await ev(page, `
        const { p, now } = view("accuracy");
        const steps = p.coach.plan.steps;
        const at = new Date(now - 30000).toISOString();
        m.updateActive((x) => { steps.slice(1).forEach((s, j) => { for (let i = 0; i < (s.count || 1); i++) x.sessions.unshift(runFor(s, "b" + j + "_" + i, at)); }); x.lifetime.sessions = x.sessions.length; return x; });
      `);
      await page.waitForFunction(() => !document.querySelector(".coach-week__go"), null, { timeout: 5000 });
      rows = await rowsOf(page);
      chk(rows.steps.every((s) => s.done) && !rows.go && rows.done === expected.page.doneToday, `H. ${tag}: with every step done the button gives way to "${expected.page.doneToday}"`, JSON.stringify([rows.steps.map((s) => s.done), rows.go, rows.done]));
      g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: the page with today done has no sideways scroll, no small control, nothing cut`, JSON.stringify(g));
      /* Make a new plan keeps the log */
      await ev(page, `m.updateActive((x) => { x.coach.log = [{ week: "2026-11-30", aim: "auto", sittings: { done: 3, of: 4 }, followed: true, measures: [], steps: ["drill-keys"] }]; return x; });`);
      const before = await ev(page, `return m.getActive().coach.plan.made;`);
      await page.waitForTimeout(30);
      await page.locator("[data-coach-remake]").click();
      await page.waitForTimeout(300);
      const kept = await ev(page, `const c = m.getActive().coach; return { log: c.log.map((e) => e.week), made: c.plan.made, week: c.plan.week };`);
      chk(JSON.stringify(kept.log) === JSON.stringify(["2026-11-30"]) && kept.made > before, `H. ${tag}: Make a new plan makes a fresh plan and keeps the log`, JSON.stringify([kept, before]));
      /* the practice page's line */
      await ev(page, `
        const { now } = view("accuracy");
        m.updateActive((x) => { x.coach.plan = { ...x.coach.plan, week: P.weekOf(now), steps: [...x.coach.plan.steps, { id: "test-accuracy", finding: "mistakes-cost", label: "Two 60-second tests at 96% or better", value: "", href: "/practice/?mode=time&duration=60&coach=test-accuracy", count: 2, aim: { acc: 96 }, alt: false, measure: { id: "acc", value: 93.8, keys: [] } }].filter((s, i, a) => a.findIndex((t) => t.id === s.id) === i) }; return x; });
      `);
      const line = await ev(page, `const { p, now } = view("accuracy"); return P.aimLine("test-accuracy", p, { now });`);
      await page.goto(BASE + "/practice/?mode=time&duration=60&coach=test-accuracy", { waitUntil: "load" });
      await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 20000 });
      const cap = await page.evaluate(() => ({ n: document.querySelectorAll("#tt-caption").length, text: document.getElementById("tt-caption").textContent.trim(), hidden: document.getElementById("tt-caption").hidden }));
      chk(line !== "" && cap.n === 1 && !cap.hidden && cap.text === line, `H. ${tag}: a test begun from a step with an aim shows the aim line, in the one caption`, JSON.stringify([cap, line]));
      await page.goto(BASE + "/practice/?mode=time&duration=60", { waitUntil: "load" });
      await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 20000 });
      const cap2 = await page.evaluate(() => ({ text: document.getElementById("tt-caption").textContent.trim(), hidden: document.getElementById("tt-caption").hidden }));
      chk(!/Coach/.test(cap2.text), `H. ${tag}: the same test without the coach address has no aim line`, JSON.stringify(cap2));
      /* Stats' Work on next */
      await page.goto(BASE + "/stats/", { waitUntil: "load" });
      await page.waitForSelector(".stats-next__row", { state: "visible", timeout: 10000 }).catch(() => {});
      const href = await page.evaluate(() => (document.querySelector(".stats-next__row") || { getAttribute: () => "" }).getAttribute("href"));
      chk(href === "/coach/", `H. ${tag}: Stats' Work on next row opens Coach`, href);
      if (href === "/coach/") {
        await page.locator(".stats-next__row").click();
        await page.waitForURL(/\/coach\/$/, { timeout: 10000 });
        chk(true, `H. ${tag}: and the press arrives at /coach/`);
      }
      chk(errs.length === 0, `H. ${tag}: no error on the plan, the practice page or Stats`, errs.join(" | "));
      await ctx.close();
      /* (e) last week's result, from a plan stored last week and its runs */
      {
      const { ctx, page, errs } = await fresh(size, mobile);
      await ev(page, `
        const { p, now, r } = view("auto");
        const then = now - 7 * 86400000;
        const plan = P.makePlan(r, p, { now: then, aim: "auto", log: [] });
        m.updateActive((x) => {
          plan.steps.forEach((s, j) => { for (let d = 0; d < 3; d++) for (let i = 0; i < (s.count || 1); i++) x.sessions.unshift(runFor(s, "w" + j + "_" + d + "_" + i, new Date(then - d * 86400000 - j * 1000).toISOString())); });
          x.lifetime.sessions = x.sessions.length;
          x.coach = { aim: "auto", plan, log: [] };
          return x;
        });
      `);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-step-row", { timeout: 10000 });
      const lw = await page.evaluate(async () => {
        const m = await import("/assets/js/profiles.js");
        const P = await import("/assets/js/engine/coach/plan.js");
        const W = await import("/assets/js/engine/coach/words.js");
        const { speedUnit } = await import("/assets/js/util/speed-unit.js");
        const p = m.getActive();
        const o = P.lastWeek(p.coach, { now: Date.now() });
        const w = o ? W.lastWeekWords(o, speedUnit(p)) : null;
        const sec = document.querySelector("[data-coach-last]");
        return { have: !!o, want: w, hidden: sec.hidden, title: (sec.querySelector("#coach-last-title") || {}).textContent, row: (sec.querySelector(".coach-move .visually-hidden, .coach-last__title") || { textContent: "" }).textContent.replace(/\.$/, ""), sub: `You did ${(sec.querySelector(".coach-sit p") || {}).textContent}.${sec.querySelector(".coach-last__also") ? ` ${sec.querySelector(".coach-last__also").textContent}` : ""}`, log: p.coach.log.length, week: p.coach.plan.week };
      });
      chk(lw.have && !lw.hidden && lw.title === "Last week" && lw.row === lw.want.title && lw.sub === lw.want.sub && lw.log === 1, `H. ${tag}: with last week's plan and runs, Last week shows the engine's title and line`, JSON.stringify(lw));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: Last week has no sideways scroll, no small control, nothing cut`, JSON.stringify(g));
      chk(errs.length === 0, `H. ${tag}: no error with Last week`, errs.join(" | "));
      await ctx.close();
    }
    }
    if (tag === "390") {
      /* a clean run, the switch off, a lesson */
      /* C4: a typed 30-second test saves the speed of each quarter, four whole numbers; a 10-second one saves none. */
      for (const [seconds, want] of [[30, true], [10, false]]) {
        const { ctx, page, errs } = await open(size, mobile);
        await page.goto(BASE + `/practice/?mode=time&duration=${seconds}`, { waitUntil: "load" });
        await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 20000 });
        const text = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
        await page.locator("#tt-text").tap().catch(() => {});
        let n = 0;
        for (const ch of text) {
          await page.keyboard.type(ch);
          await page.waitForTimeout(110);
          if (++n % 25 === 0 && await page.evaluate(() => !document.getElementById("tt-results").hidden)) break;
        }
        await page.waitForSelector("#tt-results:not([hidden])", { timeout: 40000 });
        await page.waitForTimeout(800);
        const rec = await page.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); const r = getActive().sessions[0]; return r ? { q4: r.q4 === undefined ? null : r.q4, eh: r.eh || null, ms: r.ms } : null; });
        const ok = rec && Array.isArray(rec.q4) && rec.q4.length === 4 && rec.q4.every((x) => Number.isInteger(x) && x >= 0 && x <= 500);
        chk(want ? ok && Array.isArray(rec.eh) : rec && rec.q4 === null && Array.isArray(rec.eh), `H. a typed ${seconds}-second test ${want ? "saves a q4 of four whole numbers beside eh" : "saves no q4"}`, JSON.stringify(rec));
        chk(errs.length === 0, `H. no error after the ${seconds}-second test`, errs.join(" | "));
        await ctx.close();
      }
      /* a clean run, the switch off, a lesson */
      {
        const { ctx, page } = await open(size, mobile);
        await typeRun(page, "/practice/?mode=words&words=25", { slip: false, delay: 40, mobile });
        const c = await card(page);
        chk(!c.has, "H. a run typed without a mistake has nothing in What to train but its slow keys, if any", JSON.stringify({ has: c.has, first: c.first, items: c.items.length }));
        await ctx.close();
      }
      {
        const { ctx, page } = await open(size, mobile);
        await page.goto(BASE + "/privacy/", { waitUntil: "load" });
        await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.coachCard = false; return p; }); });
        await typeRun(page, "/practice/?mode=words&words=25", { slip: true, delay: 140, mobile });
        const c = await card(page);
        chk(!c.has, "H. the advice on the results card, turned off before the two switches were one, is still off", JSON.stringify({ has: c.has, first: c.first }));
        await ctx.close();
      }
      {
        const { ctx, page } = await open(size, mobile);
        await typeRun(page, `/practice/?lesson=${lessonId}`, { slip: true, delay: 140, mobile });
        const c = await card(page);
        chk(!c.has, "H. a lesson's card has no advice", JSON.stringify({ has: c.has, first: c.first }));
        await ctx.close();
      }
    }
  }
  /* release 497: a practice run is saved with its kind */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
    await atNow(ctx);
    const page = await ctx.newPage();
    const typed = async (url) => {
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
      await page.click(".tt-stage").catch(() => {});
      const t = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const c of t) await page.keyboard.type(c, { delay: 60 });
      await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
      return page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const all = (m.getActive().sessions || []).slice().sort((a, b) => (b.ts || b.t || 0) - (a.ts || a.t || 0)); const r = all[0] || {}; return { mode: r.mode, noBest: r.noBest || "", pk: r.pk || "", n: all.length }; });
    };
    const mix = await typed("/practice/?practice=confusions&pairs=rt,ei");
    chk(mix.mode === "words" && mix.noBest === "practice" && mix.pk === "mixups", "J. in the page: a mix-ups run is saved as word practice marked mixups", JSON.stringify(mix));
    const plain = await typed("/practice/?mode=words&words=10");
    chk(plain.mode === "words" && plain.pk === "" && plain.n === 2, "J. in the page: a word test has no mark", JSON.stringify(plain));
    await ctx.close();
  }
  await browser.close();
}


/* ---- O. Ask the coach, in the browser ---- */
console.log("O. Ask the coach, in the browser");
if (!process.env.BASE_URL) console.log("  browser half: skipped, no BASE_URL");
else {
  const BASE = process.env.BASE_URL.replace(/\/$/, "");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const mk = histories.find((x) => x.name === "markers");
  const improver = histories.find((x) => x.name === "improver-mistakes");
  const API = "http://localhost:8788";

  const open = async (size, mobile) => {
    const ctx = await browser.newContext({ viewport: size, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
    await atNow(ctx);
    /* The page's text without the information sheet, which names the coach's questions on purpose. */
    await ctx.addInitScript(() => { window.__noSheet = () => { const c = document.body.cloneNode(true); for (const d of c.querySelectorAll("#coach-about")) d.remove(); return c.textContent; }; });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/ERR_CONNECTION_REFUSED|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    return { ctx, page, errs };
  };
  const seed = async (page, profile) => {
    await page.goto(BASE + "/coach/", { waitUntil: "load" });
    await page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.saveProfiles([p]); m.setActiveId(p.id); }, profile);
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".coach-finding", { timeout: 10000 });
  };
  /* The service, stubbed: `handler(body, n)` gives { status, json } or "abort". */
  const stub = async (page, handler) => {
    const calls = [];
    await page.route("**/coach/ask", async (route) => {
      const req = route.request();
      const cors = { "access-control-allow-origin": req.headers().origin || "*", "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      const body = JSON.parse(req.postData() || "{}");
      calls.push(body);
      const r = handler(body, calls.length);
      if (r === "abort") return route.abort();
      return route.fulfill({ status: r.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(r.json) });
    });
    return calls;
  };
  const geom = (page, sel) => page.evaluate((s) => {
    const out = { hs: document.documentElement.scrollWidth > innerWidth + 1, small: [], clipped: [] };
    for (const root of document.querySelectorAll(s)) {
      for (const el of root.querySelectorAll("a, button, summary, textarea")) {
        if (el.closest("[hidden]")) continue;
        const b = el.getBoundingClientRect();
        if (b.width && (b.width < 43.5 || b.height < 43.5)) out.small.push(`${el.textContent.trim().slice(0, 24)} ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
      for (const el of root.querySelectorAll("*")) {
        if (el.closest("[hidden]") || el.closest("svg") || el.classList.contains("visually-hidden") || !el.clientWidth) continue;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline" && el.tagName !== "TEXTAREA") out.clipped.push(`${el.tagName}.${el.className}`);
      }
    }
    return out;
  }, sel);
  const ask = async (page, q) => { await page.fill("#coach-q", q); await page.click(".coach-ask__form button[type=submit]"); };
  const inPage = (page, fn, arg) => page.evaluate(fn, arg);
  const turnsOf = (page) => page.evaluate(() => [...document.querySelectorAll(".coach-ask__turn")].map((t) => ({
    q: t.querySelector(".coach-ask__q").textContent,
    a: [...t.querySelectorAll(".coach-ask__a")].map((p) => p.textContent),
    opening: [...t.querySelectorAll(".coach-ask__opening")].map((p) => p.textContent),
    steps: [...t.querySelectorAll(".coach-ask__steps > li")].map((li) => ({ text: [...li.querySelectorAll(".coach-ask__a")].map((p) => p.textContent).join(" "), buttons: [...li.querySelectorAll(".coach-ask__do a")].map((a) => [a.textContent, a.getAttribute("href")]) })),
    list: t.querySelector(".coach-ask__steps") ? t.querySelector(".coach-ask__steps").tagName : "",
    loose: [...t.querySelectorAll(":scope > .coach-ask__do a")].map((a) => [a.textContent, a.getAttribute("href")]),
    buttons: [...t.querySelectorAll(".coach-ask__do a")].map((a) => [a.textContent, a.getAttribute("href")]),
    sources: [...t.querySelectorAll(".coach-ask__sources a")].map((a) => a.getAttribute("href")),
    inner: t.querySelector(".coach-ask__a") ? t.querySelector(".coach-ask__a").innerHTML : "",
  })));

  const built = await (async () => { const { ctx, page } = await open({ width: 390, height: 844 }, true); await page.goto(BASE + "/coach/", { waitUntil: "load" }); const v = await page.evaluate(() => ({ api: !!document.querySelector('meta[name="gt-api"]'), ask: !!document.querySelector('meta[name="gt-coach-ask"]') })); await ctx.close(); return v; })();
  /* Ask the coach is in the build with accounts, while it is asked for
     (src/_data/site.js, coach; put away on December 15, 2026). Put away,
     the build with accounts must hold no word of it, as the build
     without accounts never does, and the coach on the device is tested
     in full above. */
  const accounts = built.api && built.ask;
  const without = built.api ? "with Ask the coach put away" : "without accounts";
  console.log(`  build: ${accounts ? "with accounts" : without}`);

  if (!accounts) {
    /* The build without accounts holds no word of it: the page, the scripts and the styles it loads. */
    const { ctx, page, errs } = await open({ width: 390, height: 844 }, true);
    const reqs = [];
    page.on("request", (r) => reqs.push(r.url()));
    await seed(page, mk.profile);
    await page.waitForTimeout(500);
    const html = await (await fetch(BASE + "/coach/")).text();
    /* The information sheet says, in this build, "What is sent. Nothing."; the rest of the page holds no word of it. */
    const sheetOff = html.match(/<dialog[^>]*id="?coach-about"?[\s\S]*?<\/dialog>/);
    chk(sheetOff && /<dt>What is sent(<\/dt>)?<dd>Nothing\. The coach works in this browser\./.test(sheetOff[0]) && !/Ask the coach|When you ask a question|beside the field/.test(sheetOff[0]), `O. ${without}: the information sheet says what is sent: nothing, and holds no word of asking`);
    chk(!/Ask the coach|coach-ask|coach-sent|What is sent|\/coach\/ask/i.test(html.replace(/<dialog[^>]*id="?coach-about"?[\s\S]*?<\/dialog>/, "")), `O. ${without}: the page's HTML, apart from that sheet, holds no word of Ask the coach`);
    /* What the page really loaded: every script and style it asked for. */
    const seen = new Set(reqs.filter((u) => u.startsWith(BASE) && /\.(js|css)(\?|$)/.test(u)).map((u) => new URL(u).pathname));
    const hits = [];
    for (const path of seen) {
      const r = await fetch(BASE + path);
      if (!r.ok) continue;
      const t = await r.text();
      if (/Ask the coach|coach-ask|coach-sent|\/coach\/ask|askCoachAgreed/i.test(t)) hits.push(path);
    }
    chk(seen.size > 5 && hits.length === 0, `O. ${without}: none of the ${seen.size} scripts and styles the page loaded holds a word of it`, hits.join(", "));
    const live = await page.evaluate(() => ({ ask: !!document.getElementById("ask"), dlg: !!document.getElementById("coach-sent"), text: /Ask the coach|What is sent/.test(window.__noSheet()) }));
    chk(!live.ask && !live.dlg && !live.text, `O. ${without}: with findings shown, the page has no field, no window and no word of them`, JSON.stringify(live));
    chk(!reqs.some((u) => /\/coach\/ask/.test(u)) && errs.length === 0, `O. ${without}: no request to the route, no error`, errs.join(" | "));
    await ctx.close();
    for (const url of ["/settings/profile-and-data/", "/privacy/"]) {
      const { ctx: c2, page: p2 } = await open({ width: 390, height: 844 }, true);
      await p2.goto(BASE + url, { waitUntil: "load" });
      const out = await p2.evaluate(() => ({ sw: !!document.getElementById("pref-askCoach"), text: /Ask the coach/.test(document.body.textContent), part: !!document.getElementById("ask-the-coach") }));
      chk(!out.sw && !out.text && !out.part, `O. ${without}: ${url} has no switch, no part and no word of Ask the coach`, JSON.stringify(out));
      if (url === "/privacy/") chk(await p2.evaluate(() => /Its findings and its plan are worked out here and sent nowhere\./.test(document.body.textContent) && !/only a question you ask the coach/.test(document.body.textContent)), `O. ${without}: the privacy page says the Coach's findings and plan are sent nowhere`);
      await c2.close();
    }
  } else {
    for (const [size, mobile, tag] of [[{ width: 390, height: 844 }, true, "390"], [{ width: 1440, height: 900 }, false, "1440"]]) {
      const pr = mk.profile;
      /* (a) a new visitor: no field */
      {
        const { ctx, page, errs } = await open(size, mobile);
        const calls = await stub(page, () => ({ json: {} }));
        await page.goto(BASE + "/coach/", { waitUntil: "load" });
        await page.waitForTimeout(500);
        const out = await page.evaluate(() => ({ ask: !!document.getElementById("ask"), text: /Ask the coach|What is sent/.test(window.__noSheet()) }));
        chk(!out.ask && !out.text && calls.length === 0 && errs.length === 0, `O. ${tag}: a new visitor, with no findings, has no field and no word of it`, JSON.stringify(out) + errs.join("|"));
        await ctx.close();
      }
      /* (b) the window, "Not now", the first send, the answer */
      const { ctx, page, errs } = await open(size, mobile);
      const SOURCES = [{ url: "/guide/#stats", title: "Guide", heading: "Stats" }, { url: "https://evil.example/x", title: "Evil", heading: "" }, { url: "//evil.example/y", title: "Evil", heading: "" }, { url: "javascript:alert(1)", title: "Evil", heading: "" }];
      let mode = "good";
      let aloneText = "";
      const calls = await stub(page, (body, n) => {
        const S = body.summary;
        if (mode === "good") return { json: { found: true, opening: `Your speed is ${S.speed.now} ${S.unit} and you typed on ${S.days.d28} of the last 28 days. <b>Slow</b> down.`, steps: [
          { text: aloneText, practice: "drill-keys", challenge: "" },
          { text: `Aim for ${S.acc.now}% first. <img src=x onerror=alertme>`, practice: "test-accuracy", challenge: "ac-50-98-40" },
          { text: "Then try one that rewards clean typing.", practice: "", challenge: "sp-60-90" },
          { text: "A fourth step is never shown.", practice: "quote", challenge: "" },
        ], sources: SOURCES, answer: "ignored by this page", practice: ["quote"] } };
        if (mode === "bad-number") return { json: { found: true, opening: `Your speed rose to 999 ${S.unit} this week.`, steps: [], sources: [] } };
        if (mode === "challenge-figure") return { json: { found: true, opening: "One challenge fits.", steps: [{ text: "It asks for 98% over 50 words at 40 wpm.", practice: "", challenge: "ac-50-98-40" }], sources: [] } };
        if (mode === "other-figure") return { json: { found: true, opening: "One challenge fits.", steps: [{ text: "It asks for 98% over 50 words, and you will reach 4321 wpm.", practice: "", challenge: "ac-50-98-40" }], sources: [] } };
        if (mode === "bad-step-number") return { json: { found: true, opening: "Keep going.", steps: [{ text: "Type 777 words today.", practice: "quote", challenge: "" }], sources: [] } };
        return { json: { found: true, opening: "Type a little each day.", steps: [], sources: [] } };
      });
      await seed(page, pr);
      const first = await page.evaluate(() => { const s = document.getElementById("ask"); const i = s && s.querySelector(".coach-ask__note .info-btn"); return { has: !!s, title: s && s.querySelector("h2").textContent, label: !!document.querySelector("label[for=coach-q]"), btn: s && s.querySelector("button[type=submit]").textContent, note: s && s.querySelector(".coach-ask__noteText").textContent, i: i ? { label: i.getAttribute("aria-label"), opens: i.dataset.opens, href: i.getAttribute("href"), tip: i.dataset.tip, sameAsPage: i.getAttribute("href") === document.querySelector('.info-btn[data-opens="coach-about"]').getAttribute("href") } : null, oldLink: !!(s && (s.querySelector(".coach-ask__sent") || /A summary of your stats goes with your question/.test(s.textContent))), last: s && s === document.querySelector("[data-coach-findings]").lastElementChild, placeholder: s && document.getElementById("coach-q").placeholder, dlg: document.getElementById("coach-sent") && document.getElementById("coach-sent").open, turns: document.querySelectorAll(".coach-ask__turn").length }; });
      chk(first.has && first.title === "Ask the coach" && first.label && first.btn === "Ask" && first.last && first.dlg === false && first.turns === 0, `O. ${tag}: with findings, the page ends with Ask the coach: a field and Ask`, JSON.stringify(first));
      chk(first.note === "Asking sends your question and a summary of your stats." && first.i && first.i.label === "What is sent" && first.i.opens === "coach-sent" && first.i.tip === "What is sent" && first.i.sameAsPage && !first.oldLink, `O. ${tag}: from the start, one line under the field with the site's information button beside it, and no underlined link or old line`, JSON.stringify([first.note, first.i, first.oldLink]));
      chk(await page.evaluate(() => !document.getElementById("pref-askCoach") && getComputedStyle(document.getElementById("ask")).display !== "none"), `O. ${tag}: the section shows with no account`);
      aloneText = await page.evaluate(async () => { const A = await import("/assets/js/engine/coach/ask.js"); const g = window.gtCoach; return A.practiceLinks(["drill-keys"], g.view, { now: Date.now(), unit: g.unit })[0].label.toLowerCase() + "."; });
      /* the information button opens What is sent, before any question */
      await page.click(".coach-ask__note .info-btn");
      await page.waitForSelector("#coach-sent[open]", { timeout: 3000 });
      const win = await page.evaluate(async () => {
        const A = await import("/assets/js/engine/coach/ask.js");
        const g = window.gtCoach;
        const want = A.sentRows(A.askSummary(g.view, g.r, { now: Date.now(), unit: g.unit }));
        const d = document.getElementById("coach-sent");
        return {
          title: d.querySelector("h2").textContent,
          sheet: d.classList.contains("info-sheet") && !!d.querySelector(".info-sheet__text") && !!d.querySelector(".info-sheet__more a"),
          rows: [...d.querySelectorAll(".coach-sent li")].map((li) => [li.children[0].textContent, li.children[1].textContent]),
          lists: [...d.querySelectorAll(".coach-sent li.coach-sent__list")].map((li) => [li.dataset.field, li.querySelectorAll(".coach-sent__line").length]),
          want: want.map((r) => [r.label, r.lines ? r.lines.join(" ") : r.value]),
          wantLists: want.filter((r) => r.lines).map((r) => [r.field, r.lines.length]),
          buttons: [...d.querySelectorAll("button")].map((b) => b.textContent.trim()),
          never: d.querySelector(".coach-sent__never").textContent,
        };
      });
      chk(win.title === "What is sent" && win.sheet && win.rows.length >= 8 && JSON.stringify(win.rows) === JSON.stringify(win.want), `O. ${tag}: the information button opens What is sent, an information sheet with a row for exactly the summary, before any question`, win.rows.length + " rows");
      chk(JSON.stringify(win.lists) === JSON.stringify(win.wantLists) && win.lists.some(([f, n]) => f === "modes" && n >= 2), `O. ${tag}: each kind of typing, and every other list, is a line of its own`, JSON.stringify(win.lists));
      chk(win.buttons.join("|") === "Close" && /^Never sent: /.test(win.never) && calls.length === 0, `O. ${tag}: only Close, the line of what is never sent, and nothing has been sent`, JSON.stringify([win.buttons, calls.length]));
      const g1 = await geom(page, "#coach-sent");
      chk(!g1.hs && !g1.small.length && !g1.clipped.length, `O. ${tag}: the sheet has no sideways scroll, no small control and nothing cut`, JSON.stringify(g1));
      /* scrolled to its end, the last row lies inside the sheet, at 844 and at 600 tall */
      const reach = (pg) => pg.evaluate(async () => {
        const d = document.getElementById("coach-sent");
        d.scrollTop = d.scrollHeight;
        await new Promise((r) => setTimeout(r, 150));
        const dr = d.getBoundingClientRect(), rows = [...d.querySelectorAll(".coach-sent li")], last = rows[rows.length - 1].getBoundingClientRect();
        const never = d.querySelector(".coach-sent__never").getBoundingClientRect(), more = d.querySelector(".info-sheet__more a").getBoundingClientRect();
        const clipped = [...d.querySelectorAll(".coach-sent *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").length;
        const vis = Math.min(dr.bottom, innerHeight);
        return { ok: last.bottom <= vis + 1 && never.bottom <= vis + 1 && more.bottom <= vis + 1 && last.top >= dr.top && clipped === 0, last: Math.round(last.bottom), never: Math.round(never.bottom), more: Math.round(more.bottom), vis: Math.round(vis), clipped, scrolls: d.scrollHeight > d.clientHeight };
      });
      const r844 = await reach(page);
      chk(r844.ok, `O. ${tag}: scrolled to its end, the last row, the never line and the guide link lie inside the sheet (${size.height} tall)`, JSON.stringify(r844));
      if (mobile) {
        await page.setViewportSize({ width: size.width, height: 600 });
        await page.waitForTimeout(250);
        const r600 = await reach(page);
        chk(r600.ok && r600.scrolls, `O. ${tag}: the same at 600 tall: the sheet scrolls and the last row is reachable`, JSON.stringify(r600));
        await page.setViewportSize(size);
        await page.waitForTimeout(250);
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
      chk(calls.length === 0 && await page.evaluate(() => !document.getElementById("coach-sent").open), `O. ${tag}: Escape closes the sheet and nothing is sent`);
      /* The first Ask sends at once */
      await ask(page, "Why am I stuck at 54?");
      await page.waitForSelector(".coach-ask__turn", { timeout: 5000 });
      chk(calls.length === 1 && await page.evaluate(() => !document.getElementById("coach-sent").open), `O. ${tag}: the first Ask sends one request at once, with no window before it`, calls.length);
      const body = calls[0];
      const sentText = JSON.stringify(body).toUpperCase();
      chk(body.q === "Why am I stuck at 54?" && Array.isArray(body.history) && body.history.length === 0 && /^[A-Za-z0-9_-]{16,64}$/.test(body.browser) && Object.keys(body).sort().join() === "browser,history,q,summary", `O. ${tag}: the request is the question, the tab's turns, the summary and the browser's number`, Object.keys(body).join());
      chk(markers.every((m) => !sentText.includes(m)) && new TextEncoder().encode(JSON.stringify(body.summary)).length <= 2048, `O. ${tag}: no marked word (profile name, missed and slow words, mix-ups, texts, books) is in the request, and the summary is under 2 KB`);
      chk(JSON.stringify(checkSummary(body.summary)) === JSON.stringify(body.summary) && strings(body.summary).every((x) => Array.from(x).length <= 2 || ALLOWED.has(x)) && SUMMARY_FIELDS.length >= Object.keys(body.summary).length && Object.keys(body.summary).every((k) => SUMMARY_FIELDS.includes(k)), `O. ${tag}: every string sent is one or two characters or an id`);
      chk(JSON.stringify(sentRows(body.summary).map((r) => [r.label, r.lines ? r.lines.join(" ") : r.value])) === JSON.stringify(win.rows), `O. ${tag}: what was sent is what the sheet showed`);
      chk(await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return !Object.hasOwn(m.getActive().preferences || {}, "askCoachAgreed"); }), `O. ${tag}: no agreement is written to the profile`);
      await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.askCoachAgreed = false; return p; }); });
      const t1 = (await turnsOf(page))[0];
      const want = await page.evaluate(async () => { const A = await import("/assets/js/engine/coach/ask.js"); const g = window.gtCoach; return ["drill-keys", "test-accuracy"].map((id) => A.practiceLinks([id], g.view, { now: Date.now(), layout: g.view.settings && g.view.settings.layout, unit: g.unit })[0]).map((l) => [l.label, l.href]); });
      const sp = calls[0].summary.speed.now, d28 = calls[0].summary.days.d28, accNow = calls[0].summary.acc.now;
      chk(t1.q === "Why am I stuck at 54?" && t1.opening.length === 1 && t1.opening[0] === `Your speed is ${sp} wpm and you typed on ${d28} of the last 28 days. <b>Slow</b> down.` && t1.list === "OL" && t1.steps.length === 3, `O. ${tag}: the answer is one opening paragraph and a numbered list of three steps (a fourth is not shown)`, JSON.stringify([t1.opening, t1.list, t1.steps.length]));
      chk(t1.a.join(" ").includes("<b>Slow</b>") && t1.a.join(" ").includes("<img src=x onerror=alertme>") && !/<b>|<img/.test(t1.inner) && await page.evaluate(() => !document.querySelector(".coach-ask__turn b, .coach-ask__turn img")), `O. ${tag}: the answer is drawn as text, never as markup`);
      chk(t1.steps[0].text === "" && t1.steps[0].buttons.length === 1 && JSON.stringify(t1.steps[0].buttons[0]) === JSON.stringify(want[0]), `O. ${tag}: a button that says what its step says stands alone`, JSON.stringify(t1.steps[0]));
      chk(t1.steps[1].text === `Aim for ${accNow}% first. <img src=x onerror=alertme>` && JSON.stringify(t1.steps[1].buttons) === JSON.stringify([want[1]]), `O. ${tag}: a step with both a practice and a challenge keeps the practice button`, JSON.stringify(t1.steps[1]));
      chk(t1.steps[2].text === "Then try one that rewards clean typing." && JSON.stringify(t1.steps[2].buttons) === JSON.stringify([["Speed, 1 minute, 90 wpm", "/practice/?mode=time&duration=60&challenge=sp-60-90"]]) && t1.loose.length === 0, `O. ${tag}: a challenge button is the challenge's real name and its own address, under its step`, JSON.stringify(t1.steps[2]));
      chk(t1.buttons.length === 3 && !t1.buttons.some(([, h]) => /bogus|evil/.test(h)), `O. ${tag}: one button to a step, three in all`, JSON.stringify(t1.buttons));
      chk(JSON.stringify(t1.sources) === JSON.stringify(["/guide/#stats"]), `O. ${tag}: a source is a link only when it is a path on this site`, JSON.stringify(t1.sources));
      const order = await page.evaluate(() => { const t = document.querySelector(".coach-ask__turn"); const kids = [...t.children].map((c) => c.className.split(" ")[0]); return kids; });
      chk(order.join() === "coach-ask__q,coach-ask__a,coach-ask__steps,coach-ask__sources", `O. ${tag}: under the question: the opening, the steps, then the sources`, order.join());
      const g2 = await geom(page, "#ask");
      chk(!g2.hs && !g2.small.length && !g2.clipped.length, `O. ${tag}: the field and the conversation have no sideways scroll, no small control and nothing cut`, JSON.stringify(g2));
      /* a second question: history; then a number that is not in the summary */
      await ask(page, "What should I do before a typing test on Friday?");
      await page.waitForFunction(() => document.querySelectorAll(".coach-ask__turn").length === 2, null, { timeout: 5000 });
      const spokenFirst = [`Your speed is ${sp} wpm and you typed on ${d28} of the last 28 days. <b>Slow</b> down.`, aloneText, `Aim for ${accNow}% first. <img src=x onerror=alertme>`, "Then try one that rewards clean typing."].join("\n");
      chk(calls.length === 2 && calls[1].history.length === 1 && calls[1].history[0].q === calls[0].q && calls[1].history[0].a === spokenFirst, `O. ${tag}: the first turn goes with the second question as what the coach said: the opening and the steps' texts, one to a line`, JSON.stringify(calls[1].history).slice(0, 200));
      mode = "bad-number";
      await ask(page, "How fast will I be next month?");
      await page.waitForFunction(() => document.querySelectorAll(".coach-ask__turn").length === 3, null, { timeout: 5000 });
      const repl = await page.evaluate(() => { const t = document.querySelectorAll(".coach-ask__turn")[2]; const g = window.gtCoach; return { text: t.textContent, finding: g.r.findings[0].title, sub: g.r.findings[0].sub, buttons: t.querySelectorAll(".coach-ask__do a").length }; });
      chk(repl.text.includes("could not be checked against your stats") && repl.text.includes(repl.finding) && repl.text.includes(repl.sub) && !repl.text.includes("999"), `O. ${tag}: an answer with a number the summary does not hold is replaced by the device coach's words and one line saying why`, repl.text.slice(0, 160));
      mode = "plain";
      await ask(page, "Is 15 minutes a day enough?");
      await page.waitForFunction(() => document.querySelectorAll(".coach-ask__turn").length === 4, null, { timeout: 5000 });
      chk(calls[3].history.length === 2 && calls[3].history.every((h) => h.a && h.a !== "") && !calls[3].history.some((h) => /999/.test(h.a)), `O. ${tag}: the turn that was not shown is not sent back`, JSON.stringify(calls[3].history.map((h) => h.q)));
      const g3 = await geom(page, "#ask");
      chk(!g3.hs && !g3.small.length && !g3.clipped.length, `O. ${tag}: four turns, one of them replaced: no sideways scroll, no small control, nothing cut`, JSON.stringify(g3));
      /* the conversation stays in the tab */
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-ask__turn");
      chk((await turnsOf(page)).length === 4 && await page.evaluate(() => !!sessionStorage.getItem("gt:coach:chat") && !localStorage.getItem("gt:coach:chat")), `O. ${tag}: the conversation is kept in the tab's sessionStorage only, and shows again after a reload`);
      /* a challenge's own figures (release 496): shown, with its button; any other figure still hides the answer */
      {
        const before = await page.evaluate(() => sessionStorage.getItem("gt:coach:chat"));
        mode = "challenge-figure";
        await ask(page, "Which challenge suits me?");
        await page.waitForFunction(() => document.querySelectorAll(".coach-ask__turn").length === 5, null, { timeout: 5000 });
        const cf = await page.evaluate(() => { const t = document.querySelectorAll(".coach-ask__turn")[4]; const a = t.querySelector(".coach-ask__step .coach-ask__do a"); return { text: t.textContent, button: a ? a.textContent : "", href: a ? a.getAttribute("href") : "" }; });
        chk(cf.text.includes("It asks for 98% over 50 words at 40 wpm.") && !cf.text.includes("could not be checked") && cf.button === "Accuracy, 50 words at 98%, 40 wpm" && /^\//.test(cf.href), `O. ${tag}: an answer that says the figures of the challenge it offers is shown, with that challenge's button`, JSON.stringify(cf).slice(0, 220));
        mode = "other-figure";
        await ask(page, "And how fast will that make me?");
        await page.waitForFunction(() => document.querySelectorAll(".coach-ask__turn").length === 6, null, { timeout: 5000 });
        const of = await page.evaluate(() => document.querySelectorAll(".coach-ask__turn")[5].textContent);
        chk(of.includes("could not be checked against your stats") && !of.includes("4321"), `O. ${tag}: a figure that is neither the person's nor the challenge's still hides the answer`, of.slice(0, 120));
        mode = "plain";
        await page.evaluate((v) => sessionStorage.setItem("gt:coach:chat", v), before);
        await page.reload({ waitUntil: "load" });
        await page.waitForSelector(".coach-ask__turn");
      }
      /* errors: the service's own message, shown as it is */
      const ERRORS = [
        [400, "bad_summary", "This summary could not be read. Reload the page and try again."],
        [400, "bad_question", "Write a question first."],
        [403, "forbidden", "That request did not come from this site."],
        [429, "rate_limited", "That is a lot of questions at once. Try again in a minute."],
        [429, "daily_limit", "You can ask the coach 20 questions a day. Your findings and your plan are still here."],
        [503, "coach_busy", "The coach cannot answer questions right now. Your findings and your plan do not need it."],
        [503, "coach_unavailable", "The coach cannot answer questions right now. Your findings and your plan do not need it."],
      ];
      let next = null;
      await page.unroute("**/coach/ask");
      await page.route("**/coach/ask", async (route) => {
        const req = route.request();
        const cors = { "access-control-allow-origin": req.headers().origin || "*", "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        calls.push(JSON.parse(req.postData() || "{}"));
        if (next === "abort") return route.abort();
        return route.fulfill({ status: next[0], contentType: "application/json", headers: cors, body: JSON.stringify({ error: next[1], message: next[2] }) });
      });
      for (const e of ERRORS) {
        next = e;
        await page.reload({ waitUntil: "load" });
        await page.waitForSelector("#coach-q");
        await ask(page, "Why am I slow?");
        await page.waitForFunction((m) => { const s = document.querySelector(".coach-ask__status"); return s && !s.hidden && s.textContent === m; }, e[2], { timeout: 5000 }).catch(() => {});
        const out = await page.evaluate(() => ({ status: document.querySelector(".coach-ask__status").textContent, hidden: document.querySelector(".coach-ask__status").hidden, form: document.querySelector(".coach-ask__form").hidden, turns: document.querySelectorAll(".coach-ask__turn").length, q: document.getElementById("coach-q") && document.getElementById("coach-q").value }));
        chk(out.status === e[2] && !out.hidden && out.turns === 4, `O. ${tag}: ${e[0]} ${e[1]}: the service's message is shown as it is, and no turn is added`, JSON.stringify(out));
        if (e[1] === "coach_unavailable") chk(out.form === true, `O. ${tag}: with the coach unavailable the field gives way to the one line`);
        else chk(out.form === false && out.q === "Why am I slow?", `O. ${tag}: after ${e[1]} the field stays, with the question in it`);
        if (tag === "390" && e[1] === "daily_limit") { const gg = await geom(page, "#ask"); chk(!gg.hs && !gg.small.length && !gg.clipped.length, `O. ${tag}: an error line has no sideways scroll and nothing cut`, JSON.stringify(gg)); }
      }
      next = "abort";
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector("#coach-q");
      await ask(page, "Why am I slow?");
      await page.waitForFunction(() => { const s = document.querySelector(".coach-ask__status"); return s && !s.hidden && /could not be reached/.test(s.textContent); }, null, { timeout: 5000 }).catch(() => {});
      const net = await page.evaluate(() => document.querySelector(".coach-ask__status").textContent);
      chk(/could not be reached/.test(net) && /check your connection/i.test(net) && /findings and your plan do not need/.test(net), `O. ${tag}: a network failure says what happened, what to do, and that the findings and the plan do not need the coach`, net);
      voice(`O. ${tag}: the page's own sentences keep the voice`, [["line", net], ["line", UNCHECKED]]);
      chk(errs.length === 0, `O. ${tag}: no error on the page`, errs.join(" | "));
      /* the switch */
      const before = calls.length;
      await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.askCoach = false; return p; }); });
      await page.waitForFunction(() => !document.getElementById("ask"), null, { timeout: 4000 }).catch(() => {});
      const off = await page.evaluate(() => ({ ask: !!document.getElementById("ask"), dlg: !!document.getElementById("coach-sent"), text: /Ask the coach|What is sent/.test(window.__noSheet()), q: !!document.getElementById("coach-q") || !!document.querySelector(".coach-ask") }));
      chk(!off.ask && !off.dlg && !off.text && !off.q, `O. ${tag}: with the switch off, the section, the window and every word of them leave the page at once`, JSON.stringify(off));
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-finding");
      await page.waitForTimeout(400);
      const off2 = await page.evaluate(() => ({ ask: !!document.getElementById("ask"), text: /Ask the coach|What is sent/.test(window.__noSheet()), findings: document.querySelectorAll(".coach-finding").length }));
      chk(!off2.ask && !off2.text && off2.findings >= 3 && calls.length === before, `O. ${tag}: off, after a reload: findings and plan still show, no field, and the route is never called`, JSON.stringify([off2, calls.length - before]));
      await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences.askCoach = true; return p; }); });
      await page.waitForSelector("#ask", { timeout: 4000 });
      chk(true, `O. ${tag}: turned on again, the field comes back`);
      await ctx.close();
      /* (c) both shapes of the service's reply, odd ids, a number in a step, and a tab from before this release */
      {
        const { ctx: c3, page: p3, errs: e3 } = await open(size, mobile);
        let v = "old";
        const calls3 = await stub(p3, (body) => {
          if (v === "old") return { json: { found: true, answer: "Your accuracy is 93.4% now.\nSlow down on the keys that go wrong.", practice: ["drill-keys", "bogus", "test-accuracy"], sources: [] } };
          if (v === "decimal") return { json: { found: true, opening: "You are at 97.5%, so a 98% accuracy challenge would also help.", steps: [], sources: [] } };
          if (v === "odd") return { json: { found: true, opening: "Two ideas.", steps: [{ text: "No button here.", practice: "bogus-id", challenge: "no-such-challenge" }, { text: "Nor here.", practice: "", challenge: "../evil" }], sources: [] } };
          return { json: { found: true, opening: "Keep going.", steps: [{ text: "Type 777 words today.", practice: "quote", challenge: "" }], sources: [] } };
        });
        await seed(p3, mk.profile);
        await p3.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.askCoachAgreed = true; return p; }); });
        const asked = async (q, n, mode) => { v = mode; await ask(p3, q); await p3.waitForFunction((k) => document.querySelectorAll(".coach-ask__turn").length === k, n, { timeout: 5000 }); return (await turnsOf(p3))[n - 1]; };
        const o1 = await asked("Is 93.4% a good accuracy?", 1, "old");
        const wantOld = await p3.evaluate(async () => { const A = await import("/assets/js/engine/coach/ask.js"); const g = window.gtCoach; return A.practiceLinks(["drill-keys", "test-accuracy"], g.view, { now: Date.now(), unit: g.unit }).map((l) => [l.label, l.href]); });
        chk(o1.opening.join("\n") === "Your accuracy is 93.4% now.\nSlow down on the keys that go wrong." && o1.list === "" && JSON.stringify(o1.loose) === JSON.stringify(wantOld), `O. ${tag}: a service from before this release (answer and practice): the answer is the opening, in paragraphs, and its buttons stand under it`, JSON.stringify(o1));
        const o2 = await asked("You are at 97.5%, so would a 98% accuracy challenge help?", 2, "decimal");
        chk(o2.opening.length === 1 && o2.opening[0] === "You are at 97.5%, so a 98% accuracy challenge would also help." && o2.list === "", `O. ${tag}: a sentence with decimals is shown whole, from its first character`, JSON.stringify(o2.opening));
        chk(calls3[1].history.length === 1 && calls3[1].history[0].a === "Your accuracy is 93.4% now.\nSlow down on the keys that go wrong.", `O. ${tag}: an answer from a service from before goes back as history in full`);
        const o3 = await asked("What now?", 3, "odd");
        chk(o3.opening.join() === "Two ideas." && o3.steps.length === 2 && o3.steps.every((st) => st.buttons.length === 0) && o3.steps[0].text === "No button here." && o3.steps[1].text === "Nor here.", `O. ${tag}: a practice id or a challenge id the page does not know gives no button, and its step stays`, JSON.stringify(o3.steps));
        const o4 = await asked("What should I type?", 4, "step-number");
        const u4 = await p3.evaluate(() => { const t = document.querySelectorAll(".coach-ask__turn")[3]; return t.textContent; });
        chk(u4.includes("could not be checked against your stats") && !u4.includes("777") && !u4.includes("Keep going"), `O. ${tag}: a number in a step, not in the summary, fails the check for the whole answer`, u4.slice(0, 120));
        const g4 = await geom(p3, "#ask");
        chk(!g4.hs && !g4.small.length && !g4.clipped.length, `O. ${tag}: every shape of answer: no sideways scroll, no small control, nothing cut`, JSON.stringify(g4));
        /* a tab from before this release: a string answer and a practice list */
        await p3.evaluate(() => sessionStorage.setItem("gt:coach:chat", JSON.stringify([{ q: "Old question", a: "Old answer, line one.\nOld answer, line two.", practice: ["quote", "bogus"], sources: [], unchecked: false }])));
        await p3.reload({ waitUntil: "load" });
        await p3.waitForSelector(".coach-ask__turn");
        const old = (await turnsOf(p3))[0];
        chk(old.q === "Old question" && old.opening.join("|") === "Old answer, line one.|Old answer, line two." && old.list === "" && old.loose.length === 1 && /quote/.test(old.loose[0][1]), `O. ${tag}: a turn kept in the tab before this release still draws: its answer as the opening, its button under it`, JSON.stringify(old));
        chk(e3.length === 0, `O. ${tag}: no error with any shape of reply`, e3.join(" | "));
        await c3.close();
      }
    }
    /* Settings, Privacy: the switch */
    {
      const { ctx, page, errs } = await open({ width: 390, height: 844 }, true);
      await page.goto(BASE + "/settings/profile-and-data/", { waitUntil: "load" });
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(600);
      const sw = await page.evaluate(() => { const el = document.getElementById("pref-askCoach"); const id = el && el.getAttribute("aria-labelledby"); const l = id ? document.getElementById(id) : el && el.labels && el.labels[0]; const guide = document.getElementById("pref-helpButton"); return { has: !!el, on: el && el.checked, inPrivacy: !!(el && el.closest("#privacy")), label: l ? l.textContent.trim() : "", guide: !!guide }; });
      chk(sw.has && sw.on && sw.inPrivacy && sw.label === "Ask the coach", "O. Settings, Profile and data, Privacy has Ask the coach, on, by its name", JSON.stringify(sw));
      await page.evaluate(() => document.getElementById("pref-askCoach").click());
      await page.waitForTimeout(300);
      chk(await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences.askCoach === false; }), "O. turning it off in Settings writes the profile");
      chk(errs.length === 0, "O. Settings: no error", errs.join(" | "));
      await ctx.close();
    }
    /* The privacy page's part */
    {
      const { ctx, page } = await open({ width: 390, height: 844 }, true);
      await page.goto(BASE + "/privacy/", { waitUntil: "load" });
      const out = await page.evaluate(() => {
        const h = document.getElementById("ask-the-coach");
        let text = "";
        for (let n = h && h.nextElementSibling; n && !/^H[23]$/.test(n.tagName); n = n.nextElementSibling) text += n.textContent + "\n";
        const guideSection = document.getElementById("ask-the-guide");
        let gtext = "";
        for (let n = guideSection && guideSection.nextElementSibling; n && !/^H[23]$/.test(n.tagName); n = n.nextElementSibling) gtext += n.textContent + "\n";
        return { has: !!h, text, gtext };
      });
      const T = out.text.replace(/[\u2018\u2019]/g, "'");
      /* "that answers Ask the guide" only while the guide is shown (src/_data/site.js, help). */
      const guideOn = await page.evaluate(() => !!document.querySelector('meta[name="gt-help"]'));
      chk(out.has && /only when you press Ask/.test(T) && (guideOn ? /Anthropic, the model provider that answers Ask the guide/ : /Anthropic, the model provider\. /).test(T) && /anthropic\.com\/legal\/privacy/.test(await page.content()) && !/OpenAI|Google|Gemini|Claude|Haiku/.test(T), "O. the privacy page's Coach part says what is sent, to the same model provider as Ask the guide, and names no other", T.slice(0, 120));
      chk(/20 questions a day/.test(T) && /8 when you are signed out/.test(T) && /deletes each day's count after two days/.test(T) && /Nothing about your questions, the answers or the summary is kept/.test(T) && /sessionStorage/.test(T) && /Settings → Profile and data → Privacy → Ask the coach/.test(T), "O. it gives the limits, what is kept, the tab's storage and how to turn it off");
      chk(/is sent only when you press Ask, with the summary of your stats\. The line under the field says so, and its information button shows exactly what goes/.test(T) && !/Ask with my summary|a window shows|agreed to send|you agreed/.test(await page.evaluate(() => document.body.textContent.replace(/\s+/g, " "))), "O. the privacy page says a question is sent when you press Ask, that the line and its information button show what goes, and no longer speaks of a window or an agreement");
            chk(/never holds the text of a run/.test(T) && /under 2 KB/.test(T) && /this week's plan/.test(T), "O. it lists what the summary holds and what it never holds");
      chk(await page.evaluate(() => /Ask the coach: Settings → Profile and data → Privacy → Ask the coach/.test(document.body.textContent.replace(/\s+/g, " ")) || /Ask the coach:\s*Settings/.test(document.body.textContent)), "O. Your data, your call names the switch");
      await ctx.close();
    }
    /* Ask the guide hands over, while the guide is shown (src/_data/site.js,
       help; put away on December 15, 2026). Put away, there is no button
       to press, and the coach stands on its own. */
    const guideShown = await (async () => { const { ctx, page } = await open({ width: 390, height: 844 }, true); await page.goto(BASE + "/settings/", { waitUntil: "load" }); const v = await page.evaluate(() => ({ meta: !!document.querySelector('meta[name="gt-help"]'), button: !!document.getElementById("help-fab-button"), panel: !!document.getElementById("help-panel") })); await ctx.close(); return v; })();
    if (!guideShown.meta) chk(!guideShown.button && !guideShown.panel, "O. with Ask the guide put away, no page has its button or panel; the hand-over is not tried", JSON.stringify(guideShown));
    else {
      const { ctx, page } = await open({ width: 390, height: 844 }, true);
      await ctx.route(`${API}/**`, async (r) => {
        const u = new URL(r.request().url());
        const cors = { "access-control-allow-origin": r.request().headers().origin || "*", "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET, POST, OPTIONS" };
        if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const j = (status, b) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(b) });
        if (u.pathname === "/help/presence") return j(200, { guide: true, founder: null });
        if (u.pathname === "/help/ask") return j(200, { found: true, answer: "The stats page shows your speed.", sources: [{ url: "/guide/#stats", title: "Guide", heading: "Stats" }] });
        if (u.pathname === "/auth/me") return j(401, { error: "unauthenticated" });
        return j(404, { error: "not_found", message: "No such endpoint." });
      });
      await page.goto(BASE + "/settings/", { waitUntil: "load" });
      for (const [q, link] of [["Why am I stuck at 54 wpm?", true], ["How do I turn off the sound?", false]]) {
        await page.click("#help-fab-button");
        await page.waitForSelector("#help-panel[open]");
        await page.fill("#help-panel textarea", q);
        await page.click("#help-panel .help-panel__form button[type=submit]").catch(async () => { await page.keyboard.press("Enter"); });
        await page.waitForFunction((qq) => [...document.querySelectorAll(".help-panel__turn .help-panel__q")].some((x) => x.textContent === qq), q, { timeout: 5000 });
        const hrefs = await page.evaluate((qq) => { const t = [...document.querySelectorAll(".help-panel__turn")].find((x) => x.querySelector(".help-panel__q").textContent === qq); return [...t.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href")]); }, q);
        const has = hrefs.some(([t, h]) => t === "Ask the coach" && h === "/coach/#ask");
        chk(has === link, `O. Ask the guide: "${q}" ${link ? "offers" : "does not offer"} one link, Ask the coach, to /coach/#ask`, JSON.stringify(hrefs));
        await page.keyboard.press("Escape");
        await page.waitForTimeout(200);
      }
      /* the switch off: no link */
      await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.askCoach = false; return p; }); });
      await page.reload({ waitUntil: "load" });
      await page.click("#help-fab-button");
      await page.waitForSelector("#help-panel[open]");
      const off = await page.evaluate(() => [...document.querySelectorAll("#help-panel a")].some((a) => a.textContent === "Ask the coach"));
      chk(!off, "O. Ask the guide: with Ask the coach off, no link to it is offered");
      await ctx.close();
    }
    /* A profile with a plan and no findings change: the improver's page, for the look */
    {
      const { ctx, page } = await open({ width: 390, height: 844 }, true);
      const calls = await stub(page, () => ({ json: {} }));
      await seed(page, improver.profile);
      chk(await page.evaluate(() => !!document.getElementById("ask")) && calls.length === 0, "O. a second history shows the field too, and nothing is sent by showing it");
      await ctx.close();
    }
  }
  await browser.close();
}

done();
