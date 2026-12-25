/* A paragraph of a book as short lines to type, every word and mark as it
   is printed (the welcome's book room, src/welcome.njk). A sentence is a
   line. One longer than `max` is broken after a comma or a semicolon, or
   before a quotation, and never inside a quotation unless it has to be.
   The lines joined with spaces are the paragraph again. */
import { sentenceEnd } from "../src/assets/js/engine/sentences.js";

export function openingLines(text, max = 66) {
  const chars = Array.from(String(text || "").trim()), out = [];
  const fill = (parts) => {
    const lines = [];
    for (const p of parts) {
      if (lines.length && lines.at(-1).length + 1 + p.length <= max) lines[lines.length - 1] += " " + p;
      else lines.push(p);
    }
    return lines;
  };
  for (let from = 0; from < chars.length;) {
    const to = sentenceEnd(chars, from, chars.length), sentence = chars.slice(from, to).join("").trim();
    from = Math.max(to, from + 1);
    if (!sentence) continue;
    if (sentence.length <= max) { out.push(sentence); continue; }
    const parts = sentence.split(/(?<=[,;])\s(?![^“]*”)|\s(?=“)/);
    out.push(...fill(parts).flatMap((l) => (l.length > max ? fill(l.split(" ")) : [l])));
  }
  return out;
}
