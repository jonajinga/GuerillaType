#!/usr/bin/env node
/* Where the fail rules apply (the owner's decision of 2 November 2026;
   engine/test-rules.js, "Where the fail rules apply").

   The question was: "When I set a wpm setting for tests and then go to
   a lesson the test rule applies. Should that apply on lessons?" The
   answer: difficulty (expert, master) and the three minimums apply to
   tests only, unless the person adds a kind of practice to them, in
   Test rules or in Settings (preferences.failRulesAlso, a map of
   switches by group, empty at first). Everything else in Test rules,
   the assists included, applies to every run as before. A challenge
   keeps its own rules, a ranked run the board's, and a lesson its own
   pass mark.

   Node half (always):
     A. The rules, pure: the groups, their names, what a map of switches
        reads as, and which runs keep difficulty and the minimums.
     B. The profile: a new one adds nothing; testConfig() reads the map
        tolerantly; Settings, Test rules and the guide name the groups
        from the same list; the row has its one default.
     C. Sync: a switch turned on on the phone and another on the laptop
        both survive a fold, either way round, and a backup import.
   Browser half (with BASE_URL):
     D. With master difficulty and a 400 wpm minimum set, a timed test
        fails as before, and a speed minimum alone fails it at the third
        word.
     E. A lesson, a drill, a book page and a poem, under the same
        settings, do not fail: each finishes normally and is saved, with
        rules "standard"; the lesson is passed by its own mark. Zen, a
        challenge and Practice my mistakes run at normal difficulty with
        no minimum too.
     F. Assists and stop on error still apply in a lesson.
     G. Test rules and Settings write the same field; the Settings row
        shows as changed and Reset turns every group off.
     H. With lessons added, a lesson fails, and the card says why. With
        zen added, zen runs at master.
     I. The rule word: the bar says what applies to the run on the page,
        and the first paint, before any module loads, says it too, for a
        test and for zen.
     J. The field persists over a reload, survives a sync fold with real
        stamps, travels in the settings file, and Reset settings clears it.
     K. Type this test, on a shared run's page: no fail by default; with
        it added, a fail that says why.

   Usage: node scripts/check-rules-scope.mjs                  (node half)
          BASE_URL=http://127.0.0.1:8765 npm run rules-scope  (both) */
import { readFileSync } from "node:fs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openOptions } from "./lib/test-bar.mjs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";
import { copyInPlace } from "./lib/settings-copy-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ── A. the rules, pure ─────────────────────────────────────────────── */
console.log("\nA. the rules, pure");
const R = await mod("src/assets/js/engine/test-rules.js");
{
  chk(same(R.RULE_GROUP_IDS, ["lessons", "drills", "texts", "zen", "mistakes", "shared"]), "six groups: lessons, drills, texts, zen, mistakes, shared", R.RULE_GROUP_IDS.join(" "));
  chk(R.RULE_GROUPS.every((g) => /^[A-Za-z]+$/.test(g.id) && g.label && g.noun), "each has a plain id (a settings file key), a label and a name for a sentence");
  chk(same(R.FAIL_RULES, ["difficulty", "minWpm", "minAcc", "minBurst"]), "the fail rules are difficulty and the three minimums");
  chk(same(R.failRulesAlso(undefined), {}) && same(R.failRulesAlso(["lessons"]), {}) && same(R.failRulesAlso("lessons"), {}),
    "nothing, a list or a word reads as no group");
  chk(same(R.failRulesAlso({ lessons: true, drills: false, zen: "yes", nope: true, texts: true }), { lessons: true, texts: true }),
    "a map reads as the known groups switched on, and only those");
  const cfg = { difficulty: "master", minWpm: 400, minAcc: 97, minBurst: 300, stopOnError: "letter", forgiveErrors: true, lazyMode: true, confidenceMode: "max", blindMode: true, indicateTypos: "replace", strictSpace: true };
  const kept = (c) => c.stopOnError === "letter" && c.forgiveErrors && c.lazyMode && c.confidenceMode === "max" && c.blindMode && c.indicateTypos === "replace" && c.strictSpace;
  const off = (c) => c.difficulty === "normal" && c.minWpm === 0 && c.minAcc === 0 && c.minBurst === 0;
  const t = R.scopeRules(cfg, "test", {});
  chk(t.difficulty === "master" && t.minWpm === 400 && t.minAcc === 97 && t.minBurst === 300 && kept(t), "a test keeps difficulty, the minimums and everything else");
  const offs = R.RULE_GROUP_IDS.map((g) => R.scopeRules(cfg, g, {}));
  chk(offs.every(off) && offs.every(kept), "every kind of practice, with no group added: normal, no minimum, the rest kept");
  chk(off(R.scopeRules(cfg, null, { lessons: true })) && kept(R.scopeRules(cfg, null, {})), "a challenge or ranked run (no scope) never takes them, whatever is added");
  const lesson = R.scopeRules(cfg, "lessons", { lessons: true });
  chk(lesson.difficulty === "master" && lesson.minWpm === 400 && kept(lesson), "with lessons added, a lesson keeps them");
  chk(off(R.scopeRules(cfg, "drills", { lessons: true })), "and a drill still does not");
  chk(cfg.difficulty === "master" && cfg.minWpm === 400, "scopeRules leaves the settings it was given as they were");
  chk(R.failRulesApply("test", {}) && !R.failRulesApply("zen", {}) && R.failRulesApply("zen", { zen: true }) && !R.failRulesApply("other", { other: true }),
    "failRulesApply: tests always, a group when added, an unknown kind never");
  chk(R.ruleGroupNoun("lessons") === "lessons" && R.ruleGroupNoun("shared") === "Type this test" && R.ruleGroupNoun("x") === "", "a group's name in a sentence");
  chk(R.ruleWord(R.scopeRules(cfg, "lessons", {})) === "assisted" && R.ruleWord(R.scopeRules({ difficulty: "master" }, "lessons", {})) === "standard"
    && R.ruleWord(R.scopeRules({ difficulty: "master" }, "test", {})) === "master",
    "the rule word of a lesson with master set and no group added is standard, a test's master");
}

