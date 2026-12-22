/* The texts either side of one in the reader (the owner's request of 8
   November 2026: a swipe in the reader goes on to the next quote, poem,
   song...): Previous and Next in the order of the text's list. That is
   the list's own order, the one its pages' Previous and Next follow,
   unless the list was left searched, filtered or sorted: then the order
   it showed (util/list-controls.js keeps it, tt:list-order:<page>), so
   long as this text is in it. */

const ORDER_NS = "tt:list-order:";
/* Each kind's list, by the key its list controls keep it under. */
export const LIST_KEY = { quote: "quotes", idiom: "idiom", parable: "parable", poem: "poem", song: "songs", rhyme: "rhymes", twister: "twisters", selftalk: "self-talk", fact: "facts" };

/* ids: every id in the list's own order. hrefOf(id), titleOf(id).
   Returns { prev, next }, each { href, title } or null. */
export function siblingsOf(kind, id, ids, hrefOf, titleOf) {
  const known = new Set(ids);
  let list = ids;
  try {
    const kept = JSON.parse(localStorage.getItem(ORDER_NS + (LIST_KEY[kind] || kind)) || "null");
    if (Array.isArray(kept) && kept.includes(id)) list = kept.filter((x) => known.has(x));
  } catch {}
  const i = list.indexOf(id);
  const at = (k) => (k >= 0 && k < list.length ? { href: hrefOf(list[k]), title: titleOf ? titleOf(list[k]) || "" : "" } : null);
  return i < 0 ? { prev: null, next: null } : { prev: at(i - 1), next: at(i + 1) };
}
