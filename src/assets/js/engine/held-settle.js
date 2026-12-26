/* Records the runs that were kept (engine/held-runs.js), each once, as the
   practice page would have: the history, the bests, the achievements, the
   day's supply drop, the coins of what it completed, its points, and its
   replay. Loaded only where there is one. */
import { dropHeld, readyToSettle } from "./held-runs.js";
import { recordSession, recheckAchievements } from "./session-recorder.js";
import { dropFor, withDrop, ledgerOf, depotOf, bankStamp } from "./depot.js";
import { textHash, save as saveReplay } from "./replay-store.js";
import { isOwnText } from "../share/result-link.js";
import { replayTextFor } from "../share/session-link.js";
import { markRunPoints } from "../service-report.js";
import { getProfiles, getActiveId, updateActive } from "../profiles.js";

const at = (h) => Date.parse(h.at) || 0;
const ownerOf = (h) => getProfiles().find((p) => p.id === ((h.opts && h.opts.profileId) || getActiveId()));

function settle(h) {
  const owner = ownerOf(h);
  /* The profile was deleted, or the run is recorded already. */
  if (!owner || (owner.sessions || []).some((s) => s.id === h.id)) { dropHeld(h.id); return false; }
  /* The key counts are the page's as the run ended. A run recorded since has
     newer ones, which stay. */
  const model = (owner.sessions || []).some((s) => Date.parse(s.at) > at(h)) ? null : h.model, link = h.link ? { ...h.link, own: isOwnText(h.text), textHash: h.once ? null : textHash(h.result.target) } : null;
  const rec = recordSession(h.result, model, link, { ...h.opts, profileId: owner.id, id: h.id, at: h.at, offer: false });
  /* With no room for it, it stays kept. */
  if (rec.saved === false || !rec.profile) return false;
  dropHeld(h.id);
  const change = (f) => updateActive(f, { id: owner.id });
  try {
    const run = rec.profile.sessions.find((s) => s.id === h.id), drop = run && dropFor(rec.profile, run, rec.meta);
    if (drop) change((p) => { const w = withDrop(p, drop); if (w) p.depot = w.depot; return p; });
    if (run && owner.id === getActiveId()) recheckAchievements(run);
    const now = ownerOf(h), fresh = now ? ledgerOf(now).fresh : [];
    if (fresh.length) change((p) => { const d = depotOf(p), when = bankStamp(); for (const f of fresh) if (!d.banked[f]) d.banked[f] = when; p.depot = d; return p; });
    if (h.points) markRunPoints(h.id, h.points, owner.id);
  } catch (err) { console.warn("[held run]", err); }
  if (!h.once && Array.isArray(h.result.keylog) && h.result.keylog.length) saveReplay({ id: h.id, at: h.at, keylog: h.result.keylog, textHash: textHash(h.result.target), prefs: h.prefs, text: replayTextFor(h.text, h.result) }).catch(() => {});
  return true;
}
/* One page at a time, where the browser can hold the others back. */
export async function settleHeld() {
  const all = () => { let n = 0; for (const h of readyToSettle().sort((a, b) => at(a) - at(b))) if (settle(h)) n++; if (n) dispatchEvent(new CustomEvent("gt:synced")); return n; };
  return navigator.locks ? navigator.locks.request("gt-held-runs", all) : all();
}
