/* The keyboards as Supply Depot items (the owner, November 28, 2026:
   "Every keyboard should be purchasable using GuerillaCoin"), priced by
   grade: Standard 50, Rare 150, Unique 400. One purchase covers every
   place a keyboard shows: the desk, the live keyboard's skin, the
   profile showcase, the back of the whole figure, the wall rack and the
   results card. A keyboard owned is a definition (schema.json); the
   person chooses which of their keyboards is the one in use, and its
   layout, which starts as the layout they type on.

   Forms: the seven of kit.mjs. Add-ons from phase 6 (art/slots/items.mjs):
   keycap sets, cases, artisan keys, cables and wrist rests. Blank legends
   and the tilt stand are free settings (decided in phase 6), and so is
   the layout. The hands' items (hands.mjs) are sold here too. */

import { FORMS, FORM_IDS, PRICE } from "./kit.mjs";
import { HAND_ITEMS } from "./hands.mjs";
import { KEYBOARD } from "../slots/items.mjs";

export const FORM_ITEMS = FORM_IDS.map((id) => ({ id: `keyboard-form-${id}`, kind: "Keyboard", name: `Keyboard, ${FORMS[id].name.toLowerCase()}`, tier: FORMS[id].grade, price: PRICE[FORMS[id].grade], note: FORMS[id].note, def: { form: id, keycaps: { colorway: null } } }));
// the add-ons of phase 6, as definitions on a 60 percent board (blank and the stand become settings)
const ADD = KEYBOARD.filter((k) => !["keyboard-60", "keyboard-75", "keyboard-blank", "keyboard-stand"].includes(k.id));
export const ADDON_ITEMS = ADD.map((k) => ({ id: k.id, kind: k.kind, name: k.name, tier: k.tier, price: k.price, def: { form: "60", keycaps: { colorway: k.cfg.colorway || null }, case: k.cfg.case ? { material: k.cfg.case } : undefined, artisan: k.cfg.artisan ? { shape: k.cfg.artisan } : undefined, cable: k.cfg.cable, rest: k.cfg.rest } }));
export const HAND_DEPOT = Object.entries(HAND_ITEMS).map(([id, h]) => ({ id: `hands-${id}`, kind: "Hands", name: h.name, tier: h.grade, price: PRICE[h.grade], note: h.note, season: h.season, item: id }));
/* The feel of a keyboard's press (the live keyboard's motion and the
   desk's sound): each form has one by default; a partner board names its own. */
export const FEEL = { 60: "tactile", 75: "tactile", tkl: "linear", full: "linear", split: "tactile", ortho: "linear", typewriter: "clicky" };
