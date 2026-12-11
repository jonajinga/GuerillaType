/* Your quarters, /you/quarters/ (src/you-quarters.njk; plans/quarters.md,
   phases Q1, Q2 and QW1). Both builds.

   The scene is the page (QW1; the owner, November 29, 2026): your
   quarters from outside, full width, drawn by the approved drawings'
   own code (assets/js/quarters/art), with a button over the way in (the
   door, the flap or the hatch) that takes the view through it into the
   room, and Step outside (or the browser's Back, since inside is
   #inside) that brings it out again. Over the room, a button for each
   of the ten places; outside, the Door, Roof and Yard, the Kind and the
   step's style; each opens its choices beside it (a popover on a
   computer, a sheet on a phone). The next step stands outside as
   scaffolding, its planks laid as its coins and practice add up, and
   opens what it needs and Build. The buttons are placed from
   quarters/spots.js in the drawings' own units, so they scale with the
   picture. List view (remembered in this browser) shows the same
   choices as plain lists. Everything is bought in the Supply Depot,
   beside the gear (the owner, November 29, 2026), except a step, which
   is built here. Drawn again after every save of the profile (a run in
   another tab, a sync). */

import { getActive } from "../profiles.js";
import { THINGS, STEPS, PLACES, OUTSIDE, KINDS as KIND_LIST, STYLES as STYLE_LIST, NEED_NAMES, PREFIX, priceOfKey, stepOf, nextOf, placesOf, ownedThings, thingById, typedOn, kindOf, styleOf, ownsKind, ownsStyle, FRAMES, ART_PLACE, ART_EVERY, ART_MAX, frameById, ownsFrame, artIndex, artChangesIn,
  PET_PLACE, PET_ANIMALS, PET_SOLIDS, PET_PRINTS, PET_COLLARS, PET_NAMES, FIRST_PETS, petById, petOfThing, petLook, petLookOf, petsOwned, petAsleep, homesOf, homeById, firstPetDue } from "../engine/quarters.js";
import { roomState } from "../engine/quarters-state.js";
import { myArt, isPiece, pieceThumb, pieceName, pieceBy, pieceLabel, pieceMatches, ART_PIECES, ART_GROUPS } from "../engine/quarters-art.js";
import { myLedger, myWorn } from "../social/my-outfit.js";
import { buildNext, placeThing, saveLayout, myKeyboards, chooseKind, chooseStyle, chooseArt, chooseFirstPetNow, choosePetLook, QUARTERS_EVENT } from "../social/my-quarters.js";
import { loadPetArt, petArtLoaded, roomPet, petThumb, homeThumb } from "../pets/draw.js";
import { deskDef, fillKeyboards, knowPartnerKeyboards, PLAIN_ID } from "../keyboards/draw.js";
import { wornFor } from "../keyboards/parts.js";
import { cleanKeyboard } from "../keyboards/build.js";
import { itemById, countryWorn, ownedIds } from "../engine/depot.js";
import { flagOfText } from "../engine/countries.js";
import { sheetCore } from "../social/item-sheet.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { localDayIso } from "../util/format.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";
import { menuButton } from "../util/menu-button.js";
import { PLACE_FROM, PET_FROM, FIXED_FROM, finishThumb, calendarName, readingLine } from "../quarters/art/room.js";
import { framePreview } from "../quarters/art/frames.js";
import { atTier, keyed, VARS } from "../quarters/art/kit.js";
import { ITEMS } from "../quarters/art/items.js";
import { KINDS as KIND_ART, STYLES as STYLE_ART, sceneBody, countryFlag } from "../quarters/art/kinds.js";
import { OUTSIDE as OUT_BOX, outsideSpots, scaffoldSvg } from "../quarters/spots.js";
import { livingSky, clockFrom, skyAt } from "../quarters/sky.js";

wireOpens();

const root = document.querySelector("[data-quarters]");
const q = (sel) => root.querySelector(sel);
const n = (v) => Number(v).toLocaleString("en-US");
/* What just happened (a thing placed, a step built, where the gorilla is): said politely to a screen reader, in the live
   region #quarters-status and the room's own. Nothing of it shows over the room (the owner, December 10, 2026: "No need to
   show ... on screen descriptions of what the guerilla is doing"); the picture shows it. */
const status = document.getElementById("quarters-status");
const say = (t) => {
  status.textContent = "";
  status.textContent = t;
};

/* With accounts, once the Trading Post keeps this account's coins, they
   are the account service's, and a step, a kind or a style is bought
   through it (plans/quarters.md, Q2b; social/trade-sync.js), as the
   Depot's things and gear are. Without accounts, or before, all is
   counted here. The service's count is asked for on load and whenever
   the page comes back into view. */
let purse = null, sync = null;
const loadSync = () => (sync ||= import("../social/trade-sync.js"));
if (document.querySelector('meta[name="gt-api"]')) {
  const refresh = () => loadSync().then(async (m) => { await m.refreshFromService(); purse = m.keptPurse(); paint(); }).catch(() => {});
  loadSync().then((m) => { purse = m.keptPurse(); if (purse) paint(); }).catch(() => {});
  refresh();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
}
const balanceNow = () => (purse ? purse.coins : (myLedger() || { balance: 0 }).balance);
let busy = false;

/* Each kind's room is its own drawing's (art/quarters/kinds.mjs: its
   walls, floor, window, view, and its first step's shelter). */
const artKind = (id) => KIND_ART.find((k) => k.id === id) || KIND_ART[0];
const stepName = (kind, n) => (kind.steps && kind.steps[n - 1]) || STEPS[n - 1].name;
const FIELD_LINES = {
  1: "A canvas tent with a crate for a desk.",
  2: "A hut with a window, a shelf of trophies and a shelf of books.",
  3: "A bungalow with a desk, a rug and a low bookcase.",
  4: "A lodge with a bookcase and room on the wall.",
  5: "Field headquarters, the whole bookcase and eight trophies.",
};

/* Your own picture, drawn by the site's code (lib/og/outfit.js), with
   the gear you wear: the gorilla when your picture is not a character. */
