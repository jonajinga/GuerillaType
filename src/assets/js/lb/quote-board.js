/* A board for every quote (release 37; plans/boards.md, Q1 to Q3).

   Each quote of the frozen list the quote boards draw from
   (engine/ranked-quotes.js: the quotes typed with the plain keys) has a
   top ten of its own, whose board id is the quote's id. It opens from
   the quote's More in the reader and from the More of its results card.
   A run of the quote is checked as a ranked run is: the account service
   builds the text again (the quote itself, fixed for good), replays the
   keystrokes and compares its own numbers with the card's. Since release
   246 a run needs a ticket, as a ranked run does: armQuoteTicket asks for
   one when the quote is shown, signed in with posting on, so the ticket
   is older than the run, and keeps one fresh while the page waits. A run the board would take posts itself
   when it ends, with no press (release of November 24, 2026; the owner,
   23 November 2026: "Any qualifying run should be automatically
   posted"), and the card says where it went.

   Accounts-on builds only: every function here first checks the gt-api
   tag, so a build without accounts offers nothing and loads none of the
   account code. Nothing is offered until the account service has
   answered for the quote's board, so while the live service is one from
   before release 37 (it answers "no such board"), the site shows no
   quote board at all, as release 31's Play button waits for its board. */

import { QUOTE_BOARD_RE, isQuoteBoard, useRankedQuotes, hasRankedQuotes, rankedText, windowOf, periodOf, RANKED_LINES_FROM } from "../engine/ranked.js";
import { preflight, reasonText, errorText, ordinal, periodPhrase, ruleNote, PENDING_TEXT } from "./boards.js";
import { icon } from "../util/icons.js";
import { verifiedMark } from "./verified.js";
import { speedUnit, speedText, inUnit } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
import { OFF_TEXT, offHtml, postingNow, rememberPosting } from "./posting.js";
import { htmlEscape } from "../util/dom.js";

const apiTagged = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');

/* The address of a quote's board on the leaderboards page. */
export const quoteBoardHref = (id) => `/leaderboards/?board=${encodeURIComponent(id)}`;

/* The frozen quotes, loaded once, only when a quote's board is asked for. */
let quotesLoad = null;
export function loadQuoteBoards() {
  if (hasRankedQuotes()) return Promise.resolve(true);
  if (!quotesLoad) {
    quotesLoad = import("../engine/ranked-quotes.js")
      .then((m) => { useRankedQuotes(m.default); return true; })
      .catch(() => { quotesLoad = null; return false; });
  }
  return quotesLoad;
}

/* The quote's board as the service sends it (GET /lb/:board), or null:
   no account service in this build, a quote with no board, a service
   that does not know the board, or no answer. Asked once a page, until
   a run is sent to it, and without a cookie: the board is the same for
   everyone, and the privacy page says this request is anonymous. */
const asked = new Map();
export function quoteBoard(id) {
  if (!apiTagged() || typeof id !== "string" || !QUOTE_BOARD_RE.test(id)) return Promise.resolve(null);
  if (!asked.has(id)) {
    asked.set(id, (async () => {
      if (!(await loadQuoteBoards()) || !isQuoteBoard(id)) return null;
      const lb = await import("../net/lb-api.js");
      const data = await lb.getBoard(id, { anonymous: true });
      return data && data.board === id && Array.isArray(data.entries) ? data : null;
    })().catch(() => null));
  }
  return asked.get(id);
}

/* Show `row` (hidden until now) once the service has answered for the
   quote's board. The reader's More uses it for "See the board". */
export function revealWhenAnswered(row, id) {
  if (!row) return;
  quoteBoard(id).then((data) => { if (data) row.hidden = false; }).catch(() => {});
}

