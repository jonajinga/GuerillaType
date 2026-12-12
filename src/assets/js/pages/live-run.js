/* A live duel on the practice page: /practice/?live=<code> (release 503,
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
     duel's maker, Type it now, and Say (release 504, L3): a pop-up button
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

   A signed-out visitor (release 504, L3) joins from the link as a guest:
   the account service makes a codename for the visit and signs a token
   (POST /live/guest), kept in this tab's session storage for its two
   hours so a reload does not spend another of the day's joins; the token
   rides on the socket's address and on the run. A guest races, may say
   phrases and may race again; nothing of theirs counts in a duel record,
   and there is no Add friend for or from a guest. */

import { rankedText, boardSpec } from "../engine/ranked.js";
import { RANKED_ENGINE } from "../lb/boards.js";
import { verifyRun } from "../engine/verify.js";
import { encodeLog, toBase64Url } from "../share/codec.js";
import { createLiveClient } from "../live/client.js";
import { placeList, ordinal } from "../social/place-list.js";
import { setCodename } from "../social/rank-tag.js";
import { discNode } from "../social/person.js";
import { duelUrl } from "../social/open-duels.js";
import { normalizeInvite } from "../social/invites.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { PHRASES } from "../social/phrases.js";
import { sayButton, SAID_MS } from "../live/say.js";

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
const link = (id, href, text, cls = "btn") => { const a = el("a", cls, text); if (id) a.id = id; a.href = href; return a; };

