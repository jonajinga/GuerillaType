#!/usr/bin/env node
/* One null in tt:profiles took the practice page down.

   getActive() read the saved array and did `ps.find((p) => p.id === id)`.
   On a null element that is a TypeError, thrown during practice-boot's
   first read of the active profile, so the boot never reached the typing
   surface: the user opened /practice/ and saw no text at all, with
   nothing on the page to say why. Reported 2026-09-25 (STATE.md) and
   left open. Section F below reproduces it from a copy of the old two
   functions, so the claim is checked and not just asserted.

   The fix sanitises inside getProfiles(), which is the one door every
   reader in profiles.js uses. That matters more than the one crash:
   updateActive(), renameProfile() and deleteProfile() all compare `p.id`
   the same way and would each have been the next report. Section C walks
   every exported reader with a poisoned array; section G is a census of
   the files that read the raw storage key, so a new raw reader added
   later fails here instead of in a user's browser.

   Traps this suite is built to catch:
     - "returns something" — a guard that silently hands back a FRESH
       default profile also stops the crash, and loses the user's whole
       history. Every scenario checks the id and a piece of the payload.
     - a sanitiser that writes on every single read (quota churn, and it
       stamps over another tab). Section D counts setItem calls.
     - a sanitiser that rewrites a HEALTHY array. Section B compares the
       stored JSON byte-for-byte before and after.

   No browser and no build: localStorage is shimmed on globalThis before
   the module is imported, which is all storage.js touches.

   Usage: node scripts/check-profile-null.mjs   (no server needed) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { pageSource } from "./lib/page-source.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`);
  ok ? pass++ : fail++;
};
const eq = (got, want, label) =>
  chk(got === want, label, got === want ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* A localStorage that behaves like the real one in the ways this code
   depends on: string in, string out, JSON done by the caller. `writes`
   counts setItem so section D can prove the repair happens once. */
const store = new Map();
let writes = 0;
globalThis.localStorage = {
  get length() { return store.size; },
  key(i) { return Array.from(store.keys())[i] ?? null; },
  getItem(k) { return store.has(String(k)) ? store.get(String(k)) : null; },
  setItem(k, v) { writes++; store.set(String(k), String(v)); },
  removeItem(k) { store.delete(String(k)); },
  clear() { store.clear(); },
};

const P = await import("../src/assets/js/profiles.js");
const { KEY_PROFILES, KEY_ACTIVE } = await import("../src/assets/js/storage.js");

/* A profile with enough real payload that handing back a fresh default
   instead of this one is detectable. */
function valid(id = "p_keep", name = "Keeper") {
  const p = P.newProfile(name);
  p.id = id;
  p.lifetime.sessions = 17;
  p.lifetime.bestTestWpm = 63;
  p.preferences.physicalKeyboard = true;
  return p;
}
function seed(raw, activeId) {
  store.clear();
  writes = 0;
  if (raw !== undefined) localStorage.setItem(KEY_PROFILES, typeof raw === "string" ? raw : JSON.stringify(raw));
  if (activeId !== undefined) localStorage.setItem(KEY_ACTIVE, JSON.stringify(activeId));
  writes = 0;
}
const stored = () => localStorage.getItem(KEY_PROFILES);
const call = (fn) => { try { return { ok: true, v: fn() }; } catch (e) { return { ok: false, e }; } };
/* Read-back helpers that cannot themselves throw. On a tree where the
   fix is absent the saved array still holds the junk, and a plain
   `JSON.parse(stored())[0].name` would take this suite down with the
   same TypeError it is testing for -- an aborted run with partial counts
   looks nothing like a reported failure. */
const savedList = () => {
  try { const a = JSON.parse(stored() || "null"); return Array.isArray(a) ? a : []; }
  catch { return []; }
};
const savedIds = () => savedList().map((p) => (p && typeof p === "object" ? p.id : JSON.stringify(p)));
const field = (i, k) => {
  const e = savedList()[i];
  return e && typeof e === "object" ? e[k] : undefined;
};

