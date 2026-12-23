#!/usr/bin/env node
/* The storage schema and the data layer sync is built on.

   No browser: a localStorage stand-in, and the real storage.js,
   profiles.js, adaptive.js and session-recorder.js.

   What this gate is for, in the order the trouble was found:

   A. THE SILENT SKIP. migrate() used to read a missing version marker as
      "already current", and the marker was only ever written at the end
      of a migration. So a browser that first visited on schema N had no
      marker, was called current at N+1, and never ran a migration
      again. Harmless while migrations only added fields; not harmless
      for schema 6, which MOVES lesson bests out of their own keys. A
      browser that skipped the move would show every lesson as never
      cleared. Section A is that browser.

   B. The move itself: lesson bests and quote collections go into every
      profile, the old keys go only after the profiles are safely
      written, and a full disk loses nothing.

   C. updateActive() stamps the time a setting changed, per field, and
      stamps nothing when no setting changed.

   D. Resets leave a note, and "Reset adaptive model" starts an epoch.

   E. Import merges a backup instead of replacing the profile, and
      Export leaves this browser's sync bookkeeping out of the file.

   F. TWO TABS. The per-finger and per-character counts are sums, and
      the recorder used to write them back wholesale from whatever the
      page had in memory, so the second tab to finish a run erased the
      first tab's counts. They are saved as deltas now.

   H. Schema 7 removes the old personal bests for everyone (the owner's
      decision of 1 November 2026): the mode bests and the lifetime best
      speed and accuracy go, testBests starts empty, and nothing else is
      touched: runs, lesson and challenge bests and achievements stay. A full disk leaves the old schema for the next load to
      finish. A backup from before, or a run written by a tab still on
      the old build, cannot bring the old bests back into anything read.

   I. Schema 8 removes the old XP for everyone (the owner's decisions of
      7 November 2026): lifetime.xp, every day's xp and the same two in
      sync's stored base go, every profile gains an empty `skill`, and
      nothing else is touched. A full disk leaves schema 7 for the next
      load, and a backup from before brings no old XP back.

   J. The inbox's read mark goes quietly (the owner's decision of
      8 November 2026, which removed the inbox): on any load, whatever
      the schema, inboxReadAt leaves every profile and sync's stored
      base, with no schema bump and nothing else touched; a browser
      without one is not written to at all; a backup that has one is
      read without it.

   K. The results card's layout (util/results-layout.js, 8 November
      2026) is a preference that needs no migration: a profile without
      it, or with a value it cannot read, has the Standard card; a change
      is stamped per field (and per chart switch, for sync); it goes into
      the settings file and comes back from it; Reset settings returns
      Standard.

   L. Schema 9 (release 44): a collection holds any of the site's texts
      as { kind, id }, and every quote collection moves over unchanged:
      its id, its name, its date and its quotes in their order. sync's
      stored base moves too, the list is not stamped, nothing else is
      touched, a full disk leaves schema 8 for the next load, and the old
      shape is read as the new wherever it comes from (a tab still on the
      old build, a backup). Quote collector still counts quotes only.
      (A device on schema 8 folded in by sync: check-sync-merge.)

   Usage: node scripts/check-storage-migrations.mjs
          npm run storage-migrations */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---- a localStorage that counts writes and can be made to refuse ---- */
const store = {
  _d: new Map(),
  writes: 0,
  refuse: null,          // (key) => true to throw a quota error
  getItem(k) { return this._d.has(k) ? this._d.get(k) : null; },
  setItem(k, v) {
    if (this.refuse && this.refuse(k, String(v))) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    this.writes++; this._d.set(k, String(v));
  },
  removeItem(k) { this._d.delete(k); },
  key(i) { return [...this._d.keys()][i] ?? null; },
  get length() { return this._d.size; },
  clear() { this._d.clear(); },
};
globalThis.localStorage = store;
/* Seed values are stored the way the app stores them: as JSON. That
   includes plain strings -- tt:active-profile holds a JSON-QUOTED id, and
   seeding it bare makes the app fail to parse it and quietly fall back to
   the first profile, which is exactly what the first draft of this gate
   did. The few keys that really hold raw text are wrapped in raw(). */
const raw = (text) => ({ __raw: text });
function reset(seed = {}) {
  store._d.clear(); store.writes = 0; store.refuse = null;
  for (const [k, v] of Object.entries(seed)) store._d.set(k, v && v.__raw !== undefined ? v.__raw : JSON.stringify(v));
}
const get = (k) => { const v = store.getItem(k); try { return v === null ? null : JSON.parse(v); } catch { return v; } };
const keys = () => [...store._d.keys()].sort();