export function createLiveRun({ id, stage, hintEl } = {}) {
  const code = normalizeInvite(id) || "";
  const P = "tt-lr";
  /* Everything the run knows. */
  const S = {
    code, client: null, text: "", board: "", words: 25, mine: false, mineKnown: false,
    seats: new Map(), me: -1, roomState: "connecting", startSeq: 0, consumed: 0, start: null, waiters: [],
    view: "connecting", closedWhy: "", asked: false, note: sessionGet(NOTE_KEY) || "",
    samples: [], theirFin: null, result: null, own: null, doneSent: false, againFrom: -1,
    engine: null, phase: "idle", lastSend: 0, lastI: -1, lastE: -1, frame: 0, ticker: 0,
    lastPlace: 0, lastPlaceAt: 0, lastRender: 0, lastSig: "", readyFocus: false, everOpen: false, lastThem: "", api: null,
    guest: null, said: new Map(), saidTimer: 0, muted: storedMutes(code),
  };
  let stateRef = null;
  let account = null;
  let inboxApi = null;
  const themN = () => { for (const n of S.seats.keys()) if (n !== S.me) return n; return -1; };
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
  barHead.append(barMark, leaveBtn);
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
    if (!text || !text.parentNode) { if (!bar.isConnected) stage.prepend(bar); if (!places.isConnected) bar.after(places); return; }
    text.parentNode.insertBefore(bar, text);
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
  const recordedHref = () => (S.mine ? `/practice/?open=${encodeURIComponent(S.code)}` : `/d/${encodeURIComponent(S.code)}`);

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
    setCodename(name, s.handle, s.rank || undefined);
    who.append(discNode(s.handle, "live-seat__disc", s.pic, s.rank || undefined, { patch: false }), name);
    if (n === S.me) who.append(el("span", "place-list__you", "You"));
    const state = el("span", "live-seat__state");
    if (!s.here) {
      state.dataset.here = "0";
      state.innerHTML = `${icon("wifi-off")}<span class="visually-hidden">Reconnecting</span>`;
    } else if (s.ready) {
      state.dataset.ready = "";
      state.innerHTML = `${icon("check")}<span class="visually-hidden">Ready</span>`;
    }
    li.append(who, state);
    if (n !== S.me && S.me >= 0) li.append(muteButton(n, s));
    return li;
  };

  function seatList(cap = 2) {
    const ul = el("ul", "live-seats");
    ul.id = `${P}-seats`;
    ul.setAttribute("aria-label", "Seats");
    const ns = [...S.seats.keys()].sort((a, b) => a - b);
    for (const n of ns) ul.append(seatRow(n, S.seats.get(n)));
    for (let i = ns.length; i < cap; i++) ul.append(seatRow(-1 - i, null));
    return ul;
  }

  /* The lobby, and the same view while waiting to race again. */
  function lobby() {
    const keep = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.id : "";
    const again = S.roomState === "finished";
    panel.replaceChildren();
    const mark = el("p", "live-mark");
    mark.innerHTML = `${icon("radio")}<span>Live</span>`;
    const h = el("h2", "ranked-panel__title", again ? "Race again" : `${S.words} words`);
    h.id = `${P}-title`;
    panel.append(mark, h, seatList());
    const full = S.seats.size >= 2;
    if (!full && !again) {
      const url = duelUrl(S.code, location.origin);
      const box = el("div", "duel-share live-link");
      box.id = `${P}-share`;
      const l = el("p", "duel-share__link", url);
      l.id = `${P}-link`;
      const row = el("p", "duel-share__actions");
      const share = btn(`${P}-share-btn`, "Share", "btn btn--primary");
      const copy = btn(`${P}-copy`, "Copy link");
      const note = el("p", "duel-share__status");
      note.id = `${P}-share-status`;
      note.setAttribute("role", "status");
      const doCopy = async () => {
        try { await navigator.clipboard.writeText(url); note.textContent = "Link copied."; } catch { note.textContent = "The link could not be copied."; }
      };
      copy.addEventListener("click", doCopy);
      share.addEventListener("click", async () => {
        if (navigator.share) { try { await navigator.share({ title: "GuerillaType", text: "Race me now on GuerillaType.", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
        doCopy();
      });
      row.append(share, copy);
      box.append(l, row, note);
      panel.append(box);
    }
    const main = el("p", "ranked-panel__actions");
    if (again) {
      const t = them();
      const b = btn(`${P}-again`, "Race again", "btn btn--primary");
      b.disabled = S.asked || !t;
      main.append(b);
      b.addEventListener("click", () => raceAgain());
      const line = el("p", "ranked-panel__status", !t ? `${S.lastThem || "Your friend"} has left.` : S.asked ? `Waiting for ${t.handle} to race again.` : S.againFrom >= 0 ? `${t.handle} wants to race again.` : "");
      line.id = `${P}-again-line`;
      line.setAttribute("role", "status");
      panel.append(main, line);
    } else {
      const m = meSeat();
      const ready = btn(`${P}-ready`, m && m.ready ? "Not ready" : "Ready", "btn btn--primary");
      ready.setAttribute("aria-pressed", m && m.ready ? "true" : "false");
      ready.disabled = S.me < 0;
      ready.addEventListener("click", () => { const mm = meSeat(); if (mm && S.client) { S.client.ready(!mm.ready); /* the room does not echo it back to the sender */ S.seats.set(S.me, { ...mm, ready: !mm.ready }); lobby(); } });
      main.append(ready);
      panel.append(main);
    }
    const more = el("div", "ranked-panel__actions live-panel__more");
    const leave = btn(`${P}-leave`, "Leave");
    leave.addEventListener("click", () => leaveNow());
    more.append(sayCtl.el, leave);
    if (S.mine && !again) {
      const now = btn(`${P}-type-now`, "Type it now");
      now.addEventListener("click", () => typeItNow());
      more.append(now);
    }
    panel.append(more);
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
      const first = panel.querySelector(`#${P}-again:not(:disabled), #${P}-ready:not(:disabled)`);
      if (first) { first.focus({ preventScroll: true }); S.readyFocus = true; }
    }
  }

  /* The room could not open, or has closed: the recorded duel is the same
     duel, and nothing has gone wrong. */
  function closedView(why) {
    S.view = "closed";
    S.closedWhy = why;
    settle(null);
    const copy = {
      fallback: ["The live race could not open", "Nothing has gone wrong. This duel is recorded: type it, and whoever you sent it to can type it when they like."],
      lobby: ["This race closed", "Nobody joined in 15 minutes, so the race closed. The duel is still there, recorded."],
      over: ["This race is over", "It has ended. The duel is still there, recorded."],
      full: ["This race is full", "Two people are racing. You can still take the duel as a recording."],
      started: ["This race has started", "It is under way without you. You can still take the duel as a recording."],
      taken: ["You joined this race from another tab", "That tab has the seat. You can take the duel as a recording here."],
      left: ["You left the race", "The duel is still there, recorded."],
      lost: ["The connection was lost", "Nothing has gone wrong with your test. This duel is recorded: type it, and your friend can type it when they like."],
    }[why] || ["This race is not open", "The duel is still there, recorded."];
    const acts = [link(`${P}-recorded`, recordedHref(), S.mine ? "Type it now" : "Open the duel", "btn btn--primary")];
    show(copy[0], copy[1], acts);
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
    /* The page's own restart asks for the next text, which waits here. */
    if (typeof window.ttRestart === "function") window.ttRestart(); else paintLobby();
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
  function tickCountdown() {
    clearTimeout(S.ticker);
    if (S.phase !== "countdown" || !S.start) return;
    const rem = goAt() - Date.now();
    if (rem <= 0) { go(); return; }
    const n = rem <= 3000 ? Math.ceil(rem / 1000) : 0;
    const text = n ? String(n) : "";
    if (overlay.textContent !== text) overlay.textContent = text;
    stage.dataset.liveCount = String(Math.ceil(rem / 1000));
    S.ticker = setTimeout(tickCountdown, Math.max(30, Math.min(200, rem % 1000 || 200)));
  }
  function go() {
    S.phase = "racing";
    stage.classList.remove("is-live-hold");
    overlay.remove();
    stage.dataset.liveGo = String(Date.now());
    delete stage.dataset.liveCount;
    say("Go.");
    const inp = document.getElementById("tt-input");
    if (inp) { inp.value = ""; inp.focus({ preventScroll: true }); }
  }

  /* ---- the other cursor, on this run's own clock (B5) ---- */
  function theirChars(t) {
    const a = S.samples;
    const total = S.text.length;
    if (!a.length) return 0;
    let k = a.length - 1;
    while (k >= 0 && a[k].ms > t) k--;
    if (k < 0) return a[0].ms > 0 ? a[0].i * Math.max(0, t) / a[0].ms : 0;
    const lo = a[k], hi = a[k + 1];
    if (hi) return lo.i + (hi.i - lo.i) * ((t - lo.ms) / Math.max(1, hi.ms - lo.ms));
    if (S.theirFin !== null) return total;
    const prev = k > 0 ? a[k - 1] : null;
    const rate = prev && lo.ms > prev.ms ? (lo.i - prev.i) / (lo.ms - prev.ms) : lo.ms > 0 ? lo.i / lo.ms : 0;
    return Math.min(total, lo.i + Math.max(0, rate) * Math.min(Math.max(0, t - lo.ms), COAST_MS));
  }
  const theirWpm = () => {
    const a = S.samples;
    if (!a.length) return 0;
    const l = a[a.length - 1];
    return l.ms > 0 ? (l.i / 5) / (l.ms / 60000) : 0;
  };
  const myWpm = () => {
    const e = S.engine;
    if (!e || !e.startTs) return 0;
    const ms = Math.max(1, (e.finished ? (S.own && S.own.ms) || 0 : e.now() - e.startTs));
    return ms > 0 ? (e.cursor / 5) / (ms / 60000) : 0;
  };

  /* ---- the place list in the race ---- */
  function racingRows() {
    const m = meSeat(), t = them();
    const mine = S.engine ? S.engine.cursor : 0;
    const theirs = S.samples.length ? S.samples[S.samples.length - 1].i : 0;
    const rows = [
      { handle: m ? m.handle : "You", pic: m ? m.pic : null, rankNo: m && m.rank ? m.rank : undefined, you: true, wpm: myWpm(), i: mine },
    ];
    if (t) rows.push({ handle: t.handle, pic: t.pic, rankNo: t.rank || undefined, wpm: theirWpm(), i: theirs, gone: !t.here });
    rows.sort((a, b) => b.i - a.i);
    let place = 0, prev = null;
    rows.forEach((r, k) => { if (prev === null || r.i !== prev) place = k + 1; prev = r.i; r.place = place; });
    return rows;
  }
  function drawRaceList(force) {
    const now = performance.now();
    if (!force && now - S.lastRender < SEND_GAP_MS) return;
    const rows = racingRows();
    const sig = rows.map((r) => `${r.handle}:${r.place}:${Math.round(r.wpm)}:${r.gone ? 1 : 0}`).join("|");
    S.lastRender = now;
    if (sig === S.lastSig) return;
    S.lastSig = sig;
    const ol = placeList(rows.map((r) => ({ ...r, acc: 0 })));
    ol.classList.add("place-list--race");
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      const acc = li.querySelector(".place-list__acc");
      if (acc) acc.remove();
      const r = rows[k];
      li.setAttribute("aria-label", `${ordinal(r.place)}, ${r.handle}, ${speed(r.wpm)}`);
      if (r.gone) {
        const w = el("span", "live-seat__state");
        w.dataset.here = "0";
        w.innerHTML = `${icon("wifi-off")}<span class="visually-hidden">Reconnecting</span>`;
        li.querySelector(".place-list__who").append(w);
      }
    });
    places.replaceChildren(ol);
    const mine = rows.find((r) => r.you);
    if (mine && S.lastPlace !== mine.place) {
      const first = S.lastPlace === 0;
      const t = performance.now();
      /* Said only when the person's own place changes, at most once every
         10 seconds (B10). */
      if (!first && t - S.lastPlaceAt >= PLACE_GAP_MS) { say(`You are ${ordinal(mine.place)} of ${rows.length}.`); S.lastPlaceAt = t; S.lastPlace = mine.place; }
      else if (first) S.lastPlace = mine.place;
    }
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
    S.frame = requestAnimationFrame(frame);
  }

  /* ---- what the room says ---- */
  function newRound() {
    S.samples = [];
    S.theirFin = null;
    S.result = null;
    S.own = null;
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

  function onRoom(m) {
    S.board = m.board;
    S.words = wordsOfBoard(m.board);
    if (stateRef) stateRef.words = S.words;
    S.me = m.you ? m.you.n : -1;
    S.seats = new Map(m.seats.map((s) => [s.n, s]));
    S.roomState = m.state;
    const t = them();
    if (t) S.lastThem = t.handle;
    if (S.me >= 0) reconcileMutes();
    if (S.me < 0) {
      /* A watcher: not part of this release. */
      if (S.view !== "closed") closedView(m.state === "lobby" ? "full" : "started");
      /* Watching comes with a later release: this page takes no part, and
         is sent no positions. */
      if (S.client) S.client.close();
      return;
    }
    if (m.state === "lobby" && S.view !== "race") { S.view = "lobby"; if (S.phase === "idle") paintLobby(); }
    else if (m.state === "finished" && S.view !== "race") { S.view = "lobby"; paintLobby(); }
    else if ((m.state === "countdown" || m.state === "racing") && !S.start && S.view !== "race") {
      /* A page that came back mid-race has not got the text. */
      closedView("started");
    }
  }

  function paintLobby() {
    if (S.phase === "countdown" || S.phase === "racing" || S.view === "closed") return;
    if (panel.hidden && S.phase !== "idle") return;
    lobby();
  }

  function onSeat(m) {
    const was = S.seats.get(m.n);
    if (m.left) { if (was && m.n !== S.me) S.lastThem = was.handle; S.seats.delete(m.n); }
    else if (m.join) {
      S.seats.set(m.n, m.join);
      if (m.n !== S.me) say(`${m.join.handle} joined.`);
      reconcileMutes();
    }
    else if (was) {
      const next = { ...was };
      for (const k of ["ready", "here", "away"]) if (k in m) next[k] = m[k];
      S.seats.set(m.n, next);
    }
    if (S.phase === "racing" || S.phase === "countdown") { drawRaceList(true); return; }
    paintLobby();
  }

  function onStart(m) {
    newRound();
    S.roomState = "countdown";
    S.start = { board: m.board, seed: m.seed, at: m.at };
    S.startSeq += 1;
    S.start.n = S.startSeq;
    S.readyFocus = true;
    if (S.client) S.client.syncNow();
    const w = S.waiters;
    S.waiters = [];
    for (const f of w) f(S.start);
  }

  function onPos(m) {
    if (m.n === S.me) return;
    S.samples.push({ i: m.i, ms: m.ms });
  }
  function onFin(m) {
    if (m.n === S.me) return;
    S.theirFin = m.ms;
    S.samples.push({ i: S.text.length, ms: m.ms });
    if (S.phase === "finished") renderFinish();
  }
  function onResult(m) {
    S.roomState = "finished";
    S.result = m.list;
    if (S.phase === "countdown" || S.phase === "racing") {
      /* The room's clock ran out under this person. */
      S.phase = "finished";
    }
    renderFinish();
  }
  function onAgain(m) {
    if (m.n === S.me) return;
    S.againFrom = m.n;
    const t = seatOf(m.n);
    const line = document.getElementById(`${P}-again-line`) || document.getElementById(`${P}-again-note`);
    if (t) {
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
    const s = seatOf(m.n);
    if (!s) return;
    markSaid(m.n, m.k);
    say(`${s.handle}: ${PHRASES[m.k]}`);
  }
  function onErr(m) {
    if (m.code === "not_counted") { S.own = { ...(S.own || {}), refused: true }; renderFinish(); return; }
    if (m.code === "taken_over") { closedView("taken"); return; }
    if (m.code === "lobby_timeout") { closedView("lobby"); return; }
    if (m.code === "not_open" || m.code === "blocked") { closedView("fallback"); return; }
    if (m.code === "closed") { if (S.phase !== "finished") closedView("over"); return; }
    if (m.code === "full") { closedView("full"); }
  }
  function onClosed() {
    if (S.view === "closed") return;
    if (S.phase === "countdown" || S.phase === "racing" || S.phase === "finished") return;
    closedView(S.everOpen ? "lost" : "fallback");
  }

  function connect() {
    const { liveSocketUrl } = S.api;
    const c = createLiveClient({ code: S.code, url: liveSocketUrl(S.code, S.guest && S.guest.token), storage: (() => { try { return sessionStorage; } catch { return null; } })() });
    c.on("room", (m) => { S.everOpen = true; onRoom(m); })
      .on("seat", onSeat).on("start", onStart).on("p", onPos).on("fin", onFin).on("result", onResult)
      .on("again", onAgain).on("say", onSayMsg).on("err", onErr).on("closed", onClosed)
      .on("status", (s) => {
        if (s === "reconnecting" && (S.phase === "racing" || S.phase === "countdown")) drawRaceList(true);
      });
    document.addEventListener("visibilitychange", () => { if (S.me >= 0) c.away(document.hidden); });
    c.connect();
    return c;
  }

  /* ---- the hooks practice-boot.js drives ---- */
  async function nextText() {
    S.text = "";
    S.phase = "idle";
    S.engine = null;
    cancelAnimationFrame(S.frame);
    clearTimeout(S.ticker);
    keys(false);
    stage.classList.remove("is-live-hold");
    overlay.remove();
    show("", "Starting…");
    const who = await signedIn();
    if (who === null) { show("Live races are not available here", "Live races are not part of this version of the site.", [link("", "/practice/", "Take a test", "btn btn--primary")]); return null; }
    if (!S.code) { show("This race is not open", "Its link is not one the site made.", [link("", "/practice/", "Take a test", "btn btn--primary")]); return null; }
    if (!S.api) S.api = await import("../net/live-api.js");
    if (!S.client) {
      /* Whose duel it is, for Type it now; and a 404 from the service
         means live races are off, which is the recorded duel. A guest has
         no duel of their own. */
      if (who) inbox().then((m) => m.getOpenDuel(S.code)).then((d) => { S.mine = !!(d && d.mine); S.mineKnown = true; if (S.view === "closed") closedView(S.closedWhy || "fallback"); else paintLobby(); }, () => { S.mineKnown = true; });
      else S.mineKnown = true;
      /* A 404 means no such room or live races off: the recorded duel, with no socket tried. */
      let gone = false, facts = null;
      try { facts = await S.api.getLiveFacts(S.code); } catch (e) { gone = !!(e && e.status === 404); }
      if (gone) { closedView("fallback"); return null; }
      if (!who) {
        /* Signed out (L3): a guest may join only a lobby that is open, and
           is given a codename for this visit. */
        if (facts && facts.open === false) { closedView(facts.state === "countdown" || facts.state === "racing" ? "started" : facts.state === "finished" ? "over" : "fallback"); return null; }
        const kept = storedGuest(S.code);
        if (!kept && facts && facts.open && facts.cap > 0 && facts.seats >= facts.cap) { closedView("full"); return null; }
        try { S.guest = kept || await joinGuest(); } catch (e) {
          if (e && e.status === 404) closedView("fallback");
          else if (e && e.code === "daily_limit") guestLimitView(e);
          else { S.view = "closed"; settle(null); show("The live race could not open", S.api.liveErrorText(e), [link(`${P}-recorded`, recordedHref(), "Open the duel", "btn btn--primary")]); }
          return null;
        }
      }
      S.view = "connecting";
      S.client = connect();
      show(`${S.words} words`, "Opening the race…");
    }
    if (S.roomState === "finished" || S.consumed > 0) { S.view = "lobby"; paintLobby(); }
    else if (S.view === "lobby") paintLobby();
    const start = await waitForStart();
    if (!start) return null;
    S.consumed = start.n;
    S.phase = "countdown";
    S.view = "race";
    S.text = rankedText(start.board, start.seed);
    S.board = start.board;
    S.words = wordsOfBoard(start.board);
    if (stateRef) stateRef.words = S.words;
    sessionPut(NOTE_KEY, null);
    S.note = "";
    panel.hidden = true;
    panel.replaceChildren();
    stage.hidden = false;
    return S.text;
  }
  /* A codename for this visit, kept in the tab for the token's two hours. */
  async function joinGuest() {
    const g = await S.api.joinLiveAsGuest(S.code);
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
    barTitle.textContent = `${S.words} words`;
    bar.hidden = false;
    places.hidden = false;
    confirmBox.hidden = true;
    placeBar();
    sayCtl.close();
    stage.classList.add("is-live-hold");
    if (!overlay.isConnected) stage.append(overlay);
    stage.dataset.liveStart = String(Math.round(goAt()));
    delete stage.dataset.liveGo;
    keys(true);
    S.phase = "countdown";
    say(`Both ready. The race starts in ${Math.max(1, Math.round((goAt() - Date.now()) / 1000))} seconds.`);
    drawRaceList(true);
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

  /* The other cursor: this run's own clock (practice-boot.js draws it with
     the pace cursor), with their picture riding on it. */
  function ghost() {
    if (S.phase !== "countdown" && S.phase !== "racing") return null;
    const t = them();
    return {
      wpm: 40,
      from: t ? t.handle : "",
      charsAt: (ms) => theirChars(ms),
      decorate: (node) => {
        if (!t || !node) return;
        const d = discNode(t.handle, "tt-pace-caret__who", t.pic, t.rank || undefined, { patch: false });
        node.append(d);
      },
    };
  }

  /* ---- the finish ---- */
  let box = null;
  let verdict = null;

  function rowsFromResult() {
    const list = S.result || [];
    const counted = list.filter((r) => r.state === "counted");
    const tie = counted.length === 2 && Math.abs(counted[0].wpm - counted[1].wpm) < 0.5;
    return list.map((r) => {
      const s = seatOf(r.n);
      const row = {
        n: r.n, place: r.state === "counted" ? (tie ? 1 : r.place) : list.length, handle: s ? s.handle : "A racer", pic: s ? s.pic : null,
        rankNo: s && s.rank ? s.rank : undefined, you: r.n === S.me, wpm: r.wpm, acc: r.acc,
        won: r.state === "counted" && counted.length === 2 && !tie && r.place === 1,
      };
      if (r.state === "not counted") { row.note = "Not counted"; row.figures = false; }
      else if (r.state === "did not finish") { row.note = "Did not finish"; row.figures = false; }
      return row;
    });
  }

  function ownRow(note) {
    const m = meSeat();
    const own = S.own || {};
    return { n: S.me, place: 1, handle: m ? m.handle : "You", pic: m ? m.pic : null, rankNo: m && m.rank ? m.rank : undefined, you: true, wpm: own.wpm || 0, acc: own.acc || 0, note };
  }

  function renderFinish() {
    if (!box) return;
    const holder = box.querySelector(`#${P}-list`) || (() => { const d = el("div", "live-list"); d.id = `${P}-list`; verdict.after(d); return d; })();
    let ol, rowsNow;
    const t = them();
    const keep = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : "";
    if (S.result) {
      const rows = rowsFromResult();
      rowsNow = rows;
      ol = placeList(rows);
      ol.querySelectorAll(".place-list__row").forEach((li, k) => {
        if (rows[k].figures === false) {
          const f = li.querySelector(".place-list__figures");
          if (f) f.remove();
          li.setAttribute("aria-label", `${ordinal(rows[k].place)}, ${rows[k].handle}, ${rows[k].note}`);
        }
      });
      const mine = (S.result || []).find((r) => r.n === S.me);
      if (mine) {
        verdict.textContent = mine.state === "counted"
          ? `You finished ${ordinal(mine.place)} of ${S.result.length}: ${speed(mine.wpm)}.`
          : mine.state === "not counted" ? "Your run was not counted. Type it again in the next race." : "You did not finish.";
        if (!verdict.dataset.said || verdict.dataset.said !== verdict.textContent) { verdict.dataset.said = verdict.textContent; say(verdict.textContent); }
      }
    } else {
      /* A moment of the browser's own figure, then the replay's. */
      const rows = [ownRow(S.own && S.own.refused ? "Not counted" : "")];
      rowsNow = rows;
      if (t) {
        const tw = theirWpm();
        rows.push({ n: themN(), place: 2, handle: t.handle, pic: t.pic, rankNo: t.rank || undefined, wpm: tw, acc: 0, note: S.theirFin !== null ? "Finished" : "Still typing" });
      }
      ol = placeList(rows);
      ol.querySelectorAll(".place-list__row").forEach((li, k) => {
        if (k === 1) { const a = li.querySelector(".place-list__acc"); if (a) a.remove(); if (!theirWpm()) { const f = li.querySelector(".place-list__figures"); if (f) f.remove(); } }
      });
    }
    ol.classList.add("place-list--finish");
    /* Each row is its seat's: a phrase from that person shows beside it,
       and every other seat's row has the mute button. */
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      const r = rowsNow[k];
      if (!r || !Number.isInteger(r.n)) return;
      li.dataset.n = String(r.n);
      const s = seatOf(r.n);
      if (s && r.n !== S.me && S.me >= 0) (li.querySelector(".place-list__who") || li).append(muteButton(r.n, s));
    });
    holder.replaceChildren(ol);
    renderActions();
    paintSaid();
    if (keep && keep !== document.activeElement.id) { const again = document.getElementById(keep); if (again) again.focus({ preventScroll: true }); }
  }

  function renderActions() {
    if (!box) return;
    let row = box.querySelector(`#${P}-actions`);
    const t = them();
    if (!S.result) { if (row) row.remove(); return; }
    if (row) return;
    row = el("div", "ranked-result__actions");
    row.id = `${P}-actions`;
    const again = btn(`${P}-again`, "Race again", "btn btn--primary");
    again.addEventListener("click", () => {
      again.disabled = true;
      raceAgain();
    });
    row.append(again, sayCtl.el);
    box.append(row);
    const note = el("p", "ranked-result__friend-note");
    note.id = `${P}-again-note`;
    note.setAttribute("role", "status");
    if (S.againFrom >= 0 && t) note.textContent = `${t.handle} wants to race again.`;
    box.append(note);
    again.focus({ preventScroll: false });
    /* Add friend, when the two are not friends (the site's own button). */
    if (t && !S.guest && /^[A-Za-z0-9-]{3,64}$/.test(t.handle) && !t.guest) {
      import("../social/add-friend.js").then(async (m) => {
        const states = await m.friendStates([t.handle]);
        const b = m.friendButton(t.handle, states || new Map([[t.handle, "none"]]), (msg) => { note.textContent = msg; });
        if (b && box.isConnected && !box.querySelector("[data-add-friend]")) { b.id = `${P}-add-friend`; row.append(b); }
      }).catch(() => {});
    }
  }

  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl || !S.text) return;
    S.phase = "finished";
    keys(false);
    cancelAnimationFrame(S.frame);
    document.body.classList.remove("is-live");
    bar.hidden = true;
    places.hidden = true;
    const head = resultsEl.querySelector(".results__head");
    box = el("section", "ranked-result live-result");
    box.id = `${P}-result`;
    box.setAttribute("aria-label", "Live duel");
    const eyebrow = el("p", "ranked-result__eyebrow");
    eyebrow.innerHTML = `${icon("radio")}<span>Live duel${them() ? " with " : ""}</span>`;
    if (them()) { const n = el("span", "live-result__name"); setCodename(n, them().handle, them().rank || undefined); eyebrow.append(n); }
    verdict = el("p", "ranked-result__verdict");
    verdict.id = `${P}-verdict`;
    verdict.setAttribute("role", "status");
    box.append(eyebrow, verdict);
    if (head) head.parentNode.insertBefore(box, head); else resultsEl.prepend(box);
    const keylog = Array.isArray(r && r.keylog) ? r.keylog : [];
    const v = verifyRun({ target: S.text, log: keylog, board: S.board });
    const bad = stopped || v.flags.some((f) => REFUSED.has(f) || f.startsWith("bot_"));
    if (bad) {
      verdict.textContent = "Not sent: only a run typed to the end counts. The race goes on without you.";
      if (S.client) { S.client.leave(); S.client = null; S.roomState = "connecting"; S.me = -1; }
      box.append(link("", "/practice/", "Take a test", "btn btn--primary"));
      return;
    }
    const ms = Math.max(0, Math.round(Number(r.ms) || 0));
    S.own = { wpm: Number(r.wpm) || v.wpm || 0, acc: Number(r.accuracy) || v.acc || 0, ms };
    if (!S.doneSent && S.client) { S.client.done(ms); S.doneSent = true; }
    verdict.textContent = "Sending your run…";
    renderFinish();
    (async () => {
      try {
        const out = await S.api.sendLiveRun(S.code, toBase64Url(encodeLog(keylog, { quantum: 1 })), S.guest && S.guest.token);
        S.own = { wpm: out.wpm, acc: out.acc, ms: out.ms };
        if (!S.result) verdict.textContent = "Sent. Waiting for the result.";
        renderFinish();
      } catch (e) {
        S.own = { ...S.own, refused: true };
        verdict.textContent = e && (e.code === "refused" || e.status === 422 || e.status === 400)
          ? "Your run was not counted."
          : S.api.liveErrorText(e);
        renderFinish();
      }
    })();
  }

  return {
    board: null, label: "Live duel",
    get caption() { return them() ? `Live duel: ${S.words} words, with ${them().handle}.` : `Live duel: ${S.words} words.`; },
    ghost, applyState, engineConfig: () => RANKED_ENGINE, nextText, started, decorateResults,
  };
}

export default { createLiveRun };
