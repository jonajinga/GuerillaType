#!/usr/bin/env node
/* Release 256: the stats additions and the new measures (the owner's
   decision of November 30, 2026; the round 2 audit of the stats, part B).

   Node (no build):
     A. Letter pairs and triples count only their timed presses (t, tMs),
        as release 238 made keys do; an entry from before is read as it
        was; the window's cap scales the timed presses with the rest.
     B. Slowest letter pairs: ranked by a time pulled toward the usual
        pair time, so a pair seen three times cannot top the list; no
        pair with a space; a pair's triples are those that end in it.
     C. Measured speed: the readings of the track typed most, a line in a
        band, and one sentence: a range of weeks to the next rank only
        when the last weeks clearly rise; "Holding steady" otherwise; a
        clear fall said as one; nothing with too few readings. The rank
        card's words follow the same rule.
     D. Early and late: the pace of the second half against the first,
        from the halves every run keeps, with a floor.
     E. Mistakes fixed: wrong keys against those still wrong at the end,
        per run held to its wrong keys, with a floor.
     F. What you type instead: read from the log (kinds that put a key in
        another's place only), added, trimmed, the cases of a letter key
        together, and recorded by the recorder with the key model.
     G. Slow words: the pause before each word, read from the log against
        the run's own median; recorded like the missed words, marked for
        a text of one's own, retired after three quick clean typings.
     H. Key hesitation: six bands of press time, counted per key and
        added on save; the median and "hesitates 1 in N" read from them,
        with a floor.
     I. The card's line under the speed: "2.40 wpm faster than your old best, 68.00 wpm" from the exact
        speeds, and the words of the guide match.
   Browser (BASE_URL; GT_ACCOUNTS=1 for the build with accounts):
     J. The results card: a first best, a run under it ("Your best here"),
        and a new best with what it beat; Mistakes fixed in Details.
     K. Stats: the pairs list is plain HTML with no chart, a pair opens its
        triples; Progress opens on Measured with a band and the sentence,
        and All runs shows the old views; the rank card carries the weeks;
        Mistakes fixed and Speed, second half have values; Missed and
        Slow switch lists and the Practice address; a key's detail says
        its hesitation and what is typed instead; the character table has
        the column. No page errors.

   Usage: node scripts/check-stats-additions.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-additions.mjs */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

/* A localStorage for the recorder. */
const store = {
  _d: new Map(),
  getItem(k) { return this._d.has(k) ? this._d.get(k) : null; },
  setItem(k, v) { this._d.set(k, String(v)); },
  removeItem(k) { this._d.delete(k); },
  key(i) { return [...this._d.keys()][i] ?? null; },
  get length() { return this._d.size; },
  clear() { this._d.clear(); },
};
globalThis.localStorage = store;

const { AdaptiveModel, hesitationBand } = await mod("src/assets/js/engine/adaptive.js");
const { HESITATION_EDGES, TYPED_INSTEAD_TOP } = await mod("src/assets/js/engine/limits.js");
const { slowPairs, pairTriples, PRIOR } = await mod("src/assets/js/stats/slow-pairs.js");
const mv = await mod("src/assets/js/stats/measured-view.js");
const { errorsReport, paceText, MIN_PACE_RUNS } = await mod("src/assets/js/stats/reports-view.js");
const { fixedOf, leftIn, accuracySummary, MIN_FIX_ERRORS } = await mod("src/assets/js/stats/accuracy-view.js");
const { errorKinds, typedInstead } = await mod("src/assets/js/engine/error-kinds.js");
const { analyseRun } = await mod("src/assets/js/engine/metrics.js");
const ti = await mod("src/assets/js/engine/typed-instead.js");
const sw = await mod("src/assets/js/engine/slow-words.js");
const { hesitationOf, hesitationText, MIN_PRESSES } = await mod("src/assets/js/stats/key-hesitation.js");
const { keyNumbers, letterKeys } = await mod("src/assets/js/stats/key-numbers.js");
const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const { speedValue } = await mod("src/assets/js/util/speed-unit.js");

/* ------------------------------------------------------------------ */
console.log("\n## A. Pairs and triples count their timed presses");
{
  const m = new AdaptiveModel({}, { layout: "qwerty" });
  m.record(null, "t", true, null, null);
  m.record("t", "h", true, 200, null);
  m.record("t", "h", true, NaN, null);        // a press after a long pause: untimed
  m.record("t", "h", true, 3000, null);       // over two seconds: untimed
  m.record("t", "h", false, 100, null);
  const e = m.perBigram.th;
  chk(e.n === 4 && e.t === 2 && e.tMs === 300, "n counts every press, t only the timed ones, tMs their time", JSON.stringify(e));
  chk(near(e.tMs / e.t, 150) && e.sumMs / e.n < 150, "so the pair reads 150 ms a press, where sumMs / n read it fast", JSON.stringify(e));
  for (let i = 0; i < 300; i++) m.record("x", "y", true, i % 2 ? 100 : null, "w");
  const c = m.perBigram.xy, g = m.perTrigram.wxy;
  chk(near(c.n, 100) && c.t < c.n && near(c.tMs / c.t, 100, 1e-6), "at the cap the timed presses are scaled with the rest, and the time a press stays true", JSON.stringify(c));
  chk(g && near(g.n, 60) && g.t > 0 && near(g.tMs / g.t, 100, 1e-6), "triples the same, at their cap of 60", JSON.stringify(g));
  const old = new AdaptiveModel({ perBigram: { he: { n: 50, errors: 1, sumMs: 6000 } } }, { layout: "qwerty" });
  old.record("h", "e", true, 300, null);
  const he = old.perBigram.he;
  chk(he.t === 51 && he.tMs === 6300 && he.sumMs === 6300, "an entry from before is read as its n timed presses, as before, and counts on from there", JSON.stringify(he));
  const k = new AdaptiveModel({ perKey: { q: { n: 10, errors: 0, sumMs: 2000 } } }, { layout: "qwerty" });
  k.record(null, "q", true, 200, null);
  chk(k.perKey.q.t === 11 && near(k.perKey.q.tMs / k.perKey.q.t, 200), "a key's entry from before does not read as one long press (engine/weak-keys.js divides by t)", JSON.stringify(k.perKey.q));
}

