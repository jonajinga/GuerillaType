/* The live races' routes of the account API (workers/api/src/live/
   routes.ts; plans/duels-and-live-races.md, B13), as functions, with the
   socket's address. Every request goes through apiFetch in net/api.js.
   Only the pages and parts that exist in builds with accounts import
   this. A service that answers 404 to any of them has live races off,
   and callers fall back to the recorded duel. */

import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* GET /live/status -> { on: true }; 404 while live races are off. */
export const getLiveStatus = () => apiFetch("/live/status", { quiet: true });
/* GET /live/today -> { today, on }: races begun today (UTC), and the code
   of a race under way that is open to watch, or null (release 537). */
export const getLiveToday = () => apiFetch("/live/today", { quiet: true, anonymous: true });
/* Online now (release 539): GET /live/online -> { on, more, people:
   [{ handle, pic, rankNo, wpm, friend, race }] }, and its two switches,
   Show me as online and Let anyone challenge me. */
/* Race now (release 540): POST /live/now { wpm? } -> { code, joined, startsAt },
   and GET /live/now/<code> -> { board, seed, startsAt, recs }. `wpm` is this
   browser's own average, used only to match when the service has none. */
export const raceNow = (wpm) => apiFetch("/live/now", { method: "POST", body: JSON.stringify(Number.isFinite(Number(wpm)) && Number(wpm) > 0 ? { wpm: Math.round(Number(wpm)) } : {}) });
export const getRaceNow = (code) => apiFetch(`/live/now/${enc(code)}`, { quiet: true });
/* GET /live/now/<code>/track -> { racers: [{ handle, pic, rankNo, state,
   earlier, wpm, acc, ms }] } (the open track): the other people on this
   race's text, each typing, done, or out. */
export const getRaceTrack = (code) => apiFetch(`/live/now/${enc(code)}/track`, { quiet: true });
/* Race this (release 546): POST /live/past/<code> { round } -> { code,
   startsAt }, a race of your own on a past race's text; and Races to
   watch, GET /live/recent -> { races: [{ code, round, board, endedAt, n,
   wpm, racers: [{ handle, pic }] }] }. */
export const racePast = (code, round) => apiFetch(`/live/past/${enc(code)}`, { method: "POST", body: JSON.stringify(Number.isInteger(round) ? { round } : {}) });
export const getRecentRaces = () => apiFetch("/live/recent", { quiet: true });
/* Race again with these people (release 547): POST /live/again/<code>
   { round } -> { code, asked }, a new room, every other signed-in racer
   of that round asked at once. */
export const raceAgainWith = (code, round) => apiFetch(`/live/again/${enc(code)}`, { method: "POST", body: JSON.stringify(Number.isInteger(round) ? { round } : {}) });
export const getOnline = () => apiFetch("/live/online", { quiet: true });
/* Race me (release 548): GET /live/online/<handle> -> { online, race }. */
export const getOnlineOne = (handle) => apiFetch(`/live/online/${enc(handle)}`, { quiet: true });
/* The daily race (release 542): GET /live/daily -> { at, state, code, here },
   and its reminder's switch. */
