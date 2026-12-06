#!/usr/bin/env node
/* check-ladders: Word ladder (release 263; puzzles/ladder.js, a quiz
   mode of the typing test run by pages/quiz-mode.js, its ladders made by
   scripts/build-ladders.mjs, its board "ladder" in games/game-boards.js).

   Node:
     A. The file is what its script makes from Word chain's words.
     B. Every ladder is solvable at its stated length: each step a word
        of the list, as long, one letter changed; the ends common words;
        3 to 7 steps; and no shorter ladder over the whole list, by a
        breadth-first search of its own.
     C. The word filter: no word of any ladder is one the filter holds back.
     D. The daily ladder is the same for everyone that day: by the UTC
        day, whatever the clock's zone, drawn the same on the page and on
        the board's check; another day, mostly another ladder.
     E. The rules: a step judged, a climb played again from its keys, and
        the board's check of a fair climb, a longer one, a false claim and
        one not climbed.
     F. The site's source: the mode, its choices and address, the lists,
        the board, the Worker's import, the guide and the privacy page.
   Browser (BASE_URL; Chromium through scripts/lib/gate-browser.mjs):
     G. Today's ladder in the typing test: the day's ladder shown, a step
        that is not a word refused with a reason, the ladder climbed in
        the fewest steps, and the card says so, with a best kept.
     H. Any ladder: the choice in the bar, and its address.

   Usage: node scripts/check-ladders.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-ladders.mjs */

import fs from "node:fs";
import * as L from "../src/assets/js/puzzles/ladder.js";
import { wordSet } from "../src/assets/js/puzzles/chain.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { checkRound } from "../src/assets/js/games/game-check.js";
import { GAME_BOARDS, gameBoard } from "../src/assets/js/games/game-boards.js";
import { buildLadders, graphOf, bfs, MIN_STEPS, MAX_STEPS } from "./build-ladders.mjs";
import { pageSource } from "./lib/page-source.mjs";
import { counter, openBrowser } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => fs.readFileSync(f, "utf8");
const json = (f) => JSON.parse(read(f));
const DASH = /[–—]/;

const FILE = json("src/data/quiz/ladders.json");
const LADDERS = L.laddersOf(FILE);
const WORDS = wordSet(json("src/data/quiz/chain-words.json"));
const listOf = (id) => { const j = json(`src/data/words/${id}.json`); return Array.isArray(j) ? j : j.words; };

console.log("\n## A. The file");
{
  chk(read("src/data/quiz/ladders.json") === buildLadders().text, "the ladders are what their script makes (node scripts/build-ladders.mjs)");
  chk(FILE.count === LADDERS.length && LADDERS.length >= 500, `the count is the file's own: ${LADDERS.length} ladders`);
  chk(new Set(LADDERS.map((p) => [p[0], p[p.length - 1]].sort().join(" "))).size === LADDERS.length, "no pair of ends twice");
}

console.log("\n## B. Every ladder is solvable at its stated length");
{
  const common = new Set(listOf("en-5k"));
  const all = [...WORDS].filter((w) => /^[a-z]{4,5}$/.test(w));
  const graph = graphOf(all);
  const bad = [], notShortest = [], ends = [];
  const lengths = {};
  for (const p of LADDERS) {
    const info = L.ladderInfo(p);
    lengths[info.shortest] = (lengths[info.shortest] || 0) + 1;
    for (let i = 1; i < p.length; i++) {
      if (!L.oneApart(p[i - 1], p[i]) || !WORDS.has(p[i]) || !L.judgeStep(p[i], { from: p[i - 1], words: WORDS }).ok) { bad.push(p.join(" ")); break; }
    }
    if (!WORDS.has(p[0]) || info.shortest < MIN_STEPS || info.shortest > MAX_STEPS) bad.push(p.join(" "));
    if (!common.has(info.from) || !common.has(info.to)) ends.push(p.join(" "));
    const d = bfs(graph, info.from, MAX_STEPS).dist.get(info.to);
    if (d !== info.shortest) notShortest.push(`${p.join(" ")} (${d})`);
  }
  chk(!bad.length, "every step is a word of the list, as long as the one before, with one letter changed, in 3 to 7 steps", bad.slice(0, 3).join(" | "));
  chk(!ends.length, "both ends of every ladder are common words (English 5k)", ends.slice(0, 3).join(" | "));
  chk(!notShortest.length, "no ladder is shorter over the whole list: the stated length is the fewest", notShortest.slice(0, 3).join(" | "));
  chk([3, 4, 5, 6, 7].every((n) => lengths[n] > 0), "ladders of every length from 3 to 7 steps", JSON.stringify(lengths));
  const replay = LADDERS.slice(0, 50).every((p) => {
    const info = L.ladderInfo(p);
    const ev = []; let t = 0;
    for (const w of p.slice(1)) { for (const ch of w) ev.push([(t += 150), ch]); ev.push([(t += 200), "\n"]); }
    const r = L.replayLadder({ ladder: info, events: ev, words: WORDS });
    return r.solved && r.steps === info.shortest && !r.flags.length;
  });
  chk(replay, "each ladder's own shortest climb, typed, is solved in its stated steps");
}

