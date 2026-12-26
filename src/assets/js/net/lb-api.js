/* The leaderboard routes of the account API, as functions.

   A file of its own rather than more lines in net/api.js, but not a
   second door: every call below goes through apiFetch, so the one place
   that knows about credentials, the API origin and what a 401 means is
   still net/api.js. This file only knows the shapes of the routes
   (workers/api/src/lb/routes.ts and social/routes.ts; the contract is
   written down in the design under "Unit 1 as built").

   Nothing here is loaded in a build without accounts. The practice page
   calls it only for a signed-in person who opened a ranked run, the
   Ranked runs page only for a signed-in person, and the leaderboards
   page on open, for everyone: signed out, that is the public board,
   with no cookie (plans/quiet.md, section 7, answer 2). */

import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* POST /lb/ticket -> { ticket, seed, board, period, issuedAt, expiresAt }.
   Asked for when the person opens a ranked run, which begins at once:
   a ticket lives ten minutes and its age is checked against the length
   of the run.
   `comp`, a competition's code, when the run is typed in one: the ticket
   puts the person in, and the answer gains comp: { code, texts, best }. */
export const getTicket = (board, comp) =>
  apiFetch("/lb/ticket", { method: "POST", body: JSON.stringify(comp ? { board, comp } : { board }) });

/* POST /comp -> { code, name, texts, endsAt }: a competition, made in one
   press with its maker in it (plans/competing.md, release 5). */
export const makeCompetition = () => apiFetch("/comp", { method: "POST", body: "{}" });

/* POST /lb/submit. `log` is the base64url text of encodeLog(keylog,
   { quantum: 1 }), not deflated. `prefs` is the share mask, always 0 for
   a ranked run. A refused run is a 200 with accepted: false; problems
   with the ticket are HTTP errors (ApiError with .code). */
export const submitRun = ({ ticket, log, claimed, board, layout }) =>
  apiFetch("/lb/submit", { method: "POST", body: JSON.stringify({ ticket, log, claimed, board, prefs: 0, ...(layout ? { layout } : {}) }) });

/* GET /lb/:board. `quiet` because a board is readable signed out, and a
   401 here (friends=1 after the session ended elsewhere) must not send
   the person through the sign-out path from a page that is only
   reading. `anonymous` asks without credentials: a quote's board after a
   quote run, or in the reader (release 37), is asked for without a
   cookie, as a board's spread is. */
export function getBoard(board, { period, friends, layout, near, anonymous } = {}) {
  const q = new URLSearchParams();
  if (period) q.set("period", period);
  if (layout) q.set("layout", layout);
  if (friends) q.set("friends", "1");
  if (near) q.set("near", "1");
  const qs = q.toString();
  return apiFetch(`/lb/${enc(board)}${qs ? "?" + qs : ""}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });
}

/* GET /lb/find?board=&period=&handle=&layout=&lang= -> { board, period,
   handle, found, rank, entries, total }: one codename's place on a board
   and the two places above and below it, each row as that board's own
   read draws it (workers/api/src/lb/find.ts). `board` is a board's id
   ("rating", "time-typed", "skill-fr", "service", "game:<id>",
   "seq:<id>" or a test or quote board); `period` is its own. Quiet and
   `anonymous` as getBoard is. */
export function find(board, handle, { period, layout, lang, anonymous } = {}) {
  const q = new URLSearchParams({ board, handle });
  if (period) q.set("period", period);
  if (layout) q.set("layout", layout);
  if (lang) q.set("lang", lang);
  return apiFetch(`/lb/find?${q.toString()}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });
}

/* GET /lb/hub?lang= -> { lang, now, version, boards: [{ board, period,
   total, leader: { rank, handle, wpm } | null, me? }] }: every board of
   a language at once, for the leaderboards hub (release 81). Signed out
   it is asked for without credentials, the same public answer for
   everyone; signed in, with them, for your own place and your blocks.
   An older service answers 404 (no_board). */