const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { AdaptiveModel } = await mod("src/assets/js/engine/adaptive.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const { SCHEMA_VERSION, migrate } = storage;

/* A profile as schema 4 wrote it: no modeBests, no gameStats, no
   lessonBests, the short id, and the hard-coded `version: 2` that
   newProfile() stamped for months regardless of the real schema. */
function v4Profile(id, name, over = {}) {
  return {
    version: 2, id, name, createdAt: "2026-06-01T00:00:00.000Z",
    settings: { layout: "qwerty", language: "en-1k" },
    preferences: { showVirtualKeyboard: false, keyboardFingerColors: false, whitespaceMark: "bullet" },
    lifetime: { sessions: 3, chars: 300, correctChars: 290, totalMs: 90000, bestWpm: 50, bestAccuracy: 97, streakDays: 1, lastDay: "2026-06-01" },
    perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {},
    missedWords: { the: { n: 2, last: 1 } }, sessions: [], daily: {}, hourly: {}, achievements: [],
    challengeBests: {}, lessonResults: [], sessionsByLesson: {}, bookProgress: {}, corpusProgress: {},
    ...over,
  };
}
const BEST = (wpm) => ({ wpm, acc: 95, at: "2026-06-02T00:00:00.000Z" });

chk(SCHEMA_VERSION === 10, "this gate was written for schema 10 (extend it with the schema)", SCHEMA_VERSION);

/* ------------------------------------------------------------------ */
console.log("\n## A. The silent skip: a browser with data and no version marker");
reset({
  "tt:profiles": [v4Profile("p_aaaaaa", "Default"), v4Profile("p_bbbbbb", "Work")],
  "tt:active-profile": "p_aaaaaa",
  "tt:lesson-best-1": BEST(30), "tt:lesson-best-2": BEST(31), "tt:lesson-best-custom:c_x1": BEST(44),
});
chk(get("tt:meta") === null, "the browser has profiles and no marker (the case that used to be called current)");
migrate();
{
  const ps = get("tt:profiles");
  chk(get("tt:meta") && get("tt:meta").version === SCHEMA_VERSION, "it is migrated, and the marker is written", JSON.stringify(get("tt:meta")));
  chk(ps.every((p) => p.version === SCHEMA_VERSION), `both profiles are at schema ${SCHEMA_VERSION}`);
  chk(ps.every((p) => p.lessonBests && p.lessonBests["1"] && p.lessonBests["2"] && p.lessonBests["custom:c_x1"]),
    "the lesson bests are in the profiles: nothing reads as never cleared", Object.keys(ps[0].lessonBests).join(","));
  chk(ps.every((p) => p.gameStats && typeof p.missedWordsPeak === "number"), "the schema 5 step ran too (it was being skipped the same way)");
  chk(ps.every((p) => !("modeBests" in p) && p.testBests && !("bestWpm" in p.lifetime)), "and schema 7 after it, which removes the old bests", JSON.stringify(ps[0].lifetime));
  chk(typeof store.getItem("tt:device-id") === "string", "a device id was minted");
  chk(ps.every((p) => p.preferences.showVirtualKeyboard === false && p.preferences.whitespaceMark === "bullet"),
    "the steps before schema 5 were NOT run: settings this browser has had for months are untouched",
    JSON.stringify(ps[0].preferences));
}
{
  /* A visit stores nothing until the first save, the marker included:
     the first save writes it with the profiles (profiles.js). */
  reset();
  migrate();
  chk(keys().length === 0, "a brand-new browser: migrate() has nothing to do and writes nothing, not even the marker", keys().join(","));
}
{
  /* The order a real page runs in: modules main.js imports read the
     profile while they load, before main.js calls migrate(). That read
     used to write a Default with no marker, and migrate() then took a
     brand-new browser for data from before schema 5 and ran the v4 and
     v5 upgrades on it (found 2026-10-15 by tracing the writes of a first
     visit). Now the read writes nothing, and the first save writes the
     profiles and the marker together. */
  reset();
  const unsavedId = profiles.getActive().id;
  chk(keys().length === 0, "reading the profile before migrate() stores nothing", keys().join(","));
  migrate();
  chk(keys().length === 0, "and migrate() after it writes nothing either", keys().join(","));
  chk(profiles.getActive().id === unsavedId, "the page keeps the same unsaved Default between reads");
  profiles.updateActive((p) => { p.preferences.sound = "click"; return p; });
  const marker = store.getItem("tt:meta");
  chk(marker && get("tt:meta").version === SCHEMA_VERSION, "the first save writes the current marker", String(marker));
  chk(get("tt:profiles").length === 1 && get("tt:profiles")[0].id === unsavedId && get("tt:active-profile") === unsavedId,
    "with the Default the page was using, and its active id", keys().join(","));
  chk(typeof store.getItem("tt:device-id") === "string", "and the device id a first save has always had");
  store.writes = 0;
  migrate();
  chk(store.writes === 0 && store.getItem("tt:meta") === marker,
    "so migrate() finds nothing to do and runs no upgrade on a brand-new browser", `${store.writes} writes`);
}
{
  /* A browser that already had a marker (a migration that failed part
     way keeps its old version so the next load retries) keeps it on a
     first save of profiles; only a browser with no marker gets one. */
  reset({ "tt:meta": { version: 5 } });
  profiles.updateActive((p) => p);
  chk(get("tt:meta").version === 5, "a first save leaves a marker that is already there alone", JSON.stringify(get("tt:meta")));
}
{
  /* Starting a run is doing something: the unsaved Default is stored when
     the first run starts, so the run's mark names a stored profile that
     sync in another tab will leave alone (sync/engine.js, runningProfileId). */
  reset();
  const id = profiles.getActive().id;
  profiles.markRunning(true);
  chk(get("tt:profiles") && get("tt:profiles")[0].id === id && get("tt:active-profile") === id,
    "a first run's start stores the Default it types into", keys().join(","));
  chk(profiles.runningProfileId() === id, "and its mark names that profile", JSON.stringify(get("tt:running")));
  profiles.markRunning(false);
}
{
  reset({ "tt:profiles": [v4Profile("p_aaaaaa", "Default")], "tt:meta": { version: SCHEMA_VERSION } });
  const before = store.getItem("tt:profiles");
  store.writes = 0;
  migrate(); migrate();
  chk(store.writes === 0 && store.getItem("tt:profiles") === before, `a browser already at ${SCHEMA_VERSION} is not written to at all`, `${store.writes} writes`);
}
{
  // The old marker-present path still runs every step it always did.
  reset({ "tt:profiles": [v4Profile("p_aaaaaa", "Default")], "tt:meta": { version: 3 } });
  migrate();
  const p = get("tt:profiles")[0];
  chk(p.preferences.showVirtualKeyboard === true && p.version === SCHEMA_VERSION, "a browser marked at 3 still gets the 3 -> 4 step, then 5, 6 and 7");
}

/* ------------------------------------------------------------------ */
console.log("\n## B. Schema 6 moves lesson bests and quote collections into the profile");
{
  const colls = [{ id: "c_one", name: "Stoics", ids: ["q1", "q2"], createdAt: "2026-06-01T00:00:00.000Z" }];
  reset({
    "tt:meta": { version: 5 },
    "tt:profiles": [
      { ...v4Profile("p_aaaaaa", "Default"), version: 5, lessonBests: { "1": BEST(60) } },   // already better than the key
      { ...v4Profile("p_bbbbbb", "Work"), version: 5 },
      null,
    ],
    "tt:active-profile": "p_bbbbbb",
    "tt:lesson-best-1": BEST(30), "tt:lesson-best-7": BEST(40), "tt:lesson-best-9": raw("{not json"),
    "tt:collections": colls,
    "tt:active-collection": "c_one", "tt:active-collection-index": 1,
    "tt:custom-texts": [{ id: "c_txt" }], "tt:custom-removed": [{ id: "c_gone", removedAt: "2026-12-12T10:00:00.000Z", removedFrom: 0 }], "tt:custom-folders": ["Poems"], "tt:custom-order": "title", "tt:theme": raw("dark"),
  });
  migrate();
  const ps = get("tt:profiles");
  chk(ps.length === 3 && ps[2] === null, "a null entry in the list is stepped over, not thrown on");
  chk(ps[0].lessonBests["1"].wpm === 60, "a profile that already has a better best keeps it", ps[0].lessonBests["1"].wpm);
  chk(ps[1].lessonBests["1"].wpm === 30 && ps[0].lessonBests["7"].wpm === 40 && ps[1].lessonBests["7"].wpm === 40,
    "every profile gets the bests: they were shared, so each has been looking at the same list");
  chk(!("9" in ps[0].lessonBests), "an unreadable best is skipped");
  /* In the shape of the current schema: since schema 9 each quote is an
     entry, { kind: "quote", id }, in its place (section L). */
  const asItems = [{ id: "c_one", name: "Stoics", createdAt: "2026-06-01T00:00:00.000Z", items: [{ kind: "quote", id: "q1" }, { kind: "quote", id: "q2" }] }];
  chk(same(ps[0].collections, asItems) && same(ps[1].collections, asItems), "every profile gets the collections", JSON.stringify(ps[0].collections));
  chk(ps[0].collectionsAt && ps[1].collectionsAt, "stamped, so sync knows when the list was last touched");
  chk(!keys().some((k) => /^tt:lesson-best-/.test(k)) && store.getItem("tt:collections") === null,
    "the old keys are gone", keys().join(","));
  chk(get("tt:active-collection") === "c_one" && get("tt:active-collection-index") === 1 && get("tt:theme") === "dark" && !!get("tt:custom-texts") && get("tt:custom-removed")[0].id === "c_gone" && get("tt:custom-folders")[0] === "Poems" && get("tt:custom-order") === "title",
    "what belongs to the browser stays where it was: the playing collection, the theme, custom texts, the texts removed and kept 30 days, the folders and the order of the list");
  chk(get("tt:active-profile") === "p_bbbbbb", "the open profile is still the open profile");

  // Their own copy each.
  profiles.saveCollections([]);
  const after = get("tt:profiles");
  chk(after[1].collections.length === 0 && after[0].collections.length === 1, "each profile has its own copy: emptying one leaves the other");
}
{
  reset({ "tt:meta": { version: 5 }, "tt:profiles": [{ ...v4Profile("p_aaaaaa", "Default"), version: 5 }] });
  migrate();
  const p = get("tt:profiles")[0];
  chk(same(p.lessonBests, {}) && same(p.collections, []) && !p.collectionsAt, "with nothing to move, the fields are declared empty and unstamped");
}
{
  // A full disk.
  const seed = {
    "tt:meta": { version: 5 },
    "tt:profiles": [{ ...v4Profile("p_aaaaaa", "Default"), version: 5 }],
    "tt:lesson-best-3": BEST(33), "tt:collections": [{ id: "c_one", name: "x", ids: [] }],
  };
  reset(seed);
  store.refuse = (k) => k === "tt:profiles";
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw, "when the profiles cannot be written, the migration says so instead of carrying on");
  chk(store.getItem("tt:lesson-best-3") !== null && store.getItem("tt:collections") !== null,
    "and the old keys are still there: a full disk costs nobody their lesson history");
  chk(get("tt:meta").version === 5, "the marker is not advanced past a step that did not happen");
  store.refuse = null;
  migrate();
  chk(get("tt:meta").version === SCHEMA_VERSION && get("tt:profiles")[0].lessonBests["3"].wpm === 33 && store.getItem("tt:lesson-best-3") === null,
    "the next page load finishes the job");
}
{
  /* A refused schema 6 write on a browser marked at 3. The steps before
     it did their work and wrote it; the marker stayed at 3, so every
     later page load ran them again, and 3 -> 4 is not safe to repeat: it
     turns the on-screen keyboard back on for anyone who turned it off in
     between. */
  reset({ "tt:meta": { version: 3 }, "tt:profiles": [v4Profile("p_aaaaaa", "Default")], "tt:active-profile": "p_aaaaaa", "tt:lesson-best-3": BEST(33) });
  store.refuse = (k, v) => k === "tt:profiles" && v.includes('"version":6');
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw && get("tt:meta").version === 5, "a refused schema 6 step leaves the marker at the last step that did happen (5), not at 3", JSON.stringify(get("tt:meta")));
  // The page still boots, and the person turns the keyboard off.
  profiles.updateActive((p) => { p.preferences.showVirtualKeyboard = false; return p; });
  chk(get("tt:profiles")[0].preferences.showVirtualKeyboard === false, "(the keyboard is off)");
  store.refuse = null;
  migrate();
  const p = get("tt:profiles")[0];
  chk(get("tt:meta").version === SCHEMA_VERSION && p.lessonBests["3"].wpm === 33, "the next load finishes schema 6");
  chk(p.preferences.showVirtualKeyboard === false, "and does not run 3 -> 4 a second time: the keyboard stays off", JSON.stringify(p.preferences.showVirtualKeyboard));
}
{
  /* A refused schema 6 write, and a collection made in between. The
     profile then has a list of its own, and the step used to give the
     device's old collections only to a profile WITHOUT one, and then
     delete them: a person with one profile lost every collection they
     had made before. */
  const old = [{ id: "c_old", name: "Stoics", ids: ["q1"], createdAt: "2026-05-01T00:00:00.000Z" }];
  reset({ "tt:meta": { version: 5 }, "tt:profiles": [{ ...v4Profile("p_aaaaaa", "Default"), version: 5 }], "tt:active-profile": "p_aaaaaa", "tt:collections": old });
  store.refuse = (k, v) => k === "tt:profiles" && v.includes('"version":6');
  try { migrate(); } catch {}
  chk(get("tt:meta").version === 5 && store.getItem("tt:collections") !== null, "(schema 6 was refused, the old list is still there)");
  // The page boots, shows no collections (they are not in the profile
  // yet), and the person makes one.
  profiles.saveCollections([{ id: "c_new", name: "New", ids: [], createdAt: "2026-10-17T00:00:00.000Z" }]);
  store.refuse = null;
  migrate();
  const p = get("tt:profiles")[0];
  const ids = (p.collections || []).map((c) => c.id).sort();
  chk(same(ids, ["c_new", "c_old"]), "the next load keeps both the new collection and the old ones", JSON.stringify(ids));
  chk(store.getItem("tt:collections") === null && get("tt:meta").version === SCHEMA_VERSION, "and only then removes the old key");
  migrate();
  chk(get("tt:profiles")[0].collections.length === 2, "nothing is doubled by running it again");
}

