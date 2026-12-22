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
     D. A suspect run (over 285 wpm) counts toward nothing: no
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
     I. The catalog of November 22, 2026 (the owner: many more
        achievements, and no group with only one): every group holds two
        or more in both builds, an achievement about accounts is only in
        the build with them, every id ever shipped is still there
        (scripts/lib/achievement-ids.json), no two share a name, and each
        new one is one sentence saying what earns it. The achievements
        of a retired game (Word Stack and Word Snake, release 127) are
        kept, never earned anew, and shown only to a profile that holds
        one; every group that is offered holds two or more.
     J. A sample of the new checks against crafted profiles: each passes
        on what its sentence asks for and fails just short of it, and one
        unlocked from history is added quietly.
     K. The catalog agrees with what it counts: the games' modes, the
        modes on More modes, the course's stages and their lessons.
     L. With a built _site: the guide's count of achievements and groups
        is the catalog's, in the build that was made.
     M. In a browser, after F: Stats draws every group of the build's
        catalog with its count, at 390 and 1440 px, with no sideways
        scroll and no console error.
     N. Every achievement, retired ones too, unlocks at its threshold
        and not one step short, from a constructed history
        (scripts/lib/achievement-thresholds.mjs; notes/achievements-audit.md).
     O. A game's round (the owner's report of November 22, 2026: seventeen
        achievements, nearly all about tests, on a Star Shooter round's
        card) celebrates only the games' achievements it earned, and the
        month's and the year's, which count game rounds; what the history
        had already earned is added quietly and counted for one line.
     P. A run likewise: what the profile proved before it (achievements
        a release added, a pin made between runs) is added quietly, dated,
        and counted, never listed; what the run's own records earned (a
        poem typed to its end, written before the run is saved) is.
     Q. The achievements judged on the run being saved (the text typed,
        the presses of Backspace), which a saved run does not keep.
     R. In a browser, after M: a Star Shooter round on a profile with a
        long history lists only what the round earned, and says once,
        in one line, how many the history had already earned.

     S. Families and ladders (phase 3, release 353; plans/achievement-families.md):
        every achievement is in exactly one family, every ladder's tiers
        rise, nothing is lost or shown twice in either build, a tier's
        figure matches the catalog's own test, and the results card says a
        tier in one line. Sets (release 360): every achievement is in
        exactly one ladder, one set, or neither (a single); a set card
        counts its own items.
     M. (in a browser) Stats shows the eleven families closed, a ladder
        card with its highest tier, date, next tier and progress, a set
        card whose count matches its marks, hidden achievements folded and
        never named, and a new visitor's first goals.
     N. (in a browser) no name or count wraps at 390 or 1440 px, and no
        set's name wraps at 320 px either.

   Usage: node scripts/check-achievements.mjs   (npm run achievements)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-achievements.mjs */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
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

