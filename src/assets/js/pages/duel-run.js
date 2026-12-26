/* A duel on the practice page: /practice/?duel=<id> (release 35;
   plans/boards.md, R7 and R8), and a group race: /practice/?grouprace=<id>
   (release 41e). Both are a text the account service picked, typed once
   and replayed by it, so they share this runner; what differs (where
   the text comes from, where the run goes, and every sentence) is the
   kind's own (DUEL and GROUP_RACE, below). So are a bracket's duel,
   /practice/?bracket=<id>, and a relay's part, /practice/?relay=<id>
   (release 68, BRACKET and RELAY): a relay's text is only your part of
   it (social/relay.js partsOf), the slice the service replays. And the
   duel of the day, /practice/?dailyduel=1 (release 418, DAILY): the
   daily text typed against one counted run of today's daily board.

   Loaded by practice-boot.js only when the address asks for a duel or a
   group race, in place of pages/ranked-run.js, and driven by the same
   few hooks: the text comes from the account service, the settings are
   the default ones a ranked run uses, Pause is off, and the results
   card gets one block of its own.

   The text is a fresh one the account service picked when the duel or
   the race began (a seed for engine/ranked.js on its board), the same
   for everyone in it, or, for a duel on a friend's run of a quote
   (release 41b, Duel on this text), that quote, from its own board.
   Each types it once: the first run typed to the end is sent as its
   keystroke log, which the service replays to find the numbers it keeps
   (workers/api/src/social/replay.ts). Typing it is the choice to send
   it, so the card sends it at once and says so. A run stopped or left
   short is not sent, and it can be typed again.

   Signed out, or in a build without accounts, nothing is asked: the
   panel says what a duel or a race needs. */

import { rankedText, boardSpec, boardPlainLetters, isQuoteBoard } from "../engine/ranked.js";
import { openShare, reportLink } from "../social/duel-share.js";
import { verifyRun } from "../engine/verify.js";
import { encodeLog, toBase64Url, decodeLog, fromBase64Url } from "../share/codec.js";
import { RACE_ENGINE } from "../lb/boards.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";
import { placeText } from "../social/group-race.js";
import { sharesLine, verdictLine, replayNote } from "../social/handicap.js";
import { earnedLine } from "../social/shared-achievements.js";
import { icon } from "../util/icons.js";
import { roundName } from "../social/bracket.js";
import { partsOf, timeText } from "../social/relay.js";
import { seriesLine, roundLine } from "../social/best-of.js";
import { codenameText, setCodename, PROVEN } from "../social/rank-tag.js";
import { ownStanding } from "../social/own-standing.js";
import { placeList, placeTwo } from "../social/place-list.js";
import { judgeTimes } from "../engine/places.js";
import { duelVerdict, sideOf } from "../social/duel-verdict.js";
import { ratingFor, wantRatings } from "../social/ratings-of.js";
import { raceKindOf } from "../engine/rating.js";
import { verifiedMark } from "../lb/verified.js";
import { whenText } from "../lb/countdown.js";
import { browserAverage } from "../social/my-average.js";

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
/* What keeps a run from counting (workers/api/src/social/replay.ts). */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed"]);
const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
/* The length of a duel's text, from its board (10, 25, 50 or 100 words;
   25 when the board has no count of its own). A quote's own board
   (release 476, D9) has the quote's own count, once its frozen text is
   loaded, which a run's page does before it names the test. */
const wordsOfBoard = (board) => {
  try { if (isQuoteBoard(board)) return rankedText(board, 0).split(" ").length; } catch { /* the quote is not loaded: the usual count */ }
  const sp = boardSpec(board);
  return (sp && sp.words) || 25;
};
/* What the line above the text calls the test: "25 words", or for a quote
   "Quote, 37 words". */
const testOfDuel = (d) => `${/^q-/.test(String((d && d.board) || "")) ? "Quote, " : ""}${wordsOfDuel(d)} words`;
/* A duel made from a run just typed (D5) carries its text: a string of
   the site's own lowercase words that the service built itself, from
   numbers it checked against its own list. It is typed as it is, once
   it matches this strict pattern, and its count is its words'. Any
   other duel's text is its board's own for its seed. */
const DUEL_TEXT = /^[a-z]+( [a-z]+){9,99}$/;
const textOfDuel = (d) => {
  if (d.text === undefined || d.text === null) return rankedText(d.board, d.seed);
  if (typeof d.text !== "string" || !DUEL_TEXT.test(d.text)) throw new Error("bad text");
  return d.text;
};
const wordsOfDuel = (d) => (typeof d.text === "string" && DUEL_TEXT.test(d.text) ? d.text.split(" ").length : wordsOfBoard(d.board));
const tryAgain = `<button type="button" class="btn btn--primary" onclick="location.reload()">Try again</button>`;

