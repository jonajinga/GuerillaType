/* The course: every lesson, in the order it is taught, and the one rule
   for passing a lesson.

   A lesson's id cannot be its place in the course. Ids are permanent
   keys in saved bests, synced results, achievements, share links
   (ls:<id>) and preview images, and the lessons were written in an
   order that is not the order they are taught in. So the course is the
   stages below, taken in turn, each holding the ids in its ranges in
   ascending order. A lesson's NUMBER is its place in that order: the
   lessons page prints it on the card, and "Next lesson", auto-advance,
   the menus, the practice page and the "Lesson n passed" strip all use
   the same number and the same order (plans/lessons.md, phase 1).

   No imports, so the build (src/_data/lessons.js, lessonStages.js,
   navigation.js) and the browser read the same file. */

export const STAGES = [
  { label: "Stage 1: Home row",                 chip: "home",      ranges: [[1, 7]] },
  { label: "Stage 2: Top and bottom rows",        chip: "rows",      ranges: [[8, 9]] },
  { label: "Stage 3: Single-key drills",        chip: "key",       desc: "Micro-drills, one key at a time, both hands.", ranges: [[81, 91]] },
  { label: "Stage 4: Letter introduction A to Z",  chip: "alphabet",  desc: "Each of the 26 letters introduced one at a time with a focused drill, common words, and a sample sentence.", ranges: [[301, 326]] },
  { label: "Stage 5: Number key intro 0 to 9",     chip: "digit",     desc: "Each digit introduced individually, in isolation, then with phrases.", ranges: [[327, 336]] },
  { label: "Stage 6: Reach drills",             chip: "reach",     desc: "Finger-isolation reaches per column. Build the reach map before building speed.", ranges: [[181, 191]] },
  { label: "Stage 7: Confusable letters",       chip: "confusable",desc: "Drills that tell apart b/d, p/q, u/n, m/n, i/l, o/0 and 1/l/I.", ranges: [[192, 198]] },
  { label: "Stage 8: Bigrams and trigrams",       chip: "bigram",    desc: "The most common letter-pair patterns in English: th, he, in, er, an, nd, ed, on, st, tion, ing.", ranges: [[16, 19], [92, 114], [204, 212]] },
  { label: "Stage 9: Common words",             chip: "frequency", desc: "The top-100 most-frequent English words plus function-word sentences.", ranges: [[199, 203]] },
  { label: "Stage 10: Top-1000 word frequency", chip: "frequency", desc: "The top 250 English words broken into tiers, plus verbs, nouns, adjectives, and category vocabularies.", ranges: [[357, 376]] },
  { label: "Stage 11: Common phrases",          chip: "phrases",   desc: "Greetings, farewells, restaurant, travel, weather, directions, work, shopping, agreement, sympathy, email, meetings, negotiation, customer service.", ranges: [[337, 356]] },
  { label: "Stage 12: Speed builders",          chip: "speed",     desc: "Mixed-length sprints, pangrams, and review runs.", ranges: [[20, 24], [115, 120]] },
  { label: "Stage 13: Capitalization and shift",  chip: "caps",      desc: "Sentence starts, title case, acronyms, proper nouns, hyphenated words.", ranges: [[25, 32]] },
  { label: "Stage 14: Punctuation in context",  chip: "punct",     desc: "Commas, periods, quotes, semicolons, dashes, parens, apostrophes, hyphens.", ranges: [[10, 15], [213, 220]] },
  { label: "Stage 15: Punctuation edge cases",  chip: "punct",     desc: "Quote-within-quote, nested parens, em and en dashes, ellipsis, hyphenated compounds, dialogue tags, slash usage, editorial brackets.", ranges: [[477, 490]] },
  { label: "Stage 16: Numbers and symbols",       chip: "symbols",   desc: "Digit row, decimals, currency, brackets, math, units, dates, and the symbol gauntlet.", ranges: [[33, 44]] },
  { label: "Stage 17: Number patterns",         chip: "numbers",   desc: "Counting, primes, Fibonacci, powers of 2, π and e, phone numbers, ISBNs, dates.", ranges: [[221, 230]] },
  { label: "Stage 18: Programming",             chip: "code",      desc: "Real code across 30+ languages and tools: JS, TS, Python, Rust, Go, Java, C, C++, Ruby, Swift, Kotlin, PHP, Lua, Elixir, Haskell, Scala, Clojure, OCaml, F#, Dart, Julia, R, Erlang, Solidity, Bash, SQL, Vim, regex, GraphQL, Vue, Angular, Svelte, Express, Django, Rails, Phoenix, Terraform, Ansible, Helm, MongoDB, Redis.", ranges: [[45, 56], [121, 140], [231, 247], [377, 401]] },
  { label: "Stage 19: Long-form prose",         chip: "prose",     desc: "Literary excerpts, longer than a quote.", ranges: [[57, 72], [141, 155], [248, 259], [402, 421]] },
  { label: "Stage 20: Poetry",                  chip: "poetry",    desc: "Type famous poems line by line: Shakespeare, Frost, Dickinson, Whitman, Yeats, Kipling, Wordsworth, Tennyson, Hopkins, Sandburg, Williams, Pound.", ranges: [[156, 160], [286, 290], [437, 446]] },
  { label: "Stage 21: Famous speeches",         chip: "speech",    desc: "Public-domain oratory: Lincoln, FDR, JFK, Sojourner Truth, TR, Pericles, Frederick Douglass, Anthony, Stanton, Washington, Wilson, Elizabeth I, Reagan, Jefferson, and Thoreau.", ranges: [[161, 170], [260, 270], [447, 456]] },
  { label: "Stage 22: Historical documents",    chip: "document",  desc: "Declaration of Independence, U.S. Constitution Preamble, Bill of Rights, Magna Carta, Federalist Papers, Mayflower Compact, Emancipation Proclamation, Universal Declaration of Human Rights, U.N. Charter, Geneva Convention.", ranges: [[422, 436]] },
  { label: "Stage 23: Sentence rhythm",         chip: "rhythm",    desc: "Narrative, description, dialogue, lists, compound sentences.", ranges: [[271, 275]] },
  { label: "Stage 24: Foreign phrases",         chip: "foreign",   desc: "Common Spanish, French, German, Italian phrases plus the Greek alphabet.", ranges: [[281, 285]] },
  { label: "Stage 25: Endurance runs",          chip: "endurance", desc: "Longer single-passage runs to build sustained typing rhythm.", ranges: [[291, 295]] },
  { label: "Stage 26: Professional copy",       chip: "professional", desc: "Resume bullets, cover letters, meeting notes, status reports, Slack updates.", ranges: [[296, 300]] },
  { label: "Stage 27: Specialized formats",     chip: "specialized", desc: "Legal boilerplate, medical Latin, scientific notation, finance, AP style, screenplay, chess, URLs, citations, music notation, API docs, OpenAPI, HTTP, stack traces, error logs, GitHub Actions, kubectl, AWS CLI, JSON Schema, diff format.", ranges: [[73, 80], [171, 180], [276, 280], [457, 476]] },
  { label: "Stage 28: Final mastery",           chip: "mastery",   desc: "Comprehensive review at high difficulty: pangrams, mixed numbers and letters, code and prose hybrids, punctuation gauntlets, long-form endurance, technical writing, speech excerpts, speed runs.", ranges: [[491, 500]] },
];

