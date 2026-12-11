/* The Supply Depot's stock, one stand at a time (plans/world-town.md, section 3, "The stock sheet"): a panel that mounts in the
   site's one sheet (partials/you/item-sheet.njk) when a stand of the Depot's hall is used. It shows a search field, the Grade
   filter, and a grid of picture cards for what the stand sells (engine/depot-stands.js); the counter's sheet searches every
   stand. A card opens the item's own view in the same sheet, the one every place of the site uses (social/item-sheet.js for
   gear, panels/depot-quarters.js openQuarters for a quarters thing, panels/depot-keyboards.js openKeyboard for a keyboard), with
   Back to the stock: no sheet opens a sheet. Buy is there, as on the Depot's old page.

   mount(el, opts) (panels/host.js): el holds [data-depot-stock], inside the dialog #item-sheet. opts:
     stand     a stand's id, or "all" for the counter
     item      open this item's view at once, with no stock behind it (a thing of the showroom): { kind: "q", key }
     say(t)    the page's caption and live region: what was bought, and that it waits in your cache
     onClose   the sheet closed
   The api: { open(stand), openItem(kind, key, stand), close() }. openItem with a stand opens the item's view with that stand's
   cards behind it, so Back returns to them; without, the view stands alone.

   Pure of the page: it reads the profile in this browser, and the account service's coins once the Trading Post keeps them,
   as the Depot page did. Written fresh for the site. */

import { definePanel } from "./host.js";
import { getActive } from "../profiles.js";
import { ITEMS, priceOf, owns, forSale, itemById, GRADE_NAMES } from "../engine/depot.js";
import { PREFIX } from "../engine/quarters.js";
import { STANDS, standById, standOfSlot } from "../engine/depot-stands.js";
import { myLedger, buyItem, recordBought, myWorn } from "../social/my-outfit.js";
import { mountItemSheet, sellBackWhereKept, sheetCore } from "../social/item-sheet.js";
import { buyQuartersThing, buyQuartersLook, buyQuartersFrame } from "../social/my-quarters.js";
import { entriesOf as qEntries, findEntry as qFind, openQuarters, drawEntry, priceOf as qPrice, square, shelfOf } from "./depot-quarters.js";
import { allEntries as kEntries, openKeyboard, priceOf as kPrice } from "./depot-keyboards.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, itemArtLoaded, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { flagSrc } from "../og/flags.js";
import { flagOfText } from "../engine/countries.js";
import { htmlEscape } from "../util/dom.js";
import { knowPartnerKeyboards } from "../keyboards/draw.js";

const ACCOUNTS = typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');
const n = (v) => Number(v).toLocaleString("en-US");
const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/* the counter shows at most this many cards at once; a longer search says to type more */
const MOST = 60;

/* ---- what a stand sells: { kind: "g" (gear), "k" (keyboard) or "q" (quarters), key, name, grade, price, mine, sale } ---- */
const gearName = (it) => (it.country ? flagOfText(it.country).replace(/^./, (c) => c.toUpperCase()) : it.name);
function entriesOf(stand, p = getActive(), now = new Date()) {
  const s = standById(stand);
  if (!s) return STANDS.flatMap((x) => entriesOf(x.id, p, now));
  if (s.slots) return ITEMS.filter((it) => s.slots.includes(it.slot) && (forSale(it, now) || owns(p, it.id)))
    .map((it) => ({ kind: "g", key: it.id, name: gearName(it), grade: it.grade, price: priceOf(it), mine: owns(p, it.id), sale: forSale(it, now), country: it.country || "" }));
  if (s.kb) return kEntries(p).filter((e) => e.mine || (!e.earn && forSale(itemById(e.key), now)))
    .map((e) => ({ kind: "k", key: e.key, name: e.name, grade: e.grade, price: kPrice(e), mine: e.mine, sale: !e.earn }));
  return qEntries(s.q, p).filter((e) => e.mine || !e.earn)
    .map((e) => ({ kind: "q", key: e.key, name: e.name, grade: e.grade, price: qPrice(e), mine: e.mine, sale: !e.earn, entry: e }));
}
/* How many things a stand has on sale today, computed from the data: the caption's count. */
export function countOf(stand, p = getActive(), now = new Date()) { return entriesOf(stand, p, now).filter((e) => e.sale).length; }
export const standsWithCounts = (p = getActive(), now = new Date()) => STANDS.map((s) => ({ id: s.id, name: s.name, count: countOf(s.id, p, now) }));

/* ---- what an old Depot address names (plans/world-town.md, section 8): /you/depot/ redirects to the hall, and its fragment
   comes with it. #item-<id> is a gear item's or a keyboard's card, #item-q-<key> a quarters thing's, and #depot-sec-<shelf> a
   shelf (#depot-sec-flag, #depot-sec-q-window, #depot-sec-k-<group>). Each gives the stand that sells it, and the item to open
   there; anything else gives null. ---- */
