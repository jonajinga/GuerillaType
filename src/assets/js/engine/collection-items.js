/* What a collection holds, and the link that shares one (release 44,
   "Collections of every kind, and sharing them"; plans/boards.md,
   releases 42 to 45, question 5).

   Pure but for one tab-only key (setPlaying, below): no profile, no
   DOM, no network, so storage.js (the schema 9
   step), profiles.js, sync/merge.js, the pages and the node gates
   (check-collections-share, check-storage-migrations) all read the same
   rules.

   A COLLECTION is { id, name, createdAt, items: [{ kind, id }] }, an
   entry for each text of the site's own it holds, in the order typed.
   Until schema 9 it held quotes only, as `ids: [quoteId, ...]`; the
   step moves each quote over as { kind: "quote", id } in the same
   place, and touches nothing else (upgradeCollection).

   The kinds are those that have Add to favorites, and so Add to
   collection beside it (marks-ui.js, the item pages' More, the
   reader's More): a quote, a poem, an idiom and a parable. Each is
   named by its id in the site's own lists, so an entry can never hold
   the words of a person's own text.

   A SHARED LINK (/collections/shared/?v=1&n=..&e=..) carries the
   entries, as a letter for the kind and the id, and a name made of two
   words from the fixed lists below, chosen by the collection's id. It
   never carries the name the person gave the list, or any word they
   typed: a link made by hand that holds anything else is read without
   it. Opening the link shows the collection and Save, which keeps a
   copy that is yours to change (the owner's answer, 15 November 2026).
   No account is needed, and nothing is sent to make the link. */

export const ENTRY_KINDS = Object.freeze(["quote", "poem", "idiom", "parable"]);
/* What each kind is called on a row, and in a count of one kind. */
export const KIND_NAMES = Object.freeze({ quote: "Quote", poem: "Poem", idiom: "Idiom", parable: "Parable" });
/* A collection holds up to this many; a link carries up to this many. */
export const COLLECTION_CAP = 100;

const ID = /^[a-z0-9-]{1,80}$/;
export const isEntry = (e) => !!e && typeof e === "object" && ENTRY_KINDS.includes(e.kind) && typeof e.id === "string" && ID.test(e.id);
export const entryKey = (e) => `${e.kind}:${e.id}`;
export const sameEntry = (a, b) => !!a && !!b && a.kind === b.kind && a.id === b.id;

/* The entries of a list as stored: each one once, of a known kind, as
   { kind, id } and nothing else. */
export function cleanEntries(list) {
  const out = [];
  const seen = new Set();
  for (const e of Array.isArray(list) ? list : []) {
    if (!isEntry(e)) continue;
    const k = entryKey(e);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ kind: e.kind, id: e.id });
  }
  return out;
}

/* ---------------- schema 9 ---------------- */

/* One collection, in the shape schema 9 keeps. A quote collection
   (`ids`) moves over unchanged: every quote id it held, in its order,
   becomes { kind: "quote", id }, and its id, name and createdAt stay as
   they were. A collection already in the new shape is left alone (an
   `ids` beside its `items`, written by a tab still on the old build,
   goes). Anything that is not a collection is returned as it came. */
export function upgradeCollection(c) {
  if (!c || typeof c !== "object" || Array.isArray(c)) return c;
  if (Array.isArray(c.items)) {
    if (!("ids" in c)) return c;
    const { ids, ...rest } = c;
    return rest;
  }
  const { ids, ...rest } = c;
  const list = Array.isArray(ids) ? ids : [];
  return { ...rest, items: list.filter((id) => typeof id === "string" && id).map((id) => ({ kind: "quote", id })) };
}

/* Every collection of a profile, and of sync's stored copy of it (the
   profile as last uploaded), in the schema 9 shape. Returns whether
   anything changed. A profile with no list is left without one. */
