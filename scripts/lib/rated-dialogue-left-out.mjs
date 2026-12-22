/* The dialogue passages left out of the rated pool, read from
   notes/rated-dialogue-left-out.md (rating plan, P6). A line of the note
   that begins "- `<id>`" names one; whatever follows it is the reason.
   The build script and the rating gate both read the list here, so the
   two cannot disagree about what is left out. */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const NOTE = resolve(dirname(fileURLToPath(import.meta.url)), "../../notes/rated-dialogue-left-out.md");

/* @returns {Map<string, string>} id -> reason */
export function readLeftOut(file = NOTE) {
  const out = new Map();
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^- `([^`]+)`\s*(?:[:\-–—]\s*)?(.*)$/.exec(line);
    if (m) out.set(m[1], m[2].trim());
  }
  return out;
}
