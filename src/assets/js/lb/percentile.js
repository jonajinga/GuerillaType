/* "Faster than 74% of the people on the 60-second board": one line
   under the results card's figures (plans/boards.md, L8 and L9).

   It shows for any run typed with a ranked test's setup, for everyone,
   signed in or not: a ranked run, or a plain time or words test of a
   ranked length (15 seconds to 10 minutes, 10 to 500 words) on a
   language's 1,000 words, with nothing added (no punctuation, numbers,
   modifiers or rules) and the settings a ranked run uses. A run with another setup is a different test, and the line
   would compare it with runs it is not like.

   How it stays private: the browser asks the account service for the
   board's spread, counts of entries in bands one wpm wide with no
   handle, time or account in them (GET /lb/:board/spread, without
   credentials), and compares the run with it here. The run's speed
   never leaves the device. The spread is kept in this tab for an hour,
   so a sitting of tests asks once. An empty board gives no bands and
   there is no line. With an account service that has no
   spread yet (the route came with release 31), there is no line either.

   Only in a build with accounts: the caller checks the gt-api tag
   before it imports this file. */

import { boardFor, boardSpec, periodFor, RANKED_LANGS, TESTS } from "../engine/ranked.js";
import { boardLanguage, boardName } from "./boards.js";

const KEEP_KEY = "tt:lb-spread";
const KEEP_MS = 60 * 60 * 1000;
const LANGS = new Set(["en", ...RANKED_LANGS]);

/* The board whose setup a run was typed with, or null.
   run: { mode, duration, words, quote, list, extras, rule, mods, context, prefsMask } */
export function rankedSetupBoard(run) {
  const r = run || {};
  if (r.context && r.context !== "repeat") return null;
  if ((r.rule && r.rule !== "standard") || r.mods) return null;
  /* Punctuation and numbers both on: the 60-second run that has them. */
  const pn = r.extras === "pn";
  if (r.extras && !pn) return null;
  /* The share mask of the settings that change what a key means: 0 for
     a ranked run's, as share/codec.js prefsMask counts them. */
  if (r.prefsMask) return null;
  /* A quote of a length chosen in the bar: that length's quote board. */
  if (r.mode === "quote") return !r.extras && /^(short|medium|long)$/.test(String(r.quote || "")) ? `quote-${r.quote}` : null;
  /* A code run: 60 seconds of a code list. */
  if (/^code-[a-z]+$/.test(String(r.list || ""))) return !pn && r.mode === "time" && Number(r.duration) === 60 && boardSpec(r.list) ? r.list : null;
  const m = /^([a-z]{2,3})-1k$/.exec(String(r.list || ""));
  if (!m || !LANGS.has(m[1])) return null;
  if (pn) return r.mode === "time" && Number(r.duration) === 60 ? boardFor("time-60-pn", m[1]) : null;
  let test = null;
  if (r.mode === "time" && TESTS[`time-${Number(r.duration)}`]) test = `time-${Number(r.duration)}`;
  if (r.mode === "words" && TESTS[`words-${Number(r.words)}`]) test = `words-${Number(r.words)}`;
  return test ? boardFor(test, m[1]) : null;
}

function kept() {
  try { return JSON.parse(sessionStorage.getItem(KEEP_KEY) || "{}") || {}; } catch { return {}; }
}

async function spreadOf(board, period) {
  const key = `${board}|${period}`;
  const all = kept();
  const k = all[key];
  if (k && Date.now() - k.at < KEEP_MS) return k.s;
  const lb = await import("../net/lb-api.js");
  const s = await lb.getSpread(board, period);
  const small = { total: Number(s && s.total) || 0, bands: Array.isArray(s && s.bands) ? s.bands : [] };
  all[key] = { at: Date.now(), s: small };
  try { sessionStorage.setItem(KEEP_KEY, JSON.stringify(all)); } catch {}
  return small;
}

/* The share of the board's entries in bands below the run's own, as a
   whole percent (rounded down, so it never claims too much); 100 when
   the run is faster than every entry. null when there is nothing to
   compare with. */
export function percentBelow(spread, wpm) {
  const total = Number(spread && spread.total) || 0;
  const bands = Array.isArray(spread && spread.bands) ? spread.bands : [];
  if (!total || !bands.length || !(wpm > 0)) return null;
  const mine = Math.floor(wpm);
  let below = 0;
  for (const [band, n] of bands) if (band < mine) below += n;
  if (below >= total) return 100;
  return Math.floor((below / total) * 100);
}

/* "the 60-second board", "the Polish 60-second board", "today's
   daily board", "the short quotes board", "the board of the text of the
   year". */
export function percentileText(board, pct) {
  const spec = boardSpec(board);
  if (!spec || pct == null || pct < 1) return "";
  const lang = spec.lang ? `${boardLanguage(board)} ` : "";
  const name = /^(time|words)-\d+$/.test(spec.test) ? boardName(spec.test).replace(/ test$/, "")
    : spec.list === "quote" ? boardName(spec.test).toLowerCase()
    : spec.list === "code" ? boardName(spec.test, "short").replace(/^Code: /, "") + " code"
    : boardName(spec.test, "short").toLowerCase();
  const where = spec.yearly ? "the board of the text of the year"
    : spec.daily ? `today's ${lang}daily board`
    : spec.weekly ? `this week's ${lang}weekly challenge board`
    : `the ${lang}${name} board`;
  return pct >= 100 ? `Faster than everyone on ${where}.` : `Faster than ${pct}% of the people on ${where}.`;
}

/* The line for a run, or "" when there is none.
   { board } for a ranked run (its board, in its own period: today for a
   daily board), or { run } for any other run (its setup's board, all
   time). */
/* Whether a run will have a line (the card keeps room for it from the
   first paint, util/results-layout.js), known before the board answers. */
export function percentileExpected({ board, run } = {}) {
  const b = board || rankedSetupBoard(run);
  return !!(b && boardSpec(b));
}

export async function percentileLine({ board, run, wpm, now = Date.now() } = {}) {
  const b = board || rankedSetupBoard(run);
  if (!b || !boardSpec(b)) return "";
  const period = periodFor(b, now);
  try {
    return percentileText(b, percentBelow(await spreadOf(b, period), Number(wpm)));
  } catch {
    return "";
  }
}
