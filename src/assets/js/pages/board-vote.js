/* The vote's page, /board/vote/ (release 71; plans/boards.md, "Release
   71"), built only with accounts (src/board-vote.njk).

   It asks the account service for the vote now (GET /votes, with no
   cookie), then for this account's mark (GET /votes/me, with the
   session):
   - open, not voted: the answers and Vote; signed out, Sign in to vote;
     an account under a day old, a line that says when it can;
   - voted: the share of each answer, with a check beside the one this
     device chose (71.3 A), or, under 10 votes, a line that says there is
     no result yet;
   - closed: the result for everyone, until the next vote opens (71.4 A),
     or a line that there is none under 10 votes.
   An account service older than release 71 answers 404, and the page
   says votes are not ready yet. */

import { voteNow, voteMine, voteCast } from "../messages/api.js";
import { cleanResult, cleanVote } from "../votes/rules.js";
import { NO_VOTE, NOT_LOADED, NOT_READY, TOO_NEW, footLine, keepMine, leadLine, mineFor, noResultLine } from "../votes/view.js";
import { iconNode } from "../util/icons.js";

const root = document.querySelector("[data-fixed-vote]");
if (root) start();

async function start() {
  const $ = (id) => document.getElementById(id);
  const title = $("vote-title"), lead = $("vote-lead"), form = $("vote-form"), answers = $("vote-answers");
  const cast = $("vote-cast"), signin = $("vote-signin"), say = $("vote-say");
  const result = $("vote-result"), shares = $("vote-shares"), none = $("vote-none"), foot = $("vote-foot");

  let now;
  try { now = await voteNow(); } catch (e) {
    lead.textContent = e && e.status === 404 && e.code === "not_found" ? NOT_READY : NOT_LOADED;
    root.dataset.vote = "none";
    return;
  }
  const vote = cleanVote(now && now.vote);
  if (!vote) {
    lead.textContent = now && now.vote === null ? NO_VOTE : NOT_LOADED;
    root.dataset.vote = "none";
    return;
  }
  title.textContent = vote.question;
  document.title = document.title.replace(/^Vote\b/, vote.question);

  /* This account, if signed in. Signed out, or an answer that is not
     about this vote, leaves `me` null. */
  let me = null, signedOut = false;
  try {
    const m = await voteMine();
    if (m && m.vote === vote.id && typeof m.voted === "boolean") me = m;
  } catch (e) { signedOut = !!(e && e.status === 401); }

  const paint = (s) => {
    const open = now.open === true && (!s || s.open !== false);
    const voted = !!(s && s.voted);
    const res = cleanResult(vote, s && s.result) || cleanResult(vote, now.result);
    const mine = mineFor(vote.id);
    /* The check is this device's own (71.3 A): shown with any result,
       since the service forgets who voted once a vote closes. */
    const st = { vote, open, voted, result: res, mine: res && mine && vote.answers.some((a) => a.id === mine) ? mine : null };
    lead.textContent = leadLine(st);
    none.textContent = noResultLine(st);

    const asking = open && !voted;
    form.hidden = !asking;
    if (asking) {
      if (!answers.children.length) {
        for (const a of vote.answers) {
          const label = document.createElement("label");
          label.className = "glist__row board-vote__choice";
          const text = document.createElement("span");
          text.className = "glist__label";
          text.textContent = a.label;
          const input = document.createElement("input");
          input.type = "radio";
          input.name = "answer";
          input.value = a.id;
          label.append(text, input);
          answers.append(label);
        }
      }
      const tooNew = !!(s && s.canVote === false);
      cast.hidden = signedOut || !s || tooNew;
      signin.hidden = !signedOut;
      if (tooNew) say.textContent = TOO_NEW;
      else if (!s && !signedOut) say.textContent = NOT_LOADED;
      for (const i of answers.querySelectorAll("input")) i.disabled = cast.hidden;
    }

    result.hidden = !res;
    shares.textContent = "";
    if (res) {
      for (const a of res.answers) {
        const label = vote.answers.find((x) => x.id === a.id).label;
        const li = document.createElement("li");
        li.className = "board-vote__share";
        const top = document.createElement("span");
        top.className = "board-vote__top";
        const name = document.createElement("span");
        name.className = "glist__label";
        name.textContent = label;
        if (st.mine === a.id) {
          const mark = document.createElement("span");
          mark.className = "board-vote__mine";
          mark.append(iconNode("check"));
          const sr = document.createElement("span");
          sr.className = "visually-hidden";
          sr.textContent = ", your answer";
          mark.append(sr);
          name.append(mark);
        }
        const pct = document.createElement("span");
        pct.className = "glist__value";
        pct.textContent = `${a.pct}%`;
        top.append(name, pct);
        const meter = document.createElement("span");
        meter.className = "board-vote__meter";
        meter.setAttribute("aria-hidden", "true");
        const fill = document.createElement("i");
        fill.style.width = `${a.pct}%`;
        meter.append(fill);
        li.append(top, meter);
        shares.append(li);
      }
    }
    foot.textContent = footLine(st);
    root.dataset.vote = asking ? "ask" : res ? "result" : "none";
  };
  paint(me);

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const chosen = form.querySelector("input[name=answer]:checked");
    if (!chosen) { say.textContent = "Choose one of the answers, then press Vote."; return; }
    cast.disabled = true;
    say.textContent = "";
    try {
      const m = await voteCast(vote.id, chosen.value);
      keepMine(vote.id, chosen.value);
      paint(m && typeof m.voted === "boolean" ? m : { voted: true, open: true, result: null });
      title.focus();
    } catch (e) {
      say.textContent = (e && e.message) || NOT_LOADED;
      if (e && e.code === "already_voted") paint({ ...(me || {}), voted: true });
    } finally { cast.disabled = false; }
  });
}
