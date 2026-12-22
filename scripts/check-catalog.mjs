#!/usr/bin/env node
/* The challenges and drills say what their runs do
   (plans/challenges-drills.md; the owner's acceptance of its twelve
   recommendations, 8 November 2026).

     A. Every challenge's text is long enough for its goal: a word count
        gets every word its card says, a timed run streams more as it
        goes, and each source types what its card names (numbers from
        the numbers list, code from a code list, symbols and nothing
        else, a mountain of three parts). Every challenge has a goal.
        The catalog: every challenge made from its family's table, every
        id the site has used opening one, the five speed tiers keeping
        their names, an old best counting only when it meets the new
        goal, and a daily and a weekly picked by the date.
     B. Every drill types on every layout it claims: a drill of places
        is made, on each of the layouts, from that layout's keys, and
        types each of them and nothing else; any other drill suits a
        layout exactly when the layout has every character it types,
        and its keys list every character its words type, with no word
        drawn twice.
     C. Old addresses still open what they opened: ?challenge=zen opens
        Zen, ?challenge=word-50 the tier it became.
     D. Progress survives: drill bests and challenges tried merge
        between devices without losing or doubling anything.
     E. In a browser (BASE_URL): a challenge turns the assists off; a
        timed challenge streams; Symbols only types symbols; on Dvorak
        Home row types Dvorak's home row; a drill a layout cannot type
        says so; a drill typed at 95% over 20 keys is done and keeps its
        best; a challenge missed is kept as tried; /challenges/ lists
        every ladder and tier with counts from the data, and today's
        challenge says when it is cleared.

   Usage: node scripts/check-catalog.mjs            A to D
          BASE_URL=http://127.0.0.1:PORT node scripts/check-catalog.mjs   and E */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => import(pathToFileURL(path.join(ROOT, p)).href);
