#!/usr/bin/env node
/* check-quizzes: the quiz modes and Word chain (release quizzes;
   plans/boards.md, "Quiz modes"; puzzles/quizzes.js, puzzles/chain.js,
   pages/quiz-page.js, src/modes-quiz.njk, and Word chain's board in
   games/game-boards.js, games/game-check.js and the Worker's
   src/lb/games.ts). The service's side is tested in workers/api/test/
   quizzes.test.ts.

   Node, always:
     A. The data: 193 countries by ISO alpha-2 id, each once, a capital
        each, a note for every second capital, curly apostrophes and no
        dash in what is shown; 118 elements by atomic number, symbols as
        IUPAC writes them, names in American spelling.
     B. Answers: capitals, accents, punctuation, a leading "the" and "&"
        do not count; the listed other names and spellings are accepted,
        and a wrong one is not; no two countries, capitals or elements
        answer to the same words; Spelling bee's words are filtered, with
        no sound-alike; a draw asks every question once before any again;
        a best orders by answers right, then time, and sync keeps it.
     C. The chain's rules: the word file is what the dictionary makes;
        every start letter starts 500 words or more; the reasons a word
        does not count; a minute with no key; the box's value as keys.
     D. The Worker and the browser agree: a sample chain, typed with a
        correction and a refused word and logged as the page logs it, is
        counted the same by the board's check, and refused when edited.
     E. The board: "chain" in games/game-boards.js, on the game boards
        page and the hub, scored in words; the Worker imports the same
        word file. The migration: none is needed (0064's tables hold the
        board), and any 0069_quizzes.sql is additive.
     F. The site's source: the four groups on /modes/, the pages, the
        guide's sections, What's new and CHANGELOG.md, the board's words
        only with accounts, and no dash in the site's own words.
   The build (when _site is there), in whichever mode it was made:
     G. The four pages; /modes/ links each; the board's words only with
        accounts, in the pages, the guide and What's new.
   Browser (BASE_URL):
     H. A Capitals run of 10 to its results, a screen reader's words for
        each prompt, the best kept; an Element symbols prompt said letter
        by letter; Spelling bee says whether there is a voice, and Start
        is off without one; a Word chain with a refused word; and with
        accounts, against a stand-in service, the chain posted, the log
        it sent counted the same by the board's check. 44 px controls and
        no sideways scroll at 390 and 1440.

   Usage: node scripts/check-quizzes.mjs            (npm run quizzes)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-quizzes.mjs */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/puzzles/quizzes.js";
import * as C from "../src/assets/js/puzzles/chain.js";
import { GAME_BOARDS, gameBoard } from "../src/assets/js/games/game-boards.js";
import { checkRound } from "../src/assets/js/games/game-check.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { maxByField, puzzleRank } from "../src/assets/js/sync/merge.js";
import { buildChainWords } from "./build-chain-words.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const json = (p) => JSON.parse(read(p));
const DASH = /[–—]/;

const CAPS = json("src/data/quiz/capitals.json").countries;
const ELS = json("src/data/quiz/elements.json").elements;
const CHAIN_FILE = json("src/data/quiz/chain-words.json");
const WORDS = C.wordSet(CHAIN_FILE);