/* ---- a duel ---- */
function duelResult(d) {
  const mine = Number(d.mine && d.mine.wpm) || 0, theirs = Number(d.theirs && d.theirs.wpm) || 0;
  const them = d.with || "your friend";
  /* A handicap duel (release 58): the line alone, each share over its
     own average and who won by it, with whose average was not replayed
     (58.1, B; 58.4); the speeds are in Details. */
  const h = d.handicap;
  if (h && h.shares) {
    return [sharesLine(h.shares.mine, h.shares.theirs, them), verdictLine(h.shares.mine, h.shares.theirs, them),
      replayNote(h.mine && h.mine.replayed, h.theirs && h.theirs.replayed, them)].filter(Boolean).join(" ");
  }
  const verdict = duelVerdict({ mine: d.mine, theirs: d.theirs, outcome: d.outcome }, d.with || "Your friend");
  return `You typed ${speed(mine)}, ${them} ${speed(theirs)}. ${verdict}`;
}
const DUEL = {
  prefix: "tt-duel", label: "Duel", friend: true,
  api: () => import("../net/inbox-api.js"),
  load: (m, id) => m.getDuel(id),
  send: (m, id, log) => m.sendDuelRun(id, log),
  errorText: (m, e) => m.inboxErrorText(e),
  back: `<a class="btn btn--primary" href="/you/inbox/">Open your inbox</a>`,
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["This needs an account", ""],
  gone: ["This duel is gone", "Its link is not one the site made.", "It was deleted, or one of you blocked the other.", "Its text is not one this version of the site has."],
  closed: (d) => (d.handicap && d.handicap.declined
    ? ["This duel has ended", d.handicap.asked ? "You declined the handicap." : `${d.with || "Your friend"} declined the handicap.`]
    : d.mine
    ? ["You have typed this duel", d.theirs ? duelResult(d) : `Its result reaches your inbox once ${d.with || "your friend"} has typed it.`]
    : ["This duel has ended", "A duel stays open for 24 hours."]),
  /* The friend by rank and codename (social/rank-tag.js). */
  name: (d) => (d && d.series ? `Round ${d.series.round} of a best of three${d.with ? ` with ${codenameText(d.with, d.withRankNo, PROVEN)}` : ""}`
    : `${d && d.handicap ? "Handicap duel" : "Duel"}${d && d.with ? ` with ${codenameText(d.with, d.withRankNo, PROVEN)}` : ""}`),
  /* The score of a best of three is the series block's own first line
     (seriesHtml, below), so the sentence leaves it out: it showed twice
     (the owner's screenshot, 23 November 2026). */
  sent: (d) => (d.theirs ? `Sent. ${duelResult(d)}` : `Sent. Its result reaches your inbox once ${d.with || "your friend"} has typed it.`),
  /* A handicap duel the one asked has not accepted yet (release 58): it
     is accepted in the inbox, and only then typed. */
  blocked: (d) => (d.handicap && d.handicap.asked && !d.handicap.accepted
    ? ["Accept the handicap first", "This is a handicap duel. Accept it in your inbox, then type it."] : null),
  details: (d) => handicapDetails(d) + seriesDetails(d),
  /* Open duels, part two: Rematch once the duel is over, and the next
     round of a best of three while it goes on. */
  after: (d, box, loadApi) => { duelNext(d, box, loadApi); duelReplay(d, box, loadApi); duelReportRun(d, box); },
  /* Report (release 419): a friend's duel made from the other's run
     has a text the other chose, and can be reported, by the one who is
     not its maker. */
  reportPath: (d) => (d && d.text && !d.byMe && d.id ? `/practice/?duel=${encodeURIComponent(d.id)}` : ""),
  /* The finish (release 405; D4): when both have typed, a list of the two
     of you, the faster first, in place of the sentence. A handicap duel
     keeps its line, scored by shares, not by speed. */
  places: (d) => (d.mine && d.theirs && !d.handicap
    ? { me: { wpm: d.mine.wpm, acc: d.mine.acc, ms: d.mine.ms }, them: { handle: d.with || "Your friend", pic: d.pic, rankNo: d.withRankNo, wpm: d.theirs.wpm, acc: d.theirs.acc, ms: d.theirs.ms }, tie: 0.005, judged: sideOf(d.outcome),
      /* Rated and replayed (P5): a duel on a quote's board or 50 words, not one made from a run's own words. */
      verified: !d.text && raceKindOf(d.board) !== null } : null),
  /* Shared achievements (release 62): what finishing the duel earned you
     and your friend, said on the result to the one who finished it; the
     other hears in the inbox (62.1 A). */
  earned: (d) => earnedLine(d && d.shared, d && d.with),
};

/* Details, under a handicap duel's line (58.1, B): each player's speed
   and the average it was scored against. */
function handicapDetails(d) {
  const h = d && d.handicap;
  if (!h || !h.shares || !h.mine || !h.theirs || !d.mine || !d.theirs) return "";
  const row = (who, wpm, avg) => `<li>${htmlEscape(who)}: ${htmlEscape(speed(wpm))}, average ${htmlEscape(speed(avg))}</li>`;
  return `<details class="duel-details"><summary>Details</summary><ul class="duel-details__list">${row("You", d.mine.wpm, h.mine.avg)}${row(d.with || "Your friend", d.theirs.wpm, h.theirs.avg)}</ul></details>`;
}

/* A best of three (open duels, part two; social/best-of.js): the score,
   then each round, with the other's speed once both have typed it. */
function seriesDetails(d) {
  const s = d && d.series;
  if (!s || !Array.isArray(s.rounds) || !s.rounds.length) return "";
  const them = d.with || "your friend";
  const row = (r) => {
    const what = r.mine && r.theirs ? `you ${speed(r.mine.wpm)}, ${them} ${speed(r.theirs.wpm)}. ${roundLine(r.winner, them)}`
      : r.mine ? `you ${speed(r.mine.wpm)}. ${them} has not typed it yet.`
      : r.open ? "open." : "not typed.";
    return `<li>Round ${htmlEscape(String(r.round))}: ${htmlEscape(what)}</li>`;
  };
  return `<div class="duel-series" id="tt-duel-series"><p class="duel-series__score">${htmlEscape(seriesLine(s, them))}</p><ol class="duel-details__list duel-series__rounds">${s.rounds.map(row).join("")}</ol></div>`;
}

/* What comes after a duel: Type the next round of a best of three, or,
   once the duel is over (both typed it, or its time ran out, and a best
   of three is decided), Rematch: one press asks the friend to a new
   duel of the same kind on a fresh text, which opens here to be typed
   first, as a new duel does. */
function duelNext(d, box, loadApi) {
  if (!d || !box || !d.with) return;
  const s = d.series;
  const next = s && !s.done && (s.rounds || []).find((r) => r.open && !r.mine && r.duel !== d.id);
  const row = document.createElement("p");
  row.className = "ranked-result__actions";
  if (next) {
    const a = document.createElement("a");
    a.className = "btn btn--primary";
    a.dataset.startKey = "";
    a.id = "tt-duel-next";
    a.href = `/practice/?duel=${encodeURIComponent(next.duel)}`;
    a.textContent = `Type round ${next.round}`;
    row.append(a);
    box.append(row);
    return;
  }
  const over = (d.mine && d.theirs) || (d.endsAt && Date.parse(d.endsAt) <= Date.now());
  if (!over || (s && !s.done) || (d.handicap && d.handicap.declined)) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn";
  b.id = "tt-duel-rematch";
  b.textContent = "Rematch";
  const note = document.createElement("p");
  note.className = "ranked-result__friend-note";
  note.setAttribute("role", "status");
  b.addEventListener("click", async () => {
    b.disabled = true;
    note.textContent = "Asking…";
    try {
      const m = await loadApi();
      const avg = d.handicap ? (await import("../social/my-average.js")).browserAverage() : null;
      const re = await m.rematchDuel(d.id, avg);
      location.assign(`/practice/?duel=${encodeURIComponent(re.id)}`);
    } catch (e) {
      b.disabled = false;
      note.textContent = (await loadApi()).inboxErrorText(e);
    }
  });
  row.append(b);
  box.append(row, note);
}

/* Watch the replay (release 583; social/duel-replay.js): once both have
   typed a friends' duel, its two runs played back together, on the finish
   and on the duel's page after. Nothing when the service has no replay of
   it (typed before runs were kept, or either turned off Let others replay
   my races). */
function duelReplay(d, box, loadApi) {
  if (!d || !box || !d.id || !d.mine || !d.theirs) return;
  import("../social/duel-replay.js").then((m) => m.offerDuelReplay(box, async () => (await loadApi()).getDuelReplay(d.id), { id: "tt-duel-replay" })).catch(() => {});
}

/* Report their run (P3 of the rating plan): once both have typed a
   friends' duel, the other person's run can be reported, by the one who
   typed against it, with the three reasons the leaderboards use
   (social/report-run.js). Never for your own run, which is not on this
   card, nor for a handle the service hid. */
