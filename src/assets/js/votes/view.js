/* The words of a vote with fixed answers (release 71; plans/boards.md,
   "Release 71"), for the board's row and the vote's page, and the one
   thing this device keeps: which answer it chose, for the check beside
   it (71.3 A). The service never says which answer an account chose,
   since it does not know. */

const MINE = "gt:vote-answers";

/* "2026-11-29" as "November 29, 2026". */
export function dayText(day) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || "");
  if (!m) return "";
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

const votesText = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "vote" : "votes"}`;

/* The line under the question. `s` is { vote, open, voted, result }. */
export function leadLine(s) {
  const until = `Open until ${dayText(s.vote.closes)}.`;
  if (!s.open) return `Voting closed on ${dayText(s.vote.closes)}.${s.result ? ` ${votesText(s.result.total)}.` : ""}`;
  if (!s.voted) return `Choose one. You see the results after you vote. ${until}`;
  return `Your vote is counted.${s.result ? ` ${votesText(s.result.total)} so far.` : ""} ${until}`;
}

/* What shows in place of a result under 10 votes, or "". */
export function noResultLine(s) {
  if (s.result) return "";
  if (!s.open) return "Fewer than 10 people voted, so there is no result.";
  if (s.voted) return "Results show when at least 10 people have voted.";
  return "";
}

/* The line under it all. */
export function footLine(s) {
  if (s.result && s.mine) return "The check marks the answer you chose, on this device only.";
  if (s.open && !s.voted) return "One vote for each account, and it cannot be changed. I count the answers, and I never show anyone's vote.";
  return "I never show a result from fewer than 10 votes, or anyone's vote.";
}

export const TOO_NEW = "Voting opens 24 hours after an account is created.";
export const NOT_READY = "Votes are not ready yet. Try again later.";
export const NOT_LOADED = "The vote could not be loaded. Try again later.";
export const NO_VOTE = "There is no vote now.";

/* The board's row: the question, and whether it is open. */
export const rowValue = (open) => (open ? "Open" : "Closed");

/* ---- this device's own check (71.3 A) ---- */

function readMine() {
  try {
    const v = JSON.parse(localStorage.getItem(MINE) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}
export const mineFor = (voteId) => {
  const v = readMine()[voteId];
  return typeof v === "string" ? v : null;
};
export function keepMine(voteId, answerId) {
  const all = readMine();
  delete all[voteId];
  const keep = Object.entries(all).slice(-19);
  keep.push([voteId, answerId]);
  try { localStorage.setItem(MINE, JSON.stringify(Object.fromEntries(keep))); } catch {}
}