console.log("\n## C. The word filter");
{
  const blocked = LADDERS.flat().filter((w) => isBlocked(w));
  chk(!blocked.length, "no word of any ladder is one the word filter holds back", blocked.slice(0, 3).join(" "));
  chk([...WORDS].slice(0, 20000).every((w) => !isBlocked(w)), "and the list a step is judged against has the filter applied too (Word chain's words)");
  const src = read("scripts/build-ladders.mjs");
  chk(/isBlocked\(w\)/.test(src) && /import \{ isBlocked \} from "\.\.\/src\/assets\/js\/engine\/wordfilter\.js"/.test(src), "the script applies the filter itself as it builds");
}

console.log("\n## D. The daily ladder is the same for everyone that day");
{
  const day = "2026-12-01";
  const a = L.ladderOfDay(LADDERS, day), b = L.ladderOfDay(L.laddersOf(JSON.parse(JSON.stringify(FILE))), day);
  chk(a && b && a.path.join() === b.path.join(), "the same day draws the same ladder, from the same file read twice", a && a.path.join(" "));
  const late = Date.UTC(2026, 11, 1, 23, 59, 30), early = Date.UTC(2026, 11, 1, 0, 0, 30);
  chk(L.ladderDay(late) === day && L.ladderDay(early) === day && L.ladderDay(Date.UTC(2026, 11, 2, 0, 0, 1)) === "2026-12-02", "the day is the UTC day, the same wherever the clock is");
  const tz = process.env.TZ;
  process.env.TZ = "Pacific/Kiritimati";
  const far = L.ladderDay(late);
  process.env.TZ = "America/Los_Angeles";
  const west = L.ladderDay(late);
  if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz;
  chk(far === day && west === day, "whatever the machine's time zone", `${far} ${west}`);
  const month = new Set(Array.from({ length: 31 }, (_, i) => L.ladderIndexOfDay(LADDERS.length, `2027-01-${String(i + 1).padStart(2, "0")}`)));
  chk(month.size >= 28, `another day, mostly another ladder: ${month.size} different in 31 days`);
  chk(L.ladderIndexOfDay(LADDERS.length, "nope") === -1 && L.ladderOfDay([], day) === null, "no ladder for a day that is not a date, or from no file");
  /* The board's check draws its ladder from the ticket's day the same way. */
  const ev = []; let t = 900;
  for (const w of a.path.slice(1)) { for (const ch of w) { t += 130 + (ch.charCodeAt(0) % 7) * 23; ev.push([t, ch]); } t += 260; ev.push([t, "\n"]); }
  let prev = 0; const log = { t: [], k: "", r: "" };
  for (const [at, k] of ev) { log.t.push(at - prev); prev = at; log.k += k; log.r += k === "\n" ? "-" : "r"; }
  const v = checkRound({ board: "ladder", day, log, claimed: { score: L.LADDER_TOP, ms: t }, pools: { chainWords: WORDS, ladders: LADDERS } });
  chk(v.ok && v.score === L.LADDER_TOP, "the board's check climbs the same day's ladder, and takes its shortest climb", JSON.stringify(v.flags));
  const other = checkRound({ board: "ladder", day: "2026-12-02", log, claimed: { score: L.LADDER_TOP, ms: t }, pools: { chainWords: WORDS, ladders: LADDERS } });
  chk(L.ladderOfDay(LADDERS, "2026-12-02").path.join() === a.path.join() || !other.ok, "and refuses the climb on a day whose ladder is another", JSON.stringify(other.flags));
  const qm = read("src/assets/js/pages/quiz-mode.js");
  chk(/ladderOfDay\(all, day\)/.test(qm) && /let start = null, day = ladderDay\(\)/.test(qm) && /day = got\.day/.test(qm), "the page draws today's ladder by the UTC day, or by its ticket's day when it has one");
}

