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

import { FORMS, FORM_IDS, PRICE, PROFILES, VOICES, MATS, LIGHTS, ALIVE } from "./kit.mjs";
import { HAND_ITEMS } from "./hands.mjs";
import { KEYBOARD } from "../slots/items.mjs";

export const FORM_ITEMS = FORM_IDS.map((id) => ({ id: `keyboard-form-${id}`, kind: "Keyboard", name: `Keyboard, ${FORMS[id].name.toLowerCase()}`, tier: FORMS[id].grade, price: PRICE[FORMS[id].grade], note: FORMS[id].note, def: { form: id, keycaps: { colorway: null } } }));
// the add-ons of phase 6, as definitions on a 60 percent board (blank and the stand become settings)
const ADD = KEYBOARD.filter((k) => !["keyboard-60", "keyboard-75", "keyboard-blank", "keyboard-stand"].includes(k.id));
export const ADDON_ITEMS = ADD.map((k) => ({ id: k.id, kind: k.kind, name: k.name, tier: k.tier, price: k.price, def: { form: "60", keycaps: { colorway: k.cfg.colorway || null }, case: k.cfg.case ? { material: k.cfg.case } : undefined, artisan: k.cfg.artisan ? { shape: k.cfg.artisan } : undefined, cable: k.cfg.cable, rest: k.cfg.rest } }));
/* Parts sold beside the boards (release K5): a keycap profile, a voice and a
   desk mat, each a keyboard definition that draws it on a 60 percent board
   (a profile in ink and paper, a voice with its sound mark, a light with its
   glow, a mat under the board). Low, the free profile, is the site's own and is not sold. Profiles,
   voices and lights are Rare (150); a mat is Standard (50). */
const PLAIN = { form: "60", keycaps: { colorway: null } };
export const PART_ITEMS = [
  ...["sculpted", "round"].map((p) => ({ id: `keyboard-profile-${p}`, kind: "Profile", name: `Keycap profile, ${p}`, tier: "rare", price: PRICE.rare, note: PROFILES[p].note, def: { ...PLAIN, profile: p } })),
  ...["deep", "quiet", "typewriter"].map((v) => ({ id: `keyboard-voice-${v}`, kind: "Voice", name: `Voice, ${v}`, tier: "rare", price: PRICE.rare, note: VOICES[v].note, def: { ...PLAIN, voice: v } })),
  ...Object.keys(LIGHTS).filter((m) => !LIGHTS[m].earned).map((m) => ({ id: `keyboard-lights-${m}`, kind: "Lights", name: `Lights, ${LIGHTS[m].name.toLowerCase()}`, tier: "rare", price: PRICE.rare, note: LIGHTS[m].note, def: { ...PLAIN, lights: { mode: m } } })),
  ...Object.keys(MATS).map((m) => ({ id: `keyboard-mat-${m}`, kind: "Desk mat", name: `Desk mat, ${MATS[m].name.toLowerCase()}`, tier: "standard", price: PRICE.standard, def: { ...PLAIN, mat: m } })),
];
export const HAND_DEPOT = Object.entries(HAND_ITEMS).map(([id, h]) => ({ id: `hands-${id}`, kind: "Hands", name: h.name, tier: h.grade, price: PRICE[h.grade], note: h.note, season: h.season, item: id }));
/* The feel of a keyboard's press (the live keyboard's motion and the
   desk's sound): each form has one by default; a partner board names its own. */
export const FEEL = { 60: "tactile", 75: "tactile", tkl: "linear", full: "linear", split: "tactile", ortho: "linear", typewriter: "clicky" };

/* Unique keyboards (release K8): a whole keyboard with something alive in it,
   400 GuerillaCoin each. The definition names the live element (`alive`);
   keyboards/alive.js draws it in the browser. */
export const UNIQUE_ITEMS = Object.entries(ALIVE).map(([a, v]) => ({ id: v.id, kind: "Keyboard", name: `Keyboard, ${v.name.toLowerCase()}`, tier: "unique", price: PRICE.unique, note: v.note, def: { form: v.form, keycaps: { colorway: v.colorway }, ...(v.material ? { case: { material: v.material } } : {}), alive: a } }));
/* Earned and never sold (release K8): each has the achievement that earns it
   (src/assets/js/engine/depot.js FEATS) and no price. Gold keycaps for
   clearing every lesson of the course, a keyboard for a hundred-day streak,
   and a lights mode for a spotless run at 80 wpm. */
export const EARNED_ITEMS = [
  { id: "keyboard-caps-gold", kind: "Keycap set", name: "Keycaps, gold", tier: "revolutionary", price: null, note: "Gold caps for the whole course.", def: { form: "60", keycaps: { colorway: "gold" } } },
  { id: "keyboard-streak-100", kind: "Keyboard", name: "Keyboard, the hundred-day board", tier: "revolutionary", price: null, note: "A split board in graphite and gold, for a hundred days in a row.", def: { form: "split", keycaps: { colorway: "gold" }, case: { material: "graphite" } } },
  { id: "keyboard-lights-afterglow", kind: "Lights", name: "Lights, afterglow", tier: "revolutionary", price: null, note: LIGHTS.afterglow.note, def: { ...PLAIN, lights: { mode: "afterglow" } } },
];
