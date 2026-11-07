/* The reference texts XP and levels are read against (engine/skill.js):
   one per language, built from that language's 1k word list, the file
   the practice page already fetches for its tests.

   Kept apart from skill.js because this is the one part that touches
   the network. The recorder asks for a reference synchronously, so the
   practice page loads it before a run is recorded (loadReference), and
   the stats page loads the one each track needs. Node (the gates) hands
   the words in with setReferenceWords. */

import { buildReference } from "./skill.js";

const cache = new Map();
const loading = new Map();

/* "en" -> the list id the reference is built from. */
export const referenceList = (lang) => `${/^[a-z]{2}$/.test(String(lang || "")) ? lang : "en"}-1k`;

export function referenceFor(lang) {
  return cache.get(referenceList(lang)) || null;
}

export function setReferenceWords(lang, words) {
  const ref = buildReference(words);
  cache.set(referenceList(lang), ref);
  return ref;
}

/* Fetch and build a language's reference once; a language with no 1k
   list falls back to English. Resolves to the reference, or null when
   neither could be fetched (offline on a first visit). */
export function loadReference(lang) {
  const id = referenceList(lang);
  if (cache.has(id)) return Promise.resolve(cache.get(id));
  if (!loading.has(id)) {
    const p = fetch(`/data/words/${id}.json`, { cache: "default" })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((json) => {
        const list = Array.isArray(json) ? json : (json && Array.isArray(json.words) ? json.words : []);
        const ref = buildReference(list);
        cache.set(id, ref);
        return ref;
      })
      .catch(() => (id === "en-1k" ? null : loadReference("en").then((en) => { if (en) cache.set(id, en); return en; })))
      .finally(() => loading.delete(id));
    loading.set(id, p);
  }
  return loading.get(id);
}
