/* What a post on the board holds (release 47; plans/board.md, release
   47, and plans/boards.md, "Release 47"), shared unchanged by the
   account service (workers/api, src/board/routes.ts), the build's copy
   (src/_data/boardPosts.js), the board's pages and the owner's desk.

   A post is the owner's: a title and a summary in his words, or in the
   sender's when the sender ticked "You may publish this on the board",
   with its board, its status, its labels, his response and his dated
   updates. It never holds who sent the message behind it. Every list
   here is fixed: the service refuses anything else. An id never changes
   once released, since posts store them. */

/* The three boards (47, from the plan). */
export const BOARDS = Object.freeze({
  ideas: "Ideas",
  problems: "Problems",
  type: "Things to type",
});

/* The statuses, in their order (47.3 A). Not planned always comes with
   a reason, which is the owner's response; Live links to its What's new
   entry. */
export const STATUSES = Object.freeze({
  review: "Under review",
  planned: "Planned",
  building: "Building",
  live: "Live",
  not_planned: "Not planned",
});
export const STATUS_ORDER = Object.freeze(Object.keys(STATUSES));

/* Votes close on a post that is Live or Not planned, and its count stays
   (release 48, 48.7 A). */
export const VOTES_CLOSED = Object.freeze(["live", "not_planned"]);

/* The asks through the contact form show from 1, as votes do (the
   owner, 22 November 2026, ended the floor of 10 from 48.2 A and
   48.3 A): the count is the true one. With none, the service sends
   null and the line leaves them out. */
export const COUNT_FLOOR = 1;
const count = (v) => (Number.isInteger(v) && v >= COUNT_FLOOR ? v : null);

/* A post's votes and follows show from 1 (the owner, 21 November 2026,
   release 92; plans/sharing-friends-duels.md, Q1): a vote on an idea
   says nothing about a person, and a young board would otherwise show
   no count at all. Voting also follows, so following is never fewer. */
export const POST_COUNT_FLOOR = 1;
const postCount = (v) => (Number.isInteger(v) && v >= POST_COUNT_FLOOR ? v : null);

/* A post's votes and follows in words, or "": "24 votes, 31 following",
   "1 vote, 1 following", "3 following" (release 92). */
export function countsText(p) {
  const v = postCount(p && p.votes), f = postCount(p && p.followers);
  const out = [];
  if (v) out.push(`${v.toLocaleString("en-US")} ${v === 1 ? "vote" : "votes"}`);
  if (f) out.push(`${f.toLocaleString("en-US")} following`);
  return out.join(", ");
}

/* A post's counts in words, or "": "12 votes, 15 following. Also asked
   for through the contact form by 3 people." The asks are messages,
   counted apart from votes (plans/board.md, release 48). */
export function countLine(p) {
  const c = countsText(p), a = count(p && p.asks);
  const out = [];
  if (c) out.push(`${c}.`);
  if (a) out.push(`${c ? "Also asked" : "Asked"} for through the contact form by ${a === 1 ? "1 person" : `${a.toLocaleString("en-US")} people`}.`);
  return out.join(" ");
}

/* The labels are What's new's (src/_data/changeLabels.js), by id. They
   are copied here, ids only, because this file is read by the browser
   and the service, which cannot read src/_data; scripts/check-board.mjs
   fails if the two lists ever differ. */
export const LABEL_IDS = Object.freeze([
  "typing-test", "lessons", "library", "your-texts", "languages", "stats", "games", "compete",
  "friends", "profiles", "settings", "look-and-sound", "accessibility", "sharing", "help",
]);
export const MAX_LABELS = 4;

export const TITLE_MAX = 120;
export const SUMMARY_MAX = 2000;
export const RESPONSE_MAX = 2000;
export const UPDATE_MAX = 2000;
/* A What's new entry, by its file's name (src/changelog/<slug>.md). */
export const CHANGELOG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

/* The contact form's topics that can become a post, and the board each
   goes to first (the owner can choose another). A test's feedback is a
   problem, and a game is an idea (plans/boards.md, 50.3 A). */
