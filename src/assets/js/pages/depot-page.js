/* The Supply Depot, /you/depot/ (src/you-depot.njk; plans/guerrilla-
   theme.md, items 5 and 6). Both builds.

   Your GuerillaCoin, worked out from the open profile (engine/depot.js,
   through social/my-outfit.js, which keeps the missions seen done), and
   the gear on sale today: Standard grade, and holiday gear in its
   season. Each card draws the item on your own character, face and
   bandana when your picture is one, else on the gorilla. Buy asks once
   more in a dialog; asking twice buys once. Drawn again after every save
   of the profile (a run in another tab, a sync). */

import { getActive } from "../profiles.js";
import { catalogNow, SLOTS, priceOf, owns, ownedIds, SEASON_NAMES, GRADE_NAMES } from "../engine/depot.js";
import { myLedger, buyItem, recordBought } from "../social/my-outfit.js";
import { parsePicture } from "../og/picture.js";
import { outfitSvg } from "../og/outfit.js";
import { flagSrc } from "../og/flags.js";
import { byName, flagOfText } from "../engine/countries.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";
import { THINGS, PLACES as ROOM_PLACES, OUTSIDE as OUT_PLACES, priceOfThing, ownsThing, GRADE_NAMES as Q_GRADES } from "../engine/quarters.js";
import { buyQuartersThing } from "../social/my-quarters.js";
const Q_PLACES = [...ROOM_PLACES, ...OUT_PLACES];

wireOpens();

/* Quarters (plans/quarters.md, Q1): its things drawn by the approved
   drawings' own code, loaded when their sheet first opens. */
let qart = null, qartLoading = null;
const loadQart = () => (qartLoading ||= Promise.all([import("../quarters/art/items.js"), import("../quarters/art/kit.js")]).then(([I, K]) => {
  const byId = new Map(I.ITEMS.map((it) => [it.id, it]));
  qart = (id, band) => { const it = byId.get(id); return it ? K.keyed(() => it.draw({ ctx: true, band })) : ""; };
  paintQuarters();
}).catch(() => {}));

/* With accounts, once the Trading Post has started for this account,
   its coins are the account service's and a purchase goes through it
   (social/trade-sync.js). Without accounts, or before, all is counted
   here as it always was. */
const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
let sync = null;
const loadSync = () => (sync ||= import("../social/trade-sync.js"));
let purse = null;
/* The count kept here first, then the service's own, asked for now and
   whenever the page comes back into view: a purchase or a trade made on
   another device shows at once, without waiting for that device's sync. */
const refresh = () => loadSync().then(async (m) => {
  await m.refreshFromService();
  purse = m.keptPurse();
  paint();
}).catch(() => {});
if (ACCOUNTS) {
  loadSync().then((m) => { purse = m.keptPurse(); if (purse) paint(); }).catch(() => {});
  refresh();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
}
const balanceNow = () => (purse ? purse.coins : (myLedger() || { balance: 0 }).balance);

const root = document.querySelector("[data-depot]");
const q = (sel) => root.querySelector(sel);
const marks = document.getElementById("depot-marks");
/* A copy of a mark. A coin's gradient and clip ids are made new for
   each copy, so the cards never put one id on the page twice. */
let copies = 0;
const mark = (name) => {
  const el = marks && marks.content.querySelector(`[data-mark="${name}"]`);
  if (!el) return "";
  const id = `c${++copies}`;
  return el.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
};
const n = (v) => Number(v).toLocaleString("en-US");
const HEADS = { frame: "Frames", bandana: "Bandanas", head: "Headgear", face: "Face", neck: "At the neck", back: "On the back", flag: "Camp flags", look: "Face and body" };
const NOTES = {
  head: "Hats and other gear show on pictures of 96 pixels and up. Four pieces of gear at most, worn at once.",
  face: "Face paint shows on every picture, even small ones.",
  look: "Part of your look, not gear: these never count toward the four.",
};

/* The character the cards are drawn on. */
function wearer() {
  const p = getActive();
  const pic = parsePicture(p && p.preferences && p.preferences.picture);
  return pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
}

