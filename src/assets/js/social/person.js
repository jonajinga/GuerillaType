/* A person, as the site draws one (plans/quiet.md, P4; plans/boards.md,
   release 38).

   With a picture (A1 to A10), the disc holds it: the mark with the cut,
   face and bandana the person chose (lib/og/picture.js), or a background
   picture or a book cover, cut to a circle. Somebody else's picture
   reaches this page only while their public profile is on (A10): the
   account service sends none otherwise.

   With none, the disc holds the first letter of the handle (A7), in one
   of three tones taken from the handle, so a list of people is not a
   column of one grey; the tone is the handle's own and is the same
   wherever that person shows. A handle is generated, never typed, so its
   first letter is a letter of a word from the site's own lists.

   Ink and paper follow the viewer's theme; only the bandana keeps its
   color (CLAUDE.md; components/social.css sets --pic-ink and
   --pic-paper on the disc). */

import { parseServedPicture, ownerSvg } from "../og/picture.js";
/* The one call that draws a person (og/look.js; plans/avatar-engine.md, section 7). */
import { drawLook } from "../og/look.js";
import { patchNode, rankFor, flagFor } from "./rank-tag.js";
import { poleNode, pairSoon } from "./name-flags.js";
import { gearRoom } from "../og/gear-reach.js";
import { flagCode, flagItemId } from "../og/flags.js";
import { wornBy, bodyBy, myCodename } from "./worn.js";
import { shownPicture, PICTURE_EVENT } from "./my-picture.js";
import { myBodyValue, BODY_EVENT } from "./my-picture.js";

/* The rank's patch at the lower left (plans/guerrilla-theme.md,
   "Approvals of 22 November 2026"), over the letter or the picture,
   breaking the circle a little. A disc under 32 px hides it
   (components/social.css).

   One insignia for a person in one place (release 252; the owner,
   November 30, 2026: "We have the rank insignia shown twice in some
   places. That's duplicative."). Where the caller writes the rank's
   name with its insignia beside the picture ("Fighter
   CrimsonCypress834"), it passes { patch: false } and the patch is not
   drawn; where no rank is written, the patch is the only sign of it and
   stays. */
const patchOff = new WeakMap();
const rankOfDisc = new WeakMap();
function addPatch(el, rankNo) {
  addPole(el);
  el.querySelector(":scope > .disc__patch")?.remove();
  rankOfDisc.set(el, rankNo);
  const p = patchOff.get(el) ? null : patchNode(rankNo);
  if (!p) { delete el.dataset.rankPatch; return; }
  el.dataset.rankPatch = p.dataset.rank;
  el.append(p);
}

/* The flag on its pole at the left (release 229, moved from the right
   in release 252; social/name-flags.js poleNode), for a person who shows
   a flag. A disc under 28 px hides it, and the flag after the codename
   shows there instead (apple.css). The room it takes at the left and
   the top is given as the gear's is. */
const poleOf = new WeakMap();
function addPole(el) {
  const cc = poleOf.get(el);
  el.querySelector(":scope > .disc__pole")?.remove();
  if (!cc) { delete el.dataset.pole; return; }
  const pole = poleNode(cc, el.dataset.poleHandle || "");
  if (!pole) { delete el.dataset.pole; return; }
  el.dataset.pole = cc;
  el.append(pole);
  pairSoon();
}

/* The room a picture's gear needs (release 220; the owner, November 29,
   2026: the dog tags covered the name line under the picture). Your own
   picture may wear gear that breaks the circle, and the rank's patch
   breaks it at the lower left; the disc takes a margin on each side as
   far as they reach (lib/og/gear-reach.js, from the items' painted
   boxes), so the words beside and under it are placed clear of them.
   The room is known from what is worn before any drawing loads, so
   nothing moves when the drawings arrive. Where a link of the disc's own
   size holds it (You's head, the picture menu), the link takes the room,
   so its round focus ring stays round on the disc. */
const LARGE = 96; /* lib/og/outfit-core.js, LARGE_PX */
const PATCH_ROOM = [0, 0, 0.1, 0.08]; /* .disc__patch: left -8%, bottom -10% */
const ROOM_HOST = ".you-head__pic, .pm-card__pic";
const roomOf = new WeakMap();
const sides = ["t", "r", "b", "l"];
/* Every disc is measured before any is given its room, so a list of fifty
   costs one layout and not fifty. The observer calls once for a disc it
   starts to watch, before that disc is first painted. */
