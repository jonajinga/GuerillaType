/* The inbox and duel routes of the account API, as functions
   (workers/api/src/social/inbox.ts and duels.ts; release 35).

   Every call goes through apiFetch in net/api.js, the one place that
   knows the API origin and the credentials. Only pages and parts that
   exist in builds with accounts import this, and only while somebody
   is signed in. Reads are `quiet`: a 401 from a page that was only
   looking must not sign anybody out.

   An account service from before release 35 answers 404 to all of
   these; callers treat that as "no inbox here" and show nothing. */

import { speaks } from "../social/speaks.js";
import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* GET /inbox -> { notices, prefs, unseen } */
export const getInbox = () => apiFetch("/inbox", { quiet: true });
/* GET /inbox/count -> { unseen }. The question also says the account is
   here now (workers/api/src/live/online.ts); with ?here=0, from a profile
   that does not speak for it, it does not. */
export const getNoticeCount = () => apiFetch(speaks() === "yes" ? "/inbox/count" : "/inbox/count?here=0", { quiet: true });
/* The same, with the newest fresh ask to race in its answer (social/ask-line.js). */
export const getNoticeCountAndAsk = () => apiFetch(speaks() === "yes" ? "/inbox/count?ask=1" : "/inbox/count?here=0&ask=1", { quiet: true });
/* POST /inbox/seen -> { ok } */
export const markSeen = () => apiFetch("/inbox/seen", { method: "POST", quiet: true });
/* DELETE /inbox/:id -> { ok } */
export const deleteNotice = (id) => apiFetch(`/inbox/${enc(id)}`, { method: "DELETE" });
/* PUT /inbox/prefs -> { prefs } */
export const putInboxPrefs = (prefs) => apiFetch("/inbox/prefs", { method: "PUT", body: JSON.stringify(prefs) });
/* POST /inbox/:id/reply { phrase } -> { ok, reply } */
export const replyTo = (id, phrase) => apiFetch(`/inbox/${enc(id)}/reply`, { method: "POST", body: JSON.stringify({ phrase }) });
/* POST /inbox/race { to, wpm, acc, theirs } -> { ok } */
export const tellRace = ({ to, wpm, acc, theirs }) =>
  apiFetch("/inbox/race", { method: "POST", body: JSON.stringify({ to, wpm, acc, theirs }) });
/* POST /inbox/phrase { to, phrase } -> { ok } (release 39, F4) */
export const sendPhrase = (to, phrase) => apiFetch("/inbox/phrase", { method: "POST", body: JSON.stringify({ to, phrase }) });
/* POST /duels { to, board? } -> { id, board, seed, endsAt }. `board`, a
   quote's own board, makes it a duel on that quote (release 41b, Duel on
   this text), or a words board (words-10, 25, 50, 100: D1) sets its
   length; without it the service picks a fresh text of 25 words. */
export const startDuel = (to, board) =>
  apiFetch("/duels", { method: "POST", body: JSON.stringify(board && typeof board === "object" ? { to, ...runBody(board) } : board ? { to, board } : { to }) });
/* The body of a run just typed: `{ list, words, log }` for words (D5), or
   `{ board, log }` for a quote's own board (release 476, D9). */
const runBody = (r) => (r.words ? { list: r.list, words: r.words, log: r.log } : { board: r.board, log: r.log });
/* An object `{ list, words, log }` in place of `board` (D5) makes the run just
   typed the duel: its words as numbers in the site's own list (engine/duel-words.js,
   `list` its version; a service on another list answers 409 "list")
   (engine/word-numbers.js) with its keystroke log, replayed by the
   service, and the answer carries `made: true`. */
/* POST /duels { to, handicap: true, avg? } (release 58): a handicap duel.
   `avg` is this browser's average of its last 30 runs, which the service
   uses only when it has too few replayed runs of yours. */
export const startHandicapDuel = (to, avg) =>
  apiFetch("/duels", { method: "POST", body: JSON.stringify(avg ? { to, handicap: true, avg } : { to, handicap: true }) });
