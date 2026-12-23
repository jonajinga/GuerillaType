/* Optional accounts: the part that runs on every page.

   This module is only ever loaded when the build was given an API origin
   (main.js checks for <meta name="gt-api"> before importing it), so a
   build without accounts ships none of this behaviour and makes none of
   these requests.

   Three promises it keeps, in order of importance:

   1. AN ANONYMOUS VISITOR NEVER TOUCHES THE API. With no cached session
      and no sign-in just completed, boot returns before any request is
      made. "Nothing leaves your device unless you sign in" has to be
      literally true, and this early return is what makes it so.

   2. IT NEVER DELAYS THE PAGE. The cached session paints immediately and
      is confirmed in the background. main.js does not await this.

   3. A FAILED REQUEST IS NOT A SIGN-OUT. Only a 401 means the session is
      gone. A dead network, a 5xx or a misconfigured origin all mean we
      could not ask, and signing somebody out because a server hiccuped is
      the worst available response; the grace window in auth/session.js
      exists for exactly that. */

import { getMe } from "./net/api.js";
import { inChildRoom } from "./room.js";
import { HANDS_OVER_EARLY } from "./social/hand-over-switch.js";
import { readSession, writeSession, clearSession, resolveStartup } from "./auth/session.js";
import { KEY_PUBLIC } from "./storage.js";
import { inGroupFor } from "./social/in-group.js";

let current = null;           // the cached session object, or null
const listeners = new Set();

export const getAccount = () => current;

/* Subscribe to sign-in state. Returns an unsubscribe. */
export function onAccountChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function set(session, opts) {
  current = session && session.user ? session : null;
  paintNav();
  followWithSync(opts);
  followWithPublisher();
  followWithPicture();
  followWithFacts();
  followWithKeptRank();
  followWithHandOver();
  followWithLateAddition();
  followWithSpeaks(opts);
  for (const fn of listeners) { try { fn(current); } catch { /* one bad listener must not stop the rest */ } }
  /* For what follows sign-in without loading this module: the You
     button (social/you-button.js) and the You page's head. */
  try { window.dispatchEvent(new CustomEvent("gt:account")); } catch { /* no window */ }
}

/* The account's picture (release 41b): sent after sign-in and whenever
   it changes, so friends see it always (social/picture-account.js).
   Fetched only while somebody is signed in. */
let pictureSync = null;
function followWithPicture() {
  const session = current;
  if (session) {
    if (!pictureSync) pictureSync = import("./social/picture-account.js").catch(() => { pictureSync = null; return null; });
    pictureSync.then((m) => { if (m && current === session) m.startPictureSync(session.user); });
  } else if (pictureSync) {
    pictureSync.then((m) => { if (m && !current) m.stopPictureSync(); });
  }
}

/* The open profile's facts for the totals from synced profiles (release
   61): sent after a sync when they change, and only while Count my
   visits is on (social/profile-facts.js). Fetched only while somebody is
   signed in. */
let factsSync = null;
function followWithFacts() {
  const session = current;
  if (session) {
    if (!factsSync) factsSync = import("./social/profile-facts.js").catch(() => { factsSync = null; return null; });
    factsSync.then((m) => { if (m && current === session) m.startProfileFacts(session.user); });
  } else if (factsSync) {
    factsSync.then((m) => { if (m && !current) m.stopProfileFacts(); });
  }
}

/* The gear and coins this browser counted, handed to the account once,
   after a clean sync (social/hand-over.js). */
let handOver = null;
function followWithHandOver() {
  const session = current;
  if (session) {
    if (!handOver) handOver = import("./social/hand-over.js").catch(() => { handOver = null; return null; });
    handOver.then((m) => { if (m && current === session) m.startHandOver(session.user); });
  } else if (handOver) {
    handOver.then((m) => { if (m && !current) m.stopHandOver(); });
  }
}

/* The kept rank (engine/rank.js): this browser's rank and the account's
   folded after each sync, so the higher stands on both
   (social/kept-rank-sync.js). Fetched only while somebody is signed in. */