function duelReportRun(d, box, as = { kind: "duel", id: d && d.id, them: d && d.with, ready: !!(d && d.mine && d.theirs) }) {
  const them = as.them;
  if (!d || !box || !as.id || !as.ready || !HANDLE_RE.test(String(them || ""))) return;
  if (box.querySelector("#tt-duel-report-run")) return;
  const p = document.createElement("p");
  p.className = "ranked-result__note";
  const b = document.createElement("button");
  b.type = "button";
  b.id = "tt-duel-report-run";
  b.className = "btn";
  b.textContent = "Report their run";
  b.setAttribute("aria-label", `Report ${them}'s run`);
  const say = document.createElement("span");
  say.setAttribute("role", "status");
  b.addEventListener("click", async () => {
    const m = await import("../social/report-run.js");
    m.openReportRun({ kind: as.kind, id: as.id, handle: them, say: (t) => { say.textContent = t; }, opener: b });
  });
  p.append(b, " ", say);
  box.append(p);
}

/* Add friend on a duel's result (release 83): the one you dueled, with
   Friends, Request sent, Accept request or Add friend beside their
   handle (social/add-friend.js), only when you are not friends yet: a
   friend's name is already in the card's heading. Not
   for a handle the service hid, nor anyone either of you has blocked. */
const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
async function addFriendTo(box, d) {
  const them = d && d.with;
  if (!HANDLE_RE.test(String(them || ""))) return;
  /* People you have met (release 96, social/met.js): on this device. */
  import("../social/met.js").then((x) => x.noteMet(them, "duel")).catch(() => {});
  const m = await import("../social/add-friend.js");
  const states = await m.friendStates([them]);
  /* Already friends: the card's heading names them, so the row would
     only repeat it (the owner, December 12, 2026: "poor formatting with
     the block of text here after a duel"). */
  if (states && states.get(them) === "friends") return;
  const note = document.createElement("p");
  note.className = "ranked-result__friend-note";
  note.setAttribute("role", "status");
  note.hidden = true;
  const b = m.friendButton(them, states || new Map([[them, "none"]]), (msg) => { note.textContent = msg; note.hidden = !msg; });
  if (!b) return;
  /* One filled button on a finish (release 564): Add friend is quiet. */
  b.classList.remove("btn--primary");
  const row = document.createElement("p");
  row.className = "ranked-result__friend";
  const who = document.createElement("span");
  setCodename(who, them, d.withRankNo, PROVEN);
  row.append(who, b);
  box.append(row, note);
}

/* ---- a group race ---- */
function raceSoFar(r) {
  const mine = speed(r.mine && r.mine.wpm);
  return r.of > 1 ? `${mine}, ${placeText(r.place, r.of)} so far.` : `${mine}. You are the first to type it.`;
}
const GROUP_RACE = {
  prefix: "tt-grouprace", label: "Camp race",
  api: () => import("../net/groups-api.js"),
  load: (m, id) => m.getRace(id),
  send: (m, id, log) => m.sendRaceRun(id, log),
  errorText: (m, e) => m.raceErrorText(e),
  back: `<a class="btn btn--primary" href="/camps/race/">Open Camp race</a>`,
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["This needs an account", ""],
  gone: ["This race is gone", "Its link is not one the site made.", "It was deleted, or you are no longer in its camp.", "Its text is not one this version of the site has."],
  closed: (r) => (r.typed
    ? ["You have typed this race", `You typed ${raceSoFar(r)}`]
    : ["This race has ended", "A race stays open for a day."]),
  name: (r) => (r && r.group && r.group.name ? `Race in ${r.group.name}` : "Camp race"),
  sent: (r) => `Sent. ${raceSoFar(r)}`,
};

/* ---- a bracket's duel (release 68) ---- */
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
function bracketResult(d) {
  const them = d.with || "your opponent";
  const through = d.result === "you" ? "You go through." : d.result === "them" ? `${cap(them)} goes through.` : "";
  const h = d.handicap;
  if (d.how === "played" && h && h.shares) return `${sharesLine(h.shares.mine, h.shares.theirs, them)} ${through}`;
  if (d.how === "played" && d.mine && d.theirs) return `You typed ${speed(d.mine.wpm)}, ${them} ${speed(d.theirs.wpm)}. ${through}`;
  if (d.result === "none") return "Nobody goes through.";
  if (through) return through;
  return `It is decided once ${them} has typed it too, or when the round ends.`;
}
const backTo = (path, label) => (d) => `<a class="btn btn--primary" href="${path}${d && d.group && d.group.id ? `?g=${encodeURIComponent(d.group.id)}` : ""}">${label}</a>`;
const BRACKET = {
  prefix: "tt-bracket", label: "Bracket", friend: true,
  api: () => import("../net/groups-api.js"),
  load: (m, id) => m.getBracketMatch(id),
  /* A handicap bracket (68.4) sends this browser's own average too,
     which the service uses only with too few runs it replayed itself. */
  send: async (m, id, log, d) => m.sendBracketRun(id, log, d && d.handicap ? (await import("../social/my-average.js")).browserAverage() : null),
  errorText: (m, e) => m.bracketErrorText(e),
  back: backTo("/bracket/", "Open Bracket"),
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["This needs an account", ""],
  gone: ["This duel is gone", "Its link is not one the site made.", "Its bracket was deleted, or you are no longer in its camp.", "Its text is not one this version of the site has."],
  closed: (d) => (d.mine ? ["You have typed this duel", bracketResult(d)] : ["This duel is over", bracketResult(d)]),
  name: (d) => (d && d.group ? `${roundName(d.round, d.rounds)} of the bracket in ${d.group.name}` : "Bracket"),
  sent: (d) => `Sent. ${bracketResult(d)}`,
};

/* ---- a relay's part (release 68) ---- */
const RELAY = {
  prefix: "tt-relay", label: "Relay",
  api: () => import("../net/groups-api.js"),
  load: (m, id) => m.getRelay(id),
  send: (m, id, log) => m.sendRelayRun(id, log),
  errorText: (m, e) => m.relayErrorText(e),
  /* Only your part of the text, as the service replays it. */
  textOf: (d) => partsOf(rankedText(d.board, d.seed), d.parts)[d.part],
  back: backTo("/relay/", "Open Relay"),
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["This needs an account", ""],
  gone: ["This relay is gone", "Its link is not one the site made.", "It was deleted, or you are no longer in its camp.", "Its text is not one this version of the site has."],
  closed: (d) => (d.ended
    ? ["This relay has ended", d.finished ? `Every part is typed: ${timeText(d.totalMs)} in all.` : "It ended before every part was typed."]
    : (d.list || []).some((p) => p.typed && p.holder && p.holder.me)
    ? ["You have typed your part", `The total so far is ${timeText(d.totalMs)}.`]
    : ["It is not your turn yet", "Your part opens when the one before it is typed, and your inbox says so."]),
  name: (d) => (d && d.group ? (d.part != null ? `Part ${d.part + 1} of ${d.parts} of the relay in ${d.group.name}` : `Relay in ${d.group.name}`) : "Relay"),
  sent: (d, before) => {
    const p = before && before.part != null && (d.list || [])[before.part];
    const mine = p && p.ms != null ? `Your part took ${timeText(p.ms)}. ` : "";
    if (d.open && d.part != null) return `Sent. ${mine}Part ${d.part + 1} is yours too: open Relay to type it.`;
    if (d.ended && d.finished) return `Sent. ${mine}The relay is done: ${timeText(d.totalMs)} in all.`;
    return `Sent. ${mine}The total so far is ${timeText(d.totalMs)}.`;
  },
};