function pictureSvg(p, px) {
  const pic = parsePicture(p && p.preferences && p.preferences.picture);
  const w = pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
  const svg = outfitSvgLoaded({ ...w, cut: "head", worn: myWorn(p), size: Math.max(16, Math.round(px)), seed: "qroom", tight: true });
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", '<svg x="133" y="66" width="32" height="32" ');
}
const bandOf = (p) => { const pic = parsePicture(p && p.preferences && p.preferences.picture); return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal"; };

/* Your pet, in words: "Biscuit, the field dog, asleep in its straw
   basket"; short, "Biscuit the field dog". */
function petPhrase(p, places, now = new Date(), short = false) {
  const a = places[PET_PLACE] ? petOfThing(places[PET_PLACE]) : null;
  if (!a) return "";
  const look = petLookOf(p, a.id), h = homeById(look.home);
  if (short) return `${look.name} the ${lower(a.name)}`;
  return `${look.name}, the ${lower(a.name)}, ${petAsleep(a, now) ? "asleep" : "awake"} ${h && h.slot !== "floor" ? "at" : "in"} its ${lower(h ? h.name : "bed")}`;
}
let petWords = "";
function roomLabel(kind, step, places, art = null, state = null) {
  const n = Math.max(1, step);
  const things = PLACES.filter((pl) => places[pl.id] && !(pl.id === PET_PLACE && petOfThing(places[pl.id]))).map((pl) => nameOf(pl.id, places[pl.id]).replace(/^./, (c) => c.toLowerCase()) + (pl.id === "wallpaper" ? " on the walls" : pl.id === "flooring" ? " on the floor" : ""));
  const what = kind.id === "field" ? ` ${FIELD_LINES[n]}` : ` ${kind.name}, step ${n} of 5.`;
  /* the Art place (release 253): the piece up now, in its frame */
  const hung = art && art.piece && n >= (PLACE_FROM[ART_PLACE] || 2) ? ` On the wall: ${pieceLabel(art.piece)}, in the ${lower(frameById(art.frame).name)}.` : "";
  /* what the room shows of your practice (release 299): the calendar
     from the Tent, today's mission from the Bungalow */
  const days = state ? ` ${calendarName({ days: state.daysThisMonth })}` : "";
  const mission = state && state.mission && n >= FIXED_FROM.mission ? ` ${state.mission.line}` : "";
  /* release 300: the bests the shelf has room for after its trophies,
     and the ribbon in the book in progress, both from the Hut up */
  const free = state && n >= FIXED_FROM.best ? Math.max(0, STEPS[n - 1].trophies - state.trophies) : 0;
  const bests = state ? state.bests.slice(0, free).map((b) => ` ${b.line}`).join("") : "";
  const ribbon = state && state.reading && n >= FIXED_FROM.ribbon ? ` ${readingLine(state.reading)}` : "";
  const pet = petWords ? ` Your pet: ${petWords}.` : "";
  return `Your quarters, the ${stepName(kind, n)}.${what}${things.length ? ` In it: ${things.join(", ")}.` : ""}${pet}${hung}${days}${mission}${bests}${ribbon}`;
}

/* ---- the scene ----
   The sky over it follows the viewer's clock (QW2, quarters/sky.js):
   set up once the page starts, and it dresses each drawing as it is
   drawn again. */
let sky = null;
const scene = q("[data-quarters-scene]");
const outView = q("[data-quarters-outside]"), inView = q("[data-quarters-room]");
const outBtn = q("[data-quarters-out]");
const pct = (v, of) => `${Math.round((v / of) * 10000) / 100}%`;
const lower = (t) => t.replace(/^./, (c) => c.toLowerCase());
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* A spot: a real button over its place in the drawing, its center and
   size in the drawing's units (quarters/spots.js), at least 44 px. Its
   words are its name ("Desk: nothing yet"), shown as a tag beside it on
   hover and focus; the way in keeps its tag in view. */
/* Where each spot's name goes (the tag's CSS is in quarters.css): for each spot the placement that covers the fewest other dots and
   stays in the stage; the sizes are the stage's own, or 350 px wide where it is not yet laid out. */
function tagPlan(geo, of, stage, textOf) {
  const W = (stage && stage.width) || 350, k = W / of.w, dots = geo.spots.map((s) => ({ id: s.id, x: s.cx * k, y: s.cy * k, bw: Math.max(44, s.w * k), bh: Math.max(44, s.h * k) }));
  if (geo.scaffold) dots.push({ id: "next", x: (geo.scaffold.x + geo.scaffold.w / 2) * k, y: (geo.scaffold.y + geo.scaffold.h / 2) * k, bw: 44, bh: 44 });
  const cost = (r, self) => dots.filter((d) => d.id !== self && d.x + 8 > r[0] && d.x - 8 < r[2] && d.y + 8 > r[1] && d.y - 8 < r[3]).length * 100 + Math.max(0, -r[0]) + Math.max(0, r[2] - W);
  const out = {};
  for (const d of dots) {
    if (d.id === "next") continue;
    const t = textOf(d.id), cw = t.length * 6.4;
    if (d.id === "enter") {
      /* the way in's name is always shown: on two lines, beside its dot or above or below it */
      const tw = Math.min(144, cw + 22), th = Math.ceil(cw / (144 - 22)) * 17 + 8;
      const opts = [{ mode: "left", r: [d.x - 14 - tw, d.y - th / 2, d.x - 14, d.y + th / 2], bias: 0 }, { mode: "right", r: [d.x + 14, d.y - th / 2, d.x + 14 + tw, d.y + th / 2], bias: 0 }];
      for (const up of [false, true]) for (const edge of ["", "l", "r"]) {
        const x0 = edge === "l" ? d.x - d.bw / 2 : edge === "r" ? d.x + d.bw / 2 - tw : d.x - tw / 2;
        opts.push({ mode: "v", up, edge, r: [x0, up ? d.y - d.bh / 2 - 4 - th : d.y + d.bh / 2 + 4, x0 + tw, up ? d.y - d.bh / 2 - 4 : d.y + d.bh / 2 + 4 + th], bias: 1 });
      }
      let best = null;
      for (const o of opts) { const c = cost(o.r, d.id) + o.bias; if (!best || c < best.c) best = { c, ...o }; }
      out.enter = best;
      continue;
    }
    /* below or above its dot, centered or running right or left from it (the name's width is at most the room's) */
    const tw = Math.min(288, cw + 22), th = 25;
    let best = null;
    for (const up of [false, true]) for (const edge of ["", "l", "r"]) {
      const x0 = edge === "l" ? d.x - d.bw / 2 : edge === "r" ? d.x + d.bw / 2 - tw : d.x - tw / 2, y0 = up ? d.y - d.bh / 2 - 4 - th : d.y + d.bh / 2 + 4;
      const c = cost([x0, y0, x0 + tw, y0 + th], d.id) + (edge ? 1 : 0) + (up ? (d.id === "flag" ? 0 : 1) : (d.id === "flag" ? 1 : 0));
      if (!best || c < best.c) best = { c, up, edge };
    }
    out[d.id] = best;
  }
  return out;
}
function spotHtml(sp, of, label, attrs, cls = "", at = null, full = "") {
  const edge = at ? (at.edge ? ` data-edge="${at.edge}"` : "") : sp.cx / of.w < 0.22 ? " data-edge=\"l\"" : sp.cx / of.w > 0.78 ? " data-edge=\"r\"" : "";
  const up = at ? (at.up ? " data-up" : "") : sp.cy / of.h > 0.8 ? " data-up" : "";
  return `<button type="button" class="qspot${cls}" style="--x:${pct(sp.cx, of.w)};--y:${pct(sp.cy, of.h)};--w:${pct(sp.w, of.w)};--h:${pct(sp.h, of.h)}" data-cx="${sp.cx}" data-cy="${sp.cy}" data-spot="${htmlEscape(sp.id)}"${edge}${up} ${attrs}><span class="qspot__tag">${full ? `<span aria-hidden="true">${htmlEscape(label)}</span><span class="visually-hidden">${htmlEscape(full)}</span>` : htmlEscape(label)}</span></button>`;
}
/* The width the outside's drawing has in the window: fitted whole, as wide as the window or as tall as it allows (world.css) */
function stageFit(of) {
  const st = q(".qscene__stage"), w = st ? st.clientWidth : 0, h = st ? st.clientHeight : 0;
  return { width: w && h ? Math.min(w, h * of.w / of.h) : 0 };
}
/* Keep the focus on the spot it was on when the spots are drawn again. */
function redraw(box, html) {
  const at = document.activeElement, key = at && box.contains(at) ? at.dataset.spot : null;
  box.innerHTML = html;
  if (key) { const b = box.querySelector(`[data-spot="${key}"]`); if (b) b.focus({ preventScroll: true }); }
}

function drawRoom(p, kind, step, places, values, art) {
  const box = q("[data-quarters-art]");
  const w = Math.round(scene.getBoundingClientRect().width) || 360;
  /* the calendar and the mission card (release 299), from the profile */
  const rs = roomState(p, new Date(), { accounts: !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in") });
  const o = { ...artKind(kind.id).room, step: Math.max(1, step), places, trophies: rs.trophies, lamp: typedOn(p, localDayIso(new Date())) ? 1 : 0, band: bandOf(p), w, picture: step >= 2 ? pictureSvg(p, 32 * w / 400) : null,
    calendar: { first: rs.month.first, length: rs.month.length, days: rs.daysThisMonth }, mission: rs.mission, bests: rs.bests, reading: rs.reading };
  /* The inside is the isometric house, drawn by drawHouse (below). It draws the pet and the desk's keyboard itself
     (iso/pets.js, iso/keyboards.js), from the pet's looks and the clock and from the keyboard chosen for the desk. */
  const pa = places[PET_PLACE] ? petOfThing(places[PET_PLACE]) : null;
  petWords = "";
  let pet = null;
  if (pa) {
    const look = petLookOf(p, pa.id), home = homeById(look.home);
    pet = { animal: pa.id, look: { home: look.home, coat: look.coat, cloth: look.cloth, collar: look.collar }, asleep: petAsleep(pa, artClock()) };
    if (Math.max(1, step) >= (PET_FROM[(home && home.slot) || "floor"] || 1)) petWords = petPhrase(p, places, artClock());
    petWake();
  }
  /* the desk's keyboard (keyboards/draw.js deskDef): the one chosen for the desk, or with none chosen and a build made, the site's own board; and the underglow a build or a partner's keyboard names */
  const deskKb = places.keyboard || (cleanKeyboard(p.preferences && p.preferences.keyboard) ? PLAIN_ID : ""), worn = deskKb ? wornFor(getActive()) : null;
  const builds = cleanKeyboard(p.preferences && p.preferences.keyboard), active = builds && (builds.builds.find((b) => b.id === builds.active) || builds.builds[0]);
  const def = deskKb ? deskDef(deskKb, null, worn.values) : null, glow = (active && active.settings && active.settings.underglow) || (worn && worn.desk && worn.desk.underglow) || "";
  return drawHouse({ p, kind, step, places, values, art, rs, o, kb: def ? { id: deskKb, def, glow, under: glowHex(glow) } : null, pet });
}
/* The Art place has a sheet of its own (release 253). */
const sheetOf = (place) => (place === ART_PLACE ? "quarters-art" : "quarters-sheet");

/* ---- the house (WQ10, plans/wq10-phase45.md, phase 5; the inside for everyone, phase 7) ----
   The inside drawn in isometric by quarters/iso/house.js, its places one
   roving grid (iso/grid.js), with a turn to each side, a menu of rooms and
   a description of the room. The modules come in through import() alone, so
   nothing under iso/ is fetched until the inside is opened. ?iso=1 in an
   address does nothing. The house is drawn again only when what it shows changes (a resize and the
   sky ask often); the other three views are drawn when the page is idle; the view turned to is not remembered. */
let isoM = null, isoLoading = null;
/* an underglow color of a build ("accent" and "ink" are the page's own) as a hex color, or "" */
const glowHex = (id) => {
  if (id !== "accent" && id !== "ink") return "";
  const v = getComputedStyle(document.documentElement).getPropertyValue(id === "accent" ? "--accent" : "--fg-0").trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : "";
};
/* The inside is a room you walk in (plans/world.md, phase 2): world/room-page.js puts it on a canvas, with Arrange and the
   Cache. Its code comes in through import() alone, when the inside is first opened. The turns and the Room menu stay here. */
const iso = { view: 0, framed: undefined, ui: null, room: null, mounting: null, args: null };
const loadIso = () => (isoLoading ||= import("../world/room-page.js").then((R) => {
  isoM = { R };
  buildIsoUi();
}));
/* light or dark, by the paper of the drawings (the test sky.js makes) */
const isoMode = () => { const v = getComputedStyle(inView).getPropertyValue("--vb-paper").trim(); return /^#[0-9a-f]{6}$/i.test(v) && [1, 3, 5].reduce((a, i) => a + parseInt(v.slice(i, i + 2), 16), 0) < 300 ? "dark" : "light"; };
const roomNameNow = () => { const id = iso.room ? iso.room.cameraRoom() : "", r = id && iso.room.roomList().find((x) => x.id === id); return r ? r.name : "Whole house"; };

/* ---- the controls over the stage (plans/world-town.md, section 5) ----
   Leave, the coins, the step's name, Step outside and More are in the page (you-quarters.njk); More holds the rest. What
   the room has to say about itself (Arrange, the turns, Look around, the room) waits until its code is here. */
const moreBtn = q("#quarters-more"), moreMenu = q("#quarters-more-menu"), pick = q("[data-quarters-pick]");
const leaveEl = q("[data-quarters-leave]"), describeEl = q("#quarters-describe");
const insideRows = () => [...moreMenu.querySelectorAll("[data-quarters-look-open], [data-quarters-room-open], [data-quarters-turn]")];
const menuRoomRows = q("[data-quarters-menu-room-rows]"), carryBox = q("[data-quarters-carry]");
menuButton(moreBtn, moreMenu, { onOpen: () => closePick({ focus: false }) });
/* the rows that belong to the inside, shown once the room is here; the outside's rows (Kind, Style, Hide spots) the other way */
function syncMore() {
  const inside = view === "inside", ready = inside && !!iso.room;
  for (const r of insideRows()) r.hidden = !ready;
  menuRoomRows.hidden = !ready;
  const sb = q("[data-quarters-spots-toggle]");
  if (sb) sb.hidden = inside;
  q("[data-quarters-tools]").hidden = inside;
}
/* a small menu beside More: the things in the room (Look around), or the rooms (the camera). It is a menu of its own, so Escape
   closes it and gives the focus back to what opened it (More, or the room when L was pressed). */
let pickFrom = null;
function closePick({ focus = true } = {}) {
  if (pick.hidden) return;
  const had = pick.contains(document.activeElement);
  pick.hidden = true;
  if (focus && had && pickFrom && pickFrom.isConnected) pickFrom.focus({ preventScroll: true });
}
function openPick(kind, from) {
  if (!iso.room) return;
  pickFrom = from || { focus: () => iso.room.focus(), isConnected: true };
  const rows = [];
  if (kind === "look") {
    pick.setAttribute("aria-label", "Look around");
    const list = iso.room.look();
    if (!list.length) rows.push(`<p class="qmenu__none">Nothing in this room.</p>`);
    for (const it of list) rows.push(`<button type="button" class="more-menu__item" data-look-key="${htmlEscape(String(it.key))}">${htmlEscape(`${it.name}, ${it.where}`)}</button>`);
  } else {
    pick.setAttribute("aria-label", "Room");
    for (const [id, nm] of [["", "Whole house"], ...iso.room.roomList().map((r) => [r.id, r.name])]) {
      rows.push(`<button type="button" class="more-menu__item" data-room-id="${htmlEscape(id)}"${(iso.framed || "") === id ? ' aria-current="true"' : ""}>${htmlEscape(nm)}</button>`);
    }
    rows.push(`<button type="button" class="more-menu__item" aria-expanded="${describeEl.hidden ? "false" : "true"}" aria-controls="quarters-describe" data-quarters-describe-btn>Describe the room</button>`);
  }
  pick.dataset.pick = kind;
  pick.innerHTML = rows.join("");
  pick.hidden = false;
  const first = pick.querySelector(".more-menu__item");
  if (first) first.focus({ preventScroll: true });
  else pick.setAttribute("tabindex", "-1"), pick.focus({ preventScroll: true });
}
pick.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePick(); return; }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const list = [...pick.querySelectorAll(".more-menu__item")], i = list.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus({ preventScroll: true });
});
pick.addEventListener("click", (e) => {
  const look = e.target.closest("[data-look-key]"), r = e.target.closest("[data-room-id]"), d = e.target.closest("[data-quarters-describe-btn]");
  if (look) { const key = look.dataset.lookKey; closePick({ focus: false }); iso.room.focus(); iso.room.lookTo(key); return; }
  if (r) { closePick(); frameRoom(r.dataset.roomId); return; }
  if (d) { describeEl.hidden = !describeEl.hidden; d.setAttribute("aria-expanded", describeEl.hidden ? "false" : "true"); }
});
document.addEventListener("pointerdown", (e) => { if (!pick.hidden && !pick.contains(e.target)) closePick({ focus: false }); }, true);
pick.addEventListener("focusout", (e) => { if (e.relatedTarget && !pick.contains(e.relatedTarget)) closePick({ focus: false }); });
moreMenu.addEventListener("click", (e) => {
  const t = e.target.closest("[data-quarters-turn]");
  if (t) { turnBy(Number(t.dataset.quartersTurn)); return; }
  if (e.target.closest("[data-quarters-look-open]")) { openPick("look", moreBtn); return; }
  if (e.target.closest("[data-quarters-room-open]")) openPick("room", moreBtn);
});
/* Full screen, only where the browser offers it: one row of More, not the way the page fills the window */
{
  const fs = q("[data-quarters-fullscreen]");
  if (fs && document.fullscreenEnabled) {
    fs.hidden = false;
    const paintFs = () => { fs.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; };
    fs.addEventListener("click", () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
    document.addEventListener("fullscreenchange", paintFs);
  }
}
/* Leave goes back to the page the person came from on this site, or else to You */
{
  let from = "";
  const mine = (u) => (u.origin === location.origin && u.pathname !== location.pathname && !/^\/town\//.test(u.pathname) ? u.pathname + u.search + u.hash : "");
  try { if (document.referrer) from = mine(new URL(document.referrer)); } catch {}
  try { if (from) sessionStorage.setItem("tt:world-from", from); else from = sessionStorage.getItem("tt:world-from") || ""; } catch {}
  if (/^\/(?!\/)/.test(from)) leaveEl.setAttribute("href", from);
}
function buildIsoUi() {
  if (iso.ui) return;
  iso.ui = { more: moreBtn };
}
/* the room's name on its row of More, as the camera has it */
function isoRooms() {
  if (!iso.room) return;
  q("[data-quarters-room-name]").textContent = `Room: ${roomNameNow()}`;
}
/* the camera on a room, or the whole house (""); on a narrow screen the walker's room is shown until one is chosen */
function frameRoom(id) {
  if (!iso.room) return;
  iso.framed = id;
  iso.room.frame(id).then(isoRooms);
}
/* a quarter turn: the room painted again in the next view, the walker and the camera kept */
function turnBy(dir) {
  if (!iso.room) return;
  performance.mark("q-turn:start");
  iso.view = (((iso.view + (dir < 0 ? -1 : 1)) % 4) + 4) % 4;
  iso.room.turn(dir).then(() => { if (sky) sky.redraw(); requestAnimationFrame(() => setTimeout(() => performance.mark("q-turn:painted"), 0)); });
}
/* the room's data from the profile: what is owned, where it stands, and each pet's looks by the clock */
function roomData(a) {
  const { p, kind, step, places } = a, n = Math.max(1, step), q0 = (p.preferences && p.preferences.quarters) || {}, phase = skyAt(artClock()).phase;
  return {
    base: "/assets/world/baked/", kind: kind.id, step: n, name: stepName(kind, n), owned: ownedThings(p), places, layout: q0.layout || null,
    petOf: (id) => { const pa = petOfThing(id); return pa ? { animal: pa.id, look: petLookOf(p, pa.id), asleep: petAsleep(pa, artClock()) } : null; },
    band: undefined, mode: isoMode(), time: phase === "dusk" || phase === "night" ? phase : "day",
    state: { trophies: a.o.trophies || 0, books: (a.rs && a.rs.books) || 0, lampOn: !!a.o.lamp && phase === "night", picture: a.o.picture, calendar: a.o.calendar, mission: a.o.mission || null, bests: a.o.bests || [],
      keyboard: a.kb || null, time: phase === "dusk" || phase === "night" ? phase : "day",
      art: artShown && n >= (PLACE_FROM[ART_PLACE] || 2) ? { frame: a.art.frame, piece: artShown, href: pieceThumb(artShown), night: phase === "dusk" || phase === "night" } : null },
  };
}
function drawHouse(a) {
  iso.args = a;
  /* the room's code is fetched when the inside is opened (setView), not while the outside shows */
  if (!isoM) { if (!inView.hidden) wantHouse(); return; }
  const data = roomData(a), key = JSON.stringify({ ...data, petOf: null, pets: data.owned.filter((id) => /^animal-/.test(id)).map((id) => data.petOf(id)) });
  inView.setAttribute("aria-label", `Inside the ${data.name}`);
  describeEl.textContent = roomLabel(a.kind, a.step, a.places, { piece: artTarget, frame: a.art.frame }, a.rs);
  if (key === iso.key) return;
  iso.key = key;
  performance.mark("q-house:start");
  const box = q("[data-quarters-art]");
  const done = () => { isoRooms(); requestAnimationFrame(() => setTimeout(() => { performance.mark("q-house:painted"); iso.painted = true; }, 0)); };
  if (iso.room) { iso.room.update(data).then(done); return; }
  if (iso.mounting) return;
  iso.mounting = isoM.R.mountRoom(box, { ...data, save: (l) => saveLayout(l), say, cover: true, tools: carryBox, menu: menuRoomRows, onLook: () => openPick("look", null), escape: () => leaveEl.focus(), onExit: goGreen }).then((r) => { iso.room = r; iso.mounting = null; syncMore(); done(); if (iso.args !== a) { iso.key = ""; drawHouse(iso.args); } }, () => { iso.mounting = null; });
}

/* ---- the Art place's changes (release 253) ----
   The piece up is chosen from the time and the list alone
   (engine/quarters.js artIndex), so two tabs agree. The clock is the
   viewer's, or the one ?qtime and ?qdate set, moving on from the load
   (quarters/sky.js clockFrom). When the clock chooses another piece, the
   house is drawn again with it (the house has no crossfade). */
const SEEDED = clockFrom(location.search), LOADED = Date.now();
const artClock = () => (SEEDED ? new Date(SEEDED.getTime() + (Date.now() - LOADED)) : new Date());
const VISIT = artClock();
let artShown = "", artTarget = "", artTimer = 0;
function artState(art) {
  const i = artIndex(art, artClock(), VISIT);
  artTarget = i < 0 ? "" : art.pieces[i];
  if (!artTarget) { artShown = ""; return; }
  if (!art.pieces.includes(artShown)) artShown = artTarget;
  clearTimeout(artTimer);
  const wait = artChangesIn(art, artClock());
  if (wait != null) artTimer = setTimeout(() => window.dispatchEvent(new CustomEvent(QUARTERS_EVENT)), Math.min(wait + 50, 2 ** 31 - 1));
}
/* The pet wakes and sleeps by the clock: the room is drawn again at 7 in
   the morning and 9 at night. */
let petTimer = 0;
function petWake() {
  clearTimeout(petTimer);
  const t = artClock(), at = (hh, add) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + add, hh);
  const next = [at(7, 0), at(21, 0), at(7, 1)].find((d) => d > t);
  petTimer = setTimeout(() => window.dispatchEvent(new CustomEvent(QUARTERS_EVENT)), Math.min(next - t + 50, 2 ** 31 - 1));
}
/* The house takes the piece the clock chose at the next drawing; it has no crossfade. */
function fadeArt() {
  if (!artTarget || artTarget === artShown) return;
  artShown = artTarget;
  window.dispatchEvent(new CustomEvent(QUARTERS_EVENT));
}

/* The outside in the new drawing (WQ10 phase 7, plans/wq10-phase7-outside.md): Field's, every step, the Tent to Field
   headquarters, and the Treehouse village's, the Houseboat's, the Mountain cabin's and the Desert outpost's, every step, each with no style chosen for the step. The art and its module (quarters/iso/outside.js) come in through import() alone,
   only when the outside shows such a step; until they are here, today's outside shows, and it is drawn again once they
   are. A chunk that fails to load leaves today's outside as it is, with no error shown. Every other kind never asks for it. */
const OUTSIDE_NEW = { field: [1, 2, 3, 4, 5], tree: [1, 2, 3, 4, 5], boat: [1, 2, 3, 4, 5], mountain: [1, 2, 3, 4, 5], desert: [1, 2, 3, 4, 5] };
const outIso = { mod: null, handle: {}, loading: {}, failed: {}, pending: false };
/* The outside is asked for only while it is in view: not from inside the room, not in List view. Where it was held back,
   going out or leaving List view draws it (kickOutside). */
const outsideShown = () => !listOn && wantView() === "outside";
const kickOutside = () => { if (outIso.pending && outsideShown()) { outIso.pending = false; window.dispatchEvent(new CustomEvent(QUARTERS_EVENT)); } };
/* The things of the Door, the Roof and the Yard that the new drawing has (the vegetable patch is the garden bed it always
   draws; the fifteen others come in a chunk of their own, quarters/iso/art/outside/outside-things.js). A person with a
   thing placed outside that it does not draw keeps today's outside, where each one shows. */
const OUTSIDE_THINGS = ["door-plank", "door-arch", "door-beads", "door-bell", "roof-vane", "roof-gorilla", "roof-solar", "roof-dish", "roof-birdhouse",
  "yard-firering", "yard-mailbox", "yard-bike", "yard-barrel", "yard-swing", "yard-sign"];
const DRAWN_OUTSIDE = ["yard-garden", ...OUTSIDE_THINGS];
const undrawnOutside = (out) => ["door", "roof", "yard"].some((k) => out[k] && !DRAWN_OUTSIDE.includes(out[k]));
const thingsOutside = (out) => ["door", "roof", "yard"].map((k) => out[k]).filter((id) => OUTSIDE_THINGS.includes(id));
/* The things' chunk is asked for once, when the new outside is drawn with one of them placed; the outside is drawn at once
   without them and again, once, when they are here. A chunk that fails to load leaves the outside as it is, with no error shown. */
const outThings = { loading: false, failed: false };
function wantOutsideThings(ok, out) {
  const mod = outIso.mod;
  if (!mod || !thingsOutside(out).length || mod.thingsLoaded() || outThings.loading || outThings.failed) return;
  outThings.loading = true;
  mod.loadThings()
    .then(() => { performance.mark("q-outside-things:loaded"); })
    .catch(() => { outThings.failed = true; })
    .finally(() => {
      outThings.loading = false;
      if (mod.thingsLoaded() && outIso.last && outIso.last.ok === ok) drawOutside(...outIso.last.args);
    });
}
/* whether the new drawing draws this step's outside as it stands (no style chosen, and every thing placed outside drawn) */
const isNewOutside = (kind, sn, style, out) => !style && (OUTSIDE_NEW[kind.id] || []).includes(sn) && !undrawnOutside(out);
function wantNewOutside(kind, sn, style, out) {
  const ok = kind.id + sn;
  if (!isNewOutside(kind, sn, style, out)) return null;
  if (outIso.handle[ok]) return outIso.handle[ok];
  if (!outsideShown()) { outIso.pending = true; return null; }
  if (!outIso.loading[ok] && !outIso.failed[ok]) {
    outIso.loading[ok] = true;
    Promise.resolve().then(() => import("../quarters/iso/outside.js"))
      .then((m) => (outIso.mod = m).load(kind.id, sn).then((h) => { outIso.handle[ok] = h; performance.mark("q-outside:loaded"); }))
      .catch(() => { outIso.failed[ok] = true; })
      .finally(() => {
        outIso.loading[ok] = false;
        /* the outside alone is drawn again, with the last arguments the page gave it, so the inside is not drawn for a chunk that only the outside needs;
           a chunk that failed draws it again too, as today's outside in place of the placeholder */
        if (outIso.handle[ok] || outIso.failed[ok]) { if (outIso.last && outIso.last.ok === ok) drawOutside(...outIso.last.args); else window.dispatchEvent(new CustomEvent(QUARTERS_EVENT)); }
      });
  }
  return null;
}

/* Outside: the kind at your step, or the step's style, with the things
   of the Door, Roof and Yard places, the way in, and the next step's
   scaffolding. */
function drawOutside(p, kind, step, places, values, nx, bal) {
  const box = q("[data-quarters-outside-art]");
  const sn = Math.max(1, step), style = styleOf(p, sn);
  outIso.last = { sn, ok: kind.id + sn, args: [p, kind, step, places, values, nx, bal] };
  const art = style ? STYLE_ART.find((s) => s.id === style.id) : artKind(kind.id);
  const out = { door: places.door, roof: places.roof, yard: places.yard, flag: places.flag };
  const cc = places.flag ? countryWorn(p) : "";
  const names = OUTSIDE.filter((pl) => places[pl.id]).map((pl) => lower(nameOf(pl.id, places[pl.id])));
  const here = style ? style.name : stepName(kind, sn);
  const hour = sky ? `, ${sky.words((artKind(kind.id).scene || {}).ground)}` : "";
  const label = `Your quarters from outside: the ${here}${names.length ? `, with ${names.join(", ")}` : ""}${nx ? `, and scaffolding for the ${stepName(kind, nx.step.n)} beside it` : ""}${hour}.`;
  const band = bandOf(p);
  const fill = nx ? ((nx.coins ? Math.min(1, bal / nx.coins) : 1) + nx.needs.filter((x) => x.done).length) / (1 + nx.needs.length) : 0;
  const hNew = wantNewOutside(kind, sn, style, out);
  const clock = artClock();
  if (hNew && box.dataset.outside !== "iso") performance.mark("q-outside:start");
  const fresh = hNew ? outIso.mod.draw(hNew, { time: clock, mode: isoMode(), season: outIso.mod.seasonNow(clock), label: htmlEscape(label), nx, fill, flag: cc, things: thingsOutside(out) }) : null;
  if (hNew) wantOutsideThings(kind.id + sn, out);
  if (fresh) performance.mark("q-outside:built");
  /* A step the new drawing has, while its chunk is on its way: a quiet placeholder of the drawing's size in the sky's own colors,
     with no spots, never today's flat drawing first (the owner, December 10, 2026: "it shouldn't show the 2d at all"). Only a
     chunk that failed to load falls back to the flat drawing. */
  const waiting = !fresh && isNewOutside(kind, sn, style, out) && !outIso.failed[kind.id + sn];
  if (waiting) {
    const ph = `<svg class="quarters-outside__wait" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${htmlEscape(label)}" aria-busy="true"></svg>`;
    if (box._markup !== ph) { box.innerHTML = ph; box._markup = ph; }
    box.dataset.outside = "wait";
    outView.setAttribute("aria-label", `Outside the ${here}`);
    redraw(q("[data-quarters-outside-spots]"), "");
    return;
  }
  const geo = fresh ? fresh.geo : outsideSpots(art, sn, { band, places: out, flag: cc });
  const of = fresh ? fresh.of : OUT_BOX;
  const markup = fresh ? fresh.svg : `<svg class="quarters-outside__svg" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${htmlEscape(label)}">${atTier(1, () => sceneBody(art, sn, { band, places: out, flag: cc }))}${nx ? scaffoldSvg(geo.scaffold, fill) : ""}</svg>`;
  /* the drawing is large, so an unchanged one is not put in again */
  if (box._markup !== markup) {
    box.innerHTML = markup; box._markup = markup;
    if (fresh) performance.mark("q-outside:set");
    if (fresh) requestAnimationFrame(() => setTimeout(() => performance.mark("q-outside:painted"), 0));
  }
  box.dataset.outside = fresh ? "iso" : "today";
  outView.setAttribute("aria-label", `Outside the ${here}`);
  /* The new drawings of the kit's kinds (the Treehouse village, the Houseboat, the Mountain cabin and the Desert outpost) are small in the stage, so their spots stand close: each name goes
     where it covers no other spot's dot (below or above its dot; the way in's beside it, on two lines), by the sizes the stage will have. */
  const plan = fresh && kind.id !== "field" ? tagPlan(geo, of, stageFit(of), (id) => (id === "enter" ? `Go inside the ${here}` : `${OUTSIDE.find((x) => x.id === id).name}: ${values[id]}`)) : null;
  const sp = geo.spots.map((s) => {
    if (s.id === "enter") return spotHtml(s, of, `Go inside the ${here}`, "data-quarters-in", fresh ? ` qspot--door${plan && plan.enter.mode === "v" ? "" : " qspot--side"}${plan ? ` qspot--wrap${plan.enter.mode === "right" ? " qspot--side-r" : ""}` : ""}` : " qspot--door", plan ? (plan.enter.mode === "v" ? plan.enter : { edge: "", up: false }) : null);
    const pl = OUTSIDE.find((x) => x.id === s.id);
    return spotHtml(s, of, `${pl.name}: ${values[s.id]}`, `data-place="${s.id}" data-opens="quarters-sheet" aria-haspopup="dialog"${fresh && !plan && s.id === "flag" ? " data-up" : ""}`, "", plan ? plan[s.id] : null);
  });
  if (nx) {
    const sc = geo.scaffold, nm = stepName(kind, nx.step.n);
    const needs = nx.needs.map((x) => `${lower(x.name)} ${x.done ? "earned" : "to earn"}`);
    const words = [`${n(Math.min(bal, nx.coins))} of ${n(nx.coins)} coins`, ...needs].join(", ");
    /* "Hut: 0/250" for the eye, the words for the ear, and what is still
       to earn as the tooltip (the declutter, December 9, 2026). */
    sp.push(spotHtml({ id: "next", cx: sc.x + sc.w / 2, cy: sc.y + sc.h / 2, w: sc.w, h: sc.h }, of, `${nm}: ${n(Math.min(bal, nx.coins))}/${n(nx.coins)}`, `data-opens="quarters-next-sheet" aria-haspopup="dialog" data-quarters-scaffold data-tip="${htmlEscape(`${words}.`)}" data-tip-quiet`, " qspot--next", null, `${nm}: ${words}`));
  }
  /* Read left to right, as the picture is. */
  redraw(q("[data-quarters-outside-spots]"), sp.map((h, i) => [h, geo.spots[i] ? geo.spots[i].cx : (geo.scaffold.x + geo.scaffold.w / 2)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(""));
}

/* The worn gear's drawings load on their own (og/outfit-lazy.js), so the
   page never loads the whole catalog's; the wall's picture is drawn
   again once they are here. */
let wornHere = "";
function paint() {
  const p = getActive();
  if (!p) return;
  const worn = myWorn(p), wornKey = JSON.stringify(worn);
  if (wornKey !== wornHere) loadDepotItems(Array.isArray(worn) ? worn : Object.values(worn || {})).then(() => { if (wornHere !== wornKey) { wornHere = wornKey; paint(); } }).catch(() => {});
  const l = { balance: balanceNow() };
  const step = stepOf(p);
  const keys = myKeyboards(p);
  const country = countryWorn(p);
  const places = placesOf(p, keys, country);
  const kind = kindOf(p);
  const nx = nextOf(p, l.balance);
  const owned = new Set(ownedThings(p));
  /* What stands in each place, in words, for its spot and its row. */
  const values = {};
  for (const pl of [...PLACES, ...OUTSIDE]) {
    const id = places[pl.id];
    const count = pl.id === "keyboard" ? keys.length : pl.id === "flag" ? (country ? 1 : 0) : [...owned].filter((x) => thingById(x).place === pl.id).length;
    values[pl.id] = id ? (pl.id === "keyboard" ? nameOf(pl.id, id) : lower(nameOf(pl.id, id))) : count ? "nothing" : "nothing yet";
  }
  if (places[PET_PLACE] && petOfThing(places[PET_PLACE])) values[PET_PLACE] = petPhrase(p, places, artClock(), true);
  const art = myArt(p);
  artState(art);
  values[ART_PLACE] = artTarget ? pieceName(artTarget) : "nothing yet";
  const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
  drawRoom(p, kind, step, places, values, art);
  fadeArt();
  drawOutside(p, kind, step, places, values, nx, l.balance);
  if (sky) sky.redraw();
  const st = STEPS[Math.max(1, step) - 1];
  q("[data-quarters-step]").textContent = step ? `Step ${st.n} of 5: ${stepName(kind, st.n)}` : "Your tent goes up after your first run";
  for (const b of root.querySelectorAll("[data-quarters-balance]")) b.textContent = `${n(l.balance)} GuerillaCoin`;

  /* Under the outside: the Kind and the step's style. The Supply Depot
     is a link in each place's choices, and a row in List view. */
  const style = step ? styleOf(p, step) : null;
  const tools = [];
  if (step) {
    tools.push(`<button type="button" class="more-menu__item" data-opens="quarters-look" data-look="kind" aria-haspopup="dialog" data-spot="kind">Kind: ${htmlEscape(kind.name)}</button>`);
    if (kind.id === "field" && STYLE_LIST.some((x) => x.step === step)) tools.push(`<button type="button" class="more-menu__item" data-opens="quarters-look" data-look="style" aria-haspopup="dialog" data-spot="style">Style: ${htmlEscape(style ? style.name : "As built")}</button>`);
  }
  const firstDue = firstPetDue(p);
  if (firstDue) tools.push(`<button type="button" class="more-menu__item" data-quarters-first-open>Choose your first pet</button>`);
  redraw(q("[data-quarters-tools]"), tools.join(""));

  /* The next step: its coins and its practice, one row each, and Build,
     in List view and in the scaffolding's popover alike. */
  const nextBox = q("[data-quarters-next]");
  nextBox.hidden = !nx;
  if (nx) {
    const nm = stepName(kind, nx.step.n);
    q("[data-quarters-next-title]").textContent = `Next: ${nm}`;
    document.getElementById("quarters-next-sheet-title").textContent = `Next: the ${nm}`;
    const row = (label, value, done) => `<li class="glist__row quarters-need${done ? " is-done" : ""}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${done ? `${icon("check")}<span>${value}</span>` : htmlEscape(value)}</span></li>`;
    const rows = [row(`${n(nx.coins)} GuerillaCoin`, nx.enoughCoins ? "Enough" : `You have ${n(l.balance)}`, nx.enoughCoins)]
      .concat(nx.needs.map((x) => row(x.name, x.done ? "Earned" : "Not yet", x.done)));
    rows.push(`<li class="glist__row quarters-build"><button type="button" class="btn btn--primary" data-quarters-build${nx.ready ? "" : " disabled"}>Build the ${htmlEscape(nm)}</button></li>`);
    /* How steps work (coins once, no step lost) is the i box's, not a
       note here (the owner, November 30, 2026). */
    q("[data-quarters-needs]").innerHTML = rows.join("");
    const pop = q("[data-quarters-needs-pop]"), had = pop.contains(document.activeElement);
    pop.innerHTML = rows.join("");
    if (had) { const b = pop.querySelector("[data-quarters-build]"); if (b) b.focus(); }
  } else if (nextSheet.open) nextSheet.close();

  /* The places, as rows (List view). */
  q("[data-quarters-places]").innerHTML = PLACES.map((pl) => {
    const value = cap(values[pl.id]);
    return `<li><button type="button" class="glist__row" data-opens="${sheetOf(pl.id)}" data-place="${pl.id}" aria-label="${htmlEscape(`${pl.name}: ${value}`)}">`
      + `<span class="glist__label">${htmlEscape(pl.name)}</span><span class="glist__value">${htmlEscape(value)}</span>`
      + `<span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
  }).join("");

  /* Your pet, one row: the first pet to choose, free, or its looks. */
  const owned2 = petsOwned(p);
  if (firstDue || owned2.length) {
    const inPlace = places[PET_PLACE] && petOfThing(places[PET_PLACE]);
    const value = firstDue ? "Free" : inPlace ? petLookOf(p, inPlace.id).name : petById(owned2[0]).name;
    q("[data-quarters-places]").insertAdjacentHTML("beforeend", `<li><button type="button" class="glist__row" ${firstDue ? "data-quarters-first-open" : "data-quarters-pet-open"} aria-label="${htmlEscape(`${firstDue ? "Choose your first pet" : "Your pet"}: ${value}`)}"><span class="glist__label">${firstDue ? "Choose your first pet" : "Your pet"}</span><span class="glist__value">${htmlEscape(value)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`);
  }

  /* The path of five, in the kind's own names. */
  q("[data-quarters-path]").innerHTML = STEPS.map((s) => {
    const v = s.n <= step ? "Built" : s.n === step + 1 && step ? "Next" : s.coins ? `${n(s.coins)} coins` : "First run";
    return `<li class="glist__row${s.n <= step ? " is-built" : ""}"><span class="glist__label">${s.n}. ${htmlEscape(stepName(kind, s.n))}</span><span class="glist__value">${v}</span></li>`;
  }).join("");

  /* Outside (Q2), as rows: after the first run, the kind, the step's
     style (the field quarters only) and the three places outside. */
  const outBox = q("[data-quarters-outside-rows]");
  outBox.hidden = !step;
  if (step) {
    const row = (attrs, label, value) => `<li><button type="button" class="glist__row" ${attrs} aria-label="${htmlEscape(`${label}: ${value}`)}"><span class="glist__label">${htmlEscape(label)}</span><span class="glist__value">${htmlEscape(value)}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-right")}</span></button></li>`;
    const rows = [row('data-opens="quarters-look" data-look="kind"', "Kind", kind.name)];
    if (kind.id === "field" && STYLE_LIST.some((x) => x.step === step)) rows.push(row('data-opens="quarters-look" data-look="style"', "Style", style ? style.name : "As built"));
    for (const pl of OUTSIDE) rows.push(row(`data-opens="quarters-sheet" data-place="${pl.id}"`, pl.name, cap(values[pl.id])));
    q("[data-quarters-outside-list]").innerHTML = rows.join("");
  }
  if (sheet.open && sheetPlace) paintSheet(sheetPlace);
  if (artSheet.open) paintArt(false);
  if (look.open && lookWhat) paintLook(lookWhat);
  if (petDlg.open) paintPet();
  if (firstDlg.open) paintFirst();
}

/* A thing's name: a quarters thing's, or a keyboard's from the Depot. */
const nameOf = (place, id) => (place === "keyboard" ? ((itemById(id) || {}).name || "A keyboard")
  : place === "flag" ? cap1(flagOfText(id.replace(/^flag-cc-/, "")) || "Your flag") : thingById(id).name);
const cap1 = (t) => t.replace(/^./, (c) => c.toUpperCase());
/* The control that opened a choice, wherever it is now: the spot in the
   scene, or the row in List view. */
const opener = (sel) => [...root.querySelectorAll(sel)].find((e) => e.offsetParent || (e instanceof SVGElement && e.getClientRects().length)) || null;

/* ---- going in and out ----
   The door takes the view through it (a short zoom and fade, the site's
   own timing; at once when the device asks for less motion), and the
   address says #inside, so the browser's Back steps out again. */
let view = "outside";
function doorOrigin() {
  const d = q("[data-quarters-in]");
  return d ? `${d.style.getPropertyValue("--x")} ${d.style.getPropertyValue("--y")}` : "50% 70%";
}
let moving = null;
const wantHouse = () => { if (!isoM) loadIso().then(() => window.dispatchEvent(new CustomEvent(QUARTERS_EVENT))).catch(() => {}); };
function setView(v, { animate = true, focus = true } = {}) {
  if (v === view) return;
  view = v;
  if (v === "outside") kickOutside();
  scene.dataset.view = v;
  const toIn = v === "inside", to = toIn ? inView : outView, from = toIn ? outView : inView;
  if (moving) { moving.forEach((a) => a.cancel()); moving = null; }
  to.hidden = false;
  if (toIn) wantHouse();
  outBtn.hidden = !toIn;
  /* the room has no spots to hide, and the outside has no turns: More's rows follow the view */
  syncMore();
  closePick({ focus: false });
  const done = () => {
    from.hidden = true;
    from.style.transformOrigin = to.style.transformOrigin = "";
    scene.classList.remove("is-moving");
    if (toIn) fadeArt();
    if (focus) {
      const f = toIn ? inView : q("[data-quarters-in]");
      /* Focus goes to the new view only if the person has not already moved
         into it: a key pressed on a spot while the door was still opening
         must not lose its focus when the move ends. */
      const a = document.activeElement;
      const moved = a && a !== to && a !== f && to.contains(a);
      if (f && !moved) f.focus({ preventScroll: true });
    }
  };
  if (!animate || reduced() || typeof to.animate !== "function") return done();
  const cs = getComputedStyle(document.documentElement);
  const ms = parseFloat(cs.getPropertyValue("--t-slow")) || 400;
  const easing = cs.getPropertyValue("--ease").trim() || "ease-out";
  const origin = doorOrigin();
  from.style.transformOrigin = to.style.transformOrigin = origin;
  scene.classList.add("is-moving");
  const far = [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(2.6)", opacity: 0 }];
  const near = [{ transform: "scale(.86)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }];
  const o = { duration: ms, easing, fill: "both" };
  moving = toIn
    ? [from.animate(far, o), to.animate(near, o)]
    : [from.animate([...near].reverse(), o), to.animate([...far].reverse(), o)];
  const mine = moving;
  Promise.all(mine.map((a) => a.finished)).then(() => { if (moving === mine) { mine.forEach((a) => a.cancel()); moving = null; done(); } }).catch(() => {});
}
const wantView = () => (location.hash === "#inside" ? "inside" : "outside");
function goIn() {
  if (location.hash !== "#inside") history.pushState({ quartersInside: 1 }, "", "#inside");
  setView("inside");
}
/* The green (plans/world-town.md, phase 3b): the room's own door goes out to it, and so does Step outside when the person came
   in from the green, standing at their lot's door, kept in this browser alone. Opened from anywhere else, Step outside shows the
   house from outside, as it always has. */
const FROM_GREEN = "gt:from-green";
{
  let ref = "";
  try { if (document.referrer) { const u = new URL(document.referrer); if (u.origin === location.origin) ref = u.pathname; } } catch {}
  try { if (ref === "/town/") sessionStorage.setItem(FROM_GREEN, "1"); else if (ref && ref !== location.pathname) sessionStorage.removeItem(FROM_GREEN); } catch {}
}
const cameFromGreen = () => { try { return sessionStorage.getItem(FROM_GREEN) === "1"; } catch { return false; } };
function goGreen() {
  try { localStorage.setItem("gt:world-at", JSON.stringify({ place: "green", spot: "lot" })); } catch {}
  location.assign("/town/");
}
function goOut() {
  if (cameFromGreen()) { goGreen(); return; }
  if (history.state && history.state.quartersInside) { history.back(); return; }
  history.replaceState(null, "", location.pathname + location.search);
  setView("outside");
}
window.addEventListener("popstate", () => setView(wantView()));
window.addEventListener("hashchange", () => setView(wantView()));
outBtn.addEventListener("click", goOut);
/* Escape, in order (plans/world-town.md, section 5): a sheet or a menu closes itself; then a thing carried is put back; then the
   focus moves to Leave. It never leaves the page by itself, so a stray press costs nothing. */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.querySelector("dialog[open]")) return;
  if (iso.room && iso.room.putBack()) { e.preventDefault(); return; }
  if (document.activeElement !== leaveEl) { e.preventDefault(); leaveEl.focus(); }
});
/* the skip link goes to the scene: the room when inside, the door outside */
document.querySelector(".skip-link").addEventListener("click", (e) => {
  e.preventDefault();
  if (view === "inside" && iso.room) iso.room.focus();
  else (view === "inside" ? inView : q("[data-quarters-in]") || outView).focus({ preventScroll: true });
});

/* ---- List view: the same choices as plain lists, remembered here ---- */
const LIST_KEY = "tt:quarters-view";
const listBtn = q("[data-quarters-listview]");
function setList(on) {
  root.classList.toggle("is-list", on);
  scene.hidden = on;
  q("[data-quarters-list]").hidden = !on;
  listBtn.setAttribute("aria-pressed", on ? "true" : "false");
}
let listOn = false;
try { listOn = localStorage.getItem(LIST_KEY) === "list"; } catch {}
listBtn.addEventListener("click", () => {
  listOn = !listOn;
  setList(listOn);
  if (!listOn) { fadeArt(); kickOutside(); }
  try { if (listOn) localStorage.setItem(LIST_KEY, "list"); else localStorage.removeItem(LIST_KEY); } catch {}
});

/* ---- Hide spots (the owner, November 30, 2026: "users should be able
   to hide/show the dots/buttons here easily") ----
   Shown at first, as everything starts on; hidden, the dots and their
   tags are not drawn, but each spot keeps its place to press, its name
   and its place in the Tab order, and shows itself while the keyboard is
   on it. Remembered in this browser, as List view is. */
const SPOTS_KEY = "tt:quarters-spots";
const spotsBtn = document.querySelector("[data-quarters-spots-toggle]");
function setSpots(hide) {
  scene.classList.toggle("is-bare", hide);
  if (!spotsBtn) return;
  spotsBtn.setAttribute("aria-pressed", hide ? "true" : "false");
  /* the row keeps its words; its check shows while the spots are hidden */
}
let spotsHidden = false;
try { spotsHidden = localStorage.getItem(SPOTS_KEY) === "hidden"; } catch {}
if (spotsBtn) spotsBtn.addEventListener("click", () => {
  spotsHidden = !spotsHidden;
  setSpots(spotsHidden);
  try { if (spotsHidden) localStorage.setItem(SPOTS_KEY, "hidden"); else localStorage.removeItem(SPOTS_KEY); } catch {}
});

/* ---- a choice beside its spot ----
   On a computer, the choices open beside the spot pressed, as a
   popover; on a phone, and from a row in List view, as the sheet. The
   popover stays inside the scene's picture (the owner, November 30,
   2026: the Library shelf's choices opened off the scene's right edge):
   to the spot's right, else its left, else below it or above, and where
   none fits, at the spot, held inside the scene; a scene shorter than
   the popover lends it the window's height, never more. */
const WIDE = "(min-width: 640px)";
function popAt(r, pw, ph, box, gap = 12) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const midY = clamp(r.top + r.height / 2 - ph / 2, box.t, box.b - ph), midX = clamp(r.left + r.width / 2 - pw / 2, box.l, box.r - pw);
  if (r.right + gap + pw <= box.r) return { x: r.right + gap, y: midY };
  if (r.left - gap - pw >= box.l) return { x: r.left - gap - pw, y: midY };
  if (r.bottom + gap + ph <= box.b) return { x: midX, y: r.bottom + gap };
  if (r.top - gap - ph >= box.t) return { x: midX, y: r.top - gap - ph };
  return { x: midX, y: midY };
}
const popFrom = new WeakMap();
function beside(d, from) {
  if (from) popFrom.set(d, from);
  d.classList.remove("is-pop", "is-narrow");
  for (const v of ["--pop-x", "--pop-y", "--pop-h"]) d.style.removeProperty(v);
  if (!from || !from.closest("[data-quarters-scene]") || !matchMedia(WIDE).matches) return;
  d.classList.add("is-pop");
  requestAnimationFrame(() => {
    if (!d.open) return;
    const gap = 12, vw = document.documentElement.clientWidth, vh = innerHeight;
    const st = from.closest(".qscene__stage") || scene, s = st.getBoundingClientRect();
    let box = { l: Math.max(gap, s.left + 8), r: Math.min(vw - gap, s.right - 8), t: Math.max(gap, s.top + 8), b: Math.min(vh - gap, s.bottom - 8) };
    /* A choice grid too wide to sit beside its spot (a spot near the
       middle of a wide scene) takes three columns instead of four, when
       that lets it sit beside. */
    const at = from.getBoundingClientRect(), fits = () => at.right + gap + d.offsetWidth <= box.r || at.left - gap - d.offsetWidth >= box.l;
    if (d.classList.contains("qsheet") && !fits()) { d.classList.add("is-narrow"); if (!fits()) d.classList.remove("is-narrow"); }
    if (box.r - box.l < d.offsetWidth) box = { ...box, l: gap, r: vw - gap };
    if (box.b - box.t < Math.min(d.offsetHeight, 320)) box = { ...box, t: gap, b: vh - gap };
    d.style.setProperty("--pop-h", `${Math.floor(box.b - box.t)}px`);
    const { x, y } = popAt(from.getBoundingClientRect(), d.offsetWidth, Math.min(d.offsetHeight, box.b - box.t), box, gap);
    d.style.setProperty("--pop-x", `${Math.round(x)}px`);
    d.style.setProperty("--pop-y", `${Math.round(y)}px`);
  });
}

/* ---- the choice sheets (release 230; the owner, November 30, 2026:
   the long column of rows "is cramped and distracting and poorly
   presented") ----
   A place's sheet, and the Kind's and the style's, are one grid of
   picture cards: 2 across on a phone, 3 at a tablet's width and 4 on a
   computer. Under each picture only its name, which wraps and is never
   cut. What you own is a real radio, styled as the card, so one press
   chooses it and the arrow keys move between them; what you do not own
   shows its price (or the achievement's award) on the picture, with a
   lock, and opens a card of its own in the sheet: the thing larger, its
   grade, its price, and the way to it in the Supply Depot. A place you
   own nothing for says so in one line, shows what the Depot sells for
   it, and leads there. */
const sheet = document.getElementById("quarters-sheet");
const artSheet = document.getElementById("quarters-art");
const nextSheet = document.getElementById("quarters-next-sheet");
const GRADE = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" };
/* What the Depot's section of each place sells, for its button. */
const SHOP = { shelf: "trophy shelves", library: "library shelves", desk: "desk things", wall: "wall things", window: "windows", floor: "floor things", wallpaper: "wallpapers", flooring: "floorings", light: "lights", pet: "pets", door: "doors", roof: "roof things", yard: "yard things" };
const THING_ART = new Map(ITEMS.map((it) => [it.id, it]));
/* The Country flag's card: the flag on its pole, small, as it flies. */
const flagCardSvg = (cc) => `<svg viewBox="4 6 40 40" width="96" height="96" aria-hidden="true" focusable="false">${countryFlag(18, 44, cc)}</svg>`;
/* A pet's card: the pet by itself, from the code that loads with the first
   one (pets/draw.js); empty until it is here, and the page is drawn again. */
const petSvg = (id, look = {}, px = 96) => {
  const a = petOfThing(id);
  if (!a) return "";
  if (!petArtLoaded()) { loadPetArt().then(() => window.dispatchEvent(new CustomEvent(QUARTERS_EVENT))).catch(() => {}); return ""; }
  return `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false">${petThumb(a.id, look)}</svg>`;
};
const thingSvg = (id, band) => { if (petOfThing(id)) return petSvg(id); const it = THING_ART.get(id); if (!it && finishThumb(id)) return `<svg viewBox="0 0 48 48" width="96" height="96" aria-hidden="true" focusable="false">${keyed(() => finishThumb(id))}</svg>`; return it ? `<svg viewBox="0 0 48 48" width="96" height="96" aria-hidden="true" focusable="false">${keyed(() => it.draw({ ctx: true, band }))}</svg>` : ""; };
function sceneSvg(x, step, band) {
  const art = x.id ? (STYLE_ART.find((s) => s.id === x.id) || KIND_ART.find((k) => k.id === x.id)) : artKind("field");
  return `<svg viewBox="0 0 240 150" width="240" height="150" aria-hidden="true" focusable="false">${atTier(1, () => sceneBody(art, x.step || step, { band }))}</svg>`;
}
/* The coin, a copy of the page's own (data/depotArt.js), its ids made
   new for each copy. */
let coins = 0;
const coin = (label = "") => {
  const el = document.querySelector("#quarters-marks");
  const svg = el ? el.content.querySelector('[data-mark="coin"]').innerHTML : "";
  const id = `q${++coins}`;
  const out = svg.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
  return label ? out.replace('aria-hidden="true"', `role="img" aria-label="${label}"`) : out;
};
/* An entry: { id (the radio's value), key (the Depot's), name, mine,
   here, none, grade, price, earn, pic, scene, line }. */
function cardHtml(e, group) {
  const pic = `<span class="qcard__pic qart${e.none ? " qcard__pic--none" : ""}" aria-hidden="true">${e.pic || ""}`;
  if (e.mine) {
    return `<label class="qcard"><input class="qcard__radio" type="radio" name="${group}" value="${htmlEscape(e.id)}"${e.here ? " checked" : ""}>`
      + `${pic}<span class="qcard__check">${icon("check")}</span></span><span class="qcard__name">${htmlEscape(e.name)}</span></label>`;
  }
  const badge = e.earn ? `<span class="qcard__badge">${icon("award")}</span>` : `<span class="qcard__badge">${coin()}<span>${n(e.price)}</span></span>`;
  const label = e.earn ? `${e.name}, earned with ${NEED_NAMES[e.earn] || "an achievement"}` : `${e.name}, ${GRADE[e.grade]}, ${n(e.price)} GuerillaCoin in the Supply Depot`;
  return `<button type="button" class="qcard is-locked" data-q-see="${htmlEscape(e.key)}" aria-label="${htmlEscape(label)}">`
    + `${pic}${badge}<span class="qcard__lock">${icon("lock")}</span></span><span class="qcard__name">${htmlEscape(e.name)}</span></button>`;
}
/* The entries each sheet shows now, for its detail card. */
const shown = new Map();
function fillGrid(d, box, entries, group) {
  shown.set(d.id, new Map(entries.filter((e) => !e.mine).map((e) => [e.key, e])));
  box.classList.toggle("qgrid--scene", entries.some((e) => e.scene));
  /* Drawn again as you choose, so the focus stays on the card it was on. */
  const at = document.activeElement, was = at && box.contains(at) ? (at.matches("input") ? `input[value="${CSS.escape(at.value)}"]` : `[data-q-see="${CSS.escape(at.dataset.qSee || "")}"]`) : "";
  box.innerHTML = entries.map((e) => cardHtml(e, group)).join("");
  if (was) { const f = box.querySelector(was); if (f) f.focus({ preventScroll: true }); }
}
let sheetPlace = "";
function paintSheet(place) {
  const p = getActive();
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === place);
  if (!pl) return;
  sheetPlace = place;
  const keys = myKeyboards(p), band = bandOf(p), isKey = place === "keyboard", isFlag = place === "flag", cc = countryWorn(p);
  const here = placesOf(p, keys, cc)[place] || "";
  /* the Country flag (release 240): the flag worn, free, as one card */
  const mine = isKey ? keys : isFlag ? (cc ? [`flag-cc-${cc}`] : []) : ownedThings(p).filter((id) => thingById(id).place === place);
  const sale = isKey || isFlag ? [] : THINGS.filter((t) => t.place === place && !mine.includes(t.id));
  document.getElementById("quarters-sheet-title").textContent = pl.name;
  sheet.querySelector("[data-quarters-sheet-legend]").textContent = `What stands in the ${pl.name.toLowerCase()} place`;
  const entries = [];
  if (mine.length) entries.push({ id: "", key: "", name: "Nothing", mine: true, here: !here, none: true });
  for (const id of mine) entries.push({ id, key: id, name: isFlag ? "Your flag" : nameOf(place, id), mine: true, here: id === here, pic: isKey ? `<span class="kb-art" data-kb="${htmlEscape(id)}" data-kb-view="card" data-kb-width="120"></span>` : isFlag ? flagCardSvg(cc) : thingSvg(id, band) });
  for (const t of sale) entries.push({ id: t.id, key: t.id, name: t.name, grade: t.grade, earn: t.earn || "", price: t.earn ? null : priceOfKey(PREFIX + t.id), pic: thingSvg(t.id, band), line: petOfThing(t.id) ? petOfThing(t.id).line : "" });
  fillGrid(sheet, sheet.querySelector("[data-quarters-choices]"), entries, "quarters-choice");
  if (isKey) fillKeyboards(sheet);
  /* The lead line says what the sheet needs said first: a place this
     step does not draw yet (the Tent has no window), and for the Country
     flag, whose it is or how to have one. Outside, every kind has every
     place at every step (release 261), so nothing there is ever lost. */
  const step = Math.max(1, stepOf(p)), from = PLACE_FROM[place] || 1, kind = kindOf(p);
  const where = step < from ? `The ${htmlEscape(stepName(kind, step))} has no ${isKey ? "desk for a keyboard" : htmlEscape(pl.name.toLowerCase())} yet: what you choose shows from the ${htmlEscape(stepName(kind, from))}.` : "";
  let lead = mine.length ? "" : isKey ? "You own no keyboard yet." : "Nothing here yet.";
  if (isFlag) {
    const have = ownedIds(p).some((id) => /^flag-cc-[a-z]{2}$/.test(id));
    lead = cc ? `Your flag is ${htmlEscape(flagOfText(cc))}, the one you wear in your picture.`
      : `Wear a country flag in your picture and it flies here. ${have ? `<a href="/town/cache/">Your cache</a> holds the flags you own.` : `<a href="/town/depot/#depot-sec-flag">The Supply Depot</a> sells them.`}`;
  }
  sheet.querySelector("[data-quarters-sheet-lead]").innerHTML = [where, lead].filter(Boolean).join(" ");
  /* Pressing the trophy shelf or the library still opens the sheet that
     chooses its shelf (release 300); a link in it goes on to the
     achievements, or to the book in progress, opened by the reader at
     the saved place. The keyboard's place is the bench, the door to the
     workbench (plans/keyboards.md, "The workbench"). */
  const rd = place === "library" ? roomState(p).reading : null;
  const go = place === "pet" ? (firstPetDue(p) ? `<button type="button" class="btn btn--primary qsheet__go" data-quarters-first-open>Choose your first pet</button>` : petsOwned(p).length ? `<button type="button" class="btn qsheet__go" data-quarters-pet-open>Your pet</button>` : "")
    : place === "shelf" ? `<a class="btn qsheet__go" href="/stats/#achievements">See your achievements</a>`
    : isKey ? `<a class="btn qsheet__go" href="/keyboard/">Build your keyboard</a>`
    : rd ? `<a class="btn qsheet__go" href="${htmlEscape(rd.href)}">Open your book at your place</a>` : "";
  sheet.querySelector("[data-quarters-sheet-foot]").innerHTML = (sale.length
    ? `<a class="btn${mine.length ? "" : " btn--primary"} qsheet__shop" href="/town/depot/#depot-sec-q-${place}">Shop ${SHOP[place] || "more"} in the Supply Depot</a>`
    : "") + go;
}
/* The spots and rows are drawn again as you choose, so on closing, the
   place's own spot or row takes the focus back. */
let openedFrom = "";
sheet.addEventListener("close", () => { const b = sheetPlace && opener(`[data-place="${sheetPlace}"]${openedFrom}`); if (b) b.focus(); });
root.addEventListener("click", (e) => {
  const inn = e.target.closest("[data-quarters-in]");
  if (inn) { goIn(); return; }
  const b = e.target.closest("[data-place]");
  if (b && b.dataset.place === ART_PLACE) { artOpenedFrom = b.classList.contains("qspot") ? ".qspot" : b.classList.contains("hgrid__hit") ? ".hgrid__hit" : ".glist__row"; closeFrames(false); paintArt(true); artSheet.querySelector("[data-quarters-art-note]").textContent = ""; beside(artSheet, b); }
  else if (b) { openedFrom = b.classList.contains("qspot") ? ".qspot" : b.classList.contains("hgrid__hit") ? ".hgrid__hit" : ".glist__row"; paintSheet(b.dataset.place); sheet.querySelector("[data-quarters-sheet-note]").textContent = ""; beside(sheet, b); }
  const sc = e.target.closest("[data-quarters-scaffold]");
  if (sc) beside(nextSheet, sc);
  const lk = e.target.closest("[data-look]");
  if (lk) beside(look, lk);
  const build = e.target.closest("[data-quarters-build]");
  if (build && !build.disabled && !busy) doBuild(build);
});
for (const d of [sheet, nextSheet, artSheet]) d.addEventListener("close", () => d.classList.remove("is-pop"));
async function doBuild(from) {
  const inPop = !!from.closest("dialog");
  const p = getActive(), nx = p && nextOf(p, balanceNow());
  let r;
  if (purse && nx) {
    /* The service takes the coins; the practice is checked here. */
    if (!nx.needs.every((x) => x.done)) r = { ok: false, reason: "needs" };
    else {
      busy = true;
      const s = await (await loadSync()).buyQuartersHere(`${PREFIX}step-${nx.step.n}`);
      busy = false;
      purse = (await loadSync()).keptPurse();
      r = s.ok ? { ok: true, step: nx.step, balance: s.balance } : s;
    }
  } else r = buildNext();
  const kind = kindOf(getActive());
  let msg;
  if (r.ok) msg = `Built: the ${stepName(kind, r.step.n)}. ${n(r.balance)} GuerillaCoin left.`;
  else if (r.reason === "short") msg = "Not enough coins for that yet. Missions, achievements, and supply drops earn more.";
  else if (r.reason === "needs") msg = "That step still needs practice first.";
  else if (r.reason === "service") msg = `${r.text} Nothing was spent.`;
  else msg = "This browser could not save that, so nothing was spent. Try again.";
  say(msg);
  paint();
  /* The Hut built: the first pet is yours to choose (release 308). */
  if (r.ok && r.step && r.step.n === 2 && firstPetDue(getActive())) { if (nextSheet.open) nextSheet.close(); openFirst(); return; }
  if (inPop && nextSheet.open) {
    const f = nextSheet.querySelector("[data-quarters-build]") || nextSheet.querySelector("[data-closes]");
    if (f) f.focus();
    return;
  }
  if (inPop) { const d = q("[data-quarters-in]"); if (d) d.focus(); return; }
  const f = q("[data-quarters-next] [data-quarters-build]") || q("[data-quarters-places] button");
  if (f) f.focus();
}
sheet.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r || !sheetPlace) return;
  const ok = placeThing(sheetPlace, r.value || null);
  const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === sheetPlace);
  const msg = !ok ? "This browser could not save that. Try again." : r.value ? (sheetPlace === "flag" ? `${nameOf(sheetPlace, r.value)} flies beside your quarters.` : `${nameOf(sheetPlace, r.value)} stands in the ${pl.name.toLowerCase()} place.`) : `The ${pl.name.toLowerCase()} place is empty.`;
  say(msg);
  sheet.querySelector("[data-quarters-sheet-note]").textContent = msg;
  paint();
});