const standOfShelf = (slot) => STANDS.find((s) => s.q === slot) || null;
export function fromAddress(id) {
  let m;
  if ((m = /^item-q-([a-z0-9:-]+)$/.exec(id))) {
    const e = qFind(m[1]), s = e && standOfShelf(e.slot);
    return s ? { stand: s.id, item: { kind: "q", key: e.key } } : null;
  }
  if ((m = /^item-([a-z0-9-]+)$/.exec(id))) {
    const it = itemById(m[1]), s = it && standOfSlot(it.slot);
    return s ? { stand: s.id, item: { kind: it.slot === "keyboard" ? "k" : "g", key: it.id } } : null;
  }
  if ((m = /^depot-sec-(q-[a-z0-9-]+)$/.exec(id))) { const s = standOfShelf(shelfOf(m[1])); return s ? { stand: s.id } : null; }
  if (/^depot-sec-k-[a-z0-9-]+$/.test(id)) return { stand: "keyboards" };
  if ((m = /^depot-sec-([a-z0-9]+)$/.exec(id))) { const s = standOfSlot(m[1]); return s ? { stand: s.id } : null; }
  return null;
}

/* ---- coins: kept here, or the account service's once the Trading Post keeps them ---- */
let sync = null, purse = null;
const loadSync = () => (sync ||= import("../social/trade-sync.js"));
const balanceNow = () => (purse ? purse.coins : (myLedger() || { balance: 0 }).balance);
async function buyVia(it) {
  if (purse) {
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
const buyQ = async (e) => {
  if (purse) return (await loadSync()).buyQuartersHere(PREFIX + e.key);
  return e.what === "thing" || e.what === "home" ? buyQuartersThing(e.key) : e.what === "frame" ? buyQuartersFrame(e.key) : buyQuartersLook(e.key);
};

/* ---- the drawings, as the Depot draws its cards ---- */
function wearer() {
  const p = getActive(), pic = parsePicture(p && p.preferences && p.preferences.picture);
  return pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
}
const drawItem = async (id, o = {}) => { await loadDepotItems([id]); return itemArtLoaded(id, { ...wearer(), cut: "head", tight: true, ...o }); };
const drawWorn = async (worn, o = {}) => { await loadDepotItems(worn); return outfitSvgLoaded({ ...wearer(), cut: "head", worn, ...o }); };

function start(root, opts, scope) {
  const dlg = root.closest("dialog") || document.getElementById("item-sheet");
  const core = sheetCore();
  const title = dlg.querySelector("#item-sheet-title"), back = dlg.querySelector("[data-item-back]");
  const search = root.querySelector("[data-stock-search]"), grade = root.querySelector("[data-stock-grade]");
  const grid = root.querySelector("[data-stock-grid]"), status = root.querySelector("[data-stock-status]");
  let copies = 0;
  /* a copy of the coin's drawing, its gradient and clip ids made new for each card, so no id is on the page twice */
  const coin = () => { const t = dlg.querySelector("[data-item-marks]"), el = t && t.content.firstElementChild, id = `st${++copies}`; return el ? el.outerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`) : ""; };
  const say = (t) => { if (opts.say) opts.say(t); };
  let stand = opts.stand || "all", list = [], from = null, mode = "stock";
  sync = null; purse = null;
  if (ACCOUNTS) loadSync().then(async (m) => { purse = m.keptPurse(); if (purse) { await m.refreshFromService().catch(() => {}); purse = m.keptPurse(); } }).catch(() => {});

  /* Keyboards made with partners (release 307): sold at the Keyboards stand once the service has told this page of them, as the
     Depot's page did. */
  knowPartnerKeyboards().then((count) => { if (count && scope.alive && mode === "stock" && dlg.open) paint(); }).catch(() => {});

  /* ---- the item's view, in the same sheet ---- */
  const changed = () => { if (mode === "stock") paint(); };
  const gear = mountItemSheet({ art: drawItem, picture: drawWorn, balanceNow, buyVia, sellVia, say, onChange: changed, onClose: () => {} });
  /* what is bought waits in your cache, and the caption says so */
  const qSay = (t) => say(/^Bought:/.test(t) ? t.replace(/^(Bought: [^.]*\.)\s*/, "$1 It is in your cache. ") : t);
  const qCtx = { balanceNow, say: qSay, buy: buyQ, sell: (key) => sellVia({ id: key }), changed: async () => { if (purse) purse = (await loadSync()).keptPurse(); }, onClose: () => {} };
  const kCtx = { balanceNow, say: qSay, buy: (it) => buyVia(it), sell: (it) => sellVia(it), changed: async () => { if (purse) purse = (await loadSync()).keptPurse(); }, onClose: () => {} };

  function showStock(focusKey = "") {
    mode = "stock";
    dlg.classList.add("item-sheet--stock");
    root.hidden = false;
    if (back) back.hidden = true;
    const s = standById(stand);
    title.textContent = s ? s.name : "Counter";
    if (!dlg.open) dlg.showModal();
    paint();
    const card = focusKey && grid.querySelector(`[data-stock-item="${CSS.escape(focusKey)}"]`);
    if (card) card.focus(); else if (stand === "all") search.focus(); else title.focus();
  }
  function showItem(kind, key, { alone = false } = {}) {
    mode = "item";
    from = alone ? null : `${kind}:${key}`;
    dlg.classList.remove("item-sheet--stock");
    root.hidden = true;
    if (back) back.hidden = alone;
    if (!dlg.open) dlg.showModal();
    if (kind === "g") gear.tryIt(key, false);
    else if (kind === "k") { const e = kEntries(getActive()).find((x) => x.key === key); if (e) openKeyboard(e, kCtx); }
    else { const e = qFind(key); if (e) openQuarters(e, qCtx); }
  }

  /* ---- the cards ---- */
  function paint() {
    const p = getActive(), term = fold(search.value.trim()), g = grade.value;
    list = entriesOf(stand, p);
    const counter = stand === "all";
    const match = list.filter((e) => (!term || fold(e.name).includes(term)) && (g === "all" || e.grade === g));
    const shown = counter && !term ? [] : match.slice(0, counter ? MOST : match.length);
    grid.innerHTML = shown.map((e) => {
      const state = e.mine ? "<span>Owned</span>" : e.price != null ? `${coin()}<span>${n(e.price)}</span>` : "<span>Not sold</span>";
      const art = e.country ? `<img src="${flagSrc(e.country)}" width="64" height="48" alt="" loading="lazy" decoding="async">` : "";
      const scene = e.kind === "k" || (e.kind === "q" && !square(e.entry));
      return `<li class="shelf__item depot-item stock__card"${e.mine ? " data-owned" : ""}>`
        + `<button type="button" class="depot-item__btn" data-stock-item="${e.kind}:${htmlEscape(e.key)}" aria-label="${htmlEscape(`${e.name}, ${GRADE_NAMES[e.grade] || ""}, ${e.mine ? "owned" : e.price != null ? `${n(e.price)} GuerillaCoin` : "not sold"}`)}">`
        + `<span class="depot-item__art${e.kind === "q" ? " qart" : ""}${scene ? " depot-item__art--scene" : ""}" data-stock-art="${e.kind}:${htmlEscape(e.key)}" aria-hidden="true">${art}</span>`
        + `<span class="depot-item__name">${htmlEscape(e.name)}</span>`
        + `<span class="depot-item__price" aria-hidden="true">${state}</span></button></li>`;
    }).join("");
    status.textContent = counter && !term ? `Type a name to search all ${n(STANDS.length)} stands.`
      : !match.length ? (term ? "Nothing here has that name. Try a shorter part of it." : "Nothing of that grade here.")
      : counter && match.length > shown.length ? `${n(shown.length)} of ${n(match.length)} shown. Type more to narrow it.`
      : `${n(match.length)} ${match.length === 1 ? "thing" : "things"}.`;
    drawSeen();
  }
  /* each card's drawing, made as it comes into view */
  const seen = typeof IntersectionObserver === "function" ? scope.observe(new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); drawCard(e.target); } }, { root: dlg, rootMargin: "200px" })) : null;
  function drawSeen() { for (const s of grid.querySelectorAll("[data-stock-art]")) if (!s.firstElementChild) { if (seen) seen.observe(s); else drawCard(s); } }
  async function drawCard(s) {
    const [kind, key] = s.dataset.stockArt.split(/:(.*)/s);
    let svg = "";
    try {
      if (kind === "g") svg = await drawItem(key, { size: 112, seed: `st${key}` });
      else if (kind === "q") { const e = list.find((x) => x.kind === "q" && x.key === key); if (e) svg = await drawEntry(e.entry); }
      else if (kind === "k") { s.classList.add("kb-art"); s.dataset.kb = key; s.dataset.kbView = "card"; s.dataset.kbWidth = "140"; const m = await import("../keyboards/draw.js"); await m.fillKeyboards(s.parentElement); return; }
    } catch { svg = ""; }
    if (s.isConnected && svg) s.innerHTML = svg;
  }

  scope.on(search, "input", paint);
  scope.on(grade, "change", paint);
  scope.on(grid, "click", (e) => {
    const b = e.target.closest("[data-stock-item]");
    if (!b) return;
    const [kind, key] = b.dataset.stockItem.split(/:(.*)/s);
    showItem(kind, key);
  });
  if (back) scope.on(back, "click", () => showStock(from || ""));
  /* the sheet closed: the stock is ready again for the next stand */
  scope.on(dlg, "close", () => { dlg.classList.remove("item-sheet--stock"); root.hidden = true; if (back) back.hidden = true; mode = "stock"; if (opts.onClose) opts.onClose(); });

  const api = {
    open(next) { stand = next || "all"; search.value = ""; grade.value = "all"; showStock(); },
    openItem(kind, key, at = "") {
      if (!at) { showItem(kind, key, { alone: true }); return; }
      stand = at; search.value = ""; grade.value = "all";
      showItem(kind, key);
    },
    close() { if (dlg.open) dlg.close(); },
  };
  if (opts.item) api.openItem(opts.item.kind, opts.item.key);
  else if (opts.stand) api.open(opts.stand);
  scope.add(() => { if (dlg.open) dlg.close(); });
  return api;
}

export const mount = definePanel({ page: "/town/depot/", root: "[data-depot-stock]", start });