/* ── B. the profile and the pages ───────────────────────────────────── */
console.log("\nB. the profile, and where the groups are named");
{
  const prof = read("src/assets/js/profiles.js");
  chk(/failRulesAlso: \{\},/.test(prof), "a new profile's default is an empty map: tests only");
  chk(/failRulesAlso: failRulesAlso\(prefs\.failRulesAlso\)/.test(prof), "testConfig() reads it through failRulesAlso(), so an odd value reaches no page");
  chk(/export function setFailRulesFor\(/.test(prof), "one writer, setFailRulesFor(), for Test rules and Settings");
  const boot = read("src/assets/js/pages/practice-boot.js");
  /* The rules have one home (plans/quiet.md, S7): Settings writes the
     field, and Test rules beside a test no longer holds its switches. */
  chk(!/setFailRulesFor/.test(boot) && /setFailRulesFor\(id, value\)/.test(read("src/assets/js/pages/settings-boot.js")),
    "Settings writes through it, and it is the only place that does");
  chk(/scopeRules\(tc, ruleScope\(\), tc\.failRulesAlso\)/.test(boot), "the practice page lays the rules aside by the run's kind (runConfig)");
  chk(/scopeRules\(tc, "shared", tc\.failRulesAlso\)/.test(read("src/assets/js/share/ghost.js")), "and Type this test, as the group shared");
  const groups = (await mod("src/_data/ruleGroups.js")).default;
  chk(same(groups.map((g) => g.id), R.RULE_GROUP_IDS), "the pages' list of groups is the code's (src/_data/ruleGroups.js)");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(!/failRulesAlso/.test(shell) && /\{%-? for l in ruleLevels %\}/.test(shell) && same((await mod("src/_data/ruleLevels.js")).default.map((l) => l.id), ["standard", "assisted", "strict", "expert", "master"]),
    "Test rules offers the five levels, from the code's list, and no rule of its own");
  /* The settings' sentences are printed from util/settings-copy.js;
     copyInPlace puts them back, as the page is built. */
  const page = copyInPlace(pageSource("src/settings.njk"));
  chk(/\{%-? for g in ruleGroups %\}[\s\S]{0,200}name="failRulesAlso" value="\{\{ g\.id \}\}"/.test(page) && /id="pref-failRulesAlso"/.test(page), "and so does the row in Settings, with its hidden list");
  const sp = read("src/assets/js/util/settings-meta.js");
  chk(/"pref-failRulesAlso": "",/.test(sp) && /"pref-failRulesAlso": "[^"]+lessons[^"]*"/.test(sp), "the row has its one default (none) and its search words");
  /* A row is a name and a value: what is left on the page is the one
     footnote of the group, and the rest is in the guide. */
  const copy = await mod("src/assets/js/util/settings-copy.js");
  chk(copy.groups["fail-rules-practice"].footnote === "Difficulty and the minimums always apply to tests." && copy.controls["pref-failRulesAlso"].label === "Also in practice" && /row\.endgroup\("fail-rules-practice"\)/.test(page),
    "Settings says, in the group's one footnote, that difficulty and the minimums always apply to tests");
  chk(/Difficulty and the three minimums always apply to tests\. Turn on a kind of practice to have them apply there too/.test(pageSource("src/guide.md")),
    "and the guide says the rest, under Difficulty and minimums");
  chk(/\{% for g in ruleGroups %\}/.test(pageSource("src/guide.md")) && /apply to tests only, unless you add a kind of practice/.test(pageSource("src/guide.md")),
    "the guide says it, and names the groups from the list");
  chk(/saved\.uz/.test(shell) && /out\.uz = ruleZen/.test(boot), "the first paint keeps a rule word for zen and adaptive of its own (tt:first-test uz)");
  chk(/"rules-scope":\s*"node scripts\/check-rules-scope\.mjs"/.test(read("package.json")), "npm run rules-scope runs this gate");
}

/* ── C. sync ────────────────────────────────────────────────────────── */
console.log("\nC. sync: a switch on each device keeps both");
{
  const M = await mod("src/assets/js/sync/merge.js");
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const blank = () => ({
    version: 7, id: "11111111-2222-4333-8444-555555555555", name: "Default", createdAt: "2026-01-01T00:00:00.000Z",
    settings: { layout: "qwerty", language: "en-1k" }, preferences: { failRulesAlso: {} }, preferencesAt: {},
    lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null },
    perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {}, missedWords: {}, missedWordsPeak: 0, sessions: [],
    daily: {}, hourly: {}, achievements: [], testBests: {}, challengeBests: {}, lessonBests: {}, lessonResults: [], sessionsByLesson: {},
    bookProgress: {}, corpusProgress: {}, gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} }, collections: [],
  });
  /* Stamped as profiles.js stampChanges stamps a map of switches: the
     whole value, and each part that moved. */
  const turn = (p, id, on, at) => {
    p.preferences.failRulesAlso = { ...p.preferences.failRulesAlso, [id]: on };
    p.preferencesAt = { ...p.preferencesAt, failRulesAlso: at, [`failRulesAlso.${id}`]: at };
  };
  const phone = blank(), laptop = blank();
  turn(phone, "lessons", true, "2026-11-02T10:00:00.000Z");
  turn(laptop, "drills", true, "2026-11-02T10:05:00.000Z");
  const now = Date.parse("2026-11-03T00:00:00Z");
  const p2 = M.mergeRemote(clone(phone), [clone(M.toBlob(laptop, "devL", "2026-11-03T00:00:00.000Z"))], { deviceId: "devP", now });
  const l2 = M.mergeRemote(clone(laptop), [clone(M.toBlob(phone, "devP", "2026-11-03T00:00:00.000Z"))], { deviceId: "devL", now });
  chk(same(R.failRulesAlso(p2.preferences.failRulesAlso), { lessons: true, drills: true }), "the phone keeps lessons and takes drills", JSON.stringify(p2.preferences.failRulesAlso));
  chk(same(R.failRulesAlso(l2.preferences.failRulesAlso), { lessons: true, drills: true }), "the laptop the same, the other way round", JSON.stringify(l2.preferences.failRulesAlso));
  const later = clone(l2);
  turn(later, "lessons", false, "2026-11-04T00:00:00.000Z");
  const p3 = M.mergeRemote(clone(p2), [clone(M.toBlob(later, "devL", "2026-11-05T00:00:00.000Z"))], { deviceId: "devP", now: Date.parse("2026-11-05T00:00:00Z") });
  chk(same(R.failRulesAlso(p3.preferences.failRulesAlso), { drills: true }), "the same switch changed later on one device wins on the other", JSON.stringify(p3.preferences.failRulesAlso));
  const snap = M.mergeSnapshot(clone(phone), clone(laptop), {});
  chk(same(R.failRulesAlso(snap.preferences.failRulesAlso), { lessons: true, drills: true }), "a backup of the laptop imported on the phone keeps both too", JSON.stringify(snap.preferences.failRulesAlso));
  chk(!M.DEVICE_PREFERENCES.includes("failRulesAlso"), "it is the person's choice, not the device's: it syncs");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (D to K) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ── the browser ────────────────────────────────────────────────────── */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
let ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
let page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));

const STRICT = { difficulty: "master", minWpm: 400 };
const RESET = ["difficulty", "minWpm", "minAcc", "minBurst", "failRulesAlso", "spaceSkipsWords", "forgiveErrors", "stopOnError", "ignoreCapitalization", "skipPunctuation"];
/* The active profile's preferences: the keys above cleared, then these. */
async function prefs(p) {
  if (!page.url().startsWith(B)) await page.goto(B + "/privacy/");
  await page.evaluate(async ([pr, keys]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((q) => { q.preferences = q.preferences || {}; for (const k of keys) delete q.preferences[k]; Object.assign(q.preferences, pr); return q; });
  }, [p, RESET]);
}
async function open(url) {
  await page.goto(B + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 15000 });
}
const eng = (expr) => page.evaluate(`(() => { const e = window.__tt; return ${expr}; })()`);
const text = () => eng("Array.isArray(e.target) ? e.target.join(' ') : String(e.target)");
const card = () => page.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 }).catch(() => null);
const failed = () => page.evaluate(() => { const h = document.getElementById("tt-failed"); return h ? h.dataset.reason : null; });
const cardText = () => page.evaluate(() => (document.querySelector("#tt-results .results__intro") || {}).textContent || "");
const sessions = () => page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions || []);
const profileNow = () => page.evaluate(async () => { const a = (await import("/assets/js/profiles.js")).getActive(); return { preferences: a.preferences, preferencesAt: a.preferencesAt }; });
const wrongFor = (ch) => (ch === "x" ? "z" : "x");
/* Type `t` with its first letter wrong (master fails a test on it) at
   about 200 wpm (a 400 wpm minimum fails a test at the third word). */