/* ---- the sheet of the kind, or of the step's style (Q2) ----
   The same grid: what you have first, then what the Supply Depot sells,
   then what an achievement earns (decision 54). */
const look = document.getElementById("quarters-look");
look.addEventListener("close", () => look.classList.remove("is-pop"));
let lookWhat = "";
function paintLook(what) {
  const p = getActive();
  lookWhat = what;
  const step = Math.max(1, stepOf(p)), band = bandOf(p);
  const isKind = what === "kind";
  document.getElementById("quarters-look-title").textContent = isKind ? "Kind" : `Outside: the ${STEPS[step - 1].name}`;
  look.querySelector("[data-quarters-look-legend]").textContent = isKind ? "How your quarters look" : `The outside of the ${STEPS[step - 1].name}`;
  const list = isKind ? KIND_LIST : [{ id: "", name: "As built", grade: "free", step }, ...STYLE_LIST.filter((x) => x.step === step)];
  const here = isKind ? kindOf(p).id : (styleOf(p, step) || { id: "" }).id;
  const entries = list.map((x) => {
    const mine = isKind ? ownsKind(p, x.id) : !x.id || ownsStyle(p, x.id);
    const key = isKind ? `kind-${x.id}` : x.id;
    return { id: x.id, key, name: x.name, mine, here: x.id === here, grade: x.grade, earn: mine ? "" : x.earn || "", price: mine || x.earn ? null : priceOfKey(PREFIX + key), pic: sceneSvg(x, step, band), scene: true, line: isKind ? `At your step, the ${stepName(x, step)}.` : "" };
  });
  const rank = (e) => (e.mine ? 0 : e.earn ? 2 : 1);
  entries.sort((a, b) => rank(a) - rank(b));
  fillGrid(look, look.querySelector("[data-quarters-look-choices]"), entries, "quarters-look");
}
document.addEventListener("click", (e) => {
  const lk = e.target.closest("[data-look]");
  if (lk) { paintLook(lk.dataset.look); look.querySelector("[data-quarters-look-note]").textContent = ""; }
});

