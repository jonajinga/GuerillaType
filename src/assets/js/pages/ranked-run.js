/* Ranked mode on the practice page: /practice/?ranked=<board>.

   Loaded by practice-boot.js only when the address asks for a ranked
   run, so an ordinary practice page downloads none of this, and in a
   build without accounts it never imports the account code either (the
   gt-api tag is checked first, the same test main.js makes).

   What a ranked run is, and why each rule exists:

   - The text comes from the server. The person presses Start; only then
     is a ticket asked for (POST /lb/ticket), and its seed builds the text
     (engine/ranked.js rankedText). Asking on page load would start the
     ticket's ten minutes while the person is still reading the page,
     and the server checks that a run is no longer than the time since
     its ticket. Every new run, including Restart and "Another ranked
     run", asks for a new ticket, because a ticket's text typed twice is
     a rehearsed run.

   - Default settings, whatever the person's own are (lb/boards.js
     RANKED_ENGINE over engine/ranked.js RANKED_PREFS). The board
     compares runs, and a run typed with "forgive errors" or "ignore
     capitalization" is a different test. The server refuses any run
     whose settings mask is not 0.

   - No pause, and a stopped run is not offered for submission. The
     server refuses both (engine/verify.js flags "paused" and
     "stopped"), so the Pause button is hidden for the whole run and the
     card of a run ended with Esc or Stop says why there is no Submit.

   - Submission is explicit. Nothing is sent when a run ends. The card
     runs the server's verifier in this browser first and shows "Submit
     to leaderboard" only for a run the server would accept, then shows
     the server's verdict in words. It never submits on its own.

   - Signed out, nothing is requested at all. The account module answers
     "signed out" from this browser's own storage without a request
     (account.js, promise 1), and the page says ranked runs need an
     account and offers the ordinary test. */

