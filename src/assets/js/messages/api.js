/* Messages kept on the site (release 46): the contact form, You, then
   Messages, the desk, and the reviews page and thanks wall talk to the
   account service through here, in both builds. Everything else that
   talks to it goes through net/api.js, which only builds with accounts
   load; messages do not need an account, so they have this small door
   of their own. The page names the service's address on an element,
   data-messages-api (src/_data/site.js, accounts.api).

   What this browser keeps (localStorage, never sent anywhere but the
   account service):
   - gt:messages, the messages sent from here signed out: each one's id,
     reference and private key, which is the only way to open it;
   - gt:browser, a random number the service counts this browser's five
     messages a day under (it keeps only a hash of it, for two days). */

const STORE = "gt:messages";
const BROWSER = "gt:browser";

export function apiBase() {
  const el = document.querySelector("[data-messages-api]");
  return el ? String(el.getAttribute("data-messages-api") || "").replace(/\/$/, "") : "";
}

export class MessageError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
  /* The service could not be reached, is not there yet, or failed: the
     contact form says it did not send and to try again (the old form
     service it fell back to was retired on 17 November 2026). */
  get unreachable() { return this.status === 0 || this.status === 404 || this.status >= 500; }
}

async function call(method, path, body, { anonymous = false } = {}) {
  /* A copy built with no account service names no address: nothing is
     sent, and never to a relative one on this site's own host. */
  if (!apiBase()) throw new MessageError(0, "no_service", "This copy of the site has no message service.");
  let res;
  try {
    res = await fetch(apiBase() + path, {
      method,
      credentials: anonymous ? "omit" : "include",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new MessageError(0, "network_error", "The message service could not be reached. Check your connection and try again.");
  }
  let out = null;
  try { out = await res.json(); } catch {}
  if (!res.ok) throw new MessageError(res.status, (out && out.error) || `http_${res.status}`, (out && out.message) || "The server did not answer as expected, so that did not go through. Try again in a minute.");
  /* An answer that is not the service's JSON is not the service. */
  if (!out || typeof out !== "object") throw new MessageError(0, "network_error", "The message service could not be reached. Check your connection and try again.");
  return out;
}

/* ---- this browser's own ---- */

function readStore() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) || "[]");
    return Array.isArray(v) ? v.filter((m) => m && typeof m.id === "string" && typeof m.key === "string") : [];
  } catch { return []; }
}
function writeStore(list) {
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch {}
}
export const keptHere = () => readStore();
export function keep(m) {
  const list = readStore().filter((x) => x.id !== m.id);
  list.unshift({ id: m.id, key: m.key, ref: m.ref || "" });
  writeStore(list.slice(0, 50));
}
export function forget(ids) {
  const gone = new Set(ids);
  writeStore(readStore().filter((m) => !gone.has(m.id)));
}
export const keyFor = (id) => (readStore().find((m) => m.id === id) || {}).key || null;

export function browserNumber() {
  try {
    let v = localStorage.getItem(BROWSER);
    if (!v || !/^[A-Za-z0-9_-]{16,64}$/.test(v)) {
      const b = crypto.getRandomValues(new Uint8Array(18));
      v = btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      localStorage.setItem(BROWSER, v);
    }
    return v;
  } catch {
    /* No storage: a number for this page only. */
    return "p" + Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
  }
}

/* The private link: the key rides after the "#", which a browser never
   sends to a server. */
export const privateLink = (m) => `${location.origin}/you/messages/#m=${encodeURIComponent(m.id)}.${encodeURIComponent(m.key)}`;

/* ---- the sender ---- */

/* The release of the page the person has loaded, which may be older than
   the newest (release 617; lib/release.js): the form's data-release. A
   page without one sends the message without it. */
function pageRelease() {
  const el = document.querySelector("[data-release]");
  const v = el ? String(el.getAttribute("data-release")) : "";
  return /^[1-9]\d{0,4}$/.test(v) ? Number(v) : null;
}
export const send = (topic, fields, challenge, hp) => {
  const release = pageRelease();
  return call("POST", "/messages", { topic, fields, browser: browserNumber(), challenge: challenge || "", ...(release ? { release } : {}), ...(hp ? { hp } : {}) });
};
export const mine = () => call("GET", "/messages");
export const readKept = (items) => call("POST", "/messages/read", { items });
export const openThread = (id, key) => call("POST", `/messages/${encodeURIComponent(id)}/open`, key ? { key } : {});
export const answer = (id, key, text) => call("POST", `/messages/${encodeURIComponent(id)}/reply`, { ...(key ? { key } : {}), text, browser: browserNumber() });
export const deleteThread = (id, key) => call("DELETE", `/messages/${encodeURIComponent(id)}`, key ? { key } : {});
export const claim = (items) => call("POST", "/messages/claim", { items });

