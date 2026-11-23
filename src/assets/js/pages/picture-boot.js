/* The picture page, /you/picture/ (release 38, plans/boards.md, A6).

   Character, Cut, Face and Bandana are radio buttons drawn at build time
   (src/you-picture.njk, from lib/og/picture.js). Each change is saved at
   once (social/my-picture.js): there is nothing to save. A profile that
   never chose shows its default picture here, chosen (23 November 2026,
   util/default-picture.js), and the first choice changes one part of
   it. With None chosen, the first choice makes one from the mark's own
   for the rest.
   The characters are redrawn with the chosen face and bandana, and the
   faces on the chosen character in the chosen bandana, so each tile
   shows the picture it would make. Only the gorilla has the whole mark:
   another character is the head, and the cut is hidden for it.

   One level down, the sheet offers every background picture and book
   cover, drawn by the same picker as Settings' (background-picker.js);
   choosing one makes it your picture, and None there, or No picture
   here, goes back to the letter disc (A7). */

import { parsePicture, pictureId, markSvg, DEFAULT_MARK, ownerPictureId } from "../og/picture.js";
import { fillDisc } from "../social/person.js";
import { myPicture, setMyPicture, onMyPicture, isOwnerSession } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";
import { wireOpens } from "../util/opens.js";
import { myWorn, OUTFIT_EVENT } from "../social/my-outfit.js";

wireOpens();

const $ = (id) => document.getElementById(id);
const preview = document.querySelector("[data-picture-preview]");
const nameEl = $("picture-name");
const noneBtn = $("picture-none");
const radios = (name) => [...document.querySelectorAll(`input[name="picture-${name}"]`)];

const handle = () => { const s = readSession(); return (s && s.user && s.user.handle) || ""; };

/* The mark's parts as they stand: the saved picture's, or the defaults. */
function parts(id) {
  const p = parsePicture(id);
  return p && p.kind === "mark" ? p : null;
}

/* The owner's account: the beret is its hat, and nobody else's (22
   November 2026). It sits on the head the owner chooses here, as anyone
   chooses a picture (the owner, 23 November 2026: "I'd still like to be
   able to customize my picture so maybe just make the hat mine"); one
   line under the picture says so. */
const alone = $("picture-alone");
function paintOwner(id) {
  const owner = isOwnerSession();
  if (alone) alone.hidden = !owner;
  if (!owner) return false;
  const shown = ownerPictureId(id);
  fillDisc(preview, handle(), shown);
  pictureName(shown).then((n) => { if (isOwnerSession() && myPicture() === id) nameEl.textContent = n; });
  return true;
}

const cutSet = document.querySelector("[data-picture-cuts]");
let lastTiles = "";
function paint(id) {
  if (!paintOwner(id)) {
    fillDisc(preview, handle(), id, 0, myWorn());
    pictureName(id).then((n) => { if (myPicture() === id) nameEl.textContent = id ? n : "None"; });
  }
  noneBtn.hidden = !id;
  const p = parts(id);
  for (const k of ["who", "cut", "face", "band"]) for (const r of radios(k)) r.checked = !!p && r.value === p[k];
  const { who, face, band } = p || DEFAULT_MARK;
  if (cutSet) cutSet.hidden = who !== "gorilla";
  /* The characters with the face and bandana they would wear, and the
     faces on the character, in its bandana. */
  const key = `${who}:${face}:${band}`;
  if (key !== lastTiles) {
    lastTiles = key;
    for (const tile of document.querySelectorAll(".picture-tile__pic[data-who]")) {
      tile.innerHTML = markSvg({ who: tile.dataset.who, cut: "head", face, band, size: 56 });
    }
    for (const tile of document.querySelectorAll(".picture-tile__pic[data-face]")) {
      tile.innerHTML = markSvg({ who, cut: "head", face: tile.dataset.face, band, size: 56 });
    }
  }
}

function choose(part, value) {
  const now = parts(myPicture()) || { kind: "mark", ...DEFAULT_MARK };
  const next = { ...now, kind: "mark", [part]: value };
  /* Another character is always the head. */
  if (next.who !== "gorilla") next.cut = "head";
  const id = pictureId(next);
  if (id) setMyPicture(id);
}

for (const k of ["who", "cut", "face", "band"]) {
  for (const r of radios(k)) r.addEventListener("change", () => { if (r.checked) choose(k, r.value); });
}
noneBtn.addEventListener("click", () => {
  setMyPicture("");
  /* The button goes; the focus goes to the preview's name. */
  nameEl.setAttribute("tabindex", "-1");
  nameEl.focus();
});

onMyPicture(paint);
window.addEventListener("gt:account", () => paint(myPicture()));
window.addEventListener(OUTFIT_EVENT, () => paint(myPicture()));

/* ---- the sheet: a background picture or a book cover ---- */
const sheet = $("picture-sheet");
let mounted = false;
sheet.addEventListener("toggle", () => { if (sheet.open && !mounted) mountGrid(); });
/* Older browsers fire no toggle on a dialog: the opener covers them. */
$("picture-other").addEventListener("click", () => { if (!mounted) setTimeout(mountGrid, 0); });

async function mountGrid() {
  if (mounted) return;
  mounted = true;
  const P = await import("../background-picker.js");
  const root = $("picture-grid");
  const scroll = $("picture-grid-scroll");
  const select = $("picture-bg");
  P.renderBackgroundGrid(scroll, { idPrefix: "picture" });
  for (const card of scroll.querySelectorAll(".bg-card[data-background-id]")) {
    const id = card.dataset.backgroundId;
    if (!id) continue;
    const o = document.createElement("option");
    o.value = id;
    select.append(o);
  }
  const cur = parsePicture(myPicture());
  if (cur && cur.kind === "bg") { P.ensureBackgroundOption(select, cur.id); select.value = cur.id; }
  const picker = P.mountBackgroundPicker(root, {
    select,
    onChoose: (id) => {
      setMyPicture(id ? pictureId({ kind: "bg", id }) : "");
      sheet.close();
    },
  });
  try {
    const { loadCoverChoices } = await import("../engine/cover-backgrounds.js");
    const data = await loadCoverChoices();
    P.renderCoverGroups(scroll, data, { idPrefix: "picture", select });
    if (cur && cur.kind === "bg") select.value = cur.id;
    if (picker && picker.rescan) picker.rescan();
  } catch { /* the museum's pictures and Space are still there */ }
}

