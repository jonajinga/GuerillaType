/* The facts the list pages filter and sort by, worked out from each
   catalog's own data so that nothing about an item is written twice:
   /challenges/, /drills/, /lessons/ and /wordlists/ (src/_data/modeLists.js
   hands these to the templates, pages/drills-boot.js reads the drills'
   places, and scripts/check-mode-pages.mjs reads the same functions to check that every count on a page is true).

   Each page gets: its filters (key, label, the "all" choice, and the
   options, each [value, label]), its sorts ([value, label, direction]),
   and one row per item with its filter values and sort keys. A row's
   filter value is one token or several, space-separated; a filter keeps
   a row when the chosen value is one of its tokens. Filters whose values
   depend on the person (done, the keyboard layout) are worked out in the
   browser, from the same rows (pages/*-boot.js). No imports, so the build
   and the browser read the same file. */

/* ── Challenges ────────────────────────────────────────────────────── */

/* The challenges are listed by ladder (plans/challenges-drills.md): one
   row for "Speed, 60 seconds", with its tiers as small marks, each a link
   to that tier, and Start opening the next tier not yet cleared. The
   families and ladders come from engine/catalog.js through
   src/_data/challenges.js; nothing about a challenge is written twice. */
export const CHALLENGE_KINDS = [
  ["speed", "Speed"], ["distance", "Distance"], ["accuracy", "Accuracy"], ["endurance", "Endurance"],
  ["consistency", "Consistency"], ["nofix", "No fixing"], ["stop", "Stop on error"], ["second", "Second wind"],
  ["language", "Languages"], ["code", "Code"], ["marks", "Numbers, symbols and capitals"], ["texts", "Real texts"],
  ["yours", "Your keys"], ["special", "Special"],
];
export const LENGTHS = [["short", "Under 2 minutes"], ["medium", "2 to 10 minutes"], ["long", "Over 10 minutes"]];
export const LEVELS = [["1", "Easy"], ["2", "Medium"], ["3", "Hard"], ["4", "Expert"]];

/* How long a challenge takes, about, in seconds: its time, or its words
   at its goal (a quote, about a minute). */
export function challengeSeconds(c) {
  if (c.durationSec) return c.durationSec;
  if (!c.words) return 60;
  return Math.round((c.words / ((c.goal && c.goal.wpm) || 40)) * 60);
}
export const lengthOf = (secs) => (secs < 120 ? "short" : secs <= 600 ? "medium" : "long");

/* How hard a challenge is, from its goal: the speed it asks for, one
   step more for 99% accuracy or better, one for ten minutes or a
   thousand words, two for half an hour. 1 Easy to 4 Expert. `score`
   orders challenges of one level by the same things, finer. */
export function challengeLevel(c) {
  const g = c.goal;
  if (!g) return null;
  const wpm = g.wpm || 0;
  let level = wpm <= 40 ? 1 : wpm <= 55 ? 2 : wpm <= 75 ? 3 : 4;
  if ((g.acc || 0) >= 99) level++;
  const secs = c.durationSec || 0, words = c.words || 0;
  if (secs >= 1800) level += 2;
  else if (secs >= 600 || words >= 1000) level++;
  level = Math.min(4, level);
  const score = level * 1000 + wpm + Math.max(0, (g.acc || 0) - 90) * 3 + Math.min(secs / 60, 60) + Math.min(words / 20, 50);
  return { level, score: Math.round(score) };
}

export function challengeHref(c) {
  return `/practice/?mode=${c.mode}${c.durationSec ? `&duration=${c.durationSec}` : ""}${c.words ? `&words=${c.words}` : ""}&challenge=${c.id}`;
}

