/* The Your picture row on You (release 38, plans/boards.md, A5), in
   both builds: the picture you chose, or the letter disc (A7). The row
   is a link to the picture page, /you/picture/ (pages/picture-boot.js).
   On You the row shows no name beside it (the owner, December 20, 2026:
   no row on You has a value); the same row on Account (release 41b, the
   owner's request of 15 November) also names the picture, or says
   None. */

import { fillDisc } from "../social/person.js";
import { onMyPicture, shownPicture } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
import { myWorn, myWornLook, OUTFIT_EVENT } from "../social/my-outfit.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";

const disc = document.querySelector("[data-you-picture]");
const value = document.querySelector("[data-you-picture-value]");
if (disc) {
  /* The picture you chose; the owner's too (social/my-picture.js). */
  const paint = async () => {
    const id = shownPicture();
    const s = readSession();
    const handle = (s && s.user && s.user.handle) || "";
    fillDisc(disc, handle, id, 0, myWornLook());
    if (value) value.textContent = id ? await pictureName(id) : "None";
  };
  onMyPicture(paint);
  window.addEventListener("gt:account", paint);
  window.addEventListener(OUTFIT_EVENT, paint);
}