import { boardSpec, rankedText, useRankedWords, hasRankedWords, yearText } from "../engine/ranked.js";
import { boardName, preflight, reasonText, errorText, RANKED_ENGINE } from "../lb/boards.js";
import { speedUnit, preciseText, inUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');

/* The ordinary test closest to a board, for "take the ordinary test". */
function ordinaryUrl(spec) {
  if (spec.yearly) { const t = yearText(new Date().getUTCFullYear()); if (t) return `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(t.id)}`; }
  return spec.mode === "time"
    ? `/practice/?mode=time&duration=${spec.duration}`
    : `/practice/?mode=words&words=${spec.words}`;
}

/* createRankedRun({ board, stage, hintEl })
   -> null when `board` is not a board (the page then ignores ?ranked=),
      or the controller practice-boot.js drives:
        applyState(state)        fixes mode, length and word list
        engineConfig()           the settings every ranked run uses
        nextText()               Promise<string | null>: the text, once a
                                 ticket is in hand; null when this person
                                 cannot play ranked here (the panel says
                                 why)
        started(engine)          the run is on the surface
        decorateResults(el, r, { stopped })
                                 the Submit block on the results card */
export function createRankedRun({ board, stage, hintEl } = {}) {
  const spec = boardSpec(board);
  if (!spec) return null;

  let ticket = null;        // the response of POST /lb/ticket for the run on screen
  let text = "";            // rankedText(board, ticket.seed)
  let account = null;       // the account module, once loaded
  let api = null;           // net/lb-api.js, once loaded

  /* The panel above the surface: the Start button, or the reason there
     is none. One element, rewritten for each state. */
  const panel = document.createElement("section");
  panel.id = "tt-ranked";
  panel.className = "ranked-panel";
  panel.setAttribute("aria-labelledby", "tt-ranked-title");
  stage.parentNode.insertBefore(panel, stage);

  const title = `${boardName(board)}, ranked`;
  const dailyLine = spec.daily
    ? " Everyone types the same text today (the day is UTC), and the board starts again tomorrow."
    : "";

  function show(html) {
    panel.innerHTML = html;
    panel.hidden = false;
    stage.hidden = true;
    if (hintEl) hintEl.textContent = "";
  }

  function paintUnavailable() {
    /* A build without accounts has no boards to post to. The wording
       avoids promising that it ever will: whether accounts are switched
       on is the owner's call, made per deployment. */
    show(`
      <p class="ranked-panel__eyebrow">Ranked run</p>
      <h2 class="ranked-panel__title" id="tt-ranked-title">Ranked runs are not available here</h2>
      <p class="ranked-panel__body">Leaderboards are not part of this version of the site. The ordinary test is the same length and keeps your bests on this device.</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-ordinary" href="${ordinaryUrl(spec)}">Take the ordinary test</a>
      </p>`);
  }

  function paintSignedOut() {
    show(`
      <p class="ranked-panel__eyebrow">Ranked run</p>
      <h2 class="ranked-panel__title" id="tt-ranked-title">Ranked runs need an account</h2>
      <p class="ranked-panel__body">A ranked run is typed against a text the server picks, and the server replays its keystrokes before the run reaches a board, so it has to know whose run it is. Signing in is optional, and nothing else on this site needs it.</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-ordinary" href="${ordinaryUrl(spec)}">Take the ordinary test</a>
        <a class="btn" id="tt-ranked-signin" href="/settings/#account-card">Sign in</a>
        <a class="btn btn--ghost" href="/leaderboards/">See the leaderboards</a>
      </p>`);
  }

  function paintStart(note) {
    show(`
      <p class="ranked-panel__eyebrow">Ranked run</p>
      <h2 class="ranked-panel__title" id="tt-ranked-title">${htmlEscape(title)}</h2>
      <p class="ranked-panel__body">The server picks the text when you press Start, and the run uses the default settings, whatever yours are.${dailyLine} There is no pause. Esc or End test ends the run, and a run ended early cannot be submitted.</p>
      <p class="ranked-panel__body">Nothing is sent when the run ends. To put it on the board, press Submit on the results card: the server replays your keystrokes, puts its own numbers on the board, and keeps the keystroke record as a public replay.</p>
      ${note ? `<p class="ranked-panel__note" id="tt-ranked-note" role="alert">${htmlEscape(note)}</p>` : ""}
      <p class="ranked-panel__actions">
        <button type="button" class="btn btn--primary" id="tt-ranked-start">Start ranked run</button>
        <a class="btn" href="${ordinaryUrl(spec)}">Ordinary test instead</a>
        <a class="btn btn--ghost" href="/leaderboards/?board=${encodeURIComponent(board)}">See the board</a>
      </p>`);
  }

  function hidePanel() {
    panel.hidden = true;
    panel.innerHTML = "";
    stage.hidden = false;
  }

  /* Signed in, signed out, or no accounts in this build. Resolved
     afresh for every run, so signing out in another tab is noticed at
     the next Start rather than at Submit. */
  async function signedIn() {
    if (!apiTagged()) return null;
    if (!account) {
      try { account = await import("../account.js"); } catch { return false; }
    }
    const st = await account.bootAccount();
    return !!(account.getAccount() || (st && st.state === "signed-in"));
  }

  async function loadApi() {
    if (!api) api = await import("../net/lb-api.js");
    return api;
  }

  /* Wait for Start, ask for a ticket, return the text. A refused ticket
     (account under a day old, rate limit, network) is said on the panel
     and the person can press Start again. */
  async function nextText() {
    ticket = null;
    text = "";
    const who = await signedIn();
    if (who === null) { paintUnavailable(); return null; }
    if (!who) { paintSignedOut(); return null; }
    let note = "";
    for (;;) {
      paintStart(note);
      const startBtn = panel.querySelector("#tt-ranked-start");
      try { startBtn.focus({ preventScroll: true }); } catch {}
      await new Promise((resolve) => startBtn.addEventListener("click", resolve, { once: true }));
      startBtn.disabled = true;
      startBtn.textContent = "Starting…";
      try {
        const lb = await loadApi();
        const t = await lb.getTicket(board);
        if (!t || t.board !== board) throw new Error("The server answered for another board.");
        ticket = t;
        /* A language's daily board: its frozen words, loaded once. */
        if (spec.lang && !hasRankedWords(spec.lang)) {
          const m = await import(`../engine/ranked-words/${spec.lang}.js`);
          useRankedWords(spec.lang, m.default);
        }
        text = rankedText(board, t.seed);
        hidePanel();
        return text;
      } catch (err) {
        if (err && err.code === "unauthenticated") { paintSignedOut(); return null; }
        note = errorText(err);
      }
    }
  }

  /* The run is on the surface. Pause, the word-list picker, the
     punctuation and numbers switches and Auto are taken off the bar:
     each would either change the test or end in a run the server
     refuses. The banner says what kind of run this is, so nobody
     mistakes it for their usual settings. */
  function started() {
    for (const id of ["tt-pause", "tt-wordlist-pick", "tt-punct", "tt-nums", "tt-autoadvance"]) {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    }
    document.body.classList.add("is-ranked");
  }

  function applyState(state) {
    state.mode = spec.mode;
    state.duration = spec.duration || 30;
    state.words = spec.yearly ? (((yearText(new Date().getUTCFullYear()) || {}).text || "").split(" ").length || 50) : spec.words;
    state.language = spec.lang ? `${spec.lang}-1k` : "en-1k";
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

  const engineConfig = () => RANKED_ENGINE;

  /* The Submit block on the results card. */
  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl) return;
    const head = resultsEl.querySelector(".results__head");
    const box = document.createElement("section");
    box.className = "ranked-result";
    box.id = "tt-ranked-result";
    box.setAttribute("aria-label", "Leaderboard");
    const boardLink = `/leaderboards/?board=${encodeURIComponent(board)}`;
    const check = ticket ? preflight({ board, text, result: r, stopped, expiresAt: ticket.expiresAt }) : null;
    const verdictId = "tt-ranked-verdict";
    if (!check) {
      box.innerHTML = `<p class="ranked-result__eyebrow">Ranked run</p>
        <p class="ranked-result__verdict" id="${verdictId}">This run has no ticket, so it cannot be submitted.</p>`;
    } else if (!check.ok) {
      const why = check.reason === "ticket_expired" ? check.text : `This run cannot be submitted: ${inUnit(check.text, speedUnit())}`;
      box.innerHTML = `<p class="ranked-result__eyebrow">Ranked run · ${htmlEscape(boardName(board))}</p>
        <p class="ranked-result__verdict" id="${verdictId}" data-reason="${htmlEscape(check.reason)}">${htmlEscape(why)}</p>
        <p class="ranked-result__actions"><a class="btn btn--ghost btn--small" href="${boardLink}">See the board</a></p>`;
    } else {
      box.innerHTML = `<p class="ranked-result__eyebrow">Ranked run · ${htmlEscape(boardName(board))}</p>
        <p class="ranked-result__verdict" id="${verdictId}" role="status">Not submitted. Submitting sends this run's keystrokes; the server replays them, and if they are faster than your entry, its numbers and the keystroke record go on the public board under your handle.</p>
        <p class="ranked-result__actions">
          <button type="button" class="btn btn--primary" id="tt-ranked-submit">Submit to leaderboard</button>
          <a class="btn btn--ghost btn--small" href="${boardLink}">See the board</a>
        </p>`;
      const btn = box.querySelector("#tt-ranked-submit");
      const verdict = box.querySelector("#" + verdictId);
      const spent = ticket;
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Submitting…";
        try {
          const lb = await loadApi();
          const res = await lb.submitRun({ ticket: spent.ticket, log: check.log, claimed: check.claimed, board });
          verdict.textContent = verdictText(res);
          verdict.dataset.accepted = res && res.accepted ? "1" : "0";
          if (res && res.reason) verdict.dataset.reason = res.reason;
          if (res && res.accepted && res.rank) verdict.dataset.rank = String(res.rank);
        } catch (err) {
          verdict.textContent = errorText(err);
          verdict.dataset.accepted = "0";
          if (err && err.code) verdict.dataset.reason = err.code;
        }
        /* The ticket is spent whatever the answer (routes.ts submit),
           so the button does not come back. */
        btn.remove();
      });
    }
    if (head) head.parentNode.insertBefore(box, head);
    else resultsEl.prepend(box);

    /* The card's first action restarts the same mode; here that is a
       new ranked run with a new ticket, and it says so. */
    const next = resultsEl.querySelector(".results__actions .btn--primary .results__btn-label");
    if (next && /Next test/.test(next.textContent)) {
      next.textContent = "Another ranked run";
      next.closest(".btn").setAttribute("aria-label", "Another ranked run");
      next.closest(".btn").dataset.tip = "A new ranked run: the server picks a new text when you press Start.";
    }
  }

  function verdictText(res) {
    if (!res) return "The server did not answer.";
    /* In the person's speed unit (util/speed-unit.js); the board keeps wpm. */
    const unit = speedUnit();
    if (!res.accepted) return `Not accepted: ${inUnit(reasonText(res.reason), unit)}`;
    const wpm = (n) => (unit === "wpm" ? `${Math.round(Number(n) * 100) / 100} wpm` : preciseText(n, unit));
    const where = spec.daily ? "today's board" : "the board";
    if (res.improved) return `On ${where} at rank ${res.rank}, with ${wpm(res.best.wpm)}. The server's replay is what the board shows.`;
    return `Accepted, but your entry on ${where} is still faster: ${wpm(res.best.wpm)}, rank ${res.rank}. The board keeps your best run only.`;
  }

  return { board, spec, applyState, engineConfig, nextText, started, decorateResults };
}

export default { createRankedRun };
