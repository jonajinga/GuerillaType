/* The sync fold, held to its laws. Run: npm run sync-merge
   Uses node:test -- no new dependency, no browser, no network.

   src/assets/js/sync/merge.js has four rules for four kinds of data. This
   file does not test them one function at a time; it simulates DEVICES
   (a profile, an id, and the three things a device does: type, upload,
   catch up) and checks what a person would see.

   The test that matters most is "THE ROUND TRIP". The first design of
   this sync uploaded a device's totals as that device's contribution.
   That works until a device has caught up with another one: its totals
   then include the other device's work, the next upload hands that work
   back as its own, and the account inflates a little on every round
   trip. Nothing in a single-device or two-blob test shows it. */
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mergeRemote, mergeSnapshot, toBlob, ownOf, comparable, recomputeStreak, unionById, maxByField, lwwFields,
  ADDITIVE, DEVICE_SETTINGS, DEVICE_PREFERENCES,
} from "../src/assets/js/sync/merge.js";
import { freshQuarters } from "../src/assets/js/engine/pref-depth.js";
import { SESSIONS_CAP, MISSED_WORDS_CAP, SLOW_WORDS_CAP, TYPED_INSTEAD_TOP } from "../src/assets/js/engine/limits.js";
import { addTyped, addDays, dayNumber } from "../src/assets/js/engine/typed-instead.js";
import { feedRun, newTrack, curOf, reading, buildReference, cleanSkill } from "../src/assets/js/engine/skill.js";

const clone = (x) => JSON.parse(JSON.stringify(x));
const eq = (a, b, msg) => assert.deepEqual(clone(a), clone(b), msg);

function blank(id = "11111111-2222-4333-8444-555555555555", name = "Default") {
  return {
    version: 8, id, name, createdAt: "2026-01-01T00:00:00.000Z",
    settings: { layout: "qwerty", language: "en-1k" },
    preferences: { soundTheme: "off", physicalKeyboard: false },
    lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null },
    perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {},
    missedWords: {}, missedWordsPeak: 0, sessions: [], daily: {}, hourly: {},
    achievements: [], testBests: {}, challengeBests: {}, lessonBests: {}, lessonResults: [],
    sessionsByLesson: {}, bookProgress: {}, corpusProgress: {},
    gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} },
    collections: [],
    skill: { tracks: {}, days: {}, peak: 0 },
  };
}

/* A device: a browser with a profile in it. */
let seq = 0;
function device(id, profile = blank()) {
  return { id, p: clone(profile) };
}
/* One finished run, written the way session-recorder.js writes it: the
   totals go up, the day and hour buckets go up, the model is replaced. */
function type(dev, { day, hour = "10", wpm = 60, acc = 97, chars = 100, ms = 30000, keys = { a: 5 }, miss = [], at, xp = 0 } = {}) {
  /* `xp` writes the OLD XP (removed in schema 8), the way a device still
     on an older build keeps adding it: for the tests that it cannot come
     back. */
  const p = dev.p;
  const stamp = at || `${day}T${hour}:00:${String(seq++ % 60).padStart(2, "0")}.000Z`;
  p.sessions.unshift({ id: `s_${dev.id}_${seq}`, at: stamp, mode: "time", wpm, acc, chars, correctChars: chars - 3, ms, suspect: false });
  p.lifetime.sessions += 1; p.lifetime.chars += chars; p.lifetime.correctChars += chars - 3; p.lifetime.totalMs += ms;
  p.lifetime.bestTestWpm = Math.max(p.lifetime.bestTestWpm, wpm); p.lifetime.bestTestAcc = Math.max(p.lifetime.bestTestAcc, acc);
  // The setup's personal best, as the recorder keeps it (engine/test-rules.js).
  const bk = "time:30|en-1k|-|standard|qwerty";
  if (!p.testBests[bk] || wpm > p.testBests[bk].wpm) p.testBests[bk] = { wpm, acc, raw: wpm + 2, cons: 80, at: stamp, id: `s_${dev.id}_${seq}` };
  const d = p.daily[day] || { sessions: 0, timeMs: 0, chars: 0 }; d.sessions++; d.timeMs += ms; d.chars += chars; p.daily[day] = d;
  if (xp > 0) { p.lifetime.xp = (p.lifetime.xp || 0) + xp; d.xp = (d.xp || 0) + xp; }
  const hk = `${day}T${hour}`;
  const h = p.hourly[hk] || { sessions: 0, timeMs: 0, chars: 0 }; h.sessions++; h.timeMs += ms; h.chars += chars; p.hourly[hk] = h;
  for (const [k, n] of Object.entries(keys)) {
    const e = p.perKey[k] || { n: 0, errors: 0, sumMs: 0 }; e.n = Math.min(200, e.n + n); e.sumMs += n * 100; p.perKey[k] = e;
    const c = p.perCharDetail[k] || { n: 0, errors: 0, sumMs: 0, lastSeen: null, lastError: null }; c.n += n; c.sumMs += n * 100; c.lastSeen = Date.parse(stamp); p.perCharDetail[k] = c;
    const f = p.perFinger["L-index"] || { n: 0, errors: 0, sumMs: 0 }; f.n += n; f.sumMs += n * 100; p.perFinger["L-index"] = f;
  }
  for (const w of miss) { const e = p.missedWords[w] || { n: 0, last: 0, since: Date.parse(stamp) }; e.n++; e.last = Date.parse(stamp); p.missedWords[w] = e; }
  p.modelAt = stamp;
  return dev;
}
const upload = (dev) => clone(toBlob(dev.p, dev.id, "2026-06-01T00:00:00.000Z"));
/* "Now" for the fold: after every time the tests stamp, since no change can be later than now (release 245, clampStamps). */
function catchUp(dev, blobs) { dev.p = mergeRemote(dev.p, blobs, { deviceId: dev.id, now: Date.parse("2026-08-01T00:00:00Z") }); return dev; }

/* ---------------- rule 1: additive ---------------- */

test("a device uploads what IT did, not what it shows", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  const b = type(device("devB"), { day: "2026-03-01", chars: 40 });
  catchUp(a, [upload(b)]);
  assert.equal(a.p.lifetime.chars, 140, "the laptop now shows both");
  assert.equal(a.p.daily["2026-03-01"].chars, 140);
  // ...but what it would upload is still only its own hundred.
  eq(ownOf(a.p).lifetime, { sessions: 1, chars: 100, correctChars: 97, totalMs: 30000 });
  eq(ownOf(a.p).daily, { "2026-03-01": { sessions: 1, timeMs: 30000, chars: 100 } });
});

test("THE ROUND TRIP: catching up and uploading again inflates nothing", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100, keys: { a: 10 } });
  const b = type(device("devB"), { day: "2026-03-02", chars: 40, keys: { a: 4 } });
  // A catches up with B, types some more, and uploads.
  catchUp(a, [upload(b)]);
  type(a, { day: "2026-03-03", chars: 7, keys: { a: 1 } });
  const aBlob = upload(a);
  // B catches up with A; then both go round again, twice.
  catchUp(b, [aBlob]);
  for (let i = 0; i < 2; i++) { catchUp(a, [upload(b)]); catchUp(b, [upload(a)]); }
  // A third device that has typed nothing sees exactly what was typed.
  const c = catchUp(device("devC"), [upload(a), upload(b)]);
  for (const d of [a, b, c]) {
    assert.equal(d.p.lifetime.sessions, 3, d.id);
    assert.equal(d.p.lifetime.chars, 147, d.id);
    assert.equal(d.p.lifetime.totalMs, 90000, d.id);
    eq(d.p.daily, {
      "2026-03-01": { sessions: 1, timeMs: 30000, chars: 100 },
      "2026-03-02": { sessions: 1, timeMs: 30000, chars: 40 },
      "2026-03-03": { sessions: 1, timeMs: 30000, chars: 7 },
    }, d.id);
    assert.equal(d.p.perCharDetail.a.n, 15, d.id);
    assert.equal(d.p.perFinger["L-index"].n, 15, d.id);
  }
});

test("idempotent: folding the same blobs in again changes nothing", () => {
  const a = type(device("devA"), { day: "2026-03-01", miss: ["the"] });
  const b = type(device("devB"), { day: "2026-03-02", miss: ["the", "quick"] });
  const blobs = [upload(b)];
  catchUp(a, blobs);
  const once = clone(a.p);
  catchUp(a, blobs); catchUp(a, blobs);
  eq(a.p, once);
});

test("commutative: the order the blobs arrive in does not matter", () => {
  // One local device, cloned for each ordering: the only thing allowed to
  // differ between the runs is the order of the list.
  const start = type(device("devA"), { day: "2026-03-01", keys: { a: 3, b: 9 } });
  const mk = () => device("devA", start.p);
  const b = upload(type(device("devB"), { day: "2026-03-02", keys: { a: 8 }, miss: ["fox"] }));
  const c = upload(type(device("devC"), { day: "2026-03-02", hour: "22", keys: { b: 9, c: 1 }, wpm: 90 }));
  const d = upload(type(device("devD"), { day: "2026-03-04", keys: { z: 2 } }));
  const first = catchUp(mk(), [b, c, d]).p;
  for (const order of [[d, c, b], [c, b, d], [b, d, c]]) eq(catchUp(mk(), order).p, first);
});

test("convergent: devices that have all seen each other agree", () => {
  const a = type(type(device("devA"), { day: "2026-03-01", keys: { a: 50 } }), { day: "2026-03-02", wpm: 88 });
  const b = type(device("devB"), { day: "2026-03-02", keys: { a: 50, b: 3 }, miss: ["lazy"] });
  const c = type(device("devC"), { day: "2026-03-03", keys: { c: 7 }, acc: 100 });
  const [ba, bb, bc] = [upload(a), upload(b), upload(c)];
  catchUp(a, [bb, bc]); catchUp(b, [ba, bc]); catchUp(c, [ba, bb]);
  eq(comparable(a.p), comparable(b.p));
  eq(comparable(b.p), comparable(c.p));
  assert.equal(a.p.lifetime.sessions, 4);
});

test("the same day on two devices adds up; it does not collapse to one", () => {
  const a = type(device("devA"), { day: "2026-04-01", chars: 10, ms: 1000 });
  const b = type(type(device("devB"), { day: "2026-04-01", chars: 20, ms: 2000 }), { day: "2026-04-01", chars: 5, ms: 500 });
  catchUp(a, [upload(b)]);
  eq(a.p.daily["2026-04-01"], { sessions: 3, timeMs: 3500, chars: 35 });
});

test("a device that goes away takes only its own contribution with it", () => {
  // The base is recomputed from scratch on every pull, so a blob that is
  // no longer in the account stops counting. (Deleting a device's data is
  // not a feature yet; this is what keeps it possible.)
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  const b = upload(type(device("devB"), { day: "2026-03-02", chars: 40 }));
  catchUp(a, [b]);
  assert.equal(a.p.lifetime.chars, 140);
  catchUp(a, []);
  assert.equal(a.p.lifetime.chars, 100);
  eq(Object.keys(a.p.daily), ["2026-03-01"]);
});

test("our own blob in the list is ignored, so a device can never count itself twice", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  catchUp(a, [upload(a)]);
  assert.equal(a.p.lifetime.chars, 100);
  assert.equal(a.p.daily["2026-03-01"].sessions, 1);
});

test("a contribution is never negative, even from totals somebody edited by hand", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  catchUp(a, [upload(type(device("devB"), { day: "2026-03-01", chars: 40 }))]);
  a.p.lifetime.chars = 5;                      // below the base of 40
  a.p.daily["2026-03-01"].chars = 5;
  assert.equal(ownOf(a.p).lifetime.chars, 0);
  assert.equal(ownOf(a.p).daily["2026-03-01"].chars, 0);
});

test("lifetime bests of counted tests are the best anywhere; the streak is recomputed across devices", () => {
  // Laptop Monday and Tuesday, phone Wednesday. Each alone thinks the
  // streak broke; together it is three days.
  const laptop = type(type(device("devA"), { day: "2026-03-02", wpm: 80, acc: 95 }), { day: "2026-03-03", wpm: 70 });
  const phone = type(device("devB"), { day: "2026-03-04", wpm: 60, acc: 99 });
  catchUp(laptop, [upload(phone)]);
  assert.equal(laptop.p.lifetime.streakDays, 3);
  assert.equal(laptop.p.lifetime.lastDay, "2026-03-04");
  assert.equal(laptop.p.lifetime.bestTestWpm, 80);
  assert.equal(laptop.p.lifetime.bestTestAcc, 99);
  eq(recomputeStreak({ "2026-03-01": { sessions: 1 }, "2026-03-02": { sessions: 1 }, "2026-03-05": { sessions: 1 }, "2026-03-06": { sessions: 1 } }),
    { streakDays: 2, lastDay: "2026-03-06" });
});

/* ---------------- the old XP: removed in schema 8 ----------------

   XP used to be a sum like `chars`, kept as lifetime.xp and
   daily[day].xp. The owner removed it on 7 November 2026: XP now
   measures skill (engine/skill.js, below). A device still on an older
   build keeps adding the old XP and uploads it in its contribution, and
   a backup from before has it. None of those may bring it back. */

test("the old XP: a device still on an older build cannot bring it back", () => {
  const a = type(device("devA"), { day: "2026-05-01" });
  const old = type(device("devOld"), { day: "2026-05-01", xp: 120 });
  const blob = upload(old);
  blob.own.lifetime.xp = 120;                  // an older build sends it
  blob.own.daily["2026-05-01"].xp = 120;
  catchUp(a, [blob]);
  assert.equal("xp" in a.p.lifetime, false);
  assert.equal("xp" in a.p.daily["2026-05-01"], false);
  assert.equal(a.p.daily["2026-05-01"].sessions, 2, "and everything else still adds up");
  assert.equal("xp" in ownOf(a.p).lifetime, false, "and none is uploaded");
  assert.equal("xp" in a.p.sync.base.lifetime, false, "nor kept in the base");
});

test("the old XP: a local copy that has not migrated loses it in the fold", () => {
  const a = type(device("devA"), { day: "2026-05-01", xp: 60 });
  const b = type(device("devB"), { day: "2026-05-02" });
  catchUp(a, [upload(b)]);
  assert.equal("xp" in a.p.lifetime, false);
  assert.equal(Object.values(a.p.daily).some((d) => "xp" in d), false);
});

test("the old XP: a backup that has it brings none back", () => {
  const a = type(device("devA"), { day: "2026-05-01" });
  const backup = type(device("devA"), { day: "2026-05-02", xp: 80 }).p;
  const merged = mergeSnapshot(a.p, backup, { now: Date.parse("2026-06-01T00:00:00Z") });
  assert.equal("xp" in merged.lifetime, false);
  assert.equal(Object.values(merged.daily).some((d) => "xp" in d), false);
  const kept = mergeSnapshot({ ...a.p, sync: { base: {} } }, backup, { keepTotals: true, now: Date.parse("2026-06-01T00:00:00Z") });
  assert.equal("xp" in kept.lifetime, false, "nor into a syncing profile");
});

/* ---------------- skill: XP and levels (engine/skill.js) ----------------

   Per track (a layout and a kind of input), a table of evidence: the
   pace, each key and each pair, each a window that the fold settles
   entry by entry (more presses, then the newer), never by adding, as it
   does the adaptive model. The reading shown goes with the copy typed
   last, the day readings by time, and the peak level is the higher. */

