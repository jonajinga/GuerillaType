/* A duel on the practice page: /practice/?duel=<id> (release 35;
   plans/boards.md, R7 and R8).

   Loaded by practice-boot.js only when the address asks for a duel, in
   place of pages/ranked-run.js, and driven by the same few hooks: the
   text comes from the account service, the settings are the default
   ones a ranked run uses, Pause is off, and the results card gets one
   block of its own.

   The text is a fresh one the account service picked when the duel
   began (a seed for engine/ranked.js on the duel's board), the same for
   both, or, for a duel on a friend's run of a quote (release 41b, Duel
   on this text), that quote, from its own board. Each types it once: the first run typed to the end is sent as
   its keystroke log, which the service replays to find the numbers it
   keeps (workers/api/src/social/duels.ts). Typing the duel is the
   choice to send it, so the card sends it at once and says so. A run
   stopped or left short is not sent, and the duel can be typed again.

   Signed out, or in a build without accounts, nothing is asked: the
   panel says what a duel needs. */

import { rankedText } from "../engine/ranked.js";
import { verifyRun } from "../engine/verify.js";
import { encodeLog, toBase64Url } from "../share/codec.js";
import { RANKED_ENGINE } from "../lb/boards.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { htmlEscape } from "../util/dom.js";

const apiTagged = () => !!document.querySelector('meta[name="gt-api"]');
const DUEL_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
/* What keeps a run from counting (workers/api/src/social/duels.ts). */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed"]);