/* ------------------------------------------------------------------ */
console.log("\n## B. Slowest letter pairs");
{
  /* The audit's synthetic typist: th fast, ce slow, rt error-prone, qu
     seen three times at 400 ms. */
  const m = new AdaptiveModel({}, { layout: "qwerty" });
  const feed = (ab, n, ms, errEvery = 0) => { for (let i = 0; i < n; i++) m.record(ab[0], ab[1], !(errEvery && i % errEvery === 0), ms + ((i * 37) % 40) - 20, null); };
  feed("th", 120, 120); feed("ce", 40, 260); feed("rt", 30, 180, 5); feed("qu", 3, 400);
  m.record("e", " ", true, 900, null); m.record(" ", "t", true, 900, null);
  const r = slowPairs(m.perBigram);
  chk(r.rows[0].ab === "ce", "ce, slow over 40 presses, tops the list", r.rows.map((x) => x.ab).join(","));
  chk(r.rows.findIndex((x) => x.ab === "qu") > 0, "qu, slower but seen three times, does not top it", r.rows.map((x) => `${x.ab}:${Math.round(x.shrunkMs)}`).join(" "));
  const qu = r.rows.find((x) => x.ab === "qu");
  chk(qu && near(qu.shrunkMs, (qu.ms * 3 + PRIOR * r.usual) / (3 + PRIOR), 2), "its time is pulled toward the usual pair time, with a prior of ten presses", JSON.stringify(qu));
  chk(r.rows.every((x) => !/\s/.test(x.ab)), "no pair with a space", r.rows.map((x) => JSON.stringify(x.ab)).join(","));
  chk(r.rows.every((x, i) => i === 0 || r.rows[i - 1].shrunkMs >= x.shrunkMs), "slowest first");
  const rt = r.rows.find((x) => x.ab === "rt");
  chk(rt && near(rt.errorRate, 6 / 30), "each row keeps its error rate and presses", JSON.stringify(rt));
  const tri = { eth: { n: 20, errors: 0, sumMs: 4000, t: 20, tMs: 4000 }, nth: { n: 10, errors: 0, sumMs: 1500, t: 10, tMs: 1500 }, the: { n: 50, errors: 0, sumMs: 5000, t: 50, tMs: 5000 }, " th": { n: 30, errors: 0, sumMs: 3000, t: 30, tMs: 3000 }, ath: { n: 1, errors: 0, sumMs: 900, t: 1, tMs: 900 } };
  const t = pairTriples(tri, "th");
  chk(JSON.stringify(t.map((x) => x.abc)) === JSON.stringify(["eth", "nth"]), "a pair's triples end in it, slowest first, with two timed presses or more and no space", JSON.stringify(t));
  chk(slowPairs({}).rows.length === 0 && slowPairs(null).rows.length === 0, "nothing typed: no rows");
}