const REF = buildReference("the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part".split(" "));
/* A device's runs on one track, from a seed: keys at about `ms` each. */
function practise(track, { seed, runs = 6, ms = 220, at = Date.parse("2026-05-01T10:00:00Z") }) {
  const rnd = mulberry32(seed);
  let t = track || newTrack();
  for (let r = 0; r < runs; r++) {
    const keys = [];
    let prev = null;
    for (let i = 0; i < 300; i++) {
      const w = REF.words[Math.floor(rnd() * REF.words.length)] + " ";
      for (const ch of w) { keys.push({ prev, ch, ok: rnd() > 0.02, ms: prev ? ms * (0.6 + rnd() * 0.8) : NaN }); prev = ch; }
    }
    t = feedRun(t, { keys, seconds: 60, at: at + r * 3600e3, cons: 80, lang: "en-1k" }).track;
  }
  const rd = reading(t, REF);
  return { ...t, cur: curOf(rd, t.at) };
}
function withSkill(dev, tid, opts, peakDay = "2026-05-01") {
  const t = practise(dev.p.skill.tracks[tid], opts);
  dev.p.skill.tracks[tid] = t;
  dev.p.skill.days[peakDay] = { ...(dev.p.skill.days[peakDay] || {}), [tid]: [t.cur.x, t.cur.w, t.cur.l, t.cur.at, null] };
  dev.p.skill.peak = Math.max(dev.p.skill.peak, t.cur.l);
  return dev;
}

test("skill: two devices fold to one table, one XP and one level, in any order", () => {
  const a = withSkill(type(device("devA"), { day: "2026-05-01" }), "qwerty|keyboard", { seed: 1, ms: 200 });
  const b = withSkill(type(device("devB"), { day: "2026-05-02" }), "qwerty|keyboard", { seed: 2, ms: 260, at: Date.parse("2026-05-02T10:00:00Z") }, "2026-05-02");
  const c = device("devC");
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]); catchUp(c, [upload(b), upload(a)]);
  eq(a.p.skill, b.p.skill);
  eq(c.p.skill, a.p.skill);
  assert.equal(a.p.skill.tracks["qwerty|keyboard"].cur.at, b.p.skill.tracks["qwerty|keyboard"].cur.at, "the reading shown is from the device typed last");
  assert.ok(a.p.skill.tracks["qwerty|keyboard"].cur.w < 60, "B typed last, and slower: the level shown is B's");
  assert.equal(Object.keys(a.p.skill.days).length, 2, "each device's day reading is kept");
  const once = clone(a.p.skill);
  catchUp(a, [upload(b)]); catchUp(a, [upload(b)]);
  eq(a.p.skill, once, "folding the same blobs in again changes nothing");
});

test("skill: THE ROUND TRIP adds nothing: a table is never summed", () => {
  const a = withSkill(type(device("devA"), { day: "2026-05-01" }), "qwerty|keyboard", { seed: 3 });
  const b = type(device("devB"), { day: "2026-05-02" });
  for (let i = 0; i < 4; i++) { catchUp(b, [upload(a)]); catchUp(a, [upload(b)]); }
  const pace = a.p.skill.tracks["qwerty|keyboard"].pace;
  assert.ok(pace[0] <= 3000, "the pace window stays a window");
  eq(b.p.skill, a.p.skill);
});

test("skill: a touch screen's track never mixes with a keyboard's, and the peak is the higher", () => {
  const a = withSkill(type(device("devA"), { day: "2026-05-01" }), "qwerty|keyboard", { seed: 4, ms: 180 });
  const b = withSkill(type(device("devB"), { day: "2026-05-01" }), "qwerty|touch", { seed: 5, ms: 400 });
  const kb = clone(a.p.skill.tracks["qwerty|keyboard"]), touch = clone(b.p.skill.tracks["qwerty|touch"]);
  catchUp(a, [upload(b)]);
  eq(a.p.skill.tracks["qwerty|keyboard"], kb);
  eq(a.p.skill.tracks["qwerty|touch"], touch);
  assert.equal(a.p.skill.peak, Math.max(kb.cur.l, touch.cur.l));
});

test("skill: a blob from a device that predates it takes nothing away, and garbage is dropped", () => {
  const a = withSkill(type(device("devA"), { day: "2026-05-01" }), "qwerty|keyboard", { seed: 6 });
  const mine = clone(a.p.skill);
  const old = upload(type(device("devOld"), { day: "2026-05-01" }));
  delete old.skill;
  catchUp(a, [old]);
  eq(a.p.skill, cleanSkill(mine));
  const bad = upload(type(device("devBad"), { day: "2026-05-01" }));
  bad.skill = { tracks: { "qwerty|keyboard": { pace: "x" }, "<b>|touch": mine.tracks["qwerty|keyboard"] }, days: { nope: 1 }, peak: "99" };
  catchUp(a, [bad]);
  eq(a.p.skill, cleanSkill(mine));
});

/* ---------------- rule 2: model ---------------- */

test("a new device adopts the established model instead of starting from nothing", () => {
  const old = type(device("devA"), { day: "2026-03-01", keys: { a: 150, s: 90 } });
  const fresh = catchUp(device("devB"), [upload(old)]);
  eq(fresh.p.perKey.a, { n: 150, errors: 0, sumMs: 15000 });
  eq(fresh.p.perKey.s, { n: 90, errors: 0, sumMs: 9000 });
});

test("the model is never summed: two devices at the cap stay at the cap", () => {
  const a = type(device("devA"), { day: "2026-03-01", keys: { a: 200 }, at: "2026-03-01T10:00:00.000Z" });
  const b = type(device("devB"), { day: "2026-03-02", keys: { a: 200 }, at: "2026-03-02T10:00:00.000Z" });
  b.p.perKey.a.sumMs = 31000;                  // B is the slower, later keyboard
  catchUp(a, [upload(b)]);
  assert.equal(a.p.perKey.a.n, 200, "a sum would be 400, which adaptive.js can never produce");
  // Between equals, whichever device typed most recently.
  assert.equal(a.p.perKey.a.sumMs, 31000);
});

test("adopting a model and uploading it again cannot inflate it", () => {
  const a = type(device("devA"), { day: "2026-03-01", keys: { a: 120 } });
  const b = type(device("devB"), { day: "2026-03-02", keys: { b: 30 } });
  for (let i = 0; i < 4; i++) { catchUp(a, [upload(b)]); catchUp(b, [upload(a)]); }
  eq(a.p.perKey, { a: { n: 120, errors: 0, sumMs: 12000 }, b: { n: 30, errors: 0, sumMs: 3000 } });
  eq(b.p.perKey, a.p.perKey);
});

test("Reset adaptive model on one device resets it for the profile", () => {
  const a = type(device("devA"), { day: "2026-03-01", keys: { a: 150 } });
  const b = type(device("devB"), { day: "2026-03-01", keys: { a: 60, b: 20 } });
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  assert.equal(a.p.perCharDetail.a.n, 210);
  // The reset, as settings does it: clear the five maps, stamp an epoch,
  // and fold the cleared counters back out of the base.
  const RESET = "2026-03-05T00:00:00.000Z";
  Object.assign(a.p, { perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {}, modelEpoch: RESET, modelAt: null });
  a.p.sync.base.perFinger = {}; a.p.sync.base.perCharDetail = {};
  // B has not heard yet. A catching up with B's OLD blob must not bring it back.
  catchUp(a, [upload(b)]);
  eq(a.p.perKey, {}); eq(a.p.perCharDetail, {}); eq(a.p.perFinger, {});
  // B hears about it and drops its own model too -- but not its activity.
  catchUp(b, [upload(a)]);
  eq(b.p.perKey, {}); eq(b.p.perCharDetail, {}); eq(b.p.perFinger, {});
  assert.equal(b.p.modelEpoch, RESET);
  assert.equal(b.p.lifetime.sessions, 2, "sessions and totals are not part of the model");
  assert.equal(Object.keys(b.p.daily).length, 1);
  // Typing after the reset counts again, and sums across devices as before.
  type(a, { day: "2026-03-06", keys: { a: 5 } }); type(b, { day: "2026-03-06", keys: { a: 2 } });
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  assert.equal(a.p.perCharDetail.a.n, 7);
  assert.equal(b.p.perCharDetail.a.n, 7);
  assert.equal(a.p.perKey.a.n, 5);
});

test("missed words take the highest count and the latest sighting, not a sum", () => {
  const a = type(type(device("devA"), { day: "2026-03-01", miss: ["the"] }), { day: "2026-03-02", miss: ["the"] });
  const b = type(device("devB"), { day: "2026-03-04", miss: ["the", "quick"] });
  for (let i = 0; i < 3; i++) { catchUp(a, [upload(b)]); catchUp(b, [upload(a)]); }
  assert.equal(a.p.missedWords.the.n, 2);
  assert.equal(a.p.missedWords.quick.n, 1);
  assert.equal(new Date(a.p.missedWords.the.last).toISOString().slice(0, 10), "2026-03-04");
  eq(a.p.missedWords, b.p.missedWords);
});

test("a clean typing is a word typed to its end with no wrong key in it (release 247)", async () => {
  const { cleanWordsOf, MISSED_CLEAN_TO_RETIRE } = await import("../src/assets/js/engine/session-recorder.js");
  eq(cleanWordsOf("the quick, brown fox", [5], 20), ["the", "brown", "fox"]);
  eq(cleanWordsOf("the quick brown", [], 9), ["the", "quick"], "a word not reached is not counted");
  assert.equal(MISSED_CLEAN_TO_RETIRE, 3);
});

test("a missed word typed cleanly three times on one device leaves the list on every device (release 247)", () => {
  const a = type(device("devA"), { day: "2026-03-01", miss: ["the", "fox"] });
  const b = type(device("devB"), { day: "2026-03-01", miss: ["the"] });
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  // A retires "the" (engine/session-recorder.js): gone from its list, with a mark.
  delete a.p.missedWords.the;
  a.p.missedRetired = { the: Date.parse("2026-03-02T00:00:00Z") };
  catchUp(b, [upload(a)]);
  assert.ok(!("the" in b.p.missedWords), "B drops the word A retired");
  assert.ok("fox" in b.p.missedWords, "and keeps the others");
  catchUp(a, [upload(b)]);
  assert.ok(!("the" in a.p.missedWords), "B's old copy does not bring it back to A");
  // Missed again after it was retired, it is new and comes back.
  type(b, { day: "2026-03-05", miss: ["the"] });
  catchUp(a, [upload(b)]);
  assert.ok("the" in a.p.missedWords, "a miss after the retirement brings it back");
});

test("clearing the missed-words list on one device clears it on the others, and stays cleared", () => {
  const a = type(device("devA"), { day: "2026-03-01", miss: ["the", "fox"] });
  const b = type(device("devB"), { day: "2026-03-01", miss: ["lazy"] });
  catchUp(a, [upload(b)]);
  a.p.missedWords = {}; a.p.resets = { missed: "2026-03-02T00:00:00.000Z" };
  catchUp(a, [upload(b)]);
  eq(a.p.missedWords, {}, "B's old blob must not bring the list back");
  catchUp(b, [upload(a)]);
  eq(b.p.missedWords, {});
  // A word missed AFTER the reset is new information and survives.
  type(b, { day: "2026-03-03", miss: ["dog"] });
  catchUp(a, [upload(b)]);
  eq(Object.keys(a.p.missedWords), ["dog"]);
});

test("a device that has not heard of a clear keeps only what it missed after the clear", () => {
  const a = device("devA"), b = device("devB");
  // B misses "fox" five times before the clear, on the same day.
  type(b, { day: "2026-03-01", miss: ["fox", "fox", "fox", "fox", "fox"] });
  // A clears the list on 2 March; B has not heard yet.
  a.p.resets = { missed: "2026-03-02T00:00:00.000Z" };
  // B misses "fox" once more, and "dog" for the first time, after the clear.
  type(b, { day: "2026-03-03", miss: ["fox", "dog"] });
  catchUp(a, [upload(b)]);
  // The five pre-clear misses are gone; "dog", missed after the clear, stays.
  eq(Object.keys(a.p.missedWords), ["dog"]);
  eq(a.p.missedWords.dog.n, 1);
});

test("the missed-words list is trimmed to the same cap the recorder uses", () => {
  const a = device("devA"), b = device("devB");
  for (let i = 0; i < MISSED_WORDS_CAP; i++) a.p.missedWords["a" + i] = { n: 1, last: Date.parse("2026-05-01") + i };
  for (let i = 0; i < 40; i++) b.p.missedWords["b" + i] = { n: 9, last: Date.parse("2026-05-30") };
  catchUp(a, [upload(b)]);
  assert.equal(Object.keys(a.p.missedWords).length, MISSED_WORDS_CAP);
  assert.ok("b0" in a.p.missedWords && "b39" in a.p.missedWords, "the recent, often-missed words are the ones kept");
});

/* ---------------- rule 3: best / union ---------------- */

test("sessions are a union by id, newest first, capped; nothing is counted twice", () => {
  const a = type(type(device("devA"), { day: "2026-03-01" }), { day: "2026-03-03" });
  const b = type(device("devB"), { day: "2026-03-02" });
  catchUp(a, [upload(b)]); catchUp(a, [upload(b)]);
  eq(a.p.sessions.map((s) => s.at.slice(0, 10)), ["2026-03-03", "2026-03-02", "2026-03-01"]);
  const many = Array.from({ length: SESSIONS_CAP + 40 }, (_, i) => ({ id: "x" + i, at: new Date(Date.parse("2026-01-01") + i * 60000).toISOString(), wpm: 1 }));
  const big = device("devC"); big.p.sessions = many.slice().reverse();
  catchUp(a, [upload(big)]);
  assert.equal(a.p.sessions.length, SESSIONS_CAP);
  assert.equal(a.p.sessions[0].at.slice(0, 10), "2026-03-03");
});

/* Release 33 (plans/boards.md, E6): a long run keeps its reading with
   it, an optional `en` beside its minutes. A run from before has none,
   and a fold leaves both as they came. */
test("a long run's reading travels with it, and an older long run is left as it was", () => {
  const a = device("devA");
  const b = device("devB");
  const read = { id: "s_long", at: "2026-03-05T10:00:00.000Z", mode: "time", duration: 1800, wpm: 66, acc: 96, chars: 9900, correctChars: 9800, ms: 1800000, suspect: false, noBest: "paused",
    sp: [[70, 97], [68, 96], [66, 96], [64, 95]], en: { tk: [["q", 212, 268], ["p", 180, 226]], tw: 2, b: 1, bm: 240000 } };
  const old = { id: "s_old", at: "2026-03-05T09:00:00.000Z", mode: "time", duration: 600, wpm: 60, acc: 97, chars: 3000, correctChars: 2950, ms: 600000, suspect: false, sp: [[60, 97], [60, 97]] };
  b.p.sessions = [read, old];
  catchUp(a, [upload(b)]);
  const got = Object.fromEntries(a.p.sessions.map((s) => [s.id, s]));
  eq(got.s_long, read, "the keys that tired, the breaks and the minutes arrive as they left");
  eq(got.s_old, old, "a long run kept before has no reading, and gains none");
  eq(mergeRemote(a.p, [upload(b)], { deviceId: "devA" }).sessions, a.p.sessions, "a second fold changes nothing");
});

test("a run's setup and its reason for no best travel with it, untouched by a fold", () => {
  const a = device("devA");
  const b = device("devB");
  const run = { id: "s_setup", at: "2026-03-04T10:00:00.000Z", mode: "time", duration: 60, wpm: 70, acc: 97, chars: 350, correctChars: 340, ms: 60000, suspect: false, lang: "en-5k", layout: "dvorak", extras: "pn", rule: "assisted" };
  const early = { id: "s_early", at: "2026-03-04T11:00:00.000Z", mode: "time", duration: 60, wpm: 90, acc: 98, chars: 60, correctChars: 59, ms: 6600, suspect: false, rule: "standard", noBest: "early" };
  b.p.sessions = [early, run];
  catchUp(a, [upload(b)]);
  const got = Object.fromEntries(a.p.sessions.map((s) => [s.id, s]));
  eq(got.s_setup, run, "the extras, the rule level, the list and the layout arrive as they left");
  eq(got.s_early, early, "and so does why a run set no best");
  const again = mergeRemote(a.p, [upload(b)], { deviceId: "devA" });
  eq(again.sessions, a.p.sessions, "a second fold changes nothing");
});

