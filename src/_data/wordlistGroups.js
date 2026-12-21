/* Group order for /wordlists/ and the two word-list pickers. Each
   list's own group is set in wordlists.js (groupOf). This lives in its
   own file because an Eleventy data file with a named export next to
   its default is handed to templates as the whole module, not the
   default, which would break every template that loops over
   `wordlists`. */
export default ["English", "Themes", "Other languages", "Code", "Drills and collections"];
