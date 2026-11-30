#!/usr/bin/env node
/* Data integrity (release 245): the places where a person's own data
   could be lost, or a total come out wrong, without any word of it.

   No browser: a localStorage stand-in, and the real storage.js,
   profiles.js, session-recorder.js, sync/merge.js and the text importer.
   Each section is a finding of the audit of November 30, 2026, held so
   it cannot come back; on the tree before release 245 every section
   fails.

   A. A run is saved to the profile it was begun in, even when another
      tab switches profiles before it ends, and the profile it did not
      begin in keeps its own key model. The run's mark keeps naming it.
   B. Two tabs typing into one profile: each run writes back only the
      keys its page typed, so neither erases the other's key timing.
   C. Profiles that do not read (a damaged or cut-off value) are copied
      whole before anything is written over them; while the browser
      refuses that copy, nothing is written at all.
   D. An older page never lowers the schema marker a newer one wrote.
   E. A zipped file that unpacks to more than the limit is refused with
      a sentence that says so, before it is unpacked.
   F. Your collections and saved outfits are settled item by item: two
      devices that each add one keep both, and one taken out stays out.
   G. A backup restored on a device and typed in before it signs in
      keeps that device's runs in its totals.
   H. A device whose clock runs a day fast cannot wipe out what the
      others do that day, and the times this browser stamps follow the
      account service's clock.

   Usage: node scripts/check-data-integrity.mjs
          npm run data-integrity */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const maybe = (p) => mod(p).catch(() => null);

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---- a localStorage that can be made to refuse ---- */
const store = {
  _d: new Map(),
  refuse: null,
  getItem(k) { return this._d.has(k) ? this._d.get(k) : null; },
  setItem(k, v) {
    if (this.refuse && this.refuse(k, String(v))) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    this._d.set(k, String(v));
  },
  removeItem(k) { this._d.delete(k); },
  key(i) { return [...this._d.keys()][i] ?? null; },
  get length() { return this._d.size; },
  clear() { this._d.clear(); },
};
globalThis.localStorage = store;
function reset(seed = {}) {
  store._d.clear(); store.refuse = null;
  for (const [k, v] of Object.entries(seed)) store._d.set(k, typeof v === "string" ? v : JSON.stringify(v));
}