/* ------------------------------------------------------------------ */
console.log("\n## C. Measured speed, its band and its sentence");
{
  const now = Date.parse("2026-11-30T12:00:00");
  const day = (k) => new Date(now - k * 86400000).toISOString().slice(0, 10);
  const prof = (fn, days = 42, step = 3) => {
    const d = {};
    for (let k = days; k >= 0; k -= step) d[day(k)] = { "qwerty|keyboard": [0, fn(k), 0, 0, {}] };
    return { skill: { tracks: { "qwerty|keyboard": { cur: { l: 15, w: fn(0), x: 0, at: 0, p: [0, 0, 0, 0] } } }, days: d, peak: 15 }, sessions: [] };
  };
  const rising = prof((k) => 78 - k * 0.12 + ((k * 7) % 3) * 0.2);
  const read = mv.measuredReadings(rising, now);
  chk(read.track === "qwerty|keyboard" && read.points.length === 15, "the readings of the track typed most, oldest first", `${read.track} ${read.points.length}`);
  const series = mv.measuredSeries(read.points, now);
  const mid = series.find((x) => x.v != null && x.lo != null);
  chk(series.length === 43 && mid && mid.lo < mid.v && mid.v < mid.hi, "a point for every day from the first reading, the line in a band", `${series.length} ${JSON.stringify(mid)}`);
  const trend = mv.trendOf(read.points, now);
  chk(trend.state === "up" && trend.weeks === 6, "a clear rise over six weeks reads as up", JSON.stringify(trend));
  const p = mv.rankProjection(trend, rising.skill.tracks["qwerty|keyboard"].cur.w, 15);
  const gap = 80 - 78;
  chk(p && p.rank === "Platoon Leader" && p.lo === Math.max(1, Math.round(gap / ((trend.slope + trend.se) * 7))) && p.hi === Math.round(gap / ((trend.slope - trend.se) * 7)), "the weeks to the next rank are its floor's gap over the slope, more and less one standard error", JSON.stringify(p));
  const line = mv.trendLine(trend, 78, 15);
  chk(line === `Rising over the last 6 weeks: at this pace, about ${p.lo} to ${p.hi} weeks to Platoon Leader.` || line === `Rising over the last 6 weeks: at this pace, about ${p.lo} weeks to Platoon Leader.`, "one sentence, a range, never a date", line);
  chk(mv.rankCardWeeks(trend, 78, 15) === `, in about ${p.lo} to ${p.hi} weeks at this pace` || mv.rankCardWeeks(trend, 78, 15) === `, in about ${p.lo} weeks at this pace`, "the rank card says the same", mv.rankCardWeeks(trend, 78, 15));
  const flat = prof((k) => 60 + ((k * 7) % 5) * 0.8 - 1.6);
  const tf = mv.trendOf(mv.measuredReadings(flat, now).points, now);
  chk(tf.state === "steady" && mv.trendLine(tf, 60, 13) === "Holding steady over the last 6 weeks. A few minutes of Practice weak keys most days is the surest way up.", "no clear slope: Holding steady, with one kind next step", mv.trendLine(tf, 60, 13));
  chk(mv.rankCardWeeks(tf, 60, 13) === "", "and the rank card says no time");
  const falling = prof((k) => 50 + k * 0.2);
  const td = mv.trendOf(mv.measuredReadings(falling, now).points, now);
  chk(td.state === "down" && /^A little slower than 6 weeks ago\./.test(mv.trendLine(td, 50, 11)), "a clear fall is said as one, not as holding steady", mv.trendLine(td, 50, 11));
  const few = prof((k) => 70 - k * 0.3, 14, 2);
  chk(mv.trendLine(mv.trendOf(mv.measuredReadings(few, now).points, now), 70, 15) === "", "under four weeks of readings: no sentence at all");
  const slow = prof((k) => 40 - k * 0.002 + ((k * 7) % 2) * 0.0001, 42, 3);
  const ts = mv.trendOf(mv.measuredReadings(slow, now).points, now);
  chk(ts.state !== "up" || mv.rankProjection(ts, 40, 9) === null, "a rise that would take over a year names no weeks", JSON.stringify(ts));
  chk(mv.rankProjection(trend, 78, 32) === null, "Legend has no next rank, so no weeks");
  chk(mv.measuredReadings({ skill: { tracks: {}, days: {} } }, now).points.length === 0, "no level yet: no readings, and Progress opens on All runs");
}

/* ------------------------------------------------------------------ */
console.log("\n## D. Early and late: speed");
{
  const run = (eh, i) => ({ at: new Date(Date.now() - i * 3600000).toISOString(), mode: "time", wpm: 60, acc: 97, chars: 300, eh });
  const p = { sessions: [run([150, 4, 138, 7], 1), run([160, 3, 150, 6], 2), run([140, 5, 141, 4], 3), run([150, 4, 140, 5], 4), run([150, 4, 141, 5], 5)] };
  const r = errorsReport(p, "30");
  const want = (138 + 150 + 141 + 140 + 141) / (150 + 160 + 140 + 150 + 150) - 1;
  chk(near(r.pace, want), "the second half's keys against the first's, summed over the runs", `${r.pace} ${want}`);
  chk(paceText(r.pace) === `${Math.round(Math.abs(want) * 100)}% slower`, "said as a share, slower or faster", paceText(r.pace));
  const four = { sessions: p.sessions.slice(0, MIN_PACE_RUNS - 1).map((s) => ({ ...s, eh: [400, 1, 380, 1] })) };
  chk(errorsReport(four, "30").pace === null && paceText(null) === "None yet", `under ${MIN_PACE_RUNS} runs: none yet`);
  chk(paceText(0.01) === "The same pace" && paceText(0.034) === "3% faster", "within 2%, the same pace");
}

/* ------------------------------------------------------------------ */
console.log("\n## E. Mistakes fixed");
{
  const runs = [{ errors: 10, cs: [100, 1, 0, 1] }, { errors: 8, cs: [90, 0, 0, 0] }, { errors: 4, cs: [50, 3, 2, 1] }, { errors: 5 }];
  const f = fixedOf(runs);
  chk(f && f.errors === 22 && f.left === 2 + 0 + 4 && f.fixed === 16 && near(f.share, 16 / 22), "wrong keys against those still wrong at the end, each run held to its wrong keys, runs without cs left out", JSON.stringify(f));
  chk(fixedOf([{ errors: MIN_FIX_ERRORS - 1, cs: [1, 0, 0, 0] }]) === null, `under ${MIN_FIX_ERRORS} mistakes: none yet`);
  chk(leftIn(3, [10, 2, 0, 5]) === 3 && leftIn(3, null) === null, "one run's left in, held to its wrong keys");
  const sessions = Array.from({ length: 6 }, (_, i) => ({ at: `2026-11-0${i + 1}T10:00:00Z`, mode: "time", wpm: 60, acc: 97, chars: 200, errors: 5, cs: [195, 1, 0, 0] }));
  chk(accuracySummary(sessions).fixed && accuracySummary(sessions).fixed.fixed === 24, "Accuracy reads it over the last 30 runs", JSON.stringify(accuracySummary(sessions).fixed));
}

