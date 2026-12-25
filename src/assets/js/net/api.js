/* The ONLY place in the client that talks to the account API, apart
   from messages/api.js (release 46), the small door messages use in
   both builds, since a message needs no account.

   The project has never had scattered fetch calls and should not start
   now: one chokepoint means one place that knows about credentials, one
   place that decides what a 401 means, and one place to look when
   something is talking to the wrong host. */

/* Where the API lives. The build writes it into <meta name="gt-api">, and
   only when accounts are switched on (src/_data/site.js); a build without
   accounts has no such tag, never loads this module, and makes none of
   these requests. In production it is https://api.guerillatype.com, a
   sibling of the site's own host, which is what lets a first-party
   SameSite cookie carry the session. Locally it is a `wrangler dev` port. */
import { noteFlags } from "../social/name-flags.js";
import { noteWorn } from "../social/worn.js";
import { noteServerDate } from "../util/clock.js";
import { profileRoute } from "./profile-routes.js";
import { speaks, untilSettled, hold, notText } from "../social/speaks.js";

function base() {
  const meta = document.querySelector('meta[name="gt-api"]');
  const v = meta && meta.getAttribute("content");
  return (v || "").replace(/\/$/, "");
}

/* True when this build was given an API origin. */
export const apiConfigured = () => !!base();

export class ApiError extends Error {
  constructor(status, code, message, body) {
    super(message || code);
    this.status = status;
    this.code = code;
    // Whatever else the server said, for the callers that need it.
    this.body = body || null;
  }
  /* "The network is gone" and "the server said no" demand completely
     different handling -- one is a retry, the other is a sign-out. */
  get offline() { return this.status === 0; }
}

let onUnauthenticated = null;
export function setUnauthenticatedHandler(fn) { onUnauthenticated = fn; }

/* A route that is the profile's goes only from one that speaks for the
   account (social/speaks.js). `profile` names the profile a run was typed
   in, when it may not be the open one; `settled` marks what was kept and
   has been decided. */
const SETTLE_MS = 4000;
/* null when the request may go now: request() then sends it inside the
   caller's own event, which a page being left depends on (sync/engine.js,
   flushOnHide). Otherwise a promise that settles it. */
function mayGo(path, init) {
  const kind = init.anonymous || init.settled ? null : profileRoute(init.method, path);
  return !kind || speaks(init.profile) === "yes" ? null : decide(kind, path, init);
}
async function decide(kind, path, init) {
  let s = speaks(init.profile);
  if (s === "waiting") s = await untilSettled(SETTLE_MS, init.profile);
  if (s === "yes") return;
  if (s === "waiting") {
    if (kind === "count" && hold(init.method, path, init.body, init.profile)) throw new ApiError(425, "held", "Kept in this browser. It goes as soon as this browser has read your account.");
    throw new ApiError(425, "speaks_waiting", "This browser has not read your account yet. Try again in a moment.");
  }
  throw new ApiError(403, "speaks_not", `${notText()} Choose which profiles do under You, Account.`);
}

/* One request, with the session and with every failure turned into an
   ApiError. Returns the Response of a request that succeeded. */
async function request(path, init, headers) {
  const asked = mayGo(path, init);
  if (asked) await asked;
  const { quiet, anonymous, profile, settled, ...rest } = init;
  let res;
  const sentAt = Date.now();
  try {
    res = await fetch(base() + path, {
      ...rest,
      // Cookie auth: the session rides here, never in JS-readable storage.
      // `anonymous` is for the public reads (a profile page) that do not
      // need to know who is asking and so are not told.
      credentials: anonymous ? "omit" : "include",
      headers,
    });
  } catch (e) {
    throw new ApiError(0, "network_error", "The service could not be reached. Check your connection and try again.");
  }
  /* The service's clock, for the times sync's changes carry (util/clock.js). */
  try { noteServerDate(res.headers.get("Date"), sentAt, Date.now()); } catch {}

  if (res.status === 401) {
    // `quiet` exists so the startup probe can interpret its own 401
    // without triggering a redirect loop.
    if (!quiet && onUnauthenticated) onUnauthenticated();
    throw new ApiError(401, "unauthenticated", "Sign in to continue.");
  }

  if (!res.ok) {
    let code = "http_" + res.status, message = res.statusText, body = null;
    try {
      body = await res.json();
      code = body.error || code;
      message = body.message || message;
    } catch {}
    throw new ApiError(res.status, code, message, body);
  }
  return res;
}

/* JSON in, JSON out. Every answer passes the country flags it carries
   beside codenames to social/name-flags.js (release flags), so a
   codename drawn from it shows its flag. */
export async function apiFetch(path, init = {}) {
  const res = await request(path, init, { ...(init.body ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) });
  if (res.status === 204) return null;
  const body = await res.json();
  try { noteFlags(body); noteWorn(body); } catch { /* the answer stands without them */ }
  return body;
}

/* The same door for bodies that are not JSON. Sync uploads and downloads
   bytes; the caller says what they are and reads the Response itself. */
export function apiRaw(path, init = {}) {
  return request(path, init, { ...(init.headers || {}) });
}

