#!/usr/bin/env node
/* XP, levels and the public summary, held to their numbers (M4).

   No browser: a localStorage stand-in and the real xp.js, profiles.js,
   session-recorder.js and public-summary.js.

   Why a gate at all for a points system: XP becomes public the moment
   somebody turns a public profile on, and it is computed in the browser
   where nothing on the server can check it. So the rule has to be
   exactly the one the design states and the privacy page describes,
   and the recorder has to add it in exactly the cases the design says
   and no others. Each section says which promise it holds.

     A. levelFor: level L needs 49 (L - 1) + 100 XP to reach L + 1. The
        closed form is checked against a plain loop, including at the
        server's ceiling of 1e9 XP.
     B. xpForRun: round(correctChars / 5 * accuracy), times
        1 + min(streak, 100) / 100, plus 50 for the first run of a local
        day. Failed and suspect runs earn nothing; a run with nothing
        correct earns no bonus.
     C. The streak a run belongs to, read one run early.
     D. The recorder: it adds the run's XP to lifetime.xp and
        daily[day].xp, pays the bonus once a day, adds nothing for a
        suspect run, a failed run, or a run the browser had no room to
        save, and leaves a day with no XP without an `xp` key.
     E. The public summary: exactly the keys the design lists, numbers
        only, the right bests, the last 365 days, a streak that is still
        true today, and never the profile's name.

   Usage: node scripts/check-xp.mjs      (npm run xp) */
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

/* ---- a localStorage that can be made to refuse ---- */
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

const xpMod = await mod("src/assets/js/engine/xp.js");
const { xpForRun, xpBreakdown, levelFor, xpToNext, streakForRun, DAILY_BONUS } = xpMod;
const { localDayIso } = await mod("src/assets/js/util/format.js");
const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const { buildSummary, currentStreak, MAX_BESTS } = await mod("src/assets/js/engine/public-summary.js");

const dayOff = (now, n) => localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));

/* ------------------------------------------------------------------ */
console.log("\n## A. Levels");
{
  // The rule, as a loop: the oracle the closed form must agree with.
  const oracle = (xp) => {
    let level = 1, left = xp;
    while (left >= xpToNext(level)) { left -= xpToNext(level); level++; }
    return { level, into: left, needed: xpToNext(level) };
  };
  chk(xpToNext(1) === 100 && xpToNext(2) === 149 && xpToNext(10) === 541, "level L needs 49 (L - 1) + 100 to reach L + 1", [xpToNext(1), xpToNext(2), xpToNext(10)].join(","));
  chk(same(levelFor(0), { level: 1, into: 0, needed: 100 }), "0 XP is level 1, 0 of 100", JSON.stringify(levelFor(0)));
  chk(same(levelFor(99), { level: 1, into: 99, needed: 100 }), "99 XP is still level 1");
  chk(same(levelFor(100), { level: 2, into: 0, needed: 149 }), "100 XP is level 2, exactly", JSON.stringify(levelFor(100)));
  chk(same(levelFor(249), { level: 3, into: 0, needed: 198 }), "249 XP is level 3, exactly", JSON.stringify(levelFor(249)));
  chk(same(levelFor(248), { level: 2, into: 148, needed: 149 }), "248 XP is one short of it");
  let bad = null;
  for (let xp = 0; xp < 60000 && !bad; xp++) if (!same(levelFor(xp), oracle(xp))) bad = xp;
  chk(bad === null, "the closed form agrees with the loop for every total up to 60,000", bad === null ? "" : `${bad}: ${JSON.stringify(levelFor(bad))} vs ${JSON.stringify(oracle(bad))}`);
  // Level boundaries far out, where floating point would slip first.
  const reach = (L) => 100 * (L - 1) + (49 * (L - 1) * (L - 2)) / 2;
  let edge = null;
  for (const L of [500, 1000, 2500, 5000, 6000, 6389, 6390]) {
    for (const d of [-1, 0, 1]) {
      const got = levelFor(reach(L) + d);
      const want = d < 0 ? L - 1 : L;
      if (got.level !== want || got.into < 0 || got.into >= got.needed) edge = `${L}${d}: ${JSON.stringify(got)}`;
    }
  }
  chk(edge === null, "and at level boundaries thousands of levels deep, one XP either side", edge || "");
  const top = levelFor(1e9);
  chk(top.level > 6000 && top.level <= 10000 && top.into < top.needed, "1e9 XP (the server's ceiling) lands under its level ceiling of 10,000", JSON.stringify(top));
  chk(same(levelFor(-5), levelFor(0)) && same(levelFor("x"), levelFor(0)) && same(levelFor(100.9), levelFor(100)), "garbage, negatives and fractions are read as what they could honestly be");
}