/* ------------------------------------------------------------------ */
/* A keystroke log: [key, ms since the last]. */
const BS = String.fromCharCode(1);
function logOf(text, { ms = 100, pause = {}, slip = null } = {}) {
  const log = [];
  let first = true;
  const words = text.split(" ");
  words.forEach((w, wi) => {
    [...w].forEach((c, ci) => {
      let d = first ? 0 : ci === 0 ? (pause[wi] || ms) : ms;
      first = false;
      if (slip && slip.word === wi && slip.at === ci) { log.push([slip.key, d]); log.push([BS, ms]); d = ms; }
      log.push([c, d]);
    });
    if (wi < words.length - 1) log.push([" ", ms]);
  });
  return log;
}

console.log("\n## F. What you type instead");
{
  const text = "the cat sat on the mat";
  const run = errorKinds(logOf(text, { slip: { word: 0, at: 2, key: "r" } }), text, { layout: "qwerty" });
  chk(JSON.stringify(run.tx) === JSON.stringify([["e", "r", 1]]), "r typed in e's place, read from the log", JSON.stringify(run.tx));
  const missed = errorKinds(logOf("ab cd ef gh ij kl", { slip: { word: 1, at: 0, key: "d" } }), "ab cd ef gh ij kl", { layout: "qwerty" });
  chk(!missed.tx, "a letter left out (the next one typed first) is not counted as a key in another's place", JSON.stringify(missed.tx));
  chk(typedInstead([{ exp: "a", ch: "s" }, { exp: "a", ch: "s" }, { exp: " ", ch: "x" }, { exp: "b", ch: "b" }], [0, 0, 6, 6]).length === 1, "only one character each way, never a space");
  const many = Array.from({ length: TYPED_INSTEAD_TOP + 2 }, (_, i) => ["e", String.fromCharCode(102 + i), i + 1]);
  const map = ti.addTyped({}, many);
  chk(Object.keys(map.e).length === TYPED_INSTEAD_TOP && map.e[String.fromCharCode(102 + TYPED_INSTEAD_TOP + 1)] === TYPED_INSTEAD_TOP + 2, `each key keeps the ${TYPED_INSTEAD_TOP} typed most`, JSON.stringify(map.e));
  const both = ti.typedFor({ e: { r: 4, E: 2 }, E: { R: 3, e: 1 } }, "e", { also: "E" });
  chk(JSON.stringify(both.rows) === JSON.stringify([{ ch: "r", n: 4 }, { ch: "R", n: 3 }]), "a letter key shows both its cases, and not the case of itself", JSON.stringify(both));
  chk(ti.typedText(both.rows) === "r 4, R 3", "in words: r 4, R 3", ti.typedText(both.rows));
  chk(ti.trimTyped({ "ab": { x: 1 }, a: { bc: 2, b: "3", c: 0 } }).a === undefined || JSON.stringify(ti.trimTyped({ "ab": { x: 1 }, a: { bc: 2, b: 3, c: 0 } })) === JSON.stringify({ a: { b: 3 } }), "anything that is not one character, or not a count, is dropped");
}

/* ------------------------------------------------------------------ */
console.log("\n## G. Slow words");
{
  const text = "the cat sat on the mat and ran far away from home";
  const words = analyseRun(logOf(text, { ms: 100, pause: { 5: 900 } }), text).words;
  chk(words[0].lead === null && words[1].lead === 100 && words[5].lead === 900, "each word knows the pause before it; the first word has none", words.map((w) => w.lead).join(","));
  const r = sw.runSlowWords(words);
  chk(r.median === 100 && r.slow.length === 1 && r.slow[0].word === "mat" && r.slow[0].ratio === 9, "a pause of twice the run's median or more, and 200 ms over it, is slow", JSON.stringify(r.slow));
  chk(r.quick.includes("cat") && !r.quick.includes("mat") && !r.quick.includes("the") === false, "the rest, typed cleanly at the usual pace, are quick", JSON.stringify(r.quick));
  const short = sw.runSlowWords(analyseRun(logOf("a b c d e", { pause: { 3: 900 } }), "a b c d e").words);
  chk(!short.slow.length && !short.quick.length, `under ${sw.MIN_STARTS} timed word starts, nothing is called slow or quick`);
  const brk = sw.runSlowWords(analyseRun(logOf(text, { ms: 100, pause: { 5: 9000 } }), text).words);
  chk(!brk.slow.length, "a pause of more than three seconds is a break, not a hesitation", JSON.stringify(brk.slow));
  const full = errorKinds(logOf(text, { ms: 100, pause: { 5: 900 } }), text, { layout: "qwerty" });
  chk(full.sw && full.sw.slow[0].word === "mat", "the run's end reads them with the kinds of error, from one walk of the log");
}

