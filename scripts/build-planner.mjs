#!/usr/bin/env node
/* The desk's Planner (release 126): a draft post for every day of a
   year, from December 1, 2026, for the owner's community of typists.
   Writes workers/api/src/planner/drafts.json, which the account service
   bundles and sends to the owner's desk alone (src/planner/routes.ts).
   Nothing here goes into the static site: the desk page is public as a
   file, so the drafts live in the service, behind OWNER_ACCOUNT.

   Each day has one theme, by its weekday:
     Monday     a challenge: a real one from the challenges page, with its
                own target speed and accuracy, and a link that opens it;
     Tuesday    a tip: one feature and how to use it;
     Wednesday  a text of the day from the library: its title, author and
                opening line, quoted exactly from the book's own data;
     Thursday   did you know: a fact about typing or layouts worked out
                here from the site's word lists and layouts, a feature, or
                one of the site's checked facts;
     Friday     a feature spotlight from What's new, release by release,
                in the order of the entries;
     Saturday   a community thread (the first Saturday of each month is
                the monthly results thread);
     Sunday     a poll, or on the first Sunday of a month the weekly hour,
                which needs accounts and is marked so.

   What a post here does, as the owner asked: one idea a post; a title
   that asks or promises; the words first, then the link, then a
   question that invites replies; no hype. The site's voice holds
   (plans/copy.md): plain words, "I" for the owner, American spelling,
   no exclamation marks, no em or en dashes in the site's own words, and
   every number either computed here from the data or fixed by it (a
   challenge's target). A quoted opening line is literature and keeps the
   book's punctuation, so a line with a dash is cut short before it.

   The file is checked as it is written: 365 days in a row, a theme each,
   every body ending in a question, every link a path on the site, no
   emoji, no dash, no exclamation mark. The Worker's tests
   (workers/api/test/planner.test.ts) and scripts/check-desk.mjs check it
   again, and check-desk checks that each link is a page of the build.

   Usage: node scripts/build-planner.mjs           (npm run build-planner)
          node scripts/build-planner.mjs --check   exits 1 when the file is stale */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PD_LAST_YEAR, PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const OUT = path.join(ROOT, "workers/api/src/planner/drafts.json");

const challenges = (await import("../src/_data/challenges.js")).default;
const { challengeHref } = await import("../src/assets/js/engine/mode-lists.js");
const { keyCellFor } = await import("../src/assets/js/engine/layouts.js");
const facts = (await import("../src/_data/facts.js")).default;
const games = (await import("../src/_data/games.js")).default;
const { MODIFIERS } = await import("../src/assets/js/engine/modifiers.js");

const START = "2026-12-01";
const DAYS = 365;
const SITE = "https://guerillatype.com";
const DAY_MS = 86_400_000;

/* ------------------------------------------------------------ helpers */

const dayAt = (i) => new Date(Date.parse(`${START}T00:00:00Z`) + i * DAY_MS).toISOString().slice(0, 10);
const weekday = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();
const num = (n) => Number(n).toLocaleString("en-US");
const pct = (n) => `${Math.round(n * 1000) / 10}%`;
const words = (s) => JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/words", `${s}.json`), "utf8"));
function duration(sec) {
  if (sec < 60) return `${sec} seconds`;
  const m = sec / 60;
  return m === 1 ? "1 minute" : `${m} minutes`;
}
/* A list in prose: "a, b and c" (the serial comma, as the site writes it). */
const list = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);

/* A post's body: its paragraphs, the link, then the closing question. */
function body(paras, link, question) {
  return [...paras.filter(Boolean), `${SITE}${link}`, question].join("\n\n");
}

/* ------------------------------------------------------------ Monday: challenges */

const CHALLENGE_IDS = [
  "sp-60-40", "ac-50-98-40", "tx-pangram-35", "alphabet-sprint", "ds-100-50", "nf-50-95-30", "cs-60-70-50",
  "sw-3-45", "mk-numbers-50-40", "tx-quote-medium-55", "sp-15-80", "nd-5-40", "cd-code-py-35", "ac-100-99-40",
  "lg-en-long-45", "so-50-45", "mk-punctuation-30-50", "tx-poem-45", "sp-30-70", "ds-200-60", "lg-es-1k-45",
  "numbers-alphabet", "mk-capitals-40-45", "cs-120-80-50", "nf-100-97-50", "tx-speech-50", "sp-120-60",
  "lg-en-field-sailing-45", "mk-symbols-30-35", "ac-50-100-40", "nd-10-50", "cd-code-js-35", "tx-quote-long-50",
  "mountain-climb", "lg-fr-1k-45", "sp-60-70", "sw-5-60", "yk-30", "ds-500-50", "lg-de-1k-45",
  "mk-numbers-100-45", "ac-250-98-40", "cd-code-html-35", "tx-quote-short-70", "lg-la-1k-30", "nf-200-95-50",
  "cs-60-90-50", "nd-20-50", "lg-en-advanced-45", "so-100-60", "code-marathon", "sp-60-100",
];

const ADVICE = {
  speed: "Speed comes from rhythm more than effort. Read a word or two ahead of the cursor, and let your fingers follow your eyes.",
  distance: "Over a long count, an even pace beats a fast start. Settle in for the first few words, then hold what feels easy.",
  accuracy: "Slow down until the mistakes stop, then build back up. A wrong key costs more than the time it takes to fix.",
  endurance: "Sit back, drop your shoulders, and choose a pace you could keep all day. The last minute is where it is won.",
  consistency: "Consistency is how even your speed is, word by word. Aim for a steady beat, not bursts and pauses.",
  nofix: "There is no Backspace in this one, so a wrong key stays wrong. Look at each word before you type it.",
  stop: "Every mistake holds you up, so the fastest way through is to make fewer of them.",
  second: "Only the second half counts, so use the first half to warm up and find your pace.",
  english: "Words you seldom type break your habits. Look at each one before your fingers start, and let accuracy lead.",
  language: "A new language changes the letter pairs your fingers expect. Go slowly for the first run and let your hands learn them.",
  code: "Code is full of symbols, and the little fingers do most of that work. Accuracy matters more than speed here.",
  marks: "Marks, digits and capitals take you off the home row and back. Keep your hands anchored and reach, rather than lift.",
  texts: "Real text has capitals, commas and quotation marks. Read the whole line before you start it.",
  yours: "The words come from the keys your own runs show are slowest or missed most, so it is a different test for each of you.",
  special: "This one is its own kind of test. Read the setup once before you start.",
};

const CLOSERS = [
  "Post your speed and accuracy below. Did you clear it, and how many tries did it take?",
  "What did you get, and what was the hardest part?",
  "Cleared it, or close? What got in the way?",
  "Post your best try below. What would you change for the next one?",
];

function challengeTitle(c) {
  const g = c.goal, w = g.wpm, a = g.acc;
  const dur = c.durationSec ? duration(c.durationSec) : "";
  switch (c.family) {
    case "speed": return `Can you hold ${w} wpm for ${dur}?`;
    case "distance": return `Can you type ${num(c.words)} words at ${w} wpm without slowing down?`;
    case "accuracy": return a === 100 ? `Can you type ${c.words} words with no wrong key?` : `Can you type ${c.words} words at ${a}% accuracy?`;
    case "endurance": return `Can you keep up ${w} wpm for ${dur}?`;
    case "consistency": return `How even is your speed? This week's challenge asks for ${/(\d+)%/.exec(c.blurb)[1]}% consistency`;
    case "nofix": return `No Backspace for ${c.words} words: can you stay at ${a}%?`;
    case "stop": return `The cursor stops at every mistake. Can you still reach ${w} wpm?`;
    case "second": return `Only the second half counts. Can you finish at ${w} wpm?`;
    case "language": {
      /* A language keeps its capital; a kind of word list does not. */
      const what = /^(English|[A-Z]\S* \d+k$)/.test(c.ladderName) ? c.ladderName : c.ladderName[0].toLowerCase() + c.ladderName.slice(1);
      return `Can you type ${duration(c.durationSec || 60)} of ${what} at ${w} wpm?`;
    }
    case "code": return `Can you type ${c.ladderName.replace(/^Code: /, "")} at ${w} wpm?`;
    case "marks": return `Can you type ${c.ladderName.replace(/^(\w+), (\d+) (.+)$/, (_, k, n, what) => `${n} ${k === "Capitals" ? "acronyms" : what.replace(/^words$/, "words with punctuation")}`)} at ${w} wpm?`;
    case "texts": return `Can you type ${c.ladderName.replace(/^A /, "a ")} at ${w} wpm?`;
    default: return `This week's challenge is ${c.ladderName}. Can you clear it?`;
  }
}

function challengePost(n) {
  const id = CHALLENGE_IDS[n];
  const c = challenges.find((x) => x.id === id);
  if (!c) throw new Error(`No challenge ${id}`);
  const link = challengeHref(c);
  return {
    theme: "challenge",
    title: challengeTitle(c),
    body: body([
      `This week's challenge: ${c.blurb}`,
      (c.family === "language" && /^lg-en-/.test(c.ladder) ? ADVICE.english : ADVICE[c.family]) || ADVICE.special,
      "Assists are off for a challenge run, and a run typed with modifiers does not clear it, so it is you and the keys.",
    ], link, CLOSERS[n % CLOSERS.length]),
    link,
  };
}

/* ------------------------------------------------------------ Tuesday: tips */

/* [title, paragraphs, link, question]. Each names a feature as the site
   names it, where it is, and what it does, from the guide and Settings. */
