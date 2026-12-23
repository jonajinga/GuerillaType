/* Group order for /wordlists/ and the two word-list pickers. The
   themed lists' families come after the first four, and the lists drawn
   from the library's books last. Each
   list's own group is set in wordlists.js (groupOf). This lives in its
   own file because an Eleventy data file with a named export next to
   its default is handed to templates as the whole module, not the
   default, which would break every template that loops over
   `wordlists`. */
import { FAMILIES } from "../assets/js/engine/themed-lists.js";

export default ["English", "Other languages", "Code", "Drills and collections", ...FAMILIES.map(([, name]) => name), "Writers and ages"];