export const BOARD_OF_TOPIC = Object.freeze({
  problem: "problems", test: "problems", idea: "ideas", game: "ideas", type: "type",
});

/* The sender's own words for a post's summary, when they allowed it:
   the topic's main field. */
const WORDS_OF_TOPIC = Object.freeze({
  problem: "what_happened", test: "feedback", idea: "idea", game: "how_it_plays",
  type: ["quote_text", "poem_title", "idiom_text", "parable_title", "story_title", "speech_title", "play_title", "book_title", "drill_title"],
});
export function senderWords(topic, fields) {
  if (!fields || typeof fields !== "object") return "";
  const names = [].concat(WORDS_OF_TOPIC[topic] || []);
  for (const n of names) if (typeof fields[n] === "string" && fields[n].trim()) return fields[n].trim();
  return "";
}

/* Did the sender allow their words on the board, and is the message
   about security or privacy, which is never published (47.4 A)? */
export const boardAllowed = (fields) => !!fields && fields.permission_board === "yes";
export const isSecurity = (fields) => !!fields && fields.security === "yes";

/* A text the owner wrote: trimmed, line breaks kept, within `max`. */
export function cleanText(v, max) {
  if (typeof v !== "string") return null;
  const s = v.replace(/\r\n?/g, "\n").trim();
  return s && s.length <= max ? s : null;
}

/* Labels as sent: known ids only, each once, in the fixed order. */
export function cleanLabels(v) {
  if (!Array.isArray(v)) return null;
  const want = new Set(v.filter((x) => typeof x === "string"));
  if ([...want].some((x) => !LABEL_IDS.includes(x))) return null;
  const out = LABEL_IDS.filter((id) => want.has(id));
  return out.length <= MAX_LABELS ? out : null;
}

/* The owner's priorities (release 50; plans/board.md, release 50, and
   plans/boards.md, "Release 50"). A rough size and private notes are the
   owner's alone: they live in their own table and only the desk reads
   them. A rough estimate is public once set: the month the post is
   expected by, "YYYY-MM", chosen on the desk as this month or the end of
   this quarter, and put in words each time a page opens (50.4 A). Once
   its month has passed it stops showing, and the desk marks the post for
   a new one (50.5 A). Nor does it show on a post that is Live or Not
   planned. */
