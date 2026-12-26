/* Ranked mode on the practice page: /practice/?ranked=<board>.

   Loaded by practice-boot.js only when the address asks for a ranked
   run, so an ordinary practice page downloads none of this, and in a
   build without accounts it never imports the account code either (the
   gt-api tag is checked first, the same test main.js makes).

   What a ranked run is, and why each rule exists:

   - The text comes from the server. A tap on a row of the Ranked runs
     page (src/ranked.njk) opens this address, and the run begins at
     once (plans/quiet.md, section 7, answer 3): a ticket is asked for
     (POST /lb/ticket), and its seed builds the text (engine/ranked.js
     rankedText). There is no Start panel to read first, so the ticket's
     ten minutes are the run's own; the rules are in the guide, behind
     the Ranked runs page's information button. Every new run, including
     Restart and "Another ranked run", asks for a new ticket, because a
     ticket's text typed twice is a rehearsed run.

   - Default settings, whatever the person's own are (lb/boards.js
     RANKED_ENGINE over engine/ranked.js RANKED_PREFS). The board
     compares runs, and a run typed with "forgive errors" or "ignore
     capitalization" is a different test. The server refuses any run
     whose settings mask is not 0.

   - No pause, and a stopped run does not go on a board. The server
     refuses both (engine/verify.js flags "paused" and "stopped"), so
     the Pause button is hidden for the whole run and the card of a run
     ended with Esc or Stop says why it was not posted.

   - A run posts itself (the owner, 23 November 2026: "Any qualifying
     run should be automatically posted"). The card runs the server's
     verifier in this browser first; a run the server would take is
     sent at once, with no press, and the card says where it went or
     why the server refused it. The card is drawn first and never waits
     on the network. Offline, the run waits for the connection to come
     back and is sent then, or the card says it was not posted. A
     ticket is sent once (posts, below), and the service spends it on
     the first answer, so a run is never posted twice.

   - Post my runs to the boards (lb/posting.js) turned off: the run is
     still typed on a ticket, which carries its text, and the ticket's
     answer says it will not be posted. Nothing is sent, and the card
     says so in one line with a link to the switch. There is no press
     to post it anyway: off means off. The weekly hour, whose one start
     a week the ticket would spend, is not started at all.

   - Signed out, nothing is requested at all. The account module answers
     "signed out" from this browser's own storage without a request
     (account.js, promise 1), and the page says ranked runs need an
     account and offers Sign in and the ordinary test. */

import { NEXT_RUN, WHY, notPosted } from "../lb/not-posted.js";
import { exactTime } from "../util/exact-time.js";
import { boardSpec, isQuoteBoard, boardPlainLetters, windowOf, periodOf, rankedText, useRankedWords, hasRankedWords, useRankedQuotes, hasRankedQuotes, useRankedPassages, hasRankedPassages, useRankedDialogue, hasRankedDialogue, useRankedSongs, hasRankedSongs, useRankedFacts, hasRankedFacts, rankedFactOf, yearText, yearParagraphs, dailySeed } from "../engine/ranked.js";
import { watchUrl, boardName, boardPhrase, dailyLanguage, preflight, reasonText, errorText, periodPhrase, ordinal, ruleNote, RANKED_ENGINE, todayUtc, PENDING_TEXT } from "../lb/boards.js";
import { icon } from "../util/icons.js";
import { kindOf } from "../engine/rating.js";
import { normalizeInvite } from "../social/invites.js";
import { uncounted } from "../engine/paid.js";
import { verifiedMark } from "../lb/verified.js";
import { rememberOwn } from "../lb/percentile.js";
import { speedUnit, speedText, inUnit } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
import { htmlEscape } from "../util/dom.js";
import { getActive } from "../profiles.js";
import { celebrateBest } from "../fx/best-fireworks.js";
import { localTime, UNRANKED_URL } from "../lb/hour.js";
import { OFF_TEXT, SWITCH_HREF, offHtml, postingNow, rememberPosting } from "../lb/posting.js";
import { ratingRunLine } from "../engine/rating.js";
import { PLAY_KEY } from "../nav-current.js";
import { aboveLine } from "../lb/standing.js";

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');

/* Every run sent from this page, by its ticket: the answer, or the
   wait for it. A card drawn again for the same run reads the answer
   here and sends nothing. */
const posts = new Map();
/* How long a finished run waits to hear whether it counts (judge). */
const ANSWER_MS = 1000;
/* What the card says of a run that was not counted and earned nothing
   (engine/paid.js), before "Your next run can post." (lb/not-posted.js) */
const earnedNothing = (text) => (text.endsWith(NEXT_RUN) ? `${text.slice(0, -NEXT_RUN.length)} It earned nothing.${NEXT_RUN}` : `${text} It earned nothing.`);

/* The ordinary test closest to a board, for "take the ordinary test". A
   daily board's is the same day's words, typed as an ordinary run with
   no account (release 59; practice-boot.js, dailyTextNow). */
