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
     F. runCoaching: the Coaching section of the results card.
     G. Determinism and purity: the same answer twice, and nothing in
        engine/coach reaches a page, storage, the network or a clock.
     H. The browser half (added with the page): skipped without BASE_URL.

   Usage: node scripts/check-coach.mjs            (npm run coach)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-coach.mjs */

process.env.TZ = "UTC";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { coach, runCoaching, checkSummary, SUMMARY_FIELDS } from "../src/assets/js/engine/coach/index.js";
import { KIND_IDS, AIM_IDS, UNIT_IDS, FINDING_IDS, NEW_RUNS } from "../src/assets/js/engine/coach/kinds.js";
import { MODE_IDS, LAYOUT_IDS, TREND_STATES } from "../src/assets/js/engine/coach/summary.js";
import { KINDS } from "../src/assets/js/engine/error-kinds.js";
import { makeHistories, NOW, markers } from "./lib/coach/histories.mjs";
import { counted } from "../src/assets/js/stats/kept-range.js";
import { countsAsRun } from "../src/assets/js/engine/run-counts.js";
import { weakestKeys } from "../src/assets/js/engine/weak-keys.js";
import { slowPairs } from "../src/assets/js/stats/slow-pairs.js";
import { confusionPairs } from "../src/assets/js/engine/confusions.js";
import { dayNumber } from "../src/assets/js/engine/typed-instead.js";
import { measuredReadings, trendOf } from "../src/assets/js/stats/measured-view.js";
import { reviewDue, courseOrder, COURSE_STAGES, stageIds, stageOf, passRule } from "../src/assets/js/engine/course.js";
import { readSplits, fatigueOf } from "../src/assets/js/engine/endurance-analysis.js";
import { buildSnapshot } from "../src/assets/js/stats/progress-snapshot.js";
import { speedFigure } from "../src/assets/js/util/speed-figure.js";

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
    const row = rows.find((r) => !phone || r.tags.includes("neighbor"));
    const n = (want, typed) => Object.entries(p.typedInstead).reduce((a, [x, inner]) => a + (x.toLowerCase() === want ? Object.entries(inner).filter(([y]) => y.toLowerCase() === typed).reduce((b, [, c]) => b + c, 0) : 0), 0);
    const ab = n(row.a, row.b), ba = n(row.b, row.a);
    const [want, typed, c] = ab >= ba ? [row.a, row.b, ab] : [row.b, row.a, ba];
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
  /^\/practice\/\?drill=you-(keys|pairs)$/,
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
const ALLOWED = new Set([...KIND_IDS, ...AIM_IDS, ...UNIT_IDS, ...FINDING_IDS, ...MODE_IDS, ...LAYOUT_IDS, ...TREND_STATES, ...KINDS]);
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
  chk(SUMMARY_FIELDS.includes("kind") && SUMMARY_FIELDS.includes("findings") && !SUMMARY_FIELDS.includes("name") && SUMMARY_FIELDS.length === 25, "E. the fields are the plan's table", SUMMARY_FIELDS.length);
}

