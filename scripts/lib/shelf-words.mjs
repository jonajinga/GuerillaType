/* Which books may stand on the children's shelf (docs/data.md, "The
   children's shelf"). A book whose text prints a racial slur is not a
   children's book here. It stays in the library, its text as it was
   written, under another kind (src/_data/bookMeta.js).

   WORDS are the racial slurs of the word filter's list
   (src/assets/js/engine/wordfilter.js), with the other forms of the same
   words. "Negro" is on that list but not on this one: in these books it is
   the name a people used of itself in their day.

   A word is matched whole and read in its place, since some have a sense
   that harms nobody. READ holds each book that was read and found
   innocent, with how many times it has the word. One more, in a later
   text, and the gate asks for the book to be read again. */
export const WORDS = `
nigger niggers nigga niggas darkie darkies darky pickaninny pickaninnies piccaninny piccaninnies
coon coons sambo golliwog golliwogs chink chinks chinaman chinamen gook gooks jap japs
paki pakis spic spics wetback wetbacks beaner beaners kike kikes kyke hymie yid wop wops dago dagos
polack kraut krauts raghead ragheads towelhead towelheads redskin redskins injun injuns squaw squaws
honky gyppo wog coolie coolies gringo gringos hajji
`.trim().split(/\s+/);

/* The sense that harms nobody, for each word that has one. */
export const SENSES = {
  chink: "a crack in a wall, the ring of coins, or money",
  chinks: "cracks in a wall",
  coon: "a raccoon",
  coons: "raccoons",
  darkie: "the name of a black horse",
  jap: "short for Jasper",
  redskin: "an animal with a red coat",
  wop: "the sound of a ship in a sea",
};

export const READ = {
  "a-girl-of-the-limberlost": { coons: 1 },
  "at-the-back-of-the-north-wind": { chink: 2 },
  "black-beauty": { darkie: 3 },
  "dorothy-and-the-wizard-in-oz": { chinks: 1 },
  "east-of-the-sun-and-west-of-the-moon": { chink: 3 },
  "five-little-peppers-and-how-they-grew": { jap: 2 },
  "green-forest-stories": { coon: 11 },
  "green-meadow-stories": { coon: 3 },
  "heidi": { chink: 1, chinks: 1 },
  "household-tales": { redskin: 2, chink: 1 },
  "hunting-for-hidden-gold": { chinks: 1 },
  "indian-boyhood": { chinks: 1 },
  "princess-and-goblin": { chink: 2 },
  "short-fiction-macdonald": { chink: 1 },
  "the-arabian-nights-entertainments": { chink: 2 },
  "the-blue-bird": { chinks: 1 },
  "the-blue-fairy-book": { chink: 1 },
  "the-book-of-dragons": { chink: 1 },
  "the-box-car-children": { chinks: 1 },
  "the-burgess-animal-book-for-children": { coon: 12 },
  "the-enchanted-castle": { chink: 3, chinks: 1 },
  "the-great-airport-mystery": { chink: 1 },
  "the-house-of-arden": { chinks: 2, chink: 2 },
  "the-marvellous-land-of-snergs": { chink: 2 },
  "the-merry-adventures-of-robin-hood": { chink: 1 },
  "the-mystery-of-cabin-island": { chinks: 1 },
  "the-phoenix-and-the-carpet": { chink: 1 },
  "the-red-fairy-book": { redskin: 2, chink: 1 },
  "the-story-of-the-amulet": { chink: 3 },
  "wet-magic": { chink: 1 },
  "wind-in-the-willows": { chink: 4 },
};

/* Books the owner has brought back to the shelf by name, whatever they
   print. None yet. */
export const BACK = [];

const RX = new RegExp(`(?<![\\p{L}])(${WORDS.join("|")})(?![\\p{L}])`, "giu");
/* { word: how many } in a book, its chapters' names and its text. */
export function slursIn(book) {
  const n = {};
  for (const c of book.chapters) for (const t of [c.title || "", ...c.paragraphs.map((p) => p.text)]) for (const m of t.matchAll(RX)) n[m[1].toLowerCase()] = (n[m[1].toLowerCase()] || 0) + 1;
  return n;
}
/* What keeps a book off the shelf: the words not read and found innocent. */
export const against = (slug, book) => BACK.includes(slug) ? [] : Object.entries(slursIn(book)).filter(([w, n]) => (READ[slug] || {})[w] !== n);
