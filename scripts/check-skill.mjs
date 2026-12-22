#!/usr/bin/env node
/* Skill: the measure XP and levels come from (engine/skill.js), held to
   its promises (notes/xp-model.md and the owner's decisions of 7
   November 2026).

   No browser: the real skill.js, and a made-up typist whose truth is
   known (scripts/xp-model/sim.mjs: key times from where keys sit on the
   layout, a spread per press and per day, seeded). Each section says
   which promise it holds.

     A. Which runs feed it: flagged, failed, assisted, modified and very
        short runs change nothing, nor does a run in an alphabet the site
        has no word list in; a run typed through an input method feeds.
     B. It measures: a steady typist reads near the truth at three
        speeds; faster, or fewer mistakes, reads higher.
     C. Down as well as up: a sustained slowdown costs XP and levels, and
        the recovery wins them back.
     D. Damping: one awful run counts for well under half, costs under 4%
        of XP and never a level.
     E. Time away costs nothing: no reading or feed reads the clock.
     F. Gaming: easy words rate lower than honest practice; runs under 30
        seconds set no pace, so sprints alone earn no level.
     G. Sync: the fold is idempotent, commutative and associative, byte
        for byte, track by track; caps hold after it.
     H. Levels: 5 wpm bands, kept until the larger of 2 wpm and 3% of
        the speed under the floor; nothing
        until 800 presses; the mastery target is the next level's floor;
        and XP does not dip when a level is gained.
     I. Words: the sentences for what changed and for one run.

   Usage: node scripts/check-skill.mjs      (npm run skill) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const K = await mod("src/assets/js/engine/skill.js");
const S = await mod("scripts/xp-model/sim.mjs");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

const words = S.words("en-1k");
const ref = K.buildReference(words);
const tr = S.truth("qwerty");
const cellFor = (c) => S.keyCellFor(c, "qwerty");
const T0 = Date.UTC(2026, 0, 5, 9);

/* `runs` runs of a typist following `plan(i)`: { wpm, e, day, dayErr,
   seconds, text, extras }. Returns the track after each run and its
   reading, as the recorder would take it (the level held run to run). */
function play(runs, plan, { seed = 5, P = K.PARAMS, every = 1 } = {}) {
  const r = S.rng(seed);
  const honest = S.zipfPicker(words, r);
  let track = K.newTrack(), level = 0;
  const rows = [];
  for (let i = 0; i < runs; i++) {
    const p = plan(i);
    const s = S.factorFor(tr, ref, p.wpm, p.e);
    const pick = p.text ? () => p.text[Math.floor(r() * p.text.length)] : honest;
    const run = S.typeRun({ tr, pick, s, e: p.e, seconds: p.seconds || 60, r, day: (p.day || 1), dayErr: p.dayErr || 1, extras: p.extras || 0 });
    const fed = K.feedRun(track, { ...run, at: T0 + i * 3600e3 * 6, lang: "en-1k" }, P);
    track = fed.track;
    const row = { i: i + 1, w: fed.w, trueWpm: S.trueEffective(tr, ref, s, p.e), runWpm: run.wpm, track };
    if ((i + 1) % every === 0 || i === runs - 1) {
      const rd = K.reading(track, ref, P, { prevLevel: level });
      if (!rd.provisional) level = rd.level;
      Object.assign(row, { rd, xp: rd.provisional ? null : rd.xp, level: rd.level });
    }
    rows.push(row);
  }
  return rows;
}
const steady = (wpm, e = 1, n = 60, seed = 5, extra = {}, every = n) => play(n, () => ({ wpm, e, ...extra }), { seed, every });

