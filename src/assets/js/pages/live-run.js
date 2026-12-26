/* A live duel on the practice page: /practice/?live=<code> (release 479,
   L2; plans/duels-and-live-races.md, B2, B3, B5 to B7, B10).

   The whole live duel runs here, on the typing page, and the page loads
   this module only when its address asks for one, as it loads
   pages/duel-run.js for ?open=<code> (practice-boot.js loadRanked), so no
   page's first load holds any live code. The module is driven by the same
   few hooks as a ranked run: the text comes from here (nextText), the
   settings are the default ones a ranked run uses, Pause is off, and the
   results card gets one block of its own (decorateResults).

   What a person sees, in order:

   - The lobby stands where the typing text will be: the test ("25
     words"), a row for each seat (picture, codename, and a check when
     that person is ready; an empty seat reads "Waiting"), the link with
     Share and Copy link, then Ready, which has focus, Leave, and, for the
     duel's maker, Type it now, and Say (release 480, L3): a pop-up button
     of the site's phrases, sent by number (live/say.js). Each other
     seat's row has a mute button; a phrase from the other person shows
     beside their row for a few seconds and is said in the live region as
     "<codename>: <phrase>". Say is not in the race itself, only in the
     lobby and at the finish.
   - The countdown: the room sends one message, "start at this time on
     my clock" (B5). nextText answers with the text at once; the text is
     drawn dimmed, keys are held, and a large number counts 3, 2, 1 over
     it. The time is worked out from the clock each time it is drawn, so
     a tab that was hidden shows the right number.
   - The race: the person's own text and cursor, as in any test; the other
     person's cursor, with their picture riding on it, moves on this
     run's own clock, fed from the positions the room passes on (B5); a
     place list of two rows above the text on a computer and under it on a
     phone; and Leave, which asks once.
   - The finish: this person's run is sent to the account service to be
     replayed (POST /live/race/<code>/run), the place list shows the
     browser's own figure until the room's `result` gives the replayed
     one, a run the replay refuses is listed last as "Not counted", and
     Race again keeps the room.

   Nothing here decides a result. Positions move cursors and nothing else.
   When the room cannot open (the socket does not open, the service answers
   404, the lobby closed), the page says so in one line and offers the
   recorded duel, which is the same duel: /practice/?open=<code> for its
   maker and /d/<code> for anyone else. A person is never stuck.

   A group race (release 481, L4) is the same page with two to eight seats.
   Its lobby lists every seat, one row each; the maker presses Start once
   at least two seats are ready (live/messages.js, "start"), and a seat not
   ready when the countdown ends sits that round out: the page says "The
   race has started. You can join the next one." and shows the results when
   they come. In the race every other racer's cursor is drawn on a
   computer; on a phone only the one just ahead of the person and the one
   just behind. The place list holds everyone, one row each, and the finish
   lists everyone who raced, with the trophy on the winner. After a race
   Race again is a seat's Ready for the next round, and the maker's Start
   begins it. A group race adds nothing to a duel record.

   A signed-out visitor (release 480, L3) joins from the link as a guest:
   the account service makes a codename for the visit and signs a token
   (POST /live/guest), kept in this tab's session storage for its two
   hours so a reload does not spend another of the day's joins; the token
   rides on the socket's address and on the run. A guest races, may say
   phrases and may race again; nothing of theirs counts in a duel record,
   and there is no Add friend for or from a guest.

   Watching (release 482, L5; B4). Anyone with the link who arrives after the
   race has started, who comes when every seat is taken, or whose seat was
   not ready at Start, watches: the page draws the text, every racer's
   cursor and the place list by hand (live/watch-view.js; the typing engine
   is not loaded for them), has no input of its own, and shows the `eye`
   and "N watching" in its header. The room sends a late arrival the text's
   seed and the start time, so the cursors sit where the race is. A signed-
   out visitor watches with no guest codename and spends none of the day's
   guest joins (the socket's `?w=1`). When the race ends the watcher sees
   the results, and Take a seat asks the room for a free seat for the next
   race. The maker has Open to watch in the lobby. A racer sees the count in
   the lobby and at the finish, never in the race. */

import { rankedText, boardSpec, boardPlainLetters } from "../engine/ranked.js";
import { RACE_ENGINE } from "../lb/boards.js";
import { raceKindOf } from "../engine/rating.js";
import { boardTextsReady, ensureBoardTexts } from "../engine/board-texts.js";
import { verifiedMark } from "../lb/verified.js";
import { verifyRun } from "../engine/verify.js";
import { uncounted } from "../engine/paid.js";
import { encodeLog, toBase64Url } from "../share/codec.js";
import { createLiveClient } from "../live/client.js";
import { markColor, markName, markNode, marksFor } from "../util/racer-mark.js";
import { placeList, ordinal, placeWord, markWord } from "../social/place-list.js";
import { markTies, nobodyLeads, placeRace, placeRows } from "../engine/places.js";
import { setCodename, PROVEN } from "../social/rank-tag.js";
import { discNode } from "../social/person.js";
import { bodyBeside } from "../social/body-stand.js";
import { ratingFor, wantRatings } from "../social/ratings-of.js";
import { duelUrl } from "../social/open-duels.js";
import { normalizeInvite } from "../social/invites.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { speedFigure } from "../util/speed-figure.js";
import { reducedMotion, motionAllowed } from "../util/motion.js";
import { exactTime, spokenTime } from "../util/exact-time.js";
import { icon } from "../util/icons.js";
import { PHRASES } from "../social/phrases.js";
import { sayButton, SAID_MS } from "../live/say.js";
import { PaceCaret } from "../engine/pace-caret.js";
import { createWatchRace } from "../live/watch-view.js";
import { timelineOf } from "../live/replay-plan.js";
import { betweenLine, localDayStart } from "../live/between-races.js";
import { signedInHandle } from "../social/add-friend.js";
import { noteFlags } from "../social/name-flags.js";
import { noteWorn } from "../social/worn.js";

/* The replay (release 483, L5; B4a). The finish, for a racer and for a
   watcher, has Watch the replay: the watching view played from each racer's
   kept keystroke log, with Play or Pause, a bar, the time and a speed
   button (live/replay-view.js), fetched from GET /live/replay/<code>. It
   opens inline under the results, is shut by Close the replay, and holds
   the latest round, with a button for each round when there are more. The
   race's link opens on it once the room is gone: /practice/?live=<code>
   &replay=1 goes straight to it, and a link that finds the room closed asks
   the service whether a replay is kept and, if it is, offers Watch the
   replay beside the recorded duel, so neither door is lost. */

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');
/* What keeps a run from counting (workers/api/src/social/replay.ts). */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed"]);
const NOTE_KEY = "gt-live-note";
const GUEST_KEY = "gt-live-guest:";
const MUTE_KEY = "gt-live-mute:";
/* A place is said at most once every 10 seconds (B10). */
const PLACE_GAP_MS = 10_000;
/* Positions are sent at most twice a second (B7). */
const SEND_GAP_MS = 500;
/* The other cursor moves on at their last speed for up to 1.5 seconds
   when a position is late, then waits (B5). */
const COAST_MS = 1500;
/* Race now (release 540): recordings are seats numbered from here, past
   any seat a room can have. */
const REC_N = 100;
/* The open track (plans/racing.md, section 5): a person who began this
   text a few seconds before, in a race of their own, is a seat numbered
   from here; and everyone else on the text, at the finish, from TRACK_N. */
const AHEAD_N = 200;
const TRACK_N = 300;
const HERE_EARLIER = "Here now, began earlier";
/* "Recording", with the replay icon, after a recording's name. */
/* A person typing this text now, who began before you. */
function aheadMark() {
  const m = document.createElement("span");
  m.className = "live-rec live-rec--here";
  m.innerHTML = `${icon("radio")}<span>${HERE_EARLIER}</span>`;
  return m;
}
function recMark() {
  const m = document.createElement("span");
  m.className = "live-rec";
  m.innerHTML = `${icon("history")}<span>Recording</span>`;
  return m;
}

/* "Pacer", with its sign, after the name of a racer the site plays
   (plans/good-company.md): never a recording's mark, and never bare. */
function pacerMark() {
  const m = document.createElement("span");
  m.className = "live-rec live-rec--pacer";
  m.innerHTML = `${icon("pacer")}<span>Pacer</span>`;
  return m;
}
/* Said after its name, as ", recording" is said of a recording. */
const PACER_SAID = ", pacer";