let keptRankSync = null;
function followWithKeptRank() {
  const session = current;
  if (session) {
    if (!keptRankSync) keptRankSync = import("./social/kept-rank-sync.js").catch(() => { keptRankSync = null; return null; });
    keptRankSync.then((m) => { if (m && current === session) m.startKeptRank(session.user); });
  } else if (keptRankSync) {
    keptRankSync.then((m) => { if (m && !current) m.stopKeptRank(); });
  }
}

/* A profile that joins after the account's purse has started adds its own
   count once (social/late-addition.js), under the hand-over's switch.
   Fetched only while somebody is signed in. */
let lateAddition = null;
function followWithLateAddition() {
  if (!HANDS_OVER_EARLY) return;
  const session = current;
  if (session) {
    if (!lateAddition) lateAddition = import("./social/late-addition.js").catch(() => { lateAddition = null; return null; });
    lateAddition.then((m) => { if (m && current === session) m.startLateAddition(session.user); });
  } else if (lateAddition) {
    lateAddition.then((m) => { if (m && !current) m.stopLateAddition(); });
  }
}

/* Which profile speaks for the account (social/speaks.js), settled after
   a sync for a person with several (social/speaks-settle.js). Fetched
   only while somebody is signed in. */
let speaking = null;
function followWithSpeaks(opts) {
  const session = current;
  if (session) {
    if (!speaking) speaking = import("./social/speaks-settle.js").catch(() => { speaking = null; return null; });
    speaking.then((m) => { if (m && current === session) m.startSpeaks(session.user, opts); });
  } else if (speaking) {
    speaking.then((m) => { if (m && !current) m.stopSpeaks(); });
  }
}

/* Sync follows sign-in state, and is not part of this file: the engine
   is a separate module that is fetched the first time somebody is
   actually signed in, so a signed-out visitor in a build with accounts
   still downloads none of it. `syncEngine` is a promise so that a
   sign-out arriving before the import settles is still delivered, in
   order. A failed import is forgotten and tried again next time; it
   costs syncing on this page and nothing else. */
let syncEngine = null;
export function loadSync() {
  if (!syncEngine) syncEngine = import("./sync/engine.js").catch(() => { syncEngine = null; return null; });
  return syncEngine;
}
function followWithSync(opts) {
  const session = current;
  if (session) {
    loadSync().then((engine) => {
      // Only if this is still who is signed in.
      if (!engine || current !== session) return;
      engine.startSync(session.user, {
        now: !!(opts && opts.fresh),
        // The server said the session is over while syncing: the same
        // thing a 401 on the startup check means.
        onSignedOut: () => { if (current === session) forgetLocally(); },
      });
    });
  } else if (syncEngine) {
    syncEngine.then((engine) => { if (engine && !current) engine.stopSync(); });
  }
}

/* The public profile publisher follows sign-in state the same way, with
   one more condition: it is fetched unless this browser knows the
   person turned "Show a public profile" off (a hint kept in
   localStorage under KEY_PUBLIC; the Account card corrects it from the
   server). The page starts on (the owner, 23 November 2026), so a
   signed-in person this browser has no word on gets it published. See
   sync/publish.js. */
let publisher = null;
export function loadPublisher() {
  if (!publisher) publisher = import("./sync/publish.js").catch(() => { publisher = null; return null; });
  return publisher;
}
function publicHintOn(userId) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
    if (!v || v.account !== userId) return true;
    return !!v.on || !v.off;
  } catch { return false; }
}
function followWithPublisher() {
  const session = current;
  if (session && publicHintOn(session.user.id)) {
    loadPublisher().then((m) => { if (m && current === session) m.startPublisher(session.user); });
  } else if (publisher) {
    // Signed out, or somebody else signed in who turned it off:
    // either way the publisher stops, so it can never send one
    // account's choice with another account's session.
    publisher.then((m) => { if (m && (!current || !publicHintOn(current.user.id))) m.stopPublisher(); });
  }
}

/* The server confirmed (or changed) who this is. */
export function adopt(user, expiresAt, opts) {
  writeSession(user, expiresAt);
  set(readSession(), opts);
}

