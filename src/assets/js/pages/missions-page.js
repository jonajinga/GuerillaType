/* The Missions page's script: the page's wrapper around the panel
   (panels/missions.js, which holds what the page does). */

import { mount } from "../panels/missions.js";

const el = document.querySelector("[data-missions]");
if (el) mount(el, { compact: false });
