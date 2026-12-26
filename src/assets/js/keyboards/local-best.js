/* A person's own best run, from the record this browser keeps (release K7,
   "The showcase"; plans/keyboards.md): the fastest finished test in the
   profile whose keystrokes are still in the replay store (engine/replay-
   store.js, newest fifty and every personal best). It serves the workbench,
   in both builds, so with accounts off a person can still watch their best
   run typed out on their own keyboard. Nothing leaves the device. Resolves
   to { id, wpm, entries } with entries as the log reads ([character,
   milliseconds]), or null when no run has its keystrokes. */

import { isLine } from "../engine/run-counts.js";
import { getActive } from "../profiles.js";

export async function bestLocalRun(p = getActive()) {
  const rows = Array.isArray(p && p.sessions)
    ? p.sessions.filter((s) => s && typeof s.id === "string" && !s.suspect && !isLine(s) && Number.isFinite(s.wpm) && s.wpm > 0).sort((a, b) => b.wpm - a.wpm).slice(0, 25)
    : [];
  if (!rows.length) return null;
  const { get } = await import("../engine/replay-store.js");
  for (const s of rows) {
    const r = await get(s.id);
    if (r && Array.isArray(r.keylog) && r.keylog.length > 1) return { id: s.id, wpm: s.wpm, entries: r.keylog };
  }
  return null;
}
