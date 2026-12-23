/* A finished run typed on a step of the bridge (engine/bridge.js): its presses
   go into the record of the crossing, and when the letters that moved become
   as sure as the rest, one line says so, with the way to the next step.
   Loaded by the practice page only for a run on a step. */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { bridgeOf, noteRun, stepReady, newLetters, kept } from "../engine/bridge-progress.js";
import { toast } from "../util/dom.js";

export function noteBridgeRun(presses, layout) {
  const b = bridgeOf(((getActive() || {}).preferences) || {});
  if (!b || b.id !== layout) return;
  const was = stepReady(b), next = noteRun(b, presses);
  if (!writePreference("bridge", kept(next), { quiet: true })) return;
  if (was || !stepReady(next)) return;
  const l = newLetters(next).map((c) => c.toLocaleUpperCase());
  toast(`${l.join(" and ")} ${l.length > 1 ? "are" : "is"} ready.`, null, { action: { label: "Next step", run: () => { location.href = "/lessons/layout/"; } } });
}
