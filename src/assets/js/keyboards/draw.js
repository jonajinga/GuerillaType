/* Drawing a keyboard the site sells (release 303, WQ6; plans/keyboards.md).

   A keyboard is one definition (engine/keyboard-catalog.js), and the
   approved drawing code (keyboards/art, written by scripts/keyboards-art.mjs)
   draws it in each place it shows: a card in the Supply Depot, Your cache
   and the Trading Post, the keyboard on the desk of a room, and the
   showcase on a public page. That code loads only when a page asks for a
   drawing, so no other page carries it.

   A keyboard owns its colors, which differ by mode: it is drawn for
   "light" or "dark" paper, whichever the page has now (util/theme-pair.js
   modeNow), and drawn again if the person changes the theme while it is
   on the page. It takes the layout the person types on (their layout
   preference) when the drawing has it, else QWERTY.

   A page puts a mark where a keyboard goes,

     <span class="kb-art" data-kb="<item id>" data-kb-view="card|desk|showcase|portrait"
           data-kb-width="120"></span>

   and calls fillKeyboards(root). Nothing here draws a keyboard on the
   gorilla: the body always holds the G board. */

import { KEYBOARDS } from "../engine/keyboard-catalog.js";
import { modeNow } from "../util/theme-pair.js";
import { getActive } from "../profiles.js";
import { partnerDef, partnerItem, isPartnerKeyboard } from "../engine/partner-keyboards.js";
import { wearDef } from "./parts.js";

const BY = new Map(KEYBOARDS.map((k) => [k.id, k]));
/* A keyboard made with a partner (engine/partner-keyboards.js) is known
   only once the account service has told the page of it. */
export const isKeyboardId = (id) => BY.has(id) || isPartnerKeyboard(id);
export const keyboardInfo = (id) => BY.get(id) || partnerItem(id);
/* A board's name without "Keyboard," before it: "75 percent". */
export const boardName = (it) => { const t = String((it && it.name) || "").replace(/^Keyboard,\s*/, ""); return t.charAt(0).toUpperCase() + t.slice(1); };
/* The desk of a person who has made a build and put no keyboard of the Depot
   on it (release K7): the site's own board, in ink and paper, wearing the
   build's parts. */
export const PLAIN_ID = "plain";
const PLAIN_DEF = Object.freeze({ id: PLAIN_ID, form: "60", keycaps: { colorway: null } });
const defOfId = (id) => { if (id === PLAIN_ID) return { ...PLAIN_DEF }; const k = BY.get(id); if (k) return { ...k.def, id: k.id }; const d = partnerDef(id); return d ? { ...d } : null; };
/* Asks the account service for the partner keyboards, once a page, in a
   build with accounts; resolves to how many are known, and to 0 with no
   accounts or when the service does not answer. Nothing is fetched in the
   build without accounts. */
export async function knowPartnerKeyboards() {
  if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]')) return 0;
  try { return await (await import("../net/partner-keyboards.js")).loadPartnerKeyboards(); } catch { return 0; }
}
/* A mark for a keyboard not known here (a partner's, on a page that has
   not read the list) asks once. */
async function knowPartners(ids) {
  if (ids.some((id) => !BY.has(id) && !isPartnerKeyboard(id))) await knowPartnerKeyboards();
}

/* The definition a desk draws for a keyboard: the keyboard's own, with the
   cable, wrist rest and desk mat of the person's build laid over it (release
   K5; keyboards/parts.js) and then the whole build's parts (release K7), or
   null for an id this page does not know. The room's desk draws this. */
export function deskDef(id, extras, worn) {
  const base = defOfId(id);
  if (!base) return null;
  let def = extras ? { ...base, ...Object.fromEntries(["cable", "rest", "mat"].filter((k) => extras[k]).map((k) => [k, extras[k]])) } : base;
  if (worn) def = wearDef(def, worn);
  return def;
}

let views = null, loading = null;
export const loadKeyboardArt = () => (loading ||= import("./art/views.js").then((m) => (views = m)));

/* The layout a person types on, when the drawing has it. */
export function layoutOf(profile = getActive()) {
  const id = profile && profile.settings && profile.settings.layout;
  return views && typeof id === "string" && Object.prototype.hasOwnProperty.call(views.LAYOUT_NAME, id) ? id : "qwerty";
}

/* Each clip and gradient in a drawing carries an id made for it, so the
   same keyboard drawn twice on a page never shares one. */
