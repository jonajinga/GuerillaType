/* A board for every quote (release 37; plans/boards.md, Q1 to Q3).

   Each quote of the frozen list the quote boards draw from
   (engine/ranked-quotes.js: the quotes typed with the plain keys) has a
   top ten of its own, whose board id is the quote's id. It opens from
   the quote's More in the reader and from the More of its results card.
   Any run of the quote can be sent to it afterwards: nothing is sent
   until Submit is pressed. On the card, Submit takes third place only
   when the run would make the top ten; otherwise it is a row of More.

   Accounts-on builds only: every function here first checks the gt-api
   tag, so a build without accounts offers nothing and loads none of the
   account code. Nothing is offered until the account service has
   answered for the quote's board, so while the live service is one from
   before release 37 (it answers "no such board"), the site shows no
   quote board at all, as release 31's Play button waits for its board. */

import { QUOTE_BOARD_RE, isQuoteBoard, useRankedQuotes, hasRankedQuotes, rankedText } from "../engine/ranked.js";
import { preflight, reasonText, errorText } from "./boards.js";
import { icon } from "../util/icons.js";
import { waitText } from "../engine/ninety.js";
import { speedUnit, preciseText, inUnit } from "../util/speed-unit.js";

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

/* The signed-in person's handle, or null when signed out. */
async function signedInHandle() {
  try {
    const account = await import("../account.js");
    const st = await account.bootAccount();
    const a = account.getAccount() || (st && st.state === "signed-in" ? st.account || null : null);
    return (a && a.user && a.user.handle) || (st && st.state === "signed-in" ? "" : null);
  } catch {
    return null;
  }
}

/* How much of the 90 minutes is left (GET /lb/ready), or null once
   there, from an older service, or with no answer. Once there, never
   asked again on this page. */
let ready = false;
async function waitingFor() {
  if (ready) return null;
  try {
    const lb = await import("../net/lb-api.js");
    const r = await lb.getReady();
    if (r && r.ready === false && Number.isFinite(r.leftMs)) return r;
    ready = !!(r && r.ready);
  } catch {}
  return null;
}

const menuRow = (tag, ico, label, attrs = "") =>
  `<${tag} class="more-menu__item" role="menuitem" tabindex="-1" ${attrs}><span class="more-menu__icon">${icon(ico)}</span><span class="more-menu__label">${label}</span></${tag}>`;

function verdictText(res) {
  if (!res) return "The server did not answer.";
  const unit = speedUnit();
  if (!res.accepted) return `Not accepted: ${inUnit(reasonText(res.reason), unit)}`;
  const speed = (n) => (unit === "wpm" ? `${Math.round(Number(n) * 100) / 100} wpm` : preciseText(n, unit));
  const best = res.best || {};
  if (res.improved) return `On the quote's board at rank ${res.rank}, with ${speed(best.wpm)}. The server's replay is what the board shows.`;
  return `Accepted, but your entry on the quote's board is still faster: ${speed(best.wpm)}, rank ${res.rank}. A board keeps your best run only.`;
}

/* Would a run at `wpm` make the top ten? Not when the person's own
   entry (found by `handle`, as the board was asked for without a
   cookie) is already as fast: a board keeps their best run only. */
export function makesTopTen(data, wpm, handle = null) {
  const list = (data && data.entries) || [];
  const own = handle ? list.find((e) => e && e.handle === handle) : null;
  if (own && Number(own.wpm) >= wpm) return false;
  return list.length < 10 || wpm > Number(list[9].wpm);
}

/* The results card of a quote run. `isCurrent()` says the card on
   screen is still this run's when the service answers. `prefsMask` is
   the run's settings mask: a run typed with a setting that changes what
   a key means is a different test, and the server refuses it. */
