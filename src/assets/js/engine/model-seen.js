/* What a page's key model held when it was last written (release 245).

   The key model (perKey, perBigram, perTrigram; engine/adaptive.js) is
   capped and decaying, so it cannot be summed across tabs like
   perFinger. A page registers its model once it is built
   (noteModelLoaded), before any key is typed, and each save of a run
   (engine/session-recorder.js) writes only the entries that moved since
   the last look: the keys this page typed. What another tab, or a sync,
   stored for the other keys meanwhile stays. Keyed by the map objects
   themselves, which the model keeps for its life. A model never
   registered is written whole, as it was before.

   Kept apart from session-recorder.js, which the practice page loads
   late, because the snapshot has to be taken before the first key. */
const modelSeen = new WeakMap();
const sig = (e) => (e && typeof e === "object" ? `${e.n}|${e.errors}|${e.sumMs}` : "");
function snapshot(map) {
  const m = new Map();
  for (const k of Object.keys(map || {})) m.set(k, sig(map[k]));
  return m;
}
export function noteModelLoaded(model) {
  if (!model || typeof model !== "object") return;
  for (const f of ["perKey", "perBigram", "perTrigram"]) {
    const map = model[f];
    if (map && typeof map === "object") modelSeen.set(map, snapshot(map));
  }
}
export function modelChanges(stored, mine) {
  if (!mine || typeof mine !== "object") return stored || {};
  const seen = modelSeen.get(mine);
  if (!seen) return mine;
  const out = { ...(stored || {}) };
  for (const k of Object.keys(mine)) {
    if (seen.get(k) !== sig(mine[k])) out[k] = { ...mine[k] };
  }
  modelSeen.set(mine, snapshot(mine));
  return out;
}