async function typeWithSlip(t) {
  await page.keyboard.type(wrongFor(t[0]), { delay: 60 });
  await page.keyboard.press("Backspace");
  await page.keyboard.type(t, { delay: 60 });
}
const rulesWord = () => page.evaluate(() => document.getElementById("tt-rules-word").textContent.trim());

/* ── D. a timed test still fails ───────────────────────────────────── */
console.log("\nD. a timed test fails as before");
await prefs(STRICT);
await open("/practice/?mode=time&duration=15");
{
  chk(await eng("e.difficulty") === "master" && await eng("e.minWpm") === 400, "the test runs at master with a 400 wpm minimum");
  const t = await text();
  await page.keyboard.type(t[0] + wrongFor(t[1]), { delay: 60 });
  await card();
  chk(await failed() === "master", "the first wrong key fails it", String(await failed()));
  chk(/not saved/.test(await cardText()) && !/You chose to have/.test(await cardText()), "the card says it is not saved, and nothing about practice");
}
await prefs({ minWpm: 400 });
await open("/practice/?mode=time&duration=15");
{
  const ws = (await text()).split(" ");
  await page.keyboard.type(`${ws[0]} ${ws[1]} `, { delay: 60 });
  chk(await page.getAttribute("#tt-stage", "data-state") === "running", "a speed minimum alone waits for the third word");
  await page.keyboard.type(`${ws[2]} `, { delay: 60 });
  await card();
  chk(await failed() === "minWpm", "and fails the test there", String(await failed()));
}

/* ── E. practice does not fail ─────────────────────────────────────── */
console.log("\nE. a lesson, a drill, a book page and a poem finish normally");
const drills = JSON.parse(read("_site/data/drills.json"));
const poems = JSON.parse(read("_site/data/poetry.json"));
const shortPoem = poems.slice().sort((a, b) => a.text.length - b.text.length)[0];
for (const [name, url, shorten] of [
  ["a lesson", "/practice/?lesson=1", true],
  ["a drill", `/practice/?mode=words&words=20&drill=${encodeURIComponent(drills[0].id)}`, false],
  ["a book page", "/practice/?book=aesops-fables&ch=0&page=0", true],
  ["a poem", `/practice/?mode=poem&pid=${encodeURIComponent(shortPoem.id)}&from=poem`, false],
]) {
  await prefs(STRICT);
  await open(url);
  chk(await eng("e.difficulty") === "normal" && await eng("e.minWpm") === 0, `${name}: runs at normal difficulty with no minimum`, JSON.stringify([await eng("e.difficulty"), await eng("e.minWpm")]));
  /* A long text is cut to a few words, on the same engine and the same
     page, so the check types a whole run in seconds. */
  if (shorten) await page.evaluate(() => window.__tt.start("the cat sat on a mat and ran far away"));
  const before = (await sessions()).length;
  const t = await text();
  await typeWithSlip(t.length > 400 ? t.slice(0, 400) : t);
  if (t.length > 400) await page.keyboard.press("Escape");
  await card();
  const runs = await sessions();
  chk(await failed() === null && /Here's how you did/.test(await cardText()), `${name}: a wrong key and 200 wpm do not fail it; the card is the usual one`, (await cardText()).slice(0, 120));
  chk(runs.length === before + 1 && runs[0].rule === "standard", `${name}: it is saved, with rules standard`, JSON.stringify(runs[0] && { mode: runs[0].mode, rule: runs[0].rule }));
  if (name === "a lesson") {
    const note = await page.evaluate(() => [...document.querySelectorAll("#tt-results .results__note")].map((n) => n.textContent.trim()).join(" | "));
    chk(/Lesson passed/.test(note), "a lesson: its own pass mark decides, and a 400 wpm test minimum does not", note);
  }
}
await prefs(STRICT);
await open("/practice/?mode=zen");
{
  chk(await eng("e.difficulty") === "normal" && await eng("e.minWpm") === 0, "zen: normal difficulty, no minimum");
  await page.keyboard.type("xqzj the cat sat", { delay: 60 });
  chk(await page.getAttribute("#tt-stage", "data-state") === "running", "zen: wrong keys and a slow start fail nothing");
}
await open("/practice/?mode=adaptive");
chk(await eng("e.difficulty") === "normal" && await eng("e.minWpm") === 0, "adaptive: normal difficulty, no minimum");
await open("/practice/?challenge=sprint");
{
  chk(await eng("e.difficulty") === "normal" && await eng("e.minWpm") === 0, "a challenge: judged by its own rules and goal, not the test's difficulty or minimum");
  const t = await text();
  await page.keyboard.type(t[0] + wrongFor(t[1]), { delay: 60 });
  chk(await page.getAttribute("#tt-stage", "data-state") === "running", "a challenge: a wrong key does not fail it");
}
/* Practice my mistakes: a test with a miss, finished under no rules,
   then master and the minimum set before the button is pressed. */
await prefs({});
await open("/practice/?mode=words&words=10");
{
  const t = await text();
  await page.keyboard.type(wrongFor(t[0]) + t.slice(1), { delay: 15 });
  await card();
  await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.difficulty = "master"; q.preferences.minWpm = 400; return q; }); });
  const btn = await page.$("#tt-practice-missed");
  if (btn) await btn.click();
  await page.waitForFunction(() => document.getElementById("tt-results").hidden && window.__tt && window.__tt.running === false, null, { timeout: 8000 }).catch(() => {});
  chk(!!btn && await eng("e.difficulty") === "normal" && await eng("e.minWpm") === 0, "Practice my mistakes: normal difficulty, no minimum, with master and 400 wpm set", JSON.stringify([!!btn, await eng("e.difficulty"), await eng("e.minWpm")]));
}

