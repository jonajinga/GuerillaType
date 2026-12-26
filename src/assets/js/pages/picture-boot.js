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
import { myCoat, myBodyValue } from "../social/my-picture.js";
import { coatSvg } from "../og/picture.js";
import { fillDisc } from "../social/person.js";
import { myPicture, setMyPicture, onMyPicture } from "../social/my-picture.js";
import { pictureName } from "../social/picture-names.js";
/* Who is signed in, without loading an account module (check-account-card). */
import { readSessionCache as readSession } from "../util/session-cache.js";
import { wireOpens } from "../util/opens.js";
import { htmlEscape } from "../util/dom.js";
import { myWorn, myWornLook, myDyes, setDye, OUTFIT_EVENT } from "../social/my-outfit.js";
import { DYES, TAKES, CLOTH_OWN } from "../og/dye.js";
import { COLOR_RULES, judgeColor } from "../og/palette.js";
import { ownedIds, itemById } from "../engine/depot.js";
import { getActive } from "../profiles.js";
/* The whole body (plans/gorilla-body.md): a build chosen for your own character. */
import { bodyFigureSvgWith } from "../og/body-figure.js";
import { bodyId, ownFor, OWN } from "../og/body-record.js";
import { KINDS, COATS } from "../og/body.js";
import { loadDepotItems, outfitSvgLoaded, depotItemArt } from "../og/outfit-lazy.js";
/* The one call that draws a person, for the file (og/look.js). */
import { drawLook } from "../og/look.js";
import { myBody, setMyBody, BODY_EVENT, darkNow, onMode } from "../social/my-body.js";
import { pageProfile, speaks } from "../social/speaks.js";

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
const buildSheet = document.getElementById("build-sheet");
/* Each control of the body shows what the body has. An orangutan keeps
   its own hair: it has the hair's length to choose and no coat. */
function showBody(mine, who) {
  const own = ownFor(who), set = (name, v) => { for (const r of document.querySelectorAll(`input[name="${name}"]`)) r.checked = r.value === v; };
  set("picture-build", mine.build); set("body-coat", mine.coat); set("body-second", mine.second); set("body-stance", mine.stance); set("body-hair", mine.hair);
  set("body-saddle", OWN.saddle.includes(mine.own) ? mine.own : ""); set("body-length", mine.own === "short" || mine.own === "longest" ? mine.own : "");
  for (const r of document.querySelectorAll("[data-body-shape]")) r.value = String(Math.round((mine.shape[r.dataset.bodyShape] || 0) * 10));
  const hide = (sel, off) => { const el = document.querySelector(sel); if (el) el.hidden = off; };
  hide('[data-body-own="saddle"]', own !== OWN.saddle); hide('[data-body-own="hair"]', own !== OWN.hair);
  hide("[data-body-hair]", own === OWN.hair); hide("[data-body-coats]", !!(KINDS[who] || {}).fur);
  if (buildSheet) buildSheet.dataset.mode = darkNow() ? "dark" : "light";
}
/* `draft` is a body not yet saved: a slider being moved draws it. */
async function paintBody(id, draft) {
  const p = parts(id), mine = draft || myBody(), turn = ++bodyTurn, { who, face, band } = p || DEFAULT_MARK, dark = darkNow();
  if (!draft) showBody(mine, who);
  const key = `${who}:${face}:${band}:${dark}:${bodyId({ ...mine, build: "oak" })}`;
  const draw = (build, px, worn = []) => bodyFigureSvgWith(outfitSvgLoaded, { who, face, band, worn, body: { ...mine, build }, size: px, dark });
  const nowPic = document.querySelector("[data-build-now]"), nowName = document.querySelector("[data-build-name]"), large = document.querySelector("[data-build-large]");
  try { if (large) large.innerHTML = draw(mine.build, 360).svg; if (nowPic && !draft) nowPic.innerHTML = draw(mine.build, 40).svg; } catch { /* the name alone */ }
  /* The six at one scale, feet on one line: each as tall as its own box says, against the tallest. */
  const tiles = () => {
    if (key === lastBuilds) return; lastBuilds = key;
    const all = [...document.querySelectorAll(".picture-build__pic[data-build]")], made = all.map((t) => { try { return draw(t.dataset.build, 100); } catch { return null; } }), most = Math.max(1, ...made.map((m) => (m ? m.box[3] : 0)));
    all.forEach((tile, i) => { const m = made[i]; if (!m) { tile.textContent = ""; return; } tile.innerHTML = m.svg.replace(/ width="\d+" height="\d+"/, ` style="height:${((100 * m.box[3]) / most).toFixed(1)}%"`); });
  };
  if (!draft) tiles();
  const chosen = radios("build").find((r) => r.checked), label = chosen && chosen.closest("label").querySelector(".picture-build__name");
  if (nowName && label) nowName.textContent = label.textContent;
  if (!bodyEl) return;
  /* With no mark for a picture, the plain character stands there, wearing nothing. */
  /* What is worn with its colors (og/dye.js), so that the body and the round picture agree (the body's session agreed to this line, December 26, 2026). */
  const worn = p ? myWornLook() : [];
  try { await loadDepotItems(worn); } catch { /* the body without what it wears */ }
  if (turn !== bodyTurn) return;
  try { bodyEl.innerHTML = draw(mine.build, 176, worn).svg; } catch { bodyEl.textContent = ""; }
}
function paint(id) {
  /* The owner's account too: the same picture as anyone's (the owner,
     November 29, 2026). */
  fillDisc(preview, handle(), id, 0, myWornLook());
  paintBody(id);
  pictureName(id).then((n) => { if (myPicture() === id) nameEl.textContent = id ? n : "None"; });
  noneBtn.hidden = !id;
  showFileRows();
  const p = parts(id);
  for (const k of ["who", "cut", "face", "band"]) for (const r of radios(k)) r.checked = !!p && r.value === p[k];
  const { who, face, band } = p || DEFAULT_MARK;
  if (cutSet) cutSet.hidden = who !== "gorilla";
  /* The characters with the face and bandana they would wear, and the
     faces on the character, in its bandana. */
  const key = `${who}:${face}:${band}:${myBody().coat}`;
  if (key !== lastTiles) {
    lastTiles = key;
    for (const tile of document.querySelectorAll(".picture-tile__pic[data-who]")) {
      tile.innerHTML = coatSvg(markSvg({ who: tile.dataset.who, cut: "head", face, band, size: 56 }), myCoat(tile.dataset.who));
    }
    for (const tile of document.querySelectorAll(".picture-tile__pic[data-face]")) {
      tile.innerHTML = coatSvg(markSvg({ who, cut: "head", face: tile.dataset.face, band, size: 56 }), myCoat(who));
    }
  }
  /* Last, so that a color held on the bandana stands in place of the free eight just marked. */
  paintDyes(id);
}

