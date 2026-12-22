/* Friend invites (release 96): the rules the account service and the
   site share (workers/api/src/social/invites.ts).

   A code is eight characters from an alphabet with no look-alikes (no
   0 and O, no 1, I and L), written XXXX-XXXX, so it can be read aloud
   or typed on another device. The same code is the link /f/XXXX-XXXX
   and its QR code. It lasts INVITE_DAYS days or INVITE_USES friends,
   whichever comes first (the owner's answer Q8). */

export const INVITE_DAYS = 7;
export const INVITE_USES = 10;
/* Friends and requests one account can have (social/routes.ts). */
export const MAX_FOLLOWS = 100;
export const INVITE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const LEN = 8;

/* "abcd efgh", "ABCD-EFGH" or "abcdefgh" -> "ABCD-EFGH"; null when it
   is not a code. */
export function normalizeInvite(raw) {
  const s = String(raw == null ? "" : raw).toUpperCase().replace(/[\s-]/g, "");
  if (s.length !== LEN || ![...s].every((c) => INVITE_ALPHABET.includes(c))) return null;
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

export function randomInvite() {
  const bytes = new Uint8Array(LEN);
  crypto.getRandomValues(bytes);
  const s = [...bytes].map((b) => INVITE_ALPHABET[b % INVITE_ALPHABET.length]).join("");
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

/* The link: https://guerillatype.com/f/ABCD-EFGH. */
export const inviteUrl = (code, origin = typeof location !== "undefined" ? location.origin : "https://guerillatype.com") => `${String(origin).replace(/\/$/, "")}/f/${code}`;