/* ── F. assists still apply in a lesson ─────────────────────────────── */
console.log("\nF. assists and stop on error still apply in a lesson");
await prefs({ ...STRICT, forgiveErrors: true });
await open("/practice/?lesson=1");
{
  await page.evaluate(() => window.__tt.start("alpha beta gamma"));
  await page.keyboard.type("al ", { delay: 40 });
  chk(await eng("e.cursor") === 6 && await eng("e.forgiveErrors") === true, "an assist applies, and a space mid-word goes on to the next one", `cursor=${await eng("e.cursor")}`);
  chk(await eng("e.difficulty") === "normal", "and the lesson is still at normal difficulty");
}
await prefs({ ...STRICT, stopOnError: "letter" });
await open("/practice/?lesson=1");
{
  await page.evaluate(() => window.__tt.start("alpha beta gamma"));
  await page.keyboard.type("x", { delay: 40 });
  chk(await eng("e.cursor") === 0 && await eng("e.errors") === 1 && await page.getAttribute("#tt-stage", "data-state") !== "done",
    "stop on error: the cursor waits for the right key, and nothing fails", `cursor=${await eng("e.cursor")}`);
}
await prefs({ ...STRICT, ignoreCapitalization: true });
await open("/practice/?lesson=1");
{
  await page.evaluate(() => window.__tt.start("Alpha Beta and more words here now"));
  const before = (await sessions()).length;
  await page.keyboard.type("alpha beta and more words here now", { delay: 60 });
  await card();
  const runs = await sessions();
  chk(await eng("e.errors") === 0 && runs.length === before + 1 && runs[0].rule === "assisted", "ignore capitalization: a and A are one key, and the lesson run is saved as assisted", JSON.stringify([await eng("e.errors"), runs[0] && runs[0].rule]));
}

