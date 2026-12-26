/* A Shop item's portrait (plans/shop-items.md): the item alone, as a
   thing, in its own fixed colors, the same drawing in both themes. A card
   in the Shop, a row in Your items and a listing on the Trading Post show
   it; the picture beside the shelves shows the item worn.

   The drawing code (shop-art, written by scripts/shop-art.mjs) loads only
   when a page asks for a portrait, one file for each kind. A keyboard's
   portrait is drawn by keyboards/draw.js, which knows the partners'.

   A page that builds its rows as text puts a mark where a portrait goes,

     <span data-shop-art="<item id>" data-size="96"></span>

   and calls fillPortraits(root). */

import { flagCode, flagSrc } from "../og/flags.js";

/* Which file draws an id's portrait, or "" for a kind still on its old drawing. */
/* A thing of the quarters is "q:<id>", the key its purchase is kept under; a pet ("q:animal-<id>") is a character and keeps the pets' own drawing, in the theme's ink and paper. */
const kindOf = (id) => (/^q:/.test(String(id)) ? (/^q:animal-/.test(String(id)) ? "" : "quarters") : /^(head|face|neck|back)-/.test(String(id)) ? "gear" : /^(flag|look|band|frame|color)-/.test(String(id)) ? "picture" : /^(nameplate|cursor|effect|background)-/.test(String(id)) ? "typing" : "");
const LOAD = { gear: () => import("../shop-art/gear.js"), picture: () => import("../shop-art/picture.js"), typing: () => import("../shop-art/typing.js"), quarters: () => import("../shop-art/quarters.js") };
const mods = {};
/* A file lost on the way is not kept as lost: the next portrait asks again. */
const load = (kind) => (mods[kind] ||= LOAD[kind]().catch((e) => { delete mods[kind]; throw e; }));

export const hasPortrait = (id) => !!kindOf(id);
let copies = 0;
export async function portraitSvg(id, size = 96) {
  const kind = kindOf(id);
  if (!kind) return "";
  try {
    const m = await load(kind);
    /* A country's flag is the one pole and cloth with the flag's own picture laid on it. */
    const cc = flagCode(id), art = cc ? m.countryFlag(flagSrc(cc)) : m.portrait(kind === "quarters" ? String(id).slice(2) : id);
    return art ? m.svgOf(art, Number(size) || 96, `sp${++copies}-`, 'class="shop-art" aria-hidden="true" focusable="false"') : "";
  } catch { return ""; }
}
export const portraitMark = (id, size = 96) => `<span class="shop-art-mark" data-shop-art="${String(id).replace(/[^\w:-]/g, "")}" data-size="${Number(size) || 96}"></span>`;
export async function fillPortraits(root = document) {
  for (const el of root.querySelectorAll("[data-shop-art]")) {
    if (el.dataset.shopArtDone === el.dataset.shopArt) continue;
    el.dataset.shopArtDone = el.dataset.shopArt;
    const svg = await portraitSvg(el.dataset.shopArt, el.dataset.size);
    if (el.isConnected && svg) { el.setAttribute("translate", "no"); el.innerHTML = svg; }
  }
}
