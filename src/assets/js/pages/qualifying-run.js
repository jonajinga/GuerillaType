/* A qualifying run (release 87; plans/boards.md, "Release 87, a
   qualifying run is offered to its board").

   The owner, 17 November 2026: a test on the main page whose settings
   are exactly a ranked board's is offered for that board when it ends,
   so nobody has to open the ranked run itself.

   A board compares runs on a text the account service chose: a
   ticket's seed (workers/api/src/lb/routes.ts, ticket and submit), from
   which the service builds the text again and replays the keys. A test
   whose words the browser chose cannot be checked fairly. So, for a
   signed-in person whose test has a board's exact settings
   (lb/qualifying.js), this module gets a ticket for that board BEFORE
   the test that types it is drawn, and the practice page then draws
   that board's text from the ticket's seed in place of its own. The
   run looks and is typed like any other; only its card differs, which
   is a ranked run's card (pages/ranked-run.js, quiet). When the run is
   one the service would take, the card posts it at once, with no press
   (the owner, 23 November 2026: "Any qualifying run should be
   automatically posted"), and says where it went.

   The rules, and why:

   - Never hold up the first key. take() answers at once from what is
     in hand: a ticket already here draws the board's text; none, and
     the page draws its own words, and that run is an ordinary one, of
     which nothing is said.
   - The page's first text is always its own: the early script in
     typing-shell.njk draws it before any module loads, and keys typed
     into it are kept. A ticket is asked for then, for the next test.
   - A ticket is not spent on every page view. One is asked for only
     when a test with a board's settings is about to be shown and none
     for that board is in hand, and it is kept (in this browser, for
     this account) until its text is drawn or it is too old to type
     a run in; then the next is asked for. Asks are at least ten
     seconds apart, and a refusal waits half a minute before asking
     again. Unspent tickets are swept by
     the account service once they expire (workers/api/src/sweep.ts).
   - A ticket's text, once drawn, is used: Restart, a change of mode or
     a change of settings draws another, as a ranked run does.
   - Signed out, or in a build without accounts, nothing is asked, and
     nothing is loaded but this file (practice-boot.js loads it only
     with the gt-api tag).
   - With Post my runs to the boards off (lb/posting.js), nothing is
     asked either: a run that cannot be posted has no reason to be
     typed on a board's text, so every test is the page's own, and its
     card says nothing of a board. A ticket's answer that says posting
     is off is remembered, and that ticket is not kept. */

import { qualifyingBoard, boardExtras, boardWords } from "../lb/qualifying.js";
import { boardSpec, rankedText, hasRankedWords, useRankedWords, isSeed, ticketTtlMs } from "../engine/ranked.js";
import { preflight } from "../lb/boards.js";
import { postingOn, rememberPosting, checkPosting } from "../lb/posting.js";

const STORE = "gt:qualifying-tickets";
const GAP_MS = 10000;          // between two asks
const WAIT_MS = 30000;         // after a refusal
const MARGIN_MS = 60000;

/* Is a ticket still worth typing on: half its life left, and a minute
   more than a time test lasts. */
function fresh(t, board, now = Date.now()) {
  if (!t || t.board !== board || typeof t.ticket !== "string" || !isSeed(t.seed)) return false;
  const left = Date.parse(t.expiresAt) - now;
  const spec = boardSpec(board) || {};
  return Number.isFinite(left) && left >= Math.max(ticketTtlMs(board) / 2, (spec.duration || 0) * 1000 + MARGIN_MS);
}

