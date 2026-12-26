/* The Shop, /you/shop/ (src/you-depot.njk), in both builds, with its
   goods in view (it replaces the closed shelves of release 196 and the
   sheet the country flags were found in).

   On the left, or on top on a phone, the stage: your character wearing
   what you wear, and your coins. Once it has scrolled away on a phone, a
   slim bar under the header keeps the two in sight.

   Then one line of controls: the parts (You, Typing, Keyboards), Show
   (everything, within your coins, a grade, or the holidays), and Find by
   name, which searches every part at once, the flags among them.

   Then the shelves, all open. Each shows its first six cards, in a row
   that moves sideways below 1024 px, and a button that shows them all in
   place. A card is one button: the drawing, the name, the grade in words and the
   price, with how many more coins it takes when it is out of reach. It
   opens the one sheet for every thing (social/item-sheet.js). First come
   what is within your coins, one of each kind, and the holiday's own
   shelf while it is on, with its dates; last, what is earned and never
   sold, with how. A shelf with nothing for sale is not shown.

   The Shop shows only what is for sale (release 432; the owner, December
   11, 2026): a thing you buy leaves its shelf and is in Your items, and a
   link to one you own goes there. The one exception is the sheet right
   after a purchase, which offers Wear it.

   A card's drawing is made only as it comes near the window, one at a
   time, so a phone is never held. The keyboards' shelves are
   panels/depot-keyboards.js's, and the room's, while it is shown,
   panels/depot-quarters.js's. */

import { DYE_SOURCES } from "../og/dye.js";
import { getActive } from "../profiles.js";
import { ITEMS, PRICES, GRADE_NAMES, SEASON_NAMES, SEASON_WHEN, FEATS, catalogNow, inSeason, priceOf, owns, ownedIds, itemById, tryOn } from "../engine/depot.js";
import { myLedger, buyItem, recordBought, myWorn, setWorn } from "../social/my-outfit.js";
import { mountItemSheet, sellBackWhereKept } from "../social/item-sheet.js";
import { buyRows, ledgerHtml } from "../social/ledger.js";
import { parsePicture } from "../og/picture.js";
/* The picture a person shows: the one chosen, or the one their profile draws (social/my-picture.js). */
import { shownPicture } from "../social/my-picture.js";
import { myHeadSvg } from "../social/my-look.js";
import { loadDepotItems } from "../og/outfit-lazy.js";
import { portraitSvg } from "../util/shop-portrait.js";
import { byName, flagOfText } from "../engine/countries.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { definePanel } from "./host.js";
import { quartersShown } from "../util/quarters-switch.js";
import { room } from "./quarters-part.js";
import { mountKeyboards, findEntry as findKeyboardEntry } from "./depot-keyboards.js";
import { knowPartnerKeyboards, portraitSvg as keyboardPortrait } from "../keyboards/draw.js";


/* site.quarters.shown (put away on December 20, 2026): the room's shelves
   are code of their own, loaded only while the room is shown. With it
   off, the Shop is three parts (You, Typing and Keyboards), no "q:" thing
   is drawn in any, and an address that names the room opens You. */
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
/* The shelves of each part, in order: a slot and its name. The country
   flags are a shelf of their own, after the camp flags. */
const SHELVES = {
  you: [["head", "Head"], ["face", "Face"], ["neck", "Neck"], ["back", "Back"], ["flag", "Flag"], ["country", "Country flags"], ["look", "Looks"], ["frame", "Frame"], ["bandana", "Colors and bandanas"], ["background", "Background"], ["nameplate", "Nameplate"]],
  typing: [["cursor", "Cursor"], ["effect", "Effects"]],
};
const COUNTRY_NOTE = "Every country and territory in ISO 3166-1. A flag says nothing about where you live.";

/* The character the cards are drawn on. */
function wearer() {
  const p = getActive();
  const pic = parsePicture(shownPicture(p));
  return pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
}
/* Drawn on you, as every page draws you (social/my-look.js). */
const drawWorn = async (worn, o = {}) => { await loadDepotItems(worn); return myHeadSvg(getActive(), worn, o); };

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

/* ---- What is on the shelves ---- */
const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
/* One thing for sale, or earned: the same few fields for gear and for a
   keyboard. `on` is whether it can be bought today. */
const gearEntry = (it, sale) => ({ key: it.id, name: it.country ? cap(flagOfText(it.country).replace(/^the /, "")) : it.name, grade: it.grade, price: priceOf(it), season: it.season || "", on: sale.has(it.id), earn: FEATS[it.id] ? FEATS[it.id].how : "", slot: it.country ? "country" : it.slot === "color" ? "bandana" : it.slot, kb: false });
/* Colors and bandanas share one shelf (the coordinating session in the owner's place, December 26, 2026): a solid bandana is a color already, and the page gains no height. The colors stand first, then the solid bandanas, then the patterned ones. */
const SOLID_BANDS = new Set(DYE_SOURCES.filter((id) => id.startsWith("band-")));
const bandRank = (e) => (e.key.startsWith("color-") ? 0 : SOLID_BANDS.has(e.key) ? 1 : 2);
const kbEntry = (e, slot) => ({ key: e.key, name: e.name, grade: e.grade, price: PRICES[e.grade] ?? null, season: "", on: !e.earn, earn: e.earn || "", slot, kb: true });