test("personal bests per setup: the faster whole run per key, across devices", () => {
  const a = device("devA"), b = device("devB");
  const k60 = "time:60|en-1k|-|standard|qwerty", k60p = "time:60|en-1k|p|standard|qwerty", kq = "quote:short|-|-|assisted|dvorak";
  a.p.testBests = { [k60]: { wpm: 80, acc: 96, raw: 82, cons: 78, at: "2026-03-02T10:00:00.000Z", id: "s_a1" }, [k60p]: { wpm: 61, acc: 95, raw: 63, cons: 75, at: "2026-03-02T11:00:00.000Z", id: "s_a2" } };
  b.p.testBests = { [k60]: { wpm: 84, acc: 94, raw: 86, cons: 70, at: "2026-03-03T10:00:00.000Z", id: "s_b1" }, [kq]: { wpm: 66, acc: 99, raw: 67, cons: 81, at: "2026-03-01T10:00:00.000Z", id: "s_b2" } };
  const ba = upload(a), bb = upload(b);
  eq(ba.testBests, a.p.testBests, "a blob carries the bests per setup");
  catchUp(a, [bb]); catchUp(b, [ba]);
  eq(a.p.testBests[k60], b.p.testBests[k60], "both devices keep the same record for a setup");
  assert.equal(a.p.testBests[k60].id, "s_b1", "the faster run, whole");
  assert.equal(a.p.testBests[k60p].wpm, 61, "a setup only one device has comes across");
  assert.equal(a.p.testBests[kq].wpm, 66);
  eq(comparable(a.p).testBests, comparable(b.p).testBests, "convergent");
  eq(mergeRemote(a.p, [bb], { deviceId: "devA" }).testBests, a.p.testBests, "idempotent");
});

test("the day's picks typed: a pick marked on either device is marked on both, with its faster run", () => {
  /* today/marks.js: { "<day>.<slot>": { wpm, at } }. */
  const a = device("devA"), b = device("devB");
  a.p.todayPicks = { "2026-12-12.short": { wpm: 61, at: "2026-12-12T08:00:00.000Z" }, "2026-12-12.passage": { wpm: 58, at: "2026-12-12T08:05:00.000Z" } };
  b.p.todayPicks = { "2026-12-12.short": { wpm: 70, at: "2026-12-12T20:00:00.000Z" }, "2026-12-12.verse": { wpm: 52, at: "2026-12-12T20:10:00.000Z" } };
  const ba = upload(a), bb = upload(b);
  eq(ba.todayPicks, a.p.todayPicks, "a blob carries the marks");
  catchUp(a, [bb]); catchUp(b, [ba]);
  assert.equal(Object.keys(a.p.todayPicks).length, 3, "three picks of the day are marked");
  assert.equal(a.p.todayPicks["2026-12-12.short"].wpm, 70, "the faster run of a pick typed on both");
  eq(a.p.todayPicks, b.p.todayPicks, "convergent");
  eq(mergeRemote(a.p, [bb], { deviceId: "devA" }).todayPicks, a.p.todayPicks, "idempotent");
  const fresh = device("devC");
  catchUp(fresh, [ba]);
  eq(fresh.p.todayPicks, ba.todayPicks, "a device that never typed a pick takes the marks");
});

test("a quote's own best: the faster whole run per quote, rules and layout, its name with it", () => {
  /* qid keys share testBests with the setup bests (engine/test-rules.js,
     quoteBestKey), so they merge the same way: per key, the faster run
     whole, its first words and author included. */
  const a = device("devA"), b = device("devB");
  const qs = "qid:q-do-love|standard|qwerty", qa = "qid:q-do-love|assisted|qwerty", qo = "qid:q-other|standard|qwerty";
  const rec = (wpm, at, id) => ({ wpm, acc: 97, raw: wpm + 1, cons: 80, at, id, t: "The only way to do great...", by: "Steve Jobs" });
  a.p.testBests = { [qs]: rec(71, "2026-03-02T10:00:00.000Z", "s_a1"), [qa]: rec(90, "2026-03-02T11:00:00.000Z", "s_a2") };
  b.p.testBests = { [qs]: rec(77, "2026-03-04T10:00:00.000Z", "s_b1"), [qo]: { ...rec(55, "2026-03-01T10:00:00.000Z", "s_b2"), t: "Another quote", by: "Someone" } };
  const ba = upload(a), bb = upload(b);
  catchUp(a, [bb]); catchUp(b, [ba]);
  eq(a.p.testBests[qs], b.p.testBests[qs], "both devices keep the same record for the quote");
  assert.equal(a.p.testBests[qs].id, "s_b1", "the faster run, a later one here");
  assert.equal(a.p.testBests[qs].t, "The only way to do great...", "with the quote's first words");
  assert.equal(b.p.testBests[qa].wpm, 90, "another rule level is a best of its own, and comes across");
  assert.equal(a.p.testBests[qo].by, "Someone", "a quote only one device has comes across with its author");
  eq(comparable(a.p).testBests, comparable(b.p).testBests, "convergent");
  eq(mergeRemote(b.p, [ba], { deviceId: "devB" }).testBests, b.p.testBests, "idempotent");
});

test("the old bests never come back: not from an old device's blob, nor from what an old tab wrote here", () => {
  /* Schema 7 removed modeBests and the lifetime best speed and accuracy
     for everyone. A device still on the old build uploads them (`best`,
     `modeBests`) and may have written them into this browser's profile
     from a tab that was open across the deploy. */
  const a = type(device("devA"), { day: "2026-03-05", wpm: 61, acc: 95 });
  a.p.modeBests = { "time:60": { wpm: 190, acc: 100, at: "2026-01-01T00:00:00.000Z" } };
  a.p.lifetime.bestWpm = 190; a.p.lifetime.bestAccuracy = 100;
  const old = { ...upload(type(device("devOld"), { day: "2026-03-04", wpm: 50, acc: 90 })) };
  delete old.testBest; delete old.testBests;
  old.best = { bestWpm: 210, bestAccuracy: 100 };
  old.modeBests = { "time:15": { wpm: 210, acc: 100, at: "2026-01-02T00:00:00.000Z" } };
  catchUp(a, [old]);
  assert.ok(!("modeBests" in a.p), "no mode bests after a fold, from either side");
  assert.ok(!("bestWpm" in a.p.lifetime) && !("bestAccuracy" in a.p.lifetime), "and no old lifetime best");
  assert.equal(a.p.lifetime.bestTestWpm, 61, "the lifetime best is the counted tests' own");
  assert.equal(a.p.lifetime.bestTestAcc, 95);
  const blob = upload(a);
  assert.ok(!("modeBests" in blob) && !("best" in blob), "and a blob no longer carries them");
  const restored = mergeSnapshot(blank(), { ...clone(a.p), modeBests: { "time:60": { wpm: 300 } }, lifetime: { ...a.p.lifetime, bestWpm: 300 } });
  assert.ok(!("modeBests" in restored) && !("bestWpm" in restored.lifetime), "nor does a backup file that has them");
});

test("the highest pace won in a game is the higher of two devices', and its hard wins with it, whichever is folded first", () => {
  const won = (id, topPace) => { const d = device(id); d.p.gameStats.byMode = { "boss-normal": { highScore: topPace * 10, bestStreak: 1, rounds: 1, totalCaught: 5, wins: 1, topPace, hardWins: topPace / 5 } }; return d; };
  for (const [x, y] of [[50, 65], [65, 50]]) {
    const a = won("devA", x), b = won("devB", y);
    catchUp(a, [upload(b)]);
    assert.equal(a.p.gameStats.byMode["boss-normal"].topPace, 65);
    assert.equal(a.p.gameStats.byMode["boss-normal"].hardWins, 13, "and so are the wins at a hard pace");
  }
  const none = device("devA");
  none.p.gameStats.byMode = { "catch-classic": { highScore: 10, bestStreak: 1, rounds: 1, totalCaught: 5 } };
  catchUp(none, [upload(won("devB", 50))]);
  assert.equal(none.p.gameStats.byMode["boss-normal"].topPace, 50, "and one device's alone is kept");
  assert.ok(!("topPace" in none.p.gameStats.byMode["catch-classic"]), "a mode with no pace gains none");
  assert.ok(!("hardWins" in none.p.gameStats.byMode["catch-classic"]), "nor a count of hard wins");
});

test("a personal best is one whole run, never the best wpm glued to the best accuracy", () => {
  const x = { "time:60": { wpm: 80, acc: 97, at: "2026-03-02T10:00:00.000Z" } };
  const y = { "time:60": { wpm: 70, acc: 99, at: "2026-03-03T10:00:00.000Z" }, "time:30": { wpm: 55, acc: 90, at: "2026-03-01T00:00:00.000Z" } };
  const m = maxByField(x, y);
  eq(m["time:60"], { wpm: 80, acc: 97, at: "2026-03-02T10:00:00.000Z" });
  eq(m["time:30"], y["time:30"]);
  eq(maxByField(y, x), m, "and it does not depend on which side is which");
  // Equal speed: the run that set it first keeps the record.
  const tie = maxByField({ k: { wpm: 60, acc: 90, at: "2026-03-05T00:00:00.000Z" } }, { k: { wpm: 60, acc: 99, at: "2026-03-01T00:00:00.000Z" } });
  assert.equal(tie.k.at, "2026-03-01T00:00:00.000Z");
});

test("achievements, lesson bests and lesson history join; the per-lesson index is rebuilt", () => {
  const a = device("devA"), b = device("devB");
  a.p.achievements = ["first-steps"]; b.p.achievements = ["night-owl", "first-steps"];
  a.p.lessonBests = { 3: { wpm: 30, acc: 95, at: "2026-03-01T00:00:00.000Z" } };
  a.p.storiesDone = { crow: { wpm: 30, acc: 99, at: "2026-12-24T00:00:00.000Z" } };
  b.p.storiesDone = { crow: { wpm: 34, acc: 96, at: "2026-12-25T00:00:00.000Z" } };
  /* A unit's newer check wins, better or worse, since the day it comes back follows from it. */
  a.p.courseUnits = { "biology-cell": { typed: "2026-12-24T00:00:00.000Z", at: "2026-12-24T00:00:00.000Z", right: 6, of: 6, round: 1, due: "2026-12-26T00:00:00.000Z" } };
  b.p.courseUnits = { "biology-cell": { typed: "2026-12-24T00:00:00.000Z", at: "2026-12-26T00:00:00.000Z", right: 2, of: 4, round: 2, due: "2027-01-02T00:00:00.000Z" } };
  b.p.courseTerms = { "biology-cell:nucleus": { box: 1, due: "2026-12-28T00:00:00.000Z" } };
  b.p.lessonBests = { 3: { wpm: 41, acc: 92, at: "2026-03-02T00:00:00.000Z" }, 4: { wpm: 20, acc: 91, at: "2026-03-02T00:00:00.000Z" } };
  a.p.lessonResults = [{ lessonId: 3, sessionId: "s1", at: "2026-03-01T00:00:00.000Z", wpm: 30 }];
  b.p.lessonResults = [{ lessonId: 3, sessionId: "s2", at: "2026-03-02T00:00:00.000Z", wpm: 41 }, { lessonId: 4, sessionId: "s3", at: "2026-03-02T01:00:00.000Z", wpm: 20 }];
  catchUp(a, [upload(b)]);
  eq(a.p.achievements, ["first-steps", "night-owl"]);
  assert.equal(a.p.lessonBests[3].wpm, 41);
  assert.equal(a.p.storiesDone.crow.wpm, 34);
  assert.equal(a.p.courseUnits["biology-cell"].round, 2);
  assert.ok(!Object.keys(a.p.courseTerms || {}).length, "the words missed in a check never leave the browser");
  assert.ok(!JSON.stringify(upload(b)).includes("courseTerms"), "nor stand in what is sent");
  assert.equal(a.p.lessonBests[4].wpm, 20);
  eq(a.p.sessionsByLesson, { 3: ["s2", "s1"], 4: ["s3"] });
});

test("un-marking a quote, or resetting a book, on one device sticks on the others", () => {
  const mark = (at) => ({ wpm: 50, acc: 95, at });
  const a = device("devA"), b = device("devB");
  a.p.corpusProgress = { quote: { q1: mark("2026-03-01T00:00:00.000Z"), q2: mark("2026-03-01T00:00:00.000Z") }, poem: { p1: mark("2026-03-01T00:00:00.000Z") } };
  b.p.corpusProgress = clone(a.p.corpusProgress);
  a.p.bookProgress = { emma: { typed: { "0:p1": mark("2026-03-01T00:00:00.000Z") }, lastChapter: 0, lastParagraphId: "p1" } };
  b.p.bookProgress = clone(a.p.bookProgress);
  // On A: reset one quote, every poem, and the whole book.
  delete a.p.corpusProgress.quote.q1; a.p.corpusProgress.poem = {}; a.p.bookProgress.emma.typed = {};
  a.p.resets = { "corpus:quote:q1": "2026-03-02T00:00:00.000Z", "corpus:poem": "2026-03-02T00:00:00.000Z", "book:emma": "2026-03-02T00:00:00.000Z" };
  catchUp(a, [upload(b)]);
  eq(Object.keys(a.p.corpusProgress.quote), ["q2"], "B still had q1; it must not come back");
  eq(a.p.corpusProgress.poem, {});
  eq(a.p.bookProgress.emma.typed, {});
  catchUp(b, [upload(a)]);
  eq(Object.keys(b.p.corpusProgress.quote), ["q2"]);
  eq(b.p.bookProgress.emma.typed, {});
  // Typed again after the reset: that is new and it counts.
  b.p.corpusProgress.quote.q1 = mark("2026-03-03T00:00:00.000Z");
  catchUp(a, [upload(b)]);
  assert.equal(a.p.corpusProgress.quote.q1.at, "2026-03-03T00:00:00.000Z");
});

test("a book bookmark follows whoever read last, and marks for a different edition are not mixed in", () => {
  const a = device("devA"), b = device("devB");
  a.p.bookProgress = { emma: { typed: { "5:p9": { wpm: 40, acc: 95, at: "2026-03-01T00:00:00.000Z" } }, lastChapter: 5, lastParagraphId: "p9", lastPage: 2, sig: "v1" } };
  // B went back to chapter 2 later. The reader belongs in chapter 2.
  b.p.bookProgress = { emma: { typed: { "2:p3": { wpm: 50, acc: 96, at: "2026-03-04T00:00:00.000Z" } }, lastChapter: 2, lastParagraphId: "p3", lastPage: 0, sig: "v1" } };
  catchUp(a, [upload(b)]);
  assert.equal(a.p.bookProgress.emma.lastChapter, 2);
  assert.equal(a.p.bookProgress.emma.lastParagraphId, "p3");
  eq(Object.keys(a.p.bookProgress.emma.typed).sort(), ["2:p3", "5:p9"]);
  // A different chapter structure: keep the local marks whole.
  const c = device("devC");
  c.p.bookProgress = { emma: { typed: { "1:x": { wpm: 99, acc: 99, at: "2026-04-01T00:00:00.000Z" } }, lastChapter: 1, lastParagraphId: "x", sig: "v2" } };
  catchUp(a, [upload(b), upload(c)]);
  assert.ok(!("1:x" in a.p.bookProgress.emma.typed));
  assert.equal(a.p.bookProgress.emma.sig, "v1");
});

/* ---------------- rule 4: last writer, per field ---------------- */

