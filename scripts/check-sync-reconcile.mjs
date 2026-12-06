/* What sync decides to do with each profile. Run: npm run sync-reconcile
   Uses node:test -- no browser, no network.

   src/assets/js/sync/reconcile.js turns "these are the browser's
   profiles, this is what the account has" into a plan, and touches
   nothing. Every way sync could embarrass somebody is a decision made
   there, so each test below is a situation a person can actually get
   into, named for what must NOT happen in it. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { planSync, isEmptyProfile, lastActivity, describeSync } from "../src/assets/js/sync/reconcile.js";

const ME = "user-1", OTHER_USER = "user-2";
const DEV = "device-aaaaaaaa", PHONE = "device-bbbbbbbb", TABLET = "device-cccccccc";
const ctx = (dirty = []) => ({ userId: ME, deviceId: DEV, dirty });

let n = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

/* The Default every browser makes for itself: nothing in it. */
function untouched(over = {}) {
  return {
    id: uuid(), name: "Default", createdAt: "2026-01-01T00:00:00.000Z",
    settings: {}, preferences: {},
    lifetime: { sessions: 0 }, sessions: [], lessonBests: {}, lessonResults: [], testBests: {}, challengeBests: {},
    missedWords: {}, perKey: {}, collections: [], bookProgress: {}, corpusProgress: {},
    gameStats: { rounds: 0, highScore: 0 },
    ...over,
  };
}
const used = (over = {}) => untouched({
  lifetime: { sessions: 3 },
  sessions: [{ id: "s1", at: "2026-05-01T10:00:00.000Z" }],
  ...over,
});
const mine = (p, seen = {}) => ({ ...p, sync: { mode: "account", account: ME, base: {}, seen } });
const remote = (id, devices, name = "Default") => ({ id, name, devices: devices.map(([deviceId, updatedAt]) => ({ deviceId, updatedAt })) });
const actions = (plan) => plan.map((s) => s.action);
const stepFor = (plan, id) => plan.find((s) => s.id === id);

/* ---------------- first sign-in ---------------- */

/* Each profile joins the account when its owner signs in (the owner's
   decision of 15 November 2026, release 41c, 41c.1). It used to be asked
   about first. The Account page's switch keeps one on the device only. */
test("signing up with practice already on this device puts it in the account", () => {
  const p = used();
  const plan = planSync([p], { profiles: [], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id }]);
});

test("signing up on a browser that has never been used makes its empty profile the account's first", () => {
  const p = untouched();
  const plan = planSync([p], { profiles: [], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id }]);
});

test("a second device does not end up with two profiles: its untouched Default gives way", () => {
  const p = untouched();
  const theirs = remote(uuid(), [[PHONE, "2026-05-02T00:00:00.000Z"]], "Sam");
  const plan = planSync([p], { profiles: [theirs], deleted: [] }, ctx());
  assert.deepEqual(plan, [
    { action: "discard-empty", id: p.id },
    { action: "adopt", id: theirs.id, name: "Sam" },
  ]);
});

test("a second device that HAS been used and is not a Default keeps its work and puts it in the account; the account's profile still arrives", () => {
  const p = used({ name: "Laptop", nameAt: "2026-05-01T00:00:00.000Z" });
  const theirs = remote(uuid(), [[PHONE, "2026-05-02T00:00:00.000Z"]]);
  const plan = planSync([p], { profiles: [theirs], deleted: [] }, ctx());
  assert.deepEqual(actions(plan), ["upload", "adopt"]);
});

test("someone else's account is never fed this device's profiles", () => {
  // The laptop's profile belongs to account 2. Account 1 signs in on it.
  // It is not even offered: "add it to my account" would put the same id
  // in two accounts, which then swap it back and forth.
  const p = { ...used(), sync: { mode: "account", account: OTHER_USER, base: {}, seen: {} } };
  assert.deepEqual(planSync([p], { profiles: [], deleted: [] }, ctx()), [{ action: "other-account", id: p.id }]);
  // Not even when this account happens to list the same id.
  assert.deepEqual(planSync([p], { profiles: [remote(p.id, [[PHONE, "t1"]])], deleted: [] }, ctx()), [{ action: "other-account", id: p.id }]);
  // Nor when it is empty: another person's untouched profile is not this account's first.
  const e = { ...untouched(), sync: { mode: "account", account: OTHER_USER, base: {}, seen: {} } };
  assert.deepEqual(planSync([e], { profiles: [], deleted: [] }, ctx()), [{ action: "other-account", id: e.id }]);
});