const TIPS = [
  ["New here? A short tour shows you around the site",
    ["Take the tour, in the guide and under Learn, walks you through the site one short card at a time: the test, its results, the lessons, the library, a book, the games, stats and settings.",
      "Next and Back move from page to page. Leave it at any step, or press Esc, and Take the tour picks up where you stopped."],
    "/?tour", "If you took it, what did you find that you had missed before?"],
  ["Practice Dvorak or Colemak without changing your computer's settings",
    ["Choose a keyboard layout in Settings, under Keyboard, and turn on Emulate this layout. Each key you press then types that layout's character, whatever your computer is set to.",
      "It covers the plain keys and Shift. The on-screen keyboard and the hand guide follow the layout you chose, so you can learn where the keys are."],
    "/settings/keyboard/", "Has anyone switched layouts this way? How long did the first week take?"],
  ["Race yourself with the pace cursor",
    ["The pace cursor is a second cursor that moves at a speed you set, so you can see whether you are ahead or behind as you type.",
      "In Settings, under While you type, it can follow your average, your personal best, your last run, your average today, your best with a tag, or a speed you choose."],
    "/settings/while-you-type/", "Which pace do you race: your average, or your best?"],
  ["Set a daily goal you can keep",
    ["A daily goal, in Settings under After a run, is minutes of typing, words typed or runs finished. A quiet line under the test, on the results card and on Stats shows how far you are today.",
      "Everything you type counts toward it: tests, lessons, drills, challenges, books, your texts, and the rounds of the games. It is off until you choose one."],
    "/settings/after-a-run/", "What goal do you set yourself, and do you keep it?"],
  ["Two keys restart a test, and Esc ends it",
    ["Press Tab, then Enter, to restart the test you are on. Tab asks first, and any other key cancels, so you never restart by accident.",
      "Esc ends the run and saves it, and Enter on the results card starts the next test. Shift and ? opens a short list of the keyboard shortcuts when you are not typing."],
    "/guide/all/#keyboard-shortcuts", "Which shortcut do you use most?"],
  ["Type the book you are reading, from your own file",
    ["Your texts takes a paste, or a file: plain text, Markdown, Word, OpenDocument, RTF, a saved web page, EPUB or PDF. A whole book is fine.",
      "Before you save, the page shows exactly what you will type and lists everything it changed and why. Your texts stay in this browser."],
    "/texts/", "What would you type first if you could type anything?"],
  ["Make a word list of your own",
    ["Your word lists, on the Your texts page, takes your own words or phrases and types them in a time test or a word test, like any of the site's lists.",
      "Choose whether each word stands alone or each line stays together, and whether they come shuffled, at random, or in order. Each list keeps its own personal bests."],
    "/texts/", "What would you put on yours: names, terms from work, or words you always misspell?"],
  ["Zen mode: type with no clock and no score",
    ["Zen is untimed and endless. It stops only when you press Esc. There is no goal and no personal best, so nothing is riding on it.",
      "I use it to warm up, and on days when a timed test feels like too much."],
    "/practice/?mode=zen", "Do you ever type for its own sake, with nothing to measure?"],
  ["Let the site find your weak keys",
    ["Adaptive practice watches every key you type on this device and builds words around the keys and letter pairs that slow you down most.",
      "Do a few runs in any other mode first, so it has something to go on. The heatmap on the stats page shows the same keys."],
    "/practice/?mode=adaptive", "Which key turned out to be your weakest?"],
  ["Learn the keyboard a letter at a time",
    ["Letter practice starts you on six letters and words made of those letters alone. When every letter you have is fast and accurate enough, the next one joins them.",
      "The order comes from your language and your keyboard layout, from the home row outward, so it differs between QWERTY, Dvorak and Colemak."],
    "/practice/?mode=letters", "How many letters did you have unlocked after your first week?"],
  ["Made-up words make you read every letter",
    ["The Made-up words modifier types words that are not real, built from the letter pairs of your word list. You cannot type them from habit, so you read each letter.",
      "Modifiers are in a test's Options, and in Settings under Modifiers. A run with a modifier sets no personal best, so try it freely."],
    "/settings/typing-test/#modifiers", "Did your speed drop much without real words to lean on?"],
  ["Rest a finger, or work around one key",
    ["A letter held back is a modifier that leaves out every word with the letter you choose. Use it to rest a sore finger, or to practice around a key you keep reaching for.",
      "It is in a test's Options, under Modifiers, with the other modifiers for the words."],
    "/settings/typing-test/#modifiers", "Which letter would you hold back first?"],
  ["Type from memory with Read ahead",
    ["Read ahead hides the word you are on once you start, so you type it from memory while your eyes move on. Memory shows the words for a few seconds, then hides them.",
      "Both train the habit that fast typists share: reading ahead of their fingers."],
    "/settings/typing-test/#modifiers", "How far ahead do you read when you type?"],
  ["Type what you hear, not what you see",
    ["Hear each word says each word aloud in a voice on your device as you reach it. Listen only does the same and shows nothing until you type it.",
      "Both are modifiers, under Listening. Nothing you type leaves your device."],
    "/settings/typing-test/#modifiers", "Is typing by ear harder or easier for you than reading?"],
  ["Mix two languages in one test",
    ["Check up to ten word lists in Find a list, and a test takes its words from all of them in equal shares, so it can switch between English and Spanish, or between any of the site's languages, word by word.",
      "Find a list is the first choice in Word list, in a test's Options."],
    "/settings/typing-test/#set-language", "Which languages do you type, and which pair would you mix?"],
  ["Add numbers and punctuation to plain word lists",
    ["Numbers mixed in puts years, times, prices and percentages among the words. More punctuation adds brackets, quotes, colons and other marks to far more words.",
      "Real writing is full of both, and a plain word list has neither."],
    "/settings/typing-test/#modifiers", "What slows you down more: digits or punctuation?"],
  ["Choose what happens to a word once you type it",
    ["Finished words, in Settings under Text and cursor, decides what a word does once you have typed it: it can stay, fade, hide, turn to dots, burn, explode, float away or shrink.",
      "Hide and Dots keep your eyes on what comes next."],
    "/settings/while-you-type/#text-and-cursor", "Which one do you use, and which is the most distracting?"],
  ["Build a theme of your own",
    ["Settings, under Look, has the site's themes with a search, and a theme of your own: choose the background, the text, the cursor and the rest, and save it.",
      "Alt and T switches between day and night at any time."],
    "/settings/look/", "If you made one, what colors did you choose?"],
  ["Measure your speed in characters, not words",
    ["Speed unit, in Settings under While you type, shows your speed as words per minute, characters per minute, words per second or characters per second.",
      "A word is five characters, so 60 wpm is 300 cpm. Every speed on the site follows the unit you choose."],
    "/settings/while-you-type/", "Which unit makes more sense to you?"],
  ["Put the numbers you care about on the results card",
    ["Settings, under After a run, lays out the results card: choose up to four numbers for its top row, and whether it shows raw speed, consistency, the chart, missed words and the rest.",
      "Minimal shows speed, accuracy and the actions, and nothing else."],
    "/settings/after-a-run/", "What do you look at first after a run?"],
  ["Hide your results for a while",
    ["Results in the console, in Settings under After a run, hides your speed, accuracy and chart on the results card and writes them to your browser's console instead.",
      "The run is saved as usual and your stats show it. It helps when watching the number every run makes you tense."],
    "/settings/after-a-run/", "Do you type better when you stop watching the number?"],
  ["Let the results card tease you",
    ["Teasing remarks, in Settings under After a run, adds a short joke about the run under the numbers: fast, slow, careful, careless, a new best or a fail.",
      "It teases the run, never you, and it is off until you turn it on."],
    "/settings/after-a-run/", "Has one made you laugh?"],
  ["A few plain sentences about your month",
    ["Summary in words, in Settings under After a run, puts a few sentences at the top of the stats page: how your speed and accuracy this month compare with last month, and the key you miss most often.",
      "It is off by default."],
    "/settings/after-a-run/", "Would you rather read your progress in words or in charts?"],
  ["See which finger types the next key",
    ["The hand guide shows two hands under the text, with the finger for the next key lit. Settings, under Keyboard, chooses where it shows: the first lessons, every test, or nowhere.",
      "If your device asks for less motion, the finger is lit where it rests."],
    "/settings/keyboard/", "Did you learn with a guide like this, or by feel?"],
  ["Show the keyboard under the text",
    ["The on-screen keyboard, in Settings under Keyboard, draws a keyboard under the text and marks the next key to press. It starts off.",
      "It follows the keyboard layout you chose, so it is a way to learn a new one."],
    "/settings/keyboard/", "Does it help you, or pull your eyes down?"],
  ["Type on one moving line with Tape",
    ["Tape shows a test as a single line that scrolls left as the cursor moves, like a ticker. It is a switch in a test's Options, and the site remembers it.",
      "It works for nearly everything: tests, lessons, drills, books and your own texts."],
    "/practice/", "Lines or tape: which keeps you faster?"],
  ["Keep a profile for each person, or each purpose",
    ["A device can hold several profiles, each with its own settings, runs, personal bests, achievements and saved texts. Switch between them in Settings, under Profile and data.",
      "A family can share one computer, or you can keep a profile for each keyboard."],
    "/settings/profile-and-data/", "Do you keep more than one profile?"],
  ["Back up your progress in one file",
    ["Your profiles live in this browser, so clearing its data deletes them. Export JSON, in Settings under Profile and data, saves every profile in one file.",
      "Importing never throws runs away: a profile you already have is merged with the file, keeping the runs and bests of both."],
    "/settings/profile-and-data/", "When did you last make a backup?"],
  ["Type with no connection",
    ["Every page you open while you are connected is kept in your browser, with what it needs to run, so you can open it again offline.",
      "You can also install the site as an app. To get ready for a trip, open the pages you will want while you still have a connection."],
    "/guide/all/#offline-and-installing", "Where do you practice when you are offline?"],
  ["Find anything with one key",
    ["Press / whenever no test or game is going, or Ctrl and K at any time, to search the site: pages, settings, books, quotes and the rest.",
      "In Settings, / searches the settings themselves."],
    "/search/", "What do you search for most?"],
  ["Skip a sentence in a long text",
    ["In a book, a poem or one of your texts, Shift and Enter skips the rest of the sentence, Ctrl and Enter the rest of the paragraph, and Tab goes back to the start of the paragraph.",
      "Tab and then Enter still restarts the whole text."],
    "/guide/all/#restart-and-skip-in-a-long-text", "Do you type a book straight through, or skip around?"],
  ["Every author, with their books, stories and poems",
    ["Authors lists everyone with two texts or more in the library, each with their books, stories, poems and speeches.",
      "An author's name is a link to their entry wherever it shows."],
    "/authors/", "Which author do you come back to?"],
  ["Short drills for the keys you need",
    ["Drills are short runs on one part of the keyboard, on your own layout: a key, a row, a hand, a finger, numbers, symbols, code, and letter pairs and common words in many languages.",
      "Each is short, so they fit between other things."],
    "/drills/", "Which drill do you find hardest?"],
  ["Ladders of challenges, from easy to hard",
    ["The challenges page sets out ladders, each a test with targets that rise: speed for 15 seconds to 2 minutes, distance, accuracy, endurance, no fixing, code, languages and more.",
      "A run with assists or modifiers clears nothing, so a clear means what it says."],
    "/challenges/", "Which ladder are you climbing now?"],
  ["Lessons in order, from the home row out",
    ["Course, on the lessons page, takes you through the keyboard lesson by lesson. Training, beside it, builds each lesson from your own letters.",
      "A lesson needs 95% accuracy to pass, at a speed that starts at 12 wpm on the home row, so the first goal is control, not speed."],
    "/lessons/", "Which lesson took you the most tries?"],
  ["The heatmap shows the keys that slow you down",
    ["The stats page draws your keyboard layout with each key shaded by its speed or its error rate, as you choose. A pale key is clean; a darker one is slower or less accurate, against your worst key.",
      "Press or point at a key to read its speed, its error rate and how often you pressed it."],
    "/stats/", "What did your heatmap show you?"],
  ["Your level measures skill, not time spent",
    ["Your level is your effective speed: how fast you would type everyday text in your language, with each mistake counted as the time it takes to fix. Each level is 5 wpm wide.",
      "Your measured speed rises when you improve and falls when you slip. Time away changes nothing."],
    "/stats/#level-and-xp", "What level are you now, and what was your first?"],
  ["A personal best for each setup",
    ["Each setup keeps its own personal best: the test, its length, its word list, punctuation and numbers, its rules, and your keyboard layout.",
      "So a best with punctuation never hides a best without it. The stats page lists every one under Personal bests."],
    "/stats/", "Which of your bests are you proudest of?"],
  ["Tag a run to say how it went",
    ["On a results card, open Details and press a tag to put it on that run. Settings, under After a run, chooses which tags are offered.",
      "The pace cursor can race your best with a tag, and the run history filters by them."],
    "/settings/after-a-run/", "What tags would you use: tired, new keyboard, coffee?"],
  ["Rate a quote, and keep your favorites",
    ["On a quote's results card, under Details, the heart adds it to your favorites and the stars rate it. Poems, idioms and parables have the same in More.",
      "The quotes page's Favorites filter shows only yours."],
    "/quotes/", "What is the best quote you have typed here?"],
  ["Tongue twisters for the fingers",
    ["Tongue twisters are as hard to type as they are to say: the same letters over and over, in an order your fingers do not expect.",
      `The page holds twisters printed before ${PD_BEFORE}, and filters them by the sounds they drill.`],
    "/tongue-twisters/", "Which one tripped your fingers?"],
  ["Short lines to steady you",
    [`Self-talk holds short lines to say to yourself when you need steadying or courage, from writers published in ${PD_LAST_YEAR} or earlier, Marcus Aurelius and Ralph Waldo Emerson among them.`,
      "Search by words, writer or theme, and type any of them."],
    "/self-talk/", "Do you have a line you come back to?"],
  ["Type a Wikipedia article",
    ["The Wikipedia page reads and types any article from English Wikipedia: search for one, open today's featured article, or pick one at random. Your place in each is kept.",
      "Pick a subject you want to read about, and you learn something while you practice."],
    "/wikipedia/", "Which article would you type first?"],
  ["Poems keep their lines when you type them",
    ["Poetry holds public-domain poems, from short lyrics to all of Shakespeare's sonnets. Verse keeps its lines and their capitals as you type.",
      "A poem has a rhythm of its own, and typing it is a different feel from prose."],
    "/poetry/", "Which poem would you choose to type?"],
  ["Type the speeches that changed things",
    ["Speeches holds famous speeches from every age, typed a page at a time: inaugural addresses, orations, sermons and speeches from the dock. Your place in each is kept.",
      "A speech is written to be heard, so its sentences have a rhythm that carries you along."],
    "/speeches/", "Which speech would you most like to type?"],
  ["Idioms and parables: short texts with a story",
    ["Idioms holds common English idioms, each with its meaning. Parables holds public-domain parables and short fables.",
      "Each is short enough for one run, and each has a page of its own."],
    "/idioms/", "What is your favorite saying?"],
  ["Songs to type",
    [`Songs holds folk songs, ballads, sea shanties and more, all published before ${PD_BEFORE}. Read one or type its words.`,
      "If you know the tune, it is hard not to hear it as you go."],
    "/songs/", "Is there a song you would type to the end?"],
  ["Choose how strict a test is",
    ["The rules for a test are one of five words: standard, assisted, strict, expert or master. Press Rules in a test's Options to change them.",
      "An assist, such as forgive errors, makes a test assisted. Expert and master raise the bar on mistakes."],
    "/guide/all/#rule-levels", "Which rules do you type under?"],
  ["Accuracy first, then speed",
    ["The guide's advice for anyone new to touch typing is to get accurate before you get fast. A mistake costs the time to fix it, and the habit of making it.",
      "Accuracy on the results card is the share of keys you typed right the first time."],
    "/guide/all/#accuracy-before-speed", "Did you learn accuracy first, or speed first?"],
  ["How you sit changes how you type",
    ["The guide's part on posture and the keyboard covers how to sit, where your wrists go, and how to rest your hands on the home row.",
      "Small changes there can do more than another hundred runs."],
    "/guide/all/#posture-and-the-keyboard", "What changed your typing more: practice or your setup?"],
  ["Highlight a passage and keep a note",
    ["In the reader you can highlight a passage and write a note on it. Highlights and notes, under You, lists them all, grouped by text, with search and export.",
      "Typing a book becomes reading it, with a pen in your hand."],
    "/highlights/", "Do you take notes as you read?"],
  ["Nursery rhymes and nonsense verse",
    [`Rhymes holds nursery rhymes, limericks, nonsense verse and counting-out rhymes, all printed before ${PD_BEFORE}. Read one or type its words.`,
      "They are short and quick, good for a warm-up."],
    "/rhymes/", "Which rhyme from your childhood do you still know by heart?"],
  ["Warnings for Caps Lock and the clock",
    ["Caps Lock warning, in Settings under While you type, tells you when Caps Lock is on before it spoils a run.",
      "Time warning, under Sound, plays a soft double tick 5, 10 or 15 seconds before a timed test ends."],
    "/settings/while-you-type/", "Has Caps Lock ever ruined a good run for you?"],
];

