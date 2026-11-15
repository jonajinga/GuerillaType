/* Follow, wherever a handle shows (plans/quiet.md, the profiles board):
   on a public profile and beside the handle on a watched run. The
   leaderboards' rows have their own.

   Only for somebody signed in, and never on their own handle. A visitor
   who is not signed in sees a plain link to Sign in instead (P3), which
   the page's markup holds, so nothing here runs for them and their
   browser asks the account service nothing. Signed in, the button first
   asks whether you follow this person (GET /friends, the same quiet
   read the Friends page makes), then follows or unfollows on a press.
   Nobody is told when they are followed. */

import { readSession } from "../auth/session.js";

const ERRORS = {
  not_found: "That handle cannot be followed.",
  self: "That is your own handle.",
  too_many: "You already follow 100 people, which is the most. Unfollow someone first.",
};
function explain(e) {
  if (e && ERRORS[e.code]) return ERRORS[e.code];
  if (e && e.offline) return "The account service could not be reached. Check your connection and try again.";
  if (e && e.status === 401) return "Your sign-in has ended. Sign in again to follow people.";
  if (e && e.status === 429) return "Too many attempts. Wait a minute, then try again.";
  return "That could not be changed. Please try again.";
}

/* Who is signed in on this browser, by the session cache: "" for nobody. */
export function signedInHandle() {
  const s = readSession();
  return (s && s.user && s.user.handle) || "";
}

/* Wire `btn` to follow `handle`. `note` is an element that says what
   happened (role="status"). Resolves to "self" on your own handle,
   "out" signed out (the button stays hidden for both), else "ready".
   `known`, when given, is the answer of GET /friends the caller already
   has, so it is not asked twice. */
export async function mountFollow(btn, handle, note, known) {
  const me = signedInHandle();
  if (!btn || !handle) return "out";
  if (!me) return "out";
  if (me === handle) return "self";
  const say = (msg) => { if (note) { note.textContent = msg; note.hidden = !msg; } };
  let following = false;
  const paint = () => {
    btn.textContent = following ? "Following" : "Follow";
    btn.setAttribute("aria-pressed", String(following));
    btn.setAttribute("aria-label", following ? `Following ${handle}. Press to unfollow.` : `Follow ${handle}`);
  };
  paint();
  btn.hidden = false;
  let api = null;
  try {
    api = await import("../net/social-api.js");
    /* `known`: GET /friends already asked by the caller (social/run-by.js). */
    const f = known || await api.getFriends();
    following = ((f && f.following) || []).some((x) => x && x.handle === handle);
    paint();
  } catch { /* the press will say what is wrong */ }
  btn.addEventListener("click", async () => {
    btn.disabled = true;
    try {
      api = api || await import("../net/social-api.js");
      if (following) { await api.unfollowHandle(handle); following = false; say(`You no longer follow ${handle}.`); }
      else {
        const res = await api.followHandle(handle);
        following = true;
        say(res && res.mutual ? `You and ${handle} follow each other: you are friends.` : `You follow ${handle}.`);
      }
    } catch (e) {
      say(explain(e));
    } finally {
      btn.disabled = false;
      paint();
    }
  });
  return "ready";
}
