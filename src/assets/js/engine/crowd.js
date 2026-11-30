/* A crowd of ghosts (release 59; plans/social.md, section 6;
   plans/boards.md, "Release 59").

   On the daily text, the same 50 words for everyone today, up to four
   faint cursors race with the typist: earlier runs of that very text
   from today, near the typist's own speed, with no names. The rules
   live here, pure, so scripts/check-ghost-crowd.mjs can hold them in
   Node; pages/crowd-run.js draws the cursors.

   Where the runs come from, and nowhere else (the owner's answer: only
   runs already submitted to a board, whose replays are public): today's
   daily board, in a build with accounts. No account is needed to watch
   them: the board is read without a cookie, and of each entry only its
   speed and its replay's address are kept; the handle is dropped as the
   answer is read, so no name can reach the page. Up to four replays are
   fetched, for the runs chosen, and nothing else. A build without
   accounts, or a service that does not answer, has no crowd: no ghost,
   no line, and the test runs as ever.

   No handle, no count and no name is ever shown (59, decided). With no
   earlier run near the typist's speed, there is no ghost and no line
   about it. */

import { boardSpec, dailySeed, rankedText, utcDay } from "./ranked.js";
import { RANKED_LANG_NAMES } from "./ranked-words/langs.js";

/* 59.1 A: four. */
export const CROWD_SIZE = 4;
/* 59.2 A: the nearest in speed to yours, within about 15%. */
export const NEAR_SHARE = 0.15;
/* 59.4 A: the line under the text, until a first run with ghosts. */
export const CROWD_NOTE = "Faint cursors are earlier runs from today. They have no names.";
/* Release 246: today's replays open when the day closes, so the board
   can offer none yet; the line says why no cursors come. */
export const HELD_NOTE = "Replays open when the day closes.";
/* This browser has finished a run with ghosts, so the line has said its
   piece (a per-viewer convenience; nothing depends on it). */
export const SEEN_KEY = "tt:crowd-seen";
/* The Settings switch (59.3 A: Settings, While you type, and nowhere
   else). On unless turned off. */
export const PREF = "crowdGhosts";
export const crowdOn = (prefs) => !prefs || prefs[PREF] !== false;
/* A ghost holds these and nothing more: where it came from (the board,
   always), its speed, its keystrokes and the settings they were typed
   under. Never a handle. */
export const GHOST_KEYS = Object.freeze(["from", "wpm", "entries", "prefs"]);

/* ── which daily text ────────────────────────────────────────────── */

/* Is this one of the daily boards ("daily", "daily-pl")? */
export function isDailyBoard(board) {
  const s = typeof board === "string" ? boardSpec(board) : null;
  return !!(s && s.daily);
}

/* The board named by the practice page's ?daily= ("1" is English's). */
export function dailyParamBoard(v) {
  if (v === "1") return "daily";
  return isDailyBoard(v) ? v : null;
}

/* The language a daily board's words are in ("en" for English). */
export function dailyLang(board) {
  const s = boardSpec(board);
  return (s && s.lang) || "en";
}

/* "Daily text", or "Daily text, Polish". */
export function dailyLabel(board) {
  const l = dailyLang(board);
  return l === "en" ? "Daily text" : `Daily text, ${RANKED_LANG_NAMES[l] || l}`;
}

/* The daily text of a board on a UTC day ("2026-11-16"), or null when
   its words are not loaded. The same words the board's ranked run has
   that day, built the same way (engine/ranked.js). */
export function dailyTextFor(board, day) {
  if (!isDailyBoard(board) || typeof day !== "string") return null;
  try { return rankedText(board, dailySeed(day)); } catch { return null; }
}

/* The UTC day whose daily text `text` is: today, or yesterday for a run
   begun just before midnight. Null for any other text. */
export function dayOfText(board, text, now = Date.now()) {
  const t = Array.isArray(text) ? text.join(" ") : String(text == null ? "" : text);
  if (!t) return null;
  for (const day of [utcDay(now), utcDay(now - 86400000)]) {
    if (dailyTextFor(board, day) === t) return day;
  }
  return null;
}

/* ── choosing the crowd ──────────────────────────────────────────── */

const speedOf = (r) => Number(r && r.wpm);
const usable = (r) => Number.isFinite(speedOf(r)) && speedOf(r) > 0;

