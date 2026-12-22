/* The Supply Depot, /you/shop/ (src/you-depot.njk; plans/guerrilla-
   theme.md, items 5 and 6; made again in release 196 by the Depot
   redesign board, the owner's answers B1 to B24 of November 24, 2026,
   notes/decisions-2026-11-24.md). Both builds.

   Release 303 (WQ6): the switch has a third part, Keyboards, between You
   and Quarters (pages/depot-keyboards.js): whole keyboards, bought and
   sold back as gear is and put on the desk of your quarters.

   Release 301 (WQ4; plans/wave-quarters.md, "The four places as one
   system"): a switch of two parts on top, You and Quarters, the one
   shown remembered for the visit (and named by a link's address: an
   address that names a quarters card opens Quarters). Each part is its
   groups in the one order everywhere (You: Head, Face, Neck, Back, Flag,
   Looks; Your picture: Frame, Bandana, Background, Nameplate; Typing:
   Cursor, Effects; Quarters: Furniture, Walls and floors, Outside, Kinds
   and styles, Art frames), a shelf with nothing for sale not shown, and a
   thing pressed opens the one sheet for every thing (social/item-sheet.js).

   Your character large, wearing what you wear, with your GuerillaCoin
   (engine/depot.js, through social/my-outfit.js, which keeps the
   missions seen done) and one line. Then one section a slot, in a fixed
   order, each a shelf that starts closed: opened, a row of cards that
   scrolls sideways, what you do not own first, and See all, which turns
   the row into the whole grid with the slot's items not on sale today
   under it.

   The Depot shows only what is for sale (release 432; the owner,
   December 11, 2026: "I don't want what someone owns to be shown in the
   supply depot"). A thing you buy leaves the shelf and is in Your cache
   (panels/cache.js), where you wear it, place it or sell it back; a link
   to one you own (#item-<id>) goes there. The one place worn gear still
   shows is the picture of you at the top and the try-on in the sheet. A section you open or close stays so in this browser until
   something new goes on sale in it.

   A card tries its item on (social/item-sheet.js); its Buy opens the
   same sheet with Buy ready. Drawings load only as a section opens: each item's
   own file (lib/og/outfit-lazy.js), never the whole catalog's. Drawn
   again after every save of the profile (a run in another tab, a
   sync). */

import { tipButton } from "../util/tip-button.js";
import { getActive } from "../profiles.js";
import { ITEMS, catalogNow, priceOf, owns, ownedIds, itemById, SEASON_NAMES, SEASON_WHEN, FEATS } from "../engine/depot.js";
import { myLedger, buyItem, recordBought, myWorn } from "../social/my-outfit.js";
import { mountItemSheet, sellBackWhereKept } from "../social/item-sheet.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, itemArtLoaded, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { hasPortrait, portraitSvg } from "../util/shop-portrait.js";
import { flagSvg } from "../og/flags.js";
import { byName, flagOfText } from "../engine/countries.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { definePanel } from "./host.js";
import { quartersShown } from "../util/quarters-switch.js";
import { room } from "./quarters-part.js";
import { mountKeyboards, findEntry as findKeyboardEntry } from "./depot-keyboards.js";
import { knowPartnerKeyboards } from "../keyboards/draw.js";

/* site.quarters.shown (put away on December 20, 2026): the room's shelves
   are code of their own, loaded only while the room is shown. With it
   off, the Shop is two parts (You and Keyboards), no "q:" thing is drawn
   in either, and an address that names the room opens You. */
const QUARTERS = quartersShown();
const mountQuarters = (o) => room.mod.mountQuarters(o);
const shelfOf = (x) => room.mod.shelfOf(x);
const findQuartersEntry = (id, p) => room.mod.findEntry(id, p);

/* A panel (panels/host.js): the page's script, pages/depot-page.js, mounts
   it on the page. Everything it adds goes through `scope`, so destroy()
   takes it all away. start() is at the foot. */
let scope = null;

/* With accounts, once the Trading Post has started for this account,
   its coins are the account service's and a purchase or a sale back goes
   through it (social/trade-sync.js). Without accounts, or before, all is
   counted here as it always was. */
const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
let sync = null;
const loadSync = () => (sync ||= import("../social/trade-sync.js").then((m) => { comingLine = m.comingLine; return m; }));
let purse = null;
/* The count kept here first, then the service's own, asked for now and
   whenever the page comes back into view: a purchase or a trade made on
   another device shows at once, without waiting for that device's sync. */
const refresh = () => loadSync().then(async (m) => {
  await m.refreshFromService();
  purse = m.keptPurse();
  paint();
}).catch(() => {});
const balanceNow = () => (purse ? purse.coins : (myLedger() || { balance: 0 }).balance);

let root = null;
const q = (sel) => root.querySelector(sel);
let marks = null;
/* A copy of a mark. A coin's gradient and clip ids are made new for
   each copy, so the cards never put one id on the page twice. */
let copies = 0;
const mark = (name) => {
  const el = marks && marks.content.querySelector(`[data-mark="${name}"]`);
  if (!el) return "";
  const id = `c${++copies}`;
  return el.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
};
const COUNT = new Intl.NumberFormat("en-US");
const n = (v) => COUNT.format(Number(v));
/* The groups, in the order every place shows them (release 301): each a
   title and its shelves. Torso has nothing for sale yet, so it is not
   here; the keyboards have a part of their own; a shelf with nothing in
   it is not shown. */
