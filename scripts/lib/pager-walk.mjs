/* The pages of a long list, found as a reader without JavaScript finds
   them. A pager names the first page, the last, and two each side of the
   one it stands on (src/_includes/partials/list-pager.njk), so no page
   names them all: each page's links are followed until none is new.
     get    asks for an address and gives its HTML
     start  the list's first page, as "/quotes/"
     name   the word in the address, as "quotes" in "/quotes/page/2/"
   Gives a Map of address to HTML, the first page under `start`. */
export async function walkPages(get, start, name, most = 400) {
  const found = new Map([[start, await get(start)]]);
  const link = new RegExp(`href="?(/${name}/page/\\d+/)`, "g");
  for (const [, html] of found) {
    for (const m of html.matchAll(link)) {
      if (!found.has(m[1]) && found.size < most) found.set(m[1], await get(m[1]));
    }
  }
  return found;
}