const resized = typeof ResizeObserver === "function" ? new ResizeObserver((rows) => { for (const give of rows.map((r) => measureRoom(r.target))) if (give) give(); }) : null;
const hostOf = (el) => (el.parentElement && el.parentElement.matches(ROOM_HOST) && el.parentElement.children.length === 1 ? el.parentElement : el);
/* `keep`: the disc still shows the picture its room was made for, so the
   room stays on it until the new drawing is measured, and nothing under
   it moves. */
function clearRoom(el, keep = false) {
  roomOf.delete(el);
  if (resized) resized.unobserve(el);
  if (keep) return;
  for (const n of [el, hostOf(el)]) {
    if (!n.hasAttribute("data-gear-room")) continue;
    n.removeAttribute("data-gear-room");
    for (const k of sides) n.style.removeProperty(`--room-${k}`);
  }
}
const placeRoom = (el) => { const give = measureRoom(el); if (give) give(); };
/* What the disc needs, measured now; the function it returns writes it. */
function measureRoom(el) {
  const worn = roomOf.get(el);
  if (!worn) return null;
  const box = el.getBoundingClientRect();
  if (!box.width) return null;
  /* Its width as laid out: a picture may be springing in when it is measured,
     and is drawn smaller or larger for that moment. */
  const w = el.offsetWidth || box.width, grown = box.width / w;
  /* A picture under LARGE_PX keeps its column in a list: its gear leans
     into the space around it, and only a frame takes room. */
  const large = w >= LARGE;
  const gear = gearRoom(worn, large);
  const patch = el.querySelector(":scope > .disc__patch");
  const shown = patch && getComputedStyle(patch).display !== "none";
  const room = gear.map((g, i) => Math.ceil(Math.max(g, shown ? PATCH_ROOM[i] : 0) * w));
  /* The flag's pole, measured as drawn. */
  const pole = el.querySelector(":scope > .disc__pole");
  if (pole && getComputedStyle(pole).display !== "none") {
    const r = pole.getBoundingClientRect();
    room[0] = Math.max(room[0], Math.ceil((box.top - r.top) / grown));
    room[3] = Math.max(room[3], Math.ceil((box.left - r.left) / grown) + 2);
  }
  return () => {
    const host = hostOf(el);
    if (room.every((x) => !x)) {
      for (const n of [el, host]) { n.removeAttribute("data-gear-room"); for (const k of sides) n.style.removeProperty(`--room-${k}`); }
      return;
    }
    host.setAttribute("data-gear-room", "");
    sides.forEach((k, i) => host.style.setProperty(`--room-${k}`, `${room[i]}px`));
  };
}
function giveRoom(el, worn) {
  roomOf.set(el, worn);
  if (resized) { resized.unobserve(el); resized.observe(el); } else placeRoom(el);
}