/* ---- the desk ---- */

export const deskList = (topic, status) => call("GET", `/desk/messages?topic=${encodeURIComponent(topic)}&status=${encodeURIComponent(status)}`);
export const deskGet = (id) => call("GET", `/desk/messages/${encodeURIComponent(id)}`);
export const deskReply = (id, text) => call("POST", `/desk/messages/${encodeURIComponent(id)}/reply`, { text });
export const deskClose = (id) => call("POST", `/desk/messages/${encodeURIComponent(id)}/close`, {});
export const deskDelete = (id) => call("DELETE", `/desk/messages/${encodeURIComponent(id)}`, {});
export const deskPublish = (id, on) => call(on ? "POST" : "DELETE", `/desk/messages/${encodeURIComponent(id)}/publish`, {});
export const whoAmI = () => call("GET", "/auth/me");
/* Release 77: the archive, and the count of threads new to the owner. */
export const deskArchive = (id, on) => call(on ? "POST" : "DELETE", `/desk/messages/${encodeURIComponent(id)}/archive`, {});
export const deskCount = () => call("GET", "/desk/count");
/* Runs to review (release 246, workers/api/src/lb/review.ts). */
export const deskReview = () => call("GET", "/desk/review");
export const deskReviewProof = (id) => call("GET", `/desk/review/${encodeURIComponent(id)}/proof`);
export const deskReviewDecide = (id, clear) => call("POST", `/desk/review/${encodeURIComponent(id)}`, { clear });
/* Reported runs (P3 of the rating plan, workers/api/src/lb/reported.ts). */
export const deskReports = () => call("GET", "/desk/reports");
export const deskReportsDecide = (run, action) => call("POST", "/desk/reports",
  run.kind === "race" || run.kind === "duel" || run.kind === "open" || run.kind === "page"
    ? { kind: run.kind, id: run.id, handle: run.handle, action }
    : { board: run.board, period: run.period, handle: run.handle, action });
/* The desk's Insights (release 109): counts, and the newest handles. */
export const deskInsights = (days = 30) => call("GET", `/desk/insights?days=${encodeURIComponent(days)}`);
/* The desk's partner keyboards (release 307, WQ8): the owner adds, edits
   and retires them; each is one definition by art/keyboards/schema.json. */
export const deskKeyboards = () => call("GET", "/desk/partner-keyboards");
export const deskKeyboardAdd = (definition) => call("POST", "/desk/partner-keyboards", { definition });
export const deskKeyboardEdit = (id, definition) => call("PUT", `/desk/partner-keyboards/${encodeURIComponent(id)}`, { definition });
/* Live chat, the owner's side (workers/api/src/chat/routes.ts). */
export const deskChat = () => call("GET", "/desk/chat");
export const deskChatOne = (c) => call("GET", `/desk/chat?c=${encodeURIComponent(c)}`);
export const deskChatSay = (c, body) => call("POST", "/desk/chat/say", { c, body });
export const deskChatEnd = (c) => call("POST", "/desk/chat/end", { c });
export const deskChatBlock = (c) => call("POST", "/desk/chat/block", { c });
export const deskChatUnblock = (id) => call("POST", "/desk/chat/unblock", { id });
export const deskChatSeen = (online) => call("POST", "/desk/chat/seen", { online });
export const deskChatHandle = (handle) => call("PUT", "/desk/chat/handle", { handle });
/* Coins for testing (workers/api/src/social/test-coins.ts), the owner's. */
export const deskTestCoins = () => call("GET", "/desk/test-coins");
export const deskTestCoinsGive = (handle, coins) => call("POST", "/desk/test-coins", coins ? { handle, coins } : { handle });
/* The shelf of keyboards people made (workers/api/src/social/keyboard-shelf.ts). */
export const deskShelf = () => call("GET", "/desk/keyboard-shelf");
export const deskShelfPut = (handle) => call("POST", "/desk/keyboard-shelf", { handle });
export const deskShelfRemove = (handle) => call("POST", "/desk/keyboard-shelf/remove", { handle });
/* Badges the owner gives by hand (workers/api/src/profile/badges.ts). */
export const deskBadges = () => call("GET", "/desk/badges");
export const deskBadgeGive = (handle) => call("POST", "/desk/badges", { handle, badge: "contributor" });
export const deskBadgeTake = (handle) => call("DELETE", "/desk/badges", { handle, badge: "contributor" });
export const deskTestCoinsRemove = (handle) => call("POST", "/desk/test-coins/remove", { handle });
export const deskKeyboardActive = (id, on) => call("POST", `/desk/partner-keyboards/${encodeURIComponent(id)}/${on ? "restore" : "retire"}`, {});
/* The desk's Planner (release 126): a draft post a day, with the owner's
   edits and the days marked posted. */