function tipPost(n) {
  const t = TIPS[n];
  if (!t) throw new Error(`No tip ${n}`);
  const [title, paras, link, q] = t;
  return { theme: "tip", title, body: body(paras, link, q), link };
}

/* ------------------------------------------------------------ Wednesday: texts */

/* The books, in the order they run. A day in TEXT_DAYS takes its book
   there, for the season; the rest go in order. */
const TEXTS = [
  "pride-and-prejudice", "moby-dick", "treasure-island", "the-time-machine", "alice-in-wonderland",
  "sherlock-holmes", "great-expectations", "a-tale-of-two-cities", "dorian-gray", "little-women",
  "wind-in-the-willows", "heart-of-darkness", "walden", "meditations", "huckleberry-finn", "emma",
  "call-of-the-wild", "the-jungle-book", "20000-leagues", "around-the-world-eighty-days", "the-secret-garden",
  "anne-of-green-gables", "wizard-of-oz", "gullivers-travels", "robinson-crusoe", "count-of-monte-cristo",
  "the-great-gatsby", "art-of-war", "siddhartha", "black-beauty", "winnie-the-pooh", "39-steps",
  "northanger-abbey", "the-scarlet-letter", "frederick-douglass", "the-autobiography-of-benjamin-franklin",
  "origin-of-species", "war-of-the-worlds", "king-solomons-mines", "kidnapped", "woman-in-white",
  "my-antonia", "mrs-dalloway", "a-room-with-a-view", "railway-children", "hound-of-the-baskervilles",
];
const TEXT_DAYS = {
  "2026-12-23": "a-christmas-carol",
  "2027-02-10": "jane-eyre",
  "2027-06-30": "common-sense",
  "2027-10-13": "legend-sleepy-hollow",
  "2027-10-20": "frankenstein",
  "2027-10-27": "turn-of-the-screw",
};

const WHY = {
  fiction: "A novel gives you real sentences, with commas, quotation marks and capitals where a reader expects them, and a story to pull you on to the next page.",
  mystery: "A mystery keeps you reading, and wanting the next paragraph is the best reason to keep typing.",
  adventure: "An adventure moves fast, so it is easy to type one more page than you meant to.",
  gothic: "Gothic prose is long-breathed and full of commas and semicolons: good practice for punctuation, and a good story in the dark months.",
  children: "A children's book uses short, clear sentences, so it is good for finding an even pace.",
  philosophy: "Short, weighty sentences make you slow down and read what you type, which is no bad thing for accuracy.",
  essay: "An essay argues in whole paragraphs, so you type a line of thought from start to end.",
  scifi: "Early science fiction mixes plain storytelling with long scientific words, so it works both your speed and your accuracy.",
  autobiography: "A life told in the first person reads like speech, which makes it easy to type at a steady pace.",
  science: "Long words and careful sentences make it good practice for accuracy.",
  stories: "A short story is complete in a sitting, so you can type one to the end.",
  fantasy: "A tale this old reads like something told aloud, with a rhythm that carries you.",
};

const TEXT_QUESTIONS = [
  "Have you read it? Would you type it to the end?",
  "Which opening line would you rather type: this one, or one you love?",
  "Have you typed a whole book here? Which one?",
  "What is the best first line you know?",
];

/* Where the story itself begins, for a book whose first paragraph is a
   chapter's summary, a dedication or a heading. */
const OPENS_AT = {
  "around-the-world-eighty-days": 1, "gullivers-travels": 1, "siddhartha": 1,
  "the-autobiography-of-benjamin-franklin": 1, "legend-sleepy-hollow": 3, "frankenstein": 2,
};
/* A line cut short by hand where the first sentence's quotation runs on. */
const OPENING = {
  "a-room-with-a-view": "“The Signora had no business to do it,” said Miss Bartlett",
};

/* The first sentence of the book's first paragraph, exactly as the data
   holds it; cut at a comma if it runs long or holds a dash. A period
   after a title such as Mr. or St. ends no sentence. */
function openingLine(text, slug) {
  if (OPENING[slug]) return `${OPENING[slug]}…`;
  const m = /^(.+?(?<!\b(?:Mr|Mrs|Ms|Dr|St|No))[.?!]['’”]?)(?=\s+[A-Z‘“"']|$)/su.exec(text);
  let s = (m ? m[1] : text).trim();
  if (s.length > 200 || /[—–]/.test(s)) {
    const cut = s.slice(0, Math.min(s.length, 200)).replace(/[—–].*$/su, "");
    const at = Math.max(cut.lastIndexOf(","), cut.lastIndexOf(";"));
    s = (at > 20 ? cut.slice(0, at) : cut).trim() + "…";
  }
  return s;
}

function textPost(day, n, q) {
  const slug = TEXT_DAYS[day] || TEXTS[n];
  if (!slug) throw new Error(`No text for ${day} (${n})`);
  const b = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/books", `${slug}.json`), "utf8"));
  const first = b.chapters.flatMap((c) => c.paragraphs || [])[OPENS_AT[slug] || 0].text;
  const line = openingLine(first, slug);
  if (!first.startsWith(line.replace(/…$/, ""))) throw new Error(`The opening of ${slug} is not quoted exactly`);
  const link = `/library/${slug}/`;
  const why = WHY[b.genre] || WHY.fiction;
  return {
    theme: "text",
    title: `Text of the day: ${b.title}, by ${b.author}. Does its first line make you want the second?`,
    body: body([
      `Today's text is ${b.title}, by ${b.author} (${b.year}). It begins:`,
      `> ${line}`,
      why,
      `It is in ${num(b.chapterCount)} chapter${b.chapterCount === 1 ? "" : "s"}, and the library keeps your place paragraph by paragraph, so you can type it a little at a time.`,
    ], link, TEXT_QUESTIONS[q % TEXT_QUESTIONS.length]),
    link,
    _slug: slug,
  };
}