console.log("\n## A. The data");
{
  chk(CAPS.length === 193 && new Set(CAPS.map((c) => c.id)).size === 193 && CAPS.every((c) => /^[a-z]{2}$/.test(c.id)), "193 countries, each by its ISO alpha-2 id, once");
  chk(new Set(CAPS.map((c) => c.country)).size === 193 && CAPS.every((c) => c.country && c.capital), "each country once, each with a capital");
  const shown = CAPS.flatMap((c) => [c.country, c.capital, ...(c.countryAlso || []), ...(c.capitalAlso || []), ...(c.otherCapitals || []), c.note || ""]);
  chk(!shown.some((s) => DASH.test(s) || /'/.test(s)), "no dash and no straight apostrophe in what is shown", shown.filter((s) => DASH.test(s) || /'/.test(s)).join(" | "));
  chk(CAPS.every((c) => !c.otherCapitals || (c.note && /\.$/.test(c.note))), "a second capital always has a note saying which is which");
  const by = Object.fromEntries(CAPS.map((c) => [c.id, c]));
  chk(by.bo.capital === "La Paz" && by.bo.otherCapitals.includes("Sucre") && by.nl.capital === "The Hague" && by.nl.otherCapitals.includes("Amsterdam") && by.za.capital === "Pretoria" && by.my.capital === "Putrajaya" && by.ci.capital === "Abidjan",
    "where a country has two capitals, the seat of government is asked");
  chk(by.tr.country === "Türkiye" && by.cz.country === "Czechia" && by.ci.country === "Côte d’Ivoire" && by.bo.country === "Bolivia" && by.us.country === "United States" && by.gb.country === "United Kingdom" && by.la.country === "Laos",
    "ISO short names, in common form");
  chk(!CAPS.some((c) => ["va", "ps", "tw", "xk"].includes(c.id)), "the UN's members only: no observer states, no Taiwan, no Kosovo");
  chk(ELS.length === 118 && ELS.every((e, i) => e.n === i + 1 && /^[A-Z][a-z]{0,1}$/.test(e.symbol) && /^[a-z]+$/.test(e.name)) && new Set(ELS.map((e) => e.symbol)).size === 118, "118 elements by atomic number, symbols as IUPAC writes them");
  const el = Object.fromEntries(ELS.map((e) => [e.symbol, e]));
  chk(el.Al.name === "aluminum" && el.Cs.name === "cesium" && el.S.name === "sulfur" && el.Fe.name === "iron" && el.Og.name === "oganesson" && el.W.name === "tungsten",
    "names in American spelling");
  chk(el.Al.also.includes("aluminium") && el.Cs.also.includes("caesium") && el.S.also.includes("sulphur"), "with the IUPAC spellings beside them");
}

console.log("\n## B. Answers");
{
  const cap = (id, pick) => Q.capitalQuestion(CAPS.find((c) => c.id === id), pick);
  const el = (sym, pick) => Q.elementQuestion(ELS.find((e) => e.symbol === sym), pick);
  chk(Q.answerKey("  The Hague ") === "hague" && Q.answerKey("Côte d’Ivoire") === "cotedivoire" && Q.answerKey("Antigua & Barbuda") === "antiguaandbarbuda" && Q.answerKey("Washington, D.C.") === "washingtondc",
    "capitals, accents, punctuation, a leading the, and & do not count");
  const yes = [[cap("ua", "capital"), "kiev"], [cap("ua", "capital"), "Kyiv"], [cap("bo", "capital"), "sucre"], [cap("nl", "capital"), "hague"], [cap("us", "capital"), "washington dc"],
    [cap("ci", "country"), "ivory coast"], [cap("ci", "country"), "cote d'ivoire"], [cap("lc", "country"), "st lucia"], [cap("tr", "country"), "turkey"], [cap("mm", "country"), "Burma"],
    [cap("co", "capital"), "Bogota"], [el("Al", "name"), "aluminium"], [el("Al", "name"), "Aluminum"], [el("Cs", "name"), "caesium"], [el("S", "name"), "sulphur"], [el("Fe", "symbol"), "fe"], [el("Fe", "symbol"), "FE"]];
  const bad = yes.filter(([q, t]) => !Q.accepts(q, t)).map(([q, t]) => `${q.prompt}: ${t}`);
  chk(!bad.length, "the listed other names and spellings are accepted", bad.join(" | "));
  const no = [[cap("au", "capital"), "sydney"], [cap("bo", "capital"), "lapa"], [el("Fe", "name"), "irons"], [el("Fe", "symbol"), "f"], [cap("fr", "capital"), ""]];
  chk(no.every(([q, t]) => !Q.accepts(q, t)), "and a wrong answer, or none, is not");
  const clash = (qs) => { const seen = new Map(), out = []; for (const q of qs) for (const k of q.accept) { if (seen.has(k) && seen.get(k) !== q.id) out.push(k); seen.set(k, q.id); } return out; };
  const c1 = clash(CAPS.map((c) => Q.capitalQuestion(c, "country"))), c2 = clash(ELS.map((e) => Q.elementQuestion(e, "name"))), c3 = clash(ELS.map((e) => Q.elementQuestion(e, "symbol")));
  chk(!c1.length && !c2.length && !c3.length, "no two countries, elements or symbols answer to the same words", [...c1, ...c2, ...c3].join(" "));
  chk(new Set(CAPS.map((c) => Q.answerKey(c.capital))).size === 193, "every capital asked is a different prompt");
  chk(Q.saidSymbol("Fe") === "Symbol: capital F e" && el("Fe", "name").said === "Symbol: capital F e" && cap("fr", "capital").said === "Country: France", "a screen reader is told each prompt in words, a symbol letter by letter");
  const list = (f) => json(`src/data/words/${f}.json`);
  const pools = { common: Q.spellingPool("common", list("en-1k")), harder: Q.spellingPool("harder", list("en-10k")), hardest: Q.spellingPool("hardest", list("en-advanced")) };
  chk(Object.values(pools).every((p) => p.length >= 300), "Spelling bee has words at every level", Object.entries(pools).map(([k, v]) => `${k} ${v.length}`).join(", "));
  chk(Object.values(pools).every((p) => p.every((w) => /^[a-z]+$/.test(w) && !isBlocked(w) && !Q.SOUNDALIKES.has(w))), "every word filtered, plain letters, and none that sounds like another");
  chk(pools.common.every((w) => w.length >= 4) && pools.harder.every((w) => w.length >= 7) && !pools.common.includes("there") && !pools.common.includes("their"), "the levels' lengths, and their and there left out");
  const draw = Q.drawQuestions([1, 2, 3, 4, 5], 12, 99);
  chk(draw.length === 12 && new Set(draw.slice(0, 5)).size === 5 && new Set(draw.slice(5, 10)).size === 5 && draw.every((x, i) => !i || x !== draw[i - 1]), "a draw asks every question once before any comes again, never one twice running");
  const a = { right: 8, ms: 40000, acc: 80 }, b = { right: 8, ms: 50000, acc: 90 }, c = { right: 9, ms: 90000, acc: 60 };
  chk(Q.quizScore(c, false) > Q.quizScore(a, false) && Q.quizScore(a, false) > Q.quizScore(b, false) && Q.quizScore(b, true) > Q.quizScore(a, true), "a best: more right, then quicker, or in a timed run more accurate");
  chk(Q.quizBestKey("capitals", "country", "t60") === "capitals:country-t60:standard" && Q.quizBestKey("chain") === "chain:standard", "a best for each quiz, choice and length");
  const merged = maxByField({ k: { score: 800040, right: 8 }, w: { wpm: 50 } }, { k: { score: 900001, right: 9 }, w: { wpm: 40 } }, puzzleRank);
  chk(merged.k.right === 9 && merged.w.wpm === 50, "sync keeps the better: a quiz's by its score, a typing mode's by its speed");
}