/* A set keeps the whole look beside it, in preferences.kitLooks, and not
   in the set (social/my-sets.js). An older page knows no such preference:
   whenever it saves a set it rewrites every set as a name and its things,
   and it never writes kitLooks. Saving after a newer page, it must not
   take the looks away. */
test("a set's look, kept on a new page, is not lost to an older page that saves after it", () => {
  const look = { field: { pic: "m:head:grin:teal:chimpanzee", body: "", dyes: ["dye-head-cobalt"], worn: "head-cap" } };
  const fresh = device("devNew"), old = device("devOld");
  fresh.p.preferences = { ...fresh.p.preferences, kits: [{ name: "Field", worn: ["head-cap"] }], kitLooks: look };
  fresh.p.preferencesAt = { kits: "2026-03-01T00:00:00.000Z", kitLooks: "2026-03-01T00:00:00.000Z" };
  /* The older page, four days later: it adds a set, writes the list as it knows it, and stamps the list alone. */
  old.p.preferences = { ...old.p.preferences, kits: [{ name: "Field", worn: ["head-cap"] }, { name: "Parade", worn: ["frame-rope"] }] };
  old.p.preferencesAt = { kits: "2026-03-05T00:00:00.000Z" };
  catchUp(fresh, [upload(old)]); catchUp(old, [upload(fresh)]);
  for (const d of [fresh, old]) {
    eq(d.p.preferences.kitLooks, look, d.id);
    eq(d.p.preferences.kits.map((k) => k.name).sort(), ["Field", "Parade"], d.id);
  }
  /* And a second round changes nothing. */
  catchUp(fresh, [upload(old)]); catchUp(old, [upload(fresh)]);
  for (const d of [fresh, old]) eq(d.p.preferences.kitLooks, look, d.id);
});

test("settings are last-writer-wins PER FIELD, so two devices changing different things both keep theirs", () => {
  const a = device("devA"), b = device("devB");
  a.p.preferences = { ...a.p.preferences, themePreset: "nord", soundTheme: "off" };
  a.p.preferencesAt = { themePreset: "2026-03-05T00:00:00.000Z", soundTheme: "2026-03-01T00:00:00.000Z" };
  b.p.preferences = { ...b.p.preferences, themePreset: "dracula", soundTheme: "typewriter" };
  b.p.preferencesAt = { themePreset: "2026-03-01T00:00:00.000Z", soundTheme: "2026-03-05T00:00:00.000Z" };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.preferences.themePreset, "nord", d.id);
    assert.equal(d.p.preferences.soundTheme, "typewriter", d.id);
  }
  // With no time on either side the device you are sitting at wins.
  const r = lwwFields({ caret: "line" }, { caret: "block" }, {}, {});
  assert.equal(r.values.caret, "line");
});

test("settings that describe the machine never leave it and are never overwritten", () => {
  const a = device("devA"), b = device("devB");
  a.p.settings.layout = "dvorak"; a.p.settingsAt = { layout: "2026-03-01T00:00:00.000Z" };
  b.p.settings.layout = "colemak"; b.p.settingsAt = { layout: "2026-03-09T00:00:00.000Z" };
  b.p.preferences.physicalKeyboard = true; b.p.preferencesAt = { physicalKeyboard: "2026-03-09T00:00:00.000Z" };
  const blob = upload(b);
  for (const k of DEVICE_SETTINGS) assert.ok(!(k in blob.settings) && !(k in blob.settingsAt), k);
  for (const k of DEVICE_PREFERENCES) assert.ok(!(k in blob.preferences) && !(k in blob.preferencesAt), k);
  catchUp(a, [blob]);
  assert.equal(a.p.settings.layout, "dvorak");
  assert.equal(a.p.preferences.physicalKeyboard, false);
});

test("the profile name and the quote collections go to whoever changed them last", () => {
  const a = device("devA"), b = device("devB");
  a.p.name = "Work"; a.p.nameAt = "2026-03-01T00:00:00.000Z";
  b.p.name = "Office"; b.p.nameAt = "2026-03-02T00:00:00.000Z";
  a.p.collections = [{ id: "c1", name: "Stoics", ids: ["q1"] }]; a.p.collectionsAt = "2026-03-05T00:00:00.000Z";
  b.p.collections = [{ id: "c1", name: "Stoics", ids: ["q1"] }, { id: "c2", name: "Old", ids: [] }]; b.p.collectionsAt = "2026-03-02T00:00:00.000Z";
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.name, "Office", d.id);
    // A deleted c2 on the later device stays deleted.
    eq(d.p.collections.map((c) => c.id), ["c1"], d.id);
  }
});

test("a quote collection from a device on schema 8 arrives in schema 9's shape (release 44)", () => {
  const a = device("devA"), b = device("devB");
  a.p.collections = [{ id: "c1", name: "Mixed", createdAt: "2026-03-01T00:00:00.000Z", items: [{ kind: "poem", id: "p-blake-tyger" }] }];
  a.p.collectionsAt = "2026-03-01T00:00:00.000Z";
  // The older build still writes a quote collection as `ids`, and changed it last.
  b.p.collections = [{ id: "c1", name: "Stoics", ids: ["q1", "q2"], createdAt: "2026-03-01T00:00:00.000Z" }];
  b.p.collectionsAt = "2026-03-02T00:00:00.000Z";
  catchUp(a, [upload(b)]);
  eq(a.p.collections, [{ id: "c1", name: "Stoics", createdAt: "2026-03-01T00:00:00.000Z", items: [{ kind: "quote", id: "q1" }, { kind: "quote", id: "q2" }] }]);
  assert.equal(a.p.collectionsAt, "2026-03-02T00:00:00.000Z");
});

/* ---------------- the blob ---------------- */

test("a blob carries no bookkeeping from the device that made it", () => {
  const a = type(device("devA"), { day: "2026-03-01" });
  catchUp(a, [upload(type(device("devB"), { day: "2026-03-02" }))]);
  const blob = upload(a);
  assert.ok(!("sync" in blob));
  assert.equal(blob.v, 2);
  assert.equal(blob.deviceId, "devA");
  // Totals are not in it at all; only the contribution is.
  for (const f of Object.keys(ADDITIVE)) assert.ok(!(f in blob), f);
  assert.ok(!("lifetime" in blob));
  /* works and workCh: the typing totals per work (engine/work-stats.js),
     sums like the days. */
  /* typedInstead: the keys typed in each key's place (release 256), sums;
     typedInsteadDay: the day each was last typed (release 272), maxes. */
  /* service: each week's service points, time and runs (release 311),
     sums like the days; boardTime: the time typed on each keyboard. */
  eq(Object.keys(blob.own).sort(), ["boardTime", "daily", "hourly", "lifetime", "perCharDetail", "perFinger", "service", "textCh", "textStats", "typedInstead", "typedInsteadDay", "workCh", "works"]);
});

test("garbage in the list is skipped, not thrown on", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  const good = upload(type(device("devB"), { day: "2026-03-02", chars: 40 }));
  catchUp(a, [null, 7, "nope", {}, { deviceId: "devX" }, { deviceId: "devY", own: "x", sessions: 3, model: null, resets: [] }, good]);
  assert.equal(a.p.lifetime.chars, 140);
  assert.equal(a.p.sessions.length, 2);
});

/* ---------------- restoring a backup ---------------- */

/* A backup file is not another device: it is the same profile at another
   moment, so nearly everything in it is already here. Import used to
   replace the profile wholesale, which lost whatever was typed since the
   export; adding it as if it were a device would double everything. */

test("importing a backup of the same profile doubles nothing and loses nothing", () => {
  const a = type(type(device("devA"), { day: "2026-03-01", chars: 100, keys: { a: 10 }, miss: ["the"] }), { day: "2026-03-02", chars: 50, keys: { s: 1 } });
  const backup = clone(a.p);                          // exported here
  type(a, { day: "2026-03-03", chars: 7, keys: { a: 2 } });   // then more typing
  const merged = mergeSnapshot(a.p, backup);
  assert.equal(merged.lifetime.sessions, 3);
  assert.equal(merged.lifetime.chars, 157);
  eq(merged.daily, a.p.daily);
  assert.equal(merged.perCharDetail.a.n, 12);
  assert.equal(merged.sessions.length, 3, "the run typed after the export is still there");
  assert.equal(merged.missedWords.the.n, 1);
  // Importing the same file again is a no-op.
  eq(mergeSnapshot(merged, backup), merged);
});

test("a backup that holds more than the browser restores the difference", () => {
  const a = type(type(device("devA"), { day: "2026-03-01", chars: 100, wpm: 72 }), { day: "2026-03-02", chars: 50 });
  const backup = clone(a.p);
  // The same profile in a browser that was wiped.
  const restored = mergeSnapshot(blank(), backup);
  assert.equal(restored.lifetime.chars, 150);
  assert.equal(restored.lifetime.sessions, 2);
  assert.equal(restored.lifetime.bestTestWpm, 72);
  assert.equal(restored.lifetime.streakDays, 2);
  assert.equal(restored.sessions.length, 2);
  eq(restored.daily, backup.daily);
  eq(restored.perKey, backup.perKey);
});

test("a backup imported into a SYNCING profile joins its history and leaves the account totals alone", () => {
  // The totals of a syncing profile are the sum of what its devices have
  // uploaded. Raising them from a file would make this device upload the
  // difference as new work of its own, on top of whoever really did it.
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  catchUp(a, [upload(type(device("devB"), { day: "2026-03-02", chars: 40 }))]);
  const before = clone(a.p);
  const file = type(type(device("devX"), { day: "2026-02-01", chars: 900, wpm: 99 }), { day: "2026-02-02", chars: 900 }).p;
  const merged = mergeSnapshot(a.p, file, { keepTotals: true });
  assert.equal(merged.lifetime.chars, before.lifetime.chars);
  assert.equal(merged.lifetime.sessions, before.lifetime.sessions);
  eq(merged.daily, before.daily);
  eq(merged.sync, before.sync);
  eq(ownOf(merged), ownOf(before), "what this device would upload as its own has not grown");
  // History and bests are not sums, so they join as they always do.
  assert.equal(merged.sessions.length, 4);
  assert.equal(merged.lifetime.bestTestWpm, 99);
});

test("a quote re-typed after a reset survives a faster record from before it on another device", () => {
  // The phone typed q1 at 80 wpm. The laptop un-marks q1 (a reset), then
  // re-types it at 55. The phone has not heard of the reset yet.
  const phone = device("devP"), laptop = device("devL");
  phone.p.corpusProgress = { quote: { q1: { wpm: 80, acc: 99, at: "2026-03-01T10:00:00.000Z" } } };
  laptop.p.corpusProgress = { quote: { q1: { wpm: 80, acc: 99, at: "2026-03-01T10:00:00.000Z" } } };
  laptop.p.resets = { "corpus:quote:q1": "2026-03-02T10:00:00.000Z" };
  laptop.p.corpusProgress = { quote: { q1: { wpm: 55, acc: 97, at: "2026-03-03T10:00:00.000Z" } } };
  catchUp(laptop, [upload(phone)]);
  assert.equal(laptop.p.corpusProgress.quote.q1 && laptop.p.corpusProgress.quote.q1.wpm, 55, "the laptop keeps its new record");
  catchUp(phone, [upload(laptop)]);
  assert.equal(phone.p.corpusProgress.quote.q1 && phone.p.corpusProgress.quote.q1.wpm, 55, "and the phone takes it, dropping its old one");
  // The same for a book paragraph.
  const a = device("devA"), b = device("devB");
  b.p.bookProgress = { alice: { typed: { "0:p1": { wpm: 90, at: "2026-03-01T00:00:00.000Z" } }, lastChapter: 0 } };
  a.p.resets = { "book:alice": "2026-03-02T00:00:00.000Z" };
  a.p.bookProgress = { alice: { typed: { "0:p1": { wpm: 40, at: "2026-03-03T00:00:00.000Z" } }, lastChapter: 0 } };
  catchUp(a, [upload(b)]);
  assert.equal(a.p.bookProgress.alice.typed["0:p1"] && a.p.bookProgress.alice.typed["0:p1"].wpm, 40);
});

test("auto-advance switched on for two different modes on two devices keeps both", () => {
  const phone = device("devP"), laptop = device("devL");
  for (const d of [phone, laptop]) { d.p.preferences.autoAdvance = { book: false, lesson: false }; d.p.preferencesAt = {}; }
  phone.p.preferences.autoAdvance = { book: true, lesson: false };
  phone.p.preferencesAt = { autoAdvance: "2026-03-01T10:00:00.000Z", "autoAdvance.book": "2026-03-01T10:00:00.000Z" };
  laptop.p.preferences.autoAdvance = { book: false, lesson: true };
  laptop.p.preferencesAt = { autoAdvance: "2026-03-01T10:05:00.000Z", "autoAdvance.lesson": "2026-03-01T10:05:00.000Z" };
  catchUp(phone, [upload(laptop)]);
  catchUp(laptop, [upload(phone)]);
  eq(phone.p.preferences.autoAdvance, { book: true, lesson: true });
  eq(laptop.p.preferences.autoAdvance, { book: true, lesson: true });
  // The same switch changed on both: the later change wins, both ways.
  laptop.p.preferences.autoAdvance = { ...laptop.p.preferences.autoAdvance, book: false };
  laptop.p.preferencesAt = { ...laptop.p.preferencesAt, autoAdvance: "2026-03-02T00:00:00.000Z", "autoAdvance.book": "2026-03-02T00:00:00.000Z" };
  catchUp(phone, [upload(laptop)]);
  eq(phone.p.preferences.autoAdvance, { book: false, lesson: true });
  // A device without part stamps is read by the whole value's stamp.
  const old = device("devO");
  old.p.preferences.autoAdvance = { book: true, lesson: false };
  old.p.preferencesAt = { autoAdvance: "2026-03-03T00:00:00.000Z" };
  catchUp(phone, [upload(laptop), upload(old)]);
  eq(phone.p.preferences.autoAdvance, { book: true, lesson: false });
});

test("a word missed in a text of your own never leaves the device", () => {
  // session-recorder.js marks such a word with c:1. The blob must not
  // carry it; the fold must not drop it; the mark must survive a fold.
  const a = type(device("devA"), { day: "2026-03-01", miss: ["the"] });
  a.p.missedWords.heirloom = { n: 2, last: Date.parse("2026-03-01T10:00:00Z"), c: 1 };
  const blob = upload(a);
  eq(Object.keys(blob.missedWords), ["the"]);
  const b = type(device("devB"), { day: "2026-03-02", miss: ["the", "quick"] });
  catchUp(a, [upload(b)]);
  eq(Object.keys(a.p.missedWords).sort(), ["heirloom", "quick", "the"]);
  assert.equal(a.p.missedWords.heirloom.c, 1, "the mark survives the fold");
  eq(Object.keys(upload(a).missedWords).sort(), ["quick", "the"], "and still keeps the word off the wire");
  catchUp(b, [upload(a)]);
  assert.equal("heirloom" in b.p.missedWords, false, "the other device never sees it");
});