/* GET /duels/average -> { avg, runs, min } (release 58). A service from
   before it answers 404 (it reads "average" as a duel's id), and the
   new-duel sheet then offers no handicap. */
export const getDuelAverage = () => apiFetch("/duels/average", { quiet: true });
/* POST /duels { to, best: 3 } (open duels, part two): a best of three,
   up to three plain duels on fresh texts (social/best-of.js). */
export const startBestOfThree = (to) => apiFetch("/duels", { method: "POST", body: JSON.stringify({ to, best: 3 }) });
/* POST /duels/:id/rematch { avg? } -> the new duel, of the same kind, on
   a fresh text, once this one is over. `avg` is this browser's average,
   for a handicap duel, as for a new one. */
export const rematchDuel = (id, avg) => apiFetch(`/duels/${enc(id)}/rematch`, { method: "POST", body: JSON.stringify(avg ? { avg } : {}) });
/* POST /duels/:id/accept { avg? } -> the duel; POST /duels/:id/decline -> { ok } */
export const acceptDuel = (id, avg) => apiFetch(`/duels/${enc(id)}/accept`, { method: "POST", body: JSON.stringify(avg ? { avg } : {}) });
export const declineDuel = (id) => apiFetch(`/duels/${enc(id)}/decline`, { method: "POST" });
/* GET /duels/:id -> the duel */
export const getDuel = (id) => apiFetch(`/duels/${enc(id)}`, { quiet: true });
/* POST /duels/:id/run { log } -> the duel, with your numbers, and since
   release 62 `shared`, the ids of the shared achievements it earned */
export const sendDuelRun = (id, log) => apiFetch(`/duels/${enc(id)}/run`, { method: "POST", body: JSON.stringify({ log }) });

/* GET /shared-achievements -> { friends: [{ with, open, duels, earned: [{ id, at }] }] }
   (release 62, workers/api/src/social/shared.ts). An account service
   from before it answers 404. */
export const getSharedAchievements = () => apiFetch("/shared-achievements", { quiet: true });

/* GET /suggest -> { cap, left, friends: [{ handle, pic, open }] }
   (release 57). An account service from before it answers 404. */
export const getSuggest = () => apiFetch("/suggest", { quiet: true });
/* POST /suggest { to, item } -> { ok, left } */
export const suggestTo = (to, item) => apiFetch("/suggest", { method: "POST", body: JSON.stringify({ to, item }) });

/* An account service from before release 35: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";

/* An ApiError from these routes, as a sentence. */
export function inboxErrorText(err) {
  if (err && err.offline) return "The service could not be reached. Check your connection and try again.";
  if (notReady(err)) return "This is not ready yet. Try again later.";
  switch (err && err.code) {
    case "daily_limit": return "You can send 20 a day. Try again tomorrow.";
    case "suggest_limit": return "You have sent all 5 suggestions for today. You can send more tomorrow.";
    case "no_average": return "A handicap duel needs your average. Type a few tests first.";
    case "accept_first": return "Accept the handicap first, in your inbox.";
    case "answered": return "You have already answered this one.";
    case "not_over": return "Finish this duel first.";
    case "open": return "You already have a duel open with them.";
    case "off": return "They have duels turned off.";
    case "rematch_off": return "They have turned off rematches from people they dueled.";
    case "not_shared": return "You can ask for a rematch only from a duel you both took.";
    case "bad_words": return "That run cannot be a duel.";
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again.";
    case "not_friend": return "You can send this only to a friend.";
    case "not_found": return "That is no longer there.";
    default: return (err && err.message) || "The server did not answer as expected, so that did not go through. Try again in a minute.";
  }
}

/* Open duels (release 97; workers/api/src/social/open-duels.ts). */
/* `board`, one of words-10, words-25, words-50 and words-100 (D1), sets the
   length of its text; without it, 25 words. */
