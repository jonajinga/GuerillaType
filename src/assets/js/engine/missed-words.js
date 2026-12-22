/* Words everyone misses (release 53; plans/social.md, section 6;
   plans/boards.md, "Release 53"): a weekly drill of the words people
   mistype most, and the hardest word of the day on /today/.

   Where the words come from. The anonymous end-of-run record of the site
   totals (engine/site-totals.js) gains one optional field, `v`: the one
   word of the run's text the person mistyped most, sent only for a timed
   or word test on one of the site's own frequency lists ("en-1k",
   "de-10k"), finished, with no modifiers, and only when that word is in
   the list the run drew from. The account service counts it per UTC day
   and language only when the word is in that language's list of the
   1,000 commonest words the site keeps for the ranked boards
   (engine/ranked-words), and the word filter (engine/wordfilter.js) lets
   it through; anything else, from a book, a quote, Wikipedia or a
   person's own texts, never enters the counts.

   What is shown, from a word's first miss on (MIN_MISSES; the owner,
   22 November 2026, ended the rule of ten runs):
     the drill   the 20 words missed most in the week before this one
                 (weeks start on Monday, UTC), each missed in at least
                 one run; with fewer than 20 such words, no drill (the
                 board's 53.4: never padded with other words);
     the word    of the day: today's most-missed word, or until a word
                 is missed today, yesterday's (53.5); with no drill,
                 none.
   The language is the one of the person's current word list (53.3).

   This file has no imports: the Worker uses it to check a record and to
   build its answer (workers/api/src/totals), the page to pick a run's
   word and to read the answer, and scripts/check-missed-words.mjs to
   test both in node. The word filter is handed in by each. */

export const MIN_MISSES = 1;
export const DRILL_WORDS = 20;
export const DRILL_ID = "everyone-missed";

/* One word: letters and marks, with an apostrophe or a hyphen inside,
   from 2 to 32 characters (a word of one letter is not worth a drill). */
const MISS_WORD = /^[\p{L}\p{M}][\p{L}\p{M}'’-]{0,30}[\p{L}\p{M}]$/u;
export const isMissWord = (w) => typeof w === "string" && w.length <= 32 && MISS_WORD.test(w);

/* The language of one of the site's frequency lists ("en-1k" -> "en",
   "de-10k" -> "de"), or null for any other list (code, advanced words,
   your own lists, your missed words). */
export function listLanguage(id) {
  const m = /^([a-z]{2,3})-\d+k$/.exec(String(id || ""));
  return m ? m[1] : null;
}
const LANG = /^[a-z]{2,3}$/;
export const isLang = (l) => typeof l === "string" && LANG.test(l);

/* The word of a run's text the person mistyped most: the one with the
   most places where a wrong key landed (`erroredCursors`, positions in
   `target`, kept by the engine even when the error was fixed), the
   punctuation around it gone, in the list's own form. `inList(word)`
   says whether the run's list holds it; a word it does not hold is
   passed over. Ties go to the earlier word. Null when nothing was
   missed. */
const EDGE = /^[^\p{L}\p{N}_'’-]+|[^\p{L}\p{N}_'’-]+$/gu;
export function runMissedWord(target, erroredCursors, inList) {
  const text = Array.isArray(target) ? target.join(" ") : String(target || "");
  if (!text || !Array.isArray(erroredCursors) || !erroredCursors.length) return null;
  const counts = new Map();
  for (const pos of erroredCursors) {
    if (!Number.isInteger(pos) || pos < 0 || pos >= text.length) continue;
    /* A wrong key on the space after a word is that word's. */
    let at = pos;
    if (/\s/.test(text[at])) at -= 1;
    if (at < 0 || /\s/.test(text[at])) continue;
    let start = at, end = at;
    while (start > 0 && !/\s/.test(text[start - 1])) start--;
    while (end < text.length && !/\s/.test(text[end])) end++;
    const word = text.slice(start, end).replace(EDGE, "");
    if (!isMissWord(word)) continue;
    const c = counts.get(start);
    if (c) c.n++;
    else counts.set(start, { word, n: 1, start });
  }
  let best = null;
  for (const c of counts.values()) {
    if (inList && !inList(c.word)) continue;
    if (!best || c.n > best.n || (c.n === best.n && c.start < best.start)) best = c;
  }
  return best ? best.word : null;
}

/* A list's words by their lower case, to their own form, for the
   service's check. */
export function wordIndex(words) {
  const m = new Map();
  for (const w of Array.isArray(words) ? words : []) {
    if (typeof w !== "string" || !isMissWord(w)) continue;
    const k = w.normalize("NFC").toLowerCase();
    if (!m.has(k)) m.set(k, w);
  }
  return m;
}

/* The [language, word] a record adds to, or null. `lists` is a Map of
   language -> wordIndex() of the site's list; `blocked(word, lang)` is
   the word filter. Only a finished timed or word test on a frequency
   list, and only a word of that language's list that the filter lets
   through. */
export function missedWordOf(rec, lists, blocked) {
  const r = rec && typeof rec === "object" ? rec : null;
  if (!r || r.o !== "done" || (r.m !== "time" && r.m !== "words") || !isMissWord(r.v)) return null;
  const lang = listLanguage(r.l);
  const list = lang && lists && typeof lists.get === "function" ? lists.get(lang) : null;
  if (!list) return null;
  const word = list.get(r.v.normalize("NFC").toLowerCase());
  if (!word) return null;
  if (typeof blocked !== "function" || blocked(word, lang)) return null;
  return [lang, word];
}

/* ── The weeks ─────────────────────────────────────────────────────
   Days are "YYYY-MM-DD" in UTC, and weeks start on Monday. */
const dayMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
export const shiftDay = (d, n) => dayOf(dayMs(d) + n * 86400000);
/* The Monday of a day's week. */
export function weekStart(day) {
  const ms = dayMs(day);
  const dow = (new Date(ms).getUTCDay() + 6) % 7; // Monday 0 ... Sunday 6
  return dayOf(ms - dow * 86400000);
}
/* The days whose misses make this week's drill: the week before it,
   Monday to Sunday. */
export function drillDays(today) {
  const mon = weekStart(today);
  return { week: mon, from: shiftDay(mon, -7), to: shiftDay(mon, -1) };
}

/* The answer for one language, from the counts the service read:
     week        [{ word, n }]  each word's misses over drillDays(), summed
     today       [{ word, n }]  each word's misses today
     yesterday   [{ word, n }]  and yesterday
   `allowed(word)` is the filter and the list once more. Returns
   { words, hardest, when }: 20 words, most missed first, or null; the
   hardest word of the day, or null, which is null whenever words is;
   and which day it is the hardest of, "today" or "yesterday", so the
   page can say so. */
export function everyoneOf({ week = [], today = [], yesterday = [] } = {}, allowed = () => true) {
  const top = (rows) => (Array.isArray(rows) ? rows : [])
    .map((r) => ({ word: r && r.word, n: Math.floor(Number(r && r.n) || 0) }))
    .filter((r) => isMissWord(r.word) && r.n >= MIN_MISSES && allowed(r.word))
    .sort((a, b) => b.n - a.n || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0));
  const ranked = top(week);
  const seen = new Set();
  const words = [];
  for (const r of ranked) {
    if (seen.has(r.word)) continue;
    seen.add(r.word);
    words.push(r.word);
    if (words.length === DRILL_WORDS) break;
  }
  if (words.length < DRILL_WORDS) return { words: null, hardest: null, when: null };
  const t = top(today)[0];
  if (t) return { words, hardest: t.word, when: "today" };
  const y = top(yesterday)[0];
  return { words, hardest: y ? y.word : null, when: y ? "yesterday" : null };
}