/* ── G. the field's one home is Settings; Test rules sets the level ── */
console.log("\nG. Settings writes the field, and Test rules sets the level");
await prefs(STRICT);
await open("/practice/?mode=time&duration=30");
{
  /* Test rules: five levels as one choice (plans/quiet.md, S7). */
  await openOptions(page);
  await page.click("#tt-rules");
  await page.waitForFunction(() => document.getElementById("tt-rules-dialog").open);
  const levels = () => page.evaluate(() => ({
    all: [...document.querySelectorAll('#tt-rules-dialog input[name="level"]')].map((r) => r.value),
    checked: (document.querySelector('#tt-rules-dialog input[name="level"]:checked') || {}).value,
    assisted: !document.querySelector('#tt-rules-dialog input[name="level"][value="assisted"]').disabled,
    others: document.querySelectorAll("#tt-rules-dialog input:not([name='level']), #tt-rules-dialog select").length,
    note: document.querySelector("#tt-rules-dialog [data-rules-note]").textContent,
  }));
  let d = await levels();
  chk(same(d.all, ["standard", "assisted", "strict", "expert", "master"]) && d.others === 0, "Test rules holds the five levels and no other control", JSON.stringify(d));
  chk(d.checked === "master" && !d.assisted && /first wrong key/.test(d.note), "it shows the level the rules in force make, and Assisted cannot be chosen with no assist on", JSON.stringify(d));
  await page.check('#tt-rules-dialog input[name="level"][value="strict"]');
  let pr = (await profileNow()).preferences;
  chk(pr.difficulty === "normal" && pr.oppositeShift === true && pr.minWpm === 400, "Strict sets Normal difficulty and Opposite-hand Shift, and leaves the minimums alone", JSON.stringify([pr.difficulty, pr.oppositeShift, pr.minWpm]));
  await page.check('#tt-rules-dialog input[name="level"][value="expert"]');
  pr = (await profileNow()).preferences;
  chk(pr.difficulty === "expert" && pr.oppositeShift === false, "Expert sets the difficulty and turns Opposite-hand Shift off", JSON.stringify([pr.difficulty, pr.oppositeShift]));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("tt-rules-dialog").open);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  chk(await rulesWord() === "expert", "and the bar names the level once the dialog closes", await rulesWord());
  /* With an assist on, the level is Assisted, and it can be left. */
  await prefs({ forgiveErrors: true, lazyMode: true });
  await open("/practice/?mode=time&duration=30");
  await openOptions(page);
  await page.click("#tt-rules");
  await page.waitForFunction(() => document.getElementById("tt-rules-dialog").open);
  d = await levels();
  chk(d.checked === "assisted" && d.assisted, "with an assist on the level is Assisted", JSON.stringify(d));
  await page.check('#tt-rules-dialog input[name="level"][value="standard"]');
  pr = (await profileNow()).preferences;
  d = await levels();
  chk(pr.forgiveErrors === false && pr.lazyMode === false && pr.difficulty === "normal" && d.checked === "standard" && !d.assisted, "Standard turns every assist off, and Assisted is then not on offer", JSON.stringify([pr.forgiveErrors, pr.lazyMode, d]));
  /* Customize: the dialog closes, and Settings opens over the test at
     Typing test, one dialog at a time. */
  await page.click("#tt-rules-customize");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-panel-open") === "settings" && !!document.querySelector("dialog[open] #typing-test"), null, { timeout: 15000 }).catch(() => {});
  const over = await page.evaluate(() => ({ panel: document.documentElement.getAttribute("data-panel-open"), rules: document.getElementById("tt-rules-dialog").open, dialogs: document.querySelectorAll("dialog[open]").length, hash: location.hash, path: location.pathname }));
  chk(over.panel === "settings" && !over.rules && over.dialogs === 1 && over.path === "/settings/typing-test/", "Customize closes Test rules and opens Settings over the test at Typing test's page, one dialog open", JSON.stringify(over));

  /* The kinds of practice: Settings alone. */
  await prefs(STRICT);
  await page.goto(B + "/settings/", { waitUntil: "load" });
  await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(300);
  const tick = (value) => page.evaluate((v) => document.querySelector(`#fail-rules-also input[value="${v}"]`).click(), value);
  const row = () => page.evaluate(() => {
    const r = document.getElementById("fail-rules-also");
    return { boxes: Object.fromEntries([...r.querySelectorAll('input[name="failRulesAlso"]')].map((b) => [b.value, b.checked])), labels: [...r.querySelectorAll('input[name="failRulesAlso"]')].map((b) => b.closest("label").textContent.trim()), list: document.getElementById("pref-failRulesAlso").value, changed: r.hasAttribute("data-changed"), reset: !!r.querySelector(".settings-reset:not([hidden])"), page: document.getElementById("minimums").contains(r) };
  });
  let s = await row();
  /* The build sets the page's quotes curly (the style review's
     curly-copy), the code keeps them straight. */
  const flatQ = (t) => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  chk(s.page && Object.keys(s.boxes).length === 6 && Object.values(s.boxes).every((v) => !v) && same(s.labels.map(flatQ), R.RULE_GROUPS.map((g) => g.label)), "Settings lists the six kinds of practice under Minimums, none on, by the labels the code names them", JSON.stringify(s));
  await tick("lessons");
  const p1 = await profileNow();
  chk(p1.preferences.failRulesAlso && p1.preferences.failRulesAlso.lessons === true && !!p1.preferencesAt["failRulesAlso.lessons"],
    "turning Lessons on writes preferences.failRulesAlso.lessons, stamped on its own for sync", JSON.stringify(p1.preferences.failRulesAlso));
  await page.waitForTimeout(200);
  s = await row();
  chk(s.boxes.lessons === true && s.list === "lessons" && s.changed && s.reset, "and marks the row as changed, with Reset", JSON.stringify(s));
  await tick("drills");
  await tick("lessons");
  const p2 = await profileNow();
  chk(same(R.failRulesAlso(p2.preferences.failRulesAlso), { drills: true }), "drills on, lessons off", JSON.stringify(p2.preferences.failRulesAlso));
  await page.waitForTimeout(200);
  await page.evaluate(() => { const b = document.querySelector("#fail-rules-also .settings-reset"); b.focus(); b.click(); });
  await page.waitForTimeout(200);
  s = await row();
  const p3 = await profileNow();
  chk(Object.values(s.boxes).every((v) => !v) && s.list === "" && !s.changed && same(R.failRulesAlso(p3.preferences.failRulesAlso), {}),
    "Reset turns every group off, in the profile and on the page", JSON.stringify([s, p3.preferences.failRulesAlso]));
}