/* ---- the Art place's sheet (release 253) ----
   The pictures come first (the owner's coordinator, November 30, 2026),
   under one compact row: Frame, a button with the frame's swatch and
   name that opens the frames in a panel of the sheet (release 230's
   detail pattern: the frames you own to choose, the rest with their
   prices, and the Depot's frames a link away), and Change the art. Then
   the site's pictures as cards by kind, with a search, each a check box:
   the ones chosen ringed and ticked, and counted. They take turns in the
   frame in the order chosen. */
let artOpenedFrom = "", galleryDrawn = false;
const EVERY_WORDS = { never: "Never", visit: "Each visit", hour: "Every hour", day: "Every day" };
const frameSvg = (id) => `<svg viewBox="0 0 48 48" width="96" height="96" aria-hidden="true" focusable="false">${keyed(() => framePreview(id))}</svg>`;
function pieceCard(b) {
  const by = b.artist ? `<span class="qcard__by">${htmlEscape(b.artist)}</span>` : "";
  return `<label class="qcard qcard--piece" data-piece="${htmlEscape(b.id)}"><input class="qcard__radio" type="checkbox" value="${htmlEscape(b.id)}" data-art-piece>`
    + `<span class="qcard__pic qcard__pic--piece" aria-hidden="true"><img src="${htmlEscape(pieceThumb(b.id))}" alt="" width="240" height="150" loading="lazy" decoding="async"><span class="qcard__check">${icon("check")}</span></span>`
    + `<span class="qcard__name">${htmlEscape(b.title)}</span>${by}</label>`;
}
function drawGallery() {
  if (galleryDrawn) return;
  galleryDrawn = true;
  artSheet.querySelector("[data-quarters-art-gallery]").innerHTML = ART_GROUPS.map((g) => `<section class="qart-group" data-art-group="${g.id}" aria-labelledby="qart-g-${g.id}"><h4 class="qart-group__title" id="qart-g-${g.id}">${htmlEscape(g.name)}</h4>`
    + `<div class="qgrid qgrid--piece">${ART_PIECES.filter((b) => b.group === g.id).map(pieceCard).join("")}</div></section>`).join("");
}
function paintArt(full) {
  const p = getActive();
  if (!p) return;
  const art = myArt(p), step = Math.max(1, stepOf(p)), kind = kindOf(p), from = PLACE_FROM[ART_PLACE] || 2;
  artSheet.querySelector("[data-quarters-art-lead]").textContent = step < from ? `The ${stepName(kind, step)} has no wall for art yet: what you choose shows from the ${stepName(kind, from)}.` : "";
  /* the frames */
  const entries = FRAMES.map((f) => ({ id: f.id, key: f.id, name: f.name, mine: ownsFrame(p, f.id), here: f.id === art.frame, grade: f.grade, price: priceOfKey(PREFIX + f.id), pic: frameSvg(f.id) }));
  entries.sort((a, b) => (a.mine === b.mine ? 0 : a.mine ? -1 : 1));
  fillGrid(artSheet, artSheet.querySelector("[data-quarters-art-frames]"), entries, "quarters-frame");
  artSheet.querySelector("[data-quarters-art-shop]").innerHTML = entries.some((e) => !e.mine)
    ? `<a class="btn qsheet__shop" href="/town/depot/#depot-sec-q-art">Shop frames in the Supply Depot</a>` : "";
  const fname = frameById(art.frame).name;
  artSheet.querySelector("[data-quarters-art-frame-name]").textContent = fname;
  artSheet.querySelector("[data-quarters-art-frame-swatch]").innerHTML = `<svg viewBox="4 6 40 36" width="32" height="29" aria-hidden="true" focusable="false">${framePreview(art.frame)}</svg>`;
  artSheet.querySelector("[data-quarters-art-frame-open]").setAttribute("aria-label", `Frame: ${fname}`);
  /* how often */
  const sel = artSheet.querySelector("[data-quarters-art-every]");
  if (full || !sel.options.length) sel.innerHTML = ART_EVERY.map((v) => `<option value="${v}">${EVERY_WORDS[v]}</option>`).join("");
  sel.value = art.every;
  /* the pictures */
  if (full) drawGallery();
  const chosen = new Set(art.pieces);
  for (const c of artSheet.querySelectorAll("[data-art-piece]")) c.checked = chosen.has(c.value);
  const n = art.pieces.length;
  artSheet.querySelector("[data-quarters-art-count]").textContent = !n ? "None chosen yet. Choose one or more."
    : n === 1 ? "1 chosen." : `${n} chosen. They take turns in the frame, in the order you chose them.`;
}
function filterGallery() {
  const words = artSheet.querySelector("[data-quarters-art-search]").value;
  let shown = 0;
  for (const g of artSheet.querySelectorAll("[data-art-group]")) {
    let here = 0;
    for (const c of g.querySelectorAll("[data-piece]")) { const ok = !words.trim() || pieceMatches(c.dataset.piece, words); c.hidden = !ok; if (ok) here++; }
    g.hidden = !here;
    shown += here;
  }
  artSheet.querySelector("[data-quarters-art-none]").hidden = shown > 0;
}
const artSay = (msg) => { say(msg); artSheet.querySelector("[data-quarters-art-note]").textContent = msg; };
artSheet.addEventListener("input", (e) => { if (e.target.closest("[data-quarters-art-search]")) filterGallery(); });
artSheet.addEventListener("change", (e) => {
  const p = getActive();
  if (!p) return;
  const art = myArt(p);
  const fr = e.target.closest('input[type=radio][name="quarters-frame"]');
  const ev = e.target.closest("[data-quarters-art-every]");
  const pc = e.target.closest("[data-art-piece]");
  let ok = true, msg = "";
  if (fr) {
    ok = chooseArt({ frame: fr.value }, isPiece);
    msg = `The ${lower(frameById(fr.value).name)} holds your art.`;
  } else if (ev) {
    ok = chooseArt({ every: ev.value }, isPiece);
    msg = ev.value === "never" ? "The first picture you chose stays up." : ev.value === "visit" ? "The art changes on each visit." : `The art changes ${ev.value === "hour" ? "every hour" : "every day"}.`;
  } else if (pc) {
    const id = pc.value;
    if (pc.checked && !art.pieces.includes(id) && art.pieces.length >= ART_MAX) {
      pc.checked = false;
      artSay(`You can choose up to ${ART_MAX} pictures. Clear one to choose another.`);
      return;
    }
    const pieces = pc.checked ? [...art.pieces.filter((x) => x !== id), id] : art.pieces.filter((x) => x !== id);
    ok = chooseArt({ pieces }, isPiece);
    msg = pc.checked ? (pieces.length === 1 ? `${pieceName(id)} hangs on the wall.` : `${pieceName(id)} added. ${pieces.length} pictures take turns in the frame.`)
      : pieces.length ? `${pieceName(id)} taken down.` : "The art place is empty.";
  } else return;
  artSay(ok ? msg : "This browser could not save that. Try again.");
  paint();
});
artSheet.addEventListener("close", () => { const b = opener(`[data-place="${ART_PLACE}"]${artOpenedFrom}`); if (b) b.focus(); });
/* The frames' panel, in place of the pictures; Back, or Escape, returns
   to the Frame button. */