/* The signed-in person's handle and id, or null when signed out. */
async function signedIn() {
  try {
    const account = await import("../account.js");
    const st = await account.bootAccount();
    const a = account.getAccount() || (st && st.state === "signed-in" ? st.account || null : null);
    const handle = (a && a.user && a.user.handle) || (st && st.state === "signed-in" ? "" : null);
    return handle === null ? null : { handle, id: (a && a.user && a.user.id) || null };
  } catch {
    return null;
  }
}

const menuRow = (tag, ico, label, attrs = "") =>
  `<${tag} class="more-menu__item" role="menuitem" tabindex="-1" ${attrs}><span class="more-menu__icon">${icon(ico)}</span><span class="more-menu__label">${label}</span></${tag}>`;

/* "of all time" (a quote's board keeps all time only); any other
   period, by its name, in case a board ever keeps one. */
const WHEN = { week: "this week", day: "today", year: "this year", month: "this month", season: "this season", all: "of all time" };
function whenOf(period) {
  const win = windowOf(period);
  if (win === "all") return WHEN.all;
  return win && periodOf(win, Date.now()) === period ? WHEN[win] : `on ${periodPhrase(period)}`;
}

/* What the server said, as the card's line: the words a ranked run's
   card uses (pages/ranked-run.js, outcomeOf). */
export function outcomeOf(res) {
  if (!res) return { state: "refused", text: "Not posted: the server did not answer. Your next run can post." };
  const unit = speedUnit();
  /* Post my runs to the boards was turned off on another device. */
  if (!res.accepted && res.reason === "posting_off") return { state: "refused", reason: res.reason, text: OFF_TEXT };
  if (!res.accepted) return { state: "refused", reason: res.reason, text: `Not posted: ${inUnit(reasonText(res.reason), unit)} Your next run can post.` };
  if (res.pending) return { state: "posted", reason: "pending", text: PENDING_TEXT };
  const wpm = (n) => speedText(n, unit);
  const list = Array.isArray(res.windows) ? res.windows : [];
  const w = list.find((x) => x.window === "all") || list[0] || { period: res.period, rank: res.rank, best: res.best, improved: res.improved };
  const when = whenOf(w.period);
  const best = w.best || res.best || {};
  const place = w.rank ? ordinal(w.rank) : "";
  if (w.improved) return { state: "posted", verified: true, rank: w.rank, top: w.rank === 1, text: `Posted to the quote's board: ${place} ${when}.` };
  return { state: "posted", verified: true, rank: w.rank, text: `Posted to the quote's board. Your best ${when} is still faster: ${wpm(best.wpm)}, ${place}.` };
}

/* Tickets for a quote's board (release 246): each quote's, newest last,
   the two most recent kept, so a run begun just before a fresh one came
   still has the ticket that was there when it began. */
const tickets = new Map();
const REFRESH_MS = 5 * 60000;
export function armQuoteTicket(id) {
  if (!apiTagged() || typeof id !== "string" || !QUOTE_BOARD_RE.test(id)) return;
  const list = tickets.get(id) || [];
  const last = list[list.length - 1];
  if (last && (last.pending || Date.now() - Date.parse(last.issuedAt) < REFRESH_MS)) return;
  const slot = { pending: true, issuedAt: new Date().toISOString() };
  list.push(slot);
  tickets.set(id, list.slice(-2));
  (async () => {
    const data = await quoteBoard(id);
    const me = data ? await signedIn() : null;
    if (!me || !(await postingNow(me.id))) throw new Error("no ticket");
    const { apiFetch } = await import("../net/api.js");
    /* Quiet: an answer that refuses (an older service, a 429) only
       means no ticket, and the run is sent as before. */
    const t = await apiFetch("/lb/ticket", { method: "POST", quiet: true, body: JSON.stringify({ board: id }) });
    if (!t || typeof t.ticket !== "string") throw new Error("no ticket");
    Object.assign(slot, t, { pending: false });
    setTimeout(() => armQuoteTicket(id), REFRESH_MS + 1000);
  })().catch(() => { const l = tickets.get(id) || []; tickets.set(id, l.filter((x) => x !== slot)); });
}
/* The newest ticket that was issued before a run of `ms` began and has
   not expired; it is spent, and a fresh one is asked for. */