const GROUPS = [
  { title: "You", slots: ["head", "face", "neck", "back", "flag", "look"] },
  { title: "Your picture", slots: ["frame", "bandana", "background", "nameplate"] },
  { title: "Typing", slots: ["cursor", "effect"] },
];
const HEADS = { head: "Head", face: "Face", neck: "Neck", back: "Back", flag: "Flag", look: "Looks", frame: "Frame", bandana: "Bandana", background: "Background", nameplate: "Nameplate", cursor: "Cursor", effect: "Effects" };
const NOTES = {
  head: "Hats and other gear show on pictures of 96 pixels and up. Four pieces of gear at most, worn at once.",
  face: "Face paint shows on every picture, even small ones.",
  look: "Part of your look, not gear: these never count toward the four.",
  background: "Behind your picture and name, at the head of the You page.",
  cursor: "Your cursor in the typing test.",
  nameplate: "What your name sits on, under your picture on the You page.",
  effect: "Plays once on the results card when you set a new personal best, then holds still. It never moves if your device asks for less motion.",
};

/* The character the cards are drawn on. */
function wearer() {
  const p = getActive();
  const pic = parsePicture(p && p.preferences && p.preferences.picture);
  return pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
}
const drawWorn = async (worn, o = {}) => { await loadDepotItems(worn); return outfitSvgLoaded({ ...wearer(), cut: "head", worn, ...o }); };
/* A thing with a portrait is shown alone, as the thing it is (plans/shop-items.md); the picture beside the shelves shows it worn. */
const drawItem = async (id, o = {}) => { if (hasPortrait(id)) return portraitSvg(id, o.size || 112); await loadDepotItems([id]); return itemArtLoaded(id, { ...wearer(), cut: "head", tight: true, ...o }); };

/* ---- Open and closed (B7) ----
   Every section starts closed; one you open or close stays so in this
   browser, until something new goes on sale in it. */
const OPEN_KEY = "gt:depot-open";
let chosen = {};
const sigOf = (list) => list.map((it) => it.id).join(",");
function remember(slot, open, sig) {
  chosen[slot] = { open: !!open, sig };
  try { localStorage.setItem(OPEN_KEY, JSON.stringify(chosen)); } catch { /* storage off */ }
}
const isOpen = (slot, sig) => !!(chosen[slot] && chosen[slot].sig === sig && chosen[slot].open);
let allOpen = new Set();

/* Coins for testing (plans/test-coins.md): one line in your own ledger,
   only on an account the owner granted some. Made here, so an account
   with none has the page it always had. */
function paintGranted(coins) {
  let el = root.querySelector("[data-depot-granted]");
  if (!coins) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("p");
    el.className = "depot-me__line";
    el.setAttribute("data-depot-granted", "");
    q("[data-depot-balance]").closest("p").after(el);
  }
  el.textContent = `Coins for testing: ${n(coins)}`;
}

/* Coins still on their way, under the balance they are not part of yet
   (release 612b). The words come with trade-sync.js, which the purse
   came from. */
let comingLine = null;
function paintComing() {
  const text = comingNow();
  let el = root.querySelector("[data-depot-coming]");
  if (!text) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("p");
    el.className = "depot-me__line";
    el.setAttribute("data-depot-coming", "");
    q("[data-depot-balance]").closest("p").after(el);
  }
  el.textContent = text;
}

/* ---- The page ---- */
let busy = false;
let drawnMe = "";
function paint() {
  if (!scope || !scope.alive) return;
  const p = getActive();
  const l = myLedger();
  if (!l) return;
  if (purse) l.balance = purse.coins;
  q("[data-depot-balance]").textContent = n(l.balance);
  paintGranted(l.granted);
  paintComing();
  const worn = myWorn(p);
  const w = wearer();
  const key = JSON.stringify([w, worn]);
  if (key !== drawnMe) {
    drawnMe = key;
    drawWorn(worn, { size: 240, seed: "dme" }).then((svg) => { if (drawnMe === key) q("[data-depot-me]").innerHTML = svg; }).catch(() => {});
  }
  /* Only the part on show is drawn; the others are drawn when first shown
     (setPart), so the page's first paint holds one part and no closed
     shelf's cards. */
  ready = true;
  for (const x of PARTS) stale.add(x);
  paintPart(part, p);
  if (flagsDrawn) paintFlags();
}
let ready = false;
const stale = new Set();
function paintPart(which, p) {
  stale.delete(which);
  if (which === "you") paintSections(p);
  else if (which === "keyboards") paintKeyboards(p);
  else if (QUARTERS) paintQuarters(p);
}

/* A card of something for sale: the price and Buy. What you own is not
   here (it is in Your cache). */
function cardHtml(it) {
  const label = it.country ? flagOfText(it.country).replace(/^./, (c) => c.toUpperCase()) : it.name;
  const season = it.season ? `<span class="depot-item__season">${htmlEscape(SEASON_NAMES[it.season])} only</span>` : "";
  const price = priceOf(it);
  const state = `${mark("coin")}<span>${n(price)}</span>`;
  const buy = price != null ? `<button type="button" class="btn btn--small depot-item__buy" data-buy="${htmlEscape(it.id)}" aria-label="Buy ${htmlEscape(label)} for ${n(price)} GuerillaCoin">Buy</button>` : "";
  return `<li class="shelf__item depot-item" id="item-${htmlEscape(it.id)}">`
    + `<button type="button" class="depot-item__btn" data-try="${htmlEscape(it.id)}">`
    + `<span class="depot-item__art" data-art="${htmlEscape(it.id)}" aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape(label)}</span>${season}`
    + `<span class="depot-item__price">${state}</span></button>${buy}</li>`;
}
/* The Flags shelf's first card, with the number of flags still to buy. */
function findFlagMark(left) {
  return mark("find-flag").replace(/(data-flag-count(?:="")?>)[^<]*/, `$1${n(left)} ${left === 1 ? "flag" : "flags"}`);
}
/* Not on sale today, under See all (B8): when each is sold, or how it is
   earned. Pressed, it opens the item sheet, as a card does (release 531). */
const whenOf = (it) => (FEATS[it.id] ? FEATS[it.id].how : it.season ? `Sold ${SEASON_WHEN[it.season]}` : "Not on sale today");
function laterHtml(it) {
  return `<li class="depot-later__item"><button type="button" class="depot-later__btn" data-try="${htmlEscape(it.id)}"><span class="depot-item__art" data-art="${htmlEscape(it.id)}" aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape(it.name)}</span><span class="depot-later__when">${htmlEscape(whenOf(it))}</span></button></li>`;
}