export function createQualifying() {
  let account = null;
  let handle = null;           // the signed-in account's handle, once known
  let userId = null;           // and its id, for the posting switch's copy
  let wanted = null;           // the board a ticket is wanted for
  let asking = false;
  let lastAsk = 0;
  let quietUntil = 0;
  let timer = null;
  let current = null;          // { board, ticket, text }: the run on screen
  let shown = 0;               // which card decorate() last saw

  /* The tickets in hand, by board, for one account. */
  function readStore() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || "null");
      return s && typeof s === "object" && s.tickets && typeof s.tickets === "object" ? s : null;
    } catch { return null; }
  }
  function held(board) {
    const s = readStore();
    if (!s || !handle || s.handle !== handle) return null;
    const t = s.tickets[board];
    return fresh(t, board) ? t : null;
  }
  function keep(board, t) {
    const s = readStore();
    const tickets = s && s.handle === handle ? s.tickets : {};
    if (t) tickets[board] = t; else delete tickets[board];
    /* Only what is still worth typing on stays. */
    for (const [b, x] of Object.entries(tickets)) if (!fresh(x, b)) delete tickets[b];
    try {
      if (Object.keys(tickets).length) localStorage.setItem(STORE, JSON.stringify({ handle, tickets }));
      else localStorage.removeItem(STORE);
    } catch {}
  }

  /* The words a board's text is drawn from: English is always here,
     another language or a code list is loaded once. */
  async function loadWords(board) {
    const key = boardWords(board);
    if (!key || hasRankedWords(key)) return;
    try { useRankedWords(key, (await import(`../engine/ranked-words/${key}.js`)).default); } catch {}
  }

  async function ask() {
    timer = null;
    const board = wanted;
    wanted = null;
    if (!board || !handle || held(board)) return;
    asking = true;
    lastAsk = Date.now();
    try {
      /* Quiet: a background ask that a 401 answers is not a sign-out
         here; the account module finds that out on its own. */
      const { apiFetch } = await import("../net/api.js");
      const t = await apiFetch("/lb/ticket", { method: "POST", body: JSON.stringify({ board }), quiet: true });
      if (t && t.posting === false) rememberPosting(userId, false);
      else if (t && t.board === board && fresh(t, board)) {
        keep(board, t);
        await loadWords(board);
      }
    } catch (err) {
      const code = err && err.code;
      if (code === "unauthenticated") handle = null;
      quietUntil = Date.now() + WAIT_MS;
    } finally {
      asking = false;
      if (wanted) want(wanted);
    }
  }

  /* A ticket for this board, when none is in hand: now, or as soon as
     the last ask is ten seconds old. Only the latest board wanted is
     asked for. */
  function want(board) {
    if (!board || !handle || held(board) || !postingOn(userId)) return;
    wanted = board;
    if (asking || timer) return;
    const now = Date.now();
    const at = Math.max(lastAsk + GAP_MS, quietUntil);
    if (at > now) timer = setTimeout(ask, at - now);
    else ask();
  }

  /* Signed in or not, from this browser's own storage first (account.js
     asks the service only with a session already cached). */
  const ready = (async () => {
    try {
      account = await import("../account.js");
      account.onAccountChange((s) => {
        const h = (s && s.user && s.user.handle) || null;
        if (h !== handle) { handle = h; current = null; }
        userId = (s && s.user && s.user.id) || null;
        /* Signed out: this browser keeps no ticket. */
        if (!h) { try { localStorage.removeItem(STORE); } catch {} }
      });
      await account.bootAccount();
      const a = account.getAccount();
      handle = (a && a.user && a.user.handle) || null;
      userId = (a && a.user && a.user.id) || null;
      /* Turned off here: ask the service once, in case it was turned
         on again on another device. */
      if (handle && !postingOn(userId)) await checkPosting(userId);
    } catch { handle = null; }
  })();

  /* The test about to be shown: its board's text, from a ticket in
     hand, or null for the page's own words. Never waits. */
  function take(setup) {
    current = null;
    const board = qualifyingBoard(setup);
    if (!board || !handle || !postingOn(userId)) return null;
    const t = held(board);
    if (!t) { want(board); return null; }
    /* A board that lines up takes no run typed with Strict matching: the
       test keeps the page's own words, and the ticket its place. */
    if (t.lines && setup.engine && setup.engine.lineUp === false) return null;
    if (!hasRankedWords(boardWords(board))) { loadWords(board); return null; }
    let text = "";
    try { text = rankedText(board, t.seed); } catch { return null; }
    keep(board, null);
    /* A text that opens with "/" would open search at the first key,
       and the page moves such a word (engine/first-key.js), which would
       no longer be the board's text. Rare, on a code list: not offered. */
    if (!text || text[0] === "/") { want(board); return null; }
    current = { board, ticket: t, text };
    import("./ranked-run.js").then((m) => { card = m; }).catch(() => {});
    /* The next test with these settings has its ticket waiting. */
    want(board);
    return { board, text, extras: boardExtras(board) };
  }

  /* The page's first test, already drawn: a ticket for the next. */
  function prepare(setup) {
    ready.then(() => { const b = qualifyingBoard(setup); if (b) want(b); });
  }

  /* A time test may have had words added at its end (it never reaches
     them: a board text outlasts 250 wpm). */
  const typedOn = (c, r) => !!c && !!r && typeof r.target === "string"
    && (r.target === c.text || ((boardSpec(c.board) || {}).mode === "time" && r.target.startsWith(c.text + " ")));

  /* Does the run that just ended stand on a ticket (no auto-advance,
     so its card can be read)? */
  const holds = (r, setup) => typedOn(current, r) && qualifyingBoard(setup) === current.board;

  /* The results card: a ranked run's, which posts the run, when this
     run was typed on a board's text with its settings unchanged and the
     service would take it; else nothing at all. A ticket serves one
     card. */
  let card = null;
  function decorate(resultsEl, r, { stopped = false, setup, place } = {}) {
    const c = current;
    current = null;
    const mine = ++shown;
    if (!c || !resultsEl || !typedOn(c, r) || qualifyingBoard(setup) !== c.board) return;
    const check = preflight({ board: c.board, text: c.text, result: r, stopped, expiresAt: c.ticket.expiresAt, lines: !!c.ticket.lines });
    if (!check.ok && !check.ruled) return;
    const paint = (m) => {
      if (mine !== shown || resultsEl.querySelector("#tt-ranked-result")) return;
      const run = m.createRankedRun({ board: c.board, quiet: true });
      if (!run) return;
      run.adopt(c.ticket, c.text);
      run.decorateResults(resultsEl, r, { stopped, place });
    };
    /* Loaded while the run was typed (take, above), so its lines are on the
       card from the first paint. */
    if (card) paint(card);
    else import("./ranked-run.js").then((m) => { if (!resultsEl.hidden) paint(m); }).catch(() => {});
  }

  return { take, prepare, holds, decorate };
}

export default { createQualifying };
