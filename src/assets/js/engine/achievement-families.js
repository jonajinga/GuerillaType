/* Achievement families and ladders (plans/achievements.md, phase 3;
   plans/achievement-families.md, the owner's decisions of December 9,
   2026).

   The catalog (engine/achievements.js) says what each achievement is and
   how it is earned. This file says how the achievements are shown: which
   family each group belongs to, and which ids are the tiers of one ladder
   (the same measure, a rising threshold). A family is a list of whole
   groups, so an achievement belongs to exactly one family, the family of
   its group. A ladder is one card, with its tiers marked; a set (things
   to collect, each its own) is one card, with a mark for each; every
   achievement in neither is a single, a compact row.

   Nothing here decides what is earned. The only hand-written lists are
   FAMILIES, LADDERS and SETS below; every count is computed from them and the
   catalog, and check-achievements proves that none is lost. */

import { FIGURES } from "./achievements.js";

/* The eleven families, in the order the page shows them, with the
   Lucide icon of each (src/assets/img/icons/). A group the list does not
   name is a fault the gate catches. */
export const FAMILIES = [
  { id: "speed", name: "Speed", icon: "gauge", groups: ["Speed", "Levels", "Bests"] },
  { id: "accuracy", name: "Accuracy", icon: "crosshair", groups: ["Accuracy", "Consistency"] },
  { id: "endurance", name: "Endurance", icon: "timer", groups: ["Endurance"] },
  { id: "streaks", name: "Streaks and habits", icon: "flame", groups: ["Streaks", "Rituals", "Time of day", "Recovery"] },
  { id: "volume", name: "Volume", icon: "layers", groups: ["First steps", "Volume", "Time invested", "Time"] },
  { id: "lessons", name: "Lessons and drills", icon: "graduation-cap", groups: ["Lessons", "Course stages", "Drills", "Practice"] },
  { id: "challenges", name: "Challenges", icon: "swords", groups: ["Challenges"] },
  { id: "library", name: "Library", icon: "book-open", groups: ["Library", "Mastery", "Collections and pins"] },
  { id: "games", name: "Games", icon: "gamepad-2", groups: ["Games", "Catch the Word", "Typing Race", "Boss Battle", "Punctuation Storm", "Star Shooter", "Typing Golf", "Skyline Guard", "Ciphers", "Ranked", "Word Stack", "Word Snake"] },
  { id: "exploration", name: "Exploration", icon: "compass", groups: ["Modes", "Variety", "Kinds of typing", "More modes", "Languages and layouts", "Rules and modifiers"] },
  { id: "special", name: "Special", icon: "sparkles", groups: ["Special"] },
];
const FAMILY_OF_GROUP = new Map(FAMILIES.flatMap((f) => f.groups.map((g) => [g, f.id])));
export const familyOfGroup = (group) => FAMILY_OF_GROUP.get(group) || null;
export const familyOfAchievement = (a) => familyOfGroup(a && a.group);

const R = (pre, vals, post = "") => vals.map((v) => `${pre}${v}${post}`);

/* Ladders: { key, title, unit, measure, ids }, the ids in tier order.
   `measure` names the figure of the profile the ladder counts (FIGURES in
   engine/achievements.js: wpm, runs, streak, level, chars, hours, days,
   weeks), so its card can say "68 of 70 wpm"; a ladder with no measure
   names its next tier instead. `line` is the short name the results card
   uses ("Speed in a test: 150 wpm"). */
