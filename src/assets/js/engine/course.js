/* The course: every lesson, in the order it is taught, and the rule
   for passing each one.

   A lesson's id cannot be its place in the course. Ids are permanent
   keys in saved bests, synced results, achievements, share links
   (ls:<id>) and preview images, and the lessons were written in an
   order that is not the order they are taught in. So the course is the
   stages below, taken in the order SEQUENCE gives, each holding the ids
   of its ranges in the order the ranges are listed, each range in
   ascending order. A lesson's NUMBER is its place in that order: the
   lessons page prints it on the card, and "Next lesson", auto-advance,
   the menus, the practice page and the "Lesson n passed" strip all use
   the same number and the same order (plans/lessons.md, phase 1).

   A stage's place in STAGES is permanent too: the course-stage-N
   achievements (engine/achievements.js) and a class's stage work
   (social/classes.js) name a stage by it. A new stage goes at the end
   of STAGES and takes its place in the course through SEQUENCE; a
   stage's number on the page ("Stage 19") is its place in SEQUENCE,
   worked out below, so no label carries a number of its own.

   A lesson that leaves the course keeps its id for good: it goes into
   RETIRED_LESSONS with its title, so a result saved under it still has
   a name, and the id is never given to another lesson (release 247:
   the code lessons, replaced by two stages of everyday symbols and
   reading).

   No imports, so the build (src/_data/lessons.js, lessonStages.js,
   navigation.js) and the browser read the same file. */

/* Each stage: its name, its chip, what it teaches, its lesson ranges,
   and its pass rule, [accuracy %, speed in wpm]. The rule (release 247,
   the owner's decision of November 30, 2026: stricter passing early,
   speed rising stage by stage) is explained in plans/lessons.md. */
