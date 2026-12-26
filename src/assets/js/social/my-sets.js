/* A set keeps the whole look (the coordinating session in the owner's
   place, December 26, 2026): the things worn, as a set always kept, and
   with them the character, the face, the bandana, the colors on the parts
   that take color, and the body (build, shape, coat, stance), since a
   person is one person everywhere. Wearing a set brings all of it back.

   The things stay where they were, in preferences.kits (social/
   my-outfit.js, engine/depot.js). The rest is kept beside them, in
   preferences.kitLooks, a map from a set's name to its look, and not in
   the set itself. An older page on another device rewrites every set as
   a name and its things whenever it saves one, and would drop anything
   more; it never writes a preference it does not know, and each
   preference goes to the device that changed it last (sync/merge.js), so
   a look kept here is not lost to it.

   A look says which things it was saved with. A set saved again on an
   older page has other things and no new look, so its old look no longer
   answers to it and the set wears as it always did: the things alone. A
   set from before this wears the same way. A thing or a color sold or
   given away since is left bare, as a set leaves it now. */

import { getActive, updateActive } from "../profiles.js";
import { myKits, saveKit, deleteKit, wearKit, storedDyes, setDyes, OUTFIT_EVENT } from "./my-outfit.js";
import { myPicture, setMyPicture, myBodyValue } from "./my-picture.js";
import { setMyBody } from "./my-body.js";
import { parsePicture } from "../og/picture.js";
import { parseBody } from "../og/body-record.js";
import { dyeOf } from "../og/dye.js";

const KEY = "kitLooks";
const keyOf = (name) => String(name || "").trim().toLowerCase();
const str = (v, max) => (typeof v === "string" && v.length <= max ? v : "");
const thingsOf = (kit) => kit.worn.join(",");

/* A look as it reads: each part kept only if it is one. */
function cleanLook(v) {
  const o = v && typeof v === "object" ? v : null;
  if (!o) return null;
  const pic = str(o.pic, 200), body = str(o.body, 64);
  return {
    pic: pic && parsePicture(pic) ? pic : "",
    body: body && parseBody(body) ? body : "",
    dyes: (Array.isArray(o.dyes) ? o.dyes : []).filter((id) => dyeOf(id)).slice(0, 3),
    worn: str(o.worn, 1600),
  };
}
const stored = (p) => (p && p.preferences && p.preferences[KEY] && typeof p.preferences[KEY] === "object" ? p.preferences[KEY] : {});

/* The look a set keeps, or null: one saved with the things the set has now. */
export function setLook(name, profile) {
  const p = profile || getActive(), kit = myKits(p).find((k) => keyOf(k.name) === keyOf(name));
  const look = kit ? cleanLook(stored(p)[keyOf(name)]) : null;
  return look && look.worn === thingsOf(kit) ? look : null;
}

/* Whether you look now as a set would have you look: its things on, and
   with a look kept, its picture, its body and its colors too. */
export function wearingSet(name, worn, profile) {
  const p = profile || getActive(), kit = myKits(p).find((k) => keyOf(k.name) === keyOf(name));
  if (!kit || kit.worn.length !== worn.length || !kit.worn.every((id) => worn.includes(id))) return false;
  const look = setLook(name, p);
  if (!look) return true;
  return (!look.pic || look.pic === myPicture(p)) && (!look.body || look.body === myBodyValue(p)) && look.dyes.slice().sort().join() === storedDyes(p).slice().sort().join();
}

function write(change) {
  const saved = updateActive((p) => {
    const names = new Set(myKits(p).map((k) => keyOf(k.name)));
    const next = Object.fromEntries(Object.entries(change({ ...stored(p) }, p)).filter(([k]) => names.has(k)));
    p.preferences = { ...(p.preferences || {}), [KEY]: next };
    return p;
  });
  if (saved) { try { window.dispatchEvent(new CustomEvent(OUTFIT_EVENT)); } catch { /* no window */ } }
  return !!saved;
}

/* Save what you wear and how you look as a set, under a name. */
export function saveSet(name) {
  if (!saveKit(name)) return false;
  write((all, p) => {
    const kit = myKits(p).find((k) => keyOf(k.name) === keyOf(name));
    if (kit) all[keyOf(name)] = { pic: myPicture(p) || "", body: myBodyValue(p), dyes: storedDyes(p), worn: thingsOf(kit) };
    return all;
  });
  return true;
}
export function deleteSet(name) {
  if (!deleteKit(name)) return false;
  write((all) => { delete all[keyOf(name)]; return all; });
  return true;
}
/* Wear a set: its things, and the whole look it keeps. */
export function wearSet(name) {
  const look = setLook(name);
  if (!wearKit(name)) return false;
  if (look) {
    if (look.pic) setMyPicture(look.pic);
    const body = look.body && parseBody(look.body);
    if (body) setMyBody(body);
    setDyes(look.dyes);
  }
  return true;
}

/* How you look now, and that look put back: for the way back after a set
   is worn (panels/cache.js, Put it back), which must undo the whole of
   what the set changed. */
export function lookNow(worn, profile) {
  const p = profile || getActive();
  return { worn: (worn || []).slice(), pic: myPicture(p) || "", body: myBodyValue(p), dyes: storedDyes(p) };
}
export const sameLook = (a, b) => a.pic === b.pic && a.body === b.body && a.dyes.slice().sort().join() === b.dyes.slice().sort().join()
  && a.worn.length === b.worn.length && a.worn.every((id) => b.worn.includes(id));
export function putBack(look, setWorn) {
  if (!setWorn(look.worn)) return false;
  setMyPicture(look.pic);
  const body = look.body && parseBody(look.body);
  if (body) setMyBody(body);
  setDyes(look.dyes);
  return true;
}