export const makeOpenDuel = (board) => apiFetch("/duels/open", board
  ? { method: "POST", body: JSON.stringify(typeof board === "object" ? runBody(board) : { board }) }
  : { method: "POST" });
/* An object `{ list, words, log }` in place of `board` (D5) makes the run just
   typed the duel, already typed: see startDuel. `{ board: <a quote's board>,
   log }` does the same for a quote (release 476, D9); a quote's board alone
   makes a duel its maker types afterward. */
/* GET /duels/open?show=all|near|friends&wpm=N -> { duels: [{ code, handle,
   pic, wpm, words, at, endsAt }] } (release 203): the open duels anyone
   can take, newest first, at most 50. Signed out it shows all. */
export const listOpenDuels = (show = "all", wpm = 0) =>
  apiFetch(`/duels/open?show=${enc(show)}${wpm > 0 ? `&wpm=${enc(Math.round(wpm * 100) / 100)}` : ""}`, { quiet: true });
/* GET /duels/open/by/:handle -> { duels: [{ code, wpm, words, at, endsAt }] }
   (release 420, D8): one person's open duels as the list shows them, for
   their public page: at most 3, newest first. An account service from
   before it answers 404, which is read as none. */
export const listOpenDuelsBy = (handle) => apiFetch(`/duels/open/by/${enc(handle)}`, { quiet: true });
/* A standing duel on a personal best (release 477, D10;
   workers/api/src/social/standing-duels.ts). POST /duels/standing
   { list, words, log } -> { code, board, wpm, replaced, kept }, or { off:
   true } when the person turned Standing duels off. Sent without being
   asked, so it is quiet: no error is shown and nothing is tried again.
   GET /duels/open/by/:handle and GET /duels/open also answer `standing:
   [{ code, words, wpm, takers, beaten }]`. GET and PUT /duels/standing/switch
   -> { on }: Standing duels, on from the start; off, they are deleted. */
