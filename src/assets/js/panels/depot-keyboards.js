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

   The groups follow the keyboards' own kinds: Boards, Keycaps, Cases,
   Artisan keys, Cables and Wrist rests (engine/keyboard-catalog.js).
   The Depot's hall sells them at its Keyboards stand (panels/depot-
   stock.js), and the Cache lists them; this file says what is in each
   group, draws each picture when it is asked for (keyboards/draw.js
   loads the drawing code then), and fills
   the one sheet for every thing (social/item-sheet.js) for a keyboard:
   Buy, or Put on your desk and Take off your desk, Sell back, and List on
   the Trading Post. The purchase and the sale go by the same roads as
   gear's, which the page hands in. */

import { getActive } from "../profiles.js";
import { partnerItems, partnerDef } from "../engine/partner-keyboards.js";
import { ITEMS, itemById, priceOf as depotPrice, owns, forSale, countryWorn, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { KEYBOARD_GROUPS } from "../engine/keyboard-catalog.js";
import { kindOf, stepOf, STEPS, placesOf } from "../engine/quarters.js";
import { placeThing, myKeyboards } from "../social/my-quarters.js";
import { mySellable } from "../social/my-outfit.js";
import { tradable } from "../engine/trading-post.js";
import { sheetCore } from "../social/item-sheet.js";
import { keyboardSvg } from "../keyboards/draw.js";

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
  return bits.length ? `Its ${bits.join(" and ")} ${bits.length > 1 ? "play" : "plays"} when it is on your desk. You do not need to buy ${bits.length > 1 ? "them" : "it"} separately.` : "";
}
const lineOf = (it) => it.note || (it.partner && it.maker ? `Made with ${it.maker}.` : "") || (KEYBOARD_GROUPS.find((g) => g.id === it.group) || {}).note || "";

/* What a shelf holds for this profile: { key, id, name, grade, mine, line }. */
export function entriesOf(slot, p) {
  const sec = SECTIONS.find((s) => s.slot === slot);
  if (!sec) return [];
  return groupItems(sec.group).map((it) => ({ key: it.id, id: it.id, name: it.name, grade: it.grade, mine: owns(p, it.id), line: lineOf(it), ...(FEATS[it.id] ? { earn: FEATS[it.id].how } : {}) }));
}
/* The partners' shelf holds what is on sale and what you own, retired or not. */
const groupItems = (group) => (group === "partners" ? partnerItems().filter((it) => forSale(it, new Date()) || owns(getActive(), it.id)) : ITEMS.filter((it) => it.slot === "keyboard" && it.group === group));
export const allEntries = (p) => SECTIONS.flatMap((s) => entriesOf(s.slot, p).map((e) => ({ ...e, slot: s.slot })));
export const findEntry = (key, p = getActive()) => allEntries(p).find((e) => e.key === key) || null;
export const priceOf = (e) => depotPrice(itemById(e.key));

/* Where a keyboard is: on the desk, or in the cache. */
export function stateOf(e, p = getActive()) {
  const on = placesOf(p, myKeyboards(p), countryWorn(p)).keyboard === e.id;
  return { placed: on, text: on ? "On your desk" : "Not on your desk" };
}
/* The words for what the desk shows now: a line, when the room has no desk yet. */
function deskLine(p) {
  const step = stepOf(p);
  if (step >= DESK_FROM) return "";
  const kind = kindOf(p);
  return `Your desk shows it from the ${(kind.steps && kind.steps[DESK_FROM - 1]) || STEPS[DESK_FROM - 1].name}.`;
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
    name: e.name, grade: GRADE_NAMES[e.grade] || "", price, priceText: e.earn || "", where: it && it.partner && it.maker ? `Made with ${it.maker}.` : e.line || "", wide: true,
    pic: () => keyboardSvg(e.id, "card", { width: 300 }), line: said, buttons: [], links: [], onClose: ctx.onClose,
  };
  let sale = null;
  if (e.mine) {
    const st = stateOf(e, p);
    spec.state = st.text;
    spec.buttons.push(st.placed ? { label: "Take off your desk", act: "away" } : { label: "Put on your desk", act: "place" });
    spec.line = said || deskLine(p);
    sale = mySellable(e.id);
    if (sale.ok && ctx.sell) {
      spec.links.push({ label: `Sell back for ${n(sale.coins)} GuerillaCoin`, act: "sell" });
      if (withAccounts() && tradable(e.id)) spec.links.push({ label: "List on the Trading Post", href: `/town/trading-post/#list-${e.id}` });
    } else if (!sale.ok && sale.reason === "earned") {
      spec.note = "Earned things are never sold back.";
    } else if (!sale.ok && sale.reason === "cooldown") {
      spec.note = `Just received in a trade. It can be sold back ${new Date(sale.ready).toDateString() === new Date().toDateString() ? "later today" : `on ${new Date(sale.ready).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}.`;
    }
  } else {
    spec.state = "Not yours yet";
    if (e.earn) { spec.line = `${e.earn}, never sold.`; spec.buttons.push({ label: "See achievements", href: "/stats/#achievements" }); }
    else if (!forSale(it, new Date())) spec.line = "Not on sale today.";
    else if (!ctx.buy) spec.buttons.push({ label: "Get it in the Supply Depot", href: `/town/depot/#item-${e.key}` });
    else if (balance < price) {
      spec.line = `You have ${n(balance)}. Missions, achievements, and supply drops earn more.`;
      spec.buttons.push({ label: "Missions", href: "/town/central/#board" });
    } else spec.buttons.push({ label: "Buy", act: "buy" });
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
        line: `Sell back the ${low(e.name)} for ${n(sale.coins)} GuerillaCoin? It leaves your Cache${placed ? " and your desk" : ""}. Buying it again costs ${n(price)}.`,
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
    if (act === "place" || act === "away") {
      const ok = placeThing("keyboard", act === "place" ? e.id : null);
      ctx.say(ok ? (act === "place" ? `The ${low(e.name)} is on your desk.` : "Your desk is clear.") : "This browser could not save that. Try again.");
      core.close();
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act !== "buy" || !ctx.buy) return;
    busy = true;
    let r;
    try { r = await ctx.buy(it); } finally { busy = false; }
    if (r.ok) {
      ctx.say(`Bought: the ${low(e.name)}. Put it on your desk, or leave it in your cache.`);
      if (ctx.changed) await ctx.changed();
      openKeyboard(e, ctx, "Bought.");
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