/* ---- an open duel (release 97) ----
   Anyone may type it once its maker has: signed in, the run is replayed
   and, unless the address says count=0, counted under your handle;
   signed out, it is compared here and sent nowhere. */
const countParam = () => new URLSearchParams(location.search).get("count") !== "0";
/* Count my run (release 404; plans/duels-and-live-races.md, D3): the
   switch above the text. The address's count=0 is its starting state;
   once the switch is on the page, its state at the moment the run is
   sent is the choice (the owner's answer Q11: made before the run). */
let openCount = null;
const countNow = () => (openCount === null ? countParam() : openCount);
const countSentence = (them, on) => (on ? `${them} will see your codename and speed.` : "Your run is compared, and not kept.");

/* The line above a challenger's text, id tt-open-who: the maker's
   picture, codename, the speed to beat and the length, one line where it
   fits, and wrapping between the facts, never inside a codename. Under
   it, signed in, Count my run and its sentence, and signed out, where
   the run stays. Built in script, placed by createReplayRun above the
   text; hidden by CSS once the results card takes over. */
function whoBox(them, rankNo, pic, wpm, d) {
  const box = document.createElement("div");
  box.id = "tt-open-who";
  box.className = "od-who";
  const line = document.createElement("p");
  line.className = "od-who__line";
  line.id = "tt-open-who-line";
  const facts = [];
  const disc = document.createElement("span");
  disc.className = "od-who__who";
  const name = document.createElement("span");
  name.className = "od-who__name";
  setCodename(name, them, rankNo, PROVEN);
  facts.push([disc, name], [document.createTextNode(speed(wpm))], [document.createTextNode(testOfDuel(d))]);
  facts.forEach((nodes, i) => {
    const item = document.createElement("span");
    item.className = "od-who__item";
    item.append(...nodes);
    if (i < facts.length - 1) {
      const dot = document.createElement("span");
      dot.className = "od-who__dot";
      dot.setAttribute("aria-hidden", "true");
      dot.textContent = "\u00a0\u00b7";
      item.append(dot);
    }
    line.append(item);
    if (i < facts.length - 1) line.append(" ");
  });
  box.append(line);
  /* A standing duel (release 477, D10) is its maker's personal best, and has
     no closing day to say. */
  if (d && d.standing) {
    const best = document.createElement("p");
    best.className = "od-who__note";
    best.id = "tt-open-standing";
    best.textContent = `Beat ${them}'s best: ${speed(wpm)} on ${wordsOfDuel(d)} words.`;
    box.append(best);
  }
  import("../social/person.js").then((m) => {
    const dc = m.discNode(them, "od-who__disc", pic, rankNo, { patch: false });
    facts[0][0].prepend(dc);
  }).catch(() => {});
  return box;
}
function openWho(d, { signedOut }) {
  if (!d || d.mine || !d.maker) return null;
  const them = d.maker.handle;
  const box = whoBox(them, d.maker.rankNo, d.maker.pic, d.maker.wpm, d);
  if (signedOut) {
    const note = document.createElement("p");
    note.className = "od-who__note";
    note.id = "tt-open-note";
    note.textContent = "Signed out, your run stays on this device.";
    box.append(note);
    return box;
  }
  if (openCount === null) openCount = countParam();
  const row = document.createElement("label");
  row.className = "od-who__count";
  row.innerHTML = `<span class="od-who__count-label">Count my run</span><span class="switch"><input type="checkbox" id="tt-open-count"><span class="switch__track"></span></span>`;
  const sw = row.querySelector("input");
  sw.checked = openCount;
  const sub = document.createElement("p");
  sub.className = "od-who__note";
  sub.id = "tt-open-count-sub";
  sub.textContent = countSentence(them, openCount);
  sw.addEventListener("change", () => { openCount = sw.checked; sub.textContent = countSentence(them, openCount); });
  /* A press on the switch leaves the keys with the text, so the first
     key still starts the run; a keyboard user's Space keeps the focus. */
  row.addEventListener("click", (e) => {
    if (e.detail > 0) { const inp = document.getElementById("tt-input"); if (inp) inp.focus({ preventScroll: true }); }
  });
  box.append(row, sub);
  /* The choice is made before the run: the first key locks the switch. */
  const stage = document.getElementById("tt-stage");
  if (stage && typeof MutationObserver === "function") {
    const lock = () => { const st = stage.dataset.state; sw.disabled = st === "running" || st === "done"; };
    new MutationObserver(() => { if (!box.isConnected) return; lock(); }).observe(stage, { attributes: true, attributeFilter: ["data-state"] });
  }
  return box;
}
const openThem = (d) => ({ handle: d.maker.handle, pic: d.maker.pic, rankNo: d.maker.rankNo, wpm: d.maker.wpm, acc: d.maker.acc, ms: d.maker.ms });
function openVerdict(mine, d, outcome) {
  const them = (d && d.maker && d.maker.handle) || "The maker";
  const a = Number(mine) || 0, b = Number(d && d.maker && d.maker.wpm) || 0;
  const line = `You typed ${speed(a)}; ${them} typed ${speed(b)}.`;
  if (outcome ? outcome === "tie" : Math.abs(a - b) < 0.5) return `${line} Dead even.`;
  return `${line} ${(outcome ? outcome === "mine" : a > b) ? "You were faster." : `${them} was faster.`}`;
}
const OPEN = {
  prefix: "tt-open", label: "Open duel", anyone: true,
  api: () => import("../net/inbox-api.js"),
  load: (m, id) => m.getOpenDuel(id),
  send: (m, id, log) => m.sendOpenRun(id, log, countNow()),
  errorText: (m, e) => m.inboxErrorText(e),
  back: (d) => `<a class="btn btn--primary" href="/d/${d && d.code ? encodeURIComponent(d.code) : ""}">Open the duel</a>`,
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["", ""],
  gone: ["This duel is not open", "Its link is not one the site made.", "It may have ended, or its maker has not typed it yet.", "Its text is not one this version of the site has."],
  closed: (d) => (d.mine ? ["You have typed your duel", "Share its link, and see who took it, on the duel's page."]
    : d.me ? ["You have typed this duel", openVerdict(d.me.wpm, d, d.me.outcome)]
    : d && d.standing ? ["This duel is not open", "Its maker may have turned Standing duels off."]
    : ["This duel has ended", "An open duel stays open for 7 days."]),
  name: (d) => (d && d.mine ? "Your open duel" : `Open duel${d && d.maker ? ` from ${d.maker.handle}` : ""}`),
  sent: (d) => (d.mine ? "" : `Sent. ${openVerdict(d.me && d.me.wpm, d, d.me && d.me.outcome)}${d.me && d.me.counted === false ? " Not counted, as you chose." : ""}`),
  /* The finish (D4): the two of you, the faster first. A run not counted
     says so in one line under the list. */
  places: (d) => (!d.mine && d.me && d.maker ? { me: { wpm: d.me.wpm, acc: d.me.acc, ms: d.me.ms }, them: openThem(d), tie: 0.5, judged: sideOf(d.me.outcome), notCounted: d.me.counted === false,
      /* Rated and replayed (P5): not a duel made from a run's own words. */
      verified: d.me.counted !== false && !d.text && raceKindOf(d.board) !== null } : null),
  /* Signed out: the same list, from this browser's own replay. */
  localPlaces: (v, d) => ({ me: { wpm: v.wpm, acc: v.acc, ms: v.ms }, them: openThem(d), tie: 0.5, judged: judgeTimes(v, d.maker) }),
  /* The maker's run, sent: the card is the place to share it (D1). */
  share: (d, box, verdict) => (d && d.mine ? openShare(d, box, verdict) : false),
  /* Open duels, part two: the maker's run as a second cursor. */
  ghostOf: (m, d, text) => openGhost(m, d, text),
  /* D3: the line above the text, and Count my run. */
  above: (d, ctx) => openWho(d, ctx),
  /* After the run: Pass it on, Rematch and Add friend, or signed out,
     Type it again and Sign in to be counted. */
  after: (d, box, loadApi, fin) => {
    openNext(d, box, loadApi, fin); openReplay(d, box, loadApi);
    /* The maker's run, reported by a counted taker (P3 and P5). */
    if (d && !d.mine && d.me && d.me.counted !== false && d.maker) duelReportRun(d, box, { kind: "open", id: d.code, them: d.maker.handle, ready: true });
  },
  /* Report (release 419): the text of a duel made from a run, by anyone
     but its maker. */
  reportPath: (d) => (d && d.text && !d.mine && d.code ? `/d/${encodeURIComponent(d.code)}` : ""),
  /* The line above the text names the maker (release 404), so the
     caption says only what the second cursor is. */
  caption: (d, g) => (g && d && d.maker ? `The second cursor is ${d.maker.handle}'s run.` : OPEN.name(d)),
};