test("an untouched Default gives way when the account's profiles are already here", () => {
  const mineHere = mine(used(), { [PHONE]: "t1" });
  const d = untouched();
  const plan = planSync([mineHere, d], { profiles: [remote(mineHere.id, [[DEV, "t0"], [PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(stepFor(plan, d.id), { action: "discard-empty", id: d.id });
});

/* ---------------- a Default with work in it is asked about (release 298) ---------------- */

test("a Default with work, on an account that has a profile: offered a join into the profile used last, nothing uploaded", () => {
  const p = used();
  const old = remote(uuid(), [[PHONE, "2026-05-01T00:00:00.000Z"]], "Old");
  const last = remote(uuid(), [[PHONE, "2026-05-09T00:00:00.000Z"], [TABLET, "2026-05-03T00:00:00.000Z"]], "Last");
  const plan = planSync([p], { profiles: [old, last], deleted: [] }, ctx());
  assert.deepEqual(stepFor(plan, p.id), { action: "offer-join", id: p.id, into: last.id });
  assert.equal(actions(plan).includes("upload"), false);
  // The profile it would join into is still brought here.
  assert.deepEqual(actions(plan).sort(), ["adopt", "adopt", "offer-join"]);
});

test("the profile used last is judged by what is here for one already here, and by the account for one not", () => {
  const here = mine(used({ sessions: [{ id: "h", at: "2026-06-01T00:00:00.000Z" }], name: "Here", nameAt: "2026-01-01T00:00:00.000Z" }), { [PHONE]: "t1" });
  const away = remote(uuid(), [[PHONE, "2026-07-01T00:00:00.000Z"]], "Away");
  const d = used();
  const m = { profiles: [remote(here.id, [[DEV, "t0"], [PHONE, "t1"]], "Here"), away], deleted: [] };
  assert.equal(stepFor(planSync([d, here], m, ctx()), d.id).into, away.id);
  // With only the one already here, it is the one.
  const only = { profiles: [remote(here.id, [[DEV, "t0"], [PHONE, "t1"]], "Here")], deleted: [] };
  assert.deepEqual(stepFor(planSync([d, here], only, ctx()), d.id), { action: "offer-join", id: d.id, into: here.id });
});

test("a renamed Default is the person's own profile: it joins the account, with no question", () => {
  const p = used({ nameAt: "2026-05-01T00:00:00.000Z" });
  const plan = planSync([p], { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(stepFor(plan, p.id), { action: "upload", id: p.id });
});

test("\"Keep both\" is remembered: the Default joins the account and is never asked about again", () => {
  const p = { ...used(), sync: { joinDeclined: true } };
  const plan = planSync([p], { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(stepFor(plan, p.id), { action: "upload", id: p.id });
});

test("an untouched Default still gives way, and an empty account still takes a used Default as its first profile", () => {
  const e = untouched();
  assert.equal(stepFor(planSync([e], { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] }, ctx()), e.id).action, "discard-empty");
  const p = used();
  assert.deepEqual(planSync([p], { profiles: [], deleted: [] }, ctx()), [{ action: "upload", id: p.id }]);
});

test("another account's profile is never offered a join, and is not counted as this account's profile", () => {
  const theirs = { ...used(), sync: { mode: "account", account: OTHER_USER, base: {}, seen: {} } };
  const d = used();
  const plan = planSync([theirs, d], { profiles: [], deleted: [] }, ctx());
  assert.deepEqual(stepFor(plan, theirs.id), { action: "other-account", id: theirs.id });
  assert.deepEqual(stepFor(plan, d.id), { action: "upload", id: d.id });
});

/* ---------------- "empty" is a promise about what may be thrown away ---------------- */

test("empty means nobody did anything, not just that nobody finished a test", () => {
  assert.equal(isEmptyProfile(untouched()), true);
  assert.equal(isEmptyProfile(null), true);
  const touched = [
    { lifetime: { sessions: 1 } },
    { sessions: [{ id: "s" }] },
    { lessonBests: { 3: { wpm: 40 } } },
    { lessonResults: [{ id: "r" }] },
    { testBests: { "time:30|en-1k|-|standard|qwerty": { wpm: 50, at: "2026-01-02T00:00:00Z" } } },
    { challengeBests: { sprint: { wpm: 50 } } },
    { missedWords: { the: { n: 1 } } },
    { perKey: { a: { n: 4 } } },
    { collections: [{ id: "c" }] },
    { preferences: { customThemes: [{ id: "t" }] } },
    { bookProgress: { alice: { typed: { "0:1": { at: "2026-01-02T00:00:00Z" } } } } },
    { corpusProgress: { quotes: { q1: { at: "2026-01-02T00:00:00Z" } } } },
    { gameStats: { rounds: 1, highScore: 0 } },
    { gameStats: { rounds: 0, highScore: 12 } },
    // What nine of the ten game pages actually write (snake-boot.js):
    { gameStats: { rounds: 0, highScore: 0, byMode: { snake: { highScore: 120, bestStreak: 0, rounds: 1, totalCaught: 9, lastPlayedAt: "2026-05-01T00:00:00Z" } } } },
    { achievements: ["first-run"] },
    { daily: { "2026-05-01": { sessions: 0, timeMs: 1000, chars: 3 } } },
    // Things a person did that are not typing:
    { nameAt: "2026-01-02T00:00:00Z" },
    { settingsAt: { language: "2026-01-02T00:00:00Z" } },
    { preferencesAt: { themePreset: "2026-01-02T00:00:00Z" } },
  ];
  for (const over of touched) assert.equal(isEmptyProfile(untouched(over)), false, JSON.stringify(over));
  // A book that was opened but never typed in is still nothing.
  assert.equal(isEmptyProfile(untouched({ bookProgress: { alice: { typed: {} } } })), true);
});

test("a profile somebody made and named joins the account, never silently replaced", () => {
  // profiles.js stamps nameAt when a person adds a profile.
  const guest = untouched({ name: "Guest", nameAt: "2026-05-01T00:00:00.000Z" });
  const theirs = remote(uuid(), [[PHONE, "2026-05-02T00:00:00.000Z"]]);
  const plan = planSync([guest], { profiles: [theirs], deleted: [] }, ctx());
  assert.deepEqual(actions(plan), ["upload", "adopt"]);
});

test("a profile kept on this device only stays here, however much it holds", () => {
  const p = { ...used(), sync: { mode: "local" } };
  const plan = planSync([p], { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] }, ctx([p.id]));
  assert.deepEqual(stepFor(plan, p.id), { action: "keep-local", id: p.id });
});

test("kept on another device only: the copy here stays, on this device only, and is not put back by typing", () => {
  const p = mine(used({ sessions: [{ id: "s9", at: "2026-06-02T08:00:00.000Z" }] }), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z", kept: true }] }, ctx([p.id]));
  // A run typed here after the switch went off is no reason to put it back.
  assert.deepEqual(plan, [{ action: "leave", id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }]);
});

test("switched on again here after it was kept elsewhere: it goes back into the account", () => {
  const p = { ...used(), sync: { mode: "account", account: ME, base: {}, seen: {}, joinedAt: "2026-06-03T00:00:00.000Z", joining: true } };
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z", kept: true }] }, ctx([p.id]));
  assert.deepEqual(plan, [{ action: "upload", id: p.id, resurrect: true }]);
});

test("a profile in another person's account on this browser is never put in this one", () => {
  const p = { ...used(), sync: { mode: "account", account: OTHER_USER, base: {}, seen: {} } };
  const plan = planSync([p], { profiles: [], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "other-account", id: p.id }]);
});

/* ---------------- the ordinary day ---------------- */

test("nothing changed anywhere: nothing is downloaded and nothing is uploaded", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [remote(p.id, [[DEV, "t0"], [PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "sync", id: p.id, pull: false, push: false }]);
});

test("the phone typed something: download; this device typed something: upload", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const listed = { profiles: [remote(p.id, [[DEV, "t0"], [PHONE, "t2"]])], deleted: [] };
  assert.deepEqual(planSync([p], listed, ctx()), [{ action: "sync", id: p.id, pull: true, push: false }]);
  assert.deepEqual(planSync([p], listed, ctx([p.id])), [{ action: "sync", id: p.id, pull: true, push: true }]);
  const quiet = { profiles: [remote(p.id, [[DEV, "t0"], [PHONE, "t1"]])], deleted: [] };
  assert.deepEqual(planSync([p], quiet, ctx([p.id])), [{ action: "sync", id: p.id, pull: false, push: true }]);
});

test("a device appearing or disappearing is a change worth downloading for", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const more = { profiles: [remote(p.id, [[DEV, "t0"], [PHONE, "t1"], [TABLET, "t9"]])], deleted: [] };
  assert.equal(stepFor(planSync([p], more, ctx()), p.id).pull, true);
  // The phone's blob is gone: its work must come OUT of the totals.
  const fewer = { profiles: [remote(p.id, [[DEV, "t0"]])], deleted: [] };
  assert.equal(stepFor(planSync([p], fewer, ctx()), p.id).pull, true);
});

test("this device's own upload does not count as somebody else's change", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [remote(p.id, [[DEV, "t-new"], [PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "sync", id: p.id, pull: false, push: false }]);
});

test("in the account, but this device's blob is not listed: upload, so the account has it", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [remote(p.id, [[PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "sync", id: p.id, pull: false, push: true }]);
});

test("the same id is the same profile: a restored backup joins it instead of becoming a twin", () => {
  const p = used();   // no sync bookkeeping at all: it came from a file
  const plan = planSync([p], { profiles: [remote(p.id, [[PHONE, "t1"]])], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "sync", id: p.id, pull: true, push: true }]);
});

test("\"keep it on this device\" is remembered, even when the account has the same id", () => {
  const p = { ...used(), sync: { mode: "local" } };
  assert.deepEqual(planSync([p], { profiles: [], deleted: [] }, ctx([p.id])), [{ action: "keep-local", id: p.id }]);
  assert.deepEqual(planSync([p], { profiles: [remote(p.id, [[PHONE, "t1"]])], deleted: [] }, ctx()), [{ action: "keep-local", id: p.id }]);
});

/* ---------------- deletion ---------------- */

test("deleted on the phone, untouched here since: it goes here too", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx());
  assert.deepEqual(plan, [{ action: "drop-deleted", id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }]);
});

test("deleted on the phone, but typed in here AFTERWARDS: the newer work wins and it comes back", () => {
  const p = mine(used({ sessions: [{ id: "s9", at: "2026-06-02T08:00:00.000Z" }] }), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id, resurrect: true }]);
});

test("a deletion in the account does not remove a profile that was never in it", () => {
  // Same id (a restored backup), with work, never synced. A tombstone is
  // a record about the ACCOUNT's copy; joining at sign-in is newer.
  const p = used();
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id, resurrect: true }]);
});