console.log("\n## C. The chain's rules");
{
  chk(readFileSync(join(ROOT, "src/data/quiz/chain-words.json"), "utf8") === buildChainWords(), "the word file is what the dictionary makes (node scripts/build-chain-words.mjs)");
  chk(WORDS.size === CHAIN_FILE.count && WORDS.size > 20000 && [...WORDS].every((w) => /^[a-z]+(?:-[a-z]+)*$/.test(w) && !isBlocked(w)), "every word lower case, letters and hyphens, none the filter holds back", WORDS.size);
  const short = C.START_LETTERS.filter((l) => [...WORDS].filter((w) => w[0] === l).length < 500);
  chk(!short.length && C.START_LETTERS.includes(C.firstLetter(12345)), "every start letter starts 500 words or more", short.join(""));
  chk(!C.anyStartsWith("x", WORDS) && C.anyStartsWith("a", WORDS), "no word starts with x, so a word ending in x ends the chain");
  chk(C.CHAIN_IDLE_MS === 60000, "a minute with no key ends the run");
  const used = new Set(["dream"]);
  const j = (w, l) => C.judgeWord(w, { letter: l, used, words: WORDS });
  chk(j("march", "m").ok && j("Dream", "d").reason === "again" && j("zebra", "m").reason === "letter" && j("mxqzz", "m").reason === "not_word" && j("", "m").reason === "empty", "a word counts once, from the right letter, if the dictionary has it");
  chk(C.refusedText("letter", "zebra", "m") === "zebra starts with z, not m." && C.refusedText("again", "dream", "d") === "dream is in this chain already." && C.refusedText("not_word", "mxqzz", "m") === "mxqzz is not in the dictionary.",
    "and says briefly why one does not", C.refusedText("letter", "zebra", "m"));
  const v1 = C.valueKeys("ca", "cat"), v2 = C.valueKeys("cat", "cot"), v3 = C.valueKeys("cot", "cot ");
  chk(v1.keys.join("") === "t" && v2.keys.join("") === "\b\bot" && v2.value === "cot" && v3.ends && !v3.keys.length && C.valueKeys("", "Tea!").value === "tea", "the box's value as keys: letters added, Backspaces for letters taken off, a space ends the word");
}