export function upgradeCollections(p) {
  if (!p || typeof p !== "object") return false;
  let changed = false;
  const fix = (o) => {
    if (!o || typeof o !== "object" || !Array.isArray(o.collections)) return;
    const next = o.collections.map(upgradeCollection);
    if (next.some((c, i) => c !== o.collections[i])) { o.collections = next; changed = true; }
  };
  fix(p);
  if (p.sync && typeof p.sync === "object") fix(p.sync.base);
  return changed;
}

/* How many a list holds, in words: "3 quotes" while it holds quotes
   only, as it always said, and "5 texts" once it holds another kind. */
export function countLabel(items) {
  const list = cleanEntries(items);
  const n = list.length;
  return list.every((e) => e.kind === "quote") ? `${n} ${n === 1 ? "quote" : "quotes"}` : `${n} ${n === 1 ? "text" : "texts"}`;
}

/* The entries of a collection in either shape, cleaned. */
export const entriesOf = (c) => cleanEntries((upgradeCollection(c) || {}).items);
/* The quotes of a collection in either shape, in order. */
export const quoteIdsOf = (c) => entriesOf(c).filter((e) => e.kind === "quote").map((e) => e.id);

/* ---------------- where an entry opens ---------------- */

const DIRS = { poem: "poetry", idiom: "idioms", parable: "parables" };

/* The entry's own page: a quote opens in the reader (no quote has a
   page of its own since 8 November 2026). */
export function entryPage(e) {
  if (!isEntry(e)) return "";
  return e.kind === "quote" ? `/read/?quote=${e.id}` : `/${DIRS[e.kind]}/${e.id}/`;
}

/* The practice page for the entry, as reader/doc.js practiceHref builds
   it, and, typed from a collection, where in which collection it is:
   in=<the collection's id, or "shared" for a link not saved> and
   ci=<its place>. The results card reads the two for Next in the
   collection (practice-boot.js, nextAction). */
export function entryTypeHref(e, coll = null, at = 0) {
  if (!isEntry(e)) return "";
  const q = new URLSearchParams();
  if (e.kind === "quote") { q.set("mode", "quote"); q.set("quote", "id"); q.set("qid", e.id); q.set("from", "quote"); }
  else if (e.kind === "idiom") { q.set("mode", "idiom"); q.set("iid", e.id); q.set("from", "idiom"); }
  else { q.set("mode", e.kind); q.set("pid", e.id); q.set("from", e.kind); }
  if (coll && isPlayId(coll)) { q.set("in", coll); q.set("ci", String(Math.max(0, Math.floor(Number(at) || 0)))); }
  return "/practice/?" + q.toString();
}
/* A collection's id (c_ and six letters or digits), or "shared". */
const PLAY_ID = /^(shared|c_[a-z0-9]{1,16})$/;
export const isPlayId = (s) => typeof s === "string" && PLAY_ID.test(s);

/* After the entry at `at`, what the results card offers: the next
   entry's practice page, or, after the last, the collection itself. */
export function nextInCollection(entries, coll, at, backHref) {
  const list = cleanEntries(entries);
  const i = Math.floor(Number(at));
  if (!isPlayId(coll) || !Number.isFinite(i) || i < 0 || i >= list.length) return null;
  if (i + 1 < list.length) return { last: false, href: entryTypeHref(list[i + 1], coll, i + 1) };
  return { last: true, href: backHref || "/you/collections/" };
}

/* A shared list typed in order before it is saved has no id in the
   profile, so the tab keeps it while it is typed: its entries and the
   address to come back to, in sessionStorage, which this tab alone
   reads and which goes when the tab closes. The one place this module
   touches storage. */
const KEY_PLAYING = "tt:playing-shared";
export function setPlaying(entries, back) {
  try { sessionStorage.setItem(KEY_PLAYING, JSON.stringify({ entries: cleanEntries(entries).slice(0, COLLECTION_CAP), back: String(back || "") })); return true; } catch { return false; }
}
export function readPlaying() {
  let v = null;
  try { v = JSON.parse(sessionStorage.getItem(KEY_PLAYING) || "null"); } catch { return null; }
  if (!v || typeof v !== "object") return null;
  const entries = cleanEntries(v.entries);
  /* Back only to the shared page itself, never anywhere else. */
  const back = typeof v.back === "string" && v.back.startsWith(SHARE_PATH + "?") ? v.back : SHARE_PATH;
  return entries.length ? { entries, back } : null;
}

