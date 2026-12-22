/* Everyone has a picture from the first visit (the owner, 23 November
   2026; plans/boards.md, "Your picture, front and center").

   A profile that has never chosen a picture shows the gorilla's head
   with the original face, in a bandana picked for it from its id, so
   it holds still on every page and every device the profile is on.
   Nothing is written for it: a profile with no `picture` key at all
   shows this, one that chose keeps its choice, and one that chose None
   (an empty string, social/my-picture.js) has none.

   Before a browser stores anything (profiles.js keeps a visitor's
   Default in memory until the first run or setting), the profile's id
   is new on every page, so it picks nothing: the head wears the mark's
   own bandana until the profile is stored.

   No imports, so the early script's twin (partials/nav/you-early.njk,
   which gets the colors from src/_data/pictureChoices.js) and the
   share link (share/share-handle.js) can use it without loading the
   drawings. The bands are the free ones with a color, in BANDANAS's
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

/* The default picture's id: for a stored profile's id, or "" (or
   nothing) for a browser with nothing stored. */
export function defaultPicture(profileId) {
  return profileId ? `m:head:original:${defaultBand(profileId)}` : UNSTORED_PICTURE;
}
