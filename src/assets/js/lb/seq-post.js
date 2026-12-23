/* An endless run on its board (plans/boards.md, "Endless runs").

   When a run begins, a signed-in person's browser asks the account
   service for a ticket for the run's board (sequences/sequences.js
   boardOf). When the run ends it posts itself, with no press, as a game
   round does (lb/game-post.js; the owner, 23 November 2026: "Any
   qualifying run should be automatically posted"), and one quiet line
   on the card says where it went: "Posted to Pi: 3rd this week.", or
   why the service refused it, or that posting is off, with a link to
   the switch. First place sets off the fireworks over the card.

   Accounts-on builds only: the run page loads this only when the page
   has the gt-api tag. Signed out it does nothing and says nothing. */

import { OFF_TEXT, offHtml, postingNow, rememberPosting } from "./posting.js";
import { ordinal } from "./game-post.js";
import { boardName, seqBoard } from "../sequences/sequences.js";
import { htmlEscape } from "../util/dom.js";

const REASONS = {
  bot: "the keys' timing looks like a program's, not a person's.",
  too_fast: "it is faster than a person types.",
  mismatch: "the server's count of the run differs from the card's.",
  not_finished: "only a finished run goes on this board.",
  too_quick: "it took longer than its ticket has existed.",
  short: "it had fewer than 10 right keys.",
  bad_log: "the run's record could not be read.",
};
export const seqReasonLine = (code) => `Not posted: ${REASONS[code] || "the server would not take it."} Your next run can post.`;
const WHEN = { week: "this week", all: "of all time" };

/* The line for the service's answer. */
export function seqOutcome(res, board) {
  const name = boardName(board);
  if (!res) return { state: "refused", text: "Not posted: the server did not answer. Your next run can post." };
  if (!res.accepted && res.reason === "posting_off") return { state: "refused", reason: "posting_off", text: OFF_TEXT };
  if (!res.accepted) return { state: "refused", reason: res.reason, text: seqReasonLine(res.reason) };
  const ws = Array.isArray(res.windows) ? res.windows : [];
  const w = ws[0] || { window: "week", rank: res.rank, improved: true };
  const pi = ws.find((x) => x.board === "pi-day");
  const piLine = pi && pi.rank ? ` On Pi Day ${String(pi.period).slice(0, 4)}: ${ordinal(pi.rank)}.` : "";
  const top = (w.improved && w.rank === 1) || !!(pi && pi.improved && pi.rank === 1);
  if (w.improved) return { state: "posted", rank: w.rank, top, text: `Posted to ${name}: ${ordinal(w.rank)} ${WHEN[w.window] || WHEN.week}.${piLine}` };
  return { state: "posted", rank: w.rank, top, text: `Posted to ${name}. Your best ${WHEN[w.window] || WHEN.week} is still ahead of it, ${ordinal(w.rank)}.${piLine}` };
}

async function signedIn() {
  try {
    const account = await import("../account.js");
    const st = await account.bootAccount();
    const a = account.getAccount() || (st && st.state === "signed-in" ? st.account || null : null);
    if (!a && !(st && st.state === "signed-in")) return null;
    return { id: (a && a.user && a.user.id) || null };
  } catch {
    return null;
  }
}

/* When a run begins: its ticket. { ticket }, { off: true }, { error },
   or null when signed out or the run has no board. */
export async function startSeqRun(board) {
  if (!seqBoard(board)) return null;
  const me = await signedIn();
  if (!me) return null;
  try {
    const lb = await import("../net/lb-api.js");
    const t = await lb.getSeqTicket(board);
    if (t && t.posting === false) { rememberPosting(me.id, false); return { off: true, me }; }
    if (!t || typeof t.ticket !== "string") return { error: "no_ticket", me };
    rememberPosting(me.id, true);
    return { ticket: t.ticket, me };
  } catch (err) {
    return { error: (err && (err.offline ? "offline" : err.code)) || "no_ticket", me };
  }
}

/* The card's line. `run` is { board, log, claimed, counts, notCounted }. */
export async function postSeqRun(box, start, run, prefs = null) {
  if (!box) return;
  box.hidden = true;
  box.textContent = "";
  const s = await start;
  if (!s) return;
  const show = (o) => {
    if (!box.isConnected) return;
    if (o.reason === "posting_off") box.innerHTML = offHtml(htmlEscape);
    else box.textContent = o.text;
    box.dataset.state = o.state;
    if (o.rank) box.dataset.rank = String(o.rank);
    box.hidden = false;
    if (o.top && !box.dataset.top) {
      box.dataset.top = "1";
      import("../fx/best-fireworks.js").then((fx) => fx.celebrateBest({ prefs, deed: { place: 1 } })).catch(() => {});
    }
  };
  if (s.off || (s.me && !(await postingNow(s.me.id)))) { show({ state: "off", reason: "posting_off" }); return; }
  if (!run.counts) { show({ state: "refused", reason: "not_counted", text: run.notCounted || "Not posted: this run does not count." }); return; }
  if (s.error || !s.ticket) { show({ state: "refused", reason: s.error || "no_ticket", text: "Not posted: the run began without a ticket from the server. Your next run can post." }); return; }
  show({ state: "posting", text: `Posting to ${boardName(run.board)}…` });
  try {
    const lb = await import("../net/lb-api.js");
    show(seqOutcome(await lb.submitSeqRun({ ticket: s.ticket, board: run.board, log: run.log, claimed: run.claimed }), run.board));
  } catch (err) {
    const code = err && err.code;
    show({
      state: "refused", reason: code || "error",
      text: err && err.offline ? "Not posted: the account service could not be reached. Your next run can post."
        : code === "ticket_expired" ? "Not posted: a run's ticket lasts a day, and this run took longer. Your next run can post."
          : code === "rate_limited" ? "Not posted: too many requests just now. Your next run can post."
            : "Not posted: the server would not take it. Your next run can post.",
    });
  }
}

export default { startSeqRun, postSeqRun, seqOutcome, seqReasonLine };
