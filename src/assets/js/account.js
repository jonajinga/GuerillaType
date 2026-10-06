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
import { readSession, writeSession, clearSession, resolveStartup } from "./auth/session.js";

let current = null;           // the cached session object, or null
const listeners = new Set();

export const getAccount = () => current;

/* Subscribe to sign-in state. Returns an unsubscribe. */
export function onAccountChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function set(session) {
  current = session && session.user ? session : null;
  paintNav();
  for (const fn of listeners) { try { fn(current); } catch { /* one bad listener must not stop the rest */ } }
}

/* The server confirmed (or changed) who this is. */
export function adopt(user, expiresAt) {
  writeSession(user, expiresAt);
  set(readSession());
}

/* Forget the session on this device. The caller has already asked the
   server to revoke it, or could not reach it; either way the local copy
   goes, because a signed-out button that leaves you looking signed in is
   worse than one that could not reach the server. */
export function forgetLocally() {
  clearSession();
  set(null);
}

/* One line in the menu: who is signed in. The markup is only in builds
   with accounts, and stays hidden until there is something to say. */
function paintNav() {
  const line = document.querySelector("[data-account-line]");
  if (!line) return;
  const name = line.querySelector("[data-account-handle]");
  if (current && name) {
    name.textContent = current.user.handle || "";
    line.hidden = false;
  } else {
    line.hidden = true;
  }
}

let booted = null;

/* Resolve sign-in state once per page. Safe to call from several places;
   they all get the same promise. Resolves to
     { state: "signed-in" | "signed-out", fresh?, offline?, reason? }
   and never rejects. */
export function bootAccount() {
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
    adopt(me.user, me.expiresAt);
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