const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { AdaptiveModel } = await mod("src/assets/js/engine/adaptive.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const merge = await mod("src/assets/js/sync/merge.js");
const seen = await maybe("src/assets/js/engine/model-seen.js");
const clock = await maybe("src/assets/js/util/clock.js");
const parsers = await mod("src/assets/js/engine/import-parsers.js");
const { KEY_PROFILES, KEY_META, KEY_ACTIVE, SCHEMA_VERSION, migrate } = storage;
const KEY_DAMAGED = storage.KEY_DAMAGED || "tt:profiles-damaged";

const result = (over = {}) => ({ mode: "time", duration: 30, wpm: 60, raw: 62, accuracy: 97, consistency: 80, chars: 50, correctChars: 48, errors: 2, ms: 30000, target: "the quick", ...over });
const byId = (id) => profiles.getProfiles().find((p) => p.id === id);
function twoProfiles() {
  reset();
  migrate();
  const a = profiles.getActive();
  profiles.saveProfiles([a]);
  const b = profiles.addProfile("Evenings");
  profiles.setActiveId(a.id);
  return { a: a.id, b: b.id };
}

/* ------------------------------------------------------------------ */
console.log("\n## A. A run is saved to the profile it was begun in");
{
  const { a, b } = twoProfiles();
  profiles.updateActive((p) => { p.perKey = { z: { n: 7, errors: 0, sumMs: 700 } }; return p; });
  const model = new AdaptiveModel(byId(a), { layout: "qwerty" });
  if (seen) seen.noteModelLoaded(model);
  profiles.markRunning(true);                      // the first key, in profile A
  const runIn = profiles.getActiveId();
  profiles.setActiveId(b);                         // another tab switches to B
  profiles.markRunning(true);                      // the run goes on
  chk(profiles.runningProfileId() === a, "the mark of a run in progress keeps naming the profile it began in", profiles.runningProfileId());
  for (let i = 0; i < 4; i++) model.record(null, "q", true, 150, null);
  profiles.markRunning(false);
  recordSession(result(), model.serializeForSave(), null, { profileId: runIn, modelOwner: a });
  chk(byId(a).sessions.length === 1, "the run is in the profile it was begun in", byId(a).sessions.length);
  chk(byId(b).sessions.length === 0 && (byId(b).lifetime.sessions || 0) === 0, "and not in the profile switched to meanwhile", byId(b).sessions.length);
  chk(!(byId(b).perKey || {}).q && !(byId(b).perKey || {}).z, "the other profile's key model is left alone", JSON.stringify(byId(b).perKey));

  /* The page was opened in A; the person switched to B and typed a run
     there without reloading: the run is B's, A's model is not B's. */
  profiles.setActiveId(b);
  for (let i = 0; i < 2; i++) model.record(null, "w", true, 150, null);
  recordSession(result(), model.serializeForSave(), null, { profileId: b, modelOwner: a });
  chk(byId(b).sessions.length === 1 && !(byId(b).perKey || {}).z && !(byId(b).perKey || {}).w, "a model built from one profile is never written into another", JSON.stringify(byId(b).perKey));
}

/* ------------------------------------------------------------------ */
console.log("\n## B. Two tabs keep each other's key timing");
{
  reset();
  migrate();
  const id = profiles.getActive().id;
  profiles.saveProfiles([profiles.getActive()]);
  const tabA = new AdaptiveModel(byId(id), { layout: "qwerty" });
  const tabB = new AdaptiveModel(byId(id), { layout: "qwerty" });
  if (seen) { seen.noteModelLoaded(tabA); seen.noteModelLoaded(tabB); }
  for (let i = 0; i < 3; i++) tabA.record("e", "f", true, 100, null);
  for (let i = 0; i < 5; i++) tabB.record("u", "j", true, 120, null);
  recordSession(result(), tabA.serializeForSave());
  recordSession(result(), tabB.serializeForSave());
  let p = byId(id);
  chk(p.perKey.f && p.perKey.f.n === 3, "the first tab's key is still there after the second tab saves", JSON.stringify(p.perKey.f));
  chk(p.perKey.j && p.perKey.j.n === 5, "and the second tab's key is saved", JSON.stringify(p.perKey.j));
  chk(p.perBigram.ef && p.perBigram.uj, "pairs from both tabs are kept", Object.keys(p.perBigram).join(","));
  tabA.record(null, "f", false, 90, null);
  recordSession(result(), tabA.serializeForSave());
  p = byId(id);
  chk(p.perKey.f.n === 4 && p.perKey.j && p.perKey.j.n === 5, "a later run of the first tab adds its key and leaves the other's", JSON.stringify({ f: p.perKey.f, j: p.perKey.j }));
}

/* ------------------------------------------------------------------ */
console.log("\n## C. Profiles that do not read are kept, not written over");
{
  const good = JSON.stringify([{ id: "p_keepme", name: "Mine", sessions: [{ id: "s1", at: "2026-01-01T00:00:00.000Z", wpm: 80 }], lifetime: { sessions: 500 } }]);
  const cut = good.slice(0, good.length - 7);
  reset({ [KEY_PROFILES]: cut, [KEY_META]: { version: SCHEMA_VERSION } });
  const ps = profiles.getProfiles();
  chk(ps.length === 1 && ps[0].id !== "p_keepme", "the page still opens, on a profile to type into", ps.map((p) => p.id).join(","));
  chk(store.getItem(KEY_DAMAGED) === cut, "the value that did not read is copied whole before anything is written", (store.getItem(KEY_DAMAGED) || "").length);
  profiles.updateActive((p) => { p.settings = { ...(p.settings || {}), theme: "dark" }; return p; });
  chk(store.getItem(KEY_DAMAGED) === cut, "and the copy is still there after the first save");
  chk(typeof storage.hasDamagedCopy === "function" && storage.hasDamagedCopy(), "every page can tell there is a copy to offer");

  /* With no room for the copy, nothing is written over the original. */
  reset({ [KEY_PROFILES]: cut, [KEY_META]: { version: SCHEMA_VERSION } });
  store.refuse = (k) => k === KEY_DAMAGED;
  profiles.getProfiles();
  const saved = profiles.updateActive((p) => { p.name = "Changed"; return p; });
  chk(store.getItem(KEY_PROFILES) === cut, "while the copy cannot be made, the damaged value is never written over", (store.getItem(KEY_PROFILES) || "").slice(0, 40));
  chk(saved === null, "and the save says it did not happen");
  store.refuse = null;
  profiles.getProfiles();
  profiles.updateActive((p) => { p.name = "Changed"; return p; });
  chk(store.getItem(KEY_DAMAGED) === cut && store.getItem(KEY_PROFILES) !== cut, "once there is room, the copy is made and then the save goes through");

  /* A healthy value makes no copy. */
  reset();
  migrate();
  profiles.saveProfiles([profiles.getActive()]);
  profiles.getProfiles();
  chk(store.getItem(KEY_DAMAGED) === null, "profiles that read make no copy");
}

/* ------------------------------------------------------------------ */
console.log("\n## D. The schema marker never goes down");
{
  reset({ [KEY_PROFILES]: [{ id: "p_newer", name: "N", version: SCHEMA_VERSION + 3 }], [KEY_META]: { version: SCHEMA_VERSION + 3, migratedAt: "2027-01-01T00:00:00.000Z" } });
  migrate();
  const meta = JSON.parse(store.getItem(KEY_META));
  chk(meta.version === SCHEMA_VERSION + 3, "an older page leaves a newer build's marker as it is", JSON.stringify(meta));
}

/* ------------------------------------------------------------------ */
console.log("\n## E. A file that unpacks to too much is refused before it is unpacked");
{
  const { zipSync, strToU8 } = await import("fflate");
  const big = new Uint8Array(120 * 1024 * 1024);
  const z = zipSync({ "META-INF/container.xml": strToU8("<container/>"), "OEBPS/ch1.xhtml": big }, { level: 9 });
  let msg = "";
  try { await parsers.parseBytes("bomb.epub", z); msg = "(read)"; } catch (e) { msg = e.message; }
  chk(z.length < 1024 * 1024 && /unpacks to more than 100 MB/.test(msg), "a quarter-megabyte EPUB that unpacks to 120 MB is refused, saying why", `${z.length} bytes: ${msg}`);
  const pics = zipSync({ "META-INF/container.xml": strToU8("<container/>"), "OEBPS/cover.jpg": big }, { level: 9 });
  let msg2 = "";
  try { await parsers.parseBytes("pictures.epub", pics); } catch (e) { msg2 = e.message; }
  chk(!/unpacks to more than/.test(msg2), "pictures are never unpacked, so they do not count", msg2.slice(0, 80));
}

/* ------------------------------------------------------------------ */
console.log("\n## F. Collections and saved outfits are settled item by item");
{
  reset();
  migrate();
  const base = clone(profiles.getActive());
  base.collections = [{ id: "c_old", name: "Stoics", createdAt: "2026-01-01T00:00:00.000Z", items: [] }];
  base.collectionsAt = "2026-01-01T00:00:00.000Z";
  base.preferences = { ...(base.preferences || {}), kits: [{ name: "Field", worn: [] }] };
  base.preferencesAt = { kits: "2026-01-01T00:00:00.000Z" };
  /* One device's change, made through updateActive as every page makes it. */
  const onDevice = (fn) => {
    reset({ [KEY_PROFILES]: [clone(base)], [KEY_ACTIVE]: base.id, [KEY_META]: { version: SCHEMA_VERSION } });
    profiles.updateActive((p) => { fn(p); return p; });
    return clone(profiles.getActive());
  };
  const A = onDevice((p) => { p.collections = [{ id: "c_laptop", name: "Laptop", createdAt: "2026-11-30T09:00:00.000Z", items: [] }, ...p.collections]; p.preferences.kits = [...p.preferences.kits, { name: "Night", worn: [] }]; });
  const B = onDevice((p) => { p.collections = [{ id: "c_phone", name: "Phone", createdAt: "2026-11-30T09:05:00.000Z", items: [] }, ...p.collections]; p.preferences.kits = [...p.preferences.kits, { name: "Desert", worn: [] }]; });
  const now = Date.now() + 60000;
  const a2 = merge.mergeRemote(A, [merge.toBlob(B, "devB")], { deviceId: "devA", now });
  const b2 = merge.mergeRemote(B, [merge.toBlob(A, "devA")], { deviceId: "devB", now });
  const ids = (p) => (p.collections || []).map((c) => c.id).sort().join(",");
  const kits = (p) => ((p.preferences || {}).kits || []).map((k) => k.name).sort().join(",");
  chk(ids(a2) === "c_laptop,c_old,c_phone" && ids(b2) === ids(a2), "a collection made on each device is kept on both", `${ids(a2)} | ${ids(b2)}`);
  chk(kits(a2) === "Desert,Field,Night" && kits(b2) === kits(a2), "a saved outfit made on each device is kept on both", `${kits(a2)} | ${kits(b2)}`);
  chk(JSON.stringify(merge.comparable(a2).collections) === JSON.stringify(merge.comparable(b2).collections), "and both devices hold them in the same order");

  /* The laptop deletes the phone's collection; the phone, unchanged, hears of it. */
  base.collections = a2.collections; base.collectionsAt = a2.collectionsAt; base.listStamps = a2.listStamps;
  base.preferences = a2.preferences; base.preferencesAt = a2.preferencesAt;
  const A3 = onDevice((p) => { p.collections = p.collections.filter((c) => c.id !== "c_phone"); });
  const b3 = merge.mergeRemote(b2, [merge.toBlob(A3, "devA")], { deviceId: "devB", now: now + 60000 });
  chk(ids(b3) === "c_laptop,c_old", "a collection deleted on one device stays deleted on the other", ids(b3));
  const a4 = merge.mergeRemote(A3, [merge.toBlob(b3, "devB")], { deviceId: "devA", now: now + 60000 });
  chk(ids(a4) === "c_laptop,c_old", "and the other device's copy does not bring it back", ids(a4));
}

/* ------------------------------------------------------------------ */
console.log("\n## G. A restored backup keeps this device's runs when it signs in");
{
  const mk = () => ({ id: "p1", name: "x", settings: {}, preferences: {}, daily: {}, hourly: {}, lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0 }, sessions: [], sync: { mode: "account", base: {} } });
  let seq = 0;
  const run = (p, day) => {
    const at = `${day}T10:00:${String(seq % 60).padStart(2, "0")}.000Z`;
    const id = `s${seq++}`;
    p.sessions.unshift({ id, at, mode: "time", chars: 100, correctChars: 98, ms: 30000 });
    const d = p.daily[day] || (p.daily[day] = { sessions: 0, timeMs: 0, chars: 0 }); d.sessions++; d.timeMs += 30000; d.chars += 100;
    p.lifetime.sessions++; p.lifetime.chars += 100; p.lifetime.correctChars += 98; p.lifetime.totalMs += 30000;
  };
  const A = mk();
  for (let i = 0; i < 20; i++) run(A, "2026-11-20");
  const backup = clone(A); delete backup.sync;           // exported on A
  for (let i = 0; i < 10; i++) run(A, "2026-11-28");      // A keeps typing
  let C = clone(backup);                                   // restored on C, signed out
  for (let i = 0; i < 5; i++) run(C, "2026-11-28");       // five runs on C, the same day
  C = merge.mergeRemote({ ...C, sync: undefined }, [merge.toBlob(A, "devA")], { deviceId: "devC", joining: true });
  chk(C.sessions.length === 35, "every run is in the list", C.sessions.length);
  chk(C.lifetime.sessions === 35, "the lifetime count is every run, not the larger of the two sides (30)", C.lifetime.sessions);
  chk(C.daily["2026-11-28"] && C.daily["2026-11-28"].sessions === 15, "the day counts its fifteen runs", C.daily["2026-11-28"] && C.daily["2026-11-28"].sessions);
  chk(C.lifetime.chars === 3500, "and its characters", C.lifetime.chars);
  /* Its next upload carries only its own five, so A does not count them twice. */
  const own = merge.ownOf(C);
  chk(own.lifetime.sessions === 5, "after joining, this device's own part is its five runs", own.lifetime.sessions);
  const A2 = merge.mergeRemote(A, [merge.toBlob(C, "devC")], { deviceId: "devA" });
  chk(A2.lifetime.sessions === 35, "and the other device then counts 35 too", A2.lifetime.sessions);
  const again = merge.mergeRemote(C, [merge.toBlob(A, "devA")], { deviceId: "devC" });
  chk(again.lifetime.sessions === 35, "a second fold of the same copies changes nothing", again.lifetime.sessions);
}

