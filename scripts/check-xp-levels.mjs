#!/usr/bin/env node
/* XP and levels, simulated (the owner's request of 8 November 2026: "Be
   sure to simulate profiles running through each xp level to ensure
   that system is working", after a Stats section whose solid keys and
   mastered words did not look right). notes/xp-all-lists.md says what
   was found and decided.

   Deterministic: a made-up typist (scripts/xp-model/sim.mjs, seeded)
   types every run, and the site's own modules do everything else, in
   Node, with a localStorage stand-in: the recorder (engine/session-
   recorder.js) and the profile store, the skill model (engine/
   skill.js), the results card's line (stats/xp-view.js), what the stats
   page says (stats/skill-view.js, skillLines), and the public profile
   (engine/public-summary.js, lib/og/u-meta.js). No copies of any rule.

   The profiles:
     1. QWERTY, keyboard, English 1k: 3 wpm for a while (level 1), then
        a climb through every level to about 205 wpm (level 42), a
        plateau, and a slide back down. Every ninth run is full of
        mistakes, every eleventh is assisted, every thirteenth lasts
        20 seconds, every seventeenth 8.
     2. Dvorak, keyboard, every kind of list: English 1k and 5k, code,
        numbers, Spanish, capitals and books, climbing.
     3. QWERTY on a touch screen, slower, beside some keyboard runs.
     4. Colemak, keyboard, English with Russian runs in between.

   After every run:
     A. The track: layout, kind of input and alphabet.
     B. What does not count: an assisted run and one under 10 seconds
        change nothing; one under 30 seconds sets no pace.
     C. The level: its band, the next floor, the hold (the larger of 2
        wpm and 3% of the speed), and nothing until the table has enough
        presses.
     D. The card: the change it shows is the table after the run less the
        table before it, read the same way; its words agree.
     E. Solid keys and mastered words: the stats page's counts are the
        engine's, key by key and word by word, by the rule the page
        states.
     F. Stats and the public profile show the level and measured speed the engine
        stored, on the track the engine shows.
   And over each profile:
     G. Every band from level 1 to the top is reached, levels climb and
        fall with the typist, a plateau holds still (at 60 wpm with
        mistakes in some runs; at 120 and 200 wpm, steady), and the
        counts of E grow toward each next level.
     H. Every list counts; another list's language does not move the
        reading until it is the one typed most; Russian has a track of
        its own and leaves the Latin one alone.
     I. Old profiles: a track stored before this change is read, kept and
        fed; nothing is lost.
   Browser half (with BASE_URL): the profiles above, put in a real
   browser, on /stats/ and in the Stats dialog over the practice page:
   the page says exactly what skillLines says for them, with the same
   word lists; and /u/, when this build has it.

   Usage: node scripts/check-xp-levels.mjs                     (Node half)
          BASE_URL=http://127.0.0.1:8765 npm run xp-levels      (both) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const B = (process.env.BASE_URL || "").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
/* Many checks a run: each kind is counted, and its first few failures
   kept, then said once. */
const tally = new Map();
function every(label, ok, detail) {
  const t = tally.get(label) || { n: 0, bad: [] };
  t.n++;
  if (!ok && t.bad.length < 3) t.bad.push(detail);
  if (!ok) t.failed = (t.failed || 0) + 1;
  tally.set(label, t);
}
function report(prefix = "") {
  for (const [label, t] of tally) chk(!t.failed, `${prefix}${label} (${t.n.toLocaleString("en-US")} checks)`, t.failed ? `${t.failed} failed: ${t.bad.map((x) => JSON.stringify(x)).join(" | ")}` : "");
  tally.clear();
}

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
globalThis.window = globalThis.window || globalThis;
if (typeof globalThis.CustomEvent !== "function") globalThis.CustomEvent = class extends Event { constructor(t, o) { super(t); this.detail = o && o.detail; } };

const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const { buildSummary } = await mod("src/assets/js/engine/public-summary.js");
const { setReferenceWords, referenceFor } = await mod("src/assets/js/engine/skill-ref.js");
const K = await mod("src/assets/js/engine/skill.js");
const { xpResultHtml, trackLabel, speedChange, effSpeed } = await mod("src/assets/js/stats/xp-view.js");
const { speedValue, speedUnit } = await mod("src/assets/js/util/speed-unit.js");
const { skillLines, listsFor } = await mod("src/assets/js/stats/skill-view.js");
const { levelWords } = await mod("lib/og/u-meta.js");
const S = await mod("scripts/xp-model/sim.mjs");