/* ------------------------------------------------------------------ */
console.log("\n## C. A changed setting is stamped, per field; an unchanged write stamps nothing");
reset();
migrate();
{
  const p0 = profiles.getActive();
  chk(p0.version === SCHEMA_VERSION && same(p0.lessonBests, {}) && same(p0.collections, []) && same(p0.testBests, {}) && !("modeBests" in p0) && /^[0-9a-f-]{36}$/.test(p0.id),
    "a new profile is born at the current schema, with lesson bests, collections and test bests, and no old mode bests");
  chk(p0.lifetime.bestTestWpm === 0 && p0.lifetime.bestTestAcc === 0 && !("bestWpm" in p0.lifetime) && !("bestAccuracy" in p0.lifetime),
    "and a lifetime best of counted tests, not the old one", JSON.stringify(p0.lifetime));
  const a = profiles.updateActive((p) => { p.lifetime.sessions += 1; return p; });
  chk(!a.settingsAt && !a.preferencesAt && !a.collectionsAt && !a.nameAt, "a write that changes no setting stamps nothing");
  const b = profiles.updateActive((p) => { p.preferences.soundTheme = "typewriter"; p.settings.language = "en-5k"; return p; });
  chk(same(Object.keys(b.preferencesAt), ["soundTheme"]) && same(Object.keys(b.settingsAt), ["language"]),
    "changing two settings stamps exactly those two", JSON.stringify({ p: b.preferencesAt, s: b.settingsAt }));
  const t1 = b.preferencesAt.soundTheme;
  const c = profiles.updateActive((p) => { p.preferences.caret = "block"; return p; });
  chk(c.preferencesAt.soundTheme === t1 && !!c.preferencesAt.caret, "a later change to another setting leaves the first stamp alone");
  const d = profiles.updateActive((p) => { p.preferences.soundTheme = "typewriter"; return p; });
  chk(d.preferencesAt.soundTheme === t1, "writing the SAME value back is not a change");
  const e = profiles.updateActive((p) => { p.preferences.customThemes = [{ id: "t1", tokens: { "--bg-0": "#000000" } }]; return p; });
  chk(!!e.preferencesAt.customThemes, "a setting that is a list is stamped when the list changes");
  profiles.renameProfile(e.id, "Night shift");
  chk(!!profiles.getActive().nameAt && profiles.getActive().name === "Night shift", "renaming a profile stamps the name");
}

/* ------------------------------------------------------------------ */
console.log("\n## D. Resets are remembered");
{
  profiles.setLessonBest(4, BEST(40)); profiles.setLessonBest("custom:c_x", BEST(41));
  chk(profiles.getLessonBest(4).wpm === 40 && profiles.getLessonBest("custom:c_x").wpm === 41 && profiles.getLessonBest(5) === null, "lesson bests read and write through the profile");
  profiles.updateActive((p) => { p.missedWords = {}; return profiles.markReset(p, "missed"); });
  profiles.updateActive((p) => profiles.markReset(p, "corpus:quote:q1"));
  const r = profiles.getActive().resets;
  chk(r && /^\d{4}-/.test(r.missed) && /^\d{4}-/.test(r["corpus:quote:q1"]), "a reset leaves a dated note against its path", JSON.stringify(r));

  profiles.updateActive((p) => {
    p.perKey = { a: { n: 9, errors: 1, sumMs: 900 } }; p.perFinger = { "L-index": { n: 9, errors: 1, sumMs: 900 } };
    p.perCharDetail = { a: { n: 9, errors: 1, sumMs: 900, lastSeen: 5, lastError: 4 } };
    p.modelAt = "2026-06-01T00:00:00.000Z";
    p.sync = { mode: "account", base: { perFinger: { "L-index": { n: 4, errors: 0, sumMs: 400 } }, perCharDetail: { a: { n: 4 } }, daily: { "2026-06-01": { sessions: 2 } } } };
    return p;
  });
  const m = profiles.resetAdaptiveModel();
  chk(same([m.perKey, m.perBigram, m.perTrigram, m.perFinger, m.perCharDetail], [{}, {}, {}, {}, {}]), "Reset adaptive model clears all five stores");
  chk(/^\d{4}-/.test(m.modelEpoch) && m.modelAt === null, "and starts an epoch, which is what other devices will hear about");
  chk(same(m.sync.base.perFinger, {}) && same(m.sync.base.perCharDetail, {}) && m.sync.base.daily["2026-06-01"].sessions === 2,
    "what was folded in from other devices is forgotten for the model, and kept for activity");
}