export const getHub = (lang, { anonymous } = {}) =>
  apiFetch(`/lb/hub?lang=${enc(lang || "en")}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* The game boards (plans/boards.md, "Game boards"; workers/api/src/lb/games.ts).
   POST /lb/games/ticket { board } -> { ticket, seed, board, day, issuedAt,
   expiresAt, posting }, or { board, posting: false } with Post my runs to
   the boards off. Asked for when a round begins. */
export const getGameTicket = (board) =>
  apiFetch("/lb/games/ticket", { method: "POST", quiet: true, body: JSON.stringify({ board }) });

/* POST /lb/games/submit { ticket, board, log, claimed, texts? } ->
   { accepted, board, period, rank, windows, computed, reason?, flags? }.
   `log` is the shell's record of the round (games/game-check.js). */
export const submitGameRound = ({ ticket, board, log, claimed, texts }) =>
  apiFetch("/lb/games/submit", { method: "POST", quiet: true, body: JSON.stringify({ ticket, board, log, claimed, ...(texts ? { texts } : {}) }) });

/* GET /lb/games/:board?window= -> { board, window, period, entries:
   [{ rank, handle, score, ms, acc, at, public, pic }], total, now,
   resetsAt, me? }. Public; signed out it goes without a cookie. */
export const getGameBoard = (board, { window: win, anonymous } = {}) =>
  apiFetch(`/lb/games/${enc(board)}${win ? `?window=${enc(win)}` : ""}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* GET /lb/games/golf-daily/camps -> { day, camps: [{ name, color,
   members: [{ handle, me, over }] }] }: today's course in each of your
   camps; `over` is null for a member with no card yet. */
export const getGolfCamps = () => apiFetch("/lb/games/golf-daily/camps", { quiet: true });

/* GET /lb/games/hub -> { now, version, boards: [{ board, period, total,
   leader: { rank, handle, score } | null, me? }] }: every game board at
   once, for the leaderboards hub and the games page. */
export const getGameHub = ({ anonymous } = {}) =>
  apiFetch("/lb/games/hub", { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* The endless runs' boards (plans/boards.md, "Endless runs";
   workers/api/src/lb/sequences.ts). POST /lb/sequences/ticket { board }
   -> { ticket, board, day, piDay, issuedAt, expiresAt, posting }, or
   { board, posting: false }. Asked for when a run begins. */
export const getSeqTicket = (board) =>
  apiFetch("/lb/sequences/ticket", { method: "POST", quiet: true, body: JSON.stringify({ board }) });

/* POST /lb/sequences/submit { ticket, board, log, claimed: { items, ms } }
   -> { accepted, board, period, rank, windows, computed, reason?, flags? }. */
export const submitSeqRun = ({ ticket, board, log, claimed }) =>
  apiFetch("/lb/sequences/submit", { method: "POST", quiet: true, body: JSON.stringify({ ticket, board, log, claimed }) });

/* GET /lb/sequences/:board?window= (Pi Day: ?year=) -> { board, window,
   period, entries: [{ rank, handle, score, ms, errors, at, public, pic }],
   total, now, resetsAt, me? }. Public. */
export const getSeqBoard = (board, { window: win, year, anonymous } = {}) =>
  apiFetch(`/lb/sequences/${enc(board)}${year ? `?year=${enc(year)}` : win ? `?window=${enc(win)}` : ""}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* GET /lb/sequences/hub -> { now, version, piDay, boards: [{ board,
   period, total, leader, me? }] }: every endless board at once. */
export const getSeqHub = ({ anonymous } = {}) =>
  apiFetch("/lb/sequences/hub", { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* GET /lb/:board/proof/:handle?period=&layout= -> { board, period,
   handle, seed, text, prefs, log, wpm, raw, acc, consistency, ms, at,
   layout }. Public. */
export const getProof = (board, handle, period, layout) =>
  apiFetch(`/lb/${enc(board)}/proof/${enc(handle)}?period=${enc(period)}${layout ? `&layout=${enc(layout)}` : ""}`, { quiet: true });

/* GET /lb/:board/spread?period= -> { board, period, layout, total,
   bands: [[wpm, count], ...] }: how a board's entries are spread across
   speeds, with nobody in it. Asked for without credentials: it is the
   same for everyone, and the run it is compared with stays in this
   browser (lb/percentile.js). */
export const getSpread = (board, period) =>
  apiFetch(`/lb/${enc(board)}/spread?period=${enc(period)}`, { quiet: true, anonymous: true });

/* GET /lb/mine -> { now, entries: [{ board, period, wpm, rank, total }] }:
   your places on every board, in the period each opens on. Signed in. */
export const getMine = () => apiFetch("/lb/mine", { quiet: true });

/* DELETE /lb/me -> { ok, removed }. Every entry and every proof. */
export const removeMyEntries = () => apiFetch("/lb/me", { method: "DELETE" });

/* POST /lb/report -> { ok }. reason: "bot" | "impossible" | "other". */
export const reportEntry = ({ board, period, handle, reason }) =>
  apiFetch("/lb/report", { method: "POST", body: JSON.stringify({ board, period, handle, reason }) });

/* POST /lb/report for a run off the boards or a public page -> { ok }: kind "page" (no id), "race" (id is
   the race's id or its room's code) or "duel" (id is the duel's id), with
   the codename of the person whose run it is. */
export const reportRun = ({ kind, id, handle, reason }) =>
  apiFetch("/lb/report", { method: "POST", body: JSON.stringify({ kind, id, handle, reason }) });

/* POST /blocks/:handle -> { ok }. Hides their entries for you and ends
   any follow between you, both ways. */
export const blockHandle = (handle) => apiFetch(`/blocks/${enc(handle)}`, { method: "POST" });

/* The rating and its seasons (release 37, rebuilt in release 578; workers/api/src/lb/rating.ts).
   GET /rating/me?season= -> { season, current, points, runs, full, place, of, placeText, kinds, best, public }.
   Signed in only: only the person sees their own rating. */
export const getMyRating = (season) =>
  apiFetch(`/rating/me${season ? `?season=${enc(season)}` : ""}`, { quiet: true });

/* GET /rating?season= -> { season, current, of, entries: [{ rank, handle, points, runs }] }.
   Only the people who turned on Show my rating are on it. */
export const getRatingBoard = (season) =>
  apiFetch(`/rating${season ? `?season=${enc(season)}` : ""}`, { quiet: true });

/* GET /rating/of?h=a&h=b (at most 12 codenames) -> { season, ratings: { [handle]: points } }.
   Only the people who are shown: a person with Show my rating off, or
   with no rated run this season, is not in `ratings`. Read by
   social/ratings-of.js for the line under a codename in races and duels. */
export const getRatingsOf = (handles) =>
  apiFetch(`/rating/of?${(handles || []).map((h) => `h=${enc(h)}`).join("&")}`, { quiet: true });

/* PUT /rating/public { on } -> { public }. The switch on Your public page. */
export const setRatingPublic = (on) =>
  apiFetch("/rating/public", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* Season honors (release 270; workers/api/src/lb/honors.ts).
   GET /honors/me -> { on, honors: [{ season, board, place, wpm }] }, your
   own, shown or not; PUT /honors/public { on } -> { on }, the switch on
   Your public page. An account service from before release 270 answers
   404, and the page stays as it was. */
export const getMyHonors = () => apiFetch("/honors/me", { quiet: true });
export const setHonorsPublic = (on) =>
  apiFetch("/honors/public", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* Most improved (release 54; workers/api/src/lb/improved.ts).
   GET /lb/improved?board= -> { board, week, now, resetsAt, need, weeksBefore, top,
   entries: [{ rank, handle, gain }], me?, version }. Public, like a board:
   signed in it adds `me`, your own runs, best, average, gain and place,
   seen by you alone. An account service from before release 54 answers
   404. */
export const getImproved = (board) =>
  apiFetch(`/lb/improved?board=${enc(board)}`, { quiet: true });

/* The weekly typing hour (release 63; workers/api/src/lb/hour.ts).
   GET /lb/hour -> { version, now, week, state, opensAt, closesAt, lastStartAt, nextOpensAt,
   seed, top, listMin, results: { week, opensAt, closesAt, total, entries: [{ rank, handle, wpm, acc }] }, me? }.
   Public: `seed` only while the hour is open; `results` is the latest
   hour that has closed. Signed in it adds `me`. An account service
   from before release 63 answers 404. */
export const getHour = () => apiFetch("/lb/hour", { quiet: true });
/* Weekly leagues (release 55; workers/api/src/lb/leagues.ts).
   GET /leagues -> { week, now, resetsAt, up, down, size, min, version,
   signedIn, on, level?, moved?: { dir, from } | null, board?: { members,
   listed, entries: [{ rank, handle, speed, move, me? }] } | null }.
   Signed out it is the rules only. PUT /leagues { on } joins or leaves,
   and answers the same. An account service from before release 55
   answers 404. */
export const getLeagues = () => apiFetch("/leagues", { quiet: true });
export const setLeagues = (on) =>
  apiFetch("/leagues", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* Time typed and Skill (release 88; workers/api/src/lb/time-skill.ts).
   GET /lb/time-typed?period= -> { board, period, window, entries: [{ rank,
   handle, ms, runs, public, pic }], total, now, resetsAt, version, me?,
   why? }: time typed in replayed runs, in the window running now.
   GET /lb/skill?lang=&layout= -> { board, lang, layout, entries: [{ rank,
   handle, xp, wpm, level, layout, public, pic }], total, now, version,
   me?, mine? }: measured speed from replayed ranked runs, highest first (xp is the sum stored with it, not shown). Each is public and
   asked for without credentials signed out, as a board is. An account
   service from before release 88 answers 404 (no_board). */
export const getTimeTyped = (period, { anonymous } = {}) =>
  apiFetch(`/lb/time-typed${period ? `?period=${enc(period)}` : ""}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });
export const getSkill = (lang, layout, { anonymous } = {}) =>
  apiFetch(`/lb/skill?lang=${enc(lang || "en")}${layout ? `&layout=${enc(layout)}` : ""}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });

/* Starred leaderboards (release 95; workers/api/src/lb/stars.ts).
   PUT /lb/stars { boards } -> { boards }: the boards this person starred,
   kept by the service only while Starred boards reset is on. */
export const putStars = (boards) =>
  apiFetch("/lb/stars", { method: "PUT", body: JSON.stringify({ boards }) });

/* POST /comp/<code>/leave -> { left }: the person's row in a competition
   goes, and their score there with it. */
export const leaveCompetition = (code) => apiFetch(`/comp/${enc(code)}/leave`, { method: "POST", body: "{}" });

/* A competition for someone with no account (release 6; the service's
   comp/guests.ts). `token` is the guest's, kept by this browser alone
   (lb/comp-guest.js). `check` is the answer to the contact form's check,
   sent when the service asked for it (lb/comp-guest.js, withCheck).
   POST /comp/guest-make -> { code, name, texts, endsAt, token, handle }
   POST /comp/<code>/guest-ticket { token?, board } -> { token, handle, note, name, texts, best, expiresAt, lines? }
   POST /comp/<code>/guest-run { token, note, log } -> { accepted, reason?, computed?, comp? } */
export const makeGuestCompetition = (check) => apiFetch("/comp/guest-make", { method: "POST", quiet: true, body: JSON.stringify(check ? { check } : {}) });
export const guestTicket = (code, { board, token, check }) =>
  apiFetch(`/comp/${enc(code)}/guest-ticket`, { method: "POST", quiet: true, body: JSON.stringify({ board, ...(token ? { token } : {}), ...(check ? { check } : {}) }) });
export const guestRun = (code, { token, note, log }) =>
  apiFetch(`/comp/${enc(code)}/guest-run`, { method: "POST", body: JSON.stringify({ token, note, log }) });