test("a restored backup that JOINS its own account doubles nothing", () => {
  // The laptop has typed and uploaded. Its backup file is restored on a new
  // machine, which then signs in. The new machine has the laptop's totals
  // already, and has contributed none of them.
  const a = type(type(device("devA"), { day: "2026-03-01", chars: 100, keys: { a: 10 } }), { day: "2026-03-02", chars: 50, keys: { a: 5 } });
  const { sync, ...backup } = clone(a.p);
  const b = device("devB", backup);
  b.p = mergeRemote(b.p, [upload(a)], { deviceId: "devB", joining: true });
  assert.equal(b.p.lifetime.chars, 150);
  assert.equal(b.p.lifetime.sessions, 2);
  eq(b.p.daily, a.p.daily);
  assert.equal(b.p.perCharDetail.a.n, 15);
  // Nothing of it is the new machine's own, so it uploads nothing as its own...
  eq(ownOf(b.p).lifetime, { sessions: 0, chars: 0, correctChars: 0, totalMs: 0 });
  eq(ownOf(b.p).daily, {});
  // ...and the laptop, catching up, sees no change.
  catchUp(a, [upload(b)]);
  assert.equal(a.p.lifetime.chars, 150);
  // From here it is an ordinary device: what it types is its own, once.
  type(b, { day: "2026-03-03", chars: 7, keys: { a: 1 } });
  catchUp(b, [upload(a)]);
  catchUp(a, [upload(b)]);
  for (const d of [a, b]) {
    assert.equal(d.p.lifetime.chars, 157, d.id);
    assert.equal(d.p.lifetime.sessions, 3, d.id);
    assert.equal(d.p.perCharDetail.a.n, 16, d.id);
  }
});

test("a joining copy that holds work the account has not seen keeps it", () => {
  const a = type(device("devA"), { day: "2026-03-01", chars: 100 });
  const { sync, ...backup } = clone(a.p);
  // Restored, then used for a day before signing in.
  const b = type(device("devB", backup), { day: "2026-03-05", chars: 30 });
  b.p = mergeRemote(b.p, [upload(a)], { deviceId: "devB", joining: true });
  assert.equal(b.p.lifetime.chars, 130);
  eq(ownOf(b.p).daily, { "2026-03-05": { sessions: 1, timeMs: 30000, chars: 30 } });
  catchUp(a, [upload(b)]);
  assert.equal(a.p.lifetime.chars, 130);
  assert.equal(a.p.lifetime.sessions, 2);
  // Joining once is enough: the same fold again, as an ordinary device, changes nothing.
  const again = clone(b.p);
  catchUp(b, [upload(a)]);
  eq(comparable(b.p), comparable(again));
});

test("unionById keeps the later record on a collision, and its order never depends on argument order", () => {
  const x = [{ id: "s", at: "2026-01-01T00:00:00Z", wpm: 10 }];
  const y = [{ id: "s", at: "2026-06-01T00:00:00Z", wpm: 99 }];
  assert.equal(unionById(x, y)[0].wpm, 99);
  assert.equal(unionById(y, x)[0].wpm, 99);
  const same = [{ id: "b", at: "2026-01-01T00:00:00Z" }, { id: "a", at: "2026-01-01T00:00:00Z" }];
  eq(unionById(same, []).map((r) => r.id), unionById(same.slice().reverse(), []).map((r) => r.id));
});

/* ---------------- social-lite (M9) ----------------

   Five new things in a profile, all chosen by the person and none of
   them typed: which result tags are on (tagDefs), a run's tags
   (session.tags), settings presets (presets), favourite quotes
   (favorites) and their ratings (ratings). How far the inbox had been
   read (inboxReadAt) is dropped since the inbox went (8 November
   2026). Each has its own rule in sync/merge.js foldSocial; each is held here to the three laws, and every one that
   can be taken back is held to "the taking back travels and stays". */

const T = (d, h = "10") => `2026-07-${String(d).padStart(2, "0")}T${h}:00:00.000Z`;

test("M9 tags: a tag switched on one device and off on another is settled per tag, the later choice winning", () => {
  const a = device("devA"), b = device("devB");
  a.p.tagDefs = { tired: { on: true, at: T(1) }, coffee: { on: true, at: T(5) } };
  b.p.tagDefs = { tired: { on: false, at: T(3) }, music: { on: true, at: T(2) } };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    eq(d.p.tagDefs, { tired: { on: false, at: T(3) }, coffee: { on: true, at: T(5) }, music: { on: true, at: T(2) } }, d.id);
  }
  eq(comparable(a.p), comparable(b.p));
});

test("M9 tags: only the fixed words travel; anything else in a blob is dropped, never folded in", () => {
  const a = device("devA"), b = device("devB");
  b.p.tagDefs = { "my secret words": { on: true, at: T(1) }, focused: { on: "yes", at: T(1) }, standing: { on: true } };
  const blob = upload(b);
  blob.sessions = [{ id: "s1", at: T(1), wpm: 50, tags: ["focused", "a sentence of my own", 7], tagsAt: T(2) }];
  catchUp(a, [blob]);
  eq(a.p.tagDefs, { focused: { on: false, at: T(1) } }, "unknown ids and stampless entries are gone; a non-boolean reads as off");
  eq(a.p.sessions[0].tags, ["focused"]);
});

test("M9 a run's tags: a tag added on the phone after both had the run reaches the laptop, and so does taking it off", () => {
  const laptop = type(device("devL"), { day: "2026-07-01" });
  const phone = catchUp(device("devP"), [upload(laptop)]);
  const id = laptop.p.sessions[0].id;
  phone.p.sessions = phone.p.sessions.map((s) => (s.id === id ? { ...s, tags: ["tired", "travel"], tagsAt: T(2) } : s));
  catchUp(laptop, [upload(phone)]);
  eq(laptop.p.sessions[0].tags, ["tired", "travel"], "the laptop has the phone's tags");
  // Untagged on the laptop later; the phone's older tags must not come back.
  laptop.p.sessions = laptop.p.sessions.map((s) => ({ ...s, tags: [], tagsAt: T(3) }));
  catchUp(laptop, [upload(phone)]);
  eq(laptop.p.sessions[0].tags, [], "the phone's older tags do not come back");
  catchUp(phone, [upload(laptop)]);
  eq(phone.p.sessions[0].tags, [], "and the phone hears that they were taken off");
  eq(comparable(phone.p), comparable(laptop.p));
  assert.equal(phone.p.lifetime.sessions, 1, "tagging a run never makes it a second run");
});

test("A note on a run: the later one wins on each run by itself, an emptied one stays empty, and only text of 280 characters travels", () => {
  const laptop = type(device("devL"), { day: "2026-07-01" }), phone = catchUp(device("devP"), [upload(laptop)]);
  const id = laptop.p.sessions[0].id, put = (d, note, noteAt) => { d.p.sessions = d.p.sessions.map((s) => (s.id === id ? { ...s, note, noteAt } : s)); };
  put(phone, "new keyboard", T(2));
  catchUp(laptop, [upload(phone)]);
  eq(laptop.p.sessions[0].note, "new keyboard");
  put(laptop, "", T(3));
  catchUp(laptop, [upload(phone)]);
  eq(laptop.p.sessions[0].note, "", "the phone's older note does not come back");
  catchUp(phone, [upload(laptop)]);
  eq(phone.p.sessions[0].note, "", "and the phone's goes");
  eq(comparable(phone.p), comparable(laptop.p));
  put(phone, "x".repeat(500), T(4));
  catchUp(laptop, [upload(phone)]);
  eq(laptop.p.sessions[0].note.length, 280);
  assert.equal(laptop.p.lifetime.sessions, 1, "a note never makes it a second run");
});

test("M9 presets: last writer per slot, a deletion travels, and a slot saved again after it wins", () => {
  const a = device("devA"), b = device("devB");
  const preset = (at, practice, extra = {}) => ({ at, practice, auto: false, settings: { language: "en-1k", ...extra }, preferences: { difficulty: "expert" } });
  a.p.presets = { A: preset(T(1), "time-60"), B: preset(T(4), "words-50") };
  b.p.presets = { A: preset(T(2), "time-30"), C: preset(T(1), "quote") };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.presets.A.practice, "time-30", d.id + ": the later save of slot A");
    assert.equal(d.p.presets.B.practice, "words-50", d.id);
    assert.equal(d.p.presets.C.practice, "quote", d.id);
  }
  // A deletes C. B, still holding C, folds A in: C stays deleted.
  a.p.presets = { ...a.p.presets, C: { at: T(6), deleted: true } };
  const stale = upload(b);
  catchUp(a, [stale]);
  assert.equal(a.p.presets.C.deleted, true, "B's older copy does not bring C back");
  catchUp(b, [upload(a)]);
  assert.equal(b.p.presets.C.deleted, true, "and B hears about the deletion");
  // Saved again in slot C after the deletion: that is new.
  b.p.presets = { ...b.p.presets, C: preset(T(8), "zen") };
  catchUp(a, [upload(b)]);
  assert.equal(a.p.presets.C.practice, "zen");
  eq(comparable(a.p), comparable(catchUp(b, [upload(a)]).p));
});

test("M9 presets: only slots A to H, only known practices, and only values a control can produce", () => {
  const a = device("devA"), b = device("devB");
  b.p.presets = {
    A: { at: T(1), practice: "time-60", settings: { language: "en-1k", caret: "a whole sentence here" }, preferences: { minWpm: 40, stopOnError: "word", note: "hi" } },
    Z: { at: T(1), practice: "time-60", settings: {}, preferences: {} },
    B: { at: T(1), practice: "custom-text", settings: {}, preferences: {} },
  };
  catchUp(a, [upload(b)]);
  eq(Object.keys(a.p.presets), ["A"]);
  eq(a.p.presets.A.settings, { language: "en-1k" }, "a sentence is not a setting");
  eq(a.p.presets.A.preferences, { stopOnError: "word", minWpm: 40 }, "an unknown preference is not kept");
});

test("M9 favourites: a union, an un-favourite travels and stays, and favouriting again after it counts", () => {
  const a = device("devA"), b = device("devB");
  a.p.favorites = [{ id: "q-do-love", at: T(1) }];
  b.p.favorites = [{ id: "q-thousand-miles", at: T(2) }, { id: "q-do-love", at: T(1) }];
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  eq(a.p.favorites.map((f) => f.id), ["q-thousand-miles", "q-do-love"], "newest first");
  eq(b.p.favorites, a.p.favorites);
  // Un-favourited on A, as personal.js does it: removed, and a reset note.
  a.p.favorites = a.p.favorites.filter((f) => f.id !== "q-do-love");
  a.p.resets = { ...(a.p.resets || {}), "fav:q-do-love": T(3) };
  catchUp(a, [upload(b)]);
  eq(a.p.favorites.map((f) => f.id), ["q-thousand-miles"], "B's copy does not bring it back");
  catchUp(b, [upload(a)]);
  eq(b.p.favorites.map((f) => f.id), ["q-thousand-miles"], "B drops it too");
  // Favourited again on B, after the note: new, and it stays.
  b.p.favorites = [{ id: "q-do-love", at: T(4) }, ...b.p.favorites];
  catchUp(a, [upload(b)]);
  eq(a.p.favorites.map((f) => f.id), ["q-do-love", "q-thousand-miles"]);
  eq(comparable(a.p), comparable(catchUp(b, [upload(a)]).p));
});

test("M9 favourites: capped at 500 on every device, the same 500, and nothing that is not a quote id", () => {
  const a = device("devA"), b = device("devB");
  a.p.favorites = Array.from({ length: 400 }, (_, i) => ({ id: `q-a${i}`, at: new Date(Date.parse(T(1)) + i * 1000).toISOString() }));
  b.p.favorites = Array.from({ length: 300 }, (_, i) => ({ id: `q-b${i}`, at: new Date(Date.parse(T(2)) + i * 1000).toISOString() }));
  b.p.favorites.push({ id: "Not A Quote Id!", at: T(9) }, { id: "q-x" });
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  assert.equal(a.p.favorites.length, 500);
  eq(a.p.favorites, b.p.favorites, "both devices keep the same 500");
  assert.ok(a.p.favorites.every((f) => /^q-[ab]\d+$/.test(f.id)), "the bad entries are gone");
  assert.equal(a.p.favorites[0].id, "q-b299", "the newest favourites are the ones kept");
});

test("M9 ratings: last writer per quote, and clearing a rating travels", () => {
  const a = device("devA"), b = device("devB");
  a.p.ratings = { "q-do-love": { r: 5, at: T(1) }, "q-roads-diverged": { r: 2, at: T(4) } };
  b.p.ratings = { "q-do-love": { r: 3, at: T(2) }, "q-roads-diverged": { r: 4, at: T(3) }, "q-bad": { r: 9, at: T(5) }, "q-worse": { r: 2.5, at: T(5) } };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) eq(d.p.ratings, { "q-do-love": { r: 3, at: T(2) }, "q-roads-diverged": { r: 2, at: T(4) } }, d.id);
  a.p.ratings = { ...a.p.ratings, "q-do-love": { r: 0, at: T(6) } };
  catchUp(b, [upload(a)]);
  assert.equal(b.p.ratings["q-do-love"].r, 0, "the cleared rating wins over the older 3");
  catchUp(a, [upload(b)]);
  assert.equal(a.p.ratings["q-do-love"].r, 0);
});

/* A poem's, an idiom's or a parable's favourite and rating (the owner's
   answer of 14 November 2026): keys of their own, folded by the quotes'
   rules, and nothing of a quote's moves. */
test("Item favourites and ratings: a union with resets, last writer per entry, and the quotes' keys untouched", () => {
  const a = device("devA"), b = device("devB");
  a.p.favorites = [{ id: "q-do-love", at: T(1) }];
  a.p.itemFavorites = [{ id: "poem:p-blake-tyger", at: T(1) }];
  b.p.itemFavorites = [{ id: "idiom:id-acid-test", at: T(2) }, { id: "poem:p-blake-tyger", at: T(1) }, { id: "q-do-love", at: T(3) }, { id: "song:x", at: T(3) }];
  a.p.itemRatings = { "parable:p-aesop-ant": { r: 5, at: T(1) } };
  b.p.itemRatings = { "parable:p-aesop-ant": { r: 2, at: T(2) }, "q-do-love": { r: 4, at: T(2) } };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  eq(a.p.itemFavorites.map((f) => f.id), ["idiom:id-acid-test", "poem:p-blake-tyger"], "newest first, and only a poem's, an idiom's or a parable's");
  eq(b.p.itemFavorites, a.p.itemFavorites);
  for (const d of [a, b]) eq(d.p.itemRatings, { "parable:p-aesop-ant": { r: 2, at: T(2) } }, d.id);
  eq(a.p.favorites, [{ id: "q-do-love", at: T(1) }], "a quote's favourite stays where it was");
  assert.ok(!("ratings" in a.p), "and no quote rating appears");
  // Un-favourited on A: removed, and the note "fav:<kind>:<id>".
  a.p.itemFavorites = a.p.itemFavorites.filter((f) => f.id !== "poem:p-blake-tyger");
  a.p.resets = { ...(a.p.resets || {}), "fav:poem:p-blake-tyger": T(3) };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  eq(b.p.itemFavorites.map((f) => f.id), ["idiom:id-acid-test"], "the un-favourite travels and stays");
  a.p.itemRatings = { ...a.p.itemRatings, "parable:p-aesop-ant": { r: 0, at: T(4) } };
  catchUp(b, [upload(a)]);
  assert.equal(b.p.itemRatings["parable:p-aesop-ant"].r, 0, "a cleared rating travels");
  eq(comparable(a.p), comparable(catchUp(b, [upload(a)]).p));
});

test("Item favourites and ratings: a device on an older build drops nothing on a newer one, and an old profile keeps its shape", () => {
  const a = type(device("devA"), { day: "2026-07-01" });
  const b = type(device("devB"), { day: "2026-07-02" });
  catchUp(a, [upload(b)]);
  for (const k of ["itemFavorites", "itemRatings"]) assert.ok(!(k in a.p), k + " is not written into a profile that has none");
  a.p.itemFavorites = [{ id: "poem:p-blake-tyger", at: T(1) }];
  /* An older build's blob has neither key. */
  const old = upload(b); delete old.itemFavorites; delete old.itemRatings;
  catchUp(a, [old]);
  eq(a.p.itemFavorites, [{ id: "poem:p-blake-tyger", at: T(1) }], "the newer device keeps its own");
});