let busy = false;
function paint() {
  const p = getActive();
  const l = myLedger();
  if (!l) return;
  if (purse) l.balance = purse.coins;
  q("[data-depot-balance]").textContent = n(l.balance);
  const parts = [];
  if (l.earned.length) parts.push(`${n(l.earned.length)} ${l.earned.length === 1 ? "mission" : "missions"} done`);
  if (l.drops.length) parts.push(`${n(l.drops.length)} supply ${l.drops.length === 1 ? "drop" : "drops"}`);
  q("[data-depot-earned]").textContent = parts.length
    ? `Earned ${n(l.earnedTotal)} from ${parts.join(" and ")}${l.spentTotal ? `; spent ${n(l.spentTotal)}` : ""}.`
    : "Earned by missions, campaigns and supply drops. Finish today's mission to earn your first 10.";
  const owned = ownedIds(p).length;
  q("[data-depot-owned]").textContent = owned ? `${n(owned)} ${owned === 1 ? "item" : "items"}` : "Nothing yet";

  const w = wearer();
  const items = catalogNow(new Date());
  let html = SLOTS.map((s) => {
    /* Country flags have their own sheet (paintFlags), not cards. */
    const list = items.filter((it) => it.slot === s.id && !it.country);
    if (!list.length) return "";
    const cards = list.map((it) => {
      const price = priceOf(it);
      const mine = owns(p, it.id);
      const art = outfitSvg({ ...w, cut: "head", worn: [it.id], size: 112, seed: `dp${it.id}`, tight: true });
      const season = it.season ? `<span class="depot-card__season">${htmlEscape(SEASON_NAMES[it.season])} only</span>` : "";
      const action = mine
        ? `<a class="depot-card__owned" href="/you/cache/#${htmlEscape(it.id)}">${icon("check")}<span>Owned</span><span class="visually-hidden">: ${htmlEscape(it.name)}, in your cache</span></a>`
        : `<button type="button" class="btn btn--small depot-card__buy" data-buy="${htmlEscape(it.id)}" aria-label="Buy ${htmlEscape(it.name)} for ${n(price)} GuerillaCoin"${l.balance < price ? " data-short" : ""}>Buy</button>`;
      return `<li class="depot-card" id="item-${htmlEscape(it.id)}"${mine ? " data-owned" : ""}>`
        + `<span class="depot-card__art" aria-hidden="true">${art}</span>`
        + `<span class="depot-card__name">${htmlEscape(it.name)}</span>${season}`
        + `<span class="depot-card__meta"><span class="depot-grade">${mark(it.grade)}<span>${GRADE_NAMES[it.grade]}</span></span>`
        + `<span class="depot-price">${mark("coin")}<span>${n(price)}<span class="visually-hidden"> GuerillaCoin</span></span></span></span>`
        + action + `</li>`;
    }).join("");
    return `<section class="depot-group" aria-labelledby="depot-${s.id}-h"><h2 class="glist__title" id="depot-${s.id}-h">${HEADS[s.id]}</h2>`
      + `<ul class="depot-grid" aria-labelledby="depot-${s.id}-h">${cards}</ul>`
      + (NOTES[s.id] ? `<p class="glist__footnote">${NOTES[s.id]}</p>` : "") + `</section>`;
  }).join("");
  const cat = q("[data-depot-catalog]");
  /* Keep focus on the card it was on when the cards are drawn again. */
  const had = document.activeElement && cat.contains(document.activeElement) ? document.activeElement.closest(".depot-card") : null;
  cat.innerHTML = html;
  if (had) {
    const again = document.getElementById(had.id);
    const f = again && again.querySelector("button, a");
    if (f) f.focus();
  }
  if (flagsDrawn) paintFlags();
  if (quartersDrawn) paintQuarters();
}

/* ---- Quarters (plans/quarters.md, Q1) ----
   The things for your quarters, by place: Standard, Rare and Unique, all
   sold at once (the owner's answer D1). Each card draws the thing with
   its keyline, as it stands alone on the page. */