console.log("\n## A. A null element no longer takes the page down");
{
  seed([null, valid()], "p_keep");
  const r = call(() => P.getActive());
  chk(r.ok, "getActive() does not throw on [null, valid]", r.ok ? "" : String(r.e));
  eq(r.ok && r.v && r.v.id, "p_keep", "getActive() returns the real profile, not a fresh default");
  eq(r.ok && r.v && r.v.lifetime.sessions, 17, "the returned profile still carries its history");
  eq(r.ok && r.v && r.v.lifetime.bestTestWpm, 63, "and its best wpm");
}
{
  seed([valid(), null], "p_keep");
  const r = call(() => P.getActive());
  chk(r.ok, "getActive() does not throw on [valid, null]", r.ok ? "" : String(r.e));
  eq(r.ok && r.v && r.v.id, "p_keep", "order does not matter");
}
{
  /* The active id points at the junk — the exact shape where a guard on
     `find` alone still falls through to ps[0]. */
  seed([null, valid()], "p_gone");
  const r = call(() => P.getActive());
  chk(r.ok, "getActive() does not throw when the active id matches nothing", r.ok ? "" : String(r.e));
  eq(r.ok && r.v && r.v.id, "p_keep", "it falls back to the surviving profile");
}
{
  seed([null, valid()], "p_keep");
  const r = call(() => P.physicalKeyboardOn());
  chk(r.ok, "physicalKeyboardOn() does not throw", r.ok ? "" : String(r.e));
  eq(r.ok && r.v, true, "it reads the surviving profile's preference");
}

console.log("\n## B. A healthy array is not touched at all");
{
  const a = valid("p_one", "One"), b = valid("p_two", "Two");
  b.lifetime.sessions = 4;
  const raw = JSON.stringify([a, b]);
  seed(raw, "p_two");
  const list = call(() => P.getProfiles()).v || [];
  eq(stored(), raw, "the stored JSON is byte-for-byte unchanged");
  eq(writes, 0, "nothing was written");
  eq(list.length, 2, "both profiles come back");
  eq(list[0] && list[0].id, "p_one", "in order, first");
  eq(list[1] && list[1].id, "p_two", "in order, second");
  eq(call(() => P.getActive().id).v, "p_two", "getActive() honours the active id");
  eq(call(() => P.getActive().lifetime.sessions).v, 4, "and returns that profile's data");
}
{
  /* Nothing in a valid profile is normalised away: fields this module
     never looks at must survive the pass-through. */
  const a = valid("p_one", "One");
  a.sessions = [{ wpm: 51, at: "2026-01-01T00:00:00.000Z" }];
  a.weirdFutureField = { deep: [1, 2, 3] };
  seed([a], "p_one");
  const got = call(() => P.getActive()).v;
  eq(JSON.stringify(got && got.weirdFutureField), JSON.stringify({ deep: [1, 2, 3] }), "unknown fields survive");
  eq(got && got.sessions.length, 1, "session history survives");
  eq(writes, 0, "and still nothing was written");
}