export const getDailyRace = () => apiFetch("/live/daily", { quiet: true });
export const getDailySwitch = () => apiFetch("/live/daily-switch", { quiet: true });
export const setDailySwitch = (on) => apiFetch("/live/daily-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
export const getOnlineSwitch = () => apiFetch("/live/online-switch", { quiet: true });
export const setOnlineSwitch = (on) => apiFetch("/live/online-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* Race now without an account (release RR7; live/solo-race.js):
   POST /live/guest-race { wpm?, not?, token? } -> { note, key, board, seed,
   recs }, POST /live/guest-race/run { note, log } -> { ok, wpm, acc, ms,
   place, of }; and the switch Let visitors race my recordings. */
export const startGuestRace = ({ wpm, not = [], token = "" } = {}) => apiFetch("/live/guest-race", { method: "POST", body: JSON.stringify({ ...(Number(wpm) > 0 ? { wpm: Math.round(Number(wpm)) } : {}), ...(not.length ? { not } : {}), ...(token ? { token } : {}) }) });
export const sendGuestRun = (note, log) => apiFetch("/live/guest-race/run", { method: "POST", body: JSON.stringify({ note, log }) });
export const getVisitorsSwitch = () => apiFetch("/live/visitors-switch", { quiet: true });
export const setVisitorsSwitch = (on) => apiFetch("/live/visitors-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* The record, Typing Race's ghost (games/race-record.js): POST /live/record
   { not? } -> { key, text, rec: { handle, wpm, ms, log, mine } | null }. */
export const getRecord = (not = []) => apiFetch("/live/record", { method: "POST", quiet: true, body: JSON.stringify(not.length ? { not } : {}) });
/* Between races (S5): GET /live/mine?since=<start of the local day> ->
   { last: [{ n, wpm }], today }, the averages of your last 10, 25 and 50
   races (the larger only once you have them) and today's count. */
export const getMyRaces = (since) => apiFetch(`/live/mine${since ? `?since=${enc(since)}` : ""}`, { quiet: true });
/* Open races (release 549): the list, the lobby's Open race and Make my races open. */
export const getOpenRaces = () => apiFetch("/live/open", { quiet: true });
export const getRoomOpen = (code) => apiFetch(`/live/race/${enc(code)}/open`, { quiet: true });
/* PUT /live/race/<code>/board { board } -> { board } (release 990): the
   maker sets the race's length in its room, before the first start. */
export const setRoomBoard = (code, board, g) => apiFetch(`/live/race/${enc(code)}/board`, { method: "PUT", body: JSON.stringify(g ? { board, g } : { board }) });
/* POST /live/guest-make { token? } -> { code, token, handle, expiresAt }:
   a race made with no account, and the token of the visit that made it.
   `token` is the contact form's check, sent when the service asks. */
export const makeGuestRace = (token = "") => apiFetch("/live/guest-make", { method: "POST", quiet: true, anonymous: true, body: JSON.stringify(token ? { token } : {}) });
export const setRoomOpen = (code, on) => apiFetch(`/live/race/${enc(code)}/open`, { method: "PUT", body: JSON.stringify({ on: !!on }) });
export const getOpenSwitch = () => apiFetch("/live/open-switch", { quiet: true });
export const setOpenSwitch = (on) => apiFetch("/live/open-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
export const getChallengeSwitch = () => apiFetch("/live/challenge-switch", { quiet: true });
export const setChallengeSwitch = (on) => apiFetch("/live/challenge-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* POST /live/race { code, kind: "duel", seats: 2 } -> { code, kind, seats, board }:
   the room for an open duel's code. */
export const makeLiveRace = (code) => apiFetch("/live/race", { method: "POST", body: JSON.stringify({ code, kind: "duel", seats: 2 }) });
/* The same call for a group race (L4): up to eight seats, started by its maker. */
export const makeLiveGroup = (code) => apiFetch("/live/race", { method: "POST", body: JSON.stringify({ code, kind: "group", seats: 8 }) });
/* POST /live/race/<code>/ask { to } -> { ok }: one inbox notice to a friend. */
export const askLiveRace = (code, to) => apiFetch(`/live/race/${enc(code)}/ask`, { method: "POST", body: JSON.stringify({ to }) });
/* Not now, from the one asked (social/ask-line.js): the race's lobby hears their name. */
export const declineRace = (code) => apiFetch(`/live/race/${enc(code)}/decline`, { method: "POST", body: "{}", quiet: true });
/* GET /live/race/<code> -> { open, kind, state, seats, cap, here, watching, watch } */
/* GET /codes/<code> -> { kind, maker, board, state, cap, seats } or
   { kind: null } (release 995): what a code is and who is in it, for the
   page behind its link. The asker's own session is sent, so that nobody
   they have a block with is listed. */
export const getCode = (code) => apiFetch(`/codes/${enc(code)}`, { quiet: true });
export const getLiveFacts = (code, { mine = false } = {}) => apiFetch(`/live/race/${enc(code)}`, { quiet: true, anonymous: !mine });
/* POST /live/race/<code>/run { log, g? } -> { ok, wpm, acc, ms }; `g` is a
   guest's token (L3), for a signed-out visit. */
export const sendLiveRun = (code, log, g) => apiFetch(`/live/race/${enc(code)}/run`, { method: "POST", quiet: true, body: JSON.stringify(g ? { log, g } : { log }) });
/* POST /live/guest { code } -> { token, handle, expiresAt } (L3): a codename
   the service makes for a signed-out visit, and a token good for two hours
   for that room. 404 when the room is not open; 429 daily_limit past the
   day's joins for a signed-out browser. */
export const joinLiveAsGuest = (code, token = "") => apiFetch("/live/guest", { method: "POST", quiet: true, anonymous: true, body: JSON.stringify(token ? { code, token } : { code }) });

/* GET and PUT /live/watch -> { on } (L5, release 482): Let others watch my
   races, on from the start; off, every room the person makes starts closed
   to watching. */
export const getLiveWatch = () => apiFetch("/live/watch", { quiet: true });
export const setLiveWatch = (on) => apiFetch("/live/watch", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* GET and PUT /live/replay-switch -> { on } (release 483): Let others replay
   my races, on from the start; off, the person's cursor and log are left
   out of replays other people watch. */
export const getLiveReplaySwitch = () => apiFetch("/live/replay-switch", { quiet: true });
export const setLiveReplaySwitch = (on) => apiFetch("/live/replay-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* GET and PUT /live/names-switch -> { on } (release 484): Show my codename
   on others' result cards, on from the start; off, the person's row in
   another person's replay, and in the video of it, reads "A racer" with no
   picture. */
export const getLiveNamesSwitch = () => apiFetch("/live/names-switch", { quiet: true });
export const setLiveNamesSwitch = (on) => apiFetch("/live/names-switch", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* GET /live/replay/<code>?round=N&g=<token> -> the replay of a finished
   race: { code, round, rounds, kind, board, seed, endedAt, racers }, or a
   404 when there is none, or it was not open to this person (release 483;
   B4a). Quiet: a page that asks only to see whether there is one. */
export function getLiveReplay(code, { round, guestToken } = {}) {
  const q = [];
  if (round) q.push(`round=${enc(round)}`);
  if (guestToken) q.push(`g=${enc(guestToken)}`);
  return apiFetch(`/live/replay/${enc(code)}${q.length ? "?" + q.join("&") : ""}`, { quiet: true });
}
/* The same, only the rounds that may be replayed: { rounds }. */
export function getLiveReplayRounds(code, guestToken) {
  return apiFetch(`/live/replay/${enc(code)}?list=1${guestToken ? `&g=${enc(guestToken)}` : ""}`, { quiet: true });
}

/* The socket's address; a guest's token rides on it. `watchOnly` (L5) is a
   signed-out visitor who only watches: no token, no seat, no guest join. */
export function liveSocketUrl(code, guestToken, watchOnly = false) {
  const meta = document.querySelector('meta[name="gt-api"]');
  const base = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws");
  return `${base}/live/race/${enc(code)}${guestToken ? `?g=${enc(guestToken)}` : watchOnly ? "?w=1" : ""}`;
}

/* Why a call failed, in the site's words. */
export function liveErrorText(e) {
  if (e && e.code === "daily_limit") return e.message || "You have made all the live races a day allows. Try again tomorrow.";
  if (e && e.offline) return "The service could not be reached. Check your connection and try again.";
  return (e && e.message) || "That did not work. Try again.";
}