/* ------------------------------------------------------------------ */
console.log("\n## E. Import merges; Export leaves bookkeeping out");
{
  reset();
  migrate();
  const id = profiles.getActive().id;
  const sess = (n, at) => ({ id: "s" + n, at, mode: "time", wpm: 50 + n, acc: 95, chars: 100, correctChars: 97, ms: 30000 });
  profiles.updateActive((p) => {
    p.sessions = [sess(2, "2026-06-02T00:00:00.000Z"), sess(1, "2026-06-01T00:00:00.000Z")];
    p.lifetime = { ...p.lifetime, sessions: 2, chars: 200, bestTestWpm: 52 };
    p.daily = { "2026-06-01": { sessions: 1, timeMs: 30000, chars: 100 }, "2026-06-02": { sessions: 1, timeMs: 30000, chars: 100 } };
    p.sync = { mode: "local", base: {} };
    return p;
  });

  // Export, through the same function the Settings button calls.
  let exported = null;
  const realCreate = URL.createObjectURL, realRevoke = URL.revokeObjectURL;
  URL.createObjectURL = (blob) => { exported = blob; return "blob:test"; };
  URL.revokeObjectURL = () => {};
  globalThis.document = { createElement: () => ({ click() {} }) };
  /* Async since it reads the highlights too (highlights/store.js). */
  await profiles.exportJson();
  URL.createObjectURL = realCreate; URL.revokeObjectURL = realRevoke;
  const file = JSON.parse(await exported.text());
  chk(file.version === SCHEMA_VERSION && file.profiles.length === 1 && file.profiles[0].sessions.length === 2, "the file holds the profile at the current schema");
  chk(!("sync" in file.profiles[0]), "and not this browser's sync bookkeeping");

  // Type more, then import the older file over it.
  profiles.updateActive((p) => {
    p.sessions.unshift(sess(3, "2026-06-03T00:00:00.000Z"));
    p.lifetime.sessions = 3; p.lifetime.chars = 300; p.lifetime.bestTestWpm = 53;
    p.daily["2026-06-03"] = { sessions: 1, timeMs: 30000, chars: 100 };
    return p;
  });
  const asFile = (obj) => ({ text: async () => JSON.stringify(obj) });
  const rep1 = await profiles.importJson(asFile(file));
  const me = profiles.getProfiles().find((p) => p.id === id);
  chk(same(rep1, { added: 0, merged: 1, skipped: 0 }), "importing a backup of a profile that is here MERGES it", JSON.stringify(rep1));
  chk(me.sessions.length === 3 && me.sessions[0].id === "s3", "the run typed after the export is still there (import used to replace the profile and lose it)");
  chk(me.lifetime.sessions === 3 && me.lifetime.chars === 300 && me.daily["2026-06-01"].chars === 100, "and nothing is doubled", JSON.stringify(me.lifetime));
  chk(me.sync && me.sync.mode === "local", "this browser's own bookkeeping survives an import");

  // A file with a stranger, a null, and bookkeeping that must not be trusted.
  const other = { ...file.profiles[0], id: "11111111-2222-4333-8444-555555555555", name: "From the laptop", sync: { mode: "account", account: "someone-else", base: { daily: { x: { sessions: 99 } } } } };
  delete other.lessonBests; delete other.collections; delete other.gameStats; delete other.testBests;      // written by an older version
  other.modeBests = { "time:60": BEST(88) };
  other.lifetime = { ...other.lifetime, bestWpm: 88, bestAccuracy: 99 };
  const rep2 = await profiles.importJson(asFile({ version: 4, profiles: [other, null, { name: "no id" }] }));
  const added = profiles.getProfiles().find((p) => p.id === other.id);
  chk(same(rep2, { added: 1, merged: 0, skipped: 2 }), "a profile that is not here is added; things that are not profiles are skipped", JSON.stringify(rep2));
  chk(added && !("sync" in added), "sync bookkeeping found in a file is never taken");
  chk(added && same(added.lessonBests, {}) && Array.isArray(added.collections) && added.gameStats && added.version === SCHEMA_VERSION, "a file from an older version is filled out to the current shape");
  chk(added && !("modeBests" in added) && !("bestWpm" in added.lifetime) && !("bestAccuracy" in added.lifetime) && same(added.testBests, {}),
    "and its old bests do not come back with it: schema 7 removed them for everyone", JSON.stringify({ lifetime: added && added.lifetime, modeBests: added && added.modeBests }));
  let bad = false;
  try { await profiles.importJson(asFile({ nope: true })); } catch { bad = true; }
  chk(bad, "a file that is not a backup is refused");
}

/* ------------------------------------------------------------------ */
console.log("\n## F. Two tabs no longer erase each other's counts");
{
  reset();
  migrate();
  const result = (over = {}) => ({ mode: "time", duration: 30, wpm: 60, raw: 62, accuracy: 97, consistency: 80, chars: 50, correctChars: 48, errors: 2, ms: 30000, target: "the quick", ...over });
  // Two pages open on the same profile, each with its own model in memory.
  const tabA = new AdaptiveModel(profiles.getActive(), { layout: "qwerty" });
  const tabB = new AdaptiveModel(profiles.getActive(), { layout: "qwerty" });
  for (let i = 0; i < 3; i++) tabA.record(null, "f", true, 100, null);
  for (let i = 0; i < 2; i++) tabB.record(null, "f", true, 100, null);
  recordSession(result(), tabA.serializeForSave());
  recordSession(result(), tabB.serializeForSave());
  let p = profiles.getActive();
  chk(p.perCharDetail.f.n === 5, "per-character counts from both tabs are kept (the second save used to leave 2)", p.perCharDetail.f.n);
  const fingerTotal = Object.values(p.perFinger).reduce((n, e) => n + e.n, 0);
  chk(fingerTotal === 5, "per-finger counts too", fingerTotal);
  chk(p.perKey.f.n === 2, "the capped per-key model is still simply the last writer's, as before", p.perKey.f.n);
  chk(p.lifetime.sessions === 2 && /^\d{4}-/.test(p.modelAt), "both runs are recorded, and the profile notes when keystrokes were last recorded");

  // A second run on the same page saves only what is new.
  tabA.record(null, "f", false, 120, null);
  recordSession(result(), tabA.serializeForSave());
  p = profiles.getActive();
  chk(p.perCharDetail.f.n === 6 && p.perCharDetail.f.errors === 1, "a later run on the same page adds only what it counted since its last save", JSON.stringify(p.perCharDetail.f));

  // serialize() is a snapshot and must not move the mark.
  tabA.record(null, "f", true, 100, null);
  tabA.serialize(); tabA.serialize();
  recordSession(result(), tabA.serializeForSave());
  chk(profiles.getActive().perCharDetail.f.n === 7, "taking a snapshot with serialize() does not swallow the counts");

  // A model built before a reset must not undo the reset.
  const stale = new AdaptiveModel(profiles.getActive(), { layout: "qwerty" });
  stale.record(null, "j", true, 100, null);
  profiles.resetAdaptiveModel();
  recordSession(result(), stale.serializeForSave());
  p = profiles.getActive();
  chk(same(p.perKey, {}) && same(p.perCharDetail, {}), "a page that was open across a Reset adaptive model does not write the old model back");
  chk(p.lifetime.sessions === 5, "its run is still recorded");

  // A failed run records nothing (the recorder's own backstop).
  const before = JSON.stringify(profiles.getActive());
  recordSession(result({ failed: { reason: "master" } }), new AdaptiveModel(profiles.getActive()).serializeForSave());
  chk(JSON.stringify(profiles.getActive()) === before, "a failed run changes nothing");
}

/* ------------------------------------------------------------------ */
/* G. A FULL BROWSER. Every profile is one localStorage value, the quota
   is per browser, and WebKit allows about 5 MB at two bytes a
   character. When the profiles no longer fit, the write of a finished
   run is refused. It used to be refused silently: the recorder handed
   back the profile and a "new best" as if the save had landed, the
   card celebrated, and the run was gone. Now the recorder trims old
   history to make room (500, then 250, then 100 runs a profile), and
   when even that is not enough it says the run was not saved. */