const framesBox = artSheet.querySelector("[data-q-frames]");
function openFrames() {
  
  artSheet.querySelector("[data-q-main]").hidden = true;
  framesBox.hidden = false;
  artSheet.scrollTop = 0;
  framesBox.querySelector(".qframes__title").focus();
  if (artSheet.classList.contains("is-pop")) beside(artSheet, popFrom.get(artSheet));
}
function closeFrames(focus = true) {
  if (framesBox.hidden) return false;
  framesBox.hidden = true;
  artSheet.querySelector("[data-q-main]").hidden = false;
  if (focus) artSheet.querySelector("[data-quarters-art-frame-open]").focus();
  if (artSheet.classList.contains("is-pop")) beside(artSheet, popFrom.get(artSheet));
  return true;
}
artSheet.addEventListener("click", (e) => {
  if (e.target.closest("[data-quarters-art-frame-open]")) openFrames();
  else if (e.target.closest("[data-q-frames-back]")) closeFrames();
});
artSheet.addEventListener("cancel", (ev) => { if (closeFrames()) ev.preventDefault(); });
artSheet.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !framesBox.hidden) { ev.preventDefault(); ev.stopPropagation(); closeFrames(); } });
artSheet.addEventListener("close", () => { artSheet.dataset.panel = ""; closeFrames(false); });