export function challengeList(challenges) {
  const ladders = new Map();
  for (const c of challenges) {
    if (!c || c.alias) continue;
    if (!ladders.has(c.ladder)) ladders.set(c.ladder, []);
    ladders.get(c.ladder).push(c);
  }
  const rows = [...ladders.entries()].map(([id, tiers], i) => {
    const first = tiers[0];
    const kind = first.family;
    const lv = challengeLevel(first);
    /* The ladder's line: the first tier's, its speed said as the tier's
       when there is more than one. */
    const line = tiers.length > 1 ? String(first.blurb).replace(`${first.goal.wpm} wpm`, "the tier's speed") : first.blurb;
    return {
      id, name: first.ladderName, line, href: challengeHref(first),
      kind, kindLabel: CHALLENGE_KINDS.find((k) => k[0] === kind)[1],
      length: lengthOf(challengeSeconds(first)),
      level: lv ? String(lv.level) : "", score: lv ? lv.score : 9999, added: i,
      durationSec: first.durationSec || null, words: first.words || null,
      tiers: tiers.map((c) => ({ id: c.id, wpm: c.goal.wpm, acc: c.goal.acc, cons: c.goal.consistency || null, href: challengeHref(c), label: c.tier, name: c.tierName || "" })),
    };
  });
  return {
    key: "challenges", one: "ladder", many: "ladders",
    search: "Search challenges", placeholder: "Search challenges",
    filters: [
      { key: "kind", label: "Kind", all: "All kinds", options: CHALLENGE_KINDS.filter(([v]) => rows.some((r) => r.kind === v)) },
      { key: "length", label: "Length", all: "Any length", options: LENGTHS.filter(([v]) => rows.some((r) => r.length === v)) },
      { key: "status", label: "Progress", all: "Cleared or not", options: [["done", "Every tier cleared"], ["some", "A tier cleared"], ["todo", "Not every tier cleared"], ["tried", "Tried, none cleared"]] },
    ],
    sorts: SORTS(["", "Default order"], ["name"], ["difficulty"], ["best"], ["recent"]),
    rows, total: challenges.filter((c) => c && !c.alias).length,
  };
}

/* ── Drills ────────────────────────────────────────────────────────── */

export const DRILL_KINDS = [
  ["rows", "Rows and hands"],
  ["fingers", "Fingers"],
  ["keys", "One key"],
  ["blocks", "Building blocks"],
  ["reaches", "Rows together and reaches"],
  ["bands", "Common words by rank"],
  ["symbols", "Symbols"],
  ["yours", "Your keys"],
  ["letters", "Letters"],
  ["pairs", "Letter pairs and groups"],
  ["words", "Words"],
  ["shift", "Capitals and Shift"],
  ["numbers", "Numbers"],
  ["numpad", "Numeric keypad"],
  ["punctuation", "Punctuation"],
  ["code", "Code"],
  ["real", "Addresses and paths"],
];
/* The kinds whose keys are places on the keyboard rather than
   characters: right only on a layout that puts those characters where
   QWERTY does (pages/drills-boot.js works that out per layout). */
export const POSITIONAL = new Set(["rows", "fingers"]);

/* A drill's kind, from its id: each family was named with a prefix. */
export function drillKind(d) {
  /* A recipe of engine/catalog.js says its own kind. */
  if (d.kind && DRILL_KINDS.some((k) => k[0] === d.kind)) return d.kind;
  const id = d.id;
  if (/^(home-row|top-row|bottom-row|left-hand|right-hand|top-right)$/.test(id)) return "rows";
  if (id.startsWith("finger-")) return "fingers";
  if (/^(vowels|alpha|alpha-forward|alpha-reverse)$/.test(id)) return "letters";
  if (/^(bigram|trigram)-/.test(id)) return "pairs";
  if (/^shift-/.test(id) || id === "speciality-roman") return "shift";
  if (id.startsWith("numpad-")) return "numpad";
  if (/^numbers(-|$)/.test(id)) return "numbers";
  if (/^punct(uation|-)/.test(id)) return "punctuation";
  if (id.startsWith("code-")) return "code";
  if (id.startsWith("real-")) return "real";
  return "words";
}