let copies = 0;
function unique(svg) {
  const n = ++copies;
  return svg.replace(/\bid="([^"]+)"/g, (m, id) => `id="${id}-k${n}"`)
    .replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${id}-k${n})`)
    .replace(/href="#([^"]+)"/g, (m, id) => `href="#${id}-k${n}"`);
}
/* A drawing's own width and height give way to its box, so a page sets
   the size in its stylesheet. */
const fluid = (svg) => svg.replace(/^(<svg [^>]*?) width="[^"]*" height="[^"]*"/, "$1");

/* The drawing, sync once the code is loaded (loadKeyboardArt()). `view`:
   card (the Depot's card), showcase (on its stand, under a spotlight),
   desk (markup in the room's units, for roomBody's keyboard). */
export function keyboardMarkup(id, view = "card", o = {}) {
  const def = deskDef(id, o.extras, o.worn);
  if (!def || !views) return "";
  const th = o.mode || modeNow(), layout = o.layout || layoutOf(o.profile);
  try {
    if (view === "desk") return views.desk(def, { th, roomPx: 800, layout }).svg;
    if (view === "showcase") return fluid(views.showcase(def, { th, layout }).svg);
    return fluid(views.depotCard(def, { th, layout, width: Math.max(80, Math.min(400, Number(o.width) || 300)) }));
  } catch { return ""; }
}
export async function keyboardSvg(id, view = "card", o = {}) {
  try { await loadKeyboardArt(); } catch { return ""; }
  await knowPartners([id]);
  const m = keyboardMarkup(id, view, o);
  return view === "desk" ? m : unique(m);
}
/* The desk keyboard for a room, once the code is here; "" until then, and
   `again` is called when it has loaded. */
export function deskMarkup(id, again, extras, worn) {
  if (!id || (id !== PLAIN_ID && !isKeyboardId(id))) return "";
  if (!views) { loadKeyboardArt().then(() => again && again()).catch(() => {}); return ""; }
  return keyboardMarkup(id, "desk", { extras, worn });
}

/* The portrait (release 470; plans/shop-items.md): the item alone, as a
   thing, for a card in the Shop, a row in Your items and a listing on the
   Trading Post. A part is drawn as that part; a whole keyboard, a partner's
   among them, is drawn from its definition. Its colors are its own and the
   same in both themes. The code (shop-art, written by scripts/shop-art.mjs)
   loads only when a page asks for one. */
let shop = null, shopLoading = null;
export const loadShopArt = () => (shopLoading ||= import("../shop-art/keyboards.js").then((m) => (shop = m), (e) => { shopLoading = null; throw e; }));
/* The key that wears a picture is sold wearing the reader's own
   (keyboards/face-key.js), in ink and paper, the same in both themes. */
let face = "";
const FACE_KEY = "keyboard-artisan-gorilla";
async function readyFace(ids) {
  if (!ids.includes(FACE_KEY)) return;
  try { face = await (await import("./face-key.js")).faceMark({ ink: "#111111", paper: "#FFFFFF" }); } catch { face = ""; }
}
export function portraitMarkup(id, size = 96, worn = null) {
  if (!shop) return "";
  const k = BY.get(id), def = worn ? deskDef(id, null, worn) : k ? k.def : partnerDef(id);
  if (!def) return "";
  try { return shop.svgOf(shop.keyboardPortrait({ id, group: k ? k.group : "partners", def, face: id === FACE_KEY && face ? unique(face) : "" }), Number(size) || 96, `p${++copies}-`, 'class="shop-art" aria-hidden="true" focusable="false"'); } catch { return ""; }
}
/* `worn`: a build's parts (parts.js, wornFor().values), laid over it. */
export async function portraitSvg(id, size = 96, worn = null) {
  try { await loadShopArt(); } catch { return ""; }
  await Promise.all([id === PLAIN_ID ? null : knowPartners([id]), readyFace([id])]);
  return portraitMarkup(id, size, worn);
}
/* A whole keyboard, which a sheet shows from above as it is typed on; a
   part's sheet shows the part. */
export const isBoard = (id) => { const k = BY.get(id); return k ? k.group === "boards" : isPartnerKeyboard(id); };
export const sheetPic = (id) => (isBoard(id) ? keyboardSvg(id, "card", { width: 300 }) : portraitSvg(id, 192));
/* Fill every mark under `root`. */
export async function fillKeyboards(root = document) {
  const marks = [...root.querySelectorAll("[data-kb]")];
  if (!marks.length) return;
  const isPortrait = (el) => el.dataset.kbView === "portrait";
  try { await Promise.all([marks.some(isPortrait) && loadShopArt(), marks.some((el) => !isPortrait(el)) && loadKeyboardArt()]); } catch { return; }
  await Promise.all([knowPartners(marks.map((el) => el.dataset.kb)), readyFace(marks.filter(isPortrait).map((el) => el.dataset.kb))]);
  watchMode();
  const mode = modeNow();
  for (const el of marks) {
    if (!el.isConnected) continue;
    const portrait = isPortrait(el);
    const key = `${el.dataset.kb}|${el.dataset.kbView || "card"}|${el.dataset.kbWidth || ""}|${portrait ? "" : mode}`;
    if (el.dataset.kbDone === key) continue;
    el.setAttribute("translate", "no");
    el.innerHTML = portrait ? portraitMarkup(el.dataset.kb, el.dataset.kbWidth) : unique(keyboardMarkup(el.dataset.kb, el.dataset.kbView || "card", { width: el.dataset.kbWidth, mode }));
    el.dataset.kbDone = key;
  }
}
/* A change of theme draws the keyboards on the page again. */
let watching = false;
function watchMode() {
  if (watching || typeof MutationObserver !== "function") return;
  watching = true;
  let last = modeNow();
  new MutationObserver(() => { const m = modeNow(); if (m !== last) { last = m; fillKeyboards(document); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-mode", "class", "style"] });
}