/* ---------------- the generated name ---------------- */

/* The same bland words the account service names handles and groups
   with (workers/api/src/auth/handle.ts), so a shared list has a name
   nobody typed: "Quiet Harbor". */
export const NAME_ADJECTIVES = Object.freeze([
  "brass", "quiet", "amber", "north", "clever", "steady", "swift", "hollow",
  "bright", "copper", "silent", "keen", "wandering", "patient", "iron", "violet",
  "distant", "gentle", "rapid", "still", "crimson", "olive", "slate", "nimble",
]);
export const NAME_NOUNS = Object.freeze([
  "kestrel", "meridian", "lantern", "harbor", "compass", "ember", "thistle", "quill",
  "falcon", "beacon", "cypress", "current", "otter", "summit", "willow", "anchor",
  "heron", "marble", "orchard", "pine", "raven", "sable", "tundra", "vellum",
]);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function nameOf([a, n]) {
  return `${cap(NAME_ADJECTIVES[a])} ${cap(NAME_NOUNS[n])}`;
}
/* The two words for a collection, from its id, so a list is shared
   under the same name each time. */
export function nameIndexFor(seed) {
  let h = 2166136261;
  for (const ch of String(seed || "")) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return [h % NAME_ADJECTIVES.length, Math.floor(h / NAME_ADJECTIVES.length) % NAME_NOUNS.length];
}
export const generatedName = (seed) => nameOf(nameIndexFor(seed));

/* ---------------- the link ---------------- */

export const SHARE_PATH = "/collections/shared/";
const CODES = Object.freeze({ quote: "q", poem: "m", idiom: "i", parable: "p" });
const KIND_OF = Object.freeze(Object.fromEntries(Object.entries(CODES).map(([k, c]) => [c, k])));

/* The query of a shared link: the version, the name as two numbers,
   and the entries, at most COLLECTION_CAP. Every character is one a
   query keeps as it is, so the link reads the same everywhere. */
export function shareQuery(coll) {
  const entries = entriesOf(coll).slice(0, COLLECTION_CAP);
  const [a, n] = nameIndexFor(coll && coll.id);
  return `v=1&n=${a}.${n}&e=${entries.map((e) => `${CODES[e.kind]}.${e.id}`).join("_")}`;
}
export const shareUrl = (origin, coll) => `${String(origin || "").replace(/\/$/, "")}${SHARE_PATH}?${shareQuery(coll)}`;

/* A shared link read back: { name, entries }, or null when it holds no
   entry the site knows. Only the three fields are read; an entry of an
   unknown kind, or with anything but a list's id, is left out, and so is
   a name that is not two numbers in range (the name is then made from
   the entries). */
export function readShare(search) {
  let q;
  try { q = new URLSearchParams(String(search || "")); } catch { return null; }
  if (q.get("v") !== "1") return null;
  const entries = cleanEntries(String(q.get("e") || "").split("_").slice(0, COLLECTION_CAP * 2).map((part) => {
    const dot = part.indexOf(".");
    return dot > 0 ? { kind: KIND_OF[part.slice(0, dot)], id: part.slice(dot + 1) } : null;
  })).slice(0, COLLECTION_CAP);
  if (!entries.length) return null;
  const m = /^(\d{1,2})\.(\d{1,2})$/.exec(String(q.get("n") || ""));
  const idx = m && Number(m[1]) < NAME_ADJECTIVES.length && Number(m[2]) < NAME_NOUNS.length
    ? [Number(m[1]), Number(m[2])]
    : nameIndexFor(entries.map(entryKey).join(" "));
  return { name: nameOf(idx), entries };
}
