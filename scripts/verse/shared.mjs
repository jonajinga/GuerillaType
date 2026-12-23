// The poetry library's files, as the app, the Worker and scripts/poems.mjs all read them.

/** The text file that holds a poem: two hexadecimal digits worked out from its id. */
export function fileOf(/** @type {string} */ id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return ((h ^ (h >>> 8) ^ (h >>> 16)) & 255).toString(16).padStart(2, "0");
}

/** The words of a text as the word files list them: no accents, no marks, apostrophes closed up. */
export const wordsOf = (/** @type {string} */ s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’']/g, "").replace(/æ/g, "ae").replace(/œ/g, "oe").split(/[^a-z0-9]+/).filter((w) => w.length > 1);

/** Words too common to search by; every poem has them. */
export const COMMON = new Set("the and of to in that with is my his for but all as it on not her he she you thy thee thou they was from so by at be are me we or no their our this have when what which had were who your him an if them its there will one out then more some shall like now do did how up into has where us can may".split(" "));

/** A poem's text as it is shared or quoted: stanzas parted by an empty line, without marks for italics. */
export const plainText = (/** @type {any[]} */ body) => body.map((b) => (typeof b === "string" ? b : b.p || b.h || (b.e || []).join("\n"))).filter(Boolean).join("\n\n").replace(/\t/g, "  ").replace(/_/g, "");

/** An address's id is well made: a poet, an underscore, and the poem. */
export const isPoemId = (/** @type {unknown} */ s) => typeof s === "string" && /^[a-z0-9-]{2,60}_[a-z0-9-]{1,80}$/.test(s);