/* ---- Your pet, and the first pet (release 308, WQ9) ----
   The first pet is chosen free, once, when the Hut is built (or at once
   by anyone at the Hut or above): one of the five Standard pets, then its
   name from the site's list. After that, Your pet changes its name, coat,
   bed or home, cloth and collar, each from a list. Nothing is typed, and
   each change is kept as it is made. */
const petDlg = document.getElementById("quarters-pet");
const firstDlg = document.getElementById("quarters-first");
let petWhich = "", firstWhich = "";
const opts = (rows, cur) => rows.map(([v, t]) => `<option value="${htmlEscape(v)}"${v === cur ? " selected" : ""}>${htmlEscape(t)}</option>`).join("");
const fieldHtml = (name, label, html) => `<label class="qpet__field"><span class="qpet__label">${htmlEscape(label)}</span><select class="qart-every__select qpet__select" data-pet-field="${name}">${html}</select></label>`;
function petPicture(animal, look) {
  if (!petArtLoaded()) { loadPetArt().then(() => window.dispatchEvent(new CustomEvent(QUARTERS_EVENT))).catch(() => {}); return ""; }
  const rp = roomPet(animal, look, artClock());
  return rp ? `<svg viewBox="0 0 48 48" width="144" height="144" aria-hidden="true" focusable="false">${rp.body}</svg>` : "";
}
function paintPet() {
  const p = getActive();
  if (!p) return;
  const owned = petsOwned(p);
  if (!owned.length) { petDlg.close(); return; }
  if (!owned.includes(petWhich)) petWhich = petOfThing(placesOf(p, myKeyboards(p), countryWorn(p))[PET_PLACE] || "") ? petOfThing(placesOf(p, myKeyboards(p), countryWorn(p))[PET_PLACE]).id : owned[0];
  const a = petById(petWhich), look = petLookOf(p, petWhich);
  const at = document.activeElement, was = at && petDlg.contains(at) ? at.dataset.petField : "";
  petDlg.querySelector("[data-quarters-pet-pic]").innerHTML = petPicture(petWhich, look);
  petDlg.querySelector("[data-quarters-pet-lead]").textContent = `${look.name} the ${lower(a.name)}. ${a.line}`;
  const fields = [];
  if (owned.length > 1) fields.push(fieldHtml("pet", "Pet", opts(owned.map((id) => [id, petById(id).name]), petWhich)));
  fields.push(fieldHtml("name", "Name", opts(PET_NAMES.map((x) => [x, x]), look.name)));
  fields.push(fieldHtml("coat", "Coat", opts(a.coats, look.coat)));
  fields.push(fieldHtml("home", "Bed or home", opts(homesOf(p, petWhich).map((id) => [id, homeById(id).name]), look.home)));
  fields.push(fieldHtml("cloth", "Cloth", `<optgroup label="Colors">${opts(PET_SOLIDS.map((c) => [c.id, c.name]), look.cloth)}</optgroup><optgroup label="Prints">${opts(PET_PRINTS.map((c) => [c.id, c.name]), look.cloth)}</optgroup>`));
  if (a.collar || a.band) fields.push(fieldHtml("collar", a.band ? "Bandana" : "Collar", opts(PET_COLLARS.map((c) => [c.id, c.name]), look.collar)));
  petDlg.querySelector("[data-quarters-pet-fields]").innerHTML = fields.join("");
  if (was) { const f = petDlg.querySelector(`[data-pet-field="${was}"]`); if (f) f.focus({ preventScroll: true }); }
  const more = PET_ANIMALS.some((x) => !owned.includes(x.id));
  petDlg.querySelector("[data-quarters-pet-foot]").innerHTML = more ? `<a class="btn qsheet__shop" href="/town/depot/#depot-sec-q-pets">Shop pets and homes in the Supply Depot</a>` : "";
}
petDlg.addEventListener("change", (e) => {
  const f = e.target.closest("[data-pet-field]");
  if (!f) return;
  const note = petDlg.querySelector("[data-quarters-pet-note]");
  if (f.dataset.petField === "pet") { petWhich = f.value; note.textContent = ""; paintPet(); return; }
  const ok = choosePetLook(petWhich, { [f.dataset.petField]: f.value });
  const msg = ok ? "Kept." : "This browser could not save that. Try again.";
  say(ok ? "Your pet is kept as you chose." : msg);
  note.textContent = msg;
  paint();
  paintPet();
});
function openPet() { if (sheet.open) sheet.close(); paintPet(); if (!petDlg.open) petDlg.showModal(); }
petDlg.addEventListener("close", () => { const b = opener("[data-quarters-pet-open]") || opener('[data-place="pet"]'); if (b) b.focus(); });