export const makeStandingDuel = ({ list, words, log }) => apiFetch("/duels/standing", { method: "POST", body: JSON.stringify({ list, words, log }), quiet: true });
export const getStandingDuels = () => apiFetch("/duels/standing/switch", { quiet: true });
export const setStandingDuels = (on) => apiFetch("/duels/standing/switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* PUT /duels/open/:code/listed { listed }: its maker takes one duel off
   the list, or back on; the link works either way. */
export const setOpenDuelListed = (code, listed) => apiFetch(`/duels/open/${enc(code)}/listed`, { method: "PUT", body: JSON.stringify({ listed: !!listed }) });
/* GET and PUT /duels/listing -> { on }: List my open duels, on from the start. */
export const getOpenListing = () => apiFetch("/duels/listing", { quiet: true });
export const setOpenListing = (on) => apiFetch("/duels/listing", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* GET and PUT /duels/rematches -> { on }: Rematches from people I dueled
   (D2), on from the start. Off, only friends can ask for a rematch. */
export const getRematchAny = () => apiFetch("/duels/rematches", { quiet: true });
export const setRematchAny = (on) => apiFetch("/duels/rematches", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* GET /duels/record -> { rows: [{ handle, pic, mine, theirs, ties, lastAt }], daily?: { typed, won } }
   (release 417, D6): your count against each person you dueled, most
   recent first. GET /duels/record/:handle -> { handle, mine, theirs, ties,
   results: [{ mine, theirs, kind, at }] }, the last ten; 404 when there
   is none. GET /duels/waiting -> { duels: [{ id, with, pic, words, round,
   best, rematch, handicap, endsAt }] }: friends' duels you have not typed.
   GET and PUT /duels/recording -> { on }: Keep my duel record, on from the
   start; off, the record is deleted. */
export const getDuelRecord = () => apiFetch("/duels/record", { quiet: true });
export const getDuelRecordWith = (handle) => apiFetch(`/duels/record/${enc(handle)}`, { quiet: true });
export const getDuelsWaiting = () => apiFetch("/duels/waiting", { quiet: true });
export const getDuelRecording = () => apiFetch("/duels/recording", { quiet: true });
export const setDuelRecording = (on) => apiFetch("/duels/recording", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* The duel of the day (release 418, D7; workers/api/src/social/daily-duel.ts).
   GET /duels/daily?wpm=N -> { day, board, seed, opponent: { handle, pic,
   wpm, acc }, typed, endsAt, me? }, or { none: true, day, endsAt }; `wpm`
   is this browser's own average, which the service uses only when it has
   too few runs of yours it replayed. GET /duels/daily?peek=1 -> { day,
   typed, endsAt }: asks, chooses nothing. GET /duels/daily/ghost -> { log,
   wpm }: the opponent's run, for the second cursor. POST /duels/daily/run
   { log } -> the same as the first, typed. GET and PUT /duels/daily/sharing
   -> { on }: Let others duel my daily run, on from the start. */
export const getDailyDuel = (wpm) => apiFetch(`/duels/daily${wpm > 0 ? `?wpm=${enc(Math.round(wpm * 100) / 100)}` : ""}`, { quiet: true });
export const peekDailyDuel = () => apiFetch("/duels/daily?peek=1", { quiet: true });
export const getDailyDuelGhost = () => apiFetch("/duels/daily/ghost", { quiet: true });
export const sendDailyDuelRun = (log) => apiFetch("/duels/daily/run", { method: "POST", body: JSON.stringify({ log }) });
export const getDailySharing = () => apiFetch("/duels/daily/sharing", { quiet: true });
export const setDailySharing = (on) => apiFetch("/duels/daily/sharing", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* POST /duels/open/:code/rematch { with } -> { id, board, seed, endsAt }
   (D2): a plain duel between the maker and a taker of an open duel, on
   a fresh text, friends or not. */
export const rematchOpenDuel = (code, who) => apiFetch(`/duels/open/${enc(code)}/rematch`, { method: "POST", body: JSON.stringify({ with: who }) });
/* POST /duels/open/:code/pass -> { code, board, seed, endsAt, made } (D4):
   your counted run on an open duel becomes your own open duel on the same
   text, with your speed and your log; asking twice answers the same duel. */
export const passOpenDuel = (code) => apiFetch(`/duels/open/${enc(code)}/pass`, { method: "POST" });
export const getOpenDuel = (code) => apiFetch(`/duels/open/${enc(code)}`, { quiet: true });
/* GET /duels/open/:code/ghost -> { log, wpm, board, seed } (part two):
   the maker's run, raced as a second cursor; `log` is null for a duel
   made before logs were kept. */
export const getOpenDuelGhost = (code) => apiFetch(`/duels/open/${enc(code)}/ghost`, { quiet: true });
/* Replays from the duel record (release 583): the two runs of a duel, to
   play back together, in the live replay's shape. GET /duels/:id/replay
   for a friends' duel; GET /duels/open/:code/replay?with=<handle> for an
   open duel, `with` naming the challenger when you made it. 404 when there
   is none, or either of the two turned off Let others replay my races. */
export const getDuelReplay = (id) => apiFetch(`/duels/${enc(id)}/replay`, { quiet: true });
export const getOpenDuelReplay = (code, withHandle) =>
  apiFetch(`/duels/open/${enc(code)}/replay${withHandle ? `?with=${enc(withHandle)}` : ""}`, { quiet: true });
/* Whether the account service knows best of three and rematches (open
   duels, part two): one that does answers a code that is no duel with
   its own 404; an older one does not know the route. Asked once. */
let partTwo = null;
export function duelsPartTwo() {
  return (partTwo ||= apiFetch("/duels/open/AAAA-AAAA/ghost", { quiet: true })
    .then(() => true, (e) => !!e && e.status === 404 && !notReady(e)));
}
export const sendOpenRun = (code, log, count) => apiFetch(`/duels/open/${enc(code)}/run`, { method: "POST", body: JSON.stringify({ log, count: count !== false }) });
