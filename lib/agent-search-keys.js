/* How the search for agents keys its shards: the build
   (scripts/agent-search-index.mjs) and the function (lib/agent-search.js)
   must agree, so both read this. Plain ESM, no imports. */

/* The words of a folded text: runs of letters and digits. */
export const wordsOf = (n) => String(n || "").split(/[^a-z0-9]+/).filter(Boolean);

/* A word's shard: its first two characters (a word is at least two long). */
export const shardOf = (w) => String(w).slice(0, 2);

/* Words too common to choose a shard by. */
export const STOP = new Set(["an", "and", "the", "of", "in", "on", "to", "for", "by", "at", "or", "is", "it", "as", "with", "from"]);