/* The catalog read once for a paint: what is on sale today, what you own
   (one set), and the items of each slot. */
function snapshot(p, now) {
  const sale = new Set(), flagsLeft = { n: 0 };
  const owned = new Set(ownedIds(p));
  for (const it of catalogNow(now)) { sale.add(it.id); if (it.country && !owned.has(it.id)) flagsLeft.n++; }
  const bySlot = new Map();
  for (const it of ITEMS) {
    if (it.country) continue;
    let l = bySlot.get(it.slot);
    if (!l) bySlot.set(it.slot, (l = []));
    l.push(it);
  }
  return { sale, owned, bySlot, flagsLeft: flagsLeft.n };
}
/* A shelf of gear, worked out without drawing anything: its line, and how
   to make its cards when it opens. Nothing here is HTML until then. */
function gearShelf(slot, snap) {
  const all = snap.bySlot.get(slot);
  /* A shelf with nothing in it is not shown (release 301). */
  if (!all || !all.length) return null;
  const sale = all.filter((it) => snap.sale.has(it.id));
  /* Only what is for sale and not yours. */
  const fresh = sale.filter((it) => !snap.owned.has(it.id));
  const later = all.filter((it) => !snap.sale.has(it.id) && !snap.owned.has(it.id));
  const state = !sale.length ? "Nothing on sale today" : !fresh.length ? "Nothing left to buy" : `${n(fresh.length)} on sale`;
  const flag = slot === "flag";
  return {
    slot, head: HEADS[slot], state, sig: sigOf(sale), flag, note: NOTES[slot],
    has: flag || fresh.length > 0, hasLater: later.length > 0,
    key: [state, sigOf(sale), sigOf(fresh), sigOf(later), flag ? snap.flagsLeft : ""].join("#"),
    build: () => ({
      cards: (flag ? `<li class="shelf__item depot-item depot-item--find">${findFlagMark(snap.flagsLeft)}</li>` : "") + fresh.map(cardHtml).join(""),
      later: later.map(laterHtml).join(""),
    }),
  };
}
/* A shelf of keyboards or of quarters (pages/depot-keyboards.js,
   pages/depot-quarters.js give `shown` and `later`). */
function partShelf(s, mod) {
  const ids = (l) => l.map((e) => e.key).join(",");
  return {
    ...s, flag: false, has: s.shown.length > 0, hasLater: s.later.length > 0,
    key: [s.state, s.sig, ids(s.shown), ids(s.later)].join("#"),
    build: () => ({ cards: s.shown.map(mod.cardHtml).join(""), later: s.later.map(mod.laterHtml).join("") }),
  };
}
function paintSections(p) {
  const snap = snapshot(p, new Date());
  const cat = q("[data-depot-catalog]");
  paintShelves(cat, GROUPS.map((g) => ({ title: g.title, shelves: g.slots.map((slot) => gearShelf(slot, snap)).filter(Boolean) })));
}
/* Keyboards, the middle part of the switch (pages/depot-keyboards.js). */
function paintKeyboards(p) {
  const kcat = q("[data-depot-keyboards]");
  if (kcat && keyboards) paintShelves(kcat, [{ title: "Keyboards", shelves: keyboards.sections(p).map((s) => partShelf(s, keyboards)) }]);
}
/* Quarters, the other part of the switch (pages/depot-quarters.js). */
function paintQuarters(p) {
  const qcat = q("[data-depot-quarters]");
  if (qcat && quarters) paintShelves(qcat, [{ title: "Room", shelves: quarters.sections(p).map((s) => partShelf(s, quarters)) }]);
}
/* What was drawn last in each part: its shelves in order, and each
   shelf's key. A paint draws again only the shelves whose key changed (a
   purchase changes one or two), and a closed shelf is drawn without its
   cards: they are made when it opens (ensureBuilt). */
