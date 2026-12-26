/* Your picture on You (release 41b; plans/boards.md, "Accounts keep more,
   and fewer words about privacy", and the board's 41b.1).

   The You button in the computer's header ([data-you-button]), and on
   a phone the picture beside Menu that opens You's page (23 November
   2026), show your picture: the one you chose, or the default one a
   profile has until it chooses (util/default-picture.js). With None
   chosen, the first letter of your handle while you are signed in;
   otherwise the plain icon. (The phone's bar had a You tab until
   release 125, when You's links moved into the phone menu.)
   Both builds: without accounts there is no handle, so it is the picture
   or the icon.

   It never flashes or moves on load. partials/nav/you-early.njk draws
   it before the first paint from KEY_YOU_PICTURE, the drawing this file
   keeps for each stored profile (or a mark that says None was chosen),
   from its own copy of the default drawing when there is none kept yet,
   and from the session cache for the letter; this file then checks it against the profile and the session
   and draws it again only when something changed. The disc is the same
   box at every state, inside a button whose size never changes.

   It follows a change of picture (social/my-picture.js, PICTURE_EVENT),
   another profile opened, a sync that brought a new picture, and
   signing in or out (account.js sends gt:account), in this tab and,
   through the storage event, in every other.

   Ink and paper follow the viewer's theme; only the bandana keeps its
   color (the drawing names the theme's custom properties, never a
   color, so the copy kept here follows a change of theme too). The
   drawing modules are loaded only when a picture has to be drawn. */

import { getActive } from "../profiles.js";
import { KEY_YOU_PICTURE, KEY_ACTIVE, KEY_PROFILES } from "../storage.js";
import { readSessionCache } from "../util/session-cache.js";
import { defaultPicture } from "../util/default-picture.js";
import { ownWorn } from "./worn.js";

/* social/my-picture.js's PICTURE_EVENT, named here so this file, which
   runs on every page, loads no drawing until one is needed. */
const PICTURE_EVENT = "gt:picture";
const ACCOUNTS = typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');

/* The tone of a handle's letter disc: social/person.js's, and the early
   script's. */
const tone = (handle) => {
  let h = 0;
  for (const c of String(handle || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3;
};
const letterOf = (handle) => ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase();

/* The drawings kept, one for each stored profile, by the profile's id:
   { "<profile id>": { id, t, v } }, or { id: "", t: "none", v: "" } for
   a profile that chose None, so the early script draws no default for
   it. A handful at most, as a browser holds a handful of profiles. A
   browser that has stored nothing keeps nothing here either. */
const MAX_KEPT = 8;
function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_YOU_PICTURE) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}
function readCache(profile) {
  const v = profile ? readAll()[profile] : null;
  return v && typeof v === "object" && typeof v.id === "string" && typeof v.v === "string" ? v : null;
}
const NONE = { id: "", t: "none", v: "" };
const sameEntry = (a, b) => !!a && !!b && a.id === b.id && a.t === b.t && a.v === b.v;
function writeCache(profile, v) {
  if (!profile) return;
  if (v && sameEntry(readCache(profile), v)) return;
  const all = readAll();
  if (v) {
    delete all[profile];
    all[profile] = v;
    const keys = Object.keys(all);
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_KEPT))) delete all[k];
  } else {
    if (!(profile in all)) return;
    delete all[profile];
  }
  try {
    if (Object.keys(all).length) localStorage.setItem(KEY_YOU_PICTURE, JSON.stringify(all));
    else localStorage.removeItem(KEY_YOU_PICTURE);
  } catch { /* the next page draws it after the first paint, once */ }
}