const qArt = (id) => (qart ? `<svg viewBox="0 0 48 48" width="112" height="112" aria-hidden="true" focusable="false">${qart(id, "teal")}</svg>` : "");
function quartersHtml(p, l) {
  const groups = Q_PLACES.map((pl) => {
    const list = THINGS.filter((t) => t.place === pl.id);
    if (!list.length) return "";
    const cards = list.map((t) => {
      const price = priceOfThing(t), mine = ownsThing(p, t.id);
      const action = mine
        ? `<a class="depot-card__owned" href="/you/quarters/">${icon("check")}<span>Owned</span><span class="visually-hidden">: ${htmlEscape(t.name)}, in your quarters</span></a>`
        : `<button type="button" class="btn btn--small depot-card__buy" data-buy-q="${htmlEscape(t.id)}" aria-label="Buy ${htmlEscape(t.name)} for ${n(price)} GuerillaCoin"${l.balance < price ? " data-short" : ""}>Buy</button>`;
      return `<li class="depot-card" id="item-q-${htmlEscape(t.id)}"${mine ? " data-owned" : ""}>`
        + `<span class="depot-card__art qart" aria-hidden="true">${qArt(t.id)}</span>`
        + `<span class="depot-card__name">${htmlEscape(t.name)}</span>`
        + `<span class="depot-card__meta"><span class="depot-grade">${mark(t.grade)}<span>${Q_GRADES[t.grade]}</span></span>`
        + `<span class="depot-price">${mark("coin")}<span>${n(price)}<span class="visually-hidden"> GuerillaCoin</span></span></span></span>`
        + action + `</li>`;
    }).join("");
    return `<section class="depot-group" aria-labelledby="depot-q-${pl.id}-h"><h3 class="glist__title" id="depot-q-${pl.id}-h">${htmlEscape(pl.name)}</h3>`
      + `<ul class="depot-grid" aria-labelledby="depot-q-${pl.id}-h">${cards}</ul></section>`;
  }).join("");
  return groups;
}
const quartersSheet = document.getElementById("depot-quarters");
let quartersDrawn = false;
function paintQuarters() {
  if (!quartersSheet) return;
  quartersDrawn = true;
  /* The drawing code loads on the sheet's first opening. */
  if (!qart) loadQart();
  const l = { ...(myLedger() || { balance: 0 }), balance: balanceNow() };
  const box = quartersSheet.querySelector("[data-depot-quarters-list]");
  const focusId = document.activeElement && box.contains(document.activeElement) ? (document.activeElement.closest(".depot-card") || {}).id : "";
  box.innerHTML = quartersHtml(getActive(), l);
  if (focusId) { const again = document.getElementById(focusId); const f = again && again.querySelector("button, a"); if (f) f.focus(); }
}
if (quartersSheet) {
  document.querySelector("[data-depot-quarters-open]").addEventListener("click", () => { if (!quartersDrawn) paintQuarters(); });
  quartersSheet.addEventListener("click", (e) => {
    const bq = e.target.closest("[data-buy-q]");
    if (bq) { opener = bq.closest(".depot-card").id; askQ(bq.dataset.buyQ); }
  });
  /* Your quarters' rows lead here: /you/depot/#quarters opens the sheet. */
  if (location.hash === "#quarters") { paintQuarters(); quartersSheet.showModal(); }
}

/* ---- Country flags (release flags; plans/guerrilla-theme.md, "Country
   flags") ----
   Every place in ISO 3166-1 (engine/countries.js), in a sheet: a search
   box, then rows by first letter, each the flag's own small drawing,
   loaded only as its row comes into view (loading="lazy"), its name, and
   Buy or Owned. Every flag costs the same, which the sheet says once
   above the list and each Buy says to a screen reader, so no row repeats
   a price. Drawn on the sheet's first opening, so the Depot itself loads
   no flag. */
