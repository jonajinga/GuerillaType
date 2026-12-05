/* An article of the 1911 encyclopedia's id, from its title (release 264;
   shared since release 274 by the import, lib/eb1911.js, and site
   search, search-core.js, which reads the titles file's bare titles and
   makes each id from its title).

   The title as a slug: lower case, accents dropped, what is not a
   letter or a digit a hyphen ("balfour-arthur-james"), at most 80
   characters. A title whose slug another article took has its id
   written beside it in the titles file ("-2"). */
export function ebSlug(title) {
  return String(title || "")
    .replace(/æ/g, "ae").replace(/Æ/g, "Ae").replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
}

/* The words of a title as the A to Z page's search reads them: folded
   to plain letters and digits. Its title search files are kept by the
   first character of each word (lib/eb1911.js). */
export function ebWords(title) {
  return String(title || "").toLowerCase()
    .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/).filter(Boolean);
}
