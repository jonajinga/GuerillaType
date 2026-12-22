/* The Trading Post page's script: the page's wrapper around the panel
   (panels/trading-post.js, which holds what the page does). you-boot.js
   calls mountTrading(); the address fragment is read here and given to
   the panel as an option. */

import { loadRoom } from "../panels/quarters-part.js";
import { mount } from "../panels/trading-post.js";

export async function mountTrading() {
  const el = document.querySelector("[data-trading]");
  if (!el) return;
  /* site.quarters.shown (put away on December 20, 2026): the room's code is fetched only while it is shown. */
  await loadRoom();
  mount(el, { hash: location.hash });
}

export default { mountTrading };