/* ── H. with lessons added ──────────────────────────────────────────── */
console.log("\nH. with lessons added, a lesson fails and says why");
await prefs({ ...STRICT, failRulesAlso: { lessons: true } });
await open("/practice/?lesson=1");
{
  chk(await eng("e.difficulty") === "master" && await eng("e.minWpm") === 400, "the lesson runs at master with the 400 wpm minimum");
  const before = (await sessions()).length;
  const t = await text();
  await page.keyboard.type(wrongFor(t[0]), { delay: 60 });
  await card();
  const said = await cardText();
  chk(await failed() === "master" && /Failed: a wrong key, on master difficulty/.test(said), "the first wrong key fails it, and the card says why, as a test's does", said.slice(0, 160));
  chk(/You chose to have your difficulty and minimums apply to lessons\. Test rules can change that\./.test(said), "and that the rules apply because lessons were added", said);
  chk((await sessions()).length === before, "it is not saved");
}
await open("/practice/?mode=words&words=20&drill=" + encodeURIComponent(drills[0].id));
chk(await eng("e.difficulty") === "normal", "a drill is still at normal difficulty: only lessons were added");
await prefs({ ...STRICT, failRulesAlso: { zen: true } });
await open("/practice/?mode=zen");
chk(await eng("e.difficulty") === "master" && await eng("e.minWpm") === 400 && await rulesWord() === "master", "with zen added, zen runs at master, and the bar says so");

/* ── I. the rule word, and the first paint ─────────────────────────── */
console.log("\nI. the rule word in the bar, and in the first paint");
await prefs(STRICT);
await open("/practice/?mode=time&duration=30");
chk(await rulesWord() === "master", "a test with master set: the bar says master");
const rec = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
chk(rec.u === "master" && !("uz" in rec), "tt:first-test keeps master for a test, and nothing for zen", JSON.stringify({ u: rec.u, uz: rec.uz }));
await open("/practice/?mode=zen");
chk(await rulesWord() === "standard", "zen with master set and zen not added: the bar says standard");
await open("/practice/?lesson=1");
const recL = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
chk(recL.u === "master", "a visit to a lesson leaves the test's rule word in the record", JSON.stringify({ u: recL.u }));
{
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p2 = await ctx2.newPage();
  await p2.goto(B + "/privacy/");
  await p2.evaluate(async (r) => { localStorage.setItem("tt:first-test", JSON.stringify(r)); }, recL);
  await p2.route("**/assets/js/**", (r) => r.abort());
  const early = async (url) => { await p2.goto(B + url, { waitUntil: "load" }); return p2.evaluate(() => ({ word: document.getElementById("tt-rules-word").textContent.trim(), name: document.getElementById("tt-rules").getAttribute("aria-label") })); };
  const t = await early("/practice/?mode=time&duration=30");
  chk(t.word === "master" && t.name === "Test rules: master", "before any module loads, a test's bar says master", JSON.stringify(t));
  const z = await early("/practice/?mode=zen");
  chk(z.word === "standard" && z.name === "Test rules: standard", "and zen's says standard, not a rule that no longer applies to it", JSON.stringify(z));
  await p2.evaluate(() => { const r = JSON.parse(localStorage.getItem("tt:first-test")); r.uz = "master"; localStorage.setItem("tt:first-test", JSON.stringify(r)); });
  const z2 = await early("/practice/?mode=adaptive");
  chk(z2.word === "master", "with zen and adaptive added (uz), adaptive's first paint says master", JSON.stringify(z2));
  await ctx2.close();
}
await prefs({ ...STRICT, failRulesAlso: { zen: true } });
await open("/practice/?mode=time&duration=30");
const recZ = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
chk(recZ.u === "master" && recZ.uz === "master", "with zen added, the record keeps master for zen too", JSON.stringify({ u: recZ.u, uz: recZ.uz }));

