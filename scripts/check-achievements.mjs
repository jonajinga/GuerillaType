#!/usr/bin/env node
/* Achievements, phase 1 (plans/achievements.md): stop the damage.

   The survey of 2026-10-15 found earned achievements being taken away,
   runs with no typing in them earning dozens, and challenge and lesson
   achievements arriving a run late. Each section holds one fix.

     A. Nothing earned is ever taken away. evaluate() used to return only
        what passed at that moment, and the recorder stored it: a broken
        streak, a cleared list, or a run falling out of the history
        removed badges, and sync brought them back on the next pass.
     B. Streak badges follow the LONGEST streak, worked out from the days
        with runs in them, so a missed day costs the streak and no badge.
     C. Every unlock is dated, once, and sync keeps the earlier date.
     D. A suspect run (over 250 wpm) counts toward nothing: no
        achievement, no XP, no day of activity and so no streak.
     E. A lesson's best is written after recordSession; recheckAchievements
        judges again, so "Clear lesson 1" arrives on the run that cleared it.
     G. One definition per id (phase 2, item 1; 1 November 2026): the
        catalog listed 42 ids twice or three times, and three ids were
        second names for another. Each id is defined once, no two
        tiles share a name in the time-of-day family, and a profile
        holding an old second name gains the id kept, dated as the old
        one was, and keeps the old id.
     H. A run that is not a test (the owner's decisions of 1 November
        2026, engine/test-rules.js): a 300-second test ended after six
        seconds is saved and sets no best, so it earns neither
        Five-minute PR nor a speed badge, and a run is as long as it
        took, so not Five-minute mile either; a paused run earns no
        speed badge; the same test typed to its end earns all of them.
     F. In a browser (needs BASE_URL and a built _site): a run ended with
        Escape before 20 keystrokes and 5 seconds is shown and not saved,
        while one past both is saved. Skipped, and said so, without a server.

   Usage: node scripts/check-achievements.mjs   (npm run achievements)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-achievements.mjs */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 220) : ""}`);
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

const { evaluate, ACHIEVEMENTS, ALIASES } = await mod("src/assets/js/engine/achievements.js");
const profiles = await mod("src/assets/js/profiles.js");
const storage = await mod("src/assets/js/storage.js");
const { recordSession, recheckAchievements } = await mod("src/assets/js/engine/session-recorder.js");
const merge = await mod("src/assets/js/sync/merge.js");

const day = (offset) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); };
const run = (over = {}) => ({ mode: "time", duration: 30, wpm: 60, raw: 62, accuracy: 97, consistency: 80, chars: 150, correctChars: 146, errors: 4, ms: 30000, target: "the quick brown fox", ...over });
const fresh = () => { store.clear(); storage.migrate(); profiles.getActive(); };

console.log("\nA. nothing earned is ever taken away");
{
  const p = { lifetime: { sessions: 1, streakDays: 1 }, achievements: ["streak-7", "first-session", "made-up-old-id"], sessions: [], daily: {} };
  const r = evaluate(p, null);
  chk(r.unlocked.includes("streak-7"), "a streak badge stays when the streak no longer holds", r.unlocked.join(","));
  chk(r.unlocked.includes("made-up-old-id"), "an id the catalog no longer has is kept too");
  chk(!r.added.includes("streak-7") && !r.earned.includes("streak-7"), "and it is not announced again");
  fresh();
  recordSession(run(), null);
  profiles.updateActive((q) => { q.sessions = []; return q; });   // the history gone, as under the cap
  recordSession(run(), null);
  chk(profiles.getActive().achievements.includes("first-session"), "a run falling out of the history takes nothing with it");
}

console.log("\nB. streak badges follow the longest streak");
{
  const daily = {};
  for (let i = -20; i <= -14; i++) daily[day(i)] = { sessions: 1, timeMs: 1000, chars: 10 };
  const p = { lifetime: { sessions: 7, streakDays: 1, lastDay: day(0) }, daily: { ...daily, [day(0)]: { sessions: 1 } }, achievements: [], sessions: [] };
  const r = evaluate(p, null);
  chk(r.unlocked.includes("streak-7"), "seven days in a row last month earn the seven-day badge today", r.unlocked.filter((x) => x.startsWith("streak")).join(","));
  chk(!r.unlocked.includes("streak-14"), "and no more than that");
}

console.log("\nC. every unlock is dated, once");
{
  fresh();
  recordSession(run(), null);
  const d1 = (profiles.getActive().achievementDates || {})["first-session"];
  chk(typeof d1 === "string" && !isNaN(Date.parse(d1)), "the first run dates its first achievement", String(d1));
  recordSession(run(), null);
  chk((profiles.getActive().achievementDates || {})["first-session"] === d1, "a later run does not move the date");
  const L = { ...profiles.getActive(), achievements: ["a", "b"], achievementDates: { a: "2026-10-10T00:00:00.000Z", b: "2026-10-12T00:00:00.000Z" } };
  const R = { ...profiles.getActive(), achievements: ["a", "c"], achievementDates: { a: "2026-10-01T00:00:00.000Z", c: "2026-10-05T00:00:00.000Z" } };
  const blob = merge.toBlob(R, "devR", "2026-10-15T00:00:00.000Z");
  chk(blob.achievementDates && blob.achievementDates.a === R.achievementDates.a, "the dates travel with the profile when it syncs", JSON.stringify(blob.achievementDates));
  const P = merge.mergeRemote(L, [blob], { deviceId: "devL" });
  chk(P.achievements.join() === "a,b,c", "the merged profile holds every achievement either side earned", P.achievements.join());
  chk(P.achievementDates.a === "2026-10-01T00:00:00.000Z" && P.achievementDates.b === L.achievementDates.b && P.achievementDates.c === R.achievementDates.c,
    "and each keeps its earliest date", JSON.stringify(P.achievementDates));
}

console.log("\nD. a suspect run counts toward nothing");
{
  fresh();
  const r = recordSession(run({ wpm: 300, suspect: true }), null);
  const p = profiles.getActive();
  chk((p.achievements || []).length === 0, "no achievement", (p.achievements || []).join(","));
  chk(!p.daily || Object.keys(p.daily).length === 0, "no day of activity", JSON.stringify(p.daily));
  chk(!r.meta.xp || r.meta.xp.skipped === "flagged", "no XP: it feeds no level (engine/skill.js)", JSON.stringify(r.meta.xp));
  chk(p.sessions.length === 1 && p.sessions[0].suspect === true, "but it is listed, flagged");
}

console.log("\nE. a lesson's achievement arrives on the run that cleared it");
{
  fresh();
  recordSession(run({ mode: "lesson" }), null);
  chk(!profiles.getActive().achievements.includes("lesson-first"), "recordSession alone cannot see the best written after it");
  profiles.setLessonBest(1, { wpm: 30, acc: 96, at: new Date().toISOString() });
  recheckAchievements(profiles.getActive().sessions[0]);
  const p = profiles.getActive();
  chk(p.achievements.includes("lesson-first"), "recheckAchievements adds it once the best is written");
  chk(typeof (p.achievementDates || {})["lesson-first"] === "string", "and dates it");
}

console.log("\nG. one definition per id");
{
  const ids = ACHIEVEMENTS.map((a) => a.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  chk(twice.length === 0, `each of the ${ids.length} ids is defined once`, [...new Set(twice)].join(", "));
  const names = ACHIEVEMENTS.filter((a) => a.group === "Time of day" || a.group === "Rituals").map((a) => a.name);
  const sameName = names.filter((n, i) => names.indexOf(n) !== i);
  chk(sameName.length === 0, "no two time-of-day tiles share a name (there were three called Early bird)", sameName.join(", "));
  chk(Object.entries(ALIASES).every(([old, kept]) => !ids.includes(old) && ids.includes(kept)), "every old second name points at an id the catalog keeps", JSON.stringify(ALIASES));
  fresh();
  profiles.updateActive((p) => { p.achievements = ["time-day-early-bird"]; p.achievementDates = { "time-day-early-bird": "2026-09-01T06:00:00.000Z" }; return p; });
  recordSession(run({ at: "2026-11-01T15:00:00.000Z" }), null);
  const a = profiles.getActive();
  chk(a.achievements.includes("early-bird") && a.achievements.includes("time-day-early-bird"), "a profile holding the old Early bird id gains the kept one and keeps the old", a.achievements.filter((x) => /early/.test(x)).join());
  chk(a.achievementDates["early-bird"] === "2026-09-01T06:00:00.000Z", "and the kept one takes the old one's date", String(a.achievementDates["early-bird"]));
  const r = evaluate({ achievements: ["time-day-lunch"], sessions: [], lifetime: {}, daily: {} }, { at: new Date().toISOString() });
  chk(r.unlocked.includes("lunch-break") && !r.earned.includes("lunch-break"), "the kept id arrives quietly, without a celebration", JSON.stringify(r.earned));
}

console.log("\nH. a run that is not a test earns no best and no speed badge");
{
  const speedBadges = (ids) => ids.filter((id) => /^(wpm-|sustain-|speed-)/.test(id));
  const bestOf = (p) => JSON.stringify({ t: p.testBests || {}, m: p.modeBests || {}, w: (p.lifetime || {}).bestTestWpm || (p.lifetime || {}).bestWpm || 0 });
  const none = JSON.stringify({ t: {}, m: {}, w: 0 });
  fresh();
  const r = recordSession(run({ duration: 300, ms: 6600, wpm: 150, raw: 152, chars: 90, correctChars: 88, errors: 2, stopped: true }), null);
  let p = profiles.getActive();
  chk(r.meta.noBest === "early" && p.sessions.length === 1 && p.sessions[0].noBest === "early", "a 300-second test ended after 6.6 seconds is saved, marked as ended early", JSON.stringify(p.sessions[0]));
  chk(bestOf(p) === none, "it sets no best, not for 300 seconds and not of any kind", bestOf(p));
  chk(!p.achievements.includes("pr-time-300") && !p.achievements.includes("all-time-prs"), "so it does not earn Five-minute PR", p.achievements.join(","));
  chk(!p.achievements.includes("endurance-5") && !p.achievements.includes("endurance-5min"), "a run is as long as it took: not Five-minute mile", p.achievements.join(","));
  chk(speedBadges(p.achievements).length === 0, "and it earns no speed badge", speedBadges(p.achievements).join(","));
  chk(p.achievements.includes("first-session"), "but it is a run, and counts as one");

  fresh();
  recordSession(run({ duration: 60, ms: 60000, wpm: 130, raw: 131, chars: 2600, correctChars: 2590, errors: 10, paused: true }), null);
  p = profiles.getActive();
  chk(p.sessions[0].noBest === "paused" && bestOf(p) === none && speedBadges(p.achievements).length === 0, "a paused run sets no best and earns no speed badge", speedBadges(p.achievements).join(",") || p.sessions[0].noBest);

  fresh();
  recordSession(run({ duration: 300, ms: 300000, wpm: 65, raw: 66, chars: 1700, correctChars: 1690, errors: 10 }), null);
  p = profiles.getActive();
  chk(!p.sessions[0].noBest && bestOf(p) !== none, "the same test typed to its end sets a best", bestOf(p));
  chk(["pr-time-300", "endurance-5", "wpm-60", "sustain-60-500"].every((id) => p.achievements.includes(id)), "and earns Five-minute PR, Five-minute mile and the speed badges", ["pr-time-300", "endurance-5", "wpm-60", "sustain-60-500"].filter((id) => !p.achievements.includes(id)).join(",") || "all four");
  chk(Object.keys(p.testBests || {}).some((k) => k.startsWith("time:300|")) && !("modeBests" in p), "the personal-best badges read the bests per setup (testBests), not the old mode bests", Object.keys(p.testBests || {}).join());
  const kept = evaluate({ achievements: ["pr-time-60", "all-time-prs", "wpm-100"], testBests: {}, lifetime: {}, sessions: [], daily: {} }, null);
  chk(["pr-time-60", "all-time-prs", "wpm-100"].every((id) => kept.unlocked.includes(id)), "a badge earned under the old bests is kept, though those bests are gone", kept.unlocked.join(","));
}

console.log("\nF. in a browser: runs ended early are held to the minimum");
const B = process.env.BASE_URL;
if (!B) {
  console.log("  (skipped: no BASE_URL. Serve _site and set BASE_URL to run this section.)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const attempt = async (keys, waitMs) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await p.waitForTimeout(300);
    if (keys) {
      const text = await p.$$eval("#tt-text .tt-char", (els, n) => els.slice(0, n).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""), keys);
      await p.keyboard.type(text, { delay: Math.max(20, Math.floor(waitMs / Math.max(1, keys))) });
    }
    await p.keyboard.press("Escape");
    await p.waitForTimeout(700);
    /* On a busy machine the card can be drawn after the fixed wait:
       give a run that was ended early up to five seconds to say why. */
    /* ...and until the run has ended one way or the other: a run ended
       early says why, and a run that counted shows its card. Before, a
       stage that had not yet ended passed straight through (a release
       check of 7 November 2026 read it empty). */
    await p.waitForFunction(() => {
      const st = document.getElementById("tt-stage");
      if (st && st.dataset.failed) return !!((document.getElementById("tt-failed") || {}).textContent || "").trim();
      const card = document.getElementById("tt-results");
      return !!card && !card.hidden;
    }, null, { timeout: 5000 }).catch(() => {});
    const out = await p.evaluate(() => ({
      failed: document.getElementById("tt-stage") && document.getElementById("tt-stage").dataset.failed || "",
      heading: (document.getElementById("tt-failed") || {}).textContent || "",
      sessions: (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || { sessions: [] }).sessions.length,
    }));
    await ctx.close();
    return out;
  };
  const none = await attempt(0, 0);
  chk(none.failed === "short" && none.sessions === 0, "Escape before typing: shown, not saved", JSON.stringify(none));
  chk(/Too short to count/.test(none.heading), "and the card says why", none.heading);
  const two = await attempt(2, 100);
  chk(two.failed === "short" && two.sessions === 0, "two keys then Escape: not saved", JSON.stringify(two));
  const real = await attempt(30, 6000);
  chk(!real.failed && real.sessions === 1, "thirty keys over six seconds then Escape: saved", JSON.stringify(real));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
