/* Add friend, in plain sight (release 83; plans/boards.md, "Release 83,
   Add friend in plain sight"). It took Follow's place (plans/quiet.md,
   the profiles board) wherever a handle shows: a public profile, a
   watched or shared run, a leaderboard row's sheet, a group's members,
   a duel's result, and the requests waiting on Friends.

   A friend is a follow returned (workers/api/src/social/routes.ts), so a
   request is a follow not returned yet: one press sends it, and the
   person asked finds it in their inbox with Accept and Decline
   (social/friend-asks.ts on the account service). The button says where
   the two of you stand:

   - Add friend: nothing between you yet. Pressing it sends the request.
   - Request sent: you asked. It stays so until they answer; a request
     they declined looks the same, for 30 days, so nobody is told no.
   - Accept request: they asked you. Pressing it makes you friends.
   - Friends: you are.

   There is no button on your own handle, nor for anyone either of you
   has blocked (the service leaves them out of its answer), nor for a
   visitor who is not signed in: a page that has room says "Sign in to
   add friends" with a link in the button's place, which its markup
   holds, so a signed-out browser asks the account service nothing.
   Signed in, a page asks where you stand with every handle it shows in
   one quiet read (GET /friends/state). */

import { readSession } from "../auth/session.js";

const ERRORS = {
  not_found: "That codename cannot be added.",
  self: "That is your own codename.",
  too_many: "You already have 100 friends and requests, which is the most. Remove someone under You, Friends, People first.",
  daily_limit: "You have sent 20 things today, which is the most. Try again tomorrow.",
};
export function explain(e) {
  if (e && ERRORS[e.code]) return ERRORS[e.code];
  if (e && e.offline) return "The account service could not be reached. Check your connection and try again.";
  if (e && e.status === 401) return "Your sign-in has ended. Sign in again to add friends.";
  if (e && e.status === 429) return "Too many attempts. Wait a minute, then try again.";
  return "That could not be sent. Please try again.";
}

/* Who is signed in on this browser, by the session cache: "" for nobody. */
export function signedInHandle() {
  const s = readSession();
  return (s && s.user && s.user.handle) || "";
}

const api = () => import("../net/social-api.js");

/* Where you stand with each of `handles`: a Map of handle to state, with
   your own, unknown and blocked handles left out; null when the service
   could not say. Asked at most 100 at a time. */
export async function friendStates(handles) {
  const list = [...new Set((handles || []).filter(Boolean))].filter((h) => h !== signedInHandle());
  const out = new Map();
  if (!signedInHandle() || !list.length) return out;
  try {
    const m = await api();
    for (let i = 0; i < list.length; i += 100) {
      const r = await m.getFriendStates(list.slice(i, i + 100));
      for (const [h, s] of Object.entries((r && r.states) || {})) out.set(h, s);
    }
    return out;
  } catch {
    return null;
  }
}

const LABELS = {
  none: (h) => ["Add friend", `Add ${h} as a friend`],
  asked: (h) => ["Request sent", `Friend request sent to ${h}`],
  asks_you: (h) => ["Accept request", `Accept ${h}'s friend request`],
  friends: (h) => ["Friends", `You and ${h} are friends`],
};
/* The two states a press cannot change. */
const settled = (s) => s === "asked" || s === "friends";

/* Draw `btn` for `state`. A settled button keeps its focus and its
   place, says what it is, and does nothing when pressed. */
export function paintFriendButton(btn, handle, state) {
  const [text, aria] = (LABELS[state] || LABELS.none)(handle);
  btn.textContent = text;
  btn.setAttribute("aria-label", aria);
  btn.dataset.friendState = state;
  if (settled(state)) btn.setAttribute("aria-disabled", "true");
  else btn.removeAttribute("aria-disabled");
  /* The filled look only while there is something to do. */
  if (btn.dataset.friendPrimary === undefined) btn.dataset.friendPrimary = btn.classList.contains("btn--primary") ? "1" : "0";
  if (btn.dataset.friendPrimary === "1") btn.classList.toggle("btn--primary", !settled(state));
}

/* Wire `btn` for `handle` in `state`. `say` writes what happened, to a
   status line. Resolves nothing; a press sends one request. */
export function wireFriendButton(btn, handle, state, say = () => {}) {
  let now = state;
  paintFriendButton(btn, handle, now);
  btn.hidden = false;
  btn.addEventListener("click", async () => {
    if (settled(now) || btn.dataset.busy) return;
    btn.dataset.busy = "1";
    try {
      const r = await (await api()).askFriend(handle);
      now = r && r.state === "friends" ? "friends" : "asked";
      paintFriendButton(btn, handle, now);
      say(now === "friends" ? `You and ${handle} are friends.` : `Request sent. ${handle} finds it in their inbox.`);
    } catch (e) {
      say(explain(e));
    } finally {
      delete btn.dataset.busy;
    }
  });
}

/* A small Add friend button for a row, or null when there should be
   none (your own handle, someone blocked, or signed out). */
export function friendButton(handle, states, say) {
  const state = states && states.get(handle);
  if (!state || !signedInHandle() || handle === signedInHandle()) return null;
  const b = document.createElement("button");
  b.type = "button";
  /* Quiet: it stands in a list, one for each person (one black button
     on a page). */
  b.className = "btn btn--small";
  b.dataset.addFriend = handle;
  wireFriendButton(b, handle, state, say);
  return b;
}

/* The button a page already holds (a profile, a run): hidden until the
   service has said where you stand. Resolves to "out" signed out, "self"
   on your own handle, "hidden" for someone blocked or unknown, else the
   state. `known` is a Map from friendStates the caller already has. */
export async function mountAddFriend(btn, handle, note, known) {
  const me = signedInHandle();
  if (!btn || !handle || !me) return "out";
  if (me === handle) return "self";
  const say = (msg) => { if (note) { note.textContent = msg; note.hidden = !msg; } };
  const states = known || await friendStates([handle]);
  /* No answer: the button still offers the request, and a press says
     what is wrong. An answer without this handle: blocked, or gone. */
  const state = states ? states.get(handle) : "none";
  if (!state) { btn.hidden = true; return "hidden"; }
  wireFriendButton(btn, handle, state, say);
  return state;
}