/* Forget the session on this device. The caller has already asked the
   server to revoke it, or could not reach it; either way the local copy
   goes, because a signed-out button that leaves you looking signed in is
   worse than one that could not reach the server. */
export function forgetLocally() {
  clearSession();
  set(null);
}

/* Beside Account, in the You panel and the phone menu: who is signed
   in. The markup is only in builds with accounts, and stays hidden
   until there is something to say. */
function paintNav() {
  /* The header's sign-in button is the account button once signed in. */
  document.documentElement.toggleAttribute("data-signed-in", !!current);
  /* The Group race row (release 41e): only for an account this browser
     last heard is in a group, and never signed out. */
  document.documentElement.toggleAttribute("data-in-group", !!(current && current.user && inGroupFor(current.user.id)));
  document.querySelectorAll("[data-header-signin]").forEach((a) => {
    const label = current ? "Account" : "Sign in";
    a.setAttribute("aria-label", label);
    a.setAttribute("data-tip", current && current.user.handle ? `Account: ${current.user.handle}` : label);
  });
  document.querySelectorAll("[data-account-line]").forEach((line) => {
    const name = line.querySelector("[data-account-handle]");
    if (current && name) {
      name.textContent = current.user.handle || "";
      line.hidden = false;
    } else {
      line.hidden = true;
    }
  });
}

let booted = null;

/* Resolve sign-in state once per page. Safe to call from several places;
   they all get the same promise. Resolves to
     { state: "signed-in" | "signed-out", fresh?, offline?, reason? }
   and never rejects. */
/* Another tab signed out, or signed in as somebody else.

   Sign-in state is resolved once per page load, and a tab that missed
   the change would go on syncing with whatever cookie the browser now
   holds: uploading after a sign-out, or, once another person signed
   in, moving profiles between the two accounts. The session cache is
   in localStorage, so a change to it in one tab reaches every other
   tab as a storage event, and this follows it. (The engine also
   re-reads the cache before it sends anything; see sync/engine.js.) */
if (typeof window !== "undefined") {
  window.addEventListener("storage", (ev) => {
    if (ev.key !== null && ev.key !== "tt:session.v1") return;
    const s = readSession();
    const was = current && current.user && current.user.id;
    const now = s && s.user && s.user.id;
    if (was === now) { if (s) set(s); return; }
    set(now ? s : null);
  });
}

export function bootAccount() {
  /* A child's place has no account, and a sign-in that ends here is the
     adult's way back: /who/ alone deals with it (pages/who-page.js). */
  if (inChildRoom()) return Promise.resolve({ state: "signed-out", reason: "child" });
  if (!booted) booted = run().catch(() => ({ state: current ? "signed-in" : "signed-out", offline: true }));
  return booted;
}

async function run() {
  /* The API sends people back with ?auth=ok after a completed sign-in.
     That marker is the ONLY thing, besides an existing cached session,
     that makes this page ask the server who it is: see promise 1. It is
     stripped straight away so a refresh or a shared URL does not carry
     it. A marker somebody typed by hand costs one request that answers
     401, and nothing else. */
  const params = new URLSearchParams(location.search);
  const returned = params.get("auth") === "ok";
  if (returned) {
    params.delete("auth");
    const q = params.toString();
    try { history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash); } catch {}
  }

  const start = resolveStartup();
  if (start.state === "signed-in") set(start.session);
  if (start.state === "signed-out" && !returned) return { state: "signed-out", reason: start.reason };

  try {
    const me = await getMe({ quiet: true });
    // `fresh`: somebody has just signed in, so look at the account now
    // instead of waiting for the usual quiet moment.
    adopt(me.user, me.expiresAt, { fresh: returned });
    return { state: "signed-in", fresh: returned };
  } catch (e) {
    if (e && e.status === 401) {
      forgetLocally();
      return { state: "signed-out", reason: returned ? "no_session" : "revoked" };
    }
    /* Could not ask. Inside the grace window the cached session is
       already painted and stays. Past it (state "verify") nothing was
       painted, and nothing is: the cache is kept, so the next successful
       check restores it, but an unconfirmed stale session is not shown
       as signed in. */
    return { state: current ? "signed-in" : "signed-out", offline: true };
  }
}
