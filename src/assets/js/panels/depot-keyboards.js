/* Keyboards in the Supply Depot (release 303, WQ6; plans/keyboards.md and
   plans/wave-quarters.md), in both builds: the third part of the switch,
   You, Keyboards and Quarters.

   A keyboard is a Depot item of the Keyboard slot (engine/depot.js), so it
   is bought, sold back at half and traded exactly as gear is, with the
   same price by grade (Standard 50, Rare 150, Unique 400). It is never
   worn: the body always holds the G board (the owner, November 28, 2026).
   One keyboard is on the desk of your quarters at a time (the Keyboard
   place, engine/quarters.js), seen in the room from the Bungalow up and
   on your public page while Show my keyboard is on.

   A PART (a set of keycaps, a case, a voice, a mat and the rest) is not a
   keyboard and is never put in use as one: its sheet leads to the
   workbench, where a build wears it (keyboards/parts.js). A whole keyboard
   is the board of a build: Use it makes that build the one you
   type on, and one just bought arrives as a build of its own
   (social/my-keyboard.js).

   The groups follow the keyboards' own kinds: Boards, Keycaps, Cases,
   Artisan keys, Cables and Wrist rests (engine/keyboard-catalog.js).
   pages/depot-page.js draws the shelves and opens them as it does the
   gear's; this file says what is in them, draws each picture only as its
   shelf opens (keyboards/draw.js loads the drawing code then), and fills
   the one sheet for every thing (social/item-sheet.js) for a keyboard:
   Buy, or Put on your desk and Take off your desk, Sell back, and List on
   the Trading Post. The purchase and the sale go by the same roads as
   gear's, which the page hands in. */