console.log("\n## G. A full browser: a run is saved after trimming, or reported unsaved, never celebrated and lost");
{
  const { SESSIONS_CAP, PROFILES_SOFT_LIMIT, SESSIONS_SHRINK_STEPS } = await mod("src/assets/js/engine/limits.js");
  const result = (over = {}) => ({ mode: "time", duration: 30, wpm: 99, raw: 100, accuracy: 98, consistency: 80, chars: 500, correctChars: 495, errors: 5, ms: 30000, target: "the quick", ...over });
  const old = (i) => ({ id: `s_old${i}`, at: new Date(Date.UTC(2026, 0, 1) + i * 60000).toISOString(), mode: "time", duration: 30, wpm: 50, raw: 52, acc: 96, cons: 70, chars: 250, correctChars: 240, errors: 10, lang: "en-1k", layout: "qwerty", suspect: false, ms: 30000 });
  const heavy = (id, name, n) => ({ ...v4Profile(id, name), version: SCHEMA_VERSION, testBests: {}, sessions: Array.from({ length: n }, (_, i) => old(n - i)), lifetime: { sessions: n, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 60, bestTestAcc: 96, streakDays: 1, lastDay: "2026-01-01" } });
  const sizeOf = () => (store.getItem("tt:profiles") || "").length;

  // 1. A quota just above what is stored: the save is refused until the
  //    recorder trims, then it lands, with the run at the front.
  reset({ "tt:profiles": [heavy("p_aaaaaa", "Default", SESSIONS_CAP), heavy("p_bbbbbb", "Work", SESSIONS_CAP)], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: SCHEMA_VERSION } });
  const quota = sizeOf() + 200;
  store.refuse = (k) => false;
  const realSet = store.setItem.bind(store);
  store.setItem = (k, v) => {
    if (k === "tt:profiles" && String(v).length > quota) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    return realSet(k, v);
  };
  let announced = 0;
  const onSaved = () => { announced++; };
  globalThis.window = globalThis.window || globalThis;
  if (typeof globalThis.CustomEvent !== "function") globalThis.CustomEvent = class extends Event { constructor(t, o) { super(t); this.detail = o && o.detail; } };
  globalThis.addEventListener?.("gt:profiles-saved", onSaved);
  const r1 = recordSession(result(), null);
  const p1 = profiles.getActive();
  chk(r1.saved === true && r1.id && p1.sessions[0].id === r1.id, "a run that only fits after trimming is saved, and it is the newest run", `${r1.saved} ${r1.id} ${p1.sessions[0] && p1.sessions[0].id}`);
  chk(p1.sessions.length === SESSIONS_SHRINK_STEPS[0], "the active profile was trimmed to the first step, oldest runs first", p1.sessions.length);
  chk(profiles.getProfiles().find((p) => p.id === "p_bbbbbb").sessions.length === SESSIONS_SHRINK_STEPS[0], "so was the other profile on this browser", profiles.getProfiles().find((p) => p.id === "p_bbbbbb").sessions.length);
  chk(p1.lifetime.sessions === SESSIONS_CAP + 1 && p1.lifetime.bestTestWpm === 99 && Object.keys(p1.testBests).length === 1, "totals and bests are whole: only old history rows went", JSON.stringify(p1.lifetime));

  // 2. A quota nothing can meet: the run is reported unsaved, with no
  //    best and no achievement, and storage is exactly as it was.
  const before = store.getItem("tt:profiles");
  store.setItem = (k, v) => {
    if (k === "tt:profiles") { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    return realSet(k, v);
  };
  announced = 0;
  const r2 = recordSession(result({ wpm: 150 }), null);
  chk(r2.saved === false && r2.id === null && r2.profile === null, "a run that cannot be stored is reported as not saved", JSON.stringify({ saved: r2.saved, id: r2.id }));
  chk(r2.meta && r2.meta.newBest === false && r2.meta.achievementsEarned.length === 0, "and it claims no best and no achievement", JSON.stringify(r2.meta));
  chk(store.getItem("tt:profiles") === before, "storage is untouched");
  chk(announced === 0, "and sync is not told there is something new to upload", announced);
  chk(profiles.updateActive((p) => { p.name = "X"; return p; }) === null, "updateActive itself returns null for a refused write");
  store.setItem = realSet;

  // 3. Over the soft limit, a run trims to the old 500 BEFORE the save
  //    is ever refused, so a shared browser keeps its headroom.
  const many = Math.ceil(PROFILES_SOFT_LIMIT / (JSON.stringify(old(1)).length * SESSIONS_CAP)) + 1;
  const list = Array.from({ length: many }, (_, i) => heavy(`p_${String(i).padStart(6, "0")}`, `P${i}`, SESSIONS_CAP));
  reset({ "tt:profiles": list, "tt:active-profile": list[0].id, "tt:meta": { version: SCHEMA_VERSION } });
  chk(sizeOf() > PROFILES_SOFT_LIMIT, `${many} profiles at the cap are over the soft limit`, sizeOf());
  const r3 = recordSession(result(), null);
  chk(r3.saved === true && sizeOf() < PROFILES_SOFT_LIMIT, "the save trims every profile to the old cap first", sizeOf());
  chk(profiles.getProfiles().every((p) => p.sessions.length <= SESSIONS_SHRINK_STEPS[0]), "no profile keeps more than 500");

  // 4. An import that does not fit fails out loud.
  reset({ "tt:profiles": [heavy("p_aaaaaa", "Default", 3)], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: SCHEMA_VERSION } });
  store.setItem = (k, v) => {
    if (k === "tt:profiles") { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    return realSet(k, v);
  };
  let threw = null;
  try {
    await profiles.importJson({ text: async () => JSON.stringify({ profiles: [heavy("p_cccccc", "Imported", 3)] }) });
  } catch (e) { threw = e; }
  chk(threw && /no room/i.test(threw.message), "an import the browser refuses throws a sentence saying so", threw && threw.message);
  store.setItem = realSet;

  // 5. An active id that names no stored profile (a refused list write
  //    after a successful active-id write) falls back and is repaired.
  reset({ "tt:profiles": [heavy("p_aaaaaa", "Default", 3)], "tt:active-profile": "p_zzzzzz", "tt:meta": { version: SCHEMA_VERSION } });
  chk(profiles.getActiveId() === "p_aaaaaa" && get("tt:active-profile") === "p_aaaaaa", "a dangling active id falls back to the first profile and is rewritten", get("tt:active-profile"));
  const r5 = recordSession(result(), null);
  chk(r5.saved === true && profiles.getActive().sessions[0].id === r5.id, "so runs are recorded again instead of dropped");
  globalThis.removeEventListener?.("gt:profiles-saved", onSaved);
}

/* ------------------------------------------------------------------ */
console.log("\n## H. Schema 7 removes the old bests, and nothing else");
{
  const { evaluate } = await mod("src/assets/js/engine/achievements.js");
  const run = (i, over = {}) => ({ id: `s_${i}`, at: `2026-10-0${i}T10:00:00.000Z`, mode: "time", duration: 60, wpm: 70 + i, raw: 72, acc: 97, cons: 80, chars: 350, correctChars: 340, errors: 10, lang: "en-1k", layout: "qwerty", suspect: false, ms: 60000, ...over });
  const v6 = (id, name) => ({
    ...v4Profile(id, name), version: 6,
    lifetime: { sessions: 2, chars: 700, correctChars: 680, totalMs: 120000, bestWpm: 150, bestAccuracy: 100, streakDays: 2, lastDay: "2026-10-02", xp: 321 },
    modeBests: { "time:60": BEST(150), "words:25": BEST(140), "zen:total": BEST(90), "drill:total": BEST(80) },
    lessonBests: { "1": BEST(31) }, challengeBests: { sprint: BEST(61) }, collections: [], gameStats: { rounds: 4, totalCaught: 9, highScore: 12, bestStreak: 3, byMode: {} },
    achievements: ["first-session", "wpm-100", "pr-time-60", "acc-100"], achievementDates: { "wpm-100": "2026-10-01T10:00:00.000Z" },
    sessions: [run(2), run(1, { noBest: undefined })], missedWordsPeak: 0,
  });
  reset({ "tt:profiles": [v6("p_aaaaaa", "Default"), v6("p_bbbbbb", "Work")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 6 } });
  const before = get("tt:profiles");
  migrate();
  const ps = get("tt:profiles");
  chk(get("tt:meta").version === SCHEMA_VERSION && ps.every((p) => p.version === SCHEMA_VERSION), "a browser at 6 is migrated through 7 to the current schema", JSON.stringify(get("tt:meta")));
  chk(ps.every((p) => !("modeBests" in p)), "the old mode bests are gone from every profile, practice ones included");
  chk(ps.every((p) => !("bestWpm" in p.lifetime) && !("bestAccuracy" in p.lifetime)), "the old lifetime best speed and accuracy are gone", JSON.stringify(ps[0].lifetime));
  chk(ps.every((p) => same(p.testBests, {}) && p.lifetime.bestTestWpm === 0 && p.lifetime.bestTestAcc === 0), "bests start fresh: no test best, a lifetime best of 0");
  chk(ps.every((p, i) => same(p.sessions, before[i].sessions) && p.lifetime.sessions === 2 && p.lifetime.chars === 700 && p.lifetime.streakDays === 2),
    "the runs, the totals and the streak stay as they were (the old XP goes in schema 8, section I)");
  chk(ps.every((p) => same(p.lessonBests, { "1": BEST(31) }) && same(p.challengeBests, { sprint: BEST(61) })), "the bests that belong to practice stay: lessons and challenges");
  chk(ps.every((p) => same(p.achievements, before[0].achievements) && p.achievementDates["wpm-100"] === "2026-10-01T10:00:00.000Z"), "every achievement earned stays, with its date");
  const ev = evaluate(ps[0], null);
  chk(["wpm-100", "pr-time-60", "acc-100"].every((id) => ev.unlocked.includes(id)), "and judging the profile again takes none of them away", ev.unlocked.join(","));
  store.writes = 0;
  migrate();
  chk(store.writes === 0, "a second load writes nothing", `${store.writes} writes`);

  // A full disk: the step throws, the marker stays at 6, and the next load finishes.
  reset({ "tt:profiles": [v6("p_aaaaaa", "Default")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 6 } });
  const untouched = store.getItem("tt:profiles");
  store.refuse = (k) => k === "tt:profiles";
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw && get("tt:meta").version === 6 && store.getItem("tt:profiles") === untouched, "a refused write leaves the profiles and the marker as they were", JSON.stringify(get("tt:meta")));
  store.refuse = null;
  migrate();
  chk(get("tt:meta").version === SCHEMA_VERSION && !("modeBests" in get("tt:profiles")[0]), "and the next load finishes schema 7, and the rest");

  // A tab still on the old build writes the old bests again: nothing reads them.
  profiles.updateActive((p) => { p.modeBests = { "time:30": BEST(200), "time:300": BEST(200) }; p.lifetime.bestWpm = 200; p.lifetime.bestAccuracy = 100; return p; });
  const ev2 = evaluate(profiles.getActive(), null);
  chk(!ev2.unlocked.includes("pr-time-30") && !ev2.unlocked.includes("pr-time-300") && !ev2.unlocked.includes("wpm-200"), "old bests written after the move earn nothing", ev2.unlocked.filter((id) => /^(pr-|wpm-)/.test(id)).join(","));
  const r = recordSession({ mode: "time", duration: 30, wpm: 64, raw: 66, accuracy: 96, consistency: 80, chars: 200, correctChars: 190, errors: 10, ms: 30000, target: "x", rule: "standard", lang: "en-1k", layout: "qwerty" }, null);
  const after = profiles.getActive();
  chk(r.meta.newBest === true && after.lifetime.bestTestWpm === 64, "a counted test is a new personal best, measured against the new bests only", JSON.stringify({ meta: r.meta.newBest, best: after.lifetime.bestTestWpm }));
  chk(Object.keys(after.testBests).join() === "time:30|en-1k|-|standard|qwerty", "filed under its whole setup", Object.keys(after.testBests).join());
}

