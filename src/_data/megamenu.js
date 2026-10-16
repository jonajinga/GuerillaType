/* Megamenu definition. Each section has THREE groups (rendered as a
   3-column grid on wide viewports). Hamburger panel + footer iterate
   the same data so links stay in sync across components.

   Counts (lessons, achievements, challenges, drills) are computed at
   build time from the source data so descriptions stay in sync as
   content grows. */

import lessons from "./lessons.js";
import drills from "./drills.js";
import challenges from "./challenges.js";
import { ACHIEVEMENTS } from "../assets/js/engine/achievements.js";
import site from "./site.js";

const N_LESSONS = lessons.length;
const N_DRILLS = drills.length;
const N_CHALLENGES = challenges.length;
/* Distinct ids, not catalog entries: some achievements are listed twice
   under two names, and a person can earn each only once. */
const N_ACHIEVEMENTS = new Set(ACHIEVEMENTS.map((a) => a.id)).size;
const N_ACH_GROUPS = new Set(ACHIEVEMENTS.map((a) => a.group)).size;
/* Lesson links name what the lesson teaches and carry its number in the
   course (lesson.n, from engine/course.js), the number the lessons page
   prints on its card. The ids are the lessons that open each part. */
const lessonLink = (id, name, desc) => {
  const l = lessons.find((x) => x.id === id);
  if (!l) throw new Error(`megamenu: there is no lesson ${id}`);
  return { label: `Lesson ${l.n}: ${name}`, url: `/practice/?lesson=${id}`, desc };
};

/* The leaderboards exist only in builds with accounts (src/
   leaderboards.11tydata.js), so their links are only in those menus.
   The hamburger panel and the footer iterate this same data, which is
   why one test here is enough for all three. The menu gate
   (scripts/check-menu-subtext.mjs) imports this file, so it must be run
   with the same GT_ACCOUNTS as the build it checks. */
const LEADERBOARD_ITEMS = site.accounts.enabled ? [
  { label: "Leaderboards", url: "/leaderboards/", desc: "Ranked runs, replayed and measured by the server. Submit only if you want to." },
  { label: "Daily ranked run", url: "/practice/?ranked=daily", desc: "The same 50 words for everyone today. Needs an account." },
] : [];

