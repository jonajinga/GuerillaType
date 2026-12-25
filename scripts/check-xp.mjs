#!/usr/bin/env node
/* XP and levels, as the site records, says and publishes them.

   XP and levels measure skill since the owner's decisions of 7 November
   2026 (notes/xp-model.md): the measure itself is engine/skill.js, held
   by scripts/check-skill.mjs. This gate holds everything around it, in
   Node, with a localStorage stand-in and the real recorder, profiles,
   storage, card line and public summary, fed by a made-up typist
   (scripts/xp-model/sim.mjs).

     A. The recorder: a run's keys feed its track inside the same save;
        no level until a few runs; then the card is told the XP, its
        change (up or down), the level and a reason; the day's reading
        and the peak level are kept. The old XP is written nowhere.
     B. What counts toward nothing: a flagged, assisted, modified or
        very short run, and a failed one; a run the browser had no room
        to save. A run typed through an input method counts.
     C. Tracks: a touch screen's runs are their own track, a second
        layout its own; the track shown is the one used most lately.
     D. The card's line: always the change, with the reason; a new level
        says so; a run that does not count says why. No dashes.
     E. The public summary: exactly the listed keys, the level with its
        layout from the track shown, numbers otherwise, and none of the
        old XP.
     F. The old XP is gone: schema 8 removes it, and so does importing a
        backup that still has it.
     G. The level achievements follow the highest level reached, so a
        level that falls takes none away.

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

const { localDayIso } = await mod("src/assets/js/util/format.js");
const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const { recordSession } = await mod("src/assets/js/engine/session-recorder.js");
const { buildSummary, currentStreak, MAX_BESTS } = await mod("src/assets/js/engine/public-summary.js");
const { setReferenceWords } = await mod("src/assets/js/engine/skill-ref.js");
const K = await mod("src/assets/js/engine/skill.js");
const { xpResultHtml, xpEarnedFigure, xpTallyTip, speedChange } = await mod("src/assets/js/stats/xp-view.js");
const S = await mod("scripts/xp-model/sim.mjs");

const words = S.words("en-1k");
const ref = setReferenceWords("en", words);
const tr = S.truth("qwerty");
const rng = S.rng(21);
const pick = S.zipfPicker(words, rng);
const dayOff = (now, n) => localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));

/* One finished run as the practice page hands it to the recorder: the
   engine's result, plus the keys it saw (skillPresses) and whether a
   touch screen typed them. */
function result(wpm, over = {}) {
  const t = S.typeRun({ tr, pick, s: S.factorFor(tr, ref, wpm, over.e || 1), e: over.e || 1, seconds: over.seconds || 60, r: rng, day: over.day || 1, dayErr: over.dayErr || 1 });
  return {
    mode: "time", duration: 60, wpm: t.wpm, raw: t.wpm, accuracy: t.accuracy, consistency: t.cons,
    chars: t.keys.length, correctChars: t.correctChars, errors: t.keys.length - t.correctChars, ms: t.seconds * 1000,
    lang: "en-1k", layout: "qwerty", rule: "standard", target: "the quick brown fox", skillPresses: t.keys, ...over,
  };
}
const fresh = () => { store.clear(); storage.migrate(); profiles.getActive(); };

