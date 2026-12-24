/* A poem by its id, wherever it is kept.

   The first 267 poems are in one file, /data/poetry.json, with a page
   each at /poetry/<id>/. The rest (lib/poems-shared.js) are spread over
   256 shared files on the data host, and each opens at
   /poem/<poet>/<title>/. An id says which it is: a shared poem's is
   <poet>--<title>, and no old id holds "--".

   A poem over 2,000 characters is typed a part at a time: `parts` holds
   [start, end, name] over its text, and partOf cuts one out.

   No page and no DOM here: the build and the gates import it in node. */
import { dataUrl } from "./data-url.js";
import { isShared, shardOf, bookYears, poemNow, gonePoem } from "./poem-id.js";

export * from "./poem-id.js";

const asked = new Map();
const get = (url) => {
  if (!asked.has(url)) asked.set(url, fetch(url, { cache: "default" }).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); }).catch((e) => { asked.delete(url); throw e; }));
  return asked.get(url);
};
export const poemFile = (name) => get(dataUrl(`/data/poems/${name}.json`));
/* A child's place (room.js) has the children's shelf of the shared poems,
   and no others (plans/poems.md, section 5). */
export const childsPlace = () => typeof document !== "undefined" && !!document.documentElement?.hasAttribute?.("data-child");
export const firstPoems = () => get("/data/poetry.json");

/* The poem, or null. An old id a poem once had (`was`, or MOVED_POEMS)
   finds it too. */
export async function poemById(asked) {
  if (!asked) return null;
  const id = poemNow(asked);
  if (isShared(id)) {
    const p = (await poemFile(`t/${shardOf(id)}`).catch((e) => { if (/^Error: 404/.test(String(e))) return {}; throw e; }))[id];
    return p && (p.child || !childsPlace()) ? { ...p, year: bookYears(p) } : null;
  }
  const all = await firstPoems();
  return all.find((x) => x && x.id === id) || all.find((x) => x && Array.isArray(x.was) && x.was.includes(id)) || null;
}

/* Several at once: Map id -> poem. One that cannot be had is left out;
   one taken off the site has its name, and no words. */
export async function poemsByIds(ids) {
  const out = new Map();
  await Promise.all([...new Set(ids)].map(async (id) => { const p = await poemById(id).catch(() => null) || (childsPlace() ? null : gonePoem(id)); if (p) out.set(id, p); }));
  return out;
}

/* Part `n` (from 1) of a long poem, as a poem of its own; a poem with no
   parts comes back as it is. */
export function partOf(p, n) {
  if (!p || !Array.isArray(p.parts) || !p.parts.length) return p;
  const k = Math.min(p.parts.length, Math.max(1, Math.floor(Number(n)) || 1));
  const [from, to, name] = p.parts[k - 1];
  return { ...p, text: p.text.slice(from, to), part: k, of: p.parts.length, partName: name || "", title: `${p.title}, part ${k} of ${p.parts.length}` };
}

/* The part that holds character `at` of the poem as it is typed (its
   lines joined with one space, its blank lines gone), and the place in
   that part: { part, at }. */
export function partAt(p, at) {
  let from = 0;
  for (let k = 0; k < p.parts.length; k++) {
    const len = targetLines(p.text.slice(p.parts[k][0], p.parts[k][1]));
    if (at < from + len || k === p.parts.length - 1) return { part: k + 1, at: Math.max(0, at - from) };
    from += len + 1;
  }
  return { part: 1, at: 0 };
}
const targetLines = (t) => t.split("\n").map((l) => l.trimEnd()).filter(Boolean).reduce((n, l, i) => n + l.length + (i ? 1 : 0), 0);

/* The part of a long poem opened last in this browser. */
const PART_KEY = "tt:poem-part";
export function lastPart(id) { try { return (JSON.parse(localStorage.getItem(PART_KEY)) || {})[id] || 1; } catch { return 1; } }
export function keepPart(id, n) {
  try {
    const all = JSON.parse(localStorage.getItem(PART_KEY)) || {};
    delete all[id];
    const left = Object.entries(all).slice(-99);
    localStorage.setItem(PART_KEY, JSON.stringify({ ...Object.fromEntries(left), ...(n > 1 ? { [id]: n } : {}) }));
  } catch {}
}