/* Everything in the Shop that is not yours, by part, read once a paint. */
function stock(p) {
  const sale = new Set(catalogNow(new Date()).map((it) => it.id));
  const own = new Set(ownedIds(p));
  const flags = new Map();
  const by = { you: [], typing: [], keyboards: [] };
  for (const it of ITEMS) {
    if (it.slot === "keyboard" || own.has(it.id)) continue;
    const e = gearEntry(it, sale);
    if (it.country) flags.set(it.country, e);
    else (SHELVES.typing.some(([s]) => s === it.slot) ? by.typing : by.you).push(e);
  }
  /* On its own shelf a flag is named by its country alone. */
  for (const [cc, short] of byName()) if (flags.has(cc)) by.you.push({ ...flags.get(cc), short });
  const kbShelves = keyboards ? keyboards.sections(p) : [];
  for (const s of kbShelves) for (const e of [...s.shown, ...s.later]) by.keyboards.push(kbEntry(e, s.slot));
  return { by, kbShelves, owned: own, all: [...by.you, ...by.typing, ...by.keyboards] };
}
const SEASONS = Object.keys(SEASON_NAMES);
const soldWhen = (s) => `Sold ${SEASON_WHEN[s]}, every year.`;
/* Does this thing pass Show? */
const PASS = {
  all: (e) => e.on,
  coins: (e, bal) => e.on && e.price <= bal,
  standard: (e) => e.on && e.grade === "standard",
  rare: (e) => e.on && e.grade === "rare",
  unique: (e) => e.on && e.grade === "unique",
};
/* One of each kind in turn, so what is within your coins is a mix. */
function mixed(list, count) {
  const piles = new Map();
  for (const e of list) { if (!piles.has(e.slot)) piles.set(e.slot, []); piles.get(e.slot).push(e); }
  const out = [];
  for (let k = 0; out.length < count && [...piles.values()].some((x) => x[k]); k++) for (const x of piles.values()) if (x[k] && out.length < count) out.push(x[k]);
  return out;
}
/* The shelves to draw for a part: { id, head, sub, list, named (its cards
   carry their own ids; a thing has one named card), all (more is one
   press away, under Show) }. */
/* A shelf every part has (what is within your coins, a holiday's) takes
   the part's name after You, so no id is on the page twice. */
const shelfIn = (which, id) => (which === "you" ? id : `${id}-${which}`);
function shelvesFor(which, st, bal) {
  const mine = st.by[which];
  const bySeason = (list) => SEASONS.map((s) => ({ id: shelfIn(which, `season-${s}`), on: inSeason(s, new Date()), head: SEASON_NAMES[s], sub: soldWhen(s), list: list.filter((e) => e.season === s) }));
  if (show === "holiday") return bySeason(mine).filter((x) => x.list.length).sort((a, b) => Number(b.on) - Number(a.on)).map((x) => ({ ...x, named: true }));
  const pass = PASS[show] || PASS.all;
  const out = [];
  if (show === "all") {
    const near = mine.filter((e) => e.on && e.price <= bal);
    out.push({ id: shelfIn(which, "near"), head: "Within your coins", list: mixed(near, PER_SHELF), all: near.length > PER_SHELF });
    out.push(...bySeason(mine.filter((e) => e.on)));
  }
  const slots = which === "keyboards" ? st.kbShelves.map((s) => [s.slot, s.head]) : SHELVES[which];
  for (const [slot, head] of slots) {
    const list = mine.filter((e) => e.slot === slot && pass(e, bal));
    if (slot === "bandana") list.sort((a, b) => bandRank(a) - bandRank(b));
    out.push({ id: slot, head, sub: slot === "country" ? COUNTRY_NOTE : "", list, named: true, count: true });
  }
  if (show === "all") out.push({ id: `earned-${which}`, head: "Earned, never sold", list: mine.filter((e) => e.earn), named: true });
  return out.filter((x) => x.list.length);
}
/* Found by name, in every part: every word typed is in it. "Cote" finds
   "Côte". */
const fold = (t) => String(t).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const folded = new Map();
const matches = (name, words) => { let t = folded.get(name); if (t == null) folded.set(name, t = fold(name)); return words.every((w) => t.includes(w)); };

/* ---- Drawing them ---- */
/* A shelf shows this many until it is asked for the rest: a row of six on
   a computer, and below that one row that moves sideways (profile.css). */
const PER_SHELF = 6;
/* A card: one button, read out as the name, the grade, the price and, when
   it is out of reach, how many more coins it takes. */
function cardHtml(e, bal, named) {
  const short = e.price > bal ? e.price - bal : 0;
  const foot = e.on ? `<span class="depot-item__price">${mark("coin")}<span>${n(e.price)}</span></span>${short ? `<span class="depot-item__short">${n(short)} more</span>` : ""}`
    : `<span class="depot-item__short">${htmlEscape(e.earn || cap(SEASON_WHEN[e.season] || "Not on sale today"))}</span>`;
  return `<li class="depot-item"${named ? ` id="item-${htmlEscape(e.key)}"` : ""}><button type="button" class="depot-item__btn" ${e.kb ? "data-see-k" : "data-try"}="${htmlEscape(e.key)}" aria-haspopup="dialog">`
    + `<span class="depot-item__art" data-art="${htmlEscape(e.key)}"${e.kb ? " data-kb-art" : ""} aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape((named && e.short) || e.name)}</span> <span class="depot-item__grade">${GRADE_NAMES[e.grade] || ""}</span> ${foot}</button></li>`;
}
/* A long shelf (the flags) goes in a slice at a time, a frame between, so
   no press is held. */