/* ------------------------------------------------------------------ */
console.log("\n## B. What a run earns");
{
  const now = new Date(2026, 5, 10, 14, 0, 0);
  const today = localDayIso(now), yest = dayOff(now, -1);
  const run = (over = {}) => ({ mode: "time", duration: 30, wpm: 60, accuracy: 96, correctChars: 250, ...over });
  const fresh = { lifetime: { streakDays: 0, lastDay: null }, daily: {} };
  const b = xpBreakdown(run(), fresh, now);
  chk(b.base === 48, "base is round(correctChars / 5 * accuracy): 250 / 5 * 0.96 = 48", b.base);
  chk(b.streakDays === 1 && b.multiplier === 1.01, "a first day is a one-day streak: x1.01", `${b.streakDays} ${b.multiplier}`);
  chk(b.bonus === DAILY_BONUS && DAILY_BONUS === 50, "the first run of the day earns the bonus of 50", b.bonus);
  chk(b.xp === Math.round(48 * 1.01) + 50 && xpForRun(run(), fresh, now) === b.xp, "xp = round(base * multiplier) + bonus = 98", b.xp);

  const later = { lifetime: { streakDays: 1, lastDay: today }, daily: { [today]: { sessions: 1, xp: 98 } } };
  const b2 = xpBreakdown(run(), later, now);
  chk(b2.bonus === 0 && b2.xp === 48, "the second run that day earns no bonus", JSON.stringify(b2));

  const streak = { lifetime: { streakDays: 9, lastDay: yest }, daily: { [yest]: { sessions: 2, xp: 120 } } };
  const b3 = xpBreakdown(run(), streak, now);
  chk(b3.streakDays === 10 && b3.multiplier === 1.1 && b3.xp === Math.round(48 * 1.1) + 50, "a run the day after extends the streak: 10 days is x1.10", JSON.stringify(b3));

  const long = { lifetime: { streakDays: 250, lastDay: today }, daily: { [today]: { sessions: 1, xp: 5 } } };
  const b4 = xpBreakdown(run(), long, now);
  chk(b4.multiplier === 2 && b4.xp === 96, "the multiplier stops at 2x, at 100 days", JSON.stringify(b4));

  const broken = { lifetime: { streakDays: 40, lastDay: dayOff(now, -3) }, daily: {} };
  chk(xpBreakdown(run(), broken, now).multiplier === 1.01, "a broken streak is not paid at the rate it had", xpBreakdown(run(), broken, now).multiplier);

  chk(xpForRun(run({ failed: { reason: "master" } }), fresh, now) === 0, "a failed run earns nothing");
  chk(xpForRun(run({ suspect: true }), fresh, now) === 0, "a suspect run earns nothing, bonus included");
  chk(xpForRun(null, fresh, now) === 0, "no run earns nothing");
  const empty = xpBreakdown(run({ correctChars: 0 }), fresh, now);
  chk(empty.xp === 0 && empty.bonus === 0, "a run with nothing correct earns no bonus either", JSON.stringify(empty));
  const suspectFirst = { lifetime: { streakDays: 1, lastDay: today }, daily: { [today]: { sessions: 1 } } };
  chk(xpBreakdown(run(), suspectFirst, now).bonus === 50, "a day whose only run so far earned nothing still has its bonus to give");
  chk(xpForRun(run({ accuracy: 140 }), later, now) === Math.round(50 * 1.01) && xpForRun(run({ accuracy: -3 }), later, now) === 0 && xpForRun(run({ correctChars: -10 }), later, now) === 0,
    "accuracy and counts are clamped: no more than a perfect run, never negative");
  const speed = xpForRun(run({ wpm: 150 }), later, now) === xpForRun(run({ wpm: 20 }), later, now);
  chk(speed, "speed does not enter into it: the same correct characters at the same accuracy earn the same");
}

