/* Correspondence and Myths (release 262; plans/modes.md, items 3 and 6):
   where their texts are kept, and how one is found.

   Each mode's texts are a few files, /data/<dir>/<n>.json, each an
   object of records by id, so a run fetches one file of about a hundred
   kilobytes and not the whole mode; a record is in file textShard(kind,
   id). /data/<dir>/meta.json holds every id in the list's order, which a
   run drawn at random picks from, and the sources the records name.
   scripts/import-correspondence.mjs and scripts/import-myths.mjs write
   the files with this module, and src/_data/correspondence.js and
   src/_data/myths.js read them for the lists.

   A letter as its file keeps it:
     { id, title, writer, recipient, date, dateText, year, place?,
       paras: [..], words, source, ref, note? }
   A myth:
     { id, title, story, part, parts, tradition, chapter, paras: [..],
       words, ref }
   This module touches no page when it is imported. */

export const PD_TEXTS = {
  correspondence: { kind: "correspondence", dir: "correspondence", shards: 1, list: "/correspondence/" },
  myth: { kind: "myth", dir: "myths", shards: 8, list: "/myths/" },
};

export function textShard(kind, id) {
  const n = PD_TEXTS[kind] ? PD_TEXTS[kind].shards : 1;
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % n;
}

/* A letter's or a myth's paragraphs as the practice page types them,
   and the title over them. */
export const textTitle = (r) => (r && r.title) || "";

/* Who wrote a letter to whom, and when: "Abraham Lincoln to Lydia
   Bixby, November 21, 1864". */
export function letterLine(r) {
  if (!r) return "";
  const who = [r.writer, r.recipient].filter(Boolean).join(" to ");
  return [who, r.dateText].filter(Boolean).join(", ");
}