export const getMe = (opts = {}) => apiFetch("/auth/me", { ...opts });
export const logout = () => apiFetch("/auth/logout", { method: "POST", quiet: true });
export const logoutAll = () => apiFetch("/auth/logout-all", { method: "POST", quiet: true });
export const rerollHandle = () => apiFetch("/auth/handle/reroll", { method: "POST" });
export const deleteAccount = async () => { (await import("../room.js")).adultsOnly(); return apiFetch("/auth/account", { method: "DELETE" }); };

/* Public profile (M4). The three /me/public calls are the owner's, and
   only ever made from a signed-in page; GET /u/:handle is anybody's,
   made without credentials, and is only made by the /u/ page itself
   when the Pages Function did not already put the answer in the page
   (functions/u/[[handle]].js). A 401 from the owner's calls is passed
   on quietly: the publisher runs in the background on every page, and
   a background job must not be what signs somebody out. */
export const getMyPublic = () => apiFetch("/me/public", { quiet: true });
/* `auto`: the browser's own publish, not a press of the switch, which
   the service refuses once the person has turned the page off. */
export const putMyPublic = (profileId, summary, { auto = false } = {}) =>
  apiFetch("/me/public", { method: "PUT", quiet: true, body: JSON.stringify(auto ? { profileId, summary, auto: true } : { profileId, summary }) });
export const deleteMyPublic = () => apiFetch("/me/public", { method: "DELETE", quiet: true });
/* The kept rank (engine/rank.js; social/kept-rank-sync.js): this browser's
   rank and its counts folded into the account's, and the folded rank
   sent back. */
export const putMyRank = (kept) =>
  apiFetch("/me/rank", { method: "PUT", quiet: true, body: JSON.stringify({ rankNo: kept.n, held: kept.held }) });
export const getMyBadges = () => apiFetch("/me/badges", { quiet: true });
/* The account's picture (release 41b; workers/api/src/social/pictures.ts):
   one picture id, or "" for none. Sent by social/picture-account.js when
   it changes and after sign-in, quietly, as the publisher's calls are. */
export const putMyPicture = (pic) =>
  apiFetch("/me/picture", { method: "PUT", quiet: true, body: JSON.stringify({ pic }) });
/* The country flag beside the codename (release flags; workers/api/src/
   social/codename-flag.ts): an ISO code, or "" for none. Sent by
   social/picture-account.js with the picture, quietly. */
export const putMyFlag = (flag) =>
  apiFetch("/me/flag", { method: "PUT", quiet: true, body: JSON.stringify({ flag }) });
/* What the account's picture wears (workers/api/src/social/worn.ts): item
   ids, or an empty list for nothing or with Show what I wear off. Sent
   by social/picture-account.js with the picture, quietly. */
export const putMyWorn = (worn) =>
  apiFetch("/me/worn", { method: "PUT", quiet: true, body: JSON.stringify({ worn }) });
/* The body of the account's character (workers/api/src/social/body.ts):
   one short value, or "" for the plain body or with Show what I wear off.
   Sent by social/picture-account.js when it changes, quietly. */
export const putMyBody = (body) =>
  apiFetch("/me/body", { method: "PUT", quiet: true, body: JSON.stringify({ body }) });
/* A profile's facts for the totals from synced profiles (release 61;
   workers/api/src/totals/people.ts), sent and deleted quietly by
   social/profile-facts.js, as the publisher's calls are. */
export const putProfileFacts = (profileId, facts) =>
  apiFetch("/totals/profile/" + encodeURIComponent(profileId), { method: "PUT", quiet: true, body: JSON.stringify({ facts }) });
export const deleteProfileFacts = (profileId) =>
  apiFetch("/totals/profile/" + encodeURIComponent(profileId), { method: "DELETE", quiet: true });
/* How many public pages hold each ribbon (ribbons and devices): the
   same for everyone, so asked without credentials. */
export const getRibbonRarity = () => apiFetch("/ribbons/rarity", { anonymous: true, quiet: true });
/* The shelf of keyboards people made. Signed in, it leaves out anyone blocked. */
export const getKeyboardShelf = () => apiFetch("/keyboards/shelf", { quiet: true });
export const getPublicProfile = (handle) =>
  apiFetch("/u/" + encodeURIComponent(handle), { quiet: true, anonymous: true });

/* Ask for a sign-in link by email. The API answers the same way whether
   or not the address has an account, so there is nothing to learn from
   the reply beyond "the request was accepted". `token` is the check that a
   person is asking (util/person-check.js), and is always sent, empty
   when there is none: it tells the service that this page can say every
   answer it gives. */
export const requestEmailLink = (email, redirect, token, only) =>
  apiFetch("/auth/email", { method: "POST", quiet: true, body: JSON.stringify({ email, redirect: redirect || location.pathname, token: token || "", ...(only ? { only: true } : {}) }) });

/* Provider sign-in is a full-page navigation, not a fetch -- the OAuth
   dance needs real redirects. `only`, here and above: sign in, and never
   make an account (Sign in, not Create an account; release 953). */
export function beginLogin(provider, returnPath, only) {
  const p = new URLSearchParams({ provider, redirect: returnPath || location.pathname, ...(only ? { only: "1" } : {}) });
  location.assign(`${base()}/auth/login?${p}`);
}
