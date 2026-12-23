/* Duel, on the results card (plans/duels-and-live-races.md, D1).

   One sheet, opened by the Duel button of a plain test's card: the test
   it would be ("25 words"), then Anyone with the link, then up to five
   friends, most recent first, and All friends. Choosing a row makes the
   duel and goes to its text at once, on the practice page, as Next test
   would:

     Anyone with the link   POST /duels/open { board }  -> /practice/?open=<code>
     a friend               POST /duels { to, board }   -> /practice/?duel=<id>

   The run just typed is the duel (D5) when the account service can
   rebuild it: a plain words test of 10, 25, 50 or 100 words, every word
   in the site's own list, that this browser's own replay accepts. The
   sheet is then given `run`, { numbers, log, wpm }, reads "This run: 25
   words, 87 wpm", and choosing a row sends the run, its words as
   numbers (engine/word-numbers.js) with its keystroke log, and goes
   nowhere: the link, or "<codename> has been asked.", appears on the
   results card (social/duel-share.js). Nothing is sent until a row is
   chosen. Without `run` the sheet is as it was.

     Anyone with the link   POST /duels/open { list, words, log }
     a friend               POST /duels { to, list, words, log }

   A quote with a board of its own (release 476, D9; engine/ranked.js
   isQuoteBoard) is a duel too. The sheet is given `quote`, the quote's
   board id, and `name`, how the site names it ("a quote by Susan B.
   Anthony"), else it says "this quote". Its length, a best of three and a
   handicap do not apply, so none is offered. The run just typed is the
   duel when the same check the quote's own board makes accepts it
   (quoteDuelRun): the sheet is then given `run`, { log, wpm }, and sends
   the board and the log, and the service replays it against the frozen
   quote; without `run` the duel is made on the same quote and typed
   afresh.

     Anyone with the link   POST /duels/open { board, log }  or  { board }
     a friend               POST /duels { to, board, log }   or  { to, board }

   The board is the length of the test just typed when a duel can be that
   long (10, 25, 50 or 100 words), and 25 words otherwise. Signed out,
   the sheet says what a duel needs and offers Sign in; nothing is asked
   of the account service.

   Live (release 479, L2; plans/duels-and-live-races.md, B2, B3). Once, when
   the sheet opens, the sheet asks the account service whether live races
   are on (GET /live/status, quiet, remembered for the tab). On a yes a
   switch, Live, shows on top, and starts on. With it on, a duel is a live
   one, on a words board, and the sheet goes to the lobby at once:

     Anyone with the link   POST /duels/open { board }, POST /live/race
                            { code, kind: "duel", seats: 2 } -> /practice/?live=<code>
     a friend               the same, then POST /live/race/<code>/ask { to }
                            (one inbox notice: "<codename> asks you to race now")

   With Live on and more than one friend wanted (release 481, L4), a row
   under the friends, Race several friends, turns the friends into a
   choice of two to seven and Make the race makes a group room of up to
   eight seats (POST /live/race { code, kind: "group", seats: 8 }) and
   asks each one chosen (the same notice). The lobby is the same page.

   A run just typed is not the duel then: a live duel is typed together on
   a fresh text. Off, or when the service answers 404, everything is as
   before. The choice is kept on this device. Built in script, with the site's dialog and
   grouped list (components/dialog.css, grouped-list.css), and closed by
   its Close button, Escape or a press on the page behind. */

import { discNode } from "./person.js";
import { setCodename } from "./rank-tag.js";
import { signedInHandle } from "./add-friend.js";
import { icon } from "../util/icons.js";
import { afterClose } from "../util/close-after-fade.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { DUEL_LIST, numbersOf, boardOfNumbers } from "../engine/word-numbers.js";
import { verifyRun } from "../engine/verify.js";
import { encodeLog, toBase64Url, withoutRule } from "../share/codec.js";
import { rankedText } from "../engine/ranked.js";

export const DUEL_LENGTHS = [10, 25, 50, 100];
const MAX_FRIENDS = 5;
/* A group race: two to seven friends besides the person who makes it. */
const MIN_GROUP = 2;
const MAX_GROUP = 7;
const api = () => import("../net/inbox-api.js");
const liveApi = () => import("../net/live-api.js");
const LIVE_STATUS_KEY = "gt-live-on";
const LIVE_CHOICE_KEY = "gt-duel-live";
const tabGet = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const tabPut = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* asked again next time */ } };