let painted = new Map();
let models = new Map();
function paintShelves(cat, groups) {
  groups = groups.filter((g) => g.shelves.length);
  const had = document.activeElement && cat.contains(document.activeElement) ? document.activeElement : null;
  const ds = had ? had.dataset : {};
  const hadKey = had ? (ds.try ? `[data-try="${ds.try}"]` : ds.buy ? `[data-buy="${ds.buy}"]` : ds.seeQ ? `[data-see-q="${ds.seeQ}"]` : ds.buyQ ? `[data-buy-q="${ds.buyQ}"]` : ds.seeK ? `[data-see-k="${ds.seeK}"]` : ds.buyK ? `[data-buy-k="${ds.buyK}"]` : had.closest("details") ? `#${had.closest("details").id} > summary` : "") : "";
  const wear = JSON.stringify(wearer());
  const structure = groups.map((g) => `${g.title}:${g.shelves.map((x) => x.slot).join()}`).join("|");
  const prev = painted.get(cat);
  const live = new Set([...cat.querySelectorAll(".depot-sec[open]")].map((d) => d.dataset.slot));
  const changed = [];
  for (const g of groups) for (const sh of g.shelves) models.set(sh.slot, sh);
  if (!prev || prev.structure !== structure) {
    cat.innerHTML = groups.map((g) => groupHtml(g.title, g.shelves.map((sh) => sectionHtml(sh, live.has(sh.slot))).join(""))).join("");
    const keys = new Map();
    for (const g of groups) for (const sh of g.shelves) { keys.set(sh.slot, sh.key + wear); changed.push(sh.slot); }
    painted.set(cat, { structure, keys });
  } else {
    for (const g of groups) for (const sh of g.shelves) {
      const key = sh.key + wear;
      if (prev.keys.get(sh.slot) === key) continue;
      prev.keys.set(sh.slot, key);
      const old = document.getElementById(`depot-sec-${sh.slot}`);
      const tpl = document.createElement("template");
      tpl.innerHTML = sectionHtml(sh, !!(old && old.open));
      if (old) old.replaceWith(tpl.content.firstElementChild);
      changed.push(sh.slot);
    }
  }
  if (!cat.closest("[hidden]")) for (const slot of changed) { const d = document.getElementById(`depot-sec-${slot}`); if (d && d.open) fillSection(d); }
  if (had && !had.isConnected && hadKey) { const again = root.querySelector(hadKey); if (again) again.focus(); }
}
/* The cards of a shelf drawn closed, made as it opens. */
function ensureBuilt(d) {
  if (d.dataset.built !== "0") return;
  const sh = models.get(d.dataset.slot);
  if (!sh) return;
  d.dataset.built = "1";
  const { cards, later } = sh.build();
  const row = d.querySelector("[data-shelf-row]");
  if (row) row.innerHTML = cards;
  const list = d.querySelector(".depot-later__list");
  if (list) list.innerHTML = later;
}
/* A group: its title, then its shelves. */
function groupHtml(title, shelves) {
  if (!shelves) return "";
  const id = `depot-group-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return `<section class="depot-group" aria-labelledby="${id}"><h2 class="depot-group__title" id="${id}">${htmlEscape(title)}</h2><div class="depot-group__shelves">${shelves}</div></section>`;
}
/* One shelf, closed or open: its title and count, its row of cards,
   See all, and what is not on sale today under it. A shelf opens in
   place, so its row shows a chevron down, and up while it is open. */
function sectionHtml(sh, liveOpen = false) {
  const { slot, head, state, sig, flag } = sh;
  const open = liveOpen || isOpen(slot, sig) || openNow === slot;
  const wide = allOpen.has(slot);
  const { cards, later } = open ? sh.build() : { cards: "", later: "" };
  const seeAll = flag
    ? `<button type="button" class="shelf__all depot-sec__all" data-opens="depot-flags" data-depot-flags-open>See all</button>`
    : `<button type="button" class="shelf__all depot-sec__all" data-see-all aria-expanded="${wide}" aria-controls="depot-row-${slot}">${wide ? "Show less" : "See all"}</button>`;
  return `<details class="depot-sec${wide ? " depot-sec--all" : ""}" id="depot-sec-${slot}" data-slot="${slot}" data-sig="${htmlEscape(sig)}" data-was="${+open}" data-built="${+open}"${open ? " open" : ""}>`
    + `<summary class="depot-sec__sum"><span class="depot-sec__words"><h3 class="depot-sec__title" id="depot-${slot}-h">${htmlEscape(head)}</h3><span class="depot-sec__state">${state}</span></span>`
    + `<span class="depot-sec__chev" aria-hidden="true">${icon("chevron-down")}</span></summary>`
    + `<div class="depot-sec__body">`
    + (sh.has ? `<div class="depot-sec__tools">${sh.note ? tipButton(sh.note, `About ${head}`) : ""}<span class="shelf__arrows" data-shelf-arrows hidden><button type="button" class="shelf__arrow" data-shelf-step="-1" tabindex="-1" aria-hidden="true" aria-label="Back">${icon("chevron-left")}</button><button type="button" class="shelf__arrow" data-shelf-step="1" tabindex="-1" aria-hidden="true" aria-label="More">${icon("chevron-right")}</button></span>${seeAll}</div>`
      + `<ul class="shelf__row depot-row" id="depot-row-${slot}" data-shelf-row data-calm-content aria-labelledby="depot-${slot}-h">${cards}</ul>` : "")
    + (sh.hasLater && !flag ? `<div class="depot-later" data-later${wide ? "" : " hidden"}><h4 class="glist__title">Not on sale today</h4><ul class="depot-later__list" data-calm-content>${later}</ul></div>` : "")
    + `</div></details>`;
}
let openNow = "";
let quarters = null;
let keyboards = null;

/* A section's drawings, loaded as it opens (only its items' own files),
   and kept once drawn. */
let drawn = new Map();
async function fillSection(d) {
  ensureBuilt(d);
  if (d.dataset.slot.startsWith("q-")) { if (quarters) await quarters.fill(d); arrowsFor(d); return; }
  if (d.dataset.slot.startsWith("k-")) { if (keyboards) await keyboards.fill(d); arrowsFor(d); return; }
  const spans = [...d.querySelectorAll("[data-art]")].filter((s) => !s.closest("[hidden]"));
  const w = JSON.stringify(wearer());
  const ids = [...new Set(spans.map((s) => s.dataset.art))].filter((id) => !hasPortrait(id));
  try { await loadDepotItems(ids); } catch { /* a drawing that fails to load stays empty */ }
  for (const s of spans) {
    const id = s.dataset.art, k = `${w}|${id}`;
    /* A portrait is drawn once for each place it stands, so no two on a page share an id. */
    if (hasPortrait(id)) { if (!s.querySelector("svg.shop-art")) { const svg = await portraitSvg(id, 112); if (s.isConnected && svg) s.innerHTML = svg; } continue; }
    if (!drawn.has(k)) drawn.set(k, itemArtLoaded(id, { ...wearer(), cut: "head", size: 112, seed: `dp${id}`, tight: true }));
    if (s.isConnected) s.innerHTML = drawn.get(k);
  }
  arrowsFor(d);
}

/* The arrows on a computer with a mouse (as the Library's shelves). */
const FINE = typeof matchMedia === "function" ? matchMedia("(hover: hover) and (pointer: fine)") : null;
function arrowsFor(d) {
  const box = d.querySelector("[data-shelf-arrows]"), row = d.querySelector("[data-shelf-row]");
  if (!box || !row || !FINE || !FINE.matches) return;
  const [back, more] = box.querySelectorAll("[data-shelf-step]");
  const set = () => {
    const room = d.classList.contains("depot-sec--all") ? 0 : row.scrollWidth - row.clientWidth;
    back.disabled = row.scrollLeft <= 1;
    more.disabled = row.scrollLeft >= room - 1;
    box.hidden = room <= 1;
  };
  scope.on(row, "scroll", () => requestAnimationFrame(set), { passive: true });
  set();
}

function wireCatalogs() {
  for (const cat of root.querySelectorAll("[data-depot-catalog], [data-depot-keyboards], [data-depot-quarters]")) {
  scope.on(cat, "toggle", (e) => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement)) return;
    if (d.open) fillSection(d);
    /* Only a change from how it was drawn is the person's own choice. */
    if (String(+d.open) !== d.dataset.was) { d.dataset.was = String(+d.open); remember(d.dataset.slot, d.open, d.dataset.sig || ""); }
  }, true);
  scope.on(cat, "click", (e) => {
    const step = e.target.closest("[data-shelf-step]");
    if (step && !step.disabled) {
      const row = step.closest("details").querySelector("[data-shelf-row]");
      const card = row.querySelector(".shelf__item");
      const w = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || "0") : 160;
      row.scrollBy({ left: Number(step.dataset.shelfStep) * Math.max(1, Math.floor((row.clientWidth + 1) / w)) * w });
      return;
    }
    const all = e.target.closest("[data-see-all]");
    if (all) {
      const d = all.closest("details");
      const slot = d.dataset.slot;
      const wide = !allOpen.has(slot);
      if (wide) allOpen.add(slot); else allOpen.delete(slot);
      d.classList.toggle("depot-sec--all", wide);
      all.setAttribute("aria-expanded", String(wide));
      all.textContent = wide ? "Show less" : "See all";
      const later = d.querySelector("[data-later]");
      if (later) later.hidden = !wide;
      fillSection(d);
      return;
    }
  });
  /* A card in the keyboard's reach is brought wholly into view. */
  scope.on(cat, "focusin", (e) => {
    const li = e.target.closest && e.target.closest(".shelf__item");
    const row = li && li.parentElement;
    if (!row || row.closest(".depot-sec--all")) return;
    const r = li.getBoundingClientRect(), b = row.getBoundingClientRect(), pad = 12;
    if (r.left < b.left + pad) row.scrollBy({ left: r.left - b.left - pad });
    else if (r.right > b.right - pad) row.scrollBy({ left: r.right - b.right + pad });
  });
}
}

/* ---- Country flags (release flags; plans/guerrilla-theme.md, "Country
   flags") ----
   Every place in ISO 3166-1 (engine/countries.js), in a sheet: a search
   box, then rows by first letter, each the flag's drawing from the flags'
   sprites (lib/og/flags.js), its name, and Buy. A flag you own is not listed (it is in Your cache). Every flag costs the same, which the sheet says once
   above the list and each Buy says to a screen reader, so no row repeats
   a price. Drawn on the sheet's first opening, so the Depot itself loads
   no flag. */
let flagsSheet = null;
let flagsDrawn = false;
/* Letters as a person reads them: "Å" is an A, "Côte" matches "cote". */
const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/* The countries by name, with their folded names, made once. */
let flagNames = null;
const namesOf = () => (flagNames ||= byName().map(([cc, name]) => { const key = fold(name); return { cc, name, key, letter: key.charAt(0).toUpperCase() }; }));
/* The list is made in slices (a screenful at once, the rest as the browser
   is idle), so opening the sheet never holds the page for the whole 249.
   `flagsBuilt` says what the list on the page holds: the search it was made
   for, and whether every row is there. A paint for the same search takes
   away the rows now owned and leaves the rest as they are. */
let flagsBuilt = null;
let flagsTicket = 0;
const FIRST_ROWS = 12, SLICE_ROWS = 20, ALL_AT_ONCE = 60;
function flagRowHtml(f, it, balance) {
  const price = priceOf(it);
  const what = flagOfText(f.cc);
  return `<li class="glist__row depot-flag" id="item-${htmlEscape(it.id)}">`
    + flagSvg(f.cc, { cls: "depot-flag__img", w: 32, h: 24 }).replace("<use href=", "<use data-href=")
    + `<span class="glist__label">${htmlEscape(f.name)}</span>`
    + `<button type="button" class="btn btn--small depot-flag__buy" data-buy="${htmlEscape(it.id)}" aria-label="Buy ${htmlEscape(what)} for ${n(price)} GuerillaCoin"${balance < price ? " data-short" : ""}>Buy</button></li>`;
}
/* A row's flag is drawn as the row comes into view, as its image once
   loaded (loading="lazy"): drawing every flag of the sheet at once from
   the sprites held a slow phone for close to a second. */
let flagSeen = null;
function drawFlagsInView(box) {
  const uses = box.querySelectorAll(".depot-flag__img use[data-href]");
  if (typeof IntersectionObserver !== "function") {
    for (const u of uses) { u.setAttribute("href", u.dataset.href); delete u.dataset.href; }
    return;
  }
  if (!flagSeen) {
    flagSeen = new IntersectionObserver((seen) => {
      for (const e of seen) {
        if (!e.isIntersecting) continue;
        const u = e.target.querySelector("use[data-href]");
        if (u) { u.setAttribute("href", u.dataset.href); delete u.dataset.href; }
        flagSeen.unobserve(e.target);
      }
    }, { rootMargin: "200px 0px" });
  }
  for (const u of uses) flagSeen.observe(u.parentNode);
}
function paintFlags() {
  if (!flagsSheet) return;
  flagsDrawn = true;
  const p = getActive();
  const balance = balanceNow();
  const box = flagsSheet.querySelector("[data-depot-flags-list]");
  const term = fold(flagsSheet.querySelector("[data-depot-flags-search]").value.trim());
  const own = new Set(ownedIds(p));
  const sale = new Map();
  for (const it of catalogNow(new Date())) if (it.country && !own.has(it.id)) sale.set(it.country, it);
  const shown = namesOf().filter((f) => sale.has(f.cc) && (!term || f.key.includes(term)));
  const st = flagsSheet.querySelector("[data-depot-flags-status]");
  const all = sale.size;
  st.textContent = !all ? "Nothing left to buy."
    : !term ? `${n(all)} flags, A to Z.`
    : shown.length ? `${n(shown.length)} of ${n(all)} ${shown.length === 1 ? "flag matches" : "flags match"}.`
    : "No country or territory has that name. Try a shorter part of it.";
  const ticket = ++flagsTicket;
  if (flagsBuilt && flagsBuilt.term === term && flagsBuilt.done) {
    /* The same list, after a purchase: take away what is now yours. */
    const keep = new Set(shown.map((f) => sale.get(f.cc).id));
    for (const li of box.querySelectorAll(".depot-flag")) if (!keep.has(li.id.replace(/^item-/, ""))) li.remove();
    for (const g of box.querySelectorAll(".depot-flags__group")) if (!g.querySelector(".depot-flag")) g.remove();
    /* Every flag costs the same, so one price tells which Buy is out of reach. */
    const cost = priceOf(sale.values().next().value);
    for (const b of box.querySelectorAll(".depot-flag__buy")) b.toggleAttribute("data-short", balance < cost);
    return;
  }
  const focusId = document.activeElement && box.contains(document.activeElement) ? document.activeElement.closest(".depot-flag") && document.activeElement.closest(".depot-flag").id : "";
  const letters = new Map();
  for (const f of shown) {
    if (!letters.has(f.letter)) letters.set(f.letter, []);
    letters.get(f.letter).push(f);
  }
  const groups = [...letters];
  box.innerHTML = "";
  box.setAttribute("aria-busy", "true");
  const state = (flagsBuilt = { term, done: false });
  let at = 0;
  const slice = (budget) => {
    let html = "", rows = 0;
    while (at < groups.length && rows < budget) {
      const [L, list] = groups[at++];
      html += `<section class="glist__group depot-flags__group" aria-labelledby="depot-flags-${L}">`
        + `<h3 class="glist__title" id="depot-flags-${L}">${L}</h3><ul class="glist__rows">`
        + list.map((f) => flagRowHtml(f, sale.get(f.cc), balance)).join("") + `</ul></section>`;
      rows += list.length;
    }
    box.insertAdjacentHTML("beforeend", html);
    drawFlagsInView(box);
    if (focusId) { const again = document.getElementById(focusId); const b = again && again.querySelector("button, a"); if (b) b.focus(); }
  };
  const next = () => {
    if (ticket !== flagsTicket) return;
    slice(SLICE_ROWS);
    if (at < groups.length) { scope.later(next, 0); return; }
    state.done = true;
    box.removeAttribute("aria-busy");
  };
  /* A short list (most searches) is made whole at once; the full one a
     screenful first. */
  slice(shown.length <= ALL_AT_ONCE ? Infinity : FIRST_ROWS);
  if (at < groups.length) scope.later(next, 0);
  else { state.done = true; box.removeAttribute("aria-busy"); }
}
function wireFlags() {
  if (!flagsSheet) return;
  /* The sheet opens first and its rows are made in the next task, so the press is never held for both. */
  scope.on(root, "click", (e) => { if (e.target.closest("[data-depot-flags-open]") && !flagsDrawn) { flagsDrawn = true; scope.later(paintFlags, 0); } });
  scope.on(flagsSheet.querySelector("[data-depot-flags-search]"), "input", paintFlags);
}

/* ---- Trying on, buying and selling back (social/item-sheet.js) ---- */
let status = null;
function say(text) { status.textContent = text; status.hidden = !text; }

/* Signed in, the purse may not be known yet: it is asked for first, so a
   purchase is never written in this browser alone (release 612b). Null
   when it is settled, or the refusal. */
async function knowPurse(waiting) {
  if (!ACCOUNTS || purse) return null;
  let w;
  try { w = await (await loadSync()).whereCoinsAre(waiting); } catch { w = { where: "unknown", text: "The account service could not be reached. Check the connection and try again." }; }
  if (w.where === "service") purse = w.purse;
  return w.where === "unknown" ? { ok: false, reason: "service", text: w.text } : null;
}
async function buyVia(it, { waiting } = {}) {
  const no = await knowPurse(waiting);
  if (no) return no;
  if (purse) {
    /* The service checks the purchase; this browser keeps the item. */
    try {
      const api = await import("../net/trade-api.js");
      try {
        const v = await api.buyTrade(it.id);
        (await loadSync()).fold(v);
        purse = (await loadSync()).keptPurse();
        recordBought(it.id, priceOf(it));
        return { ok: true, balance: v.coins };
      } catch (e) {
        return { ok: false, reason: e && e.code === "short" ? "short" : e && e.code === "not_sold" ? "not-sold" : "service", text: api.tradeErrorText(e) };
      }
    } catch { return { ok: false, reason: "service", text: "The account service could not be reached. Check the connection and try again." }; }
  }
  const r = buyItem(it.id);
  return { ok: r.ok, reason: r.reason, balance: r.balance != null ? r.balance : balanceNow() };
}
async function sellVia(it) {
  const r = await sellBackWhereKept(it);
  if (purse) purse = (await loadSync()).keptPurse();
  return r;
}
let sheet = null;
/* A thing bought leaves its shelf, so the card that was pressed is gone
   when the sheet closes. Where the focus goes then is worked out when the
   card is pressed: the next card's button in its row, else the one
   before, else the shelf's own title (the flags sheet: the next flag,
   else the search box). */
let after = null;
const pressSel = (b) => {
  const d = b.dataset;
  const k = ["try", "buy", "seeQ", "buyQ", "seeK", "buyK"].find((x) => d[x] != null);
  return k ? `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(d[k])}"]` : "";
};
function rememberPress(b) {
  const li = b.closest("li");
  const self = pressSel(b);
  after = null;
  if (!li || !self) return;
  const flag = li.classList.contains("depot-flag");
  const pick = (el) => (el ? (flag ? el.querySelector("[data-buy]") : b.classList.contains("depot-item__buy") ? el.querySelector(".depot-item__buy") : el.querySelector(".depot-item__btn:not(.depot-item__btn--find)")) : null);
  const near = [li.nextElementSibling, li.previousElementSibling].map(pick).filter(Boolean).map(pressSel).filter(Boolean);
  const d = li.closest("details");
  after = { self, next: near, fallback: flag ? "[data-depot-flags-search]" : d && d.id ? `#${d.id} > summary` : "" };
}
function settleFocus() {
  const a = after;
  after = null;
  if (!a || !root || root.querySelector(a.self)) return;
  for (const sel of [...a.next, a.fallback]) {
    const el = sel && root.querySelector(sel);
    if (el) { el.focus(); return; }
  }
}
const sheetClosed = () => { openNow = ""; paint(); settleFocus(); };
const comingNow = () => (purse && comingLine ? comingLine(purse) : "");
const sheetSpec = () => ({
  comingNow,
  art: (id, o) => drawItem(id, o),
  picture: (worn, o) => drawWorn(worn, o),
  balanceNow, buyVia, sellVia, say,
  keepOut: true,
  onChange: () => paint(),
  onClose: sheetClosed,
});
function wireSheet() {
  sheet = mountItemSheet(sheetSpec());
  scope.add(() => { if (sheet && sheet.core && sheet.core.open) sheet.core.close(); });
  scope.on(root, "click", (e) => {
    const b = e.target.closest("[data-try], [data-buy], [data-see-q], [data-buy-q], [data-see-k], [data-buy-k]");
    if (!b || !sheet) return;
    const d = b.closest("details");
    if (d) openNow = d.dataset.slot;
    rememberPress(b);
    if (b.dataset.seeQ || b.dataset.buyQ || b.dataset.seeK || b.dataset.buyK) return;
    sheet.tryIt(b.dataset.try || b.dataset.buy, !!b.dataset.buy);
  });
}

