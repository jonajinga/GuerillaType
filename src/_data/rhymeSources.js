/* What the pages that describe the rhymes and the tongue twisters say
   of them as a whole: how many of each kind of rhyme (the Kind filter
   offers the kinds there are), the sounds the twisters drill, and each
   printing they are typed from, with its ebook and how many come from
   it (the license page). Worked out from src/_data/rhymes.js and
   twisters.js. */
import rhymes from "./rhymes.js";
import twisters from "./twisters.js";

function sourcesOf(list) {
  const out = [];
  for (const s of list) {
    let src = out.find((x) => x.url === s.url);
    if (!src) out.push(src = { key: s.collection, book: s.source, by: s.by, printed: s.printed, ebook: s.ebook, url: s.url, where: s.where, count: 0 });
    src.count++;
  }
  return out.sort((a, b) => b.count - a.count || a.book.localeCompare(b.book));
}
const kinds = {};
for (const s of rhymes) kinds[s.kind] = (kinds[s.kind] || 0) + 1;
const sounds = {};
for (const t of twisters) for (const k of t.sounds) sounds[k] = (sounds[k] || 0) + 1;
const collections = {};
for (const s of rhymes) collections[s.collection] = s.source;

export default { kinds, sounds, collections, rhymes: sourcesOf(rhymes), twisters: sourcesOf(twisters) };
