/* The Trading Post page's script: the page's wrapper around the panel
   (panels/trading-post.js, which holds what the page does). you-boot.js
   calls mountTrading(); the address fragment is read here and given to
   the panel as an option. */

import { mount } from "../panels/trading-post.js";

export function mountTrading() {
  const el = document.querySelector("[data-trading]");
  if (!el) return;
  mount(el, { compact: false, hash: location.hash });
}

export default { mountTrading };