export const SIZES = Object.freeze({ small: "Small", medium: "Medium", large: "Large" });
export const NOTES_MAX = 4000;
export const ESTIMATE_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const pad2 = (n) => String(n).padStart(2, "0");
/* "2026-11": the month of `now`, local in a browser, UTC on the service. */
export function monthKey(now = new Date(), utc = false) {
  return utc ? `${now.getUTCFullYear()}-${pad2(now.getUTCMonth() + 1)}` : `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}
/* The month an estimate names: "month" is this month, "quarter" the
   quarter's last month (March, June, September or December). */
export function estimateFor(choice, now = new Date()) {
  if (choice === "month") return monthKey(now);
  if (choice === "quarter") return `${now.getFullYear()}-${pad2(Math.ceil((now.getMonth() + 1) / 3) * 3)}`;
  return null;
}
export const estimatePassed = (estimate, now = new Date(), utc = false) =>
  ESTIMATE_RE.test(estimate || "") && estimate < monthKey(now, utc);
/* Is the estimate one to show: set, not passed, on a post still to come? */
export const estimateShown = (estimate, status, now = new Date(), utc = false) =>
  ESTIMATE_RE.test(estimate || "") && !estimatePassed(estimate, now, utc) && !VOTES_CLOSED.includes(status);
/* "Expected this month." or "Expected by the end of December.", or ""
   when there is none to show. */
export function estimateLine(p, now = new Date()) {
  if (!p || !estimateShown(p.estimate, p.status, now)) return "";
  if (p.estimate === monthKey(now)) return "Expected this month.";
  const [y, m] = p.estimate.split("-").map(Number);
  const name = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  return `Expected by the end of ${name}${y !== now.getFullYear() ? ` ${y}` : ""}.`;
}

/* Similar posts while someone writes (release 50; 50.2 A): the contact
   page carries the build's copy of the published posts, cut to what the
   match needs, and matches in the browser, so nothing typed leaves it
   before Send. Up to five, best first; only posts in the copy, which
   holds only published posts. */
export const SIMILAR_MAX = 5;
/* What the match reads of a summary: its first words say what a post is
   about, and the contact page carries every post (300 until release 613). */
export const SIMILAR_CHARS = 140;
export const similarIndex = (posts) => cleanPublicPosts(posts).map((p) => ({
  n: p.n, title: p.title, summary: p.summary.slice(0, SIMILAR_CHARS), status: p.status,
}));
const SIMILAR_STOP = new Set(("a an and are as at be by can do does for from has have how i if in is it its me my no not of on or so " +
  "than that the their them then there this to too was what when where which who why will with would you your").split(" "));
/* Words of three letters or more, without the common ones, and without
   a plural's last s, so "words" finds "word". */
export const similarWords = (s) => (String(s || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  .filter((w) => w.length > 2 && !SIMILAR_STOP.has(w))
  .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));
export function similarPosts(text, index, max = SIMILAR_MAX) {
  const asked = [...new Set(similarWords(text))];
  if (!asked.length || !Array.isArray(index)) return [];
  const hit = (w) => asked.some((a) => a === w || (a.length > 4 && w.length > 4 && a.slice(0, 5) === w.slice(0, 5)));
  const hits = (s) => new Set(similarWords(s).filter(hit)).size;
  return index
    .map((p) => ({ p, score: 2 * hits(p.title) + hits(p.summary) }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || b.p.n - a.p.n)
    .slice(0, max)
    .map((x) => x.p);
}

/* Posts as the public answer gives them (GET /board), kept to the
   fields anyone may read, each checked against its list: what the
   build's copy (src/_data/boardPosts.js) and the board's pages accept.
   Anything else in an answer is dropped, never shown. */
const own = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
const str = (v) => (typeof v === "string" ? v : null);
export function cleanPublicPost(p) {
  if (!p || !Number.isInteger(p.n) || p.n < 1 || typeof p.title !== "string" || typeof p.summary !== "string"
    || !own(BOARDS, p.board) || !own(STATUSES, p.status) || typeof p.at !== "string") return null;
  return {
    n: p.n,
    board: p.board,
    title: p.title,
    summary: p.summary,
    status: p.status,
    labels: (Array.isArray(p.labels) ? p.labels : []).filter((l) => LABEL_IDS.includes(l)),
    response: str(p.response),
    responseAt: str(p.responseAt),
    changelog: p.status === "live" && typeof p.changelog === "string" && CHANGELOG_RE.test(p.changelog) ? p.changelog : null,
    at: p.at,
    updated: str(p.updated) || p.at,
    /* Release 50: the month a post is expected by, when the owner set one. */
    estimate: typeof p.estimate === "string" && ESTIMATE_RE.test(p.estimate) ? p.estimate : null,
    /* Release 48, and 92: votes, follows and asks from 1; null for none,
       or from a service older than either. */
    votes: postCount(p.votes),
    followers: postCount(p.followers),
    asks: count(p.asks),
    updates: (Array.isArray(p.updates) ? p.updates : [])
      .filter((u) => u && typeof u.at === "string" && (typeof u.body === "string" || own(STATUSES, u.status)))
      .map((u) => ({ at: u.at, status: typeof u.body === "string" ? null : u.status, body: str(u.body) })),
  };
}
export const cleanPublicPosts = (list) => (Array.isArray(list) ? list : []).map(cleanPublicPost).filter(Boolean);

/* "Ideas, Languages and layouts": a row's line under its title. */
export function subLine(post, labelName) {
  return [BOARDS[post.board] || "", ...(post.labels || []).map((id) => (labelName ? labelName(id) : id))].filter(Boolean).join(", ");
}