const flagsSheet = document.getElementById("depot-flags");
let flagsDrawn = false;
/* Letters as a person reads them: "Å" is an A, "Côte" matches "cote". */
const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function paintFlags() {
  if (!flagsSheet) return;
  flagsDrawn = true;
  const p = getActive();
  const balance = balanceNow();
  const box = flagsSheet.querySelector("[data-depot-flags-list]");
  const term = fold(flagsSheet.querySelector("[data-depot-flags-search]").value.trim());
  const sale = new Map(catalogNow(new Date()).filter((it) => it.country).map((it) => [it.country, it]));
  const shown = byName().filter(([cc, name]) => sale.has(cc) && (!term || fold(name).includes(term)));
  const letters = new Map();
  for (const c of shown) {
    const L = fold(c[1]).charAt(0).toUpperCase();
    if (!letters.has(L)) letters.set(L, []);
    letters.get(L).push(c);
  }
  const focusId = document.activeElement && box.contains(document.activeElement) ? document.activeElement.closest(".depot-flag") && document.activeElement.closest(".depot-flag").id : "";
  box.innerHTML = [...letters].map(([L, list]) => `<section class="glist__group depot-flags__group" aria-labelledby="depot-flags-${L}">`
    + `<h3 class="glist__title" id="depot-flags-${L}">${L}</h3><ul class="glist__rows">`
    + list.map(([cc, name]) => {
      const it = sale.get(cc);
      const price = priceOf(it);
      const mine = owns(p, it.id);
      const what = flagOfText(cc);
      const action = mine
        ? `<a class="depot-card__owned depot-flag__owned" href="/you/cache/#${htmlEscape(it.id)}">${icon("check")}<span>Owned</span><span class="visually-hidden">: ${htmlEscape(what)}, in your cache</span></a>`
        : `<button type="button" class="btn btn--small depot-flag__buy" data-buy="${htmlEscape(it.id)}" aria-label="Buy ${htmlEscape(what)} for ${n(price)} GuerillaCoin"${balance < price ? " data-short" : ""}>Buy</button>`;
      return `<li class="glist__row depot-flag" id="item-${htmlEscape(it.id)}"${mine ? " data-owned" : ""}>`
        + `<img class="depot-flag__img" src="${flagSrc(cc)}" width="32" height="24" alt="" loading="lazy" decoding="async">`
        + `<span class="glist__label">${htmlEscape(name)}</span>`
        + action + `</li>`;
    }).join("") + `</ul></section>`).join("");
  const st = flagsSheet.querySelector("[data-depot-flags-status]");
  const all = sale.size;
  st.textContent = !term ? `${n(all)} flags, A to Z.`
    : shown.length ? `${n(shown.length)} of ${n(all)} ${shown.length === 1 ? "flag matches" : "flags match"}.`
    : "No country or territory has that name. Try a shorter part of it.";
  if (focusId) { const again = document.getElementById(focusId); const f = again && again.querySelector("button, a"); if (f) f.focus(); }
}
if (flagsSheet) {
  document.querySelector("[data-depot-flags-open]").addEventListener("click", () => { if (!flagsDrawn) paintFlags(); });
  flagsSheet.querySelector("[data-depot-flags-search]").addEventListener("input", paintFlags);
}

/* ---- Buy, confirmed ---- */
const dlg = document.getElementById("depot-confirm");
const status = document.getElementById("depot-status");
let pending = null;
let opener = null;
function say(text) { status.textContent = text; status.hidden = !text; }