const SLICE = 12;
function shelfHtml(sh, bal) {
  const open = allOpen.has(sh.id);
  const list = open ? sh.list.slice(0, SLICE) : sh.list.slice(0, PER_SHELF);
  return `<section class="depot-sec${sh.all || sh.list.length > PER_SHELF ? " depot-sec--long" : ""}" id="depot-sec-${sh.id}" data-slot="${sh.id}" aria-labelledby="depot-${sh.id}-h">`
    + `<h2 class="depot-sec__title" id="depot-${sh.id}-h" tabindex="-1">${htmlEscape(sh.head)}${sh.count ? ` <span class="depot-sec__count">${n(sh.list.length)}</span>` : ""}</h2>`
    + (sh.sub ? `<p class="depot-sec__sub">${htmlEscape(sh.sub)}</p>` : "")
    + `<ul class="depot-row" id="depot-row-${sh.id}"${open ? " data-open" : ""} data-calm-content>${list.map((e) => cardHtml(e, bal, sh.named)).join("")}</ul>`
    + (sh.all ? `<button type="button" class="depot-sec__all" data-show-near><span>All<span class="visually-hidden"> within your coins</span></span>${icon("chevron-right")}</button>`
      : sh.list.length > PER_SHELF ? `<button type="button" class="depot-sec__all" data-shelf-all="${sh.id}" aria-expanded="${open}" aria-controls="depot-row-${sh.id}"><span>${allText(sh, open)}</span>${icon("chevron-down")}</button>` : "")
    + `</section>`;
}
let ticket = 0;
/* The rest of each long shelf that is open, in slices. `whole` makes them
   now, for a link that names a card in one. */
function fillRest(cat, shelves, bal, whole = false) {
  const mine = ++ticket;
  for (const sh of shelves) {
    if (!allOpen.has(sh.id)) continue;
    let at = cat.querySelector(`#depot-row-${CSS.escape(sh.id)}`).children.length;
    if (at >= sh.list.length) continue;
    const next = () => {
      const row = cat.querySelector(`#depot-row-${CSS.escape(sh.id)}`);
      if (mine !== ticket || !row) return;
      const t = document.createElement("template");
      t.innerHTML = sh.list.slice(at, whole ? undefined : at + SLICE).map((e) => cardHtml(e, bal, sh.named)).join("");
      const made = [...t.content.children];
      row.append(t.content);
      made.forEach(watchArt);
      at = whole ? sh.list.length : at + SLICE;
      if (at < sh.list.length) scope.frame(() => scope.later(next, 0));
    };
    if (whole) next(); else scope.later(next, 0);
  }
}
/* A drawing is made as its card comes near the window, one a task, and
   kept when the shelf is drawn again. */
let near = null, waiting = [], drawing = false;
function watchArt(host) {
  for (const el of host.querySelectorAll("[data-art]:not([data-drawn])")) if (near) near.observe(el); else wantArt(el);
}
/* With a card that comes near, the rest of its row, which may stand out
   of sight to the side. */
const rowOf = (el) => { const row = el.closest(".depot-row:not([data-open])"); return row ? row.querySelectorAll("[data-art]:not([data-drawn])") : [el]; };
function wantArt(el) {
  waiting.push(el);
  if (drawing) return;
  drawing = true;
  const step = async () => {
    const x = waiting.shift();
    if (!x) { drawing = false; return; }
    if (x.isConnected && !x.dataset.drawn) {
      x.dataset.drawn = "1";
      const svg = await (x.dataset.kbArt != null ? keyboardPortrait(x.dataset.art, 112) : portraitSvg(x.dataset.art, 112)).catch(() => "");
      if (svg && x.isConnected) { x.setAttribute("translate", "no"); x.innerHTML = svg; }
    }
    if (scope && scope.alive) scope.later(step, 0);
  };
  scope.later(step, 0);
}

/* ---- The page ---- */
let drawnMe = "", part = "you", show = "all", term = "";
let allOpen = new Set();
let painted = new Map();
let quarters = null, keyboards = null;
function paint() {
  if (!scope || !scope.alive) return;
  const p = getActive();
  const l = myLedger();
  if (!l) return;
  const bal = purse ? purse.coins : l.balance;
  for (const el of root.querySelectorAll("[data-depot-balance]")) el.textContent = n(bal);
  paintComing();
  paintGranted(l.granted);
  const worn = stageWorn(p), key = JSON.stringify([wearer(), worn]);
  if (key !== drawnMe) {
    drawnMe = key;
    drawWorn(worn, { size: 240, seed: "dme" }).then((svg) => { if (drawnMe === key) q("[data-depot-me]").innerHTML = svg; }).catch(() => {});
    drawWorn(worn, { size: 96, seed: "dbar" }).then((svg) => { if (drawnMe === key) q("[data-depot-bar-pic]").innerHTML = svg; }).catch(() => {});
  }
  paintStage(bal);
  goods = stock(p);
  paintGoods(p, bal);
}
/* The shelves alone, after a press or a letter typed here, when nothing
   owned or earned has changed: the profile is not counted again. */