export function createDuelRun({ id, stage, hintEl } = {}) {
  let duel = null;
  let text = "";
  let account = null;
  let api = null;
  let stateRef = null;

  const panel = document.createElement("section");
  panel.id = "tt-duel";
  panel.className = "ranked-panel";
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", "tt-duel-title");
  stage.parentNode.insertBefore(panel, stage);

  function show(title, body, actions = "") {
    panel.innerHTML = `
      ${title ? `<h2 class="ranked-panel__title" id="tt-duel-title">${htmlEscape(title)}</h2>` : ""}
      <p class="ranked-panel__body" id="tt-duel-note">${htmlEscape(body)}</p>
      ${actions ? `<p class="ranked-panel__actions">${actions}</p>` : ""}`;
    panel.hidden = false;
    stage.hidden = true;
    if (hintEl) hintEl.textContent = "";
  }
  const inboxLink = `<a class="btn btn--primary" href="/you/inbox/">Open your inbox</a>`;

  async function signedIn() {
    if (!apiTagged()) return null;
    if (!account) {
      try { account = await import("../account.js"); } catch { return false; }
    }
    const st = await account.bootAccount();
    return !!(account.getAccount() || (st && st.state === "signed-in"));
  }
  const loadApi = async () => (api ||= await import("../net/inbox-api.js"));

  async function nextText() {
    duel = null;
    text = "";
    show("", "Starting…");
    const who = await signedIn();
    if (who === null) { show("Duels are not available here", "Duels are not part of this version of the site.", `<a class="btn btn--primary" href="/practice/">Take a test</a>`); return null; }
    if (!who) { show("Duels need an account", "A duel is between two friends, so the site has to know who is who.", `<a class="btn btn--primary" href="/you/account/">Sign in</a>`); return null; }
    if (!DUEL_ID_RE.test(String(id || ""))) { show("This duel is gone", "Its link is not one the site made.", inboxLink); return null; }
    let d;
    try {
      const m = await loadApi();
      d = await m.getDuel(id);
    } catch (e) {
      const m = await loadApi();
      if (e && e.status === 404 && !m.notReady(e)) show("This duel is gone", "It was deleted, or one of you blocked the other.", inboxLink);
      else show("Duel", m.inboxErrorText(e), `<button type="button" class="btn btn--primary" onclick="location.reload()">Try again</button>`);
      return null;
    }
    duel = d;
    if (!d.open) {
      if (d.mine) show("You have typed this duel", d.theirs ? resultText(d) : `Its result reaches your inbox once ${d.with || "your friend"} has typed it.`, inboxLink);
      else show("This duel has ended", "A duel stays open for 24 hours.", inboxLink);
      return null;
    }
    /* A duel on a quote's own board (release 41b, Duel on this text):
       its text is the frozen quote, loaded first. */
    if (/^q-/.test(String(d.board || ""))) {
      const ok = await import("../lb/quote-board.js").then((m) => m.loadQuoteBoards()).catch(() => false);
      if (!ok) { show("Duel", "The duel's text did not load. Check your connection and try again.", `<button type="button" class="btn btn--primary" onclick="location.reload()">Try again</button>`); return null; }
    }
    try { text = rankedText(d.board, d.seed); }
    catch { show("This duel is gone", "Its text is not one this version of the site has.", inboxLink); return null; }
    if (stateRef) stateRef.words = text.split(" ").length;
    panel.hidden = true;
    panel.innerHTML = "";
    stage.hidden = false;
    return text;
  }

  function started() {
    for (const el of ["tt-pause", "tt-wordlist-pick", "tt-punct", "tt-nums", "tt-autoadvance"]) {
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

  const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
  function resultText(d) {
    const mine = Number(d.mine && d.mine.wpm) || 0, theirs = Number(d.theirs && d.theirs.wpm) || 0;
    const them = d.with || "your friend";
    const gap = Math.abs(mine - theirs);
    const verdict = gap < 0.005 ? "A tie." : mine > theirs ? `You won by ${speed(gap)}.` : `${d.with || "Your friend"} won by ${speed(gap)}.`;
    return `You typed ${speed(mine)}, ${them} ${speed(theirs)}. ${verdict}`;
  }

  /* The card: a line that says what happened to the run. */
  function decorateResults(resultsEl, r, { stopped } = {}) {
    if (!resultsEl || !duel) return;
    const head = resultsEl.querySelector(".results__head");
    const box = document.createElement("section");
    box.className = "ranked-result";
    box.id = "tt-duel-result";
    box.setAttribute("aria-label", "Duel");
    const eyebrow = `<p class="ranked-result__eyebrow">${htmlEscape(duel.with ? `Duel with ${duel.with}` : "Duel")}</p>`;
    const keylog = Array.isArray(r && r.keylog) ? r.keylog : [];
    const v = verifyRun({ target: text, log: keylog, board: duel.board });
    const bad = stopped || v.flags.some((f) => REFUSED.has(f) || f.startsWith("bot_"));
    box.innerHTML = `${eyebrow}<p class="ranked-result__verdict" id="tt-duel-verdict" role="status"></p>`;
    if (head) head.parentNode.insertBefore(box, head);
    else resultsEl.prepend(box);
    const verdict = box.querySelector("#tt-duel-verdict");
    if (bad) {
      verdict.textContent = "Not sent: only a run typed to the end counts. Type it again.";
      return;
    }
    verdict.textContent = "Sending…";
    (async () => {
      try {
        const m = await loadApi();
        const d = await m.sendDuelRun(duel.id, toBase64Url(encodeLog(keylog, { quantum: 1 })));
        duel = d;
        verdict.textContent = d.theirs ? `Sent. ${resultText(d)}` : `Sent. Its result reaches your inbox once ${d.with || "your friend"} has typed it.`;
        verdict.dataset.sent = "1";
      } catch (e) {
        const m = await loadApi();
        verdict.textContent = e && e.code === "refused" ? `Not sent: ${e.message}` : m.inboxErrorText(e);
      }
    })();
  }

  return {
    board: null, label: "Duel",
    get caption() { return duel && duel.with ? `Duel with ${duel.with}` : "Duel"; },
    applyState, engineConfig: () => RANKED_ENGINE, nextText, started, decorateResults,
  };
}

export default { createDuelRun };