/* ---- Quarters (plans/quarters.md; the owner, November 29, 2026) ----
   Things, kinds and styles for your quarters, in sections of their own
   under the Gear (pages/depot-quarters.js); a link to one of them, such
   as /you/shop/#depot-sec-q-kind from Your quarters, opens it. */
const mountQuartersHere = () => mountQuarters({
  signal: scope.signal,
  balanceNow, purse: () => purse, knowPurse, loadSync, say, mark,
  sell: (key) => sellVia({ id: key }),
  onBought: async () => { if (purse) purse = (await loadSync()).keptPurse(); paint(); },
  onClose: sheetClosed,
});
/* ---- Keyboards (release 303, WQ6; plans/keyboards.md) ----
   Whole keyboards in the Keyboards part (pages/depot-keyboards.js), bought
   and sold back by the gear's own roads. */
const mountKeyboardsHere = () => mountKeyboards({
  signal: scope.signal,
  balanceNow, say, mark,
  buy: (it, o) => buyVia(it, o),
  sell: (it) => sellVia(it),
  onBought: async () => { if (purse) purse = (await loadSync()).keptPurse(); paint(); },
  onClose: sheetClosed,
});
/* Keyboards made with partners (release 307, WQ8): in a build with
   accounts, the list is read now and the shelf appears when it is here;
   with accounts off, nothing is asked and nothing shows. */
