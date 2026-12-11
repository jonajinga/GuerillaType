/* The Supply Depot's page script: the page's wrapper around
   panels/depot.js. It mounts the panel on the page and passes it the
   address's fragment, and again when that changes. */

import { wireOpens } from "../util/opens.js";
import { mount } from "../panels/depot.js";

wireOpens();

const el = document.querySelector("[data-depot]");
if (el) {
  const p = mount(el, { compact: false, hash: location.hash });
  window.addEventListener("hashchange", () => p.api && p.api.openHash(location.hash));
}