/* What the button should show now. */
function wanted() {
  const p = getActive();
  const s = ACCOUNTS ? readSessionCache() : null;
  /* Stored, the browser names its open profile (profiles.js); before
     that the Default is new on every page and nothing is kept for it. */
  let isStored = false;
  try { isStored = !!JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null"); } catch { isStored = false; }
  const chosen = p && p.preferences && typeof p.preferences.picture === "string" ? p.preferences.picture : null;
  /* A page that began with nothing stored keeps the picture it began
     with until the next page (html[data-you-new], social/my-picture.js).
     What the profile, stored meanwhile, will show from then on is kept
     for that page's first paint (`next`). */
  const beganNew = document.documentElement.hasAttribute("data-you-new");
  const next = beganNew && isStored && chosen === null && p ? { profile: p.id, pic: defaultPicture(p.id) } : null;
  if (beganNew && chosen === null) isStored = false;
  const mine = chosen !== null ? chosen : p ? defaultPicture(isStored ? p.id : "") : "";
  /* The owner's account too: the picture it chose, and what it wears
     (the owner, November 29, 2026). */
  const pic = mine;
  const handle = (s && s.user && typeof s.user.handle === "string" && s.user.handle) || "";
  /* What the picture wears from the Supply Depot (social/my-outfit.js),
     which kept only items the profile holds when it was saved: bought,
     traded in or earned (release 196: a sale back takes the item off at
     once, on every device the outfit reaches). The same list every other
     place draws from (social/worn.js), which loads no catalog. A country
     flag flies in the picture here: the disc is too small for a pole of
     its own beside it. */
  const worn = ownWorn(p);
  /* The coat of the body, which the head wears (plans/gorilla-body.md). */
  return { profile: (isStored && p && p.id) || "", pic, handle, worn, next, body: (p && p.preferences && typeof p.preferences.body === "string" && p.preferences.body) || "" };
}

/* A picture id -> { t, v }: the mark as an SVG, or a background or a
   cover as the CSS that cuts it to the disc; null when it is not one
   this build can draw. */
async function draw(id, worn = [], body = "") {
  const { parseServedPicture, ownerSvg } = await import("../og/picture.js");
  const p = parseServedPicture(id);
  if (!p) return null;
  /* The beret, from a drawing kept before release 205. */
  if (p.kind === "owner") return { t: "svg", v: ownerSvg({ size: 28, idSeed: "you-", base: p.base }) };
  if (p.kind === "mark") {
    /* The one call that draws a person (og/look.js): the picture, what it
       wears, the flag, which flies in the picture here, and the coat. Only
       the worn items' drawings load (og/outfit-lazy.js), and none when
       nothing is worn. */
    const [{ drawLook }, { flagCode }] = await Promise.all([import("../og/look.js"), import("../og/flags.js")]);
    let art = () => undefined;
    if (worn.length) { const lazy = await import("../og/outfit-lazy.js"); await lazy.loadDepotItems(worn); art = (x) => lazy.depotItemArt(x) || undefined; }
    const flown = worn.find((x) => flagCode(x));
    const d = drawLook(art, { pic: id, worn, body, flag: flown ? flagCode(flown) : "" }, { size: 28, seed: "youo", flag: true });
    return d ? { t: "svg", v: d.svg } : null;
  }
  const { backgroundPictureCss } = await import("./person.js");
  const css = await backgroundPictureCss(p.id);
  return css ? { t: "css", v: css } : null;
}

/* The coat in a body's value, for the kept drawing's name only: the
   drawing itself reads it properly (og/picture.js coatIn). */
const coatKey = (body) => { const c = /^b[12]:/.test(body) ? body.split(":")[3] || "" : ""; return c && c !== "ink" ? `|c:${c}` : ""; };

let run = 0;
export async function paintYouButton() {
  const mine = ++run;
  const w = wanted();
  const root = document.documentElement;
  let drawing = null;
  if (w.pic) {
    const c = readCache(w.profile);
    const cid = `${w.worn.length ? `${w.pic}|${w.worn.join(",")}` : w.pic}${coatKey(w.body)}`;
    if (c && c.id === cid && (c.t === "svg" || c.t === "css")) drawing = c;
    else {
      try { drawing = await draw(w.pic, w.worn, w.body); } catch { drawing = null; }
      if (mine !== run) return;
      writeCache(w.profile, drawing ? { id: cid, t: drawing.t, v: drawing.v } : NONE);
    }
  } else {
    writeCache(w.profile, NONE);
  }
  const nid = w.next ? `${w.worn.length ? `${w.next.pic}|${w.worn.join(",")}` : w.next.pic}${coatKey(w.body)}` : "";
  if (w.next && (readCache(w.next.profile) || {}).id !== nid) {
    const cid = nid;
    try { const d = await draw(w.next.pic, w.worn, w.body); if (d) writeCache(w.next.profile, { id: cid, t: d.t, v: d.v }); } catch { /* the next page draws it after load, once */ }
    if (mine !== run) return;
  }
  const letter = letterOf(w.handle);
  const key = drawing ? `p:${w.worn.length ? `${w.pic}|${w.worn.join(",")}` : w.pic}${coatKey(w.body)}` : letter ? `l:${w.handle}` : "";
  /* Drawn already, by the early script or a paint before: nothing moves. */
  if ((root.getAttribute("data-you-key") || "") === key) return;
  const discs = document.querySelectorAll("[data-you-nav]");
  discs.forEach((el, i) => {
    el.removeAttribute("style");
    el.removeAttribute("data-pic");
    el.removeAttribute("data-tone");
    el.textContent = "";
    if (drawing && drawing.t === "svg") {
      el.innerHTML = drawing.v.replace(/pic-(clip|eye)-you-\d+/g, `pic-$1-you-m${i}`).replace(/youo\d+/g, `youom${i}`);
      el.setAttribute("data-pic", "mark");
    } else if (drawing) {
      el.setAttribute("style", drawing.v);
      el.setAttribute("data-pic", "bg");
    } else if (letter) {
      el.textContent = letter;
      el.setAttribute("data-tone", String(tone(w.handle)));
    }
  });
  if (key) {
    root.setAttribute("data-you", drawing ? "pic" : "letter");
    root.setAttribute("data-you-key", key);
  } else {
    root.removeAttribute("data-you");
    root.removeAttribute("data-you-key");
  }
}

let booted = false;
export function bootYouButton() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  const again = () => { paintYouButton().catch(() => {}); };
  again();
  for (const ev of [PICTURE_EVENT, "gt:outfit", "gt:body", "gt:profiles-saved", "gt:profile-added", "gt:profile-deleted", "gt:synced", "gt:account"]) window.addEventListener(ev, again);
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === KEY_PROFILES || e.key === KEY_ACTIVE || e.key === "tt:session.v1") again();
  });
}

bootYouButton();
