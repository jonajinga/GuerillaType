/* A book's length, for the list's Length filter, its rows
   (pages/library-list.js) and the page of lengths (src/_data/libraryWays.js):
   [value, name, under this many characters]. */
export const LENGTHS = [
  ["short", "Short", 100000],
  ["medium", "Medium", 400000],
  ["long", "Long", 1000000],
  ["epic", "Epic", Infinity],
];
export const lengthOf = (chars) => LENGTHS.find(([, , under]) => chars < under)[0];