console.log("\nThe catalog's ids for GuerillaCoin (release 206)");
{
  /* Every achievement pays 10 coins once (engine/depot.js, the Trading
     Post), read from engine/achievement-ids.js, which must stay what
     scripts/achievement-ids.mjs writes from this catalog. */
  const { execFileSync } = await import("node:child_process");
  let ok = true;
  try { execFileSync(process.execPath, [resolve(ROOT, "scripts/achievement-ids.mjs"), "--check"], { stdio: "pipe" }); } catch { ok = false; }
  chk(ok, "engine/achievement-ids.js lists every id of the catalog (run node scripts/achievement-ids.mjs after adding one)");
}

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
  /* The owner, November 22, 2026: and it is left out of the lifetime
     totals (runs, characters, time), which Stats and the achievements
     read. */
  const lt = p.lifetime || {};
  chk(!lt.sessions && !lt.chars && !lt.totalMs && !lt.runsFinished, "and out of the lifetime totals: no run, no characters, no time", JSON.stringify(lt));
  recordSession(run(), null);
  const lt2 = profiles.getActive().lifetime;
  chk(lt2.sessions === 1 && lt2.chars === 150 && lt2.totalMs === 30000, "the next run, not flagged, is the first counted", JSON.stringify(lt2));
  const { FLAG_WPM } = await mod("src/assets/js/engine/limits.js");
  const eng = readFileSync(resolve(ROOT, "src/assets/js/engine/typing-engine.js"), "utf8");
  chk(FLAG_WPM === 285 && /if \(w > FLAG_WPM\) this\.suspect = true;/.test(eng), "a run is flagged over 285 wpm (engine/limits.js, FLAG_WPM; the owner raised it from 250 on November 22, 2026)", String(FLAG_WPM));
  /* Every sentence that names the limit takes it from FLAG_WPM; none of
     the site's own words still says 250. */
  const stale = ["src/_includes/partials/guide/troubleshooting.md", "src/_includes/partials/guide/a-run-was-flagged.md", "src/_includes/partials/guide/stats.md", "src/assets/js/lb/boards.js", "src/assets/js/stats/viz-trend.js", "src/assets/js/stats/history.js", "src/assets/js/pages/stats-boot.js", "src/assets/js/engine/verify.js"]
    .filter((f) => /250 ?wpm|[(>]\s*250\b|maxWpm: 250/.test(readFileSync(resolve(ROOT, f), "utf8")));
  chk(stale.length === 0, "no sentence or check about the flag still says 250", stale.join(","));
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

console.log("\nI. every group holds two or more, and every id stays");
const { ALL_ACHIEVEMENTS, catalogFor, GAME_KEYS, GUARD_KEYS, ALL_MODES, RETIRED_GAME_KEYS, RETIRED_MODE_KEYS, offered } = await mod("src/assets/js/engine/achievements.js");
const SHIPPED = JSON.parse(readFileSync(resolve(ROOT, "scripts/lib/achievement-ids.json"), "utf8"));
const NEW_IDS = new Set(SHIPPED["2026-11-22"]);
{
  /* The groups a profile is offered: a retired game's achievements
     (release 127) are kept, and shown only to a profile that holds one. */
  for (const [label, list] of [["without accounts", offered(catalogFor(false))], ["with accounts", offered(catalogFor(true))]]) {
    const groups = new Map();
    for (const a of list) groups.set(a.group, (groups.get(a.group) || 0) + 1);
    const thin = [...groups].filter(([, n]) => n < 2).map(([g, n]) => `${g} (${n})`);
    chk(thin.length === 0, `${label}: each of the ${groups.size} groups holds two achievements or more (${list.length} in all)`, thin.join(", "));
  }
  chk(!ALL_ACHIEVEMENTS.some((a) => a.group === "Growth"), "Growth's one achievement joined Recovery (November 22, 2026)", ALL_ACHIEVEMENTS.filter((a) => a.group === "Growth").map((a) => a.id).join());
  chk(ACHIEVEMENTS.length === catalogFor(false).length, "in Node, with no page, the catalog is the build without accounts", `${ACHIEVEMENTS.length} of ${ALL_ACHIEVEMENTS.length}`);
  const acc = ALL_ACHIEVEMENTS.filter((a) => a.accounts);
  chk(acc.length > 0 && acc.every((a) => !catalogFor(false).includes(a) && catalogFor(true).includes(a)), `the ${acc.length} achievements about accounts are only in the build with them`, acc.map((a) => a.id).join(","));
  const ids = ALL_ACHIEVEMENTS.map((a) => a.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  chk(twice.length === 0, `each of the ${ids.length} ids, in both builds, is defined once`, twice.join(","));
  const shipped = Object.entries(SHIPPED).filter(([k]) => !k.startsWith("_")).flatMap(([, v]) => v);
  const lost = shipped.filter((id) => !ids.includes(id) && !(id in ALIASES));
  chk(lost.length === 0, `no id ever shipped is renamed or gone (${shipped.length} in scripts/lib/achievement-ids.json)`, lost.join(","));
  const unlisted = ids.filter((id) => !shipped.includes(id));
  chk(unlisted.length === 0, "every id in the catalog is listed there, under the release that added it", unlisted.join(","));
  const names = ALL_ACHIEVEMENTS.map((a) => a.name);
  const sameName = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
  chk(sameName.length === 0, "no two achievements share a name", sameName.join(", "));
  const added = ALL_ACHIEVEMENTS.filter((a) => NEW_IDS.has(a.id));
  chk(added.length >= 150, `the catalog grew by ${added.length} on November 22, 2026`, String(added.length));
  /* Word Stack and Word Snake were retired in release 127. A profile
     that earned one of their achievements keeps it; no profile earns
     one anew, and only a profile holding one is shown it, with its group. */
  const ofModes = ALL_ACHIEVEMENTS.filter((a) => a.retired && !a.sameAs && a.group in { "Star Shooter": 1 });
  const retired = ALL_ACHIEVEMENTS.filter((a) => a.retired && !a.sameAs && !ofModes.includes(a));
  const retiredGroups = [...new Set(retired.map((a) => a.group))];
  chk(retired.length === 10 && retiredGroups.join() === "Word Stack,Word Snake" && retired.every((a) => shipped.includes(a.id)), `the ${retired.length} achievements of Word Stack and Word Snake are kept in the catalog, marked retired`, retired.map((a) => a.id).join(","));
  chk(retiredGroups.every((g) => ALL_ACHIEVEMENTS.filter((a) => a.group === g).every((a) => a.retired)) && !offered(catalogFor(true)).some((a) => retiredGroups.includes(a.group)), "their groups are not offered, in either build");
  /* Star Shooter's Survival gave way to Keep the Fire: its one achievement
     is kept for whoever earned it, and its rounds still count toward the
     game's own. */
  const sur = { achievements: [], gameStats: { byMode: { "stars-survival": { rounds: 9, bestCount: 90, totalCaught: 1200, bestStreak: 40 } } }, lifetime: {}, sessions: [], daily: {} };
  const afterSur = evaluate(sur, { game: "stars", mode: "stars-classic" }).unlocked;
  chk(ofModes.map((a) => a.id).join() === "stars-survival-60" && shipped.includes("stars-survival-60") && !GAME_KEYS.stars.includes("stars-survival") && RETIRED_MODE_KEYS.stars.join() === "stars-survival", "Survivor, of Star Shooter's Survival, is kept in the catalog, marked retired", ofModes.map((a) => a.id).join());
  chk(!afterSur.includes("stars-survival-60") && ["stars-20", "stars-80", "stars-combo-30", "stars-total-1000"].every((id) => afterSur.includes(id)) && evaluate({ ...sur, achievements: ["stars-survival-60"] }, null).unlocked.includes("stars-survival-60"), "no profile earns it anew, one that holds it keeps it, and Survival's rounds still count toward Star Shooter's own", afterSur.join());
  /* The owner, November 22, 2026: of each pair of achievements that asked
     the same thing, one is retired (`sameAs` names the one kept). */
  const PAIRS = [["first-1k-chars", "vol-1k"], ["ten-k-chars", "vol-10k"], ["hundred-k-chars", "vol-100k"], ["million-chars", "vol-1m"], ["five-million-chars", "chars-5m"], ["ten-million-chars", "chars-10m"],
    ["time-10h", "hours-10"], ["time-50h", "hours-50"], ["hours-100", "time-100h"], ["acc-100-long", "acc-100-marathon"], ["five-modes", "modes-5"], ["langs-3", "variety-langs-3"],
    ["endurance-5min", "endurance-5"], ["endurance-15min", "endurance-15"], ["endurance-30min", "endurance-30"], ["endurance-60min", "endurance-60"], ["lesson-50-passed", "lesson-50"], ["easter-alphabet", "fox-pangram"]];
  const twins = ALL_ACHIEVEMENTS.filter((a) => a.sameAs);
  const byId = (id) => ALL_ACHIEVEMENTS.find((a) => a.id === id);
  chk(twins.length === 18 && PAIRS.every(([old, kept]) => { const a = byId(old), k = byId(kept); return a && k && a.retired && a.sameAs === kept && !k.retired; }), "the 18 of the owner's pairs are retired, each naming the one kept, which is offered", twins.map((a) => `${a.id}>${a.sameAs}`).join(","));
  chk(twins.every((a) => shipped.includes(a.id)), "and every one of them stays in the catalog, for whoever holds it");
  const holds = evaluate({ achievements: ["first-1k-chars", "endurance-5min"], lifetime: { chars: 5000 }, sessions: [], daily: {} }, null);
  chk(holds.unlocked.includes("first-1k-chars") && holds.unlocked.includes("endurance-5min") && !evaluate({ achievements: [], lifetime: { chars: 5000 }, sessions: [], daily: {} }, null).unlocked.includes("first-1k-chars"), "a profile that holds one keeps it; none earns one anew", holds.unlocked.join(","));
  const { shownTo: sTo2 } = await mod("src/assets/js/engine/achievements.js");
  chk(!sTo2(catalogFor(false), { achievements: [] }).some((a) => a.sameAs) && sTo2(catalogFor(false), { achievements: ["first-1k-chars"] }).some((a) => a.id === "first-1k-chars"), "Stats shows a retired one only to a profile that holds it");
  chk(Object.keys(RETIRED_GAME_KEYS).every((g) => !(g in GAME_KEYS)), "the retired games' modes are no longer among the games' modes", Object.keys(GAME_KEYS).join());
  const full = { achievements: [], gameStats: { byMode: { "stack-classic": { rounds: 9, bestCount: 99, totalCaught: 999, bestStreak: 9 }, "stack-sprint": { rounds: 1 }, "snake-classic": { rounds: 9, bestCount: 99, totalCaught: 999 }, "snake-calm": { rounds: 1 } } }, lifetime: {}, sessions: [], daily: {} };
  /* Every storm asked for three modes until Numbers came (December 22,
     2026), and asks for four of whoever has not earned it. */
  {
    const three = { storm: { rounds: 4 }, "storm-prose": { rounds: 2 }, "storm-code": { rounds: 1 } };
    const at = (achievements) => evaluate({ achievements, sessions: [], lifetime: {}, daily: {}, gameStats: { rounds: 7, byMode: three } }, { game: "storm", mode: "storm" });
    const had = at(["storm-all-modes"]), hadNot = at([]);
    chk(had.unlocked.includes("storm-all-modes") && !had.earned.includes("storm-all-modes") && !hadNot.unlocked.includes("storm-all-modes") && !byId("storm-all-modes").retired && /four modes/.test(byId("storm-all-modes").desc), "whoever earned Every storm in three modes keeps it, and it asks four of anyone else");
  }
  const anew = evaluate(full, { game: "stack", mode: "stack-classic" });
  chk(!anew.unlocked.some((id) => retired.some((a) => a.id === id)), "a profile with every retired best earns none of their achievements anew", anew.unlocked.filter((id) => retired.some((a) => a.id === id)).join(","));
  const holder = evaluate({ ...full, achievements: ["stack-rows-3", "snake-words-10"] }, null);
  chk(["stack-rows-3", "snake-words-10"].every((id) => holder.unlocked.includes(id)) && Number(full.gameStats.byMode["stack-classic"].bestCount) === 99, "a profile that holds one keeps it, and its saved bests are untouched", holder.unlocked.join(","));
  const { groupsOf: gOf, shownTo: sTo } = await mod("src/assets/js/stats/achievements-view.js");
  const shownNone = gOf(catalogFor(false), { achievements: [] }).map((g) => g.name);
  const shownOne = gOf(catalogFor(false), { achievements: ["stack-rows-3"] });
  const stackRow = shownOne.find((g) => g.name === "Word Stack");
  chk(!shownNone.includes("Word Stack") && !shownNone.includes("Word Snake") && !!stackRow && stackRow.total === 1 && stackRow.earned === 1 && !shownOne.some((g) => g.name === "Word Snake") && sTo(catalogFor(false), { achievements: [] }).length === offered(catalogFor(false)).length,
    "Stats shows a retired game's group only to a profile that holds one of its achievements, and only the ones it holds", JSON.stringify(stackRow && { total: stackRow.total, earned: stackRow.earned }));
  const badDesc = added.filter((a) => !/^[A-Z][^.]*(?:\d[.,]\d[^.]*)*\.$/.test(a.desc) || /[—–]/.test(a.desc) || /[—–]/.test(a.name) || a.name.length > 44);
  chk(badDesc.length === 0, "each new one has a short name and one sentence that says what earns it", badDesc.map((a) => `${a.id}: ${a.desc}`).join(" | "));
}

console.log("\nJ. each new check does what its sentence says");
{
  const A = (id) => ALL_ACHIEVEMENTS.find((a) => a.id === id);
  const iso = (n) => { const d = new Date(Date.UTC(2026, 0, 5)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };   // day 0, Monday, January 5, 2026
  const days = (list) => Object.fromEntries(list.map((n) => [iso(n), { sessions: 1, timeMs: 60000, chars: 300 }]));
  const runs = (n, over = {}) => Array.from({ length: n }, (_, i) => ({ id: `r${i}`, at: new Date(Date.UTC(2026, 0, 5, 12, 0, i)).toISOString(), mode: "time", wpm: 50, acc: 96, cons: 70, chars: 250, ms: 30000, layout: "qwerty", ...(typeof over === "function" ? over(i) : over) }));
  const P = (o) => ({ lifetime: {}, sessions: [], daily: {}, hourly: {}, achievements: [], ...o });
  const both = (id, yes, no, what) => {
    const a = A(id);
    let ok = false, detail = "";
    try { ok = !!a && a.test(yes) === true && a.test(no) === false; } catch (e) { detail = String(e); }
    chk(ok, `${id} (${a ? a.desc : "missing"}): ${what}`, detail);
  };
  both("days-10", P({ daily: days([...Array(10).keys()].map((i) => i * 3)) }), P({ daily: days([...Array(9).keys()]) }), "ten different days earn it, nine do not");
  both("weekdays-all", P({ daily: days([0, 1, 2, 3, 4, 5, 13]) }), P({ daily: days([0, 1, 2, 3, 4, 5, 12]) }), "Monday to Saturday and a Sunday earn it; a second Saturday does not");
  both("weeks-10", P({ daily: days([...Array(10).keys()].map((i) => i * 7)) }), P({ daily: days([...Array(14).keys()].map((i) => (i % 7) + Math.floor(i / 7) * 7)) }), "ten different weeks, not fourteen days in two");
  both("weekends-10", P({ daily: days([...Array(10).keys()].map((i) => i * 7 + 5)) }), P({ daily: days([...Array(10).keys()].map((i) => i * 7 + 4)) }), "ten Saturdays in ten weeks earn it; ten Fridays do not");
  both("months-12", P({ daily: days([...Array(12).keys()].map((i) => i * 31)) }), P({ daily: days([...Array(30).keys()].map((i) => i * 10)) }), "twelve calendar months, not eleven");
  both("return-30", P({ daily: days([0, 31]) }), P({ daily: days([0, 30]) }), "thirty days with no run between two days with runs, not twenty-nine");
  both("streak-rebuilt", P({ daily: days([0, 1, 2, 3, 4, 5, 6, 20, 21, 22, 23, 24, 25, 26]) }), P({ daily: days([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) }), "two separate seven-day streaks, not one long one");
  both("streak-21", P({ daily: days([...Array(21).keys()]) }), P({ daily: days([...Array(20).keys()]) }), "21 days in a row, not 20");
  const hourly = (h, n) => ({ [`2026-01-05T${String(h).padStart(2, "0")}`]: { sessions: n, timeMs: 1, chars: 1 } });
  both("runs-night-50", P({ hourly: { ...hourly(23, 30), ...hourly(2, 20) } }), P({ hourly: { ...hourly(23, 30), ...hourly(5, 20) } }), "the hours from 10 PM to 5 AM, across midnight");
  both("hours-24-of-day", P({ hourly: Object.assign({}, ...[...Array(24).keys()].map((h) => hourly(h, 1))) }), P({ hourly: Object.assign({}, ...[...Array(23).keys()].map((h) => hourly(h, 1))) }), "all 24 hours, not 23");
  both("day-hour", P({ daily: { "2026-01-05": { sessions: 3, timeMs: 3600000, chars: 1 } } }), P({ daily: { "2026-01-05": { sessions: 3, timeMs: 3599000, chars: 1 }, "2026-01-06": { sessions: 3, timeMs: 3599000, chars: 1 } } }), "an hour in one day, not two days of fifty-nine minutes");
  both("clean-60-100", P({ sessions: runs(1, { wpm: 61, acc: 100, chars: 120 }) }), P({ sessions: runs(1, { wpm: 61, acc: 100, chars: 120, mods: "mirror" }) }), "60 wpm at 100%; a run with modifiers does not count for speed");
  both("clean-80-100", P({ sessions: runs(1, { wpm: 81, acc: 100, chars: 100 }) }), P({ sessions: runs(1, { wpm: 81, acc: 100, chars: 99 }) }), "a run of 100 characters, not 99");
  both("acc95-row-10", P({ sessions: runs(12, (i) => ({ acc: i === 1 ? 80 : 96 })) }), P({ sessions: runs(12, (i) => ({ acc: i === 5 ? 80 : 96 })) }), "ten in a row in the order typed, broken by one below");
  both("acc100-runs-10", P({ sessions: runs(10, { acc: 100 }) }), P({ sessions: runs(10, (i) => ({ acc: 100, suspect: i === 0 })) }), "ten runs at 100%; a flagged run counts for nothing");
  /* The owner, November 29, 2026: a run counts toward an achievement of
     runs when it lasted 15 seconds, typed ten words, or finished a whole
     text (engine/run-counts.js), as for missions. */
  both("acc100-runs-10", P({ sessions: runs(10, { acc: 100, mode: "time", chars: 30, ms: 15000 }) }), P({ sessions: runs(10, (i) => ({ acc: 100, mode: "words", chars: i ? 250 : 5, ms: i ? 30000 : 1200 })) }), "a 15-second perfect run counts; a one-word perfect run does not");
  both("acc100-runs-10", P({ sessions: runs(10, (i) => ({ acc: 100, mode: i ? "time" : "idiom", chars: i ? 250 : 20, ms: i ? 30000 : 4000, end: i ? undefined : 1 })) }), P({ sessions: runs(10, (i) => ({ acc: 100, mode: i ? "time" : "idiom", chars: i ? 250 : 20, ms: i ? 30000 : 4000 })) }), "an idiom typed to its end counts; one stopped short does not");
  both("acc95-row-10", P({ sessions: runs(12, (i) => ({ acc: 96, ...(i === 4 ? { mode: "words", chars: 5, ms: 900 } : {}) })) }), P({ sessions: runs(10, (i) => ({ acc: 96, ...(i === 4 ? { mode: "words", chars: 5, ms: 900 } : {}) })) }), "a one-word run neither counts toward a row nor breaks it");
  both("sessions-5", P({ lifetime: { sessions: 5 } }), P({ lifetime: { sessions: 7, shortRuns: 3 } }), "the runs held before stand; short runs after release 206 do not count");
  both("runs-night-50", P({ hourly: { ...hourly(23, 30), ...hourly(2, 20) } }), P({ hourly: { ...hourly(23, 30), "2026-01-05T02": { sessions: 20, timeMs: 1, chars: 1, short: 1 } } }), "an hour's short runs do not count");
  both("day-runs-25", P({ daily: { "2026-01-05": { sessions: 25, timeMs: 1, chars: 1 } } }), P({ daily: { "2026-01-05": { sessions: 25, timeMs: 1, chars: 1, short: 1 } } }), "a day's short runs do not count");
  both("cons-85-60", P({ sessions: runs(1, { wpm: 60, cons: 85 }) }), P({ sessions: runs(1, { wpm: 59, cons: 95 }) }), "85% consistency at 60 wpm, not at 59");
  both("lang-3", P({ sessions: [...runs(1, { lang: "en-1k" }), ...runs(1, { lang: "es-1k" }), ...runs(1, { lang: "fr-5k" })] }), P({ sessions: [...runs(1, { lang: "en-1k" }), ...runs(1, { lang: "en-5k" }), ...runs(1, { lang: "es-1k" }), ...runs(1, { lang: "code-js" })] }), "three languages; English 1k and 5k are one, and code is none");
  both("lang-rtl", P({ sessions: runs(1, { lang: "he-1k" }) }), P({ sessions: runs(1, { lang: "ru-1k", scr: "cyrl" }) }), "Hebrew is written right to left; Russian is not");
  both("script-cyrillic", P({ sessions: runs(1, { lang: "ru-1k", scr: "cyrl" }) }), P({ sessions: runs(1, { lang: "el-1k", scr: "grek" }) }), "a run in Cyrillic, not Greek");
  both("code-3", P({ sessions: ["code-js", "code-py", "code-go"].flatMap((l) => runs(1, { lang: l })) }), P({ sessions: ["code-js", "code-js", "en-1k"].flatMap((l) => runs(1, { lang: l })) }), "three code lists");
  both("layout-2", P({ sessions: [...runs(1, { layout: "qwerty" }), ...runs(1, { layout: "dvorak" })] }), P({ sessions: runs(3, { layout: "qwerty" }) }), "two layouts");
  both("mods-5", P({ sessions: runs(2, (i) => ({ mods: i ? "hideAhead_3.mirror.fade" : "backward.memory" })) }), P({ sessions: runs(3, { mods: "hideAhead_3.hideAhead_5.mirror.fade.backward" }) }), "five different modifiers by id, a setting after the underscore aside");
  both("rule-master", P({ sessions: runs(1, { rule: "master" }) }), P({ sessions: runs(1, { rule: "expert" }) }), "a run under Master, not Expert");
  both("extras-both", P({ sessions: runs(1, { extras: "pn" }) }), P({ sessions: runs(2, (i) => ({ extras: i ? "p" : "n" })) }), "punctuation and numbers in one test");
  both("kind-poem", P({ sessions: runs(1, { mode: "poem" }) }), P({ sessions: runs(1, { mode: "poem", suspect: true }) }), "a poem, not a flagged one");
  both("kind-dictation", P({ sessions: runs(1, { dict: "w" }) }), P({ sessions: runs(1) }), "a dictation of words");
  both("dictation-both", P({ sessions: runs(2, (i) => ({ dict: i ? "w" : "s" })) }), P({ sessions: runs(2, { dict: "w" }) }), "words and sentences");
  both("kinds-10", P({ sessions: ["time", "words", "quote", "zen", "poem", "idiom", "parable", "book", "lesson", "drill"].flatMap((m) => runs(1, { mode: m })) }), P({ sessions: ["time", "words", "quote", "zen", "poem", "idiom", "parable", "book", "lesson", "lesson"].flatMap((m) => runs(1, { mode: m })) }), "ten different kinds, not nine");
  both("puzzle-morse-25", P({ sessions: runs(25, { mode: "morse" }) }), P({ sessions: runs(24, { mode: "morse" }) }), "25 runs of Morse code, not 24");
  both("puzzle-proverb-best", P({ puzzleBests: { "proverb:standard": { wpm: 50 } } }), P({ puzzleBests: { "proverb:standard": { wpm: 49.9 }, "riddle:standard": { wpm: 80 } } }), "a best of 50 wpm for proverbs, whatever riddles hold");
  both("puzzle-all", P({ sessions: ["proverb", "riddle", "numbers", "morse", "blank", "math", "numpad", "correspondence", "myth", "recipe"].flatMap((m) => runs(1, { mode: m })) }), P({ sessions: ["proverb", "riddle", "numbers", "morse", "blank", "math", "numpad"].flatMap((m) => runs(1, { mode: m })) }), "every mode on More modes, Number pad (release 217) and Correspondence and Myths (release 262) and Recipes (release 263) with them");
  both("endurance-run-60", P({ enduranceBests: { "t:3600": { wpm: 31 } } }), P({ enduranceBests: { "t:1800": { wpm: 90 } } }), "a one-hour endurance run to its end, not a half-hour one");
  both("endurance-60-60", P({ enduranceBests: { "t:3600": { wpm: 60 } } }), P({ enduranceBests: { "t:3600": { wpm: 59.9 } } }), "an hour at 60 wpm, not 59.9");
  both("bests-10", P({ testBests: Object.fromEntries([15, 30, 60, 120, 300].flatMap((t) => [[`time:${t}|en-1k|-|standard|qwerty`, { wpm: 50 }], [`time:${t}|en-5k|-|standard|qwerty`, { wpm: 50 }]])) }), P({ testBests: Object.fromEntries([...Array(12).keys()].map((i) => [`qid:q${i}|standard|qwerty`, { wpm: 50 }]).concat([["time:30|en-1k|-|standard|qwerty", { wpm: 1 }]])) }), "ten setups of timed and word tests; a quote's own best is not a setup");
  both("quote-bests-10", P({ testBests: Object.fromEntries([...Array(10).keys()].map((i) => [`qid:q${i}|standard|qwerty`, { wpm: 50 }])) }), P({ testBests: Object.fromEntries([...Array(10).keys()].map((i) => [`qid:q${i % 5}|${i < 5 ? "standard" : "expert"}|qwerty`, { wpm: 50 }])) }), "ten quotes, not five under two rules");
  both("all-word-prs", P({ testBests: Object.fromEntries([10, 25, 50, 100].map((n) => [`words:${n}|en-1k|-|standard|qwerty`, { wpm: 50 }])) }), P({ testBests: Object.fromEntries([10, 25, 50].map((n) => [`words:${n}|en-1k|-|standard|qwerty`, { wpm: 50 }])) }), "all four word counts");
  const lessons = (ids) => Object.fromEntries(ids.map((i) => [String(i), { wpm: 30, acc: 95 }]));
  both("course-stage-2", P({ lessonBests: lessons([8, 9]) }), P({ lessonBests: lessons([8]) }), "both lessons of stage 2");
  both("course-stage-8", P({ lessonBests: lessons([16, 17, 18, 19, ...Array.from({ length: 23 }, (_, i) => 92 + i), ...Array.from({ length: 9 }, (_, i) => 204 + i)]) }), P({ lessonBests: lessons([16, 17, 18, 19, ...Array.from({ length: 23 }, (_, i) => 92 + i)]) }), "every range of a stage in three parts");
  both("lesson-wpm-60", P({ lessonBests: { "5": { wpm: 61, acc: 95 } } }), P({ lessonBests: { "5": { wpm: 59, acc: 95 }, "custom:abc": { wpm: 90, acc: 99 } } }), "a numbered lesson at 60 wpm; a text of your own pinned as a lesson is not one");
  both("challenge-10", P({ challengeBests: Object.fromEntries([...Array(10).keys()].map((i) => [`c-${i}`, { wpm: 40 }])) }), P({ challengeBests: Object.fromEntries([...Array(9).keys()].map((i) => [`c-${i}`, { wpm: 40 }])) }), "ten challenges, not nine");
  both("dailies-50", P({ dailyChallenges: { d: Object.fromEntries([...Array(50).keys()].map((i) => [iso(i * 2), "x"])), w: {} } }), P({ dailyChallenges: { d: Object.fromEntries([...Array(49).keys()].map((i) => [iso(i), "x"])), w: {} } }), "fifty days, in a row or not");
  both("drill-code", P({ drillBests: { "cx-code-js-symbols": { wpm: 30 } } }), P({ drillBests: { "sym-at": { wpm: 30 } } }), "a code drill, not a symbol drill");
  both("missed-drill-1", P({ sessions: runs(1, { lang: "missed" }) }), P({ sessions: runs(1, { lang: "en-1k" }) }), "a run of your missed words");
  const books = (n, per) => Object.fromEntries([...Array(n).keys()].map((b) => [`book-${b}`, { typed: Object.fromEntries([...Array(per).keys()].map((i) => [`${i % 3}:p${i}`, { at: "x" }])) }]));
  both("library-paragraphs-100", P({ bookProgress: books(4, 25) }), P({ bookProgress: { ...books(3, 25), "custom:mine": { typed: Object.fromEntries([...Array(40).keys()].map((i) => [`0:p${i}`, { at: "x" }])) } } }), "a hundred paragraphs of the library; your own text is not the library");
  both("library-chapters-10", P({ bookProgress: books(4, 9) }), P({ bookProgress: books(3, 30) }), "ten chapters across books, three to a book here");
  both("library-book-100", P({ bookProgress: books(1, 100) }), P({ bookProgress: books(5, 99) }), "a hundred paragraphs of one book");
  both("idiom-100", P({ corpusProgress: { idiom: Object.fromEntries([...Array(100).keys()].map((i) => [`i${i}`, {}])) } }), P({ corpusProgress: { idiom: Object.fromEntries([...Array(99).keys()].map((i) => [`i${i}`, {}])), poem: { a: {} } } }), "a hundred idioms");
  both("collection-kinds", P({ collections: [{ id: "c", items: ["quote", "poem", "idiom", "parable"].map((k) => ({ kind: k, id: "x1" })) }] }), P({ collections: [{ id: "c", items: ["quote", "poem", "idiom"].map((k) => ({ kind: k, id: "x1" })) }, { id: "d", items: [{ kind: "parable", id: "x1" }] }] }), "all four kinds in one collection");
  both("pins-5", P({ pins: Object.fromEntries([...Array(5).keys()].map((i) => [`p${i}`, { at: "x", kind: "test", url: "/" }])) }), P({ pins: Object.fromEntries([...Array(5).keys()].map((i) => [`p${i}`, i ? { at: "x", kind: "test", url: "/" } : { at: "x", deleted: true }])) }), "five pins kept; an unpinned one is not a pin");
  const games = (byMode) => ({ gameStats: { rounds: 0, byMode } });
  both("games-every-game", P(games({ "catch-sprint": { rounds: 1 }, "race-easy": { rounds: 1 }, "boss-hard": { rounds: 1 }, storm: { rounds: 1 }, "stars-classic": { rounds: 1 }, "golf-short": { rounds: 1 }, "skyline-sprint": { rounds: 1 }, "ciphers-daily": { rounds: 1 }, "fireworks-harbor": { rounds: 1 }, "fire-calm": { rounds: 1 } })), P(games({ "catch-sprint": { rounds: 3 }, "race-easy": { rounds: 1 }, "boss-hard": { rounds: 1 }, "storm-code": { rounds: 1 } })), "a round of each game");
  both("storm-all-modes", P(games({ storm: { rounds: 1 }, "storm-prose-90": { rounds: 1 }, "storm-code": { rounds: 1 }, "storm-numbers": { rounds: 1 } })), P(games({ storm: { rounds: 2 }, "storm-mixed-90": { rounds: 2 }, "storm-prose": { rounds: 1 }, "storm-code": { rounds: 1 } })), "all four modes of Punctuation Storm, in either length");
  both("catch-all-modes", P(games({ "catch-classic": { rounds: 1 }, "catch-sprint": { rounds: 1 }, "catch-defuse-90": { rounds: 1 }, "skyline-classic": { rounds: 1 } })), P(games({ "catch-classic": { rounds: 1 }, "catch-classic-90": { rounds: 1 }, "catch-sprint": { rounds: 1 }, "catch-defuse": { rounds: 1 } })), "all four modes of Catch the Word, in either length, Guard with them");
  both("catch-defuse-30", P(games({ "catch-defuse": { rounds: 1, bestCount: 30 } })), P(games({ "catch-classic": { rounds: 1, bestCount: 90 }, "catch-defuse": { rounds: 1, bestCount: 29 } })), "thirty in Defuse, whatever Classic holds");
  both("race-wins-10", P(games({ "race-easy": { wins: 6 }, "race-pro": { wins: 4 } })), P(games({ "race-easy": { wins: 9, rounds: 30 } })), "ten wins across the ghosts");
  both("boss-three", P(games({ "boss-normal": { bestCount: 3 } })), P(games({ "boss-normal": { bestCount: 2 }, storm: { bestCount: 60 } })), "three bosses in one round");
  both("stars-total-1000", P(games({ "stars-classic": { totalCaught: 600 }, "stars-sprint": { totalCaught: 400 } })), P(games({ "stars-classic": { totalCaught: 999 }, "catch-classic": { totalCaught: 5000 } })), "a thousand asteroids across its modes");
  both("games-days-7", P({ daily: Object.fromEntries([...Array(7).keys()].map((i) => [iso(i), { sessions: 0, timeMs: 0, chars: 0, games: 1 }])) }), P({ daily: Object.fromEntries([...Array(7).keys()].map((i) => [iso(i), { sessions: 2, timeMs: 1, chars: 1 }])) }), "seven days with a round, not seven days of runs");
  both("ranked-10", P({ sessions: runs(10, { noBest: "ranked" }) }), P({ sessions: runs(10, { noBest: "practice" }) }), "ten ranked runs");
  const wentQuiet = evaluate(P({ sessions: runs(1, { mode: "poem" }) }), runs(1, { mode: "time" })[0]);
  chk(wentQuiet.unlocked.includes("kind-poem") && !wentQuiet.earned.includes("kind-poem"), "a poem from history unlocks First poem quietly on a timed test, with no celebration", JSON.stringify(wentQuiet.earned));
  const won = evaluate(P(games({ "stars-classic": { rounds: 1, bestCount: 20 } })), { game: "stars", mode: "stars-classic" });
  chk(won.earned.includes("stars-20") && !evaluate(P(games({ "stars-classic": { rounds: 1, bestCount: 20 } })), runs(1)[0]).earned.includes("stars-20"), "a game's achievement is celebrated at the end of a round, and added quietly after a run");
}

console.log("\nK. the catalog agrees with what it counts");
{
  const games = (await mod("src/_data/games.js")).default;
  const fromData = Object.fromEntries(games.map((g) => [g.id, g.modes.filter((m) => !m.counts && !m.accounts).map((m) => m.key)]));
  chk(JSON.stringify(fromData) === JSON.stringify(GAME_KEYS), "the games' modes are those of src/_data/games.js", JSON.stringify(fromData));
  /* Guard, Catch the Word's mode that was Skyline Guard, has achievements
     of its own, so its keys are listed apart. */
  const guard = games.flatMap((g) => g.modes.filter((m) => m.counts === "skyline").map((m) => m.key)).sort();
  chk(guard.join() === [...GUARD_KEYS].sort().join(), "and Guard's are apart, with the keys they had as Skyline Guard's", guard.join());
  chk(ALL_MODES.flat().length === new Set(ALL_MODES.flat()).size && ALL_MODES.flat().sort().join() === [...Object.values(GAME_KEYS).flat(), ...GUARD_KEYS].sort().join() && ALL_MODES.length === games.reduce((n, g) => n + g.modes.filter((m) => !m.endlessOf && !m.accounts).length, 0), "every mode is counted once, a mode of two lengths as one", String(ALL_MODES.length));
  chk(games.every((g) => offered(ALL_ACHIEVEMENTS).filter((a) => a.group === g.title).length >= 2), "each game has its own group, named for it, of two or more", games.map((g) => g.title).join(", "));
  const { KINDS } = await mod("src/assets/js/puzzles/kinds.js");
  /* A mode marked badges: false (Number pad, release 217) has none of its own yet. */
  const badged = Object.keys(KINDS).filter((k) => KINDS[k].badges !== false);
  chk(badged.every((k) => ["1", "25", "best"].every((t) => ALL_ACHIEVEMENTS.some((a) => a.id === `puzzle-${k}-${t}`))) && Object.keys(KINDS).filter((k) => !badged.includes(k)).every((k) => !ALL_ACHIEVEMENTS.some((a) => a.id.startsWith(`puzzle-${k}-`))), "each mode on More modes has a first run, 25 runs and a best, but one marked to have none yet", badged.join(","));
  const { STAGES, COURSE_STAGES } = await mod("src/assets/js/engine/course.js");
  const stages = ALL_ACHIEVEMENTS.filter((a) => a.group === "Course stages");
  /* In teaching order, each id the stage's permanent place in STAGES
     (release 247: a stage added later takes a new id, and none moves). */
  const want = COURSE_STAGES.filter((st) => st.index !== 0);
  chk(stages.length === STAGES.length - 1 && stages.every((a, i) => a.name === `Stage ${want[i].num} cleared` && a.id === `course-stage-${want[i].index + 1}`), `a badge for each of the ${STAGES.length} stages but the first, which Home row complete asks for`, stages.map((a) => a.id).join(","));
  const lessons = (await mod("src/_data/lessons.js")).default;
  const lessonIds = new Set((Array.isArray(lessons) ? lessons : Object.values(lessons)).map((l) => Number(l.id)));
  const missing = STAGES.flatMap((s) => s.ranges.flatMap(([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))).filter((id) => !lessonIds.has(id));
  chk(missing.length === 0, "every lesson a stage asks for is a lesson, so each stage can be cleared", missing.join(","));
}

console.log("\nL. the guide's count is the catalog's, in the build made");
{
  const guide = resolve(ROOT, "_site", GUIDE_ALL_FILE);
  if (!existsSync(guide)) console.log("  (skipped: no _site. Build first to run this section.)");
  else {
    const on = /<meta[^>]*name="?gt-api"?[ >]/.test(readFileSync(resolve(ROOT, "_site/index.html"), "utf8"));
    const list = offered(catalogFor(on));
    const html = readFileSync(guide, "utf8");
    const await_FAM = await mod("src/assets/js/engine/achievement-families.js");
    const m = /A profile can earn ([\d,]+) achievements, in (\d+) families\./.exec(html);
    const nFam = new Set(list.map((a) => await_FAM.familyOfAchievement(a))).size;
    const want = `${list.length.toLocaleString("en-US")} achievements, in ${nFam} families`;
    chk(!!m && `${m[1]} achievements, in ${m[2]} families` === want, `the guide says how many a profile can earn, ${on ? "with" : "without"} accounts: ${want}`, m ? m[0] : "no sentence");
  }
}

console.log("\nN. each achievement unlocks at its threshold, and not one step short");
const { THRESHOLDS, earns } = await mod("scripts/lib/achievement-thresholds.mjs");
{
  const missing = ALL_ACHIEVEMENTS.filter((a) => !THRESHOLDS[a.id]).map((a) => a.id);
  const stray = Object.keys(THRESHOLDS).filter((id) => !ALL_ACHIEVEMENTS.some((a) => a.id === id));
  chk(missing.length === 0 && stray.length === 0, `a row for each of the ${ALL_ACHIEVEMENTS.length} achievements, retired ones too, and none for an id the catalog lacks`, [...missing, ...stray.map((x) => "stray " + x)].join(","));
  const byGroup = new Map();
  for (const a of ALL_ACHIEVEMENTS) {
    const t = THRESHOLDS[a.id];
    if (!t) continue;
    let yes = false, no = true, err = "";
    try { yes = earns(a, t.at()); no = earns(a, t.below()); } catch (e) { err = String(e && e.message || e); }
    const g = byGroup.get(a.group) || { n: 0, bad: [] };
    g.n++;
    if (!yes || no || err) g.bad.push(`${a.id} (${err || (!yes ? "not at its threshold" : "one step short")}: ${t.what})`);
    byGroup.set(a.group, g);
  }
  for (const [group, g] of byGroup) chk(g.bad.length === 0, `${group}: each of ${g.n} unlocks at its threshold and not one step short`, g.bad.join(" | "));
}

console.log("\nO. a game's round announces only the games' achievements it earned");
const { passing, quietLine, quietHtml } = await mod("src/assets/js/engine/achievements.js");
const { settleAchievements } = await mod("src/assets/js/engine/session-recorder.js");
/* The owner's profile, as near as the report shows it: a long history of
   tests, held achievements from before the catalog grew, and a first
   Star Shooter round of 28 asteroids. */
const SHIPPED_BEFORE = new Set(Object.entries(SHIPPED).filter(([k]) => !k.startsWith("_") && k !== "2026-11-22").flatMap(([, v]) => v));
const historyProfile = () => {
  const daily = {}, hourly = {};
  for (let i = 0; i < 12; i++) daily[new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10)] = { sessions: i === 3 ? 30 : 2, timeMs: 600000, chars: 3000 };
  for (let h = 8; h < 20; h++) hourly[`2026-11-01T${String(h).padStart(2, "0")}`] = { sessions: 2, timeMs: 1, chars: 1 };
  const testBests = {};
  for (const t of [15, 30, 60, 120]) testBests[`time:${t}|en-1k|-|standard|qwerty`] = { wpm: 80, acc: 97 };
  for (const w of [10, 25, 50, 100]) testBests[`words:${w}|en-1k|-|standard|qwerty`] = { wpm: 80, acc: 97 };
  for (const l of ["en-5k", "es-1k"]) testBests[`time:30|${l}|-|standard|qwerty`] = { wpm: 70, acc: 97 };
  testBests["quote:short|-|-|standard|qwerty"] = { wpm: 70, acc: 97 };
  const modes = ["time", "words", "quote", "zen", "poem", "idiom", "parable", "book", "lesson", "drill"];
  const sessions = modes.map((m, i) => ({ id: "h" + i, at: `2026-11-0${(i % 9) + 1}T10:00:00.000Z`, mode: m, wpm: 70, acc: 95, cons: 70, chars: 300, errors: 2, ms: 30000, layout: "qwerty", lang: "en-1k" }));
  const p = { lifetime: { sessions: 60, chars: 30000, correctChars: 29000, totalMs: 3600000, bestTestWpm: 80, streakDays: 12 }, daily, hourly, testBests, sessions,
    skill: { tracks: {}, days: {}, peak: 16 }, lessonBests: { 1: { wpm: 65, acc: 97 } }, pins: { a: { at: "2026-11-02T00:00:00.000Z", kind: "test", url: "/practice/" } },
    gameStats: { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] };
  /* It holds what the catalog before November 22 would have given it. */
  p.achievements = evaluate(p, null).unlocked.filter((id) => SHIPPED_BEFORE.has(id));
  return p;
};
const playRound = (p, count) => {
  const m = p.gameStats.byMode["stars-classic"] || { rounds: 0, totalCaught: 0 };
  m.rounds++; m.bestCount = Math.max(m.bestCount || 0, count); m.totalCaught += count; m.bestStreak = Math.max(m.bestStreak || 0, 24); m.highScore = 2510;
  p.gameStats.byMode["stars-classic"] = m;
  const day = new Date().toISOString().slice(0, 10);
  p.daily[day] = { ...(p.daily[day] || { sessions: 0, timeMs: 0, chars: 0 }), games: 1, gameMs: 60000, gameChars: 400 };
};
{
  const ctx = { game: "stars", mode: "stars-classic" };
  const p = historyProfile();
  const before = passing(p);
  playRound(p, 28);
  const r = evaluate(p, ctx, before);
  const games = (id) => { const a = ALL_ACHIEVEMENTS.find((x) => x.id === id); return !!a && (a.requires === undefined ? false : true) && /^(Games|Star Shooter)$/.test(a.group); };
  chk(before.size >= 15 && ["streak-5", "days-10", "hours-12-of-day", "day-runs-25", "level-7", "level-15", "pr-time-15", "bests-10", "lesson-wpm-60", "kinds-10", "pin-first"].every((id) => before.has(id)),
    `the history proves ${before.size} achievements before the round, those of the report among them`, [...before].join(","));
  chk(r.earned.length > 0 && r.earned.every(games), "the round's card lists only achievements of the games", r.earned.join(","));
  chk(r.earned.includes("stars-20") && r.earned.includes("game-first-round"), "and those the round earned: First volley at 28 asteroids, First round", r.earned.join(","));
  chk(!r.earned.some((id) => before.has(id)) && [...before].every((id) => r.quiet.includes(id) && r.unlocked.includes(id)), `the ${before.size} the history earned are added quietly, every one, and none listed`, r.quiet.length + " quiet");
  const p2 = historyProfile();
  playRound(p2, 28);
  const lost = evaluate(p2, ctx, null);
  chk(lost.earned.every(games), "with no reading from before (the catalog failed to load), a round still celebrates only the games'", lost.earned.filter((id) => !games(id)).join(","));
  const yd = evaluate({ ...p2, achievements: [...p2.achievements, ...lost.unlocked], daily: { ...Object.fromEntries(Array.from({ length: 100 }, (_, i) => [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), { sessions: 0, games: 1 }])) } }, ctx, new Set());
  chk(!yd.earned.includes("year-days-100") && yd.earned.every((id) => games(id) || ALL_ACHIEVEMENTS.find((a) => a.id === id).games), "100 days of games alone are not 100 days of practice: a day counts with a run in it (release 243)", yd.earned.join(","));
  const tests = evaluate({ lifetime: { sessions: 5, chars: 1200 }, sessions: [], daily: {}, achievements: [], gameStats: { byMode: { "stars-classic": { rounds: 1, bestCount: 3 } } } }, ctx, new Set());
  chk(!tests.earned.some((id) => /^(first-session|sessions-5|first-1k-chars|vol-1k)$/.test(id)) && tests.unlocked.includes("first-session"), "a test's achievement found true at a round's end is added, and never on the round's card", tests.earned.join(","));

  /* Through the recorder, as games/shell.js calls it. */
  fresh();
  profiles.updateActive((q) => Object.assign(q, historyProfile()));
  let seen = null;
  profiles.updateActive((q) => { seen = passing(q); playRound(q, 28); return q; });
  const got = settleAchievements(ctx, seen);
  const held = profiles.getActive();
  chk(got.earned.every(games) && got.earned.includes("stars-20") && got.quiet.length === seen.size, `settleAchievements: the round's own, and ${seen.size} quietly`, JSON.stringify({ earned: got.earned, quiet: got.quiet.length }));
  chk([...seen].every((id) => held.achievements.includes(id) && typeof (held.achievementDates || {})[id] === "string"), "each one the history earned is held and dated");
  const again = settleAchievements(ctx, passing(held));
  chk(again.earned.length === 0 && again.quiet.length === 0, "and the next round names none of them again", JSON.stringify(again));
  chk(quietLine(12) === "You had already earned 12 achievements. See them in Achievements." && quietLine(1) === "You had already earned one achievement. See it in Achievements." && quietLine(3).includes(" three "),
    "the card's one line: a count, in words under ten", quietLine(3));
  chk(/<a href="\/stats\/#achievements">Achievements<\/a>\.$/.test(quietHtml(5)), "with Achievements a link to them on Stats", quietHtml(5));
}

console.log("\nP. a run: the history is added quietly; the run's own records are celebrated");
{
  fresh();
  profiles.updateActive((q) => Object.assign(q, historyProfile()));
  const before = passing(profiles.getActive());
  const r = recordSession(run({ mode: "time", duration: 30, wpm: 40, accuracy: 93, consistency: 60 }), null);
  const p = profiles.getActive();
  chk(r.meta.achievementsEarned.every((id) => !before.has(id)) && before.size >= 15, `the first run after the catalog grew lists none of the ${before.size} its history earned`, r.meta.achievementsEarned.join(","));
  chk([...before].every((id) => r.meta.achievementsQuiet.includes(id) && p.achievements.includes(id) && typeof (p.achievementDates || {})[id] === "string"), "they are held, dated, and counted for the card's one line", String(r.meta.achievementsQuiet.length));
  const r2 = recordSession(run(), null);
  chk(r2.meta.achievementsQuiet.length === 0, "the next run counts none of them again", r2.meta.achievementsQuiet.join(","));

  /* The practice page writes a poem typed to its end before it saves the
     run, and reads what the profile proved before that write. */
  fresh();
  profiles.updateActive((q) => { q.corpusProgress = { poem: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`p${i}`, { wpm: 40 }])) }; q.lifetime.sessions = 1; q.achievements = ["first-session"]; return q; });
  const pre = passing(profiles.getActive());
  profiles.updateActive((q) => { q.corpusProgress.poem.p9 = { wpm: 40 }; return q; });
  const poem = recordSession(run({ mode: "poem" }), null, null, { before: pre });
  chk(poem.meta.achievementsEarned.includes("poem-10") && !poem.meta.achievementsQuiet.includes("poem-10"), "the tenth poem typed to its end earns Verse keeper on its own card", poem.meta.achievementsEarned.join(","));
  fresh();
  profiles.updateActive((q) => { q.pins = { a: { at: "x", kind: "test", url: "/" } }; return q; });
  const pin = recordSession(run(), null);
  chk(!pin.meta.achievementsEarned.includes("pin-first") && pin.meta.achievementsQuiet.includes("pin-first") && profiles.getActive().achievements.includes("pin-first"), "a pin made between runs is added quietly, not listed on a run's card");
}