function paintFirst() {
  const p = getActive();
  if (!p) return;
  const grid = firstDlg.querySelector("[data-quarters-first-grid]");
  grid.innerHTML = FIRST_PETS.map((id) => { const a = petById(id); return `<button type="button" class="qcard" data-first-pet="${id}"><span class="qcard__pic qart" aria-hidden="true">${petSvg(`animal-${id}`)}</span><span class="qcard__name">${htmlEscape(a.name)}</span></button>`; }).join("");
  if (firstWhich) {
    const a = petById(firstWhich), nm = firstDlg.querySelector("[data-quarters-first-name]");
    firstDlg.querySelector("[data-quarters-first-pic]").innerHTML = petPicture(firstWhich, {});
    if (!nm.options.length) nm.innerHTML = opts(PET_NAMES.map((x) => [x, x]), petLook({}, firstWhich).name);
    firstDlg.querySelector("[data-quarters-first-title]").textContent = `Name your ${lower(a.name)}`;
  }
  firstDlg.querySelector("[data-first-pick]").hidden = !!firstWhich;
  firstDlg.querySelector("[data-first-name]").hidden = !firstWhich;
}
function openFirst() {
  firstWhich = "";
  firstDlg.querySelector("[data-quarters-first-name]").innerHTML = "";
  if (sheet.open) sheet.close();
  paintFirst();
  if (!firstDlg.open) firstDlg.showModal();
}
firstDlg.addEventListener("click", (e) => {
  const c = e.target.closest("[data-first-pet]");
  if (c) {
    firstWhich = c.dataset.firstPet;
    paintFirst();
    firstDlg.querySelector("[data-quarters-first-title]").focus();
    return;
  }
  if (e.target.closest("[data-quarters-first-choose]")) {
    const name = firstDlg.querySelector("[data-quarters-first-name]").value;
    const a = petById(firstWhich);
    const ok = !!a && chooseFirstPetNow(firstWhich, name);
    if (!ok) { firstDlg.querySelector("[data-quarters-first-note]").textContent = "This browser could not save that. Try again."; return; }
    firstDlg.close();
    say(`${name} the ${lower(a.name)} is yours, free. It is in your pet's bed place.`);
    paint();
  }
});
firstDlg.addEventListener("close", () => { const b = opener("[data-quarters-first-open]") || opener('[data-place="pet"]'); if (b) b.focus(); });
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-quarters-first-open]")) openFirst();
  else if (e.target.closest("[data-quarters-pet-open]")) openPet();
});