/* ------------------------------------------------------------------ */
console.log("\n## I. Schema 8 removes the old XP, and nothing else");
{
  const v7 = (id, name) => ({
    ...v4Profile(id, name), version: 7, testBests: { "time:60|en-1k|-|standard|qwerty": BEST(70) },
    lifetime: { sessions: 2, chars: 700, correctChars: 680, totalMs: 120000, bestTestWpm: 70, bestTestAcc: 97, streakDays: 2, lastDay: "2026-10-02", xp: 321 },
    daily: { "2026-10-01": { sessions: 1, timeMs: 60000, chars: 350, xp: 200 }, "2026-10-02": { sessions: 1, timeMs: 60000, chars: 350, xp: 121 } },
    sync: { mode: "account", base: { lifetime: { sessions: 1, xp: 121 }, daily: { "2026-10-02": { sessions: 1, timeMs: 60000, chars: 350, xp: 121 } } } },
    lessonBests: { "1": BEST(31) }, achievements: ["first-session"], collections: [], gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} },
    sessions: [{ id: "s_1", at: "2026-10-01T10:00:00.000Z", mode: "time", wpm: 70, acc: 97, chars: 350 }], missedWordsPeak: 0,
  });
  reset({ "tt:profiles": [v7("p_aaaaaa", "Default"), v7("p_bbbbbb", "Work")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 7 } });
  const before = get("tt:profiles");
  migrate();
  const ps = get("tt:profiles");
  chk(get("tt:meta").version === SCHEMA_VERSION && ps.every((p) => p.version === SCHEMA_VERSION), "a browser at 7 is migrated through 8 to the current schema");
  chk(ps.every((p) => !("xp" in p.lifetime) && Object.values(p.daily).every((d) => !("xp" in d))), "the old XP is gone from the lifetime and from every day", JSON.stringify(ps[0].lifetime));
  chk(ps.every((p) => !("xp" in p.sync.base.lifetime) && !("xp" in p.sync.base.daily["2026-10-02"])), "and from sync's stored base");
  chk(ps.every((p) => same(p.skill, { tracks: {}, days: {}, peak: 0 })), "every profile gains an empty skill object");
  const strip = (p) => { const q = JSON.parse(JSON.stringify(p)); delete q.lifetime.xp; for (const d of Object.values(q.daily)) delete d.xp; delete q.sync.base.lifetime.xp; delete q.sync.base.daily["2026-10-02"].xp; delete q.skill; q.version = SCHEMA_VERSION; return q; };
  chk(ps.every((p, i) => same(strip(p), strip(before[i]))), "nothing else is touched: runs, totals, days, bests, achievements, sync's base");
  store.writes = 0;
  migrate();
  chk(store.writes === 0, "a second load writes nothing");

  reset({ "tt:profiles": [v7("p_aaaaaa", "Default")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 7 } });
  const untouched = store.getItem("tt:profiles");
  store.refuse = (k) => k === "tt:profiles";
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw && get("tt:meta").version === 7 && store.getItem("tt:profiles") === untouched, "a refused write leaves the profiles and the marker at 7");
  store.refuse = null;
  migrate();
  chk(get("tt:meta").version === SCHEMA_VERSION && !("xp" in get("tt:profiles")[0].lifetime), "and the next load finishes schema 8, and the rest");

  const up = profiles.upgradeProfile(v7("p_cccccc", "Old backup"));
  chk(!("xp" in up.lifetime) && Object.values(up.daily).every((d) => !("xp" in d)) && up.version === SCHEMA_VERSION && same(up.skill, { tracks: {}, days: {}, peak: 0 }), "a backup from schema 7 is read without its old XP");
}

console.log("\n## J. The inbox's read mark is removed quietly, and nothing else");
{
  /* Profiles at the current schema: the mark goes whatever the schema,
     and a load with nothing else to do is how a browser meets it. */
  const v8 = (id, name, over = {}) => ({ ...v4Profile(id, name), version: SCHEMA_VERSION, testBests: {}, skill: { tracks: {}, days: {}, peak: 0 }, ...over });
  const marked = (id, name) => v8(id, name, { inboxReadAt: "2026-11-01T00:00:00.000Z", sync: { mode: "account", base: { inboxReadAt: "2026-10-30T00:00:00.000Z", lifetime: { sessions: 1 } } } });
  reset({ "tt:profiles": [marked("p_aaaaaa", "Default"), v8("p_bbbbbb", "Work")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: SCHEMA_VERSION } });
  const before = get("tt:profiles");
  migrate();
  const ps = get("tt:profiles");
  chk(get("tt:meta").version === SCHEMA_VERSION, `no schema bump: the marker stays at ${SCHEMA_VERSION}`, get("tt:meta").version);
  chk(ps.every((p) => !("inboxReadAt" in p) && !(p.sync && "inboxReadAt" in p.sync.base)), "the read mark is gone from every profile and from sync's stored base");
  const strip = (p) => { const q = JSON.parse(JSON.stringify(p)); delete q.inboxReadAt; if (q.sync) delete q.sync.base.inboxReadAt; return q; };
  chk(ps.every((p, i) => same(p, strip(before[i]))), "nothing else is touched");
  store.writes = 0;
  migrate();
  chk(store.writes === 0, "a second load writes nothing");

  reset({ "tt:profiles": [v8("p_aaaaaa", "Default")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: SCHEMA_VERSION } });
  store.writes = 0;
  migrate();
  chk(store.writes === 0, "a browser with no read mark is not written to");

  reset({ "tt:profiles": [marked("p_aaaaaa", "Default")], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: SCHEMA_VERSION } });
  store.refuse = (k) => k === "tt:profiles";
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(!threw, "a refused write does not stop the load");
  store.refuse = null;
  migrate();
  chk(!("inboxReadAt" in get("tt:profiles")[0]), "and the next load removes it");

  const up = profiles.upgradeProfile(marked("p_cccccc", "Old backup"));
  chk(!("inboxReadAt" in up), "a backup with a read mark is read without it");
}