/* ------------------------------------------------------------------ */
console.log("\n## C. The streak a run belongs to");
{
  const now = new Date(2026, 0, 1, 0, 30, 0); // just after local midnight, on a year boundary
  chk(streakForRun({ lifetime: { streakDays: 4, lastDay: localDayIso(now) } }, now) === 4, "same day: the streak as it stands");
  chk(streakForRun({ lifetime: { streakDays: 4, lastDay: "2025-12-31" } }, now) === 5, "yesterday, across a year boundary: one more");
  chk(streakForRun({ lifetime: { streakDays: 4, lastDay: "2025-12-30" } }, now) === 1, "any longer gap: a new streak of one");
  chk(streakForRun({}, now) === 1 && streakForRun(null, now) === 1, "no history: one");
  chk(streakForRun({ lifetime: { streakDays: 0, lastDay: localDayIso(now) } }, now) === 1, "a same-day profile with a zero on it still counts the day it is in");
}

/* ------------------------------------------------------------------ */
console.log("\n## D. The recorder");
{
  store.clear();
  storage.migrate();
  profiles.getActive();
  const today = localDayIso(new Date());
  const result = (over = {}) => ({ mode: "time", duration: 30, wpm: 60, raw: 62, accuracy: 96, consistency: 80, chars: 260, correctChars: 250, errors: 10, ms: 30000, target: "the quick", ...over });

  const r1 = recordSession(result(), null);
  let p = profiles.getActive();
  chk(r1.saved && r1.meta.xp && r1.meta.xp.xp === 98 && r1.meta.xp.bonus === 50, "the first run today earns 98, bonus included, and the card is told", JSON.stringify(r1.meta.xp));
  chk(p.lifetime.xp === 98 && p.daily[today].xp === 98, "lifetime.xp and daily[today].xp both hold it", `${p.lifetime.xp} ${JSON.stringify(p.daily[today])}`);
  chk(r1.meta.xp.total === 98 && r1.meta.xp.level.level === 1 && r1.meta.xp.levelBefore.level === 1, "the card is told the total and the level before and after");

  const r2 = recordSession(result(), null);
  p = profiles.getActive();
  chk(r2.meta.xp.xp === 48 && r2.meta.xp.bonus === 0, "the second run today earns no bonus", JSON.stringify(r2.meta.xp));
  chk(p.lifetime.xp === 146 && p.daily[today].xp === 146, "and adds to both totals", `${p.lifetime.xp} ${p.daily[today].xp}`);
  chk(r2.meta.xp.level.level === 2 && r2.meta.xp.levelBefore.level === 1, "crossing 100 is a level up the card can say", JSON.stringify(r2.meta.xp.level));

  const r3 = recordSession(result({ suspect: true }), null);
  p = profiles.getActive();
  chk(r3.saved && r3.meta.xp && r3.meta.xp.xp === 0, "a suspect run is recorded and earns 0", JSON.stringify(r3.meta.xp));
  chk(p.lifetime.xp === 146 && p.daily[today].xp === 146 && p.lifetime.sessions === 3, "nothing is added for it, though it is listed", `${p.lifetime.xp} ${p.lifetime.sessions}`);

  const r4 = recordSession(result({ failed: { reason: "master" } }), null);
  chk(r4.meta && !r4.meta.xp && profiles.getActive().lifetime.xp === 146, "a failed run is not recorded and earns nothing");

  // A run the browser had no room for.
  const realSet = store.setItem.bind(store);
  const before = store.getItem("tt:profiles");
  store.setItem = (k, v) => { if (k === "tt:profiles") { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return realSet(k, v); };
  const r5 = recordSession(result({ correctChars: 5000 }), null);
  store.setItem = realSet;
  chk(r5.saved === false && r5.meta.xp === null, "a run with no room to save is told no XP", JSON.stringify(r5.meta));
  chk(store.getItem("tt:profiles") === before && profiles.getActive().lifetime.xp === 146, "and none is stored");

  // A day that only ever had suspect runs: no `xp` key on it.
  store.clear();
  storage.migrate();
  profiles.getActive();
  recordSession(result({ suspect: true }), null);
  p = profiles.getActive();
  chk((!p.daily || !p.daily[today] || !("xp" in p.daily[today])) && !("xp" in p.lifetime), "a day and a lifetime that earned nothing carry no xp key (the shape the sync fold keeps)", JSON.stringify(p.daily && p.daily[today]));
  /* Owner's decision, 15 October: a suspect run counts toward nothing,
     and that includes the day of activity a streak is worked out from. */
  chk(!p.daily || !p.daily[today], "a suspect run makes no day of activity, so it can make no streak", JSON.stringify(p.daily && p.daily[today]));
  const r6 = recordSession(result(), null);
  chk(r6.meta.xp.bonus === 50, "and the first run that day that does earn something still gets the bonus");
}

/* ------------------------------------------------------------------ */
console.log("\n## E. The public summary");
{
  const now = new Date(2026, 5, 10, 12, 0, 0);
  const today = localDayIso(now);
  const daily = {};
  daily[today] = { sessions: 3, timeMs: 1, chars: 1, xp: 10 };
  daily[dayOff(now, -1)] = { sessions: 1, timeMs: 1, chars: 1 };
  daily[dayOff(now, -364)] = { sessions: 2, timeMs: 1, chars: 1 };
  daily[dayOff(now, -365)] = { sessions: 9, timeMs: 1, chars: 1 };
  daily[dayOff(now, 1)] = { sessions: 9, timeMs: 1, chars: 1 };
  daily[dayOff(now, -5)] = { sessions: 0, timeMs: 0, chars: 0 };
  /* Bests per setup (engine/test-rules.js): several setups at one
     length, an assisted one, a quote, and keys that are not a timed or
     word test of up to four digits. */
  const k = (kl, rule = "standard", list = "en-1k", extras = "-", layout = "qwerty") => `${kl}|${list}|${extras}|${rule}|${layout}`;
  const testBests = {
    [k("time:60")]: { wpm: 81.25, acc: 97.4, at: "2026-06-01T00:00:00.000Z" },
    [k("time:60", "expert", "en-5k", "p")]: { wpm: 70, acc: 99, at: "2026-06-02T00:00:00.000Z" },
    [k("time:60", "assisted")]: { wpm: 120, acc: 99, at: "2026-06-03T00:00:00.000Z" },
    [k("time:15")]: { wpm: 90, acc: 95, at: "x" },
    [k("words:50", "standard", "en-1k", "-", "dvorak")]: { wpm: 77, acc: 99, at: "x" },
    "quote:short|-|-|standard|qwerty": { wpm: 70, acc: 96, at: "x" },
    [k("time:9999")]: { wpm: 10, acc: 50 },
    [k("time:12345")]: { wpm: 10, acc: 50 },
    [k("words:bad")]: { wpm: 10, acc: 50 },
    "custom:total": { wpm: 70, acc: 96, at: "x" },
  };
  for (let i = 1; i <= 20; i++) testBests[k(`words:${200 + i}`)] = { wpm: i, acc: 90 };
  const profile = {
    id: "11111111-2222-4333-8444-555555555555", name: "My secret profile name",
    lifetime: { xp: 1234, streakDays: 7, lastDay: today, sessions: 99 },
    testBests, daily, achievements: ["first-run", "ten-runs", 7, null],
    // Removed for everyone in schema 7, and never read again.
    modeBests: { "time:30": { wpm: 99, acc: 99, at: "x" } },
    collections: [{ name: "a list name" }],
  };
  const s = buildSummary(profile, now);
  chk(same(Object.keys(s).sort(), ["achievements", "activity", "bests", "level", "streakDays", "xp"]), "exactly the six keys the design lists", Object.keys(s).join(","));
  const json = JSON.stringify(s);
  chk(!/secret|list name/i.test(json), "never the profile's name or a list name");
  const strings = [];
  const walk = (v, path) => {
    if (typeof v === "string") strings.push(path);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path + "." + k);
  };
  walk(s, "");
  chk(strings.length === 0, "every value is a number: there is no string anywhere in it", strings.join(" "));
  chk(s.xp === 1234 && s.level === levelFor(1234).level && s.level === 6, "xp, and the level worked out from it", `${s.xp} ${s.level}`);
  chk(s.streakDays === 7, "a streak whose last day is today is published as it stands");
  chk(s.achievements === 2, "achievements is a count of real achievement ids", s.achievements);
  const keys = Object.keys(s.bests);
  chk(keys.length === MAX_BESTS && MAX_BESTS === 16, "at most 16 bests (the Worker's cap)", keys.length);
  chk(keys.slice(0, 3).join() === "time:15,time:60,words:50", "the standard tests first", keys.slice(0, 4).join());
  chk(keys.every((k) => /^(time|words):\d{1,4}$/.test(k)), "only timed and word-count tests: no quote, custom or malformed key", keys.filter((k) => !/^(time|words):\d{1,4}$/.test(k)).join());
  chk(same(s.bests["time:60"], { wpm: 81.25, acc: 97.4 }), "a best is its wpm and accuracy and nothing else (no date)", JSON.stringify(s.bests["time:60"]));
  chk(s.bests["time:60"].wpm === 81.25, "of several setups at one length, the fastest is published, and an assisted one is left out", JSON.stringify(s.bests["time:60"]));
  chk(!("time:30" in s.bests), "the old mode bests are never read", keys.join());
  chk(same(Object.keys(s.activity).sort(), [dayOff(now, -364), dayOff(now, -1), today].sort()), "activity: the last 365 days, today included, days with sessions only", Object.keys(s.activity).join(","));
  chk(s.activity[today] === 3 && same(Object.values(s.activity).map((v) => typeof v), ["number", "number", "number"]), "each day is its session count, nothing about time or characters");

  const stale = buildSummary({ ...profile, lifetime: { ...profile.lifetime, lastDay: dayOff(now, -2) } }, now);
  chk(stale.streakDays === 0 && currentStreak({ lifetime: { streakDays: 4, lastDay: dayOff(now, -1) } }, now) === 4, "a streak that has lapsed is published as 0; one that ended yesterday is still alive");
  const blank = buildSummary({}, now);
  chk(same(blank, { xp: 0, level: 1, streakDays: 0, bests: {}, achievements: 0, activity: {} }), "an empty profile publishes zeros, not errors", JSON.stringify(blank));
  chk(JSON.stringify(s).length < 16 * 1024, "a full year of activity fits the Worker's 16 KB with room to spare", JSON.stringify(s).length + " bytes");
  const year = {};
  for (let i = 0; i < 365; i++) year[dayOff(now, -i)] = { sessions: 9999 };
  chk(JSON.stringify(buildSummary({ ...profile, daily: year }, now)).length < 16 * 1024, "even with a session every day of the year", JSON.stringify(buildSummary({ ...profile, daily: year }, now)).length + " bytes");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