let goods = null;
const repaint = () => { if (scope && scope.alive && goods) paintGoods(getActive(), balanceNow()); };
/* Which part is on show, or the finding's list. */
function showPart(finding) {
  for (const pnl of root.querySelectorAll("[data-depot-panel]")) pnl.hidden = pnl.dataset.depotPanel !== (finding ? "find" : part);
  for (const b of root.querySelectorAll("[data-part]")) b.setAttribute("aria-pressed", String(!finding && b.dataset.part === part));
}
/* The part on show, or what was found. Only what changed is drawn again. */
function paintGoods(p, bal, whole = false) {
  const words = fold(term).split(/\s+/).filter(Boolean);
  const finding = words.length > 0;
  showPart(finding);
  const st = goods;
  const say = q("[data-depot-found]");
  if (finding) {
    const list = st.all.filter((e) => matches(e.name, words));
    const mine = [...st.owned].map(itemById).filter((it) => it && matches(it.country ? flagOfText(it.country) : it.name, words));
    say.textContent = list.length ? `${n(list.length)} ${list.length === 1 ? "thing" : "things"} found.`
      : mine.length ? `You own ${mine.length === 1 ? (mine[0].country ? flagOfText(mine[0].country) : `the ${mine[0].name}`) : "those"} already. See Your items.`
      : "Nothing in the Shop has that name. Try a shorter part of it.";
    allOpen.add("found");
    draw(q("[data-depot-find-list]"), list.length ? [{ id: "found", head: "Found", list: list.map((e) => ({ ...e, short: "" })), named: true }] : [], bal);
    return;
  }
  say.textContent = "";
  allOpen.delete("found");
  if (part === "quarters") { paintQuarters(p); return; }
  const cat = q(`[data-depot-panel="${part}"] .depot-catalog`);
  const shelves = shelvesFor(part, st, bal);
  draw(cat, shelves, bal, whole);
  /* A word to a newcomer on how coins come; and, when nothing is left to
     buy, or nothing passes Show, that said plainly. */
  const cheapest = Math.min(...Object.values(PRICES).filter(Boolean));
  q("[data-depot-new]").hidden = st.owned.size > 0 || bal >= cheapest;
  const left = st.all.some((e) => e.on), here = st.by[part].some((e) => e.on);
  const none = q("[data-depot-none]");
  none.textContent = !left ? "You own everything the Shop sells today. Your coins keep."
    : show === "all" ? (here ? "" : "You own everything on these shelves.")
    : shelves.length ? "" : show === "coins" ? `Nothing here is within your ${n(bal)} coins yet.` : "Nothing here to show. Choose Everything to see the rest.";
  none.hidden = !none.textContent;
}
/* A part's shelves go on the page one at a time, the first at once, so a
   slow phone is never held. What is still to come is put in place at once
   when the shelves are drawn again, or a link names a card. */
const toCome = new WeakMap();
function lay(cat, shelves, bal, arts, whole) {
  let at = 0;
  const put = (k) => {
    const t = document.createElement("template");
    t.innerHTML = shelves.slice(at, at + k).map((sh) => shelfHtml(sh, bal)).join("");
    at += k;
    keepArts(t.content, arts);
    cat.append(t.content);
    watchArt(cat);
  };
  const all = () => { toCome.delete(cat); if (at < shelves.length) put(shelves.length); };
  const next = () => { if (toCome.get(cat) !== all) return; put(1); if (at < shelves.length) scope.later(next, 0); else all(); };
  cat.textContent = "";
  if (whole) { all(); return; }
  toCome.set(cat, all);
  next();
}
/* A shelf opened, or closed, in place. */
function turn(sec, sh, bal) {
  const open = allOpen.has(sh.id), row = sec.querySelector(".depot-row"), b = sec.querySelector("[data-shelf-all]");
  row.toggleAttribute("data-open", open);
  while (!open && row.children.length > PER_SHELF) row.lastElementChild.remove();
  if (b) { b.setAttribute("aria-expanded", String(open)); b.firstElementChild.textContent = allText(sh, open); }
}
const allText = (sh, open) => (open ? "Show fewer" : `All ${n(sh.list.length)}`);
/* A drawing made before goes on its new card. */
function keepArts(host, arts) {
  for (const el of host.querySelectorAll("[data-art]:not([data-drawn])")) { const svg = arts.get(el.dataset.art); if (svg) { arts.delete(el.dataset.art); el.dataset.drawn = "1"; el.append(svg); } }
}
function draw(cat, shelves, bal, whole = false) {
  const keys = shelves.map((s) => JSON.stringify([s.id, bal, s.list.map((e) => e.key + (e.on ? "" : "-"))])), open = shelves.map((s) => allOpen.has(s.id));
  const was = painted.get(cat), same = !!was && was.ids.join() === shelves.map((s) => s.id).join();
  if (same && keys.every((k, i) => k === was.keys[i] && open[i] === was.open[i])) { if (whole) { toCome.get(cat)?.(); fillRest(cat, shelves, bal, true); } return; }
  toCome.get(cat)?.();
  painted.set(cat, { keys, open, ids: shelves.map((s) => s.id) });
  /* Only opened or closed: the cards on the page stay where they are, and
     the button keeps the focus. */
  if (same && keys.every((k, i) => k === was.keys[i])) {
    shelves.forEach((sh, i) => { if (open[i] !== was.open[i]) turn(cat.children[i], sh, bal); });
    fillRest(cat, shelves, bal, whole);
    return;
  }
  const a = document.activeElement;
  const had = a && cat.contains(a) ? selOf(a) : "";
  const arts = new Map(), going = same ? shelves.flatMap((_, i) => (keys[i] === was.keys[i] && open[i] === was.open[i] ? [] : [cat.children[i]])) : [cat];
  for (const el of going.flatMap((x) => [...x.querySelectorAll("[data-drawn]")])) if (el.firstElementChild && !arts.has(el.dataset.art)) arts.set(el.dataset.art, el.firstElementChild);
  /* The same shelves in the same order: only those that changed are drawn
     again, so opening one costs no more than that one. */
  if (same) shelves.forEach((sh, i) => { if (keys[i] !== was.keys[i] || open[i] !== was.open[i]) { const t = document.createElement("template"); t.innerHTML = shelfHtml(sh, bal); cat.children[i].replaceWith(t.content); } });
  else lay(cat, shelves, bal, arts, whole || !!had || shelves.some((sh) => allOpen.has(sh.id)));
  if (same) { keepArts(cat, arts); watchArt(cat); }
  fillRest(cat, shelves, bal, whole);
  if (had) cat.querySelector(had)?.focus({ preventScroll: true });
}
/* The room's shelves, while the room is shown: panels/depot-quarters.js
   makes their cards and draws them. */