/* ------------------------------------------------------------------ */
console.log("\n## H. Key hesitation");
{
  chk(hesitationBand(99) === 0 && hesitationBand(100) === 1 && hesitationBand(499) === 4 && hesitationBand(1999) === 5, "six bands, edged at " + HESITATION_EDGES.join(", ") + " ms");
  const m = new AdaptiveModel({}, { layout: "qwerty" });
  for (const ms of [90, 120, 120, 160, 400, 700]) m.record(null, "k", true, ms, null);
  m.record(null, "k", true, null, null);
  const d = m.perCharDetail.k;
  chk(d.h0 === 1 && d.h1 === 2 && d.h2 === 1 && !d.h3 && d.h4 === 1 && d.h5 === 1, "each timed press counts in its band; an untimed one in none", JSON.stringify(d));
  const saved = m.serializeForSave().additive.perCharDetail.k;
  chk(saved.h1 === 2 && saved.h5 === 1, "the bands ride with the counts handed to the recorder", JSON.stringify(saved));
  m.record(null, "k", true, 130, null);
  const again = m.serializeForSave().additive.perCharDetail.k;
  chk(again.h1 === 1 && !again.h0 && !again.h5, "only what moved since the last save", JSON.stringify(again));
  const h = hesitationOf([0, 10, 20, 10, 5, 5]);
  /* Half of 50 is 25: 10 under 150 ms, and 15 of the 20 from 150 to 225,
     so 150 + 75 x 15/20 = 206, about 210. Twice that is 412.5: 87.5/150
     of the 5 from 350 to 500, and the 5 from 500. */
  chk(h && h.presses === 50 && h.median === 210 && near(h.rate, (5 * (87.5 / 150) + 5) / 50, 1e-9), "the median from the bands, and the share at twice it or more", JSON.stringify(h));
  chk(hesitationText([0, 10, 20, 10, 5, 5]) === "median 210 ms, hesitates 1 in 6", "in words", hesitationText([0, 10, 20, 10, 5, 5]));
  chk(hesitationText([0, 20, 20, 0, 0, 0]) === "median 150 ms, rarely hesitates", "under one in 50: rarely");
  chk(hesitationOf([0, 5, 5, 5, 0, 0]) === null && MIN_PRESSES === 30, `under ${MIN_PRESSES} presses in the bands: nothing`);
  const keys = letterKeys(keyNumbers({ z: { n: 40, errors: 0, sumMs: 4000, t: 40, tMs: 4000, h1: 30, h5: 1 }, Z: { n: 10, errors: 0, sumMs: 3000, t: 10, tMs: 3000, h3: 9 } }));
  chk(JSON.stringify(keys.z.hist) === JSON.stringify([0, 30, 0, 9, 0, 1]), "a letter key's bands add both its cases", JSON.stringify(keys.z.hist));
}

/* ------------------------------------------------------------------ */
console.log("\n## F, G, H. The recorder keeps them");
{
  store.clear();
  storage.migrate();
  const id = profiles.getActive().id;
  const model = new AdaptiveModel(profiles.getActive(), { layout: "qwerty" });
  for (let i = 0; i < 6; i++) model.record(null, "e", i > 0, 120, null);
  const text = "the cat sat on the mat and ran far away from home";
  const kinds = errorKinds(logOf(text, { ms: 100, pause: { 5: 900 }, slip: { word: 0, at: 2, key: "r" } }), text, { layout: "qwerty" });
  const result = (over = {}) => ({ mode: "words", wpm: 60, raw: 62, accuracy: 97, consistency: 80, chars: 50, correctChars: 48, errors: 1, ms: 30000, target: text, errorKinds: kinds, ...over });
  recordSession(result(), model.serializeForSave(), null, { modelOwner: id });
  let p = profiles.getActive();
  chk(JSON.stringify(p.typedInstead) === JSON.stringify({ e: { r: 1 } }), "what was typed in e's place is in the profile", JSON.stringify(p.typedInstead));
  chk(JSON.stringify(p.typedInsteadDay) === JSON.stringify({ e: { r: Math.floor(Date.parse(p.sessions[0].at) / 86400000) } }), "and the day it was last typed there (release 272)", JSON.stringify(p.typedInsteadDay));
  chk(p.perCharDetail.e && p.perCharDetail.e.h1 === 6, "the key's bands are added on save", JSON.stringify(p.perCharDetail.e));
  chk(p.slowWords && p.slowWords.mat && p.slowWords.mat.n === 1 && p.slowWords.mat.s === 9 && !p.slowWords.mat.c, "the slow word is kept, with its pause as a multiple of the run's", JSON.stringify(p.slowWords));
  chk(!(p.sessions[0].tx || p.sessions[0].sw), "the run itself keeps neither: no word goes on a run");
  const quick = errorKinds(logOf(text, { ms: 100 }), text, { layout: "qwerty" });
  for (let i = 0; i < 3; i++) recordSession(result({ errorKinds: quick }), null, null, {});
  p = profiles.getActive();
  chk(!p.slowWords.mat && p.slowRetired && p.slowRetired.mat > 0, "typed quickly and cleanly three times, it leaves the list, and the time is kept for sync", JSON.stringify(p.slowRetired));
  recordSession(result(), null, { own: true }, {});
  p = profiles.getActive();
  chk(p.slowWords.mat && p.slowWords.mat.c === 1, "a word of one's own text is marked, so sync keeps it on the device", JSON.stringify(p.slowWords.mat));
  recordSession(result({ suspect: true }), null, null, {});
  chk(profiles.getActive().slowWords.mat.n === 1, "a flagged run adds no slow word");
  profiles.resetAdaptiveModel();
  chk(JSON.stringify(profiles.getActive().typedInstead) === "{}" && JSON.stringify(profiles.getActive().typedInsteadDay) === "{}", "Reset adaptive model clears what you type instead, and its days, with the rest of the key model");
}