/* Are live races on? Asked once a tab: "1" on, "0" off (a 404, or no
   answer). */
export async function liveIsOn() {
  const known = tabGet(LIVE_STATUS_KEY);
  if (known === "1" || known === "0") return known === "1";
  let on = false;
  try { const r = await (await liveApi()).getLiveStatus(); on = !!(r && r.on === true); } catch { on = false; }
  tabPut(LIVE_STATUS_KEY, on ? "1" : "0");
  return on;
}
/* The switch starts on; a person's choice is kept on this device. */
const liveChoice = () => { try { return localStorage.getItem(LIVE_CHOICE_KEY) !== "0"; } catch { return true; } };
const saveLiveChoice = (on) => { try { localStorage.setItem(LIVE_CHOICE_KEY, on ? "1" : "0"); } catch { /* it starts on next time */ } };

/* "words-<n>" for a length a duel can be, else words-25. */
export const boardForWords = (words) => `words-${DUEL_LENGTHS.includes(Number(words)) ? Number(words) : 25}`;
const wordsOf = (board) => Number(board.slice(6));

/* What keeps a run from counting (workers/api/src/social/replay.ts). */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed", "cursor", "held"]);

/* The run just typed as a duel (D5): { numbers, log, wpm }, or null when
   it cannot be one and Duel makes a fresh text, as before. It can when
   its text is a plain words test whose every word is in the site's list,
   and this browser's own replay of the keystrokes accepts it and reads
   the speed the card shows, within half a word a minute. A run typed
   with settings that change what a key means reads differently and so
   falls back here. `text` is the text that was typed, `keylog` its
   keystrokes and `wpm` the card's speed. */
export function duelRunOf({ text, keylog: typed, wpm } = {}) {
  try {
    /* A duel stops at a mistake, so a run that could be one passed none,
       and reads the same whether or not it lined up at each space. It is
       sent as a duel's runs are, with no mark. */
    const keylog = withoutRule(typed);
    const numbers = numbersOf(String(text || ""));
    if (!numbers || !keylog.length) return null;
    /* A duel ends only when every letter is right (December 16, 2026):
       a run left with a mistake is not the duel, and a fresh text is. */
    const v = verifyRun({ target: text, log: keylog, board: boardOfNumbers(numbers), fix: true });
    if (v.flags.some((f) => REFUSED.has(f) || f.startsWith("bot_"))) return null;
    if (!(Math.abs(v.wpm - Number(wpm)) <= 0.5)) return null;
    return { numbers, log: toBase64Url(encodeLog(keylog, { quantum: 1 })), wpm: Number(wpm) };
  } catch { return null; }
}

/* The run just typed on a quote with a board of its own, as a duel
   (release 476, D9): { board, log, wpm }, or null, and then there is no
   Duel on that card. It is the rule the quote's own board uses: the run
   was typed with the plain keys (`mask` 0, the settings mask), the
   account service knows the quote's board, and the browser's replay of
   the keystrokes against the frozen quote (lb/boards.js preflight, which
   asks verifyRun) accepts the run and reads the speed and time the card
   shows. `result` is the run, with its `keylog`; `wpm` is the card's. */
export async function quoteDuelRun({ id, result, wpm, stopped = false, mask = 0 } = {}) {
  try {
    if (mask !== 0 || typeof id !== "string" || !result || !Array.isArray(result.keylog) || !result.keylog.length) return null;
    const [q, b] = await Promise.all([import("../lb/quote-board.js"), import("../lb/boards.js")]);
    if (!(await q.quoteBoard(id))) return null;
    const check = b.preflight({ board: id, text: rankedText(id, 0), result, stopped });
    /* A slip left in it reads another speed in a duel: not the duel. */
    return check.ok && !check.ruled ? { board: id, log: check.log, wpm: Number(wpm) || check.claimed.wpm } : null;
  } catch { return null; }
}

/* What a refusal of a quote's run means: the duel is made on the same
   quote, typed afresh. */
const QUOTE_REFUSED = new Set(["list", "refused", "bad_log", "bad_words"]);
const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* Race me (release 548; plans/races-more.md, change 12): the run just
   typed, sent at once as an open duel, with no sheet between; its link
   shows on the results card, as Anyone with the link shows it. A service
   that will not take the run, or any failure, opens the sheet instead,
   so the person is never stuck. */
