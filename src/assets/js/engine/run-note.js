/* A note on a run (plans/results-sections.md, section 8): a few words of the
   person's own, on the run's record as `note`, with `noteAt`, the time it was
   last changed. Plain text, for its writer alone: nothing that is shared,
   shown to others, or sent to a board, a camp, a class, or a family reads it.
   A note emptied stays as "" with its time, so that another device's older one
   does not come back (sync/merge.js). */
export const NOTE_MAX = 280;

/* As a field counts: characters of the string, a line break being one. A pair
   that makes one sign is not cut in two. Blank is no note. */
export function cleanNote(v) {
  if (typeof v !== "string") return "";
  let s = v.replace(/\r\n?/g, "\n").replace(/\0/g, "").slice(0, NOTE_MAX);
  if (/[\uD800-\uDBFF]$/.test(s)) s = s.slice(0, -1);
  return s.trim() ? s : "";
}
export const noteOf = (s) => cleanNote(s && s.note);