test("saying yes to adding a profile that was once deleted brings it back; it is not deleted again", () => {
  // Deleted in June. A backup from May is restored in July, and the
  // person answers "add it to my account". Nothing in it is newer than
  // the deletion except that answer.
  const p = { ...used(), sync: { mode: "account", account: ME, base: {}, seen: {}, joinedAt: "2026-07-01T00:00:00.000Z" } };
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx([p.id]));
  assert.deepEqual(plan, [{ action: "upload", id: p.id, resurrect: true }]);
  // Joined BEFORE the deletion, and idle since: the deletion still wins.
  const old = { ...used(), sync: { mode: "account", account: ME, base: {}, seen: {}, joinedAt: "2026-05-15T00:00:00.000Z" } };
  const plan2 = planSync([old], { profiles: [], deleted: [{ id: old.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx());
  assert.deepEqual(actions(plan2), ["drop-deleted"]);
});

test("missing from the account with no record of a deletion is a loss, not an instruction: upload it again", () => {
  const p = mine(used(), { [PHONE]: "t1" });
  const plan = planSync([p], { profiles: [], deleted: [] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id }]);
});

test("an empty profile whose id was once deleted says so when it becomes the account's first", () => {
  const p = untouched();
  const plan = planSync([p], { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] }, ctx());
  assert.deepEqual(plan, [{ action: "upload", id: p.id, resurrect: true }]);
});

