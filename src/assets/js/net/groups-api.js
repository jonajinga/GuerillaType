/* The camp (a friend group, release 39; camps since release camps), feed, study partner and books together routes of
   the account API, as functions (workers/api/src/social/groups.ts,
   feed.ts, partners.ts and together.ts; release 39), the group race's
   (group-races.ts, release 41e), reading together's (group-readings.ts,
   release 66), and the bracket's and relay's (bracket.ts and relay.ts,
   release 68).

   Every call goes through apiFetch in net/api.js. Only pages that exist
   in builds with accounts import this, and only while somebody is
   signed in. Reads are `quiet`, as the inbox's are. */

import { apiFetch } from "./api.js";
import { MIN_MEMBERS } from "../social/group-league.js";

const enc = encodeURIComponent;

/* GET /groups -> { groups, invites, week } */
export const getGroups = () => apiFetch("/groups", { quiet: true });
/* POST /groups -> { id, name } */
export const makeGroup = () => apiFetch("/groups", { method: "POST" });
/* DELETE /groups/:id -> { ok, to? }: leave a camp, or close one that
   nobody else is in. `pass`: the camp you keep goes to another member,
   `to`, as you leave. */
export const leaveGroup = (id, pass = false) => apiFetch(`/groups/${enc(id)}${pass ? "?pass=1" : ""}`, { method: "DELETE" });
/* POST /groups/:id/invite { to } -> { ok } */
export const inviteTo = (id, to) => apiFetch(`/groups/${enc(id)}/invite`, { method: "POST", body: JSON.stringify({ to }) });
/* POST /groups/:id/join -> { ok } */
export const joinGroup = (id) => apiFetch(`/groups/${enc(id)}/join`, { method: "POST" });
/* DELETE /groups/:id/members/:handle -> { ok } */
export const removeMember = (id, handle) => apiFetch(`/groups/${enc(id)}/members/${enc(handle)}`, { method: "DELETE" });
/* PUT /groups/time { secs, runs?, best? } -> { ok, kept }: a number, or
   the week camps.js memberWeek counts (camps, with runs and best) */
