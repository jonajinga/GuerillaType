/* Whose run it is, on /r/, with their picture and Follow (plans/quiet.md,
   the profiles board; release 38's picture; release 41b, plans/boards.md,
   41b.3). Only in builds with accounts, and only for a link that names a
   handle in `by`: a run its owner shared while signed in (it names them
   by default since release 41b, unless they chose Share without my
   name), or one opened by Watch on a public profile or a leaderboard.
   Any other run names nobody, and this does nothing.

   The handle is checked against the shape every handle has before it is
   shown, and written as text. It links to the public page, /u/<handle>,
   only when that page is there: the page asks the account service for
   it, without a cookie, as the public page itself does, and links the
   handle once the answer says it is public.

   Everyone may Type this test, watch the run and Follow. Signed out,
   Follow is the link to Sign in that the page already holds; signed in,
   social/follow.js wires the button, and never on your own handle. A
   signed-in viewer who is a mutual friend of the person named sees Your
   friend in Follow's place, and, in the page's More, Send a phrase and,
   for a run of a quote a duel can type again, Duel on this text
   (social/run-friend.js). Between strangers nothing more is offered
   than before: Tell at the end of a race (release 35) still reaches a
   sharer only while their public page is on. */

import { fillDisc } from "./person.js";
import { mountFollow, signedInHandle } from "./follow.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

/* Link the handle to the public page once the account service says the
   page is public. Any other answer, or none, leaves it as text. */
async function linkWhenPublic(label, by) {
  try {
    const { getPublicProfile } = await import("../net/api.js");
    const p = await getPublicProfile(by);
    if (!p || p.handle !== by) return;
    const a = document.createElement("a");
    a.href = "/u/" + encodeURIComponent(by);
    a.textContent = by;
    label.replaceChildren(a);
  } catch { /* no page, or no answer: the handle stays as text */ }
}

export async function mountRunBy(by, pic, model) {
  const box = document.getElementById("tt-shared-by");
  if (!box || !HANDLE_RE.test(String(by || ""))) return;
  const label = box.querySelector("[data-person-handle]");
  const name = document.createElement("span");
  name.textContent = by;
  label.replaceChildren(name);
  /* Their picture, when the link carries one: it goes only where the
     handle goes. One the site cannot draw keeps the letter. */
  fillDisc(box.querySelector("[data-person-disc]"), by, pic);
  box.hidden = false;
  linkWhenPublic(label, by);
  const follow = box.querySelector("[data-follow]");
  const note = box.querySelector("[data-follow-note]");
  /* On your own run there is nobody to follow. */
  const me = signedInHandle();
  if (me === by) {
    for (const el of box.querySelectorAll("[data-signed-out-only], [data-follow]")) el.remove();
    return;
  }
  if (!me) { mountFollow(follow, by, note); return; }
  let friends = null;
  try { friends = await (await import("../net/social-api.js")).getFriends(); } catch { friends = null; }
  const entry = ((friends && friends.following) || []).find((x) => x && x.handle === by);
  if (entry && entry.mutual) {
    /* A friend: Your friend in Follow's place, and the two things a
       friend may send, in More. */
    if (follow) follow.remove();
    const tag = box.querySelector("[data-person-friend]");
    if (tag) tag.hidden = false;
    import("./run-friend.js").then((m) => m.mountRunFriend({ handle: by, model, note })).catch(() => {});
    return;
  }
  mountFollow(follow, by, note, friends || undefined);
}