test("lastActivity finds the latest thing that happened, wherever it is recorded", () => {
  assert.equal(lastActivity(untouched()), "2026-01-01T00:00:00.000Z", "nothing but the creation time");
  const p = untouched({
    sessions: [{ id: "a", at: "2026-02-01T00:00:00.000Z" }],
    modelAt: "2026-02-03T00:00:00.000Z",
    settingsAt: { language: "2026-03-01T00:00:00.000Z" },
    lessonBests: { 4: { wpm: 30, at: "2026-03-05T00:00:00.000Z" } },
    bookProgress: { alice: { typed: { "0:1": { at: "2026-04-01T00:00:00.000Z" } } } },
    corpusProgress: { quotes: { q: { at: "2026-03-20T00:00:00.000Z" } } },
    resets: { missed: "2026-03-30T00:00:00.000Z" },
  });
  assert.equal(lastActivity(p), "2026-04-01T00:00:00.000Z");
  // A game played later than everything else is the latest activity.
  const g = { ...p, gameStats: { byMode: { snake: { highScore: 9, rounds: 1, lastPlayedAt: "2026-05-02T00:00:00.000Z" } } } };
  assert.equal(lastActivity(g), "2026-05-02T00:00:00.000Z");
  // A personal best set later still is later still (testBests, schema 7).
  const t = { ...g, testBests: { "words:25|en-1k|-|standard|qwerty": { wpm: 60, at: "2026-05-09T00:00:00.000Z" } } };
  assert.equal(lastActivity(t), "2026-05-09T00:00:00.000Z");
  assert.equal(lastActivity(null), "");
});

