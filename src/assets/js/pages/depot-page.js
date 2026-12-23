/* The Supply Depot's page script: the page's wrapper around
   panels/depot.js. It mounts the panel on the page and passes it the
   address's fragment, and again when that changes. */

import { wireOpens } from "../util/opens.js";
import { loadRoom } from "../panels/quarters-part.js";
import { mount } from "../panels/depot.js";

wireOpens();

/* site.quarters.shown (put away on December 20, 2026): the room's code is
   fetched only while it is shown; with it off this does nothing. */
await loadRoom();
/* The page is painted in a task of its own, after its code has loaded,
   so a slow phone is not held by the two together. */
await new Promise((done) => setTimeout(done, 0));

const el = document.querySelector("[data-depot]");
if (el) {
  const p = mount(el, { hash: location.hash });
  window.addEventListener("hashchange", () => p.api && p.api.openHash(location.hash));
}