console.log("\n## K. The results card's layout");
{
  globalThis.window = globalThis.window || { addEventListener() {}, dispatchEvent() {}, location: { pathname: "/" } };
  const L = await mod("src/assets/js/util/results-layout.js");
  reset();
  migrate();
  const std = L.presetLayout("standard");
  const strip = (l) => ({ parts: l.parts, head: l.head, chart: l.chart });
  chk(L.cardLayout(profiles.getActive().preferences).preset === "standard" && same(strip(L.cardLayout(profiles.getActive().preferences)), std),
    "a profile that never chose a layout has Standard");
  chk(same(L.headMeasures(std), ["speed", "accuracy", "raw", "time"]) && L.partOn(std, "details") && L.partOn(std, "raw") && L.partOn(std, "time") && !L.partOn(std, "missed") && !L.partOn(std, "xp") && !L.partOn(std, "consistency"),
    "Standard is the board's card (plans/apple-sitewide.md, phase 3; release 201): the speed, then accuracy, raw speed and time, the actions and Details, with mistakes, consistency and XP in Details");
  const junk = L.cardLayout({ resultsCard: "custom", cardParts: ["chart:off", "nonsense", 7, "chart", "pb"], cardHead: ["errors", "bogus", "errors", null, "time"], cardChart: { raw: "yes", smooth: "max", height: "tall" } });
  chk(junk.parts.length === L.PARTS.length && junk.parts[0].id === "pb" && junk.parts[0].on && !junk.parts.some((x) => x.id === "chart") && same(junk.head, ["errors", "", "", ""]) && junk.chart.raw === true && junk.chart.smooth === "light" && junk.chart.height === "tall",
    "a value it cannot read is read tolerantly: unknown parts and measures dropped, the rest from Standard", JSON.stringify(junk));
  chk(L.cardLayout({ resultsCard: 42 }).preset === "standard" && L.cardLayout({ resultsCard: "custom" }).preset === "custom" && same(strip(L.cardLayout({ resultsCard: "custom" })), std),
    "an unknown preset is Standard, and Custom with nothing kept is Standard's layout");
  L.writeCardPreset("minimal");
  let pr = profiles.getActive();
  chk(pr.preferences.resultsCard === "minimal" && !!pr.preferencesAt.resultsCard && !("cardParts" in pr.preferences), "choosing a preset saves its name, stamped, and nothing else");
  L.writeCardChart("raw", false);
  pr = profiles.getActive();
  chk(pr.preferences.resultsCard === "minimal" && L.cardLayout(pr.preferences).chart.raw === false && same(pr.preferences.charts, { run: { off: ["raw"] } }) && !!pr.preferencesAt["charts.run.off"] && !("cardChart" in pr.preferences),
    "a line turned off is the chart's own choice, stamped, and leaves the layout as it is", JSON.stringify(pr.preferences));
  L.writeCardChart("height", "tall");
  pr = profiles.getActive();
  const lay = L.cardLayout(pr.preferences);
  chk(pr.preferences.resultsCard === "custom" && lay.chart.height === "tall" && lay.chart.raw === false && same(L.headMeasures(lay), ["speed", "accuracy"]),
    "a change after a preset makes it Custom, starting from the preset", JSON.stringify(pr.preferences));
  const heightAt = pr.preferencesAt["cardChart.height"];
  await new Promise((r) => setTimeout(r, 5));
  L.writeCardChart("smooth", "strong");
  pr = profiles.getActive();
  chk(!!heightAt && pr.preferencesAt["cardChart.height"] === heightAt && pr.preferencesAt["cardChart.smooth"] > heightAt, "the chart's smoothing and height are stamped one by one, so sync settles each", JSON.stringify(pr.preferencesAt));
  L.writeCardPreset("everything");
  chk(L.cardLayout(profiles.getActive().preferences).chart.raw === false, "a line that is off is off in every layout");
  L.writeCardPreset("custom");
  chk(L.cardLayout(profiles.getActive().preferences).chart.height === "tall", "choosing another layout keeps the custom one, and Custom brings it back");
  const file = profiles.settingsFile();
  chk(file.preferences.resultsCard === "custom" && Array.isArray(file.preferences.cardParts) && file.preferences.cardChart && file.preferences.cardChart.height === "tall" && same(file.preferences.charts, { run: { off: ["raw"] } }) && same(file.preferences.cardHead, ["speed", "accuracy", "", ""]),
    "the settings file carries the layout", JSON.stringify({ r: file.preferences.resultsCard, h: file.preferences.cardHead }));
  profiles.resetSettings();
  chk(!profiles.getActive().preferences.charts, "Reset settings puts every line of the chart back");
  chk(L.cardLayout(profiles.getActive().preferences).preset === "standard", "Reset settings brings back Standard", JSON.stringify(profiles.getActive().preferences.resultsCard));
}

console.log("\n## L. Schema 9: a collection holds any of the site's texts, and quote collections move over unchanged");
{
  const quoteColl = (id, name, ids) => ({ id, name, ids, createdAt: "2026-06-01T00:00:00.000Z" });
  const v8 = (id, name, over = {}) => ({ ...v4Profile(id, name), version: 8, testBests: {}, skill: { tracks: {}, days: {}, peak: 0 }, ...over });
  const colls = [quoteColl("c_aaaaaa", "Stoics", ["q-seneca-a", "q-aurelius-b", "q-epictetus-c"]), quoteColl("c_bbbbbb", "Empty", [])];
  reset({
    "tt:profiles": [
      v8("p_aaaaaa", "Default", { collections: colls, collectionsAt: "2026-10-01T00:00:00.000Z", sync: { mode: "account", base: { collections: colls, lifetime: { sessions: 1 } } } }),
      v8("p_bbbbbb", "Work"),
      null,
    ],
    "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 8 },
  });
  const before = get("tt:profiles");
  migrate();
  const ps = get("tt:profiles");
  chk(get("tt:meta").version === SCHEMA_VERSION && ps[0].version === SCHEMA_VERSION && ps[1].version === SCHEMA_VERSION && ps[2] === null, "a browser at 8 is migrated to the current schema (9, then 10), stepping over a null entry");
  const want = [
    { id: "c_aaaaaa", name: "Stoics", createdAt: "2026-06-01T00:00:00.000Z", items: [{ kind: "quote", id: "q-seneca-a" }, { kind: "quote", id: "q-aurelius-b" }, { kind: "quote", id: "q-epictetus-c" }] },
    { id: "c_bbbbbb", name: "Empty", createdAt: "2026-06-01T00:00:00.000Z", items: [] },
  ];
  chk(same(ps[0].collections, want), "each quote collection keeps its id, its name, its date and its quotes in their order, each quote now { kind: \"quote\", id }", JSON.stringify(ps[0].collections));
  chk(ps[0].collections.every((c) => !("ids" in c)), "and the old `ids` goes");
  chk(same(ps[0].sync.base.collections, want), "sync's stored base moves the same way, so the move is not taken for a change to upload");
  chk(ps[0].collectionsAt === "2026-10-01T00:00:00.000Z", "the list is not stamped: it holds what it held");
  chk(!("collections" in ps[1]), "a profile with no list is left without one");
  const strip = (p) => { const q = JSON.parse(JSON.stringify(p)); delete q.collections; if (q.sync) delete q.sync.base.collections; q.version = 9; return q; };
  chk(ps.slice(0, 2).every((p, i) => same(strip(p), strip(before[i]))), "nothing else is touched");
  chk(same(profiles.getCollections(), want), "the profile reads them back as they are");
  store.writes = 0;
  migrate();
  chk(store.writes === 0, "a second load writes nothing");

  // A full disk: the step throws, the marker stays at 8, and the next load finishes.
  reset({ "tt:profiles": [v8("p_aaaaaa", "Default", { collections: colls })], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 8 } });
  const untouched = store.getItem("tt:profiles");
  store.refuse = (k) => k === "tt:profiles";
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw && get("tt:meta").version === 8 && store.getItem("tt:profiles") === untouched, "a refused write leaves the profiles and the marker at 8");
  chk(same(profiles.getCollections(), want), "meanwhile the page reads the old shape as the new");
  store.refuse = null;
  migrate();
  chk(get("tt:meta").version === SCHEMA_VERSION && same(get("tt:profiles")[0].collections, want), "and the next load finishes schema 9 and takes schema 10");

  // A tab still on the old build writes a quote collection in the old shape.
  profiles.updateActive((p) => { p.collections = [...p.collections, quoteColl("c_cccccc", "Old tab", ["q-x"])]; return p; });
  chk(same(profiles.getCollections()[2], { id: "c_cccccc", name: "Old tab", createdAt: "2026-06-01T00:00:00.000Z", items: [{ kind: "quote", id: "q-x" }] }),
    "a collection written in the old shape after the move is read in the new");

  // A backup from schema 8.
  const up = profiles.upgradeProfile(v8("p_dddddd", "Old backup", { collections: colls }));
  chk(up.version === SCHEMA_VERSION && same(up.collections, want), "a backup from schema 8 is read with its collections moved over");

  // Quote collector counts quotes, whatever else a collection holds.
  const { evaluate } = await mod("src/assets/js/engine/achievements.js");
  const four = ["a", "b", "c", "d"].map((x) => ({ kind: "quote", id: `q-${x}` }));
  const others = [{ kind: "poem", id: "p-blake-tyger" }, { kind: "idiom", id: "id-acid-test" }, { kind: "parable", id: "p-aesop-ant" }];
  const pm = profiles.upgradeProfile(v8("p_eeeeee", "Plain"));
  pm.collections = [{ id: "c_mixed1", name: "Mixed", createdAt: "2026-11-15T00:00:00.000Z", items: [...others, ...four] }];
  chk(!evaluate(pm, null).unlocked.includes("quote-collector"), "four quotes and three other texts are not five quotes (Quote collector)");
  pm.collections[0].items.push({ kind: "quote", id: "q-e" });
  chk(evaluate(pm, null).unlocked.includes("quote-collector"), "a fifth quote earns it");
  pm.collections = [quoteColl("c_old5", "Old", ["q1", "q2", "q3", "q4", "q5"])];
  chk(evaluate(pm, null).unlocked.includes("quote-collector"), "and so do five quotes in the old shape");
}

