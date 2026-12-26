/* Your own look, for the places that draw you wearing something: a
   try-on, a card of the Shop, a trade, your room (plans/avatar-engine.md,
   section 7). One call draws a person (og/look.js), so each of these shows
   you as every other page does: the character your picture shows, chosen
   or drawn from your profile, in the coat your body has.

   Where your picture is no character (none, a background, a cover), the
   mark's own gorilla stands in, as before. */
import { shownPicture, myBodyValue } from "./my-picture.js";
import { parsePicture } from "../og/picture.js";
import { drawLook } from "../og/look.js";
import { flagCode } from "../og/flags.js";
import { depotItemArt } from "../og/outfit-lazy.js";
import { withMyDyes } from "./my-outfit.js";

const PLAIN = "m:head:original:own";

/* The look of a profile wearing `worn` (ids; a country flag among them
   flies in the picture). */
export function myLook(profile, worn = []) {
  /* With your colors on the parts that take them (og/dye.js), so a try-on shows your cap as blue as your picture does. */
  const id = shownPicture(profile), p = parsePicture(id), list = withMyDyes(Array.isArray(worn) ? worn : [], profile), flown = list.find((x) => flagCode(x));
  return { pic: p && p.kind === "mark" ? id : PLAIN, worn: list, body: myBodyValue(profile), flag: flown ? flagCode(flown) : "" };
}

/* Your head wearing `worn`, drawn from what is loaded (og/outfit-lazy.js,
   loadDepotItems first): always the head, for a picture that is the whole
   mark too. `opts` are the picture's own: size, seed, tight, label. */
export const myHeadSvg = (profile, worn, opts = {}) =>
  (drawLook((id) => depotItemArt(id) || undefined, myLook(profile, worn), { cut: "head", flag: true, ...opts }) || { svg: "" }).svg;