console.log("\nQ. achievements judged on the run being saved");
{
  const codec = await mod("src/assets/js/share/codec.js");
  const src = readFileSync(resolve(ROOT, "src/assets/js/engine/session-recorder.js"), "utf8");
  chk(codec.MARK_BACKSPACE === String.fromCharCode(0x01) && codec.MARK_WORD_BACKSPACE === String.fromCharCode(0x02) && /String\.fromCharCode\(0x01\), String\.fromCharCode\(0x02\)/.test(src),
    "the recorder counts Backspace by the keystroke log's own marks (share/codec.js)");
  fresh();
  const fox = "the quick brown fox jumps over the lazy dog and keeps running past the old barn door until the sun goes down";
  const keys = [...fox].map((ch) => [ch, 90]);
  const a = recordSession(run({ target: fox, endCursor: fox.length, chars: fox.length, correctChars: fox.length, errors: 0, accuracy: 100, keylog: keys }), null);
  chk(["easter-fox", "fox-pangram", "no-backspace-100"].every((id) => a.meta.achievementsEarned.includes(id)), "typing the classic pangram cleanly, 100 characters with no Backspace, earns The lazy dog, Quick brown fox and First take", a.meta.achievementsEarned.join(","));
  const { PANGRAMS } = await mod("src/assets/js/engine/achievements.js");
  chk(JSON.stringify(PANGRAMS) === JSON.stringify(JSON.parse(readFileSync(resolve(ROOT, "src/data/pangrams.json"), "utf8"))), "Quick brown fox knows the site's pangram list (src/data/pangrams.json)", PANGRAMS.length + " pangrams");
  const A = (id) => ALL_ACHIEVEMENTS.find((x) => x.id === id);
  const longText = "every letter: zebra quiz jog vex fix pack my bowl with dozen liquor kites under the hymn";
  chk(new Set(longText.replace(/[^a-z]/g, "")).size === 26 && !A("fox-pangram").run({ typedText: longText, errors: 0 }), "a text with every letter that holds no pangram of the list does not earn Quick brown fox");
  chk(A("fox-pangram").run({ typedText: "Sphinx of black quartz, judge my vow.", errors: 0 }) && !A("fox-pangram").run({ typedText: "Sphinx of black quartz, judge my vow.", errors: 1 }), "a pangram of the list typed cleanly earns it; with one error it does not");
  chk(A("alphabet-word").run({ typedText: "a b c d e f g h i j k l m n o p q r s t u v w x y z" }) && !A("alphabet-word").run({ typedText: longText + " " + "abc defg hij klm nop qrs tuv wx yz".replace(/ /g, " the ") }), "Whole alphabet asks for a to z in a row, not every letter somewhere");
  const { quoteAuthorsSource } = await mod("scripts/build-quote-authors.mjs");
  chk(quoteAuthorsSource() === readFileSync(resolve(ROOT, "src/assets/js/engine/quote-authors.js"), "utf8"), "Curator's authors (engine/quote-authors.js) are those of src/data/quotes.json: run node scripts/build-quote-authors.mjs after a quote changes");
  const stored = profiles.getActive().sessions[0];
  chk(!("typedText" in stored) && !("backspaces" in stored) && !("target" in stored), "and the saved run keeps neither the text nor the count", Object.keys(stored).join(","));
  fresh();
  const b = recordSession(run({ target: fox, endCursor: 12, chars: 120, keylog: [...keys.slice(0, 50), [codec.MARK_BACKSPACE, 80], ...keys.slice(50)] }), null);
  chk(!b.meta.achievementsEarned.some((id) => /easter-fox|fox-pangram|no-backspace-100/.test(id)), "a run stopped after twelve characters, with a Backspace, earns none of them", b.meta.achievementsEarned.join(","));
}