export const ROWS = [["number", "Number row"], ["top", "Top row"], ["home", "Home row"], ["bottom", "Bottom row"], ["numpad", "Numeric keypad"]];
export const HANDS = [["left", "Left hand"], ["right", "Right hand"], ["both", "Both hands"]];
export const FINGERS = [
  ["l-pinky", "Left little finger"], ["l-ring", "Left ring finger"], ["l-middle", "Left middle finger"], ["l-index", "Left index finger"],
  ["r-index", "Right index finger"], ["r-middle", "Right middle finger"], ["r-ring", "Right ring finger"], ["r-pinky", "Right little finger"],
];
/* finger number (engine/layouts.js: 1 left little finger to 8 right
   little finger) to its filter value. */
export const FINGER_VALUE = [null, ...FINGERS.map((f) => f[0])];

/* Where a drill's keys sit on one layout: the row that holds at least
   80% of them, the hand that holds all of them (or both), and the
   finger that holds all of them. `map` is engine/layouts.js keyMap() for
   the layout. Capitals count as their key; the space bar is left out.
   A numeric keypad drill sits on the pad whatever the layout. */
export function drillPlaces(d, map) {
  if (drillKind(d) === "numpad") return { row: "numpad", hand: "right", finger: "" };
  const keys = [...new Set(Array.from(String(d.keys || "")).filter((ch) => ch.trim()))];
  const cells = keys.map((ch) => map[ch] || map[ch.toLowerCase()]).filter(Boolean);
  if (!cells.length) return { row: "", hand: "", finger: "" };
  const byRow = [0, 0, 0, 0];
  for (const c of cells) if (c.row >= 0 && c.row <= 3) byRow[c.row]++;
  const top = byRow.indexOf(Math.max(...byRow));
  const row = byRow[top] / cells.length >= 0.8 ? ["number", "top", "home", "bottom"][top] : "";
  const left = cells.every((c) => c.finger >= 1 && c.finger <= 4);
  const right = cells.every((c) => c.finger >= 5 && c.finger <= 8);
  const hand = left ? "left" : right ? "right" : "both";
  const f = cells[0].finger;
  const finger = cells.every((c) => c.finger === f) ? (FINGER_VALUE[f] || "") : "";
  return { row, hand, finger };
}

/* Whether a drill suits a layout: every character it types is on the
   layout, and a drill of QWERTY's places (Top right) has each of its
   keys where QWERTY has it. A drill of places that follows the layout
   (d.positional) suits every one. `map` and `qwerty` are keyMap() for the layout and for QWERTY. */
export function drillSuits(d, map, qwerty) {
  /* A drill of places (engine/catalog.js) is made from the layout's own
     keys when it runs, so it suits every layout. */
  if (d.positional) return true;
  const chars = new Set(Array.from((d.words || []).join("")).filter((ch) => ch.trim()));
  for (const ch of chars) if (!map[ch]) return false;
  if (drillKind(d) === "numpad") return true;
  if (POSITIONAL.has(drillKind(d))) {
    for (const ch of new Set(Array.from(String(d.keys || "")).filter((x) => x.trim()))) {
      const a = map[ch], q = qwerty[ch];
      if (!a || !q || a.code !== q.code) return false;
    }
  }
  return true;
}

export function drillHref(d) {
  return `/practice/?mode=words&words=20&drill=${encodeURIComponent(d.id)}`;
}

