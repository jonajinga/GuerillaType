/* What each entry of a collection is called, for Your collections and a
   shared collection (release 44): read from the site's own lists, never
   from the profile or the link, so a row can only ever show the site's
   words.

     a quote    its words, on one line (/data/quotes-list.json, the list
                /quotes/ reads)
     a poem     its title, in quotation marks (/data/poetry.json, or its
                shared file, engine/poem-store.js)
     an idiom   the idiom itself (/data/idioms.json)
     a parable  its title (/data/parables.json)

   Only the lists of the kinds present are asked for. A list that does
   not load leaves its kind out of the map, and the page says nothing
   of those rows rather than call them gone. */

import { entryKey } from "../engine/collection-items.js";
import { isShared } from "../engine/poem-id.js";

const FILES = {
  quote: ["/data/quotes-list.json", (d) => (d && Array.isArray(d.rows) ? d.rows : []).map((q) => [q[0], String(q[1] || "").replace(/[ \t]*\n+[ \t]*/g, " / ")])],
  poem: ["/data/poetry.json", (d) => (Array.isArray(d) ? d : []).flatMap((p) => [p.id, ...(p.was || [])].map((id) => [id, `“${p.title || p.id}”`]))],
  idiom: ["/data/idioms.json", (d) => (Array.isArray(d) ? d : []).map((p) => [p.id, String(p.text || p.id)])],
  parable: ["/data/parables.json", (d) => (Array.isArray(d) ? d : []).map((p) => [p.id, String(p.title || p.id)])],
};
const asked = new Map();

function loadKind(kind) {
  if (!asked.has(kind)) {
    const [url, rows] = FILES[kind];
    asked.set(kind, fetch(url, { cache: "default" })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((d) => new Map(rows(d)))
      .catch((e) => { console.warn("[collections] titles", kind, e); asked.delete(kind); return null; }));
  }
  return asked.get(kind);
}

/* { titles: Map("kind:id" -> title), loaded: Set(kind) } for the kinds
   in `entries`. An entry whose kind loaded and is not in the map is no
   longer on the site. */
export async function loadTitles(entries) {
  const kinds = [...new Set((entries || []).map((e) => e.kind).filter((k) => FILES[k]))];
  const titles = new Map();
  const loaded = new Set();
  const shared = (entries || []).filter((e) => e.kind === "poem" && isShared(e.id)).map((e) => e.id);
  if (shared.length) {
    const m = await import("../engine/poem-store.js").then((s) => s.poemsByIds(shared)).catch(() => new Map());
    for (const [id, p] of m) titles.set(entryKey({ kind: "poem", id }), `“${p.title}”`);
  }
  await Promise.all(kinds.map(async (k) => {
    const m = await loadKind(k);
    if (!m) return;
    loaded.add(k);
    for (const [id, t] of m) titles.set(entryKey({ kind: k, id }), t);
  }));
  return { titles, loaded };
}