/* ── J. it persists, syncs and travels ─────────────────────────────── */
console.log("\nJ. the field persists, survives a sync fold, and travels");
await prefs({ failRulesAlso: {} });
await page.goto(B + "/privacy/");
await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.setFailRulesFor("lessons", true); m.setFailRulesFor("texts", true); });
await page.reload({ waitUntil: "load" });
{
  const tc = await page.evaluate(async () => (await import("/assets/js/profiles.js")).testConfig().failRulesAlso);
  chk(same(tc, { lessons: true, texts: true }), "it is still there after a reload", JSON.stringify(tc));
  const folded = await page.evaluate(async () => {
    const P = await import("/assets/js/profiles.js");
    const M = await import("/assets/js/sync/merge.js");
    const mine = JSON.parse(JSON.stringify(P.getActive()));
    const other = JSON.parse(JSON.stringify(mine));
    const later = new Date(Date.now() + 60000).toISOString();
    other.preferences.failRulesAlso = { ...other.preferences.failRulesAlso, zen: true, texts: false };
    other.preferencesAt = { ...other.preferencesAt, failRulesAlso: later, "failRulesAlso.zen": later, "failRulesAlso.texts": later };
    const out = M.mergeRemote(mine, [M.toBlob(other, "devOther", later)], { deviceId: "devMine", now: Date.now() + 120000 });
    return { mine: P.testConfig(out).failRulesAlso };
  });
  chk(same(folded.mine, { lessons: true, zen: true }), "a fold with another device's later switches keeps this one's lessons and takes its zen on and texts off", JSON.stringify(folded));
  const file = await page.evaluate(async () => {
    const P = await import("/assets/js/profiles.js");
    const f = P.settingsFile();
    const had = f.preferences.failRulesAlso;
    P.setFailRulesFor("lessons", false);
    P.setFailRulesFor("texts", false);
    const r = await P.importSettings(new File([JSON.stringify(f)], "s.json", { type: "application/json" }));
    return { had, after: P.testConfig().failRulesAlso, count: r.count };
  });
  chk(same(R.failRulesAlso(file.had), { lessons: true, texts: true }) && same(file.after, { lessons: true, texts: true }), "the settings file carries it out and back in", JSON.stringify(file));
  const reset = await page.evaluate(async () => { const P = await import("/assets/js/profiles.js"); P.resetSettings(); const a = P.getActive(); return { stored: a.preferences.failRulesAlso, read: P.testConfig().failRulesAlso }; });
  chk(same(reset.read, {}) && Object.values(reset.stored || {}).every((v) => v === false), "Reset settings turns every group off, keeping each part as off so the reset syncs", JSON.stringify(reset));
}

/* ── K. Type this test, on a shared run's page ─────────────────────── */
console.log("\nK. Type this test: no fail unless it is added");
await prefs({});
await open("/practice/?mode=words&words=10");
let shared = null;
{
  const t = await text();
  await page.keyboard.type(t, { delay: 90 });
  await card();
  await page.waitForFunction(() => { const b = document.getElementById("tt-share"); return b && (b.getAttribute("data-share-url") || "").includes("#"); }, null, { timeout: 10000 }).catch(() => {});
  shared = await page.evaluate(() => { const b = document.getElementById("tt-share"); return b ? b.getAttribute("data-share-url") : null; });
  chk(!!shared && shared.includes("#"), "a finished test gives a link to its run", String(shared).slice(0, 80));
}
if (shared) {
  const runGhost = async (also) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
    await p.goto(B + "/privacy/");
    await p.evaluate(async (a) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { Object.assign(q.preferences, { difficulty: "master", minWpm: 400, failRulesAlso: a }); return q; }); }, also);
    await p.goto(shared.startsWith("http") ? shared.replace(/^https?:\/\/[^/]+/, B) : B + shared, { waitUntil: "load" });
    await p.waitForSelector("#tt-type-this", { timeout: 10000 });
    await p.click("#tt-type-this");
    await p.waitForSelector("#tt-ghost-input", { timeout: 10000 });
    const tgt = await p.evaluate(() => window.__ttGhost.state().test.target);
    await p.keyboard.type(wrongFor(tgt[0]), { delay: 60 });
    await p.keyboard.press("Backspace");
    await p.keyboard.type(tgt, { delay: 60 });
    await p.waitForTimeout(800);
    const out = await p.evaluate(() => ({ hint: (document.querySelector(".ghost-run__hint") || {}).textContent || "", vs: !!document.querySelector("[data-ghost-vs]") }));
    await c.close();
    return out;
  };
  const a = await runGhost({});
  chk(a.vs && !/broke one of your test rules/.test(a.hint), "with master and 400 wpm set, Type this test finishes and compares, no fail", JSON.stringify(a).slice(0, 200));
  const b = await runGhost({ shared: true });
  chk(!b.vs && /broke one of your test rules/.test(b.hint) && /apply to Type this test\. Settings can change that\./.test(b.hint), "with it added, it fails, and says why", JSON.stringify(b).slice(0, 240));
}

chk(errors.length === 0, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
