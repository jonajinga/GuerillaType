/* A page's way back goes where the person came from (release 284).

   An item page (a quote, an idiom, a book, a story, a speech) draws one
   link back to its list. When the person came from a page of this site
   that leads here, such as the search results, a list with its filters,
   Home or a shelf, that link returns there instead, named for it ("Back
   to search"). Otherwise it goes to the list, unfiltered: a list
   remembers the last search and filters it was left with
   (util/list-controls.js), so the link says `fresh` and the list opens
   as it is without them. The browser's own Back is untouched.

   The earlier page is the document's own referrer: it is the same
   origin or it is nothing, and a visit with no referrer (a typed
   address, a bookmark, a shared link) takes the list. */

/* The pages that lead to an item, by their path, and what each is called
   after "Back to". The item's own list is the one more, named by the
   caller. */
const LEADS = [
  [/^\/search\/$/, "search"],
  [/^\/$/, "Home"],
  [/^\/today\/$/, "Today"],
  [/^\/shelves\/(?:[a-z0-9-]+\/)?$/, "shelves"],
  [/^\/authors\/(?:[a-z0-9-]+\/)?$/, "authors"],
  [/^\/collections\/(?:[a-z0-9-]+\/)?$/, "collections"],
  [/^\/(first|last)-lines\/$/, "lines"],
];

/* "Short stories" is "short stories" after "Back to"; a name that is a
   name keeps its capitals. */
const lower = (s) => (/^[A-Z][a-z]+(?: [a-z]+)*$/.test(s) && !/^(Wikipedia|Today|Home)$/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/* The page the person came from, when it leads to a page of the list
   `parent` (a path such as "/quotes/", named `parentName`): { href,
   place }, "place" being what follows "Back to". Null when the visit says
   nothing. The typing page's own link (pages/practice-boot.js and the
   early script in partials/practice/typing-shell.njk, which says the
   same inline) takes it too. */
export function leadFor(parent, parentName, ref = document.referrer, here = location) {
  let from;
  try { from = new URL(ref); } catch { return null; }
  if (!ref || from.origin !== here.origin) return null;
  const same = from.pathname + from.search === here.pathname + here.search;
  if (same) return null;
  if (from.pathname === parent) return { href: from.pathname + from.search, place: lower(parentName) };
  for (const [re, name] of LEADS) {
    if (re.test(from.pathname)) return { href: from.pathname + from.search, place: name };
  }
  return null;
}

/* Where Back goes from an item's page: { href, label } or null. */
export function backFor(parent, parentName, ref, here) {
  const l = leadFor(parent, parentName, ref, here);
  return l ? { href: l.href, label: `Back to ${l.place}` } : null;
}

/* The list's address with the remembered search and filters left out
   (the list drops the mark from the address when it opens). */
export const freshHref = (parent) => parent + "?fresh=1";

/* Set the link: `a` is the anchor, `labelEl` the element holding its
   words, `parentName` the list's name. Returns true when the trail
   chose. */
export function applyBackTrail(a, labelEl, parentName) {
  if (!a || !labelEl) return false;
  const parent = new URL(a.getAttribute("href"), location.href).pathname;
  const b = backFor(parent, parentName);
  if (b) { a.setAttribute("href", b.href); labelEl.textContent = b.label; return true; }
  a.setAttribute("href", freshHref(parent));
  return false;
}
