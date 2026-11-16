/* Whether the person signed in is in a group (release 41e): a menu row
   marked only: "group" shows only then ([data-group-only],
   components/social.css). Group race was that row until release 76
   moved it to each group's own rows inside Groups (M.4); no row uses
   the mark now, and it is kept for one that will.

   The mark is html[data-in-group], set before the first paint by the
   early script in layouts/base.njk from what this browser last learned,
   kept in localStorage under KEY for the account it was learned for
   ({ uid, n }), so the row neither flashes in nor flashes out. It is
   learned from the account service whenever it says: the count the dot
   on You asks for (social/notice-dot.js, GET /inbox/count, which gives
   `groups`), and the Groups and Group race pages. An account service
   that does not say leaves what is kept. Signing out, or another
   account, takes the mark away (account.js); the key itself is
   forgotten with the session (auth/session.js, clearSession). Builds
   with accounts only. */

export const IN_GROUP_KEY = "gt:in-group";

/* Kept for `uid`: in a group? */
export function inGroupFor(uid) {
  if (!uid) return false;
  try {
    const g = JSON.parse(localStorage.getItem(IN_GROUP_KEY) || "null");
    return !!(g && g.uid === uid && g.n > 0);
  } catch {
    return false;
  }
}

/* The account service says `uid` is in `n` groups. */
export function setInGroup(uid, n) {
  if (!uid || !Number.isFinite(Number(n))) return;
  const count = Math.max(0, Math.floor(Number(n)));
  try { localStorage.setItem(IN_GROUP_KEY, JSON.stringify({ uid, n: count })); } catch {}
  document.documentElement.toggleAttribute("data-in-group", count > 0);
}

export function forgetInGroup() {
  try { localStorage.removeItem(IN_GROUP_KEY); } catch {}
  document.documentElement.removeAttribute("data-in-group");
}