const L = (key, title, unit, ids, measure = null, line = null, of = "") => ({ key, title, unit, ids, measure, line, of });
export const LADDERS = [
  L("wpm", "Speed in a test", "wpm", R("wpm-", [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 200]), "wpm", "Speed", " in a test"),
  L("sustain", "Sustained speed", "wpm", ["sustain-40-1000", "sustain-60-500", "sustain-80-500", "sustain-100-1000", "sustain-120-2000", "sustain-140-2000"]),
  L("levels", "Level", "levels", R("level-", [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 31, 35]), "level"),
  L("acc", "Best accuracy", "%", ["acc-90", "acc-95", "acc-98", "acc-99", "acc-995", "acc-100"]),
  L("perfect-length", "Perfect run length", "characters", ["acc-100-marathon", "acc-100-1000"]),
  L("clean", "Speed at 100%", "wpm", R("clean-", [40, 60, 80, 100, 120], "-100")),
  L("clean99", "Speed at 99%", "wpm", ["clean-90-99", "clean-120-99"]),
  L("perfect-runs", "Perfect runs", "runs", ["acc100-runs-10", "acc100-runs-50"]),
  L("steady-rows", "Steady runs", "runs", ["acc95-row-10", "acc98-row-10"]),
  L("consistency", "Consistency", "%", ["consistency-90", "consistency-95"]),
  L("cons-speed", "Consistency at speed", "wpm", ["cons-85-60", "cons-90-80"]),
  L("run-length", "Length of one run", "minutes", ["endurance-5", "endurance-10", "endurance-15", "endurance-30", "endurance-60"]),
  L("run-end", "Runs to the end", "minutes", R("endurance-run-", [30, 60, 120, 240, 480])),
  L("end-speed", "Half-hour speed", "wpm", ["endurance-40-30", "endurance-80-30"]),
  L("streak", "Days in a row", "days", R("streak-", [2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 100, 180, 250, 365, 500]), "streak", null, " in a row"),
  L("days", "Days practiced", "days", R("days-", [10, 30, 100, 250, 500, 1000]), "days", null, " practiced"),
  L("weeks", "Weeks practiced", "weeks", ["weeks-10", "weeks-52"], "weeks", null, " practiced"),
  L("hours-of-day", "Hours of the day", "hours", ["hours-12-of-day", "hours-24-of-day"]),
  L("return", "Back after a break", "days", ["return-30", "return-90"]),
  L("runs", "Runs", "runs", ["first-session", ...R("sessions-", [5, 10, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000])], "runs"),
  L("chars", "Characters typed", "characters", ["vol-1k", "vol-10k", "fifty-k-chars", "vol-100k", "half-million-chars", "vol-1m", "chars-2m", "chars-5m", "chars-10m", "chars-25m", "chars-50m"], "chars", null, " typed"),
  L("hours", "Time typed", "hours", ["time-30min", "time-1h", "time-2h", "time-5h", "hours-10", "time-25h", "hours-50", "time-100h", "time-250h", "time-500h", "time-1000h"], "hours", null, " typed"),
  L("day-time", "Time in one day", "hours", ["day-hour", "day-3h"]),
  L("day-runs", "Runs in one day", "runs", ["day-runs-25", "day-runs-100"]),
  L("lessons", "Lessons cleared", "lessons", ["lesson-first", "lesson-3-passed", "lesson-10-passed", "lesson-half", "lesson-25-passed", "lesson-50", "lesson-all", "lesson-100", "lesson-250", "lesson-500"]),
  L("lesson-wpm", "Lesson speed", "wpm", R("lesson-wpm-", [40, 60, 80])),
  L("drills", "Different drills", "drills", R("drills-", [10, 25, 50, 100, 250])),
  L("missed", "Missed-word runs", "runs", ["missed-drill-1", "missed-drill-25"]),
  L("beaten", "Challenges beaten", "challenges", ["challenge-first", "challenge-five", "challenge-10", "challenge-all", "challenge-50", "challenge-100", "challenge-250", "challenge-500"]),
  L("daily", "Dailies in a row", "days", ["daily-3", "daily-7", "daily-14", "daily-30", "daily-100"]),
  L("monthly", "Months' goals", "months", ["monthly-1", "monthly-6", "monthly-12"]),
  L("weekly", "Weeklies", "weeks", ["weekly-4", "weekly-12", "weekly-52"]),
  L("year-words", "Words in a year", "words", ["year-words-100k", "year-words-500k", "year-words-1m"]),
  L("year-hours", "Hours in a year", "hours", ["year-hours-25", "year-hours-100", "year-hours-250"]),
  L("year-days", "Days in a year", "days", ["year-days-100", "year-days-200", "year-days-300"]),
  L("tiers", "Speed tiers", "tiers", ["tier-bronze", "tier-silver", "tier-gold", "tier-platinum", "tier-diamond"]),
  L("books", "Books begun", "books", ["books-1", "books-5", "library-bookworm", "library-books-10", "library-books-25", "library-books-50"]),
  L("lib-chars", "Library characters", "characters", ["library-chars-10k", "library-chars-50k", "library-chars-200k"]),
  L("lib-paras", "Library paragraphs", "paragraphs", ["library-paragraphs-100", "library-paragraphs-500", "library-paragraphs-2000"]),
  L("one-book", "Paragraphs in a book", "paragraphs", ["library-book-100", "library-book-500"]),
  L("quotes", "Quotes completed", "quotes", ["quote-25", "quote-100", "quote-250", "quote-500"]),
  L("idioms", "Idioms completed", "idioms", ["idiom-25", "idiom-100", "idiom-250"]),
  L("poems", "Poems completed", "poems", ["poem-10", "poem-25", "poem-50"]),
  L("parables", "Parables completed", "parables", ["parable-10", "parable-50"]),
  L("dictionary", "Dictionary entries", "entries", ["dictionary-25", "dictionary-100"]),
  L("collections", "Collections", "collections", ["collection-first", "collections-5"]),
  L("pins", "Pins", "pins", ["pin-first", "pins-5"]),
  L("rounds", "Game rounds", "rounds", ["game-first-round", "games-rounds-10", "games-rounds-50", "games-rounds-250"]),
  L("game-days", "Days of games", "days", ["games-days-7", "games-days-30"]),
  L("game-time", "Game time", "hours", ["games-hour", "games-10h"]),
  L("catch-round", "Catch the Word, a round", "words", ["game-catch-50", "catch-100"]),
  L("catch-row", "Catch the Word, in a row", "words", ["game-catch-25", "catch-combo-50"]),
  L("race-ghost", "Typing Race ghosts", "wpm", ["race-40", "game-race-60", "race-80", "game-race-100", "race-120"]),
  L("race-wins", "Races won", "races", ["race-wins-10", "race-wins-50"]),
  L("boss", "Bosses defeated", "bosses", ["boss-first", "boss-three", "game-boss-win"]),
  L("boss-hard", "Hard gauntlets", "gauntlets", ["game-boss-hard", "boss-hard-5"]),
  L("storm", "Storm fragments", "fragments", ["storm-15", "game-storm-30", "storm-60"]),
  L("stars", "Star Shooter rocks", "asteroids", ["stars-20", "game-stars-40", "stars-80"]),
  L("golf", "Golf holes at par", "holes", ["golf-par-5", "game-golf-clean"]),
  L("skyline", "Skyline Guard words", "words", ["skyline-20", "skyline-80"]),
  L("ranked", "Ranked runs", "runs", R("ranked-", [1, 10, 50, 100])),
  L("code-speed", "Code list speed", "wpm", ["code-mode-50", "code-mode-80"]),
  L("modes", "Modes tried", "modes", ["modes-5", "variety-modes", "modes-all"]),
  L("wordlists", "Word lists practiced", "word lists", ["variety-langs-3", "variety-langs-5", "variety-langs", "variety-langs-20"]),
  L("kinds", "Kinds of typing", "kinds", ["kinds-10", "kinds-20"]),
  L("dictation", "Dictations", "dictations", ["kind-dictation", "dictation-25"]),
  ...["proverb", "riddle", "numbers", "morse", "blank", "math"].map((m) => L(`puzzle-${m}`, `More modes: ${m}`, "runs", [`puzzle-${m}-1`, `puzzle-${m}-25`, `puzzle-${m}-best`])),
  L("langs", "Languages", "languages", R("lang-", [2, 3, 5, 10])),
  L("code-langs", "Programming languages", "languages", ["code-3", "code-10"]),
  L("layouts", "Keyboard layouts", "layouts", ["layout-2", "layout-3"]),
  L("rules", "Rules", "rules", ["rule-strict", "rule-expert", "rule-master"]),
  L("mods", "Test modifiers", "modifiers", ["mods-1", "mods-5", "mods-15"]),
];