function choose(part, value) {
  /* One of the picture's own bandanas chosen: a color held leaves the bandana first, so the one chosen shows. */
  if (part === "band" && myDyes().band) setDye("band", "");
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
/* The round picture and the tiles wear the coat too, so the whole page is drawn again. */
window.addEventListener(BODY_EVENT, () => paint(myPicture()));
/* The rest of the body (release 2 of plans/gorilla-body.md): each choice
   is saved as it is made. A slider draws as it moves and saves when let go. */
for (const [name, part] of [["body-coat", "coat"], ["body-second", "second"], ["body-stance", "stance"], ["body-hair", "hair"], ["body-saddle", "own"], ["body-length", "own"]]) {
  for (const r of document.querySelectorAll(`input[name="${name}"]`)) r.addEventListener("change", () => { if (r.checked) setMyBody({ [part]: r.value }); });
}
{ const shapeNow = () => { const sh = {}; for (const r of document.querySelectorAll("[data-body-shape]")) sh[r.dataset.bodyShape] = Number(r.value) / 10; return sh; };
  for (const r of document.querySelectorAll("[data-body-shape]")) {
    r.addEventListener("input", () => paintBody(myPicture(), { ...myBody(), shape: shapeNow() }));
    r.addEventListener("change", () => { if (!setMyBody({ shape: shapeNow() })) paintBody(myPicture()); });
  } }
onMode(() => paintBody(myPicture()));
/* The sheet's own tabs, as the page's are wired below. */
{ const bt = [...document.querySelectorAll("[data-build-tab]")], show = (tab) => { for (const t of bt) { const on = t === tab; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; const panel = $(t.getAttribute("aria-controls")); if (panel) panel.hidden = !on; } };
  for (const t of bt) {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => { const i = bt.indexOf(t), next = e.key === "ArrowRight" ? bt[(i + 1) % bt.length] : e.key === "ArrowLeft" ? bt[(i - 1 + bt.length) % bt.length] : e.key === "Home" ? bt[0] : e.key === "End" ? bt[bt.length - 1] : null; if (!next) return; e.preventDefault(); show(next); next.focus(); });
  } }
/* Surprise me (plans/avatar-engine.md, section 3; December 25, 2026): a
   fresh picture at one press. Another character, another face, and
   another bandana than the ones in the picture now, from the choices on
   this page, so every press shows somebody new. It is saved as any
   choice is. The body is left as the person made it. */
