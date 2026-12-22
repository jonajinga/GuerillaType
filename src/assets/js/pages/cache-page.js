/* The Cache page's script: the page's wrapper around the panel
   (panels/cache.js, which holds what the page does). It wires the
   page's opens, reads the address into what the panel is told (which
   part to show, which row to come to), and mounts the panel. */

import { wireOpens } from "../util/opens.js";
import { loadRoom } from "../panels/quarters-part.js";
import { quartersShown } from "../util/quarters-switch.js";
import { mount } from "../panels/cache.js";

wireOpens();

/* site.quarters.shown (put away on December 20, 2026): the room's code is fetched only while it is shown, and an address for it opens You. */
await loadRoom();
const partOfHash = (h) => (/^#q-/.test(h) ? (quartersShown() ? "quarters" : "you") : /^#keyboard-/.test(h) ? "keyboards" : /^#[a-z]/.test(h) ? "you" : "");
const el = document.querySelector("[data-cache]");
if (el) mount(el, { part: partOfHash(location.hash), focusId: location.hash ? decodeURIComponent(location.hash.slice(1)) : "" });
