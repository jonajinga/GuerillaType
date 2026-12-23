/* A place put away on a shared computer (workers/api/src/auth/place.ts). */
import { apiFetch } from "./api.js";

const send = (method, path, body) => apiFetch(path, { method, quiet: true, body: JSON.stringify(body || {}) });

/* GET /auth/place -> { away: [{ ref, user, handle, since, left, letIn,
   ways }], here: { user, ways, numbers, open } | null } */
export const placeState = () => apiFetch("/auth/place", { quiet: true });
export const setNumbers = (secret) => send("PUT", "/auth/place/numbers", { secret });
export const putAway = () => send("POST", "/auth/place/away");
export const openPlace = (ref, secret) => send("POST", "/auth/place/open", secret ? { ref, secret } : { ref });
export const mailPlace = (ref) => send("POST", "/auth/place/mail", { ref });
/* Where this account is put away, and letting one of them in. */
export const listPlaces = () => apiFetch("/auth/places", { quiet: true });
export const endPlace = (ref) => send("POST", "/auth/places/end", { ref });
export const letIn = (ref) => send("POST", "/auth/places/let-in", { ref });

const text = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export const newSalt = () => text(crypto.getRandomValues(new Uint8Array(32)));

/* The six numbers, made into a secret with the salt this browser keeps.
   Only the secret is sent, and nothing kept here can say whether a guess
   is right: that takes the service, which stops at five. */
export async function secretFrom(numbers, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(numbers), "PBKDF2", false, ["deriveBits"]);
  return text(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: 310000 }, key, 256));
}