export function drillList(drills, keyMap, key = "drills") {
  const qwerty = keyMap ? keyMap("qwerty") : null;
  const rows = drills.map((d, i) => {
    const kind = drillKind(d);
    const places = qwerty ? drillPlaces(d, qwerty) : { row: "", hand: "", finger: "" };
    return {
      id: d.id, name: d.name, line: d.desc || "", keys: d.keys, href: drillHref(d),
      kind, kindLabel: DRILL_KINDS.find((k) => k[0] === kind)[1], positional: POSITIONAL.has(kind) && !d.positional, follows: !!d.positional,
      /* On QWERTY, in the HTML; the browser works them out again for
         the person's layout. */
      row: places.row, hand: places.hand, finger: places.finger,
      chars: [...new Set(Array.from((d.words || []).join("")).filter((ch) => ch.trim()))].join(""),
      added: i,
    };
  });
  return {
    key, one: "drill", many: "drills",
    search: "Search drills and keys", placeholder: "Search drills",
    filters: [
      { key: "kind", label: "Kind", all: "All kinds", options: DRILL_KINDS.filter(([v]) => rows.some((r) => r.kind === v)) },
      { key: "row", label: "Row", all: "Any row", options: ROWS },
      { key: "hand", label: "Hand", all: "Either hand", options: HANDS },
      { key: "finger", label: "Finger", all: "Any finger", options: FINGERS },
      { key: "layout", label: "Keyboard layout", all: "Any keyboard layout", options: [["mine", "Suits my keyboard layout"]] },
      { key: "status", label: "Progress", all: "Done or not", options: [["done", "Done"], ["todo", "Not done yet"], ["tried", "Tried, not done yet"]] },
    ],
    sorts: SORTS(["", "Default order"], ["name"], ["newest"], ["best"], ["recent"]),
    rows,
  };
}

/* ── Lessons ───────────────────────────────────────────────────────── */

export const LESSON_LEVELS = [["1", "Beginner"], ["2", "Easy"], ["3", "Medium"], ["4", "Hard"], ["5", "Expert"]];

/* `stages` is src/_data/lessonStages.js: the stages in course order, each
   holding its lessons. A lesson whose text is drawn afresh each time is
   "fresh"; one that is a fixed passage is "passage". */
export function lessonList(stages) {
  const groups = stages.filter((s) => s.lessons.length).map((s, gi) => ({
    key: `s${gi + 1}`, label: s.label, desc: s.desc || "", chip: s.chip,
    rows: s.lessons.map((l) => ({
      id: String(l.id), name: l.title, num: l.displayNum,
      /* A reading passage's author, credited once beside its work's title
         (release 247). */
      author: l.author || null,
      keys: l.keys ? Array.from(String(l.keys)).slice(0, 10).join(" ") : null,
      stageLabel: s.label,
      href: `/practice/?lesson=${l.id}`,
      stage: `s${gi + 1}`,
      text: l.source === "literal" ? "passage" : "fresh",
      level: l.difficulty ? String(l.difficulty) : "",
      levelLabel: l.difficulty ? LESSON_LEVELS[l.difficulty - 1][1] : "",
      added: Number(l.id) || 0,
    })),
  }));
  const rows = groups.flatMap((g) => g.rows);
  return {
    key: "lessons", one: "lesson", many: "lessons",
    search: "Search lessons and keys", placeholder: "Search lessons",
    filters: [
      { key: "stage", label: "Stage", all: "All stages", options: groups.map((g) => [g.key, g.label]) },
      { key: "text", label: "Text", all: "Any text", options: [["fresh", "Fresh text each time"], ["passage", "A set passage"]] },
      { key: "level", label: "Difficulty", all: "Any difficulty", options: LESSON_LEVELS.filter(([v]) => rows.some((r) => r.level === v)) },
      { key: "status", label: "Progress", all: "Passed or not", options: [["done", "Passed"], ["todo", "Not passed yet"]] },
    ],
    sorts: SORTS(["", "Course order"], ["name"], ["difficulty"], ["newest"], ["best"], ["recent"]),
    groups, rows,
  };
}

/* ── Word lists ────────────────────────────────────────────────────── */

export const LIST_SIZES = [["s", "Under 200 words"], ["m", "200 to 999 words"], ["l", "1,000 to 4,999 words"], ["xl", "5,000 words or more"]];
export function listSize(n) {
  return n < 200 ? "s" : n < 1000 ? "m" : n < 5000 ? "l" : "xl";
}
export const LIST_KINDS = [["language", "Words of a language"], ["theme", "Themes"], ["code", "Code"], ["drill", "Drills and collections"]];
export function listKind(l) {
  return l.group === "Code" ? "code" : l.group === "Drills and collections" ? "drill" : l.group === "English" || l.group === "Other languages" ? "language" : "theme";
}