test("M9 inbox: gone (8 November 2026); no device carries the read mark on, and none brings it back", () => {
  const a = device("devA"), b = device("devB"), c = device("devC");
  a.p.inboxReadAt = T(3); b.p.inboxReadAt = T(5);
  assert.ok(!("inboxReadAt" in upload(b)), "an upload leaves the read mark out");
  /* A blob from a device still on an older build may still carry one. */
  const old = { ...upload(b), inboxReadAt: T(5) };
  catchUp(a, [old, upload(c)]); catchUp(b, [upload(a), upload(c)]); catchUp(c, [upload(a), old]);
  for (const d of [a, b, c]) assert.ok(!("inboxReadAt" in d.p), d.id);
});

test("M9 laws together: idempotent, commutative and convergent with every new field in play", () => {
  const mk = (id, n) => {
    const d = type(device(id), { day: `2026-07-0${n}` });
    d.p.sessions[0] = { ...d.p.sessions[0], tags: ["focused"], tagsAt: T(n, "11") };
    d.p.tagDefs = { focused: { on: n % 2 === 1, at: T(n) }, music: { on: true, at: T(9 - n) } };
    d.p.presets = { A: { at: T(n), practice: n % 2 ? "time-60" : "words-25", auto: n === 2, settings: { language: "en-1k" }, preferences: {} } };
    d.p.favorites = [{ id: `q-fav${n}`, at: T(n) }, { id: "q-shared", at: T(1) }];
    d.p.ratings = { "q-shared": { r: n, at: T(n) } };
    return d;
  };
  const a = mk("devA", 1), b = mk("devB", 2), c = mk("devC", 3);
  c.p.resets = { "fav:q-shared": T(2) };
  const [ba, bb, bc] = [upload(a), upload(b), upload(c)];
  catchUp(a, [bb, bc]); catchUp(b, [ba, bc]); catchUp(c, [ba, bb]);
  eq(comparable(a.p), comparable(b.p), "convergent (a, b)");
  eq(comparable(b.p), comparable(c.p), "convergent (b, c)");
  eq(a.p.favorites.map((f) => f.id).sort(), ["q-fav1", "q-fav2", "q-fav3"], "the reset on C took q-shared off every device");
  assert.equal(a.p.ratings["q-shared"].r, 3);
  assert.equal(a.p.presets.A.practice, "time-60");
  const once = clone(a.p);
  catchUp(a, [bb, bc]); catchUp(a, [bc, bb]);
  eq(a.p, once, "idempotent, and the order does not matter");
  const start = mk("devA", 1);
  const first = catchUp(device("devA", start.p), [bb, bc]).p;
  eq(catchUp(device("devA", start.p), [bc, bb]).p, first, "commutative");
});

test("M9 a profile from before M9 keeps its shape through a fold, and a blob carries the new fields", () => {
  const a = type(device("devA"), { day: "2026-07-01" });
  const b = type(device("devB"), { day: "2026-07-02" });
  catchUp(a, [upload(b)]);
  for (const k of ["tagDefs", "presets", "favorites", "ratings", "inboxReadAt"]) assert.ok(!(k in a.p), k + " is not written into a profile that has none");
  assert.ok(!("tags" in a.p.sessions[0]) && !("tagsAt" in a.p.sessions[0]), "and a run nobody tagged gets no tags field");
  b.p.favorites = [{ id: "q-do-love", at: T(1) }];
  const blob = upload(b);
  eq(blob.favorites, [{ id: "q-do-love", at: T(1) }]);
  for (const k of ["tagDefs", "presets", "ratings"]) eq(blob[k], {}, k);
});

test("M9 a backup imported after an un-favourite does not bring the favourite back", () => {
  const a = device("devA");
  a.p.favorites = [{ id: "q-do-love", at: T(1) }];
  a.p.presets = { B: { at: T(1), practice: "quote", auto: true, settings: {}, preferences: {} } };
  const backup = clone(a.p);
  a.p.favorites = [];
  a.p.resets = { "fav:q-do-love": T(2) };
  a.p.presets = { B: { at: T(2), deleted: true } };
  const merged = mergeSnapshot(a.p, backup, { now: Date.parse("2026-08-01T00:00:00Z") });
  assert.ok(!("favorites" in merged) || merged.favorites.length === 0, "the favourite stays off");
  assert.equal(merged.presets.B.deleted, true, "and the deleted preset stays deleted");
});

/* ---------------- your quarters, place by place (release 248) ---------------- */

/* Before the fold's simulated now (August 1): release 245 holds every
   stamp to now, so a later one would be read as a tie. */
const at = (m) => `2026-07-20T10:${String(m).padStart(2, "0")}:00.000Z`;
const Qprefs = (q, ts) => ({ preferences: { quarters: q }, preferencesAt: ts });

test("248 quarters: a thing placed on each device while apart stays on both", () => {
  const a = device("devA"), b = device("devB");
  Object.assign(a.p, Qprefs({ places: { desk: "desk-mug", light: "light-lantern" } },
    { quarters: at(5), "quarters.places": at(5), "quarters.places.desk": at(1), "quarters.places.light": at(5) }));
  Object.assign(b.p, Qprefs({ places: { shelf: "shelf-crate" } },
    { quarters: at(9), "quarters.places": at(9), "quarters.places.shelf": at(9) }));
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) eq(d.p.preferences.quarters.places, { desk: "desk-mug", light: "light-lantern", shelf: "shelf-crate" }, d.id);
  eq(comparable(a.p).preferencesAt, comparable(b.p).preferencesAt, "and the two agree on every time");
});

test("248 quarters: a place cleared later travels; one cleared earlier does not win", () => {
  const a = device("devA"), b = device("devB");
  Object.assign(a.p, Qprefs({ places: { roof: "roof-birdhouse", desk: "desk-mug" } },
    { quarters: at(3), "quarters.places": at(3), "quarters.places.roof": at(2), "quarters.places.desk": at(3) }));
  Object.assign(b.p, Qprefs({ places: {} },
    { quarters: at(7), "quarters.places": at(7), "quarters.places.roof": at(7), "quarters.places.desk": at(1) }));
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) eq(d.p.preferences.quarters.places, { desk: "desk-mug" }, d.id);
});

test("248 quarters: a device from before the place times cannot empty places it never filled", () => {
  const a = device("devA"), old = device("devOld");
  Object.assign(a.p, Qprefs({ places: { desk: "desk-mug", wall: "wall-fern" } },
    { quarters: at(4), "quarters.places": at(4), "quarters.places.desk": at(4), "quarters.places.wall": at(4) }));
  // An older build: the map's times only, a later one, and an empty map.
  Object.assign(old.p, Qprefs({ places: {}, kind: "field" }, { quarters: at(8), "quarters.places": at(8), "quarters.kind": at(8) }));
  catchUp(a, [upload(old)]);
  eq(a.p.preferences.quarters.places, { desk: "desk-mug", wall: "wall-fern" });
  assert.equal(a.p.preferences.quarters.kind, "field", "and its kind, the later choice, is kept");
});

test("248 quarters: the style of each step is its own; a kind is settled on its own", () => {
  const a = device("devA"), b = device("devB");
  Object.assign(a.p, Qprefs({ style: { 2: "style-a" }, kind: "field" }, { quarters: at(2), "quarters.style": at(2), "quarters.style.2": at(2), "quarters.kind": at(1) }));
  Object.assign(b.p, Qprefs({ style: { 3: "style-b" }, kind: "sub" }, { quarters: at(6), "quarters.style": at(6), "quarters.style.3": at(6), "quarters.kind": at(6) }));
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) { eq(d.p.preferences.quarters.style, { 2: "style-a", 3: "style-b" }, d.id); assert.equal(d.p.preferences.quarters.kind, "sub", d.id); }
});

test("253 quarters: the Art place is one place value, settled whole, beside the other places", () => {
  const a = device("devA"), b = device("devB");
  const artA = { pieces: ["alps", "twilight"], frame: "frame-gilt", every: "hour" };
  const artB = { pieces: ["campagna"], frame: "frame-wood", every: "visit" };
  // A hangs two pictures in the gilt frame; B, later, one in the plain frame and lays a rug.
  Object.assign(a.p, Qprefs({ places: { art: artA, desk: "desk-mug" } },
    { quarters: at(3), "quarters.places": at(3), "quarters.places.art": at(3), "quarters.places.desk": at(2) }));
  Object.assign(b.p, Qprefs({ places: { art: artB, floor: "floor-mat" } },
    { quarters: at(6), "quarters.places": at(6), "quarters.places.art": at(6), "quarters.places.floor": at(6) }));
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  // The later Art place wins whole: its pieces, frame and choice together, never a mix.
  for (const d of [a, b]) eq(d.p.preferences.quarters.places, { art: artB, desk: "desk-mug", floor: "floor-mat" }, d.id);
  eq(comparable(a.p).preferencesAt, comparable(b.p).preferencesAt, "and the two agree on every time");
});

test("253 quarters: a later change of the art travels; an earlier one does not win", () => {
  const a = device("devA"), b = device("devB");
  const old = { pieces: ["alps"], frame: "frame-wood", every: "day" }, late = { pieces: ["alps", "twilight"], frame: "frame-wood", every: "never" };
  Object.assign(a.p, Qprefs({ places: { art: late } }, { quarters: at(9), "quarters.places": at(9), "quarters.places.art": at(9) }));
  Object.assign(b.p, Qprefs({ places: { art: old, wall: "wall-map" } }, { quarters: at(4), "quarters.places": at(4), "quarters.places.art": at(4), "quarters.places.wall": at(4) }));
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) eq(d.p.preferences.quarters.places, { art: late, wall: "wall-map" }, d.id);
});

/* The fresh start of December 11, 2026 (plans/back-to-2d.md, section 4; storage.js schema 10): the arrangement is dropped
   wherever it is met, and a cleared place beats an older copy of it on another device. */
test("quarters fresh start: a device that cleared its places beats an older device, even for a place it never held", () => {
  const a = device("devA"), old = device("devOld");
  Object.assign(old.p, Qprefs({ places: { desk: "desk-mug", wall: "wall-fern", art: { pieces: ["alps"], frame: "frame-wood", every: "day" } }, kind: "field" },
    { quarters: at(2), "quarters.places": at(2), "quarters.places.desk": at(2), "quarters.places.art": at(1), "quarters.kind": at(2) }));
  Object.assign(a.p, Qprefs({ places: { desk: "desk-mug" }, kind: "sub" }, { quarters: at(1), "quarters.places": at(1), "quarters.places.desk": at(1), "quarters.kind": at(1) }));
  assert.equal(freshQuarters(a.p, at(10)), true);
  catchUp(a, [upload(old)]); catchUp(old, [upload(a)]);
  for (const d of [a, old]) { eq(d.p.preferences.quarters.places, {}, d.id); assert.equal(d.p.preferences.quarters.kind, "field", d.id + " keeps the later choice of kind: the step does not move the kind's time"); }
  eq(comparable(a.p).preferencesAt, comparable(old.p).preferencesAt, "and the two agree on every time");
});

test("quarters fresh start: a thing placed after the step, on either device, stays", () => {
  const a = device("devA"), b = device("devB");
  Object.assign(a.p, Qprefs({ places: { desk: "desk-mug" } }, { quarters: at(1), "quarters.places": at(1), "quarters.places.desk": at(1) }));
  Object.assign(b.p, Qprefs({ places: { desk: "desk-mug", wall: "wall-fern" } }, { quarters: at(1), "quarters.places": at(1), "quarters.places.desk": at(1), "quarters.places.wall": at(1) }));
  freshQuarters(a.p, at(10)); freshQuarters(b.p, at(11));
  a.p.preferences.quarters.places = { roof: "roof-vane" }; a.p.preferencesAt["quarters.places.roof"] = at(20);
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) eq(d.p.preferences.quarters.places, { roof: "roof-vane" }, d.id);
});

test("quarters fresh start: an arrangement met in a merge is dropped, from either side, with its times", () => {
  const layout = { v: 1, kind: "field", step: 3, things: [{ id: "desk-mug", x: 1, y: 2, r: 0 }] };
  const a = device("devA"), old = device("devOld");
  Object.assign(old.p, Qprefs({ places: {}, layout }, { quarters: at(9), "quarters.places": at(9), "quarters.layout": at(9) }));
  Object.assign(a.p, Qprefs({ places: {}, layout }, { quarters: at(3), "quarters.places": at(3), "quarters.layout": at(3) }));
  catchUp(a, [upload(old)]);
  assert.ok(!("layout" in a.p.preferences.quarters), "dropped");
  assert.ok(!Object.keys(a.p.preferencesAt).some((k) => k.startsWith("quarters.layout")), "and its time with it");
  // Only the other side has one, and only this side has any quarters at all.
  const c = device("devC"), d = device("devD");
  Object.assign(d.p, Qprefs({ places: { desk: "desk-mug" }, layout }, { quarters: at(4), "quarters.places": at(4) }));
  catchUp(c, [upload(d)]);
  eq(c.p.preferences.quarters, { places: { desk: "desk-mug" } }, "a layout alone on the other side is not taken");
});

test("248 a map taken whole keeps its parts' times", () => {
  const r = lwwFields({}, { autoAdvance: { book: true } }, {}, { autoAdvance: at(3), "autoAdvance.book": at(3) });
  assert.equal(r.ts["autoAdvance.book"], at(3));
});

test("248 quarters: the fold is idempotent, commutative and convergent over random histories", () => {
  const next = mulberry32(7), rnd = (n) => Math.floor(next() * n);
  const PL = ["desk", "wall", "roof", "shelf"], TH = { desk: ["desk-mug", "desk-fan"], wall: ["wall-fern", "wall-map"], roof: ["roof-birdhouse", "roof-vane"], shelf: ["shelf-crate", "shelf-bamboo"] };
  for (let trial = 0; trial < 200; trial++) {
    const devs = ["d1", "d2", "d3"].map((id) => device(id));
    for (const d of devs) {
      const places = {}, ts = {};
      const whole = at(rnd(50));
      ts.quarters = whole;
      if (rnd(2)) ts["quarters.places"] = whole;
      for (const pl of PL) {
        const r = rnd(4);
        if (r === 0) continue;
        if (r === 1) { if (rnd(2)) ts[`quarters.places.${pl}`] = at(rnd(50)); continue; }
        places[pl] = TH[pl][rnd(2)];
        if (rnd(3)) ts[`quarters.places.${pl}`] = at(rnd(50));
      }
      Object.assign(d.p, Qprefs({ places }, ts));
    }
    const blobs = devs.map(upload);
    const x = clone(devs[0]); catchUp(x, [blobs[1], blobs[2]]);
    const y = clone(devs[0]); catchUp(y, [blobs[2], blobs[1]]);
    eq(x.p.preferences.quarters, y.p.preferences.quarters, "commutative " + trial);
    const z = clone(x); catchUp(z, [blobs[1], blobs[2]]);
    eq(z.p.preferences.quarters, x.p.preferences.quarters, "idempotent " + trial);
    for (const d of devs) catchUp(d, blobs.filter((b) => b.deviceId !== d.id));
    const again = devs.map(upload);
    for (const d of devs) catchUp(d, again.filter((b) => b.deviceId !== d.id));
    eq(devs[1].p.preferences.quarters, devs[0].p.preferences.quarters, "convergent " + trial);
    eq(devs[2].p.preferences.quarters, devs[0].p.preferences.quarters, "convergent " + trial);
  }
});

/* ---------------- release 249: the dictionary's schedule and places ---------------- */

test("249 the dictionary's schedule: the later review of each word, every word of either device", () => {
  const a = device("devA"), b = device("devB");
  a.p.dictionaryReview = { lucid: { step: 1, due: 100, len: "short", at: at(5) }, bear: { step: 0, due: 50, len: "medium", at: at(1) } };
  b.p.dictionaryReview = { lucid: { step: 0, due: 90, len: "short", at: at(3) }, crisp: { step: 0, due: 70, len: "long", at: at(4) } };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    eq(Object.keys(d.p.dictionaryReview).sort(), ["bear", "crisp", "lucid"], d.id);
    assert.equal(d.p.dictionaryReview.lucid.step, 1, d.id);
  }
});