export async function decorateQuoteCard({ resultsEl, r, quoteId, stopped = false, prefsMask = 0, isCurrent = () => true } = {}) {
  if (!resultsEl || !r || r.failed || r._notSaved) return;
  const data = await quoteBoard(quoteId);
  if (!data || !isCurrent()) return;
  const menu = resultsEl.querySelector("#tt-card-menu");
  const actions = resultsEl.querySelector(".results__actions");
  if (!menu || !actions || menu.querySelector("#tt-quote-board")) return;
  menu.insertAdjacentHTML("beforeend", menuRow("a", "trophy", "See the board", `id="tt-quote-board" href="${quoteBoardHref(quoteId)}"`));

  const handle = prefsMask === 0 ? await signedInHandle() : null;
  if (handle === null || !isCurrent()) return;
  const check = preflight({ board: quoteId, text: rankedText(quoteId, 0), result: r, stopped });
  if (!check.ok) return;

  /* Ninety minutes before any leaderboard (release 84; engine/
     ninety.js): under them, one line says how much is left, counting
     this run, and there is no Submit. A run typed before them is not
     placed, now or later. */
  const wait = await waitingFor();
  if (!isCurrent()) return;
  if (wait) {
    const line = document.createElement("p");
    line.className = "results__meta results__quote-verdict";
    line.id = "tt-quote-wait";
    const after = wait.leftMs - (Number(r.ms) || 0);
    line.textContent = after > 0 ? waitText(after) : "That makes 90 minutes, so your next run can go on the boards.";
    actions.insertAdjacentElement("afterend", line);
    return;
  }

  /* One plain fact where the press makes something public (release 41a,
     part 2): what the server replays and keeps is on the privacy page. */
  const tip = "Send your best to the quote's public board, under your codename.";
  const verdict = document.createElement("p");
  verdict.className = "results__meta results__quote-verdict";
  verdict.id = "tt-quote-verdict";
  verdict.setAttribute("role", "status");
  verdict.hidden = true;
  actions.insertAdjacentElement("afterend", verdict);

  let submit;
  const third = makesTopTen(data, Number(check.computed.wpm) || 0, handle);
  if (third) {
    /* Third place: the button that held it moves into More, as a row
       that presses it, so it keeps what it does. */
    /* Share stands beside the first action (the board's card, phase 3)
       and keeps its place; the third is counted among the others. */
    const buttons = [...actions.children].filter((c) => !c.classList.contains("results__more-wrap") && c.id !== "tt-share");
    const moved = buttons[2] || null;
    submit = document.createElement("button");
    submit.type = "button";
    submit.className = "btn results__btn";
    submit.id = "tt-quote-submit";
    submit.dataset.tip = tip;
    submit.innerHTML = `${icon("trophy")}<span class="results__btn-label">Submit</span>`;
    const wrap = actions.querySelector(".results__more-wrap");
    if (moved) {
      const label = (moved.querySelector(".results__btn-label") || moved).textContent.trim();
      const row = document.createElement("button");
      row.type = "button";
      row.className = "more-menu__item";
      row.setAttribute("role", "menuitem");
      row.tabIndex = -1;
      row.innerHTML = `<span class="more-menu__icon">${(moved.querySelector("svg") || { outerHTML: "" }).outerHTML}</span><span class="more-menu__label">${label}</span>`;
      row.addEventListener("click", () => moved.click());
      menu.insertBefore(row, menu.firstChild);
      moved.replaceWith(submit);
    } else if (wrap) {
      actions.insertBefore(submit, wrap);
    } else {
      actions.appendChild(submit);
    }
  } else {
    menu.insertAdjacentHTML("beforeend", menuRow("button", "trophy", "Submit to the board", `id="tt-quote-submit" type="button" title="${tip}"`));
    submit = menu.querySelector("#tt-quote-submit");
  }

  submit.addEventListener("click", async () => {
    submit.disabled = true;
    try {
      const lb = await import("../net/lb-api.js");
      const res = await lb.submitRun({ log: check.log, claimed: check.claimed, board: quoteId, layout: r.layout });
      asked.delete(quoteId);
      verdict.textContent = verdictText(res);
      verdict.dataset.accepted = res && res.accepted ? "1" : "0";
      if (res && res.reason) verdict.dataset.reason = res.reason;
      if (res && res.accepted && res.rank) verdict.dataset.rank = String(res.rank);
    } catch (err) {
      verdict.textContent = errorText(err);
      verdict.dataset.accepted = "0";
      if (err && err.code) verdict.dataset.reason = err.code;
    }
    verdict.hidden = false;
    /* Sent once: Submit becomes See the board where it stood. */
    if (third) {
      const see = document.createElement("a");
      see.className = "btn results__btn";
      see.id = "tt-quote-see";
      see.href = quoteBoardHref(quoteId);
      see.innerHTML = `${icon("trophy")}<span class="results__btn-label">See the board</span>`;
      submit.replaceWith(see);
      try { see.focus({ preventScroll: true }); } catch {}
    } else {
      submit.remove();
    }
  });
}

export default { quoteBoard, quoteBoardHref, decorateQuoteCard, revealWhenAnswered, makesTopTen, loadQuoteBoards };