/* What comes after an open duel (D4). Signed in and counted: Pass it on
   (the run just typed becomes your own duel, with a link to send),
   Rematch (the maker is asked for another) and Add friend, the one the
   speeds favor first: Pass it on after a win, Rematch after a loss or a
   tie. A run not counted was not kept, so it offers none of them: the
   line under the list says so. Signed out: Type it again, which a
   signed-out run may be as often as wanted, and Sign in to be counted. */
/* Watch the replay (release 583): an open duel's maker and one counted
   challenger, played back together. To the challenger, against the maker;
   to the maker, against the challenger the address names, with=<handle>,
   as a row of Your record opens it. Signed out, or a run not counted,
   there is none. */
function openReplay(d, box, loadApi) {
  if (!d || !box || !d.code) return;
  const w = new URLSearchParams(location.search).get("with") || "";
  if (d.mine ? !HANDLE_RE.test(w) : !(d.me && d.me.counted !== false)) return;
  import("../social/duel-replay.js").then((m) => m.offerDuelReplay(box, async () => (await loadApi()).getOpenDuelReplay(d.code, d.mine ? w : ""), { id: "tt-open-replay" })).catch(() => {});
}

function openNext(d, box, loadApi, fin) {
  if (!d || d.mine || !box) return;
  const row = document.createElement("p");
  row.className = "ranked-result__actions";
  if (!fin) return;
  if (fin.signedOut) {
    const again = document.createElement("button");
    again.type = "button";
    again.className = "btn";
    again.id = "tt-open-again";
    again.textContent = "Type it again";
    again.addEventListener("click", () => location.reload());
    const a = document.createElement("a");
    a.className = "btn btn--primary";
    a.id = "tt-open-signin";
    a.href = "/you/account/";
    a.textContent = "Sign in to be counted";
    row.append(again, a);
    box.append(row);
    return;
  }
  if (!d.me || d.me.counted === false || !d.maker) return;
  const won = fin.faster === "me";
  const note = document.createElement("p");
  note.className = "ranked-result__friend-note";
  note.id = "tt-open-next-note";
  note.setAttribute("role", "status");
  const pass = document.createElement("button");
  pass.type = "button";
  pass.className = won ? "btn btn--primary" : "btn";
  pass.id = "tt-open-pass";
  pass.textContent = "Pass it on";
  const re = document.createElement("button");
  re.type = "button";
  re.className = won ? "btn" : "btn btn--primary";
  re.id = "tt-open-rematch";
  re.textContent = "Rematch";
  const both = [pass, re];
  pass.addEventListener("click", async () => {
    both.forEach((b) => { b.disabled = true; });
    note.textContent = "Making your duel…";
    try {
      const m = await loadApi();
      const made = await m.passOpenDuel(d.code);
      note.textContent = "";
      row.remove();
      openShare({ code: made.code, endsAt: made.endsAt, maker: { wpm: d.me.wpm } }, box, null);
    } catch (e) {
      both.forEach((b) => { b.disabled = false; });
      note.textContent = (await loadApi()).inboxErrorText(e);
    }
  });
  re.addEventListener("click", async () => {
    both.forEach((b) => { b.disabled = true; });
    note.textContent = "Asking…";
    try {
      const m = await loadApi();
      const made = await m.rematchOpenDuel(d.code, d.maker.handle);
      location.assign(`/practice/?duel=${encodeURIComponent(made.id)}`);
    } catch (e) {
      both.forEach((b) => { b.disabled = false; });
      note.textContent = (await loadApi()).inboxErrorText(e);
    }
  });
  row.append(pass, re);
  box.append(row, note);
  /* Add friend, as on a friends' duel, unless you are friends already. */
  const them = d.maker.handle;
  if (!HANDLE_RE.test(String(them || ""))) return;
  import("../social/met.js").then((x) => x.noteMet(them, "duel")).catch(() => {});
  import("../social/add-friend.js").then(async (m) => {
    const states = await m.friendStates([them]);
    const state = states && states.get(them);
    if (!state || state === "friends" || !m.signedInHandle() || them === m.signedInHandle() || !row.isConnected) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.id = "tt-open-add-friend";
    m.wireFriendButton(b, them, state, (msg) => { note.textContent = msg; });
    row.append(b);
  }).catch(() => {});
}

