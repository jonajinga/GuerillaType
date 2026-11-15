/* The collections on /collections/ (src/collections.njk): a kind of
   text gathered from public-domain editions, one each release from 41
   (TODO.md, section 00; plans/content-modes.md, section 1). Plays came
   first; letters and diaries, founding documents, myths and fairy
   tales, recipes and science writing join this list as they come.

   Each is a label, the address of its list and the data file that
   holds its items, from which the page counts them. Named so, not
   "collections", which Eleventy keeps for its own. */
export default [
  { id: "plays", label: "Plays", href: "/plays/", data: "plays", one: "play", many: "plays" },
];
