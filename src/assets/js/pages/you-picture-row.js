/* The Your picture row at the top of You (release 38, plans/boards.md,
   A5), in both builds: the picture you chose and its name, or the
   letter disc and None (A7). The row is a link to the picture page,
   /you/picture/ (pages/picture-boot.js). The same row sits beside the
   handle on Account (release 41b, the owner's request of 15 November). */

import { fillDisc } from "../social/person.js";
import { onMyPicture, shownPicture } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
import { myWorn, OUTFIT_EVENT } from "../social/my-outfit.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";

const disc = document.querySelector("[data-you-picture]");
const value = document.querySelector("[data-you-picture-value]");
if (disc && value) {
  /* The picture you chose; the owner's too (social/my-picture.js). */
  const paint = async () => {
    const id = shownPicture();
    const s = readSession();
    const handle = (s && s.user && s.user.handle) || "";
    fillDisc(disc, handle, id, 0, myWorn());
    value.textContent = id ? await pictureName(id) : "None";
  };
  onMyPicture(paint);
  window.addEventListener("gt:account", paint);
  window.addEventListener(OUTFIT_EVENT, paint);
}