export const deskPlanner = (from, days = 7) => call("GET", `/desk/planner?from=${encodeURIComponent(from)}&days=${encodeURIComponent(days)}`);
export const deskPlannerSave = (day, title, body) => call("PUT", `/desk/planner/${encodeURIComponent(day)}`, { title, body });
export const deskPlannerPosted = (day, on) => call(on ? "POST" : "DELETE", `/desk/planner/${encodeURIComponent(day)}/posted`, {});

/* ---- what is published ---- */

export const published = (topic) => call("GET", `/published?topic=${encodeURIComponent(topic)}`, undefined, { anonymous: true });

/* ---- the board (release 47) ---- */

/* What anyone reads: no cookie goes with it. */
export const boardPosts = () => call("GET", "/board", undefined, { anonymous: true });
export const boardPost = (n) => call("GET", `/board/${encodeURIComponent(n)}`, undefined, { anonymous: true });
/* The owner's. */
export const deskBoard = () => call("GET", "/desk/board");
export const deskBoardGet = (n) => call("GET", `/desk/board/${encodeURIComponent(n)}`);
export const deskBoardCreate = (post) => call("POST", "/desk/board", post);
export const deskBoardEdit = (n, post) => call("PUT", `/desk/board/${encodeURIComponent(n)}`, post);
export const deskBoardUpdate = (n, text) => call("POST", `/desk/board/${encodeURIComponent(n)}/updates`, { text });
export const deskBoardDelete = (n) => call("DELETE", `/desk/board/${encodeURIComponent(n)}`, {});
/* The owner's priorities (release 50): { estimate, size, notes }. */
export const deskBoardArchive = (n, on) => call(on ? "POST" : "DELETE", `/desk/board/${encodeURIComponent(n)}/archive`, {});
export const deskBoardPlan = (n, plan) => call("PUT", `/desk/board/${encodeURIComponent(n)}/plan`, plan);
/* Votes, following and merging (release 48). An account service older
   than votes answers these with 404 not_found. */
export const boardMine = (n) => call("GET", `/board/${encodeURIComponent(n)}/me`);
export const boardVote = (n, on) => call(on ? "POST" : "DELETE", `/board/${encodeURIComponent(n)}/vote`, {});
export const boardFollow = (n, on) => call("PUT", `/board/${encodeURIComponent(n)}/follow`, { on });
export const deskBoardAsk = (n, ref) => call("POST", `/desk/board/${encodeURIComponent(n)}/asks`, { ref });
export const deskBoardUnask = (n, id) => call("DELETE", `/desk/board/${encodeURIComponent(n)}/asks/${encodeURIComponent(id)}`, {});
export const deskBoardMerge = (n, into) => call("POST", `/desk/board/${encodeURIComponent(n)}/merge`, { into });
/* Votes with fixed answers (release 71). The vote now is read without a
   cookie; an account service older than these answers 404 not_found. */
export const voteNow = () => call("GET", "/votes", undefined, { anonymous: true });
export const voteMine = () => call("GET", "/votes/me");
export const voteCast = (id, answer) => call("POST", `/votes/${encodeURIComponent(id)}`, { answer });
export const deskSecurity =(id) => call("POST", `/desk/messages/${encodeURIComponent(id)}/security`, {});

/* ---- words ---- */

export function dateText(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