console.log("\n## E. The rules");
{
  const W = new Set(["cold", "cord", "card", "ward", "warm", "worm", "word", "cart"]);
  const j = (w, from) => L.judgeStep(w, { from, words: W });
  chk(j("cord", "cold").ok && j("COLD", "cold").reason === "same" && j("cords", "cord").reason === "length" && j("cart", "cold").reason === "letters" && j("colx", "cold").reason === "not_word" && j("", "cold").reason === "empty",
    "a step: a word, as long, one letter changed; the word you are on, another length, two letters, or no word is refused");
  chk(L.stepRefusedText("letters", "cart", "cold") === "cart changes more than one letter of cold." && L.stepRefusedText("not_word", "colx", "cold") === "colx is not in the word list." && L.stepRefusedText("length", "cords", "cord") === "cords has 5 letters, and cord has 4.", "each refusal says why, briefly");
  const info = L.ladderInfo(["cold", "cord", "card", "ward", "warm"]);
  const ev = (words) => { const out = []; let t = 0; for (const w of words) { for (const ch of w) out.push([(t += 140), ch === "<" ? "\b" : ch]); out.push([(t += 210), "\n"]); } return out; };
  const fair = L.replayLadder({ ladder: info, events: ev(["cord", "card", "ward", "warm"]), words: W });
  chk(fair.solved && fair.steps === 4 && fair.refused === 0 && fair.rights === 16, "a fair climb: solved in 4 steps, every letter right", JSON.stringify(fair));
  const longer = L.replayLadder({ ladder: info, events: ev(["cord", "word", "cord", "card", "carx<d", "ward", "warm"]), words: W });
  chk(longer.solved && longer.steps === 6 && longer.refused === 1 && L.ladderScore(longer.steps, info.shortest) === L.LADDER_TOP - 2, "going back counts as a step, a correction is kept as typed, and a refused step adds none", JSON.stringify({ steps: longer.steps, refused: longer.refused }));
  const after = L.replayLadder({ ladder: info, events: ev(["cord", "card", "ward", "warm", "worm"]), words: W });
  chk(after.flags.includes("bad_log"), "keys after the last word are a bad log");
  chk(L.overText(0) === "the shortest" && L.overText(1) === "1 step over" && L.overText(3) === "3 steps over" && L.stepsOver(L.LADDER_TOP - 2) === 2, "the board reads its score as steps over the shortest");
  chk(L.ladderBest(0, 60000) > L.ladderBest(0, 90000) && L.ladderBest(0, 900000) > L.ladderBest(1, 1000), "a best: fewer steps over first, then the quicker");
}