/* ------------------------------------------------------------------ */
console.log("\n## I. The card's line, and the guide");
{
  /* util/results-verdict.js: the gain is the difference of the two figures
     the card shows, so the reader's own subtraction gives it (165.00 less
     94.51 is 70.49, where the unrounded figures gave 70.48). */
  const { gainOver } = await import(pathToFileURL(resolve(ROOT, "src/assets/js/util/results-verdict.js")).href);
  const gain = (exact, prev, unit) => { const g = gainOver(exact, prev, unit, 2); return g && `${g.gap} ${g.rest}`; };
  chk(gain(70.43, 68, "wpm") === "2.43 wpm faster than your old best, 68.00 wpm", "2.43 wpm faster than your old best, 68.00 wpm: the gain, then what it beat", gain(70.43, 68, "wpm"));
  chk(gain(164.996, 94.514, "wpm") === "70.49 wpm faster than your old best, 94.51 wpm", "and the two figures shown give the gain shown", gain(164.996, 94.514, "wpm"));
  chk(gain(70.43, 68, "cpm") === "12.15 cpm faster than your old best, 340.00 cpm", "in cpm, from the figures in cpm", gain(70.43, 68, "cpm"));
  const src = readFileSync(resolve(ROOT, "src/assets/js/pages/practice-boot.js"), "utf8");
  chk(/gainOver\(exactWpm\(r\), Number\(meta\.prevBest\), unitNow\)/.test(src) && !/id="tt-best-gain">, /.test(src) && /againstUsual\(exactWpm\(r\), middleOf\(speeds\), unitNow\)/.test(src), "the card writes it so, and the line against your usual");
  /* The Stats topic is one article for each report (parts of the guide, src/guide.md), so the words are looked for in the parts of that topic. */
  const statsMap = (await import(pathToFileURL(resolve(ROOT, "scripts/lib/guide/map/stats.mjs")).href)).default;
  const guide = statsMap.groups.flatMap((g) => g.articles).map((a) => pageSource(`src/_includes/partials/guide/${a.part || a.slug}.md`)).join("\n");
  for (const words of ["Slowest letter pairs", "holding steady", "Mistakes fixed", "Speed, second half", "Typed instead", "hesitates", "**Slow** shows"]) chk(guide.includes(words), `the guide says "${words}"`);
}