function paintQuarters(p) {
  const cat = q("[data-depot-quarters]");
  if (!cat || !quarters) return;
  const secs = quarters.sections(p).filter((s) => s.shown.length || s.later.length);
  const key = JSON.stringify(secs.map((s) => [s.slot, s.shown.map((e) => e.key), s.later.map((e) => e.key)]));
  if (painted.get(cat) === key) return;
  painted.set(cat, key);
  cat.innerHTML = secs.map((s) => `<section class="depot-sec" id="depot-sec-${s.slot}" data-slot="${s.slot}" aria-labelledby="depot-${s.slot}-h"><h2 class="depot-sec__title" id="depot-${s.slot}-h" tabindex="-1">${htmlEscape(s.head)} <span class="depot-sec__count">${n(s.shown.length)}</span></h2>`
    + `<ul class="depot-row" data-calm-content>${s.shown.map(quarters.cardHtml).join("")}</ul>${s.later.length ? `<ul class="depot-later__list" data-calm-content>${s.later.map(quarters.laterHtml).join("")}</ul>` : ""}</section>`).join("");
  for (const d of cat.querySelectorAll(".depot-sec")) quarters.fill(d);
}
const selOf = (el) => {
  const d = el.dataset, k = ["try", "seeK", "seeQ", "buyQ", "shelfAll", "showNear"].find((x) => d[x] != null);
  if (!k) return el.id ? `#${CSS.escape(el.id)}` : "";
  return `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}${d[k] ? `="${CSS.escape(d[k])}"` : ""}]`;
};

function wireGoods() {
  scope.on(root, "click", (e) => {
    const all = e.target.closest("[data-shelf-all]");
    if (all) {
      const id = all.dataset.shelfAll, open = !allOpen.has(id);
      if (open) allOpen.add(id); else allOpen.delete(id);
      all.setAttribute("aria-expanded", String(open));
      /* The first card that was not there takes the focus; closed again, the
         shelf's title comes back into view. The press, the cards and the
         focus are a task each, so a slow phone is never held. */
      scope.later(() => {
        repaint();
        scope.later(() => {
          const sec = document.getElementById(`depot-sec-${id}`);
          if (!sec) return;
          if (open) sec.querySelectorAll(".depot-item__btn")[PER_SHELF]?.focus();
          else sec.querySelector(".depot-sec__title").scrollIntoView({ block: "nearest" });
        }, 0);
      }, 0);
      return;
    }
    if (e.target.closest("[data-show-near]")) { setShow("coins"); q("#depot-show").focus(); }
  });
  const find = q("#depot-find");
  let typed = 0;
  scope.on(find, "input", () => { const mine = ++typed; scope.later(() => { if (mine === typed) { term = find.value; repaint(); } }, 80); });
  scope.on(q("#depot-show"), "change", (e) => setShow(e.target.value));
}
function setShow(v) {
  show = v === "holiday" || PASS[v] ? v : "all";
  q("#depot-show").value = show;
  allOpen = new Set();
  paint();
}
function clearFind() { term = ""; const f = q("#depot-find"); if (f) f.value = ""; }

/* On a phone, once the picture and the coins have scrolled away, a slim
   bar under the header keeps them in sight. */
function wireBar() {
  const bar = q("[data-depot-bar]"), side = q(".depot-me");
  if (!bar || !side || typeof IntersectionObserver !== "function") return;
  scope.observe(new IntersectionObserver(([e]) => { bar.toggleAttribute("data-on", !e.isIntersecting && e.boundingClientRect.top < 0); }, { rootMargin: "-64px 0px 0px" })).observe(side);
}

/* ---- Trying on, buying and selling back (social/item-sheet.js) ---- */
let status = null;
/* A line said while the item's sheet shows the same thing is for the ear
   alone: shown above the shelves it pushed them down 62 px behind the
   sheet (plans/motion-2.md, section 4, Buying). */
function say(text, heard = false) {
  status.classList.toggle("visually-hidden", !!(heard && text));
  status.textContent = text;
  status.hidden = !text;
}

/* Signed in, the purse may not be known yet: it is asked for first, so a
   purchase is never written in this browser alone (release 612b). Null
   when it is settled, or the refusal. */
async function knowPurse(waiting) {
  if (!ACCOUNTS || purse) return null;
  let w;
  try { w = await (await loadSync()).whereCoinsAre(waiting); } catch { w = { where: "unknown", text: "The service could not be reached. Check your connection and try again." }; }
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
    } catch { return { ok: false, reason: "service", text: "The service could not be reached. Check your connection and try again." }; }
  }
  const r = buyItem(it.id);
  return { ok: r.ok, reason: r.reason, balance: r.balance != null ? r.balance : balanceNow() };
}
async function sellVia(it) {
  const r = await sellBackWhereKept(it);
  if (purse) purse = (await loadSync()).keptPurse();
  return r;
}

