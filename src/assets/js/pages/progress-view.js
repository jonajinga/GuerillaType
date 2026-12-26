/* A private progress link as a teacher, a parent, or a friend sees it,
   /p/<code> (release 73; src/p.njk, plans/boards.md, "Release 73, a
   private progress link").

   The code is read from the address, and the snapshot is asked of the
   account service without a cookie (net/progress-api.js). Nothing here
   writes to this browser's storage, and the page loads no analytics.
   Speeds are written in the reader's own unit, when this browser has
   chosen one, and in wpm otherwise.

   A link withdrawn, past its end or never made: "This link has ended",
   as drawn. An account service from before release 73: the same page,
   saying progress links are not ready. */

import { $, htmlEscape } from "../util/dom.js";
import { speedText, speedUnitOf, UNIT_KEY } from "../util/speed-unit.js";
import { checkSnapshot, codeFromPath, dayText, keyLine, WORDS } from "../social/progress-link.js";

/* The reader's unit, read and never written: a visit here creates no
   profile. */
function readerUnit() {
  try { return speedUnitOf(localStorage.getItem(UNIT_KEY)); } catch { return speedUnitOf(null); }
}

function show(id) {
  for (const x of ["#pv-loading", "#pv-card", "#pv-ended"]) $(x).hidden = x !== id;
}

function ended(heading, why) {
  $("#pv-ended-h").textContent = heading;
  $("#pv-ended-why").textContent = why;
  show("#pv-ended");
}

export async function mountProgressView() {
  if (!$("#pv-card")) return;
  const code = codeFromPath(location.pathname);
  if (!code) return ended(WORDS.ended, WORDS.endedWhy);
  let m;
  try { m = await import("../net/progress-api.js"); } catch { return ended(WORDS.ended, WORDS.offline); }
  let got;
  try {
    got = await m.readLink(code);
  } catch (e) {
    if (m.notReady(e)) return ended("A typist’s progress", WORDS.notReady);
    if (m.ended(e)) return ended(WORDS.ended, WORDS.endedWhy);
    return ended("A typist’s progress", WORDS.offline);
  }
  const s = checkSnapshot(got && got.snapshot);
  if (!s) return ended(WORDS.ended, WORDS.endedWhy);
  const unit = readerUnit();
  const sp = (w) => speedText(w, unit);
  $("#pv-ends").textContent = dayText(got.expires);
  $("#pv-taken").textContent = dayText(got.taken);
  $("#pv-wpm").textContent = sp(s.wpm);
  $("#pv-acc").textContent = `${s.acc.toFixed(1)}%`;
  $("#pv-days").textContent = s.days.toLocaleString("en-US");
  $("#pv-keys").innerHTML = s.keys.map((k) =>
    `<li class="glist__row"><span class="glist__label"><kbd>${htmlEscape(k.k)}</kbd></span><span class="glist__value">${htmlEscape(keyLine(k, sp))}</span></li>`).join("");
  $("#pv-keys").hidden = !s.keys.length;
  $("#pv-keys-none").hidden = !!s.keys.length;
  show("#pv-card");
}

export default { mountProgressView };