/* ------------------------------------------------------------ Thursday: did you know */

/* Worked out here from the site's own word lists and keyboard layouts,
   so each number is the data's. The share counts each letter of each
   word of English 1k once, as the list holds it. */
const EN1K = words("en-1k");
const EN10K = words("en-10k");
const LETTERS = EN1K.join("").replace(/[^a-z]/g, "");

function rowShare(layout, row) {
  let on = 0, all = 0;
  for (const ch of LETTERS) {
    const cell = keyCellFor(ch, layout);
    if (!cell) continue;
    all++;
    if (cell.row === row) on++;
  }
  return on / all;
}
function handShare(layout) {
  let left = 0, all = 0;
  for (const ch of LETTERS) {
    const cell = keyCellFor(ch, layout);
    if (!cell || !cell.finger) continue;
    all++;
    if (cell.finger >= 1 && cell.finger <= 4) left++;
  }
  return left / all;
}
const handOf = (ch) => { const c = keyCellFor(ch, "qwerty"); return c ? (c.finger <= 4 ? "L" : "R") : null; };
function longest(list, test) {
  let best = "";
  for (const w of list) if (/^[a-z]+$/.test(w) && test(w) && w.length > best.length) best = w;
  return best;
}
const oneHand = (h) => (w) => [...w].every((ch) => handOf(ch) === h);
const oneRow = (layout, r) => (w) => [...w].every((ch) => { const c = keyCellFor(ch, layout); return c && c.row === r; });
const counts = (s) => { const m = new Map(); for (const ch of s) m.set(ch, (m.get(ch) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); };
function pairCounts() {
  const m = new Map();
  for (const w of EN1K) for (let i = 0; i + 1 < w.length; i++) { const p = w.slice(i, i + 2); if (/^[a-z]{2}$/.test(p)) m.set(p, (m.get(p) || 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}
const avgLen = (l) => l.reduce((s, w) => s + w.length, 0) / l.length;
const PANGRAMS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/pangrams.json"), "utf8"));

const KNOW_Q = [
  "Did that surprise you?",
  "What would you have guessed?",
  "Do you know a better one?",
  "Does that match how it feels under your fingers?",
];

function knowList() {
  const out = [];
  const add = (title, paras, link) => out.push({ title, paras, link });
  const home = (l) => pct(rowShare(l, 2));
  add("Did you know how much of English sits on the home row?",
    [`I counted the letters in the 1,000 words of the site's English 1k list. On QWERTY, ${home("qwerty")} of them are typed on the home row. On Dvorak, ${home("dvorak")} are.`,
      "Dvorak was designed to keep your fingers where they rest, and this is what that looks like in numbers."], "/settings/keyboard/");
  const [top1, top2, top3] = counts(LETTERS);
  add(`Did you know the most common letter in everyday English words is ${top1[0]}?`,
    [`In the site's English 1k list, the commonest letters are ${top1[0]}, ${top2[0]} and ${top3[0]}: ${pct(top1[1] / LETTERS.length)}, ${pct(top2[1] / LETTERS.length)} and ${pct(top3[1] / LETTERS.length)} of all the letters.`,
      "On QWERTY your left middle finger types the e. Adaptive practice and the heatmap show how your own fingers handle each one."], "/stats/");
  add("Did you know Colemak keeps more of English on the home row than QWERTY?",
    [`Counting the letters of the English 1k list, ${home("colemak")} land on the home row on Colemak, against ${home("qwerty")} on QWERTY.`,
      "Colemak moves fewer keys than Dvorak does, and leaves z, x, c and v where they were, so the shortcuts for cut, copy and paste stay put."], "/settings/keyboard/");
  const lw = longest(EN10K, oneHand("L"));
  add(`Did you know "${lw}" can be typed with the left hand alone?`,
    [`On QWERTY, "${lw}" is the longest word in the site's English 10k list that uses only left-hand keys: ${lw.length} letters without the right hand.`,
      "The left hand carries more of English on QWERTY than the right, even though most people are right-handed."], "/wordlists/en-10k/");
  const rw = longest(EN10K, oneHand("R"));
  add(`Did you know the longest right-hand word is only ${rw.length} letters?`,
    [`On QWERTY, the longest word in the site's English 10k list typed with the right hand alone is "${rw}", at ${rw.length} letters.`,
      `The left hand's longest is "${lw}", at ${lw.length}. The right hand has fewer vowels: only u, i and o, with y.`], "/wordlists/en-10k/");
  const tw = longest(EN10K, oneRow("qwerty", 1));
  add(`Did you know "${tw}" uses only the top row?`,
    [`On QWERTY, "${tw}" is the longest word in the site's English 10k list typed on the top row of letters alone: ${tw.length} letters, from q to p.`,
      "The top row holds four vowels, e, u, i and o, which is why so many words fit on it."], "/wordlists/en-10k/");
  const lh = handShare("qwerty"), dh = handShare("dvorak");
  add("Did you know QWERTY gives your left hand most of the work?",
    [`Of the letters in the English 1k list, ${pct(lh)} are typed with the left hand on QWERTY. On Dvorak, ${pct(dh)} are, since Dvorak puts every vowel under the left hand.`,
      "Neither is wrong, but it shows why a layout feels the way it does."], "/settings/keyboard/");
  const [p1, p2, p3] = pairCounts();
  add(`Did you know "${p1[0]}" is the commonest pair of letters?`,
    [`Across the words of the site's English 1k list, the commonest pairs of letters are "${p1[0]}", "${p2[0]}" and "${p3[0]}".`,
      "Fast typists type pairs like these as one movement. The stats page shows your speed on letter pairs too."], "/stats/");
  add("Did you know a longer word list means longer words?",
    [`The average word in the site's English 1k list has ${avgLen(EN1K).toFixed(1)} letters. In English 10k it has ${avgLen(EN10K).toFixed(1)}.`,
      "So the same speed on a bigger list is a harder test. A word in wpm is always five characters, whatever the list."], "/wordlists/");
  const shortest = PANGRAMS.slice().sort((a, b) => a.replace(/[^a-z]/gi, "").length - b.replace(/[^a-z]/gi, "").length)[0];
  add("Did you know how short a pangram can be?",
    [`A pangram uses every letter of the alphabet. The shortest of the site's pangrams is "${shortest}", with ${shortest.replace(/[^a-z]/gi, "").length} letters.`,
      "A pangram run is one of the challenges, and it touches every letter key once at least."], "/challenges/");
  add("Did you know how Workman compares with QWERTY and Colemak?",
    [`Counting the letters of the English 1k list, ${home("workman")} land on the home row on Workman, against ${home("qwerty")} on QWERTY and ${home("colemak")} on Colemak.`,
      "Workman puts the commonest letters where the fingers reach most easily, not only on the home row. Training works on it like any other layout."], "/lessons/");
  const hw = longest(EN10K, oneRow("qwerty", 2));
  add(`Did you know "${hw}" lives entirely on the home row?`,
    [`On QWERTY, "${hw}" is the longest word in the site's English 10k list typed without leaving the home row: ${hw.length} letters.`,
      "The home row of QWERTY has only one vowel, a, which keeps the list of such words short."], "/drills/");
  add("Did you know a word in wpm is always five characters?",
    ["Speed in words per minute counts every five characters, spaces included, as a word. So a test of short words and a test of long ones are measured the same way.",
      "Settings can show your speed as characters per minute instead, where nothing is averaged at all."], "/settings/while-you-type/");
  add("Did you know your level is not your best speed?",
    ["Your level on this site is your effective speed: how fast you would type everyday text, with each mistake counted as the time it takes to fix. Each level is 5 wpm wide.",
      "It comes from your last few thousand keys, so one lucky run cannot raise it."], "/stats/#level-and-xp");
  add("Did you know two hyphens make a dash?",
    ["Many people type two hyphens for a dash. In the library's texts, a hyphen types a dash, and a second hyphen right after it is set aside: neither right nor wrong, and not counted as a key.",
      "The plain ' and \" keys type curly quotation marks the same way, so you never need a special key."], "/guide/all/#how-do-i-type-a-long-dash-or-a-curly-quote");
  add("Did you know a mistake you fix still counts against your accuracy?",
    ["Accuracy here is the share of keys you typed right the first time. Fixing a wrong key makes the text right, but the first press still counts.",
      "Raw speed counts every key, right or wrong. Settings, under After a run, can put it on the results card."], "/guide/all/#mistakes");
  add("Did you know a dictionary word you miss comes back to you?",
    ["In Dictionary mode, a word you type under 95% accuracy comes back the next day. Type it well and it returns after 3 more days, then after 7, and then it is learned.",
      "It is the same idea as flash cards, built into a typing test."], "/practice/?mode=dictionary");
  add("Did you know Morse code is on the site?",
    ["Morse code, on More modes, shows five common words or eight letters in dots and dashes, plays them as tones, or both. You type the letters.",
      "The tones can run from 5 to 20 words a minute."], "/modes/");
  add("Did you know the site can read the text to you as you type?",
    ["Read aloud while you type, in Settings under Accessibility, has your browser say each word, each key and its finger, or each sentence before you type it, in a voice on your device.",
      "Nothing you type leaves your device, and a screen reader is told only when a test starts and ends."], "/settings/accessibility/");
  add("Did you know you can type the numbers in words?",
    ["Numbers and dates, on More modes, shows five numbers, years or dates in figures, and you type each in words, as American English says them.",
      "The guide sets out the rule, from \"nineteen oh five\" to \"March third, nineteen twelve\"."], "/modes/");
  add("Did you know the site keeps working without a connection?",
    ["Every page you open while connected is kept in your browser, so you can open it again offline. That includes the word lists, lessons and books you have used.",
      "Back online, each page is fetched fresh."], "/guide/all/#offline-and-installing");
  add("Did you know a personal best needs the whole test?",
    ["A test sets a personal best only when you type it to the end, it is at least 15 seconds or 10 words long, and you did not pause it.",
      "A timed test with no key in its last 5 seconds sets none. A test that sets no best is still saved, and the results card says why."], "/guide/all/#practice-modes");
  add("Did you know every key you type teaches the site something?",
    ["The site keeps your recent speed and errors for every character and every pair of letters. Adaptive practice builds words from the keys you miss most, then the slowest for their finger.",
      "A key with few presses is drawn toward your own usual error rate, so one slip does not count for too much."], "/practice/?mode=adaptive");
  add("Did you know letter practice starts with six letters?",
    ["Letter practice starts you on six letters, chosen as the common letters that make the most real words together on your keyboard layout. Each new letter joins when the others are ready.",
      "A letter needs 25 presses before it is judged, and its last 60 presses count."], "/practice/?mode=letters");
  add("Did you know a lesson needs 95% accuracy to pass?",
    ["A lesson on this site passes at 95% accuracy, at a speed that starts at 12 wpm and rises stage by stage. Speed comes later: the course is there to build the right finger for each key first.",
      "Training, beside the course, builds each lesson from your own letters."], "/lessons/");
  add("Did you know a challenge turns the assists off?",
    ["A challenge run turns every assist off, and a run typed with modifiers does not clear it. So when a challenge says cleared, it means it.",
      "The ladders go from 20 wpm to well past 100."], "/challenges/");
  add("Did you know an endurance run can last 24 hours?",
    ["Endurance runs last from 5 minutes to 24 hours, or until you stop. Breaks are welcome: paused time never counts, and a saved run waits seven days.",
      "Each minute gives a split, and the card says whether your second half was faster."], "/endurance/");
  add("Did you know the address keeps your test?",
    ["The address of the practice page follows your choices: mode, length, word list, punctuation and numbers. So a test can be bookmarked, or sent to someone, and opens the same.",
      "Your own settings stay as they are when you open someone else's."], "/practice/");
  add("Did you know there is a way to type without seeing your results?",
    ["Results in the console, in Settings under After a run, writes your speed and accuracy to the browser's console instead of the results card.",
      "Your runs are saved and your stats show them. It is for days when the number gets in the way."], "/settings/after-a-run/");
  add("Did you know a mirrored keyboard is a modifier?",
    ["Mirrored keys makes each letter key type the letter of the key across from it, so q types p. Mirrored draws the text as a mirror shows it.",
      "Neither sets a personal best, which is just as well."], "/settings/typing-test/#modifiers");
  add("Did you know today's picks are the same for everyone?",
    ["Today's picks, under the test on the home page, are a book, a passage, a fact and a speech. Everyone gets the same ones, and they change at midnight UTC.",
      "So when you talk about today's passage here, everyone has typed the same words."], "/");
  add("Did you know you can type in Morse code, binary or hexadecimal?",
    ["Among the modifiers for the words are Morse code, binary, hexadecimal, and IPv4 and IPv6 addresses.",
      "They are a strange way to practice digits and symbols, and a good one."], "/settings/typing-test/#modifiers");
  // From the facts: one of the site's checked facts, to type.
  const pick = ["space", "animals", "body", "earth", "oceans", "physics", "chemistry", "numbers", "language", "plants", "geography"];
  const used = new Set();
  let k = 0;
  while (out.length < 52) {
    const topic = pick[k % pick.length];
    const f = facts.list.filter((x) => x.topic === topic && !used.has(x.id) && !/[—–!]/.test(x.text) && x.words <= 30)[Math.floor(k / pick.length) * 3];
    k++;
    if (!f) continue;
    used.add(f.id);
    add(`Did you know? ${f.text}`,
      [`That is one of the facts on the Facts page, where each one is checked against its source. This one comes from ${f.source.publisher || f.source.title}.`,
        "Each fact is short enough for one run, so the page is practice and a little reading at once."],
      "/facts/");
    if (k > 400) throw new Error("Not enough facts");
  }
  return out;
}
const KNOW = knowList();

function knowPost(n) {
  const k = KNOW[n];
  if (!k) throw new Error(`No fact ${n}`);
  return { theme: "know", title: k.title, body: body(k.paras, k.link, KNOW_Q[n % KNOW_Q.length]), link: k.link };
}

/* ------------------------------------------------------------ Friday: what's new */

/* A release from What's new, in the order of the entries, with what it
   brought in present-tense words that are still true. Each names its
   release, and the release's entry must exist and not be for accounts
   alone. */
const NEW = [
  ["7", "Type in a font that suits your eyes, or your own", ["Release 7 brought many more typing fonts, grouped under headings, among them fonts made to be easy to read, such as OpenDyslexic and Atkinson Hyperlegible Next.", "You can also choose a font file of your own and type in it. It stays in this browser. Text layout sets the line height, spacing and justification."], "/settings/while-you-type/#text-and-cursor", "Which font do you type in?"],
  ["9", "Find a quote by a word you remember", ["Release 9 brought Search quotes, the magnifying glass in a quote test. It finds a quote by its words, its author, its work or its year, and starts it at once.", "The same release added Repeat quotes, which brings the same quote back when you restart in the middle of it, and your own word lists."], "/practice/?mode=quote", "What quote would you search for first?"],
  ["12", "Hear the words as you type them", ["Release 12 brought Spoken words, now Read aloud while you type, in Settings under Accessibility. Your browser reads the text aloud in a voice on your device as you type.", "It can say each word, each key and the finger that types it, or each sentence before you type it, in the voice, speed and volume you choose."], "/settings/accessibility/", "Would you use it, or does a voice put you off?"],
  ["14", "A book for the holidays, chosen from what you like", ["Release 14 added similar books under each book, each with the reason that counted most, and Recommended for you at the top of the library: books like the ones you typed or read, worked out in your browser.", "If you have a quiet day this week, it is a good way to find a book to type."], "/library/", "What are you reading over the holidays?"],
  ["18", "A new year, a goal for the month, and ladders for the year", ["Release 18 gave the challenges page a goal for the month, the same for everyone, and three ladders for the year: words typed, hours typed and days practiced. Stats shows the same under This year.", "It also brought the text of the year: one passage, the same for everyone all year, with your best run of it kept. Today a new year's ladders begin, with a new text of the year."], "/challenges/", "What is your typing goal for the year?"],
  ["20", "See your month at a glance", ["Since release 20, Stats opens with This month: your average speed and accuracy, time typed, words typed and days practiced, each beside last month's.", "Progress over time draws your average speed by day, week or month, with a ring where a test set a personal best."], "/stats/", "How did last month go for you?"],
  ["21", "Sound and theme, one press away", ["Release 21 put a Sound panel and a Theme panel in the header. Sound sets the key sound, the error sound and the background sound, each with its volume.", "Theme switches light and dark, or follows your system, with favorites and recent themes first and a search of every theme."], "/settings/sound/", "Do you type with sound on or off?"],
  ["24", "Training builds each lesson from your own letters", ["Release 24 gave the lessons page two ways to learn: Course, the lessons in order, and Training, which builds each lesson from your own letters.", "Training draws your keyboard with the focus letter outlined, how sure you are of each letter, and the locked letters hatched."], "/lessons/", "Course or Training: which do you use?"],
  ["25", "Endurance: type for as long as you like", ["Release 25 brought the Endurance page: runs of 5 minutes to 24 hours, or until you stop. Paused time never counts, and a saved run waits seven days.", "Each minute of typing gives a split, and the card says whether your second half was faster."], "/endurance/", "What is the longest you have typed in one go?"],
  ["26", "Dictation: type what a voice reads to you", ["Release 26 brought Dictation. A voice on your device reads a quote or a list of words aloud, a part at a time, and you type what you hear.", "Say it again repeats the part. Punctuation and capitals are passed over unless you choose them, since a voice says neither."], "/dictation/", "Is typing by ear harder than typing what you see?"],
  ["27", "The first line of every book in the library", ["Release 27 brought First lines and Last lines to the library: the first sentence of each book and the last, with search and filters. A line opens the paragraph it belongs to, ready to type.", "It is a good way to find a book: read the openings until one pulls you in."], "/first-lines/", "Which first line pulled you in?"],
  ["29", "Typing right to left", ["Release 29 brought Arabic, Hebrew, Persian and Urdu, with their word lists and keyboard layouts. Their tests run right to left: the words start at the right and the cursor moves left.", "Persian has its own digits when Numbers is on."], "/practice/", "Does anyone here type a right-to-left language?"],
  ["30", "Four reports that show how you type", ["Release 30 added four reports to Stats. Errors ranks the kinds of mistake you make, such as a key beside the right one or two letters swapped.", "Habits shows your speed by hour and by day. By kind of typing compares modes, texts and layouts. Library counts the books you typed to the end."], "/stats/", "What did your Errors report show you?"],
  ["32", "Training on every keyboard layout", ["Since release 32, Training works on every keyboard layout. Letters unlock from the home row outward, and a letter your layout has no key for is left out.", "Once every letter is unlocked, Training goes on through capitals, punctuation, numbers and symbols, one key at a time."], "/lessons/", "Which layout do you train on?"],
  ["34", "Shelves: books gathered by theme, length and period", ["Release 34 brought Shelves to the library: books, stories, speeches, songs and poems gathered by theme, by length and by period.", "Each shelf is a list with search, filters and Random."], "/shelves/", "Which shelf would you start with?"],
  ["33", "What happens to your speed over a long run", ["Release 33 added endurance analysis. After a long run the results card shows how much your speed fell from the start to the end, or rose, with a bar for each minute and the five keys that slowed most.", "Stats has an Endurance report: your best speed held for 1, 5, 10, 20, 30 and 60 minutes."], "/endurance/", "Does your speed fall or rise as a long run goes on?"],
  ["40", "A reminder to stop and stretch", ["Release 40 added Break reminder, in Settings under While you type: off, every 10 minutes of typing, or every 25. It waits for the end of your run.", "Take a break shows five stretches, each in words beside a drawing."], "/settings/while-you-type/", "Do you take breaks when you practice?"],
  ["38", "A picture of your own, and the gorilla", ["Release 38 let you choose a picture: the site's gorilla with one of ten faces and nine bandanas, or one of the background pictures or book covers.", "The gorilla's ink and paper follow your theme; only the bandana keeps its color. It never shows while you type."], "/you/picture/", "Which face and bandana did you pick?"],
  ["41", "Plays to type, scene by scene", ["Release 41 brought plays to type, from *Hamlet* and *Macbeth* to Wilde, Chekhov and Synge, each a scene or a whole short play.", "A speech is typed with the speaker's name first, and stage directions in square brackets."], "/plays/", "Which play would you type a scene from?"],
  ["41a", "Help where you need it", ["Release 41a made every information button open a sheet on the page you are on: the opening paragraph of that part of the guide, More in the guide, and Close.", "More in the guide opens the guide at that part, and Back brings you to the page again."], "/guide/", "Is there a part of the site you wish had more help?"],
  ["42", "What's new, with every change you would notice", ["Release 42 brought the What's new page: every change you would notice, newest first, with filters by label and by New, Better and Fixed.", "It has an RSS feed too, so you can follow along without an account."], "/changelog/", "How do you like to hear about changes?"],
  ["43", "Pin what you type most", ["Release 43 brought Pin, in a test's Options. It keeps what you are typing: a test as you set it up, a lesson, a drill, a challenge, dictation, endurance, or a book at its page.", "Your pins sit in one row at the top of a test's Options, with the last five things you started after them."], "/you/pinned/", "What would you pin first?"],
  ["44", "Collections of quotes, poems, idioms and parables", ["Release 44 let a collection hold poems, idioms and parables as well as quotes. Type in order types a collection one text after another.", "Share gives a link to a collection under a name the site chose, never yours, and whoever opens it can save a copy of their own."], "/you/collections/", "What would your first collection be?"],
  ["45", "Send someone the exact test you just typed", ["Release 45 brought Share this test, under Share on a results card. It sends a link to a timed, word or quote test as you set it up, with nothing about you or the run.", "The link opens that test, and the other person's own settings stay as they are."], "/practice/", "Would you send a friend a test to beat?"],
  ["47", "Ideas and problems, in the open", ["Release 47 brought Ideas and problems: the ideas, problems and requests for things to type that I have published, each with its status, its labels and my response.", "When you write on the contact page, you can let me publish your idea as you wrote it. A post never shows who sent it."], "/board/", "What would you like to see on it?"],
  ["49", "A public roadmap", ["Release 49 brought the roadmap: the posts I plan to build, those I am building, and those that went live in the last 60 days.", "Each opens its post, and one that went live links to its entry in What's new."], "/roadmap/", "What would you put at the top of it?"],
  ["50", "Similar posts while you write", ["Since release 50, when you write on the contact page about a problem or an idea, up to five posts that may already ask for it show under your words.", "Your browser finds them, so nothing you write leaves it before you press Send."], "/contact/", "Have you ever found your idea was already there?"],
  ["59", "The daily text: the same 50 words for everyone", ["Release 59 put the daily text on the Today page: the same 50 words for everyone today, for anyone to type.", "It sets no personal best, since the same words come back all day."], "/today/", "Do you type the daily text?"],
  ["76", "The menu, laid out again", ["Release 76 put every section's menu in named groups of at most five rows, so every page has a row.", "Letter practice and Adaptive practice live in Learn, in a Training group beside Training."], "/sitemap/", "Is there a page you still find hard to reach?"],
  ["80", "A quieter screen while you type", ["Since release 80, the header and the mode bar fade as you start typing, and nothing on the page moves. One quiet line stays above the text: the time or the words left, Restart, Pause, End test and sound.", "Move the mouse, tab to the header, or end the run, and everything comes back."], "/practice/", "Do you like the screen quiet, or everything in view?"],
  ["82", "Dialogue: type the conversations in books", ["Release 82 brought Dialogue, beside Quote in the mode bar: a passage of spoken lines from a novel or a short story in the library.", "Each speaker's turn is a line of its own. After the run, Details names the book, its author and its chapter."], "/practice/?mode=dialogue", "Is dialogue easier or harder to type than prose?"],
  ["90", "Dictionary mode: one word and its meaning", ["Release 90 brought Dictionary: one entry of Webster's dictionary of 1913, the word, its part of speech and its first definition, such as \"lucid (adj.): Shining; bright; resplendent.\"", "Today gives today's word, the same for everyone that day."], "/practice/?mode=dictionary", "What is the best word you have met there?"],
  ["91", "How long you have typed today", ["Since release 91, the results card shows how long you have typed today on this device, under the run's time, such as \"18 min today\".", "It counts tests as Stats does, so the two agree."], "/practice/", "How long do you type on a normal day?"],
  ["94", "A share card that shows your whole run", ["Release 94 made the card you share show your speed in your own unit, raw speed, accuracy, consistency and time, with a line of your speed through the run.", "The share sheet shows the card as others will see it, before you share it."], "/practice/", "Do you share your runs?"],
  ["99", "On this day: a speech from today's date in history", ["Release 99 put On this day on the Today page: a speech from the library given on today's date in history, to type.", "On a day with none, it takes the nearest within three days."], "/today/", "Which speech would you like to see there?"],
  ["100", "A shared run sends its link with its picture", ["Since release 100, Share on a phone sends the picture and the link together, and the words with it name the test, such as \"10 words, English 1k\".", "Before, many apps kept the picture and dropped the link."], "/practice/", "Where do you share your runs?"],
  ["103", "Long texts on a phone keep your line in view", ["Since release 103, typing a long text on a phone keeps the line you are typing above the keyboard.", "Before, it could slip behind the keyboard and its bar."], "/library/", "Do you practice on your phone?"],
  ["107", "Fairy tales and all 154 of Shakespeare's sonnets", ["Release 107 added more fairy tales by the Brothers Grimm and by Hans Christian Andersen, among them \"Briar Rose\" and \"The Snow Man\".", "It also added Shakespeare's sonnets, all 154 of them, each on its own page in Poetry."], "/poetry/", "Do you have a favorite sonnet?"],
  ["108", "A line for news, when there is some", ["Release 108 added a short line at the top of the page that now and then says what is new or worth a look.", "Close it, and it stays closed on that device."], "/changelog/", "How often do you want to hear what is new?"],
  ["110", "Star Shooter: type to shoot the asteroids", ["Release 110 brought Star Shooter. Words drift in from every side as asteroids. Type one and your ship turns to it and fires.", "A long word comes as a big asteroid, which splits in two when you hit it. Classic gives you three lives, Sprint 60 seconds."], "/practice/star-shooter/", "What is your best round?"],
  ["111", "Words that change how they look", ["Release 111 added modifiers that change how a word looks: Letters in reverse, Shuffled letters and Missing letters. You still type the word as it is spelled.", "Every other word hidden and Blurred words ahead keep the words to come out of sight until you reach them."], "/settings/typing-test/#modifiers", "Which one is hardest for you?"],
  ["114", "More modes, and old proverbs", ["Release 114 brought the More modes page: short runs with a twist, each with a best of its own.", "The first was Proverbs: type one of the old English proverbs gathered in 1880, then see the word it was filed under."], "/modes/", "What is your favorite proverb?"],
  ["115", "Riddles: type the answer", ["Release 115 added Riddles to More modes. Read an old riddle and type its answer, which stays hidden until you type it.", "Then you see the riddle in full, with its answer as the book prints it."], "/modes/", "How many did you get without a guess?"],
  ["116", "Numbers and dates, in words", ["Release 116 added Numbers and dates to More modes: five numbers, years or dates in figures, which you type in words, as American English says them.", "The guide sets out the rule, from \"nineteen oh five\" to \"March third, nineteen twelve\"."], "/modes/", "Do you say years the way the rule does?"],
  ["117", "Morse code, by sight or by ear", ["Release 117 added Morse code to More modes: read five common words or eight letters in Morse code, hear them as tones, or both, and type their letters.", "The tones run from 5 to 20 words a minute."], "/modes/", "Has anyone here learned Morse code?"],
  ["118", "Fill in the blank", ["Release 118 added Fill in the blank to More modes: a sentence from the quotes with one word missing. Type the whole sentence, the missing word with it.", "It is part memory, part reading, and part typing."], "/modes/", "How often do you get the word right?"],
  ["119", "Play: every game in one place", ["Release 119 gave the games a tab of their own, Play, in the bar and in the header.", "Each section's menu now fits one phone screen, and nothing is more than three presses from the bar."], "/games/", "Which game do you open first?"],
  ["120", "A tour of the site", ["Release 120 brought Take the tour, in the guide and under Learn. Each step is a short card beside what it describes: the test, its results, the lessons, the library, the games, stats and settings.", "Leave it at any step, and it picks up where you stopped."], "/?tour", "What would you add to the tour?"],
  ["123", "Typing Golf: as few strokes as you can", ["Release 123 brought Typing Golf. A round is nine holes, each a proverb or a quote. A hole's par is its number of characters, and every Backspace is a stroke over par.", "There is no clock. A scorecard ends the round."], "/practice/typing-golf/", "What was your score for nine holes?"],
  ["124", "Many more achievements", ["Release 124 added many more achievements: for each game and its modes, More modes, dictation, languages and layouts, each stage of the course, and endurance runs.", "There are achievements for the days and hours you practice, and for coming back after time away. Stats lists them all."], "/stats/#achievements", "Which achievement took you longest?"],
  ["125", "Every menu link two presses away", ["Since release 125, every link in a menu is two presses from the bar: the tab, then the link.", "On a phone, a section's page lists all of its links under their groups, as buttons of one size, and each page fits on one screen."], "/menu/practice/", "Which menu link do you use most?"],
  ["127", "Skyline Guard: keep the words off the cities", ["Release 127 brought Skyline Guard. Words fall toward six cities along the ground. Type one and a missile rises from the launcher and bursts it in the sky.", "A word that lands knocks down the city under it. Classic lasts until every city is down, and Sprint lasts two minutes."], "/practice/skyline-guard/", "Which wave did you reach?"],
];

function newPost(n) {
  const e = NEW[n];
  if (!e) throw new Error(`No release spotlight ${n}`);
  const [release, title, paras, link, q] = e;
  const file = path.join(ROOT, "src/changelog", `release-${release}.md`);
  if (!fs.existsSync(file)) throw new Error(`No What's new entry for release ${release}`);
  if (/^accounts: true$/m.test(fs.readFileSync(file, "utf8"))) throw new Error(`Release ${release} is for accounts alone`);
  return { theme: "new", title, body: body(paras, link, q), link, _release: release };
}

/* ------------------------------------------------------------ Saturday: threads */

const MONTHLY = {
  title: (m) => `${m} results thread: what is your best 60 seconds?`,
  paras: [
    "Once a month, a thread for everyone's numbers. Type a 60-second test on English 1k and post your speed and accuracy, whatever they are.",
    "Beginners are as welcome as anyone. Next month, come back and post again, and we can all see how far each of us came.",
  ],
  link: "/practice/?mode=time&duration=60",
  q: "What did you get, and what are you working on this month?",
};

const THREADS = [
  ["What keyboard layout do you use, and why?", ["QWERTY, Dvorak, Colemak, Workman, or something rarer. Tell me what you type on and how you came to it.", "The site has training for each of them, if you are thinking of a change."], "/lessons/", "What would it take for you to switch?"],
  ["Share a passage you loved typing", ["Some texts are a pleasure under the fingers: a rhythm, a word you like, a sentence that lands.", "Post a line or two from something you typed in the library, and say what it was."], "/library/", "What was it, and why did it stay with you?"],
  ["How did you learn to type?", ["At school, from a book, on your own, or never quite. Every typist here learned some other way.", "I would like to hear how each of you started."], "/lessons/", "How did you learn, and what would you tell yourself back then?"],
  ["Your typing goal for this year", ["A speed, an accuracy, a book to finish, a layout to learn.", "Post it here, and come back in December to say how it went."], "/challenges/", "What is your goal?"],
  ["Stuck at the same speed? Let's talk about plateaus", ["Most of us have spent weeks at one number. Some got past it by slowing down, some by changing texts, some by resting.", "Post what worked for you, or where you are stuck now."], "/practice/?mode=adaptive", "What got you off your last plateau?"],
  ["What is your warm-up?", ["A few runs of Zen, a drill, a tongue twister, or straight into a test.", "Tell me what you do before you try for a personal best."], "/practice/?mode=zen", "How many runs do you need before you hit your stride?"],
  ["Which game do you play most?", [`The games page has ${list(games.map((g) => g.title))}.`, "Each plays a different way. Tell me which one you come back to."], "/games/", "What is your best round, and in which game?"],
  ["Do you look at your hands? Honest answers only", ["Touch typing means not looking, but plenty of fast typists glance now and then.", "No judgment in this thread. Say how you really type."], "/lessons/", "How often do you look, and when?"],
  ["Typing in a second language", ["The site has word lists in many languages, and keyboard layouts to match.", "If you type in more than one, tell me which, and what makes the second one harder."], "/wordlists/", "Which language is hardest under your fingers?"],
  ["What is the worst typo you have ever sent?", ["We have all sent one. An email, a message, a document for work.", "Share yours, and what it should have said."], "/practice/", "What is yours?"],
  ["Show your setup: theme, font and keyboard", ["Post a picture of where you type, or just describe it: the theme, the typing font, the keyboard.", "Settings has many themes and fonts, and a theme of your own."], "/settings/look/", "What does yours look like?"],
  ["Do you type with music?", ["Some people type to music, some to silence, some to the site's own background sound.", "Tell me what you play, if anything."], "/settings/sound/", "Does music make you faster or slower?"],
  ["Code typists: which language is hardest to type?", ["Code is full of brackets, quotes and symbols, and every language has its own mix.", "The site has code word lists for many languages, and code challenges on the challenges page."], "/challenges/", "Which language slows you down most, and why?"],
  ["What would you like to type that the site does not have?", ["A kind of text, a book, a language, a mode. Tell me here, and if you like, send it through the contact form so I can see it with the rest.", "I read every message."], "/contact/", "What should I add?"],
  ["Speed or accuracy: which do you train first?", ["Some say get accurate and the speed will come. Some say push the speed and clean up later.", "Where do you stand, and what has worked for you?"], "/guide/all/#accuracy-before-speed", "Which do you train first?"],
  ["What is the longest you have typed in one go?", ["Ten minutes, an hour, a whole chapter. The Endurance page goes up to 24 hours, though I do not recommend it.", "Tell me your longest run."], "/endurance/", "How long, and how did your speed hold up?"],
  ["Night owls and early birds: when do you type best?", ["The Habits report in Stats shows your speed by hour and by day.", "If you have enough runs, look at yours and tell me when you are fastest."], "/stats/#habits", "What time of day are you fastest?"],
  ["Which word always trips your fingers?", ["Everyone has one. A word with an awkward pair of letters, or one your fingers want to spell another way.", "Missed words, in Stats, may tell you yours."], "/stats/", "What is yours?"],
  ["Teachers and parents: how do you teach typing?", ["If you teach typing to a class or to your own children, I would like to hear how.", "What keeps them going, and what makes them stop?"], "/lessons/", "What works for you?"],
  ["Phone typists: is it the same skill?", ["Typing on a phone and typing on a keyboard feel like two different skills.", "The site works on both. Tell me how your numbers compare."], "/practice/", "How does your phone speed compare with your keyboard speed?"],
  ["Have you typed a whole book?", ["The library keeps your place paragraph by paragraph, so a book can be typed a little each day.", "If you have finished one, tell me which, and how long it took."], "/library/", "Which book, and would you do it again?"],
  ["Switching layouts: tell us how it went", ["Moving from QWERTY to Dvorak or Colemak means weeks of slow typing. Some stick with it, some go back.", "If you switched, or tried to, tell the story."], "/settings/keyboard/", "Was it worth it?"],
  ["How do you sit when you type?", ["Desk height, chair, wrists, breaks. The guide has a part on posture, but your own habits matter more.", "What has made typing more comfortable for you?"], "/guide/all/#posture-and-the-keyboard", "What changed things most for you?"],
  ["Which modifier do you love, and which do you hate?", ["The site has dozens of modifiers, from Backward and Mirrored to Made-up words and Morse code.", "Some are practice, some are just for fun."], "/settings/typing-test/#modifiers", "Which one would you recommend, and which one is cruel?"],
  ["Where did you start, and where are you now?", ["Your first speed and your speed today. Stats keeps both, in Progress over time.", "Post the two numbers, and how long it took to get from one to the other."], "/stats/", "What was the biggest jump, and what caused it?"],
  ["Your favorite quote to type", ["The quotes page has thousands of quotes. Some feel good to type and some feel good to read.", "Post one you like to type."], "/quotes/", "Which one, and why that one?"],
  ["How long do you practice each day?", ["Five minutes, half an hour, or only on weekends. There is no right answer.", "Tell me what fits your day."], "/settings/after-a-run/", "How long, and when?"],
  ["Tips for someone starting today", ["Imagine a friend who has never touch typed asks you how to start.", "What would you tell them?"], "/lessons/", "What is the one thing you wish you had known?"],
  ["Which of the More modes do you like?", ["More modes has Proverbs, Riddles, Numbers and dates, Morse code and Fill in the blank, each with a best of its own.", "Tell me which you play, and which you skip."], "/modes/", "Which is your favorite, and what would you add?"],
  ["What would be on your own word list?", ["Your word lists, on the Your texts page, take any words you choose: terms from work, names, words you misspell.", "Share what yours would hold."], "/texts/", "What words do you type every day that a common word list does not have?"],
  ["The happiest moment you have had typing", ["A personal best, a book finished, a lesson passed after many tries.", "Tell me about one."], "/stats/", "What was yours?"],
  ["Do you type poems differently from prose?", ["Poems keep their lines and their rhythm when you type them. Some people find them slower, some faster.", "Try one from Poetry and tell me how it went."], "/poetry/", "Slower or faster for you?"],
  ["Do you use a daily goal?", ["A daily goal can be minutes of typing, words typed or runs finished. Some find it helps, some find it nags.", "Tell me whether you use one."], "/settings/after-a-run/", "What goal, and does it help?"],
  ["What do you type all day for work?", ["Email, code, reports, chat, transcription. The kind of typing you do all day shapes what you should practice.", "Tell me what yours is."], "/texts/", "Does practice here help you at work?"],
  ["Which book should everyone type once?", ["The library has hundreds of public-domain books. If you could hand one to every typist here, which would it be?", "Say why."], "/library/", "Which one, and why?"],
  ["Accuracy above 98%: how do you get there?", ["Getting from 95% to 98% is harder than getting from 90% to 95%.", "If you type at 98% or better, tell the rest of us how."], "/challenges/", "What changed when your accuracy went up?"],
  ["Do you race the pace cursor?", ["The pace cursor moves at a speed you set, or at your average, or your best.", "Tell me whether racing it makes you faster, or just anxious."], "/settings/while-you-type/", "Which pace do you race?"],
  ["Which stretch helps your hands?", ["Take a break, from the break reminder, shows five stretches. Some of you will know others.", "Share the one that helps you most."], "/settings/while-you-type/", "What do you do between runs?"],
  ["What made you want to type faster?", ["A job, a game, school, writing, or just curiosity.", "Tell me what started it for you."], "/practice/", "What keeps you at it?"],
  ["Ask anything about the site", ["If you have a question about how something works, ask it here. I will answer what I can, and the guide answers most of the rest.", "No question is too small."], "/guide/", "What do you want to know?"],
];

function threadPost(day, n, firstOfMonth) {
  const month = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  if (firstOfMonth) {
    return { theme: "thread", title: MONTHLY.title(month), body: body(MONTHLY.paras, MONTHLY.link, MONTHLY.q), link: MONTHLY.link };
  }
  const t = THREADS[n];
  if (!t) throw new Error(`No thread ${n}`);
  const [title, paras, link, q] = t;
  return { theme: "thread", title, body: body(paras, link, q), link };
}

/* ------------------------------------------------------------ Sunday: polls and the hour */

const HOUR = {
  title: "The weekly hour is today. Will you type it?",
  paras: [
    "Every Sunday from 16:00 to 17:00 UTC, everyone types the same 60 seconds of text, and the results appear when the hour closes. The page shows it in your own time.",
    "Anyone can type the hour's text. With an account, you have one ranked run each hour, and the board shows the top ten once 10 or more have typed it.",
  ],
  link: "/weekly-hour/",
  q: "What speed are you aiming for today?",
};

/* [title, intro, options, link]. A poll's options go in the body as a
   list, so they can be pasted as a poll or answered in replies. */
const POLLS = [
  ["How many fingers do you type with?", "No wrong answers. Count the fingers that actually press keys.", ["All ten", "Six to nine", "Five or fewer", "I have never counted"], "/lessons/"],
  ["Which keyboard layout do you type on?", "The site trains every layout it has, from QWERTY to Canary.", ["QWERTY", "Dvorak", "Colemak or Colemak-DH", "Something else"], "/settings/keyboard/"],
  ["What do you practice most?", "Everything counts toward your stats, measured speed, and streak, but we all have a favorite.", ["Timed tests", "Quotes", "Lessons and drills", "Books and your texts"], "/practice/"],
  ["What is the best length for a typing test?", "The mode bar offers 15, 30, 60 and 120 seconds, or a length of your own.", ["15 seconds", "30 seconds", "60 seconds", "120 seconds or more"], "/practice/?mode=time"],
  ["Do you fix mistakes as you go?", "Some fix every wrong key, some type on and accept the cost.", ["I always fix them", "Only when I notice", "I type on", "It depends on the test"], "/guide/all/#mistakes"],
  ["Which of the newest games do you play most?", `The games page has ${games.length} games. Here are the four newest.`, games.slice(-4).map((g) => g.title), "/games/"],
  ["Light theme or dark?", "Alt and T switches between them, and Settings has many of each.", ["Light", "Dark", "Whatever my system says", "I switch with the time of day"], "/settings/look/"],
  ["Do you type with sound on?", "The site has key sounds, error sounds and background sound, each with its own volume.", ["Key sounds on", "Background sound only", "Both", "Silence"], "/settings/sound/"],
  ["When do you practice?", "Habits, in Stats, shows when you are fastest. This is about when you actually type.", ["Morning", "Afternoon", "Evening", "Late at night"], "/stats/#habits"],
  ["How long do you practice on a normal day?", "Even a few minutes a day adds up.", ["Under 5 minutes", "5 to 15 minutes", "15 to 30 minutes", "More than 30 minutes"], "/settings/after-a-run/"],
  ["Which of the More modes is your favorite?", "Each has a best of its own.", ["Proverbs", "Riddles", "Numbers and dates", "Morse code", "Fill in the blank"], "/modes/"],
  ["Do you look at the keys?", "Honest answers make the best polls.", ["Never", "Now and then", "Often", "For numbers and symbols only"], "/lessons/"],
  ["What speed are you aiming for?", "Your target, not your speed today.", ["60 wpm", "80 wpm", "100 wpm", "120 wpm or more"], "/challenges/"],
  ["What do you type most at work?", "Practice that matches your work pays off soonest.", ["Email and messages", "Code", "Documents and reports", "I do not type for work"], "/texts/"],
  ["Which kind of book would you rather type?", "The library sorts its books by genre.", ["Mystery", "Adventure", "Science fiction", "Philosophy"], "/library/"],
  ["Which modifier sounds most fun?", "None of these sets a personal best, so there is nothing to lose.", ["Backward", "Mirrored", "Upside down", "Made-up words"], "/settings/typing-test/#modifiers"],
  ["What accuracy do you aim for?", "Accuracy is the share of keys you typed right the first time.", ["95%", "97%", "99%", "100%, every time"], "/challenges/"],
  ["What do you type on?", "No brands, just the shape of the thing.", ["A laptop keyboard", "A full-size keyboard", "A compact keyboard", "A split keyboard"], "/guide/all/#posture-and-the-keyboard"],
  ["Do you use the on-screen keyboard?", "It marks the next key under the text, and it starts off.", ["Always", "When learning a layout", "Never", "I did not know it was there"], "/settings/keyboard/"],
  ["Phone or computer?", "The site works on both, and phones have their own layout of the test.", ["Computer only", "Mostly computer", "Mostly phone", "Both equally"], "/practice/"],
  ["Which love story would you rather type?", "For Valentine's Day, four from the library.", ["Pride and Prejudice", "Jane Eyre", "Wuthering Heights", "Romeo and Juliet"], "/library/"],
  ["Which language besides English do you type?", "The site has word lists in many languages.", ["Spanish", "French", "German", "Another one", "Only English"], "/wordlists/"],
  ["What should a finished word do?", "Finished words, in Settings, decides.", ["Stay", "Fade", "Hide", "Something showier"], "/settings/while-you-type/#text-and-cursor"],
  ["Short texts or long ones?", "A quote is over in seconds; a book can take months.", ["Short quotes", "Long quotes and passages", "Whole chapters", "Whatever comes"], "/quotes/"],
  ["Do you warm up before a test?", "Some people need a few runs, some are fastest on the first.", ["Always", "Sometimes", "Never", "My first run is my best"], "/practice/?mode=zen"],
  ["How did you learn to type?", "Every typist got here some way.", ["At school", "On my own", "With lessons online", "Still learning"], "/lessons/"],
  ["Which report in Stats do you open first?", "Stats has many reports. Which one do you check?", ["Progress over time", "The keyboard heatmap", "Errors", "Personal bests"], "/stats/"],
  ["Tape or lines?", "Tape shows the test as one line that scrolls, like a ticker.", ["Lines", "Tape", "Depends on the text", "I have not tried tape"], "/practice/"],
  ["Do you practice typing code?", "The site has code word lists and code challenges.", ["Every week", "Now and then", "Never", "I write code but never practice it"], "/challenges/"],
  ["Break reminders: on or off?", "Settings can remind you every 10 or 25 minutes of typing.", ["Every 10 minutes", "Every 25 minutes", "Off", "I take breaks without one"], "/settings/while-you-type/"],
  ["What brings you back to practice?", "We all need a reason to come back tomorrow.", ["A daily goal", "Challenges", "The games", "A book I am typing"], "/challenges/"],
  ["Plays or poems?", "Both are in the library, and they type very differently.", ["Plays", "Poems", "Both", "Neither, give me prose"], "/plays/"],
  ["Which of today's picks do you try first?", "The home page has a book, a passage, a fact and a speech each day.", ["The book", "The passage", "The fact", "The speech"], "/"],
  ["How hard are the Monday challenges?", "I want them to be a stretch, not a wall.", ["Too easy", "About right", "Too hard", "I have not tried one"], "/challenges/"],
  ["What should next month's Monday challenges focus on?", "I will read the results and choose with them.", ["Speed", "Accuracy", "Endurance", "Code and symbols"], "/challenges/"],
  ["Which ghost story would you type tonight?", "For Halloween, four from the library.", ["Dracula", "Frankenstein", "The Turn of the Screw", "The Legend of Sleepy Hollow"], "/library/"],
  ["Which speed unit do you use?", "Settings can show your speed in words or characters, per minute or per second.", ["wpm", "cpm", "wps or cps", "I did not know I could change it"], "/settings/while-you-type/"],
  ["How do you feel after a bad run?", "It happens to everyone.", ["Restart at once", "Take a break", "Keep going and forget it", "Close the tab"], "/practice/"],
  ["Which do you want more of in the library?", "I add texts as I find good public-domain editions.", ["Novels", "Short stories", "Poems", "Speeches and essays"], "/library/"],
  ["Do you type the daily text?", "The daily text on the Today page is the same 50 words for everyone.", ["Every day", "Some days", "Never", "I did not know about it"], "/today/"],
];

const SPECIAL_POLLS = { "2027-02-14": 20, "2027-10-31": 35 };

function pollPost(day, n) {
  const p = POLLS[n];
  if (!p) throw new Error(`No poll ${n}`);
  const [title, intro, options, link] = p;
  return {
    theme: "poll",
    title: `Poll: ${title}`,
    body: body([intro, options.map((o) => `- ${o}`).join("\n")], link, "Vote, then tell me why in the replies. What made you choose it?"),
    link,
  };
}

/* ------------------------------------------------------------ the year */

/* Holidays color a few days, plainly: a first line, nothing more. */
const GREETING = {
  "2026-12-25": "Happy holidays, everyone.",
  "2027-01-01": "Happy New Year.",
  "2027-07-04": "Happy Fourth of July to everyone in the US.",
  "2027-11-25": "Happy Thanksgiving to everyone in the US.",
};

function build() {
  const out = [];
  const n = { challenge: 0, tip: 0, text: 0, know: 0, new: 0, thread: 0, poll: 0 };
  const pollsUsed = new Set(Object.values(SPECIAL_POLLS));
  const nextPoll = () => { while (pollsUsed.has(n.poll)) n.poll++; return n.poll++; };
  for (let i = 0; i < DAYS; i++) {
    const day = dayAt(i);
    const dom = Number(day.slice(8));
    let d;
    switch (weekday(day)) {
      case 1: d = challengePost(n.challenge++); break;
      case 2: d = tipPost(n.tip++); break;
      case 3: d = textPost(day, TEXT_DAYS[day] ? -1 : n.text++, i); break;
      case 4: d = knowPost(n.know++); break;
      case 5: d = newPost(n.new++); break;
      case 6: d = threadPost(day, dom <= 7 ? -1 : n.thread++, dom <= 7); break;
      default:
        if (dom <= 7) d = { theme: "hour", title: HOUR.title, body: body(HOUR.paras, HOUR.link, HOUR.q), link: HOUR.link, accounts: true };
        else d = pollPost(day, day in SPECIAL_POLLS ? SPECIAL_POLLS[day] : nextPoll());
    }
    if (GREETING[day]) d.body = `${GREETING[day]}\n\n${d.body}`;
    const { _slug, _release, ...clean } = d;
    out.push({ day, ...clean });
  }
  return out;
}

/* ------------------------------------------------------------ checks */

const EMOJI = /\p{Extended_Pictographic}/u;
function problems(drafts) {
  const bad = [];
  if (drafts.length !== DAYS) bad.push(`${drafts.length} drafts, not ${DAYS}`);
  const titles = new Map();
  drafts.forEach((d, i) => {
    const at = d.day || `#${i}`;
    if (d.day !== dayAt(i)) bad.push(`${at}: not the day after the one before`);
    if (!d.theme) bad.push(`${at}: no theme`);
    for (const k of ["title", "body"]) {
      const s = d[k] || "";
      if (!s.trim()) bad.push(`${at}: no ${k}`);
      if (EMOJI.test(s)) bad.push(`${at}: an emoji in the ${k}`);
      if (/[—–]/.test(s)) bad.push(`${at}: a dash in the ${k}`);
      if (/!/.test(s)) bad.push(`${at}: an exclamation mark in the ${k}`);
      if (/\b(session|caret|insights|dashboard|custom text)\b/i.test(s)) bad.push(`${at}: a word the site does not use in the ${k}`);
      if (/  /.test(s.replace(/\n/g, ""))) bad.push(`${at}: two spaces in the ${k}`);
    }
    if (d.title.length > 300) bad.push(`${at}: the title is over 300 characters`);
    if (!/\?$/.test(d.body.trim())) bad.push(`${at}: the body does not end with a question`);
    if (!/^\/[^\s]*$/.test(d.link || "")) bad.push(`${at}: the link is not a path on the site`);
    if (!d.body.includes(`${SITE}${d.link}`)) bad.push(`${at}: the body does not carry the link`);
    if (d.theme !== "thread" && d.theme !== "hour") {
      if (titles.has(d.title)) bad.push(`${at}: the same title as ${titles.get(d.title)}`);
      titles.set(d.title, at);
    }
  });
  return bad;
}

const drafts = build();
const bad = problems(drafts);
if (bad.length) {
  console.error(bad.join("\n"));
  process.exit(1);
}
const text = JSON.stringify(drafts, null, 1) + "\n";
/* --check: say whether the file is what the data makes now, and write
   nothing (scripts/check-desk.mjs runs it). */
if (process.argv.includes("--check")) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (now !== text) {
    console.error(`${path.relative(ROOT, OUT)} is stale. Run npm run build-planner.`);
    process.exit(1);
  }
  console.log(`${path.relative(ROOT, OUT)} is up to date.`);
  process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, text);
const tally = {};
for (const d of drafts) tally[d.theme] = (tally[d.theme] || 0) + 1;
console.log(`${drafts.length} drafts, ${drafts[0].day} to ${drafts[drafts.length - 1].day}: ${Object.entries(tally).map(([k, v]) => `${v} ${k}`).join(", ")}. Written to ${path.relative(ROOT, OUT)}.`);