function quoteTicketFor(id, ms) {
  const began = Date.now() - (Number(ms) || 0);
  const ok = (tickets.get(id) || []).filter((t) => !t.pending && t.ticket && Date.parse(t.issuedAt) <= began && Date.parse(t.expiresAt) > Date.now());
  return ok[ok.length - 1] || null;
}
function takeQuoteTicket(id, ms) {
  const list = tickets.get(id) || [];
  const t = quoteTicketFor(id, ms);
  if (t) tickets.set(id, list.filter((x) => x !== t));
  armQuoteTicket(id);
  return t;
}

/* Every quote run sent from this page, by its keystroke record: the
   answer, or the wait for it. A card drawn again for the same run reads
   the answer here and sends nothing, so a run is posted once. */
const posts = new Map();

/* Send one run, once. `onWait` hears what the card says while it
   waits: no connection, or too many requests. The same rules as a
   ranked run's (pages/ranked-run.js, post). */
function post(key, body, onWait) {
  if (posts.has(key)) return posts.get(key);
  const online = () => new Promise((resolve) => window.addEventListener("online", resolve, { once: true }));
  const go = (async () => {
    let slowed = false;
    for (;;) {
      if (navigator.onLine === false) {
        onWait({ state: "waiting", reason: "offline", text: "Not posted yet: there is no connection. It posts when the connection returns." });
        await online();
      }
      try {
        const lb = await import("../net/lb-api.js");
        const res = await lb.submitRun(body);
        asked.delete(body.board);
        return outcomeOf(res);
      } catch (err) {
        const code = err && err.code;
        if (err && err.offline && navigator.onLine === false) continue;
        if (code === "rate_limited" && !slowed) {
          slowed = true;
          onWait({ state: "waiting", reason: code, text: "Not posted yet: too many requests just now. It is sent again in a minute." });
          await new Promise((resolve) => setTimeout(resolve, 60000));
          continue;
        }
        if (err && err.offline) return { state: "refused", reason: "offline", text: "Not posted: the account service could not be reached. Your next run can post." };
        return { state: "refused", reason: code, text: `Not posted. ${errorText(err)}` };
      }
    }
  })();
  posts.set(key, go);
  return go;
}

/* The results card of a quote run. `isCurrent()` says the card on
   screen is still this run's when the service answers. `prefsMask` is
   the run's settings mask: a run typed with a setting that changes what
   a key means is a different test, and the server refuses it.

   A run the quote's board would take posts itself, with no press (the
   owner, 23 November 2026: "Any qualifying run should be automatically
   posted"), as a ranked run does: the card is drawn first, then a line
   under its buttons says "Posting to the quote's board…" and then where
   the run went or why the server refused it. A run the browser's own
   replay finds the board would not take (stopped, a changed setting,
   under 95% accuracy) is not sent, and nothing is said of it: a quote
   is typed anywhere, and most runs of one are practice.

   With Post my runs to the boards off (lb/posting.js), a run the board
   would take is not sent, and the line says so, with a link to the
   switch. There is no press to post it anyway: off means off. */