/* ---------------- several at once, and bad input ---------------- */

test("every profile gets exactly one step, and each gets the right one", () => {
  const a = mine(used(), { [PHONE]: "t1" });          // ordinary
  const b = used({ name: "Work", nameAt: "2026-05-01T00:00:00.000Z" });   // never in the account
  const c = { ...used(), sync: { mode: "local" } };    // kept local
  const d = mine(used());                              // deleted elsewhere
  const e = remote(uuid(), [[PHONE, "t3"]], "Phone only");
  const plan = planSync([a, b, c, d], {
    profiles: [remote(a.id, [[DEV, "t0"], [PHONE, "t2"]]), e],
    deleted: [{ id: d.id, deletedAt: "2026-12-01T00:00:00.000Z" }],
  }, ctx([a.id]));
  assert.deepEqual(plan, [
    { action: "sync", id: a.id, pull: true, push: true },
    { action: "upload", id: b.id },
    { action: "keep-local", id: c.id },
    { action: "drop-deleted", id: d.id, deletedAt: "2026-12-01T00:00:00.000Z" },
    { action: "adopt", id: e.id, name: "Phone only" },
  ]);
});

test("a used profile is never discarded just because the account has something to offer", () => {
  const p = used();
  const plan = planSync([p], { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] }, ctx());
  assert.equal(actions(plan).includes("discard-empty"), false);
});

test("a malformed manifest or profile list plans nothing harmful and throws nothing", () => {
  const p = mine(used());
  for (const m of [null, undefined, {}, { profiles: null, deleted: "x" }, { profiles: [null, 3, { name: "no id" }], deleted: [null, {}] }]) {
    const plan = planSync([null, 7, {}, p], m, ctx());
    // With nothing listed and no deletion on record, the only thing to do
    // with a profile that belongs in the account is put it there.
    assert.deepEqual(plan, [{ action: "upload", id: p.id }], JSON.stringify(m));
  }
  assert.deepEqual(planSync(null, null, ctx()), []);
});

test("the plan never proposes destroying a profile that has work the account has not seen", () => {
  // Every combination of bookkeeping and manifest, for a profile with a
  // session typed after any deletion on record.
  const late = [{ id: "z", at: "2027-01-01T00:00:00.000Z" }];
  const syncs = [undefined, { mode: "local" }, { mode: "account", account: ME, base: {}, seen: {} }, { mode: "account", account: OTHER_USER }];
  for (const sync of syncs) {
    const p = { ...used({ sessions: late }), ...(sync ? { sync } : {}) };
    const manifests = [
      { profiles: [], deleted: [] },
      { profiles: [remote(uuid(), [[PHONE, "t1"]])], deleted: [] },
      { profiles: [], deleted: [{ id: p.id, deletedAt: "2026-06-01T00:00:00.000Z" }] },
      { profiles: [remote(p.id, [[PHONE, "t1"]])], deleted: [] },
    ];
    for (const m of manifests) {
      const step = stepFor(planSync([p], m, ctx()), p.id);
      assert.ok(step, "a step exists");
      assert.ok(!["discard-empty", "drop-deleted"].includes(step.action), `${JSON.stringify(sync)} / ${JSON.stringify(m)} -> ${step.action}`);
    }
  }
});

/* ---------------- what the person is told ---------------- */

test("the summary says what happened, and says so when something was left behind", () => {
  assert.equal(describeSync({}), "Everything is up to date.");
  assert.equal(describeSync({ adopted: 1 }), "1 profile brought to this device.");
  assert.equal(describeSync({ adopted: 2, uploaded: 1, merged: 3 }), "2 profiles brought to this device, 1 uploaded, 3 updated from your other devices.");
  assert.equal(describeSync({ dropped: 1 }), "1 removed because it was deleted on another device.");
  assert.equal(describeSync({ dropped: 2 }), "2 removed because they were deleted on another device.");
  const partial = describeSync({ uploaded: 1, failed: [{ id: "x" }] });
  assert.match(partial, /^1 uploaded\. 1 could not be synced and will be tried again; nothing was lost\.$/);
  assert.match(describeSync({ failed: [{ id: "x" }, { id: "y" }] }), /2 could not be synced/);
  // Never "up to date" next to something that is not.
  assert.equal(describeSync({ failed: [{ id: "x" }, { id: "y" }] }), "2 could not be synced and will be tried again; nothing was lost.");
  assert.equal(describeSync({ left: 1 }), "1 now on this device only, as chosen on another device.");
  assert.equal(describeSync({ uploaded: 1, left: 0 }), "1 uploaded.");
});
