/* Lesson text generator. Given a lesson { keys, source } definition and
   a wordlist, produces a typing target restricted to the lesson's keys.

   Adaptive within key set: when a model is provided, EVERY key-set
   lesson is weighted toward the user's weakest *allowed* keys — the
   synthetic drills and the mixed drills as well as the word-list ones.
   Each key is scored directly against the lesson's own set (see
   AdaptiveModel.keyWeights), which is what lets one picker serve a
   two-key drill and a twenty-six-key one. Lessons that opt out
   (`adaptive: false`) stay uniform permanently.

   WHAT A COLD USER SEES. A model with no samples yields flat weights,
   so the draw is uniform — but it is NOT byte-for-byte what these
   lessons produced before, and an earlier version of this comment
   wrongly claimed it was. The fifteen synthetic and mixed lessons are
   in fact identical. The five that reach buildPicker (5, 6, 7, 8, 15)
   differ on 4.9%–44.9% of generations, 6.79% across all key-set
   lessons over 20 x 2000 seeds. The whole difference is consecutive
   duplicate words: the old cold branch was `sampleN`, which had no
   repeat suppression, while the old WARM branch did suppress — so the
   old code only stopped repeating words once you had typing history.
   Cold lesson 5 averaged 0.616 duplicate pairs per 40-word generation;
   it now averages 0. Always suppressing is both the better drill and
   one less discontinuity between cold and warm.

   - 1-3 keys → pure synthetic drill, chars drawn by allowed-set weight.
   - 4+ keys → filter wordlist for words composed only of those letters,
              then weight by allowed-set weakness if a model is given.
              Too few matches → the synthetic filler is weighted too.
   - source: "short" / "long" / "punctuation" / "numbers" → use the named
              wordlist verbatim, no key restriction (and no key set to
              weight within, so these stay uniform).

   CAPITALS ARE A KEY SET DECISION. A lesson whose `keys` contain an
   uppercase letter is asking for Shift: lesson 15 "Capital letters"
   declares "ABCDEFGHIJKLMNOPQRSTUVWXYZ" and, until this was fixed,
   emitted nothing but lowercase — the one lesson in the curriculum
   about Shift never asked for Shift. The whole key set is still folded
   to lowercase for matching and filtering (so the wordlist filter and
   the adaptive weighting are unchanged, see `lower` below); the only
   difference is that the finished text is title-cased on the way out.

   Why the key set and not the "capitals" tag: `keys` is the field this
   generator already consumes and the only field that states what the
   user must type, while the tag is a card/filter category that lessons
   25-32 also carry — and those are `source: "literal"`, whose text is
   verbatim by contract and must not be rewritten. Deciding from `keys`
   also means a future key-set lesson gets capitals by declaring them.
*/

import { courseOrder } from "./course.js";
import { isBlocked } from "./wordfilter.js";
import { uniformText, buildPicker } from "./wordpicker.js";
import { shuffle, weightedChooser } from "../util/rng.js";

const TARGET_WORDS = 40;

export function lessonText(lesson, wordlist, sourceWordlists = {}, model = null) {
  if (!lesson) return "";
  // Literal lessons render their text verbatim — used for prose
  // excerpts, code samples, and specialized formats. The engine still
  // measures wpm/accuracy normally; it just doesn't pick from a list.
  if (lesson.source === "literal" && lesson.text) {
    return String(lesson.text).trim();
  }
  // Special sources override key-restricted drills
  if (lesson.source === "short") {
    const list = (wordlist || []).filter((w) => w.length >= 2 && w.length <= 4);
    return uniformText(list.length ? list : wordlist || [], TARGET_WORDS);
  }
  if (lesson.source === "long") {
    const list = (wordlist || []).filter((w) => w.length >= 7);
    return uniformText(list.length ? list : wordlist || [], TARGET_WORDS);
  }
  if (lesson.source === "punctuation" && sourceWordlists.punctuation) {
    return uniformText(sourceWordlists.punctuation, 25);
  }
  if (lesson.source === "numbers" && sourceWordlists.numbers) {
    return uniformText(sourceWordlists.numbers, 30);
  }
  if (lesson.adaptive && !lesson.keys) {
    // Pure-adaptive lesson — caller handles via buildPicker(wordlist, model).
    return "";
  }

  const keys = lesson.keys || "";
  if (!keys) return uniformText(wordlist || [], TARGET_WORDS);

  const lower = keys.toLowerCase();
  const set = new Set(Array.from(lower));
  const allowed = Array.from(set);

  /* The last step of every key-set path, and nothing else. Applied to
     the finished string so it cannot disturb what produced it: no draw
     is added or removed, so a lesson with no uppercase key returns the
     identical bytes for the identical inputs. */
  const shape = /[A-Z]/.test(keys) ? titleCase : same;

  // One weighting decision for the whole function: is there a model,
  // and has this lesson opted out? Everything below shares it, so the
  // synthetic, mixed and word-list paths all adapt or all don't.
  const adapt = model && lesson.adaptive !== false;
  const keyMap = adapt ? model.keyWeights(allowed) : null;

  if (allowed.length <= 3) {
    return shape(synthetic(allowed, TARGET_WORDS, keyMap));
  }

  // Filter wordlist to words made entirely of allowed keys.
  const filtered = (wordlist || []).filter((w) => {
    const s = w.toLowerCase();
    if (s.length < 2 || s.length > 9) return false;
    for (const c of s) if (!set.has(c)) return false;
    return !isBlocked(s);
  });

  if (filtered.length >= 30) {
    // ADAPTIVE WITHIN KEY SET. `allowed` is what makes the picker rank
    // weakness inside this lesson's keys; without it the picker falls
    // back to its global top-15, which for a restricted lesson is
    // usually empty of in-set keys and so weights nothing at all.
    if (adapt) {
      const picker = buildPicker(filtered, model, { allowed });
      return shape(picker.next(TARGET_WORDS));
    }
    return shape(uniformText(filtered, TARGET_WORDS));
  }
  // Mix filtered words + synthetic groupings. Every filtered word is
  // used once (there are fewer than 30 of them), so the weighting has
  // to land on the synthetic filler — which is the bulk of the drill.
  const need = TARGET_WORDS - filtered.length;
  const syntheticPart = synthetic(allowed, Math.max(8, need), keyMap);
  return shape(shuffle(filtered.concat(syntheticPart.split(" "))).join(" "));
}