/* Sets: { key, title, ids }, the ids in the order the card marks them.
   A set is a group of different things to collect, each earned on its
   own (the course stages, the kinds of drill, a first of each kind of
   text), so its card counts how many of them are earned, "4/15", with a
   mark for each, and names the first one not yet earned (the owner,
   December 9, 2026). An id is in one ladder, one set, or neither; a set
   member the build or the profile is not shown (an account-only drill,
   a retired id) is left out of its card, and a set with fewer than two
   members left shows them as singles. */
const S = (key, title, ids) => ({ key, title, ids });
export const SETS = [
  S("time-bests", "Bests by time", ["pr-time-15", "pr-time-30", "pr-time-60", "pr-time-120", "pr-time-300", "all-time-prs"]),
  S("word-bests", "Bests by word count", ["pr-words-10", "pr-words-25", "pr-words-50", "pr-words-100", "all-word-prs"]),
  S("day-parts", "Parts of the day", ["runs-morning-50", "runs-afternoon-50", "runs-evening-50", "runs-night-50"]),
  /* In the course's order: the ids of stages 19 to 29 were numbered
     before stage 19, Reading passages, was added, so course-stage-29 is
     stage 19 and course-stage-19 to 28 are stages 20 to 29. */
  S("stages", "Course stages", ["lesson-stage-1", ...R("course-stage-", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 29, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28])]),
  S("drill-kinds", "Kinds of drill", ["drill-places", "drill-pairs", "drill-yours", "drill-bands", "drill-numbers", "drill-symbols", "drill-code", "drill-everyone"]),
  S("challenge-kinds", "Kinds of challenge", R("challenge-family-", ["speed", "distance", "accuracy", "endurance", "consistency", "nofix", "stop", "second", "language", "code", "marks", "texts", "yours"])),
  S("classic", "Original challenges", ["challenge-perfect-100", "challenge-precision-50", "challenge-stop-error", "challenge-no-backspace", "challenge-hour", "challenge-1000-words", "challenge-lightning", "challenge-alphabet", "challenge-poetry", "challenge-speech", "challenges-all-classic"]),
  S("game-modes", "Every mode of a game", ["catch-all-modes", "storm-all-modes", "stars-all-modes", "golf-all-modes", "skyline-all-modes", "ciphers-all-modes", "games-every-mode"]),
  S("firsts", "A first of each kind", R("kind-", ["poem", "idiom", "parable", "speech", "song", "selftalk", "fact", "rhyme", "twister", "wikipedia", "letters", "dialogue", "dictionary", "adaptive", "drill"])),
];
const SET_OF = new Map();
SETS.forEach((t) => t.ids.forEach((id, i) => SET_OF.set(id, { set: t, index: i })));
/* The set an id belongs to, and its place in it, or null. */
export const setOfId = (id) => SET_OF.get(id) || null;

