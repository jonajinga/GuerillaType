/* More modes as one grouped list (src/modes.njk, release 185): an
   endless run's row shows your best on this device, as the profile
   keeps it (profile.sequenceBests, by seqBestKey, under Stop on error),
   and nothing where there is none. The rows are plain links and work
   with no script, and each group is a native <details>. */

import { getActive } from "../profiles.js";
import { sequenceOf, seqBestKey } from "../sequences/sequences.js";
import { bestText } from "../sequences/seq-text.js";
import { LAYOUTS } from "../engine/layouts.js";

try {
  const p = getActive() || {};
  const bests = p.sequenceBests && typeof p.sequenceBests === "object" ? p.sequenceBests : {};
  const layout = LAYOUTS[p.layout] ? p.layout : "qwerty";
  for (const el of document.querySelectorAll("[data-mode-best]")) {
    const s = sequenceOf(el.dataset.modeBest);
    const text = s ? bestText(s, bests[seqBestKey(s.id, "stop", layout)]) : "";
    el.textContent = text ? `Best ${text}` : "";
  }
} catch { /* the rows keep no value */ }

/* A group opens for the address that names it or one of its rows
   (#words-and-sayings, #modes-pi), where the browser has not done so. */
try {
  const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const fold = el && el.closest(".modes-fold");
  if (fold) fold.open = true;
  else if (el && el.matches("section.glist__group")) el.querySelector(".modes-fold").open = true;
} catch { /* the groups stay as drawn */ }
