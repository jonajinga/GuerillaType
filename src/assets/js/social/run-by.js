/* Whose run it is, on /r/, with their picture and Add friend
   (plans/quiet.md, the profiles board; release 38's picture; release
   41b, plans/boards.md, 41b.3; release 83, Add friend in Follow's
   place). Only in builds with accounts, and only for a link that names
   a handle in `by`: a run its owner shared while signed in (it names
   them by default since release 41b, unless they chose Share without my
   name), or one opened by Watch on a public profile or a leaderboard.
   Any other run names nobody, and this does nothing.

   The handle is checked against the shape every handle has before it is
   shown, and written as text. It links to the public page, /u/<handle>,
   only when that page is there: the page asks the account service for
   it, without a cookie, as the public page itself does, and links the
   handle once the answer says it is public.

   Everyone may Type this test and watch the run. Signed in, Add friend
   (social/add-friend.js) sits beside the handle, never on your own, and
   not for anyone either of you has blocked; signed out there is no
   button, since the row has no room to explain (release 83). A
   signed-in viewer who is a mutual friend of the person named sees Your
   friend in the button's place, and, in the page's More, Send a phrase
   and, for a run of a quote a duel can type again, Duel on this text
   (social/run-friend.js). Between strangers nothing more is offered
   than before: Tell at the end of a race (release 35) still reaches a
   sharer only while their public page is on. */

import { noteMet } from "./met.js";
import { fillDisc } from "./person.js";
import { setCodename } from "./rank-tag.js";
import { friendStates, mountAddFriend, signedInHandle } from "./add-friend.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
const rankOf = (label) => Number(label.dataset.rk) || null;

/* Link the handle to the public page once the account service says the
   page is public. Any other answer, or none, leaves it as text. */
async function linkWhenPublic(label, by) {
  try {
    const { getPublicProfile } = await import("../net/api.js");
    const p = await getPublicProfile(by);
    if (!p || p.handle !== by) return;
    /* The beret, only from an answer cached before release 205: the
       account service sends the owner's own picture now, as anyone's. */
    if (p.pic === "owner") fillDisc(label.closest("#tt-shared-by")?.querySelector("[data-person-disc]"), by, "owner", undefined, undefined, { patch: false });
    const a = document.createElement("a");
    a.href = "/u/" + encodeURIComponent(by);
    /* The rank the account service knows, over the one the link carries. */
    const rk = Number.isInteger(p.rankNo) ? p.rankNo : rankOf(label);
    setCodename(a, by, rk);
    label.replaceChildren(a);
    /* Drawn again with what they wear, which only the service can say. */
    fillDisc(label.closest("#tt-shared-by")?.querySelector("[data-person-disc]"), by, p.pic === "owner" ? "owner" : (label.dataset.pic || ""), rk, undefined, { patch: false });
  } catch { /* no page, or no answer: the handle stays as text */ }
}

export async function mountRunBy(by, pic, model) {
  const box = document.getElementById("tt-shared-by");
  if (!box || !HANDLE_RE.test(String(by || ""))) return;
  const label = box.querySelector("[data-person-handle]");
  /* Their rank, as the link carries it beside the codename (rk), until
     the account service says otherwise (linkWhenPublic). */
  const rk = model && Number.isInteger(model.rk) ? model.rk : null;
  const name = setCodename(document.createElement("span"), by, rk);
  label.replaceChildren(name);
  label.dataset.rk = rk ? String(rk) : "";
  label.dataset.pic = pic || "";
  /* Their picture, when the link carries one: it goes only where the
     handle goes. One the site cannot draw keeps the letter. */
  /* The rank and its insignia are written before the codename, so the
     picture has no patch (release 252: one insignia per person). */
  fillDisc(box.querySelector("[data-person-disc]"), by, pic, rk, undefined, { patch: false });
  box.hidden = false;
  linkWhenPublic(label, by);
  const follow = box.querySelector("[data-follow]");
  const note = box.querySelector("[data-follow-note]");
  const me = signedInHandle();
  /* On your own run there is nobody to add; signed out, no button. */
  if (!me || me === by) {
    if (follow) follow.remove();
    return;
  }
  const states = await friendStates([by]);
  if (states && states.get(by) === "friends") {
    /* A friend: Your friend in the button's place, and the two things a
       friend may send, in More. */
    if (follow) follow.remove();
    const tag = box.querySelector("[data-person-friend]");
    if (tag) tag.hidden = false;
    import("./run-friend.js").then((m) => m.mountRunFriend({ handle: by, model, note })).catch(() => {});
    return;
  }
  mountAddFriend(follow, by, note, states || undefined);
  /* People you have met (release 96): someone whose run you opened to
     race. */
  noteMet(by, "run");
}
