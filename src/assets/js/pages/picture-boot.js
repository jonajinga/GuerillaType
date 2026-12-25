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

   The parts are tabs (release 259, the quiet pass, step 6): Character
   (with its Cut), Face, Bandana and More, one shown at a time. The page's
   own script (src/you-picture.njk) opens the tab a #anchor names, or the
   one this device last chose, before the first paint; here the tabs
   answer a press, the arrow keys, Home and End, and a hash changed
   later. The tab chosen is kept on this device (TAB_KEY), never synced.

   One level down, the sheet offers every background picture and book
   cover, drawn by the same picker as Settings' (background-picker.js);
   choosing one makes it your picture, and None there, or No picture
   here, goes back to the letter disc (A7). */

import { parsePicture, pictureId, markSvg, DEFAULT_MARK } from "../og/picture.js";
import { fillDisc } from "../social/person.js";
import { myPicture, setMyPicture, onMyPicture } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";
import { wireOpens } from "../util/opens.js";
import { myWorn, OUTFIT_EVENT } from "../social/my-outfit.js";
/* The whole body (plans/gorilla-body.md): a build chosen for your own character. */
import { bodyFigureSvgWith } from "../og/body-figure.js";
import { bodyId } from "../og/body-record.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { myBody, setMyBody, BODY_EVENT } from "../social/my-body.js";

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

const cutSet = document.querySelector("[data-picture-cuts]");
let lastTiles = "";

/* The whole body beside the picture, in what the picture wears, and each
   build on the character chosen. What is worn loads first; a piece that
   will not load is left off. With no mark for a picture there is no body
   to show, and the builds stand on the gorilla. */
const bodyEl = document.querySelector("[data-picture-body]");
let bodyTurn = 0, lastBuilds = "";
async function paintBody(id) {
  const p = parts(id), mine = myBody(), turn = ++bodyTurn, { who, face, band } = p || DEFAULT_MARK;
  for (const r of radios("build")) r.checked = r.value === mine.build;
  const key = `${who}:${face}:${band}:${bodyId({ ...mine, build: "oak" })}`;
  const draw = (build, px) => bodyFigureSvgWith(outfitSvgLoaded, { who, face, band, worn: [], body: { ...mine, build }, size: px });
  if (key !== lastBuilds) {
    lastBuilds = key;
    /* The six at one scale, feet on one line: each as tall as its own box says, against the tallest. */
    const tiles = [...document.querySelectorAll(".picture-build__pic[data-build]")], made = tiles.map((t) => { try { return draw(t.dataset.build, 100); } catch { return null; } }), most = Math.max(1, ...made.map((m) => (m ? m.box[3] : 0)));
    tiles.forEach((tile, i) => { const m = made[i]; if (!m) { tile.textContent = ""; return; } tile.innerHTML = m.svg.replace(/ width="\d+" height="\d+"/, ` style="height:${((100 * m.box[3]) / most).toFixed(1)}%"`); });
  }
  const nowPic = document.querySelector("[data-build-now]"), nowName = document.querySelector("[data-build-name]"), large = document.querySelector("[data-build-large]");
  try { if (nowPic) nowPic.innerHTML = draw(mine.build, 40).svg; if (large) large.innerHTML = draw(mine.build, 360).svg; } catch { /* the name alone */ }
  const chosen = radios("build").find((r) => r.checked), label = chosen && chosen.closest("label").querySelector(".picture-build__name");
  if (nowName && label) nowName.textContent = label.textContent;
  if (!bodyEl) return;
  /* With no mark for a picture, the plain character stands there, wearing nothing. */
  const worn = p ? myWorn() : [];
  try { await loadDepotItems(worn); } catch { /* the body without what it wears */ }
  if (turn !== bodyTurn) return;
  try { bodyEl.innerHTML = bodyFigureSvgWith(outfitSvgLoaded, { who, face, band, worn, body: mine, size: 176 }).svg; } catch { bodyEl.textContent = ""; }
}
function paint(id) {
  /* The owner's account too: the same picture as anyone's (the owner,
     November 29, 2026). */
  fillDisc(preview, handle(), id, 0, myWorn());
  paintBody(id);
  pictureName(id).then((n) => { if (myPicture() === id) nameEl.textContent = id ? n : "None"; });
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
for (const r of radios("build")) r.addEventListener("change", () => { if (r.checked) setMyBody({ build: r.value }); });
window.addEventListener(BODY_EVENT, () => paintBody(myPicture()));
noneBtn.addEventListener("click", () => {
  setMyPicture("");
  /* The button goes; the focus goes to the preview's name. */
  nameEl.setAttribute("tabindex", "-1");
  nameEl.focus();
});

onMyPicture(paint);
window.addEventListener("gt:account", () => paint(myPicture()));
window.addEventListener(OUTFIT_EVENT, () => paint(myPicture()));

/* ---- the tabs (release 259) ---- */
const TAB_KEY = "tt:picture-tab";
const tabs = [...document.querySelectorAll("[data-picture-tab]")];
function showTab(tab, keep) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on ? "true" : "false");
    t.tabIndex = on ? 0 : -1;
    const panel = $(t.getAttribute("aria-controls"));
    if (panel) panel.hidden = !on;
  }
  if (keep) { try { localStorage.setItem(TAB_KEY, tab.dataset.pictureTab); } catch { /* storage off: the tab is still shown */ } }
}
/* A part's #anchor: the tab's own name or one it answers to (data-also),
   so /you/picture/#face and #cut both open a tab. */
function tabForHash() {
  const h = decodeURIComponent((location.hash || "").slice(1)).toLowerCase();
  if (!h) return null;
  return tabs.find((t) => t.dataset.pictureTab === h || (t.dataset.also || "").split(" ").includes(h)) || null;
}
for (const t of tabs) {
  t.addEventListener("click", () => showTab(t, true));
  t.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(t);
    let next = null;
    if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
    else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === "Home") next = tabs[0];
    else if (e.key === "End") next = tabs[tabs.length - 1];
    if (!next) return;
    e.preventDefault();
    showTab(next, true);
    next.focus();
  });
}
window.addEventListener("hashchange", () => { const t = tabForHash(); if (t) showTab(t, false); });
/* The panels follow the tab chosen before the first paint (the page's
   own script), should that script not have reached them. */
{ const t = tabForHash() || tabs.find((x) => x.getAttribute("aria-selected") === "true"); if (t) showTab(t, false); }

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