/* The groups of lists as the page folds them: [the fold, [its groups]]. */
export function foldsOf(groups) {
  const own = ["English", "Other languages"], code = ["Code", "Drills and collections"];
  return [
    ...own.map((g) => [g, [g]]),
    ["Themes", groups.filter((g) => !own.includes(g) && !code.includes(g))],
    ["Code and drills", code],
  ];
}

/* `lists` is src/_data/wordlistPages.js; `groups` the group order;
   `languages` src/_data/languages.js (the names of the languages). */
export function wordlistList(lists, groups, languages) {
  const nameOf = { en: "English" };
  for (const l of languages || []) nameOf[l.code] = l.name;
  /* A theme is one row, with every language it comes in. */
  const rows = lists.map((l, i) => ({
    ...(l.versions ? { versions: l.versions.map((v) => `${v.code}:${v.id}:${v.count}${v.top ? `:${v.top}` : ""}`).join(" ") } : {}), id: l.id, name: l.name, line: l.summary, href: l.permalink, practice: l.practiceUrl + (l.versions && l.versions[0].top ? "-top" : ""), count: l.count,
    group: l.group, kind: listKind(l), lang: l.versions ? l.versions.filter((v) => v.code !== "sci").map((v) => v.lang).join(" ") : l.lang || "", size: listSize(l.count || 0), added: i,
  }));
  const langs = [...new Set(rows.flatMap((r) => r.lang.split(" ")).filter(Boolean))]
    .map((code) => [code, nameOf[code] || code]).sort((a, b) => (a[0] === "en" ? -1 : b[0] === "en" ? 1 : a[1].localeCompare(b[1])));
  return {
    key: "wordlists", one: "word list", many: "word lists",
    search: "Search word lists", placeholder: "Search lists",
    filters: [
      { key: "lang", label: "Language", all: "Any language", options: langs },
      { key: "kind", label: "Kind", all: "All kinds", options: LIST_KINDS },
      { key: "size", label: "Size", all: "Any size", options: LIST_SIZES },
      { key: "status", label: "Progress", all: "Practiced or not", options: [["done", "Practiced"], ["todo", "Not practiced yet"]] },
    ],
    sorts: SORTS(["", "Default order"], ["name"], ["size", "Largest first", -1], ["size-asc", "Smallest first"], ["best"], ["recent"]),
    /* Four folds, however many families there are: the themes in one,
       with their families as headings in it (`parts`), and the code lists
       with the drills. */
    groups: foldsOf(groups).map(([label, names], gi) => {
      const parts = names.map((n) => ({ label: n, rows: rows.filter((r) => r.group === n) })).filter((x) => x.rows.length);
      return { key: `g${gi + 1}`, label, parts, rows: parts.flatMap((x) => x.rows) };
    }).filter((g) => g.rows.length),
    rows,
  };
}

/* ── Sorts ─────────────────────────────────────────────────────────── */

/* The sorts every page may offer, with the direction each runs in:
   1 lowest first, -1 highest first. "best" and "recent" read the
   person's record in the browser; the rest read the row's data-s-*
   attribute. */
const SORT_NAMES = {
  name: ["Name, A to Z", 1],
  difficulty: ["Easiest first", 1],
  newest: ["Newest first", -1],
  best: ["Your best first", -1],
  recent: ["Recently played", -1],
  length: ["Shortest first", 1],
  author: ["Author, A to Z", 1],
};
export function SORTS(...items) {
  return items.map(([v, label, dir]) => [v, label || (SORT_NAMES[v] || [v])[0], dir || (SORT_NAMES[v] || [0, 1])[1]]);
}
