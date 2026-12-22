/* The two new slots as things to buy with GuerillaCoin (phase 6, E3),
   priced by grade (Standard 50, Rare 150, Unique 400).

   Keyboard: the full keyboards and their add-ons. The body always holds
   the G board (the owner, November 28, 2026); a keyboard shows on the
   desk, as the live keyboard's skin, in a profile showcase and slung on
   the back (art/keyboards, which adds more forms). Two keyboards were
   first sold (60 and 75 percent); everything
   else is an add-on that needs one: keycap sets, cases, artisan keys,
   blank keycaps, a tilt stand, coiled cables and wrist rests. A keyboard
   with no add-on is ink and paper, as the logo's is.

   Torso: the six garments of torso.mjs. */

import { COLORWAYS, CASES, CABLES, RESTS } from "../tokens.mjs";
import { GARMENTS } from "./torso.mjs";

export const PRICE = { standard: 50, rare: 150, unique: 400 };
const kb = (id, name, tier, cfg, kind, note = "") => ({ id: `keyboard-${id}`, slot: "keyboard", kind, name, tier, price: PRICE[tier], cfg, note });
export const KEYBOARD = [
  kb("60", "Full keyboard, 60 percent", "standard", { layout: "60" }, "Keyboard", "Every key of a 60 percent board in ink and paper, the logo's own two values."),
  kb("75", "Full keyboard, 75 percent", "rare", { layout: "75" }, "Keyboard", "Adds the function row, the arrows and the navigation column."),
  ...["olive", "navy", "retro", "white"].map((c) => kb(`caps-${c}`, `Keycaps, ${COLORWAYS[c].name.toLowerCase()}`, "standard", { colorway: c }, "Keycap set")),
  ...["bumble", "matcha", "lavender", "carbon"].map((c) => kb(`caps-${c}`, `Keycaps, ${COLORWAYS[c].name.toLowerCase()}`, "rare", { colorway: c }, "Keycap set")),
  ...["silver", "graphite", "red", "blue"].map((c) => kb(`case-${c}`, `Case, ${CASES[c].name.toLowerCase()}`, "rare", { case: c, colorway: "white" }, "Case")),
  kb("case-acrylic", "Case, clear acrylic", "rare", { case: "acrylic", colorway: "white" }, "Case"),
  kb("case-walnut", "Case, walnut with dovetails", "unique", { case: "walnut", colorway: "retro" }, "Case"),
  kb("artisan-gorilla", "Artisan key, your picture", "unique", { artisan: "gorilla", colorway: "olive" }, "Artisan key"),
  kb("artisan-banana", "Artisan key, a banana", "rare", { artisan: "banana", colorway: "olive" }, "Artisan key"),
  kb("artisan-coin", "Artisan key, a GuerillaCoin", "rare", { artisan: "coin", colorway: "navy" }, "Artisan key"),
  kb("artisan-leaf", "Artisan key, a jungle leaf", "standard", { artisan: "leaf", colorway: "matcha" }, "Artisan key"),
  kb("blank", "Blank keycaps", "standard", { legends: false, colorway: "white" }, "Legends", "No letters on the keys."),
  kb("stand", "Tilt stand", "standard", { stand: 11 }, "Stand", "Tips the board toward you: the keys' front walls taller."),
  ...Object.keys(CABLES).map((c) => kb(`cable-${c}`, `Coiled cable, ${c}`, "standard", { cable: c, colorway: "white" }, "Cable")),
  ...Object.keys(RESTS).map((r) => kb(`rest-${r}`, `Wrist rest, ${RESTS[r].name.toLowerCase()}`, "rare", { rest: r, colorway: "retro" }, "Wrist rest")),
];
/* An add-on is shown on the 60 percent board; its own config on top. */
export const configOf = (it) => ({ layout: "60", colorway: "ink", stand: 4, ...it.cfg });

export const TORSO = Object.entries(GARMENTS).map(([k, g]) => ({ id: `torso-${k}`, slot: "torso", key: k, kind: "Garment", name: g.name, tier: g.tier, price: PRICE[g.tier] }));
