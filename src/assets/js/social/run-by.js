/* Whose run this is, on /r/, with Follow beside the handle (plans/quiet.md,
   the profiles board). Only in builds with accounts, and only for a run
   opened by Watch on a public profile or a leaderboard: that link names
   the handle in `by`. A run somebody shared themselves names nobody,
   and this does nothing.

   The handle is checked against the shape every handle has before it
   is shown, and written as text. Signed out, Follow is the link to Sign
   in that the page already holds; signed in, social/follow.js wires the
   button, and never on your own handle. */

import { fillDisc } from "./person.js";
import { mountFollow, signedInHandle } from "./follow.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

export function mountRunBy(by) {
  const box = document.getElementById("tt-shared-by");
  if (!box || !HANDLE_RE.test(String(by || ""))) return;
  box.querySelector("[data-person-handle]").textContent = by;
  fillDisc(box.querySelector("[data-person-disc]"), by);
  /* On your own run there is nobody to follow. */
  if (signedInHandle() === by) for (const el of box.querySelectorAll("[data-signed-out-only], [data-follow]")) el.remove();
  else mountFollow(box.querySelector("[data-follow]"), by, box.querySelector("[data-follow-note]"));
  box.hidden = false;
}