function median(list) {
  const s = list.slice().sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/* Up to `size` runs, the nearest in speed to `yourWpm`, each within
   NEAR_SHARE of it; nearest first, the slower first on a tie, so the
   same runs give the same crowd. With no speed of yours yet, the middle
   of the runs stands in for it. None near: none. */
export function pickCrowd(runs, yourWpm, size = CROWD_SIZE) {
  const list = (Array.isArray(runs) ? runs : []).filter(usable);
  if (!list.length) return [];
  let you = Number(yourWpm);
  if (!(Number.isFinite(you) && you > 0)) you = median(list.map(speedOf));
  const near = you * NEAR_SHARE;
  return list
    .map((r, i) => ({ r, i, d: Math.abs(speedOf(r) - you) }))
    .filter((x) => x.d <= near + 1e-9)
    .sort((a, b) => a.d - b.d || speedOf(a.r) - speedOf(b.r) || a.i - b.i)
    .slice(0, Math.max(0, size))
    .map((x) => x.r);
}

/* A ghost, holding GHOST_KEYS only. It is a run of the board, whatever
   it is handed. */
export function ghost({ wpm, entries, prefs }) {
  return {
    from: "board",
    wpm: Math.round(Number(wpm) * 100) / 100,
    entries: Array.isArray(entries) ? entries : [],
    prefs: prefs && typeof prefs === "object" ? { ...prefs } : {},
  };
}

/* ── the daily board ─────────────────────────────────────────────── */

/* The board's answer (GET /lb/:board?period=<day>) as candidates: of
   each submitted run with a public replay, its speed and its replay's
   address, and nothing else. An answer for another board or day gives
   none. The address of a replay is the board's own (/lb/<board>/proof/
   ...), never one named elsewhere. */
export function boardCandidates(json, board, day) {
  if (!json || typeof json !== "object" || json.board !== board || json.period !== day) return [];
  const prefix = `/lb/${encodeURIComponent(board)}/proof/`;
  const entries = Array.isArray(json.entries) ? json.entries : [];
  const out = entries
    .filter((e) => e && typeof e.proof === "string" && e.proof.startsWith(prefix) && Number(e.wpm) > 0)
    .map((e) => ({ from: "board", wpm: Number(e.wpm), proof: e.proof }));
  /* Release 246: entries whose replays are held until the day closes.
     An older service sends no such field, and nothing changes. */
  if (entries.some((e) => e && e.proofHeld === true)) out.held = true;
  return out;
}

/* A replay of the board (GET /lb/:board/proof/:handle) as a ghost, or
   null: it must be of this board, this day and this very text. Its
   keystrokes come out of the replay's log; its handle, its numbers and
   its date are left where they were. `decode` is share/codec.js's
   decodeLog(fromBase64Url(log)).entries, passed in so this file needs
   no codec. */
export function ghostFromProof(proof, { board, day, text, decode }) {
  if (!proof || typeof proof !== "object" || proof.board !== board || proof.period !== day) return null;
  if (String(proof.text || "") !== String(text || "") || typeof proof.log !== "string") return null;
  let entries;
  try { entries = decode(proof.log); } catch { return null; }
  if (!Array.isArray(entries) || !entries.length || !(Number(proof.wpm) > 0)) return null;
  /* A ranked run is typed with the default settings (engine/ranked.js
     RANKED_PREFS), so its share mask is 0. */
  return ghost({ wpm: proof.wpm, entries, prefs: {} });
}

const GET = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer", cache: "no-store" };
const withTimeout = (init) => (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? { ...init, signal: AbortSignal.timeout(5000) } : init);
function apiOf(w, opts) {
  if (opts && opts.api) return opts.api;
  const meta = w && w.document && w.document.querySelector('meta[name="gt-api"]');
  return (meta && meta.getAttribute("content")) || null;
}

/* Today's daily board, as candidates, or [] with no service (a build
   without accounts), no answer, or an error: then there is no crowd,
   and nothing says so. Without a cookie. */
export async function boardRuns(board, day, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api || !isDailyBoard(board)) return [];
    const r = await w.fetch(`${api}/lb/${encodeURIComponent(board)}?period=${encodeURIComponent(day)}`, withTimeout(GET));
    if (!r || !r.ok) return [];
    return boardCandidates(await r.json(), board, day);
  } catch { return []; }
}

/* The replay of one chosen run of the board, as a ghost, or null. */
export async function boardGhost(candidate, { board, day, text, decode }, opts = {}) {
  try {
    const w = opts.win || (typeof window !== "undefined" ? window : null);
    const api = apiOf(w, opts);
    if (!w || !api || !candidate || typeof candidate.proof !== "string") return null;
    if (!candidate.proof.startsWith(`/lb/${encodeURIComponent(board)}/proof/`)) return null;
    const r = await w.fetch(`${api}${candidate.proof}`, withTimeout(GET));
    if (!r || !r.ok) return null;
    return ghostFromProof(await r.json(), { board, day, text, decode });
  } catch { return null; }
}

/* ── drawing ─────────────────────────────────────────────────────── */

/* Where a ghost is `t` ms into the run: the furthest place its typist
   had reached by then. `reach[p]` is when they first reached place p
   (share/replay.js reachTimes), Infinity where they never did. */
export function placeAt(reach, t) {
  if (!Array.isArray(reach) || !reach.length) return 0;
  let lo = 0, hi = reach.length - 1;
  if (!(reach[0] <= t)) return 0;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (reach[mid] <= t) lo = mid; else hi = mid - 1;
  }
  return lo;
}

/* 59.5: with reduced motion a ghost steps a word at a time. The start
   of the word place `p` is in (the place after the last space before
   it), so a ghost stands only at a word's first letter, or at the end. */
export function wordStep(text, p) {
  const s = String(text || "");
  if (p >= s.length) return s.length;
  let q = Math.max(0, Math.floor(p));
  while (q > 0 && s[q - 1] !== " ") q--;
  return q;
}

export default {
  CROWD_SIZE, NEAR_SHARE, CROWD_NOTE, SEEN_KEY, PREF, GHOST_KEYS,
  crowdOn, isDailyBoard, dailyParamBoard, dailyLang, dailyLabel, dailyTextFor, dayOfText,
  pickCrowd, ghost, boardCandidates, ghostFromProof, boardRuns, boardGhost, placeAt, wordStep,
};
