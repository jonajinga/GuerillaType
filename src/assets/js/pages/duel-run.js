/* A duel on the practice page: /practice/?duel=<id> (release 35;
   plans/boards.md, R7 and R8), and a group race: /practice/?grouprace=<id>
   (release 41e). Both are a text the account service picked, typed once
   and replayed by it, so they share this runner; what differs (where
   the text comes from, where the run goes, and every sentence) is the
   kind's own (DUEL and GROUP_RACE, below). So are a bracket's duel,
   /practice/?bracket=<id>, and a relay's part, /practice/?relay=<id>
   (release 68, BRACKET and RELAY): a relay's text is only your part of
   it (social/relay.js partsOf), the slice the service replays.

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

import { rankedText } from "../engine/ranked.js";
import { verifyRun } from "../engine/verify.js";
import { encodeLog, toBase64Url } from "../share/codec.js";
import { RANKED_ENGINE } from "../lb/boards.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";
import { placeText } from "../social/group-race.js";
import { sharesLine, verdictLine, replayNote } from "../social/handicap.js";
import { earnedLine } from "../social/shared-achievements.js";
import { icon } from "../util/icons.js";
import { roundName } from "../social/bracket.js";
import { partsOf, timeText } from "../social/relay.js";

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
/* What keeps a run from counting (workers/api/src/social/replay.ts). */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed"]);
const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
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
  const gap = Math.abs(mine - theirs);
  const verdict = gap < 0.005 ? "A tie." : mine > theirs ? `You won by ${speed(gap)}.` : `${d.with || "Your friend"} won by ${speed(gap)}.`;
  return `You typed ${speed(mine)}, ${them} ${speed(theirs)}. ${verdict}`;
}
const DUEL = {
  prefix: "tt-duel", label: "Duel", friend: true,
  api: () => import("../net/inbox-api.js"),
  load: (m, id) => m.getDuel(id),
  send: (m, id, log) => m.sendDuelRun(id, log),
  errorText: (m, e) => m.inboxErrorText(e),
  back: `<a class="btn btn--primary" href="/you/inbox/">Open your inbox</a>`,
  notHere: ["Duels are not available here", "Duels are not part of this version of the site."],
  needAccount: ["Duels need an account", "A duel is between two friends, so the site has to know who is who."],
  gone: ["This duel is gone", "Its link is not one the site made.", "It was deleted, or one of you blocked the other.", "Its text is not one this version of the site has."],
  closed: (d) => (d.handicap && d.handicap.declined
    ? ["This duel has ended", d.handicap.asked ? "You declined the handicap." : `${d.with || "Your friend"} declined the handicap.`]
    : d.mine
    ? ["You have typed this duel", d.theirs ? duelResult(d) : `Its result reaches your inbox once ${d.with || "your friend"} has typed it.`]
    : ["This duel has ended", "A duel stays open for 24 hours."]),
  name: (d) => `${d && d.handicap ? "Handicap duel" : "Duel"}${d && d.with ? ` with ${d.with}` : ""}`,
  sent: (d) => (d.theirs ? `Sent. ${duelResult(d)}` : `Sent. Its result reaches your inbox once ${d.with || "your friend"} has typed it.`),
  /* A handicap duel the one asked has not accepted yet (release 58): it
     is accepted in the inbox, and only then typed. */
  blocked: (d) => (d.handicap && d.handicap.asked && !d.handicap.accepted
    ? ["Accept the handicap first", "This is a handicap duel. Accept it in your inbox, then type it."] : null),
  details: (d) => handicapDetails(d),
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

/* Add friend on a duel's result (release 83): the one you dueled, with
   Friends, Request sent, Accept request or Add friend beside their
   handle (social/add-friend.js). A plain duel is between friends, so it
   says Friends; a bracket's duel may be with anyone in the group. Not
   for a handle the service hid, nor anyone either of you has blocked. */
const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
async function addFriendTo(box, d) {
  const them = d && d.with;
  if (!HANDLE_RE.test(String(them || ""))) return;
  /* People you have met (release 96, social/met.js): on this device. */
  import("../social/met.js").then((x) => x.noteMet(them, "duel")).catch(() => {});
  const m = await import("../social/add-friend.js");
  const states = await m.friendStates([them]);
  const note = document.createElement("p");
  note.className = "ranked-result__friend-note";
  note.setAttribute("role", "status");
  note.hidden = true;
  const b = m.friendButton(them, states || new Map([[them, "none"]]), (msg) => { note.textContent = msg; note.hidden = !msg; });
  if (!b) return;
  const row = document.createElement("p");
  row.className = "ranked-result__friend";
  const who = document.createElement("span");
  who.textContent = them;
  row.append(who, b);
  box.append(row, note);
}

/* ---- a group race ---- */
function raceSoFar(r) {
  const mine = speed(r.mine && r.mine.wpm);
  return r.of > 1 ? `${mine}, ${placeText(r.place, r.of)} so far.` : `${mine}. You are the first to type it.`;
}
const GROUP_RACE = {
  prefix: "tt-grouprace", label: "Group race",
  api: () => import("../net/groups-api.js"),
  load: (m, id) => m.getRace(id),
  send: (m, id, log) => m.sendRaceRun(id, log),
  errorText: (m, e) => m.raceErrorText(e),
  back: `<a class="btn btn--primary" href="/groups/race/">Open Group race</a>`,
  notHere: ["Group races are not available here", "Group races are not part of this version of the site."],
  needAccount: ["A group race needs an account", "A group race is between accounts, so the site knows who typed what."],
  gone: ["This race is gone", "Its link is not one the site made.", "It was deleted, or you are no longer in its group.", "Its text is not one this version of the site has."],
  closed: (r) => (r.typed
    ? ["You have typed this race", `You typed ${raceSoFar(r)}`]
    : ["This race has ended", "A race stays open for a day."]),
  name: (r) => (r && r.group && r.group.name ? `Race in ${r.group.name}` : "Group race"),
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
  notHere: ["Brackets are not available here", "Brackets are not part of this version of the site."],
  needAccount: ["A bracket needs an account", "A bracket is played between accounts, so the site knows who typed what."],
  gone: ["This duel is gone", "Its link is not one the site made.", "Its bracket was deleted, or you are no longer in its group.", "Its text is not one this version of the site has."],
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
  notHere: ["Relays are not available here", "Relays are not part of this version of the site."],
  needAccount: ["A relay needs an account", "A relay is typed by accounts, so the site knows who typed which part."],
  gone: ["This relay is gone", "Its link is not one the site made.", "It was deleted, or you are no longer in its group.", "Its text is not one this version of the site has."],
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
function openVerdict(mine, d) {
  const them = (d && d.maker && d.maker.handle) || "The maker";
  const a = Number(mine) || 0, b = Number(d && d.maker && d.maker.wpm) || 0;
  const line = `You typed ${speed(a)}; ${them} typed ${speed(b)}.`;
  if (Math.abs(a - b) < 0.5) return `${line} Dead even.`;
  return `${line} ${a > b ? "You were faster." : `${them} was faster.`}`;
}
const OPEN = {
  prefix: "tt-open", label: "Open duel", anyone: true,
  api: () => import("../net/inbox-api.js"),
  load: (m, id) => m.getOpenDuel(id),
  send: (m, id, log) => m.sendOpenRun(id, log, countParam()),
  errorText: (m, e) => m.inboxErrorText(e),
  back: (d) => `<a class="btn btn--primary" href="/d/${d && d.code ? encodeURIComponent(d.code) : ""}">Open the duel</a>`,
  notHere: ["Open duels are not available here", "Open duels are not part of this version of the site."],
  needAccount: ["", ""],
  gone: ["This duel is not open", "Its link is not one the site made.", "It may have ended, or its maker has not typed it yet.", "Its text is not one this version of the site has."],
  closed: (d) => (d.mine ? ["You have typed your duel", "Share its link, and see who took it, on the duel's page."]
    : d.me ? ["You have typed this duel", openVerdict(d.me.wpm, d)]
    : ["This duel has ended", "An open duel stays open for 7 days."]),
  name: (d) => (d && d.mine ? "Your open duel" : `Open duel${d && d.maker ? ` from ${d.maker.handle}` : ""}`),
  sent: (d) => (d.mine ? "Sent. Your duel is open for 7 days: share its link from the duel's page." : `Sent. ${openVerdict(d.me && d.me.wpm, d)}${d.me && d.me.counted === false ? " Not counted, as you chose." : ""}`),
  /* Signed out: the verdict from this browser's own replay. */
  local: (v, d) => `${openVerdict(v.wpm, d)} Sign in to be counted.`,
};

function createReplayRun(kind, { id, stage, hintEl } = {}) {
  let item = null;
  let text = "";
  let signedOut = false;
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
      <p class="ranked-panel__body" id="${P}-note">${htmlEscape(body)}</p>${extra}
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
    show("", "Starting…");
    const who = await signedIn();
    if (who === null) { show(...kind.notHere, `<a class="btn btn--primary" href="/practice/">Take a test</a>`); return null; }
    if (!who && !kind.anyone) { show(...kind.needAccount, `<a class="btn btn--primary" href="/you/account/">Sign in</a>`); return null; }
    signedOut = !who;
    if (!ID_RE.test(String(id || ""))) { show(kind.gone[0], kind.gone[1], backOf(null)); return null; }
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
      return null;
    }
    const stop = kind.blocked && kind.blocked(d);
    if (stop) { show(stop[0], stop[1], backOf(d)); return null; }
    /* A duel on a quote's own board (release 41b, Duel on this text):
       its text is the frozen quote, loaded first. */
    if (/^q-/.test(String(d.board || ""))) {
      const ok = await import("../lb/quote-board.js").then((m) => m.loadQuoteBoards()).catch(() => false);
      if (!ok) { show(kind.label, `The ${kind.label.toLowerCase()}'s text did not load. Check your connection and try again.`, tryAgain); return null; }
    }
    /* A relay's part (release 68) is its own slice of the text. */
    try { text = kind.textOf ? kind.textOf(d) : rankedText(d.board, d.seed); if (!text) throw new Error("no text"); }
    catch { show(kind.gone[0], kind.gone[3], backOf(d)); return null; }
    if (stateRef) stateRef.words = text.split(" ").length;
    panel.hidden = true;
    panel.innerHTML = "";
    stage.hidden = false;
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
    state.words = 25;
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

  /* The card: a line that says what happened to the run. */
  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl || !item) return;
    const head = resultsEl.querySelector(".results__head");
    const box = document.createElement("section");
    box.className = "ranked-result";
    box.id = `${P}-result`;
    box.setAttribute("aria-label", kind.label);
    const eyebrow = `<p class="ranked-result__eyebrow">${htmlEscape(kind.name(item))}</p>`;
    const keylog = Array.isArray(r && r.keylog) ? r.keylog : [];
    const v = verifyRun({ target: text, log: keylog, board: item.board });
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
      verdict.textContent = kind.local(v, item);
      return;
    }
    verdict.textContent = "Sending…";
    (async () => {
      try {
        const m = await loadApi();
        const before = item;
        const d = await kind.send(m, item.id, toBase64Url(encodeLog(keylog, { quantum: 1 })), before);
        item = d;
        verdict.textContent = kind.sent(d, before);
        verdict.dataset.sent = "1";
        const more = kind.details ? kind.details(d) : "";
        if (more) box.insertAdjacentHTML("beforeend", more);
        const won = kind.earned ? kind.earned(d) : "";
        if (won) box.insertAdjacentHTML("beforeend", `<p class="ranked-result__earned" id="${P}-earned" role="status">${icon("trophy")}<span>${htmlEscape(won)}</span></p>`);
        if (kind.friend) addFriendTo(box, d);
      } catch (e) {
        const m = await loadApi();
        verdict.textContent = e && e.code === "refused" ? `Not sent: ${e.message}` : kind.errorText(m, e);
      }
    })();
  }

  return {
    board: null, label: kind.label,
    get caption() { return kind.name(item); },
    applyState, engineConfig: () => RANKED_ENGINE, nextText, started, decorateResults,
  };
}

export const createDuelRun = (opts) => createReplayRun(DUEL, opts);
export const createOpenDuelRun = (opts) => createReplayRun(OPEN, opts);
export const createGroupRaceRun = (opts) => createReplayRun(GROUP_RACE, opts);
export const createBracketRun = (opts) => createReplayRun(BRACKET, opts);
export const createRelayRun = (opts) => createReplayRun(RELAY, opts);

export default { createDuelRun, createGroupRaceRun, createBracketRun, createRelayRun };