console.log("\nS. families and ladders (phase 3; plans/achievement-families.md)");
{
  const FM = await mod("src/assets/js/engine/achievement-families.js");
  const FMT = await mod("src/assets/js/engine/achievement-tiers.js");
  const AM = await mod("src/assets/js/engine/achievements.js");
  const { ALL_ACHIEVEMENTS: ALL, catalogFor: catFor, FIGURES } = AM;
  const { speedUnitOf, ruleText } = await mod("src/assets/js/util/speed-unit.js");
  void speedUnitOf;
  const groups = [...new Set(ALL.map((a) => a.group))];
  const famsOfGroup = (g) => FM.FAMILIES.filter((f) => f.groups.includes(g));
  chk(groups.every((g) => famsOfGroup(g).length === 1) && FM.FAMILIES.every((f) => f.groups.every((g) => groups.includes(g))),
    `every group of the catalog is in exactly one family, and each family names only groups that exist (${groups.length} groups, ${FM.FAMILIES.length} families)`, groups.filter((g) => famsOfGroup(g).length !== 1).join(","));
  chk(ALL.every((a) => FM.familyOfAchievement(a)) && FM.FAMILIES.length === 12, "every achievement belongs to a family; there are twelve (Duels and races since release 545, in the build with accounts only)", String(FM.FAMILIES.length));
  /* Ladders: each id exists once, in one ladder and one family, with two tiers or more. */
  const byIdAll = new Map(ALL.map((a) => [a.id, a]));
  const seenIds = new Map();
  const dupes = [], missing = [], split = [], odd = [];
  for (const l of FM.LADDERS) {
    if (l.ids.length < 2) odd.push(l.key);
    const fams = new Set();
    for (const id of l.ids) {
      const a = byIdAll.get(id);
      if (!a) { missing.push(id); continue; }
      if (seenIds.has(id)) dupes.push(id);
      seenIds.set(id, l.key);
      fams.add(FM.familyOfAchievement(a));
      if (a.secret || a.retired) odd.push(id);
    }
    if (fams.size !== 1) split.push(l.key);
  }
  chk(!missing.length && !dupes.length && !split.length && !odd.length, `${FM.LADDERS.length} ladders: every tier is in the catalog, in one ladder only, each ladder in one family, none of one tier, none hidden or retired`, JSON.stringify({ missing, dupes, split, odd }));
  /* Sets (release 360): each id exists once, in one set and in no ladder, each set in one family, two items or more, none hidden or retired. */
  {
    const inSet = new Map(), sMissing = [], sDupes = [], sSplit = [], sOdd = [], both = [];
    for (const t of FM.SETS) {
      if (t.ids.length < 2) sOdd.push(t.key);
      const fams = new Set();
      for (const id of t.ids) {
        const a = byIdAll.get(id);
        if (!a) { sMissing.push(id); continue; }
        if (inSet.has(id)) sDupes.push(id);
        inSet.set(id, t.key);
        if (seenIds.has(id) || FM.ladderOfId(id)) both.push(id);
        fams.add(FM.familyOfAchievement(a));
        if (a.secret || a.retired) sOdd.push(id);
        if (!FM.setOfId(id) || FM.setOfId(id).set !== t) sDupes.push(`${id} (lookup)`);
      }
      if (fams.size !== 1) sSplit.push(t.key);
    }
    chk(FM.SETS.length >= 8 && !sMissing.length && !sDupes.length && !sSplit.length && !sOdd.length && !both.length, `${FM.SETS.length} sets: every item is in the catalog, in one set only and in no ladder, each set in one family, none of one item, none hidden or retired`, JSON.stringify({ sMissing, sDupes, sSplit, sOdd, both }));
    /* Exactly one of ladder, set or single, for every achievement of both builds. */
    const kinds = ALL.filter((a) => !a.retired).map((a) => [a.id, (FM.ladderOfId(a.id) ? 1 : 0) + (FM.setOfId(a.id) ? 1 : 0)]);
    chk(kinds.every(([, k]) => k <= 1), `each of the ${kinds.length} achievements offered is in one ladder, one set, or neither (a single), never two`, kinds.filter(([, k]) => k > 1).map(([id]) => id).join());
    /* Set titles are short enough for one line at 320 px (proved in the browser in N); stage marks keep the course's order. */
    const stages = FM.SETS.find((t) => t.key === "stages");
    const stageNo = (id) => Number(/Stage (\d+)/.exec(byIdAll.get(id).name)?.[1] || (id === "lesson-stage-1" ? 1 : 0));
    chk(stages && stages.ids.every((id, i) => stageNo(id) === i + 1), "the course stages are marked in the course's order, stage 1 to the last", stages ? stages.ids.map(stageNo).join() : "none");
  }
  /* Tiers rise. A measured ladder carries each tier's figure; a ladder with no figure is read from the counts in its tiers' words. */
  const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10, twelve: 12, "twenty-five": 25, "one hundred": 100 };
  const countIn = (a) => {
    const d = /(\d[\d,]*(?:\.\d+)?)/.exec(a.desc);
    if (d) return Number(d[1].replace(/,/g, ""));
    const w = Object.keys(WORDS).sort((x, y) => y.length - x.length).find((k) => new RegExp(`\\b${k}\\b`, "i").test(a.desc));
    return w ? WORDS[w] : null;
  };
  /* Named tiers state no count of the same kind (Bronze to Diamond; a best speed after two counts of runs); their order is the order of the list. */
  const NAMED = new Set(["live-races", "duels-typed", "tiers", "rules", "modes", "boss", "boss-hard", "golf", "collections", "pins", "day-time", "monthly", "beaten", "missed", "game-time", "lessons", "books", "rounds", "ranked", "dictation", "daily", "langs", "layouts", "code-langs", "idioms", "poems", "quotes", "wordlists", "mods", "run-length", "run-end", ...["proverb", "riddle", "numbers", "morse", "blank", "math"].map((m) => `puzzle-${m}`)]);
  const falls = [];
  let measured = 0, counted = 0;
  for (const l of FM.LADDERS) {
    if (l.measure) {
      measured++;
      const v = l.ids.map((id) => FM.tierValue(l, id));
      if (v.some((x) => !(x > 0)) || v.some((x, i) => i && !(x > v[i - 1]))) falls.push(`${l.key}: ${v.join()}`);
    } else if (!NAMED.has(l.key)) {
      counted++;
      const v = l.ids.map((id) => countIn(byIdAll.get(id)));
      if (v.some((x) => x == null) || v.some((x, i) => i && x < v[i - 1])) falls.push(`${l.key}: ${v.join()}`);
    }
  }
  chk(!falls.length, `every ladder's tiers rise (${measured} by their figure, ${counted} by the counts in their words, ${NAMED.size} named and ordered by hand)`, falls.join(" | "));
  /* Nothing lost, nothing twice: the cards and singles of every family are the catalog. */
  const every = (accounts, holdAll) => {
    const list = catFor(accounts);
    const prof = { achievements: holdAll ? ALL.map((a) => a.id) : [], achievementDates: {} };
    const shown = AM.shownTo(list, prof);
    const fams = FM.familiesOf(shown, prof);
    const got = fams.flatMap((f) => [...f.cards.flatMap((c) => c.tiers.map((t) => t.a.id)), ...f.sets.flatMap((c) => c.items.map((x) => x.a.id)), ...f.singles.map((s) => s.a.id)]);
    const want = shown.map((a) => a.id);
    const inFam = fams.every((f) => f.cards.every((c) => c.tiers.every((t) => FM.familyOfAchievement(t.a) === f.id)) && f.sets.every((c) => c.items.every((x) => FM.familyOfAchievement(x.a) === f.id)) && f.singles.every((s) => FM.familyOfAchievement(s.a) === f.id));
    const sums = fams.every((f) => f.total === f.cards.reduce((n, c) => n + c.tiers.length, 0) + f.sets.reduce((n, c) => n + c.items.length, 0) + f.singles.length) && fams.reduce((n, f) => n + f.total, 0) === want.length;
    /* A set card's count is its own items': how many are earned, of how many, and the next is the first not earned. */
    const setCounts = fams.every((f) => f.sets.every((c) => c.done === c.items.filter((x) => x.earned).length && c.items.length >= 2 && c.next === c.items.findIndex((x) => !x.earned) && c.items.every((x) => x.earned === prof.achievements.includes(x.a.id))));
    const lost = want.filter((id) => !got.includes(id)), twice = got.filter((id, i) => got.indexOf(id) !== i);
    return { lost, twice, inFam, sums, setCounts, n: want.length, fams: fams.length, sets: fams.reduce((n, f) => n + f.sets.length, 0), cards: fams.reduce((n, f) => n + f.cards.length + f.sets.length + f.singles.length, 0) };
  };
  for (const accounts of [false, true]) for (const holdAll of [false, true]) {
    const r = every(accounts, holdAll);
    chk(!r.lost.length && !r.twice.length && r.inFam && r.sums && r.setCounts && r.sets === FM.SETS.length, `${accounts ? "with" : "without"} accounts, ${holdAll ? "a profile holding everything" : "a new profile"}: all ${r.n} achievements shown once, each in its own family (${r.fams} families, ${r.sets} sets, ${r.cards} cards and rows), each set's count its own items'`, JSON.stringify({ lost: r.lost.slice(0, 5), twice: r.twice.slice(0, 5), inFam: r.inFam, sums: r.sums, setCounts: r.setCounts, sets: r.sets }));
  }
  const off = every(false, false), on = every(true, false);
  chk(on.n > off.n && on.cards >= off.cards && off.fams === 11 && on.fams === 12, `the build with accounts shows its own extra (${on.n} against ${off.n}), and one family more, Duels and races (release 545): eleven without accounts, twelve with`, `${on.n} ${off.n} ${off.fams} ${on.fams}`);
  /* A ladder's tiers match the catalog's tests. */
  const dayList = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [new Date(Date.UTC(2026, 0, 1 + i * 2)).toISOString().slice(0, 10), { sessions: 1, timeMs: 6e4, chars: 100 }]));
  const prof = {
    wpm: (x) => ({ lifetime: { bestTestWpm: x }, sessions: [], daily: {} }),
    runs: (x) => ({ lifetime: { sessions: x }, sessions: [], daily: {} }),
    streak: (x) => ({ lifetime: { streakDays: x }, sessions: [], daily: {} }),
    level: (x) => ({ lifetime: {}, skill: { peak: x }, sessions: [], daily: {} }),
    chars: (x) => ({ lifetime: { chars: x }, sessions: [], daily: {} }),
    hours: (x) => ({ lifetime: { totalMs: x * 3600000 }, sessions: [], daily: {} }),
    days: (x) => ({ lifetime: {}, sessions: [], daily: dayList(x) }),
  };
  const mism = [];
  for (const l of FM.LADDERS.filter((x) => x.measure && prof[x.measure])) {
    for (const id of l.ids) {
      const a = byIdAll.get(id), v = FM.tierValue(l, id);
      const below = l.measure === "hours" ? v - 1 / 60 : v - 1;
      let ok = false;
      try { ok = a.test(prof[l.measure](v)) === true && (below < 0 || a.test(prof[l.measure](Math.max(0, below))) === false) && FIGURES[l.measure](prof[l.measure](v)) >= v; } catch (e) { ok = false; }
      if (!ok) mism.push(id);
    }
  }
  chk(!mism.length, "each tier of a measured ladder is earned at its figure and not just below it, and the figure the card counts reaches it", mism.join(","));
  /* Nearest goals: one for each ladder, the largest share first. */
  const near = FM.nearestTiers(shownList(), { lifetime: { bestTestWpm: 68, sessions: 458, streakDays: 6, chars: 400000 }, daily: {}, sessions: [], achievements: [] }, 3);
  chk(near.length === 3 && new Set(near.map((n) => n.card.ladder.key)).size === 3 && near.every((n, i) => !i || near[i - 1].share >= n.share) && near.every((n) => n.share < 1), "the three nearest goals: one for each ladder, the closest share of its next tier first", near.map((n) => `${n.card.ladder.key} ${n.tier.a.id} ${n.share.toFixed(2)}`).join(" | "));
  /* The results card's lines: one for each ladder, at its highest tier; a single by its name; three at most, in the families' order; N counts what they leave out. */
  const RL = FMT.runLines(["wpm-20", "wpm-30", "wpm-70", "streak-7", "first-session", "custom-text", "acc-95", "vol-1k"], "wpm");
  const famIx = (id) => FM.FAMILIES.findIndex((f) => f.id === FM.familyOfAchievement(ALL.find((a) => a.id === id)));
  chk(RL.lines.length === 3 && RL.lines[0].text === "Speed in a test: 70 wpm" && RL.lines[0].count === 3 && RL.lines.every((l) => !/a new tier/.test(l.text)) && RL.more >= 1 && RL.more === 8 - RL.lines.reduce((n, l) => n + l.count, 0),
    "the card's lines: the highest tier of a ladder (70 wpm), no \"a new tier\", three at most, and N more", JSON.stringify(RL));
  chk(FMT.runLines(["wpm-70"], "cps").lines[0].text === `Speed in a test: ${ruleText(70, "cps")}` && FMT.runLines(["custom-text"], "wpm").lines[0].text === ALL.find((a) => a.id === "custom-text").name && FMT.runLines([], "wpm").lines.length === 0,
    "a line is in the reader's speed unit; a single keeps its name; none earned, no line");
  const RA = FMT.runLines(["vol-1k", "streak-7", "wpm-20", "acc-95", "custom-text", "first-session"], "wpm", 99);
  chk(RA.lines.length >= 5 && RA.more === 0, "with room, every ladder and single is a line and nothing is left out", JSON.stringify(RA.lines.map((l) => l.text)));
  const orderIds = ["vol-1k", "streak-7", "acc-95", "wpm-20"];
  const ordered = FMT.runLines(orderIds, "wpm", 99).lines.map((l) => l.text);
  chk(ordered[0].startsWith("Speed") && ordered[1].startsWith("Best accuracy") && famIx("wpm-20") < famIx("acc-95") && famIx("acc-95") < famIx("streak-7") && famIx("streak-7") < famIx("vol-1k"), "the lines come in the families' order (Speed, Accuracy, Streaks, Volume)", JSON.stringify(ordered));
  function shownList() { return AM.shownTo(catFor(false), { achievements: [] }); }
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
      card: !(document.getElementById("tt-results") || { hidden: true }).hidden,
      sessions: (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || { sessions: [] }).sessions.length,
      lines: [...document.querySelectorAll("#tt-achievements .results__achievement-name")].map((e) => e.textContent.trim()),
    }));
    await ctx.close();
    return out;
  };
  const none = await attempt(0, 0);
  chk(none.failed === "" && none.sessions === 0 && !none.card, "Escape before typing: nothing to end, no card and nothing saved", JSON.stringify(none));
  const two = await attempt(2, 100);
  chk(/Too short to count/.test(two.heading), "and the card says why", two.heading);
  chk(two.failed === "short" && two.sessions === 0, "two keys then Escape: not saved", JSON.stringify(two));
  const real = await attempt(30, 6000);
  chk(!real.failed && real.sessions === 1, "thirty keys over six seconds then Escape: saved", JSON.stringify(real));
  /* Phase 3: the results card's tier line is proved in S (runLines) and in check-results-card (the first run is "Runs, 1 run: a new tier"). */

  /* M. Stats draws the families of the build's catalog (phase 3, the
     owner's decisions of December 9, 2026), at a phone's width and a
     computer's, with no error: eleven rows, closed until opened; a
     ladder is one card with its highest tier, date, next tier and
     progress; hidden achievements not yet earned stay hidden. */
  console.log("\nM. in a browser: Stats shows the families, with ladders, dates and progress");
  const FMq = await mod("src/assets/js/engine/achievement-families.js");
  const secrets = (list) => list.filter((a) => a.secret && !a.retired);
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
    const accounts = await p.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
    const profile = {
      lifetime: { sessions: 12, chars: 3000, correctChars: 2900, totalMs: 600000, bestTestWpm: 52, bestTestAcc: 98, streakDays: 1, lastDay: null },
      sessions: [{ id: "s_m1", at: new Date().toISOString(), mode: "poem", wpm: 52, raw: 54, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 30000, layout: "qwerty" }],
      achievements: ["first-session", "kind-poem", "game-first-round", "games-rounds-10", "wpm-20", "wpm-40", "wpm-50", "alphabet-word"],
      achievementDates: { "first-session": "2026-11-01T10:00:00.000Z", "kind-poem": "2026-11-20T10:00:00.000Z", "wpm-20": "2026-10-02T10:00:00.000Z", "wpm-50": "2026-11-12T10:00:00.000Z", "alphabet-word": "2026-11-25T10:00:00.000Z" },
    };
    await p.evaluate(async (prof) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => Object.assign(x, prof));
    }, profile);
    await p.goto(B + "/stats/#achievements-grid", { waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-grid .ach-group", { timeout: 15000 }).catch(() => {});
    const list = catalogFor(accounts);
    const fams = FMq.familiesOf(list.filter((a) => !a.retired || profile.achievements.includes(a.id)), profile);
    const tag = `${width} px, ${accounts ? "with" : "without"} accounts`;
    const got = await p.evaluate(() => ({
      fams: [...document.querySelectorAll("#achievements-grid > details.ach-group")].map((g) => ({
        id: g.dataset.family, open: g.open, count: (g.querySelector(".fam__line .ach__count > [aria-hidden]") || {}).textContent || "", said: (g.querySelector(".fam__line .visually-hidden") || {}).textContent || "", summary: g.firstElementChild.tagName, name: (g.querySelector(".fam__line .ach__name") || {}).textContent,
        icon: !!g.querySelector("summary .ach__medal svg"),
      })),
      total: (document.getElementById("achievements-count") || {}).textContent || "",
      note: (document.querySelector("#achievements-all .stats-section__note") || {}).textContent || "",
      noteEl: !!document.getElementById("achievements-groups"),
      wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    chk(got.fams.length === (accounts ? 12 : 11) && got.fams.length === fams.length && got.fams.every((g, i) => g.id === fams[i].id && g.name === fams[i].name && g.count === `${fams[i].earned}/${fams[i].total}` && g.said === `${fams[i].earned} of ${fams[i].total} earned` && g.summary === "SUMMARY" && g.icon),
      `${tag}: ${accounts ? "twelve" : "eleven"} family rows, each a disclosure (details and summary) with its icon and its count as "4/15" (and in words for a screen reader)`, JSON.stringify(got.fams.slice(0, 3)));
    chk(got.fams.every((g) => !g.open), `${tag}: every family is closed until opened`, got.fams.filter((g) => g.open).map((g) => g.id).join());
    chk(new RegExp(`of ${offered(list).length} earned$`).test(got.total.trim()) && got.note === "" && !got.noteEl, `${tag}: the count is the catalog's: ${got.total.trim()}; the Families heading carries no count of families (the eleven rows show it)`);
    chk(fams.reduce((n, f) => n + f.earned, 0) === Number(got.total.match(/\d+/)[0]), `${tag}: the families' earned counts add up to the page's count`, got.total);
    /* Opening a family: native disclosure; its state is the disclosure's. */
    await p.click('details[data-family="speed"] > summary');
    await p.waitForSelector('details[data-family="speed"][open] .lad[data-ladder="wpm"]');
    const card = await p.evaluate(() => {
      const c = document.querySelector('.lad[data-ladder="wpm"]');
      const g = document.querySelector('details[data-family="speed"]');
      const r = document.querySelector('.lad[data-ladder="rounds"] .lad__head');
      return {
        name: c.querySelector(".lad__head .ach__name").textContent, count: c.querySelector(".lad__head .ach__count > [aria-hidden]").textContent, said: c.querySelector(".lad__head .visually-hidden").textContent,
        tip: c.querySelector(".lad__head").getAttribute("data-tip"), focusable: c.querySelector(".lad__head").tabIndex === 0, group: !!c.querySelector(".lad__group"),
        next: c.querySelector(".lad__nexttext").textContent.trim(), prog: c.querySelector(".lad__next .ach__count > [aria-hidden]").textContent, progSaid: c.querySelector(".lad__next .visually-hidden").textContent,
        bars: [...c.querySelectorAll(".ach-meter")].map((m) => m.getAttribute("aria-hidden")), segs: c.querySelectorAll(".tm--seg").length, on: c.querySelectorAll(".tm--on").length, nextMark: c.querySelectorAll(".tm--next").length,
        date: new Date("2026-11-12T10:00:00.000Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        expanded: g.open, singles: [...g.querySelectorAll(".ach")].map((e) => e.dataset.id), reached: (() => { const k = c.cloneNode(true); k.querySelectorAll(".visually-hidden").forEach((e) => e.remove()); return /Reached/.test(k.textContent); })(),
        earlier: r ? r.getAttribute("data-tip") : "", lines: c.querySelectorAll(".lad__head, .lad__next, .tiers").length,
      };
    });
    chk(card.name === "Speed in a test" && !card.group && card.expanded && card.segs === 26 && card.on === 3 && card.nextMark === 1 && card.lines === 3, `${tag}: the speed ladder is one card of three lines (name and count, 26 marks, next): 3 earned, the next marked, no group word above it`, JSON.stringify(card).slice(0, 300));
    chk(card.count === "3/26" && card.said.startsWith("3 of 26 tiers earned.") && card.tip.startsWith(`Reached 50 wpm on ${card.date}.`) && card.tip.includes("Next: Hit 55 wpm") && card.focusable && !card.reached, `${tag}: its count is "3/26" (in words for a screen reader); the date reached and the condition are in a tooltip a keyboard reaches, not on the card`, JSON.stringify([card.count, card.said, card.tip, card.reached]));
    chk(card.next === "Next: 55 wpm" && card.prog === "52/55" && card.progSaid === "52 of 55 wpm" && card.bars.length === 1 && card.bars.every((b) => b === "true"), `${tag}: the last line names the next tier and its progress "52/55", with a slim bar`, JSON.stringify([card.next, card.prog, card.progSaid]));
    chk(/^Reached .* earlier\./.test(card.earlier), `${tag}: a tier earned before dates were kept says "earlier", with no date, in its tooltip`, card.earlier);
    chk(!card.singles.some((id) => FMq.ladderOfId(id)), `${tag}: a ladder's tiers are not repeated as single rows`, card.singles.filter((id) => FMq.ladderOfId(id)).join());
    /* An open family folds its unearned singles into one row, "N to earn", that opens to the list; earned singles stay listed. */
    const spd = fams.find((f) => f.id === "speed");
    const waitingIds = spd.singles.filter((x) => !x.earned && !(x.secret)).map((x) => x.a.id);
    const fold = await p.evaluate(() => {
      const g = document.querySelector('details[data-family="speed"]');
      const box = g.querySelector(".ach-fold__box");
      const rowOf = (id) => g.querySelector(`.ach[data-id="${id}"]`);
      return {
        label: box ? box.querySelector("summary").textContent.trim() : "", closed: box ? !box.open : null, folds: g.querySelectorAll(".ach-fold__box").length,
        listedOutside: [...g.querySelectorAll(".fam__body > .ach-list > .ach[data-id]")].map((e) => e.dataset.id), inside: box ? [...box.querySelectorAll(".ach[data-id]")].map((e) => e.dataset.id) : [],
        visibleBefore: box ? [...box.querySelectorAll(".ach[data-id]")].filter((e) => e.checkVisibility()).length : -1, one: !!rowOf,
      };
    });
    const earnedSpd = spd.singles.filter((x) => x.earned).map((x) => x.a.id);
    chk(fold.folds === 1 && fold.label === `${waitingIds.length} to earn` && fold.closed === true && fold.visibleBefore === 0 && fold.inside.join() === waitingIds.join(), `${tag}: Speed's ${waitingIds.length} singles not earned are one row, "${waitingIds.length} to earn", closed until opened`, JSON.stringify(fold).slice(0, 300));
    chk(fold.listedOutside.slice().sort().join() === earnedSpd.slice().sort().join() && !fold.listedOutside.some((id) => waitingIds.includes(id)), `${tag}: the singles earned stay listed outside the fold`, JSON.stringify([fold.listedOutside, earnedSpd]));
    await p.click('details[data-family="speed"] .ach-fold__row');
    const foldOpen = await p.evaluate(() => { const b = document.querySelector('details[data-family="speed"] .ach-fold__box'); return { open: b.open, shown: [...b.querySelectorAll(".ach[data-id]")].filter((e) => e.checkVisibility()).length }; });
    chk(foldOpen.open && foldOpen.shown === waitingIds.length, `${tag}: the fold opens to the list`, JSON.stringify(foldOpen));
    /* Earned and not earned in words beside every mark. */
    await p.click('details[data-family="exploration"] > summary');
    const words = await p.evaluate(() => ({
      singles: [...document.querySelectorAll("#achievements-grid .ach")].filter((e) => !e.classList.contains("ach--hidden") && !e.classList.contains("ach-fold__row")).every((e) => /^(Earned|Not earned yet\.)/.test(e.getAttribute("data-tip")) && e.querySelector(".visually-hidden").textContent.includes(e.getAttribute("data-tip").split(". ")[0]) && !e.querySelector(".ach__desc, .ach__when") && e.tabIndex === 0),
      dots: [...document.querySelectorAll("#achievements-grid .tiers--dots li")].every((li) => /: (earned|next|not earned)$/.test(li.querySelector(".visually-hidden").textContent.trim())),
      poem: (document.querySelector('.sm[data-id="kind-poem"]') || { getAttribute: () => "" }).getAttribute("data-tip"),
      marks: [...document.querySelectorAll("#achievements-grid .sm")].every((li) => /: (earned( .+)?|next|not earned)\. /.test(li.querySelector(".visually-hidden").textContent) && li.tabIndex === 0 && /^[^.]+\. /.test(li.getAttribute("data-tip")) && !/Not earned/.test(li.getAttribute("data-tip"))),
      text: document.getElementById("achievements-grid").textContent.includes("Not earned yet") ? [...document.querySelectorAll("#achievements-grid *")].some((e) => !e.children.length && !e.classList.contains("visually-hidden") && e.textContent.includes("Not earned yet")) : false,
    }));
    chk(words.singles && words.dots && words.marks && words.poem === "First poem. Earned November 20, 2026. Type a poem." && !words.text, `${tag}: a single is one line with a mark and its name; "Earned" with its date, and what it asks for, are in its tooltip and said to a screen reader, never drawn; every labeled dot says earned, next or not earned; a set's mark names its item, its date and what it asks for in its tooltip, and its state in words to a screen reader alone`, JSON.stringify(words));
    /* A set is one card (release 360): its name and "N/M"; a slim bar; a mark for each item; the first not earned named under them. Its count is its own items', and none of its items is a single row too. */
    const setsWant = fams.flatMap((f) => f.sets.map((c) => ({ key: c.set.key, title: c.set.title, done: c.done, n: c.items.length, ids: c.items.map((x) => x.a.id), on: c.items.filter((x) => x.earned).map((x) => x.a.id), next: c.next >= 0 ? c.items[c.next].a.name : null })));
    await p.evaluate(() => document.querySelectorAll("#achievements-grid details[data-family]").forEach((d) => { d.open = true; }));
    const setsGot = await p.evaluate(() => [...document.querySelectorAll("#achievements-grid .set[data-set]")].map((c) => ({
      key: c.dataset.set, title: c.querySelector(".lad__head .ach__name").textContent, count: c.querySelector(".lad__head .ach__count > [aria-hidden]").textContent, said: c.querySelector(".lad__head .ach__count .visually-hidden").textContent,
      ids: [...c.querySelectorAll(".sm")].map((m) => m.dataset.id), on: [...c.querySelectorAll(".sm--on")].map((m) => m.dataset.id), nextMarks: c.querySelectorAll(".sm--next").length,
      next: (c.querySelector(".lad__nexttext") || {}).textContent || null, bars: [...c.querySelectorAll(".ach-meter")].map((b) => b.getAttribute("aria-hidden")),
      lines: c.querySelectorAll(":scope > *").length, single: [...c.querySelectorAll(".sm")].some((m) => document.querySelector(`.ach[data-id="${m.dataset.id}"]`)),
    })));
    const setBad = setsWant.filter((w) => {
      const g = setsGot.find((x) => x.key === w.key);
      return !g || g.title !== w.title || g.count !== `${w.done}/${w.n}` || g.said !== `${w.done} of ${w.n} earned` || g.ids.join() !== w.ids.join() || g.on.join() !== w.on.join() || g.on.length !== w.done
        || (w.next ? g.next !== `Next: ${w.next}` || g.nextMarks !== 1 || g.lines !== 4 : g.next !== null || g.nextMarks !== 0 || g.lines !== 3) || g.bars.length !== 1 || g.bars[0] !== "true" || g.single;
    });
    const firsts = setsGot.find((x) => x.key === "firsts");
    chk(setsGot.length === setsWant.length && setsWant.length >= 8 && !setBad.length && firsts && firsts.count === "1/15" && firsts.next === "Next: First idiom",
      `${tag}: ${setsGot.length} sets are one card each ("1/15" for the firsts, with one poem): the count is its own marks', said in words; one slim bar; the first not earned named; no item repeated as a single`, JSON.stringify({ setBad: setBad.map((w) => w.key), got: setsGot.filter((g) => setBad.some((w) => w.key === g.key)).slice(0, 2) }));
    await p.evaluate(() => document.querySelectorAll("#achievements-grid details[data-family]").forEach((d) => { d.open = ["speed", "exploration"].includes(d.dataset.family); }));
    /* Hidden stays hidden. */
    await p.click('details[data-family="special"] > summary');
    const hid = await p.evaluate(() => {
      const g = document.getElementById("achievements-grid");
      return { html: g.innerHTML, line: [...g.querySelectorAll('details[data-family="special"] .ach--hidden .ach__name')].map((e) => e.textContent) };
    });
    const sec = secrets(list), leftN = sec.filter((a) => !profile.achievements.includes(a.id)), specialLeft = fams.find((f) => f.id === "special").hidden;
    const leaked = leftN.filter((a) => hid.html.includes(a.name) || hid.html.includes(`"${a.id}"`) || hid.html.includes(a.desc.replace(/"/g, "&quot;")));
    chk(!leaked.length, `${tag}: no unearned hidden achievement's name, id or words is anywhere in the page`, leaked.map((a) => a.id).join());
    chk(hid.line.length === 1 && hid.line[0] === `${specialLeft} hidden left`, `${tag}: they are folded into one line with the count left (${specialLeft})`, JSON.stringify(hid.line));
    chk(hid.html.includes("Whole alphabet") && hid.html.includes('data-id="alphabet-word"'), `${tag}: a hidden one that is earned shows like any other`);
    chk(got.wide <= 0, `${tag}: no sideways scroll`, String(got.wide));
    chk(errors.length === 0, `${tag}: no console error`, errors.slice(0, 3).join(" | "));
    /* A family left open is open on the next visit (this browser). */
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-grid .ach-group");
    const kept = await p.evaluate(() => [...document.querySelectorAll("#achievements-grid details[data-family][open]")].map((d) => d.dataset.family).sort().join());
    chk(kept === "exploration,special,speed", `${tag}: the families left open are open again on the next visit`, kept);
    await ctx.close();
  }

  /* N. One line everywhere (the owner, December 9, 2026: "nothing running to two lines on a card or row"; text is never cut off). With every family open, no name, count or next-tier line wraps at 390 or 1440 px, in either theme; at 320 a name may wrap but nothing is clipped. */
  console.log("\nN. in a browser: no card name, row name or count wraps to a second line");
  for (const accounts of [null]) for (const scheme of ["light", "dark"]) for (const width of [320, 390, 1440]) {
    void accounts;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", colorScheme: scheme });
    const p = await ctx.newPage();
    await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      const all = (await import("/assets/js/engine/achievements.js")).ACHIEVEMENTS.map((a) => a.id);
      m.updateActive((x) => Object.assign(x, { achievements: all.filter((_, i) => i % 3 === 0), lifetime: { sessions: 458, chars: 412000, totalMs: 73440000, bestTestWpm: 68, streakDays: 6 } }));
    });
    await p.goto(B + "/stats/#achievements-grid", { waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-grid .ach-group", { timeout: 15000 });
    await p.evaluate(() => document.querySelectorAll("#achievements-grid details").forEach((d) => { d.open = true; }));
    await p.waitForTimeout(200);
    const r = await p.evaluate(() => {
      const sel = "#achievements-next .ach__name, #achievements-next .ach__count, #achievements-grid .ach__name, #achievements-grid .ach__count, #achievements-grid .lad__nexttext, #achievements-grid .tm--dot > span";
      const bad = [], clipped = [], setWrapped = [];
      let sets = 0;
      /* A set's name and count are one line at every width, 320 px too (release 360). */
      for (const e of document.querySelectorAll("#achievements-grid .set .lad__head .ach__name, #achievements-grid .set .lad__head .ach__count")) {
        sets++;
        const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.3;
        if (Math.round(e.getBoundingClientRect().height / lh) > 1) setWrapped.push(e.textContent.trim());
      }
      let n = 0;
      for (const e of document.querySelectorAll(sel)) {
        if (!e.getClientRects().length) continue;
        n++;
        const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.3;
        const lines = Math.round(e.getBoundingClientRect().height / lh);
        if (lines > 1) bad.push(`${e.textContent.trim().slice(0, 40)} (${lines})`);
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") clipped.push(e.textContent.trim().slice(0, 40));
      }
      return { n, bad, clipped, sets, setWrapped, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    const tag = `${width} px, ${scheme}`;
    chk(r.sets >= 16 && !r.setWrapped.length, `${tag}: no set's name or count wraps (${r.sets / 2} sets)`, JSON.stringify(r.setWrapped));
    chk(r.n > 100 && r.wide <= 0 && !r.clipped.length && (width === 320 || !r.bad.length), `${tag}: ${r.n} names, counts and next lines checked: ${width === 320 ? "none clipped, none past the edge (a name may wrap here)" : "every one is a single line"}`, JSON.stringify({ bad: r.bad.slice(0, 8), nbad: r.bad.length, clipped: r.clipped.slice(0, 4), wide: r.wide }));
    await ctx.close();
  }

  /* A new visitor: nothing earned, and the page still has a use. */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(B + "/stats/#achievements-grid", { waitUntil: "networkidle" });
    await p.waitForSelector("#achievements-grid .ach-group", { timeout: 15000 }).catch(() => {});
    const nv = await p.evaluate(() => ({
      next: [...document.querySelectorAll("#achievements-next .ach-next__row")].map((r) => r.dataset.id),
      goals: [...document.querySelectorAll("#achievements-next .ach-next__row")].map((r) => `${r.querySelector(".ach__name").textContent}|${(r.querySelector(".ach__count > [aria-hidden]") || {}).textContent || ""}`),
      shown: !document.getElementById("achievements-next-section").hidden,
      fams: document.querySelectorAll("#achievements-grid > details.ach-group").length,
      api: !!document.querySelector('meta[name="gt-api"]'),
      count: (document.getElementById("achievements-count") || {}).textContent.trim(),
    }));
    chk(nv.shown && nv.next.join() === "first-session,lesson-first,wpm-20" && nv.fams === (nv.api ? 12 : 11) && /^0 of \d+ earned$/.test(nv.count), "a new visitor: Next up is the three first goals (a first run, a first lesson, 20 wpm), and the eleven families (twelve with accounts, release 545)", JSON.stringify(nv));
    chk(nv.goals[0] === "1 run|0/1" && nv.goals[2] === "20 wpm in a test|0/20" && /\|$/.test(nv.goals[1]), "a new visitor: the goals are written short, with their counts (\"1 run\" 0/1, \"20 wpm in a test\" 0/20)", JSON.stringify(nv.goals));
    chk(errors.length === 0, "a new visitor: no error", errors.join(" | "));
    await ctx.close();
  }

  /* R. A Star Shooter round on a long history, as in the owner's report. */
  console.log("\nR. in a browser: a Star Shooter round lists only what it earned");
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await p.goto(B + "/practice/star-shooter/?mode=classic", { waitUntil: "load" });
    const seed = historyProfile();
    const accounts = await p.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
    await p.evaluate(async (prof) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => Object.assign(x, prof)); }, seed);
    await p.goto(B + "/practice/star-shooter/?mode=classic", { waitUntil: "load" });
    const proved = (await p.evaluate(async () => { const m = await import("/assets/js/engine/achievements.js"); const pr = await import("/assets/js/profiles.js"); return [...m.passing(pr.getActive())]; }));
    await p.evaluate(() => { window.__ttGameRate = 3; });
    await p.click("#game-start");
    const t0 = Date.now();
    while (Date.now() - t0 < 8000) {
      const s = await p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
      if (!s || s.state !== "play") { await p.waitForTimeout(50); if (s && s.state === "end") break; continue; }
      const rock = s.target ? s.rocks.find((x) => x.text === s.target) : s.rocks.slice().sort((x, y) => y.p - x.p)[0];
      const text = rock ? (s.target ? rock.text.slice(s.buffer.length) : rock.text) : "";
      if (text) await p.keyboard.type(text, { delay: 10 }); else await p.waitForTimeout(60);
      if ((s.right || 0) >= 40) break;
    }
    if ((await p.evaluate(() => window.__ttGame.state)) === "play") { await p.keyboard.press("Escape"); await p.waitForTimeout(300); await p.click("#gx-quit"); }
    await p.waitForFunction(() => window.__ttGame && window.__ttGame.state === "end", null, { timeout: 20000 }).catch(() => {});
    const out = await p.evaluate(() => ({
      names: [...document.querySelectorAll("#gx-end-ach li strong")].map((x) => x.textContent),
      quiet: document.getElementById("gx-end-quiet") && !document.getElementById("gx-end-quiet").hidden ? document.getElementById("gx-end-quiet").textContent : "",
      link: (document.querySelector("#gx-end-quiet a") || {}).getAttribute ? document.querySelector("#gx-end-quiet a").getAttribute("href") : "",
      held: (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).achievements || [],
    }));
    const list = catalogFor(accounts);
    const gameNames = new Set(list.filter((a) => /^(Games|Star Shooter)$/.test(a.group)).map((a) => a.name));
    chk(out.names.length >= 1 && out.names.every((n) => gameNames.has(n)), "the card lists only achievements of the games", out.names.join(", "));
    chk(proved.length >= 15 && out.quiet === quietLine(proved.length) && out.link === "/stats/#achievements", `and one line for the ${proved.length} the history had earned, with a link to Achievements`, out.quiet);
    chk(proved.every((id) => out.held.includes(id)), "each of them is held", proved.filter((id) => !out.held.includes(id)).join(","));
    chk(errors.length === 0, "no console error", errors.slice(0, 3).join(" | "));
    await ctx.close();
  }
  await browser.close();
}

/* ---- A run that earns nothing (engine/paid.js) ---- */
{
  console.log("\n## A run that earns nothing");
  const { paidView, uncounted } = await import("../src/assets/js/engine/paid.js");
  const A = await import("../src/assets/js/engine/achievements.js"), M = await import("../src/assets/js/engine/missions.js"), D = await import("../src/assets/js/engine/depot.js"), F = await import("../src/assets/js/util/format.js");
  const at = new Date(), day = F.localDayIso(at), hour = F.localHourKey(at);
  const run = (o = {}) => ({ id: "r1", at: at.toISOString(), mode: "words", wpm: 70, acc: 100, ms: 60000, chars: 500, correctChars: 500, noBest: "ranked", rb: "words-50", ...o });
  const of = (...runs) => {
    const sum = (k) => runs.reduce((n, r) => n + r[k], 0), n = runs.length;
    const b = { sessions: n, timeMs: sum("ms"), chars: sum("chars"), ranked: n, perfect: n };
    return { sessions: runs, lifetime: { sessions: n, chars: sum("chars"), correctChars: sum("correctChars"), totalMs: sum("ms"), bestTestWpm: 0, bestTestAcc: 0 }, daily: { [day]: b }, hourly: { [hour]: { sessions: n, timeMs: sum("ms"), chars: sum("chars") } }, achievements: [], depot: {} };
  };
  const plain = of(run()), marked = of(run({ un: 1 })), both = of(run({ id: "r2" }), run({ un: 1, chars: 90000, correctChars: 90000, ms: 5400000 }));
  chk(paidView(plain) === plain && A.passing(plain).size > 0, "a profile with none is read as it is", [...A.passing(plain)].join(","));
  chk(A.passing(marked).size === 0 && A.evaluate(marked, null).unlocked.length === 0, "a marked run proves no achievement, then or later", [...A.passing(marked)].join(","));
  chk(JSON.stringify([...A.passing(both)].sort()) === JSON.stringify([...A.passing(plain)].sort()), "and adds nothing to a day with a run that counts", [...A.passing(both)].filter((x) => !A.passing(plain).has(x)).join(","));
  const seen = (p) => { const x = M.indexProfile(p).days.get(day); return [x.runs - x.short, x.words, x.minutes, x.ranked]; };
  chk(JSON.stringify(seen(both)) === JSON.stringify(seen(plain)) && M.indexProfile(both).sorted.length === 1, "nor to a mission", JSON.stringify([seen(both), seen(plain)]));
  chk(M.indexProfile(both, { all: true }).sorted.length === 2 && D.ledgerOf(marked).earnedTotal === 0 && D.dropFor(marked, marked.sessions[0], { newBest: true }) === null && D.dropFor(plain, plain.sessions[0], { newBest: true }) !== null, "it brings no coins and no drop, a report still counts it, and the day's drop waits for the next run");
  chk(marked.daily[day].sessions === 1 && marked.lifetime.chars === 500 && paidView(marked).daily[day].sessions === 1, "the profile itself is not changed, and the day still counts for the streak");
  const RC = await import("../src/assets/js/engine/race-coins.js");
  chk(RC.raceIdsEarned(of(run({ vs: "live" }))).size === 1 && RC.raceIdsEarned(of(run({ vs: "live", un: 1 }))).size === 0, "nor a live race's coins");
  chk(["bot", "bot_even", "copied", "too_quick"].every(uncounted) && ["accuracy", "short", "stopped", "settings", "posting_off", "ticket_expired", "mismatch", "speed", "offline", undefined].every((r) => !uncounted(r)), "only a run that was not typed, or not by this person, is marked");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