console.log("\n## D. The Worker and the browser agree");
{
  /* A chain as the page logs it: the value of the box after each key,
     one correction, a refused word, Enter or Space between words. */
  const seed = 31337;
  let letter = C.firstLetter(seed);
  const typed = [];
  const used = new Set();
  for (let i = 0; i < 6; i++) {
    const w = [...WORDS].find((x) => x[0] === letter && !used.has(x) && x.length >= 5 && x.length <= 8 && !x.includes("-") && "aeinorst".includes(C.lastLetter(x)));
    used.add(w); typed.push(w); letter = C.lastLetter(w);
  }
  const log = []; let t = 700, value = "", n = 0;
  const key = (k) => { t += 90 + ((n++ * 37) % 140); log.push([t, k]); };
  const typeValue = (raw) => { const v = C.valueKeys(value, raw); v.keys.forEach(key); value = v.value; return v.ends; };
  const typeWord = (w, end) => { let s = ""; for (const ch of w) { s += ch; typeValue(s); } if (end === " ") typeValue(`${s} `); key("\n"); value = ""; t += 900; };
  typed.forEach((w, i) => {
    if (i === 2) { typeValue(w.slice(0, 2) + "x"); typeValue(w.slice(0, 2)); }
    typeWord(w, i % 2 ? " " : "\n");
    if (i === 3) typeWord(`${C.lastLetter(w)}qxzv`, "\n");
  });
  /* What the page judged, word by word. */
  const pageUsed = new Set(); let pageLetter = C.firstLetter(seed); const pageChain = [];
  for (const w of [...typed.slice(0, 4), `${C.lastLetter(typed[3])}qxzv`, ...typed.slice(4)]) {
    if (C.judgeWord(w, { letter: pageLetter, used: pageUsed, words: WORDS }).ok) { pageChain.push(w); pageUsed.add(w); pageLetter = C.lastLetter(w); }
  }
  let prev = 0;
  const packed = { t: log.map(([x]) => { const d = x - prev; prev = x; return d; }), k: log.map(([, k]) => k).join(""), r: log.map(() => "-").join("") };
  const v = checkRound({ board: "chain", seed, log: packed, claimed: { score: pageChain.length, ms: t - 900 }, pools: { chainWords: WORDS } });
  chk(pageChain.length === 6 && v.ok && v.score === 6, "a sample chain, with a correction and a refused word, counts 6 on the page and on the board", JSON.stringify({ page: pageChain.length, flags: v.flags, score: v.score }));
  const lie = checkRound({ board: "chain", seed, log: packed, claimed: { score: 7, ms: t - 900 }, pools: { chainWords: WORDS } });
  chk(!lie.ok && lie.flags.includes("mismatch") && lie.score === 6, "a count edited by hand is refused, and the board's own count is 6");
  let seed2 = seed + 1;
  while (C.firstLetter(seed2) === C.firstLetter(seed)) seed2++;
  const other = checkRound({ board: "chain", seed: seed2, log: packed, claimed: { score: 6, ms: t - 900 }, pools: { chainWords: WORDS } });
  chk(!other.ok && other.score === 0, "keys typed for another seed's letter are refused");
  const late = { ...packed, t: [...packed.t] };
  late.t[late.t.length - 3] += 61000;
  chk(checkRound({ board: "chain", seed, log: late, claimed: { score: 6, ms: t - 900 + 61000 }, pools: { chainWords: WORDS } }).flags.includes("overtime"), "a gap of more than a minute is refused");
}