test("249 a word learned on one device stays learned on the other; one missed again later comes back", () => {
  const a = device("devA"), b = device("devB");
  a.p.dictionaryReview = { lucid: { at: at(6), done: true }, bear: { at: at(2), done: true } };
  b.p.dictionaryReview = { lucid: { step: 2, due: 100, len: "short", at: at(4) }, bear: { step: 0, due: 90, len: "short", at: at(8) } };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.dictionaryReview.lucid.done, true, d.id);
    assert.equal(d.p.dictionaryReview.bear.step, 0, d.id);
  }
});

test("249 a place in a class joined on one device reaches the other, and leaving travels", () => {
  const a = device("devA"), b = device("devB");
  const place = { pupil: "p".repeat(16), key: "k".repeat(43), name: "Quiet Otters", me: "Amber Heron", work: null };
  a.p.memberships = { class: { place, at: at(3) } };
  catchUp(b, [upload(a)]);
  eq(b.p.memberships.class.place, place);
  b.p.memberships = { class: { at: at(9), left: true } };
  catchUp(a, [upload(b)]);
  assert.equal(a.p.memberships.class.left, true);
  // A family is its own kind: leaving the class leaves it alone.
  a.p.memberships.family = { place: { family: "f1", account: "u-1" }, at: at(10) };
  catchUp(b, [upload(a)]);
  assert.equal(b.p.memberships.class.left, true);
  eq(b.p.memberships.family.place, { family: "f1", account: "u-1" });
});

test("249 a profile with neither gets neither field; a blob from before carries none and changes nothing", () => {
  const a = device("devA"), b = device("devB");
  catchUp(a, [upload(b)]);
  assert.ok(!("dictionaryReview" in a.p) && !("memberships" in a.p));
  a.p.memberships = { class: { place: { pupil: "x", key: "y" }, at: at(1) } };
  const old = upload(b); delete old.memberships; delete old.dictionaryReview;
  catchUp(a, [old]);
  eq(a.p.memberships.class.place, { pupil: "x", key: "y" });
});

/* ---------------- release 256: the new measures ---------------- */

/* One run's new measures, written as the recorder writes them: the keys
   typed instead added and trimmed (engine/typed-instead.js), a key's
   hesitation bands summed in perCharDetail, a pair's timed presses in
   perBigram, and the slow words like the missed words. */
function type256(dev, { day = "2026-03-01", tx = [], bands = {}, pair = null, slow = [], quick = [], own = false } = {}) {
  type(dev, { day });
  const p = dev.p, now = Date.parse(`${day}T12:00:00Z`) + seq;
  if (tx.length) {
    p.typedInstead = addTyped(p.typedInstead, tx);
    /* The day of each slip (release 272), as the recorder marks it. */
    p.typedInsteadDay = addDays(p.typedInsteadDay, tx, dayNumber(now), p.typedInstead);
  }
  for (const [k, hs] of Object.entries(bands)) {
    const c = p.perCharDetail[k] || { n: 0, errors: 0, sumMs: 0, lastSeen: null, lastError: null };
    hs.forEach((v, i) => { if (v) c["h" + i] = (c["h" + i] || 0) + v; });
    p.perCharDetail[k] = c;
  }
  if (pair) p.perBigram[pair.ab] = { n: pair.n, errors: 0, sumMs: pair.tMs, t: pair.t, tMs: pair.tMs };
  p.slowWords = p.slowWords || {};
  for (const [w, r] of slow) {
    const e = p.slowWords[w] || { n: 0, s: 0, last: 0, since: now };
    e.n++; e.s = Math.round((e.s + r) * 10) / 10; e.last = now; delete e.k;
    if (own) e.c = 1;
    p.slowWords[w] = e;
  }
  for (const w of quick) {
    const e = p.slowWords[w];
    if (!e) continue;
    e.k = (e.k || 0) + 1;
    if (e.k >= 3) { delete p.slowWords[w]; p.slowRetired = { ...(p.slowRetired || {}), [w]: now }; }
  }
  return dev;
}

test("256 what you type instead: summed across devices, run twice and in any order", () => {
  const start = type256(device("devA"), { tx: [["e", "r", 3], ["e", "w", 1], ["t", "y", 2]] });
  const b = upload(type256(device("devB"), { day: "2026-03-02", tx: [["e", "r", 2], ["a", "s", 4]] }));
  const c = upload(type256(device("devC"), { day: "2026-03-03", tx: [["e", "w", 5]] }));
  const first = catchUp(device("devA", start.p), [b, c]).p;
  eq(first.typedInstead, { e: { w: 6, r: 5 }, a: { s: 4 }, t: { y: 2 } });
  // In any order, and folded twice.
  eq(catchUp(device("devA", start.p), [c, b]).p, first);
  const twice = catchUp(catchUp(device("devA", start.p), [b, c]), [b, c]).p;
  eq(twice, first);
  // What A uploads is only its own.
  eq(ownOf(first).typedInstead, { e: { r: 3, w: 1 }, t: { y: 2 } });
  // Every device ends with the same map (convergent).
  const cSide = catchUp(type256(device("devC"), { day: "2026-03-03", tx: [["e", "w", 5]] }), [upload(device("devA", first)), b]).p;
  eq(cSide.typedInstead, first.typedInstead);
});

test("256 what you type instead: trimmed the same on every device, and the base never trimmed, so nothing inflates", () => {
  const many = Array.from({ length: TYPED_INSTEAD_TOP + 3 }, (_, i) => ["e", String.fromCharCode(102 + i), i + 1]);
  const a = type256(device("devA"), { tx: many.slice(0, 5) });
  const b = type256(device("devB"), { day: "2026-03-02", tx: many.slice(5) });
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (let i = 0; i < 3; i++) { catchUp(a, [upload(b)]); catchUp(b, [upload(a)]); }
  eq(a.p.typedInstead, b.p.typedInstead);
  assert.equal(Object.keys(a.p.typedInstead.e).length, TYPED_INSTEAD_TOP);
  const total = Object.values(a.p.typedInstead.e).reduce((x, y) => x + y, 0);
  const want = many.map((x) => x[2]).sort((x, y) => y - x).slice(0, TYPED_INSTEAD_TOP).reduce((x, y) => x + y, 0);
  assert.equal(total, want, "the kept counts are the true sums, not inflated by the round trips");
});

test("256 what you type instead: a blob's junk keys are dropped, and a reset of the model clears it everywhere", () => {
  const a = type256(device("devA"), { tx: [["e", "r", 2]] });
  const bad = upload(type256(device("devB"), { day: "2026-03-02", tx: [["q", "w", 1]] }));
  bad.own.typedInstead = { ...bad.own.typedInstead, "not a key": { r: 9 }, x: { "two": 3, y: "7", z: -2 } };
  catchUp(a, [bad]);
  eq(a.p.typedInstead, { e: { r: 2 }, q: { w: 1 } });
  // Device B resets its model: its later epoch drops A's counts from before.
  const b = device("devB");
  b.p.modelEpoch = "2026-04-01T00:00:00.000Z";
  catchUp(a, [upload(b)]);
  eq(a.p.typedInstead, {});
});

/* ---------------- release 272: the day of each slip ---------------- */

const dn = (iso) => dayNumber(Date.parse(`${iso}T12:00:00Z`));

test("272 the day of each slip: the latest any device saw, run twice and in any order, the same on every device", () => {
  const start = type256(device("devA"), { day: "2026-03-01", tx: [["e", "r", 3], ["t", "y", 2]] });
  const b = upload(type256(device("devB"), { day: "2026-03-05", tx: [["e", "r", 2], ["a", "s", 4]] }));
  const c = upload(type256(device("devC"), { day: "2026-03-03", tx: [["e", "w", 5], ["t", "y", 1]] }));
  const first = catchUp(device("devA", start.p), [b, c]).p;
  eq(first.typedInsteadDay, { e: { r: dn("2026-03-05"), w: dn("2026-03-03") }, a: { s: dn("2026-03-05") }, t: { y: dn("2026-03-03") } });
  eq(catchUp(device("devA", start.p), [c, b]).p, first);
  eq(catchUp(catchUp(device("devA", start.p), [b, c]), [b, c]).p, first);
  // A max needs no base: a device uploads every day it holds, and nothing is added.
  eq(ownOf(first).typedInsteadDay, first.typedInsteadDay);
  const cSide = catchUp(type256(device("devC"), { day: "2026-03-03", tx: [["e", "w", 5], ["t", "y", 1]] }), [upload(device("devA", first)), b]).p;
  eq(cSide.typedInsteadDay, first.typedInsteadDay);
  // Round trips change nothing.
  const a2 = device("devA", first), c2 = device("devC", cSide);
  for (let i = 0; i < 3; i++) { catchUp(a2, [upload(c2), b]); catchUp(c2, [upload(a2), b]); }
  eq(a2.p.typedInsteadDay, first.typedInsteadDay);
  eq(a2.p.typedInstead, first.typedInstead);
});

test("272 an older build: a blob without days takes none away, and its pairs get none", () => {
  const a = type256(device("devA"), { day: "2026-03-04", tx: [["e", "r", 3]] });
  const old = upload(type256(device("devB"), { day: "2026-03-06", tx: [["e", "r", 2], ["q", "w", 6]] }));
  delete old.own.typedInsteadDay;
  catchUp(a, [old]);
  eq(a.p.typedInstead, { e: { r: 5 }, q: { w: 6 } });
  eq(a.p.typedInsteadDay, { e: { r: dn("2026-03-04") } });
  // The same device later on this build: its blob brings its days.
  const now = upload(type256(device("devB"), { day: "2026-03-06", tx: [["e", "r", 2], ["q", "w", 6]] }));
  catchUp(a, [now]);
  eq(a.p.typedInsteadDay, { e: { r: dn("2026-03-06") }, q: { w: dn("2026-03-06") } });
  // And back on the older build, its blob without days: the days stay.
  catchUp(a, [old]);
  eq(a.p.typedInsteadDay, { e: { r: dn("2026-03-06") }, q: { w: dn("2026-03-06") } });
  // A profile from before release 272 has no days and gains none from nothing.
  const pre = type(device("devC"), { day: "2026-03-01" });
  pre.p.typedInstead = { e: { r: 9 } };
  catchUp(pre, []);
  eq(pre.p.typedInstead, { e: { r: 9 } });
  eq(pre.p.typedInsteadDay, {});
});

test("272 the days: kept to the pairs the counts hold, a later day held to the fold's day, junk dropped, and a reset clears them everywhere", () => {
  const many = Array.from({ length: TYPED_INSTEAD_TOP + 2 }, (_, i) => ["e", String.fromCharCode(102 + i), i + 1]);
  const a = type256(device("devA"), { day: "2026-03-01", tx: many });
  // Only the pairs the trimmed counts hold have a day, on the device that typed them...
  eq(Object.keys(a.p.typedInsteadDay.e).sort(), Object.keys(a.p.typedInstead.e).sort());
  // ...and after a fold, whatever a blob brings.
  const bad = upload(type256(device("devB"), { day: "2026-03-02", tx: [["q", "w", 1]] }));
  bad.own.typedInsteadDay = { ...bad.own.typedInsteadDay, e: { f: dn("2026-03-09"), g: dn("2026-03-09") }, "not a key": { r: 30000 }, x: { two: 1, y: "7", z: -2 }, z: { x: dn("2026-03-02") } };
  bad.own.typedInsteadDay.q = { w: dn("2027-05-01") };
  catchUp(a, [bad]);
  eq(Object.keys(a.p.typedInsteadDay).sort(), ["e", "q"]);
  assert.ok(!("f" in a.p.typedInsteadDay.e) && !("g" in a.p.typedInsteadDay.e), "a day of a pair the counts dropped is not kept");
  assert.equal(a.p.typedInsteadDay.q.w, dayNumber(Date.parse("2026-08-01T00:00:00Z")), "a day after now is held to now");
  // A backup brings its days the same way: the later of the two.
  const file = clone(a.p);
  file.typedInsteadDay = { ...file.typedInsteadDay, q: { w: dn("2026-07-30") } };
  const restored = mergeSnapshot(type256(device("devC"), { day: "2026-03-02", tx: [["q", "w", 1]] }).p, file, { now: Date.parse("2026-08-01T00:00:00Z") });
  assert.equal(restored.typedInsteadDay.q.w, dn("2026-07-30"));
  // Device B resets its model: the days go with the counts.
  const b = device("devB");
  b.p.modelEpoch = "2026-04-01T00:00:00.000Z";
  catchUp(a, [upload(b)]);
  eq(a.p.typedInstead, {});
  eq(a.p.typedInsteadDay, {});
});

test("256 key hesitation: the six bands are summed like the other per-key counts, run twice and in any order", () => {
  const start = type256(device("devA"), { bands: { a: [1, 2, 3, 0, 0, 1] } });
  const b = upload(type256(device("devB"), { day: "2026-03-02", bands: { a: [0, 1, 0, 0, 4, 0], b: [2, 0, 0, 0, 0, 0] } }));
  const first = catchUp(device("devA", start.p), [b]).p;
  const pick = (e) => [0, 1, 2, 3, 4, 5].map((i) => e["h" + i] || 0);
  eq(pick(first.perCharDetail.a), [1, 3, 3, 0, 4, 1]);
  eq(pick(first.perCharDetail.b), [2, 0, 0, 0, 0, 0]);
  // A band that is zero is not written (sparse).
  assert.ok(!("h3" in first.perCharDetail.a));
  eq(catchUp(catchUp(device("devA", start.p), [b]), [b]).p, first);
  const c = upload(type256(device("devC"), { day: "2026-03-03", bands: { b: [0, 0, 0, 0, 0, 9] } }));
  eq(catchUp(device("devA", start.p), [b, c]).p, catchUp(device("devA", start.p), [c, b]).p);
});

test("256 letter pairs: the entry with the most presses keeps its timed presses through the fold", () => {
  const a = type256(device("devA"), { pair: { ab: "th", n: 90, t: 80, tMs: 12000 } });
  const b = upload(type256(device("devB"), { day: "2026-03-02", pair: { ab: "th", n: 40, t: 40, tMs: 9000 } }));
  catchUp(a, [b]);
  eq(a.p.perBigram.th, { n: 90, errors: 0, sumMs: 12000, t: 80, tMs: 12000 });
  const c = catchUp(device("devC"), [upload(a), b]);
  eq(c.p.perBigram.th, a.p.perBigram.th);
  // An entry from before keeps no t, and gains none.
  const old = upload(device("devD")); old.model.perBigram = { he: { n: 50, errors: 1, sumMs: 6000 } };
  catchUp(c, [old]);
  eq(c.p.perBigram.he, { n: 50, errors: 1, sumMs: 6000 });
});

test("256 slow words: synced like missed words, the larger count and the later sighting, run twice and in any order", () => {
  const start = type256(device("devA"), { slow: [["their", 2.4], ["quickly", 3]] });
  const b = upload(type256(device("devB"), { day: "2026-03-02", slow: [["their", 2.2], ["their", 2.6], ["about", 2]] }));
  const c = upload(type256(device("devC"), { day: "2026-03-03", slow: [["about", 2.1]] }));
  const first = catchUp(device("devA", start.p), [b, c]).p;
  assert.equal(first.slowWords.their.n, 2);
  assert.equal(first.slowWords.their.s, 4.8);
  assert.deepEqual(Object.keys(first.slowWords).sort(), ["about", "quickly", "their"]);
  eq(catchUp(device("devA", start.p), [c, b]).p, first);
  eq(catchUp(catchUp(device("devA", start.p), [b, c]), [b, c]).p, first);
});