/* What a tier of a measured ladder asks for. The ids carry the number
   (wpm-70, streak-7, sessions-500); the two ladders whose ids do not
   (characters, time typed) are listed. */
const CHARS = { "vol-1k": 1e3, "vol-10k": 1e4, "fifty-k-chars": 5e4, "vol-100k": 1e5, "half-million-chars": 5e5, "vol-1m": 1e6, "chars-2m": 2e6, "chars-5m": 5e6, "chars-10m": 1e7, "chars-25m": 2.5e7, "chars-50m": 5e7 };
const HOURS = { "time-30min": 0.5, "time-1h": 1, "time-2h": 2, "time-5h": 5, "hours-10": 10, "time-25h": 25, "hours-50": 50, "time-100h": 100, "time-250h": 250, "time-500h": 500, "time-1000h": 1000 };
export function tierValue(ladder, id) {
  if (!ladder.measure) return null;
  if (ladder.measure === "chars") return CHARS[id] ?? null;
  if (ladder.measure === "hours") return HOURS[id] ?? null;
  if (id === "first-session") return 1;
  const m = /-(\d+)$/.exec(id);
  return m ? Number(m[1]) : null;
}

const LADDER_OF = new Map();
LADDERS.forEach((l) => l.ids.forEach((id, i) => LADDER_OF.set(id, { ladder: l, index: i })));
/* The ladder an id is a tier of, and its place in it, or null. */
export const ladderOfId = (id) => LADDER_OF.get(id) || null;

/* A short mark for a tier's dot or medal: 70, 500, 25k, 1M. */
const shortNum = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(+n.toFixed(1)));
export const tierMark = (ladder, id, index) => { const v = tierValue(ladder, id); return v == null ? String(index + 1) : shortNum(v); };