const surprise = $("picture-surprise");
if (surprise) {
  const other = (name, not) => { const all = radios(name).filter((r) => !r.disabled && !r.closest("label[hidden], li[hidden]")).map((r) => r.value), pool = all.filter((v) => v !== not); return (pool.length ? pool : all)[Math.floor(Math.random() * (pool.length || all.length))]; };
  /* The way back: the pictures since the first shuffle, the newest last,
     ten at most. Each is the picture and the color held on the bandana, if
     one was on, since a shuffle shows its own bandana. A picture chosen by
     hand after a shuffle is kept the same way, so Undo never loses it. */
  const undo = $("picture-undo"), trail = [];
  let began = false, going = false, last = { id: myPicture(), band: myDyes().band };
  const showUndo = () => { if (undo) undo.hidden = !trail.length; };
  onMyPicture((id) => {
    /* While a shuffle or a step back is at work, what stood before is left as it was noted. */
    if (going) return;
    const now = { id, band: myDyes().band };
    if (began && now.id !== last.id) { trail.push(last); if (trail.length > 10) trail.shift(); showUndo(); }
    last = now;
  });
  if (undo) undo.addEventListener("click", () => {
    const back = trail.pop();
    if (!back) return;
    going = true;
    try { setMyPicture(back.id); if (back.band !== myDyes().band) setDye("band", back.band || ""); } finally { going = false; }
    last = { id: myPicture(), band: myDyes().band };
    showUndo();
    /* Focus stays on it while there is more behind, and goes to the shuffle when there is none. */
    if (undo.hidden) surprise.focus();
  });
  surprise.addEventListener("click", () => {
    const now = parts(myPicture()) || {};
    const id = pictureId({ kind: "mark", cut: "head", who: other("who", now.who), face: other("face", now.face), band: other("band", now.band) });
    if (!id) return;
    began = true;
    last = { id: myPicture(), band: myDyes().band };
    /* A shuffle shows its own bandana: a color held leaves it, and Undo brings it back. */
    if (last.band) { going = true; try { setDye("band", ""); } finally { going = false; } }
    if (!setMyPicture(id)) return;
    for (const el of [preview.parentElement, surprise]) { el.classList.remove("is-fresh"); void el.offsetWidth; el.classList.add("is-fresh"); }
  });
}
/* Your picture as a file (plans/avatar-engine.md, section 3): the round
   picture with what it wears, in the coat your body has, drawn here in
   the ink and paper the page has now, as a PNG of 512 px, or as the SVG
   where a browser will not make the PNG. Nothing is sent: the file is
   made on this device. A country flag is left out, since its cloth is a
   file of its own. A file stands where no page's styles reach, so the
   coat is drawn in its fur for the ground the page has (og/look.js). */
const saveBtn = $("picture-save"), linkBtn = $("picture-link");
const pictureSvg = async (size) => {
  const p = parts(myPicture());
  if (!p) return "";
  const worn = myWorn().filter((id) => !/^flag-cc-/.test(id));
  try { await loadDepotItems(worn); } catch { /* without what will not load */ }
  const cs = getComputedStyle(preview), ink = cs.getPropertyValue("--pic-ink").trim() || cs.color || "#111111", paper = cs.getPropertyValue("--pic-paper").trim() || "#ffffff";
  const ground = darkNow() ? "dark" : "light";
  return (drawLook((id) => depotItemArt(id) || undefined, { pic: myPicture(), worn, body: myBodyValue() }, { size, ink, paper, seed: "file", coatInk: (c) => (COATS[c] || {})[ground] || "" }) || { svg: "" }).svg;
};
if (saveBtn) saveBtn.addEventListener("click", async () => {
  const svg = await pictureSvg(512);
  if (!svg) return;
  const { saveFile } = await import("../util/save-file.js");
  const asSvg = () => saveFile(new Blob([svg], { type: "image/svg+xml" }), "guerillatype-picture.svg");
  try {
    const img = new Image();
    img.decoding = "sync";
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    c.getContext("2d").drawImage(img, 0, 0, 512, 512);
    c.toBlob((blob) => (blob ? saveFile(blob, "guerillatype-picture.png") : asSvg()), "image/png");
  } catch { asSvg(); }
});
/* The address your picture has of its own, for somebody signed in whose
   public page is on and whose open profile speaks for the account: the
   picture is shown there only then (lib/og/u-picture.js). */
const pictureAddress = () => { const h = handle(); return h && pageProfile() && speaks() === "yes" && parts(myPicture()) ? `${location.origin}/u/${encodeURIComponent(h)}/picture.svg` : ""; };
function showFileRows() {
  if (saveBtn) saveBtn.hidden = !parts(myPicture());
  if (linkBtn) linkBtn.hidden = !pictureAddress();
}
if (linkBtn) linkBtn.addEventListener("click", async () => {
  const url = pictureAddress(), said = linkBtn.querySelector("[data-picture-link-said]");
  if (!url) return;
  try { await navigator.clipboard.writeText(url); said.textContent = "Copied"; } catch { said.textContent = url; }
  setTimeout(() => { if (said.textContent === "Copied") said.textContent = ""; }, 2400);
});
noneBtn.addEventListener("click", () => {
  setMyPicture("");
  /* The button goes; the focus goes to the preview's name. */
  nameEl.setAttribute("tabindex", "-1");
  nameEl.focus();
});