/* ------------------------------------------------------------------ */
console.log("\n## A. The recorder");
{
  fresh();
  const metas = [];
  for (let i = 0; i < 8; i++) metas.push(recordSession(result(50), null).meta.xp);
  const p = profiles.getActive();
  const t = p.skill.tracks["qwerty|keyboard"];
  chk(metas[0].fed && metas[0].provisional && metas[0].xp === null && metas[0].level === 0, "the first run feeds the table and shows no level yet", JSON.stringify(metas[0]));
  const firstLevel = metas.findIndex((m) => !m.provisional);
  chk(firstLevel >= 1 && firstLevel <= 4, "a level comes after a few one-minute runs", `run ${firstLevel + 1}`);
  const m1 = metas[firstLevel];
  chk(m1.change === null && m1.levelBefore === 0 && m1.level >= 1 && same(m1.band, K.levelBand(m1.level)), "the first reading has a level and its band, and no change yet", JSON.stringify(m1));
  const last = metas.at(-1);
  chk(last.xp === t.cur.x && last.level === t.cur.l && last.wpm === t.cur.w, "the card is told exactly what the profile keeps", `${last.xp} ${t.cur.x}`);
  chk(metas.slice(firstLevel + 1).every((m, i) => m.change === m.xp - metas[firstLevel + i].xp), "each change is this reading minus the last one");
  chk(Math.abs(t.cur.w - 50) < 5 && t.cur.l === K.levelFor(t.cur.w, t.cur.l), "a 50 wpm typist reads near 50 wpm, at the level for it", `${t.cur.w} L${t.cur.l}`);
  chk(Array.isArray(p.skill.days[localDayIso(new Date())]["qwerty|keyboard"]) && p.skill.peak === t.cur.l, "today's reading is kept, and the highest level reached");
  chk(!("xp" in p.lifetime) && Object.values(p.daily).every((d) => !("xp" in d)), "the old XP is written nowhere: not the lifetime, not the day", JSON.stringify(p.lifetime));
  // Slow down for a while: XP falls, and the card says by how much.
  const down = [];
  for (let i = 0; i < 12; i++) down.push(recordSession(result(32, { e: 2 }), null).meta.xp);
  chk(down.at(-1).xp < last.xp - 500 && down.some((m) => m.change < 0), "a slowdown costs XP, run by run", `${last.xp} -> ${down.at(-1).xp}`);
  chk(down.at(-1).level < last.level, "and in time a level", `${last.level} -> ${down.at(-1).level}`);
  chk(down.filter((m) => m.change < 0 && m.reason).length >= 3 && down.every((m) => !m.reason || /^(Your (left|right) hand's (number|top|home|bottom) row was slower than usual in this run\.|This run was \d+% slower than your usual pace\.|You missed \d+% of keys in this run, against about \d+% usually\.)$/.test(m.reason)), "a loss comes with its reason when one is clear", down.map((m) => m.reason).filter(Boolean)[0]);
  chk(profiles.getActive().skill.peak === last.level, "the peak level stays the highest reached");
  const up = [];
  for (let i = 0; i < 12; i++) up.push(recordSession(result(55), null).meta.xp);
  chk(up.at(-1).xp > down.at(-1).xp + 500 && up.some((m) => m.level > m.levelBefore), "speed coming back wins XP back, and a level", `${down.at(-1).xp} -> ${up.at(-1).xp}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## B. What counts toward nothing");
{
  fresh();
  for (let i = 0; i < 6; i++) recordSession(result(50), null);
  const before = JSON.stringify(profiles.getActive().skill.tracks);
  for (const [label, over, why] of [
    ["a flagged run", { suspect: true }, "flagged"],
    ["an assisted run", { rule: "assisted" }, "assisted"],
    ["a run with modifiers", { mods: "mirror" }, "modified"],
    ["a run of 8 seconds", { seconds: 8, ms: 8000 }, "short"],
  ]) {
    const r = recordSession(result(50, over), null);
    chk(r.saved && r.meta.xp.skipped === why && r.meta.xp.change === null && JSON.stringify(profiles.getActive().skill.tracks) === before, `${label} is saved and changes no XP and no level`, JSON.stringify(r.meta.xp));
  }
  const ime = recordSession(result(50, { ime: true }), null);
  chk(ime.saved && ime.meta.xp.fed && !ime.meta.xp.skipped && JSON.stringify(profiles.getActive().skill.tracks) !== before, "a run typed through an input method (a dead key for an accent) counts like any other", JSON.stringify(ime.meta.xp));
  const after = JSON.stringify(profiles.getActive().skill.tracks);
  const failed = recordSession(result(50, { failed: { reason: "minAcc" } }), null);
  chk(!failed.meta.xp && JSON.stringify(profiles.getActive().skill.tracks) === after, "a failed run is not recorded at all");
  const noKeys = recordSession({ ...result(50), skillPresses: undefined }, null);
  chk(noKeys.meta.xp.skipped === "none" && xpResultHtml(noKeys.meta.xp) === "", "a run recorded without its keys (a shared run typed again) says nothing about XP");
  const realSet = store.setItem.bind(store);
  store.setItem = (k, v) => { if (k === "tt:profiles") { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return realSet(k, v); };
  const full = recordSession(result(50), null);
  store.setItem = realSet;
  chk(full.saved === false && full.meta.xp === null && JSON.stringify(profiles.getActive().skill.tracks) === after, "a run the browser had no room for changes nothing, and the card is told no XP");
}

/* ------------------------------------------------------------------ */
console.log("\n## C. Tracks");
{
  fresh();
  for (let i = 0; i < 6; i++) recordSession(result(55), null);
  const kb = JSON.stringify(profiles.getActive().skill.tracks["qwerty|keyboard"]);
  const touches = [];
  for (let i = 0; i < 6; i++) touches.push(recordSession(result(30, { touch: true }), null));
  let p = profiles.getActive();
  chk(touches[0].meta.xp.track === "qwerty|touch" && p.sessions[0].tch === 1 && !("tch" in p.sessions.at(-1)), "a run on a touch screen is its own track, and its record says so; a keyboard run's record is unchanged");
  chk(JSON.stringify(p.skill.tracks["qwerty|keyboard"]) === kb && p.skill.tracks["qwerty|touch"].cur.l < p.skill.tracks["qwerty|keyboard"].cur.l, "a touch screen's slower runs leave the keyboard's level alone");
  for (let i = 0; i < 2; i++) recordSession(result(30, { touch: true }), null);
  p = profiles.getActive();
  chk(K.mainTrack(p) === "qwerty|touch", "the track shown is the one used most in the last 30 days", K.mainTrack(p));
  const tracks = { ...p.skill.tracks, "qwerty|keyboard": { ...p.skill.tracks["qwerty|keyboard"], cur: { ...p.skill.tracks["qwerty|keyboard"].cur, at: p.skill.tracks["qwerty|touch"].cur.at + 10 } } };
  const old = { ...p, skill: { ...p.skill, tracks }, sessions: p.sessions.map((s) => ({ ...s, at: "2020-01-01T00:00:00.000Z" })) };
  chk(K.mainTrack(old) === "qwerty|keyboard" && K.mainTrack({ skill: K.emptySkill(), sessions: [] }) === null, "with no runs lately, the one measured last; with no level anywhere, none");
  const dv = recordSession(result(40, { layout: "dvorak" }), null);
  chk(dv.meta.xp.track === "dvorak|keyboard" && dv.meta.xp.provisional, "a second layout starts its own track, with no level yet");
}

/* ------------------------------------------------------------------ */
console.log("\n## D. The card's line");
{
  /* The card says the measured speed, not the sum (plans/rating-and-competition.md, P4): the speed
     after the run, and how far it moved from the speed before, which the recorder keeps as wpmBefore. */
  const base = { track: "qwerty|keyboard", fed: true, skipped: null, provisional: false, xp: 7377, level: 12, levelBefore: 12, wpm: 57.2, wpmBefore: 57.2, parts: [5720, 600, 657, 400] };
  const moved = (d, o = {}) => ({ ...base, wpmBefore: Math.round((base.wpm - d) * 100) / 100, ...o });
  const gain = xpResultHtml({ ...moved(1.8, { change: 178 }), reason: "Your right hand's top row was faster than usual in this run." }, "wpm");
  const loss = xpResultHtml(moved(-1.3, { change: -127, reason: "" }), "wpm");
  const text = (h) => h.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
  chk(text(gain) === "Measured speed 57.20 wpm, up 1.80 wpm. Your right hand's top row was faster than usual in this run. Level 12 on QWERTY (US): 55 up to 60 wpm.", "a gain: the measured speed, the change, the reason and the level", text(gain));
  chk(text(loss) === "Measured speed 57.20 wpm, down 1.30 wpm. One run moves your measured speed only a little; a few runs in a row show a real change. Level 12 on QWERTY (US): 55 up to 60 wpm.", "a loss is shown as a loss", text(loss));
  chk(/New level\. Level 13 on QWERTY \(US\): 60 up to 65 wpm\./.test(text(xpResultHtml({ ...moved(0.9, { change: 90 }), level: 13 }, "wpm"))), "a new level says so");
  chk(/Level 11 on QWERTY \(US\): 50 up to 55 wpm, down from level 12\./.test(text(xpResultHtml({ ...moved(-0.9, { change: -90 }), level: 11 }, "wpm"))), "a lost level says so");
  chk(/^Measured speed 57\.20 wpm, no change\./.test(text(xpResultHtml({ ...base, change: 0 }, "wpm"))) && /^Measured speed 57\.20 wpm\. Your first level\./.test(text(xpResultHtml({ ...base, wpmBefore: null, change: null, levelBefore: 0 }, "wpm"))), "no change, and a first level, are said plainly");
  chk(/on a touch screen/.test(text(xpResultHtml({ ...moved(0.2, { change: 5 }), track: "qwerty|touch" }, "wpm"))), "a touch screen's level says so");
  chk(text(xpResultHtml({ ...base, skipped: "assisted", change: null }, "wpm")).startsWith("No change to your measured speed. Runs with assists count toward your stats but not your level."), "a run that does not count says why");
  chk(/^Level and measured speed soon\. Your level on Dvorak shows after a few more runs of 30 seconds or more\.$/.test(text(xpResultHtml({ track: "dvorak|keyboard", fed: true, provisional: true, level: 0 }, "wpm"))), "a new track says what it needs");
  chk(/data-xp="7377" data-change="-127"/.test(loss) && !/for keys|data-tip/.test(loss), "the numbers are on the line for the page, and the sum's four parts are not said");
  chk(![gain, loss].join("").match(/[–—]/) && !/\bXP\b/.test([gain, loss].join("")), "no dashes, and the word XP is not on the card");
  /* A reason is kept only when it agrees with the way the speed moved. */
  chk(!/top row/.test(text(xpResultHtml({ ...moved(-0.6, { change: 40 }), reason: "Your right hand's top row was faster than usual in this run." }, "wpm"))), "a reason for a rise is not said beside a fall in the speed");
  /* The measured speed in the Earned section (the owner, December 12, 2026): a short
     figure on one line, the move beside it, every word of the line above in its tooltip. */
  const fig = (x) => xpEarnedFigure(x, "wpm");
  const fl = fig(moved(-1.3, { change: -127, reason: "" }));
  chk(fl.value === "57.20 wpm" && fl.gain === "\u22121.30 wpm" && fl.tip === "Measured speed 57.20 wpm, down 1.30 wpm. One run moves your measured speed only a little; a few runs in a row show a real change. Level 12 on QWERTY (US): 55 up to 60 wpm.", "Earned's measured speed row: a loss as a short figure with a plain minus sign, its words in the tooltip", JSON.stringify(fl));
  chk(fig({ ...base, skipped: "assisted", change: null }).value === "No change" && /^No change to your measured speed\. Runs with assists count toward your stats but not your level\./.test(fig({ ...base, skipped: "assisted", change: null }).tip), "Earned's measured speed row: a run that does not count says why, in the tooltip");
  const soon = fig({ track: "dvorak|keyboard", fed: true, provisional: true, level: 0, runsLeft: 3 });
  chk(soon.value === "Measured speed" && soon.why === "Shows after about 3 more runs of 30 seconds." && fig({ track: "dvorak|keyboard", fed: true, provisional: true, level: 0 }).why === "Shows after a few more runs of 30 seconds." && fig({ ...base, change: 0 }).value === "57.20 wpm" && fig({ ...base, change: 0 }).gain === "No change" && fig({ skipped: "none" }) === null, "Earned's measured speed row: a new track says when it will show, no change, and nothing for a run recorded without its keys");
  /* The rise has its own tally: its tip says the speed before and after. */
  const tip = xpTallyTip(moved(0.4, { change: 40 }), "wpm");
  chk(tip === "Measured speed on QWERTY (US): 56.80 wpm before this run, 57.20 wpm now. Level 12 on QWERTY (US): 55 up to 60 wpm." && speedChange(moved(0.4), "wpm").text === "+0.40 wpm" && speedChange(moved(0.001), "wpm").text === "No change", "the rising tally says the speed before and after, and a move too small to show is no change", tip);
}

/* ------------------------------------------------------------------ */
console.log("\n## E. The public summary");
{
  const now = new Date(2026, 5, 10, 12, 0, 0);
  const today = localDayIso(now);
  const daily = {};
  daily[today] = { sessions: 3, timeMs: 1, chars: 1 };
  daily[dayOff(now, -1)] = { sessions: 1, timeMs: 1, chars: 1 };
  daily[dayOff(now, -364)] = { sessions: 2, timeMs: 1, chars: 1 };
  daily[dayOff(now, -365)] = { sessions: 9, timeMs: 1, chars: 1 };
  daily[dayOff(now, 1)] = { sessions: 9, timeMs: 1, chars: 1 };
  const k = (kl, rule = "standard", list = "en-1k", extras = "-", layout = "qwerty") => `${kl}|${list}|${extras}|${rule}|${layout}`;
  const testBests = {
    [k("time:60")]: { wpm: 81.25, acc: 97.4, at: "2026-06-01T00:00:00.000Z" },
    [k("time:60", "expert", "en-5k", "p")]: { wpm: 70, acc: 99, at: "2026-06-02T00:00:00.000Z" },
    [k("time:60", "assisted")]: { wpm: 120, acc: 99, at: "2026-06-03T00:00:00.000Z" },
    [k("time:15")]: { wpm: 90, acc: 95, at: "x" },
    [k("words:50", "standard", "en-1k", "-", "dvorak")]: { wpm: 77, acc: 99, at: "x" },
    "quote:short|-|-|standard|qwerty": { wpm: 70, acc: 96, at: "x" },
    "custom:total": { wpm: 70, acc: 96, at: "x" },
  };
  for (let i = 1; i <= 20; i++) testBests[k(`words:${200 + i}`)] = { wpm: i, acc: 90 };
  const minute = Math.floor(now.getTime() / 60000);
  const skill = {
    tracks: {
      "qwerty|keyboard": { pace: [1000, 10, 0, 1, 1, minute], keys: {}, bg: {}, runs: [1, 80, minute], at: minute, cur: { x: 7400, w: 61.2, l: 13, p: [6120, 600, 280, 400], at: minute - 5 } },
      "dvorak|keyboard": { pace: [1000, 10, 0, 1, 1, minute], keys: {}, bg: {}, runs: [1, 80, minute], at: minute, cur: { x: 3000, w: 25, l: 6, p: [2500, 200, 100, 200], at: minute } },
    },
    days: {}, peak: 13,
  };
  const sessions = [...Array(5)].map((_, i) => ({ id: `s${i}`, at: new Date(now.getTime() - i * 3600e3).toISOString(), layout: "qwerty" }))
    .concat([{ id: "d", at: new Date(now.getTime() - 60e3).toISOString(), layout: "dvorak" }]);
  const profile = {
    id: "11111111-2222-4333-8444-555555555555", name: "My secret profile name",
    lifetime: { xp: 1234, streakDays: 7, lastDay: today, sessions: 99 },
    testBests, daily, sessions, skill, achievements: ["first-run", "ten-runs", 7, null],
    collections: [{ name: "a list name" }],
    /* Parts chosen before every part started on (23 November 2026):
       those left off stay off. */
    preferences: { publicShow: { records: true, activity: true, library: false, achievements: false, favorites: false, curve: false, ranks: false } },
  };
  const s = buildSummary(profile, now);
  /* A profile that never chose a picture carries the default one, like
     a chosen picture (release 151, util/default-picture.js). */
  chk(same(Object.keys(s).sort(), ["activity", "bests", "pic", "show", "skill", "streakDays"]), "exactly the listed keys (with the parts shown, release 23, and the default picture, release 151): no old xp or level", Object.keys(s).join(","));
  chk(s.pic === (await mod("src/assets/js/util/default-picture.js")).defaultPicture(profile.id) && /^m:head:[a-z]+:[a-z]+(?::[a-z-]+)?$/.test(s.pic), "the picture is the default one: the character, face, and bandana the profile's id draws", s.pic);
  chk(same(s.skill, { level: 13, xp: 7400, layout: "qwerty", input: "keyboard", wpm: 61.2 }), "the level, its measured speed (and the sum the server still holds with it), layout and kind of input, from the track used most lately", JSON.stringify(s.skill));
  const json = JSON.stringify(s);
  chk(!/secret|list name|1234/.test(json), "never the profile's name, a list name, or the old XP");
  const strings = [];
  const walk = (v, path) => {
    if (typeof v === "string") strings.push(path);
    else if (v && typeof v === "object") for (const [key, x] of Object.entries(v)) walk(x, path + "." + key);
  };
  walk(s, "");
  chk(same(strings, [".skill.layout", ".skill.input", ".pic"]), "every value is a number but the layout id, the kind of input and the picture's id", strings.join(" "));
  const shown = (publicShow) => buildSummary({ ...profile, preferences: { publicShow } }, now);
  chk(s.streakDays === 7 && !("achievements" in s) && shown({}).achievements === 2, "the streak as it stands, and a count of real achievement ids, only while Show my achievements is on");
  chk(!("skill" in shown({ level: false })) && !("streakDays" in shown({ level: false })) && shown({ level: false }).achievements === 2, "Show my level and streak, off, sends no level, no measured speed and no streak");
  const keys = Object.keys(s.bests);
  chk(keys.length === MAX_BESTS && keys.slice(0, 3).join() === "time:15,time:60,words:50" && keys.every((x) => /^(time|words):\d{1,4}$/.test(x)), "at most 16 bests, the standard ones first, timed and word-count only", keys.slice(0, 4).join());
  chk(same(s.bests["time:60"], { wpm: 81.25, acc: 97.4 }), "of several setups at one length, the fastest, and an assisted one is left out");
  chk(same(Object.keys(s.activity).sort(), [dayOff(now, -364), dayOff(now, -1), today].sort()) && s.activity[today] === 3, "activity: the last 365 days, today included, days with sessions only");
  /* Without day buckets, from the recorder's count alone; with them,
     the days decide too (release 242), so the lapsed profile has none. */
  chk(buildSummary({ ...profile, daily: {}, lifetime: { ...profile.lifetime, lastDay: dayOff(now, -2) } }, now).streakDays === 0 && currentStreak({ lifetime: { streakDays: 4, lastDay: dayOff(now, -1) } }, now) === 4, "a lapsed streak is published as 0; one that ended yesterday is still alive");
  const blank = buildSummary({}, now);
  chk(same(blank, { streakDays: 0, bests: {}, achievements: 0, activity: {}, show: { level: true, records: true, activity: true, library: true, achievements: true, favorites: true, curve: true, ranks: true, quarters: true, keyboard: true, shelf: true, service: true }, library: [], ach: [], pinned: [], fav: {}, curve: {} }), "a profile with no level publishes none, and no errors; one that never chose shows every part, your room (23 November 2026; release 197) your keyboard (release 303) and your service points (release 323) included", JSON.stringify(blank));
  /* Release 36: the speed-duration curve, only once chosen, as the
     best speed held for each length that has one (Stats, Endurance). */
  const runs = [
    { id: "c1", at: new Date(now.getTime() - 86400000).toISOString(), mode: "time", duration: 60, wpm: 88.24, rule: "standard" },
    { id: "c2", at: new Date(now.getTime() - 2 * 86400000).toISOString(), mode: "time", duration: 60, wpm: 80, rule: "standard" },
    { id: "c3", at: new Date(now.getTime() - 3 * 86400000).toISOString(), mode: "time", duration: 300, wpm: 75, rule: "standard" },
    { id: "c4", at: new Date(now.getTime() - 4 * 86400000).toISOString(), mode: "time", duration: 600, wpm: 99, rule: "standard", mods: ["backward"] },
  ];
  const curveOff = buildSummary({ ...profile, sessions: runs }, now);
  chk(!("curve" in curveOff) && curveOff.show.curve === false && curveOff.show.ranks === false, "the curve and the places, turned off, are not sent", JSON.stringify(curveOff.show));
  const curveOn = buildSummary({ ...profile, sessions: runs, preferences: { ...(profile.preferences || {}), publicShow: { curve: true, ranks: true } } }, now);
  chk(same(curveOn.curve, { 1: 88.2, 5: 75 }) && curveOn.show.ranks === true && !("ranks" in curveOn), "chosen, the curve is each length's best, a run with modifiers left out; the places are a switch only", JSON.stringify({ curve: curveOn.curve, show: curveOn.show }));
  const year = {};
  for (let i = 0; i < 365; i++) year[dayOff(now, -i)] = { sessions: 9999 };
  chk(JSON.stringify(buildSummary({ ...profile, daily: year }, now)).length < 16 * 1024, "a session every day of the year fits the Worker's 16 KB");
}

/* ------------------------------------------------------------------ */
console.log("\n## F. The old XP is gone");
{
  store.clear();
  const day = "2026-10-20";
  const v7 = {
    id: "p_aaaaaa", name: "Default", version: 7,
    lifetime: { sessions: 3, chars: 10, correctChars: 9, totalMs: 1, bestTestWpm: 60, bestTestAcc: 97, streakDays: 1, lastDay: day, xp: 4321 },
    daily: { [day]: { sessions: 3, timeMs: 1, chars: 10, xp: 4321 }, "2026-10-19": { sessions: 1, timeMs: 1, chars: 1 } },
    sync: { base: { lifetime: { sessions: 1, xp: 100 }, daily: { [day]: { sessions: 1, xp: 100 } } } },
    sessions: [], testBests: {},
  };
  store.setItem("tt:profiles", JSON.stringify([v7]));
  store.setItem("tt:meta", JSON.stringify({ version: 7 }));
  storage.migrate();
  const [p] = JSON.parse(store.getItem("tt:profiles"));
  chk(storage.SCHEMA_VERSION >= 8 && JSON.parse(store.getItem("tt:meta")).version === storage.SCHEMA_VERSION && p.version === storage.SCHEMA_VERSION, "schema 8 runs on a browser at 7, and the later steps after it");
  chk(!("xp" in p.lifetime) && Object.values(p.daily).every((d) => !("xp" in d)) && p.lifetime.sessions === 3 && p.daily[day].sessions === 3, "it removes the old XP from the lifetime and every day, and nothing else", JSON.stringify(p.lifetime));
  chk(!("xp" in p.sync.base.lifetime) && !("xp" in p.sync.base.daily[day]) && p.sync.base.lifetime.sessions === 1, "and from sync's stored base, so it is not uploaded as a difference");
  chk(same(p.skill, { tracks: {}, days: {}, peak: 0 }), "and gives the profile an empty skill object");
  const up = profiles.upgradeProfile(JSON.parse(JSON.stringify(v7)));
  chk(!("xp" in up.lifetime) && !("xp" in up.daily[day]) && up.version === storage.SCHEMA_VERSION && up.skill && up.skill.peak === 0, "a backup from before is read without its old XP");
}

/* ------------------------------------------------------------------ */
console.log("\n## G. Level achievements");
{
  const { evaluate, ACHIEVEMENTS } = await mod("src/assets/js/engine/achievements.js");
  const ladder = ACHIEVEMENTS.filter((a) => a.group === "Levels");
  chk(ladder.length >= 6 && ladder.every((a) => /^Reach level \d+ on any keyboard layout: a measured speed of \d+ wpm or more\.$/.test(a.desc)), "a ladder of levels, each saying its level and its speed", ladder.map((a) => a.id).join(","));
  chk(ladder.every((a) => { const [, lv, w] = /level (\d+).* (\d+) wpm/.exec(a.desc); return K.levelBand(Number(lv))[0] === Number(w); }), "each speed is its level's floor");
  const at = (peak, have = []) => evaluate({ skill: { tracks: {}, days: {}, peak }, achievements: have, lifetime: {} }, null);
  const e13 = at(13);
  chk(["level-3", "level-5", "level-9", "level-13"].every((id) => e13.unlocked.includes(id)) && !e13.unlocked.includes("level-17"), "the highest level reached earns every rung up to it, and no more");
  const fell = at(13, e13.unlocked);
  chk(e13.unlocked.every((id) => fell.unlocked.includes(id)), "a level that falls later keeps them all (the peak never goes down)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