/* ---- The switch (release 301, a third part in release 303) ----
   You, Keyboards and Quarters. The one shown is kept for the visit
   (sessionStorage, shared with Your cache) and an address that names
   something in a part opens it: #item-q-kind-tree, #depot-sec-q-kind and
   #quarters are Quarters; #item-keyboard-form-60 and #depot-sec-k-boards
   are Keyboards; #you and the gear's own are You. */
const PART_KEY = "tt:thing-part";
const PARTS = QUARTERS ? ["you", "keyboards", "quarters"] : ["you", "keyboards"];
const partOfHash = (h) => (/^#(item-q-|depot-sec-q-|quarters$)/.test(h) ? (QUARTERS ? "quarters" : "you") : /^#(item-keyboard-|depot-sec-k-|keyboards$)/.test(h) ? "keyboards" : /^#(item-|depot-sec-|you$)/.test(h) ? "you" : "");
let part = "you";
function setPart(next) {
  part = PARTS.includes(next) ? next : "you";
  try { sessionStorage.setItem(PART_KEY, part); } catch { /* storage off */ }
  if (!root) return;
  for (const b of root.querySelectorAll("[data-part]")) b.setAttribute("aria-pressed", String(b.dataset.part === part));
  for (const pnl of root.querySelectorAll("[data-depot-panel]")) pnl.hidden = pnl.dataset.depotPanel !== part;
  /* A part not drawn yet (or left behind by a change) is drawn now. */
  if (ready && stale.has(part)) paintPart(part, getActive());
  for (const d of root.querySelectorAll(".depot-sec[open]")) if (!d.closest("[hidden]")) fillSection(d);
}
/* A link to something you own (#item-<id>, #item-q-<key>) goes to Your
   cache, which is where it is now. */
function ownedAddress(hash) {
  const m = /^#item-([a-z0-9-]+)$/.exec(hash);
  if (!m) return "";
  const id = m[1], p = getActive();
  if (id.startsWith("q-")) { if (!QUARTERS) return ""; const e = findQuartersEntry(id.slice(2), p); return e && e.mine ? `/you/items/#${id}` : ""; }
  if (id.startsWith("keyboard-")) { const e = findKeyboardEntry(id, p); return e && e.mine ? `/you/items/#${id}` : ""; }
  return owns(p, id) ? `/you/items/#${id}` : "";
}
/* The shelf a card's id belongs to: a quarters thing's, a keyboard's, or
   the gear's slot. */
function shelfOfCard(id) {
  const p = getActive();
  if (id.startsWith("q-")) { if (!QUARTERS) return ""; const e = findQuartersEntry(id.slice(2), p); return e ? e.slot : ""; }
  const k = findKeyboardEntry(id, p);
  if (k) return k.slot;
  const it = itemById(id);
  return it && !it.country ? it.slot : "";
}
function openFromHash(hash) {
  const mineAt = location.pathname.startsWith("/you/shop") ? ownedAddress(hash) : "";
  if (mineAt) { location.replace(mineAt); return; }
  const want = partOfHash(hash);
  if (want && want !== part) setPart(want);
  /* A card of its own, as /you/shop/#item-q-kind-tree from a quarters
     card not yet yours (release 230), or a gear item's, as
     /you/shop/#item-band-woodland from the list of coins earned and
     spent (release 349): its shelf opens, and the card comes into view
     with the focus on it. */
  /* Cards are made as a shelf opens, so open the card's shelf first. */
  if (/^#item-[a-z0-9-]+$/.test(hash)) {
    const slot = shelfOfCard(hash.slice(6));
    const shelf = slot ? document.getElementById(`depot-sec-${slot}`) : null;
    if (shelf) { shelf.open = true; openNow = slot; ensureBuilt(shelf); }
  }
  const card = /^#item-[a-z0-9-]+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
  if (card) {
    const sec = card.closest("details");
    if (sec) { sec.open = true; openNow = sec.dataset.slot; }
    card.scrollIntoView({ block: "center", inline: "center" });
    const b = card.querySelector("button");
    if (b) {
      b.focus({ preventScroll: true });
      /* The browser's own jump to the address's card, once the page has
         loaded, clears the focus when the card itself cannot take it
         (Chromium does). Put it back once, unless the person has pressed
         somewhere in the meantime. */
      const t0 = performance.now();
      let pressed = false;
      scope.on(document, "pointerdown", () => { pressed = true; }, { once: true, capture: true });
      scope.on(b, "blur", () => scope.later(() => {
        const btn = document.getElementById(card.id)?.querySelector("button");
        if (!pressed && performance.now() - t0 < 3000 && btn && (!document.activeElement || document.activeElement === document.body)) btn.focus({ preventScroll: true });
      }, 0), { once: true });
    }
    return;
  }
  /* A shelf, by its old or its new name: #depot-sec-q-kind opens the shelf of kinds and styles. */
  const m = /^#depot-sec-(q-[a-z0-9-]+|k-[a-z0-9-]+|[a-z0-9]+)$/.exec(hash);
  if (m && !QUARTERS && m[1].startsWith("q-")) return;
  const d = m ? document.getElementById(`depot-sec-${m[1].startsWith("q-") ? shelfOf(m[1]) : m[1]}`) : null;
  if (!d || !(d instanceof HTMLDetailsElement)) return;
  d.open = true;
  ensureBuilt(d);
  d.scrollIntoView({ block: "start" });
}

/* ---- The left column (release 239) ----
   From 1024 px it stays under the header while the shelves scroll
   (profile.css). Taller than the window, it would hide its own foot, so
   it scrolls with the page instead. */
function wireSide() {
  const side = root.querySelector("[data-depot-side]");
  if (side && typeof ResizeObserver === "function") {
    const fit = () => {
      const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
      side.toggleAttribute("data-unstuck", side.offsetHeight + head + 16 > window.innerHeight);
    };
    scope.observe(new ResizeObserver(fit)).observe(side);
    scope.on(window, "resize", fit, { passive: true });
  }
}

/* The panel: paints and wires everything inside `root`. Options: part
   ("you", "keyboards" or "quarters", the part shown first), hash (the
   address's fragment, which names a part, a shelf or a card to open).
   The api has openHash(hash), for the page's hashchange. */
function start(el, opts, sc) {
  scope = sc;
  root = el;
  marks = document.getElementById("depot-marks");
  flagsSheet = document.getElementById("depot-flags");
  status = document.getElementById("depot-status");
  sync = null; purse = null; copies = 0; busy = false; drawnMe = ""; flagsDrawn = false;
  openNow = ""; quarters = null; keyboards = null; drawn = new Map(); allOpen = new Set();
  painted = new Map(); models = new Map(); stale.clear(); ready = false; flagsBuilt = null; flagsTicket++;
  chosen = {};
  try { chosen = JSON.parse(localStorage.getItem(OPEN_KEY) || "{}") || {}; } catch { chosen = {}; }
  scope.add(() => { if (root === el) { root = null; sheet = null; } });
  const hash = opts.hash || "";

  if (ACCOUNTS) {
    loadSync().then((m) => { purse = m.keptPurse(); if (purse) paint(); }).catch(() => {});
    refresh();
    scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  }
  wireCatalogs();
  wireFlags();
  wireSheet();
  quarters = QUARTERS ? mountQuartersHere() : null;
  keyboards = mountKeyboardsHere();
  knowPartnerKeyboards().then((count) => { if (count && scope.alive) paint(); });

  part = "you";
  try { const was = sessionStorage.getItem(PART_KEY); part = PARTS.includes(was) ? was : "you"; } catch { /* storage off */ }
  part = partOfHash(hash) || (PARTS.includes(opts.part) ? opts.part : part);
  scope.on(root, "click", (e) => { const b = e.target.closest("[data-part]"); if (b) { setPart(b.dataset.part); } });
  setPart(part);
  wireSide();

  const draw = () => paint();
  draw();
  openFromHash(hash);
  let raf = 0;
  const again = () => { if (!raf && !(sheet && sheet.open)) raf = scope.frame(() => { raf = 0; draw(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture"]) scope.on(window, ev, again);
  scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  return { openHash: openFromHash };
}

export const mount = definePanel({ root: "[data-depot]", start });
