/* Text folded for matching a search: lower case, and literature's own
   characters read as their plain keys, so "dont" finds "don’t", "cafe"
   finds "café" and "ago--never" finds "ago—never" (plans/copy.md,
   Typography; engine/plain-keys.js). The query and what it is matched
   against go through the same fold. search.js has its own copy, low(),
   because it loads nothing it does not need. */
export function foldText(s) {
  return String(s || "").toLowerCase()
    .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, "\"")
    .replace(/[‐-―−⸺⸻]/g, "-").replace(/-{2,}/g, "-")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
}