/* ---- F. The Coaching section of the results card ---- */
console.log("F. runCoaching");
{
  const run = { id: "s_x", at: new Date(NOW).toISOString(), mode: "time", duration: 60, wpm: 74.19, raw: 78.15, acc: 94.9, cons: 80, chars: 390, errors: 20, ms: 60000, eh: [200, 4, 190, 3] };
  const items = runCoaching(run, {}, { now: NOW });
  const m = items.find((i) => i.id === "mistakes");
  chk(m && m.name === "Mistakes" && m.strong === "4 wpm" && m.rest === "lost" && m.tip === "You typed at 78 wpm and scored 74.", "F. raw 78.15, speed 74.19: Mistakes, 4 wpm, lost", JSON.stringify(m));
  chk(runCoaching({ ...run, raw: 75.4 }, {}, {}).every((i) => i.id !== "mistakes"), "F. a gap under 3 gives no Mistakes item");
  const keys = [{ k: "d", ms: 200, n: 7, missed: 1 }, { k: "a", ms: 150, n: 9, missed: 1 }, { k: "z", ms: 400, n: 3, missed: 2 }, { k: "b", ms: 180, n: 8, missed: 1 }, { k: "c", ms: 170, n: 6, missed: 1 }];
  const key = runCoaching(run, {}, { runKeys: keys }).find((i) => i.id === "key");
  chk(key && key.strong === "d" && key.rest === "1/7" && key.go.label === "Drill d, b, and c" && key.go.href === "/practice/?drill=you-keys" && key.name === "Most missed key", "F. the key item: the most missed, then the slowest; z under 5 presses is left out", JSON.stringify(key));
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

/* ---- H. The browser half ---- */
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

  const open = async (size, mobile, init) => {
    const ctx = await browser.newContext({ viewport: size, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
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
      if (el.closest("[hidden]") || el.closest("svg") || !el.clientWidth) continue;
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
    const items = sec && !sec.hidden ? [...sec.querySelectorAll(".coaching__item")].map((li) => ({ name: li.querySelector(".coaching__name").textContent, fig: li.querySelector(".coaching__fig").textContent.replace(/\s+/g, " ").trim(), tip: li.querySelector(".coaching__fig").getAttribute("data-tip"), label: li.querySelector(".coaching__fig").getAttribute("aria-label"), go: li.querySelector(".coaching__go").getAttribute("href"), goText: li.querySelector(".coaching__go").textContent.trim() })) : [];
    const keys = [...document.querySelectorAll("#results-sec-keys .results__weakkey")].map((k) => /'(.)': (?:(\d+) ms, )?(?:missed (\d+) of (\d+)|(\d+) typed)/.exec(k.getAttribute("data-tip") || "")).filter(Boolean)
      .map((x) => ({ k: x[1], ms: Number(x[2] || 0), n: Number(x[4] || x[5] || 0), missed: Number(x[3] || 0) }));
    const rec = p.sessions[0];
    const want = runCoaching(rec, p, { unit: speedUnit(p), runKeys: keys }).map((i) => ({ name: i.name, fig: `${i.strong} ${i.rest}`, tip: i.tip, go: i.go.href, goText: i.go.label }));
    return { first: secs[0] && secs[0].dataset.section, open: !!(sec && sec.open), has: !!(sec && !sec.hidden), items, want };
  });

  for (const [size, mobile, tag] of [[{ width: 390, height: 844 }, true, "390"], [{ width: 1440, height: 900 }, false, "1440"]]) {
    /* (a) the Coach as a new visitor */
    {
      const { ctx, page, errs, reqs } = await open(size, mobile);
      await page.goto(BASE + "/coach/", { waitUntil: "load" });
      await page.waitForTimeout(600);
      const foreign = reqs.filter((u) => /^https?:/.test(u) && new URL(u).host !== new URL(BASE).host && !SKIPPED_HOSTS.includes(new URL(u).host));
      const st = await page.evaluate(() => ({ line: document.querySelector(".ap-empty__line").textContent, shown: !document.getElementById("coach-empty").hidden, n: document.querySelectorAll(".coach-finding").length, btns: [...document.querySelectorAll("#coach-empty .btn")].map((b) => b.getAttribute("href")) }));
      chk(st.shown && st.line === "The coach reads your runs. It needs 10 to say anything true." && st.n === 0 && st.btns.join() === "/", `H. ${tag}: a new visitor sees the empty line, one button and no finding`, JSON.stringify(st));
      chk(foreign.length === 0, `H. ${tag}: the Coach makes no request to another host`, foreign.join(" "));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: the empty page has no sideways scroll, no small control, nothing cut`, JSON.stringify(g));
      chk(errs.length === 0, `H. ${tag}: no error on the empty page`, errs.join(" | "));
      await ctx.close();
    }
    /* (b) the Coach with the improver's history */
    {
      const { ctx, page, errs } = await open(size, mobile);
      await page.goto(BASE + "/coach/", { waitUntil: "load" });
      await page.evaluate(async (p) => { const m = await import("/assets/js/profiles.js"); m.saveProfiles([p]); m.setActiveId(p.id); }, improver.profile);
      await page.reload({ waitUntil: "load" });
      await page.waitForSelector(".coach-finding", { timeout: 10000 });
      const shown = await page.evaluate(() => ({ n: document.querySelectorAll(".coach-finding").length, more: document.querySelector("[data-coach-more] .glist__value")?.textContent }));
      chk(shown.n === 3 && shown.more === String(engineOf.findings.length - 3), `H. ${tag}: three findings and More findings with the rest counted`, JSON.stringify(shown));
      await page.locator(".coach-finding summary").first().click();
      const f0 = engineOf.findings[0];
      const body = await page.evaluate(() => { const d = document.querySelector(".coach-finding"); return { open: d.open, facts: [...d.querySelectorAll(".coach-facts dt")].map((x) => x.textContent), go: d.querySelector(".coach-finding__go")?.getAttribute("href"), goText: d.querySelector(".coach-finding__go")?.textContent, stats: d.querySelector(".coach-finding__more")?.getAttribute("href") }; });
      chk(body.open && body.facts.join() === f0.facts.map((x) => x[0]).join() && body.go === f0.go.href && body.goText === f0.go.label && body.stats === (f0.stats && f0.stats.href), `H. ${tag}: a finding opens with its facts and the button the engine gives`, JSON.stringify(body));
      await page.locator("[data-coach-more]").click();
      const after = await page.evaluate(() => ({ n: document.querySelectorAll(".coach-finding").length, more: !!document.querySelector("[data-coach-more]"), focus: document.activeElement.closest("summary") ? document.activeElement.closest("details").dataset.finding : "" }));
      chk(after.n === engineOf.findings.length && !after.more && after.focus === engineOf.findings[3].id, `H. ${tag}: More findings reveals the rest and moves focus to the first of them`, JSON.stringify(after));
      const g = await geometry(page, "main");
      chk(!g.hs && !g.small.length && !g.clipped.length, `H. ${tag}: the findings have no sideways scroll, every control is 44 px, nothing is cut`, JSON.stringify(g));
      chk(errs.length === 0, `H. ${tag}: no error with findings`, errs.join(" | "));
      await ctx.close();
    }
    /* (c) the results card */
    {
      const { ctx, page, errs } = await open(size, mobile);
      await typeRun(page, "/practice/?mode=words&words=25", { slip: true, delay: 140, mobile });
      const c = await card(page);
      chk(c.has && c.first === "coaching" && c.open, `H. ${tag}: a run with mistakes has Coaching, first and open`, JSON.stringify({ has: c.has, first: c.first, open: c.open }));
      chk(c.items.length >= 1 && c.items.length <= 3, `H. ${tag}: one to three items`, c.items.length);
      chk(JSON.stringify(c.items.map((i) => ({ name: i.name, fig: i.fig, tip: i.tip, go: i.go, goText: i.goText }))) === JSON.stringify(c.want), `H. ${tag}: the items are the engine's for the saved run`, JSON.stringify(c.items) + " vs " + JSON.stringify(c.want));
      chk(c.items.every((i) => i.label === `${i.fig}. ${i.tip}`), `H. ${tag}: each figure is spoken with its sentence`);
      const wrapped = await oneLine(page, ".coaching__name, .coaching__fig, .coaching__go");
      chk(wrapped.length === 0, `H. ${tag}: every name, figure and button is on one line`, wrapped.join(" | "));
      const g = await geometry(page, "#results-sec-coaching");
      chk(!g.small.length && !g.clipped.length, `H. ${tag}: Coaching's buttons are 44 px and nothing is cut`, JSON.stringify(g));
      /* the box closes and stays closed */
      await page.locator("#results-sec-coaching > summary").click();
      const kept = await page.evaluate(() => { const p = JSON.parse(localStorage.getItem("tt:profiles") || "null"); return document.getElementById("results-sec-coaching").open; });
      chk(kept === false, `H. ${tag}: Coaching can be closed`);
      chk(errs.length === 0, `H. ${tag}: no error on the card`, errs.join(" | "));
      await ctx.close();
    }
    if (tag === "390") {
      /* a clean run, the switch off, a lesson */
      {
        const { ctx, page } = await open(size, mobile);
        await typeRun(page, "/practice/?mode=words&words=25", { slip: false, delay: 40, mobile });
        const c = await card(page);
        chk(!c.has && c.first !== "coaching", "H. a run typed without a mistake has no Coaching section", JSON.stringify({ has: c.has, first: c.first, items: c.items.length }));
        await ctx.close();
      }
      {
        const { ctx, page } = await open(size, mobile);
        await page.goto(BASE + "/privacy/", { waitUntil: "load" });
        await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.coachCard = false; return p; }); });
        await typeRun(page, "/practice/?mode=words&words=25", { slip: true, delay: 140, mobile });
        const c = await card(page);
        chk(!c.has && c.first !== "coaching", "H. with Coaching on the results card off, no section", JSON.stringify({ has: c.has, first: c.first }));
        await ctx.close();
      }
      {
        const { ctx, page } = await open(size, mobile);
        await typeRun(page, `/practice/?lesson=${lessonId}`, { slip: true, delay: 140, mobile });
        const c = await card(page);
        chk(!c.has && c.first !== "coaching", "H. a lesson's card has no Coaching section", JSON.stringify({ has: c.has, first: c.first }));
        await ctx.close();
      }
    }
  }
  await browser.close();
}

done();
