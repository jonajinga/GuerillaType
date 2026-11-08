/* Which lessons, challenges and drills get a link-preview card
   (scripts/gen-og-images.mjs draws them; check-og-images and
   check-standard-ebooks count them). The file budget is shared
   (19,000 files, Cloudflare's limit 20,000), so a catalog of hundreds
   or thousands does not get a card per item:

     lessons     one card each, as before
     challenges  one card per ladder ("Speed, 60 seconds"), drawn from
                 the ladder's first tier (src ch:<ladder>, which
                 lib/og/resolve.js reads as the ladder)
     drills      none: a drill is a query-parameter link to the practice
                 page, and its share card is drawn when it is shared

   `items` is the array in src/_data/<name>.js. Returns [{ id, src }],
   the card's file name (og/<dir>/<id>.png) and what it shows. */
export function cardItems(name, items) {
  const list = (items || []).filter((it) => it && it.id != null && !it.alias);
  if (name === "challenges") {
    const seen = new Set();
    const out = [];
    for (const c of list) {
      const id = c.ladder || c.id;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ id, src: `ch:${id}` });
    }
    return out;
  }
  if (name === "drills") return [];
  return list.map((it) => ({ id: it.id, src: `ls:${it.id}` }));
}