/* ------------------------------------------------------------------ */
console.log("\n## H. A fast clock cannot wipe out what other devices do");
{
  const nowReal = Date.parse("2026-11-30T12:00:00.000Z");
  const dayFast = new Date(nowReal + 86400000).toISOString();
  const later = (h) => nowReal + h * 3600000;
  const blank = () => ({ id: "p1", name: "x", settings: {}, preferences: {}, daily: {}, hourly: {}, lifetime: {}, sessions: [], sync: { mode: "account", base: {} } });
  /* The fast device's copy reached the account at real noon. */
  const fast = { ...merge.toBlob({ ...blank(), resets: { missed: dayFast, "fav:q-anthony-failure": dayFast }, settings: { theme: "dark" }, settingsAt: { theme: dayFast } }, "devFast"), serverAt: new Date(nowReal).toISOString() };
  const B = blank();
  B.missedWords = { because: { n: 3, last: later(1), since: later(1) } };
  B.favorites = [{ id: "q-anthony-failure", at: new Date(later(2)).toISOString() }];
  B.settings = { theme: "light" }; B.settingsAt = { theme: new Date(later(2)).toISOString() };
  const b2 = merge.mergeRemote(B, [fast], { deviceId: "devB", now: later(3) });
  chk(b2.missedWords && b2.missedWords.because, "a clear made on a fast clock does not take the words missed after it", JSON.stringify(b2.missedWords));
  chk((b2.favorites || []).some((f) => f.id === "q-anthony-failure"), "a favorite made after an unfavorite on a fast clock stays", JSON.stringify(b2.favorites || []));
  chk(b2.settings.theme === "light", "a setting changed after one made on a fast clock wins", b2.settings.theme);

  /* This browser's own stamps follow the service's clock. */
  if (clock) {
    const t0 = Date.now();
    clock.noteServerDate(new Date(t0 + 3 * 3600000).toUTCString(), t0, t0 + 20);
  }
  reset();
  migrate();
  profiles.saveProfiles([profiles.getActive()]);
  profiles.updateActive((p) => profiles.markReset(p, "missed"));
  const at = Date.parse(profiles.getActive().resets.missed);
  chk(Math.abs(at - (Date.now() + 3 * 3600000)) < 5000, "a reset made on a slow clock is stamped with the service's time", new Date(at).toISOString());
  if (clock) clock.noteServerDate(new Date().toUTCString(), Date.now(), Date.now());
  profiles.updateActive((p) => profiles.markReset(p, "missed"));
  chk(Math.abs(Date.parse(profiles.getActive().resets.missed) - Date.now()) < 5000, "and a clock within a minute of it is taken as right");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