console.log("\n## F. The site's source");
{
  const spec = gameBoard("ladder");
  chk(spec && spec.check === "ladder" && spec.daily && spec.over && JSON.stringify(spec.windows) === '["day","all"]' && GAME_BOARDS.ladder === spec, "a board, ladder: today and all time, once a day an account, scored in steps over the shortest");
  const post = await import("../src/assets/js/lb/game-post.js").catch(() => null);
  chk(!post || (post.scoreText("ladder", L.LADDER_TOP) === "the shortest" && post.scoreText("ladder", L.LADDER_TOP - 2) === "2 steps over"), "the board's rows read in steps over the shortest");
  const data = (await import("../src/_data/gameBoards.js")).default;
  const row = data.find((g) => g.id === "ladder");
  chk(row && row.url === "/practice/?mode=ladder" && row.boards.length === 1 && row.boards[0].board === "ladder" && row.boards[0].only && row.boards[0].daily, "on the game boards page, after Word chain, named Word ladder");
  chk(/ladder: "The server draws the day's ladder again/.test(read("src/assets/js/pages/game-boards-page.js")), "the board page says what is checked");
  const games = read("workers/api/src/lb/games.ts");
  chk(/import LADDERS from "\.\.\/\.\.\/\.\.\/\.\.\/src\/data\/quiz\/ladders\.json"/.test(games) && /ladders: laddersOf\(LADDERS\)/.test(games) && /`\$\{day\}\/\$\{board\}`/.test(games), "the Worker imports the same ladders, and keeps each daily board's day apart from Ciphers'");
  chk(/it\("gives one ticket a day an account, and leaves Ciphers' Daily its own"/.test(read("workers/api/test/quizzes.test.ts")), "the Worker's tests hold the board");
  const QM = await import("../src/assets/js/puzzles/quiz-modes.js");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  chk(QM.isQuizMode("ladder") && !QM.hasLength("ladder") && QM.quizAddress("ladder", "daily") === "/practice/?mode=ladder" && QM.quizAddress("ladder", "any", "t60") === "/practice/?mode=ladder&ladder=any"
    && same(QM.quizChoicesFromParams(new URLSearchParams("mode=ladder&ladder=any&length=q20")), { mode: "ladder", pick: "any", length: "" }), "the address: today's ladder alone, any ladder named, no length");
  const groups = (await import("../src/_data/modeGroups.js")).default;
  const g = groups.find((x) => x.id === "games-of-words");
  const lr = g && g.rows.find((r) => r.id === "ladder");
  chk(lr && lr.name === "Word ladder" && lr.count === LADDERS.length && lr.icon === "git-commit-vertical" && fs.existsSync("src/assets/img/icons/git-commit-vertical.svg") && /lucide/.test(read("src/assets/img/icons/git-commit-vertical.svg")), "Every mode: a row in Games of words beside Word chain, its count from the data, a Lucide icon");
  const panel = (await import("../src/_data/modePanel.js")).default;
  chk(panel.groups.find((x) => x.id === "quizzes").rows.some((r) => r.id === "ladder" && r.href === "/practice/?mode=ladder"), "the mode bar's panel, in Quizzes");
  const nav = (await import("../src/_data/navigation.js")).default;
  const quizzes = nav.sections.find((s) => s.id === "practice").groups.find((x) => x.id === "quizzes");
  chk(quizzes.items.some((i) => i.label === "Word ladder" && i.href === "/practice/?mode=ladder" && /ladder/.test(i.keywords)), "the Practice menu's Quizzes, and so search");
  const bar = read("src/_includes/partials/practice/shell/test-bar.njk");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(/for qz in quizPages/.test(bar) && /capitals\|elements\|spelling\|chain\|ladder/.test(shell) && /mode === "ladder" \? "ladder"/.test(shell), "the test bar has its choice, marked from the address before the first paint");
  const guide = read("src/_includes/partials/guide/more-modes.md");
  const part = guide.slice(guide.indexOf('<h3 id="word-ladder-mode">'));
  chk(guide.includes('<h3 id="word-ladder-mode">Word ladder</h3>') && /puzzleModes\.counts\.ladder/.test(part) && !DASH.test(part) && !/board/i.test(part.replace(/\{% if site\.accounts\.enabled %\}[\s\S]*?\{% endif %\}/g, "")), "the guide: a section, its count from the data, no dash, the board only with accounts");
  chk(/\*\*Word ladder\.\*\*/.test(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")) && /today's Word ladder the server also keeps the day/.test(read("src/privacy.md")), "Game boards says how a ladder is checked, and the privacy page what is kept");
}

if (B) {
  const { browser, errors, page } = await openBrowser();
  console.log("\n## G. Today's ladder");
  {
    const { ctx, p } = await page({ width: 1280, height: 900 });
    await p.goto(B + "/practice/?mode=ladder", { waitUntil: "load" });
    await p.waitForFunction(() => document.getElementById("tt-quiz-prompt") && document.getElementById("tt-quiz-prompt").textContent.trim(), null, { timeout: 20000 });
    const day = await p.evaluate(() => new Date().toISOString().slice(0, 10));
    const dayWords = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });
    const want = L.ladderOfDay(LADDERS, day);
    const shown = await p.evaluate(() => ({ prompt: document.getElementById("tt-quiz-prompt").textContent, label: document.getElementById("tt-quiz-label").textContent, said: document.getElementById("tt-quiz-said").textContent, name: (document.getElementById("tt-mode-pick-name") || {}).textContent || "" }));
    chk(shown.prompt === want.from.toUpperCase() && shown.label.includes(want.to.toUpperCase()) && shown.label.includes(String(want.shortest)) && shown.said.includes(want.from), "the day's ladder: its first word, where it goes and the fewest steps, said to a screen reader in words", JSON.stringify(shown));
    chk(/Word ladder/.test(shown.name), "the bar names the mode", shown.name);
    await p.keyboard.type("qqqq".slice(0, want.from.length), { delay: 60 });
    await p.keyboard.press("Space");
    const why = await p.evaluate(() => document.getElementById("tt-quiz-status").textContent);
    chk(/^Not counted: /.test(why), "a step that does not count is refused, with the reason", why);
    for (const w of want.path.slice(1)) { await p.keyboard.type(w, { delay: 70 }); await p.keyboard.press("Space"); await p.waitForTimeout(120); }
    await p.waitForSelector("#tt-quiz-card", { timeout: 10000 });
    const c = await p.evaluate(() => ({ head: document.getElementById("tt-quiz-title").textContent, num: document.getElementById("tt-quiz-right").textContent, setup: document.getElementById("tt-setup-line").textContent, shortest: (document.getElementById("tt-quiz-shortest") || {}).textContent || "", best: (document.getElementById("tt-quiz-best") || {}).textContent || "" }));
    chk(c.head === `Climbed in ${want.shortest} steps, the fewest` && c.num === String(want.shortest) && c.setup.includes(dayWords) && c.shortest === "", "the card: climbed in the fewest steps, today's date, and no other ladder shown when yours is the one kept", JSON.stringify(c));
    chk(/^Your first best: the shortest, in /.test(c.best), "and the first best is kept", c.best);
    await ctx.close();
  }
  console.log("\n## H. Any ladder");
  {
    const { ctx, p } = await page({ width: 1280, height: 900 });
    await p.goto(B + "/practice/?mode=ladder", { waitUntil: "load" });
    await p.waitForFunction(() => document.getElementById("tt-quiz-prompt") && document.getElementById("tt-quiz-prompt").textContent.trim(), null, { timeout: 20000 });
    const radios = await p.evaluate(() => [...document.querySelectorAll('.mode-bar__cluster[data-quiz="ladder"] [data-quiz-pick]')].map((b) => [b.dataset.quizPick, b.getAttribute("aria-checked")]));
    chk(JSON.stringify(radios) === '[["daily","true"],["any","false"]]', "the bar: Today's ladder chosen, Any ladder beside it", JSON.stringify(radios));
    await p.click('[data-quiz="ladder"] [data-quiz-pick="any"]');
    await p.waitForFunction(() => location.search === "?mode=ladder&ladder=any", null, { timeout: 8000 }).catch(() => {});
    chk(new URL(p.url()).search === "?mode=ladder&ladder=any", "Any ladder names itself in the address", new URL(p.url()).search);
    await ctx.close();
  }
  chk(!errors.length, "no script error on any page", errors.slice(0, 3).join(" | "));
  await browser.close();
} else console.log("\n(BASE_URL not set: the browser checks G and H are skipped)");

done();