function ordinaryUrl(spec) {
  /* The weekly hour (release 63): the same text, unranked. */
  if (spec.hour) return UNRANKED_URL;
  if (spec.daily) return `/practice/?mode=words&words=${spec.words || 50}&lang=${spec.lang || "en"}-1k&daily=${encodeURIComponent(spec.id)}`;
  if (spec.yearly) { const t = yearText(new Date().getUTCFullYear()); if (t) return `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(t.id)}`; }
  if (spec.list === "quote") return `/practice/?mode=quote&quote=${spec.bucket}`;
  if (spec.list === "dialogue") return `/practice/?mode=dialogue&dialogue=${spec.bucket}`;
  if (spec.list === "song") return "/songs/";
  if (spec.list === "fact") return "/facts/";
  return spec.mode === "time"
    ? `/practice/?mode=time&duration=${spec.duration}`
    : `/practice/?mode=words&words=${spec.words}`;
}

/* The frozen quotes, for a run on a quote's own board: boardSpec knows
   such a board only once they are registered. */
export async function readyQuoteBoards() {
  if (!hasRankedQuotes()) useRankedQuotes((await import("../engine/ranked-quotes.js")).default);
}

/* createRankedRun({ board, stage, hintEl })
   -> null when `board` is not a board (the page then ignores ?ranked=),
      or the controller practice-boot.js drives:
        applyState(state)        fixes mode, length and word list
        engineConfig()           the settings every ranked run uses
        nextText()               Promise<string | null>: the text, once a
                                 ticket is in hand; null when this person
                                 cannot play ranked here (the panel says
                                 why). A refused ticket is said on the
                                 panel, with Try again.
        started(engine)          the run is on the surface
        decorateResults(el, r, { stopped, place })
                                 the board's line on the results card,
                                 which posts the run
        adopt(ticket, text)      a run typed on a ticket got elsewhere

   `quiet` (release 87, pages/qualifying-run.js): a test on the main
   page that had a board's exact settings, typed on that board's text
   from a ticket got beforehand. Only its card is wanted: no panel is
   made, and the card's next button keeps its own words, since the
   next test is ranked only if it qualifies too. */