/* ---- Trying on ----
   The picture is the stage: a thing kept on from its sheet stays there,
   with what you wear, so several can be tried together and bought at once.
   What is tried is kept while the page is open and nowhere else, and
   nothing you wear changes until you choose it. */
let tried = [], done = null, buying = false, trouble = "";
/* `list` over what is worn, by the wearing rules (engine/depot.js tryOn). */
function outfitWith(p, list) {
  const own = [...ownedIds(p), ...list];
  return list.reduce((worn, id) => tryOn(worn, id, own).worn, myWorn(p));
}
function stageWorn(p = getActive()) {
  tried = tried.filter((id) => !owns(p, id));
  return outfitWith(p, [...tried, ...(done ? done.ids : [])]);
}
const stage = {
  worn: () => stageWorn(), ids: () => tried, has: (id) => tried.includes(id),
  keep(id) {
    done = null; trouble = "";
    const p = getActive(), worn = tryOn(stageWorn(p), id, [...ownedIds(p), ...tried]).worn;
    tried = [...tried.filter((x) => x !== id && worn.includes(x)), id];
    say(`Trying on ${listed(tried.map(nameIn))}.`);
    paint();
  },
  drop(id) { tried = tried.filter((x) => x !== id); say(tried.length ? `Trying on ${listed(tried.map(nameIn))}.` : "Your picture is as it was."); paint(); },
};
const nameIn = (id) => { const it = itemById(id); return it.country ? flagOfText(it.country) : `the ${it.name.replace(/^./, (c) => c.toLowerCase())}`; };
const listed = (xs) => (xs.length > 2 ? `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}` : xs.join(" and "));
const allOf = (k) => (k === 2 ? "both" : `all ${k}`);
function paintStage(bal) {
  const box = q("[data-depot-try]"), open = tried.length > 0 || !!done;
  q("[data-depot-me]").toggleAttribute("data-trying", tried.length > 0);
  const chip = q("[data-depot-bar-try]");
  if (chip) { chip.hidden = !open; chip.textContent = !open ? "" : tried.length ? `Trying on ${tried.length}` : "Bought"; }
  box.hidden = !open;
  if (!open) return;
  q("[data-try-title]").textContent = done ? "Bought" : "Trying on";
  q("[data-try-list]").innerHTML = (done ? done.ids : tried).map((id) => {
    const it = itemById(id), name = it.country ? cap(flagOfText(it.country).replace(/^the /, "")) : it.name;
    return `<div class="ledger__row depot-try__row"><dt class="depot-try__name">${htmlEscape(name)}</dt>${done ? "" : `<dd>${mark("coin")}<span>${n(priceOf(it))}</span></dd><dd class="depot-try__do"><button type="button" class="depot-try__off" data-try-off="${htmlEscape(id)}" aria-label="Take off ${htmlEscape(nameIn(id))}">${icon("x")}</button></dd>`}</div>`;
  }).join("");
  const total = tried.reduce((a, id) => a + priceOf(itemById(id)), 0), coin = () => mark("coin");
  /* What it comes to: a total for several, then what you have and what is left. */
  q("[data-try-sum]").innerHTML = done ? ledgerHtml([{ label: "You have", coins: bal, last: true }], coin, { rule: done.ids.length > 0 }) : ledgerHtml(buyRows(total, bal, tried.length > 1 ? "Total" : ""), coin, { rule: true });
  q("[data-try-line]").textContent = trouble;
  q("[data-try-line]").hidden = !trouble;
  const k = done ? done.ids.length : tried.length;
  q("[data-try-buttons]").innerHTML = done ? (done.ids.length ? `<button type="button" class="btn btn--primary" data-try-act="wear">Wear ${k === 1 ? "it" : "them"}</button><button type="button" class="btn" data-try-act="done">Done</button>` : `<button type="button" class="btn" data-try-act="done">Done</button>`)
    : `${total > bal ? `<a class="btn btn--primary" href="/you/missions/">Earn coins</a>` : `<button type="button" class="btn btn--primary" data-try-act="buy"${buying ? " disabled" : ""}>Buy${k === 1 ? "" : ` ${allOf(k)}`}</button>`}<button type="button" class="btn" data-try-act="clear">Take ${k === 1 ? "it" : "them"} off</button>`;
}
/* Bought one after another by the one road, so a purchase that cannot be
   made stops the rest and spends nothing more. */