const STAGE_LIST = [
  { name: "Home row",                       chip: "home",      pass: [95, 12], desc: "Your fingers find their keys on the home row, one key at a time and then all of them.", ranges: [[81, 83], [1, 1], [84, 86], [2, 2], [87, 91], [93, 94], [3, 3], [92, 92], [4, 7]] },
  { name: "Top and bottom rows",            chip: "rows",      pass: [95, 14], desc: "The rest of the letters, a hand at a time.", ranges: [[8, 9]] },
  { name: "Shift and basic marks",          chip: "key",       pass: [95, 14], desc: "Capital letters with Shift, then the comma, period, apostrophe, hyphen, and the other marks of a sentence.", ranges: [[15, 15], [11, 14]] },
  { name: "Letter introduction A to Z",     chip: "alphabet",  pass: [95, 16], desc: "Each letter in turn, in common words and a short sentence.", ranges: [[301, 326]] },
  { name: "Number keys 1 to 0",              chip: "digit",     pass: [95, 16], desc: "The number keys one at a time, from 1 to 0, then numbers in sentences.", ranges: [[327, 336], [10, 10]] },
  { name: "Reach drills",                   chip: "reach",     pass: [95, 18], desc: "Each finger's reach from the home row, up and down its own column.", ranges: [[181, 191]] },
  { name: "Confusable letters",             chip: "confusable", pass: [95, 18], desc: "Letters that look alike, such as b and d, typed side by side.", ranges: [[192, 198]] },
  { name: "Bigrams and trigrams",           chip: "bigram",    pass: [95, 20], desc: "The letter pairs and triples that English uses most, such as th, in, and ing.", ranges: [[16, 19], [95, 114], [204, 212]] },
  { name: "Common words",                   chip: "frequency", pass: [95, 22], desc: "The hundred words you type most often.", ranges: [[199, 203]] },
  { name: "Top-1000 word frequency",        chip: "frequency", pass: [95, 24], desc: "The most common English words, in groups by how often they appear.", ranges: [[357, 376]] },
  { name: "Common phrases",                 chip: "phrases",   pass: [95, 25], desc: "Everyday phrases for greetings, travel, work, and shopping.", ranges: [[337, 356]] },
  { name: "Speed builders",                 chip: "speed",     pass: [95, 28], desc: "Short sprints of short words, long words, and pangrams.", ranges: [[20, 24], [115, 120]] },
  { name: "Capitalization and shift",       chip: "caps",      pass: [95, 28], desc: "Capitals in sentences, titles, names, and abbreviations.", ranges: [[25, 32]] },
  { name: "Punctuation in context",         chip: "punct",     pass: [95, 28], desc: "Commas, quotation marks, dashes, and apostrophes in whole sentences.", ranges: [[213, 220]] },
  { name: "Punctuation edge cases",         chip: "punct",     pass: [95, 28], desc: "The harder cases: quotes inside quotes, dialogue, and brackets.", ranges: [[477, 490]] },
  { name: "Numbers and symbols",            chip: "symbols",   pass: [95, 28], desc: "Decimals, prices, percentages, and the symbol keys.", ranges: [[33, 39], [41, 44]] },
  { name: "Number patterns",                chip: "numbers",   pass: [95, 28], desc: "Long runs of numbers: counting, phone numbers, dates, and the digits of pi.", ranges: [[221, 230]] },
  { name: "Symbols in everyday writing",    chip: "symbols",   pass: [95, 28], desc: "Prices, sums, dates, scores, and the marks of notes and names, in plain sentences.", ranges: [[501, 540]] },
  { name: "Long-form prose",                chip: "prose",     pass: [95, 30], desc: "Longer passages from classic novels.", ranges: [[57, 72], [141, 155], [248, 259], [402, 421]] },
  { name: "Poetry",                         chip: "poetry",    pass: [95, 30], desc: "Famous poems, line by line.", ranges: [[156, 160], [286, 290], [437, 446]] },
  { name: "Famous speeches",                chip: "speech",    pass: [95, 32], desc: "Passages from famous public speeches.", ranges: [[161, 170], [260, 270], [447, 456]] },
  { name: "Historical documents",           chip: "document",  pass: [95, 32], desc: "Passages from founding documents and declarations.", ranges: [[422, 436]] },
  { name: "Sentence rhythm",                chip: "rhythm",    pass: [95, 34], desc: "Paragraphs that vary the length and shape of their sentences.", ranges: [[271, 275]] },
  { name: "Foreign phrases",                chip: "foreign",   pass: [95, 34], desc: "Common phrases in Spanish, French, German, and Italian, written without accents.", ranges: [[281, 285]] },
  { name: "Endurance runs",                 chip: "endurance", pass: [95, 35], desc: "Long passages that ask you to keep a steady pace.", ranges: [[291, 295]] },
  { name: "Professional copy",              chip: "professional", pass: [95, 35], desc: "The writing of work: resumes, letters, notes, and reports.", ranges: [[296, 300]] },
  { name: "Specialized formats",            chip: "specialized", pass: [95, 35], desc: "The forms of particular trades, such as contracts, recipes, and citations.", ranges: [[73, 79], [171, 171], [173, 180], [276, 280], [457, 458], [464, 464]] },
  { name: "Final mastery",                  chip: "mastery",   pass: [95, 40], desc: "A last review of everything, at the course's highest speed.", ranges: [[491, 492], [494, 500]] },
  /* Added in release 247, so its place in STAGES is the end; SEQUENCE
     teaches it after the symbols, before the long excerpts. */
  { name: "Reading passages",               chip: "prose",     pass: [95, 30], desc: "Short passages from the library's books, quotes, and parables, from plain to demanding.", ranges: [[541, 596]] },
];

/* The teaching order of the stages, as places in STAGES (0-based). */
export const SEQUENCE = [...Array.from({ length: 18 }, (_, i) => i), 28, ...Array.from({ length: 10 }, (_, i) => 18 + i)];

/* The stages, at their permanent places, each with its number in the
   course and its label ("Stage 3: Shift and basic marks"). */
export const STAGES = STAGE_LIST.map((s, i) => {
  const num = SEQUENCE.indexOf(i) + 1;
  return { ...s, index: i, num, label: `Stage ${num}: ${s.name}` };
});
/* The same stages in teaching order. */
export const COURSE_STAGES = SEQUENCE.map((i) => STAGES[i]);