export function createRankedRun({ board, stage, hintEl, quiet = false } = {}) {
  const spec = boardSpec(board);
  if (!spec) return null;
  /* Play (nav-current.js, playAddress) brings this kind again: a run the
     person chose that draws a new text each time. Not a text fixed for
     a day, a week, or a year, the weekly hour, or one quote's own board,
     which would bring the same text back. */
  if (!quiet && !spec.daily && !spec.weekly && !spec.yearly && !spec.hour && !isQuoteBoard(board)) { try { localStorage.setItem(PLAY_KEY, board); } catch { /* no storage */ } }
  /* The weekly hour (release 63; lb/hour.js): its other run is the same
     text unranked, and its board is its own page. */
  const ordinaryLabel = spec.hour ? "Type it unranked" : "Ordinary test";
  /* A run in a competition (plans/competing.md, release 5): a quote's own
     board, asked for with the competition's code in the address. Its
     ticket puts the person in and says which texts are typed; See the
     board leads to the competition, and the card's first action to the
     next text not typed yet. */
  const comp = (() => { try { return (isQuoteBoard(board) && normalizeInvite(new URLSearchParams(location.search).get("comp"))) || ""; } catch { return ""; } })();
  const compPage = comp ? `/d/${encodeURIComponent(comp)}` : "";
  const nextInComp = () => {
    const c = ticket && ticket.comp;
    if (!c || !Array.isArray(c.texts)) return "";
    const id = c.texts.find((t) => t !== board && !(c.best && Number(c.best[t]) > 0));
    return id ? `/practice/?ranked=${encodeURIComponent(id)}&comp=${encodeURIComponent(comp)}` : "";
  };
  const boardLink = spec.hour ? "/weekly-hour/" : compPage || `/leaderboards/?board=${encodeURIComponent(board)}`;

  let ticket = null;        // the response of POST /lb/ticket for the run on screen
  let text = "";            // rankedText(board, ticket.seed)
  let account = null;       // the account module, once loaded
  let api = null;           // net/lb-api.js, once loaded
  let userId = null;        // the signed-in account's id, for the posting switch's copy

  /* The panel where the surface will be, shown only when there is no
     run to type: no accounts in this build, signed out, or a refused
     ticket. One title, one sentence, and the next step. One element,
     rewritten for each state, just before the surface. */
  const panel = document.createElement("section");
  panel.id = "tt-ranked";
  panel.className = "ranked-panel";
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", "tt-ranked-title");
  if (!quiet) stage.parentNode.insertBefore(panel, stage);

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
      <h2 class="ranked-panel__title" id="tt-ranked-title">Not available here</h2>
      <p class="ranked-panel__body">This is not part of this version of the site.</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-ordinary" data-start-key href="${ordinaryUrl(spec)}">Take the ordinary test</a>
      </p>`);
  }

  function paintSignedOut() {
    show(`
      <h2 class="ranked-panel__title" id="tt-ranked-title">This needs an account</h2>
      <p class="ranked-panel__body">The server replays each ranked run before it reaches a board, so it has to know whose run it is.</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-signin" href="/settings/#account-card">Sign in</a>
        <a class="btn" id="tt-ranked-ordinary" href="${ordinaryUrl(spec)}">${ordinaryLabel}</a>
      </p>`);
  }

  /* The weekly hour refused a start (release 63): it is not open, or
     this person has started their one ranked run of it. Trying again
     cannot help, so the panel offers the hour's page and the same text
     unranked. */
  function paintHourShut(note) {
    show(`
      <h2 class="ranked-panel__title" id="tt-ranked-title">${htmlEscape(boardName(board))}, ranked</h2>
      <p class="ranked-panel__body ranked-panel__note" id="tt-ranked-note" role="alert">${htmlEscape(note)}</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-hour" href="/weekly-hour/">Weekly hour</a>
        <a class="btn" id="tt-ranked-ordinary" href="${ordinaryUrl(spec)}">${ordinaryLabel}</a>
      </p>`);
  }

  /* Post my runs to the boards is off (lb/posting.js): the weekly hour
     is not started, since its one start a week would be spent on a run
     that cannot count. */
  function paintPostingOff() {
    show(`
      <h2 class="ranked-panel__title" id="tt-ranked-title">${htmlEscape(boardName(board))}, ranked</h2>
      <p class="ranked-panel__body ranked-panel__note" id="tt-ranked-note" data-reason="posting_off" role="alert">Posting to the boards is off, so the weekly hour cannot take your run.</p>
      <p class="ranked-panel__actions">
        <a class="btn btn--primary" id="tt-ranked-posting" href="${SWITCH_HREF}">Turn on posting</a>
        <a class="btn" id="tt-ranked-ordinary" href="${ordinaryUrl(spec)}">${ordinaryLabel}</a>
      </p>`);
  }

  /* A ticket the server refused (too many requests, no connection):
     why, and Try again. */
  function paintRefused(note) {
    show(`
      <h2 class="ranked-panel__title" id="tt-ranked-title">${htmlEscape(boardName(board))}, ranked</h2>
      <p class="ranked-panel__body ranked-panel__note" id="tt-ranked-note" role="alert">${htmlEscape(note)}</p>
      <p class="ranked-panel__actions">
        <button type="button" class="btn btn--primary" id="tt-ranked-start" data-start-key>Try again</button>
        <a class="btn" href="${ordinaryUrl(spec)}">${ordinaryLabel}</a>
      </p>`);
  }

  function hidePanel() {
    panel.hidden = true;
    panel.innerHTML = "";
    stage.hidden = false;
  }

  /* Signed in, signed out, or no accounts in this build. Resolved
     afresh for every run, so signing out in another tab is noticed at
     the next run rather than when the run is sent. */
  async function signedIn() {
    if (!apiTagged()) return null;
    if (!account) {
      try { account = await import("../account.js"); } catch { return false; }
    }
    const st = await account.bootAccount();
    const a = account.getAccount() || (st && st.state === "signed-in" ? st.account || null : null);
    userId = (a && a.user && a.user.id) || null;
    return !!(account.getAccount() || (st && st.state === "signed-in"));
  }

  async function loadApi() {
    if (!api) api = await import("../net/lb-api.js");
    return api;
  }

  /* A guest's ticket, in the shape a ranked ticket has: the note stands
     where the ticket does, and the token is kept for the next text. */
  async function guestTicketFor(lb) {
    const cg = await import("../lb/comp-guest.js");
    const kept = cg.guestOf(comp);
    /* The check, when the service asks for one, is drawn on the panel. */
    const box = document.createElement("div");
    box.className = "live-check";
    panel.append(box);
    const g = await cg.withCheck((check) => lb.guestTicket(comp, { board, token: kept ? kept.token : "", check }), box, (document.getElementById("tt-stage") || stage).dataset.turnstile,
      (said) => { show(`<p class="ranked-panel__status" role="status">${htmlEscape(said)}</p>`); panel.append(box); }).finally(() => box.remove());
    cg.keepGuest(comp, { token: g.token, handle: g.handle, best: g.best || {} });
    return { guest: true, ticket: g.note, token: g.token, seed: 0, board, expiresAt: g.expiresAt, lines: !!g.lines, comp: { code: comp, name: g.name, texts: g.texts, best: g.best || {} } };
  }

  /* Ask for a ticket at once and return the text. A refused ticket
     (rate limit, network) is said on the panel and the person can press
     Try again. */
  async function nextText() {
    ticket = null;
    text = "";
    /* No surface until the server's text is in: the words the page
       opened with are not this run's. */
    show(`<p class="ranked-panel__status" role="status">Starting…</p>`);
    const who = await signedIn();
    if (who === null) { paintUnavailable(); return null; }
    /* In a competition someone with no account types as a guest
       (release 6): a codename made for the visit, a ticket of the
       competition's own, and a run that counts there and nowhere else. */
    const guest = !who && !!comp;
    if (!who && !guest) { paintSignedOut(); return null; }
    if (!(await import("../social/speaks-notice.js")).mayRun(panel, stage, { id: "tt-ranked-title", plain: ordinaryUrl(spec) })) return null;
    if (spec.hour && !(await postingNow(userId))) { paintPostingOff(); return null; }
    for (let tries = 0; ; tries++) {
      if (tries) {
        const again = panel.querySelector("#tt-ranked-start");
        try { again.focus({ preventScroll: true }); } catch {}
        await new Promise((resolve) => again.addEventListener("click", resolve, { once: true }));
        again.disabled = true;
        again.textContent = "Starting…";
      }
      try {
        const lb = await loadApi();
        const t = guest ? await guestTicketFor(lb) : await lb.getTicket(board, comp);
        if (!t || t.board !== board) throw new Error("The server answered for another board.");
        ticket = t;
        /* The ticket says whether the run will be posted; an older
           service says nothing, which is on. */
        if (!guest && typeof t.posting === "boolean") rememberPosting(userId, t.posting);
        /* A language's board, or the code board: its frozen words,
           loaded once; a quote board: the frozen quotes. */
        const words = spec.list === "code" ? `code-${spec.code}` : spec.lang;
        if (words && !hasRankedWords(words)) {
          const m = await import(`../engine/ranked-words/${words}.js`);
          useRankedWords(words, m.default);
        }
        if (spec.list === "quote" && !hasRankedQuotes()) {
          const m = await import("../engine/ranked-quotes.js");
          useRankedQuotes(m.default);
        }
        if (spec.list === "dialogue" && !hasRankedDialogue()) {
          const m = await import("../engine/ranked-dialogue.js");
          useRankedDialogue(m.default);
        }
        if (spec.list === "song" && !hasRankedSongs()) {
          const m = await import("../engine/ranked-songs.js");
          useRankedSongs(m.default);
        }
        if (spec.list === "fact" && !hasRankedFacts(spec.batch)) {
          const m = await import(`../engine/ranked-facts/${spec.batch}.js`);
          useRankedFacts(spec.batch, m.default);
        }
        if (spec.list === "passage" && !hasRankedPassages()) {
          const m = await import("../engine/ranked-passages.js");
          useRankedPassages(m.default);
        }
        text = rankedText(board, t.seed);
        if (board === "daily" && userId) duelPeek = peekDuel();
        /* A quote's length is known only now. */
        if (stateRef && spec.mode === "words") stateRef.words = text.split(" ").length;
        hidePanel();
        /* The text of the year from 2027 is drawn as its paragraphs
           (release 275): the engine joins them with one space, which is
           `text` exactly, so the run and the server's replay agree. */
        const paras = spec.yearly ? yearParagraphs(t.seed) : null;
        if (paras && paras.length > 1 && paras.join(" ") === text) return paras;
        return text;
      } catch (err) {
        if (err && err.code === "unauthenticated") { paintSignedOut(); return null; }
        /* The weekly hour: shut, or its one start is spent, and Try
           again cannot help. */
        if (err && (err.code === "hour_closed" || err.code === "hour_typed")) { paintHourShut(errorText(err)); return null; }
        if (err && err.code === "posting_off") { rememberPosting(userId, false); paintPostingOff(); return null; }
        paintRefused(errorText(err));
      }
    }
  }

  /* The run is on the surface. Pause, the word-list picker, the
     punctuation and numbers switches and Auto are taken off the bar:
     each would either change the test or end in a run the server
     refuses. The banner says what kind of run this is, so nobody
     mistakes it for their usual settings. */
  function started() {
    for (const id of ["tt-bar-pause", "tt-live-pause", "tt-wordlist-pick", "tt-punct", "tt-nums", "tt-autoadvance"]) {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    }
    document.body.classList.add("is-ranked");
  }

  /* Is there a duel of the day to type? Null when it cannot be told. */
  let duelPeek = null;
  const peekDuel = () => import("../net/inbox-api.js").then((m) => m.peekDailyDuel()).catch(() => null);

  let stateRef = null;
  function applyState(state) {
    stateRef = state;
    state.mode = spec.mode;
    state.duration = spec.duration || 30;
    state.words = spec.yearly ? (((yearText(new Date().getUTCFullYear()) || {}).text || "").split(/[ \n]/).length || 50) : spec.words || 50;
    state.language = spec.list === "code" ? `code-${spec.code}` : spec.lang ? `${spec.lang}-1k` : "en-1k";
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

  /* The ranked settings, and the board's rule for accented letters
     (ranked.js boardPlainLetters), which the replay on the server reads;
     and whether typing lines up at each space, which the run's ticket
     says (engine/word-line.js). */
  const engineConfig = () => ({ ...RANKED_ENGINE, lineUp: !!(ticket && ticket.lines), plainLetters: boardPlainLetters(board) });

  /* Race the run just above (release 2): its recording from the board,
     opened on /r/ with the race begun, as a board's Race opens it
     (pages/leaderboards-boot.js, openProof). A refusal is said through
     `say`, and the button can be pressed again. Kept out of
     decorateResults, which draws the card without waiting on the
     network. */
  async function raceAbove(btn, who, say) {
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      const lb = await loadApi();
      const proof = await lb.getProof(board, who.handle, who.period);
      location.assign((await watchUrl(proof, location.origin)).replace("/r/?", "/r/?race=1&"));
    } catch (err) {
      btn.disabled = false;
      say(errorText(err));
    }
  }

  /* The results card of a ranked run (plans/boards.md, L10; "Runs post
     themselves", 23 November 2026). Its verdict is what became of it, in
     the verdict's place under the speed (the owner, December 22, 2026):
     "Posting to the 15-second board…", then "1st this week. Verified on
     the 15-second board.", or why it was refused. What it did to the
     rating, and its exact time, are one quiet line under the figures.
     Both have their room from the first paint, so nothing on the card
     moves when the answer comes. The card is drawn before anything is
     sent, and never waits on the network.

     `place` is the card's (practice-boot.js, rankedPlace):
       put({ verdict, note, lead })  the two live nodes and the setup line
       source(html)                  a row in Details, under This run
       also(item)                    a choice in the Share sheet */
  function decorateResults(resultsEl, r, { stopped, place } = {}) {
    if (!resultsEl || !place) return;
    const box = document.createElement("div");
    box.className = "ranked-place";
    box.id = "tt-ranked-result";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Leaderboard");
    const verdict = document.createElement("p");
    verdict.className = "ranked-place__verdict";
    verdict.id = "tt-ranked-verdict";
    box.append(verdict);
    const check = ticket ? preflight({ board, text, result: r, stopped, expiresAt: ticket.expiresAt, lines: !!ticket.lines }) : null;
    const posting = !!check && check.ok && ticket.posting !== false;
    /* The answer, when it came before the card (judge): the card is drawn
       with it, and no room is kept for what is known. */
    const known = (posting && (posts.get(ticket.ticket) || {}).out) || null;
    if (!check) verdictHtml(verdict, "This run has no ticket, so it was not posted.");
    else if (check.ok && ticket.posting === false) {
      /* Post my runs to the boards is off: one quiet line, and nothing
         is sent. */
      verdict.dataset.state = "off";
      verdict.dataset.reason = "posting_off";
      verdict.innerHTML = offHtml(htmlEscape);
    } else if (!check.ok) {
      verdict.dataset.reason = check.reason;
      const why = check.ruled ? ruleNote(check) : check.reason === "ticket_expired" ? `Not posted. ${check.text}` : r && r.uncounted ? earnedNothing(`Not posted: ${inUnit(check.text, speedUnit())}`) : `Not posted: ${inUnit(check.text, speedUnit())}`;
      verdictHtml(verdict, why);
    } else {
      verdict.setAttribute("role", "status");
      verdict.dataset.state = "posting";
      const to = spec.hour ? "the weekly hour" : ticket.guest ? ticket.comp.name : boardPhrase(board);
      verdictHtml(verdict, `Posting to ${to}…`);
      /* The longest it will ordinarily say, out of sight, holds the room. */
      if (!spec.hour && !known) box.append(roomFor(`Your best this week is still faster: ${speedText(Number.isFinite(r._wpmExact) ? r._wpmExact : r.wpm, speedUnit())}, 1st. Verified on ${to}.`));
    }
    /* The line under the figures, only where the board will have one: a
       rated board's points, and the exact time of a run its clock did not
       end. */
    let note = null, line = null;
    if (posting && !spec.hour && (known ? known.rating || known.took || known.above : kindOf(board) || !spec.duration)) {
      note = document.createElement("div");
      note.className = "ranked-place ranked-place--note";
      line = document.createElement("p");
      line.className = "ranked-place__note";
      line.id = "tt-ranked-rating";
      const room = document.createElement("p");
      room.className = "ranked-place__note ranked-place__room";
      room.setAttribute("aria-hidden", "true");
      room.innerHTML = noteHtml(kindOf(board) ? "+80 to your rating, your 28th best run." : "", spec.duration ? "" : `Your time: ${exactTime(Number(r.ms) || 0)}.`, aboveLine({ handle: "CrimsonCurrent729", wpm: 9.99 }, 0, speedUnit()));
      note.append(line, ...(known ? [] : [room]));
    }
    /* A test on the main page that the board reads by its own rule: its
       figures, and why they are not the card's, under that line. */
    if (posting && check.ruled) {
      const p = document.createElement("p");
      p.className = "ranked-result__rule";
      p.textContent = ruleNote(check, (n) => speedText(n, speedUnit()), wholeAccuracy);
      const both = document.createElement("div");
      both.append(...(note ? [note] : []), p);
      note = both;
    }
    place.put({ verdict: box, note, lead: `Ranked · ${label}` });
    /* A long fact's source, in Details, where every source is. */
    const fact = rankedFactOf(board, text);
    if (fact) place.source(`<p class="results__note" id="tt-ranked-source"><a href="${htmlEscape(fact.source.url)}" rel="noopener">${htmlEscape(fact.source.title)}</a>, ${htmlEscape(fact.source.publisher)}. The fact is in this site's own words.</p>`);

    const actions = resultsEl.querySelector(".results__actions");
    /* See the board, on the second line of the buttons, after the two main
       ones in the document too, so Tab goes as the eye does. */
    if (actions) {
      const a = document.createElement("a");
      a.className = "btn results__btn";
      a.id = "tt-ranked-board";
      a.href = boardLink;
      a.innerHTML = `${icon("trophy")}<span class="results__btn-label">${spec.hour ? "Weekly hour" : "See the board"}</span>`;
      actions.append(a);
    }

    /* Race, beside See the board (release 2): the recording of the run
       just above, on the same text, as a board's Race does it
       (pages/leaderboards-boot.js, openProof): practice, sent to no
       board. Only when the answer came before the card, so that no
       button arrives late and moves the others. A presses it
       (shortcuts.js). */
    if (actions && known && known.above && !quiet) {
      const who = known.above;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn results__btn";
      b.id = "tt-ranked-race";
      b.setAttribute("aria-keyshortcuts", "A");
      b.innerHTML = `${icon("flag")}<span class="results__btn-label">Race ${htmlEscape(who.handle)}</span>`;
      b.addEventListener("click", () => { raceAbove(b, who, (said) => { if (line) line.innerHTML = noteHtml(known.rating, known.took, said); }); });
      actions.append(b);
    }

    /* A daily result to share (release 56; share/daily-share.js): a
       finished Daily, posted or not, has the picture of its day among the
       ways to share it (the card has one Share, since December 22, 2026).
       The day is the one whose text was typed, found from the ticket's
       seed (a run begun before midnight UTC ends after it), else today.
       The speed is the one the card shows, from the run's exact speed. */
    if (spec.daily && !stopped && r && !r.failed) {
      const now = Date.now();
      const day = (ticket && [todayUtc(now), todayUtc(now - 86400000)].find((d) => dailySeed(d) === ticket.seed)) || todayUtc(now);
      const shown = ticket;
      import("../share/daily-share.js")
        .then((m) => {
          if (ticket !== shown || resultsEl.hidden || !box.isConnected) return;
          const made = m.paintDaily({ result: r, board, day, lang: spec.lang ? dailyLanguage(board) : null, speed: speedText(Number.isFinite(r._wpmExact) ? r._wpmExact : r.wpm, speedUnit()), returnTo: resultsEl.querySelector("#tt-share") });
          if (made) place.also(made.item);
        })
        .catch(() => {});
    }

    /* Today's duel (release 418; plans/duels-and-live-races.md, D7): after
       a run of the English daily text, signed in, one quiet button to the
       duel of the day, beside See the board, until it has been typed, and
       only when someone else's run is there to race. It asks only whether it
       has (GET /duels/daily?peek=1), and chooses no opponent. Asked when the
       run's text came (nextText), so the button is there with the card. */
    if (board === "daily" && !quiet && !stopped && r && !r.failed && apiTagged() && userId) {
      (duelPeek || peekDuel())
        .then((d) => {
          if (!d || d.typed || d.none || !box.isConnected || !actions || actions.querySelector("#tt-ranked-duel")) return;
          const a = document.createElement("a");
          a.className = "btn results__btn";
          a.id = "tt-ranked-duel";
          a.href = "/practice/?dailyduel=1";
          a.innerHTML = `${icon("swords")}<span class="results__btn-label">Type today's duel</span>`;
          actions.append(a);
        });
      duelPeek = null;
    }

    /* The card's first action restarts the same mode; here that is a
       new ranked run with a new ticket, and it says so. It keeps Enter
       and its weight. */
    const nextBtn = actions && actions.querySelector(".btn--primary");
    const next = nextBtn && nextBtn.querySelector(".results__btn-label");
    if (next && /Next test/.test(next.textContent) && !spec.hour && !quiet) {
      /* "Next run", at every width: the card's lead already says Ranked
         run, and the longer "Another ranked run" broke onto two lines
         beside Share (the owner, 23 November 2026: "It needs to stay one
         line only"; "poor alignment here"). Its name for a screen reader
         starts with the words it shows. */
      next.textContent = "Next run";
      nextBtn.setAttribute("aria-label", "Next run, a new ranked run");
      nextBtn.dataset.tip = "A new ranked run, on a new text from the server.";
    }
    /* In a competition the first action is the next text not typed yet;
       with every text typed it stays, and types this one again. */
    const onward = !quiet && nextInComp();
    if (onward && nextBtn && next) {
      next.textContent = "Next text";
      nextBtn.setAttribute("aria-label", "Next text");
      delete nextBtn.dataset.tip;
      nextBtn.removeAttribute("onclick");
      nextBtn.addEventListener("click", () => { location.assign(onward); });
    }
    if (!check || !check.ok || ticket.posting === false) return;
    const say = (o) => {
      if (r.uncounted && o.state === "refused") o = { ...o, text: earnedNothing(o.text) };
      if (o.reason === "posting_off") verdict.innerHTML = offHtml(htmlEscape);
      else verdictHtml(verdict, o.text, o);
      verdict.dataset.state = o.state;
      if (o.state === "posted" || o.state === "refused") verdict.dataset.accepted = o.state === "posted" ? "1" : "0";
      if (o.reason) verdict.dataset.reason = o.reason;
      if (o.rank) verdict.dataset.rank = String(o.rank);
      /* What it did to the rating, "+14 to your rating, your 12th best
         run" (plans/race-and-replay-polish.md, S1), and its exact time. */
      if (line) line.innerHTML = noteHtml(o.rating, o.took, o.above && o.above.line);
      if (!verdict.isConnected) return;
      /* First on the board with this run: fireworks over the card (the
         owner, 23 November 2026: "if a user gets first on the
         leaderboard fireworks should go off on the results screen"),
         under the same rules as a new best's (fx/best-fireworks.js):
         never with less motion, never if turned off in Settings. */
      if (o.top && !verdict.dataset.top) {
        verdict.dataset.top = "1";
        celebrateBest({ prefs: ((getActive() || {}).preferences) || null, deed: { place: 1 } }).catch(() => {});
      }
    };
    /* "Posting…" shows only while there is no answer. */
    if (known) say(known);
    else post({ ticket: ticket.ticket, log: check.log, claimed: check.claimed, board, layout: r && r.layout }, say)
      .then(say);
  }

  /* The verdict, in its two lines: what happened, then where, or what
     would do better. The place is in bold, and first place in gold
     (December 12, 2026). Verified, the badge beside the word and never
     alone, links to what the word means (guide, How ranking works). */
  function verdictHtml(el, text, o = {}) {
    const cut = /^(.+?[.…]) (.+)$/.exec(text);
    const head = document.createElement("span"), place = o.state === "posted" && o.rank ? ordinal(o.rank) : "";
    head.className = "ranked-place__head";
    const safe = htmlEscape(cut ? cut[1] : text);
    head.innerHTML = place && safe.includes(place) ? safe.replace(place, `<strong class="ranked-result__place${o.rank === 1 ? " is-first" : ""}">${place}</strong>`) : safe;
    el.replaceChildren(head);
    if (!cut) return;
    const rest = document.createElement("span");
    rest.className = "ranked-place__rest";
    if (o.verified && cut[2].startsWith("Verified ")) rest.append(verifiedMark(), cut[2].slice("Verified".length));
    else rest.textContent = cut[2];
    el.append(" ", rest);
  }
  /* Each sentence whole on a line of its own where both do not fit. */
  const noteHtml = (...said) => said.filter(Boolean).map((t) => `<span>${htmlEscape(t)}</span>`).join(" ");
  function roomFor(text) {
    const p = document.createElement("p");
    p.className = "ranked-place__verdict ranked-place__room";
    p.setAttribute("aria-hidden", "true");
    verdictHtml(p, text);
    return p;
  }

  /* The period a verdict speaks of: this week on a test's board (the
     board opens on it), today on a daily board, the year on the year's
     board. An older service answers without windows. */
  function shownWindow(res) {
    const list = Array.isArray(res.windows) ? res.windows : [];
    return list.find((w) => w.window === "week") || list[0] || { period: res.period, rank: res.rank, best: res.best, improved: res.improved };
  }

  /* "this week", "today", "this year"; a period that has closed since
     the run began (a Daily begun before midnight UTC): "on the board of
     November 22, 2026". */
  const WHEN = { week: "this week", day: "today", year: "this year", month: "this month", season: "this season", all: "of all time" };
  function whenOf(period) {
    const win = windowOf(period);
    if (win === "all") return WHEN.all;
    return win && periodOf(win, Date.now()) === period ? WHEN[win] : `on ${periodPhrase(period)}`;
  }

  /* What the server said, as the card's line. */
  function outcomeOf(res) {
    if (!res) return { state: "refused", text: notPosted(WHY.no_answer) };
    /* In the person's speed unit (util/speed-unit.js); the board keeps wpm. */
    const unit = speedUnit();
    /* Turned off on another device since this ticket was given. */
    if (!res.accepted && res.reason === "posting_off") {
      rememberPosting(userId, false);
      return { state: "refused", reason: res.reason, text: OFF_TEXT };
    }
    if (!res.accepted) {
      return { state: "refused", reason: res.reason, text: notPosted(inUnit(reasonText(res.reason), unit), spec.hour ? "" : NEXT_RUN) };
    }
    /* A very fast run waits for the owner's review (release 246). */
    if (res.pending) return { state: "posted", reason: "pending", text: PENDING_TEXT };
    /* A run the server replayed and accepted on a rated board is
       Verified (rating plan, P3): its numbers are the server's own. A run
       that waits for review is not yet. */
    const verified = !!kindOf(board);
    const wpm = (n) => speedText(n, unit);
    /* The weekly hour gives no place until it closes (release 63). */
    if (spec.hour) {
      const closes = Date.parse(res.hour && res.hour.closesAt);
      const when = Number.isFinite(closes) ? ` at ${localTime(closes)}, your time` : "";
      return { state: "posted", verified, text: `Posted to the weekly hour. The results appear when the hour closes${when}.` };
    }
    const w = shownWindow(res);
    const when = whenOf(w.period);
    const best = w.best || res.best || {};
    const place = w.rank ? ordinal(w.rank) : "";
    /* The run's exact time, as the service counted it; a timed board's is
       its clock. */
    const ms = Number((res.computed || {}).ms);
    const took = !spec.duration && ms > 0 ? `Your time: ${exactTime(ms)}.` : "";
    const where = `${verified ? "Verified" : "Posted"} ${verified ? "on" : "to"} ${boardPhrase(board)}.`;
    /* The run just above on that board (release 2): who, by how much,
       and the period its recording is kept under, for Race. */
    const line = aboveLine(w.above, best.wpm, unit);
    const above = line ? { handle: w.above.handle, period: w.period, line } : null;
    if (w.improved) return { state: "posted", verified, rank: w.rank, top: w.rank === 1, took, above, text: `${place} ${when}. ${where}` };
    return { state: "posted", verified, rank: w.rank, took, above, text: `Your best ${when} is still faster: ${wpm(best.wpm)}, ${place}. ${where}` };
  }

  /* What the service said of a guest's run: its place in the
     competition, or why it was not counted. */
  function guestOutcome(res) {
    if (!res) return { state: "refused", text: notPosted(WHY.no_answer) };
    if (!res.accepted) return { state: "refused", reason: res.reason, text: notPosted(inUnit(reasonText(res.reason), speedUnit())) };
    const c = res.comp || {}, ms = Number((res.computed || {}).ms);
    return { state: "posted", rank: c.place, top: c.place === 1, took: ms > 0 ? `Your time: ${exactTime(ms)}.` : "", text: `${ordinal(c.place)} of ${c.of}.` };
  }

  /* Whether a finished run counts, for what it earns (engine/paid.js):
     `done(true)` when this browser's check or the service says it does
     not, for a reason of that list. The run is posted here, before its
     card is drawn, and `done` waits for the answer a second at most; it
     is called once, at once when there is nothing to wait for, when the
     post itself has to wait, or when the page needs it (settleNow). */
  let settle = null;
  function judge(r, { stopped, layout } = {}, done) {
    const check = ticket ? preflight({ board, text, result: r, stopped, expiresAt: ticket.expiresAt, lines: !!ticket.lines }) : null;
    if (!check || !check.ok || ticket.posting === false) { done(!!check && !check.ok && uncounted(check.reason)); return; }
    let timer = 0;
    const end = (no) => { if (settle !== now) return; settle = null; clearTimeout(timer); done(no); };
    const now = () => end(false);
    settle = now;
    timer = setTimeout(now, ANSWER_MS);
    post({ ticket: ticket.ticket, log: check.log, claimed: check.claimed, board, layout: (r && r.layout) || layout, ...(ticket.guest ? { guest: ticket.token } : {}) }, now)
      .then((o) => end(!!o && o.state === "refused" && uncounted(o.reason)), now);
  }
  const settleNow = () => { if (settle) settle(); };
  const waiting = () => !!settle;

  /* Send one run, once (posts, below). `onWait` hears what the card
     says while it waits: no connection, or too many requests. */
  function post(body, onWait) {
    if (posts.has(body.ticket)) {
      const was = posts.get(body.ticket);
      was.waits.push(onWait);
      if (was.last) onWait(was.last);
      return was.go;
    }
    const sent = { waits: [onWait], last: null, go: null, out: null };
    onWait = (o) => { sent.last = o; for (const f of sent.waits) f(o); };
    const answered = (o) => { sent.last = null; sent.out = o; return o; };
    const online = () => new Promise((resolve) => window.addEventListener("online", resolve, { once: true }));
    const go = (async () => {
      let slowed = false;
      for (;;) {
        if (navigator.onLine === false) {
          onWait({ state: "waiting", reason: "offline", text: "Not posted yet: there is no connection. It posts when the connection returns." });
          await online();
        }
        try {
          const lb = await loadApi();
          /* A guest's run goes to its competition and nowhere else. */
          if (body.guest) {
            const got = await lb.guestRun(comp, { token: body.guest, note: body.ticket, log: body.log });
            if (got && got.accepted && got.comp) (await import("../lb/comp-guest.js")).keepGuest(comp, { best: got.comp.best || {} });
            return guestOutcome(got);
          }
          const res = await lb.submitRun(body);
          const out = outcomeOf(res);
          /* The board's spread has this run in it now, and the line on
             another card leaves your own entry out (lb/percentile.js). */
          if (out.state === "posted") rememberOwn(userId, board, res.windows);
          /* The rated run's line (S1): what it added to the rating. */
          if (out.state === "posted" && res && res.rating) out.rating = ratingRunLine(res.rating);
          /* Whoever has just earned a rating meets the card on Compete's
             page at once (pages/compete-stand.js keeps this note of the
             last visit; a note already there for this person stands). */
          if (out.state === "posted" && res && res.rating && Number(res.rating.points) > 0 && userId) {
            try {
              const n = JSON.parse(localStorage.getItem("gt:stand") || "null");
              if (!n || n.id !== userId) localStorage.setItem("gt:stand", JSON.stringify({ id: userId, kind: "plain" }));
            } catch { /* no storage */ }
          }
          return out;
        } catch (err) {
          const code = err && err.code;
          /* Gone offline on the way: wait for the connection. Online
             but unanswered, the service is down, and the card says so. */
          if (err && err.offline && navigator.onLine === false) continue;
          if (code === "rate_limited" && !slowed) {
            slowed = true;
            onWait({ state: "waiting", reason: code, text: "Not posted yet: too many requests just now. It is sent again in a minute." });
            await new Promise((resolve) => setTimeout(resolve, 60000));
            continue;
          }
          if (err && err.offline) return { state: "refused", reason: "offline", text: notPosted(WHY.offline) };
          return { state: "refused", reason: code, text: `Not posted. ${errorText(err)}` };
        }
      }
    })();
    sent.go = go.then(answered);
    posts.set(body.ticket, sent);
    return sent.go;
  }

  /* The board as the caption under the text names it: "60 seconds",
     "Daily", "Daily, Polish", "Text of the year". */
  const label = spec.lang ? `${boardName(board, "short")}, ${dailyLanguage(board)}` : boardName(board, "short");

  /* Release 87: the ticket and text of a qualifying run. */
  function adopt(t, txt) { ticket = t; text = txt; }

  return { board, spec, label, applyState, engineConfig, nextText, started, judge, settleNow, waiting, decorateResults, adopt };
}

export default { createRankedRun };