/* ---- a color on a part (og/dye.js) ----
   The Colors tab. The bandana, and the hat or the scarf you wear if its
   cloth takes color, each take a color you may use: the eight free ones,
   the color of a solid bandana you hold, and a color of the Shop's shelf
   you hold. With more than one such part a small choice of parts stands
   first; with the bandana alone it is not there. Under each part the free
   colors stand in the same place (a hat's or a scarf's own color first),
   and the colors you hold begin on a line of their own, those that stand
   clear of your coat first, with nothing said about the others. */
const dyeParts = document.querySelector("[data-dye-parts]");
const partSets = [...document.querySelectorAll("[data-dye-part]")];
let dyeKey = "", partNow = "band";
const swatch = (part, r, on) => `<label class="picture-swatch" title="${htmlEscape(r.name)}"><input type="radio" name="picture-dye-${part}" value="${r.id}" aria-label="${htmlEscape(r.name)}"${on ? " checked" : ""}>`
  + `<span class="picture-swatch__dot" style="background:${r.color}"></span></label>`;
function paintDyes(id) {
  const p = getActive(), worn = p && parts(id) ? myWorn() : [], held = new Set(p ? ownedIds(p) : []), now = myDyes(p);
  const fur = (COATS[myBody().coat] || {})[darkNow() ? "dark" : "light"] || "";
  const clear = (row) => !fur || judgeColor(row.color, COLOR_RULES.band, { fur, free: true }).ok;
  const first = (list) => [...list.filter(clear), ...list.filter((r) => !clear(r))];
  const named = (r) => ({ ...r, name: (r.from ? (itemById(r.from) || {}).name : (($(`picture-band-${r.id}`) || { getAttribute: () => "" }).getAttribute("aria-label"))) || "" });
  const free = Object.values(DYES).filter((r) => !r.from).map(named), mine = first(Object.values(DYES).filter((r) => r.from && held.has(r.from))).map(named);
  const on = { band: "band", head: worn.find((x) => TAKES[x] === "head") || "", neck: worn.find((x) => TAKES[x] === "neck") || "" };
  if (!on[partNow]) partNow = "band";
  const key = JSON.stringify([mine.map((r) => r.id), on, now, fur, partNow]);
  if (key !== dyeKey) {
    dyeKey = key;
    for (const set of partSets) {
      const part = set.dataset.dyePart, thing = on[part];
      set.hidden = part !== partNow;
      const heldBox = set.querySelector("[data-dye-swatches]"), freeBox = set.querySelector("[data-dye-free]");
      /* On the bandana the free eight are the picture's own, and a color held is said only when it is the one on. */
      heldBox.innerHTML = thing ? mine.map((r) => swatch(part, r, now[part] === r.id)).join("") : "";
      heldBox.hidden = !thing || !mine.length;
      if (freeBox) freeBox.innerHTML = thing ? [{ id: "", color: CLOTH_OWN[thing], name: (itemById(thing) || {}).name || "" }, ...free].map((r) => swatch(part, r, (now[part] || "") === r.id)).join("") : "";
    }
    if (dyeParts) {
      dyeParts.hidden = !on.head && !on.neck;
      for (const r of dyeParts.querySelectorAll("input")) { r.closest("label").hidden = !on[r.value]; r.checked = r.value === partNow; }
    }
  }
  /* A color you hold on the bandana stands in place of the picture's own eight. */
  if (now.band) for (const r of radios("band")) r.checked = false;
}
for (const set of partSets) {
  set.addEventListener("change", (e) => {
    const r = e.target.closest('input[name^="picture-dye-"]');
    if (r && r.checked) setDye(set.dataset.dyePart, r.value);
  });
}
if (dyeParts) dyeParts.addEventListener("change", (e) => { const r = e.target.closest("input"); if (r && r.checked) { partNow = r.value; paintDyes(myPicture()); } });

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
    const shown = tabs, i = shown.indexOf(t);
    let next = null;
    if (e.key === "ArrowRight") next = shown[(i + 1) % shown.length];
    else if (e.key === "ArrowLeft") next = shown[(i - 1 + shown.length) % shown.length];
    else if (e.key === "Home") next = shown[0];
    else if (e.key === "End") next = shown[shown.length - 1];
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