/* Lessons that left the course, by id, with the title they had. An id
   here is never used again. Their saved passes and results stay where
   they are; a page that names a lesson by id finds its title here. */
export const RETIRED_LESSONS = {
  40: "Logic operators", 45: "JavaScript: declarations", 46: "JavaScript: arrow functions", 47: "JavaScript: control flow",
  48: "Python: list comprehensions", 49: "Python: def and decorators", 50: "Python: imports and main", 51: "HTML: structural tags",
  52: "CSS: selectors and properties", 53: "SQL queries", 54: "Bash one-liners", 55: "Regex patterns", 56: "Markdown and YAML",
  80: "URLs, email, and slugs",
  121: "TypeScript: types and interfaces", 122: "TypeScript: generics and utility types", 123: "Rust: ownership and borrowing",
  124: "Rust: structs and impl", 125: "Go: interfaces and goroutines", 126: "Java: classes and lambdas", 127: "C: pointers and arrays",
  128: "C++: templates and STL", 129: "Ruby: blocks and classes", 130: "Swift: optionals and closures", 131: "Kotlin: data classes and null safety",
  132: "PHP: arrays and functions", 133: "Lua: tables and iteration", 134: "Elixir: pattern matching", 135: "Haskell: types and functions",
  136: "Git commands", 137: "Docker and Kubernetes", 138: "JSON shapes", 139: "Tailwind class strings", 140: "React: components and hooks",
  172: "Code review comments",
  231: "Bash: scripting basics", 232: "Python: comprehensions advanced", 233: "Python: async/await", 234: "JavaScript: async/await",
  235: "JavaScript: array methods", 236: "SQL: joins and group by", 237: "SQL: window functions", 238: "Vim commands",
  239: "Regex character classes", 240: "GraphQL query", 241: "YAML config", 242: "TOML and INI", 243: "Makefile",
  244: "PowerShell pipeline", 245: "Network commands", 246: "CSS Grid and Flexbox", 247: "TypeScript: discriminated unions",
  377: "Scala: case classes and pattern match", 378: "Clojure: functions and maps", 379: "OCaml: ADTs and recursion",
  380: "F#: pipelines and records", 381: "Dart: classes and null safety", 382: "Julia: arrays and functions",
  383: "R: data frames and ggplot", 384: "Erlang: actors and receive", 385: "Solidity: smart contract", 386: "Vue 3 single-file component",
  387: "Angular component", 388: "Svelte component", 389: "Express middleware", 390: "Django view and URL", 391: "Rails controller",
  392: "Phoenix LiveView", 393: "Terraform resource", 394: "Ansible playbook", 395: "Helm chart values", 396: "sed and awk one-liners",
  397: "jq pipeline", 398: "tmux and screen commands", 399: "ripgrep, fd, and fzf", 400: "MongoDB queries", 401: "Redis commands",
  459: "API documentation block", 460: "OpenAPI / Swagger spec", 461: "HTTP request and response", 462: "Stack trace",
  463: "Error message and log line", 465: "Markdown table", 466: "Pull request description", 467: "Database schema (SQL DDL)",
  468: "JSON Schema", 469: "GitHub Actions workflow", 470: "Cron expressions", 471: "Diff format (unified)", 472: "AWS CLI commands",
  473: "kubectl commands", 474: "ENV file", 475: ".gitignore patterns", 476: "package.json scripts",
  493: "Mastery: code and prose hybrid",
};
export const isRetiredLesson = (id) => Object.prototype.hasOwnProperty.call(RETIRED_LESSONS, String(Number(id)));
/* What a page says where a retired lesson would be. */
export const RETIRED_LINE = "This lesson was retired. The course has new lessons in its place.";

