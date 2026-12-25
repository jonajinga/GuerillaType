/* The coat your own head wears: the coat of your body (social/my-body.js),
   read here without the body's drawing, since the header and every round
   picture on the site call this (plans/gorilla-body.md). */
import { getActive } from "../profiles.js";
import { coatIn } from "../og/coats.js";

export const BODY_EVENT = "gt:body";
/* The open profile's body as it is kept, or "". */
export function myBodyValue(profile) {
  const p = profile || getActive(), v = p && p.preferences && p.preferences.body;
  return typeof v === "string" ? v : "";
}
/* The coat of my head, for a character; "" for the theme's own ink. */
export const myCoat = (who, profile) => coatIn(myBodyValue(profile), who);