import { getActive } from "../profiles.js";
import { mount as mountDepot } from "./depot.js";
import { partnerItems, partnerDef } from "../engine/partner-keyboards.js";
import { ITEMS, itemById, priceOf as depotPrice, ownedIds, forSale, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { KEYBOARD_GROUPS } from "../engine/keyboard-catalog.js";
import { kindOf, stepOf, STEPS } from "../engine/quarters.js";
import { boardNow, useBoard, boardArrived } from "../social/my-keyboard.js";
import { mySellable } from "../social/my-outfit.js";
import { tradable } from "../engine/trading-post.js";
import { listedHere } from "../social/purse-kept.js";
import { sheetCore, balanceLine } from "../social/item-sheet.js";
import { writePreference } from "../util/pref-write.js";
import { sheetPic, isBoard, fillKeyboards } from "../keyboards/draw.js";
import { partOf, wornFor } from "../keyboards/parts.js";
import { htmlEscape } from "../util/dom.js";
import { quartersShown } from "../util/quarters-switch.js";

/* site.quarters.shown (put away on December 20, 2026): with the room away,
   no word here names the desk of your room. A keyboard you choose still
   skins the keyboard under the typing text and the key map in Stats, and
   shows on your public page, so these words say "your keyboard" instead. */

const n = (v) => Number(v).toLocaleString("en-US");
const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const withAccounts = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');
/* The desk is drawn from the Bungalow, the third step (art/quarters/room.mjs PLACE_FROM). */
const DESK_FROM = 3;

/* The shelves, in the groups' order; a shelf with nothing in it is not shown. */
export const SECTIONS = [
  ...KEYBOARD_GROUPS.map((g) => ({ slot: `k-${g.id}`, group: g.id, head: g.head, note: g.note })),
  /* Made with partners (release 307, WQ8): present only when the account service has told the page of some, in a build with accounts. */
  { slot: "k-partners", group: "partners", head: "Made with partners", note: "Keyboards made with keyboard makers, sold for GuerillaCoin like any other." },
];
/* What a partner keyboard's build brings with it (release K9): its voice and
   lights play when it is on the desk, with no need to buy those parts, since
   the keyboard itself was bought. Said plainly on its card. */
export function buildNoteOf(id) {
  const d = partnerDef(id);
  if (!d) return "";
  const bits = [d.voice ? "voice" : "", d.lights && d.lights.mode ? "lights" : ""].filter(Boolean);
  return bits.length ? `Its ${bits.join(" and ")} ${bits.length > 1 ? "play" : "plays"} when ${quartersShown() ? "it is on your desk" : "you use it"}. You do not need to buy ${bits.length > 1 ? "them" : "it"} separately.` : "";
}
const lineOf = (it) => it.note || (it.partner && it.maker ? `Made with ${it.maker}.` : "") || (KEYBOARD_GROUPS.find((g) => g.id === it.group) || {}).note || "";

/* What a shelf holds for this profile: { key, id, name, grade, mine, line }. */
export function entriesOf(slot, p, own = new Set(ownedIds(p))) {
  const sec = SECTIONS.find((s) => s.slot === slot);
  if (!sec) return [];
  return groupItems(sec.group, own).map((it) => ({ key: it.id, id: it.id, name: it.name, grade: it.grade, mine: own.has(it.id), line: lineOf(it), ...(FEATS[it.id] ? { earn: FEATS[it.id].how } : {}) }));
}
/* The partners' shelf holds what is on sale and what you own, retired or not. */
const groupItems = (group, own) => (group === "partners" ? partnerItems().filter((it) => forSale(it, new Date()) || own.has(it.id)) : ITEMS.filter((it) => it.slot === "keyboard" && it.group === group));
export const allEntries = (p) => { const own = new Set(ownedIds(p)); return SECTIONS.flatMap((s) => entriesOf(s.slot, p, own).map((e) => ({ ...e, slot: s.slot }))); };
export const findEntry = (key, p = getActive()) => allEntries(p).find((e) => e.key === key) || null;
export const priceOf = (e) => depotPrice(itemById(e.key));

/* Where a keyboard is: on the desk, or in the cache. A part is in use while
   the build you type on wears it. */
export function stateOf(e, p = getActive()) {
  const part = partOf(e.id);
  if (part) { const on = wornFor(p).ids[part.kind] === e.id; return { placed: on, text: on ? "On your keyboard" : "Not on your keyboard" }; }
  const on = boardNow(p) === e.id;
  if (!quartersShown()) return { placed: on, text: on ? "In use" : "Not in use" };
  return { placed: on, text: on ? "On your desk" : "Not on your desk" };
}
/* The words for what the desk shows now: a line, when the room has no desk yet. */
function deskLine(p) {
  if (!quartersShown()) return "";
  const step = stepOf(p);
  if (step >= DESK_FROM) return "";
  const kind = kindOf(p);
  return `Your desk shows it from the ${(kind.steps && kind.steps[DESK_FROM - 1]) || STEPS[DESK_FROM - 1].name}.`;
}

/* A keyboard put in use: the first time in this browser, the keyboard
   under the typing text comes on with it, so what was bought is seen; the
   sheet says so and turns it off in one press. A keyboard that already
   shows, or a later one, changes nothing there. */
const SHOWN_KEY = "tt:board-shown";
function typeOn(id) {
  const first = (() => { try { return !localStorage.getItem(SHOWN_KEY); } catch { return false; } })();
  const off = ((getActive() || {}).preferences || {}).showVirtualKeyboard !== true;
  const ok = useBoard(id);
  if (!ok) return { ok, shown: false };
  try { localStorage.setItem(SHOWN_KEY, "1"); } catch { /* storage off */ }
  return { ok, shown: first && off && !!writePreference("showVirtualKeyboard", true) };
}

/* ctx: { balanceNow, say, buy(it), sell(it), changed(), onClose } where
   buy is given only on the Supply Depot, the one place a keyboard is
   bought, and sell(it) sells one back: { ok, coins, reason, text }. */
export function openKeyboard(e, ctx, said = "") {
  const core = sheetCore();
  const fresh = e && findEntry(e.key);
  if (!core || !fresh) return;
  e = fresh;
  const it = itemById(e.key), p = getActive();
  const balance = ctx.balanceNow(), price = priceOf(e);
  const spec = {
    name: e.name, grade: GRADE_NAMES[e.grade] || "", price, priceText: e.earn || "", where: it && it.partner && it.maker ? `Made with ${it.maker}.` : e.line || "", wide: isBoard(e.id),
    pic: () => sheetPic(e.id), line: said, buttons: [], links: [], onClose: ctx.onClose,
  };
  let sale = null;
  if (e.mine) {
    const st = stateOf(e, p);
    spec.state = st.text;
    const R = quartersShown();
    const part = partOf(e.id);
    if (part) spec.buttons.push({ label: st.placed ? "Open the workbench" : "Fit it on the workbench", href: `/keyboard/#wb-part-${part.kind}` });
    else spec.buttons.push(st.placed ? { label: R ? "Take off your desk" : "Stop using it", act: "away" } : { label: R ? "Put on your desk" : "Use it", act: "place" });
    spec.line = said || deskLine(p);
    sale = mySellable(e.id);
    /* Listed, sold back or earned: as gear's own sheet has it (social/item-sheet.js). */
    if (withAccounts() && listedHere(e.id)) {
      spec.links.push({ label: "See your listing", href: "/you/trades/" });
      spec.note = "Listed in Trades. Withdraw the listing to sell it back.";
    } else if (sale.ok && ctx.sell) {
      spec.links.push({ label: `Sell back for ${n(sale.coins)} GuerillaCoin`, act: "sell" });
      if (withAccounts() && tradable(e.id)) spec.links.push({ label: "List in Trades", href: `/you/trades/#list-${e.id}` });
    } else if (!sale.ok && sale.reason === "earned") {
      spec.note = "Earned things are never sold back.";
    } else if (!sale.ok && sale.reason === "cooldown") {
      spec.note = `Just received in a trade. It can be sold back ${new Date(sale.ready).toDateString() === new Date().toDateString() ? "later today" : `on ${new Date(sale.ready).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}.`;
    }
  } else {
    spec.state = e.earn || !forSale(it, new Date()) || !ctx.buy ? "Not yours yet" : "";
    if (e.earn) { spec.line = `${e.earn}, never sold.`; spec.buttons.push({ label: "See achievements", href: "/stats/#achievements" }); }
    else if (!forSale(it, new Date())) spec.line = "Not on sale today.";
    else if (!ctx.buy) spec.buttons.push({ label: "Get it in the Shop", href: `/you/shop/#item-${e.key}` });
    else {
      spec.line = balanceLine(balance, price);
      spec.buttons.push(balance < price ? { label: "Earn coins", href: "/you/missions/" } : { label: `Buy for ${n(price)}`, act: "buy" });
    }
  }
  if (!spec.note && it && it.partner) spec.note = buildNoteOf(e.id);
  let busy = false;
  spec.onAct = async (act) => {
    if (busy) return;
    if (act === "keep") { openKeyboard(e, ctx); return; }
    if (act === "sell" && sale && sale.ok) {
      const placed = stateOf(e, getActive()).placed;
      core.show({
        ...spec, state: "Sell it back?", price: null, priceText: "", links: [], note: "",
        line: `Sell back the ${low(e.name)} for ${n(sale.coins)} GuerillaCoin? It leaves your items${placed ? (quartersShown() ? " and your desk" : " and your keyboard") : ""}. Buying it again costs ${n(price)}.`,
        buttons: [{ label: "Sell back", act: "sold" }, { label: "Keep it", act: "keep" }], focus: "[data-act=sold]",
      });
      return;
    }
    if (act === "sold" && ctx.sell) {
      busy = true;
      let r;
      try { r = await ctx.sell(it); } finally { busy = false; }
      const line = r.ok ? `Sold back the ${low(e.name)} for ${n(r.coins)} GuerillaCoin.`
        : r.reason === "service" ? `${r.text} Nothing changed.` : r.reason === "cooldown" ? "Just received in a trade. It can be sold back a day after it came." : "That could not be sold back, so nothing changed. Try again.";
      if (r.ok) ctx.say(line);
      core.show({ ...spec, state: r.ok ? "Sold back" : "Not sold back", price: null, priceText: "", links: [], note: "", line, buttons: [{ label: "Done", act: "done" }] });
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act === "hide") {
      writePreference("showVirtualKeyboard", false);
      core.set({ line: "It no longer shows under your typing text. The workbench turns it on again.", links: [], focus: "[data-act=done]" });
      return;
    }
    if (act === "use" || (act === "place" && !quartersShown())) {
      const r = typeOn(e.id);
      const line = r.ok ? `The ${low(e.name)} is your keyboard now${r.shown ? ", and shows under your typing text" : ""}.` : "This browser could not save that. Try again.";
      ctx.say(line);
      if (act === "use" || r.shown) {
        core.show({
          ...spec, state: r.ok ? "In use" : spec.state, price: null, priceText: "", note: "", line, buttons: [{ label: "Done", act: "done" }],
          links: r.shown ? [{ label: "Hide it while I type", act: "hide" }] : [], focus: "[data-act=done]",
        });
      } else core.close();
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act === "place" || act === "away") {
      const ok = useBoard(act === "place" ? e.id : null);
      ctx.say(ok ? (act === "place" ? (quartersShown() ? `The ${low(e.name)} is on your desk.` : `The ${low(e.name)} is your keyboard now.`) : (quartersShown() ? "Your desk is clear." : `You stopped using the ${low(e.name)}.`)) : "This browser could not save that. Try again.");
      core.close();
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act !== "buy" || !ctx.buy) return;
    busy = true;
    let r;
    try { r = await ctx.buy(it, { waiting: (t) => core.set({ line: t, focus: "[data-act=buy]" }) }); } finally { busy = false; }
    if (r.ok) {
      if (isBoard(e.id)) boardArrived(e.id);
      /* In the Depot a keyboard bought leaves the shelf: say where it is. */
      ctx.say(`Bought: the ${low(e.name)}. It is in Your items.`);
      if (ctx.changed) await ctx.changed();
      core.show({
        ...spec, state: `Bought. You have ${n(ctx.balanceNow())} coins.`, price: null, priceText: "", note: "", links: [],
        line: isBoard(e.id) ? "It is in Your items. Use it now or leave it for later." : "It is in Your items. Fit it to your keyboard on the workbench now or leave it for later.",
        buttons: [isBoard(e.id) ? { label: quartersShown() ? "Put on your desk" : "Use it", act: "use" } : { label: "Workbench", href: "/keyboard/" }, { label: "Done", act: "done" }], focus: "[data-item-buttons] .btn",
      });
      return;
    }
    core.set({
      line: r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
        : r.reason === "service" ? `${r.text} Nothing was spent.` : "This browser could not save that, so nothing was spent. Try again.",
      buttons: [{ label: "Close", act: "close" }],
    });
  };
  core.show(spec);
}

/* ctx: { balanceNow, say, mark, buy(it), sell(it), onBought, onClose } */
export function mountKeyboards(ctx) {
  if (!sheetCore()) return null;
  /* The shelves, for panels/depot.js to draw as it draws the gear's. */
  function sections(p) {
    const own = new Set(ownedIds(p));
    return SECTIONS.map((s) => {
      const all = entriesOf(s.slot, p, own);
      if (!all.length) return null;
      /* The partners' shelf also holds what you own and is retired: that is not for sale, so it does not count here. */
      const sale = all.filter((e) => !e.earn && (s.group !== "partners" || forSale(itemById(e.key), new Date())));
      if (s.group === "partners" && !sale.length) return null;
      /* Only what is for sale and not yours: what you own is in Your cache. */
      const fresh = sale.filter((e) => !e.mine);
      /* What is earned and not yet yours waits under See all, with how it is earned (release K8). */
      const later = all.filter((e) => !e.mine && e.earn);
      return { ...s, shown: fresh, later, state: !sale.length ? "Nothing on sale today" : !fresh.length ? "Nothing left to buy" : `${n(fresh.length)} on sale`, sig: all.map((e) => e.key).join(",") };
    }).filter(Boolean);
  }
  /* A card, of the gear's own look: the portrait (the part itself, or the
     whole keyboard, alone; plans/shop-items.md), the name, the price, and
     Buy. */
  function cardHtml(e) {
    const price = priceOf(e);
    const state = `${ctx.mark("coin")}<span>${n(price)}</span>`;
    const buy = `<button type="button" class="btn btn--small depot-item__buy" data-buy-k="${htmlEscape(e.key)}" aria-label="Buy ${htmlEscape(e.name)} for ${n(price)} GuerillaCoin">Buy</button>`;
    return `<li class="shelf__item depot-item" id="item-${htmlEscape(e.key)}">`
      + `<button type="button" class="depot-item__btn" data-see-k="${htmlEscape(e.key)}">`
      + `<span class="depot-item__art kb-art" data-kb="${htmlEscape(e.key)}" data-kb-view="portrait" data-kb-width="112" aria-hidden="true"></span>`
      + `<span class="depot-item__name">${htmlEscape(e.name)}</span>`
      + `<span class="depot-item__price">${state}</span></button>${buy}</li>`;
  }
  /* A thing earned and not yet yours, under See all: its picture, its name and how it is earned. Pressed, it opens the item sheet, as a card does (release 531). */
  const laterHtml = (e) => `<li class="depot-later__item"><button type="button" class="depot-later__btn" data-see-k="${htmlEscape(e.key)}"><span class="depot-item__art kb-art" data-kb="${htmlEscape(e.key)}" data-kb-view="portrait" data-kb-width="112" aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape(e.name)}</span><span class="depot-later__when">${htmlEscape(e.earn)}</span></button></li>`;
  const fill = (d) => fillKeyboards(d);
  const sheetCtx = { balanceNow: ctx.balanceNow, say: ctx.say, buy: ctx.buy, sell: ctx.sell, changed: () => ctx.onBought(), onClose: () => ctx.onClose?.() };
  /* A card pressed: the one sheet. */
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-buy-k], [data-see-k]");
    if (!b || !b.closest("[data-depot-keyboards]")) return;
    const e = findEntry(b.dataset.buyK || b.dataset.seeK);
    /* Something you own is not shown in the Depot: it is in Your cache. */
    if (e && e.mine) { location.assign(`/you/items/#${e.key}`); return; }
    if (e) openKeyboard(e, sheetCtx);
  }, ctx.signal ? { signal: ctx.signal } : undefined);
  return { sections, cardHtml, laterHtml, fill };
}

/* The Depot panel opened on this part (panels/host.js). */
export function mount(el, opts = {}) { return mountDepot(el, { ...opts, part: "keyboards" }); }
