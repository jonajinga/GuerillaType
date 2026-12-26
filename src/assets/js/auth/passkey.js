/* Passkeys in the browser (release 28; the Worker's side is
   workers/api/src/auth/passkey.ts). A passkey is added from the Account
   card by someone already signed in, and then signs them in with the
   device's fingerprint, face, or screen lock. Sign-in asks for no name:
   the browser offers the passkeys it holds for this site.

   Nothing here runs until a button is pressed, so a visitor who never
   signs in still sends the account service nothing.

   Written from the Web Authentication API as browsers document it. */

import { apiFetch } from "../net/api.js";

export const passkeysSupported = () =>
  typeof window !== "undefined" && typeof window.PublicKeyCredential === "function" && !!(navigator.credentials && navigator.credentials.create && navigator.credentials.get);

const toBytes = (s) => {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const toText = (buf) => {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/* What a failure means to the person, in the site's words. `cancelled`
   marks the person closing the browser's own prompt, which needs no
   message of ours. */
export class PasskeyError extends Error {
  constructor(message, cancelled = false) { super(message); this.cancelled = cancelled; }
}
function fromBrowser(e, doing) {
  const name = e && e.name;
  if (name === "NotAllowedError" || name === "AbortError") return new PasskeyError("", true);
  if (name === "InvalidStateError") return new PasskeyError("This device already holds a passkey for your account.");
  if (name === "SecurityError") return new PasskeyError("Passkeys work only on the site's own address.");
  return new PasskeyError(`Your browser could not ${doing}. Try again, or sign in another way.`);
}

export const listPasskeys = () => apiFetch("/auth/passkeys", { quiet: true });
export const removePasskey = (id) => apiFetch("/auth/passkeys/" + encodeURIComponent(id), { method: "DELETE" });

/* Make a passkey on this device and add it to the account. Resolves to
   { passkeys, max }. */
export async function addPasskey() {
  const o = await apiFetch("/auth/passkeys/options", { method: "POST", body: "{}" });
  const pk = o.publicKey;
  let cred;
  try {
    cred = await navigator.credentials.create({ publicKey: {
      ...pk,
      challenge: toBytes(pk.challenge),
      user: { ...pk.user, id: toBytes(pk.user.id) },
      excludeCredentials: (pk.excludeCredentials || []).map((c) => ({ ...c, id: toBytes(c.id) })),
    } });
  } catch (e) { throw fromBrowser(e, "make a passkey"); }
  const r = cred && cred.response;
  if (!r || typeof r.getPublicKey !== "function" || typeof r.getAuthenticatorData !== "function") throw new PasskeyError("This browser is too old to add a passkey.");
  const key = r.getPublicKey();
  if (!key) throw new PasskeyError("This kind of passkey is not supported.");
  return apiFetch("/auth/passkeys", { method: "POST", body: JSON.stringify({
    token: o.token,
    id: toText(cred.rawId),
    clientDataJSON: toText(r.clientDataJSON),
    authenticatorData: toText(r.getAuthenticatorData()),
    publicKey: toText(key),
    alg: r.getPublicKeyAlgorithm(),
  }) });
}

/* Sign in with a passkey this device holds. Resolves once the session
   cookie is set; the caller then asks who it is. */
/* `place`: to open a place put away on a shared computer (/who/), for
   which the device must check who is there, and not only that someone is. */
export async function signInWithPasskey({ place = false } = {}) {
  const o = await apiFetch(`/auth/passkey/options${place ? "?verify=1" : ""}`, { method: "POST", quiet: true, body: "{}" });
  let cred;
  try {
    cred = await navigator.credentials.get({ publicKey: { ...o.publicKey, challenge: toBytes(o.publicKey.challenge) } });
  } catch (e) { throw fromBrowser(e, "use a passkey"); }
  const r = cred && cred.response;
  if (!r) throw new PasskeyError("Your browser could not use a passkey. Try again, or sign in another way.");
  try {
    await apiFetch("/auth/passkey", { method: "POST", quiet: true, body: JSON.stringify({
      token: o.token,
      id: toText(cred.rawId),
      clientDataJSON: toText(r.clientDataJSON),
      authenticatorData: toText(r.authenticatorData),
      signature: toText(r.signature),
      ...(place ? { place: true } : {}),
    }) });
  } catch (e) {
    /* The service answers 401 for a passkey it does not know. */
    if (e && e.status === 401) throw new PasskeyError("That passkey is not on an account here. Sign in another way, then add it below.");
    throw e;
  }
}