/* ---- the card of something not yet yours ----
   The one sheet for every thing (social/item-sheet.js), over the choice
   sheet: the thing large, its name, its grade and price (or the
   achievement that earns it), where it goes, and one way to it. Close,
   or Escape, returns to the grid and to the card pressed. */
function openDetail(d, key) {
  const e = (shown.get(d.id) || new Map()).get(key);
  const core = sheetCore();
  if (!e || !core) return;
  core.show({
    name: e.name, grade: e.earn ? "" : GRADE[e.grade], price: e.earn ? null : e.price,
    priceText: e.earn ? `Earned with ${NEED_NAMES[e.earn] || "an achievement"}` : "",
    where: e.line || "", state: "Not yours yet", pic: e.pic, wide: !!e.scene,
    buttons: [e.earn ? { label: "See achievements", href: "/stats/#achievements" } : { label: "Get it in the Supply Depot", href: `/town/depot/#item-q-${e.key}` }],
  });
}
for (const d of [sheet, look, artSheet]) {
  d.addEventListener("click", (ev) => {
    const see = ev.target.closest("[data-q-see]");
    if (see) openDetail(d, see.dataset.qSee);
  });
}
look.addEventListener("change", (e) => {
  const r = e.target.closest("input[type=radio]");
  if (!r) return;
  const p = getActive(), step = Math.max(1, stepOf(p));
  const ok = lookWhat === "kind" ? chooseKind(r.value) : chooseStyle(step, r.value || null);
  const name = lookWhat === "kind" ? (KIND_LIST.find((k) => k.id === r.value) || {}).name : r.value ? (STYLE_LIST.find((s) => s.id === r.value) || {}).name : "the look it came with";
  const msg = !ok ? "This browser could not save that. Try again." : lookWhat === "kind" ? `Your quarters are the ${name} now, every step kept.` : `Outside: ${name}.`;
  say(msg);
  look.querySelector("[data-quarters-look-note]").textContent = msg;
  paint();
});
look.addEventListener("close", () => { const b = lookWhat && opener(`[data-look="${lookWhat}"]`); if (b) b.focus(); });

if (root) {
  setList(listOn);
  setSpots(spotsHidden);
  let raf = 0;
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  sky = livingSky({ scene, outView, inView, tokens: VARS.light, clock: clockFrom(location.search), onChange: again });
  paint();
  /* A keyboard made with a partner (release 307) is known once the service has told the page. */
  knowPartnerKeyboards().then((count) => { if (count) again(); });
  setView(wantView(), { animate: false, focus: false });
  for (const ev of ["gt:synced", "storage", "gt:picture", QUARTERS_EVENT]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  let width = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (Math.abs(w - width) > 24) { width = w; again(); } }).observe(scene);
}
