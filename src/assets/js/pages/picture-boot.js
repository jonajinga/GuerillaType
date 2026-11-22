/* The picture page, /you/picture/ (release 38, plans/boards.md, A6).

   Cut, Face and Bandana are radio buttons drawn at build time
   (src/you-picture.njk, from lib/og/picture.js). Each change is saved at
   once (social/my-picture.js): there is nothing to save. With no picture
   yet, the first choice makes one from the mark's own for the rest.
   The faces are redrawn in the chosen bandana, so each tile shows the
   picture it would make.

   One level down, the sheet offers every background picture and book
   cover, drawn by the same picker as Settings' (background-picker.js);
   choosing one makes it your picture, and None there, or No picture
   here, goes back to the letter disc (A7). */

import { parsePicture, pictureId, markSvg, DEFAULT_MARK } from "../og/picture.js";
import { fillDisc } from "../social/person.js";
import { myPicture, setMyPicture, onMyPicture, isOwnerSession } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";
import { wireOpens } from "../util/opens.js";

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

/* The owner's account (22 November 2026): the beret is its picture, and
   nobody else's, so the page shows it with one line in place of the
   choices, which would change nothing anyone sees. */
const alone = $("picture-alone");
const choices = [...document.querySelectorAll("[data-picture-choices]")];
function paintOwner() {
  const owner = isOwnerSession();
  if (alone) alone.hidden = !owner;
  for (const c of choices) c.hidden = owner;
  if (!owner) return false;
  fillDisc(preview, handle(), "owner");
  pictureName("owner").then((n) => { if (isOwnerSession()) nameEl.textContent = n; });
  return true;
}

let lastBand = null;
function paint(id) {
  if (paintOwner()) return;
  fillDisc(preview, handle(), id);
  pictureName(id).then((n) => { if (myPicture() === id) nameEl.textContent = id ? n : "None"; });
  noneBtn.hidden = !id;
  const p = parts(id);
  for (const k of ["cut", "face", "band"]) for (const r of radios(k)) r.checked = !!p && r.value === p[k];
  /* The faces, in the bandana they would wear. */
  const band = p ? p.band : DEFAULT_MARK.band;
  if (band !== lastBand) {
    lastBand = band;
    for (const tile of document.querySelectorAll(".picture-tile__pic[data-face]")) {
      tile.innerHTML = markSvg({ cut: "head", face: tile.dataset.face, band, size: 56 });
    }
  }
}

function choose(part, value) {
  const now = parts(myPicture()) || { kind: "mark", ...DEFAULT_MARK };
  const id = pictureId({ ...now, kind: "mark", [part]: value });
  if (id) setMyPicture(id);
}

for (const k of ["cut", "face", "band"]) {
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

