/* Dialogue (release 82, plans/boards.md): passages of spoken lines from
   the library's books and short stories, a passage to a test. The build
   finds them (scripts/lib/dialogue.mjs) and writes them in
   DIALOGUE_SHARDS files, /data/dialogue/<n>.json, each an array of
   passages, a passage in file dialogueShardOf(id). A test reads one
   file, picked at random, and types one passage of the chosen length
   from it, so the page never fetches them all.

   A passage:
     { id, kind ("book" or "story"), slug, title, author,
       ch (the chapter's index), chapter (its title, or ""),
       page (the reader's page that holds its first paragraph),
       p (that paragraph's index in the chapter),
       text (its paragraphs, as the edition prints them) }

   The lengths are by characters, the paragraphs joined by a space, as
   they are typed. They are longer than a quote's (engine/quotes.js),
   because an exchange is longer than a line: short under 250, medium
   under 500, long up to 900. The early script on the practice page
   (partials/practice/typing-shell.njk) holds hand copies of the shard
   function and the lengths: change them together. Used by the build
   too, so it imports nothing of the browser's. */

export const DIALOGUE_SHARDS = 64;
export const DIALOGUE_LENGTHS = ["short", "medium", "long"];
/* What the bar offers: the three lengths, and any of them. */
export const DIALOGUE_CHOICES = ["short", "medium", "long", "any"];
export const DIALOGUE_MIN = 80;
export const DIALOGUE_MAX = 900;
const CUTS = { short: 250, medium: 500, long: DIALOGUE_MAX + 1 };

export function dialogueShardOf(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % DIALOGUE_SHARDS;
}

/* The characters a passage types: its paragraphs and a space between. */
export function dialogueChars(text) {
  const t = Array.isArray(text) ? text : [String(text || "")];
  return t.reduce((n, p, i) => n + String(p).length + (i ? 1 : 0), 0);
}
export function dialogueBucket(text) {
  const n = dialogueChars(text);
  if (n < CUTS.short) return "short";
  if (n < CUTS.medium) return "medium";
  return "long";
}
/* Is this passage one the choice asks for? "any" is any length. */
export function inDialogueBand(item, choice) {
  if (!item || !item.text) return false;
  if (!DIALOGUE_LENGTHS.includes(choice)) return true;
  return dialogueBucket(item.text) === choice;
}

/* Where the passage is in the reader: its work's page at its chapter and
   page (book-reader.njk reads #ch=<n>&page=<n>). */
export function dialogueHref(item) {
  if (!item || !item.slug) return "";
  const base = item.kind === "story" ? `/stories/${item.slug}/` : `/library/${item.slug}/`;
  return `${base}#ch=${Number(item.ch) || 0}&page=${Number(item.page) || 0}`;
}

const shards = new Map();
function loadShard(n) {
  if (!shards.has(n)) {
    const p = fetch(`/data/dialogue/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`dialogue ${n}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => shards.delete(n));
    shards.set(n, p);
  }
  return shards.get(n);
}

/* One passage by its id, or null when there is none. */
export async function dialogueById(id) {
  if (!id) return null;
  try {
    const all = await loadShard(dialogueShardOf(id));
    return (Array.isArray(all) ? all : []).find((x) => x && x.id === id) || null;
  } catch { return null; }
}

/* One of a length, at random, never `excludeId` when there is another:
   from a file picked at random (or `first`, the one the early script
   drew from), and the next one if that file has none. */
export async function randomDialogue(choice, excludeId, first = -1) {
  const start = first >= 0 && first < DIALOGUE_SHARDS ? first : Math.floor(Math.random() * DIALOGUE_SHARDS);
  for (let i = 0; i < DIALOGUE_SHARDS; i++) {
    let items = [];
    try { items = await loadShard((start + i) % DIALOGUE_SHARDS); } catch { continue; }
    let pool = (Array.isArray(items) ? items : []).filter((x) => inDialogueBand(x, choice));
    if (excludeId && pool.length > 1) pool = pool.filter((x) => x.id !== excludeId);
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  }
  return null;
}
