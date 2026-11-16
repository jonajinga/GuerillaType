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

/* No count about people is shown under 10 (plans/board.md, Rules every
   release keeps; 48.2 A and 48.3 A): not votes, not the asks through the
   contact form. Under it the service sends null. */
export const COUNT_FLOOR = 10;
const count = (v) => (Number.isInteger(v) && v >= COUNT_FLOOR ? v : null);

/* A post's counts in words, or "" when neither reaches 10: "12 votes.
   Also asked for through the contact form by 10 people." The asks are
   messages, counted apart from votes (plans/board.md, release 48). */
export function countLine(p) {
  const v = count(p && p.votes), a = count(p && p.asks);
  const out = [];
  if (v) out.push(`${v.toLocaleString("en-US")} votes.`);
  if (a) out.push(`${v ? "Also asked" : "Asked"} for through the contact form by ${a.toLocaleString("en-US")} people.`);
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
    /* Release 48: null under 10, and null from a service older than votes. */
    votes: count(p.votes),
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