/* The pass rule. Accuracy comes first: every stage asks 95%, so a
   lesson is passed only when about one key in twenty is wrong at most,
   and the speed asked rises with the stage. A text of your own pinned
   as a lesson is in no stage and asks the first stage's speed. Nothing
   is ever locked: a pass is a recommendation to move on, not a key to
   the next lesson. Recording a best, the results card, the "Lesson n
   passed" strip, the analytics event and every sentence that states
   the rule read these. */
export const PASS_ACC = 95;
const inStage = (stage, id) => stage.ranges.some(([lo, hi]) => id >= lo && id <= hi);
export function passRule(id) {
  const n = Number(id);
  const s = Number.isFinite(n) ? STAGES.find((st) => inStage(st, n)) : null;
  const [acc, wpm] = (s || COURSE_STAGES[0]).pass;
  return { acc, wpm };
}
/* The slowest and fastest speeds the course asks, for the sentences
   that state the rule. */
export const PASS_WPM_FIRST = COURSE_STAGES[0].pass[1];
export const PASS_WPM_LAST = Math.max(...STAGES.map((s) => s.pass[1]));
export const lessonPassed = (wpm, acc, id) => {
  const r = passRule(id);
  return Number(acc) >= r.acc && Number(wpm) >= r.wpm;
};
/* Which half of the rule a run missed, for the results card: "acc",
   "wpm", both, or none, in that order. */
export function missedRule(wpm, acc, id) {
  const r = passRule(id);
  const out = [];
  if (!(Number(acc) >= r.acc)) out.push("acc");
  if (!(Number(wpm) >= r.wpm)) out.push("wpm");
  return out;
}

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
  const have = new Set(ids.map(Number));
  const taken = new Set();
  const out = [];
  for (const stage of COURSE_STAGES) {
    for (const [lo, hi] of stage.ranges) {
      for (let id = lo; id <= hi; id++) {
        if (have.has(id) && !taken.has(id)) { taken.add(id); out.push(id); }
      }
    }
  }
  for (const id of [...have].sort((a, b) => a - b)) if (!taken.has(id)) out.push(id);
  return out;
}

/* A stage's lesson ids, in teaching order. The ranges hold only lessons
   of the course (the course gate checks it), so this needs no list. */
export function stageIds(stage) {
  const out = [];
  for (const [lo, hi] of (stage && stage.ranges) || []) for (let id = lo; id <= hi; id++) out.push(id);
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

/* ── Review (release 247; the owner's decision of November 30, 2026) ──

   Two kinds, neither stored, so neither needs a place in the profile or
   in sync:

   A review lesson after every REVIEW_EVERY lessons of the course: built
   when it is typed (engine/lesson-text.js, reviewText) from the keys
   taught so far, with more of the person's weakest among them
   (engine/weak-keys.js). Five, because a lesson takes a minute or two:
   a review every five comes back to the earlier keys every few minutes
   of practice, spaced out and mixed in, rather than after a whole
   stage. Its results are practice: they pass no lesson and count toward
   no stage.

   A lesson that was missed comes back the next day: reviewDue lists the
   lessons whose newest result (profile.lessonResults, which sync joins
   from every device) is a miss from before today, and that are not
   passed. The lessons page offers the first of them before the next
   lesson, marked Review. */
export const REVIEW_EVERY = 5;
export const reviewAfter = (id, order) => {
  const n = courseNumber(id, order);
  return n != null && n % REVIEW_EVERY === 0 && nextInCourse(id, order) != null;
};
const dayOf = (t) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export function reviewDue(lessonResults, lessonBests, now = Date.now()) {
  const today = dayOf(now);
  const last = new Map();
  for (const r of Array.isArray(lessonResults) ? lessonResults : []) {
    if (!r || r.lessonId == null || !r.at) continue;
    const id = String(r.lessonId);
    const was = last.get(id);
    if (!was || String(r.at) > String(was.at)) last.set(id, r);
  }
  const out = [];
  for (const [id, r] of last) {
    if (!/^\d+$/.test(id) || r.passed || (lessonBests && lessonBests[id])) continue;
    if (dayOf(r.at) < today) out.push(Number(id));
  }
  return out;
}