/* ------------------------------------------------------------------ */
console.log("\n## M. Schema 10: your room start fresh (plans/back-to-2d.md, section 4)");
{
  const { QUARTERS_PLACE_IDS, DROPPED_PARTS, freshQuarters } = await mod("src/assets/js/engine/pref-depth.js");
  const { PLACES, OUTSIDE } = await mod("src/assets/js/engine/quarters.js");
  chk(same([...QUARTERS_PLACE_IDS].sort(), [...PLACES, ...OUTSIDE].map((x) => x.id).sort()), "the places the step stamps are the engine's, all sixteen of them");
  const layout = { v: 1, kind: "field", step: 3, things: [{ id: "desk-mug", x: 4, y: 5, r: 0 }] };
  const quarters = { kind: "treehouse", style: { 2: "style-a" }, pets: { dog: { coat: "gold" } }, firstPet: "dog", places: { desk: "desk-mug", art: { pieces: ["alps"], frame: "frame-wood", every: "day" }, flag: "flag-cc-de" }, layout };
  const bought = { items: ["q:desk-mug", "q:step-2"] };
  const v9 = (id, name, over = {}) => ({ ...v4Profile(id, name), version: 9, testBests: {}, skill: { tracks: {}, days: {}, peak: 0 }, collections: [], ...over });
  reset({
    "tt:profiles": [
      v9("p_aaaaaa", "Default", { depot: { bought }, preferences: { showVirtualKeyboard: true, quarters }, preferencesAt: { quarters: "2026-12-01T00:00:00.000Z", "quarters.layout": "2026-12-01T00:00:00.000Z", "quarters.places.desk": "2026-12-01T00:00:00.000Z", "quarters.kind": "2026-11-20T00:00:00.000Z" }, sync: { mode: "account", base: { preferences: { quarters: { layout, places: { desk: "desk-mug" } } }, lifetime: { sessions: 1 } } } }),
      v9("p_bbbbbb", "Work"),
      null,
    ],
    "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 9 },
  });
  const t0 = Date.now();
  migrate();
  const ps = get("tt:profiles"), a = ps[0], q = a.preferences.quarters;
  chk(get("tt:meta").version === 10 && a.version === 10 && ps[1].version === 10 && ps[2] === null, "a browser at 9 is migrated to 10, stepping over a null entry");
  chk(!("layout" in q) && same(q.places, {}), "the arrangement is gone and every place is cleared, the Art place and the flag too", JSON.stringify(q));
  chk(q.kind === "treehouse" && same(q.style, { 2: "style-a" }) && q.firstPet === "dog" && same(q.pets, { dog: { coat: "gold" } }), "the kind, the styles, the pets and the first pet stay");
  chk(same(a.depot, { bought }) && a.preferences.showVirtualKeyboard === true, "everything owned and every other preference stay");
  const ts = a.preferencesAt;
  chk(QUARTERS_PLACE_IDS.every((id) => ts["quarters.places." + id] === ts["quarters.places"] && Date.parse(ts["quarters.places"]) >= t0 - 1000) && !("quarters.layout" in ts), "each of the sixteen places is stamped with the time of the step, and the layout's stamp is gone", JSON.stringify(ts));
  chk(ts.quarters === "2026-12-01T00:00:00.000Z" && ts["quarters.kind"] === "2026-11-20T00:00:00.000Z", "the map's own time and the kind's time are not moved, so a later choice elsewhere is not outdone");
  chk(!("layout" in a.sync.base.preferences.quarters) && same(a.sync.base.preferences.quarters.places, {}), "sync's stored copy is cleared the same way");
  chk(!("quarters" in ps[1].preferences) && !("preferencesAt" in ps[1] && "quarters.places" in ps[1].preferencesAt), "a profile with no quarters is not given any");
  const after = store.getItem("tt:profiles");
  migrate();
  chk(store.getItem("tt:profiles") === after, "a second load writes nothing");

  // A refused write leaves the marker at 9 for the next load.
  reset({ "tt:profiles": [v9("p_aaaaaa", "Default", { preferences: { quarters } })], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 9 } });
  const untouched = store.getItem("tt:profiles");
  store.refuse = () => true;
  let threw = false;
  try { migrate(); } catch { threw = true; }
  chk(threw && get("tt:meta").version === 9 && store.getItem("tt:profiles") === untouched, "a refused write leaves the profiles and the marker at 9");
  store.refuse = null;
  migrate();
  chk(get("tt:meta").version === 10 && same(get("tt:profiles")[0].preferences.quarters.places, {}), "and the next load takes schema 10");

  // A backup from before: the arrangement is dropped, the places are the file's own.
  const up = profiles.upgradeProfile(v9("p_cccccc", "Old backup", { preferences: { quarters: { places: { desk: "desk-mug" }, layout } } }));
  chk(up.version === 10 && !("layout" in up.preferences.quarters) && same(up.preferences.quarters.places, { desk: "desk-mug" }), "a backup from schema 9 is read without its arrangement, and keeps its places");
  chk(same(DROPPED_PARTS, ["quarters.layout"]), "the layout is the one dropped part");

  // The stamp after the step: a thing placed now is stamped later, and stays.
  reset({ "tt:profiles": [v9("p_aaaaaa", "Default", { preferences: { quarters } })], "tt:active-profile": "p_aaaaaa", "tt:meta": { version: 9 } });
  migrate();
  const stepAt = get("tt:profiles")[0].preferencesAt["quarters.places.desk"];
  await new Promise((r) => setTimeout(r, 5));
  profiles.updateActive((p) => { p.preferences = { ...p.preferences, quarters: { ...p.preferences.quarters, places: { desk: "desk-mug" } } }; return p; });
  const now = get("tt:profiles")[0];
  chk(same(now.preferences.quarters.places, { desk: "desk-mug" }) && now.preferencesAt["quarters.places.desk"] > stepAt, "a place set after the step is stamped later than the step");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