/* ------------------------------------------------------------------ */
console.log("\n## A. Which runs feed it");
{
  const base = steady(50, 1, 20).at(-1).track;
  const r = S.rng(9);
  const run = { ...S.typeRun({ tr, pick: S.zipfPicker(words, r), s: S.factorFor(tr, ref, 50, 1), e: 1, seconds: 60, r }), at: T0 };
  for (const [label, flags, reason] of [
    ["a flagged run (over 285 wpm)", { suspect: true }, "flagged"],
    ["a failed run", { failed: { reason: "minAcc" } }, "failed"],
    ["an assisted run (any of the five assists makes the rule word assisted)", { rule: "assisted" }, "assisted"],
    ["a run under a modifier", { mods: "mirror" }, "modified"],
    ["a run in an alphabet the site has no word list in", { script: "other" }, "script"],
    ["a run under 10 seconds", { seconds: 8 }, "short"],
  ]) {
    const fed = K.feedRun(base, { ...run, ...flags });
    chk(!fed.used && fed.reason === reason && fed.track === base, `${label} feeds nothing`, fed.reason);
  }
  const ok = K.feedRun(base, run);
  chk(ok.used && !same(ok.track, base), "an ordinary run feeds the table");
  chk(K.feedRun(base, { ...run, ime: true }).used, "a run typed through an input method (a dead key for an accent) feeds it like any other");
  chk(same(K.feedRun(base, run).track, ok.track), "feeding is deterministic");
  chk(K.trackId("dvorak", "touch") === "dvorak|touch" && K.trackId(null) === "qwerty|keyboard" && K.trackId("<b>") === "qwerty|keyboard", "a track is a layout and a kind of input, and a strange layout id is not one");
  chk(K.listLanguage("es-5k") === "es" && K.listLanguage("code-js") === null && ok.track.lang === "en", "a run's word list sets the track's reference language; a code list does not");
}

