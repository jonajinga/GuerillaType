/* Everyone has a picture from the first visit (the owner, 23 November
   2026; plans/boards.md, "Your picture, front and center").

   A profile that has never chosen a picture shows a character, a face,
   and a bandana picked for it from its id (seededPicture, below), so
   it holds still on every page and every device the profile is on.
   Nothing is written for it: a profile with no `picture` key at all
   shows this, one that chose keeps its choice, and one that chose None
   (an empty string, social/my-picture.js) has none.

   Before a browser stores anything (profiles.js keeps a visitor's
   Default in memory until the first run or setting), the profile's id
   is new on every page, so it picks nothing: the head wears the mark's
   own bandana until the profile is stored.

   No imports, so the share link (share/share-handle.js) and the account
   service (workers/api/src/social/pictures.ts) can use it without
   loading the drawings. The early script (partials/nav/you-early.njk,
   which gets the colors from src/_data/pictureChoices.js) draws the kept
   picture; with none kept it draws the gorilla in the profile's bandana,
   and social/you-button.js puts the character and the face right. The bands are the free ones with a color, in BANDANAS's
   order (lib/og/picture.js); check-pictures holds the two lists
   together. */

export const DEFAULT_PICTURE_BANDS = ["red", "orange", "gold", "green", "teal", "blue", "purple", "pink"];

/* The picture of a browser with nothing stored yet. */
export const UNSTORED_PICTURE = "m:head:original:own";

/* A string's seed, as social/person.js tones a handle's letter. */
export function pictureSeed(s) {
  const t = String(s || "");
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
  return h;
}

/* The default picture's bandana for a stored profile's id. */
export function defaultBand(profileId) {
  return profileId ? DEFAULT_PICTURE_BANDS[pictureSeed(profileId) % DEFAULT_PICTURE_BANDS.length] : "own";
}

/* Who a seed is (plans/avatar-engine.md, 2.1; the owner, December 25,
   2026): a character and a face, from free parts alone, so that a list
   of people who never chose is a crowd and not one face in eight
   colors.

   Each choice is made from the seed and the choice's own name, apart
   from every other, so a new kind of choice (a build, a coat) changes
   nobody's character or face. Each option draws lots, as many as its
   weight, and the lowest lot wins, so an option added to a list later
   moves only the people it wins and no one else. The lists are kept
   here and not read from the site's (lib/og/picture.js): a part added
   to the site joins a list only by a commit that says so, and
   scripts/lib/seed-pins.json holds what a row of seeds draws
   (check-pictures). Whole numbers only, so every browser and the
   account service agree to the last bit. */
export const SEED_POOLS = Object.freeze({
  who: Object.freeze([["gorilla", 2], ["female", 1], ["female-tuft", 1], ["orangutan", 1], ["orangutan-pads", 1], ["chimpanzee", 2]]),
  face: Object.freeze([["original", 3], ["grin", 3], ["calm", 2], ["determined", 2], ["proud", 2], ["wink", 1], ["surprised", 1], ["skeptical", 1], ["sleepy", 1], ["tired", 1]]),
});

/* A string's lot: 32 bits, well stirred. */
function lot(s) {
  let a = 0x9e3779b9, b = 0x7f4a7c15;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x85ebca77);
    a = (a << 13) | (a >>> 19);
    b = Math.imul(b + c + i, 0xc2b2ae3d);
    b ^= b >>> 15;
  }
  let h = a ^ Math.imul(b, 0x27d4eb2f) ^ s.length;
  h = Math.imul(h ^ (h >>> 16), 0x21f0aaad);
  h = Math.imul(h ^ (h >>> 15), 0x735a2d97);
  return (h ^ (h >>> 15)) >>> 0;
}

/* The option of `pool` ([[id, weight], ...]) that `seed` draws for the
   choice named `choice`. */
export function seedPick(seed, choice, pool) {
  let best = "", low = Infinity;
  for (const [id, weight] of pool) {
    for (let k = 0; k < weight; k++) {
      const n = lot(`${choice}/${id}/${k}/${seed}`);
      if (n < low) { low = n; best = id; }
    }
  }
  return best;
}

/* A seed's picture id: its character, its face, and its bandana. */
export function seededPicture(seed) {
  const s = String(seed || "");
  if (!s) return UNSTORED_PICTURE;
  const who = seedPick(s, "who", SEED_POOLS.who);
  return `m:head:${seedPick(s, "face", SEED_POOLS.face)}:${defaultBand(s)}${who === "gorilla" ? "" : `:${who}`}`;
}

/* The default picture's id: for a stored profile's id, or "" (or
   nothing) for a browser with nothing stored. */
export function defaultPicture(profileId) {
  return profileId ? seededPicture(profileId) : UNSTORED_PICTURE;
}
