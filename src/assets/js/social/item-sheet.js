/* The item sheet (release 196; the owner's answers B11 to B20 of
   November 24, 2026, notes/decisions-2026-11-24.md), for the Supply
   Depot and Your cache (partials/you/item-sheet.njk).

     Trying on      an item you do not own, on your character inside a
                    dashed ring: its grade and season, what it takes the
                    place of, the price and what you would have left, and
                    Buy and Not now. Short of coins, Buy becomes Missions.
                    Nothing is saved: Not now, the close button, Escape
                    or a press outside leave your picture as it was.
     Bought         the line, and Wear it and Done.
     In your Cache  an item you own: when it came and for what, Wear or
                    Take off and Not now, and Sell back for half of what
                    it cost, rounded down; or why it cannot be sold back.
     Sell it back?  in the same sheet: the line, what you will have, and
                    Sell back and Keep it. Then the result; no undo.

   The page gives what differs: how to draw (`art` for an item alone,
   `picture` for your character wearing a list), the balance, and how a
   purchase or a sale is made (in this browser, or by the account service
   once the Trading Post keeps your coins). */

import { getActive } from "../profiles.js";
import { itemById, priceOf, forSale, owns, ownedIds, tryOn, depotOf, purchasesOf, cleanTrade, SEASON_NAMES, SEASON_WHEN, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { myWorn, mySellable, setWorn, toggleItem } from "./my-outfit.js";
import { flagOfText } from "../engine/countries.js";

const n = (v) => Number(v).toLocaleString("en-US");
const lower = (s) => s.replace(/^./, (c) => c.toLowerCase());
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and "));
const longDay = (iso) => { const d = new Date(iso); return Number.isFinite(+d) ? d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : ""; };
/* An item in a sentence: "the Rope frame", "the flag of France". */
export const theItem = (it) => (it.country ? flagOfText(it.country) : `the ${it.name}`);
const yourItem = (it) => (it.country ? flagOfText(it.country) : `your ${lower(it.name)}`);
/* The kinds drawn in the picture; the rest are shown alone. */
const IN_PICTURE = new Set(["head", "face", "neck", "back", "flag", "frame", "bandana", "look"]);

export function mountItemSheet(o) {
  const dlg = document.getElementById("item-sheet");
  if (!dlg) return null;
  const $ = (sel) => dlg.querySelector(sel);
  const title = $("#item-sheet-title"), pic = $("[data-item-pic]"), name = $("[data-item-name]"), meta = $("[data-item-meta]"), line = $("[data-item-line]");
  const yes = $("[data-item-yes]"), no = $("[data-item-no]"), more = $("[data-item-more]"), note = $("[data-item-note]");
  let cur = null, opener = null, busy = false, ticket = 0;

  const show = (el, html) => { el.innerHTML = html || ""; el.hidden = !html; };
  async function drawPic(it, worn, ring) {
    const t = ++ticket;
    pic.classList.toggle("item-sheet__pic--try", !!ring);
    pic.innerHTML = "";
    let svg = "";
    try {
      svg = IN_PICTURE.has(it.slot) ? await o.picture(worn, { size: 200, seed: "is" }) : await o.art(it.id, { size: 160, seed: "is" });
    } catch { svg = ""; }
    if (t === ticket) pic.innerHTML = svg;
  }
  function metaOf(it) {
    const bits = [GRADE_NAMES[it.grade]];
    if (it.season) bits.push(`${SEASON_NAMES[it.season]} only`);
    return bits.join(" · ");
  }
  function buttons(a, b) {
    yes.textContent = a.label; yes.dataset.act = a.act; yes.hidden = false;
    if (b) { no.textContent = b.label; no.dataset.act = b.act; no.hidden = false; } else no.hidden = true;
    yes.parentElement.classList.toggle("item-sheet__pair--one", !b);
  }

  /* Trying on: `ready` (a card's Buy) puts the focus on Buy. */
  function tryIt(id, ready) {
    const it = itemById(id);
    const p = getActive();
    if (!it || !p) return;
    if (owns(p, id)) { ownIt(id); return; }
    cur = { id, mode: "try" };
    const r = tryOn(myWorn(p), id, ownedIds(p));
    title.textContent = "Trying on";
    name.textContent = it.country ? cap(flagOfText(it.country)) : it.name;
    meta.textContent = metaOf(it);
    drawPic(it, r.worn, true);
    const price = priceOf(it), bal = o.balanceNow();
    const instead = r.replaced.map((x) => yourItem(itemById(x)));
    const parts = [];
    if (instead.length) parts.push(`In place of ${list(instead)}.`);
    if (!forSale(it, new Date())) {
      parts.push(FEATS[id] ? `${FEATS[id].how}, never sold.` : "Not on sale today.");
      line.textContent = parts.join(" ");
      buttons({ label: "Not now", act: "close" });
    } else if (bal < price) {
      parts.push(`${cap(theItem(it))} costs ${n(price)} GuerillaCoin. You have ${n(bal)}. Missions, achievements, and supply drops earn more.`);
      line.textContent = parts.join(" ");
      buttons({ label: "Missions", act: "missions" }, { label: "Not now", act: "close" });
    } else {
      parts.push(`${n(price)} GuerillaCoin. You have ${n(bal)}, and would have ${n(bal - price)} left.`);
      line.textContent = parts.join(" ");
      buttons({ label: "Buy", act: "buy" }, { label: "Not now", act: "close" });
    }
    show(more, "");
    note.textContent = "Only a preview: your picture is as it was until you choose to wear it.";
    note.hidden = false;
    open(ready ? yes : title);
  }

  /* In your Cache. */
  function ownIt(id, said) {
    const it = itemById(id);
    const p = getActive();
    if (!it || !p) return;
    cur = { id, mode: "own" };
    const worn = myWorn(p);
    const on = worn.includes(id);
    title.textContent = "In your Cache";
    name.textContent = it.country ? cap(flagOfText(it.country)) : it.name;
    meta.textContent = metaOf(it);
    drawPic(it, on ? worn : tryOn(worn, id, ownedIds(p)).worn, false);
    line.textContent = said || cameHow(p, it);
    buttons(on ? { label: "Take off", act: "off" } : { label: "Wear", act: "wear" }, { label: "Not now", act: "close" });
    const s = mySellable(id);
    if (s.ok) show(more, `<button type="button" class="item-sheet__link" data-act="sell">Sell back for ${n(s.coins)} GuerillaCoin</button>`);
    else show(more, s.reason === "earned" ? "Earned gear is never sold back." : s.reason === "cooldown" ? `Just received in a trade. It can be sold back ${longDay(s.ready) === longDay(new Date().toISOString()) ? "later today" : `on ${longDay(s.ready)}`}.` : "");
    note.hidden = true;
    open(title);
  }
  function cameHow(p, it) {
    if (FEATS[it.id] && !purchasesOf(depotOf(p)).some((b) => b.id === it.id)) return `${FEATS[it.id].how}.`;
    const dep = depotOf(p);
    let best = null;
    for (const b of purchasesOf(dep)) if (b.id === it.id && (!best || b.at >= best.at)) best = { at: b.at, price: b.price };
    for (const [tid, t] of Object.entries(dep.trades)) { const c = cleanTrade(tid, t); if (c && c.in.includes(it.id) && (!best || c.at > best.at)) best = { at: c.at, trade: true }; }
    if (!best) return "Yours.";
    const day = longDay(best.at);
    return best.trade ? `Came in a trade${day ? ` on ${day}` : ""}.` : `Bought${day ? ` on ${day}` : ""} for ${n(best.price)} GuerillaCoin.`;
  }

  /* Sell it back? */
  function askSell() {
    const it = itemById(cur.id);
    const s = mySellable(cur.id);
    if (!s.ok) { ownIt(cur.id); return; }
    cur = { id: cur.id, mode: "sell" };
    title.textContent = "Sell it back?";
    const after = o.balanceNow() + s.coins;
    const again = forSale(it, new Date()) ? `Buying it again costs ${n(priceOf(it))}.` : it.season ? `It is sold again ${SEASON_WHEN[it.season]}.` : "";
    line.textContent = `Sell back ${theItem(it)} for ${n(s.coins)} GuerillaCoin? It leaves your Cache and your picture. You will have ${n(after)}.${again ? ` ${again}` : ""}`;
    buttons({ label: "Sell back", act: "sold" }, { label: "Keep it", act: "keep" });
    show(more, "");
    yes.focus();
  }

  function open(focus) {
    if (!dlg.open) {
      const a = document.activeElement;
      /* The page may draw its cards again while the sheet is open: the
         way back is kept as a selector too. */
      opener = { el: a, sel: a && a.dataset ? (a.dataset.try ? `[data-try="${a.dataset.try}"]` : a.dataset.buy ? `[data-buy="${a.dataset.buy}"]` : a.dataset.more ? `[data-more="${a.dataset.more}"]` : a.dataset.wear ? `[data-wear="${a.dataset.wear}"]` : "") : "" };
      dlg.showModal();
    }
    (focus || title).focus();
  }
  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", () => {
    ticket++;
    pic.innerHTML = "";
    cur = null;
    const was = opener;
    opener = null;
    if (o.onClose) o.onClose();
    const back = was && was.el && was.el.isConnected ? was.el : was && was.sel ? document.querySelector(was.sel) || (was.sel.startsWith("[data-buy") ? document.querySelector(was.sel.replace("data-buy", "data-try")) : null) : null;
    if (back) back.focus();
  });
  dlg.addEventListener("click", async (e) => {
    if (e.target === dlg) { close(); return; }
    if (e.target.closest("[data-item-close]")) { close(); return; }
    const b = e.target.closest("[data-act]");
    if (!b || !cur || busy) return;
    const it = itemById(cur.id);
    const act = b.dataset.act;
    if (act === "close" || act === "done") { close(); return; }
    if (act === "missions") { location.href = "/you/missions/"; return; }
    if (act === "keep") { ownIt(cur.id); return; }
    if (act === "sell") { askSell(); return; }
    if (act === "wear" || act === "off") {
      const r = act === "wear" ? wearIt(cur.id) : toggleItem(cur.id);
      const text = act === "wear" ? r : r.ok ? `Took off ${yourItem(it)}.` : "This browser could not save that. Try again.";
      if (o.say) o.say(text);
      close();
      return;
    }
    if (act === "buy") {
      busy = true;
      const r = await o.buyVia(it);
      busy = false;
      if (!r.ok) {
        line.textContent = r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
          : r.reason === "not-sold" ? `${cap(theItem(it))} is not on sale today.`
          : r.reason === "service" ? `${r.text} Nothing was spent.` : "This browser could not save that, so nothing was spent. Try again.";
        buttons({ label: "Not now", act: "close" });
        title.focus();
        return;
      }
      cur = { id: it.id, mode: "bought" };
      title.textContent = "Bought";
      line.textContent = `Bought. You have ${n(r.balance)} GuerillaCoin left.`;
      if (o.say) o.say(`Bought ${theItem(it)}. ${n(r.balance)} GuerillaCoin left. It is in your cache.`);
      buttons({ label: "Wear it", act: "wear" }, { label: "Done", act: "done" });
      note.hidden = true;
      title.focus();
      if (o.onChange) o.onChange();
      return;
    }
    if (act === "sold") {
      busy = true;
      const r = await o.sellVia(it);
      busy = false;
      cur = { id: it.id, mode: "after" };
      title.textContent = r.ok ? "Sold back" : "Not sold back";
      line.textContent = r.ok ? `Sold back ${theItem(it)}. ${n(r.coins)} GuerillaCoin added: you have ${n(r.balance)}.`
        : r.reason === "service" ? `${r.text} Nothing changed.` : r.reason === "cooldown" ? "Just received in a trade. It can be sold back a day after it came." : "That could not be sold back, so nothing changed. Try again.";
      if (r.ok && o.say) o.say(line.textContent);
      buttons({ label: "Done", act: "done" });
      show(more, "");
      drawPic(it, myWorn(), false);
      title.focus();
      if (o.onChange) o.onChange();
    }
  });

  /* Wear it, by the wearing rules: a fifth piece of gear takes the place
     of the last one (B13), and the line names what came off. */
  function wearIt(id) {
    const p = getActive();
    const it = itemById(id);
    const r = tryOn(myWorn(p), id, ownedIds(p));
    if (!setWorn(r.worn)) return "This browser could not save that. Try again.";
    const off = r.replaced.map((x) => yourItem(itemById(x)));
    return `Wearing ${it.country ? flagOfText(it.country) : lower(it.name)}${off.length ? `, in place of ${list(off)}` : ""}.`;
  }

  return { tryIt, ownIt, get open() { return dlg.open; }, get id() { return cur && cur.id; } };
}

/* A sale back, made where your coins are kept: by the account service
   once the Trading Post keeps them (POST /trade/sell), else in this
   browser. { ok, reason, coins, balance, text }. */
export async function sellBackWhereKept(it) {
  const { sellItem, recordSold } = await import("./my-outfit.js");
  if (document.querySelector('meta[name="gt-api"]')) {
    const m = await import("./trade-sync.js");
    if (m.keptPurse()) {
      try {
        const api = await import("../net/trade-api.js");
        try {
          const v = await api.sellTrade(it.id);
          m.fold(v);
          recordSold(it.id);
          return { ok: true, coins: v.sold ? v.sold.coins : 0, balance: v.coins };
        } catch (e) { return { ok: false, reason: "service", text: api.tradeErrorText(e) }; }
      } catch { return { ok: false, reason: "service", text: "The account service could not be reached. Check the connection and try again." }; }
    }
  }
  return sellItem(it.id);
}
