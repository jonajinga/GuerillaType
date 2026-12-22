/* "Faster than 74% of the people on the 60-second board": one line
   under the results card's figures (plans/boards.md, L8 and L9).

   It shows for any run typed with a ranked test's setup, for everyone,
   signed in or not, that is not itself a ranked run, whose card says its
   place: a plain time or words test of a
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

/* Your own best on each board, as the service last said, by account, so
   that the line counts the other people on it. A run you post is in the
   board's spread, so the spread kept from before it is dropped. */
const OWN_KEY = "gt:lb-own";
function owns() {
  try { const s = JSON.parse(localStorage.getItem(OWN_KEY) || "null"); return s && s.u && s.b ? s : null; } catch { return null; }
}
export function rememberOwn(userId, board, windows) {
  if (!userId) return;
  const had = owns(), b = had && had.u === userId ? had.b : {};
  const spreads = kept();
  for (const w of Array.isArray(windows) ? windows : []) {
    const wpm = Number(w && w.best && w.best.wpm), key = `${board}|${w && w.period}`;
    delete spreads[key];
    if (w.period === "all" && wpm > 0) b[key] = wpm;
  }
  try {
    localStorage.setItem(OWN_KEY, JSON.stringify({ u: userId, b }));
    sessionStorage.setItem(KEEP_KEY, JSON.stringify(spreads));
  } catch {}
}
export function forgetOwn() {
  try { localStorage.removeItem(OWN_KEY); sessionStorage.removeItem(KEEP_KEY); } catch {}
}
const ownOn = (userId, key) => { const s = owns(); return s && userId && s.u === userId ? Number(s.b[key]) || 0 : 0; };

/* The share of the board's entries in bands below the run's own, as a
   whole percent (rounded down, so it never claims too much); 100 when
   the run is faster than every entry. null when there is nothing to
   compare with. `own` is your own best there, left out of the count. */
export function percentBelow(spread, wpm, own = 0) {
  let total = Number(spread && spread.total) || 0;
  const bands = Array.isArray(spread && spread.bands) ? spread.bands : [];
  if (!total || !bands.length || !(wpm > 0)) return null;
  const mine = Math.floor(wpm);
  let below = 0;
  for (const [band, n] of bands) if (band < mine) below += n;
  const at = Math.floor(own);
  if (own > 0 && bands.some(([band, n]) => band === at && n > 0)) {
    total -= 1;
    if (at < mine) below -= 1;
    if (!total) return null;
  }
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
   `run` is its setup, which names the board; the period is all time. A
   ranked run has none: its place is said already. */
/* The line a run may have, for the room the card keeps for it from the
   first paint (util/results-layout.js): the line itself when the board's
   spread is in hand, one like it when it is not, and "" when there will be
   none, so an empty board keeps no empty line. */
export function percentileLikely({ run, wpm, userId, now = Date.now() } = {}) {
  const b = rankedSetupBoard(run);
  if (!b || !boardSpec(b)) return "";
  const key = `${b}|${periodFor(b, now)}`, k = kept()[key];
  return percentileText(b, k && now - k.at < KEEP_MS ? percentBelow(k.s, Number(wpm), ownOn(userId, key)) : 50);
}

export async function percentileLine({ run, wpm, userId, now = Date.now() } = {}) {
  const b = rankedSetupBoard(run);
  if (!b || !boardSpec(b)) return "";
  const period = periodFor(b, now);
  try {
    return percentileText(b, percentBelow(await spreadOf(b, period), Number(wpm), ownOn(userId, `${b}|${period}`)));
  } catch {
    return "";
  }
}
