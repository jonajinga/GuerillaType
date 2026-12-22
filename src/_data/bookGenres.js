/* The library's genres, for its filter menu and its rows
   (scripts/lib/book-facts.mjs holds them, with the rule that gives each
   book its genre). */
import { GENRES } from "../../scripts/lib/book-facts.mjs";

export default {
  list: GENRES.map(([id, many]) => [id, many]),
  one: Object.fromEntries(GENRES.map(([id, , one]) => [id, one])),
};
