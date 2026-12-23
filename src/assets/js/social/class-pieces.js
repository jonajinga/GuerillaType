/* Pieces of work named for the keys they teach (plans/classes.md, C2):
   "D and K" is the four lessons of the course that teach D and K. A
   class or a family may set one as its work, and a lesson on the
   projector teaches one (pages/class-lesson.js).

   A piece's place in this list is permanent, since work that is set names
   a piece by it: a new one goes at the end. `ids` are the course's own
   lessons (engine/course.js), `keys` what is new in them, in the order
   they are taught, and `line` what a class types together, made only of
   the keys taught so far. No imports: the site, the account service and
   the gates read this one list. */
export const PIECES = [
  { ids: [81, 82, 83, 1], keys: "fj", line: "fj jf ffj jjf fj jf" },
  { ids: [84, 85, 86, 2], keys: "dk", line: "dk kd fk jd dk kd" },
  { ids: [87, 88, 89], keys: "sl", line: "sl ls sk ld fl sl" },
  { ids: [90, 91], keys: "a;", line: "ask dad; a sad lad; all fall;" },
  { ids: [93, 94, 3, 92], keys: "gh", line: "a glad lad has half a flag" },
  { ids: [4], keys: "ei", line: "she likes his field" },
  { ids: [5], keys: "tn", line: "the tent is in the sand" },
  { ids: [6], keys: "or", line: "the road is north of the lake" },
  { ids: [7], keys: "uc", line: "our cat could hear the clock" },
  { ids: [8], keys: "wqzxvb", line: "we saved six quiet zebras" },
  { ids: [9], keys: "ypm", line: "my happy puppy may play" },
];
export const pieceOf = (n) => (Number.isInteger(n) ? PIECES[n - 1] || null : null);

/* "D and K", or "W, Q, Z, X, V, and B". A semicolon is said in words. */
const said = (c) => (c === ";" ? "the semicolon" : c.toUpperCase());
export function pieceName(p) {
  const a = [...(p ? p.keys : "")].map(said);
  return a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a[a.length - 1]}`;
}