/* The maker's run, for a challenger (open duels, part two): the maker's
   keystroke log played through the real engine, headless, once, before
   the run (share/replay.js reachTimes, as the crowd of ghosts on the
   daily text does), so the second cursor stands where the maker's stood
   at each moment, slowing and quickening as theirs did. It is drawn by
   the pace cursor (engine/pace-caret.js), and like it is never an
   input. A duel made before logs were kept, or a log that does not play
   to the end, keeps the maker's speed instead. The maker types first,
   with no cursor but their own. */
async function raceGhost(g, fallbackWpm, text, board) {
  const wpm = Number((g && g.wpm) || fallbackWpm) || 0;
  if (!(wpm > 0)) return null;
  if (g && typeof g.log === "string") {
    try {
      const [{ reachTimes }, { placeAt }] = await Promise.all([import("../share/replay.js"), import("../engine/crowd.js")]);
      const entries = decodeLog(fromBase64Url(g.log)).entries;
      const reach = reachTimes({ entries, text, prefs: {}, model: { mode: "words", lang: "en-1k", plainLetters: boardPlainLetters(board) } });
      if (Number.isFinite(reach[reach.length - 1])) return { wpm, from: "log", charsAt: (ms) => placeAt(reach, ms) };
    } catch { /* the maker's speed will do */ }
  }
  return { wpm, from: "pace", charsAt: null };
}
async function openGhost(m, d, text) {
  if (!d || d.mine || !m.getOpenDuelGhost) return null;
  let g = null;
  try { g = await m.getOpenDuelGhost(d.code); } catch { g = null; }
  return raceGhost(g, d.maker && d.maker.wpm, text, d.board);
}

/* ---- the duel of the day (release 418; plans/duels-and-live-races.md, D7) ----
   The daily text, typed once a day against one counted run of today's
   daily board, a little faster than you are: the service chose it when
   you first asked, and answers the same one again. The run is the
   second cursor, shown by codename. Typing it is the choice to send it,
   so it has no Count my run, no Rematch and no Pass it on: its one
   action is Add friend, when you are not friends. */
const DAILY_RUN_URL = "/practice/?ranked=daily";
const dailyThem = (d) => ({ handle: d.opponent.handle, pic: d.opponent.pic, rankNo: d.opponent.rankNo, wpm: d.opponent.wpm, acc: d.opponent.acc, ms: d.opponent.ms });
const DAILY = {
  prefix: "tt-daily", label: "Today's duel", noId: true, closedList: true,
  api: () => import("../net/inbox-api.js"),
  /* The service's answer as an item: open while it is not typed, and
     `none` when nobody has typed today's text yet. */
  load: async (m) => {
    const d = await m.getDailyDuel(browserAverage() || 0);
    if (d && d.none) return { none: true, open: false, day: d.day, endsAt: d.endsAt };
    return { ...d, id: d.day, open: !d.typed };
  },
  send: (m, id, log) => m.sendDailyDuelRun(log),
  errorText: (m, e) => m.inboxErrorText(e),
  back: (d) => (d && d.none
    ? `<a class="btn btn--primary" id="tt-daily-ranked" data-start-key href="${DAILY_RUN_URL}">Type the daily ranked run</a>`
    : `<a class="btn btn--primary" href="/d/">Open Duels</a>`),
  notHere: ["Not available here", "This is not part of this version of the site."],
  needAccount: ["This needs an account", ""],
  gone: ["Today's duel is gone", "Its link is not one the site made.", "It could not be found. Open Duels to ask for it again.", "Its text is not one this version of the site has."],
  closed: (d) => (d.none
    ? ["No one else has typed today's text yet", "When someone else types it as a ranked run, their run becomes your duel."]
    : ["You have typed today's duel", `A new one opens ${whenText(Date.parse(d.endsAt))}.`]),
  name: () => "Today's duel",
  sent: (d) => `Sent. You typed ${speed(d.me && d.me.wpm)}${d.opponent ? `; ${d.opponent.handle} typed ${speed(d.opponent.wpm)}` : ""}.`,
  places: (d) => (d.typed && d.me && d.opponent ? { me: { wpm: d.me.wpm, acc: d.me.acc, ms: d.me.ms }, them: dailyThem(d), tie: 0.5, judged: sideOf(d.me.outcome), verified: raceKindOf(d.board || "daily") !== null } : null),
  ghostOf: async (m, d, text) => {
    let g = null;
    try { g = await m.getDailyDuelGhost(); } catch { g = null; }
    return raceGhost(g, d.opponent && d.opponent.wpm, text, d.board);
  },
  above: (d) => {
    if (!d || !d.opponent) return null;
    const them = d.opponent.handle;
    const box = whoBox(them, d.opponent.rankNo, d.opponent.pic, d.opponent.wpm, d);
    box.dataset.kind = "daily";
    const note = document.createElement("p");
    note.className = "od-who__note";
    note.id = "tt-daily-note";
    note.textContent = `${them} typed today's text at ${speed(d.opponent.wpm)}. Your run is sent when you finish.`;
    box.append(note);
    return box;
  },
  after: (d, box, loadApi) => dailyNext(d, box, loadApi),
  caption: (d, g) => (g && d && d.opponent ? `The second cursor is ${d.opponent.handle}'s run.` : "Today's duel"),
};

/* After the duel of the day: Add friend, the one action, unless you are
   friends already (or the other's account is gone). */
function dailyNext(d, box, loadApi) {
  if (!d || !d.typed || !d.opponent || !box) return;
  const them = d.opponent.handle;
  if (!HANDLE_RE.test(String(them || ""))) return;
  import("../social/met.js").then((x) => x.noteMet(them, "duel")).catch(() => {});
  import("../social/add-friend.js").then(async (m) => {
    const states = await m.friendStates([them]);
    const state = states && states.get(them);
    if (!state || state === "friends" || !m.signedInHandle() || them === m.signedInHandle() || !box.isConnected) return;
    const row = document.createElement("p");
    row.className = "ranked-result__actions";
    const note = document.createElement("p");
    note.className = "ranked-result__friend-note";
    note.id = "tt-daily-next-note";
    note.setAttribute("role", "status");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.id = "tt-daily-add-friend";
    m.wireFriendButton(b, them, state, (msg) => { note.textContent = msg; });
    row.append(b);
    box.append(row, note);
  }).catch(() => {});
}