export const putWeekTime = (week, keepalive = false) => apiFetch("/groups/time", { method: "PUT", body: JSON.stringify(typeof week === "number" ? { secs: week } : week), quiet: true, keepalive });
/* Camps: PUT /groups/:id/color { color } -> { ok, color }: the maker only */
export const setCampColor = (id, color) => apiFetch(`/groups/${enc(id)}/color`, { method: "PUT", body: JSON.stringify({ color }) });
/* Camps: PUT /groups/counting { on } -> { ok, on }: Count me in camp totals */
export const setCounting = (on) => apiFetch("/groups/counting", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* Group races (release 41e; workers/api/src/social/group-races.ts). */
/* POST /groups/:id/race -> the race: the group's maker starts one */
export const startRace = (id) => apiFetch(`/groups/${enc(id)}/race`, { method: "POST" });
/* GET /groups/races -> { races: [{ group: { id, name, mine, size }, race }] } */
export const getRaces = () => apiFetch("/groups/races", { quiet: true });
/* GET /group-races/:id -> the race */
export const getRace = (id) => apiFetch(`/group-races/${enc(id)}`, { quiet: true });
/* POST /group-races/:id/run { log } -> the race, with your speed */
export const sendRaceRun = (id, log) => apiFetch(`/group-races/${enc(id)}/run`, { method: "POST", body: JSON.stringify({ log }) });

/* Group reading schedules (release 66; workers/api/src/social/group-readings.ts). */
/* GET /groups/readings -> { readings: [{ group: { id, name, mine, size }, reading, marks }] } */
export const getReadings = () => apiFetch("/groups/readings", { quiet: true });
/* POST /groups/:id/reading { book, chapters, starts } -> the reading: the group's maker starts one */
export const startReading = (id, book, chapters, starts) => apiFetch(`/groups/${enc(id)}/reading`, { method: "POST", body: JSON.stringify({ book, chapters, starts }) });
/* DELETE /groups/:id/reading -> { ok }: the maker stops it */
export const stopReading = (id) => apiFetch(`/groups/${enc(id)}/reading`, { method: "DELETE" });
/* PUT /groups/reading/progress { book, ch, done } -> { ok, kept } */
export const putReadingProgress = (book, ch, done) => apiFetch("/groups/reading/progress", { method: "PUT", body: JSON.stringify({ book, ch, done }), quiet: true });
/* Group against group (release 67; workers/api/src/social/group-league.ts). */
/* GET /groups/league -> { week, resetsAt, min, groups: [{ name, score, place, yours? }], made: [{ id, name, on, named, enough, place }] } */
export const getLeague = () => apiFetch("/groups/league", { quiet: true });
/* PUT /groups/:id/league { on } -> the same: the group's maker only */
export const setLeague = (id, on) => apiFetch(`/groups/${enc(id)}/league`, { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* POST /groups/:id/name -> the same: a new generated name, until the group first enters */
export const renameGroup = (id) => apiFetch(`/groups/${enc(id)}/name`, { method: "POST" });
/* Brackets and relays (release 68; workers/api/src/social/bracket.ts
   and relay.ts). */
/* GET /groups/:id/bracket -> { group, bracket } */
export const getBracket = (id) => apiFetch(`/groups/${enc(id)}/bracket`, { quiet: true });
/* POST /groups/:id/bracket { handicap } -> { group, bracket }: the maker starts one */
export const startBracket = (id, handicap) => apiFetch(`/groups/${enc(id)}/bracket`, { method: "POST", body: JSON.stringify({ handicap: !!handicap }) });
/* POST /brackets/:id/leave -> { group, bracket } */
export const leaveBracket = (id) => apiFetch(`/brackets/${enc(id)}/leave`, { method: "POST" });
/* GET /bracket-matches/:id -> the duel */
export const getBracketMatch = (id) => apiFetch(`/bracket-matches/${enc(id)}`, { quiet: true });
/* POST /bracket-matches/:id/run { log, avg? } -> the duel, with your numbers */
export const sendBracketRun = (id, log, avg) => apiFetch(`/bracket-matches/${enc(id)}/run`, { method: "POST", body: JSON.stringify(avg ? { log, avg } : { log }) });
/* GET /groups/:id/relay -> { group, relay } */
export const getGroupRelay = (id) => apiFetch(`/groups/${enc(id)}/relay`, { quiet: true });
/* POST /groups/:id/relay -> { group, relay }: the maker starts one */
export const startRelay = (id) => apiFetch(`/groups/${enc(id)}/relay`, { method: "POST" });
/* POST /relays/:id/leave -> { group, relay } */
export const leaveRelay = (id) => apiFetch(`/relays/${enc(id)}/leave`, { method: "POST" });
/* GET /relays/:id -> the relay, with `open` and `part` when it is your turn */
export const getRelay = (id) => apiFetch(`/relays/${enc(id)}`, { quiet: true });
/* POST /relays/:id/run { log } -> the relay, with your part's time */
export const sendRelayRun = (id, log) => apiFetch(`/relays/${enc(id)}/run`, { method: "POST", body: JSON.stringify({ log }) });
/* A shared boss (release 69; workers/api/src/social/shared-boss.ts). */
/* GET /groups/:id/boss -> { group, perMember, runCap, minMembers, firstWeek, wins, boss } */
export const getBoss = (id) => apiFetch(`/groups/${enc(id)}/boss`, { quiet: true });
/* POST /groups/:id/boss { boss } -> the same: the group's maker starts one */
export const startBoss = (id, boss) => apiFetch(`/groups/${enc(id)}/boss`, { method: "POST", body: JSON.stringify({ boss }) });
/* DELETE /groups/:id/boss -> the same, with no boss: the maker stops it */
export const stopBoss = (id) => apiFetch(`/groups/${enc(id)}/boss`, { method: "DELETE" });

/* GET /feed -> { events, prefs } */
export const getFeed = () => apiFetch("/feed", { quiet: true });
/* PUT /feed/prefs { share?, best?, book?, badge? } -> { prefs } */
export const putFeedPrefs = (prefs) => apiFetch("/feed/prefs", { method: "PUT", body: JSON.stringify(prefs) });
/* POST /feed { kind, ... } -> { ok } */
export const shareEvent = (event) => apiFetch("/feed", { method: "POST", body: JSON.stringify(event), quiet: true });
/* DELETE /feed/:id -> { ok } */
export const deleteEvent = (id) => apiFetch(`/feed/${enc(id)}`, { method: "DELETE" });

/* Study partners (F9): GET /partner -> { partner, asks, asking } */
export const getPartner = () => apiFetch("/partner", { quiet: true });
/* POST /partner { to } -> { ok, joined }: ask, or say yes to one who asked */
export const askPartner = (to) => apiFetch("/partner", { method: "POST", body: JSON.stringify({ to }) });
/* DELETE /partner/:handle -> { ok }: end, decline or take back */
export const endPartner = (handle) => apiFetch(`/partner/${enc(handle)}`, { method: "DELETE" });
/* PUT /partner/day { day } -> { ok, kept }: this device typed on `day`, its own date */
export const putPartnerDay = (day) => apiFetch("/partner/day", { method: "PUT", body: JSON.stringify({ day }), quiet: true });

/* Books together (F10): GET /together -> { books } */
export const getTogether = () => apiFetch("/together", { quiet: true });
/* POST /together { book, to } -> { id } */
export const askTogether = (book, to) => apiFetch("/together", { method: "POST", body: JSON.stringify({ book, to }) });
/* POST /together/:id/join -> { ok } */
export const joinTogether = (id) => apiFetch(`/together/${enc(id)}/join`, { method: "POST" });
/* DELETE /together/:id -> { ok }: leave, decline or take back */
export const leaveTogether = (id) => apiFetch(`/together/${enc(id)}`, { method: "DELETE" });
/* PUT /together/progress { book, ch, whole, done } -> { ok, kept }.
   `whole` and `done` (release 62): when this profile last typed a whole
   chapter of the book, and all of it, ISO times or null. */
export const putTogetherProgress = (book, ch, whole = null, done = null) =>
  apiFetch("/together/progress", { method: "PUT", body: JSON.stringify({ book, ch, whole, done }), quiet: true });

/* An account service from before release 39: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";

/* An ApiError from these routes, as a sentence. */
export function groupErrorText(err) {
  if (err && err.offline) return "The account service could not be reached. Check the connection and try again.";
  if (notReady(err)) return "This is not ready yet. Try again later.";
  switch (err && err.code) {
    case "daily_limit": return "You can send 20 a day. Try again tomorrow.";
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again to use camps.";
    case "not_found": return "That camp is gone.";
    default: return (err && err.message) || "The server did not answer as expected, so that did not go through. Try again in a minute.";
  }
}

/* An ApiError from the reading routes (release 66), as a sentence. */
export function readingErrorText(err) {
  if (notReady(err)) return "Reading together is not ready yet. Try again later.";
  switch (err && err.code) {
    case "open": return "This camp is already reading a book.";
    case "alone": return "Reading together needs two people. Invite a friend first.";
    case "bad_start": return "The first chapter opens this week or next. Choose again.";
    case "not_owner": return "Only the person who made the camp can do that.";
    default: return groupErrorText(err);
  }
}

/* An ApiError from the bracket routes (release 68), as a sentence. A
   service from before release 68 knows none of them. */
export function bracketErrorText(err) {
  if (notReady(err)) return "Brackets are not ready yet. Try again later.";
  switch (err && err.code) {
    case "open": return "This camp already has a bracket under way.";
    case "alone": return "A bracket needs two people. Invite a friend first.";
    case "typed": return "You have already typed this duel.";
    case "ended": return (err && err.message) || "This duel is over.";
    case "no_average": return "A handicap bracket needs your average. Type a few tests first.";
    case "not_owner": return "Only the person who made the camp can start a bracket.";
    /* "That bracket is gone." or "That camp is gone." */
    case "not_found": return (err && err.message) || "That bracket is gone.";
    default: return groupErrorText(err);
  }
}

/* An ApiError from the group league routes, as a sentence. An account
   service from before release 67 answers 404 to every one. */
export function leagueErrorText(err) {
  if (notReady(err)) return "The camp league is not ready yet. Try again later.";
  switch (err && err.code) {
    case "too_small": return `A camp needs at least ${MIN_MEMBERS} members to enter. Invite more friends first.`;
    case "named": return "The name stays once the camp has entered the camp league.";
    case "not_owner": return "Only the person who made the camp can do that.";
    default: return groupErrorText(err);
  }
}

/* An ApiError from the relay routes (release 68), as a sentence. */
export function relayErrorText(err) {
  if (notReady(err)) return "Relays are not ready yet. Try again later.";
  switch (err && err.code) {
    case "open": return "This camp already has a relay under way.";
    case "alone": return "A relay needs two people. Invite a friend first.";
    case "not_turn": return "It is not your turn.";
    case "ended": return "This relay has ended.";
    case "not_owner": return "Only the person who made the camp can start a relay.";
    case "not_found": return (err && err.message) || "That relay is gone.";
    default: return groupErrorText(err);
  }
}

/* An ApiError from the group race routes, as a sentence. */
export function raceErrorText(err) {
  switch (err && err.code) {
    case "open": return "This camp already has a race open.";
    case "alone": return "A race needs two people. Invite a friend first.";
    case "typed": return "You have already typed this race.";
    case "ended": return "This race has ended.";
    /* "That race is gone." or, starting one, "That camp is gone." */
    case "not_found": return (err && err.message) || "That race is gone.";
    default: return groupErrorText(err);
  }
}

/* An ApiError from the shared boss routes (release 69), as a sentence.
   An account service from before release 69 knows none of them. */
export function bossErrorText(err) {
  if (notReady(err)) return "Shared bosses are not ready yet. Try again later.";
  switch (err && err.code) {
    case "open": return "This camp already has a boss. Stop it to start another.";
    case "alone": return "A boss needs two people. Invite a friend first.";
    case "bad_boss": return "Choose a boss from the list.";
    case "not_owner": return "Only the person who made the camp can do that.";
    case "not_found": return "That camp is gone.";
    default: return groupErrorText(err);
  }
}