/* What the page takes from the service's answer: 20 words, and the
   word of the day with the day it is of, or null. Anything else, an
   answer with fewer words, or a word that is not one, is no answer. */
export function readAnswer(j, blocked) {
  if (!j || typeof j !== "object" || !Array.isArray(j.words) || j.words.length !== DRILL_WORDS) return null;
  const ok = (w) => isMissWord(w) && !(blocked && blocked(w));
  if (!j.words.every(ok) || new Set(j.words).size !== DRILL_WORDS) return null;
  const good = j.hardest != null && ok(j.hardest) && (j.when === "today" || j.when === "yesterday");
  return { words: j.words.slice(), hardest: good ? j.hardest : null, when: good ? j.when : null };
}

/* The Today page's line for the word of the day, [label, word], or null. */
export function hardestLine(got) {
  if (!got || !got.hardest || (got.when !== "today" && got.when !== "yesterday")) return null;
  return [got.when === "today" ? "Hardest word today" : "Hardest word yesterday", got.hardest];
}

/* ── The page's question ───────────────────────────────────────────
   GET /totals/words/<lang> from the account service, without a cookie
   or referrer, once a language for each page visit. Null with no
   service (a build without accounts), no answer, or no drill for the
   language. */
function apiOf(w, opts) {
  if (opts && opts.api) return opts.api;
  const meta = w && w.document && w.document.querySelector('meta[name="gt-api"]');
  return (meta && meta.getAttribute("content")) || null;
}
const asked = new Map();
export function everyoneWords(lang, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api || !isLang(lang)) return Promise.resolve(null);
    const key = `${api}|${lang}`;
    if (!asked.has(key)) {
      const init = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer" };
      if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) init.signal = AbortSignal.timeout(5000);
      asked.set(key, w.fetch(`${api}/totals/words/${encodeURIComponent(lang)}`, init)
        .then((r) => (r && r.ok ? r.json() : null))
        .then((j) => readAnswer(j, opts.blocked))
        .catch(() => null));
    }
    return asked.get(key);
  } catch { return Promise.resolve(null); }
}

/* The language of the person's current word list, from their settings
   (English 1k when none is chosen), or null for a list of no language. */
export function personLanguage(settings) {
  const id = settings && typeof settings.language === "string" && settings.language ? settings.language : "en-1k";
  return listLanguage(id);
}