/* Identity, named so the two branches of `shape` read the same way. */
function same(s) { return s; }

/* One capital per word — the first letter of every word, nothing else.
   Chosen over sentence-style ("The quick brown fox. She sells...")
   because sentence starts are one Shift in eight words and lesson 15 is
   where Shift is introduced; it also cannot produce the '.' that
   sentence style needs, since '.' is not in the lesson's key set.
   Lessons 25-32 cover the subtler shapes (sentence starts, title case,
   acronyms) as literal text.

   Only a letter already lowercase is touched, so a digit-or-symbol
   drill would pass through unchanged even if it ever declared an
   uppercase key. */
function titleCase(text) {
  return String(text).replace(/(^|\s)([a-z])/g, (_m, pre, c) => pre + c.toUpperCase());
}

/* Random groupings of the lesson's keys. `keyMap` (from
   AdaptiveModel.keyWeights) biases the per-char draw toward the keys
   the user is worst at *within this set*; pass null for uniform.
   normalizeWeights caps the spread at the set size, so a two-key drill
   holds at 2:1 and keeps both keys in play instead of degenerating
   into one letter repeated.

   `?? 1` rather than `|| 1`: a weight is falsy only if it is 0 or NaN,
   and coercing either of those to 1 would silently hand the key the
   MINIMUM weight. normalizeWeights guarantees finite weights >= 1, so
   this is belt-and-braces, but the `||` form is the exact shape of the
   inversion bug fixed in sanitizeWeakness and should not come back. */
function synthetic(keys, n, keyMap = null) {
  const choose = weightedChooser(keys, keys.map((c) => (keyMap ? keyMap.get(c) ?? 1 : 1)));
  const out = [];
  for (let i = 0; i < n; i++) {
    const len = 2 + Math.floor(Math.random() * 4);
    let w = "";
    /* A run of a few home-row letters can spell a word the site never
       shows (engine/wordfilter.js): draw again. Ten tries and then the
       word is dropped, so a key set that could only spell such words
       never loops. */
    for (let tries = 0; tries < 10; tries++) {
      w = "";
      for (let j = 0; j < len; j++) w += choose();
      if (!isBlocked(w)) break;
      w = "";
    }
    if (w) out.push(w);
  }
  return out.join(" ");
}

let _lessonsCache = null;
export async function loadLessons() {
  if (_lessonsCache) return _lessonsCache;
  const res = await fetch("/data/lessons.json", { cache: "default" });
  if (!res.ok) throw new Error("Failed to load lessons");
  _lessonsCache = await res.json();
  return _lessonsCache;
}

export async function getLesson(id) {
  const list = await loadLessons();
  const n = parseInt(id, 10);
  return list.find((l) => l.id === n) || null;
}

/* One lesson from its own file, /data/lessons/<id>.json (src/
   lesson-item-data.njk): the same record, plus its number in the course
   (n), at half a kilobyte where the whole list is 148 KB. The practice
   page reads this one; it falls back to the whole list when the file
   cannot be had. */
const _lessonById = new Map();
export async function getLessonById(id) {
  const n = parseInt(id, 10);
  if (!Number.isFinite(n)) return null;
  if (_lessonById.has(n)) return _lessonById.get(n);
  try {
    const res = await fetch(`/data/lessons/${n}.json`, { cache: "default" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const lesson = await res.json();
    if (!lesson || lesson.id !== n) throw new Error("not that lesson");
    _lessonById.set(n, lesson);
    return lesson;
  } catch {
    return getLesson(n);
  }
}

/* Every lesson id in teaching order, from /data/course-order.json (2 KB,
   written from the same courseOrder() at build time), falling back to
   working it out from the whole list. */
let _orderCache = null;
export async function loadCourseOrder() {
  if (_orderCache) return _orderCache;
  try {
    const res = await fetch("/data/course-order.json", { cache: "default" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const order = await res.json();
    if (!Array.isArray(order) || !order.length) throw new Error("empty");
    _orderCache = order.map(Number);
  } catch {
    _orderCache = await loadCourse();
  }
  return _orderCache;
}

/* Every lesson id in teaching order (engine/course.js). */
export async function loadCourse() {
  return courseOrder((await loadLessons()).map((l) => l.id));
}