async function buyTried() {
  if (buying) return;
  buying = true; trouble = "";
  paintStage(balanceNow());
  const want = [...tried], got = [];
  let bad = null;
  for (const id of want) {
    const r = await buyVia(itemById(id));
    if (!r.ok) { bad = { id, r }; break; }
    got.push(id);
  }
  buying = false;
  if (!scope || !scope.alive) return;
  tried = want.filter((id) => !got.includes(id));
  const bal = balanceNow();
  const why = bad ? ` ${cap(nameIn(bad.id))} was not bought${bad.r.reason === "short" ? ": there are not enough coins" : ""}.${bad.r.text ? ` ${bad.r.text}` : ""}` : "";
  trouble = why.trim();
  if (got.length && !bad) done = { ids: got };
  say(`${got.length ? `Bought ${listed(got.map(nameIn))}. You have ${n(bal)} coins.` : ""}${why}`.trim());
  paint();
  focusStage();
}
const focusStage = () => { const el = q("[data-try-buttons] .btn"); if (el) el.focus(); };
function wireStage() {
  scope.on(q("[data-depot-try]"), "click", (e) => {
    const off = e.target.closest("[data-try-off]"), b = e.target.closest("[data-try-act]");
    if (off) { stage.drop(off.dataset.tryOff); (q("[data-try-off]") || q("#depot-show")).focus(); return; }
    if (!b) return;
    const act = b.dataset.tryAct;
    if (act === "buy") { buyTried(); return; }
    if (act === "wear") {
      const ids = done.ids, ok = setWorn(outfitWith(getActive(), ids));
      trouble = ok ? "" : "This browser could not save that. Try again.";
      say(ok ? `Wearing ${listed(ids.map(nameIn))}.` : trouble);
      if (!ok) { paint(); return; }
    }
    if (act === "clear") { tried = []; say("Your picture is as it was."); }
    done = null; trouble = "";
    paint();
    q("#depot-show").focus({ preventScroll: true });
  });
}

let sheet = null;
/* A thing bought leaves its shelf, so the card that was pressed is gone
   when the sheet closes. Where the focus goes then is worked out when the
   card is pressed: the next card in its shelf, else the one before, else
   the shelf's own title. */
let after = null;
function rememberPress(b) {
  const li = b.closest("li"), sec = b.closest(".depot-sec");
  after = null;
  if (!li || !sec) return;
  const near2 = [li.nextElementSibling, li.previousElementSibling].map((x) => x && x.querySelector("button")).filter(Boolean).map(selOf);
  after = { sec: `#${CSS.escape(sec.id)}`, self: selOf(b), next: near2 };
}
function settleFocus() {
  const a = after;
  after = null;
  if (!a || !root || root.querySelector(`${a.sec} ${a.self}`)) return;
  for (const sel of [...a.next.map((x) => `${a.sec} ${x}`), `${a.sec} .depot-sec__title`, "#depot-show"]) {
    const el = root.querySelector(sel);
    if (el) { el.focus(); return; }
  }
}
const sheetClosed = () => { paint(); settleFocus(); };
const comingNow = () => (purse && comingLine ? comingLine(purse) : "");
/* A thing alone, as the thing it is (plans/shop-items.md). */
const drawItem = (id, o = {}) => portraitSvg(id, o.size || 112);
const sheetSpec = () => ({
  comingNow,
  art: (id, o) => drawItem(id, o),
  picture: (worn, o) => drawWorn(worn, o),
  balanceNow, buyVia, sellVia, say,
  keepOut: true, stage,
  onChange: () => paint(),
  onClose: sheetClosed,
});
function wireSheet() {
  sheet = mountItemSheet(sheetSpec());
  wireStage();
  scope.add(() => { if (sheet && sheet.core && sheet.core.open) sheet.core.close(); });
  scope.on(root, "click", (e) => {
    const b = e.target.closest("[data-try], [data-see-q], [data-buy-q], [data-see-k]");
    if (!b || !sheet) return;
    rememberPress(b);
    if (b.dataset.try) sheet.tryIt(b.dataset.try);
  });
}

const sheetCtx = () => ({
  signal: scope.signal,
  balanceNow, say, mark,
  onBought: async () => { if (purse) purse = (await loadSync()).keptPurse(); paint(); },
  onClose: sheetClosed,
});
/* The room's things (panels/depot-quarters.js), while the room is shown. */
const mountQuartersHere = () => mountQuarters({ ...sheetCtx(), purse: () => purse, knowPurse, loadSync, sell: (key) => sellVia({ id: key }) });
/* Whole keyboards and their parts (panels/depot-keyboards.js), bought and
   sold back by the gear's own roads. */
const mountKeyboardsHere = () => mountKeyboards({ ...sheetCtx(), buy: (it, o) => buyVia(it, o), sell: (it) => sellVia(it) });

/* ---- The parts ----
   You, Typing and Keyboards (and Room while it is shown). The one shown
   is kept for the visit (sessionStorage, shared with Your items), and an
   address that names something in a part opens it: #item-cursor-brass and
   #typing are Typing; #item-keyboard-form-60, #depot-sec-k-boards and
   #keyboards are Keyboards; #you and the rest of the gear's are You. */
