/* The front of a kind's list (partials/kind-front.njk): the shelf or the
   featured piece and the list's heading step aside while a search or a
   filter is on, so the list is under the search, as on the Library's
   front. The list controls (util/list-controls.js) show the summary's
   Clear while something is chosen; the front follows it. */
import { arrowsFor } from "../util/shelf-arrows.js";

const front = document.getElementById("kind-front");
const root = document.querySelector("[data-lc]");
const clear = root && root.querySelector(".lc-summary [data-lc-clear]");
if (front && root && clear) {
  const sync = () => { front.hidden = !clear.hidden; };
  new MutationObserver(sync).observe(clear, { attributes: true, attributeFilter: ["hidden"] });
  if ("lcReady" in root.dataset) sync();
  else {
    const wait = new MutationObserver(() => { if ("lcReady" in root.dataset) { wait.disconnect(); sync(); } });
    wait.observe(root, { attributes: true, attributeFilter: ["data-lc-ready"] });
  }
}

/* The shelf's arrows, as the Library's shelves have them
   (util/shelf-arrows.js). */
if (front) for (const s of front.querySelectorAll(".shelf")) arrowsFor(s);