const megamenu = [
  {
    label: "Practice",
    url: "/practice/",
    groups: [
      {
        title: "Quick start",
        items: [
          { label: "15-second tape", url: "/practice/?mode=tape&duration=15", desc: "Single horizontal line that scrolls left as you type. 15 seconds." },
          { label: "30-second tape", url: "/practice/?mode=tape&duration=30", desc: "Tape mode, 30 seconds. The classic ticker length." },
          { label: "60-second tape", url: "/practice/?mode=tape&duration=60", desc: "Tape mode, full minute. Longer reading rhythm." },
          { label: "Untimed tape", url: "/practice/?mode=tape-zen", desc: "The ticker with no clock: type until you stop." },
          { label: "Today's quote", url: "/practice/?mode=quote&quote=daily", desc: "One curated quote per day, shared by all visitors." },
          { label: "15-second test", url: "/practice/?mode=time&duration=15", desc: "Fastest warm-up. Stacked-line layout." },
          { label: "30-second test", url: "/practice/?mode=time&duration=30", desc: "The usual warm-up: type as much as you can in 30 seconds." },
          { label: "60-second test", url: "/practice/?mode=time&duration=60", desc: "A common benchmark length." },
          { label: "Zen", url: "/practice/?mode=zen", desc: "Untimed. Stop when you stop." },
        ],
      },
      {
        title: "Choose a mode",
        items: [
          { label: "Timed test", url: "/practice/?mode=time&duration=30", desc: "Type freely, ends when the clock runs out." },
          { label: "Tape", url: "/practice/?mode=tape&duration=30", desc: "Words scroll past like a ticker, under a cursor that stays still." },
          { label: "Untimed tape", url: "/practice/?mode=tape-zen", desc: "The ticker with no clock: type until you stop." },
          { label: "10 words", url: "/practice/?mode=words&words=10", desc: "A short test, about a sentence long." },
          { label: "25 words", url: "/practice/?mode=words&words=25", desc: "Default words mode." },
          { label: "50 words", url: "/practice/?mode=words&words=50", desc: "Mid-length fixed count." },
          { label: "100 words", url: "/practice/?mode=words&words=100", desc: "Long-form fixed count." },
          { label: "Quote", url: "/practice/?mode=quote", desc: "Curated literary quotes, four length buckets." },
          { label: "Your texts", url: "/custom/", desc: "Drop a file, paste a chapter, type through it." },
        ],
      },
      {
        title: "Personalized",
        items: [
          { label: "Adaptive practice", url: "/practice/?mode=adaptive", desc: "Words biased toward your weakest keys and bigrams." },
          { label: "My missed words", url: "/practice/?mode=words&words=25&lang=missed", desc: "Practice the words you actually mistype most." },
          { label: "A challenge", url: "/challenges/", desc: "A goal to meet for speed, accuracy or stamina." },
          { label: "From a book", url: "/library/", desc: "Type your way through a public-domain classic." },
          { label: "An idiom", url: "/idioms/", desc: "A common English idiom, with what it means." },
          { label: "A poem", url: "/poetry/", desc: "Frost, Dickinson, Whitman, Shakespeare, Blake." },
          { label: "A parable", url: "/parables/", desc: "Aesop's Fables and short moral stories." },
          { label: "Games", url: "/games/", desc: "Catch the Word + more typing mini-games." },
        ],
      },
    ],
    featured: { kind: "today-quote", title: "Today's quote", cta: { label: "Type today's quote", url: "/practice/?mode=quote&quote=daily" } },
  },
  {
    label: "Learn",
    url: "/lessons/",
    groups: [
      {
        title: "Lessons",
        items: [
          { label: "All lessons", url: "/lessons/", desc: `${N_LESSONS} lessons in teaching order, from the home row on.` },
          lessonLink(1, "home row", "Start here: f and j, where your index fingers rest."),
          lessonLink(81, "one key at a time", "Short drills on a single key, starting with f."),
          lessonLink(301, "letters a to z", "Each letter on its own, with words and a sentence."),
          lessonLink(327, "numbers", "Each digit on its own, then in phrases."),
          lessonLink(199, "common words", "The words English uses most."),
          lessonLink(11, "punctuation", "Commas and periods first, then the other marks."),
          { label: "Your texts", url: "/custom/", desc: "Practice on text you actually want to read." },
        ],
      },
      {
        title: "Row and finger drills",
        items: [
          { label: "All drills", url: "/drills/", desc: `${N_DRILLS} finger-row, key-cluster, and code drills.` },
          { label: "Home row", url: "/practice/?drill=home-row", desc: "a s d f j k l ; where your fingers rest." },
          { label: "Top row", url: "/practice/?drill=top-row", desc: "q w e r t y u i o p: reaching up from the home row." },
          { label: "Bottom row", url: "/practice/?drill=bottom-row", desc: "z x c v b n m: the hardest row to reach." },
          { label: "Left hand", url: "/practice/?drill=left-hand", desc: "Everything to the left of the index split." },
          { label: "Right hand", url: "/practice/?drill=right-hand", desc: "Everything to the right of the index split." },
          { label: "Vowels", url: "/practice/?drill=vowels", desc: "a e i o u: in nearly every word you type." },
          { label: "Punctuation", url: "/practice/?drill=punctuation", desc: "Periods, commas, quote marks, hyphens and question marks." },
        ],
      },
      {
        title: "Specialty drills",
        items: [
          { label: "Numbers", url: "/practice/?drill=numbers", desc: "Top-row digits, plain and mixed." },
          { label: "Numpad rows", url: "/practice/?drill=numpad-rows", desc: "7 8 9, 4 5 6 and 1 2 3 on the number pad." },
          { label: "Numpad decimals", url: "/practice/?drill=numpad-decimals", desc: "Currency and measurement style." },
          { label: "Numpad phone", url: "/practice/?drill=numpad-phone", desc: "Phone-number digit + dash patterns." },
          { label: "Numpad math", url: "/practice/?drill=numpad-math", desc: "Digits mixed with + - * / operators." },
          { label: "Code: JS keywords", url: "/practice/?drill=code-js-keywords", desc: "function, const, return and the other core words." },
          { label: "Code: Python", url: "/practice/?drill=code-py-decorators", desc: "def, lambda, decorators, dunders." },
          { label: "Code: HTML tags", url: "/practice/?drill=code-html-tags", desc: "Common element tags and attributes." },
          { label: "Code: Tailwind", url: "/practice/?drill=code-tailwind", desc: "Common utility-class strings." },
        ],
      },
    ],
    featured: { kind: "next-lesson", title: "Continue learning", cta: { label: "Open lessons", url: "/lessons/" } },
  },
  {
    label: "Library",
    url: "/library/",
    groups: [
      {
        title: "Long-form text",
        items: [
          { label: "Books", url: "/library/", desc: "Public-domain books from Project Gutenberg." },
          { label: "Quotes", url: "/quotes/", desc: "Browse every quote, build a collection." },
          { label: "Idioms", url: "/idioms/", desc: "Common English idioms with their meanings." },
          { label: "Poetry", url: "/poetry/", desc: "Frost, Dickinson, Whitman, Shakespeare, Blake." },
          { label: "Fables and parables", url: "/parables/", desc: "Aesop and short moral stories, public domain." },
          { label: "Today's quote", url: "/practice/?mode=quote&quote=daily", desc: "Today's curated line." },
          { label: "Your texts", url: "/custom/", desc: "Drop a file, paste a chapter, type through it." },
        ],
      },
      {
        title: "English word lists",
        items: [
          { label: "All word lists", url: "/wordlists/", desc: "Browse every available list and its size." },
          { label: "English 1k", url: "/wordlists/en-1k/", desc: "Most common 1,000 English words." },
          { label: "English 5k", url: "/wordlists/en-5k/", desc: "Wider vocabulary spread." },
          { label: "English 10k", url: "/wordlists/en-10k/", desc: "Long-tail vocabulary." },
          { label: "Other languages", url: "/wordlists/#group-other-languages", desc: "Twenty languages, Spanish to Ukrainian." },
          { label: "Hard words", url: "/wordlists/en-advanced/", desc: "SAT/GRE-level words. Multi-syllable challenge." },
          { label: "My missed words", url: "/wordlists/missed/", desc: "Words you've struggled with this week." },
          { label: "Scrabble words", url: "/wordlists/scrabble/", desc: "2-7 letter Scrabble-handy words." },
        ],
      },
      {
        title: "Specialty word lists",
        items: [
          { label: "Code: JavaScript", url: "/wordlists/code-js/", desc: "Keywords, common identifiers, syntax." },
          { label: "Code: Python", url: "/wordlists/code-py/", desc: "Pythonic patterns and keywords." },
          { label: "Code: TypeScript", url: "/wordlists/code-ts/", desc: "Interfaces, generics, utility types." },
          { label: "Code: Rust", url: "/wordlists/code-rust/", desc: "fn, mut, impl, trait, Vec<T>." },
          { label: "Code: SQL", url: "/wordlists/code-sql/", desc: "SELECT, JOIN, GROUP BY: mostly in capitals." },
          { label: "Code: Bash", url: "/wordlists/code-bash/", desc: "Shell commands, pipes, redirects." },
          { label: "Countries", url: "/wordlists/countries/", desc: "All 195 sovereign nations." },
          { label: "Capitals", url: "/wordlists/capitals/", desc: "Capital cities of the world." },
          { label: "Latin phrases", url: "/wordlists/latin-phrases/", desc: "ad hoc, bona fide, ipso facto." },
        ],
      },
    ],
    featured: { kind: "today-idiom", title: "Idiom of the day", cta: { label: "Type this idiom", url: "/idioms/" } },
  },
  {
    label: "Compete",
    url: "/challenges/",
    groups: [
      {
        title: "Speed challenges",
        items: [
          { label: "Sprint", url: "/practice/?mode=time&duration=60&challenge=sprint", desc: "60 seconds. Hit 60 wpm at 95% accuracy." },
          { label: "Marathon", url: "/practice/?mode=time&duration=300&challenge=marathon", desc: "5 minutes at 50 wpm. Endurance test." },
          { label: "100 Words", url: "/practice/?mode=words&words=100&challenge=word-100", desc: "100 common words at 70 wpm." },
          { label: "500 Words", url: "/practice/?mode=words&words=500&challenge=word-500", desc: "Long-form endurance. 60 wpm to clear." },
          { label: "Quote Chase", url: "/practice/?mode=quote&challenge=quote-chase", desc: "One quote at 55 wpm and 96% accuracy." },
          { label: "Zen Master", url: "/practice/?mode=zen&challenge=zen", desc: "Untimed marathon. Stop on your own terms." },
        ],
      },
      {
        title: "Accuracy and more",
        items: [
          { label: "Pangram run", url: "/practice/?mode=quote&challenge=pangram", desc: "A sentence with every letter. Don't slip." },
          { label: "Mountain climb", url: "/practice/?mode=words&words=80&challenge=mountain-climb", desc: "Words get harder as you climb." },
          { label: "Code mode", url: "/practice/?mode=words&words=40&challenge=code-mode", desc: "Function, const, return. Symbols included." },
          { label: "Punctuation gauntlet", url: "/practice/?mode=words&words=50&challenge=punctuation", desc: "Apostrophes, hyphens and periods at 50 wpm." },
          { label: "Numbers gauntlet", url: "/practice/?mode=words&words=50&challenge=numbers", desc: "Digits, decimals, mixed alphanumerics." },
          { label: "All challenges", url: "/challenges/", desc: `${N_CHALLENGES} challenges total. Bests tracked locally.` },
        ],
      },
      {
        title: "Track your progress",
        items: [
          ...LEADERBOARD_ITEMS,
          { label: "Personal bests", url: "/stats/#mode-bests", desc: "Your best speed in each kind of test, at each length." },
          { label: "Achievements", url: "/stats/#achievements-grid", desc: `${N_ACHIEVEMENTS} badges across ${N_ACH_GROUPS} categories.` },
          { label: "Speed over time", url: "/stats/#trend", desc: "Your speed over your last 30 runs." },
          { label: "Streak", url: "/stats/", desc: "Daily-typing streak. Don't break the chain." },
          { label: "Daily activity", url: "/stats/#contribution", desc: "GitHub-style contribution grid for your typing." },
          { label: "Lesson trends", url: "/stats/#lesson-trends-svg", desc: "Your speed on each lesson, attempt by attempt." },
          { label: "Letter pairs", url: "/stats/#bigram-chord-svg", desc: "Which letter runs into which, and the trigrams they chain into." },
        ],
      },
    ],
    featured: { kind: "challenge-best", title: "Beat your best", cta: { label: "All challenges", url: "/challenges/" } },
  },
  {
    label: "Games",
    url: "/games/",
    groups: [
      {
        title: "Falling and flying words",
        items: [
          { label: "All games", url: "/games/", desc: "Every typing game in one place." },
          { label: "Catch the Word", url: "/practice/game/", desc: "Words fall, you type them. Three misses ends the round." },
          { label: "Endless", url: "/practice/game/?mode=endless", desc: "Spawns forever, faster each catch. No miss cap." },
          { label: "Word Shooter", url: "/practice/game/?mode=shooter", desc: "Words drift sideways. Type to shoot them down." },
          { label: "Asteroids", url: "/practice/game/?mode=asteroids", desc: "Words approach from all directions. Type before impact." },
          { label: "Bomb Defuse", url: "/practice/game/?mode=bomb", desc: "Single bomb, shrinking timer. Defuse to spawn a faster one." },
          { label: "Tower Defense", url: "/practice/game/?mode=tower", desc: "Three lanes, base HP. Stop words before they reach you." },
          { label: "Combo Sprint", url: "/practice/game/?mode=combo-sprint", desc: "Fast horizontal words. No miss cap. Chain for huge multipliers." },
          { label: "Stroop Type", url: "/practice/game/?mode=stroop", desc: "Words painted in mismatched colors. Type the literal word." },
        ],
      },
      {
        title: "Races and battles",
        items: [
          { label: "Typing Race", url: "/practice/race/", desc: "Race a ghost to the finish, at a speed from 40 to 100 wpm." },
          { label: "Boss Battle", url: "/practice/boss/", desc: "HP bar, damage per word, level up after each defeat." },
          { label: "Hangman Speedrun", url: "/practice/hangman/", desc: "15-second puzzles. Type letters to solve before the noose closes." },
        ],
      },
      {
        title: "Puzzles and memory",
        items: [
          { label: "Word Snake", url: "/practice/snake/", desc: "Steer the snake by typing 'up' / 'down' / 'left' / 'right'." },
          { label: "Punctuation Storm", url: "/practice/storm/", desc: "Punctuation-heavy fragments rain down, faster every second." },
          { label: "Story Mode", url: "/practice/story/", desc: "Public-domain passages, a word at a time, with your speed as you go." },
          { label: "Word Tetris", url: "/practice/tetris/", desc: "Letters drop in columns. Type words to clear them." },
          { label: "Memory Type", url: "/practice/memory/", desc: "Watch a sequence flash, reproduce by typing. Adds a word each round." },
          { label: "Bigram Drill", url: "/practice/bigrams/", desc: "60-second burst on short letter combos. Pure speed warm-up." },
          { label: "Your best scores", url: "/stats/#mode-bests", desc: "Best score per game." },
        ],
      },
    ],
    featured: { kind: "game-pitch", title: "Play Typing Race", cta: { label: "Open the game", url: "/practice/race/" } },
  },
  {
    label: "Stats",
    url: "/stats/",
    groups: [
      {
        title: "Your data",
        items: [
          { label: "Your stats", url: "/stats/", desc: "Heatmap, trend, contribution grid, lifetime totals." },
          { label: "Achievements", url: "/stats/#achievements-grid", desc: `${N_ACHIEVEMENTS} badges across ${N_ACH_GROUPS} categories.` },
          { label: "Keyboard heatmap", url: "/stats/#heatmap", desc: "Speed + accuracy painted onto your layout." },
          { label: "Speed over time", url: "/stats/#trend", desc: "Your speed over your last 30 runs." },
          { label: "Daily activity", url: "/stats/#contribution", desc: "GitHub-style contribution grid for your typing." },
          { label: "Personal bests", url: "/stats/#mode-bests", desc: "Personal bests broken out by mode and duration." },
        ],
      },
      {
        title: "Detail reports",
        items: [
          { label: "Errors by finger", url: "/stats/#perfinger-svg", desc: "Error rate vs avg key time, all 10 fingers." },
          { label: "Every character", url: "/stats/#char-table-host", desc: "Sortable per-character breakdown." },
          { label: "Lesson trends", url: "/stats/#lesson-trends-svg", desc: "Your speed on each lesson, attempt by attempt." },
          { label: "Letter pairs", url: "/stats/#bigram-chord-svg", desc: "Letter-to-letter transitions as ribbons; click one for its trigrams." },
          { label: "Missed words", url: "/stats/#missed-words-section", desc: "Top 20 words you struggle with most." },
          { label: "Slowest keys", url: "/stats/#perkey-svg", desc: "The keys that take you longest, on average." },
          { label: "Recent runs", url: "/stats/#sessions-list", desc: "Your last 30 runs, with their speed and accuracy." },
        ],
      },
      {
        title: "Settings and help",
        items: [
          { label: "Settings", url: "/settings/", desc: "Profiles, theme, layout, JSON export." },
          { label: "Guide", url: "/guide/", desc: "Everything you need to know to use the site." },
          { label: "FAQ", url: "/faq/", desc: "Common questions and answers." },
          { label: "About", url: "/about/", desc: "Why this site exists. Made by one person." },
          { label: "Features", url: "/features/", desc: "Full list of what the site can do." },
          { label: "Your texts", url: "/custom/", desc: "Manage your saved practice texts." },
          { label: "Search", url: "/search/", desc: "Find any page, lesson, book or quote by name." },
          { label: "Site map", url: "/sitemap/", desc: "Every page on the site, in one list." },
        ],
      },
    ],
    featured: { kind: "stats", title: "Your stats", cta: { label: "Open your stats", url: "/stats/" } },
  },
  {
    label: "Contribute",
    url: "/contribute/",
    groups: [
      {
        title: "Suggest content",
        items: [
          { label: "Suggest a quote", url: "/contribute/quote/", desc: "Public-domain line worth typing again and again." },
          { label: "Suggest a book", url: "/contribute/book/", desc: "Project Gutenberg classic for the full-text library." },
          { label: "Suggest a parable", url: "/contribute/parable/", desc: "Aesop, Zen and folk tales: short stories with a moral." },
          { label: "Suggest an idiom", url: "/contribute/idiom/", desc: "Phrase, meaning, origin, region." },
          { label: "Suggest a poem", url: "/contribute/poem/", desc: "Poems published before 1929: sonnets, lyrics and stories in verse." },
          { label: "Suggest a drill", url: "/contribute/drill/", desc: "Key cluster, bigram, finger isolation, symbol pack." },
          { label: "Suggest a game", url: "/contribute/game/", desc: "Pitch a typing mini-game with mechanics + scoring." },
          { label: "All forms", url: "/contribute/", desc: "Hub for every contribution type." },
        ],
      },
      {
        title: "Reviews and thanks",
        items: [
          { label: "Leave a review", url: "/contribute/testimonial/", desc: "Tell other typists why this is worth their time." },
          { label: "Send a note of thanks", url: "/contribute/thanks-note/", desc: "Quick message of appreciation for the wall." },
          { label: "Read the reviews", url: "/reviews/", desc: "Read what other typists are saying." },
          { label: "Thanks wall", url: "/thanks-wall/", desc: "A small wall of kindness from the community." },
          { label: "Send feedback", url: "/contribute/", desc: "Something broken, a typo, an idea or a complaint: it comes straight to me." },
        ],
      },
      {
        title: "About the site",
        items: [
          { label: "Why contribute", url: "/why-contribute/", desc: "Why a free typing tutor that needs no account is worth adding to." },
          { label: "Support the site", url: "/support/", desc: "Tip once to keep it free. Nothing is unlocked by paying." },
          { label: "Supporters wall", url: "/supporters/", desc: "People who tipped and asked to be thanked by name." },
          { label: "Blog", url: "/blog/", desc: "Articles on technique, practice and the site." },
          { label: "Inbox", url: "/inbox/", desc: "Announcements: new features and changes." },
          { label: "Contact", url: "/contact/", desc: "Write to the person who makes the site." },
          { label: "Privacy", url: "/privacy/", desc: "What the site stores, and where." },
          { label: "Terms", url: "/terms/", desc: "The terms of use." },
          { label: "License", url: "/license/", desc: "Who owns what, and the texts in the public domain." },
        ],
      },
    ],
    featured: { kind: "contribute", title: "Help shape the project", cta: { label: "All ways to help", url: "/contribute/" } },
  },
];

export default megamenu;