/* ------------------------------------------------------------------ */
const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(no BASE_URL: the browser half, J and K, is skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce", timezoneId: "UTC" });
  /* The page's clock starts at noon on November 18, 2026 (UTC) and runs
     on from there, so the runs typed have their time and no check turns
     on today's date. */
  await ctx.clock.setSystemTime(new Date("2026-11-18T12:00:00Z"));
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));

  console.log("\n## J. The results card");
  async function typeRun(delay, { slip = false } = {}) {
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    for (let i = 0; i < t.length; i++) {
      if (slip && i === 2) { await p.keyboard.type(t[i] === "x" ? "q" : "x", { delay }); await p.keyboard.press("Backspace"); }
      await p.keyboard.type(t[i], { delay });
    }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    await p.waitForTimeout(400);
    return p.evaluate(() => ({
      pr: (document.querySelector("#tt-results .results__pr") || {}).textContent || "",
      gain: (document.getElementById("tt-best-gain") || {}).textContent || "",
      usual: (document.getElementById("tt-verdict") || {}).textContent || "",
      under: (document.getElementById("tt-compare-best") || {}).textContent || "",
      fixed: (document.querySelector('#results-chars [data-chars="fixed"]') || { closest: () => ({ textContent: "" }) }).closest(".run-detail__stat").textContent.trim(),
      speed: (document.querySelector("#tt-results .results__title-num") || {}).textContent || "",
    }));
  }
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  const one = await typeRun(110, { slip: true });
  chk(one.pr === "Your first result" && !one.gain && !one.usual, "a first run of a setup says Your first result, with nothing it beat", JSON.stringify(one));
  chk(one.fixed === "1 fixed", "Details: the characters say how many mistakes were fixed", JSON.stringify(one));
  const two = await typeRun(160);
  const best1 = await p.evaluate(async () => { const pr = (await import("/assets/js/profiles.js")).getActive(); return Object.values(pr.testBests || {}).map((b) => (b.nc != null && b.ms > 0 ? b.nc / 5 / (b.ms / 60000) : b.wpm)); });
  chk(!two.pr && !two.usual && two.under.endsWith(`under your best of ${(Math.round(Math.round(Math.max(...best1) * 100 * 1e6) / 1e6) / 100).toFixed(2)}`), "a slower second run has nothing usual to be told against yet, and Compared with you says how far under the best it was", JSON.stringify(two));
  const three = await typeRun(60);
  const recs = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions.slice(0, 3).map((s) => ({ wpm: s.wpm, exact: s.nc / 5 / (s.ms / 60000) })));
  /* The two speeds as the card shows them, to two places, and the gain between those. */
  const two2 = (x) => (Math.round(Math.round(x * 100 * 1e6) / 1e6) / 100).toFixed(2);
  /* Both exact, as the best keeps the run's characters (release 257). */
  const want = `${two2(Number(two2(recs[0].exact)) - Number(two2(recs[2].exact)))} wpm faster than your old best, ${two2(recs[2].exact)} wpm`;
  chk(three.pr === "New personal best" && three.gain === want, "a new best says what it beat, with no comma standing alone: the gain and the old best", `${JSON.stringify(three)} want ${want}`);
  const four = await typeRun(130);
  chk(/^(\d+\.\d\d wpm (under|over) your usual, \d+\.\d\d wpm|About your usual)$/.test(four.usual), "with three runs of the setup before it, the line says how far it was from your usual", JSON.stringify(four));

  console.log("\n## K. Stats");
  /* The new measures, written into the profile as the recorder and the
     skill model write them. */
  await p.evaluate(async () => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => {
      const now = Date.now();
      const day = (k) => { const d = new Date(now - k * 86400000); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
      pr.skill = pr.skill || { tracks: {}, days: {}, peak: 0 };
      pr.skill.tracks = { "qwerty|keyboard": { cur: { l: 15, w: 78, x: 1200, at: Math.floor(now / 60000), p: [500, 300, 300, 100] } } };
      pr.skill.days = {};
      for (let k = 42; k >= 0; k -= 3) pr.skill.days[day(k)] = { "qwerty|keyboard": [1200, 78 - k * 0.12 + ((k * 7) % 3) * 0.2, 15, 0, {}] };
      pr.perBigram = { th: { n: 100, errors: 2, sumMs: 12000, t: 100, tMs: 12000 }, ce: { n: 40, errors: 1, sumMs: 10400, t: 40, tMs: 10400 }, qu: { n: 3, errors: 0, sumMs: 1200, t: 3, tMs: 1200 }, "e ": { n: 100, errors: 0, sumMs: 90000, t: 100, tMs: 90000 } };
      pr.perTrigram = { ace: { n: 20, errors: 0, sumMs: 6000, t: 20, tMs: 6000 }, nce: { n: 10, errors: 0, sumMs: 2000, t: 10, tMs: 2000 } };
      pr.perCharDetail = { ...(pr.perCharDetail || {}), e: { n: 200, errors: 6, sumMs: 30000, t: 200, tMs: 30000, h0: 2, h1: 60, h2: 100, h3: 20, h4: 10, h5: 8, lastSeen: now, lastError: now } };
      pr.typedInstead = { e: { r: 12, w: 3 }, E: { R: 2 } };
      pr.slowWords = { their: { n: 3, s: 7.5, last: now, since: now }, about: { n: 1, s: 2.2, last: now - 86400000, since: now } };
      /* J typed four runs; Speed, second half needs five (MIN_PACE_RUNS),
         so a fifth, a minute before the oldest. */
      const last = pr.sessions[pr.sessions.length - 1];
      if (pr.sessions.length < 5) pr.sessions.push({ ...last, id: last.id + "-5", at: new Date(Date.parse(last.at) - 60000).toISOString() });
      pr.sessions = pr.sessions.map((s, i) => ({ ...s, cs: [40, 0, 0, i === 0 ? 1 : 0], errors: 6, eh: [200, 3, 190, 4] }));
      return pr;
    });
  });
  await p.goto(B + "/stats/#letters-and-words", { waitUntil: "networkidle" });
  await p.waitForSelector("#slow-pairs .slow-pairs__list", { timeout: 15000 });
  const pairs = await p.evaluate(() => ({
    rows: [...document.querySelectorAll("#slow-pairs .slow-pairs__row")].map((r) => r.querySelector(".slow-pairs__pair").textContent),
    ticks: document.querySelectorAll("#slow-pairs .fig-bar u").length, show: [...document.querySelectorAll("#slow-pairs .slow-pairs__list > li")].filter((li) => !li.hidden).length,
    /* The chart is gone: no svg but the heading's info icon. */
    svg: !!document.querySelector("#bigram-chord-section svg:not(.icon)"),
    note: document.getElementById("pairs-note").textContent,
    head: document.getElementById("bigram-chord").textContent,
  }));
  chk(pairs.head === "Slowest letter pairs" && !pairs.svg && pairs.rows[0] === "ce" && !pairs.rows.includes("e ") && pairs.ticks === pairs.rows.length && pairs.show === Math.min(6, pairs.rows.length), "Slowest letter pairs: a list, no chart, the slowest first, no space, a bar with a tick at the usual for each, six at first", JSON.stringify(pairs));
  const btn = p.locator("#slow-pairs .slow-pairs__row[aria-controls]").first();
  await btn.click();
  const open = await p.evaluate(() => { const b = document.querySelector("#slow-pairs .slow-pairs__row[aria-controls]"); const l = document.getElementById(b.getAttribute("aria-controls")); return { exp: b.getAttribute("aria-expanded"), hidden: l.hidden, items: [...l.querySelectorAll("kbd")].map((k) => k.textContent) }; });
  chk(open.exp === "true" && !open.hidden && JSON.stringify(open.items) === JSON.stringify(["ace", "nce"]), "pressing a pair opens the triples that end in it, slowest first", JSON.stringify(open));
  /* The heading's tabindex=-1 (a link's landing) is no Tab stop. */
  chk((await p.locator('#bigram-chord-section [tabindex]:not([tabindex="-1"])').count()) === 0, "no tab stops but the pairs' own buttons");

  await p.click('#word-list-kind [data-words="slow"]');
  const words = await p.evaluate(() => ({
    pressed: document.querySelector('#word-list-kind [data-words="slow"]').getAttribute("aria-pressed"),
    missedHidden: document.getElementById("missed-words-list").hidden,
    rows: [...document.querySelectorAll("#slow-words-list .slow-words__word")].map((w) => w.textContent),
    sub: (document.querySelector("#slow-words-list .glist__sub") || {}).textContent,
    href: document.getElementById("word-list-practice").getAttribute("href"),
  }));
  chk(words.pressed === "true" && words.missedHidden && JSON.stringify(words.rows) === JSON.stringify(["their", "about"]) && words.sub === "2.5 times your usual pause" && words.href === "/practice/?practice=slow", "Slow: the slow words, slowest first, with their usual pause, and Practice these starts them", JSON.stringify(words));

  await p.goto(B + "/stats/#progress", { waitUntil: "networkidle" });
  await p.waitForSelector("#measured-svg .lc-line", { timeout: 15000 });
  const prog = await p.evaluate(() => ({
    pressed: document.querySelector('#speed-kind [data-kind="measured"]').getAttribute("aria-pressed"),
    band: document.querySelectorAll("#measured-svg .lc-band").length,
    line: document.getElementById("measured-line").textContent,
    runsHidden: document.getElementById("speed-runs").hidden,
    rows: document.querySelectorAll("#measured-rows tr").length,
  }));
  chk(prog.pressed === "true" && prog.band > 0 && prog.runsHidden && prog.rows === 15, "Progress opens on Measured: a line in a band, and a table of the readings", JSON.stringify(prog));
  chk(/^Rising over the last 6 weeks: at this pace, about \d+( to \d+)? weeks? to Platoon Leader\.$/.test(prog.line), "one sentence: the weeks to the next rank, as a range", prog.line);
  await p.click('#speed-kind [data-kind="runs"]');
  const runs = await p.evaluate(() => ({ m: document.getElementById("speed-measured").hidden, r: document.getElementById("speed-runs").hidden }));
  chk(runs.m && !runs.r, "All runs shows the views by run, day, week and month", JSON.stringify(runs));
  await p.waitForFunction(() => /at this pace$/.test((document.querySelector("[data-rank-own-next]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
  const rank = await p.evaluate(() => (document.querySelector("[data-rank-own-next]") || {}).textContent || "");
  chk(/^Platoon Leader at 80 wpm, in about \d+( to \d+)? weeks? at this pace$/.test(rank), "the rank card's next rank carries the same weeks", rank);
  const acc = await p.evaluate(() => ({ v: document.querySelector('[data-acc="fixed"]').textContent, s: document.querySelector('[data-acc="fixedSub"]').textContent }));
  chk(/^\d+%$/.test(acc.v) && /^\d+ fixed, \d+ left in\.$/.test(acc.s), "Accuracy: Mistakes fixed, with fixed and left in", JSON.stringify(acc));

  await p.goto(B + "/stats/#errors", { waitUntil: "networkidle" });
  const pace = await p.evaluate(() => ({ v: document.querySelector('[data-halves="pace"]').textContent, s: document.querySelector('[data-halves="paceSub"]').textContent }));
  chk(pace.v === "5% slower" && pace.s === "Than in the first half.", "Errors: Speed, second half", JSON.stringify(pace));

  await p.goto(B + "/stats/#keys-and-fingers", { waitUntil: "networkidle" });
  await p.waitForSelector("#kb-svg rect[data-ch]", { timeout: 15000 });
  await p.locator('#kb-svg rect[data-ch="e"]').first().click({ force: true });
  const key = await p.evaluate(() => ({ h: (document.querySelector("[data-key-hesitation]") || {}).textContent, t: (document.querySelector("[data-key-typed]") || {}).textContent }));
  chk(/^Median \d+ ms, hesitates 1 in \d+\.$/.test(key.h || "") && key.t === "Typed instead: r 12, w 3, R 2.", "a key's detail: its hesitation and what is typed in its place", JSON.stringify(key));
  await p.goto(B + "/stats/#character-report", { waitUntil: "networkidle" });
  await p.waitForSelector("#char-table-host table", { timeout: 15000 });
  const table = await p.evaluate(() => ({ head: [...document.querySelectorAll("#char-table-host th")].map((t) => t.textContent.trim()), cells: [...document.querySelectorAll("#char-table-host td")].map((t) => t.textContent.trim()) }));
  chk(table.head.includes("Typed instead") && table.cells.includes("r 12, w 3"), "the character table has the column", JSON.stringify(table.head));
  chk(errs.length === 0, "no page errors", errs.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