/* An item in a sentence: a country flag as "the flag of France". */
const said = (it) => (it.country ? flagOfText(it.country) : it.name);
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
function ask(id) {
  const it = catalogNow(new Date()).find((x) => x.id === id);
  if (!it) return;
  const l = { ...myLedger(), balance: balanceNow() };
  const price = priceOf(it);
  pending = it;
  const short = l.balance < price;
  document.getElementById("depot-confirm-title").textContent = short ? "Not enough coins yet" : `Buy ${said(it)}?`;
  document.getElementById("depot-confirm-text").textContent = short
    ? `${cap(said(it))} costs ${n(price)} GuerillaCoin, and you have ${n(l.balance)}. Missions and supply drops earn more.`
    : `${cap(said(it))} costs ${n(price)} GuerillaCoin. You have ${n(l.balance)}, and will have ${n(l.balance - price)} left. You can wear it in your cache.`;
  dlg.querySelector("[data-depot-confirm-art]").innerHTML = outfitSvg({ ...wearer(), cut: "head", worn: [it.id], size: 120, seed: "dc", tight: true });
  document.getElementById("depot-confirm-buy").hidden = short;
  dlg.showModal();
  document.getElementById(short ? "depot-confirm-title" : "depot-confirm-buy").focus();
}
function close() {
  if (dlg.open) dlg.close();
}
/* A quarters thing, asked once more in the same dialog. */
let pendingQ = null;
function askQ(id) {
  const t = THINGS.find((x) => x.id === id);
  if (!t) return;
  const balance = balanceNow(), price = priceOfThing(t);
  pendingQ = t;
  const short = balance < price;
  document.getElementById("depot-confirm-title").textContent = short ? "Not enough coins yet" : `Buy the ${t.name.replace(/^./, (c) => c.toLowerCase())}?`;
  document.getElementById("depot-confirm-text").textContent = short
    ? `${t.name} costs ${n(price)} GuerillaCoin, and you have ${n(balance)}. Missions and supply drops earn more.`
    : `${t.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}, and will have ${n(balance - price)} left. Place it in your quarters.`;
  dlg.querySelector("[data-depot-confirm-art]").innerHTML = qArt(t.id).replace('width="112" height="112"', 'width="120" height="120"');
  dlg.querySelector("[data-depot-confirm-art]").classList.add("qart");
  document.getElementById("depot-confirm-buy").hidden = short;
  dlg.showModal();
  document.getElementById(short ? "depot-confirm-title" : "depot-confirm-buy").focus();
}
dlg.addEventListener("close", () => {
  const back = opener && document.getElementById(opener);
  const f = back && back.querySelector("button, a");
  if (f) f.focus();
  pending = null;
  pendingQ = null;
});
for (const b of dlg.querySelectorAll("[data-depot-cancel]")) b.addEventListener("click", close);
document.getElementById("depot-confirm-buy").addEventListener("click", async () => {
  if (pendingQ && !busy) {
    const t = pendingQ;
    let r;
    /* With the Trading Post keeping your coins, the service sells it
       (plans/quarters.md, Q2b), and this browser keeps it from the
       answer. */
    if (purse) {
      busy = true;
      r = await (await loadSync()).buyQuartersHere(`q:${t.id}`);
      busy = false;
      purse = (await loadSync()).keptPurse();
    } else r = buyQuartersThing(t.id);
    if (r.ok) say(`Bought: ${t.name.replace(/^./, (c) => c.toLowerCase())}. ${n(r.balance != null ? r.balance : balanceNow())} GuerillaCoin left. Place it in your quarters.`);
    else if (r.reason === "short") say("Not enough coins for that yet. Missions and supply drops earn more.");
    else if (r.reason === "service") say(`${r.text} Nothing was spent.`);
    else say("This browser could not save that, so nothing was spent. Try again.");
    close();
    paint();
    if (quartersSheet && quartersSheet.open) quartersSheet.querySelector("[data-depot-quarters-status]").textContent = status.textContent;
    return;
  }
  if (!pending || busy) return;
  busy = true;
  const it = pending;
  let r;
  if (purse) {
    /* The service checks the purchase; this browser keeps the item. */
    try {
      const api = await import("../net/trade-api.js");
      try {
        const v = await api.buyTrade(it.id);
        (await loadSync()).fold(v);
        purse = (await loadSync()).keptPurse();
        r = { ok: recordBought(it.id, priceOf(it)) || true, balance: v.coins };
      } catch (e) {
        r = { ok: false, reason: e && e.code === "short" ? "short" : e && e.code === "not_sold" ? "not-sold" : "service", text: api.tradeErrorText(e) };
      }
    } catch { r = { ok: false, reason: "service", text: "The account service could not be reached. Check the connection and try again." }; }
  } else r = buyItem(it.id);
  busy = false;
  if (r.ok) say(`Bought: ${said(it)}. ${n(r.balance != null ? r.balance : myLedger().balance)} GuerillaCoin left. It is in your cache, ready to wear.`);
  else if (r.reason === "short") say("Not enough coins for that yet. Missions and supply drops earn more.");
  else if (r.reason === "not-sold") say(`${cap(said(it))} is not on sale today.`);
  else if (r.reason === "service") say(`${r.text} Nothing was spent.`);
  else say("This browser could not save that, so nothing was spent. Try again.");
  close();
  paint();
  /* Bought from the flags' sheet: the line is said there too, since the
     page behind an open sheet is not read. */
  if (flagsSheet && flagsSheet.open) flagsSheet.querySelector("[data-depot-flags-status]").textContent = status.textContent;
});
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-buy]");
  if (!b) return;
  opener = b.closest(".depot-card, .depot-flag").id;
  ask(b.dataset.buy);
});

if (root) {
  paint();
  let raf = 0;
  const again = () => { if (!raf && !dlg.open) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture"]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
}