test("256 slow words: three quick, clean typings retire a word everywhere, and a clear travels", () => {
  const a = type256(device("devA"), { slow: [["their", 2.4], ["about", 2]] });
  const b = catchUp(device("devB"), [upload(a)]);
  assert.ok(b.p.slowWords.their);
  type256(b, { day: "2026-03-05", quick: ["their"] });
  type256(b, { day: "2026-03-06", quick: ["their"] });
  type256(b, { day: "2026-03-07", quick: ["their"] });
  assert.ok(!b.p.slowWords.their && b.p.slowRetired.their > 0);
  catchUp(a, [upload(b)]);
  assert.ok(!a.p.slowWords.their, "retired on the other device too");
  assert.ok(a.p.slowWords.about);
  // A clear on A ("slow") empties B as well, and leaves the missed words alone.
  a.p.slowWords = {};
  a.p.resets = { ...(a.p.resets || {}), slow: "2026-07-01T00:00:00.000Z" };
  b.p.missedWords = { fox: { n: 2, last: Date.parse("2026-03-01T00:00:00Z"), since: Date.parse("2026-03-01T00:00:00Z") } };
  catchUp(b, [upload(a)]);
  eq(b.p.slowWords, {});
  assert.equal(b.p.missedWords.fox.n, 2);
});

test("256 slow words: a word of your own text never leaves the device", () => {
  const a = type256(device("devA"), { slow: [["zorblax", 3]], own: true });
  type256(a, { day: "2026-03-02", slow: [["their", 2.5]] });
  const blob = upload(a);
  assert.ok(!("zorblax" in blob.slowWords));
  assert.ok("their" in blob.slowWords);
  // It stays on the device through a fold.
  catchUp(a, [upload(device("devB"))]);
  assert.ok(a.p.slowWords.zorblax);
});

test("256 slow words: trimmed to the cap, the same words on every device", () => {
  const a = device("devA"), b = device("devB");
  const at0 = Date.parse("2026-03-01T00:00:00Z");
  a.p.slowWords = {}; b.p.slowWords = {};
  for (let i = 0; i < SLOW_WORDS_CAP; i++) a.p.slowWords["wa" + i] = { n: 1 + (i % 3), s: 2 + (i % 3) * 2, last: at0 + i * 1000, since: at0 };
  for (let i = 0; i < 40; i++) b.p.slowWords["wb" + i] = { n: 3, s: 9, last: at0 + 5e6 + i, since: at0 };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  assert.equal(Object.keys(a.p.slowWords).length, SLOW_WORDS_CAP);
  eq(Object.keys(a.p.slowWords).sort(), Object.keys(b.p.slowWords).sort());
});

test("256 a profile from before keeps its shape: no slow words appear, and a blob from before changes nothing", () => {
  const a = type(device("devA"), { day: "2026-03-01" });
  const b = upload(type(device("devB"), { day: "2026-03-02" }));
  delete b.slowWords; delete b.slowRetired; delete b.own.typedInstead;
  catchUp(a, [b]);
  assert.ok(!("slowWords" in a.p) && !("slowRetired" in a.p));
  eq(a.p.typedInstead, {});
});

/* ---------------- release C2: the Coach's plan ---------------- */

const cplan = (week, made, extra = {}) => ({ v: 1, week, made, aim: "auto", sittings: 4, minutes: 10, steps: [{ id: "drill-keys", label: "Drill b, y, and p", href: "/practice/?drill=you-keys&coach=drill-keys", count: 1 }], ...extra });
const clog = (week, followed = true) => ({ week, aim: "auto", sittings: { done: 3, of: 4 }, followed, measures: [], steps: ["drill-keys"] });

test("C2 the plan with the newer week is kept, with the aim that chose it", () => {
  const a = device("devA"), b = device("devB");
  a.p.coach = { aim: "speed", plan: cplan("2026-12-07", 5000), log: [] };
  b.p.coach = { aim: "accuracy", plan: cplan("2026-12-14", 1000), log: [] };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.coach.plan.week, "2026-12-14", d.id);
    assert.equal(d.p.coach.aim, "accuracy", d.id);
  }
});

test("C2 in the same week the newer plan is kept, and its aim", () => {
  const a = device("devA"), b = device("devB");
  a.p.coach = { aim: "speed", plan: cplan("2026-12-07", 5000, { aim: "speed" }), log: [] };
  b.p.coach = { aim: "keys", plan: cplan("2026-12-07", 9000, { aim: "keys" }), log: [] };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  for (const d of [a, b]) {
    assert.equal(d.p.coach.plan.made, 9000, d.id);
    assert.equal(d.p.coach.aim, "keys", d.id);
  }
});

test("C2 the log is the union by week, newest first, at most 12", () => {
  const a = device("devA"), b = device("devB");
  const weeks = (from, n) => Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(2026, 0, 5 + 7 * (from + i))); return d.toISOString().slice(0, 10); });
  a.p.coach = { aim: "auto", plan: null, log: weeks(0, 8).reverse().map((w) => clog(w)) };
  b.p.coach = { aim: "auto", plan: null, log: weeks(5, 8).reverse().map((w) => clog(w, false)) };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  const all = new Set([...weeks(0, 8), ...weeks(5, 8)]);
  for (const d of [a, b]) {
    const got = d.p.coach.log.map((e) => e.week);
    assert.equal(got.length, 12, d.id);
    eq(got, [...all].sort().reverse().slice(0, 12), d.id);
  }
  eq(a.p.coach, b.p.coach);
});

test("C2 the same week on two devices is one entry, the same on both", () => {
  const a = device("devA"), b = device("devB");
  a.p.coach = { aim: "auto", plan: null, log: [clog("2026-11-30", true)] };
  b.p.coach = { aim: "auto", plan: null, log: [clog("2026-11-30", false)] };
  catchUp(a, [upload(b)]); catchUp(b, [upload(a)]);
  assert.equal(a.p.coach.log.length, 1);
  eq(a.p.coach.log, b.p.coach.log);
});

test("C2 a profile with an empty Coach, or none, gets none; a blob from before changes nothing", () => {
  const a = device("devA"), b = device("devB");
  a.p.coach = { aim: "auto", plan: null, log: [] };
  const blob = upload(b);
  assert.ok(!("coach" in blob) && !("coach" in upload(a)));
  catchUp(a, [blob]);
  assert.ok(!("coach" in a.p));
  a.p.coach = { aim: "accuracy", plan: cplan("2026-12-07", 5000), log: [clog("2026-11-30")] };
  catchUp(a, [blob]);
  assert.equal(a.p.coach.plan.week, "2026-12-07");
  // And a device that has seen both agrees with a copy that never had the field.
  assert.ok(!("coach" in comparable({ coach: { aim: "auto", plan: null, log: [] } })));
});

test("C2 a damaged plan or log entry from another device is left out", () => {
  const a = device("devA"), b = device("devB");
  b.p.coach = { aim: "nonsense", plan: { week: "soon", made: "now", steps: [] }, log: [{ week: 5 }, { nothing: true }, clog("2026-12-07")] };
  catchUp(a, [upload(b)]);
  assert.equal(a.p.coach.aim, "auto");
  assert.equal(a.p.coach.plan, null);
  eq(a.p.coach.log.map((e) => e.week), ["2026-12-07"]);
});

/* ---- release 493: the numbers of a text of one's own travel ---- */

const textRec = (n, wpm, day) => ({ n, ms: n * 60000, ch: n * 300, er: n * 3, ws: n * wpm * 10, as: n * 950, b: wpm * 10, d0: day, d1: day });
const chRec = (n, wpm, day) => ({ n, ms: n * 60000, ws: n * wpm * 10, as: n * 950, d1: day });
function typist(id, stats, ch, past) {
  const d = device(id);
  d.p.textStats = clone(stats); d.p.textCh = clone(ch);
  if (past) d.p.textPast = clone(past);
  return d;
}
/* The round trip every device makes: upload what it did, catch up on the others'. */
function foldIn(dev, others) {
  dev.p = mergeRemote(dev.p, others.map((o) => toBlob(o.p, o.id)), { deviceId: dev.id });
}
const sumRuns = (d, id) => (d.p.textStats[id] ? d.p.textStats[id].n : 0);

test("493 the totals of a text of one's own add up across devices, and a round trip inflates nothing", () => {
  const a = typist("A", { c_one: textRec(3, 40, 20261201) }, { "c_one#0": chRec(3, 40, 20261201) });
  const b = typist("B", { c_one: textRec(2, 60, 20261205), c_two: textRec(1, 50, 20261206) }, { "c_one#1": chRec(2, 60, 20261205) });
  foldIn(a, [b]); foldIn(b, [a]);
  eq([sumRuns(a, "c_one"), sumRuns(b, "c_one")], [5, 5]);
  eq([a.p.textStats.c_two.n, b.p.textStats.c_two.n], [1, 1]);
  eq(Object.keys(a.p.textCh).sort(), ["c_one#0", "c_one#1"]);
  eq([a.p.textStats.c_one.b, a.p.textStats.c_one.d0, a.p.textStats.c_one.d1], [600, 20261201, 20261205]);
  // Many round trips, and the same blobs again and again: nothing grows.
  for (let i = 0; i < 4; i++) { foldIn(a, [b]); foldIn(b, [a]); }
  eq([sumRuns(a, "c_one"), sumRuns(b, "c_one")], [5, 5]);
  eq(comparable(a.p).textStats, comparable(b.p).textStats);
  eq(comparable(a.p).textCh, comparable(b.p).textCh);
  // What a device uploads is its own part, and never the other device's.
  eq(toBlob(a.p, "A").own.textStats.c_one.n, 3);
  eq(toBlob(b.p, "B").own.textStats.c_one.n, 2);
});

test("493 the totals of a text: the order devices fold in does not matter, and folding the same blobs twice changes nothing", () => {
  const mk = () => [
    typist("A", { c_one: textRec(3, 40, 20261201) }, { "c_one#0": chRec(3, 40, 20261201) }),
    typist("B", { c_one: textRec(2, 60, 20261205) }, { "c_one#1": chRec(2, 60, 20261205) }),
    typist("C", { c_one: textRec(1, 80, 20261207), c_x: textRec(4, 30, 20261101) }, { "c_one#0": chRec(1, 80, 20261207) }),
  ];
  const [a1, b1, c1] = mk();
  const [a2, b2, c2] = mk();
  const d1 = typist("D", {}, {}), d2 = typist("D", {}, {});
  foldIn(d1, [a1, b1, c1]);
  foldIn(d2, [c2, a2, b2]);
  eq(comparable(d1.p).textStats, comparable(d2.p).textStats);
  eq(comparable(d1.p).textCh, comparable(d2.p).textCh);
  eq(d1.p.textStats.c_one.n, 6);
  const once = clone(d1.p);
  foldIn(d1, [a1, b1, c1]);
  eq(comparable(d1.p), comparable(once));
});

test("493 the runs kept before: counted once, as the record of more runs, never added", () => {
  const past = (n) => ({ c_one: { n, ms: n, ch: n, er: 0, ws: n, as: n, b: 1, d0: 20261101, d1: 20261110 } });
  const a = typist("A", {}, {}, past(4));
  const b = typist("B", {}, {}, past(6));
  foldIn(a, [b]); foldIn(b, [a]);
  eq([a.p.textPast.c_one.n, b.p.textPast.c_one.n], [6, 6]);
  foldIn(a, [b]); foldIn(a, [b]);
  eq(a.p.textPast.c_one.n, 6);
  // A copy with no past leaves the other's past as it is.
  const c = typist("C", {}, {});
  foldIn(c, [a]);
  eq(c.p.textPast.c_one.n, 6);
  chk490(!("textPast" in mergeRemote(blank(), [toBlob(blank(), "z")], { deviceId: "y" })), "with no past on either side, the fold leaves it to be taken");
});

function chk490(ok, msg) { assert.ok(ok, msg); }

test("493 a key that is not a text's is dropped, and a backup file's totals are not added to this browser's", () => {
  const a = typist("A", { c_one: textRec(1, 40, 20261201) }, {});
  const junk = toBlob(typist("B", { c_two: textRec(1, 40, 20261201) }, {}).p, "B");
  junk.own.textStats = { ...junk.own.textStats, "book:emma": textRec(9, 40, 20261201), "bad key!": textRec(9, 40, 20261201) };
  junk.own.textCh = { "c_two#x": chRec(1, 1, 1), "c_two#0": chRec(1, 40, 20261201) };
  const out = mergeRemote(a.p, [junk], { deviceId: "A" });
  eq(Object.keys(out.textStats).sort(), ["c_one", "c_two"]);
  eq(Object.keys(out.textCh), ["c_two#0"]);
  // A backup is a snapshot of the same history: the larger of the two, as the works' are.
  const snap = mergeSnapshot(a.p, typist("A", { c_one: textRec(2, 40, 20261201) }, {}).p);
  eq(snap.textStats.c_one.n, 2);
  const keepAll = mergeSnapshot(typist("A", { c_one: textRec(5, 40, 20261201) }, {}).p, a.p);
  eq(keepAll.textStats.c_one.n, 5);
});

test("493 hard words and when the past was taken stay on the device", () => {
  const a = typist("A", { c_one: textRec(1, 40, 20261201) }, {});
  a.p.textMissed = { c_one: { hello: { n: 3, last: 1 } } };
  a.p.textStatsAt = "2026-12-12T00:00:00.000Z";
  const blob = toBlob(a.p, "A");
  assert.ok(!JSON.stringify(blob).includes("hello") && !JSON.stringify(blob).includes("textStatsAt"));
  assert.ok(!JSON.stringify(comparable(a.p)).includes("hello") && !JSON.stringify(comparable(a.p)).includes("textStatsAt"));
});

/* ---------------- C4: the speed of each quarter of a run ---------------- */

test("C4 a run's speed by quarter travels whole, and an older run has none", () => {
  const a = type(device("devA"), { day: "2026-03-01" });
  const b = type(device("devB"), { day: "2026-03-02" });
  a.p.sessions[0].q4 = [58, 57, 55, 52];
  const got = catchUp(b, [upload(a)]);
  eq(got.p.sessions.find((r) => r.id === a.p.sessions[0].id).q4, [58, 57, 55, 52]);
  assert.ok(!("q4" in got.p.sessions.find((r) => r.id === b.p.sessions[0].id)), "a run without it is left as it was");
});

test("C4 a q4 that is not four whole numbers from 0 to 500 is left off the run, and the run stays", () => {
  const a = type(device("devA"), { day: "2026-03-01" });
  const bad = [[1, 2, 3], [1, 2, 3, 4, 5], [1.5, 2, 3, 4], [-1, 2, 3, 4], [1, 2, 3, 501], [1, 2, 3, NaN], ["1", 2, 3, 4], "58", { 0: 1 }, null];
  for (const q4 of bad) {
    const b = type(device("devB"), { day: "2026-03-02" });
    const id = b.p.sessions[0].id;
    b.p.sessions[0].q4 = q4;
    const got = catchUp(a, [clone({ ...upload(b), sessions: b.p.sessions })]);
    const run = got.p.sessions.find((r) => r.id === id);
    assert.ok(run, `the run with q4 ${JSON.stringify(q4)} stays`);
    assert.ok(!("q4" in run), `q4 ${JSON.stringify(q4)} is dropped`);
  }
  const edge = type(device("devC"), { day: "2026-03-03" });
  edge.p.sessions[0].q4 = [0, 500, 0, 500];
  eq(catchUp(device("devD"), [{ ...upload(edge), sessions: edge.p.sessions }]).p.sessions[0].q4, [0, 500, 0, 500]);
});