const words = (id) => { const j = JSON.parse(readFileSync(resolve(ROOT, `src/data/words/${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };
const LISTS = new Map();
for (const id of ["en-1k", "en-5k", "es-1k", "ru-1k", "code-js", "numbers", "capitals"]) LISTS.set(id, words(id));
for (const l of ["en", "es", "ru"]) setReferenceWords(l, LISTS.get(`${l}-1k`));
/* A page of a book, for a run that drew from no list. */
const BOOK = "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity.".split(" ");
/* The names the stats page reads from its own markup (stats.njk,
   mode-bests-names), from the same two data files. */
const listData = async (f) => { const m = await mod(`src/_data/${f}.js`); return typeof m.default === "function" ? m.default() : m.default; };
const LIST_NAMES = new Map([...(await listData("wordlists")), ...(await listData("wordlistsHidden"))].map((l) => [l.id, l.name]));
const listName = (id) => LIST_NAMES.get(id) || id;

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fresh = () => { store.clear(); storage.migrate(); profiles.getActive(); };

/* The typists. A Cyrillic key is timed from where it sits on the
   Russian layout, slower than the person's Latin keys. */
const truths = { qwerty: S.truth("qwerty"), dvorak: S.truth("dvorak"), colemak: S.truth("colemak"), russian: S.truth("russian") };
const cyr = (c) => typeof c === "string" && /[Ѐ-ӿ]/.test(c);
function truthFor(layout) {
  const lat = truths[layout];
  return (a, b, s, e) => (cyr(b) ? truths.russian(cyr(a) || a === " " ? a : null, b, s * 1.35, e) : lat(a, b, s, e));
}
const refEn = referenceFor("en");

/* One run, as the practice page hands it to the recorder. `list` is a
   list id, or "book" for a text from no list. */
let clock = Date.UTC(2026, 6, 1, 9);
function run(r, { layout = "qwerty", touch = false, list = "en-1k", wpm, e = 1, seconds = 60, rule = "standard", day = 1 }) {
  const tr = truthFor(layout);
  const pool = list === "book" ? BOOK : LISTS.get(list);
  const pick = list === "book" ? (() => { let i = 0; return () => BOOK[i++ % BOOK.length]; })() : S.zipfPicker(pool, r);

  const s = S.factorFor(truths[layout], refEn, wpm, e);
  const t = S.typeRun({ tr, pick, s, e, seconds, r, day, dayErr: 1 });

  clock += 3 * 3600e3;
  return {
    mode: list === "book" ? "book" : "time", duration: seconds, wpm: t.wpm, raw: t.wpm, accuracy: t.accuracy, consistency: t.cons,
    chars: t.keys.length, correctChars: t.correctChars, errors: t.keys.length - t.correctChars, ms: t.seconds * 1000,
    lang: list === "book" ? "en-1k" : list, skillList: list === "book" ? null : list, layout, touch, rule,
    target: "the quick brown fox", skillPresses: t.keys,
  };
}

/* Record a run at simulated time, and hold everything A to F to it. The
   recorder reads the clock through Date (the run's date, the day of its
   reading), so the whole of Date is the simulated clock while it runs. */
const RealDate = Date;
const realNow = () => RealDate.now();
class SimDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(clock); }
  static now() { return clock; }
}
const atClock = (fn) => { globalThis.Date = SimDate; try { return fn(); } finally { globalThis.Date = RealDate; } };
function step(res, expect) {
  const p0 = profiles.getActive();
  const tid = expect.track;
  const before = p0.skill && p0.skill.tracks && p0.skill.tracks[tid] ? JSON.parse(JSON.stringify(p0.skill.tracks[tid])) : null;
  const tracksBefore = JSON.stringify((p0.skill && p0.skill.tracks) || {});
  const out = atClock(() => recordSession(res, null));
  const m = out.meta.xp;
  const p = profiles.getActive();
  const t = p.skill.tracks[tid];
  every("A. the run is on the track its layout, input and alphabet name", m && m.track === tid, { want: tid, got: m && m.track });
  if (expect.skip) {
    every(`B. ${expect.skip === "assisted" ? "an assisted run" : "a run under 10 seconds"} changes no table and no level`, m.skipped === expect.skip && m.change === null && JSON.stringify(p.skill.tracks) === tracksBefore, m);
    every("B. and the card says why", new RegExp(expect.skip === "assisted" ? "assists count toward your stats but not your level" : "10 seconds").test(xpResultHtml(m)), xpResultHtml(m));
    return { m, p, t };
  }
  every("A. every other run feeds its track", m.fed && !m.skipped, m);
  if (res.ms < 30000 && before) every("B. a run under 30 seconds sets no pace", same(before.pace, t.pace), { before: before.pace, after: t.pace });
  if (m.provisional) {
    every("C. no level and no XP until the table holds enough presses", !t.cur && K.pace(t).n < K.PARAMS.PROVISIONAL_KEYS, { n: K.pace(t).n });
    return { m, p, t };
  }
  const lang = K.trackLang(tid, t);
  const ref = referenceFor(lang);
  /* C. The level. */
  const L = m.level, w = m.wpm, raw = 1 + Math.floor(w / 5);
  every("C. the level's band is 5 wpm wide, from (level - 1) x 5", same(m.band, [(L - 1) * 5, L * 5]) && same(K.levelBand(L), m.band), { L, band: m.band });
  /* The hold is read at the stored speed's tenth above as well: the
     stored speed is floored to the tenth, the level was read unrounded. */
  every("C. the level is the band the effective speed is in, or one above it while the speed is within the hold under that floor", L === raw || (L > raw && L === m.levelBefore && w + 0.1 >= (L - 1) * 5 - K.levelHold(w + 0.1)), { L, raw, w, before: m.levelBefore });
  every("C. a level is lost only past the hold: the larger of 2 wpm and 3% of the speed under its floor", !(m.levelBefore >= 1 && L < m.levelBefore && !m.langChanged) || w < (m.levelBefore - 1) * 5 - K.levelHold(w) + 0.05, { L, w, before: m.levelBefore });
  every("C. the next level's floor is the mastery target", K.masteryTarget(L) === L * 5);
  every("C. the stored reading is what the card was told", t.cur.l === L && t.cur.x === m.xp && t.cur.w === w, { cur: t.cur, m });
  every("C. the four parts add up to the XP", t.cur.p.reduce((a, b) => a + b, 0) === t.cur.x, t.cur);
  /* D. The card. */
  if (before && before.cur) {
    const rb = K.reading(before, ref, K.PARAMS, { prevLevel: m.langChanged ? 0 : before.cur.l });
    every("D. the change on the card is the table after the run less the table before, read the same way", m.change === m.xp - rb.xp, { change: m.change, after: m.xp, before: rb.xp });
  } else {
    every("D. a first reading shows no change", m.change === null, m);
  }
  const html = xpResultHtml(m);
  /* The card says the measured speed and how far it moved, not the sum (plans/rating-and-competition.md, P4). */
  const sc = speedChange(m);
  const lead = `Measured speed ${effSpeed(m.wpm)}`;
  const head = !sc ? `${lead}.` : sc.up ? `${lead}<span class="results__xp-change">, up ${speedValue(Math.abs(sc.d), speedUnit())} ${speedUnit()}</span>.` : sc.down ? `${lead}, down ${speedValue(Math.abs(sc.d), speedUnit())} ${speedUnit()}.` : `${lead}, no change.`;
  every("D. the card's words agree with its numbers", html.includes(`<span class="results__xp-gain">${head}</span>`) && html.includes(`data-xp="${m.xp}"`) && html.includes(`Level ${fmt(L)} on ${trackLabel(tid)}`), html.slice(0, 200));
  every("D. a new level, a lost level and a kept one are said as such", m.levelBefore >= 1 && L > m.levelBefore ? html.includes("New level.") : m.levelBefore >= 1 && L < m.levelBefore ? html.includes(`down from level ${fmt(m.levelBefore)}`) : !/New level|down from level/.test(html), { L, before: m.levelBefore });
  every("D. no dashes on the card", !/[–—]/.test(html));
  /* E. Solid keys and mastered words, on the track Stats shows. */
  const main = K.mainTrack(p, clock);
  const mt = p.skill.tracks[main];
  const mref = referenceFor(K.trackLang(main, mt));
  const ids = listsFor(p, main, clock);
  const wl = new Map(ids.filter((id) => LISTS.has(id)).map((id) => [id, LISTS.get(id)]));
  wl.set(ids[0], mref.words);
  const lines = skillLines(p, { ref: mref, words: wl, listName, now: clock, unit: "wpm" });
  const target = K.masteryTarget(mt.cur.l);
  const km = K.keyMastery(mt, mref, target);
  const space = K.keyEstimate(mt, " ");
  let rule = true;
  const solidNames = [];
  for (const ch of K.keyKinds(mref).letters) {
    const ks = K.keySpeed(mt, ch, mref, K.PARAMS, K.pace(mt), space);
    const isSolid = ks.n >= 20 && ks.wpm >= target && ks.acc >= 0.95;
    if (isSolid) solidNames.push(ch);
  }
  if (!same(solidNames, km.kinds.letters.keys)) rule = false;
  every("E. a letter is solid exactly when its speed, spaces included, reaches the next floor, at 95% or better, from 20 presses", rule, { want: solidNames, got: km.kinds.letters.keys });
  every("E. Stats names the same solid keys and counts the engine counts", lines.mastery && same(lines.mastery.solid.names, km.kinds.letters.keys) && lines.mastery.solid.letters === km.kinds.letters.solid && lines.mastery.solid.digits === km.kinds.digits.solid && lines.mastery.solid.punctuation === km.kinds.punctuation.solid
    && lines.mastery.keys.startsWith(`Solid keys: ${km.kinds.letters.solid} of ${km.kinds.letters.of} letters`), lines.mastery && lines.mastery.keys);
  for (const wline of lines.mastery.words) {
    const lm = K.listMastery(mt, wl.get(wline.id), target);
    every("E. Stats counts each list's mastered words as the engine does", wline.mastered === lm.mastered && wline.of === lm.of && wline.text === `In ${listName(wline.id)}, ${Math.round(lm.share * 100)}% of the words are mastered (${fmt(lm.mastered)} of ${fmt(lm.of)}).`, { line: wline.text, lm });
    const lower = K.listMastery(mt, wl.get(wline.id), Math.max(1, target - 10));
    every("E. a lower target never masters fewer words", lower.mastered >= lm.mastered, { lower: lower.mastered, at: lm.mastered });
  }
  every("E. the mastery heading names the next level and its floor", lines.mastery.head === `At ${target} wpm, the floor of level ${fmt(mt.cur.l + 1)}:`, lines.mastery.head);
  /* F. Stats and the public profile. */
  every("F. Stats shows the stored level and measured speed of the track used most lately", lines.track === main && lines.level === mt.cur.l && lines.xp === mt.cur.x && lines.wpm === mt.cur.w && /^Last measured /.test(lines.sub) && !/XP/.test(lines.line + lines.sub), { main, lines: [lines.level, lines.xp] });
  const sum = atClock(() => buildSummary(p, new Date(clock)));
  const pt = K.parseTrackId(main);
  const want = { level: mt.cur.l, xp: mt.cur.x, layout: pt.layout, input: pt.input, ...(mt.cur.w > 0 ? { wpm: mt.cur.w } : {}), ...(pt.script !== "latn" ? { script: pt.script } : {}) };
  every("F. the public profile publishes the same level, measured speed and track", same(sum.skill, want), { sum: sum.skill, want });
  every("F. and names the track as Stats does", levelWords(sum.skill) === `Level ${fmt(mt.cur.l)} on ${trackLabel(main)}`, levelWords(sum.skill));
  return { m, p, t, lines, km };
}

/* ------------------------------------------------------------------ */
const kept = {};
console.log("\n## 1. QWERTY, keyboard: level 1 to the top, a plateau, and back down");
{
  fresh();
  const r = S.rng(101);
  const tid = "qwerty|keyboard";
  const seen = new Set();
  const byBand = new Map();
  const rows = [];
  let i = 0;
  const one = (wpm, extra = {}) => {
    i++;
    /* Under 15 wpm a run is two and a half minutes long, so it has keys
       enough to count; the short kinds start above that. */
    const slow = wpm < 15;
    const kind = !slow && i % 17 === 0 ? "short" : !slow && i % 13 === 0 ? "sprint" : i % 11 === 0 ? "assisted" : i % 9 === 0 ? "sloppy" : "plain";
    const seconds = kind === "short" ? 8 : kind === "sprint" ? 20 : slow ? 150 : 60;
    const res = run(r, { wpm, seconds, e: kind === "sloppy" ? 3 : 1, rule: kind === "assisted" ? "assisted" : "standard", ...extra });
    const o = step(res, { track: tid, skip: kind === "assisted" ? "assisted" : kind === "short" ? "short" : null });
    if (o.m.fed && !o.m.provisional) {
      seen.add(o.m.level);
      rows.push({ i, wpm, level: o.m.level, xp: o.m.xp, w: o.m.wpm, solid: o.lines.mastery.solid.letters, words: o.lines.mastery.words[0].mastered });
      const b = byBand.get(o.m.level) || [];
      b.push(rows.at(-1));
      byBand.set(o.m.level, b);
    }
    return o;
  };
  for (let k = 0; k < 45; k++) one(3);
  const firstLevel = rows[0];
  for (let k = 0; k < 600; k++) one(3 + k * 0.34);
  const top = rows.at(-1);
  const plateau = [];
  for (let k = 0; k < 40; k++) { const o = one(205); if (o.m.fed && !o.m.provisional && !(i % 9 === 0)) plateau.push(o.m.level); }
  const beforeSlide = rows.at(-1);
  for (let k = 0; k < 80; k++) one(205 - k);
  const end = rows.at(-1);
  report();
  const maxL = Math.max(...seen);
  const missing = [];
  for (let L = 1; L <= maxL; L++) if (!seen.has(L)) missing.push(L);
  chk(firstLevel && firstLevel.level === 1, "G. a 3 wpm typist's first level is level 1", JSON.stringify(firstLevel));
  chk(maxL >= 40 && missing.length === 0, `G. every level from 1 to ${maxL} is reached on the way up, none skipped`, missing.join(","));
  chk(top.level >= 39 && Math.abs(top.w - (3 + 599 * 0.34)) < 12, "G. at the top the reading is near the typist's true speed", `${top.w} wpm, level ${top.level}`);
  /* At 205 wpm a level is 2.4% of the speed. This plateau has a run
     full of mistakes in every nine, which moves the reading by more than
     the hold (about 6 wpm here): said, not held to. A steady typist at
     this speed is held to it in 1b. */
  const flips = plateau.filter((x, k) => k && x !== plateau[k - 1]).length;
  console.log(`  INFO  at 205 wpm the level changed ${flips} times over ${plateau.length} readings of a plateau`);
  chk(end.level <= beforeSlide.level - 10 && end.xp < beforeSlide.xp - 5000, "G. slowing down costs levels and XP", `L${beforeSlide.level} ${beforeSlide.xp} -> L${end.level} ${end.xp}`);
  /* Toward each next level, more of it is solid: the last reading in a
     band against the first, over the bands typed for a while. */
  let up = 0, flat = 0, down = 0;
  for (const [L, b] of byBand) {
    const climb = b.filter((x) => x.i > 45 && x.i <= 645);
    if (climb.length < 6 || L < 6) continue;
    const a = climb.slice(0, 2).reduce((s, x) => s + x.solid + x.words / 20, 0), z = climb.slice(-2).reduce((s, x) => s + x.solid + x.words / 20, 0);
    if (z > a) up++; else if (z === a) flat++; else down++;
  }
  chk(up >= 2 * down && up >= 10, "G. within a level, solid keys and mastered words grow toward the next level's floor", `${up} bands grew, ${flat} held, ${down} fell`);
  /* What a person would expect at their own speed: a good share of
     letters as fast as it. Before 8 November the spaces between words
     were left out and a typist's letters read about 10% slower than
     the typist. */
  const t = profiles.getActive().skill.tracks[tid];
  const own = K.keyMastery(t, refEn, t.cur.w);
  chk(own.kinds.letters.solid >= 0.25 * own.kinds.letters.seen && own.kinds.letters.solid <= 0.85 * own.kinds.letters.seen, "E. at the typist's own effective speed, between a quarter and most of the letters read as solid", `${own.kinds.letters.solid} of ${own.kinds.letters.seen}`);
  const lmOwn = K.listMastery(t, refEn.words, t.cur.w);
  chk(lmOwn.share >= 0.2, "E. and a fair share of the 1k list as mastered", `${Math.round(lmOwn.share * 100)}%`);
  kept.qwerty = JSON.parse(JSON.stringify(profiles.getActive()));
}

/* ------------------------------------------------------------------ */
console.log("\n## 1b. Plateaus: 60 wpm with mistakes in some runs; 120 and 200 wpm, steady");
/* The owner's decision of 8 November: a level holds within the larger
   of 2 wpm and 3% of the reading's speed. At 120 wpm a steady typist's
   reading wanders by about 4 wpm, and with a 2 wpm hold the level
   flipped from run to run. The same readings are also read with the old
   2 wpm hold (a level does not change the speed it reads), to show what
   the change does; at 60 wpm 3% is under 2 wpm, so nothing changes. */
const OLD_HOLD = { ...K.PARAMS, LEVEL_HOLD_SHARE: 0 };
/* How often a list of levels changes, and how often a change undoes the
   one before it (24, 25, 24): the flip a person would notice. */
const changes = (ls) => ls.filter((x, k) => k && x !== ls[k - 1]).length;
const reversals = (ls) => {
  const d = ls.map((x, k) => (k ? Math.sign(x - ls[k - 1]) : 0)).filter(Boolean);
  return d.filter((x, k) => k && x !== d[k - 1]).length;
};
for (const [wpm, steady] of [[60, false], [120, true], [200, true], [120, false]]) {
  fresh();
  const r = S.rng(150 + wpm);
  const levels = [], old = [];
  let oldPrev = 0;
  for (let k = 0; k < 90; k++) {
    const o = step(run(r, { wpm, e: !steady && k % 9 === 8 ? 3 : 1 }), { track: "qwerty|keyboard" });
    if (o.m.provisional) continue;
    oldPrev = K.levelFor(o.m.wpm, oldPrev, OLD_HOLD);
    if (k >= 30) { levels.push(o.m.level); old.push(oldPrev); }
  }
  const how = steady ? "steady" : "mistakes in some";
  report(`${wpm} wpm, ${how}: `);
  const said = `${changes(levels)} changes, ${reversals(levels)} back, levels ${[...new Set(levels)].join(",")}; with the old 2 wpm hold ${changes(old)} changes, ${reversals(old)} back, levels ${[...new Set(old)].join(",")}`;
  if (wpm === 60) {
    chk(changes(levels) <= 2 && new Set(levels).size <= 2, `G. sixty runs at ${wpm} wpm, mistakes in some, hold the level still`, said);
    chk(K.levelHold(wpm) === K.PARAMS.LEVEL_HOLD && same(levels, old), "G. at 60 wpm the hold is 2 wpm, as it was, and every level is the one the old hold gave", said);
  } else if (steady) {
    chk(changes(levels) <= 3 && reversals(levels) <= 1 && new Set(levels).size <= 3, `G. sixty steady runs at ${wpm} wpm hold the level still: it moves at most three times and goes back at most once`, said);
    chk(changes(levels) < changes(old), `G. and it moves less than it did with the old 2 wpm hold`, said);
  } else {
    console.log(`  INFO  sixty runs at ${wpm} wpm, mistakes in some: ${said}`);
  }
}

/* ------------------------------------------------------------------ */
console.log("\n## 2. Dvorak, keyboard: every kind of list");
{
  fresh();
  const r = S.rng(202);
  const tid = "dvorak|keyboard";
  const LISTS_2 = ["en-1k", "code-js", "en-5k", "numbers", "es-1k", "capitals", "book", "en-1k"];
  const langs = [];
  for (let k = 0; k < 220; k++) {
    const list = LISTS_2[k % LISTS_2.length];
    const o = step(run(r, { layout: "dvorak", list, wpm: 25 + k * 0.4 }), { track: tid });
    if (o.t.lang) langs.push(o.t.lang);
  }
  report();
  const p = profiles.getActive();
  const t = p.skill.tracks[tid];
  chk(Object.keys(p.skill.tracks).join() === tid, "H. every list, a book among them, feeds the layout's one track", Object.keys(p.skill.tracks).join());
  chk(langs.every((l) => l === "en"), "H. Spanish runs one in eight leave the reading in English, the language typed most", [...new Set(langs)].join());
  chk(t.cur.l >= 18, "H. and the level climbs with the typist across all of them", `level ${t.cur.l}`);
  const ids = listsFor(p, tid, clock);
  chk(ids[0] === "en-1k" && ["code-js", "en-5k", "es-1k", "numbers", "capitals"].filter((x) => ids.includes(x)).length === 3, "H. Stats shows mastery of the 1k list and the three lists typed most besides it", ids.join());
  for (let k = 0; k < 40; k++) step(run(r, { layout: "dvorak", list: "es-1k", wpm: 110 }), { track: tid });
  const t2 = profiles.getActive().skill.tracks[tid];
  chk(t2.lang === "es", "H. once Spanish is typed most, the level is read in Spanish", `${t2.lang} ${JSON.stringify(t2.lc)}`);
  report();
  kept.dvorak = JSON.parse(JSON.stringify(profiles.getActive()));
}

/* ------------------------------------------------------------------ */
console.log("\n## 3. QWERTY on a touch screen, beside a keyboard");
{
  fresh();
  const r = S.rng(303);
  for (let k = 0; k < 160; k++) {
    if (k % 5 === 4) { step(run(r, { wpm: 70 }), { track: "qwerty|keyboard" }); continue; }
    step(run(r, { touch: true, wpm: 12 + k * 0.25, seconds: 45 }), { track: "qwerty|touch" });
  }
  report();
  const p = profiles.getActive();
  chk(p.skill.tracks["qwerty|touch"].cur.l < p.skill.tracks["qwerty|keyboard"].cur.l && K.mainTrack(p, clock) === "qwerty|touch", "a touch screen keeps its own level, and the one used most is shown", `${p.skill.tracks["qwerty|touch"].cur.l} vs ${p.skill.tracks["qwerty|keyboard"].cur.l}, shown ${K.mainTrack(p, clock)}, ${p.sessions.filter((s) => s.tch).length} touch runs of ${p.sessions.length}`);
  chk(p.sessions.filter((s) => s.tch === 1).length > 0 && p.sessions.every((s) => s.tch === 1 || !("tch" in s)), "a touch run's record says so, a keyboard run's is as it was");
  kept.touch = JSON.parse(JSON.stringify(p));
}

/* ------------------------------------------------------------------ */
console.log("\n## 4. Colemak with Russian runs in between");
{
  fresh();
  const r = S.rng(404);
  let latinMoved = 0, ruRuns = 0;
  for (let k = 0; k < 200; k++) {
    if (k % 3 === 2) {
      const latin = JSON.stringify((profiles.getActive().skill || { tracks: {} }).tracks["colemak|keyboard"] || null);
      const o = step(run(r, { layout: "colemak", list: "ru-1k", wpm: 30 + k * 0.15 }), { track: "colemak|keyboard|cyrl" });
      if (JSON.stringify(o.p.skill.tracks["colemak|keyboard"] || null) !== latin) latinMoved++;
      ruRuns++;
      continue;
    }
    step(run(r, { layout: "colemak", wpm: 40 + k * 0.2 }), { track: "colemak|keyboard" });
  }
  report();
  const p = profiles.getActive();
  const cy = p.skill.tracks["colemak|keyboard|cyrl"], la = p.skill.tracks["colemak|keyboard"];
  chk(latinMoved === 0, "H. a Russian run changes nothing on the Latin track", `${latinMoved} of ${ruRuns} did`);
  chk(cy && cy.lang === "ru" && cy.cur && la.lang === "en", "H. the Cyrillic track is read in Russian, the Latin one in English", `${cy && cy.lang} ${la.lang}`);
  chk(p.sessions.filter((s) => s.scr === "cyrl").length === ruRuns && p.sessions.every((s) => s.scr === "cyrl" || !("scr" in s)), "H. a Russian run's record names its alphabet, a Latin run's is as it was");
  chk(trackLabel("colemak|keyboard|cyrl") === "Colemak in Cyrillic" && trackLabel("russian|keyboard|cyrl") === "Russian (ЙЦУКЕН)" && trackLabel("russian|keyboard") === "Russian (ЙЦУКЕН) in Latin" && trackLabel("qwerty|touch|grek") === "QWERTY (US) in Greek on a touch screen", "H. a track's name says its alphabet when it is not the layout's own");
  const arabic = { ...run(r, { layout: "colemak", wpm: 40 }), skillPresses: [..."مرحبا بالعالم هذا نص ".repeat(4)].map((ch, j, a) => ({ prev: j ? a[j - 1] : null, ch, ok: true, ms: 200 })) };
  const before = JSON.stringify(profiles.getActive().skill.tracks);
  const ar = atClock(() => recordSession(arabic, null)).meta.xp;
  chk(ar.skipped === "script" && JSON.stringify(profiles.getActive().skill.tracks) === before && /Levels are kept for the Latin, Cyrillic, and Greek alphabets/.test(xpResultHtml(ar)), "H. a run in an alphabet with no level feeds nothing, and the card says why", xpResultHtml(ar));
  kept.colemak = JSON.parse(JSON.stringify(profiles.getActive()));
}

/* ------------------------------------------------------------------ */
console.log("\n## 5. Profiles from before");
{
  fresh();
  const r = S.rng(505);
  for (let k = 0; k < 30; k++) step(run(r, { wpm: 60 }), { track: "qwerty|keyboard" });
  /* As the last build stored it: no language tally, the language typed
     last (Spanish), and pairs capped at 400. */
  const now = profiles.getActive();
  const old = JSON.parse(JSON.stringify(now));
  const tr = old.skill.tracks["qwerty|keyboard"];
  delete tr.lc;
  tr.lang = "es";
  const kept0 = JSON.stringify({ pace: tr.pace, keys: tr.keys, bg: tr.bg, runs: tr.runs, cur: tr.cur });
  const cleaned = K.cleanSkill(old.skill).tracks["qwerty|keyboard"];
  chk(JSON.stringify({ pace: cleaned.pace, keys: cleaned.keys, bg: cleaned.bg, runs: cleaned.runs, cur: cleaned.cur }) === kept0 && cleaned.lang === "es", "I. a track stored before is read whole: nothing is dropped");
  profiles.updateActive((x) => { x.skill = old.skill; return x; });
  const o = step(run(r, { wpm: 60 }), { track: "qwerty|keyboard" });
  chk(o.t.lang === "es" && o.t.lc && o.t.lc.es > o.t.lc.en, "I. the language it was read in counts for a while, as about two thousand presses", JSON.stringify(o.t.lc));
  for (let k = 0; k < 12; k++) step(run(r, { wpm: 60 }), { track: "qwerty|keyboard" });
  const t = profiles.getActive().skill.tracks["qwerty|keyboard"];
  chk(t.lang === "en", "I. and English takes over once it is typed most", JSON.stringify(t.lc));
  report("I. ");

}

/* ------------------------------------------------------------------ */
console.log("\n## 6. Missed words in every alphabet");
{
  fresh();
  const r = S.rng(606);
  const res = { ...run(r, { wpm: 50, list: "es-1k" }), target: "café été niño, привет мир", erroredCursors: [1, 6, 10, 18] };
  atClock(() => recordSession(res, null));
  const mw = Object.keys(profiles.getActive().missedWords || {}).sort();
  chk(same(mw, ["café", "niño", "été", "привет"].sort()), "a missed word with accents or in Cyrillic is kept whole, for Practice my mistakes", mw.join(" "));
}

/* ------------------------------------------------------------------ */
if (B) {
  console.log("\n## Browser: Stats and the public profile say what the engine says");
  const { chromium, showInPanel } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  const seed = async (prof) => {
    await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
    await p.evaluate(async (prof) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => { for (const k of ["sessions", "lifetime", "skill", "daily", "missedWords", "preferences", "achievements"]) if (prof[k] !== undefined) x[k] = prof[k]; return x; });
    }, prof);
  };
  const readStats = () => p.evaluate(() => {
    const d = document.getElementById("gt-panel");
    const root = d && d.open ? d : document;
    const s = root.querySelector("#level");
    const q = (k) => s.querySelector(`[data-xp="${k}"]`);
    return { level: q("level").textContent, line: q("line").textContent, sub: q("sub").textContent, items: [...s.querySelectorAll("[data-xp=detail] li")].map((li) => li.textContent), heads: [...s.querySelectorAll(".stats-level__head")].map((h) => h.textContent), state: s.dataset.state };
  });
  for (const [name, prof] of Object.entries(kept)) {
    /* The profile's own clock: Stats reads "today" and the last 30 days
       from the real one, so the runs are moved to end now. */
    const newest = Math.max(...prof.sessions.map((s) => Date.parse(s.at)));
    const shift = realNow() - newest;
    const moved = JSON.parse(JSON.stringify(prof));
    for (const s of moved.sessions) s.at = new Date(Date.parse(s.at) + shift).toISOString();
    for (const t of Object.values(moved.skill.tracks)) if (t.cur) t.cur.at += Math.round(shift / 60000);
    await seed(moved);
    const now = realNow();
    const main = K.mainTrack(moved, now);
    const mt = moved.skill.tracks[main];
    const ref = referenceFor(K.trackLang(main, mt));
    const ids = listsFor(moved, main, now);
    const wl = new Map(ids.map((id) => [id, LISTS.has(id) ? LISTS.get(id) : words(id)]));
    wl.set(ids[0], ref.words);
    const want = skillLines(moved, { ref, words: wl, listName, now, unit: "wpm" });
    const expectItems = [...(want.changes ? want.changes.lines : []), want.mastery.keys, ...want.mastery.words.map((w) => w.text), ...want.others.map((o) => o.text)];
    for (const how of ["page", "dialog"]) {
      if (how === "page") await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
      else {
        await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
        await p.waitForTimeout(400);
        /* Your picture's menu, then its Stats row (release 200). */
        await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
        await p.click("#section-button-you");
        await p.click('#picture-menu a.pm-row[href="/stats/"]');
      }
      await p.waitForFunction(() => { const d = document.getElementById("gt-panel"); const root = d && d.open ? d : document; const s = root.querySelector("#level"); return s && !s.hidden && s.dataset.state === "ready"; }, null, { timeout: 30000 }).catch(() => {});
      const v = await readStats();
      chk(v.level === fmt(want.level) && v.line === want.line && v.sub === want.sub, `${name}, Stats ${how === "page" ? "as a page" : "over the practice page"}: the level and the measured speed the engine stored`, `${v.level} | ${v.sub}`);
      chk(same(v.items, expectItems) && v.heads.includes(want.mastery.head), `${name}, Stats ${how === "page" ? "as a page" : "over the practice page"}: the solid keys, mastered words and other levels the engine counts`, JSON.stringify({ got: v.items.slice(0, 3), want: expectItems.slice(0, 3) }));
    }
    /* /u/, when this build has it: the summary the browser publishes,
       drawn by the page a visitor sees. */
    const uPage = await (await fetch(B + "/u/")).text();
    if (/data-u=["']?level/.test(uPage)) {
      const sum = buildSummary(moved, new Date(now));
      const data = `<script type="application/json" id="gt-u-data">${JSON.stringify({ handle: "SimTypist-42", since: "2026-07-01", summary: sum, verified: {}, badges: [] })}</script>`;
      /* The minified page may have no closing body tag. */
      const html = uPage.includes("</body>") ? uPage.replace("</body>", `${data}</body>`) : uPage + data;
      await p.route(B + "/u/SimTypist-42/", (route) => route.fulfill({ status: 200, contentType: "text/html", body: html }));
      await p.goto(B + "/u/SimTypist-42/", { waitUntil: "domcontentloaded" });
      await p.waitForFunction(() => { const e = document.querySelector('[data-u="level"]'); return e && e.textContent && !/^\s*1\s*$/.test(e.textContent) && document.getElementById("u-card") && !document.getElementById("u-card").hidden; }, null, { timeout: 15000 }).catch(() => {});
      const u = await p.evaluate(() => ({ level: (document.querySelector('[data-u="level"]') || {}).textContent, into: (document.querySelector('[data-u="into"]') || {}).textContent, speed: document.querySelector("#u-perf-speed .u-perf__value").textContent, xp: (document.querySelector('[data-u="xp"]') || {}).textContent, xpRow: !!document.querySelector('[data-u="xp"]') }));
      chk(u.level === fmt(mt.cur.l) && u.into === `on ${trackLabel(main)}` && u.speed === `${speedValue(mt.cur.w, "wpm")} wpm` && !u.xpRow, `${name}, the public profile: the same level, track and measured speed, and no XP row`, JSON.stringify(u));
      await p.unroute(B + "/u/SimTypist-42/");
    }
  }
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await b.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