console.log("\n## E. The board, and the migration");
{
  const spec = gameBoard("chain");
  chk(spec && spec.check === "chain" && spec.unit === "word" && JSON.stringify(spec.windows) === '["week","all"]' && GAME_BOARDS.chain === spec, "a board, chain: checked by replay into words, this week and all time, scored in words");
  const post = await import("../src/assets/js/lb/game-post.js").catch(() => null);
  chk(!post || (post.scoreText("chain", 14) === "14 words" && post.scoreText("chain", 1) === "1 word" && post.scoreText("catch-classic", 3) === "3 points"), "a chain's score reads in words");
  const data = (await import("../src/_data/gameBoards.js")).default;
  const row = data.find((g) => g.id === "chain");
  chk(row && row.url === "/modes/word-chain/" && row.boards.length === 1 && row.boards[0].board === "chain" && row.boards[0].only && data[data.length - 1] === row, "on the game boards page and the hub, after the games, named Word chain");
  chk(/chain: "The server draws each chain's first letter again/.test(read("src/assets/js/pages/game-boards-page.js")) && /top\.b\.only/.test(read("src/assets/js/pages/leaderboards-games-hub.js")), "the board page says what is checked, and the hub names it alone");
  const games = read("workers/api/src/lb/games.ts");
  chk(/import CHAIN_WORDS from "\.\.\/\.\.\/\.\.\/\.\.\/src\/data\/quiz\/chain-words\.json"/.test(games) && /chainWords: wordSet\(CHAIN_WORDS\)/.test(games), "the Worker imports the same word file the page fetches");
  chk(/spec\.check === "chain"/.test(read("src/assets/js/games/game-check.js")) && /replayChain/.test(read("src/assets/js/games/game-check.js")), "and checks a chain by playing its keys again");
  const migs = readdirSync(join(ROOT, "workers/api/migrations"));
  const mine = migs.find((f) => /^0069_quizzes\.sql$/.test(f));
  if (mine) {
    const sql = read(`workers/api/migrations/${mine}`).replace(/--.*$/gm, "");
    chk(!/\b(DROP|RENAME)\b/i.test(sql) && !/ALTER\s+TABLE\s+\w+\s+(DROP|RENAME)/i.test(sql), "migration 0069 is additive");
  } else chk(!migs.some((f) => /quiz|chain/i.test(f)), "no migration: game_tickets and game_entries (0064) hold Word chain's board");
  chk(existsSync(join(ROOT, "workers/api/test/quizzes.test.ts")), "the service's tests are there");
}

console.log("\n## F. The site's source");
{
  const modes = read("src/modes.njk");
  const rows = ["/modes/capitals/?pick=capital", "/modes/capitals/?pick=country", "/modes/elements/?pick=name", "/modes/elements/?pick=symbol", "/modes/spelling-bee/?pick={{ c[0] }}", "/modes/word-chain/"];
  chk(rows.every((r) => modes.includes(`href="${r}"`)) && ["modes-capitals-title", "modes-elements-title", "modes-spelling-title", "modes-chain-title"].every((id) => modes.includes(`id="${id}"`)), "/modes/ has a group for each, its rows opening the page with the choice made");
  chk(/\{% if site\.accounts\.enabled %\} The longest chains go on a <a href="\/leaderboards\/games\/\?board=chain">board<\/a>\.\{% endif %\}/.test(modes), "and names the board only with accounts");
  const pages = (await import("../src/_data/quizPages.js")).default;
  chk(JSON.stringify(pages.map((p) => p.slug)) === '["capitals","elements","spelling-bee","word-chain"]' && pages.every((p) => p.countText && !DASH.test(p.countText + p.lede + p.description)), "four pages, their counts from the data, no dash");
  const tpl = read("src/modes-quiz.njk");
  chk(/permalink: "\/modes\/\{\{ qz\.slug \}\}\/"/.test(tpl) && /pageSlug: modes-quiz/.test(tpl) && /"modes-quiz": \(\) => import\("\.\/pages\/quiz-page\.js"/.test(read("src/assets/js/main.js")), "one template, mounted by the page's slug");
  chk(/apple\.title\(/.test(tpl) && /apple\.tiles\(/.test(tpl) && !/-card\b/.test(tpl), "the shared parts: the large title and the tiles, no boxes");
  chk(/id="quiz-said" aria-live="polite"/.test(tpl) && /aria-describedby="quiz-said quiz-line"/.test(tpl) && /id="quiz-status" role="status"/.test(tpl) && /id="quiz-prompt" aria-hidden="true"/.test(tpl), "a screen reader: the prompt in words, the box described by it, and a status line");
  chk(/\{% if qz\.chain and site\.accounts\.enabled %\} Signed in/.test(tpl) && /\{%- if qz\.chain and site\.accounts\.enabled %\}\n    <p class="quiz-results__line" id="quiz-board-line"/.test(tpl), "the board's line and words only with accounts");
  chk(/\/\^\\\/modes\\\/\(capitals\|elements\|spelling-bee\|word-chain\)\\\/\$\/, "tools"\]/.test(read("eleventy.config.js")), "the pages take the tools' stylesheet");
  const guide = read("src/_includes/partials/guide/more-modes.md");
  const quizPart = guide.slice(guide.indexOf('<h3 id="capitals-mode">'));
  chk(["capitals-mode", "elements-mode", "spelling-bee-mode", "word-chain-mode"].every((id) => guide.includes(`<h3 id="${id}">`)) && !DASH.test(quizPart), "the guide has a section for each, without a dash");
  chk(/\{% if site\.accounts\.enabled %\} Signed in, a chain goes on the \[Word chain board\]/.test(quizPart) && !/board/i.test(quizPart.replace(/\{% if site\.accounts\.enabled %\}[\s\S]*?\{% endif %\}/g, "")), "the guide names the board only with accounts");
  chk(/\*\*Word chain\.\*\*/.test(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")) && /a run of Word chain, asks the account service/.test(read("src/privacy.md")), "Game boards says how a chain is checked, and the privacy page that it posts as a round does");
  const entry = read("src/changelog/release-177.md");
  const labels = (await import("../src/_data/changeLabels.js")).default.labels.map((l) => l.id);
  const fm = (entry.match(/^labels: \[([^\]]+)\]$/m) || [, ""])[1].split(",").map((s) => s.trim());
  const lines = entry.split("\n").filter((l) => l.startsWith("- "));
  chk(/^date: 2026-11-24$/m.test(entry) && fm.length && fm.every((l) => labels.includes(l)) && !/^accounts:/m.test(entry) && lines.every((l) => /^- (New|Better|Fixed): /.test(l)), "What's new: its date, labels from the list, New and Better lines");
  chk(!/Apple/.test(entry) && !DASH.test(entry) && !/service|gate|deploy|Worker/i.test(entry) && /\{% if site\.accounts\.enabled -%\}\n- New: Word chain has a board/.test(entry) && !/board/i.test(entry.replace(/\{% if site\.accounts\.enabled -%\}[\s\S]*?\{% endif -%\}/g, "")),
    "in the site's voice, naming no one, the board's line only with accounts");
  chk(read("CHANGELOG.md").includes("## Release 177: Quiz modes and Word chain (2026-11-24)"), "CHANGELOG.md has the entry");
  chk(/## Quiz modes \(task\/quizzes/.test(read("plans/boards.md")) && /should share one list/.test(read("plans/boards.md")), "plans/boards.md records it, and that the three country lists should become one");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => /<meta\b[^>]*\bname=["']?gt-api["']?/i.test(html);
let API = false;
if (!built) console.log("\n(no _site: the build checks G and the browser checks H are skipped)");
else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## G. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([,.;:!?])/g, "$1");
  const slugs = ["capitals", "elements", "spelling-bee", "word-chain"];
  chk(slugs.every((s) => existsSync(join(SITE, "modes", s, "index.html"))), "the four pages are built");
  const modes = existsSync(join(SITE, "modes/index.html")) ? site("modes/index.html") : "";
  chk(slugs.every((s) => modes.includes(`/modes/${s}/`)), "/modes/ links each");
  const chain = existsSync(join(SITE, "modes/word-chain/index.html")) ? site("modes/word-chain/index.html") : "";
  const ids = [...chain.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
  chk(ids.length === new Set(ids).size, "no id twice in a page", ids.filter((x, i) => ids.indexOf(x) !== i).join(" "));
  const guide = text(site("guide/index.html"));
  const chainGuide = guide.slice(guide.indexOf("Press Start, and a letter is drawn"), guide.indexOf("Press Start, and a letter is drawn") + 1600);
  const changes = existsSync(join(SITE, "changelog/index.html")) ? text(site("changelog/index.html")) : "";
  if (API) chk(/Word chain board/.test(text(chain)) && /Word chain board/.test(chainGuide) && /Word chain has a board/.test(changes), "accounts on: the page, the guide and What's new name the board");
  else chk(!/board/i.test(text(chain).replace(/Leaderboards?/g, "")) && !/Word chain board/.test(chainGuide) && !/Word chain has a board/.test(changes), "accounts off: no word of the board on the page, in the guide or in What's new");
}

/* ================================================================ browser */
if (B && built) {
  console.log("\n## H. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const SEED = 4242;
  let sent = null;
  async function open(width, { signedIn = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const API_BASE = API ? await p.goto(`${B}/modes/`).then(() => p.evaluate(() => (document.querySelector('meta[name="gt-api"]') || {}).content || "")) : "";
    if (API_BASE) {
      await p.route(`${API_BASE.replace(/\/$/, "")}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const j = (b, s = 200) => r.fulfill({ status: s, contentType: "application/json", headers: cors, body: JSON.stringify(b) });
        if (u.pathname === "/auth/me") return signedIn ? j({ user: { id: "u-1", handle: "QuietOtter214" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : j({ error: "unauthenticated" }, 401);
        if (u.pathname === "/lb/posting") return j({ on: true });
        if (u.pathname === "/lb/games/ticket") return j({ ticket: "T", seed: SEED, board: "chain", day: "2026-11-24", posting: true });
        if (u.pathname === "/lb/games/submit") {
          sent = JSON.parse(req.postData());
          return j({ accepted: true, board: "chain", period: "2026-W48", rank: 1, computed: { score: sent.claimed.score }, windows: [{ window: "week", period: "2026-W48", improved: true, rank: 1, total: 1 }, { window: "all", period: "all", improved: true, rank: 1, total: 1 }] });
        }
        return j({});
      });
      if (signedIn) await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: "QuietOtter214" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })));
    }
    return { ctx, p };
  }
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  const layout = (p) => p.evaluate(() => ({
    small: [...document.querySelectorAll(".quiz-page button, .quiz-page select, .quiz-page input")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44 && !e.closest(".page-title__actions")).map((e) => e.id || e.className),
    wide: document.documentElement.scrollWidth > innerWidth + 1,
  }));

  for (const width of [390, 1440]) {
    const { ctx, p } = await open(width);
    await p.goto(`${B}/modes/capitals/?pick=capital&length=q10`, { waitUntil: "load" });
    await p.waitForSelector("#quiz[data-ready]", { timeout: 8000 }).catch(() => {});
    const l1 = await layout(p);
    chk(!l1.small.length && !l1.wide, `${width}: the choices, 44 px or more, no sideways scroll`, JSON.stringify(l1));
    await p.click("#quiz-start");
    await p.waitForFunction(() => document.getElementById("quiz-prompt").textContent, null, { timeout: 8000 }).catch(() => {});
    if (width === 390) chk(/^Question 1 of 10\. Country: .+\.$/.test(await txt(p, "#quiz-said")) && (await p.evaluate(() => document.activeElement.id)) === "quiz-input", "the prompt said in words, and the box has focus", await txt(p, "#quiz-said"));
    for (let i = 0; i < 10; i++) {
      const prompt = await txt(p, "#quiz-prompt");
      const row = CAPS.find((c) => c.country === prompt);
      if (i === 5) { const l2 = await layout(p); chk(!l2.small.length && !l2.wide, `${width}: a question, 44 px or more, no sideways scroll`, JSON.stringify(l2)); }
      await p.fill("#quiz-input", i === 1 ? "Atlantis" : row ? row.capital : "?");
      await p.press("#quiz-input", "Enter");
      if (i === 1 && width === 390) chk((await txt(p, "#quiz-status")).startsWith("Not quite: "), "a wrong answer says the right one", await txt(p, "#quiz-status"));
    }
    await p.waitForSelector("#quiz-results:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk((await txt(p, "#quiz-results-title")) === "9 of 10 right" && (await p.evaluate(() => document.activeElement.id)) === "quiz-results-title", `${width}: the results: 9 of 10 right, the heading focused`, await txt(p, "#quiz-results-title"));
    if (width === 390) {
      chk(/^Your first best: 9 of 10 right in /.test(await txt(p, "#quiz-best-line")) && (await p.$$("#quiz-review-rows li")).length === 1, "the first best, and the one miss listed", await txt(p, "#quiz-best-line"));
      const best = await p.evaluate(() => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k) || ""; if (v.includes("capitals:capital-q10:standard")) return true; } return false; });
      chk(best, "the best is kept in the profile");
    }
    const l3 = await layout(p);
    chk(!l3.small.length && !l3.wide, `${width}: the results, 44 px or more, no sideways scroll`, JSON.stringify(l3));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390);
    await p.goto(`${B}/modes/elements/?pick=name&length=q10`, { waitUntil: "load" });
    await p.waitForSelector("#quiz[data-ready]", { timeout: 8000 }).catch(() => {});
    await p.click("#quiz-start");
    await p.waitForFunction(() => document.getElementById("quiz-prompt").textContent, null, { timeout: 8000 }).catch(() => {});
    const sym = await txt(p, "#quiz-prompt");
    chk((await txt(p, "#quiz-said")).endsWith(`${Q.saidSymbol(sym)}.`), "Element symbols: the symbol said letter by letter", await txt(p, "#quiz-said"));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390);
    await p.goto(`${B}/modes/spelling-bee/`, { waitUntil: "load" });
    await p.waitForTimeout(2000);
    const line = await txt(p, "#quiz-voice"), off = await p.isDisabled("#quiz-start");
    chk((/^The English voice on this device is .+\.$/.test(line) && !off) || (/no English voice|cannot speak/.test(line) && off), "Spelling bee names the voice, or says there is none and Start is off", `${line} / ${off}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390, { signedIn: !!API });
    await p.goto(`${B}/modes/word-chain/`, { waitUntil: "load" });
    await p.waitForSelector("#quiz[data-ready]", { timeout: 8000 }).catch(() => {});
    await p.click("#quiz-start");
    await p.waitForSelector("#quiz-run:not([hidden])", { timeout: 8000 }).catch(() => {});
    let letter = (await txt(p, "#quiz-prompt")).toLowerCase();
    if (API) chk(letter === C.firstLetter(SEED), "signed in, the ticket's seed draws the letter", letter);
    const used = new Set();
    for (let i = 0; i < 4; i++) {
      const w = [...WORDS].find((x) => x[0] === letter && !used.has(x) && x.length >= 4 && x.length <= 7 && !x.includes("-") && "aeinorst".includes(C.lastLetter(x)));
      used.add(w);
      for (const ch of w) { await p.keyboard.type(ch); await p.waitForTimeout(60 + ((ch.charCodeAt(0) * 7) % 90)); }
      await p.keyboard.press(i % 2 ? "Space" : "Enter");
      await p.waitForTimeout(250);
      letter = C.lastLetter(w);
    }
    await p.keyboard.type(`${letter}qxzv`, { delay: 80 });
    await p.keyboard.press("Enter");
    chk((await txt(p, "#quiz-status")) === `Not counted: ${letter}qxzv is not in the dictionary.` && (await p.$$("#quiz-chain li")).length === 4, "Word chain: a word not in the dictionary says why and is not added", await txt(p, "#quiz-status"));
    await p.click("#quiz-end");
    await p.waitForSelector("#quiz-results:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk((await txt(p, "#quiz-results-title")) === "A chain of 4 words", "End: the chain's results", await txt(p, "#quiz-results-title"));
    if (API) {
      await p.waitForFunction(() => { const b = document.getElementById("quiz-board-line"); return b && !b.hidden && b.dataset.state === "posted"; }, null, { timeout: 8000 }).catch(() => {});
      chk((await txt(p, "#quiz-board-line")) === "Posted to Word chain: 1st this week.", "signed in, the chain posts itself", await txt(p, "#quiz-board-line"));
      const v = sent ? checkRound({ board: "chain", seed: SEED, log: sent.log, claimed: sent.claimed, pools: { chainWords: WORDS } }) : null;
      chk(v && v.ok && v.score === 4 && sent.claimed.score === 4, "and the board's check counts the log it sent as the page did: 4 words", v && JSON.stringify({ flags: v.flags, score: v.score }));
    } else chk(!(await p.$("#quiz-board-line")), "accounts off: no board line");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) console.log("\n(BASE_URL not set: the browser checks H are skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
