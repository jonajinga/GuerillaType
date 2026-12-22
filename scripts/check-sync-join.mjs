/* Joining a Default with work into the profile used last. Run: npm run sync-join
   Uses node:test -- no browser, no network.

   src/assets/js/sync/join.js folds one profile's work into another when
   somebody answers "Join" (release 298). The laws: no run is lost, no run
   is counted twice, totals add, the target's name and settings win, and
   the joined work reaches the account through this device's next upload
   (so the round trip through a second device shows it exactly once). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeRemote, toBlob, ownOf } from "../src/assets/js/sync/merge.js";
import { joinProfiles, runsOf } from "../src/assets/js/sync/join.js";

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


const NOW = Date.parse("2026-08-01T00:00:00Z");
const ACCOUNT_ID = "aaaaaaaa-2222-4333-8444-555555555555";

/* The account's profile as this device holds it after adopting it from
   the phone: the phone's runs, and a base that says they are the phone's. */
function adopted() {
  const phone = type(device("phone", blank(ACCOUNT_ID, "Sam")), { day: "2026-03-01", chars: 100, wpm: 70 });
  type(phone, { day: "2026-03-02", chars: 50, wpm: 55 });
  phone.p.name = "Sam"; phone.p.nameAt = "2026-02-01T00:00:00.000Z";
  phone.p.settings.language = "en-5k"; phone.p.settingsAt = { language: "2026-02-01T00:00:00.000Z" };
  const here = device("here", blank(ACCOUNT_ID, "Sam"));
  here.p.settings = {}; here.p.preferences = {};
  catchUp(here, [upload(phone)]);
  here.p.sync = { ...here.p.sync, mode: "account", account: "user-1", seen: { phone: "t" } };
  return { phone, here };
}
function newDefault() {
  const d = device("here", blank("dddddddd-2222-4333-8444-555555555555", "Default"));
  type(d, { day: "2026-04-01", chars: 30, wpm: 80, keys: { b: 3 } });
  type(d, { day: "2026-03-02", chars: 20, wpm: 40, keys: { a: 2 } });
  d.p.achievements = ["first-run"];
  d.p.settings.language = "en-1k"; d.p.settingsAt = { language: "2026-07-01T00:00:00.000Z" };
  d.p.name = "Default";
  return d;
}

test("every run of the Default is in the profile, none is doubled, and the totals add", () => {
  const { here } = adopted();
  const d = newDefault();
  const before = { runs: here.p.sessions.length, chars: here.p.lifetime.chars, sessions: here.p.lifetime.sessions };
  const out = joinProfiles(here.p, d.p, { deviceId: "here", now: NOW });
  const ids = out.sessions.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, "no run twice");
  for (const s of [...here.p.sessions, ...d.p.sessions]) assert.ok(ids.includes(s.id), `run ${s.id} kept`);
  assert.equal(out.sessions.length, before.runs + 2);
  assert.equal(out.lifetime.sessions, before.sessions + 2);
  assert.equal(out.lifetime.chars, before.chars + 50);
  assert.equal(out.lifetime.bestTestWpm, 80, "the better best");
  assert.equal(out.daily["2026-03-02"].chars, 70, "a day both typed on adds");
  assert.equal(out.daily["2026-04-01"].chars, 30);
  assert.equal(out.perCharDetail.b.n, 3);
  assert.ok(out.achievements.includes("first-run"));
});

test("a run that is in both is counted once, found by id or by time and speed", () => {
  const { here } = adopted();
  const d = newDefault();
  // Same run, same id.
  d.p.sessions.push({ ...here.p.sessions[0] });
  // Same run, a different id (and a run with no id at all).
  d.p.sessions.push({ ...here.p.sessions[1], id: "other-id" });
  d.p.sessions.push({ at: "2026-02-02T00:00:00.000Z", wpm: 33, acc: 90, chars: 10, ms: 1000 });
  const out = joinProfiles(here.p, d.p, { deviceId: "here", now: NOW });
  assert.equal(out.sessions.length, here.p.sessions.length + 2 + 1);
  assert.equal(new Set(out.sessions.map((s) => s.id)).size, out.sessions.length);
  assert.ok(out.sessions.some((s) => s.wpm === 33), "the run with no id is kept");
});

test("the profile's name, settings and preferences win", () => {
  const { here } = adopted();
  const d = newDefault();
  d.p.preferences.soundTheme = "loud"; d.p.preferencesAt = { soundTheme: "2026-07-01T00:00:00.000Z" };
  const out = joinProfiles(here.p, d.p, { deviceId: "here", now: NOW });
  assert.equal(out.name, "Sam");
  assert.equal(out.id, ACCOUNT_ID);
  assert.equal(out.settings.language, here.p.settings.language);
  assert.equal(out.preferences.soundTheme, here.p.preferences.soundTheme);
});

test("the joined work is this device's own: it is in what the device uploads, and the base is unchanged", () => {
  const { here } = adopted();
  const base = JSON.parse(JSON.stringify(here.p.sync.base));
  const out = joinProfiles(here.p, newDefault().p, { deviceId: "here", now: NOW });
  assert.deepEqual(out.sync.base, base);
  const own = ownOf(out);
  assert.equal(own.lifetime.sessions, 2);
  assert.equal(own.lifetime.chars, 50);
  assert.equal(own.daily["2026-04-01"].chars, 30);
});

test("THE ROUND TRIP: other devices see the joined runs once, and a second round changes nothing", () => {
  const { phone, here } = adopted();
  const joined = joinProfiles(here.p, newDefault().p, { deviceId: "here", now: NOW });
  const hereDev = { id: "here", p: joined };
  const total = { sessions: phone.p.lifetime.sessions + 2, chars: phone.p.lifetime.chars + 50 };
  // The phone folds the upload in; a brand new device folds both.
  catchUp(phone, [upload(hereDev)]);
  const fresh = catchUp(device("tablet", blank(ACCOUNT_ID, "x")), [upload(phone), upload(hereDev)]);
  for (const dev of [phone, fresh]) {
    assert.equal(dev.p.lifetime.sessions, total.sessions, dev.id);
    assert.equal(dev.p.lifetime.chars, total.chars, dev.id);
    assert.equal(dev.p.sessions.length, 4, dev.id);
  }
  for (let i = 0; i < 2; i++) { catchUp(hereDev, [upload(phone)]); catchUp(phone, [upload(hereDev)]); }
  assert.equal(phone.p.lifetime.chars, total.chars);
  assert.equal(hereDev.p.lifetime.chars, total.chars);
  assert.equal(hereDev.p.sessions.length, 4);
});

test("a Default with nothing in it, or the same Default again, adds nothing wrong", () => {
  const { here } = adopted();
  const empty = device("here", blank("eeeeeeee-2222-4333-8444-555555555555", "Default"));
  const out = joinProfiles(here.p, empty.p, { deviceId: "here", now: NOW });
  assert.equal(out.lifetime.chars, here.p.lifetime.chars);
  assert.equal(out.sessions.length, here.p.sessions.length);
  assert.equal(runsOf(out), runsOf(here.p));
});

test("runsOf counts the larger of the total and the list", () => {
  assert.equal(runsOf({ lifetime: { sessions: 5 }, sessions: [{}, {}] }), 5);
  assert.equal(runsOf({ lifetime: { sessions: 0 }, sessions: [{}, {}] }), 2);
  assert.equal(runsOf(null), 0);
});