const PART_KEY = "tt:thing-part";
const PARTS = QUARTERS ? ["you", "typing", "keyboards", "quarters"] : ["you", "typing", "keyboards"];
const partOfHash = (h) => (/^#(item-q-|depot-sec-q-|quarters$)/.test(h) ? (QUARTERS ? "quarters" : "you")
  : /^#(item-(cursor|effect)-|depot-sec-(cursor|effect)$|typing$)/.test(h) ? "typing"
  : /^#(item-keyboard-|depot-sec-k-|keyboards$)/.test(h) ? "keyboards" : /^#(item-|depot-sec-|you$)/.test(h) ? "you" : "");
function setPart(next) {
  part = PARTS.includes(next) ? next : "you";
  try { sessionStorage.setItem(PART_KEY, part); } catch { /* storage off */ }
}
/* A link to something you own (#item-<id>, #item-q-<key>) goes to Your
   items, which is where it is now. */
function ownedAddress(hash) {
  const m = /^#item-([a-z0-9-]+)$/.exec(hash);
  if (!m) return "";
  const id = m[1], p = getActive();
  if (id.startsWith("q-")) { if (!QUARTERS) return ""; const e = findQuartersEntry(id.slice(2), p); return e && e.mine ? `/you/items/#${id}` : ""; }
  return owns(p, id) ? `/you/items/#${id}` : "";
}
/* The shelf a card's id belongs to. */
function shelfOfCard(id) {
  const p = getActive();
  if (id.startsWith("q-")) { const e = QUARTERS ? findQuartersEntry(id.slice(2), p) : null; return e ? e.slot : ""; }
  const k = findKeyboardEntry(id, p);
  if (k) return k.earn ? "earned-keyboards" : k.slot;
  const it = itemById(id);
  if (!it) return "";
  return FEATS[id] ? `earned-${it.slot === "effect" || it.slot === "cursor" ? "typing" : "you"}` : it.country ? "country" : it.slot;
}
function openFromHash(hash) {
  const mineAt = location.pathname.startsWith("/you/shop") ? ownedAddress(hash) : "";
  if (mineAt) { location.replace(mineAt); return; }
  const want = partOfHash(hash);
  if (!want) return;
  setPart(want);
  clearFind();
  const id = (/^#item-([a-z0-9-]+)$/.exec(hash) || [])[1];
  const it = id ? itemById(id) : null;
  /* Out of season, a thing stands on its holiday's shelf. */
  setShow(it && it.season && !inSeason(it.season, new Date()) ? "holiday" : "all");
  if (id) {
    allOpen.add(show === "holiday" ? shelfIn(part, `season-${it.season}`) : shelfOfCard(id));
    const p = getActive();
    paintGoods(p, balanceNow(), true);
    const b = document.getElementById(`item-${id}`)?.querySelector("button");
    if (!b) return;
    b.scrollIntoView({ block: "center" });
    b.focus({ preventScroll: true });
    /* The browser's own jump to the address's card, once the page has
       loaded, clears the focus when the card itself cannot take it
       (Chromium does). Put it back once, unless the person has pressed
       somewhere in the meantime. */
    const t0 = performance.now();
    let pressed = false;
    scope.on(document, "pointerdown", () => { pressed = true; }, { once: true, capture: true });
    scope.on(b, "blur", () => scope.later(() => {
      const again = document.getElementById(`item-${id}`)?.querySelector("button");
      if (!pressed && performance.now() - t0 < 3000 && again && (!document.activeElement || document.activeElement === document.body)) again.focus({ preventScroll: true });
    }, 0), { once: true });
    return;
  }
  /* A shelf, by its old or its new name: #depot-sec-q-kind opens the shelf of kinds and styles. */
  const m = /^#depot-sec-(q-[a-z0-9-]+|k-[a-z0-9-]+|[a-z0-9]+)$/.exec(hash);
  if (!m || (!QUARTERS && m[1].startsWith("q-"))) return;
  paintGoods(getActive(), balanceNow(), true);
  document.getElementById(`depot-sec-${m[1].startsWith("q-") ? shelfOf(m[1]) : m[1]}`)?.scrollIntoView({ block: "start" });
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


/* The panel: paints and wires everything inside `root`. Options: part (the
   part shown first), hash (the address's fragment, which names a part, a
   shelf or a card to open). The api has openHash(hash), for the page's
   hashchange. */
function start(el, opts, sc) {
  scope = sc;
  root = el;
  marks = document.getElementById("depot-marks");
  status = document.getElementById("depot-status");
  sync = null; purse = null; copies = 0; drawnMe = "";
  quarters = null; keyboards = null; allOpen = new Set(); painted = new Map(); ticket++; show = "all"; term = "";
  waiting = []; drawing = false;
  near = typeof IntersectionObserver === "function" ? scope.observe(new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) for (const x of rowOf(e.target)) { near.unobserve(x); wantArt(x); } }, { rootMargin: "300px 0px" })) : null;
  scope.add(() => { if (root === el) { root = null; sheet = null; } });
  try { localStorage.removeItem("gt:depot-open"); } catch { /* storage off: which shelves were open, from before they all were */ }
  const hash = opts.hash || "";

  if (ACCOUNTS) {
    loadSync().then((m) => { purse = m.keptPurse(); if (purse) paint(); }).catch(() => {});
    refresh();
    scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  }
  wireGoods();
  wireSheet();
  wireBar();
  quarters = QUARTERS ? mountQuartersHere() : null;
  keyboards = mountKeyboardsHere();
  knowPartnerKeyboards().then((count) => { if (count && scope.alive) paint(); });

  part = "you";
  try { const was = sessionStorage.getItem(PART_KEY); part = PARTS.includes(was) ? was : "you"; } catch { /* storage off */ }
  if (PARTS.includes(opts.part)) part = opts.part;
  scope.on(root, "click", (e) => { const b = e.target.closest("[data-part]"); if (b) { setPart(b.dataset.part); clearFind(); allOpen = new Set(); showPart(false); scope.later(repaint, 0); } });
  wireSide();
  /* The controls keep what a reload left in them; the page starts whole. */
  clearFind();
  if (partOfHash(hash)) setPart(partOfHash(hash));
  setShow("all");
  openFromHash(hash);
  let raf = 0;
  const again = () => { if (!raf && !(sheet && sheet.open)) raf = scope.frame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture"]) scope.on(window, ev, again);
  /* Bought for a friend: the coins went from the service's count. */
  scope.on(window, "gt:gift", () => loadSync().then((m) => { purse = m.keptPurse(); if (scope.alive) paint(); }).catch(() => {}));
  scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") again(); });
  return { openHash: openFromHash };
}

export const mount = definePanel({ root: "[data-depot]", start });