/* The one pass rule, for every lesson, until lessons carry targets of
   their own (plans/lessons.md, phase 3). Recording a best, the results
   card, the "Lesson n passed" strip, the analytics event and every
   sentence that states the rule read these. Nothing is ever locked: a
   pass is a recommendation to move on, not a key to the next lesson. */
export const PASS_ACC = 90;
export const PASS_WPM = 18;
export const lessonPassed = (wpm, acc) => Number(acc) >= PASS_ACC && Number(wpm) >= PASS_WPM;

const inStage = (stage, id) => stage.ranges.some(([lo, hi]) => id >= lo && id <= hi);

/* The stages that teach where the keys are: the home row, the other
   rows, one key at a time, each letter and each digit, and the reaches.
   The hand guide (viz/hand-guide.js) shows itself in these lessons
   unless the person has chosen otherwise (Settings > Keyboard > Hand
   guide): a beginner learning a key gains most from seeing the finger
   move, and later lessons are about words and speed. */
export const HAND_GUIDE_CHIPS = ["home", "rows", "key", "alphabet", "digit", "reach"];
export const HAND_GUIDE_RANGES = STAGES.filter((s) => HAND_GUIDE_CHIPS.includes(s.chip)).flatMap((s) => s.ranges);
export const handGuideLesson = (id) => {
  const n = Number(id);
  return Number.isFinite(n) && HAND_GUIDE_RANGES.some(([lo, hi]) => n >= lo && n <= hi);
};

/* Ids in teaching order. `ids` is every lesson id there is. An id no
   stage claims goes at the end, in id order, so a gap in the stage map
   loses no lesson; the course gate fails while one exists. */
export function courseOrder(ids) {
  const sorted = [...new Set(ids.map(Number))].sort((a, b) => a - b);
  const taken = new Set();
  const out = [];
  for (const stage of STAGES) {
    for (const id of sorted) {
      if (!taken.has(id) && inStage(stage, id)) { taken.add(id); out.push(id); }
    }
  }
  for (const id of sorted) if (!taken.has(id)) out.push(id);
  return out;
}

/* The stage an id is taught in, or null. */
export function stageOf(id) {
  const n = Number(id);
  return STAGES.find((s) => inStage(s, n)) || null;
}

/* What follows `id` in `order` (from courseOrder), or null at the end
   of the course or for an id that is not a course lesson. */
export function nextInCourse(id, order) {
  const i = order.indexOf(Number(id));
  return i >= 0 && i + 1 < order.length ? order[i + 1] : null;
}

/* A lesson's number: its 1-based place in `order`, or null. */
export function courseNumber(id, order) {
  const i = order.indexOf(Number(id));
  return i >= 0 ? i + 1 : null;
}
