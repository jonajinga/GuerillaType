/* Whose run this is, on /r/, with Follow beside the handle (plans/quiet.md,
   the profiles board). Only in builds with accounts, and only for a link
   that names a handle in `by`: a run opened by Watch on a public profile
   or a leaderboard, or a run its owner shared while signed in with their
   public profile on (share/share-handle.js, the owner's rule of 14
   November 2026). Any other run names nobody, and this does nothing.

   The handle links to the public page, /u/<handle>. Whether that page
   is still public is not asked here: that would send the account
   service a request naming whose run is being looked at. A page made
   private since says so itself when the link is followed.

   The handle is checked against the shape every handle has before it
   is shown, and written as text. Signed out, Follow is the link to Sign
   in that the page already holds; signed in, social/follow.js wires the
   button, and never on your own handle. */

import { fillDisc } from "./person.js";
import { mountFollow, signedInHandle } from "./follow.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

export function mountRunBy(by, pic) {
  const box = document.getElementById("tt-shared-by");
  if (!box || !HANDLE_RE.test(String(by || ""))) return;
  const label = box.querySelector("[data-person-handle]");
  const a = document.createElement("a");
  a.href = "/u/" + encodeURIComponent(by);
  a.textContent = by;
  label.replaceChildren(a);
  /* Their picture, when the link carries one (release 38): it goes only
     where the handle goes. One the site cannot draw keeps the letter. */
  fillDisc(box.querySelector("[data-person-disc]"), by, pic);
  /* On your own run there is nobody to follow. */
  if (signedInHandle() === by) for (const el of box.querySelectorAll("[data-signed-out-only], [data-follow]")) el.remove();
  else mountFollow(box.querySelector("[data-follow]"), by, box.querySelector("[data-follow-note]"));
  /* The line under the heading says nothing but the numbers is in the
     link. With a handle in it, that would be false: it says both. */
  const sub = document.getElementById("tt-shared-sub");
  if (sub) sub.textContent = sub.textContent
    .replace("Their numbers are in the link. Nothing else about them is.", "Their numbers and their handle are in the link. Nothing else about them is.")
    .replace("Their numbers are in the link; nothing else about them is.", "Their numbers and their handle are in the link; nothing else about them is.");
  box.hidden = false;
}
