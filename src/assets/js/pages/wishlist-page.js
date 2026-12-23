/* The Wishlist (src/you-wishlist.njk): your list, in your order, each
   thing with its price and how many more coins it takes; up and down; and
   the one sheet for every thing, with Remove and, signed in, Tell me when
   one is listed in Trades. Adding is done from a thing's own sheet
   (social/item-sheet.js); what is on it is kept by social/wishlist-kept.js. */
import { wireOpens } from "../util/opens.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { GRADE_NAMES, forSale, itemById, priceOf } from "../engine/depot.js";
import { myLedger } from "../social/my-outfit.js";
import { keptPurse } from "../social/purse-kept.js";
import { sheetCore, tryButton, whereOfGear } from "../social/item-sheet.js";
import { buyRows } from "../social/ledger.js";
import { fillThings, thingMark, thingPic, thingWide, tryPic } from "../social/thing-pics.js";
import { moveMine, myWishes, settleWithService, signedIn, toggleWish } from "../social/wishlist-kept.js";
import { flagOfText } from "../engine/countries.js";

wireOpens();
const root = document.querySelector("[data-wishlist]");
const q = (s) => root.querySelector(s);
const rows = q("[data-wish-rows]"), status = document.getElementById("wish-status");
const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
const n = (v) => Number(v).toLocaleString("en-US");
const say = (t) => { status.textContent = t || ""; status.hidden = !t; };
const coins = () => { const v = keptPurse(); return v ? v.coins : (myLedger() || { balance: 0 }).balance; };
const nameOf = (it) => (it.country ? flagOfText(it.country).replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()) : it.name);
const loadApi = () => import("../net/wishlist-api.js");
/* The service's side: which things it will tell of, and whether the list
   is shown. Null until it has answered, and signed out. */
let kept = null;
const coin = () => { const t = document.querySelector("[data-item-marks]"), e = t && t.content.firstElementChild; const id = `w${++coin.n}`; return e ? e.outerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`) : ""; };
coin.n = 0;

function paint() {
  const list = myWishes(), have = coins();
  q("[data-wish-coins]").textContent = n(have);
  const at = document.activeElement && rows.contains(document.activeElement) ? document.activeElement.dataset : null;
  rows.innerHTML = list.map((id, i) => {
    const it = itemById(id), price = priceOf(it), name = htmlEscape(nameOf(it));
    return `<li class="glist__row wish-row" id="${htmlEscape(id)}"><button type="button" class="wish-row__open" data-wish="${htmlEscape(id)}" aria-haspopup="dialog"><span class="wish-row__art" aria-hidden="true">${thingMark(id, 56)}</span>`
      + `<span class="wish-row__text"><span class="wish-row__name">${name}</span><span class="wish-row__price">${coin()}<b>${n(price)}</b>${price > have ? ` <span>${n(price - have)} more</span>` : ""}</span></span></button>`
      + `<span class="wish-row__move"><button type="button" class="btn btn--icon" data-up="${htmlEscape(id)}" aria-label="Move ${name} up"${i ? "" : " disabled"}>${icon("chevron-up")}</button><button type="button" class="btn btn--icon" data-down="${htmlEscape(id)}" aria-label="Move ${name} down"${i < list.length - 1 ? "" : " disabled"}>${icon("chevron-down")}</button></span></li>`;
  }).join("");
  rows.hidden = !list.length;
  q("[data-wish-empty]").hidden = list.length > 0;
  fillThings(rows);
  /* The button pressed keeps the focus as its row moves; at an end, the
     other one takes it. */
  if (at) {
    const id = at.up || at.down || at.wish, k = at.up ? "up" : at.down ? "down" : "wish";
    const li = id && document.getElementById(id);
    const b = li && (li.querySelector(`[data-${k}]:not([disabled])`) || li.querySelector("[data-up]:not([disabled]), [data-down]:not([disabled]), [data-wish]"));
    if (b) b.focus();
  }
  const pub = q("[data-wish-public]");
  if (pub) { pub.hidden = !kept; if (kept) document.getElementById("wish-shown").checked = kept.shown; }
}

const core = sheetCore();
function open(id) {
  const it = itemById(id);
  if (!it || !core) return;
  const price = priceOf(it), have = coins(), sold = forSale(it, new Date()), t = tryButton(id);
  const tell = kept && kept.items.find((x) => x.item === id);
  const buttons = [
    !sold ? (ACCOUNTS ? { label: "See Trades", href: "/you/trades/" } : null) : price > have ? { label: "Earn coins", href: "/you/missions/" } : { label: "Buy in the Shop", href: `/you/shop/#item-${id}` },
    t, { label: "Remove from wishlist", act: "unwish", icon: "unwish" },
    tell ? { label: "Tell me when listed", act: "tell", icon: "tell-me", on: tell.tell } : null,
  ].filter(Boolean);
  core.show({
    name: nameOf(it), grade: GRADE_NAMES[it.grade] || "", ...(sold ? { ledger: buyRows(price, have) } : { price }), line: sold ? "" : "Not on sale today.",
    about: [whereOfGear(it)], wish: id, pic: thingPic(id), wide: thingWide(id), buttons,
    onAct: async (act) => {
      if (act === "preview") return core.play(id);
      if (act === "untry") return open(id);
      if (act === "try") return core.set({ ring: true, wide: false, pic: tryPic(id), state: "Trying on", buttons: buttons.map((b) => (b.act === "try" ? { label: "Take it off", act: "untry" } : b)), focus: "[data-act=untry]" });
      if (act === "unwish") {
        const r = toggleWish(id);
        if (!r.ok) return core.set({ line: r.text });
        core.close();
        say(`Removed: ${nameOf(it)}.`);
        (rows.querySelector("[data-wish]") || document.getElementById("you-title")).focus();
        return undefined;
      }
      if (act === "tell") {
        try {
          kept = await (await loadApi()).tellOf(id, !tell.tell);
          open(id);
          core.set({ focus: "[data-act=tell]" });
        } catch { core.set({ line: "That did not save. Check the connection and try again.", focus: "[data-act=tell]" }); }
      }
      return undefined;
    },
  });
}

root.addEventListener("click", (e) => {
  const o = e.target.closest("[data-wish]"), up = e.target.closest("[data-up]"), down = e.target.closest("[data-down]");
  if (o) { say(""); open(o.dataset.wish); return; }
  const id = up ? up.dataset.up : down ? down.dataset.down : "";
  if (!id) return;
  if (!moveMine(id, up ? -1 : 1)) say("This browser could not save that. Try again.");
  else { const k = myWishes().indexOf(id); say(`${nameOf(itemById(id))} is number ${k + 1}.`); }
});
const shown = document.getElementById("wish-shown");
if (shown) shown.addEventListener("change", async () => {
  try { kept = await (await loadApi()).showWishlist(shown.checked); say(kept.shown ? "Your public page shows your wishlist." : "Your wishlist is yours alone to see."); }
  catch { shown.checked = !shown.checked; say("That did not save. Check the connection and try again."); }
});

const settle = () => { if (signedIn()) settleWithService().then((v) => { if (v) kept = v; paint(); }).catch(() => {}); };
for (const ev of ["gt:wishlist", "gt:synced", "storage"]) window.addEventListener(ev, paint);
if (ACCOUNTS) window.addEventListener("gt:account", () => { kept = signedIn() ? kept : null; paint(); settle(); });
paint();
settle();
/* Arrived at one ("#<item id>", from a notice): its sheet opens. */
const want = decodeURIComponent(location.hash.slice(1));
if (want && myWishes().includes(want)) open(want);