console.log("\n## C. Every reader in the module, not just getActive()");
{
  seed([null, valid()], "p_keep");
  const r = call(() => P.updateActive((p) => { p.name = "Renamed by update"; return p; }));
  chk(r.ok, "updateActive() does not throw", r.ok ? "" : String(r.e));
  eq(r.ok && r.v && r.v.name, "Renamed by update", "it mutated the real profile");
  eq(savedList().length, 1, "the junk is gone from storage");
  eq(field(0, "name"), "Renamed by update", "the write kept the mutation");
}
{
  seed([null, valid()], "p_keep");
  const r = call(() => P.renameProfile("p_keep", "Renamed"));
  chk(r.ok, "renameProfile() does not throw", r.ok ? "" : String(r.e));
  eq(field(0, "name"), "Renamed", "the rename landed");
}
{
  seed([null, valid("p_a", "A"), valid("p_b", "B")], "p_a");
  const r = call(() => P.deleteProfile("p_a"));
  chk(r.ok, "deleteProfile() does not throw", r.ok ? "" : String(r.e));
  eq(savedList().length, 1, "one profile left");
  eq(field(0, "id"), "p_b", "the right one");
  eq(JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null"), "p_b", "and the active id moved to it");
}
{
  seed([null, valid()], "p_keep");
  const r = call(() => P.addProfile("Second"));
  chk(r.ok, "addProfile() does not throw", r.ok ? "" : String(r.e));
  eq(savedList().length, 2, "the new profile sits beside the surviving one, with no junk");
  eq(field(0, "id"), "p_keep", "the survivor is still first");
}
{
  seed([valid()], "p_keep");
  const file = { text: async () => JSON.stringify({ version: 1, profiles: [null, valid("p_imported", "Imported"), "nope"] }) };
  const r = await P.importJson(file).then(() => ({ ok: true }), (e) => ({ ok: false, e }));
  chk(r.ok, "importJson() does not throw on a file with a null in it", r.ok ? "" : String(r.e));
  eq(JSON.stringify(savedIds()), JSON.stringify(["p_keep", "p_imported"]),
    "the good entries merged, the junk was skipped");
}
{
  seed([null, valid()], undefined);
  const r = call(() => P.getActiveId());
  chk(r.ok, "getActiveId() does not throw with no active id saved", r.ok ? "" : String(r.e));
  eq(r.ok && r.v, "p_keep", "it adopts the surviving profile");
}

console.log("\n## D. The repair is written back exactly once");
{
  seed([null, valid()], "p_keep");
  P.getProfiles();
  eq(writes, 1, "one write on the load that found damage");
  eq(savedList().length, 1, "storage now holds only the real profile");
  eq(field(0, "id"), "p_keep", "which is the user's profile, not a new one");
  writes = 0;
  call(() => P.getProfiles());
  call(() => P.getProfiles());
  call(() => P.getActive());
  eq(writes, 0, "later reads write nothing — the array is clean now");
}

console.log("\n## E. Everything that is not a profile is dropped, and sane input is left alone");
const JUNK = [
  [null, "null"],
  [undefined, "undefined (null once JSON has been through it)"],
  [0, "the number 0"],
  [42, "a number"],
  ["", "an empty string"],
  ["p_fake", "a bare string"],
  [true, "a boolean"],
  [[], "an array"],
  [["p_x"], "an array of ids"],
  [{}, "an object with no id"],
  [{ id: 7 }, "an object with a numeric id"],
  [{ id: "" }, "an object with an empty id"],
  [{ id: null }, "an object with a null id"],
  [{ name: "No id" }, "an object with a name but no id"],
];
for (const [junk, label] of JUNK) {
  seed([junk, valid()], "p_keep");
  const r = call(() => P.getActive());
  chk(r.ok && r.v && r.v.id === "p_keep", `dropped: ${label}`,
    r.ok ? (r.v && r.v.id) : String(r.e));
}
{
  /* Nothing valid left at all: a fresh Default is the only honest
     answer. It is held in memory, like a first visitor's, until the
     first save, which replaces whatever was there and makes it active
     (a visit stores nothing until the first save: profiles.js). */
  for (const [raw, label] of [
    [[null], "[null]"],
    [[], "[] (empty array)"],
    [[null, null, "x", 3], "an array of pure junk"],
    ["not json at all", "a raw string that is not JSON"],
    ['"a string"', "JSON that is a string"],
    ["{}", "JSON that is an object"],
    ["null", "JSON null"],
    [undefined, "no key at all"],
  ]) {
    seed(raw, undefined);
    const r = call(() => P.getActive());
    const ok = r.ok && r.v && typeof r.v.id === "string" && r.v.name === "Default"
      && r.v.lifetime.sessions === 0;
    chk(ok, `${label} yields one fresh Default profile`, r.ok ? JSON.stringify(r.v && r.v.name) : String(r.e));
    const again = call(() => P.getActive());
    chk(again.ok && again.v && again.v.id === r.v.id, `${label}: the same Default on the next read`);
    const saved = call(() => P.updateActive((p) => { p.preferences.sound = "click"; return p; }));
    chk(saved.ok && saved.v && savedList().length === 1 && field(0, "name") === "Default" && field(0, "id") === r.v.id,
      `${label} is replaced in storage by that profile at the first save`,
      `stored ${JSON.stringify(stored())}`.slice(0, 80));
    eq(JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null"), field(0, "id"),
      `${label} leaves a usable active id`);
  }
}

console.log("\n## F. The bug was real — the old pair throws on the same input");
{
  /* Verbatim copies of profiles.js before the fix (getProfiles' early
     return, and getActive). If this ever stops throwing, the premise of
     this whole suite is wrong and someone should know. */
  const oldGetProfiles = () => {
    const raw = localStorage.getItem(KEY_PROFILES);
    const p = raw ? JSON.parse(raw) : null;
    if (!p || !Array.isArray(p) || !p.length) return [P.newProfile("Default")];
    return p;
  };
  const oldGetActive = () => {
    const ps = oldGetProfiles();
    const id = JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null");
    return ps.find((p) => p.id === id) || ps[0];
  };
  seed([null, valid()], "p_keep");
  const r = call(oldGetActive);
  chk(!r.ok && r.e instanceof TypeError, "old getActive() threw a TypeError on [null, valid]",
    r.ok ? "it returned instead" : String(r.e.message));
  const r2 = call(() => { const ps = oldGetProfiles(); return ps.map((p) => p.id); });
  chk(!r2.ok, "old code could not even list the ids");
  seed([valid()], "p_keep");
  const r3 = call(oldGetActive);
  chk(r3.ok && r3.v.id === "p_keep", "old getActive() was fine on a healthy array — the null was the whole bug");
}

console.log("\n## G. Census: who reads the raw storage key");
{
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
  /* Kept deliberately small and exact. Anything new in this list is a
     reader that getProfiles() cannot protect, and has to guard itself. */
  const EXPECTED = [
    /* Since 8 November: search's early key keeper reads the one-key
       shortcuts switch before main.js runs, so "/" is not kept when it
       is off. */
    "src/_includes/layouts/base.njk",
    /* Since release 309: a book's page writes the way back to it for
       the test (tt:book-first) only when saved data exists; it asks
       whether the key is there and never reads the profile. */
    /* Since release 956: whether a run was ever finished, looked for in
       the kept text itself, which is never parsed. */
    "src/_includes/partials/announcement.njk",
    "src/_includes/partials/book-reader.njk",
    "src/_includes/partials/practice/typing-shell.njk",
    /* Since 8 November: the background sound follows a change made in
       another tab. It only compares a storage event's key with the
       name, and reads the profile through getActive(). */
    "src/assets/js/bg-sound-ui.js",
    /* Since the child's place (December 23, 2026): the profiles of the
       place set aside, read by listOf(), inside a try, which leaves out an
       entry that is empty or not an object. */
    "src/assets/js/child-room.js",
    /* Since release 942: the first words of a lesson, drawn before the
       profiles are loaded; read inside a try, and an entry that is empty
       is skipped. */
    "src/assets/js/engine/lesson-text.js",
    /* Since 31 October: the stored profile, read for the Sound switch
       (and, until December 20, 2026, the line beside Stats on You). */
    "src/assets/js/nav.js",
    /* Since release 309: rememberBookName() writes tt:book-first only
       when saved data exists; it asks whether the key is there and never
       reads the profile. */
    "src/assets/js/pages/practice-boot.js",
    /* Since release 200: your picture's menu says whether sound is on
       beside Sound, read without loading profiles.js, inside a try; it
       skips a null element and null-checks the one it settles on. */
    "src/assets/js/picture-menu.js",
    "src/assets/js/profiles.js",
    /* Since release 886b: an adult's stored profiles that were put aside
       and never put back; `used` leaves out an entry that is empty or not
       an object, and importJson does the joining. */
    "src/assets/js/room-recover.js",
    /* Since release 94: the share card's picture, read without loading
       profiles.js; it skips a null element and null-checks the one it
       settles on. */
    "src/assets/js/share/share-handle.js",
    /* Since release 41b: You's picture redraws on a storage event; it
       only compares the event's key with the name. */
    "src/assets/js/social/you-button.js",
    "src/assets/js/storage.js",
    /* Since the picture of the day: it asks only whether the list is
       stored at all, and reads nothing in it. */
    "src/assets/js/util/paint-mirror.js",
    /* Since release 156: Learn's pre-paint reader marks each stage and
       names the next lesson. It skips a null element and null-checks
       the profile it settles on, inside a try. */
    "src/lessons.njk",
    /* Since release 146: the Library's pre-paint reader opens Continue
       reading. It skips a null element and null-checks the profile. */
    "src/library.njk",
    /* Since 31 October: a pre-paint line for somebody with no runs. */
    "src/stats.njk",
    /* Since December 25, 2026: the welcome asks whether a touch device has a
       keyboard of its own. It skips an entry that is empty, falls back to
       the first, and checks its preferences, inside a try. */
    "src/welcome.njk",
    /* Since release 225: the word lists' pre-paint reader opens the
       group of the list in use. It skips a null element and null-checks
       the profile it settles on, inside a try. */
    "src/wordlists.njk",
    /* Since release 435: Pinned's pre-paint line counts the pins, to
       keep their room. It skips a profile that is not an object and
       null-checks each pin and preset, inside a try. */
    "src/you-pinned.njk",
  ];
  const files = execList(ROOT);
  eq(JSON.stringify(files), JSON.stringify(EXPECTED),
    "exactly these files mention tt:profiles / KEY_PROFILES");

  const njk = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(njk.includes("if (ps[i] && ps[i].id === id)"),
    "typing-shell.njk's pre-paint reader skips a null element itself");
  chk(njk.includes("if (active && active.preferences"),
    "and null-checks the profile it settles on");
  const base = readFileSync(join(ROOT, "src/_includes/layouts/base.njk"), "utf8");
  chk(base.includes("if (ps[i] && ps[i].id === id) p = ps[i];"), "base.njk's early search reader skips a null element itself");
  chk(base.includes("return !!(p && p.preferences && p.preferences.singleKeyShortcutsOff);"), "and null-checks the profile it settles on");
  const stats = readFileSync(join(ROOT, "src/stats.njk"), "utf8");
  chk(stats.includes("if(ps[i]&&ps[i].id===id)"), "stats.njk's pre-paint reader skips a null element itself");
  chk(stats.includes("if(!(p&&p.lifetime&&p.lifetime.sessions>0))"), "and null-checks the profile it settles on");
  for (const f of ["src/lessons.njk", "src/library.njk"]) {
    const src = readFileSync(join(ROOT, f), "utf8");
    chk(src.includes("if(ps[i]&&ps[i].id===id)p=ps[i];p=p||ps[0]"), `${f}'s pre-paint reader skips a null element itself`);
    chk(/var b=\(p&&p\.lessonBests\)\|\|\{\}|var bp=p&&p\.bookProgress;/.test(src), "and null-checks the profile it settles on");
  }
  const lists = readFileSync(join(ROOT, "src/wordlists.njk"), "utf8");
  chk(lists.includes("if(ps[i]&&ps[i].id===id)p=ps[i];p=p||ps[0]"), "wordlists.njk's pre-paint reader skips a null element itself");
  chk(lists.includes("var l=p&&p.settings&&p.settings.language;"), "and null-checks the profile it settles on");
  const nav = readFileSync(join(ROOT, "src/assets/js/nav.js"), "utf8");
  chk(nav.includes("ps.find((x) => x && x.id === id) || ps.find((x) => x && typeof x === \"object\") || null"),
    "nav.js's reader of the stored profile skips a null element itself");
  /* Since the line beside Stats went (December 20, 2026), the Sound
     switch is what reads it, and it reads only `preferences`. */
  chk(nav.includes("const on = soundIsOn((p && p.preferences) || {});") && !nav.includes("p.lifetime"), "and the Sound switch null-checks the profile it settles on");
  const settings = readFileSync(join(ROOT, "src/assets/js/pages/settings-boot.js"), "utf8");
  chk(!/localStorage\.getItem\(\s*KEY_PROFILES/.test(settings) && !settings.includes('getItem("tt:profiles")'),
    "settings-boot.js never reads the raw key; it wipes through clearAllAppData() and reads profiles through getProfiles()");
  const storage = readFileSync(join(ROOT, "src/assets/js/storage.js"), "utf8");
  const guards = (storage.match(/if \(!p \|\| typeof p !== "object"\) continue;/g) || []).length;
  eq(guards, 9, "all nine storage.js migrations skip non-object entries (schema 10 added the ninth)");
}

function execList(root) {
  const out = execFileSync("grep", [
    "-rl", "--include=*.js", "--include=*.njk", "--include=*.mjs",
    "-e", "tt:profiles", "-e", "KEY_PROFILES", "src", "lib", "functions",
  ], { cwd: root, encoding: "utf8" });
  return out.split("\n").filter(Boolean).sort();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
