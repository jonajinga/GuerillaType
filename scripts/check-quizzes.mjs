#!/usr/bin/env node
/* check-quizzes: the quiz modes and Word chain (release quizzes;
   plans/boards.md, "Quiz modes"; puzzles/quizzes.js, puzzles/chain.js,
   pages/quiz-mode.js, puzzles/quiz-modes.js, shell/prompt.njk, the test
   bar's quiz choices, src/modes-quiz.njk (the old pages, which forward),
   and Word chain's board in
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
     C. The chain's rules: the word file is what its sources make
        (release 210: every Webster's 1913 headword and the site's English
        lists); every start letter starts 500 words or more, and every
        letter starts a word; about 600 everyday words count (EVERYDAY,
        written for this gate: animals, foods, family, the body, colors,
        verbs and their past tenses, plurals, numbers, newer words) and
        about 60 non-words and misspellings do not (NOT_WORDS); the
        reasons a word does not count; a minute with no key; the box's
        value as keys.
     D. The Worker and the browser agree: a sample chain, typed with a
        correction and a refused word and logged as the page logs it, is
        counted the same by the board's check, and refused when edited.
     E. The board: "chain" in games/game-boards.js, on the game boards
        page and the hub, scored in words; the Worker imports the same
        word file. The migration: none is needed (0064's tables hold the
        board), and any 0069_quizzes.sql is additive.
     F. The site's source (release 183): the four rows on /modes/ (release
        185: Quizzes and Games of words); the addresses (puzzles/quiz-modes.js); /modes/<quiz>/
        as a small noindex page that forwards, with a plain link; the
        prompt part of the shell, the bar's quiz choices and the run's
        source (judged on Space, the missed list, the chain's post only
        with accounts); the guide, What's new and CHANGELOG.md, the
        board's words only with accounts, and no dash in the site's words.
   The build (when _site is there), in whichever mode it was made:
     G. The four old addresses forward to their modes; the practice page
        holds the prompt and the bar's choices; the board's words only
        with accounts, in the guide and What's new.
   Browser (BASE_URL), on /practice/?mode=<id>:
     H. A Capitals run of 10 from a known draw: the question above the
        area, the answer hidden, each accepted spelling (and an answer of
        two words) right on Space and nothing judged while it is typed,
        the last answer under the question, the missed question on the
        card, the best kept; the bar's choices rewriting the address; an
        Element symbols prompt said letter by letter; Spelling bee says
        whether there is a voice; a Word chain with its letter, its chain
        so far and a refused word; with accounts, against a stand-in
        service, the chain posted and counted the same by the board's
        check; every old /modes/<quiz>/ address landing on its new one
        with its choice. 44 px controls and no sideways scroll at 390
        and 1440.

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
import { pageSource } from "./lib/page-source.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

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

/* Release 210 (the owner, November 29, 2026: Word chain refused
   "eagle"): everyday words the chain must know, written for this gate.
   Each is in a source of the list; none was added by hand to pass.
   Not listed, since no source has them: internet and wifi. */
const EVERYDAY = `
  dog dogs cat cats horse horses cow cows pig pigs sheep goat goats chicken chickens duck ducks
  goose geese mouse mice rat rats rabbit rabbits eagle eagles hawk owl owls crow sparrow pigeon
  parrot penguin penguins giraffe giraffes elephant elephants lion lions tiger tigers bear bears
  wolf wolves fox foxes deer moose zebra zebras monkey monkeys gorilla gorillas ape apes camel
  kangaroo koala panda pandas snake snakes lizard turtle frog frogs toad fish fishes shark sharks
  whale whales dolphin dolphins octopus crab lobster shrimp bee bees ant ants spider spiders
  butterfly butterflies fly flies mosquito worm worms snail squirrel hamster puppy puppies kitten
  kittens apple apples banana bananas orange oranges grape grapes lemon lime cherry cherries
  strawberry strawberries peach pear plum melon watermelon pineapple tomato tomatoes potato
  potatoes carrot carrots onion onions garlic pepper lettuce cabbage broccoli corn peas beans rice
  bread butter cheese milk egg eggs meat beef pork ham bacon sausage steak soup salad sandwich
  sandwiches pizza pasta spaghetti noodles hamburger burger cookie cookies cake cakes pie candy
  chocolate sugar salt honey jam cereal yogurt juice coffee tea water soda pancake pancakes waffle
  popcorn mother father mom dad mommy daddy parent parents brother brothers sister sisters son
  sons daughter daughters baby babies child children kid kids grandmother grandfather grandma
  grandpa aunt uncle cousin cousins nephew niece husband wife wives family families friend friends
  boy boys girl girls man men woman women people person neighbor head heads face eye eyes ear ears
  nose mouth lip lips tooth teeth tongue neck shoulder shoulders arm arms elbow hand hands finger
  fingers thumb nail chest stomach belly back leg legs knee knees foot feet toe toes heel hair
  skin bone bones heart blood brain red yellow green blue purple pink brown black white gray grey
  gold silver violet go goes going went gone come came coming run ran running walk walked walking
  jump jumped jumping eat ate eaten eating drink drank drunk sleep slept sleeping see saw seen
  look looked hear heard listen listened speak spoke spoken talk talked say said tell told ask
  asked answer answered read write wrote written sing sang sung dance danced play played swim swam
  swum flew flown drive drove driven ride rode ridden sit sat stand stood fall fell fallen catch
  caught throw threw thrown give gave given take took taken make made find found think thought
  know knew known buy bought sell sold bring brought begin began begun break broke broken choose
  chose cook cooked clean cleaned open opened close closed laugh laughed cry cried smile smiled
  help helped want wanted like liked love loved hate hated need needed try tried stop stopped wait
  waited work worked learn learned teach taught happy happier happiest sad sadder big bigger
  biggest small smaller smallest tall taller short shorter old older new newer young younger fast
  faster slow slower hot hotter cold colder good better best bad worse worst easy easier hard
  harder one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen
  sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety
  hundred thousand million first second third yes no okay hello goodbye please thanks thank sorry
  television email airplane computer computers phone phones telephone camera radio movie movies
  video videos website online laptop smartphone robot robots rocket astronaut taxi bus buses car
  cars truck trucks bicycle bike train trains helicopter jeans sneakers microwave refrigerator
  fridge spaceship satellite software keyboard password download upload app battery house houses
  home school schools teacher teachers student students book books pencil pen paper desk chair
  chairs table tables door doors window windows bed beds room kitchen bathroom garden tree trees
  flower flowers grass sun moon star stars sky cloud clouds rain snow wind river lake sea ocean
  mountain hill beach city town street road
`.split(/\s+/).filter(Boolean);
/* Letters at random and common misspellings, none in any source (wich
   and calender are real words of 1913, and occured is in a list). */