export async function raceMe({ words, run, card }) {
  if (!run || !Array.isArray(run.numbers) || !run.log || !card) return openDuelSheet({ words, run, card });
  try {
    const made = await (await api()).makeOpenDuel({ list: DUEL_LIST, words: run.numbers, log: run.log });
    (await import("./duel-share.js")).mountOpenShare(card, made, run.wpm);
    return null;
  } catch {
    return openDuelSheet({ words, run, card });
  }
}

export function openDuelSheet({ words, run, card, quote, name, live = false } = {}) {
  /* A quote with a board of its own is the board itself; a run that is
     the duel sets the length itself. */
  const isQuote = typeof quote === "string" && /^q-/.test(quote);
  const noun = typeof name === "string" && name.trim() ? name.trim() : "this quote";
  const sent = isQuote
    ? (run && run.log && card ? { board: quote, log: run.log } : null)
    : (run && Array.isArray(run.numbers) && run.log && card ? { list: DUEL_LIST, words: run.numbers, log: run.log } : null);
  const board = isQuote ? quote : sent ? boardOfNumbers(run.numbers) : boardForWords(words);
  const opener = document.activeElement;
  const d = document.createElement("dialog");
  d.className = "dialog duel-sheet";
  d.id = "duel-sheet";
  d.setAttribute("aria-labelledby", "duel-sheet-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="duel-sheet-title">Duel</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <p class="duel-sheet__test" id="duel-sheet-test"></p>
      <div class="glist glist--inset" id="duel-sheet-groups"></div>
      <p class="glist__footnote" id="duel-sheet-status" role="status"></p>
    </div>`;
  const what = isQuote ? noun : `${wordsOf(board)} words`;
  d.querySelector("#duel-sheet-test").textContent = sent
    ? `This run: ${what}, ${speedText(Number(run.wpm) || 0, speedUnit())}`
    : isQuote ? sentence(what) : what;
  const groups = d.querySelector("#duel-sheet-groups");
  const status = d.querySelector("#duel-sheet-status");
  const say = (t) => { status.textContent = t || ""; };
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    afterClose(d, () => d.remove());
    try { if (opener && opener.focus) opener.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);

  const group = (title) => {
    const g = document.createElement("section");
    g.className = "glist__group";
    if (title) {
      const h = document.createElement("h3");
      h.className = "glist__title";
      h.textContent = title;
      g.append(h);
    }
    const ul = document.createElement("ul");
    ul.className = "glist__rows";
    g.append(ul);
    groups.append(g);
    return ul;
  };
  const li = (child) => { const x = document.createElement("li"); x.append(child); return x; };
  const busy = (on) => { for (const b of d.querySelectorAll("button.glist__row, #duel-group-go")) b.disabled = on; };

  /* Make the duel, then go to its text; or, for the run just typed, show
     what was made on the card and close, going nowhere. */
  async function choose(make, where, shown) {
    busy(true);
    say(sent ? "Sending your run…" : "Making your duel…");
    try {
      const m = await api();
      let made;
      let withRun = !!sent;
      try { made = await make(m, withRun); }
      catch (e) {
        /* A site and a service built from different word lists, or a quote
           run the service would not count: this press makes a duel on a
           fresh text (the same quote, for a quote) instead, as if the run
           were not eligible, and the person is never stuck. */
        if (!(withRun && e && (e.code === "list" || (isQuote && QUOTE_REFUSED.has(e.code))))) throw e;
        withRun = false;
        say("Making your duel…");
        made = await make(m, false);
      }
      if (withRun) {
        const share = await import("./duel-share.js");
        shown(share, made);
        d.close();
        return;
      }
      location.assign(where(made));
    } catch (e) {
      busy(false);
      say((await api()).inboxErrorText(e));
    }
  }

  d.showModal();

  if (!signedInHandle()) {
    groups.innerHTML = `<p class="duel-sheet__needs">A duel needs an account, so the site knows who is who.</p>
      <a class="btn btn--primary" href="/you/account/">Sign in</a>`;
    return d;
  }

  /* Live: the switch is made, on top, only once the service has said it is
     on, so a sheet without live races has no trace of it. */
  let liveBox = null;
  let liveSync = () => {};
  const liveOn = () => !!liveBox && liveBox.checked;
  function addLiveSwitch() {
    const ul = group("");
    const section = ul.parentNode;
    groups.prepend(section);
    const row = document.createElement("label");
    row.className = "glist__row";
    row.id = "duel-live-row";
    row.innerHTML = `<span class="glist__icon">${icon("radio")}</span><span class="glist__label">Live</span><span class="switch"><input type="checkbox" id="duel-live"><span class="switch__track"></span></span>`;
    liveBox = row.querySelector("input");
    /* Make a race, on the Race page (release 537), opens with Live on
       whatever was chosen last; the person may still turn it off. */
    liveBox.checked = live || liveChoice();
    const note = document.createElement("p");
    note.className = "glist__footnote";
    note.id = "duel-live-note";
    const paint = () => {
      note.textContent = liveBox.checked
        ? (sent ? "You race at the same time, on a fresh text. The run you just typed is not used." : "You race at the same time, on a fresh text.")
        : "A recorded duel: you type it, and they type it when they like.";
    };
    liveBox.addEventListener("change", () => { saveLiveChoice(liveBox.checked); paint(); liveSync(); });
    paint();
    ul.append(li(row));
    section.append(note);
    liveSync();
  }
  liveIsOn().then((on) => { if (on && d.isConnected) addLiveSwitch(); });

  /* A live duel: an open duel with no run, its room, and the lobby. A
     service that answers 404 is a service with live races off, and the
     recorded duel goes on as before. */
  async function chooseLive(friend, recorded) {
    busy(true);
    say("Making your live duel…");
    try {
      const m = await api();
      const lv = await liveApi();
      const made = await m.makeOpenDuel(board);
      try { await lv.makeLiveRace(made.code); }
      catch (e) {
        if (e && m.notReady(e)) {
          tabPut(LIVE_STATUS_KEY, "0");
          if (friend) { busy(false); return recorded(); }
          /* The open duel is made: its recorded text is the way on. */
          location.assign(`/practice/?open=${encodeURIComponent(made.code)}`);
          return;
        }
        throw e;
      }
      if (friend) {
        try { await lv.askLiveRace(made.code, friend); sessionStorage.removeItem("gt-live-note"); }
        catch (e) {
          try { sessionStorage.setItem("gt-live-note", `${friend} could not be asked: ${lv.liveErrorText(e)} Share the link instead.`); } catch { /* the lobby still opens */ }
        }
      }
      location.assign(`/practice/?live=${encodeURIComponent(made.code)}`);
    } catch (e) {
      busy(false);
      say((await api()).inboxErrorText(e));
    }
  }

  /* A group race: an open duel with no run, a group room, an ask for each
     friend chosen, and the lobby. A friend who could not be asked is named
     in a line on the lobby; the link is there to share. */
  async function chooseLiveGroup(handles) {
    busy(true);
    say("Making your live race…");
    try {
      const m = await api();
      const lv = await liveApi();
      const made = await m.makeOpenDuel(board);
      try { await lv.makeLiveGroup(made.code); }
      catch (e) {
        if (e && m.notReady(e)) {
          tabPut(LIVE_STATUS_KEY, "0");
          busy(false);
          say("Live races are not open right now. Choose one friend, and the duel is recorded.");
          return;
        }
        throw e;
      }
      const failed = [];
      for (const h of handles) {
        try { await lv.askLiveRace(made.code, h); } catch (e) { failed.push(h); }
      }
      try {
        if (failed.length) sessionStorage.setItem("gt-live-note", `${failed.join(", ")} could not be asked. Share the link instead.`);
        else sessionStorage.removeItem("gt-live-note");
      } catch { /* the lobby still opens */ }
      location.assign(`/practice/?live=${encodeURIComponent(made.code)}`);
    } catch (e) {
      busy(false);
      say((await api()).inboxErrorText(e));
    }
  }

  const link = document.createElement("button");
  link.type = "button";
  link.className = "glist__row";
  link.id = "duel-anyone";
  link.innerHTML = `<span class="glist__icon">${icon("link")}</span><span class="glist__label">Anyone with the link</span>`;
  const recordedLink = () => choose((m, withRun) => m.makeOpenDuel(withRun ? sent : board), (r) => `/practice/?open=${encodeURIComponent(r.code)}`, (share, made) => share.mountOpenShare(card, made, run.wpm));
  link.addEventListener("click", () => (liveOn() ? chooseLive(null, recordedLink) : recordedLink()));
  group("").append(li(link));

  /* Friends: people who follow you back, the latest first. A list that
     does not load leaves the group out and says why. */
  (async () => {
    let friends = [];
    try {
      const r = await (await import("../net/social-api.js")).getFriends();
      friends = (r && Array.isArray(r.following) ? r.following : []).filter((x) => x && x.mutual && x.handle).reverse().slice(0, MAX_GROUP);
    } catch (e) {
      say((await api()).inboxErrorText(e));
      return;
    }
    if (!friends.length || !d.isConnected) return;
    const ul = group("Friends");
    const rows = [];
    const chosen = new Set();
    let several = false;
    let go = null;
    const paintChoice = () => {
      for (const r of rows) {
        const on = chosen.has(r.f.handle);
        r.b.setAttribute("aria-pressed", on ? "true" : "false");
        const mark = r.b.querySelector(".duel-sheet__mark");
        if (mark) mark.innerHTML = on ? icon("check") : "";
      }
      if (go) go.disabled = chosen.size < MIN_GROUP || chosen.size > MAX_GROUP;
      say(several ? (chosen.size >= MIN_GROUP ? `${chosen.size} friends chosen.` : `Choose ${MIN_GROUP} to ${MAX_GROUP} friends.`) : "");
    };
    friends.forEach((f, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row person";
      b.dataset.handle = f.handle;
      const name = document.createElement("span");
      name.className = "glist__label";
      setCodename(name, f.handle, undefined);
      b.append(discNode(f.handle, "", f.pic), name);
      const recordedFriend = () => choose((m, withRun) => m.startDuel(f.handle, withRun ? sent : board), (r) => `/practice/?duel=${encodeURIComponent(r.id)}`, (share) => share.mountAsked(card, f.handle));
      b.addEventListener("click", () => {
        if (several) {
          if (chosen.has(f.handle)) chosen.delete(f.handle); else if (chosen.size < MAX_GROUP) chosen.add(f.handle);
          paintChoice();
          return;
        }
        liveOn() ? chooseLive(f.handle, recordedFriend) : recordedFriend();
      });
      const row = li(b);
      /* The sixth and seventh friend are there only to be chosen for a group. */
      if (k >= MAX_FRIENDS) row.hidden = true;
      rows.push({ b, f, row });
      ul.append(row);
    });
    /* Race several friends (L4): only with Live on, and only with two
       friends to choose. */
    if (friends.length >= MIN_GROUP) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "glist__row";
      more.id = "duel-several";
      more.setAttribute("aria-pressed", "false");
      more.innerHTML = `<span class="glist__label">Race several friends</span>`;
      const goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "btn btn--primary duel-sheet__go";
      goBtn.id = "duel-group-go";
      goBtn.textContent = "Make the race";
      goBtn.disabled = true;
      go = goBtn;
      const goRow = li(goBtn);
      goRow.hidden = true;
      const sync = () => {
        const live = liveOn();
        more.parentNode.hidden = !live;
        if (!live && several) toggle(false);
      };
      const toggle = (on) => {
        several = on;
        chosen.clear();
        more.setAttribute("aria-pressed", on ? "true" : "false");
        more.querySelector(".glist__label").textContent = on ? "Choose one friend instead" : "Race several friends";
        goRow.hidden = !on;
        rows.forEach((r, k) => {
          if (on) { r.b.setAttribute("aria-pressed", "false"); if (!r.b.querySelector(".duel-sheet__mark")) { const mk = document.createElement("span"); mk.className = "glist__chevron duel-sheet__mark"; mk.setAttribute("aria-hidden", "true"); r.b.append(mk); } r.row.hidden = false; }
          else { r.b.removeAttribute("aria-pressed"); r.b.querySelector(".duel-sheet__mark")?.remove(); r.row.hidden = k >= MAX_FRIENDS; }
        });
        paintChoice();
      };
      more.addEventListener("click", () => toggle(!several));
      goBtn.addEventListener("click", () => { if (chosen.size >= MIN_GROUP && chosen.size <= MAX_GROUP) chooseLiveGroup([...chosen]); });
      ul.append(li(more), goRow);
      more.parentNode.hidden = true;
      /* The switch may come after the list, and may be turned off. */
      liveSync = sync;
      sync();
    }
    const all = document.createElement("a");
    all.className = "glist__row";
    all.href = "/you/friends/";
    all.innerHTML = `<span class="glist__label">All friends</span><span class="glist__chevron">${icon("chevron-right")}</span>`;
    ul.append(li(all));
  })();
  return d;
}

export default { openDuelSheet, duelRunOf, quoteDuelRun, boardForWords, DUEL_LENGTHS, liveIsOn };