/* ------------------------------------------------------------------ */
console.log("\n## B. It measures");
{
  for (const wpm of [30, 60, 90]) {
    const row = steady(wpm, 1, 80, wpm).at(-1);
    chk(Math.abs(row.rd.speed.wpm - row.trueWpm) <= Math.max(2.5, row.trueWpm * 0.05), `a steady ${wpm} wpm typist reads within 5% (or 2.5 wpm) of the truth`, `${f1(row.rd.speed.wpm)} vs ${f1(row.trueWpm)}`);
  }
  const slow = steady(50, 1, 60, 3).at(-1).rd, fast = steady(56, 1, 60, 3).at(-1).rd;
  chk(fast.speed.wpm > slow.speed.wpm && fast.xp > slow.xp, "a faster typist rates higher", `${f1(slow.speed.wpm)} -> ${f1(fast.speed.wpm)}; ${slow.xp} -> ${fast.xp}`);
  const gs = S.factorFor(tr, ref, 50, 1);
  const g1 = play(60, () => ({ wpm: S.trueEffective(tr, ref, gs, 1), e: 1 }), { seed: 3, every: 60 }).at(-1).rd;
  const g3 = play(60, () => ({ wpm: S.trueEffective(tr, ref, gs, 3), e: 3 }), { seed: 3, every: 60 }).at(-1).rd;
  chk(g3.speed.acc < g1.speed.acc && g3.speed.wpm < g1.speed.wpm - 2, "at the same raw speed, three times the mistakes reads as lower accuracy and lower effective speed", `${f1(g1.speed.wpm)} vs ${f1(g3.speed.wpm)}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## C. Down as well as up");
{
  const rows = play(180, (i) => (i < 60 ? { wpm: 60, e: 1 } : i < 120 ? { wpm: 45, e: 1.6 } : { wpm: 60, e: 1 }), { seed: 7, every: 20 });
  const top = rows[59], low = rows[119], back = rows[179];
  chk(low.xp < top.xp - 800 && low.level < top.level, "sixty runs at 45 wpm after sixty at 60 cost XP and a level", `${top.xp} L${top.level} -> ${low.xp} L${low.level}`);
  chk(Math.abs(low.rd.speed.wpm - low.trueWpm) < 3, "the reading follows the truth down", `${f1(low.rd.speed.wpm)} vs ${f1(low.trueWpm)}`);
  chk(back.xp > low.xp + 800 && back.level >= top.level - 1, "and back up on the recovery", `${low.xp} -> ${back.xp}, level ${back.level}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## D. Damping");
{
  const plan = (i) => (i === 60 ? { wpm: 60, e: 1, day: 1.8, dayErr: 8 } : { wpm: 60, e: 1 });
  const d = play(66, plan, { seed: 44 });
  const u = play(66, plan, { seed: 44, P: { ...K.PARAMS, HUBER_K: Infinity } });
  const lost = d[59].xp - d[60].xp, lostU = u[59].xp - u[60].xp;
  chk(d[60].w < 0.5, "an awful run counts for less than half", f1(d[60].w));
  chk(lost < lostU * 0.5 && lost < d[59].xp * 0.04, "it costs under half what it would undamped, and under 4% of XP", `${lost} vs ${lostU}, of ${d[59].xp}`);
  chk(d[60].level === d[59].level, "and no level");
  const ordinary = d.slice(20, 59).map((r) => r.w);
  chk(ordinary.filter((w) => w === 1).length >= ordinary.length * 0.9, "ordinary runs count in full nine times in ten or more", `${ordinary.filter((w) => w === 1).length} of ${ordinary.length}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## E. Time away");
{
  const t = steady(60, 1, 30, 8).at(-1).track;
  chk(same(K.reading(t, ref), K.reading(t, ref)), "a reading is a function of the table alone");
  const src = [K.reading, K.effectiveSpeed, K.feedRun, K.keyMastery, K.listMastery, K.mergeSkill, K.mergeTrack].map((f) => f.toString()).join("\n");
  chk(!/Date\.now|new Date/.test(src), "nothing in a reading, a feed or a fold asks for the time, so nothing decays while you are away");
  chk(K.daysSince(Math.floor(Date.UTC(2026, 0, 1) / 60000), Date.UTC(2026, 0, 11, 12)) === 10, "the page can say how long ago a level was measured");
}

/* ------------------------------------------------------------------ */
console.log("\n## F. Gaming");
{
  const honest = steady(70, 0.8, 120, 55).at(-1).rd;
  const easy = steady(70, 0.8, 120, 55, { text: ["the", "and", "you", "that", "a", "to", "is", "it"] }).at(-1).rd;
  chk(easy.speed.wpm < honest.speed.wpm - 3 && easy.xp < honest.xp - 1000, "eight easy words over and over rate lower than honest practice", `${f1(easy.speed.wpm)} vs ${f1(honest.speed.wpm)}; ${easy.xp} vs ${honest.xp}`);
  chk(easy.list.share < 0.1 && easy.speed.coverage < 0.6, "and master almost none of the list", `${Math.round(easy.list.share * 100)}%, coverage ${Math.round(easy.speed.coverage * 100)}%`);
  const sprint = steady(70, 0.8, 120, 55, { seconds: 10.5, day: 0.885 }).at(-1).rd;
  chk(sprint.provisional && sprint.level === 0, "runs under 30 seconds set no pace, so sprints alone earn no level");
  const mixed = play(120, (i) => (i % 4 === 0 ? { wpm: 70, e: 0.8 } : { wpm: 70, e: 0.8, seconds: 10.5, day: 0.885 }), { seed: 55, every: 120 }).at(-1).rd;
  chk(Math.abs(mixed.speed.wpm - honest.speed.wpm) < 3.5, "mixed with one-minute runs, sprints read at the one-minute speed", `${f1(mixed.speed.wpm)} vs ${f1(honest.speed.wpm)}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## G. Sync");
{
  const r = S.rng(77);
  const pick = S.zipfPicker(words, r);
  let a = K.newTrack(), b = K.newTrack(), c = K.newTrack();
  for (let i = 0; i < 60; i++) {
    const run = { ...S.typeRun({ tr, pick, s: S.factorFor(tr, ref, 55 + (i % 3) * 3, 1), e: 1, seconds: 60, r }), at: T0 + i * 3600e3, lang: "en-1k" };
    if (i % 3 === 0) a = K.feedRun(a, run).track; else if (i % 3 === 1) b = K.feedRun(b, run).track; else c = K.feedRun(c, run).track;
  }
  const withCur = (t, x) => ({ ...t, cur: K.curOf(K.reading(t, ref), x) });
  a = withCur(a, a.at); b = withCur(b, b.at); c = withCur(c, c.at);
  const sk = (t, day, peak) => ({ tracks: { "qwerty|keyboard": t }, days: { [day]: { "qwerty|keyboard": [t.cur.x, t.cur.w, t.cur.l, t.cur.at, null] } }, peak });
  const A = sk(a, "2026-01-05", 11), B = sk(b, "2026-01-06", 12), C = { ...sk(c, "2026-01-05", 9), tracks: { "qwerty|keyboard": c, "qwerty|touch": b } };
  const m = K.mergeSkill;
  chk(same(m(A, A), K.cleanSkill(A)), "idempotent: a copy folded into itself is unchanged");
  chk(same(m(A, B), m(B, A)), "commutative: either order, the same skill object, byte for byte");
  chk(same(m(m(A, B), C), m(A, m(B, C))), "associative: any grouping, the same");
  chk(same(m(m(A, B), B), m(A, B)), "folding the same copy twice changes nothing");
  const AB = m(A, B);
  chk(AB.peak === 12 && Object.keys(AB.days).length === 2, "the peak level is the higher; each day keeps its reading");
  const later = a.cur.at > b.cur.at ? a : b;
  chk(same(AB.tracks["qwerty|keyboard"].cur, later.cur), "the reading shown is the one from the copy typed last");
  const ABC = m(AB, C);
  chk(same(ABC.tracks["qwerty|touch"], K.cleanTrack(b)) && !same(ABC.tracks["qwerty|keyboard"].keys, b.keys), "tracks fold one by one: a touch screen's table never mixes with a keyboard's");
  const big = { tracks: {}, days: {}, peak: 0 };
  for (let i = 0; i < 20; i++) big.tracks[`qwerty|${i % 2 ? "touch" : "keyboard"}`.replace("qwerty", ["qwerty", "dvorak", "colemak", "azerty", "qwertz", "workman", "norman", "graphite", "canary", "sturdy"][i >> 1])] = { ...a, at: a.at + i };
  for (let i = 0; i < 200; i++) big.days[new Date(Date.UTC(2025, 0, 1) + i * 86400000).toISOString().slice(0, 10)] = { "qwerty|keyboard": [1, 1, 1, i, null] };
  const capped = K.cleanSkill(big);
  chk(Object.keys(capped.tracks).length === K.MAX_TRACKS && Object.keys(capped.days).length === K.MAX_DAYS, `at most ${K.MAX_TRACKS} tracks and ${K.MAX_DAYS} days are kept, the newest`);
  chk(K.cleanSkill({ tracks: { "x|y": a, "qwerty|keyboard": { pace: "no" } }, days: { "not a day": {} }, peak: "9" }).peak === 0 && same(K.cleanSkill({ tracks: { "x|y": a } }).tracks, {}), "anything malformed is dropped, not read");
  const heavy = steady(60, 1, 240, 12, { extras: 0.2 }).at(-1).track;
  chk(Object.keys(heavy.bg).length <= K.MAX_PAIRS && JSON.stringify(heavy).length < 25000, `a well-used track keeps at most ${K.MAX_PAIRS} pairs and stores in under 25,000 characters`, `${Object.keys(heavy.bg).length} pairs, ${JSON.stringify(heavy).length.toLocaleString()} characters`);
}

/* ------------------------------------------------------------------ */
console.log("\n## H. Levels");
{
  chk(K.levelFor(0) === 1 && K.levelFor(4.9) === 1 && K.levelFor(5) === 2 && K.levelFor(60) === 13 && K.levelFor(64.9) === 13, "one level every 5 wpm: 60 to 65 wpm is level 13");
  chk(same(K.levelBand(13), [60, 65]) && K.masteryTarget(13) === 65, "level 13's band is 60 to 65 wpm, and its mastery target is the next level's floor, 65 wpm");
  chk(K.levelFor(68.5, 15) === 15 && K.levelFor(68, 15) === 15 && K.levelFor(67.9, 15) === 14, "under about 67 wpm, a level is kept until the speed is 2 wpm under its floor");
  /* Level 25's floor is 120 wpm: 3% of 116.6 is 3.5, so 116.6 holds it
     and 116.4 (3% of it is 3.49) does not. Level 41's floor is 200 wpm:
     194.2 holds it, 194.1 does not. */
  chk(K.levelFor(116.6, 25) === 25 && K.levelFor(116.4, 25) === 24 && K.levelFor(194.2, 41) === 41 && K.levelFor(194.1, 41) === 39, "faster, a level is kept until the speed is 3% of itself under its floor");
  chk(K.levelHold(40) === 2 && Math.abs(K.levelHold(120) - 3.6) < 1e-9 && Math.abs(K.levelHold(200) - 6) < 1e-9, "the hold is the larger of 2 wpm and 3% of the speed", [40, 120, 200].map((w) => K.levelHold(w)).join());
  chk(K.levelFor(76, 14) === 16, "rising is immediate");
  const first = steady(40, 1, 1, 2).at(-1).rd;
  chk(first.provisional && first.level === 0, `one minute is not enough: no level before ${K.PARAMS.PROVISIONAL_KEYS} presses`, `${first.speed.keys} presses`);
  chk(!steady(40, 1, 6).at(-1).rd.provisional, "six one-minute runs at 40 wpm are enough");
  const t = steady(60, 1, 40, 4).at(-1).track;
  const a = K.reading(t, ref, K.PARAMS, { prevLevel: 0 }), b = K.reading(t, ref, K.PARAMS, { prevLevel: a.level + 1 });
  chk(a.xp === b.xp, "XP does not depend on the level shown, so it cannot dip when a level is gained", `${a.xp} vs ${b.xp}`);
  const lo = K.keyMastery(t, ref, 30), hi = K.keyMastery(t, ref, 90);
  chk(lo.kinds.letters.solid > hi.kinds.letters.solid && lo.score === hi.score, "a higher target makes fewer keys solid, and leaves XP's key part alone", `${lo.kinds.letters.solid} vs ${hi.kinds.letters.solid}`);
  const cur = K.curOf(a, 1000);
  chk(cur.p.reduce((x, y) => x + y, 0) === cur.x && cur.p.every(Number.isInteger), "the four parts shown add up to the XP shown", JSON.stringify(cur));
}

/* ------------------------------------------------------------------ */
console.log("\n## I. Words");
{
  const before = K.regions(steady(40, 1, 40, 4).at(-1).track, ref, cellFor);
  const after = K.regions(steady(55, 1, 40, 4).at(-1).track, ref, cellFor);
  const lines = K.describeChanges(before, after);
  chk(lines.length > 0 && lines.every((l) => /^Your (left|right) hand's (number|top|home|bottom) row is getting faster: \d+ ms to \d+ ms a key\.$/.test(l)), "a faster typist is told which rows got faster, with numbers", lines[0]);
  chk(K.describeChanges(after, after).length === 0, "nothing is said when nothing changed");
  const slowLeft = { pace: 0.05, regions: { "left 2": 0.2, "right 2": 0.01 }, miss: 0.01, expMiss: 0.01 };
  chk(K.reasonLine(slowLeft, false) === "Your left hand's home row was slower than usual in this run.", "a loss from one row is said as that row", K.reasonLine(slowLeft, false));
  chk(K.reasonLine({ pace: 0.12, regions: {}, miss: 0.01, expMiss: 0.01 }, false) === "This run was 12% slower than your usual pace.", "a loss across the board is said as the pace");
  chk(/^You missed 6% of keys in this run, against about 2% usually\.$/.test(K.reasonLine({ pace: 0, regions: {}, miss: 0.06, expMiss: 0.02 }, false)), "a loss from mistakes is said as mistakes");
  chk(K.reasonLine(slowLeft, true) === "" && K.reasonLine({ pace: 0.01, regions: {}, miss: 0.01, expMiss: 0.01 }, false) === "", "and nothing is said when no reason is clear, or the run went the other way");
  const all = [...lines, K.reasonLine(slowLeft, false)].join(" ");
  chk(!/[–—]/.test(all), "no sentence has a dash");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
