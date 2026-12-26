/* Another person's whole body, where their picture stands
   (plans/gorilla-body.md).

   A place gives a host element beside the picture. Where the picture is a
   character's head, the host's parent is marked `data-body-alone` at once,
   so the styles keep the body's room before it is drawn and the page does
   not move when it arrives. The drawing itself waits until its place
   comes in view and loads its code only then, so it never delays a page's
   words or its first key. It is hidden from a screen reader: the name
   beside it is text.

   It reads nothing: the body is what the account service last gave with
   that person (social/worn.js, bodyBy), and a person who chose none
   stands in the plain body of their kind. A picture that is no character
   keeps its place, and no body stands. */
import { parseServedPicture } from "../og/picture.js";
import { bodyBy, wornBy, myCodename } from "./worn.js";
import { myBodyValue } from "./my-picture.js";
import { flagFor } from "./rank-tag.js";
import { flagCode, flagItemId } from "../og/flags.js";

const stood = new Map();
let seen = null, kit = null, watching = false;

/* Your own body is this browser's; another person's is what the service gave. */
const bodyOf = (handle) => (handle && handle === myCodename() ? myBodyValue() : bodyBy(handle));

/* The flag a person flies is a pole beside their round picture
   (social/person.js). With the picture put away the body carries it, as
   your own does on You: one flag, the one they fly. */
function flown(handle, worn) {
  let cc = "";
  try { cc = handle ? flagFor(handle) : ""; } catch { cc = ""; }
  return cc ? [...worn.filter((id) => !flagCode(id)), flagItemId(cc)] : worn;
}

const load = () => kit || (kit = Promise.all([import("../og/body-figure.js"), import("../og/outfit-lazy.js"), import("./my-body.js")]));

async function draw(host) {
  const what = stood.get(host);
  if (!what || !host.isConnected) { stood.delete(host); return; }
  let parts;
  try { parts = await load(); } catch { kit = null; return; }
  const [{ bodyFigureSvgWith }, { loadDepotItems, outfitSvgLoaded }, { darkNow, onMode }] = parts;
  /* A coat is a fur for a light ground and one for a dark. */
  if (!watching) { watching = true; onMode(() => { for (const h of stood.keys()) if (h.dataset.stood) draw(h); }); }
  /* What they wear and their body are read now, not when the place was made: a room names a person first without a body and then with one. */
  const worn = flown(what.handle, what.worn || wornBy(what.handle));
  try { await loadDepotItems(worn); } catch { /* the body without what it wears */ }
  if (stood.get(host) !== what) return;
  try {
    host.innerHTML = bodyFigureSvgWith(outfitSvgLoaded, { who: what.m.who, face: what.m.face, band: what.m.band, worn, body: typeof what.body === "string" ? what.body : bodyOf(what.handle), size: what.size, dark: darkNow(), turned: what.turned }).svg;
    host.dataset.stood = "1";
  } catch { host.textContent = ""; delete host.dataset.stood; }
}

/* The same for a picture already in the page: the body's place is made
   just before it, and the two share a parent that is theirs alone. */
export function bodyBeside(disc, handle, pic, opts) {
  if (!disc || !disc.parentElement) return false;
  const host = document.createElement("span");
  host.className = "person-body";
  disc.before(host);
  return standBody(host, handle, pic, opts);
}

/* Two people whole, facing each other: the first on the left, the second
   turned to face them, each in their own stance, so that nothing in the
   drawing says who did better. A person is { handle, pic, body?, worn?,
   name? }. With `names`, each has their name beneath as text, which
   settles whose is whose where no list follows. Null unless both pictures
   are characters. */
export function standPair(first, second, { size = 160, names = false } = {}) {
  const pair = document.createElement("div");
  pair.className = "duel-pair";
  if (!names) pair.setAttribute("aria-hidden", "true");
  const seat = (p, turned) => {
    const s = document.createElement("span"), h = document.createElement("span");
    s.className = "duel-pair__seat";
    h.className = "person-body";
    s.append(h);
    if (names) { const n = document.createElement("span"); n.className = "duel-pair__name"; n.textContent = String(p.name || p.handle || ""); s.append(n); }
    pair.append(s);
    return standBody(h, p.handle, p.pic, { body: p.body, worn: p.worn, size, turned });
  };
  const left = seat(first, false), right = seat(second, true);
  return left && right ? pair : null;
}

/* Stand `handle`'s body in `host`. True where a body will stand. */
export function standBody(host, handle, pic, { worn, body, size = 208, turned = false } = {}) {
  if (!host) return false;
  const p = parseServedPicture(pic), mark = !!p && p.kind === "mark";
  const row = host.parentElement;
  if (row) row.toggleAttribute("data-body-alone", mark);
  host.setAttribute("aria-hidden", "true");
  /* Turned to face left, the drawing is mirrored by the styles; a flag in it is mirrored back by the figure, so it never reads backwards. */
  host.toggleAttribute("data-turned", !!turned && mark);
  if (!mark) { stood.delete(host); if (seen) seen.unobserve(host); host.textContent = ""; delete host.dataset.stood; return false; }
  stood.set(host, { m: p, handle, worn: Array.isArray(worn) ? worn : null, body, size, turned });
  if (typeof IntersectionObserver !== "function") { draw(host); return true; }
  if (!seen) seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); draw(e.target); } }, { rootMargin: "200px" });
  /* Asked again for one already drawn (a list filled a second time): the new look is drawn in its place. */
  seen.unobserve(host);
  seen.observe(host);
  return true;
}
