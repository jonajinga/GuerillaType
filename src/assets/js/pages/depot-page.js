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
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";

wireOpens();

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
  const html = SLOTS.map((s) => {
    const list = items.filter((it) => it.slot === s.id);
    if (!list.length) return "";
    const cards = list.map((it) => {
      const price = priceOf(it);
      const mine = owns(p, it.id);
      const art = outfitSvg({ ...w, cut: "head", worn: [it.id], size: 112, seed: `dp${it.id}`, tight: true });
      const season = it.season ? `<span class="depot-card__season">${htmlEscape(SEASON_NAMES[it.season])} only</span>` : "";
      const action = mine
        ? `<a class="depot-card__owned" href="/you/cache/#${htmlEscape(it.id)}">${icon("check")}<span>Owned</span><span class="visually-hidden">: ${htmlEscape(it.name)}, in the Cache</span></a>`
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
}

/* ---- Buy, confirmed ---- */
const dlg = document.getElementById("depot-confirm");
const status = document.getElementById("depot-status");
let pending = null;
let opener = null;
function say(text) { status.textContent = text; status.hidden = !text; }

function ask(id) {
  const it = catalogNow(new Date()).find((x) => x.id === id);
  if (!it) return;
  const l = { ...myLedger(), balance: balanceNow() };
  const price = priceOf(it);
  pending = it;
  const short = l.balance < price;
  document.getElementById("depot-confirm-title").textContent = short ? "Not enough coins yet" : `Buy ${it.name}?`;
  document.getElementById("depot-confirm-text").textContent = short
    ? `${it.name} costs ${n(price)} GuerillaCoin, and you have ${n(l.balance)}. Missions and supply drops earn more.`
    : `${it.name} costs ${n(price)} GuerillaCoin. You have ${n(l.balance)}, and will have ${n(l.balance - price)} left. You can wear it in the Cache.`;
  dlg.querySelector("[data-depot-confirm-art]").innerHTML = outfitSvg({ ...wearer(), cut: "head", worn: [it.id], size: 120, seed: "dc", tight: true });
  document.getElementById("depot-confirm-buy").hidden = short;
  dlg.showModal();
  document.getElementById(short ? "depot-confirm-title" : "depot-confirm-buy").focus();
}
function close() {
  if (dlg.open) dlg.close();
}
dlg.addEventListener("close", () => {
  const back = opener && document.getElementById(opener);
  const f = back && back.querySelector("button, a");
  if (f) f.focus();
  pending = null;
});
for (const b of dlg.querySelectorAll("[data-depot-cancel]")) b.addEventListener("click", close);
document.getElementById("depot-confirm-buy").addEventListener("click", async () => {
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
  if (r.ok) say(`Bought: ${it.name}. ${n(r.balance != null ? r.balance : myLedger().balance)} GuerillaCoin left. It is in the Cache, ready to wear.`);
  else if (r.reason === "short") say("Not enough coins for that yet. Missions and supply drops earn more.");
  else if (r.reason === "not-sold") say(`${it.name} is not on sale today.`);
  else if (r.reason === "service") say(`${r.text} Nothing was spent.`);
  else say("This browser could not save that, so nothing was spent. Try again.");
  close();
  paint();
});
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-buy]");
  if (!b) return;
  opener = b.closest(".depot-card").id;
  ask(b.dataset.buy);
});

if (root) {
  paint();
  let raf = 0;
  const again = () => { if (!raf && !dlg.open) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  for (const ev of ["gt:synced", "storage", "gt:picture"]) window.addEventListener(ev, again);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
}