export async function decorateQuoteCard({ resultsEl, r, quoteId, stopped = false, prefsMask = 0, isCurrent = () => true } = {}) {
  if (!resultsEl || !r || r.failed || r._notSaved) return;
  const data = await quoteBoard(quoteId);
  if (!data || !isCurrent()) return;
  const menu = resultsEl.querySelector("#tt-card-menu");
  const actions = resultsEl.querySelector(".results__actions");
  if (!menu || !actions || menu.querySelector("#tt-quote-board")) return;
  menu.insertAdjacentHTML("beforeend", menuRow("a", "trophy", "See the board", `id="tt-quote-board" href="${quoteBoardHref(quoteId)}"`));

  const me = prefsMask === 0 ? await signedIn() : null;
  if (me === null || !isCurrent()) return;
  /* Read by the rule its ticket names (engine/word-line.js), or, with none
     in hand, by the day's. */
  const held = quoteTicketFor(quoteId, r.ms);
  const check = preflight({ board: quoteId, text: rankedText(quoteId, 0), result: r, stopped, lines: held ? !!held.lines : Date.now() >= RANKED_LINES_FROM });
  if (!check.ok && !check.ruled) return;
  const on = await postingNow(me.id);
  if (!isCurrent() || actions.parentNode === null || resultsEl.querySelector("#tt-quote-verdict")) return;

  /* The quiet line, under the card's buttons, so nothing above it moves
     when it appears. */
  const box = document.createElement("section");
  box.className = "ranked-result results__quote-result";
  box.setAttribute("aria-label", "Leaderboard");
  const verdict = document.createElement("p");
  verdict.className = "ranked-result__verdict results__quote-verdict";
  verdict.id = "tt-quote-verdict";
  verdict.setAttribute("role", "status");
  box.appendChild(verdict);
  if (!on) {
    verdict.dataset.state = "off";
    verdict.dataset.reason = "posting_off";
    verdict.innerHTML = offHtml(htmlEscape);
    actions.insertAdjacentElement("afterend", box);
    return;
  }
  const why = ruleNote(check, (n) => speedText(n, speedUnit()), wholeAccuracy);
  if (!check.ok) {
    verdict.dataset.state = "refused";
    verdict.dataset.reason = "rule";
    verdict.textContent = why;
    actions.insertAdjacentElement("afterend", box);
    return;
  }
  if (why) {
    const p = document.createElement("p");
    p.className = "ranked-result__rule";
    p.textContent = why;
    box.appendChild(p);
  }
  verdict.dataset.state = "posting";
  verdict.textContent = "Posting to the quote's board…";
  actions.insertAdjacentElement("afterend", box);

  const say = (o) => {
    if (!verdict.isConnected) return;
    if (o.reason === "posting_off") {
      rememberPosting(me.id, false);
      verdict.innerHTML = offHtml(htmlEscape);
    } else verdict.textContent = o.text;
    /* Every quote's board is rated (engine/rating.js, kindOf), so a run
       it accepted is Verified (lb/verified.js). */
    if (o.verified && o.state === "posted") verdict.prepend(verifiedMark(), " ");
    verdict.dataset.state = o.state;
    if (o.state === "posted" || o.state === "refused") verdict.dataset.accepted = o.state === "posted" ? "1" : "0";
    if (o.reason) verdict.dataset.reason = o.reason;
    if (o.rank) verdict.dataset.rank = String(o.rank);
    /* First on the quote's board with this run: fireworks over the
       card, as for a ranked run (release 158), under the rules of a new
       best's (fx/best-fireworks.js): never with less motion, never if
       turned off in Settings. */
    if (o.top && !verdict.dataset.top) {
      verdict.dataset.top = "1";
      Promise.all([import("../fx/best-fireworks.js"), import("../profiles.js")])
        .then(([fx, profiles]) => fx.celebrateBest({ prefs: ((profiles.getActive() || {}).preferences) || null }))
        .catch(() => {});
    }
  };
  /* With no ticket (an account service from before release 246, which
     takes a quote's run without one, or none asked for in time), the
     run is sent as it was before; a service that needs one says so. */
  const t = takeQuoteTicket(quoteId, r.ms) === held ? held : null;
  post(`${quoteId}:${check.log}`, { ...(t ? { ticket: t.ticket } : {}), log: check.log, claimed: check.claimed, board: quoteId, layout: r.layout }, say).then(say);
}

export default { quoteBoard, quoteBoardHref, decorateQuoteCard, revealWhenAnswered, loadQuoteBoards, outcomeOf, armQuoteTicket };