/* A list under ShareAlike carries its licence beside the words. */
const list = (id) => { const j = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/words", `${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };

const challenges = (await imp("src/_data/challenges.js")).default;
const drills = (await imp("src/_data/drills.js")).default;
const runner = await imp("src/assets/js/engine/challenge-runner.js");
const catalog = await imp("src/assets/js/engine/catalog.js");
const { keyMap, keyCellFor, LAYOUT_LIST } = await imp("src/assets/js/engine/layouts.js");
const Letters = await imp("src/assets/js/engine/letters.js");
const { drillSuits } = await imp("src/assets/js/engine/mode-lists.js");

/* ── A. challenges ─────────────────────────────────────────────────── */
console.log("\nA. every challenge's text is long enough for its goal");
const OLD_IDS = ["sprint", "marathon", "word-100", "word-500", "quote-chase", "mountain-climb", "pangram", "numbers", "punctuation", "code-mode", "zen",
  "lightning-15", "blitz-30", "two-min", "ten-min", "word-50", "word-200", "word-1000", "perfect-100", "precision-50", "stop-on-error",
  "speed-tier-bronze", "speed-tier-silver", "speed-tier-gold", "speed-tier-platinum", "speed-tier-diamond", "long-quote", "poetry-run", "speech-run",
  "code-marathon", "symbols-only", "uppercase-sprint", "numbers-100", "alphabet-sprint", "numbers-alphabet", "no-backspace", "comeback", "hour-of-power"];
{
  const bad = [];
  let n = 0;
  const cache = {};
  const words = (id) => (cache[id] ||= list(id));
  for (const c of challenges) {
    const src = c.source || {};
    if (!c.goal || !c.goal.wpm) { bad.push(`${c.id}: no goal`); continue; }
    if (["quote", "poetry", "speech", "pangrams"].includes(src.type)) continue;
    const listId = runner.sourceList(src, "en");
    if (!listId && !["symbols", "literal"].includes(src.type)) { bad.push(`${c.id}: no source`); continue; }
    if (listId && !fs.existsSync(path.join(ROOT, "src/data/words", `${listId}.json`))) { bad.push(`${c.id}: no list ${listId}`); continue; }
    const wl = listId ? words(listId) : null;
    const text = await runner.buildSourceText(src, { wordlist: wl, count: runner.sourceCount(c) });
    const toks = text.split(/\s+/).filter(Boolean);
    n++;
    if (c.mode === "words" && toks.length < c.words) bad.push(`${c.id}: ${toks.length} words for ${c.words}`);
    if (c.mode === "time") {
      const pool = runner.streamPool(c, wl);
      if (!pool || !pool.length) bad.push(`${c.id}: a timed run with nothing to stream`);
      /* The first words cover the run at its goal, before any stream. */
      const need = Math.ceil((c.durationSec / 60) * c.goal.wpm * 1.2);
      if (toks.length < Math.min(need, 400)) bad.push(`${c.id}: ${toks.length} words to start, ${need} at its goal`);
    }
    if (wl && src.type !== "mountain") {
      /* A code list holds a few items of two words ("get; set;"). */
      const have = new Set(wl.flatMap((w) => String(w).split(/\s+/)));
      const stray = toks.filter((t) => !have.has(t));
      if (stray.length) bad.push(`${c.id}: ${stray.slice(0, 3).join(" ")} not in ${listId}`);
    }
  }
  chk(bad.length === 0 && n > 400, `A1 ${n} challenges built from their lists: each long enough, each from its list, each with a goal`, bad.slice(0, 6).join("; "));
  const by = (id) => challenges.find((c) => c.id === catalog.resolveChallengeId(id));
  const sym = await runner.buildSourceText(by("symbols-only").source, { count: 30 });
  chk(sym.split(" ").length === 30 && !/[\p{L}\p{N}]/u.test(sym), "A2 Symbols only types 30 symbols and no letter or digit", sym.slice(0, 60));
  const en5 = list("en-5k");
  const mt = (await runner.buildSourceText(by("mountain-climb").source, { wordlist: en5, count: 80 })).split(" ");
  const rank = new Map(en5.map((w, i) => [w, i]));
  const parts = [mt.slice(0, 20), mt.slice(20, 50), mt.slice(50)];
  chk(mt.length === 80 && parts[0].every((w) => rank.get(w) < 200) && parts[1].every((w) => rank.get(w) >= 200 && rank.get(w) < 1000) && parts[2].length === 30 && parts[2].every((w) => rank.get(w) >= 1000),
    "A3 Mountain climb has three parts, each harder: words 1 to 200, 201 to 1,000, then 1,001 to 5,000", parts.map((p) => p.length).join("+"));
  const nums = new Set(list("numbers"));
  const t100 = (await runner.buildSourceText(by("numbers-100").source, { wordlist: list("numbers"), count: 100 })).split(" ");
  chk(t100.length === 100 && t100.every((t) => nums.has(t)), "A4 100 numbers types 100 numbers from the numbers list", t100.length);
  const js = new Set(list("code-js"));
  const cm = (await runner.buildSourceText(by("code-marathon").source, { wordlist: list("code-js"), count: 200 })).split(" ");
  chk(cm.length === 200 && cm.every((t) => js.has(t)), "A5 Code marathon types 200 tokens of the JavaScript list", cm.length);
  const hour = by("hour-of-power");
  chk(hour && runner.streamPool(hour, list("en-5k")) && runner.sourceCount(hour) >= 400, "A6 Hour of power starts with 400 words and streams the rest", hour && hour.id);
  chk(!challenges.some((c) => c.id === "zen" || c.mode === "zen") && catalog.CHALLENGE_GONE.zen === "/practice/?mode=zen", "A7 Zen is not a challenge; its old id opens Zen");
  const fair = [
    runner.evaluateGoal({ wpm: 40, acc: 90 }, { wpm: 60, accuracy: 99, suspect: true }).passed,
    runner.evaluateGoal({ wpm: 40, acc: 90 }, { wpm: 60, accuracy: 99, mods: "b" }).passed,
    runner.evaluateGoal({ wpm: 40, acc: 90 }, { wpm: 60, accuracy: 99, rule: "assisted" }).passed,
    runner.evaluateGoal({ wpm: 40, acc: 90 }, { wpm: 60, accuracy: 99, rule: "standard" }).passed,
  ];
  chk(String(fair) === "false,false,false,true", "A8 a flagged, modified or assisted run clears nothing; a fair one does", String(fair));
  const ids = new Set(challenges.map((c) => c.id));
  const lost = OLD_IDS.filter((id) => id !== "zen" && !ids.has(catalog.resolveChallengeId(id)));
  chk(ids.size === challenges.length && lost.length === 0, `A9 every one of the ${OLD_IDS.length} ids the site has used opens a challenge (Zen, Zen), and no id is used twice`, lost.join(" "));
  const ladders = new Set(challenges.map((c) => c.ladder));
  chk(challenges.length >= 500 && challenges.length <= 600 && ladders.size > 100, `A10 the catalog: ${challenges.length} challenges in ${ladders.size} ladders, from ${catalog.CHALLENGE_FAMILIES.length} families`);
  const tiers = ["speed-tier-bronze", "speed-tier-silver", "speed-tier-gold", "speed-tier-platinum", "speed-tier-diamond"].map((id) => by(id));
  chk(tiers.map((c) => c.tierName).join() === "Bronze,Silver,Gold,Platinum,Diamond" && tiers.every((c) => c.ladder === "sp-60"), "A11 the five speed tiers keep their names, as tiers of Speed, 60 seconds", tiers.map((c) => `${c.id}:${c.tierName}`).join(" "));
  const d1 = catalog.dailyChallenge(challenges, new Date(2026, 10, 8)), d2 = catalog.dailyChallenge(challenges, new Date(2026, 10, 8, 23)), d3 = catalog.dailyChallenge(challenges, new Date(2026, 10, 9));
  const w1 = catalog.weeklyChallenge(challenges, new Date(2026, 10, 9)), w2 = catalog.weeklyChallenge(challenges, new Date(2026, 10, 15));
  const days = Array.from({ length: 60 }, (_, i) => catalog.dailyChallenge(challenges, new Date(2026, 10, 1 + i)));
  chk(d1 && d1 === d2 && catalog.challengeSeconds(d1) <= 120 && catalog.challengeSeconds(w1) >= 300 && w1 === w2 && days.every((c) => catalog.challengeSeconds(c) <= 120) && new Set(days.map((c) => c.id)).size > 30,
    "A12 the daily is the same all day and under two minutes, the weekly the same all week and five minutes or more, and they vary", `${d1.id} ${d3.id} ${w1.id}`);
  const sprint = by("sprint");
  const okOld = catalog.challengeBestFor({ sprint: { wpm: 61, acc: 96 } }, sprint), lowOld = catalog.challengeBestFor({ "lightning-15": { wpm: 81, acc: 94 } }, by("lightning-15"));
  chk(okOld && okOld.wpm === 61 && !lowOld, "A13 an old best counts for the challenge it became when it meets that goal (Lightning at 94% does not meet 95%)");
  const runs = catalog.dayRuns(["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-05", "2026-11-06"], "2026-11-07");
  chk(runs.longest === 3 && runs.current === 2, "A14 days in a row: the longest run, and the run that reaches yesterday", JSON.stringify(runs));
}

/* ── B. drills ─────────────────────────────────────────────────────── */
console.log("\nB. every drill types on every layout it claims");
{
  const layouts = LAYOUT_LIST.filter((l) => l.id !== "numpad").map((l) => l.id);
  /* The words a drill takes are the ones Training takes: the language of
     the list chosen, or the layout's own where its script differs
     (engine/layout-langs.js, through trainingList). */
  const words = {};
  const wordsOf = (lang) => words[lang] || (words[lang] = (() => { try { return list(`${lang}-5k`); } catch { return list(`${lang}-1k`); } })());
  const positional = Object.keys(catalog.POSITIONAL).map((id) => drills.find((d) => d.id === id) || { id });
  const bad = [];
  let runs = 0;
  for (const d of positional) {
    for (const lay of layouts) {
      const chars = catalog.positionalChars(d.id, lay);
      /* A one-handed layout leaves the other hand's keys empty: the drill
         does not claim it (the list leaves it out of "Suits"). */
      if (!chars.length) { if (!/^dvorak-[lr]$/.test(lay)) bad.push(`${d.id} on ${lay}: no keys`); continue; }
      for (const lang of [Letters.trainingList("en-5k", lay).lang]) {
        const text = catalog.positionalText(d.id, lay, wordsOf(lang), { rng: catalog.seeded(runs + 7) });
        runs++;
        const set = new Set(chars);
        /* A key of two characters (the Arabic lam-alef) types both with
           one press, so its pair is taken out before the rest is read. */
        const multi = chars.filter((c) => Array.from(c).length > 1);
        let plain = text.replace(/ /g, "");
        for (const m of multi) plain = plain.split(m).join("");
        const typed = new Set(Array.from(plain));
        for (const m of multi) if (text.includes(m)) typed.add(m);
        const stray = [...typed].filter((c) => !set.has(c));
        /* Same-finger pairs, Shift and the space bar choose words, not
           every key. */
        const all = new Set(Array.from(text.replace(/ /g, "")));
        const left = catalog.POSITIONAL[d.id].special ? [] : chars.filter((c) => !all.has(c) && !(multi.includes(c) && text.includes(c)));
        const cannot = [...typed].filter((c) => !keyCellFor(c, lay));
        if (stray.length || left.length || cannot.length || text.split(" ").length < 30) bad.push(`${d.id} on ${lay} (${lang}): stray ${stray.join("")} left ${left.join("")} cannot ${cannot.join("")}`);
      }
    }
  }
  chk(positional.length > 100 && positional.every((d) => drills.some((x) => x.id === d.id)) && bad.length === 0, `B1 the ${positional.length} drills of places, on each of ${layouts.length} layouts (${runs} texts): each types its own keys there, every one of them, and nothing else`, bad.slice(0, 4).join("; "));
  const dv = catalog.positionalChars("home-row", "dvorak").join("");
  const cm = catalog.positionalChars("finger-l-index", "colemak").join("");
  chk(dv === "aoeuidhtns" && cm === "pgtdvbPGTDVB", "B2 Home row on Dvorak is a o e u i d h t n s; the left index finger on Colemak is p g t d v b", `${dv} ${cm}`);
  const other = drills.filter((d) => !catalog.isPositional(d.id));
  const mis = [];
  for (const d of other) {
    for (const lay of layouts) {
      const suits = drillSuits(d, keyMap(lay), keyMap("qwerty"));
      const cannot = catalog.untypeable(d.words.join(""), lay, keyCellFor);
      /* A drill of QWERTY's places (Top right) may not suit a layout
         that has its characters elsewhere; nothing else may differ. */
      if (cannot.length && suits) mis.push(`${d.id} on ${lay}: claims to suit, cannot type ${cannot.join("")}`);
      if (!cannot.length && !suits && !(d.keys && /top-right/.test(d.id))) {
        const exact = Array.from(new Set(d.words.join(""))).filter((c) => c.trim() && !keyMap(lay)[c]);
        if (!exact.length) mis.push(`${d.id} on ${lay}: types there, said not to suit`);
      }
    }
  }
  chk(mis.length === 0, `B3 every other drill (${other.length}) suits a layout only when the layout can type it`, mis.slice(0, 4).join("; "));
  const keysBad = drills.filter((d) => { const k = new Set(Array.from(d.keys)); return Array.from(d.words.join("")).some((c) => c.trim() && !k.has(c) && !k.has(c.toLowerCase())); }).map((d) => d.id);
  const dups = drills.filter((d) => !d.ordered && new Set(d.words).size !== d.words.length).map((d) => d.id);
  chk(keysBad.length === 0 && dups.length === 0, "B4 every drill's keys list each character its words type, and no word is drawn twice", [...keysBad, ...dups].join(" "));
  const right = drills.find((d) => d.id === "right-hand");
  const top = drills.find((d) => d.id === "top-row");
  const tw = drills.find((d) => d.id === "speciality-twisters");
  chk(!right.words.includes("limpy") && !/limpy/.test(fs.readFileSync("src/_data/drills.js", "utf8")) && tw.ordered && top.words.filter((w) => w === "tower").length <= 1, "B5 no made-up word, no word twice, the tongue twisters in order");
  const done = [runner.drillOutcome({ accuracy: 95, chars: 20 }).done, runner.drillOutcome({ accuracy: 94.9, chars: 200 }).done, runner.drillOutcome({ accuracy: 100, chars: 19 }).done, runner.drillOutcome({ accuracy: 100, chars: 50, rule: "assisted" }).done];
  chk(String(done) === "true,false,false,false", "B6 a drill is done at 95% over 20 keys, by a fair run", String(done));
}

{
  const byLang = (await imp("src/_data/drillsByLanguage.js")).default;
  const langDrills = byLang.flatMap((l) => l.drills);
  const all = [...drills, ...langDrills];
  const ids = new Set(all.map((d) => d.id));
  const lost = Object.entries(catalog.DRILL_ALIASES).filter(([, to]) => !ids.has(to)).map(([k]) => k);
  const fives = fs.readdirSync(path.join(ROOT, "src/data/words")).filter((f) => /^[a-z]{2}-5k\.json$/.test(f));
  chk(ids.size === all.length && lost.length === 0 && all.length > 2000 && all.length < 2600, `B7 the catalog: ${drills.length} drills on /drills/ and ${langDrills.length} on ${byLang.length} language pages, ${all.length} in all, no id twice, and every old id (bigram-th and the rest) opening the drill it became`, lost.join(" "));
  chk(byLang.every((l) => l.drills.length > 100) && byLang.length >= 17, `B8 every language with a 5,000-word list on the site has its page of pairs, groups and words by rank (${byLang.map((l) => l.code).join(" ")})`, fives.length);
  const bad = [];
  for (const l of byLang) {
    const words = list(l.list);
    for (const d of l.drills) {
      const r = catalog.drillRecipe(d.id);
      const text = catalog.generatedDrillText(d.id, { words, rng: catalog.seeded(5) });
      const toks = text.split(" ");
      if (!r || toks.length < 30) { bad.push(`${d.id}: ${toks.length} words`); continue; }
      if (r.family === "pairs" && !toks.every((t) => t.toLowerCase().includes(r.gram))) bad.push(`${d.id}: a word without ${r.gram}`);
      if (r.family === "bands") { const band = new Set(words.slice(r.from - 1, r.to)); if (!toks.every((t) => band.has(t))) bad.push(`${d.id}: a word outside its band`); }
    }
  }
  chk(bad.length === 0, `B9 every language drill types words of its list that hold its pair or group, or of its band`, bad.slice(0, 4).join("; "));
  const gen = drills.filter((d) => /^(num|sym|cx|you)-/.test(d.id));
  const bad2 = [];
  for (const d of gen) {
    const r = catalog.drillRecipe(d.id);
    const words = r.list === "lang" ? list("en-5k") : r.list === "missed" ? list("missed") : r.list ? list(r.list) : [];
    const text = catalog.generatedDrillText(d.id, { words, rng: catalog.seeded(9) });
    if (text.split(" ").length < 30) bad2.push(`${d.id}: short`);
    if (r.family === "symbols" && !Array.from(r.ch).every((c) => text.includes(c))) bad2.push(`${d.id}: no ${r.ch}`);
    if (r.family === "code") { const have = new Set(words); if (!text.split(" ").every((t) => have.has(t))) bad2.push(`${d.id}: a token not in ${r.list}`); }
    if (r.family === "numbers" && /[^\d\s$.,:/()-]/.test(text)) bad2.push(`${d.id}: ${text.slice(0, 20)}`);
    for (const lay of ["qwerty", "azerty", "qwertz", "dvorak"]) {
      const suits = drillSuits(d, keyMap(lay), keyMap("qwerty"));
      if (r.family === "symbols" && suits !== Array.from(r.ch).every((c) => !!keyMap(lay)[c])) bad2.push(`${d.id} on ${lay}: suits says ${suits}`);
    }
  }
  chk(gen.length > 60 && bad2.length === 0, `B10 the ${gen.length} drills of numbers, symbols, code and your keys each make their text from their list, and a symbol suits a layout only where the layout has it`, bad2.slice(0, 4).join("; "));
}

/* ── D. progress survives ──────────────────────────────────────────── */
console.log("\nD. progress survives");
{
  const { maxTries, maxByField } = await imp("src/assets/js/sync/merge.js");
  const a = { sprint: { n: 3, at: "2026-11-01T00:00:00Z" }, blitz: { n: 1, at: "2026-11-02T00:00:00Z" } };
  const b = { sprint: { n: 2, at: "2026-11-05T00:00:00Z" } };
  const m = maxTries(a, b);
  const twice = maxTries(m, b);
  chk(m.sprint.n === 3 && m.sprint.at === "2026-11-05T00:00:00Z" && m.blitz.n === 1 && JSON.stringify(twice) === JSON.stringify(m), "D1 challenges tried merge to the larger count and the later time, and merging again changes nothing", JSON.stringify(m));
  const d = maxByField({ vowels: { wpm: 40, acc: 97, at: "x" } }, { vowels: { wpm: 52, acc: 96, at: "y" }, numbers: { wpm: 30, acc: 99, at: "z" } });
  chk(d.vowels.wpm === 52 && d.numbers.wpm === 30, "D2 drill bests merge to the faster run of each", JSON.stringify(d));
  const prof = fs.readFileSync("src/assets/js/profiles.js", "utf8");
  const merge = fs.readFileSync("src/assets/js/sync/merge.js", "utf8");
  chk(/challengeTries: \{\}/.test(prof) && /drillBests: \{\}/.test(prof) && /P\.challengeTries =/.test(merge) && /P\.drillBests =/.test(merge) && /challengeTries: obj\(p\.challengeTries\)/.test(merge),
    "D3 a new profile has both, and sync carries and merges both");
}

/* ── C and E. in a browser ─────────────────────────────────────────── */
if (!B) {
  console.log("\n(C and E skipped: set BASE_URL to a served _site)");
} else {
  const { chromium } = await imp("scripts/lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  async function open(url, prefs = {}, settings = {}) {
    if (!page.url().startsWith(B)) await page.goto(B + "/about/");
    await page.evaluate(async ([p, s]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((prof) => { prof.preferences = { ...(prof.preferences || {}), ...p }; prof.settings = { ...(prof.settings || {}), punctuation: false, numbers: false, ...s }; return prof; });
    }, [prefs, settings]);
    await page.goto(B + url);
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 15000 });
  }
  const eng = (expr) => page.evaluate(`(() => { const e = window.__tt; return ${expr}; })()`);
  const prof = () => page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
  const card = () => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 }).catch(() => null);

  console.log("\nC. old addresses");
  await open("/practice/?mode=zen&challenge=zen");
  chk(await eng("e.mode") === "zen" && !(await page.evaluate(() => !!document.getElementById("tt-challenge-header"))), "C1 ?challenge=zen opens Zen, not a challenge", await eng("e.mode"));

  await open("/practice/?mode=words&words=50&challenge=word-50");
  const head = await page.textContent("#tt-challenge-header").catch(() => "");
  chk(await eng("e.mode") === "words" && /Distance, 50 words, 60 wpm/.test(head || ""), "C2 an old link (word-50) opens the challenge it became", head);

  console.log("\nE. in a browser");
  await open("/practice/?mode=time&duration=60&challenge=sprint", { forgiveErrors: true, spaceSkipsWords: true, ignoreCapitalization: true, skipPunctuation: true });
  const as = await eng("[e.forgiveErrors, e.spaceSkipsWords, e.ignoreCapitalization, e.skipPunctuation].join()");
  chk(as === "false,false,false,false", "E1 a challenge turns the four assists off, whatever Settings says", as);
  await open("/practice/?mode=time&duration=60&challenge=speed-tier-diamond");
  const st = await eng("[e.target.split(' ').length, (e.adaptive && e.adaptive.nextWords ? e.adaptive.nextWords(20) : '').split(' ').length]");
  chk(st[0] >= 156 && st[1] >= 20, "E2 Diamond tier starts with enough words for 60 seconds at 130 wpm, and streams more", JSON.stringify(st));
  await open("/practice/?mode=words&words=30&challenge=symbols-only");
  const sy = await eng("e.target");
  chk(sy.split(" ").length === 30 && !/[\p{L}\p{N}]/u.test(sy), "E3 Symbols only types symbols", sy.slice(0, 50));
  await open("/practice/?mode=words&words=20&drill=home-row", {}, { layout: "dvorak" });
  const hr = await eng("e.target");
  chk([...hr.replace(/ /g, "")].every((c) => "aoeuidhtns".includes(c)) && [..."aoeuidhtns"].every((c) => hr.includes(c)), "E4 on Dvorak, Home row types Dvorak's home row, every key of it", hr.slice(0, 60));
  await open("/practice/?mode=words&words=20&drill=alpha", {}, { layout: "russian" });
  const toast = await page.waitForFunction(() => /does not have/.test((document.getElementById("toast") || {}).textContent || ""), null, { timeout: 4000 }).then(() => page.textContent("#toast")).catch(() => "");
  chk(/Russian/.test(toast) && /Choose another drill/.test(toast), "E5 a drill the layout cannot type says so", toast);
  /* The assists E1 turned on are turned off again: a drill keeps them,
     and an assisted run does not make a drill done. */
  await open("/practice/?mode=words&words=20&drill=vowels", { forgiveErrors: false, spaceSkipsWords: false, ignoreCapitalization: false, skipPunctuation: false }, { layout: "qwerty" });
  await page.keyboard.type(await eng("e.target"), { delay: 70 });
  await card();
  await page.waitForFunction(async () => !!((await import("/assets/js/profiles.js")).getActive().drillBests || {}).vowels, null, { timeout: 5000 }).catch(() => {});
  const p1 = await prof();
  const cardText = await page.textContent("#tt-results").catch(() => "");
  const s1 = (p1.sessions || [])[0] || {};
  chk(!!(p1.drillBests && p1.drillBests.vowels && p1.drillBests.vowels.acc >= 95) && /Drill done/.test(cardText), "E6 a drill typed cleanly is done: its best is kept and the card says so", JSON.stringify({ bests: p1.drillBests, acc: s1.acc, chars: s1.chars, wpm: s1.wpm, rule: s1.rule, suspect: s1.suspect, mode: s1.mode }));
  await open("/practice/?mode=words&words=5&challenge=alphabet-sprint");
  const t = await eng("e.target");
  await page.keyboard.type("x" + t.slice(1), { delay: 70 });
  await card();
  const p2 = await prof();
  chk(!!(p2.challengeTries && p2.challengeTries["alphabet-sprint"] && p2.challengeTries["alphabet-sprint"].n >= 1) && !(p2.challengeBests || {})["alphabet-sprint"], "E7 a challenge missed is kept as tried, and sets no best", JSON.stringify(p2.challengeTries));
  await page.goto(B + "/challenges/?q=alphabet");
  await page.waitForSelector("[data-lc][data-lc-ready]");
  const row = await page.evaluate(() => (document.querySelector('.lc-row[data-id="alphabet-sprint"] [data-lc-progress]') || {}).textContent || "");
  chk(/Tried/.test(row), "E8 and its list says Tried", row);
  await page.goto(B + "/challenges/");
  await page.waitForSelector("[data-lc][data-lc-ready]");
  const all = await page.evaluate(() => ({ count: document.querySelector("[data-lc-count]").textContent, rows: document.querySelectorAll(".challenge-row").length, tiers: document.querySelectorAll(".ch-tier").length }));
  const ladders = new Set(challenges.map((c) => c.ladder)).size;
  chk(all.rows === ladders && all.tiers === challenges.length && all.count.startsWith(`${ladders} ladders · ${challenges.length} challenges`), "E10 /challenges/ lists every ladder, every tier a link, and counts both from the data", JSON.stringify(all));
  /* Today's challenge, cleared on this profile: the page says so. */
  const today = catalog.dailyChallenge(challenges, new Date());
  await page.evaluate(async ([id, day]) => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.dailyChallenges = { d: { [day]: id }, w: {} }; return p; }); }, [today.id, catalog.dayKey(new Date())]);
  await page.reload();
  await page.waitForSelector("[data-lc][data-lc-ready]");
  const daily = await page.evaluate(() => ({ text: document.querySelector("[data-daily-day]").textContent.replace(/\s+/g, " ").trim(), href: document.querySelector("[data-daily-day] a").getAttribute("href") }));
  chk(daily.href.includes(`challenge=${today.id}`) && /Cleared/.test(daily.text), "E11 today's challenge is the date's pick, and says Cleared once cleared", JSON.stringify(daily));
  /* Drills made from the data. */
  await open("/practice/?mode=words&words=20&drill=bg-fr-ou");
  const fr = await eng("e.target");
  chk(fr.split(" ").length >= 20 && fr.split(" ").every((w) => w.toLowerCase().includes("ou")), "E12 a language's pair (French \"ou\") types French words that hold it", fr.slice(0, 60));
  await open("/practice/?mode=words&words=20&drill=bigram-th");
  const th = await eng("e.target");
  chk(th.split(" ").every((w) => w.toLowerCase().includes("th")), "E13 an old drill id (bigram-th) opens the drill it became, the English pair", th.slice(0, 60));
  await open("/practice/?mode=words&words=20&drill=key-j", {}, { layout: "colemak" });
  const kj = await eng("e.target");
  chk(kj.split(" ").every((w) => w.includes("n")), "E14 one key follows the layout: QWERTY's J is Colemak's n, in every word", kj.slice(0, 60));
  await page.goto(B + "/drills/en/");
  await page.waitForSelector("[data-lc][data-lc-ready]");
  const en = await page.evaluate(() => ({ count: document.querySelector("[data-lc-count]").textContent, rows: document.querySelectorAll(".drill-row").length }));
  const enWant = ((await imp("src/_data/drillsByLanguage.js")).default.find((l) => l.code === "en") || { drills: [] }).drills.length;
  chk(en.rows === enWant && en.count.startsWith(`${enWant} drills`), "E15 /drills/en/ lists English's pairs, groups and bands, counted from the data", JSON.stringify(en));
  {
    const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const q = await pctx.newPage();
    await q.goto(B + "/drills/");
    await q.waitForSelector("[data-lc][data-lc-ready]");
    const before = await q.evaluate(() => ({ note: !!document.querySelector("[data-touch-note]").offsetParent, places: [...document.querySelectorAll(".drill-row[data-follows]")].filter((el) => el.offsetParent).length, count: document.querySelector("[data-lc-count]").textContent }));
    await q.click("[data-touch-show]");
    await q.waitForTimeout(300);
    const after = await q.evaluate(() => ({ note: !!document.querySelector("[data-touch-note]").offsetParent, places: [...document.querySelectorAll(".drill-row[data-follows]")].filter((el) => el.offsetParent).length }));
    chk(before.note && before.places === 0 && !after.note && after.places > 0, "E16 on a touch screen the drills of places are hidden, one button says so, and Show hidden drills shows them", JSON.stringify({ before, after }));
    await pctx.close();
  }
  chk(errors.length === 0, "E9 no script error", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