/* The cards of every family for one profile. `catalog` is what the
   profile is shown (shownTo). Each family is
     { id, name, icon, earned, total, hidden, cards, sets, singles }
   a card being { ladder, group, tiers: [{ a, earned, at, value, mark }],
   done, hi, next, figure }, `hi` the highest tier earned and `next` the
   first not earned (indexes into tiers, or -1), `figure` how far the
   profile is on the ladder's measure (or null); a set card being
   { set, group, items: [{ a, earned, at }], done, next }, `next` the
   first item not earned (or -1); a single being { a, earned, at, secret }. `hidden` counts the hidden achievements not
   yet earned, which the page folds into one line. */
export function familiesOf(catalog, profile) {
  const have = new Set((profile && profile.achievements) || []);
  const dates = (profile && profile.achievementDates) || {};
  const at = (id) => (typeof dates[id] === "string" ? dates[id] : "");
  const byId = new Map(catalog.map((a) => [a.id, a]));
  const used = new Set();
  const cards = new Map(FAMILIES.map((f) => [f.id, []]));
  for (const l of LADDERS) {
    const members = l.ids.filter((id) => byId.has(id));
    if (members.length < 2) continue;
    const tiers = members.map((id, i) => ({ a: byId.get(id), earned: have.has(id), at: at(id), value: tierValue(l, id), mark: tierMark(l, id, i) }));
    members.forEach((id) => used.add(id));
    const hi = tiers.reduce((h, t, i) => (t.earned ? i : h), -1);
    const figure = l.measure && FIGURES[l.measure] ? Number(FIGURES[l.measure](profile || {})) || 0 : null;
    /* The next tier is the first not earned that the figure has not
       passed (one it has passed is judged on the next run). */
    let next = figure == null ? -1 : tiers.findIndex((t) => !t.earned && t.value > figure);
    if (next < 0) next = tiers.findIndex((t) => !t.earned);
    const group = tiers[0].a.group;
    cards.get(familyOfGroup(group)).push({ ladder: l, group, tiers, done: tiers.filter((t) => t.earned).length, hi, next, figure });
  }
  const sets = new Map(FAMILIES.map((f) => [f.id, []]));
  for (const t of SETS) {
    const members = t.ids.filter((id) => byId.has(id) && !byId.get(id).secret);
    if (members.length < 2) continue;
    const items = members.map((id) => ({ a: byId.get(id), earned: have.has(id), at: at(id) }));
    members.forEach((id) => used.add(id));
    const group = items[0].a.group;
    sets.get(familyOfGroup(group)).push({ set: t, group, items, done: items.filter((x) => x.earned).length, next: items.findIndex((x) => !x.earned) });
  }
  const singles = new Map(FAMILIES.map((f) => [f.id, []]));
  for (const a of catalog) if (!used.has(a.id)) singles.get(familyOfGroup(a.group)).push({ a, earned: have.has(a.id), at: at(a.id), secret: !!a.secret });
  return FAMILIES.map((f) => {
    const own = cards.get(f.id), st = sets.get(f.id), sg = singles.get(f.id);
    const earned = own.reduce((n, c) => n + c.done, 0) + st.reduce((n, c) => n + c.done, 0) + sg.filter((s) => s.earned).length;
    const total = own.reduce((n, c) => n + c.tiers.length, 0) + st.reduce((n, c) => n + c.items.length, 0) + sg.length;
    return { id: f.id, name: f.name, icon: f.icon, earned, total, hidden: sg.filter((s) => s.secret && !s.earned).length, cards: own, sets: st, singles: sg };
  }).filter((f) => f.total > 0);
}

/* The goals nearest to done: the next tier of each measured ladder,
   the largest share of it reached first, one for each ladder. */
export function nearestTiers(catalog, profile, max = 3) {
  const out = [];
  for (const f of familiesOf(catalog, profile)) {
    for (const c of f.cards) {
      if (c.figure == null) continue;
      /* The first tier not earned that the figure has not yet passed
         (one it has passed is judged on the next run). */
      const t = c.tiers.find((x) => !x.earned && x.value > c.figure);
      if (t) out.push({ card: c, tier: t, share: c.figure / t.value });
    }
  }
  return out.sort((x, y) => y.share - x.share).slice(0, max);
}

/* What a new visitor is shown until something is earned: the first
   three goals, a fixed list. */
export const FIRST_GOALS = ["first-session", "lesson-first", "wpm-20"];
