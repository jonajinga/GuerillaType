/* A family or a class that was closed, or that took you out. The
   browser learns it wherever it next sends a summary, perhaps after a
   run, and forgets the place, so the name is kept here until it has been
   said once: on Practice (social/class-work-card.js) or on Join a family
   or a class. One name for each kind and profile, under CLOSED_KEY, apart
   from the places themselves, which travel between devices
   (social/places.js); this stays in the browser that found out. */

import { getActive } from "../profiles.js";

export const CLOSED_KEY = "tt:closed-places";

const read = () => {
  try { const v = JSON.parse(localStorage.getItem(CLOSED_KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
};
const write = (v) => {
  try { if (Object.keys(v).length) localStorage.setItem(CLOSED_KEY, JSON.stringify(v)); else localStorage.removeItem(CLOSED_KEY); } catch {}
};
const slot = (kind, id) => `${kind}:${id}`;

/* A place never heard from has no name, and nothing to say. */
export function keepClosed(kind, name, id = getActive().id) {
  if (name) write({ ...read(), [slot(kind, id)]: name });
}
/* The sentence for the open profile, once, or "". True whichever of the
   two happened. */
export function takeClosed(kind) {
  const all = read(), k = slot(kind, getActive().id), name = all[k];
  if (typeof name !== "string" || !name) return "";
  delete all[k];
  write(all);
  return `${name} was closed, or you were taken out of it. Your numbers there are deleted.`;
}