const tone = (handle) => {
  let h = 0;
  for (const c of String(handle || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3;
};

/* The CSS that draws a background picture or a cover in a disc, or ""
   when it is not one of the site's (any more). The lists are large, so
   they are read only when somebody's picture is one of them. */
export async function backgroundPictureCss(id) {
  try {
    const B = await import("../engine/backgrounds.js");
    if (B.isCoverBackground(id)) {
      const { coverFileOf } = await import("../engine/cover-backgrounds.js");
      const url = await coverFileOf(id);
      return url ? `background-image:url(${url});background-size:cover;background-position:50% 30%` : "";
    }
    const b = B.backgroundById(id);
    if (!b) return "";
    if (B.isSpaceBackground(b)) {
      const { spaceThumb } = await import("../engine/space-backgrounds.js");
      const t = spaceThumb(b);
      return t ? t.css : "";
    }
    const [x, y] = b.focus || [0.5, 0.5];
    return `background-image:url(${B.backgroundFiles(b).thumb});background-size:cover;background-position:${x * 100}% ${y * 100}%`;
  } catch {
    return "";
  }
}

/* Write a handle's letter and tone, or a picture, into a disc already in
   the page. `pic` is a picture id ("m:head:grin:teal", "bg:twilight"),
   or nothing for the letter. `rankNo`, from the account service beside
   the codename (social/rank-tag.js), adds the rank's patch. */
let stamps = 0;
/* Your own discs on this page follow your picture and what you wear: after
   a new picture, Wear, Take off, a sale, a trade or a sync, here or in
   another tab, each is drawn again once, when what it shows has changed. */
const followed = new Map();
const wornKey = (handle) => `${shownPicture()}|${wornBy(handle).join(",")}|${flagFor(handle) || ""}|${myBodyValue()}`;
let watching = false;
function follow(el, handle, pic, rankNo, opts) {
  if (!handle || String(handle) !== myCodename()) { followed.delete(el); return; }
  followed.set(el, { handle, pic, rankNo, opts, key: wornKey(handle) });
  if (watching || typeof window === "undefined") return;
  watching = true;
  let due = 0;
  const again = () => {
    due = 0;
    for (const [d, f] of [...followed]) {
      if (!d.isConnected) { followed.delete(d); continue; }
      if (wornKey(f.handle) !== f.key) fillDisc(d, f.handle, f.pic, f.rankNo, undefined, f.opts);
    }
  };
  for (const ev of [PICTURE_EVENT, "gt:outfit", BODY_EVENT, "gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, () => { due ||= setTimeout(again, 60); });
}
/* `worn`: what the picture wears. Left out, it is what the person of this
   codename wears (social/worn.js): your own from this browser, anybody
   else's as the account service sent it. Your own picture is this
   browser's too, whatever an answer says of it: the service may not have
   it yet, or keeps it from others, and you see the one the header shows.
   A page passes a list only for
   your own picture where it may show with no codename (signed out).
   Drawn over the mark's head by lib/og/outfit.js, loaded only when
   something is worn, whole at every size. */
export function fillDisc(el, handle, pic, rankNo, worn, { patch = true, hold = false, proven = false } = {}) {
  if (!el) return;
  /* Your own head wears your body's coat (plans/gorilla-body.md). A caller
     that passes what is worn draws your own picture. */
  const own = worn !== undefined || (!!handle && String(handle) === myCodename());
  if (worn === undefined) { worn = wornBy(handle); if (handle && String(handle) === myCodename()) pic = shownPicture(); follow(el, handle, pic, rankNo, { patch, hold, proven }); } else followed.delete(el);
  rankNo = rankFor(handle, rankNo, { proven });
  if (patch) patchOff.delete(el); else patchOff.set(el, true);
  const stamp = String(++stamps);
  el.dataset.picStamp = stamp;
  let cc = "";
  try { cc = handle ? flagFor(handle) : ""; } catch { cc = ""; }
  /* The flag a person wears is the pole beside the picture (the owner,
     December 7, 2026: it must not be drawn again, on a second pole,
     inside the dressed picture). Where a pole is drawn, the flag leaves
     the gear: no drawing of it, no room kept for it. Where none is (the
     Depot's and Quarters' previews), the flag stays in the gear. */
  if (cc && Array.isArray(worn)) worn = worn.filter((id) => !flagCode(id));
  /* A disc too small for a pole beside it (apple.css hides it) flies the
     flag in the picture, so a person's flag shows at every size. */
  if (cc && el.matches(".disc--small, .tt-pace-caret__who")) worn = [...(Array.isArray(worn) ? worn : []), flagItemId(cc)];
  /* What this disc will show, written on it once drawn (data-held). With
     `hold` (You's head, release 388), a disc that already shows this very
     picture, as You's head kept it for the first paint
     (partials/you/header.njk), keeps showing it while it is drawn again,
     so it never passes through the letter or the undressed mark. */
  const heldKey = [String(pic || ""), Array.isArray(worn) ? worn.join(",") : "", cc, own ? myBodyValue() : ""].join("|");
  const held = hold && el.dataset.held === heldKey && el.childElementCount > 0;
  /* Kept while the held drawing shows, so a second paint before the new
     one is ready holds it too. */
  if (!held) delete el.dataset.held;
  clearRoom(el, held);
  if (!held) {
    el.removeAttribute("style");
    delete el.dataset.pic;
    el.textContent = ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase();
  }
  if (cc) { poleOf.set(el, cc); el.dataset.poleHandle = String(handle); } else { poleOf.delete(el); delete el.dataset.poleHandle; }
  el.dataset.tone = String(tone(handle));
  delete el.dataset.rankPatch;
  /* An id the account service sent, or one already checked by
     parsePicture. The service sent the owner's beret ("owner") until
     release 205 and sends it no more (workers/api/src/social/
     owner-picture.ts); it is still read, so an answer cached before
     then draws. No link or profile can carry it: parsePicture refuses it. */
  if (cc) giveRoom(el, []);
  const p = parseServedPicture(pic);
  if (!p) {
    if (held) { delete el.dataset.held; el.removeAttribute("style"); delete el.dataset.pic; el.textContent = ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase(); }
    addPatch(el, rankNo);
    return;
  }
  if (p.kind === "owner") {
    el.dataset.pic = "mark";
    el.innerHTML = ownerSvg({ size: 64, base: p.base });
    addPatch(el, rankNo);
    el.dataset.held = heldKey;
    return;
  }
  if (p.kind === "mark") {
    /* The look: the picture, what it wears, the flag where it flies in the
       picture, and the body, whose coat the head takes. One call draws it,
       plain and dressed (og/look.js). */
    const flown = Array.isArray(worn) ? worn.find((id) => flagCode(id)) : "";
    const look = { pic: String(pic), worn: Array.isArray(worn) ? worn : [], body: own ? myBodyValue() : bodyBy(handle), flag: flown ? flagCode(flown) : "" };
    const plain = () => { el.dataset.pic = "mark"; el.innerHTML = (drawLook(() => undefined, { pic: look.pic, body: look.body }, { size: 64, seed: "p" }) || { svg: "" }).svg; addPatch(el, rankNo); };
    const dressed = Array.isArray(worn) && worn.length && p.cut !== "whole";
    /* Held: the kept drawing stays until dress() has the new one. */
    if (held && dressed) addPatch(el, rankNo);
    else plain();
    if (dressed) { giveRoom(el, worn); dress(el, look, worn, stamp, rankNo, heldKey, plain); }
    else el.dataset.held = heldKey;
    return;
  }
  addPatch(el, rankNo);
  backgroundPictureCss(p.id).then((css) => {
    /* A newer fill since this one began wins; an unknown picture keeps
       the letter. */
    if (el.dataset.picStamp !== stamp) return;
    if (!css) {
      if (held) { delete el.dataset.held; el.removeAttribute("style"); delete el.dataset.pic; el.textContent = ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase(); addPatch(el, rankNo); }
      return;
    }
    el.textContent = "";
    el.dataset.pic = "bg";
    el.setAttribute("style", css);
    addPatch(el, rankNo);
    el.dataset.held = heldKey;
  });
}

/* Dressing a disc waits its turn: those waiting are measured together,
   then drawn a few at a time, so a long list never holds the page. */
const SLICE = 4;
const waiting = [];
let turning = false;
function turn() {
  const now = waiting.splice(0, SLICE);
  const widths = now.map(({ el }) => Math.round(el.getBoundingClientRect().width) || 64);
  now.forEach(({ go }, i) => go(widths[i]));
  /* Then the room each needs, measured together too, before the next few. */
  Promise.resolve().then(() => { for (const give of now.map(({ el }) => measureRoom(el))) if (give) give(); });
  if (waiting.length) setTimeout(turn, 0); else turning = false;
}
const myTurn = (el) => new Promise((go) => {
  waiting.push({ el, go });
  if (!turning) { turning = true; setTimeout(turn, 0); }
});

async function dress(el, look, worn, stamp, rankNo, heldKey, plain) {
  try {
    /* Only the worn items' drawings load (lib/og/outfit-lazy.js). */
    const { loadDepotItems, depotItemArt } = await import("../og/outfit-lazy.js");
    /* A newer fill may begin while this one waits: the older drawing must
       not take its place. */
    await loadDepotItems(worn);
    if (el.dataset.picStamp !== stamp) return;
    const px = await myTurn(el);
    if (el.dataset.picStamp !== stamp) return;
    const svg = (drawLook((id) => depotItemArt(id) || undefined, look, { size: px, seed: "d", flag: true }) || { svg: "" }).svg;
    if (!/data-outfit/.test(svg)) { if (el.dataset.pic !== "mark") { delete el.dataset.held; plain(); } return; }
    el.innerHTML = svg;
    el.dataset.pic = "outfit";
    addPatch(el, rankNo);
    el.dataset.held = heldKey;
  } catch {
    /* the plain picture stays, or takes the kept one's place */
    if (el.dataset.picStamp === stamp && el.dataset.pic !== "mark") { delete el.dataset.held; plain(); }
  }
}

/* Draw or take away the patch on a disc already filled, as the words
   beside it come and go (You's head, when a nameplate hides the
   codename's line). */
export function setDiscPatch(el, on) {
  if (!el || !rankOfDisc.has(el) || !patchOff.get(el) === !!on) return;
  if (on) patchOff.delete(el); else patchOff.set(el, true);
  addPatch(el, rankOfDisc.get(el));
  placeRoom(el);
}

/* A new disc. It says nothing to a screen reader: the handle beside it
   does. `patch: false` where the caller writes the rank beside it. */
export function discNode(handle, extra = "", pic, rankNo, { patch = true, proven = false } = {}) {
  const s = document.createElement("span");
  s.className = "disc" + (extra ? " " + extra : "");
  s.setAttribute("aria-hidden", "true");
  fillDisc(s, handle, pic, rankNo, undefined, { patch, proven });
  return s;
}