function createReplayRun(kind, { id, stage, hintEl } = {}) {
  let item = null;
  let text = "";
  let signedOut = false;
  let ghost = null;
  let account = null;
  let api = null;
  let stateRef = null;
  const P = kind.prefix;

  const panel = document.createElement("section");
  panel.id = P;
  panel.className = "ranked-panel";
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", `${P}-title`);
  stage.parentNode.insertBefore(panel, stage);

  /* `extra` is markup the kind built itself (a handicap duel's Details). */
  function show(title, body, actions = "", extra = "") {
    panel.innerHTML = `
      ${title ? `<h2 class="ranked-panel__title" id="${P}-title">${htmlEscape(title)}</h2>` : ""}
      ${body ? `<p class="ranked-panel__body" id="${P}-note">${htmlEscape(body)}</p>` : ""}${extra}
      ${actions ? `<p class="ranked-panel__actions">${actions}</p>` : ""}`;
    panel.hidden = false;
    stage.hidden = true;
    if (hintEl) hintEl.textContent = "";
  }

  async function signedIn() {
    if (!apiTagged()) return null;
    if (!account) {
      try { account = await import("../account.js"); } catch { return false; }
    }
    const st = await account.bootAccount();
    return !!(account.getAccount() || (st && st.state === "signed-in"));
  }
  const loadApi = async () => (api ||= await kind.api());
  /* The way back: a page of its own, or for a bracket or relay
     (release 68), the one for its group. */
  const backOf = (d) => (typeof kind.back === "function" ? kind.back(d) : kind.back);

  async function nextText() {
    item = null;
    text = "";
    ghost = null;
    const old = document.getElementById("tt-open-who");
    if (old) old.remove();
    show("", "Starting…");
    const who = await signedIn();
    if (who === null) { show(...kind.notHere, `<a class="btn btn--primary" href="/practice/">Take a test</a>`); return null; }
    if (!who && !kind.anyone) { show(...kind.needAccount, `<a class="btn btn--primary" href="/you/account/">Sign in</a>`); return null; }
    signedOut = !who;
    if (who && !(await import("../social/speaks-notice.js")).mayRun(panel, stage, { id: `${P}-title` })) return null;
    if (!kind.noId && !ID_RE.test(String(id || ""))) { show(kind.gone[0], kind.gone[1], backOf(null)); return null; }
    let d;
    try {
      d = await kind.load(await loadApi(), id);
    } catch (e) {
      const m = await loadApi();
      if (e && e.status === 404 && !m.notReady(e)) show(kind.gone[0], kind.gone[2], backOf(null));
      else show(kind.label, kind.errorText(m, e), tryAgain);
      return null;
    }
    item = d;
    if (!d.open) {
      const [title, body] = kind.closed(d);
      show(title, body, backOf(d), kind.details ? kind.details(d) : "");
      /* The duel of the day, typed: the same list the finish ends on. */
      const p = kind.closedList && kind.places ? kind.places(d) : null;
      if (p) { const { rows } = await placeRows(p); drawList(panel, panel.querySelector(".ranked-panel__body"), p, rows); }
      if (kind.after) kind.after(d, panel, loadApi);
      return null;
    }
    const stop = kind.blocked && kind.blocked(d);
    if (stop) { show(stop[0], stop[1], backOf(d)); return null; }
    /* A duel on a quote's own board (release 41b, Duel on this text):
       its text is the frozen quote, loaded first. */
    if (/^q-/.test(String(d.board || ""))) {
      const ok = await import("../lb/quote-board.js").then((m) => m.loadQuoteBoards()).catch(() => false);
      if (!ok) { show(kind.label, `This did not load. Check your connection and try again.`, tryAgain); return null; }
    }
    /* A relay's part (release 68) is its own slice of the text. */
    try { text = kind.textOf ? kind.textOf(d) : textOfDuel(d); if (!text) throw new Error("no text"); }
    catch { show(kind.gone[0], kind.gone[3], backOf(d)); return null; }
    if (stateRef) stateRef.words = /^q-/.test(String(d.board || "")) || kind.textOf ? text.split(" ").length : wordsOfDuel(d);
    if (kind.ghostOf) ghost = await kind.ghostOf(await loadApi(), d, text).catch(() => null);
    panel.hidden = true;
    panel.innerHTML = "";
    stage.hidden = false;
    const above = kind.above ? kind.above(d, { signedOut }) : null;
    if (above) {
      const textEl = stage.querySelector("#tt-text");
      if (textEl && textEl.parentNode) textEl.parentNode.insertBefore(above, textEl);
      else stage.prepend(above);
    }
    return text;
  }

  function started() {
    for (const el of ["tt-bar-pause", "tt-live-pause", "tt-wordlist-pick", "tt-punct", "tt-nums", "tt-autoadvance"]) {
      const b = document.getElementById(el);
      if (b) b.hidden = true;
    }
    document.body.classList.add("is-ranked");
  }

  function applyState(state) {
    stateRef = state;
    state.mode = "words";
    /* The item is loaded after this runs (nextText), which sets the
       count from its board; until then, the usual 25. */
    state.words = item ? wordsOfDuel(item) : 25;
    state.language = "en-1k";
    state.spaceSkipsWords = false;
    state.forgiveErrors = false;
    state.ignoreCapitalization = false;
    state.skipPunctuation = false;
    state.lessonId = null;
    state.drillId = null;
    state.customId = null;
    state.bookSlug = null;
    document.body.classList.add("is-ranked");
  }

  /* The list of the two of you (D4; social/place-list.js), the faster
     first, after the verdict. The verdict itself becomes the one polite
     announcement for a screen reader, in words, and is not shown, so the
     same fact is not on screen twice. A run not counted says so in one
     short line under the list. Resolves to { faster: "me" | "them" |
     "tie", signedOut }. */
  async function placeRows(p) {
    let me = null, pic = null;
    try {
      const [acct, mp] = await Promise.all([import("../social/add-friend.js"), import("../social/my-picture.js")]);
      me = acct.signedInHandle();
      pic = mp.shownPicture();
    } catch { /* the letter will do */ }
    const you = { handle: me || "You", pic, rankNo: me ? ownStanding().provenNo || undefined : undefined, you: true, wpm: p.me.wpm, acc: p.me.acc, rating: me ? ratingFor(me) : undefined, verified: !!p.verified };
    /* Times are shown when both runs have one: a run typed before the
       service kept a duel's time has none to compare. */
    const timed = Number(p.me.ms) > 0 && Number(p.them.ms) > 0;
    const rows = placeTwo({ ...you, ms: timed ? p.me.ms : 0 }, { ...p.them, ms: timed ? p.them.ms : 0, rating: ratingFor(p.them.handle), verified: !!p.verified }, p.tie, p.judged);
    const faster = rows[0].place === rows[1].place ? "tie" : rows[0].you ? "me" : "them";
    return { rows, faster };
  }
  /* The list after `anchor`, and drawn again when the two season ratings
     (social/ratings-of.js) arrive after it, so a name shows its rating
     without the finish waiting for it. And again when the chart of the two
     runs is drawn below (social/duel-replay.js says so on `box`): then each
     row wears its line's mark, since on a phone the list is the chart's
     only key. You are the circle and the other the square, as there. */
  /* Above the list the two of you stand whole and face each other, each in
     their own stance, you on the left whoever was faster: nothing in the
     drawing says who won (plans/gorilla-body.md). Only where both pictures
     are characters. It is drawn once, and the list under it is the text. */
  async function standTwo(anchor, rows) {
    try {
      const you = rows.find((r) => r.you), them = rows.find((r) => !r.you);
      if (!you || !them) return;
      const [stand, mine, worn] = await Promise.all([import("../social/body-stand.js"), import("../social/my-picture.js"), import("../social/worn.js")]);
      if (!anchor.isConnected) return;
      const pair = document.createElement("div");
      pair.className = "duel-pair";
      pair.setAttribute("aria-hidden", "true");
      const seat = () => { const s = document.createElement("span"), h = document.createElement("span"); h.className = "person-body"; s.append(h); pair.append(s); return h; };
      const left = stand.standBody(seat(), you.handle, you.pic, { body: mine.myBodyValue(), worn: worn.ownWorn(), size: 160 });
      const right = stand.standBody(seat(), them.handle, them.pic, { size: 160, turned: true });
      if (left && right) anchor.after(pair);
    } catch { /* the list stands without them */ }
  }
  function drawList(box, anchor, p, rows) {
    let marked = false;
    const worn = (rs) => (marked ? rs.map((r) => ({ ...r, mark: r.you ? 0 : 1 })) : rs);
    let ol = placeList(rows);
    anchor.after(ol);
    standTwo(anchor, rows);
    box.addEventListener("duel-chart", () => {
      marked = true;
      const next = placeList(worn(rows));
      ol.replaceWith(next);
      ol = next;
    }, { once: true });
    wantRatings(rows.filter((r) => !(r.you && r.handle === "You")).map((r) => r.handle), async () => {
      if (!ol.isConnected) return;
      rows = (await placeRows(p)).rows;
      const next = placeList(worn(rows));
      if (!ol.isConnected) return;
      ol.replaceWith(next);
      ol = next;
    });
    return ol;
  }
  async function showPlaces(box, verdict, p, local) {
    const { rows, faster } = await placeRows(p);
    verdict.classList.add("visually-hidden");
    verdict.textContent = faster === "tie" ? "Dead even." : faster === "me" ? "You were faster." : `${p.them.handle} was faster.`;
    const ol = drawList(box, verdict, p, rows);
    /* Verified, once at the list's head; each row says it too. */
    if (p.verified) ol.before(verifiedMark({ link: false }));
    if (p.notCounted) {
      const n = document.createElement("p");
      n.className = "ranked-result__note";
      n.id = `${P}-notcounted`;
      n.textContent = "Not counted, as you chose.";
      box.querySelector(".place-list").after(n);
    }
    return { faster, signedOut: local };
  }

  /* The card: a line that says what happened to the run. */
  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl || !item) return;
    const head = resultsEl.querySelector(".results__head");
    const box = document.createElement("section");
    box.className = "ranked-result";
    box.id = `${P}-result`;
    /* A duel's finish leads on to the duel's own next step, never Next
       test, which would leave it (release 564). */
    resultsEl.classList.add("is-head-to-head");
    box.setAttribute("aria-label", kind.label);
    const eyebrow = `<p class="ranked-result__eyebrow">${htmlEscape(kind.name(item))}</p>`;
    const keylog = Array.isArray(r && r.keylog) ? r.keylog : [];
    const v = verifyRun({ target: text, log: keylog, board: item.board, fix: true });
    const bad = stopped || v.flags.some((f) => REFUSED.has(f) || f.startsWith("bot_"));
    box.innerHTML = `${eyebrow}<p class="ranked-result__verdict" id="${P}-verdict" role="status"></p>`;
    if (head) head.parentNode.insertBefore(box, head);
    else resultsEl.prepend(box);
    const verdict = box.querySelector(`#${P}-verdict`);
    if (bad) {
      verdict.textContent = "Not sent: only a run typed to the end counts. Type it again.";
      return;
    }
    /* An open duel signed out (release 97): compared here, sent nowhere. */
    if (kind.anyone && signedOut) {
      (async () => {
        const fin = await showPlaces(box, verdict, kind.localPlaces(v, item), true);
        verdict.dataset.sent = "1";
        if (kind.after) kind.after(item, box, loadApi, fin);
        if (kind.reportPath) reportLink(box, kind.reportPath(item));
      })();
      return;
    }
    verdict.textContent = "Sending…";
    (async () => {
      try {
        const m = await loadApi();
        const before = item;
        const d = await kind.send(m, item.id, toBase64Url(encodeLog(keylog, { quantum: 1 })), before);
        item = d;
        /* The finish (D4): a list of the two of you in place of the
           sentence, when the kind has one and both have a run. */
        const p = kind.places ? kind.places(d) : null;
        const fin = p ? await showPlaces(box, verdict, p, false) : null;
        if (!fin) verdict.textContent = kind.sent(d, before);
        verdict.dataset.sent = "1";
        if (kind.share) kind.share(d, box, verdict);
        const more = kind.details ? kind.details(d) : "";
        if (more) box.insertAdjacentHTML("beforeend", more);
        const won = kind.earned ? kind.earned(d) : "";
        if (won) box.insertAdjacentHTML("beforeend", `<p class="ranked-result__earned" id="${P}-earned" role="status">${icon("trophy")}<span>${htmlEscape(won)}</span></p>`);
        if (kind.friend) addFriendTo(box, d);
        if (kind.after) kind.after(d, box, loadApi, fin);
        if (kind.reportPath) reportLink(box, kind.reportPath(d));
      } catch (e) {
        const m = await loadApi();
        verdict.textContent = e && e.code === "refused" ? `Not sent: ${e.message}` : kind.errorText(m, e);
      }
    })();
  }

  return {
    board: null, label: kind.label,
    get caption() { return kind.caption ? kind.caption(item, ghost) : kind.name(item); },
    /* The second cursor for this run, or null: { wpm, from, charsAt }
       (practice-boot.js draws it with the pace cursor). */
    ghost: () => ghost,
    /* With the board's rule for accented letters, as the server's replay
       reads it (ranked.js boardPlainLetters). */
    applyState, engineConfig: () => ({ ...RACE_ENGINE, plainLetters: boardPlainLetters(item && item.board) }), nextText, started, decorateResults,
  };
}

export const createDuelRun = (opts) => createReplayRun(DUEL, opts);
export const createOpenDuelRun = (opts) => createReplayRun(OPEN, opts);
export const createDailyDuelRun = (opts) => createReplayRun(DAILY, opts);
export const createGroupRaceRun = (opts) => createReplayRun(GROUP_RACE, opts);
export const createBracketRun = (opts) => createReplayRun(BRACKET, opts);
export const createRelayRun = (opts) => createReplayRun(RELAY, opts);

export default { createDuelRun, createGroupRaceRun, createBracketRun, createRelayRun };