const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
const wordsOfBoard = (board) => { const sp = boardSpec(board); return (sp && sp.words) || 25; };
const sessionGet = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const sessionPut = (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* the note is for this page only */ } };
/* The guest's token for this room, while it has more than a minute left. */
function storedGuest(code) {
  try {
    const g = JSON.parse(sessionGet(GUEST_KEY + code) || "null");
    if (g && typeof g.token === "string" && typeof g.handle === "string" && Date.parse(g.expiresAt) > Date.now() + 60_000) return g;
  } catch { /* none */ }
  return null;
}
function storedMutes(code) {
  try {
    const list = JSON.parse(sessionGet(MUTE_KEY + code) || "[]");
    return new Map(list.filter((x) => Array.isArray(x) && Number.isInteger(x[0]) && typeof x[1] === "string"));
  } catch { return new Map(); }
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
const btn = (id, text, cls = "btn") => { const b = el("button", cls, text); b.type = "button"; if (id) b.id = id; return b; };
/* The button that starts typing: the one key that is always up (plans/keys.md). */
const startKey = (b) => { b.dataset.startKey = ""; return b; };
const link = (id, href, text, cls = "btn") => { const a = el("a", cls, text); if (id) a.id = id; a.href = href; return a; };

export function createLiveRun({ id, stage, hintEl, solo = false } = {}) {
  /* `solo` (release RR7): a race against recordings with no room, for
     someone who is not signed in (live/solo-race.js). */
  const code = solo ? "SOLO" : normalizeInvite(id) || "";
  /* Everyone in a live race types under the same rules (lb/boards.js
     RACE_ENGINE), so its page has no Options, no pins, no restart and
     no keys that restart or end a test (the owner, December 16, 2026). */
  document.body.classList.add("is-live-room");
  const P = "tt-lr";
  /* Everything the run knows. */
  const S = {
    code, client: null, text: "", board: "", words: 25, mine: false,
    seats: new Map(), me: -1, roomState: "connecting", startSeq: 0, consumed: 0, start: null, waiters: [],
    view: "connecting", closedWhy: "", asked: false, note: sessionGet(NOTE_KEY) || "",
    tracks: new Map(), makerN: -1, kind: "duel", cap: 0, sat: false, racers: null, result: null, own: null, doneSent: false, againFrom: -1,
    engine: null, phase: "idle", lastSend: 0, lastI: -1, lastE: -1, frame: 0, ticker: 0,
    lastPlace: 0, lastPlaceAt: 0, lastRender: 0, lastSig: "", readyFocus: false, everOpen: false, lastThem: "", api: null,
    guest: null, said: new Map(), saidTimer: 0, muted: storedMutes(code),
    /* L5 */
    hasReplay: false, replayProbed: false, replayRound: 0,
    watchOpen: true, watching: 0, watchOnly: false, wr: null, wrOn: false, wtext: "", watchAt: 0, wseed: -1, wantSit: false, sitting: false, blocked: false, watchNote: "",
    /* Race now (release 540): { startsAt, recs, live } once the room says it
       starts by itself. `recs` are the recordings the service chose, each a
       seat of its own numbered from REC_N; `live` those whose logs play to
       the end of this text, with their tracks made. */
    rn: null,
    /* Between races (S5): the line for a signed-in racer, "" until it is read. */
    starts: new Map(), between: "", betweenEnd: "", betweenAt: 0,
    /* A racer moved to watching for 20 seconds without a key (S5). */
    idleNote: "",
  };
  let stateRef = null;
  let account = null;
  let inboxApi = null;
  const themN = () => { for (const n of S.seats.keys()) if (n !== S.me) return n; return -1; };
  const group = () => S.kind === "group";
  /* A group's Start belongs to its maker, and makership passes on when the
     maker goes (the room says who, by seat number). */
  const isMaker = () => S.me >= 0 && S.makerN === S.me;
  /* Each racer's positions, as the room passed them on. */
  const track = (n) => { let t = S.tracks.get(n); if (!t) { t = { samples: [], fin: null }; S.tracks.set(n, t); } return t; };
  /* The other seats racing this round, by seat number. A duel's one other
     seat always races; a group's are the ones that were ready at the start. */
  const others = () => [...[...S.seats.values()].filter((x) => x.n !== S.me && (!S.racers || S.racers.has(x.n))).sort((a, b) => a.n - b.n), ...(S.rn && S.rn.live ? S.rn.live : []), ...(S.rn && S.rn.ahead ? S.rn.ahead : []), ...(S.rn && S.rn.pacers ? S.rn.pacers : [])];
  /* The other people in this race: every other seat, and everyone on the
     open track. A recording is nobody, and neither is a pacer, whose track
     is drawn by its own clock as a recording's is and says `pacer`. */
  const company = () => others().filter((t) => { const tr = track(t.n); return !tr.rec || tr.ahead; }).length + ((S.rn && S.rn.others) || []).length;
  /* One person raced: no place, no win, and not a live race (plans/good-company.md, section 9). */
  const alone = () => !!S.rn && company() === 0;
  /* The seats that nobody and no recording fills (section 8): what the
     rule is told, with the person's own speed and their switch. */
  async function pacerRace(recordings, seed) {
    let prefs = {}, mine = 0;
    try { prefs = ((await import("../profiles.js")).getActive() || {}).preferences || {}; } catch { prefs = {}; }
    try { mine = Number(await (await import("../social/my-average.js")).browserAverage()) || 0; } catch { mine = 0; }
    return { seats: Math.max(seatCap(), 4), others: company(), recordings, speed: mine, seed: Math.floor(Number(seed)) || 0, on: prefs.racePacers !== false };
  }
  /* Each racer's mark (util/racer-mark.js), by seat: you are the circle, a
     recording's comes after the people's, and nobody's changes while they
     are here. */
  let marks = new Map();
  let markSig = "";
  const markOf = (n) => {
    const ns = [...[...S.seats.keys()].sort((a, b) => a - b), ...((S.rn && S.rn.recs) || []).map((r) => r.n), ...((S.rn && S.rn.ahead) || []).map((r) => r.n), ...((S.rn && S.rn.others) || []).map((r) => r.n), ...((S.rn && (S.rn.pacers || S.rn.seated)) || []).map((r) => r.n)];
    const sig = `${S.me}|${ns.join()}`;
    if (sig !== markSig) { markSig = sig; marks = marksFor(ns, S.me >= 0 ? S.me : null, marks); }
    return marks.get(n);
  };
  const caretOf = new Map();
  function dropCarets() {
    for (const c of caretOf.values()) { if (c.pc) c.pc.destroy(); else if (c.el && c.el.parentNode) c.el.remove(); }
    caretOf.clear();
  }
  /* A seat is a watcher's while this page has none (L5). */
  const watcher = () => S.me < 0;
  const seatOf = (n) => S.seats.get(n) || null;
  const them = () => seatOf(themN());
  const meSeat = () => seatOf(S.me);
  const themName = () => { const t = them(); return t ? t.handle : "your friend"; };

  /* ---- the panel, the polite region and the bar ---- */
  const panel = el("section", "ranked-panel live-panel");
  panel.id = P;
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", `${P}-title`);
  stage.parentNode.insertBefore(panel, stage);
  /* The page was kept from painting the ordinary test (is-live-boot,
     partials/practice/early-data.njk): it shows itself once the race's own
     panel or the race's text is drawn. */
  {
    const root = document.documentElement;
    const ready = () => !panel.hidden || stage.dataset.liveStart || document.getElementById(`${P}-bar`)?.hidden === false;
    const reveal = () => {
      if (!root.classList.contains("is-live-boot")) return;
      if (ready()) { requestAnimationFrame(() => root.classList.remove("is-live-boot")); return; }
      requestAnimationFrame(reveal);
    };
    reveal();
  }

  const sayEl = el("p", "visually-hidden");
  sayEl.id = `${P}-say`;
  sayEl.setAttribute("role", "status");
  sayEl.setAttribute("aria-live", "polite");
  stage.parentNode.insertBefore(sayEl, panel);
  /* One polite region with fixed sentences (B10). */
  function say(text) {
    sayEl.textContent = "";
    setTimeout(() => { sayEl.textContent = text; }, 30);
  }

  const bar = el("div", "live-bar");
  bar.id = `${P}-bar`;
  bar.hidden = true;
  const barHead = el("div", "live-bar__head");
  const barMark = el("p", "live-mark");
  barMark.innerHTML = `${icon("radio")}<span>Live</span>`;
  const barTitle = el("span", "live-bar__title");
  barMark.append(barTitle);
  const leaveBtn = btn(`${P}-leave-race`, "Leave", "btn btn--small");
  /* The road's sounds, the games' own switch (games/sounds.js): shown while the road is the track. */
  const soundBtn = btn(`${P}-sound`, "", "btn btn--small btn--icon live-sound");
  soundBtn.hidden = true;
  soundBtn.setAttribute("aria-label", "Game sounds");
  const soundShow = (v) => { soundBtn.setAttribute("aria-pressed", String(v)); soundBtn.innerHTML = icon(v ? "volume-2" : "volume-x"); };
  soundShow(true);
  barHead.append(barMark, soundBtn, leaveBtn);
  const confirmBox = el("div", "live-confirm");
  confirmBox.id = `${P}-confirm`;
  confirmBox.hidden = true;
  confirmBox.setAttribute("role", "group");
  confirmBox.setAttribute("aria-labelledby", `${P}-confirm-q`);
  const confirmQ = el("p", "live-confirm__q", "Leave the race? Your run will not count.");
  confirmQ.id = `${P}-confirm-q`;
  const confirmYes = btn(`${P}-leave-yes`, "Leave", "btn btn--small");
  const confirmNo = btn(`${P}-leave-no`, "Stay", "btn btn--small btn--primary");
  const confirmRow = el("div", "live-confirm__actions");
  confirmRow.append(confirmNo, confirmYes);
  confirmBox.append(confirmQ, confirmRow);
  const places = el("div", "live-places");
  places.id = `${P}-places`;
  bar.append(barHead, confirmBox);
  const wide = window.matchMedia ? window.matchMedia("(min-width: 640px)") : { matches: true, addEventListener() {} };

  /* The bar and the list go above the text on a computer and under it
     on a phone (B3). */
  function placeBar() {
    const text = stage.querySelector("#tt-text");
    if (!text || !text.parentNode) { if (!bar.isConnected) stage.prepend(bar); if (!places.isConnected) bar.after(places); bar.after(trackHost); return; }
    text.parentNode.insertBefore(bar, text);
    text.parentNode.insertBefore(trackHost, text);
    if (wide.matches) text.parentNode.insertBefore(places, text);
    else text.after(places);
  }
  if (wide.addEventListener) wide.addEventListener("change", () => { if (bar.isConnected) placeBar(); });

  /* ---- the account and the service ---- */
  async function signedIn() {
    if (!apiTagged()) return null;
    if (!account) {
      try { account = await import("../account.js"); } catch { return false; }
    }
    const st = await account.bootAccount();
    return !!(account.getAccount() || (st && st.state === "signed-in"));
  }
  const inbox = async () => (inboxApi ||= await import("../net/inbox-api.js"));
  /* A race a visitor made has no recorded duel behind it (S.noDuel, from
     the room's facts): its way on is Race now. */
  const recordedHref = () => (S.noDuel ? "/race/#now" : S.mine ? `/practice/?open=${encodeURIComponent(S.code)}` : `/d/${encodeURIComponent(S.code)}`);
  const recordedWord = () => (S.noDuel ? "Race now" : S.mine ? "Type it now" : "Open the duel");
  const recordedLine = () => (S.noDuel ? "" : "You can still take the duel as a recording.");

  /* ---- the panel's views ---- */
  function show(title, body, actions = []) {
    panel.replaceChildren();
    if (title) { const h = el("h2", "ranked-panel__title", title); h.id = `${P}-title`; panel.append(h); }
    if (body) { const p = el("p", "ranked-panel__body", body); p.id = `${P}-note-line`; panel.append(p); }
    if (actions.length) { const a = el("p", "ranked-panel__actions"); a.append(...actions); panel.append(a); }
    panel.hidden = false;
    stage.hidden = true;
    bar.hidden = true;
    places.hidden = true;
    if (hintEl) hintEl.textContent = "";
  }

  /* ---- Say and mute (L3) ---- */
  /* The one Say button, moved between the lobby and the finish so an open
     list is not lost when a seat's row changes. */
  const sayCtl = sayButton({ id: `${P}-phrase`, onSay: (k) => sendPhrase(k) });
  function sendPhrase(k) {
    if (!S.client || S.me < 0) return;
    S.client.say(k);
    markSaid(S.me, k);
  }
  /* A phrase stays beside its seat's row for a few seconds. */
  function markSaid(n, k) {
    S.said.set(n, { k, until: Date.now() + SAID_MS });
    paintSaid();
  }
  function paintSaid() {
    clearTimeout(S.saidTimer);
    const now = Date.now();
    for (const [n, v] of S.said) if (v.until <= now) S.said.delete(n);
    for (const root of [panel, box]) {
      if (!root) continue;
      root.querySelectorAll(".live-said").forEach((x) => x.remove());
      for (const [n, v] of S.said) {
        const row = root.querySelector(`[data-n="${n}"]`);
        if (!row) continue;
        const t = el("span", "live-said", PHRASES[v.k]);
        t.setAttribute("aria-hidden", "true");
        row.append(t);
      }
    }
    if (S.said.size) S.saidTimer = setTimeout(paintSaid, Math.max(100, Math.min(...[...S.said.values()].map((v) => v.until)) - now + 20));
  }
  function saveMutes() { sessionPut(MUTE_KEY + S.code, JSON.stringify([...S.muted])); }
  function muteButton(n, s) {
    const on = S.muted.has(n);
    const b = btn(`${P}-mute-${n}`, "", "btn btn--icon live-mute");
    b.setAttribute("aria-label", `Mute ${s.handle}`);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.innerHTML = icon(on ? "volume-x" : "volume-2");
    b.addEventListener("click", () => toggleMute(n));
    return b;
  }
  function toggleMute(n) {
    const s = seatOf(n);
    if (!s || n === S.me || !S.client) return;
    const on = !S.muted.has(n);
    if (on) { S.muted.set(n, s.handle); S.said.delete(n); } else S.muted.delete(n);
    S.client.mute(n, on);
    saveMutes();
    say(on ? `Muted ${s.handle}.` : `Unmuted ${s.handle}.`);
    if (S.phase === "finished" && box && box.isConnected && S.view !== "lobby") renderFinish(); else paintLobby();
  }
  /* A mute is the room's, kept for the seat; this page keeps the person's
     codename beside it, so a stranger who takes the same seat is not muted
     by mistake. */
  function reconcileMutes() {
    for (const [n, h] of [...S.muted]) {
      const s = seatOf(n);
      if (!s) continue;
      if (s.handle === h) { if (S.client) S.client.mute(n, true); continue; }
      S.muted.delete(n);
      if (S.client) S.client.mute(n, false);
    }
    saveMutes();
  }

  /* The season rating beside a codename (social/ratings-of.js): asked for
     once, and the lists redrawn when it arrives. A guest has none. */
  const redrawRatings = () => { if (S.phase === "finished" && box && box.isConnected && S.view !== "lobby") renderFinish(); else paintLobby(); };
  const wantOf = (...seats) => wantRatings(seats.filter((x) => x && !x.guest).map((x) => x.handle), redrawRatings);
  const ratingOf = (x) => (x && !x.guest ? ratingFor(x.handle) : undefined);
  const ratingTail = (r) => (r && r.rating ? `, rating ${Math.round(r.rating).toLocaleString("en-US")}` : "");

  const seatRow = (n, s) => {
    const li = el("li", "live-seat");
    li.dataset.n = String(n);
    if (!s) {
      li.dataset.empty = "";
      li.append(el("span", "live-seat__who live-seat__empty", "Waiting"));
      return li;
    }
    const who = el("span", "live-seat__who");
    const name = el("span", "live-seat__name");
    setCodename(name, s.handle, s.rank || undefined, PROVEN);
    const mark = markOf(n);
    /* The seat's person stands whole where their picture is a character (plans/gorilla-body.md; social/body-stand.js). The name beside it is the text. */
    const stand = el("span", "live-seat__stand"), disc = discNode(s.handle, "live-seat__disc", s.pic, s.rank || undefined, { patch: false, proven: true });
    stand.append(disc);
    who.append(stand);
    bodyBeside(disc, s.handle, s.pic, { size: 144 });
    if (mark !== undefined) { who.append(markNode(mark, "live-seat__mark")); name.append(el("span", "visually-hidden", `, ${markName(mark)}`)); }
    who.append(name);
    if (n === S.me) name.append(el("span", "live-seat__you", " (you)"));
    wantOf(s);
    const pts = ratingOf(s);
    if (pts) who.append(el("span", "live-seat__rating", `Rating ${Math.round(pts).toLocaleString("en-US")}`));
    /* The seat's state in words at the row's end (the lobby of December
       16, 2026): Ready with its check, Not ready, or Reconnecting. */
    const state = el("span", "live-seat__state");
    /* Only Reconnecting is said (release 983): nobody presses Ready, so a
       seat that is here needs no word. */
    if (!s.here) {
      state.dataset.here = "0";
      state.innerHTML = `${icon("wifi-off")}<span>Reconnecting</span>`;
    } else if (s.away && n !== S.me) {
      /* The person's page is out of view: said, since the race waits for
         them. */
      state.dataset.away = "";
      state.innerHTML = "<span>Away</span>";
    }
    li.append(who, state);
    if (n !== S.me && S.me >= 0) li.append(muteButton(n, s));
    return li;
  };

  /* A duel shows its two seats. A group shows each seat taken and one
     more that reads Waiting while there is room (up to eight). */
  const seatCap = () => (group() ? S.cap || 8 : 2);
  function seatList() {
    const ul = el("ul", "live-seats");
    ul.id = `${P}-seats`;
    ul.setAttribute("aria-label", "Seats");
    const ns = [...S.seats.keys()].sort((a, b) => a - b);
    for (const n of ns) ul.append(seatRow(n, S.seats.get(n)));
    const rows = group() ? Math.min(seatCap(), ns.length + 1) : 2;
    for (let i = ns.length; i < rows; i++) ul.append(seatRow(-1 - i, null));
    return ul;
  }
  /* Start (a group's maker): at least two seats are ready, this one among
     them. Race again is a seat's Ready after a race, so the same count. */
  const readyCount = () => [...S.seats.values()].filter((x) => x.ready && x.here !== false).length;
  const canStart = () => { const m = meSeat(); return !!m && [...S.seats.values()].filter((x) => x.n !== S.me && x.ready && x.here !== false).length >= 1; };
  function pressStart() {
    const m = meSeat();
    if (!m || !S.client || !canStart()) return;
    /* Start is the maker's own Ready too, and the room does not echo it
       back: a maker who held the race counts as racing from here. */
    S.holding = false;
    if (!m.ready) S.seats.set(S.me, { ...m, ready: true });
    S.client.start();
    S.readyFocus = true;
  }

  /* The word Live and, when anyone is watching, the eye and how many, in
     words: "3 watching" (B4). A racer sees it in the lobby and at the
     finish and never in the race; a watcher always. */
  function watchingSpan(n) {
    const w = el("span", "live-watching");
    w.id = `${P}-watching`;
    w.innerHTML = `${icon("eye")}<span class="live-watching__n">${n} watching</span>`;
    return w;
  }
  /* Live is said only of a race with a person in it (plans/racing.md,
     RC1): another seat that races, or somebody on this text on the open
     track. A Race now against recordings alone is a race, and is not
     called live, in its bar, at its finish, or to a screen reader. */
  const liveRace = () => !S.rn
    || [...S.seats.values()].some((x) => x.n !== S.me && (!S.racers || S.racers.has(x.n)))
    || ((S.rn.ahead || []).length + (S.rn.others || []).length) > 0;
  function liveMark(n, always = false) {
    const mark = el("p", "live-mark");
    mark.innerHTML = `${icon("radio")}<span>Live</span>`;
    if (n > 0 || always) mark.append(watchingSpan(n));
    return mark;
  }
  /* Open to watch: the maker's switch in the lobby (B4). */
  function watchSwitch() {
    const on = S.watchOpen;
    const b = btn(`${P}-open-watch`, "", "glist__row live-switch");
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.innerHTML = `<span class="glist__label">Open to watch<span class="glist__sub">Anyone with the link can watch.</span></span><span class="switch__track" aria-hidden="true"></span>`;
    b.addEventListener("click", () => {
      if (!S.client) return;
      S.watchNote = "";
      S.watchOpen = !S.watchOpen;
      S.client.watch(S.watchOpen);
      paintLobby();
    });
    return b;
  }
  /* Open race (release 549): the maker's switch in the lobby, which lists
     the race under Open races on the Race page until it starts. Asked of
     the service once; until it answers, the switch is not drawn. */
  function wordsRow() {
    const row = el("label", "glist__row live-words");
    row.setAttribute("for", `${P}-words`);
    row.append(el("span", "glist__label", "Words"));
    const sel = document.createElement("select");
    sel.id = `${P}-words`;
    sel.className = "lib-select";
    for (const n of [10, 25, 50, 100]) { const o = document.createElement("option"); o.value = String(n); o.textContent = String(n); if (n === Number(S.words)) o.selected = true; sel.append(o); }
    sel.addEventListener("change", async () => {
      sel.disabled = true;
      try {
        if (!S.api) S.api = await import("../net/live-api.js");
        await S.api.setRoomBoard(S.code, `words-${sel.value}`, S.guest ? S.guest.token : "");
        S.watchNote = "";
      } catch (e) { S.watchNote = S.api ? S.api.liveErrorText(e) : ""; }
      /* The room sends itself again with the new board; until then the
         page shows what it has. */
      paintLobby();
      const again = document.getElementById(`${P}-words`);
      if (again) again.focus();
    });
    row.append(sel);
    return row;
  }
  function openSwitch() {
    const on = !!S.listOpen;
    const b = btn(`${P}-open-race`, "", "glist__row live-switch");
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.innerHTML = `<span class="glist__label">Open race<span class="glist__sub">Listed on the Race page until it starts.</span></span><span class="switch__track" aria-hidden="true"></span>`;
    b.addEventListener("click", async () => {
      const want = !S.listOpen;
      b.disabled = true;
      try {
        if (!S.api) S.api = await import("../net/live-api.js");
        S.listOpen = !!(await S.api.setRoomOpen(S.code, want)).on;
        S.watchNote = "";
      } catch (e) { S.watchNote = S.api ? S.api.liveErrorText(e) : ""; }
      paintLobby();
      const again = document.getElementById(`${P}-open-race`);
      if (again) again.focus();
    });
    return b;
  }
  function askOpen() {
    if (S.listOpen !== undefined || S.listAsked) return;
    S.listAsked = true;
    (async () => {
      try {
        if (!S.api) S.api = await import("../net/live-api.js");
        S.listOpen = !!(await S.api.getRoomOpen(S.code)).on;
        if (S.view === "lobby") paintLobby();
      } catch { /* no switch: the race stays as it is */ }
    })();
  }
  const iMake = () => (group() ? isMaker() : S.mine);

  /* The lobby, and the same view while waiting to race again. */
  /* Race now's lobby (release 540): the seats, real people first, then the
     recordings; one line that counts down to the start, which the room
     makes by itself; Say and Leave. Nobody presses Ready. */
  const rnStartsIn = () => {
    if (!S.rn) return 0;
    const at = S.client && S.client.localTime ? S.client.localTime(S.rn.startsAt) : S.rn.startsAt;
    return Math.max(0, Math.ceil((at - Date.now()) / 1000));
  };
  const rnLine = () => {
    const s = rnStartsIn();
    return s > 0 ? `The race starts in ${s} ${s === 1 ? "second" : "seconds"}.` : "The race is starting.";
  };
  /* The same line for a group that starts by itself, from the time the
     room gave on its own clock. */
  const startsLine = (roomAt) => {
    const at = S.client && S.client.localTime ? S.client.localTime(roomAt) : roomAt;
    const s = Math.max(0, Math.ceil((at - Date.now()) / 1000));
    return s > 0 ? `The race starts in ${s} ${s === 1 ? "second" : "seconds"}.` : "The race is starting.";
  };
  /* Race this (release 546): "The race of December 14", in UTC as the
     service keeps the day. */
  const pastTitle = (day) => {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(day || "") ? new Date(`${day}T12:00:00Z`) : null;
    return d ? `The race of ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}` : "Race this";
  };
  /* The room's new start. Wait longer left this page with the quick start
     (release 978): a Race now waits for nobody. A page older than that may
     still ask the room to wait, and this one follows what the room says. */
  function onWait(m) {
    /* A group of friends (release 983): when the room will start by
       itself, or 0 when its maker holds it. */
    if (!S.rn && typeof m.startsAt === "number") {
      S.autoAt = m.startsAt > 0 ? m.startsAt : 0;
      S.heldRoom = !(m.startsAt > 0);
      if (S.view === "lobby" && S.roomState === "lobby") lobby();
      return;
    }
    if (!S.rn || typeof m.startsAt !== "number") return;
    S.rn.startsAt = m.startsAt;
    if (S.view === "lobby" && S.roomState === "lobby") {
      const keep = document.activeElement && document.activeElement.id;
      nowLobby();
      const again = keep && document.getElementById(keep);
      if (again) again.focus();
    }
  }
  /* Between races (S5, item 6): signed in only, on the Race now lobby and
     on the finish. The line is the service's; it is read once for the
     lobby and again when a result comes, and drawn wherever one stands. */
  const betweenOn = () => !S.guest && !S.watchOnly && !!signedInHandle();
  function betweenNode(id) {
    const p = el("p", "live-between");
    p.id = id;
    writeBetween(p);
    return p;
  }
  /* At a finish it stands above Race again, so its line is kept from the
     first (plans/motion-2.md, M8), and stays empty if there is nothing. */
  function writeBetween(p) {
    const end = p.id.endsWith("-finish");
    p.textContent = (end ? S.betweenEnd : S.between) || (end ? "\u00a0" : "");
    p.hidden = !p.textContent;
  }
  function paintBetween() {
    for (const p of document.querySelectorAll(".live-between")) writeBetween(p);
  }
  async function loadBetween(force) {
    if (!betweenOn() || (!force && S.betweenAt)) return;
    S.betweenAt = Date.now();
    try {
      if (!S.api) S.api = await import("../net/live-api.js");
      const mine = await S.api.getMyRaces(localDayStart());
      S.between = betweenLine(mine);
      /* On a finish one race's average is the speed in the list above it. */
      S.betweenEnd = betweenLine(mine, undefined, { finish: true });
      paintBetween();
    } catch { /* the page stands without the line */ }
  }
  function nowLobby() {
    panel.replaceChildren();
    const h = el("h2", "ranked-panel__title", S.rn.past ? pastTitle(S.rn.past.day) : "Race now");
    h.id = `${P}-title`;
    if (liveRace()) panel.append(liveMark(0));
    panel.append(h);
    /* The quick start (release 978): a Race now's room calls the countdown
       half a second after this page reaches it, so the text is about to
       take this panel's place. Its seats are not drawn for that moment:
       a list that came and went would be a lurch. The title and one line
       stand, and the racers are on the track with the text. A service
       older than the release still waits ten seconds, and the daily race
       its ten minutes; their lobbies are drawn in full, below. */
    /* A visitor's race (live/solo-race.js) has no room and no wait at all:
       its start is three seconds on, the countdown itself, so its seats
       are never drawn either. */
    if (solo || (!S.rn.onHour && rnStartsIn() === 0)) {
      const due = el("p", "ranked-panel__status", rnLine());
      due.id = `${P}-now-line`;
      due.setAttribute("role", "status");
      panel.append(due);
      panel.hidden = false;
      stage.hidden = true;
      bar.hidden = true;
      places.hidden = true;
      if (hintEl) hintEl.textContent = "";
      return;
    }
    const ul = el("ul", "live-seats");
    ul.id = `${P}-seats`;
    ul.setAttribute("aria-label", "Seats");
    const ns = [...S.seats.keys()].sort((a, b) => a - b);
    for (const n of ns) ul.append(seatRow(n, S.seats.get(n)));
    for (const r of (S.rn.recs || [])) {
      const li = seatRow(r.n, { ...r, here: true, ready: false });
      li.dataset.rec = "";
      /* A recording has no phrases to mute. */
      for (const b of li.querySelectorAll("button")) b.remove();
      /* "Recording" where a seat says Ready or Not ready: a recording
         never readies (the owner, December 20, 2026: the two were drawn
         over each other). */
      const st = li.querySelector(".live-seat__state");
      const mark = recMark();
      mark.classList.add("live-seat__state");
      if (st) st.replaceWith(mark); else li.append(mark);
      ul.append(li);
    }
    /* A seat the site will play, named for what it is. */
    for (const r of (S.rn.seated || [])) {
      const li = seatRow(r.n, { ...r, here: true, ready: false });
      li.dataset.pacer = "";
      for (const b of li.querySelectorAll("button")) b.remove();
      const st = li.querySelector(".live-seat__state");
      const mark = pacerMark();
      mark.classList.add("live-seat__state");
      if (st) st.replaceWith(mark); else li.append(mark);
      ul.append(li);
    }
    const taken = ns.length + (S.rn.recs || []).length + (S.rn.seated || []).length;
    for (let i = taken; i < seatCap(); i++) ul.append(seatRow(-1 - i, null));
    panel.append(ul);
    const line = el("p", "ranked-panel__status", rnLine());
    line.id = `${P}-now-line`;
    line.setAttribute("role", "status");
    panel.append(line);
    if (betweenOn()) { panel.append(betweenNode(`${P}-between`)); loadBetween(); }
    const more = el("div", "live-foot");
    const leave = btn(`${P}-leave`, "Leave");
    leave.addEventListener("click", () => leaveNow());
    more.append(sayCtl.el, leave);
    panel.append(more);
    panel.hidden = false;
    stage.hidden = true;
    bar.hidden = true;
    places.hidden = true;
    if (hintEl) hintEl.textContent = "";
    paintSaid();
    clearInterval(S.rnTick);
    S.rnTick = setInterval(() => {
      const l = document.getElementById(`${P}-now-line`);
      if (!l || S.view !== "lobby") { clearInterval(S.rnTick); return; }
      const t = rnLine();
      if (l.textContent !== t) l.textContent = t;
    }, 500);
  }

  function lobby() {
    const keep = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.id : "";
    const again = S.roomState === "finished";
    if (S.rn && !again && S.roomState === "lobby") { nowLobby(); return; }
    panel.replaceChildren();
    const mark = liveMark(S.watching > 0 ? S.watching : 0);
    const h = el("h2", "ranked-panel__title", again ? "Race again" : `${S.words} words`);
    h.id = `${P}-title`;
    panel.append(mark, h);
    /* A seat that sat the round out sees how it went. */
    if (again && group() && S.sat && S.result) {
      const holder = el("div", "live-list");
      holder.id = `${P}-sat-list`;
      holder.append(...markedList(rowsFromResult()));
      panel.append(holder);
    }
    panel.append(seatList());
    const full = S.seats.size >= seatCap();
    let invite = null;
    if (!full && !again) {
      const url = duelUrl(S.code, location.origin);
      /* The invite (the lobby of December 16, 2026): one row, the link
         without its https://, which fits a phone's line whole, and one
         button: Share where the device can share, Copy link where it
         cannot. */
      const box = el("div", "live-invite");
      box.id = `${P}-share`;
      const what = el("div", "live-invite__what");
      what.append(el("span", "live-invite__label", "Invite"));
      const l = el("span", "live-invite__link", url.replace(/^https?:\/\//, ""));
      l.id = `${P}-link`;
      what.append(l);
      const canShare = typeof navigator.share === "function";
      /* Alone in the room, sending the link is the one thing the page
         asks for, so it is the black button; with a racer here, it is quiet. */
      const lone = ![...S.seats.values()].some((x) => x.n !== S.me && x.here !== false);
      const share = btn(canShare ? `${P}-share-btn` : `${P}-copy`, canShare ? "Share" : "Copy link", lone ? "btn btn--primary live-invite__btn" : "btn live-invite__btn");
      const note = el("p", "live-invite__status");
      note.id = `${P}-share-status`;
      note.setAttribute("role", "status");
      /* Made in one press on the Race page (release 990), which copied the
         link in that press: said here once. */
      try { if (sessionStorage.getItem("gt-live-copied") === S.code) { S.copiedNote = true; sessionStorage.removeItem("gt-live-copied"); } } catch { /* nothing to say */ }
      if (S.copiedNote) note.textContent = "Link copied.";
      const doCopy = async () => {
        try { await navigator.clipboard.writeText(url); note.textContent = "Link copied."; } catch { note.textContent = "The link could not be copied."; }
      };
      share.addEventListener("click", async () => {
        if (canShare) { try { await navigator.share({ title: "GuerillaType", text: "Race me now on GuerillaType.", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
        doCopy();
      });
      box.append(what, share, note);
      invite = box;
    }
    const main = el("p", "ranked-panel__actions live-main");
    const startLine = (text) => { const line = el("p", "ranked-panel__status", text); line.id = `${P}-start-line`; line.setAttribute("role", "status"); return line; };
    if (again && group()) {
      const b = startKey(btn(`${P}-again`, "Race again", "btn btn--primary"));
      b.disabled = S.asked || S.me < 0;
      b.addEventListener("click", () => raceAgain());
      main.append(b);
      panel.append(main);
      if (isMaker()) {
        const st = startKey(btn(`${P}-start`, "Start", canStart() ? "btn btn--primary" : "btn"));
        st.disabled = !canStart();
        st.addEventListener("click", () => pressStart());
        main.append(st);
        if (st.disabled) { st.setAttribute("aria-describedby", `${P}-start-line`); panel.append(startLine("Start needs at least two ready seats.")); }
      } else if (S.makerN >= 0) {
        const line = el("p", "ranked-panel__status", S.asked ? "Waiting for the maker to start." : "Press Race again to join the next round.");
        line.id = `${P}-again-line`;
        line.setAttribute("role", "status");
        panel.append(line);
      }
    } else if (again) {
      const t = them();
      const b = startKey(btn(`${P}-again`, "Race again", "btn btn--primary"));
      b.disabled = S.asked || !t;
      main.append(b);
      b.addEventListener("click", () => raceAgain());
      const line = el("p", "ranked-panel__status", !t ? `${S.lastThem || "Your friend"} has left.` : S.asked ? `Waiting for ${t.handle} to race again.` : S.againFrom >= 0 ? `${t.handle} wants to race again.` : "");
      line.id = `${P}-again-line`;
      line.setAttribute("role", "status");
      panel.append(main, line);
    } else {
      /* Nobody presses Ready (release 983): a seat is ready as it is
         taken (onRoom), and the room starts by itself. A race of two
         starts when the second racer sits. A group's countdown is called
         ten seconds after the latest person sat; its maker may start it
         sooner, or hold it, and then only Start begins it. One line says
         which of these it is. With a service from before the release a
         group still waits for its maker's Start, and the line says so. */
      const others = [...S.seats.values()].filter((x) => x.n !== S.me && x.here !== false).length;
      /* Somebody whose page is out of view is not a racer who is ready:
         the room starts nothing on them, and the line says who is away.
         In a group they are not waited for once two are in view. */
      const awayOnes = [...S.seats.values()].filter((x) => x.n !== S.me && x.here !== false && x.away);
      const waitsOn = awayOnes.length && others - awayOnes.length < 1 ? awayOnes[0] : null;
      const text = !others ? "The race starts when a second racer sits."
        : waitsOn ? `${waitsOn.handle} is away. The race starts when they are back.`
        : !group() ? "The race is starting."
        : S.autoAt > 0 && !S.heldRoom ? startsLine(S.autoAt)
        : isMaker() ? "" : "Waiting for the maker to start.";
      if (group() && isMaker() && others) {
        const st = startKey(btn(`${P}-start`, "Start", "btn btn--primary"));
        st.disabled = !canStart();
        st.addEventListener("click", () => pressStart());
        main.append(st);
        if (S.autoAt > 0 && !S.heldRoom) {
          const hold = btn(`${P}-hold`, "Hold");
          hold.addEventListener("click", () => {
            const mm = meSeat();
            if (!mm || !S.client) return;
            /* The maker's Not ready, which the room takes as a hold. */
            S.holding = true; S.heldRoom = true; S.autoAt = 0;
            S.client.ready(false);
            S.seats.set(S.me, { ...mm, ready: false });
            lobby();
          });
          main.append(hold);
        }
        panel.append(main);
      }
      if (text) panel.append(startLine(text));
      /* Beside that line, a way not to wait: Race now, against recordings. */
      if (waitsOn) {
        const rn = btn(`${P}-race-now`, "Race now");
        rn.addEventListener("click", () => location.assign("/race/#now"));
        main.append(rn);
        if (!main.isConnected) panel.append(main);
      }
      clearInterval(S.autoTick);
      if (S.autoAt > 0 && !S.heldRoom) S.autoTick = setInterval(() => {
        const l = document.getElementById(`${P}-start-line`);
        if (!l || S.view !== "lobby" || !(S.autoAt > 0)) { clearInterval(S.autoTick); return; }
        const t = startsLine(S.autoAt);
        if (l.textContent !== t) l.textContent = t;
      }, 500);
    }
    if (invite) panel.append(invite);
    /* Ask friends (release 990): under the invite, for the race's maker
       who is signed in and has a friend. It opens the friends' list the
       sheet had, the ones on the site now first, and sends the same
       notice (live/ask-friends.js). */
    if (invite && iMake() && !S.guest) {
      if (S.friendsN === undefined) {
        S.friendsN = 0;
        import("../live/ask-friends.js").then((m) => m.friendsToAsk()).then((f) => { S.friendsN = f.length; if (f.length && S.view === "lobby" && S.roomState === "lobby") paintLobby(); }).catch(() => {});
      }
      if (S.friendsN > 0) {
        const row = el("p", "ranked-panel__actions live-ask");
        const ask = btn(`${P}-ask`, "Ask friends");
        ask.addEventListener("click", async () => { const m = await import("../live/ask-friends.js"); m.openAskFriends(S.code); });
        row.append(ask);
        panel.append(row);
      }
    }
    /* The maker's settings for this race, as switch rows (December 16,
       2026), where they were buttons that read On and Off. */
    if (iMake() && !again) {
      askOpen();
      const g = el("div", "glist glist--inset live-settings");
      const grp = el("div", "glist__group");
      const t = el("p", "glist__title", "This race");
      const rows = el("div", "glist__rows");
      /* The race's length (release 990): 10, 25, 50 or 100 words, as the
         sheet that made races offered, chosen here before the first
         start. Not a Race now, whose text comes with its recordings. */
      if (!S.rn && (!S.guest || S.noDuel)) rows.append(wordsRow());
      rows.append(watchSwitch());
      if (S.listOpen !== undefined && !S.guest) rows.append(openSwitch());
      grp.append(t, rows);
      if (S.watchNote) { const wn = el("p", "glist__footnote", S.watchNote); wn.id = `${P}-watch-note`; wn.setAttribute("role", "status"); grp.append(wn); }
      g.append(grp);
      panel.append(g);
    }
    /* Say and Leave, side by side and of one width. */
    const more = el("div", "live-foot");
    const leave = btn(`${P}-leave`, "Leave");
    leave.addEventListener("click", () => leaveNow());
    more.append(sayCtl.el, leave);
    panel.append(more);
    if (S.mine && !again) {
      /* The recorded duel, for its maker who would rather not wait: a
         quiet line, not a third button. */
      const line = el("p", "live-later");
      const now = btn(`${P}-type-now`, "Type it now", "btn btn--quiet");
      now.addEventListener("click", () => typeItNow());
      /* A maker alone may race recordings at once instead (release 983):
         the Race page's own Race now, pressed for them. */
      const alone = ![...S.seats.values()].some((x) => x.n !== S.me && x.here !== false);
      if (alone && !S.guest) {
        const rn = btn(`${P}-race-now`, "Race now", "btn btn--quiet");
        rn.addEventListener("click", () => location.assign("/race/#now"));
        /* "or", with no comma: a comma after a button stood apart from it
           by the button's own padding (seen December 26, 2026). */
        line.append(el("span", "", "Rather not wait? "), rn, el("span", "", " or "), now, el("span", "", " as a recorded duel."));
      } else line.append(el("span", "", "Rather not wait? "), now, el("span", "", " as a recorded duel."));
      panel.append(line);
    }
    if (S.note) { const n = el("p", "ranked-panel__status", S.note); n.id = `${P}-note`; panel.append(n); }
    panel.hidden = false;
    stage.hidden = true;
    bar.hidden = true;
    places.hidden = true;
    if (hintEl) hintEl.textContent = "";
    paintSaid();
    /* Ready has focus in the lobby (B10); Race again at a finish. */
    const target = keep ? panel.querySelector(`#${keep}`) : null;
    if (target && !target.disabled) target.focus({ preventScroll: true });
    else if (!S.readyFocus) {
      /* With Ready gone (release 983), the lobby's focus goes to what the
         page asks for: Start for a group's maker, else the invite. */
      const first = panel.querySelector(`#${P}-again:not(:disabled), #${P}-start:not(:disabled), #${P}-share-btn, #${P}-copy`);
      if (first) { first.focus({ preventScroll: true }); S.readyFocus = true; }
    }
  }

  /* The room could not open, or has closed: the recorded duel is the same
     duel, and nothing has gone wrong. */
  function closedView(why) {
    S.view = "closed";
    S.closedWhy = why;
    settle(null);
    /* The title says why; the way on is the same for all. */
    const title = {
      fallback: "The live race could not open",
      lobby: "This race closed",
      over: "This race is over",
      full: "This race is full",
      started: "This race has started",
      nowatch: "This race is not open to watch",
      crowded: "This race has all the watchers it can hold",
      watchlost: "The connection was lost",
      taken: "You joined this race from another tab",
      left: "You left the race",
      lost: "The connection was lost",
    }[why] || "This race is not open";
    const acts = [link(`${P}-recorded`, recordedHref(), recordedWord(), "btn btn--primary")];
    show(title, recordedLine(), acts);
    /* A race that has run is kept (since December 16, 2026, for good): the replay is offered beside the
       recorded duel, and neither door is lost (release 483). */
    if (why !== "taken" && why !== "left") probeReplay(why);
  }

  /* A signed-out browser has joined all the live races a day allows (B11):
     the service's own sentence says so and what to do next. */
  function guestLimitView(e) {
    S.view = "closed";
    settle(null);
    show("No more live races today", S.api.liveErrorText(e),
      [link(`${P}-signin`, "/you/account/", "Sign in", "btn btn--primary"), link(`${P}-recorded`, "/practice/", "Take a test")]);
  }

  /* ---- leaving, Type it now, Race again ---- */
  /* Give up the seat, then go: the room is told before the page is gone. */
  async function leaveThen(href) {
    if (S.client) { S.client.leave(); await new Promise((r) => setTimeout(r, 200)); }
    location.assign(href);
  }
  const leaveNow = () => leaveThen("/practice/");
  const typeItNow = () => leaveThen(`/practice/?open=${encodeURIComponent(S.code)}`);
  function raceAgain() {
    if (S.asked) return;
    S.asked = true;
    S.readyFocus = true;
    if (S.client) S.client.again();
    /* In a group, Race again is this seat's Ready for the next round. */
    if (group() && meSeat()) S.seats.set(S.me, { ...meSeat(), ready: true });
    /* The page's own restart asks for the next text, which waits here. */
    if (typeof window.ttRestart === "function" && !S.sat && !S.blocked) window.ttRestart("live"); else paintLobby();
  }
  function askLeave() {
    confirmBox.hidden = false;
    confirmNo.focus({ preventScroll: true });
  }
  function stay() {
    confirmBox.hidden = true;
    const inp = document.getElementById("tt-input");
    if (inp) inp.focus({ preventScroll: true });
  }
  leaveBtn.addEventListener("click", () => (confirmBox.hidden ? askLeave() : stay()));
  confirmNo.addEventListener("click", stay);
  confirmYes.addEventListener("click", leaveNow);

  /* ---- the keys: held until the start, and Escape asks to leave ---- */
  const goAt = () => (S.start && S.client ? S.client.localTime(S.start.at) : 0);
  const holding = () => S.phase === "countdown" && Date.now() < goAt();
  function onKey(e) {
    if (S.phase !== "countdown" && S.phase !== "racing") return;
    if (e.type === "keydown" && e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (confirmBox.hidden) askLeave(); else stay();
      return;
    }
    /* Nothing but the text takes keys during the race; the confirm's own
       buttons take theirs. */
    if (!confirmBox.hidden && confirmBox.contains(e.target)) return;
    if (holding()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  const KEY_EVENTS = ["keydown", "keypress", "beforeinput", "input"];
  let keysOn = false;
  function keys(on) {
    if (on === keysOn) return;
    keysOn = on;
    for (const t of KEY_EVENTS) window[on ? "addEventListener" : "removeEventListener"](t, onKey, true);
  }

  /* ---- the countdown ---- */
  const overlay = el("div", "live-count");
  overlay.id = `${P}-count`;
  overlay.setAttribute("aria-hidden", "true");
  /* On the road the numeral is the road's: inside its frame, in the open
     half (practice.css); with no road it lies over the text, as it did. */
  const seatCount = () => { const to = trackHost.querySelector(".race-track--road") || stage; if (overlay.parentNode !== to) to.append(overlay); };
  /* Who is racing, under the text until Go, on a phone, where the road
     has no room for names beside it. */
  let namesEl = null;
  const dropNames = () => { if (namesEl) namesEl.remove(); namesEl = null; };
  function tickCountdown() {
    clearTimeout(S.ticker);
    if (S.phase !== "countdown" || !S.start) return;
    const rem = goAt() - Date.now();
    if (rem <= 0) { go(); return; }
    const n = rem <= 3000 ? Math.ceil(rem / 1000) : 0;
    const text = n ? String(n) : "";
    seatCount();
    if (overlay.textContent !== text) {
      overlay.textContent = text;
      /* The pop plays once for each digit, on the digit, as the games'
         count does (plans/motion-2.md, fault 12). */
      overlay.classList.remove("is-tick");
      void overlay.offsetWidth;
      overlay.classList.add("is-tick");
    }
    stage.dataset.liveCount = String(Math.ceil(rem / 1000));
    S.ticker = setTimeout(tickCountdown, Math.max(30, Math.min(200, rem % 1000 || 200)));
  }
  function go() {
    S.phase = "racing";
    stage.classList.remove("is-live-hold");
    overlay.remove();
    dropNames();
    stage.dataset.liveGo = String(Date.now());
    delete stage.dataset.liveCount;
    say("Go.");
    loadParts().catch(() => {});
    const inp = document.getElementById("tt-input");
    if (inp) { inp.value = ""; inp.focus({ preventScroll: true }); }
  }

  /* ---- the other cursor, on this run's own clock (B5) ---- */
  /* Letters a millisecond: 40 wpm to begin with, and 300 wpm at most. */
  const THEIR_START_RATE = 40 * 5 / 60000;
  const THEIR_MAX_RATE = 300 * 5 / 60000;
  function theirChars(t, tr = track(themN())) {
    const a = tr.samples;
    const total = S.text.length;
    if (!a.length) return 0;
    let k = a.length - 1;
    while (k >= 0 && a[k].ms > t) k--;
    if (k < 0) return a[0].ms > 0 ? a[0].i * Math.max(0, t) / a[0].ms : 0;
    const lo = a[k], hi = a[k + 1];
    if (hi) return lo.i + (hi.i - lo.i) * ((t - lo.ms) / Math.max(1, hi.ms - lo.ms));
    if (tr.fin !== null) return total;
    const prev = k > 0 ? a[k - 1] : null;
    /* The first place comes with the first key, a few milliseconds into
       the run, and one letter over almost no time is a speed no person
       types at: coasted on, it sent the other cursor across half the text
       in the first second and back again (plans/motion-2.md, fault 14).
       So one early sample is not divided by; the cursor starts at an
       ordinary pace until a second sample says better, and no guess goes
       faster than THEIR_MAX_RATE. */
    const raw = prev && lo.ms > prev.ms ? (lo.i - prev.i) / (lo.ms - prev.ms) : lo.ms >= 1000 ? lo.i / lo.ms : THEIR_START_RATE;
    const rate = Math.min(Math.max(0, raw), THEIR_MAX_RATE);
    return Math.min(total, lo.i + rate * Math.min(Math.max(0, t - lo.ms), COAST_MS));
  }
  /* Where the other cursor is drawn. A place arrives about twice a second,
     and between two of them theirChars is a guess, so each arrival showed
     the guess was some letters out: the cursor hopped 9 to 40 px, forward
     or back, in one frame. The difference is closed over --t-fast instead
     (plans/motion-2.md, M8). With less motion it stands where it is. */
  const CLOSE_MS = 150;
  function theirShown(ms, tr = track(themN())) {
    const at = theirChars(ms, tr);
    const seen = tr.samples.length + (tr.fin === null ? 0 : 0.5);
    const now = performance.now();
    if (tr.seen !== undefined && seen > tr.seen && ms >= tr.shownMs && ms - tr.shownMs < 250 && motionAllowed()) { tr.off = tr.shown - at; tr.offAt = now; }
    else if (tr.seen !== undefined && (seen < tr.seen || ms < tr.shownMs)) tr.off = 0;
    tr.seen = seen;
    const left = tr.off ? 1 - (now - tr.offAt) / CLOSE_MS : 0;
    if (left <= 0) tr.off = 0;
    tr.shown = tr.off ? Math.max(0, at + tr.off * left * left) : at;
    tr.shownMs = ms;
    return tr.shown;
  }
  /* A speed so far means nothing in a run's first half second: three
     letters in a tenth of a second are 360 words a minute. Until
     SPEED_FROM_MS of a run have passed, its speed so far is 0, for every
     row of the list. */
  const SPEED_FROM_MS = 500;
  const theirWpm = (tr = track(themN())) => {
    const a = tr.samples;
    if (!a.length) return 0;
    const l = a[a.length - 1];
    return l.ms >= SPEED_FROM_MS ? (l.i / 5) / (l.ms / 60000) : 0;
  };
  const myWpm = () => {
    const e = S.engine;
    if (!e || !e.startTs) return 0;
    /* A finished run's time is the result's own, once the finish has it.
       Between the last key and that moment there is none yet, and the
       time is the run's own span, first key to last: it was taken as 0,
       held up to one millisecond, so the row read 900,000 wpm for as long
       as the finish took to come (seen in the gate, December 25, 2026,
       when it did not come at all). Never less than the keystrokes' span. */
    const span = Math.max(1, (e.lastKeyTs || e.now()) - e.startTs);
    const own = S.own && S.own.ms > 0 ? S.own.ms : 0;
    const ms = e.finished ? (own || span) : Math.max(1, e.now() - e.startTs);
    return ms >= SPEED_FROM_MS ? (e.cursor / 5) / (ms / 60000) : 0;
  };

  /* A group race draws every other cursor on a computer; on a phone only the
     one just ahead of this person and the one just behind (B4). */
  function showNearest() {
    const e = S.engine;
    if (!e || !e.startTs || !caretOf.size) return;
    const all = wide.matches;
    const ms = e.now() - e.startTs;
    const mine = e.cursor;
    let ahead = null, behind = null;
    if (!all) {
      for (const n of caretOf.keys()) {
        const c = theirChars(ms, track(n));
        if (c >= mine) { if (!ahead || c < ahead[1]) ahead = [n, c]; }
        else if (!behind || c > behind[1]) behind = [n, c];
      }
    }
    for (const [n, car] of caretOf) {
      const d = all || (ahead && ahead[0] === n) || (behind && behind[0] === n) ? "" : "none";
      if (car.el.style.display !== d) car.el.style.display = d;
    }
  }

  /* ---- the place list in the race ---- */
  function racingRows() {
    const m = meSeat();
    const mine = S.engine ? S.engine.cursor : 0;
    const rows = [
      { n: S.me, handle: m ? m.handle : "You", pic: m ? m.pic : null, rankNo: m && m.rank ? m.rank : undefined, mark: markOf(S.me), you: true, wpm: myWpm(), i: mine, rating: ratingOf(m) },
    ];
    const runMs = S.engine && S.engine.startTs ? S.engine.now() - S.engine.startTs : 0;
    for (const t of others()) {
      const tr = track(t.n);
      if (tr.rec) {
        /* A recording (release 540): where it stood this far into the run,
           and its speed so far, never its final one. */
        const i = runMs > 0 ? Math.floor(theirChars(runMs, tr)) : 0;
        /* A person ahead on the open track is drawn the same way, by
           their own clock, and is said to be here only while their room
           says so and they have not finished. */
        rows.push({ n: t.n, handle: t.handle, pic: t.pic, rankNo: t.rank || undefined, mark: markOf(t.n), wpm: runMs >= SPEED_FROM_MS ? (i / 5) / (runMs / 60000) : 0, i, rec: !tr.ahead && !tr.pacer, pacer: !!tr.pacer, ahead: !!tr.ahead && t.here && tr.fin === null, rating: ratingOf(t) });
        continue;
      }
      rows.push({ n: t.n, handle: t.handle, pic: t.pic, rankNo: t.rank || undefined, mark: markOf(t.n), wpm: theirWpm(tr), i: tr.samples.length ? tr.samples[tr.samples.length - 1].i : 0, gone: !t.here, rating: ratingOf(t) });
    }
    rows.sort((a, b) => b.i - a.i || (a.you ? -1 : b.you ? 1 : a.n - b.n));
    if (nobodyLeads(rows)) return rows.map((r) => ({ ...r, place: 0 }));
    let place = 0, prev = null;
    rows.forEach((r, k) => { if (prev === null || r.i !== prev) place = k + 1; prev = r.i; r.place = place; });
    /* With one person in it, the list is in order and nobody has a place. */
    if (alone()) rows.forEach((r) => { r.place = 0; });
    return rows;
  }
  function drawRaceList(force) {
    const now = performance.now();
    if (!force && now - S.lastRender < SEND_GAP_MS) return;
    wantOf(meSeat(), ...others());
    const rows = racingRows();
    const sig = rows.map((r) => `${r.handle}:${r.place}:${speedFigure(r.wpm, 0)}:${r.gone ? 1 : 0}:${r.ahead ? 1 : 0}:${r.rating || 0}`).join("|");
    if (group()) showNearest();
    S.lastRender = now;
    if (sig === S.lastSig) return;
    S.lastSig = sig;
    /* The rows hold still while the places change (the owner, December 17,
       2026: rows changing sides as the lead changed were distracting): you
       first, then the others in their seats' order. */
    const shown = [...rows].sort((a, b) => (a.you ? -1 : b.you ? 1 : a.n - b.n));
    const ol = placeList(shown.map((r) => ({ ...r, acc: 0 })));
    ol.classList.add("place-list--race");
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      const acc = li.querySelector(".place-list__acc");
      if (acc) acc.remove();
      const r = shown[k];
      li.setAttribute("aria-label", `${placeWord(r.place)}${r.handle}${markWord(r)}${ratingTail(r)}${r.rec ? ", recording" : r.pacer ? PACER_SAID : r.ahead ? `, ${HERE_EARLIER}` : ""}, ${speed(r.wpm)}`);
      /* On its own line under the name, beside the speed, so a codename
         keeps the row's width (the owner, December 20, 2026). */
      if (r.rec) li.append(recMark());
      else if (r.pacer) li.append(pacerMark());
      else if (r.ahead) li.append(aheadMark());
      if (r.gone) {
        const w = el("span", "live-seat__state");
        w.dataset.here = "0";
        w.innerHTML = `${icon("wifi-off")}<span class="visually-hidden">Reconnecting</span>`;
        li.querySelector(".place-list__who").append(w);
      }
    });
    places.replaceChildren(ol);
    const mine = rows.find((r) => r.you);
    if (mine && mine.place > 0 && S.lastPlace !== mine.place) {
      const first = S.lastPlace === 0;
      const t = performance.now();
      /* Said only when the person's own place changes, at most once every
         10 seconds (B10). */
      if (!first && t - S.lastPlaceAt >= PLACE_GAP_MS) { say(`You are ${ordinal(mine.place)} of ${rows.length}.`); S.lastPlaceAt = t; S.lastPlace = mine.place; }
      else if (first) S.lastPlace = mine.place;
    }
  }

  /* ---- the track (release RR6; live/track.js) ---- */
  let trk = null, trkAt = 0;
  const trackHost = el("div", "live-track-host");
  trackHost.id = `${P}-track-host`;
  trackHost.setAttribute("aria-hidden", "true");
  let trackKit = null, trackPrefs = {};
  async function openTrack() {
    dropTrack(true);
    const seq = S.startSeq;
    /* The person's choices first: that file is in the page already, so
       this is answered before anything is drawn, and the road's place can
       be made before the text is seen. The track's own code may take a
       moment more. */
    try { trackPrefs = await import("../profiles.js").then((m) => (m.getActive() || {}).preferences || {}); } catch { trackPrefs = {}; }
    if (seq !== S.startSeq || (S.phase !== "countdown" && S.phase !== "racing")) return;
    const m = meSeat();
    const racers = [{ n: S.me, name: m ? m.handle : "You", mark: markOf(S.me), you: true }, ...others().map((t) => ({ n: t.n, name: t.handle, mark: markOf(t.n), rec: !!track(t.n).rec && !track(t.n).ahead && !t.pacer, pacer: !!t.pacer, look: t.pacer ? t.look : undefined, pic: t.pic || null, handle: t.guest || t.pacer || t.handle === "A racer" ? "" : t.handle }))];
    const choice = trackPrefs.raceTrack;
    /* Not for a person who asked their device to save data: the road is
       drawings and code that the strip does without. */
    const lean = !!(navigator.connection && navigator.connection.saveData);
    let road = trackPrefs.raceRoad !== false && !lean && choice !== "off" && racers.length >= 2;
    /* The road's place, made at once and of its full height, so that the
       text does not move when the drawing arrives a moment later: the
       stage, and the names beneath it on a wide screen. A phone learns
       who is racing under the text, until Go. */
    const roadShell = () => {
      const root = el("div", "race-track race-track--road");
      root.id = `${P}-track`;
      root.setAttribute("aria-hidden", "true");
      const stageBox = el("div", "race-track__road");
      const who = (cls) => { const ul = el("ul", cls); for (const r of racers) { const li = el("li"); const mk = markNode(r.mark); if (r.you) mk.style.color = "#c63a2c"; li.append(mk, el("span", "", r.you ? "You" : r.name)); ul.append(li); } return ul; };
      root.append(stageBox, who("race-track__key"));
      dropNames();
      const cap = document.getElementById("tt-caption");
      if (cap && S.phase === "countdown") { namesEl = who("race-track__names"); namesEl.setAttribute("aria-hidden", "true"); cap.after(namesEl); }
      return root;
    };
    let first = road ? roadShell() : null;
    if (first) trackHost.replaceChildren(first);
    /* The room kept for the road is given up where there is to be none. */
    else delete trackHost.dataset.road;
    try { trackKit = await import("../live/track.js"); } catch { return; }
    if (seq !== S.startSeq || (S.phase !== "countdown" && S.phase !== "racing")) return;
    /* The car drawn in full beside yours is one racer from Go to the end:
       the first of the others, a person before a recording; and where
       every other is a recording, the one whose speed is nearest your own
       average, which is known for them. */
    let onRoad = racers;
    if (road && racers.length > 2 && racers.slice(1).every((r) => r.rec || r.pacer)) {
      let avg = 0;
      try { avg = Number(await (await import("../social/my-average.js")).browserAverage()) || 0; } catch { avg = 0; }
      if (seq !== S.startSeq) return;
      const speedOf = (r) => { const t = others().find((x) => x.n === r.n); return t && Number(t.wpm) > 0 ? Number(t.wpm) : 0; };
      if (avg > 0) { const rest = racers.slice(1).sort((a, b) => Math.abs(speedOf(a) - avg) - Math.abs(speedOf(b) - avg)); onRoad = [racers[0], ...rest]; }
    }
    const build = () => {
      const form = road ? "road" : trackKit.trackForm(choice, racers.length, wide.matches);
      if (trk && trk.form === form) return;
      if (trk) trk.destroy();
      trk = null;
      trkAt = 0;
      if (form === "road") {
        const at = S.startSeq, shell = first || roadShell();
        first = null;
        if (!shell.isConnected) trackHost.replaceChildren(shell);
        /* If the road cannot come, or falls behind, the strip takes its
           place in the same room, so the text stays where it is. */
        const giveWay = () => { if (!road) return; road = false; dropNames(); trackHost.style.minHeight = `${trackHost.offsetHeight}px`; if (trackBuild === build) build(); };
        import("../live/road-track.js").then((k) => k.createRoadTrack({ shell, racers: onRoad, chars: Math.max(1, (S.text || "").length), seed: [...String(S.code || "")].reduce((a, c) => a + c.charCodeAt(0), 0), reduced: reducedMotion(), onSlow: giveWay, prefs: trackPrefs }))
          .then((t) => { if (at !== S.startSeq || trackBuild !== build || !road) { t.destroy(); return; } trk = t; soundShow(t.loud); soundBtn.hidden = false; t.measure(); moveTrack(); })
          .catch(giveWay);
        return;
      }
      trk = form ? trackKit.createTrack({ id: `${P}-track`, racers, form, reduced: reducedMotion() }) : null;
      if (trk) { trackHost.replaceChildren(trk.el); trk.measure(); moveTrack(); if (form === "lanes") laneBoards(trk, racers); }
    };
    trackBuild = build;
    build();
  }
  /* Each typist's own keyboard, in their lane (live/lane-keys.js). A recorded racer has none, and neither has a pacer. */
  async function laneBoards(t, racers) {
    let m; try { m = await import("../live/lane-keys.js"); } catch { return; }
    for (const r of racers) if (!r.rec && !r.pacer) (r.you ? m.myKeys() : m.keysOf(r.name)).then((k) => { if (k && trk === t) t.keys(r.n, k); });
  }
  let trackBuild = null;
  /* The games' own switch, written as Settings writes it; that code is asked for at the press. */
  soundBtn.addEventListener("click", () => {
    const v = soundBtn.getAttribute("aria-pressed") !== "true";
    soundShow(v);
    if (trk && trk.sound) trk.sound(v);
    import("../util/pref-write.js").then((m) => { m.writePreference("gameSounds", v); }).catch(() => {});
  });
  function dropTrack(keep = false) { soundBtn.hidden = true; dropNames(); if (trk) trk.destroy(); trk = null; trackBuild = null; trackHost.replaceChildren(); trackHost.style.minHeight = ""; if (!keep) delete trackHost.dataset.road; }
  if (wide.addEventListener) wide.addEventListener("change", () => { if (trackBuild) trackBuild(); });
  /* Everyone on your own run's clock, as their cursors are. A rival takes
     the flag when the room has said they finished, and not before. */
  function moveTrack() {
    if (!trk || !S.text) return;
    const e = S.engine;
    const ms = S.own ? performance.now() - S.ownAt : e && e.startTs ? e.now() - e.startTs : 0;
    const total = Math.max(1, S.text.length);
    const now = performance.now();
    const tell = now - trkAt >= SEND_GAP_MS;
    if (tell) trkAt = now;
    const tag = (w) => `${speedFigure(w, 0)} ${speedUnit()}`;
    if (S.own) trk.finish(S.me, S.own.ms);
    else { trk.move(S.me, e ? e.cursor / total : 0); trk.typed(S.me, e ? e.cursor : 0, S.text); if (tell) trk.figure(S.me, tag(myWpm())); }
    for (const t of others()) {
      const tr = track(t.n);
      if (ms > 0 && tr.fin !== null && ms >= tr.fin) { trk.finish(t.n, tr.fin); continue; }
      const i = ms > 0 ? theirShown(ms, tr) : 0;
      trk.move(t.n, i / total); trk.typed(t.n, i, S.text);
      if (tell) trk.figure(t.n, tag(tr.rec ? (ms > 0 ? (i / 5) / (ms / 60000) : 0) : theirWpm(tr)));
    }
    /* The road is stepped and drawn here, once a frame, never from a key:
       in the race and after your own finish. Until Go it paints itself. */
    if (trk.tick && (S.phase === "racing" || S.own)) trk.tick();
  }
  /* After your last key the others keep moving, until the result comes. */
  function trackOn() {
    if (!trk || !trackHost.isConnected || S.result || !S.own) return;
    moveTrack();
    requestAnimationFrame(trackOn);
  }

  /* ---- the run: positions go out from the frame, never from a key ---- */
  function frame() {
    S.frame = 0;
    const e = S.engine;
    if (!e || S.phase === "finished" || S.phase === "idle") return;
    if (S.phase === "racing" && e.running && e.startTs && S.client) {
      const t = performance.now();
      if (t - S.lastSend >= SEND_GAP_MS) {
        const i = e.cursor, er = e.errors;
        if (i !== S.lastI || er !== S.lastE) {
          if (S.client.position(i, Math.round(e.now() - e.startTs), er)) { S.lastSend = t; S.lastI = i; S.lastE = er; }
        }
      }
    }
    if (S.phase === "racing" || S.phase === "countdown") drawRaceList(false);
    if (group() && S.phase === "racing") showNearest();
    if (S.phase === "racing") moveTrack();
    S.frame = requestAnimationFrame(frame);
  }

  /* ---- the open track ---- */
  /* A race ahead on this text is watched over a socket of its own, with
     no seat in it. What it sends is that racer's own typing, a few
     seconds old: each position carries its time on their clock, so their
     mark is drawn where they were this far into their run. Nothing here
     waits for them, and nothing of theirs is asked for by a key. */
  function watchAhead(codes) {
    S.rn.ahead = S.rn.ahead || [];
    return Promise.all(codes.map((code, k) => new Promise((seen) => {
      let c = null, a = null;
      try { c = createLiveClient({ code, url: S.api.liveSocketUrl(code) }); } catch { seen(); return; }
      setTimeout(seen, 1500);
      const gone = () => { if (a && a.tr.fin === null) a.here = false; seen(); };
      c.on("room", (m) => {
        if (a || !m || !Array.isArray(m.seats)) return;
        /* Their race had not begun, or has ended: nobody to draw. */
        const seat = m.seats.find((x) => x && x.here !== false && !x.guest);
        if (!seat || m.state === "finished" || S.phase === "racing" || S.phase === "finished") { try { c.close(); } catch { /* closed */ } seen(); return; }
        a = { n: AHEAD_N + k, seatN: seat.n, handle: seat.handle, pic: seat.pic || null, rank: seat.rank || null, here: true, ahead: true, tr: { samples: [], fin: null, rec: true, ahead: true }, client: c };
        S.rn.ahead.push(a);
        seen();
      });
      c.on("p", (m) => {
        if (!a || m.n !== a.seatN) return;
        const last = a.tr.samples[a.tr.samples.length - 1];
        if (!last || m.ms > last.ms) a.tr.samples.push({ i: m.i, ms: m.ms });
      });
      c.on("fin", (m) => {
        if (!a || m.n !== a.seatN || a.tr.fin !== null) return;
        a.tr.fin = m.ms;
        a.tr.samples.push({ i: (S.text || "").length || (a.tr.samples.length ? a.tr.samples[a.tr.samples.length - 1].i : 0), ms: m.ms });
      });
      c.on("seat", (m) => { if (a && m.n === a.seatN && m.here === false && a.tr.fin === null) a.here = false; else if (a && m.n === a.seatN && m.here === true) a.here = true; });
      /* What the person ahead wears and their body, as their room says. */
      c.on("look", onLook);
      c.on("closed", gone);
      c.connect();
    })));
  }
  function dropAhead() {
    for (const a of (S.rn && S.rn.ahead) || []) { try { a.client.close(); } catch { /* closed */ } }
  }
  /* Everyone else on the text, at the finish (GET /live/now/<code>/track):
     asked once the result is in, and again every three seconds while
     somebody is still typing, for three minutes at most. Nobody's result
     waits for it. */
  function loadTrack() {
    if (!S.rn || S.rn.past || S.rn.trackAsked || !S.api || !S.api.getRaceTrack || S.guest || S.watchOnly) return;
    S.rn.trackAsked = true;
    /* The result is in: the marks have stopped, and the sockets close. */
    dropAhead();
    const code = S.code;
    const ask = async (left) => {
      let r = null;
      try { r = await S.api.getRaceTrack(code); } catch { return; }
      if (!S.rn || S.code !== code || !S.result) return;
      const list = r && Array.isArray(r.racers) ? r.racers : [];
      const before = JSON.stringify((S.rn.others || []).map((o) => [o.handle, o.state]));
      S.rn.others = list.filter((o) => o && ["typing", "done", "out"].includes(o.state)).slice(0, 8).map((o, k) => {
        const named = typeof o.handle === "string" && o.handle;
        const was = named && o.earlier ? (S.rn.ahead || []).find((a) => a.handle === o.handle) : null;
        return { n: was ? was.n : TRACK_N + k, handle: named ? o.handle : "A racer", pic: named ? o.pic || null : null, rankNo: named && o.rankNo ? o.rankNo : undefined,
          state: o.state, wpm: Number(o.wpm) || 0, acc: Number(o.acc) || 0, ms: Number(o.ms) || 0 };
      });
      if (JSON.stringify(S.rn.others.map((o) => [o.handle, o.state])) !== before) renderFinish();
      /* Asked again only while a row says Still typing, and only while
         this page is in view: a tab put away asks nothing, and asks once
         when it is looked at again. */
      if (left <= 0 || !S.rn.others.some((o) => o.state === "typing")) return;
      const next = () => {
        if (!document.hidden) { ask(left - 1); return; }
        const back = () => { if (document.hidden) return; document.removeEventListener("visibilitychange", back); ask(left - 1); };
        document.addEventListener("visibilitychange", back);
      };
      setTimeout(next, 3000);
    };
    ask(60);
  }

  /* ---- what the room says ---- */
  function newRound() {
    /* A round after the first is another race: the people who were ahead
       on the first one's text are not in it. */
    if (S.result && S.rn) { dropAhead(); S.rn.ahead = []; S.rn.others = []; S.rn.trackAsked = true; }
    closeReplay(false);
    dropChart();
    dropTrack();
    S.tracks = new Map();
    S.starts = new Map();
    ownRun = null;
    S.result = null;
    S.own = null;
    S.send = null;
    S.doneSent = false;
    S.asked = false;
    S.againFrom = -1;
    S.lastI = -1;
    S.lastE = -1;
    S.lastSend = 0;
    S.lastPlace = 0;
    S.lastPlaceAt = 0;
    S.lastSig = "";
    box = null;
    verdict = null;
  }
  function settle(v) { const w = S.waiters; S.waiters = []; for (const f of w) f(v); }

  /* Flags and gear come over the socket here, not through net/api.js: a
     message just before the room or the arrival it is about. */
  const onLook = (m) => { try { noteFlags(m.list); noteWorn(m.list); } catch { /* the seats show without them */ } };
  function onRoom(m) {
    if (typeof m.startsAt === "number") { if (!S.rn) S.rn = { startsAt: m.startsAt, recs: null, live: null }; else S.rn.startsAt = m.startsAt; }
    S.board = m.board;
    S.kind = m.kind;
    S.makerN = Number.isInteger(m.maker) ? m.maker : -1;
    S.words = wordsOfBoard(m.board);
    if (stateRef) stateRef.words = S.words;
    S.me = m.you ? m.you.n : -1;
    S.seats = new Map(m.seats.map((s) => [s.n, s]));
    S.roomState = m.state;
    const t = them();
    if (t) S.lastThem = t.handle;
    if (S.me >= 0) reconcileMutes();
    S.watchOpen = m.watch !== false;
    S.watching = m.watching;
    if (S.me >= 0) { S.sitting = false; S.wantSit = false; S.idleNote = ""; }
    if (S.me < 0) {
      /* A watcher (L5): the text, every cursor and the place list, and no
         input. A late arrival is sent the seed and the start, so the race
         under way can be drawn. */
      if (S.view === "closed") return;
      S.view = "watch";
      S.racers = new Set([...S.seats.values()].filter((x) => !group() || (x.ready && (S.rn || !x.away))).map((x) => x.n));
      const under = (m.state === "countdown" || m.state === "racing") && Number.isInteger(m.seed) && typeof m.at === "number";
      if (under && (!S.wrOn || S.wseed !== m.seed)) startWatchRound(m.board, m.seed, m.at);
      else if (!under && m.state !== "countdown" && m.state !== "racing" && S.wrOn) stopWatchRound();
      if (S.wantSit && S.client) { S.wantSit = false; S.client.sit(); }
      paintWatch();
      return;
    }
    if (S.view === "watch") S.view = "lobby";
    /* Nobody presses Ready (release 983): a seat in a first lobby is ready
       as it is taken, so a race of two starts when the second racer sits,
       with this service and with one from before the release, whose rule
       that is. Not a maker who holds a group, and not after a race, where
       Race again is each person's own press. */
    if (m.state === "lobby" && !S.rn && !S.holding && S.client && S.client.ready) {
      const mm = seatOf(S.me);
      if (mm && !mm.ready) { S.client.ready(true); S.seats.set(S.me, { ...mm, ready: true }); }
      /* Ready must mean somebody is there: a page that sits while it is
         out of view says so at once, as it says it at each change after
         (the visibilitychange listener), and the room starts no race on
         a seat that is away. */
      if (mm && document.hidden && S.client.away) { S.client.away(true); S.seats.set(S.me, { ...S.seats.get(S.me), away: true }); }
    }
    if (S.wrOn && !S.sat && m.state !== "countdown" && m.state !== "racing") stopWatchRound();
    if (m.state === "lobby" && S.view !== "race") { S.view = "lobby"; if (S.phase === "idle") paintLobby(); }
    else if (m.state === "finished" && S.view !== "race") { S.view = "lobby"; paintLobby(); }
    else if ((m.state === "countdown" || m.state === "racing") && !S.start && S.view !== "race") {
      /* A page that came back mid-race has not got the text. */
      closedView("started");
    }
  }

  /* ---- the replay (release 483) ---- */
  const replayHost = el("div", "live-replay-host");
  replayHost.id = `${P}-replay-host`;
  let rview = null;
  /* The race, word by word (RR4; viz/race-chart.js): under the finish's
     buttons, and under the replay while one is open. The race's logs are
     asked for once, a moment after the result, and the replay reads the
     same answer. */
  const chartHost = el("div", "live-chart-host");
  chartHost.id = `${P}-chart-host`;
  let chart = null, story = null, asked = null;
  /* Where the race was won, between the buttons and the chart (RR5b). */
  const wonHost = el("div", "race-won-host");
  wonHost.id = `${P}-won-host`;
  let ownCosts = null;
  async function paintWon() {
    const [{ wonAt }, { wonLine }] = await Promise.all([import("../live/race-data.js"), import("../live/won-line.js")]);
    const list = S.result && !S.replayPageOn ? S.result : [];
    const w = story && wonLine({ won: wonAt(story), story, some: list.some((r) => r.state === "did not finish"), costs: ownCosts });
    if (!w) { wonHost.replaceChildren(); return; }
    const row = el("div", "race-won");
    const p = el("p", "race-won__text", w.text);
    p.id = `${P}-won`;
    row.append(p);
    if (w.button) {
      const b = btn(`${P}-won-play`, w.button, "btn race-won__play");
      b.setAttribute("aria-describedby", p.id);
      b.addEventListener("click", () => playFrom(w.at, true, w.rate));
      row.append(b);
    }
    wonHost.replaceChildren(row);
  }
  function dropChart() { if (chart) chart.destroy(); chart = null; story = null; asked = null; ownCosts = null; chartHost.replaceChildren(); wonHost.replaceChildren(); }
  /* The marks worn on this page, by codename. */
  const wornMark = (r) => (r.you && S.me >= 0 ? 0 : ([...S.seats.values(), ...((S.rn && S.rn.recs) || []), ...((S.rn && S.rn.pacers) || [])].filter((x) => x.handle === r.handle).map((x) => markOf(x.n))[0]));
  /* The latest round's answer, or `round`'s; the service writes a race's
     places a moment after it sends the result, so a first try that finds
     nothing yet is made again. */
  async function raceData(round, tries = 3) {
    if (!S.api) S.api = await import("../net/live-api.js");
    if (asked && (round === undefined || asked.round === round)) return asked;
    try {
      const data = await S.api.getLiveReplay(S.code, { round, guestToken: guestTokenNow() });
      return data;
    } catch (e) {
      if (e && e.status === 404 && tries > 0 && !round) { await new Promise((r) => setTimeout(r, 1200)); return raceData(round, tries - 1); }
      throw e;
    }
  }
  async function showChart(data) {
    const [{ prepareRace, storyOf, timeOf }, { createRaceChart }] = await Promise.all([import("../live/race-data.js"), import("../viz/race-chart.js")]);
    await prepareRace(data, wornMark);
    if (chart && asked === data) return;
    dropChart();
    asked = data;
    story = storyOf(data);
    if (!story.racers.length) return;
    /* A racer who did not finish has no kept log. Only the page that saw
       the race knows of them. */
    const list = S.result && !S.replayPageOn ? S.result : [];
    const named = (n) => { const s = seatOf(n); return n === S.me ? "You" : s ? s.handle : "A racer"; };
    chart = createRaceChart({
      id: `${P}-chart`, story,
      unfinished: list.filter((r) => r.state === "did not finish").map((r) => named(r.n)),
      hidden: story.missing.length + list.filter((r) => r.state === "not counted").length,
      onWord: (w) => { if (rview) rview.seek(timeOf(story, w)); },
    });
    chartHost.replaceChildren(chart.el);
    chart.redraw();
    paintStarts(data);
    await paintWon();
  }
  /* At a finish: a moment after the result, once for each round. Quiet when
     there is nothing to draw; the finish stands without it. */
  function chartSoon() {
    const seq = S.startSeq;
    setTimeout(() => { if (seq === S.startSeq && !rview) raceData().then((d) => (seq === S.startSeq ? showChart(d) : null)).catch(() => {}); }, 600);
  }
  const guestTokenNow = () => (S.guest && S.guest.token) || (storedGuest(S.code) || {}).token || "";
  /* Every Watch the replay button on the page, shown while no replay is open. */
  const replayButtons = () => [...document.querySelectorAll(".js-replay-open")];
  /* On a results page the button opens the replay in place and shuts it. */
  function setReplayButtons(open) {
    for (const b of replayButtons()) {
      b.setAttribute("aria-expanded", open ? "true" : "false");
      const l = b.querySelector("span");
      if (l) l.textContent = open ? "Close replay" : "Replay";
      const i = b.querySelector("svg");
      if (i) i.outerHTML = icon(open ? "x" : "play");
      b.setAttribute("aria-label", open ? "Close replay" : "Watch the replay");
    }
  }
  function replayButton() {
    const b = btn(`${P}-replay-open`, "", "btn js-replay-open");
    b.innerHTML = `${icon("play")}<span>Replay</span>`;
    b.setAttribute("aria-label", "Watch the replay");
    b.setAttribute("aria-controls", replayHost.id);
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { if (rview) closeReplay(true); else openReplay(S.replayRound || undefined); });
    return b;
  }
  function closeReplay(refocus) {
    if (rview) { rview.destroy(); rview = null; }
    replayHost.replaceChildren();
    if (chart) chart.setWord(null);
    setReplayButtons(false);
    if (refocus) { const b = replayButtons()[0]; if (b) b.focus({ preventScroll: true }); }
  }
  /* Play the race from a moment: a mistake pressed, a word of the chart. */
  async function playFrom(t, play = true, rate = 1) {
    if (!rview) await openReplay(S.replayRound || undefined);
    if (!rview) return;
    rview.setRate(rate);
    rview.seek(Math.max(0, t));
    rview.play(play);
    replayHost.scrollIntoView({ block: "nearest" });
  }
  /* Fetch the replay and play it where `replayHost` stands. The service
     writes the places a moment after the finish, so a first try that finds
     nothing yet is made again. */
  async function openReplay(round) {
    if (!S.api) S.api = await import("../net/live-api.js");
    if (rview) { rview.destroy(); rview = null; }
    const loading = el("p", "ranked-panel__status", "Loading…");
    loading.id = `${P}-replay-loading`;
    loading.setAttribute("role", "status");
    replayHost.replaceChildren(loading);
    let data;
    try {
      data = await raceData(round);
    } catch (e) {
      const msg = e && e.status === 404 ? "There is no replay of this race." : S.api.liveErrorText(e);
      const p = el("p", "ranked-panel__status", msg);
      p.id = `${P}-replay-error`;
      p.setAttribute("role", "status");
      replayHost.replaceChildren(p);
      setReplayButtons(false);
      return;
    }
    const [{ createReplayView }, { wordAt }] = await Promise.all([import("../live/replay-view.js"), import("../live/race-data.js")]);
    await showChart(data).catch(() => {});
    S.replayRound = data.round;
    rview = createReplayView({
      id: `${P}-replay`, data, speed, say, inline: true,
      link: solo ? "" : `${location.origin}/d/${encodeURIComponent(S.code)}`,
      marks: wornMark,
      /* The chart's rule follows the replay, and rests with it. */
      onTime: (t, total) => { if (chart) chart.setWord(t <= 0 || t >= total ? null : wordAt(story, t)); },
      onRound: (n) => { if (S.replayPageOn) replayPage(n, true); else openReplay(n); },
    });
    replayHost.replaceChildren(rview.el);
    setReplayButtons(true);
    await rview.ready;
    rview.focus();
  }
  /* The room is gone: does the service keep a replay of this race? Asked
     once; the answer adds Watch the replay beside the recorded duel. */
  function offerReplay(why) {
    if (S.view !== "closed") return;
    const acts = panel.querySelector(".ranked-panel__actions");
    if (!acts || acts.querySelector(".js-replay-page")) return;
    const b = btn(`${P}-replay-open`, "See the race", "btn js-replay-page");
    b.addEventListener("click", () => replayPage());
    const rec = acts.querySelector(`#${P}-recorded`);
    if (rec) rec.classList.remove("btn--primary");
    b.classList.add("btn--primary");
    acts.prepend(b);
    if (why === "fallback" || why === "over") {
      const t = panel.querySelector(`#${P}-title`);
      const body = panel.querySelector(`#${P}-note-line`);
      if (t) t.textContent = "This race is over";
      if (body) body.textContent = recordedLine();
    }
  }
  function probeReplay(why) {
    if (S.hasReplay) { offerReplay(why); return; }
    if (S.replayProbed || !S.api || !S.api.getLiveReplayRounds) return;
    S.replayProbed = true;
    S.api.getLiveReplayRounds(S.code, guestTokenNow()).then((r) => {
      if (!r || !Array.isArray(r.rounds) || !r.rounds.length) { S.replayProbed = false; return; }
      S.hasReplay = true;
      offerReplay(why);
    }, () => { S.replayProbed = false; });
  }
  /* A past race (/practice/?live=<code>&replay=1, or See the race where the
     room is gone): the same page as a finish, drawn from the kept answer. */
  async function replayPage(round = Number(new URLSearchParams(location.search).get("round")) || undefined, playing = false) {
    S.view = "closed";
    S.replayPageOn = true;
    settle(null);
    closeReplay(false);
    dropChart();
    show("", "Opening the race…");
    let data;
    try { data = await raceData(round); } catch (e) {
      const gone = e && e.status === 404;
      show(gone ? "There is no replay" : "The race could not open",
        gone ? "There is no replay of this race." : S.api.liveErrorText(e),
        [link(`${P}-recorded`, recordedHref(), recordedWord(), "btn btn--primary")]);
      return;
    }
    const who = await signedIn();
    const { prepareRace } = await import("../live/race-data.js");
    await prepareRace(data, wornMark);
    asked = data;
    S.replayRound = data.round;
    S.text = data.text;
    paintStarts(data);
    const me = data.racers.find((r) => r.you);
    const rows = markTies(data.racers.map((r) => ({ n: r.n, place: r.place, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, mark: r.mark, you: !!r.you, rec: !!r.rec, wpm: r.wpm, acc: r.acc, ms: r.ms, startMs: r.startMs, counted: true })));
    const words = data.text.split(" ").length;
    const day = new Date(data.endedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    panel.replaceChildren();
    panel.classList.add("live-panel--results");
    box = el("section", "ranked-result live-result");
    box.id = `${P}-result`;
    box.setAttribute("aria-labelledby", `${P}-title`);
    const eyebrow = el("p", "ranked-result__eyebrow");
    eyebrow.innerHTML = `${icon("radio")}<span>${data.kind === "group" ? "Live race" : "Live duel"}, ${words} words, ${day}</span>`;
    const mine = rows.find((r) => r.you);
    const first = rows.filter((r) => r.place === 1).map((r) => r.handle);
    verdict = el("h2", "ranked-result__verdict live-result__verdict", mine ? `You ${mine.tied ? "tied for" : "finished"} ${ordinal(mine.place)} of ${rows.length}.`
      : first.length > 1 ? `${first.slice(0, -1).join(", ")} and ${first[first.length - 1]} tied for 1st.` : `${first[0] || "Nobody"} won.`);
    verdict.id = `${P}-title`;
    const list = el("div", "live-list");
    list.id = `${P}-list`;
    list.append(...resultList(rows));
    /* The buttons: Race this is the one primary, signed in; the race again
       with the same people, the video and the recorded duel are in More. */
    const row = el("div", "ranked-result__actions live-actions");
    row.id = `${P}-actions`;
    const note = el("p", "ranked-result__friend-note");
    note.id = `${P}-again-note`;
    note.setAttribute("role", "status");
    if (who && !S.guest) {
      const rt = startKey(btn(`${P}-race-this`, "Race this", "btn btn--primary live-actions__main"));
      rt.addEventListener("click", () => { rt.disabled = true; racePastNow(S.code, data.round, rt, note); });
      row.append(rt);
    }
    const share = btn(`${P}-share`, "", "btn live-actions__share");
    share.innerHTML = `${icon("link")}<span>Copy link</span>`;
    const copy = async () => { try { await navigator.clipboard.writeText(`${location.origin}/practice/?live=${encodeURIComponent(S.code)}&replay=1`); note.textContent = "Link copied."; } catch { note.textContent = "The link could not be copied."; } };
    share.addEventListener("click", copy);
    row.append(replayButton(), share, moreButton(() => {
      const out = [];
      const phone = btn(`${P}-more-share`, "Copy link"); phone.dataset.phone = ""; phone.addEventListener("click", copy); out.push(phone);
      if (who && !S.guest && me && data.racers.some((r) => !r.you && !r.guest && !r.rec)) {
        const ab = btn(`${P}-race-with`, "Race again with these people");
        ab.addEventListener("click", () => raceAgainWith(S.code, data.round, ab, note));
        out.push(ab);
      }
      out.push(videoRow(), link(`${P}-duel`, `/d/${encodeURIComponent(S.code)}`, "The recorded duel"));
      return { rows: out };
    }));
    box.append(eyebrow, verdict, gapNode(rows), list, row, note, wonHost, replayHost, partsNode());
    panel.append(box);
    panel.hidden = false;
    stage.hidden = true;
    bar.hidden = true;
    places.hidden = true;
    if (hintEl) hintEl.textContent = "";
    if (data.rounds && data.rounds.length > 1) {
      const g = el("div", "seg race-rounds");
      g.id = `${P}-rounds`;
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", "Round");
      for (const x of data.rounds) {
        const b = btn(`${P}-round-${x.round}`, `Round ${x.round}`, "seg__opt");
        b.setAttribute("aria-pressed", x.round === data.round ? "true" : "false");
        b.addEventListener("click", () => { if (x.round !== data.round) replayPage(x.round); });
        g.append(b);
      }
      eyebrow.after(g);
    }
    const kept = asked; asked = null; await showChart(kept).catch(() => {});
    if (me && me.log) showRun({ wpm: me.wpm, acc: me.acc, ms: me.ms, startMs: me.startMs, log: me.log }).catch(() => {});
    if (playing) openReplay(data.round);
  }

  /* ---- the parts of a results page (RR5a; live/race-results.js) ---- */
  /* The list, with its columns named from 768 px. */
  function resultList(rows) {
    const ol = finishList(rows);
    ol.classList.add("place-list--finish");
    /* A race just run has its starts a moment later, and an old one none. */
    const started = !solo && (!S.replayPageOn || S.starts.size > 0);
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      const r = rows[k];
      if (!r) return;
      if (Number.isInteger(r.n)) li.dataset.n = String(r.n);
      const sub = started && li.querySelector(".place-list__sub");
      if (sub) { sub.append(el("small", "place-list__start")); writeStart(li, r); }
      if (r.pacer) { li.append(pacerMark()); li.dataset.pacer = ""; li.setAttribute("aria-label", li.getAttribute("aria-label").replace(/^([^,]+, [a-z]+)/, `$1${PACER_SAID}`)); return; }
      if (!r.rec) return;
      li.append(recMark());
      li.setAttribute("aria-label", li.getAttribute("aria-label").replace(/^((?:Tied for )?\w+, [^,]+(?:, [a-z ]+)?)/, "$1, recording"));
    });
    const head = el("div", "place-head");
    head.setAttribute("aria-hidden", "true");
    for (const t of ["", "Racer", "Speed", "Accuracy", "Time", ...(started ? ["Start"] : [])]) head.append(el("span", "", t));
    return [...(rows.some((r) => r.verified) ? [verifiedMark({ link: false })] : []), head, ol];
  }
  function gapNode(rows) {
    const p = el("p", "live-result__gap");
    p.id = `${P}-gap`;
    /* Written with the card, or its line is kept until it can be: it came
       after Race again and pushed it down (plans/motion-2.md, M8). */
    if (partsMod) { p.textContent = partsMod.gapLine(rows); return p; }
    p.textContent = "\u00a0";
    loadParts().then((m) => { p.textContent = m.gapLine(rows); }, () => { p.textContent = ""; });
    return p;
  }
  /* The results page's parts, asked for as the race starts. */
  let partsMod = null;
  const loadParts = () => import("../live/race-results.js").then((m) => (partsMod = m));
  /* The chart, your run beside it, and the rows that open in place. */
  function partsNode() {
    const parts = el("div", "race-parts");
    parts.id = `${P}-parts`;
    const two = el("div", "race-two");
    two.append(chartHost, el("div", "race-two__side"));
    parts.append(two, el("div", "race-folds"));
    return parts;
  }
  /* Your own run, from its log: `log` as kept, or `entries` as typed here. */
  async function showRun({ wpm, acc, ms, startMs, log, entries, more = null }) {
    const parts = document.getElementById(`${P}-parts`);
    if (!parts) return;
    const m = await import("../live/race-results.js");
    const mineAt = S.starts.get(true);
    if (startMs === undefined || startMs === null) startMs = mineAt === undefined ? null : mineAt;
    const typed = entries || (await import("../share/codec.js").then((c) => c.decodeLog(c.fromBase64Url(log)).entries));
    const facts = m.runFacts({ entries: typed, text: S.text, ms });
    const onAt = (t) => playFrom(t - 1000);
    /* Drawn again when the starts come: what was open stays open, and the
       focus stays where it was. */
    const open = [...parts.querySelectorAll('.race-fold__row[aria-expanded="true"]')].map((b) => b.id);
    const at = document.activeElement && parts.contains(document.activeElement) ? document.activeElement.id : "";
    parts.querySelector(".race-two__side").replaceChildren(m.yourRun({ id: `${P}-your-run`, wpm, acc, ms, startMs, facts, more }));
    const kb = m.keysBySpeed({ id: `${P}-keys`, facts });
    parts.querySelector(".race-folds").replaceChildren(m.mistakes({ id: `${P}-mistakes`, facts, onAt }), ...(kb ? [kb] : []));
    for (const id of open) { const b = document.getElementById(id); if (b && b.getAttribute("aria-expanded") === "false") b.click(); }
    if (at) { const b = document.getElementById(at); if (b && b !== document.activeElement) b.focus({ preventScroll: true }); }
    if (chart) chart.redraw();
    ownCosts = facts.costs;
    if (story) await paintWon();
    ownRun = { wpm, acc, ms, entries: typed, more };
  }
  /* Start, from Go to each racer's first key, comes with the kept race a
     moment after the result: into its column, each row's label, and Your
     run. A recording has none. */
  let ownRun = null;
  const startOf = (r) => (r.rec ? undefined : S.starts.get(r.you ? true : r.handle));
  function writeStart(li, r) {
    const t = startOf(r);
    const cell = li.querySelector(".place-list__start");
    if (!cell || t === undefined || cell.textContent) return;
    import("../live/race-results.js").then((m) => {
      if (cell.textContent) return;
      cell.textContent = m.startText(t);
      li.setAttribute("aria-label", `${li.getAttribute("aria-label")}, ${m.startWords(t)}`);
    }).catch(() => {});
  }
  function paintStarts(data) {
    S.starts = new Map(data.racers.filter((r) => Number.isFinite(r.startMs) && r.startMs !== null && !r.rec && (r.you || r.handle !== "A racer")).map((r) => [r.you ? true : r.handle, r.startMs]));
    if (S.replayPageOn) return;
    document.querySelectorAll(`#${P}-list .place-list__row`).forEach((li, k) => { if (finishRows[k]) writeStart(li, finishRows[k]); });
    if (ownRun && S.starts.has(true)) showRun(ownRun).catch(() => {});
  }
  /* More: one icon button, whose sheet says the rest. */
  function moreButton(items) {
    const b = btn(`${P}-more`, "", "btn live-actions__more");
    b.innerHTML = icon("ellipsis");
    b.setAttribute("aria-label", "More");
    b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", async () => {
      const { openRaceMore } = await import("../live/race-more.js");
      openRaceMore({ id: `${P}-more-sheet`, opener: b, ...items() });
    });
    return b;
  }
  const videoRow = () => {
    const v = btn(`${P}-video`, "Make a video");
    v.addEventListener("click", async () => { if (!rview) await openReplay(S.replayRound || undefined); if (rview) rview.openVideo(); });
    return v;
  };

  /* ---- watching (L5) ---- */
  const watchRacers = () => [...S.seats.values()].filter((x) => !S.racers || S.racers.has(x.n)).sort((a, b) => a.n - b.n).map((x) => ({ ...x, mark: markOf(x.n) }));
  function startWatchRound(board, seed, at) {
    /* A quote or a passage (Race now, P5) is loaded first. */
    if (!boardTextsReady(board)) { ensureBoardTexts(board).then(() => startWatchRound(board, seed, at)).catch(() => {}); return; }
    if (!S.wr) {
      S.wr = createWatchRace({
        id: `${P}-watch`, speed, racers: watchRacers, say,
        goAt: () => (S.client && S.watchAt ? S.client.localTime(S.watchAt) : 0),
        follow: true,
      });
    }
    S.watchAt = at;
    S.wseed = seed;
    S.wtext = rankedText(board, seed);
    S.board = board;
    S.words = wordsOfBoard(board);
    S.wr.begin(S.wtext);
    S.wrOn = true;
  }
  function stopWatchRound() {
    S.wrOn = false;
    if (S.wr) S.wr.stop();
  }
  /* A free seat for the next race, for a watcher. A signed-out watcher
     is given a codename for the visit first (one of the day's joins), then
     the socket is opened again with it. */
  function seatFree() {
    return (S.roomState === "lobby" || S.roomState === "finished") && S.seats.size < seatCap();
  }
  async function takeASeat() {
    if (S.sitting || !S.client) return;
    S.sitting = true;
    S.watchNote = "";
    paintWatch();
    if (S.watchOnly) {
      try { S.guest = storedGuest(S.code) || await joinGuest(); } catch (e) {
        S.sitting = false;
        S.watchNote = e && e.code === "daily_limit" ? S.api.liveErrorText(e) : "A seat could not be taken. Try again.";
        paintWatch();
        return;
      }
      S.watchOnly = false;
      S.wantSit = true;
      S.client.close();
      S.client = connect();
      return;
    }
    S.client.sit();
  }
  /* What a watcher sees: the same panel the lobby uses, with the text and
     the cursors in the race and the results at the end. */
  function paintWatch() {
    if (S.view === "closed") return;
    const keep = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.id : "";
    panel.replaceChildren();
    const racerView = S.me >= 0;
    panel.append(liveMark(S.watching, !racerView));
    const h = el("h2", "ranked-panel__title", `${S.words} words`);
    h.id = `${P}-title`;
    panel.append(h);
    const state = S.roomState;
    const line = (id, text) => { const p = el("p", "ranked-panel__status", text); p.id = `${P}-${id}`; p.setAttribute("role", "status"); return p; };
    if (S.idleNote) panel.append(line("idle-line", S.idleNote));
    if (racerView) panel.append(line("sat-line", "The race has started. You can join the next one."));
    else if (state === "lobby") panel.append(line("watch-line", "You are watching. The race has not started."));
    else if (state === "finished") panel.append(line("watch-line", "The race is over."));
    else panel.append(line("watch-line", "You are watching."));
    if ((state === "countdown" || state === "racing") && S.wr) {
      panel.append(S.wr.el);
      S.wr.attached();
    } else if (state === "finished" && S.result) {
      const holder = el("div", "live-list");
      holder.id = `${P}-watch-list`;
      holder.append(...resultList(rowsFromResult()));
      panel.append(holder, replayHost, chartHost);
    } else {
      panel.append(seatList());
    }
    const acts = el("p", "ranked-panel__actions");
    if (!racerView && seatFree()) {
      const take = btn(`${P}-take-seat`, "Take a seat", "btn btn--primary");
      take.disabled = S.sitting;
      take.addEventListener("click", () => takeASeat());
      acts.append(take);
    }
    if (state === "finished" && S.result) acts.append(replayButton());
    const lv = btn(`${P}-leave`, "Leave");
    lv.addEventListener("click", () => leaveNow());
    acts.append(lv);
    panel.append(acts);
    if (S.watchNote) { const n = el("p", "ranked-panel__status", S.watchNote); n.id = `${P}-watch-note`; n.setAttribute("role", "status"); panel.append(n); }
    panel.hidden = false;
    stage.hidden = true;
    bar.hidden = true;
    places.hidden = true;
    if (hintEl) hintEl.textContent = "";
    const target = keep ? panel.querySelector(`#${keep}`) : null;
    if (target && !target.disabled) target.focus({ preventScroll: true });
  }
  /* The count changed: written in place, so a race on screen is not
     redrawn, and a racer is told nothing while racing (B3). */
  function onWatching(m) {
    S.watching = m.count;
    if (S.view === "closed") return;
    if (S.phase === "countdown" || S.phase === "racing") return;
    if (watcher() || (S.sat && S.wrOn)) {
      const w = document.getElementById(`${P}-watching`);
      if (w) { const n = w.querySelector(".live-watching__n"); if (n) n.textContent = `${m.count} watching`; } else paintWatch();
      return;
    }
    if (S.phase === "finished" && box && box.isConnected) { paintFinishCount(); return; }
    if (S.view === "lobby") paintLobby();
  }
  function paintFinishCount() {
    const eb = box && box.querySelector(".ranked-result__eyebrow");
    if (!eb) return;
    const old = eb.querySelector(".live-watching");
    if (old) old.remove();
    if (S.watching > 0) eb.append(watchingSpan(S.watching));
  }

  function paintLobby() {
    if (S.phase === "countdown" || S.phase === "racing" || S.view === "closed") return;
    if (panel.hidden && S.phase !== "idle") return;
    /* A seat sitting a round out keeps its one line until the results. */
    if (S.sat && S.roomState !== "finished" && S.roomState !== "lobby") return;
    if (watcher()) { paintWatch(); return; }
    lobby();
  }

  /* A racer sat while this page was out of view (release 983): the person
     is called back. The tab's title says so until the page is looked at
     again; the site's bell rings, if key sounds are on; and a notice is
     shown where this person has already allowed notices, and never asked
     for here. The race waits for them: the room starts nothing on a seat
     that is away. */
  let titleWas = "", titleCall = "";
  function callBack(handle) {
    try { if (!titleCall) titleWas = document.title; titleCall = `${handle} is here to race | GuerillaType`; document.title = titleCall; } catch { /* the title stays */ }
    /* Counted on the page, so the gate can hold that the bell is asked for
       once for each racer who sits, and not again. */
    try { window.__ttCalledBack = (window.__ttCalledBack || 0) + 1; } catch { /* no count */ }
    import("../engine/sounds.js").then((m) => m.playBell()).catch(() => {});
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && navigator.serviceWorker) {
        navigator.serviceWorker.ready.then((reg) => reg.showNotification("GuerillaType", { body: `${handle} is here to race.`, tag: "gt-race", data: { url: location.pathname + location.search }, icon: "/assets/img/gt-icon-192.png", badge: "/assets/img/gt-icon-48.png" })).catch(() => {});
      }
    } catch { /* no notice */ }
  }
  /* Looked at again: the title it had, unless the page has since given
     itself another. */
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!document.hidden && titleCall) { if (document.title === titleCall) document.title = titleWas; titleCall = ""; } });

  function onSeat(m) {
    const was = S.seats.get(m.n);
    if (m.maker) {
      S.makerN = m.n;
      const who = seatOf(m.n);
      say(m.n === S.me ? "You can start the next race." : `${who ? who.handle : "Someone"} can start the next race.`);
    }
    if (m.left) { if (was && m.n !== S.me) S.lastThem = was.handle; S.seats.delete(m.n); }
    else if (m.join) {
      S.seats.set(m.n, m.join);
      if (m.n !== S.me) say(`${m.join.handle} joined.`);
      if (m.n !== S.me && S.me >= 0 && S.roomState === "lobby" && document.hidden) callBack(m.join.handle);
      reconcileMutes();
    }
    else if (was) {
      const next = { ...was };
      for (const k of ["ready", "here", "away"]) if (k in m) next[k] = m[k];
      S.seats.set(m.n, next);
    }
    if (S.phase === "racing" || S.phase === "countdown") { drawRaceList(true); return; }
    /* A watcher's race is drawn by the watch view, which reads the seats as
       they stand; its panel is redrawn only when the state is not a race. */
    if (watcher() && S.wrOn) return;
    if (watcher()) { paintWatch(); return; }
    paintLobby();
  }

  function onStart(m) {
    newRound();
    S.roomState = "countdown";
    /* Who races this round: a duel's two, or the group's ready seats that
       are here; the room made the same list. */
    /* A group's racers are its ready seats that are here and, in a race
       friends made, in view: the room leaves out a seat whose page was
       hidden when the countdown was called (release 983), and each page
       must count as the room does, this page's own seat included. */
    S.racers = new Set([...S.seats.values()].filter((x) => !group() || ((x.ready || (S.rn && S.roomState !== "finished")) && x.here !== false && (S.rn || !x.away))).map((x) => x.n));
    S.start = { board: m.board, seed: m.seed, at: m.at };
    S.startSeq += 1;
    S.start.n = S.startSeq;
    S.readyFocus = true;
    if (S.client) S.client.syncNow();
    /* A watcher draws the race and never waits for a text to type. */
    if (watcher()) {
      S.consumed = S.start.n;
      S.racers = new Set([...S.seats.values()].filter((x) => !group() || (x.ready && (S.rn || !x.away))).map((x) => x.n));
      S.view = "watch";
      startWatchRound(m.board, m.seed, m.at);
      paintWatch();
      return;
    }
    const w = S.waiters;
    S.waiters = [];
    for (const f of w) f(S.start);
  }

  function onPos(m) {
    if (m.n === S.me) return;
    if (S.wrOn) S.wr.sample(m.n, m.i, m.ms);
    if (watcher()) return;
    track(m.n).samples.push({ i: m.i, ms: m.ms });
  }
  function onFin(m) {
    if (m.n === S.me) return;
    if (S.wrOn) S.wr.fin(m.n, m.ms);
    if (watcher()) return;
    const tr = track(m.n);
    tr.fin = m.ms;
    tr.samples.push({ i: S.text.length, ms: m.ms });
    if (S.phase === "finished") renderFinish();
  }
  function onResult(m) {
    S.roomState = "finished";
    if (!watcher()) loadBetween(true);
    S.result = m.list;
    /* A new round starts from nobody ready: the room cleared the flags. */
    S.seats = new Map([...S.seats].map(([n, x]) => [n, { ...x, ready: false }]));
    if (S.wrOn) stopWatchRound();
    chartSoon();
    if (watcher()) { paintWatch(); return; }
    if (S.phase === "countdown" || S.phase === "racing") {
      /* The room's clock ran out under this person. */
      S.phase = "finished";
    }
    if (S.sat) { paintLobby(); return; }
    renderFinish();
  }
  function onAgain(m) {
    if (m.n === S.me) return;
    S.againFrom = m.n;
    const t = seatOf(m.n);
    /* In a group too (the fault of December 26, 2026: after a group race,
       when somebody pressed Race again, the others' results said nothing,
       and they might leave). The line stands by Race again, which is the
       one press that joins them. A person back in the lobby has its own
       line, and is not told twice. */
    const line = group() ? document.getElementById(`${P}-again-note`) : document.getElementById(`${P}-again-line`) || document.getElementById(`${P}-again-note`);
    if (t && (!group() || line)) {
      say(`${t.handle} wants to race again.`);
      if (line && !S.asked) line.textContent = `${t.handle} wants to race again.`;
    }
  }
  /* A phrase from another seat: shown beside their row and said in the live
     region. Not in the race itself, where nothing but the text speaks; the
     room has already left out a seat this person muted. */
  function onSayMsg(m) {
    if (m.n === S.me || S.muted.has(m.n)) return;
    if (S.phase === "countdown" || S.phase === "racing") return;
    /* A watcher hears nothing while the race is on, as a racer does not. */
    if (S.wrOn) return;
    const s = seatOf(m.n);
    if (!s) return;
    markSaid(m.n, m.k);
    say(`${s.handle}: ${PHRASES[m.k]}`);
  }
  /* A racer with no key for 20 seconds (limits.ts, IDLE_MS) is moved to
     watching by the room: the run is over and counts nowhere, and the room
     sends the race as a watcher sees it next. The page leaves the race and
     says so in one line. */
  function movedToWatching() {
    if (S.phase !== "countdown" && S.phase !== "racing") return;
    S.idleNote = "You were moved to watching after 20 seconds without a key.";
    keys(false);
    cancelAnimationFrame(S.frame);
    clearTimeout(S.ticker);
    dropCarets();
    stage.classList.remove("is-live-hold");
    overlay.remove();
    confirmBox.hidden = true;
    document.body.classList.remove("is-live");
    S.phase = "idle";
    S.me = -1;
    S.view = "watch";
    S.wrOn = false;
    S.wseed = -1;
    say(S.idleNote);
  }
  function onErr(m) {
    if (m.code === "idle") { movedToWatching(); return; }
    if (m.code === "not_counted") { S.own = { ...(S.own || {}), refused: true }; renderFinish(); return; }
    if (m.code === "taken_over") { closedView("taken"); return; }
    if (m.code === "lobby_timeout") { closedView("lobby"); return; }
    if (m.code === "not_open" || m.code === "blocked") { closedView("fallback"); return; }
    if (m.code === "closed") { if (S.phase !== "finished") closedView("over"); return; }
    if (m.code === "full") { closedView("crowded"); return; }
    if (m.code === "no_watch") { stopWatchRound(); closedView("nowatch"); return; }
    if (m.code === "no_seat") { S.sitting = false; S.watchNote = "No seat is free right now."; paintWatch(); return; }
    if (m.code === "busy" && watcher()) { S.sitting = false; S.watchNote = "The race has started. You can join the next one."; paintWatch(); return; }
    if (m.code === "locked") { S.watchOpen = false; S.watchNote = "Let others watch my races is off in Settings, under Privacy, so this race stays closed to watching."; paintLobby(); }
  }
  function onClosed() {
    if (S.view === "closed") return;
    if (S.phase === "countdown" || S.phase === "racing" || S.phase === "finished") return;
    closedView(S.everOpen ? (watcher() ? "watchlost" : "lost") : "fallback");
  }

  function connect() {
    const { liveSocketUrl } = S.api;
    const c = S.solo ? S.solo.client : createLiveClient({ code: S.code, url: liveSocketUrl(S.code, S.guest && S.guest.token, S.watchOnly), storage: (() => { try { return sessionStorage; } catch { return null; } })() });
    c.on("look", onLook).on("room", (m) => { S.everOpen = true; onRoom(m); })
      .on("seat", onSeat).on("start", onStart).on("p", onPos).on("fin", onFin).on("result", onResult)
      .on("again", onAgain).on("say", onSayMsg).on("watching", onWatching).on("wait", onWait).on("err", onErr).on("closed", onClosed)
      .on("status", (s) => {
        if (s === "reconnecting" && (S.phase === "racing" || S.phase === "countdown")) drawRaceList(true);
      });
    /* The room does not echo a seat's own `away` back to it, so this page
       keeps its own. */
    document.addEventListener("visibilitychange", () => { if (S.me >= 0) { c.away(document.hidden); const mm = S.seats.get(S.me); if (mm) S.seats.set(S.me, { ...mm, away: document.hidden }); } });
    c.connect();
    return c;
  }

  /* ---- the hooks practice-boot.js drives ---- */
  async function nextText() {
    closeReplay(false);
    S.text = "";
    S.phase = "idle";
    S.engine = null;
    cancelAnimationFrame(S.frame);
    clearTimeout(S.ticker);
    keys(false);
    dropCarets();
    stage.classList.remove("is-live-hold");
    overlay.remove();
    show("", "Starting…");
    const who = await signedIn();
    if (who === null) { show("Not available here", "This is not part of this version of the site.", [link("", "/practice/", "Take a test", "btn btn--primary")]); return null; }
    if (!S.code) { show("This race is not open", "Its link is not one the site made.", [link("", "/practice/", "Take a test", "btn btn--primary")]); return null; }
    if (who && !(await import("../social/speaks-notice.js")).mayRun(panel, stage, { id: `${P}-title` })) { bar.hidden = true; places.hidden = true; if (hintEl) hintEl.textContent = ""; return null; }
    /* Signed in, Race now is the Race page's, with people in it. */
    if (solo && who) { location.replace("/race/"); return null; }
    if (solo && !S.solo) {
      show("", "Finding a race…");
      const real = await import("../net/live-api.js");
      try {
        const [{ createSolo }, avg] = await Promise.all([import("../live/solo-race.js"), import("../social/my-average.js").then((m) => m.browserAverage()).catch(() => undefined)]);
        S.solo = await createSolo(real, avg);
        S.api = S.solo.api;
      } catch (e) {
        if (e && e.code === "challenge") { location.replace("/race/?check=1"); return null; }
        S.view = "closed";
        show(e && e.code === "guest_limit" ? "No more races without an account today" : "The race could not start", real.liveErrorText(e), [link(`${P}-solo-in`, "/you/account/", "Sign in", "btn btn--primary"), link("", "/race/", "Back to Race")]);
        return null;
      }
    }
    if (!S.api) S.api = await import("../net/live-api.js");
    if (new URLSearchParams(location.search).get("replay") === "1") { await replayPage(); return null; }
    if (!S.client) {
      /* The room's facts say whose duel it is, for Type it now. They used
         to come from the duel itself, which is its maker's alone until the
         maker has typed it, so everyone else's page asked for a 404. */
      /* A 404 means no such room or live races off: the recorded duel, with no socket tried. */
      let gone = false, facts = null;
      try { facts = await S.api.getLiveFacts(S.code, { mine: !!who }); } catch (e) { gone = !!(e && e.status === 404); }
      S.mine = !!(facts && facts.mine);
      S.noDuel = !!(facts && facts.noDuel);
      if (facts && Number.isInteger(facts.cap) && facts.cap > 0) S.cap = facts.cap;
      if (facts && facts.kind === "group") S.kind = "group";
      /* Race now (release 540): the room starts by itself, and the
         service names its recordings. */
      if (facts && typeof facts.startsAt === "number" && (who || solo)) {
        S.rn = S.rn || { startsAt: facts.startsAt, recs: null, live: null };
        S.rn.onHour = facts.onHour === true;
        /* Kept as a promise: the start may now reach this page before
           the recordings do, and the race waits for them (below). */
        S.rn.loading = S.api.getRaceNow(S.code).then(async (r) => {
          const list = r && Array.isArray(r.recs) ? r.recs : [];
          S.rn.recs = list.filter((x) => x && typeof x.log === "string" && Number.isFinite(x.wpm)).slice(0, 7).map((x, i) => ({
            n: REC_N + i, handle: typeof x.handle === "string" && x.handle ? x.handle : "A racer", pic: x.handle ? x.pic || null : null,
            rank: x.handle && x.rankNo ? x.rankNo : null, wpm: Number(x.wpm), acc: Number(x.acc) || 0, ms: Number(x.ms) || 0, log: x.log, rec: true, here: true,
          }));
          if (r && r.past && typeof r.past === "object") S.rn.past = { of: typeof r.past.of === "string" ? r.past.of : null, round: Number.isInteger(r.past.round) ? r.past.round : null, day: typeof r.past.day === "string" ? r.past.day : "", hidden: Math.max(0, Number(r.past.hidden) || 0) };
          /* The seats left are the site's to play, each named a pacer
             (plans/good-company.md, GC1). A race from another day has none. */
          if (!S.rn.past) { try { S.rn.race = await pacerRace(S.rn.recs.length, r && r.seed); S.rn.seated = (await import("../live/pacers.js")).seatsOf(S.rn.race); } catch { S.rn.seated = []; } }
          if (S.view === "lobby") paintLobby();
          /* The open track: the races ahead on this text, each watched as
             anyone may watch a race. A second and a half for their rooms
             to answer; a race without them is still a race. */
          if (r && Array.isArray(r.ahead) && r.ahead.length) return Promise.race([watchAhead(r.ahead.slice(0, 3)), new Promise((ok) => setTimeout(ok, 1500))]);
        }).catch(() => { if (S.rn) S.rn.recs = S.rn.recs || []; });
      }
      if (gone) { closedView("fallback"); return null; }
      if (!who && !solo) {
        /* Signed out (L3): a guest may join only a lobby that is open, and
           is given a codename for this visit. Anyone else who has the link
           watches (L5), with no codename and none of the day's guest joins:
           a race under way or over, and a lobby with every seat taken. */
        const kept = storedGuest(S.code);
        const underway = !!facts && facts.open === false && ["countdown", "racing", "finished"].includes(facts.state);
        const fullLobby = !!facts && facts.open === true && facts.cap > 0 && facts.seats >= facts.cap;
        if (!kept && (underway || fullLobby)) {
          if (facts.watch === false) { closedView("nowatch"); return null; }
          S.watchOnly = true;
        } else if (!kept && facts && facts.open === false) { closedView("fallback"); return null; }
        else {
          try { S.guest = kept || await joinGuest(); } catch (e) {
            if (e && e.status === 404) closedView("fallback");
            else if (e && e.code === "daily_limit") guestLimitView(e);
            else { S.view = "closed"; settle(null); show("The live race could not open", S.api.liveErrorText(e), [link(`${P}-recorded`, recordedHref(), recordedWord(), "btn btn--primary")]); }
            return null;
          }
        }
      }
      S.view = "connecting";
      S.client = connect();
      show(`${S.words} words`, "Opening the race…");
    }
    if (S.roomState === "finished" || S.consumed > 0) { S.view = "lobby"; paintLobby(); }
    else if (S.view === "lobby") paintLobby();
    S.blocked = true;
    let start = await waitForStart();
    /* A group race: a seat that was not ready when the countdown began sits
       this round out, and takes the next start it is ready for. */
    while (start && group() && !(S.racers && S.racers.has(S.me))) {
      S.consumed = start.n;
      S.sat = true;
      sitView();
      start = await waitForStart();
    }
    S.blocked = false;
    if (!start) return null;
    S.sat = false;
    S.consumed = start.n;
    S.phase = "countdown";
    S.view = "race";
    await ensureBoardTexts(start.board);
    S.text = rankedText(start.board, start.seed);
    S.board = start.board;
    /* Two and a half seconds at most: a race without its recordings is
       better than a race that never starts. */
    if (S.rn && S.rn.loading) await Promise.race([S.rn.loading, new Promise((r) => setTimeout(r, 2500))]);
    /* Race now (release 540): each recording played once through the
       engine, so its cursor moves as it did; one that does not reach the
       end of this text is left out. */
    if (S.rn && Array.isArray(S.rn.recs) && S.rn.recs.length) {
      const live = [];
      for (const r of S.rn.recs) {
        let tl = null;
        try { tl = await timelineOf({ log: r.log, text: S.text, board: start.board }); } catch { tl = null; }
        if (!tl) continue;
        S.tracks.set(r.n, { samples: tl.times.map((ms, k) => ({ i: tl.cursors[k], ms })), fin: tl.end, rec: true });
        live.push(r);
      }
      S.rn.live = live;
    }
    /* The people ahead on the open track: their positions, as their own
       rooms sent them, on their own clocks. */
    for (const a of (S.rn && S.rn.ahead) || []) S.tracks.set(a.n, a.tr);
    /* Pacers, in the seats still empty now that the recordings that can
       be played are known: each types this text in its own manner, made
       here, and is drawn by its own clock, as a recording is. Nothing of
       them is sent. */
    if (S.rn && !S.rn.past) {
      try {
        const race = { ...(S.rn.race || await pacerRace(0, start.seed)), recordings: (S.rn.live || []).length, others: company(), seed: Math.floor(Number(start.seed)) || 0 };
        S.rn.pacers = (await import("../live/pacers.js")).pacersOf(S.text, race);
        for (const p of S.rn.pacers) S.tracks.set(p.n, { ...p.tr, rec: true });
      } catch { S.rn.pacers = []; }
      S.rn.seated = S.rn.pacers;
    }
    S.words = (boardSpec(start.board) || {}).words || S.text.split(" ").length;
    if (stateRef) stateRef.words = S.words;
    sessionPut(NOTE_KEY, null);
    S.note = "";
    panel.hidden = true;
    panel.replaceChildren();
    stage.hidden = false;
    return S.text;
  }
  /* A seat that is not racing this round (L4): one line, and Leave. */
  function sitView() {
    S.view = "lobby";
    /* A seat that is not racing watches the round (L5). */
    if (S.start) startWatchRound(S.start.board, S.start.seed, S.start.at);
    paintWatch();
  }
  /* A codename for this visit, kept in the tab for the token's two hours. */
  /* A seat with no account. Past the day's free joins from one network
     the service asks for the contact form's check first: it is drawn
     here, above whatever the page shows, and the join is asked again
     with its answer. A check nobody answers within two minutes is a
     refusal, and the page says what happened as for any other. */
  async function joinGuest() {
    let g;
    try { g = await S.api.joinLiveAsGuest(S.code); } catch (e) {
      if (!e || e.code !== "challenge") throw e;
      const box = el("div", "live-check");
      box.id = `${P}-check`;
      show("", "There is one quick check first.");
      panel.append(box);
      const check = (await import("../util/person-check.js")).personCheck(box, (document.getElementById("tt-stage") || stage).dataset.turnstile || "");
      let token = await check.token();
      for (let i = 0; i < 110 && !token && check.asking; i++) token = await check.token();
      box.remove();
      g = await S.api.joinLiveAsGuest(S.code, token);
    }
    sessionPut(GUEST_KEY + S.code, JSON.stringify(g));
    return g;
  }
  function waitForStart() {
    if (S.start && S.start.n > S.consumed) return Promise.resolve(S.start);
    if (S.view === "closed") return Promise.resolve(null);
    return new Promise((r) => S.waiters.push(r));
  }

  function started(engine) {
    S.engine = engine;
    stateRef && (stateRef.words = S.words);
    for (const id of ["tt-bar-pause", "tt-live-pause", "tt-wordlist-pick", "tt-punct", "tt-nums", "tt-autoadvance"]) {
      const b = document.getElementById(id);
      if (b) b.hidden = true;
    }
    document.body.classList.add("is-ranked");
    document.body.classList.add("is-live");
    /* The road's room is kept from the moment the text shows, a little
       before the countdown that draws it, so the text is never pushed
       down while a person reads it. Kept at once, since the road starts on;
       and given up as soon as the person's own choices are read, where
       they turned it off. A device that saves data never keeps it. */
    if (!(navigator.connection && navigator.connection.saveData) && !trackHost.firstChild && !S.result) {
      trackHost.dataset.road = "";
      import("../profiles.js").then((m) => { const pr = (m.getActive() || {}).preferences || {}; if ((pr.raceRoad === false || pr.raceTrack === "off") && !trackHost.querySelector(".race-track--road")) delete trackHost.dataset.road; }).catch(() => {});
    }
    barTitle.textContent = `${S.words} words`;
    /* By style, not the hidden property: the mark's icon is an SVG
       element, which has no such property, and it stayed when the word
       went (seen in a picture, December 26, 2026). */
    for (const c of [...barMark.children]) if (c !== barTitle) c.style.display = liveRace() ? "" : "none";
    bar.hidden = false;
    places.hidden = false;
    /* While the race runs, the racers' rows are not drawn, so nothing but
       the text and the cursors asks for attention (owner, December 16, 2026).
       The list stays for a screen reader, which hears its place said as it
       changes; the finish shows every row. */
    places.classList.add("visually-hidden");
    confirmBox.hidden = true;
    placeBar();
    sayCtl.close();
    stage.classList.add("is-live-hold");
    if (!overlay.isConnected) stage.append(overlay);
    stage.dataset.liveStart = String(Math.round(goAt()));
    delete stage.dataset.liveGo;
    keys(true);
    S.phase = "countdown";
    const secs = Math.max(1, Math.round((goAt() - Date.now()) / 1000));
    say(`The race starts in ${secs} seconds.`);
    if (group() && engine.renderer) {
      /* The first other cursor is the page's pace cursor (ghost); the rest
         are made here, each on its own racer's positions. */
      for (const t of others()) {
        if (caretOf.has(t.n)) continue;
        const pc = new PaceCaret(engine, 40, "line", (ms) => theirShown(ms, track(t.n)));
        wearMark(pc.el, t.n);
        caretOf.set(t.n, { el: pc.el, pc });
      }
    }
    drawRaceList(true);
    openTrack();
    tickCountdown();
    cancelAnimationFrame(S.frame);
    S.frame = requestAnimationFrame(frame);
  }

  function applyState(state) {
    stateRef = state;
    state.mode = "words";
    state.words = S.words;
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

  /* A cursor in its racer's color, under their mark. */
  function wearMark(node, n) {
    const k = markOf(n) || 0;
    node.style.background = markColor(k);
    node.append(markNode(k, "tt-pace-caret__who"));
  }

  /* The other cursor: this run's own clock (practice-boot.js draws it with
     the pace cursor), under their mark. */
  function ghost() {
    if (S.phase !== "countdown" && S.phase !== "racing") return null;
    const t = group() ? others()[0] || null : them();
    return {
      wpm: 40,
      from: t ? t.handle : "",
      charsAt: (ms) => theirChars(ms, track(t ? t.n : themN())),
      decorate: (node) => {
        if (!t || !node) return;
        wearMark(node, t.n);
        if (group()) caretOf.set(t.n, { el: node, pc: null });
      },
    };
  }

  /* ---- the finish ---- */
  let box = null;
  let verdict = null;

  /* Race now (release 540): the room's result and the recordings, in one
     list, by the room's own rule (engine/places.js). */
  function rowsWithRecs() {
    const real = rowsFromResult();
    const recs = (S.rn && S.rn.live ? S.rn.live : []).map((r) => ({ n: r.n, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, mark: markOf(r.n), you: false, wpm: r.wpm, acc: r.acc, ms: r.ms, rec: true, rating: ratingFor(r.handle) }));
    wantRatings(recs.map((r) => r.handle), redrawRatings);
    /* The open track: the other people on this text, each by the result
       the service worked out for them in their own race; one still
       typing, or out, has a row and no figures. */
    const more = ((S.rn && S.rn.others) || []).map((o) => {
      const row = { n: o.n, handle: o.handle, pic: o.pic, rankNo: o.rankNo, mark: markOf(o.n), you: false, wpm: o.wpm, acc: o.acc, ms: o.ms, rating: ratingFor(o.handle) };
      if (o.state !== "done") { row.note = o.state === "typing" ? "Still typing" : "Did not finish"; row.figures = false; }
      return row;
    });
    /* The pacers, each at the speed it typed; and then who has a place:
       nobody, where one person raced, and never a pacer (placeRace). */
    const chars = Array.from(S.text || "").length;
    const pacers = ((S.rn && S.rn.pacers) || []).map((p) => ({ n: p.n, handle: p.handle, pic: p.pic, mark: markOf(p.n), you: false, wpm: p.ms > 0 ? (chars / 5) / (p.ms / 60000) : p.wpm, acc: p.acc, ms: p.ms, at: p.wpm, pacer: true, counted: true }));
    return placeRace([...peopleAndRecs(), ...pacers]);
    function peopleAndRecs() {
      return placeRows([...real, ...recs, ...more].map((r) => ({ ...r, counted: r.figures !== false })));
    }
  }
  /* ", 19 of 25 words": how far a racer who did not finish was last seen,
     from the positions this page drew. Nothing where it saw none, as on a
     page opened after the race. */
  function howFar(n) {
    const last = S.tracks.has(n) ? S.tracks.get(n).samples.at(-1) : null;
    const i = n === S.me ? S.lastI : last ? last.i : -1;
    const words = S.text ? S.text.split(" ") : [];
    if (!(i >= 0) || !words.length) return "";
    let end = -1, done = 0;
    for (const w of words) { end += w.length + 1; if (end <= i) done++; }
    return `, ${done} of ${words.length} words`;
  }
  function rowsFromResult() {
    const list = S.result || [];
    /* The places are the room's (engine/places.js), and the verdict reads
       them from these rows, so the two cannot disagree. */
    return markTies(list.map((r) => ({ ...r, counted: r.state === "counted" }))).map((r) => {
      const s = seatOf(r.n);
      wantOf(s);
      const row = {
        n: r.n, place: r.place, handle: s ? s.handle : "A racer", pic: s ? s.pic : null,
        rankNo: s && s.rank ? s.rank : undefined, mark: markOf(r.n), you: r.n === S.me, wpm: r.wpm, acc: r.acc, ms: r.state === "counted" ? r.ms : 0,
        won: r.won, tied: r.tied,
        rating: ratingOf(s),
      };
      if (r.state === "not counted") { row.note = "Not counted"; row.figures = false; }
      else if (r.state === "did not finish") { row.note = `Did not finish${howFar(r.n)}`; row.figures = false; }
      /* A counted run of a signed-in racer on a rated text is rated, and
         the service replayed it (P5): the row says Verified. */
      else if (r.state === "counted" && s && !s.guest && raceKindOf(S.board) !== null) row.verified = true;
      return row;
    });
  }
  /* The list of a finished race, a row for each racer; a row with no result
     has its note in place of figures. */
  function finishList(rows) {
    const ol = placeList(rows);
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      if (rows[k].figures === false) {
        const f = li.querySelector(".place-list__figures");
        if (f) f.remove();
        li.setAttribute("aria-label", `${ordinal(rows[k].place)}, ${rows[k].handle}${markWord(rows[k])}${ratingTail(rows[k])}, ${rows[k].note}`);
      }
    });
    return ol;
  }

  /* The finish list with Verified once at its head when its rows are. */
  function markedList(rows) {
    const ol = finishList(rows);
    return rows.some((r) => r.verified) ? [verifiedMark({ link: false }), ol] : [ol];
  }

  function ownRow(note) {
    const m = meSeat();
    const own = S.own || {};
    return { n: S.me, place: 1, handle: m ? m.handle : "You", pic: m ? m.pic : null, rankNo: m && m.rank ? m.rank : undefined, mark: markOf(S.me), you: true, wpm: own.wpm || 0, acc: own.acc || 0, ms: own.ms || 0, note, rating: ratingOf(m) };
  }

  const typingNow = () => ((S.rn && S.rn.others) || []).filter((o) => o.state === "typing").length;
  let finishRows = [];
  /* Each other racer with something to offer: their sheet (release 564),
     from More. */
  const racerRows = () => finishRows.flatMap((r) => {
    const s = r && Number.isInteger(r.n) ? seatOf(r.n) : null;
    if (!s || r.n === S.me || S.me < 0 || r.rec) return [];
    const named = !s.guest && /^[A-Za-z0-9-]{3,64}$/.test(s.handle);
    const canRace = !!S.result && named && !S.guest && (group() || S.rn);
    const canFriend = !!S.result && named && !S.guest;
    if (!S.client && !canRace && !canFriend) return [];
    return [{ handle: s.handle, pic: s.pic, rankNo: s.rank || undefined, mark: markOf(r.n), onOpen: (opener) => openRacer(r, s, { canRace, canFriend, named }, opener) }];
  });

  /* What a finish says where nobody has a place: the fastest pacer the
     person finished ahead of, or only that they finished. */
  function unplaced(rows, mine) {
    const p = rows.filter((r) => r.pacer && r.ms > mine.ms).sort((a, b) => a.ms - b.ms)[0];
    return p ? `You passed ${p.handle} at ${speedFigure(p.at, 0)} ${speedUnit()}.` : "You finished.";
  }
  function renderFinish() {
    if (!box) return;
    const holder = box.querySelector(`#${P}-list`) || (() => { const d = el("div", "live-list"); d.id = `${P}-list`; (box.querySelector(`#${P}-gap`) || verdict).after(d); return d; })();
    /* Until the result comes, the track stands above the list and the
       others keep moving on it. */
    if (S.result) dropTrack();
    else if (trk && trackHost.nextSibling !== holder) { holder.before(trackHost); trk.measure(); requestAnimationFrame(trackOn); }
    let ol, rowsNow;
    const keep = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : "";
    let head = [];
    if (S.result) {
      loadTrack();
      const rows = S.rn ? rowsWithRecs() : rowsFromResult();
      rowsNow = rows;
      const made = resultList(rows);
      ol = made[made.length - 1];
      head = made.slice(0, -1);
      const gap = gapNode(rows);
      box.querySelector(`#${P}-gap`)?.remove();
      verdict.after(gap);
      const mine = (S.result || []).find((r) => r.n === S.me);
      const myRow = rows.find((r) => r.you);
      if (mine) {
        verdict.textContent = mine.state === "counted"
          ? (S.rn && S.rn.past && myRow ? `You would have ${myRow.tied ? "tied for" : "finished"} ${ordinal(myRow.place)} of ${rows.length}.${S.rn.past.hidden === 1 ? " One racer is not shown." : S.rn.past.hidden > 1 ? ` ${S.rn.past.hidden} racers are not shown.` : ""}`
            : myRow && myRow.place === 0 ? unplaced(rows, myRow)
            : typingNow() === 1 && myRow ? `You are ${ordinal(myRow.place)} of ${rows.length} so far. 1 more is typing.`
            : typingNow() > 1 && myRow ? `You are ${ordinal(myRow.place)} of ${rows.length} so far. ${typingNow()} more are typing.`
            : `You ${(myRow || mine).tied ? "tied for" : "finished"} ${ordinal((myRow || mine).place)} of ${rows.length}.`)
          : mine.state === "not counted" ? "Your run was not counted. Type it again in the next race." : "You did not finish.";
        if (!verdict.dataset.said || verdict.dataset.said !== verdict.textContent) { verdict.dataset.said = verdict.textContent; say(verdict.textContent); }
      }
    } else {
      /* A moment of the browser's own figure, then the replay's. */
      const rows = [ownRow(S.own && S.own.refused ? "Not counted" : "")];
      rowsNow = rows;
      wantOf(meSeat(), ...others());
      for (const t of others()) {
        const tr = track(t.n);
        /* A pacer has finished when its own clock says so, not before. */
        const fin = tr.pacer && S.own && tr.fin > S.own.ms && S.engine && S.engine.startTs && S.engine.now() - S.engine.startTs < tr.fin ? null : tr.fin;
        rows.push({ n: t.n, place: 0, fin, handle: t.handle, pic: t.pic, rankNo: t.rank || undefined, mark: markOf(t.n), wpm: theirWpm(tr), acc: 0, note: fin !== null ? "Finished" : "Still typing", rating: ratingOf(t) });
      }
      /* Your place so far, among those who have finished; a racer still
         typing has none yet. */
      if (!(S.own && S.own.refused)) {
        const ms = (r) => (r.you ? (S.own ? S.own.ms : Infinity) : r.fin === null || r.fin === undefined ? Infinity : r.fin);
        rows.sort((x, y) => (ms(x) === ms(y) ? 0 : ms(x) - ms(y)));
        rows.forEach((r) => { r.place = ms(r) === Infinity || alone() ? 0 : 1 + rows.filter((q) => ms(q) < ms(r)).length; });
      }
      ol = placeList(rows);
      ol.querySelectorAll(".place-list__row").forEach((li, k) => {
        if (!rows[k].you) { const a = li.querySelector(".place-list__acc"); if (a) a.remove(); if (!theirWpm(track(rows[k].n))) { const f = li.querySelector(".place-list__figures"); if (f) f.remove(); } }
      });
    }
    ol.classList.add("place-list--finish");
    /* Each row is its seat's: a phrase from that person shows beside it.
       The rows are not controls: what concerns one racer opens from More. */
    ol.querySelectorAll(".place-list__row").forEach((li, k) => { const r = rowsNow[k]; if (r && Number.isInteger(r.n)) li.dataset.n = String(r.n); });
    finishRows = rowsNow;
    holder.replaceChildren(...head, ol);
    renderActions();
    paintSaid();
    if (keep && keep !== document.activeElement.id) { const again = document.getElementById(keep); if (again) again.focus({ preventScroll: true }); }
  }

  /* Send my run (release 550; plans/races-more.md, change 7): to a friend
     who raced, your run from this race as a recorded duel to them, on the
     same text, as the Duel sheet sends a run just typed (D5): its words as
     numbers in the site's list and its keystrokes, replayed by the
     service. Only for a friend, as a duel is, and only when this browser's
     own replay accepts the run. Since release 564 it is a row of that
     racer's sheet. The run is checked once for the finish, and a run sent
     stays sent. */
  async function sendReady() {
    if (!Array.isArray(S.ownKeys) || !S.ownKeys.length || !S.own || !S.text) return null;
    if (!S.send) {
      S.send = { sent: new Set(), ready: (async () => {
        const sheet = await import("../social/duel-sheet.js");
        return sheet.duelRunOf({ text: S.text, keylog: S.ownKeys, wpm: S.own.wpm }) || null;
      })().catch(() => null) };
    }
    return S.send.ready;
  }
  function sendButton(handle, n, run) {
    const note = () => document.getElementById(`${P}-again-note`);
    const done = S.send.sent.has(handle);
    const b = btn(`${P}-send-${n}`, done ? "Sent" : "Send my run", "btn live-send-one");
    if (done) { b.disabled = true; return b; }
    b.setAttribute("aria-label", `Send ${handle} your run as a duel`);
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        const { DUEL_LIST } = await import("../engine/word-numbers.js");
        await (await inbox()).startDuel(handle, { list: DUEL_LIST, words: run.numbers, log: run.log });
        b.querySelector(".glist__label") ? (b.querySelector(".glist__label").textContent = "Sent") : (b.textContent = "Sent");
        S.send.sent.add(handle);
        const t = `${handle} has your run. Their result reaches your inbox.`;
        if (note()) note().textContent = t;
        say(`${handle} has your run.`);
      } catch (e) {
        b.disabled = false;
        const t = e && e.message ? e.message : "Your run could not be sent. Try again.";
        if (note()) note().textContent = t;
        say(t);
      }
    });
    return b;
  }

  /* A racer's sheet (release 564): Race now, Send my run, Add friend, their
     page, and Show their phrases, each only where it was offered before. */
  async function openRacer(r, s, { canRace, canFriend, named }, opener) {
    const note = () => document.getElementById(`${P}-again-note`);
    const say2 = (t) => { if (note()) note().textContent = t || ""; if (t) say(t); };
    const actions = [];
    let states = null;
    if (canFriend) {
      try { states = await (await import("../social/add-friend.js")).friendStates([s.handle]); } catch { states = null; }
    }
    if (canRace) {
      const b = btn(`${P}-race-${r.n}`, "Race now", "btn live-race-one");
      b.setAttribute("aria-label", `Race ${s.handle} now`);
      b.addEventListener("click", async () => {
        const { raceWith } = await import("../social/online-now.js");
        raceWith(s.handle, say2, b);
      });
      actions.push(b);
    }
    if (canFriend && states && states.get(s.handle) === "friends") {
      const run = await sendReady();
      if (run) actions.push(sendButton(s.handle, r.n, run));
    }
    if (canFriend) {
      try {
        const m = await import("../social/add-friend.js");
        const f = m.friendButton(s.handle, states || new Map([[s.handle, "none"]]), say2);
        if (f) { f.id = `${P}-add-friend-${r.n}`; actions.push(f); }
      } catch { /* the sheet keeps its other rows */ }
    }
    /* Report (P3 of the rating plan): their run, by this room's code, for
       a signed-in viewer; never their own row, a guest or a recording. */
    if (canFriend) {
      const rep = btn(`${P}-report-${r.n}`, "Report", "btn");
      rep.setAttribute("aria-label", `Report ${s.handle}'s run`);
      rep.addEventListener("click", async () => {
        const { openReportRun } = await import("../social/report-run.js");
        document.getElementById(`${P}-racer`)?.close();
        openReportRun({ kind: "race", id: S.code, handle: s.handle, say: say2, opener });
      });
      actions.push(rep);
    }
    const { openRacerSheet } = await import("../social/racer-sheet.js");
    openRacerSheet({
      id: `${P}-racer`, handle: s.handle, rankNo: s.rank || undefined, pic: s.pic, actions, opener,
      href: named ? `/u/${encodeURIComponent(s.handle)}` : "",
      mute: S.client ? { id: `${P}-mute-${r.n}`, on: S.muted.has(r.n), onChange: (on) => { if (on !== S.muted.has(r.n)) toggleMute(r.n); } } : null,
    });
  }

  /* Race this (release 546): a race of your own on a past race's text,
     its racers as recordings; the new room's lobby opens at once. */
  async function racePastNow(code, round, b, note) {
    if (!S.api) S.api = await import("../net/live-api.js");
    try {
      const r = await S.api.racePast(code, round);
      await leaveThen(`/practice/?live=${encodeURIComponent(r.code)}`);
    } catch (e) {
      b.disabled = false;
      if (note) note.textContent = e && e.code === "no_racers" ? "Nobody in this race can be raced again." : S.api.liveErrorText(e);
    }
  }
  /* Race again with these people (release 547): a new room, the others
     asked at once; this person goes to its lobby as its maker. */
  async function raceAgainWith(code, round, b, note) {
    if (!S.api) S.api = await import("../net/live-api.js");
    try {
      const r = await S.api.raceAgainWith(code, round);
      await leaveThen(`/practice/?live=${encodeURIComponent(r.code)}`);
    } catch (e) {
      b.disabled = false;
      if (note) note.textContent = e && e.code === "nobody" ? "Nobody from that race can be asked." : S.api.liveErrorText(e);
    }
  }
  async function raceNowAgain(b) {
    try {
      if (solo) { const m = await import("../live/solo-race.js"); await m.askSolo(S.own && S.own.wpm ? S.own.wpm : undefined); await leaveThen(m.SOLO_HREF); return; }
      const r = await S.api.raceNow(S.own && S.own.wpm ? S.own.wpm : undefined);
      await leaveThen(`/practice/?live=${encodeURIComponent(r.code)}`);
    } catch (e) {
      if (solo && e && e.code === "challenge") { await leaveThen("/race/?check=1"); return; }
      b.disabled = false;
      const note = document.getElementById(`${P}-again-note`);
      if (note) note.textContent = S.api.liveErrorText(e);
    }
  }

  /* The finish's actions (release 564; the duels and race board): one
     primary button, Race again, then three quiet buttons of one width,
     Replay, Share and Say, so two filled buttons never stand side by
     side. Add friend is a row of that racer's sheet. Share is the run's
     own Share on the card, which Your run folds away. */
  function renderActions() {
    if (!box) return;
    let row = box.querySelector(`#${P}-actions`);
    const t = them();
    if (!S.result) { if (row) row.remove(); return; }
    if (row) return;
    row = el("div", "ranked-result__actions live-actions");
    row.id = `${P}-actions`;
    const past = S.rn && S.rn.past && S.rn.past.of ? S.rn.past : null;
    const again = startKey(btn(`${P}-again`, past ? "Race this again" : S.rn && !solo ? "Race now" : "Race again", "btn btn--primary live-actions__main"));
    again.addEventListener("click", () => {
      again.disabled = true;
      /* Race this (release 546): the same past race once more. */
      if (past) { racePastNow(past.of, past.round, again, document.getElementById(`${P}-again-note`)); return; }
      /* Race now (release 540): a fresh match, near this speed. */
      if (S.rn) { raceNowAgain(again); return; }
      raceAgain();
    });
    /* Share is the run's own Share on the card, which is folded away. */
    const canShare = !!document.getElementById("tt-share");
    const pressShare = () => { const b = document.getElementById("tt-share"); if (b) b.click(); };
    const share = btn(`${P}-share`, "", "btn live-actions__share");
    share.innerHTML = `${icon("share-2")}<span>Share</span>`;
    share.addEventListener("click", pressShare);
    share.hidden = !canShare;
    row.append(again, replayButton(), share, moreButton(() => {
      const out = [];
      if (canShare) { const p = btn(`${P}-more-share`, "Share"); p.dataset.phone = ""; p.addEventListener("click", pressShare); out.push(p); }
      out.push(videoRow());
      return { rows: out, say: S.client && S.me >= 0 && !solo ? sayCtl.el : null, racers: racerRows() };
    }));
    (box.querySelector(".live-between") || box.querySelector(`#${P}-list`)).after(row);
    const parts = box.querySelector(`#${P}-parts`);
    row.after(wonHost, replayHost);
    if (parts) replayHost.after(parts);
    const note = el("p", "ranked-result__friend-note");
    note.id = `${P}-again-note`;
    note.setAttribute("role", "status");
    if (S.againFrom >= 0 && seatOf(S.againFrom) && !(S.rn && group())) note.textContent = `${seatOf(S.againFrom).handle} wants to race again.`;
    row.after(note);
    /* One line on what an account adds, and the race goes no further. */
    if (solo) {
      const p = el("p", "race-solo-note", "This race is not kept. Sign in and your races are kept, rated, and counted. ");
      p.id = `${P}-solo-note`;
      p.append(link(`${P}-solo-in`, "/you/account/", "Sign in", ""));
      note.after(p);
    }
    again.focus({ preventScroll: false });
  }

  /* Your run (release 564; RR5a): at a race's finish the run's own card
     (its speed, Next test, Share and its details) is folded away, so the
     finish shows one speed for the run, the service's, and one Share. Your
     run has its figures, and More about this run opens the card. */
  function foldCard(resultsEl) {
    resultsEl.classList.add("is-live-folded", "is-head-to-head");
    box.append(partsNode());
  }
  function cardButton(resultsEl) {
    const b = btn(`${P}-run-card`, "More about this run", "btn btn--quiet race-run-card");
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", resultsEl.id || "tt-results");
    b.addEventListener("click", () => {
      const open = resultsEl.classList.toggle("is-live-folded") === false;
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { const h = resultsEl.querySelector(".results__head"); if (h) h.scrollIntoView({ block: "start" }); }
    });
    return b;
  }
  /* The card's large speed takes the service's figure once it answers,
     so the run has one speed on the page (release 564: it showed 53.44 on
     the card and 53.45 in the list). */
  async function cardSpeedFrom(resultsEl, wpm) {
    try {
      const data = resultsEl._card;
      if (!data || !data.measures || !data.measures.speed || !Number.isFinite(Number(wpm))) return;
      const [{ speedNumber }, layout, { getActive }] = await Promise.all([import("../util/speed-unit.js"), import("../util/results-layout.js"), import("../profiles.js")]);
      data.measures.speed = { ...data.measures.speed, value: speedNumber(Number(wpm), speedUnit()) };
      const p = getActive();
      layout.arrangeCard(resultsEl, layout.cardLayout((p && p.preferences) || {}), data);
    } catch { /* the card keeps the browser's figure */ }
  }

  /* What a screen reader hears at the end of the run (practice-boot.js),
     held until the service answers: its figure, or this browser's own when
     the run was not sent or not counted. Said once. */
  let sayEnd = null;
  const endSaid = (own) => { const f = sayEnd; sayEnd = null; if (f) f(own); };

  /* Whether a finished run counts, for what it earns (engine/paid.js), by
     this browser's own replay: at once, before the run is saved, and
     nothing waits for the service. One that only the service refuses says
     so on its card and has earned as any run does. */
  const replayed = (r) => verifyRun({ target: S.text, log: Array.isArray(r && r.keylog) ? r.keylog : [], board: S.board, fix: true });
  function judge(r, _o, done) {
    done(!!S.text && replayed(r).flags.some(uncounted));
  }

  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl || !S.text) return;
    S.phase = "finished";
    keys(false);
    cancelAnimationFrame(S.frame);
    dropCarets();
    document.body.classList.remove("is-live");
    bar.hidden = true;
    places.hidden = true;
    const head = resultsEl.querySelector(".results__head");
    box = el("section", "ranked-result live-result");
    box.id = `${P}-result`;
    box.setAttribute("aria-label", !liveRace() ? "Race" : group() ? "Live race" : "Live duel");
    const eyebrow = el("p", "ranked-result__eyebrow");
    /* "Live duel, 10 words": who raced is the list under it (release 564). */
    eyebrow.innerHTML = `${liveRace() ? icon("radio") : icon("flag")}<span>${!liveRace() ? "Race" : group() ? "Live race" : "Live duel"}${S.words ? `, ${S.words} words` : ""}</span>`;
    if (S.watching > 0) eyebrow.append(watchingSpan(S.watching));
    verdict = el("p", "ranked-result__verdict live-result__verdict");
    verdict.id = `${P}-verdict`;
    verdict.setAttribute("role", "status");
    box.append(eyebrow, verdict);
    if (betweenOn()) { box.append(betweenNode(`${P}-between-finish`)); loadBetween(true); }
    if (head) head.parentNode.insertBefore(box, head); else resultsEl.prepend(box);
    const keylog = Array.isArray(r && r.keylog) ? r.keylog : [];
    const v = replayed(r);
    const bad = stopped || v.flags.some((f) => REFUSED.has(f) || f.startsWith("bot_"));
    if (bad) {
      endSaid(null);
      verdict.textContent = r && r.uncounted
        ? "Not sent: the timing between keys did not look like a person typing. It earned nothing. The race goes on without you."
        : "Not sent: only a run typed to the end counts. The race goes on without you.";
      if (S.client) { S.client.leave(); S.client = null; S.roomState = "connecting"; S.me = -1; }
      box.append(link("", "/practice/", "Take a test", "btn btn--primary"));
      return;
    }
    const ms = Math.max(0, Math.round(Number(r.ms) || 0));
    S.own = { wpm: Number(r.wpm) || v.wpm || 0, acc: Number(r.accuracy) || v.acc || 0, ms };
    S.ownAt = performance.now() - ms;
    /* Send my run (release 550): the keystrokes of this run, kept for the tab. */
    S.ownKeys = keylog;
    if (!S.doneSent && S.client) { S.client.done(ms); S.doneSent = true; }
    verdict.textContent = "Sending your run…";
    foldCard(resultsEl);
    renderFinish();
    const runParts = () => showRun({ wpm: S.own.wpm, acc: S.own.acc, ms: S.own.ms, startMs: S.own.startMs, entries: keylog, more: cardButton(resultsEl) }).catch(() => {});
    (async () => {
      try {
        const out = await S.api.sendLiveRun(S.code, toBase64Url(encodeLog(keylog, { quantum: 1 })), S.guest && S.guest.token);
        S.own = { wpm: out.wpm, acc: out.acc, ms: out.ms };
        endSaid(S.own);
        runParts();
        cardSpeedFrom(resultsEl, out.wpm);
        const exact = resultsEl.querySelector("#results-exact-time");
        if (exact && out.ms > 0) exact.textContent = exactTime(out.ms);
        if (!S.result) verdict.textContent = "Sent. Waiting for the result.";
        renderFinish();
      } catch (e) {
        S.own = { ...S.own, refused: true };
        endSaid(null);
        runParts();
        verdict.textContent = e && (e.code === "refused" || e.status === 422 || e.status === 400)
          ? "Your run was not counted."
          : S.api.liveErrorText(e);
        renderFinish();
      }
    })();
  }

  return {
    board: null,
    get label() { return !liveRace() ? "Race" : group() ? "Live race" : "Live duel"; },
    /* One person raced: the run is a race's, and not a live race's (pages/practice-boot.js). */
    get alone() { return alone(); },
    get caption() {
      if (group()) {
        const n = others().length;
        if (!liveRace()) return `Race: ${S.words} words, with ${n === 1 ? "1 other" : `${n} others`}.`;
        return `Live race: ${S.words} words, with ${n === 1 ? "1 other" : `${n} others`}.`;
      }
      return them() ? `Live duel: ${S.words} words, with ${them().handle}.` : `Live duel: ${S.words} words.`;
    },
    /* With the board's rule for accented letters, as the server's replay
       reads it (ranked.js boardPlainLetters). */
    ghost, applyState, engineConfig: () => ({ ...RACE_ENGINE, plainLetters: boardPlainLetters(S.board) }), nextText, started, judge, decorateResults,
    holdFinish: (f) => { sayEnd = f; },
  };
}

export default { createLiveRun };
