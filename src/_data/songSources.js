/* What the pages that describe the songs say of them as a whole: how
   many of each kind (the list's Kind filter offers the kinds there are),
   and each printing the songs are typed from, with its ebook and how many
   songs come from it (the license page). Worked out from src/_data/songs.js. */
import songs from "./songs.js";

const kinds = {};
for (const s of songs) kinds[s.kind] = (kinds[s.kind] || 0) + 1;
const sources = [];
for (const s of songs) {
  let src = sources.find((x) => x.ebook === s.ebook);
  if (!src) sources.push(src = { book: s.source, printed: s.printed, ebook: s.ebook, count: 0 });
  src.count++;
}
sources.sort((a, b) => b.count - a.count || a.book.localeCompare(b.book));

export default { kinds, sources };