const NOT_WORDS = `
  teh recieve definately seperate wierd untill beleive goverment tommorow accomodate alot thier
  freind becuase adress begining cemetary concious embarass enviroment existance foriegn garantee
  harrass independant libary neccessary noticable persue posession publically reccomend rythm
  sieze suprise truely tounge wensday qwerty asdf zxcv xqz bnmk lkjh qqq zzzz jjj hjkl wxyz ghjk
  blorp snorf gleep mxqzz plonkx trnsp vbnm qxzv fjdksl pqowie zzyzx
`.split(/\s+/).filter(Boolean);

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
  chk(readFileSync(join(ROOT, "src/data/quiz/chain-words.json"), "utf8") === buildChainWords(), "the word file is what its sources make (node scripts/build-chain-words.mjs)");
  chk(WORDS.size === CHAIN_FILE.count && WORDS.size > 130000 && [...WORDS].every((w) => /^[a-z]+(?:-[a-z]+)*$/.test(w) && !isBlocked(w)), "every word lower case, letters and hyphens, none the filter holds back", WORDS.size);
  const short = C.START_LETTERS.filter((l) => [...WORDS].filter((w) => w[0] === l).length < 500);
  chk(!short.length && C.START_LETTERS.includes(C.firstLetter(12345)), "every start letter starts 500 words or more", short.join(""));
  const none = [..."abcdefghijklmnopqrstuvwxyz"].filter((l) => !C.anyStartsWith(l, WORDS));
  chk(!none.length, "every letter starts a word, x included, so no chain ends for want of one", none.join(""));
  const missing = EVERYDAY.filter((w) => !WORDS.has(w));
  chk(EVERYDAY.length >= 500 && new Set(EVERYDAY).size === EVERYDAY.length && !missing.length, `${EVERYDAY.length} everyday words count: animals, foods, family, the body, colors, verbs and past tenses, plurals, numbers, and newer words (eagle, children, jumped, pizza, email, okay)`, missing.join(" "));
  const known = NOT_WORDS.filter((w) => WORDS.has(w));
  chk(NOT_WORDS.length >= 50 && !known.length, `${NOT_WORDS.length} non-words and misspellings do not (teh, recieve, qwerty)`, known.join(" "));
  const dictHeads = readdirSync(join(ROOT, "src/data/dictionary")).filter((f) => /^\d+\.json$/.test(f)).flatMap((f) => json(`src/data/dictionary/${f}`).filter((e) => e && e.t).map((e) => e.w));
  const lost = C.chainWordsFrom(dictHeads).filter((w) => !WORDS.has(w));
  chk(!lost.length, "every word Dictionary mode keeps still counts, so no word accepted before release 210 is lost", lost.slice(0, 20).join(" "));
  const named = CHAIN_FILE.licence === "CC BY-SA 4.0" && /Webster/.test(CHAIN_FILE.about) && /Tatoeba/.test(CHAIN_FILE.about) && /wordfreq/.test(CHAIN_FILE.about) && /No word form is made by rule/.test(CHAIN_FILE.about);
  chk(named, "the file names its sources and its license, CC BY-SA 4.0");
  chk(C.CHAIN_IDLE_MS === 60000, "a minute with no key ends the run");
  const used = new Set(["dream"]);
  const j = (w, l) => C.judgeWord(w, { letter: l, used, words: WORDS });
  chk(j("march", "m").ok && j("Dream", "d").reason === "again" && j("zebra", "m").reason === "letter" && j("mxqzz", "m").reason === "not_word" && j("", "m").reason === "empty", "a word counts once, from the right letter, if the dictionary has it");
  chk(C.refusedText("letter", "zebra", "m") === "zebra starts with z, not m." && C.refusedText("again", "dream", "d") === "dream is in this chain already." && C.refusedText("not_word", "mxqzz", "m") === "mxqzz is not in the word list.",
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
  chk(row && row.url === "/modes/word-chain/" && row.boards.length === 1 && row.boards[0].board === "chain" && row.boards[0].only && data[data.length - 2] === row && data[data.length - 1].id === "ladder", "on the game boards page and the hub, after the games, named Word chain, then Word ladder (release 263)");
  chk(/chain: "The server draws each chain's first letter again/.test(read("src/assets/js/pages/game-boards-page.js")), "the board page says what is checked (the leaderboards hub, which named it alone, is gone since release 202)");
  const games = read("workers/api/src/lb/games.ts");
  chk(/import CHAIN_WORDS from "\.\.\/\.\.\/\.\.\/\.\.\/src\/data\/quiz\/chain-words\.json"/.test(games) && /chainWords \?\?= wordSet\(CHAIN_WORDS\)/.test(games) && /get chainWords\(\)/.test(games), "the Worker imports the same word file the page fetches");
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
  /* Release 185 (art/more-modes/plan.md, decisions 2, 4 and 14): More
     modes is one grouped list. Capitals and Element symbols are rows of
     Quizzes, Spelling bee and Word chain rows of Games of words, each
     opening its mode in the typing test at its new address; the choice
     of direction or words is made beside the test. */
  const modes = read("src/modes.njk");
  const groups = (await import("../src/_data/modeGroups.js")).default;
  const rowsOf = (id) => ((groups.find((g) => g.id === id) || {}).rows || []).map((r) => [r.id, r.name, r.href]);
  chk(JSON.stringify(rowsOf("quizzes")) === JSON.stringify([["capitals", "Capitals", "/practice/?mode=capitals"], ["elements", "Element symbols", "/practice/?mode=elements"]])
    && JSON.stringify(rowsOf("games-of-words")) === JSON.stringify([["spelling", "Spelling bee", "/practice/?mode=spelling"], ["chain", "Word chain", "/practice/?mode=chain"], ["ladder", "Word ladder", "/practice/?mode=ladder"]])
    && /id="modes-\{\{ r\.id \}\}" href="\{\{ r\.href \}\}"/.test(modes), "/modes/ has a row for each, in Quizzes and Games of words, opening it in the typing test");
  chk(!/\b(leader)?boards?\b/i.test(modes.replace(/\{#[\s\S]*?#\}/g, "")) && !groups.some((g) => /\b(leader)?boards?\b/i.test(JSON.stringify(g))), "and names no board in either build");
  const pages = (await import("../src/_data/quizPages.js")).default;
  /* Word ladder (release 263) is a quiz mode with no old page (quizForwards.js). */
  const forwards = (await import("../src/_data/quizForwards.js")).default;
  chk(JSON.stringify(pages.map((p) => p.slug)) === '["capitals","elements","spelling-bee","word-chain","word-ladder"]' && JSON.stringify(forwards.map((p) => p.slug)) === '["capitals","elements","spelling-bee","word-chain"]' && pages.every((p) => p.countText && !DASH.test(p.countText + p.lede + p.description)), "five modes, four of them with an old page, their counts from the data, no dash");

  /* The addresses (puzzles/quiz-modes.js): the mode, then only the
     choices that differ from its start; the old pages' addresses forward. */
  const QM = await import("../src/assets/js/puzzles/quiz-modes.js");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  chk(same(QM.QUIZ_MODE_IDS, Object.keys(Q.QUIZZES)) && same(pages.map((p) => p.id), QM.QUIZ_MODE_IDS) && same(QM.QUIZ_LENGTHS, Q.LENGTHS.map((l) => l.id))
    && same(QM.OLD_SLUGS, Object.fromEntries(forwards.map((p) => [p.slug, p.id]))), "the modes, their lengths and their old slugs agree with the quizzes and the pages' data");
  chk(["capitals", "elements", "spelling"].every((m) => QM.quizAddress(m, Q.QUIZZES[m].picks[0].id, "q10") === `/practice/?mode=${m}`) && QM.quizAddress("chain") === "/practice/?mode=chain" && QM.quizAddress("chain", "chain", "t60") === "/practice/?mode=chain",
    "each mode's start is its address alone, and Word chain has no length");
  chk(QM.quizAddress("capitals", "country", "t60") === "/practice/?mode=capitals&ask=country&length=t60" && QM.quizAddress("elements", "symbol") === "/practice/?mode=elements&ask=symbol" && QM.quizAddress("spelling", "harder", "q20") === "/practice/?mode=spelling&words=harder&length=q20" && QM.quizAddress("pi") === "/practice/",
    "a choice that differs from the start is named: ask=, words= and length=");
  const fw = (slug, qs) => QM.forwardOf(slug, new URLSearchParams(qs));
  chk(fw("capitals", "pick=country&length=t60") === "/practice/?mode=capitals&ask=country&length=t60" && fw("capitals", "pick=capital&length=q10") === "/practice/?mode=capitals" && fw("elements", "pick=symbol") === "/practice/?mode=elements&ask=symbol"
    && fw("spelling-bee", "pick=hardest&length=q20") === "/practice/?mode=spelling&words=hardest&length=q20" && fw("word-chain", "pick=x&length=t60") === "/practice/?mode=chain" && fw("capitals", "pick=nope&length=nope") === "/practice/?mode=capitals" && fw("nope", "") === "/modes/",
    "an old address becomes its new one with its choice, and what it does not know falls back to the start");
  const back = QM.quizChoicesFromParams(new URLSearchParams("mode=capitals&ask=country&length=t120"));
  chk(same(back, { mode: "capitals", pick: "country", length: "t120" }) && QM.quizChoicesFromParams(new URLSearchParams("mode=pi")) === null && same(QM.quizChoicesFromParams(new URLSearchParams("mode=chain&length=t60")), { mode: "chain", pick: "chain", length: "" }),
    "the address reads back as the choices; another mode is not a quiz");

  /* /modes/<quiz>/ is a small noindex page that forwards (decision 15). */
  const tpl = read("src/modes-quiz.njk");
  chk(/permalink: "\/modes\/\{\{ qz\.slug \}\}\/"/.test(tpl) && /^noindex: true$/m.test(tpl) && /pagination:\n\s+data: quizForwards/.test(tpl) && !/pageSlug/.test(tpl), "one small template, a page for each slug, kept out of the sitemap and the index");
  chk(/item\.data\.noindex/.test(read("src/sitemap.njk")), "the sitemap leaves out a noindex page");
  chk(/<a id="quiz-forward-link" href="\/practice\/\?mode=\{\{ qz\.id \}\}">/.test(tpl) && /location\.replace\(u\)/.test(tpl) && /qz\.picks \| dump/.test(tpl) && /qz\.lengths \| dump/.test(tpl) && /q\.get\("pick"\)/.test(tpl) && /q\.get\("length"\)/.test(tpl) && /"words" if qz\.id == "spelling"/.test(tpl),
    "it sends the browser to /practice/?mode=<id> keeping pick and length, and holds a plain link for when scripts are off");
  chk(!/<script[^>]*\ssrc=/.test(tpl) && !/quiz-page|id="quiz-(?!forward)/.test(tpl) && !DASH.test(tpl.replace(/\{#[\s\S]*?#\}/g, "")), "and loads no script, holds none of the old page's ids, and has no dash");
  const main = read("src/assets/js/main.js");
  chk(!existsSync(join(ROOT, "src/assets/js/pages/quiz-page.js")) && !/quiz-page|modes-quiz/.test(main) && !/quiz-page/.test(read("src/_data/quizPages.js") + read("src/assets/js/puzzles/quizzes.js") + read("src/assets/js/pages/practice-boot.js")), "pages/quiz-page.js is gone, and nothing mounts or names it");
  chk(/\/\^\\\/modes\\\/\(capitals\|elements\|spelling-bee\|word-chain\)\\\/\$\/, "tools"\]/.test(read("eleventy.config.js")), "the forwarding pages take the tools' stylesheet");

  /* The prompt above the area, and the quiz's own area (shell/prompt.njk,
     a part of the typing test's shell). */
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  const prompt = read("src/_includes/partials/practice/shell/prompt.njk");
  chk(/\{% include "partials\/practice\/shell\/prompt\.njk" %\}/.test(read("src/_includes/partials/practice/typing-shell.njk")) && shell.includes('id="tt-quiz"'), "the prompt part is one part of the shell");
  chk(/<div class="tt-quiz" id="tt-quiz" hidden>/.test(prompt) && /id="tt-quiz-label"/.test(prompt) && /id="tt-quiz-prompt"/.test(prompt) && /id="tt-quiz-last"/.test(prompt)
    && prompt.indexOf('id="tt-quiz-ask"') < prompt.indexOf('id="tt-quiz-area"') && prompt.indexOf('id="tt-quiz-prompt"') < prompt.indexOf('id="tt-quiz-area"') && prompt.indexOf('id="tt-quiz-last"') > prompt.indexOf('id="tt-quiz-prompt"'),
    "the question with its label comes above the area, and the last answer under the question");
  chk(/<div class="tt-quiz__ask" id="tt-quiz-ask" aria-hidden="true">/.test(prompt) && /id="tt-quiz-said" aria-live="polite"/.test(prompt) && /aria-describedby="tt-quiz-said tt-quiz-status"/.test(prompt) && /id="tt-quiz-status" role="status"/.test(prompt) && /id="tt-quiz-area" translate="no" aria-hidden="true"/.test(prompt),
    "a screen reader: the prompt said once, politely, in words, the box described by it, and a status line; the drawn prompt and area are hidden from it (and, since release 408, the area from a browser's translator)");
  chk(/id="tt-quiz-input"/.test(prompt) && /id="tt-quiz-again"[^>]*\shidden>/.test(prompt) && /id="tt-quiz-pass"/.test(prompt) && /id="tt-quiz-end"/.test(prompt) && ["tt-quiz-n1", "tt-quiz-u1", "tt-quiz-n2", "tt-quiz-u2", "tt-quiz-time"].every((id) => prompt.includes(`id="${id}"`)), "the answer box, Say it again (off until a quiz speaks), Pass, End the run, and the live numbers");
  chk(/data-quiz",m\)/.test(prompt) && /\(capitals\|elements\|spelling\|chain\|ladder\)/.test(prompt) && /data-puzzle-hide/.test(prompt) && /id="tt-puzzle"/.test(prompt) && /puzzleModes\.hiding/.test(prompt), "html[data-quiz] is set from the address before the first paint, beside the riddle's, Morse code's and math's prompt");
  const ids = [...shell.matchAll(/\sid="([\w-]+)"/g)].map((m) => m[1]);
  chk(ids.length === new Set(ids).size && !/id="quiz-/.test(prompt), "no id twice in the shell, and none of the old page's quiz- ids", ids.filter((x, i) => ids.indexOf(x) !== i).join(" "));
  chk(!DASH.test(prompt.replace(/\{#[\s\S]*?#\}/g, "")), "no dash in the prompt part's words");

  /* The quiz's choices in the test bar (shell/test-bar.njk). */
  const bar = read("src/_includes/partials/practice/shell/test-bar.njk");
  chk(/for qz in quizPages/.test(bar) && /data-for="quiz" data-quiz="\{\{ qz\.id \}\}" hidden/.test(bar) && /data-group="quiz-pick"/.test(bar) && /data-quiz-pick="\{\{ p\.id \}\}"/.test(bar) && /\{% if qz\.picks\.length %\}/.test(bar), "the bar: a group of picks for each quiz that asks, Word chain none");
  chk(/id="tt-quiz-lengths" hidden/.test(bar) && /data-group="quiz-length"/.test(bar) && /data-quiz-length="\{\{ l\.id \}\}"/.test(bar) && /role="radiogroup"/.test(bar) && /aria-label="\{\{ l\.label \}\}"/.test(bar), "and one group of lengths, as radios, each named in words");
  chk(/data-quiz-pick|data-quiz-length/.test(shell) && /mode === "spelling" \? "words" : mode === "ladder" \? "ladder" : "ask"/.test(shell) && /\^\(capitals\|elements\|spelling\|chain\|ladder\)\$/.test(shell), "the first paint marks the bar's choices from the address, so the bar does not jump");

  /* The run itself (pages/quiz-mode.js; practice-boot.js hands it the area). */
  const qm = read("src/assets/js/pages/quiz-mode.js");
  const used = [...qm.matchAll(/\$\("(tt-[\w-]+)"\)/g)].map((m) => m[1]);
  const missing = used.filter((id) => !prompt.includes(`id="${id}"`));
  chk(used.length >= 15 && !missing.length, "every element the run reaches is in the prompt part", missing.join(" "));
  chk(/accepts\(q, typed\)/.test(qm) && /if \(k === " "\)/.test(qm) && /midAnswer\(q, run\.cur\)/.test(qm) && /if \(k === "\\n"\) \{ answer\(false\)/.test(qm), "an answer is judged on Space or Enter against every accepted spelling, and a Space inside a longer answer is a space");
  chk(!/accepts\(/.test(qm.slice(qm.indexOf("function paintArea"), qm.indexOf("function paintLive"))) && /run\.cur \+= k;\n\s+paintArea\(\);/.test(qm), "and a key only adds a letter: nothing is judged letter by letter");
  chk(/answers\.push\(\{ q, typed: typed\.trim\(\), right, passed \}\)/.test(qm) && /el\.last\.textContent = lastLine\(q, typed, right, passed\)/.test(qm) && /Not quite: /.test(qm) && /Passed: /.test(qm), "the last answer goes under the prompt, right, missed or passed");
  chk(/id="tt-quiz-missed"/.test(qm) && /Missed: /.test(qm) && /Every answer right\./.test(qm) && /quizBestKey\(quiz\.id, run\.pick\.id, run\.length\.id\)/.test(qm) && /quizBestKey\("chain"\)/.test(qm), "the card lists the missed questions, and the bests keep the keys they had");
  chk(/Escape/.test(qm) && /e\.key === "Tab"/.test(qm) && /ctrlKey \|\| e\.metaKey\) && !e\.shiftKey && run && run\.kind === "quiz"\) \{ answer\(true\)/.test(qm) && /shiftKey && run && run\.kind === "quiz" && quiz\.voice/.test(qm), "Esc ends, Tab starts again, Ctrl+Enter passes, Shift+Enter says the word again");
  chk(/gp\.startRound\("chain"\)/.test(qm) && /postRound\(line, start, \{\s*board: "chain"/.test(qm) && /\$\{API\(\) \? `<p class="results__note" id="tt-quiz-board" role="status" hidden><\/p>` : ""\}/.test(qm) && /if \(!API\(\) \|\| !line \|\| !posting\) return/.test(qm), "Word chain: the ticket, the keys logged, the post and its line on the card only with accounts");
  chk(!/recordRun|saveRun|addRun|statsStore|history\.push/.test(qm) && !DASH.test(qm.replace(/\/\*[\s\S]*?\*\//g, "")), "a quiz's run is not saved as a test, and the page's words have no dash");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/import\("\.\/quiz-mode\.js"\)/.test(boot) && /if \(quizTest\(\)\) \{ await bootQuiz\(\); return; \}/.test(boot) && /async function chooseQuiz\(/.test(boot) && /if \(d\.quizPick\)/.test(boot) && /if \(d\.quizLength\)/.test(boot) && /isQuizMode\(id\)\) \{ chooseQuiz/.test(boot), "the practice page loads the run only for a quiz mode, and the bar's choices and the mode panel's rows go to it");

  const quizParts = ["capitals", "element-symbols", "spelling-bee", "word-chain"].map((n) => read(`src/_includes/partials/guide/${n}.md`));
  const guide = quizParts.join("\n");
  const quizPart = guide;
  chk(["capitals-mode", "elements-mode", "spelling-bee-mode", "word-chain-mode"].every((id) => guide.includes(`<h2 id="${id}">`)) && !DASH.test(quizPart), "the guide has a section for each, without a dash");
  chk(/\{% if site\.accounts\.enabled %\} Signed in, a chain goes on the \[Word chain board\]/.test(quizPart) && !/board/i.test(quizPart.replace(/\{% if site\.accounts\.enabled %\}[\s\S]*?\{% endif %\}/g, "")), "the guide names the board only with accounts");
  chk(/\*\*Word chain\.\*\*/.test(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")) && /a run of Word chain, or a climb of today's Word ladder asks the account service/.test(read("src/privacy.md")), "Game boards says how a chain is checked, and the privacy page that it posts as a round does");
  const labels = (await import("../src/_data/changeLabels.js")).default.labels.map((l) => l.id);
  for (const [n, date, board] of [[177, "2026-11-24", true], [183, "2026-11-28", false]]) {
    const entry = read(`src/changelog/release-${n}.md`);
    const fm = (entry.match(/^labels: \[([^\]]+)\]$/m) || [, ""])[1].split(",").map((s) => s.trim());
    const lines = entry.split("\n").filter((l) => l.startsWith("- "));
    chk(new RegExp(`^date: ${date}$`, "m").test(entry) && fm.length && fm.every((l) => labels.includes(l)) && !/^accounts:/m.test(entry) && lines.length && lines.every((l) => /^- (New|Better|Fixed): /.test(l)), `What's new, release ${n}: its date, labels from the list, New and Better lines`);
    const open = entry.replace(/\{% if site\.accounts\.enabled -%\}[\s\S]*?\{% endif -%\}/g, "");
    chk(!/Apple/.test(entry) && !DASH.test(entry) && !/service|gate|deploy|Worker/i.test(entry) && !/board/i.test(open) && (!board || /\{% if site\.accounts\.enabled -%\}\n- New: Word chain has a board/.test(entry)), `release ${n}: in the site's voice, naming no one, a board only with accounts`);
  }
  chk(read("CHANGELOG.md").includes("## Release 177: Quiz modes and Word chain (2026-11-24)"), "CHANGELOG.md has the entry for release 177");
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
  chk(slugs.every((s) => existsSync(join(SITE, "modes", s, "index.html"))), "the four old addresses are built");
  const modes = existsSync(join(SITE, "modes/index.html")) ? site("modes/index.html") : "";
  chk(["capitals", "elements", "spelling", "chain"].every((m) => modes.includes(`href="/practice/?mode=${m}"`)), "/modes/ links each, in the typing test (release 185)");
  const fwd = Object.fromEntries(slugs.map((s) => [s, existsSync(join(SITE, "modes", s, "index.html")) ? site(`modes/${s}/index.html`) : ""]));
  const want = { capitals: "capitals", elements: "elements", "spelling-bee": "spelling", "word-chain": "chain" };
  /* The minifier may write attributes in any order, so each is found
     within its tag, not by its place. */
  const tagWith = (html, re) => [...html.matchAll(/<(a|meta)\b[^>]*>/gi)].map((m) => m[0]).filter((t) => re.test(t));
  const links = (s) => tagWith(fwd[s], /\sid="?quiz-forward-link["\s>]/);
  const robots = (s) => tagWith(fwd[s], /\sname="?robots["\s>]/);
  chk(slugs.every((s) => links(s).some((t) => new RegExp(`\\shref="?/practice/\\?mode=${want[s]}["\\s>]`).test(t)) && robots(s).some((t) => /noindex/i.test(t)) && /location\.replace\(u\)/.test(fwd[s])), "each forwards to its mode, with a plain link, and is marked noindex");
  const map = existsSync(join(SITE, "sitemap.xml")) ? site("sitemap.xml") : "";
  chk(!map || !/\/modes\/(capitals|elements|spelling-bee|word-chain)\//.test(map), "and none is in the sitemap");
  const ids = slugs.flatMap((s) => [...fwd[s].matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]));
  chk(!/\bquiz-(said|status|prompt|input|results)\b/.test(ids.join(" ")) && !slugs.some((s) => /board/i.test(text((fwd[s].match(/<main\b[\s\S]*?<\/main>/i) || [""])[0]).replace(/Leaderboards?/g, ""))), "no old quiz id in them, and no word of the board in either build");
  const practice = existsSync(join(SITE, "practice/index.html")) ? site("practice/index.html") : "";
  const pid = [...practice.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
  chk(pid.length && pid.length === new Set(pid).size, "no id twice in the practice page", pid.filter((x, i) => pid.indexOf(x) !== i).join(" "));
  const n = (re) => (practice.match(re) || []).length;
  chk(n(/\sdata-quiz-pick="?\w/g) === 9 && n(/\sdata-quiz-length="?\w/g) === 4 && n(/\sdata-group="?quiz-pick/g) === 4 && n(/\sid="?tt-quiz-lengths[">\s]/g) === 1 && n(/\sid="?tt-quiz-prompt[">\s]/g) === 1, "the practice page holds the quiz's prompt and the bar's nine picks (the quizzes' seven and Word ladder's two) and four lengths", `${n(/\sdata-quiz-pick="?\w/g)} / ${n(/\sdata-quiz-length="?\w/g)}`);
  const guide = text(site(GUIDE_ALL_FILE));
  const at = guide.indexOf("a letter is drawn and shown above the area");
  const chainGuide = guide.slice(at, at + 1600);
  const changes = existsSync(join(SITE, "changelog/index.html")) ? text(site("changelog/index.html")) : "";
  chk(at > 0, "the guide's Word chain section is built");
  if (API) chk(/Word chain board/.test(chainGuide) && /Word chain has a board/.test(changes), "accounts on: the guide and What's new name the board");
  else chk(!/Word chain board/.test(chainGuide) && !/Word chain has a board/.test(changes), "accounts off: no word of the board in the guide or What's new");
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
  async function open(width, { signedIn = false, touch = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", ...(touch ? { hasTouch: true, isMobile: true } : {}) });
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
  const focusId = (p) => p.evaluate(() => document.activeElement && document.activeElement.id);
  /* The quiz is on the page, with a prompt (or a letter) showing. */
  const ready = (p) => p.waitForFunction(() => { const e = document.getElementById("tt-quiz-prompt"); return e && e.textContent && !document.getElementById("tt-quiz").hidden; }, null, { timeout: 10000 }).catch(() => {});
  /* 44 px controls on the bar's quiz choices and the card's button, and no sideways scroll. */
  const layout = (p) => p.evaluate(() => ({
    small: [...document.querySelectorAll(".test-bar .mode-bar__opt, #tt-quiz-next")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.id || e.dataset.quizPick || e.dataset.quizLength || e.className),
    wide: document.documentElement.scrollWidth > innerWidth + 1,
  }));

  /* A run of ten Capitals questions with a draw known beforehand: the
     page's seed is Math.floor(Math.random() * 4294967295) + 1 (pages/
     quiz-mode.js), so Tab (start again) under a Math.random that gives
     one seed draws puzzles/quizzes.js's drawQuestions(all, 10, seed).
     The seed is one whose ten questions have other accepted spellings
     and an answer of two words. */
  const BYID = Object.fromEntries(CAPS.map((c) => [c.id, c]));
  const CAPQ = CAPS.map((c) => Q.capitalQuestion(c, "capital"));
  const typedFor = (q) => { const r = BYID[q.id]; const all = [r.capital, ...(r.capitalAlso || []), ...(r.otherCapitals || [])]; /* Space judges an answer unless more of an accepted answer may follow (plan decision 2), so a spelling whose first word is itself accepted ("Luxembourg City") is judged at that space and is not typed here. */
    const alt = all.filter((a) => Q.answerKey(a) !== q.accept[0] && !(/\s/.test(a.trim()) && q.accept.includes(Q.answerKey(a.trim().split(/\s+/)[0])))); return alt.length ? alt[alt.length - 1] : r.capital; };
  let SEED10 = 1, DRAW = Q.drawQuestions(CAPQ, 10, 1);
  for (let s = 1; s < 20000; s++) {
    const d = Q.drawQuestions(CAPQ, 10, s);
    const rest = d.filter((_, i) => i !== 1);
    if (rest.filter((q) => Q.answerKey(typedFor(q)) !== q.accept[0]).length >= 2 && rest.some((q) => /\s/.test(typedFor(q)))) { SEED10 = s; DRAW = d; break; }
  }
  const RAND = (SEED10 - 0.5) / 4294967295;

  for (const width of [390, 1440]) {
    const { ctx, p } = await open(width);
    await p.goto(`${B}/practice/?mode=capitals`, { waitUntil: "load" });
    await ready(p);
    chk(await p.evaluate(() => document.documentElement.hasAttribute("data-quiz") && !document.getElementById("tt-quiz").hidden), `${width}: /practice/?mode=capitals is a Capitals run in the typing test`);
    const l1 = await layout(p);
    chk(!l1.small.length && !l1.wide, `${width}: the bar's choices, 44 px or more, no sideways scroll`, JSON.stringify(l1));
    /* Tab starts the run again, with the draw this gate knows. */
    await p.evaluate((v) => { window.__rand = Math.random; Math.random = () => v; }, RAND);
    await p.keyboard.press("Tab");
    await p.waitForFunction((t) => document.getElementById("tt-quiz-prompt").textContent === t, DRAW[0].prompt, { timeout: 5000 }).catch(() => {});
    await p.evaluate(() => { Math.random = window.__rand; });
    chk((await txt(p, "#tt-quiz-prompt")) === DRAW[0].prompt, `${width}: Tab starts the run again, drawing the question the seed gives`, `${await txt(p, "#tt-quiz-prompt")} / ${DRAW[0].prompt}`);
    const geo = await p.evaluate(() => {
      const r = (id) => document.getElementById(id).getBoundingClientRect();
      return { prompt: r("tt-quiz-prompt"), last: r("tt-quiz-last"), area: r("tt-quiz-area"), text: getComputedStyle(document.getElementById("tt-text")).display, flat: document.getElementById("tt-quiz-input").value };
    });
    chk(geo.prompt.bottom <= geo.area.top && geo.prompt.top < geo.last.top && geo.last.bottom <= geo.area.top + 1, `${width}: the question is above the typing area, the last answer under it`, JSON.stringify([geo.prompt, geo.last, geo.area].map((b) => Math.round(b.top) + "-" + Math.round(b.bottom))));
    chk(geo.text === "none" && !(await p.isVisible("#tt-text")), `${width}: the test's own words are hidden: the answer is not on the page`, geo.text);
    chk(/^Country · 1 of 10$/.test(await txt(p, "#tt-quiz-label")) && (await txt(p, "#tt-quiz-n1")) === "0" && (await txt(p, "#tt-quiz-n2")) === "0", `${width}: the label says where the run is, and right and missed start at 0`, await txt(p, "#tt-quiz-label"));
    if (width === 390) chk(new RegExp(`^Question 1 of 10\\. Country: ${DRAW[0].prompt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.$`).test(await txt(p, "#tt-quiz-said")) && (await focusId(p)) === "tt-quiz-input", "the prompt said in words once, and the box has focus", await txt(p, "#tt-quiz-said"));
    const early = [], judged = [], wrongLast = [];
    let prevLast = "";
    for (let i = 0; i < 10; i++) {
      const q = DRAW[i];
      const prompt = await txt(p, "#tt-quiz-prompt");
      if (prompt !== q.prompt) { judged.push(`question ${i + 1}: asked ${prompt}, expected ${q.prompt}`); break; }
      if (i === 5) { const l2 = await layout(p); chk(!l2.small.length && !l2.wide, `${width}: a question, 44 px or more, no sideways scroll`, JSON.stringify(l2)); }
      const typed = i === 1 ? "Atlantis" : typedFor(q);
      await p.keyboard.type(typed);
      /* Typed, not judged: the live numbers and the last answer stay, the box stays empty, the area shows the word as typed. */
      const mid = await p.evaluate(() => ({ n: Number(document.getElementById("tt-quiz-n1").textContent) + Number(document.getElementById("tt-quiz-n2").textContent), last: document.getElementById("tt-quiz-last").textContent, area: document.getElementById("tt-quiz-area").textContent, box: document.getElementById("tt-quiz-input").value }));
      if (mid.n !== i || mid.last !== prevLast || !mid.area.includes(typed) || mid.box) early.push(`${i + 1}: ${JSON.stringify(mid)}`);
      await p.keyboard.press("Space");
      const last = await txt(p, "#tt-quiz-last");
      prevLast = await p.evaluate(() => document.getElementById("tt-quiz-last").textContent);
      if (i === 1) { if (!last.startsWith("Not quite: ") || !last.includes(q.answer)) wrongLast.push(last); }
      else if (!last.startsWith(`Right: ${q.prompt}, ${q.answer}`)) judged.push(`${q.prompt}: typed "${typed}", the last answer says "${last}"`);
      if (i === 0 && width === 390) chk(last === `Right: ${q.prompt}, ${q.answer}.` && (await txt(p, "#tt-quiz-status")) === last, "the last answer is said under the prompt, and in the status line", last);
    }
    chk(!early.length, `${width}: nothing is judged while a word is typed: the numbers, the last answer and the box stay`, early.join(" | "));
    chk(!judged.length, `${width}: every accepted spelling is right on Space (${DRAW.filter((q, i) => i !== 1 && Q.answerKey(typedFor(q)) !== q.accept[0]).length} other spellings, ${DRAW.filter((q, i) => i !== 1 && /\s/.test(typedFor(q))).length} with a space inside)`, judged.join(" | "));
    chk(!wrongLast.length, `${width}: a wrong answer says the right one`, wrongLast.join(" | "));
    await p.waitForSelector("#tt-results:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk((await txt(p, "#tt-quiz-title")) === "9 of 10 right" && (await focusId(p)) === "tt-quiz-title" && (await txt(p, "#tt-quiz-right")) === "9", `${width}: the card: 9 of 10 right, the heading focused`, await txt(p, "#tt-quiz-title"));
    const missed = await p.$$eval("#tt-quiz-missed li", (li) => li.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
    chk(missed.length === 1 && missed[0].includes(DRAW[1].prompt) && missed[0].includes(DRAW[1].answer) && (await txt(p, "#tt-quiz-missed-title")) === "Missed: 1", `${width}: the missed question is listed with its answer`, JSON.stringify(missed));
    if (width === 390) {
      chk(/^Your first best: 9 of 10 right in /.test(await txt(p, "#tt-quiz-best")), "the first best", await txt(p, "#tt-quiz-best"));
      const best = await p.evaluate(() => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k) || ""; if (v.includes("capitals:capital-q10:standard")) return true; } return false; });
      chk(best, "the best is kept in the profile, under the key it had");
    }
    const l3 = await layout(p);
    chk(!l3.small.length && !l3.wide, `${width}: the card, 44 px or more, no sideways scroll`, JSON.stringify(l3));
    if (width === 1440) {
      /* A click on a card just drawn is held for a moment, as on every card (practice-boot.js, guardedSince). */
      await p.waitForTimeout(3000);
      await p.click("#tt-quiz-next");
      await ready(p);
      const again = await p.evaluate(() => ({ results: document.getElementById("tt-results").hidden, quiz: !document.getElementById("tt-quiz").hidden, label: document.getElementById("tt-quiz-label").textContent }));
      chk(again.results && again.quiz && again.label === "Country · 1 of 10", "Next test starts another run", JSON.stringify(again));
    }
    await ctx.close();
  }
  {
    /* The choices in the bar rewrite the address and start the run again. */
    const { ctx, p } = await open(1440);
    await p.goto(`${B}/practice/?mode=capitals`, { waitUntil: "load" });
    await ready(p);
    const state = () => p.evaluate(() => ({
      at: location.pathname + location.search,
      pick: (document.querySelector('[data-quiz="capitals"] [aria-checked="true"][data-quiz-pick]') || {}).dataset?.quizPick,
      length: (document.querySelector('#tt-quiz-lengths [aria-checked="true"]') || {}).dataset?.quizLength,
      shown: [...document.querySelectorAll(".mode-bar__cluster[data-quiz]")].filter((c) => !c.hidden).map((c) => c.dataset.quiz),
      lengths: !document.getElementById("tt-quiz-lengths").hidden,
    }));
    const s0 = await state();
    chk(s0.at === "/practice/?mode=capitals" && s0.pick === "capital" && s0.length === "q10" && JSON.stringify(s0.shown) === '["capitals"]' && s0.lengths, "the bar shows Capitals' two choices and its length, the start checked", JSON.stringify(s0));
    await p.click('[data-quiz="capitals"] [data-quiz-pick="country"]');
    await p.waitForFunction(() => /ask=country/.test(location.search), null, { timeout: 5000 }).catch(() => {});
    await ready(p);
    const capital = await txt(p, "#tt-quiz-prompt");
    chk(CAPS.some((c) => c.capital === capital) && (await txt(p, "#tt-quiz-label")) === "Capital · 1 of 10", "Capital to country asks a capital", `${capital} / ${await txt(p, "#tt-quiz-label")}`);
    await p.click('#tt-quiz-lengths [data-quiz-length="t60"]');
    await p.waitForFunction(() => /length=t60/.test(location.search), null, { timeout: 5000 }).catch(() => {});
    const s1 = await state();
    chk(s1.at === "/practice/?mode=capitals&ask=country&length=t60" && s1.pick === "country" && s1.length === "t60", "each choice rewrites the address in place, naming what differs from the start", JSON.stringify(s1));
    chk(/^Capital · 1$/.test(await txt(p, "#tt-quiz-label")) && /^\d:\d\d$/.test(await txt(p, "#tt-quiz-time")), "a run with a time counts questions and shows the time left", `${await txt(p, "#tt-quiz-label")} / ${await txt(p, "#tt-quiz-time")}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390);
    await p.goto(`${B}/practice/?mode=elements`, { waitUntil: "load" });
    await ready(p);
    const sym = await txt(p, "#tt-quiz-prompt");
    chk(ELS.some((e) => e.symbol === sym) && (await txt(p, "#tt-quiz-said")).endsWith(`${Q.saidSymbol(sym)}.`), "Element symbols: the symbol said letter by letter", await txt(p, "#tt-quiz-said"));
    const el = ELS.find((e) => e.symbol === sym);
    await p.keyboard.type(el.also && el.also.length ? el.also[0] : el.name);
    await p.keyboard.press("Space");
    chk((await txt(p, "#tt-quiz-last")).startsWith(`Right: ${sym}, ${el.name}`), "and an element's other spelling is right on Space", await txt(p, "#tt-quiz-last"));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390);
    await p.goto(`${B}/practice/?mode=spelling`, { waitUntil: "load" });
    /* The page waits up to 1.5 s for the voices (a11y/speech.js loadVoices) before it names the word or says there is no voice, so wait for either, not a fixed time. */
    await p.waitForFunction(() => { const t = (id) => (document.getElementById(id) || {}).textContent || ""; return t("tt-quiz-label") || t("tt-quiz-status"); }, null, { timeout: 15000 }).catch(() => {});
    const status = await txt(p, "#tt-quiz-status"), label = await txt(p, "#tt-quiz-label"), again = await p.isVisible("#tt-quiz-again");
    chk((/^Word 1 of 10$/.test(label) && again && !/no English voice|cannot speak/.test(status)) || (/no English voice|cannot speak/.test(status) && !label), "Spelling bee names the word it is on and offers Say it again, or says there is no voice", `${label} / ${status} / ${again}`);
    chk(!/^Question/.test(await txt(p, "#tt-quiz-said")) || /Listen, and type the word\.$/.test(await txt(p, "#tt-quiz-said")), "and a spoken word is not spelled out to a screen reader");
    await ctx.close();
  }
  {
    /* A phone has touch, and End the run is for a phone (it is hidden where a keyboard has Esc). */
    const { ctx, p } = await open(390, { signedIn: !!API, touch: true });
    await p.goto(`${B}/practice/?mode=chain`, { waitUntil: "load" });
    await ready(p);
    let letter = (await txt(p, "#tt-quiz-prompt")).toLowerCase();
    chk(letter.length === 1 && (await txt(p, "#tt-quiz-label")) === "First word starts with" && (await focusId(p)) === "tt-quiz-input", "Word chain: the letter is above the area, and the box has focus", letter);
    if (API) chk(letter === C.firstLetter(SEED), "signed in, the ticket's seed draws the letter", letter);
    const used = new Set(), chain = [];
    for (let i = 0; i < 4; i++) {
      const w = [...WORDS].find((x) => x[0] === letter && !used.has(x) && x.length >= 4 && x.length <= 7 && !x.includes("-") && "aeinorst".includes(C.lastLetter(x)));
      used.add(w); chain.push(w);
      for (const ch of w) { await p.keyboard.type(ch); await p.waitForTimeout(60 + ((ch.charCodeAt(0) * 7) % 90)); }
      await p.keyboard.press(i % 2 ? "Space" : "Enter");
      await p.waitForTimeout(250);
      letter = C.lastLetter(w);
      if (i === 1) chk((await txt(p, "#tt-quiz-last")) === chain.join(" · ") && (await txt(p, "#tt-quiz-prompt")) === letter.toUpperCase() && (await txt(p, "#tt-quiz-label")) === "Next word starts with" && (await txt(p, "#tt-quiz-n1")) === "2", "the next letter is the last of the word, and the chain so far is under it", `${await txt(p, "#tt-quiz-last")} / ${await txt(p, "#tt-quiz-prompt")}`);
    }
    await p.keyboard.type(`${letter}qxzv`, { delay: 80 });
    await p.keyboard.press("Enter");
    chk((await txt(p, "#tt-quiz-status")) === `Not counted: ${letter}qxzv is not in the word list. Suggest it` && (await txt(p, "#tt-quiz-n1")) === "4" && (await txt(p, "#tt-quiz-last")) === chain.join(" · "), "a word not in the word list says why and is not added", await txt(p, "#tt-quiz-status"));
    const sug = await p.$eval("#tt-quiz-status #tt-quiz-suggest", (a) => ({ href: a.getAttribute("href"), target: a.target })).catch(() => null);
    chk(sug && sug.target === "_blank" && sug.href === `/contact/?about=idea&idea=${encodeURIComponent(`Add "${letter}qxzv" to Word chain's words.`)}`, "and Suggest it opens the Dead Drop in a new tab with the word filled in as an idea", JSON.stringify(sug));
    await p.click("#tt-quiz-end");
    await p.waitForSelector("#tt-results:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk((await txt(p, "#tt-quiz-title")) === "A chain of 4 words" && (await txt(p, "#tt-quiz-chain")) === chain.join(" · ") && (await txt(p, "#tt-quiz-right")) === "4", "End the run: the card has the words in the chain, and the chain", await txt(p, "#tt-quiz-title"));
    const credit = await p.$eval("#tt-quiz-source", (e) => ({ text: e.textContent, links: [...e.querySelectorAll("a")].map((a) => a.getAttribute("href")) })).catch(() => null);
    chk(credit && /Webster/.test(credit.text) && /wordfreq/.test(credit.text) && /Tatoeba/.test(credit.text) && credit.links.includes("https://creativecommons.org/licenses/by-sa/4.0/") && credit.links.includes("/license/#word-chain"), "and credits the words' sources, with their licenses and the license page", JSON.stringify(credit));
    if (API) {
      await p.waitForFunction(() => { const b = document.getElementById("tt-quiz-board"); return b && !b.hidden && b.dataset.state === "posted"; }, null, { timeout: 8000 }).catch(() => {});
      chk((await txt(p, "#tt-quiz-board")) === "Posted to Word chain: 1st this week.", "signed in, the chain posts itself", await txt(p, "#tt-quiz-board"));
      const v = sent ? checkRound({ board: "chain", seed: SEED, log: sent.log, claimed: sent.claimed, pools: { chainWords: WORDS } }) : null;
      chk(v && v.ok && v.score === 4 && sent.claimed.score === 4, "and the board's check counts the log it sent as the page did: 4 words", v && JSON.stringify({ flags: v.flags, score: v.score }));
    } else chk(!(await p.$("#tt-quiz-board")), "accounts off: no board line");
    await ctx.close();
  }
  {
    /* Every old address lands on its new one, with its choice, and the bar shows the choice. */
    const { ctx, p } = await open(1440);
    const cases = [
      ["/modes/capitals/?pick=country&length=t60", "/practice/?mode=capitals&ask=country&length=t60", ["capitals", "country", "t60"]],
      ["/modes/capitals/?pick=capital&length=q10", "/practice/?mode=capitals", ["capitals", "capital", "q10"]],
      ["/modes/capitals/", "/practice/?mode=capitals", ["capitals", "capital", "q10"]],
      ["/modes/elements/?pick=symbol", "/practice/?mode=elements&ask=symbol", ["elements", "symbol", "q10"]],
      ["/modes/spelling-bee/?pick=harder&length=q20", "/practice/?mode=spelling&words=harder&length=q20", ["spelling", "harder", "q20"]],
      ["/modes/word-chain/", "/practice/?mode=chain", ["chain", "chain", ""]],
    ];
    for (const [old, to, [mode, pick, length]] of cases) {
      await p.goto(`${B}${old}`);
      await p.waitForURL((u) => u.pathname.startsWith("/practice/"), { timeout: 8000 }).catch(() => {});
      await p.waitForFunction(() => document.getElementById("tt-quiz") && !document.getElementById("tt-quiz").hidden, null, { timeout: 8000 }).catch(() => {});
      const at = await p.evaluate(({ mode }) => ({
        url: location.pathname + location.search,
        pick: (document.querySelector(`[data-quiz="${mode}"] [aria-checked="true"][data-quiz-pick]`) || { dataset: {} }).dataset.quizPick || (mode === "chain" ? "chain" : ""),
        length: (document.querySelector('#tt-quiz-lengths [aria-checked="true"]') || { dataset: {} }).dataset.quizLength || "",
        run: !document.getElementById("tt-quiz").hidden,
      }), { mode });
      chk(at.url === to && at.pick === pick && (mode === "chain" || at.length === length) && at.run, `${old} lands on ${to}, with its choice made`, JSON.stringify(at));
    }
    await ctx.close();
    /* With scripts off, the page holds a plain link. */
    const off = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: "block" });
    const q = await off.newPage();
    await q.goto(`${B}/modes/capitals/?pick=country`);
    chk((await q.getAttribute("#quiz-forward-link", "href")) === "/practice/?mode=capitals" && /typing test/.test(await txt(q, "#quiz-forward")), "with scripts off, the page stays and holds a link to the mode");
    await off.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) console.log("\n(BASE_URL not set: the browser checks H are skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
