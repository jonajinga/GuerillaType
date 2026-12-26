/* Things for your quarters in the Supply Depot (plans/quarters.md, Q1,
   Q2a and Q2b), in both builds, sold beside the gear (the owner,
   November 29, 2026: "Your quarters items for sale should be in the
   supply depot store along with the Gear"). Made one system with the
   gear in release 301 (WQ4; plans/wave-quarters.md): the Quarters part
   of the Supply Depot and of Your cache, in the groups' own order,
   Furniture, Walls and floors, Outside, Kinds and styles, and Art
   frames (a group with nothing for sale does not show; Rooms and Pets
   wait for what they will hold).

   Standard 50, Rare 150 and Unique 400, all sold at once (the owner's
   answer D1); the Airship, the Submarine and the Lighthouse
   headquarters are earned, never sold, and wait under See all with the
   achievement that earns them.

   pages/depot-page.js draws the shelves and opens and closes them as
   it does the gear's; this file says what is in them, draws each
   picture only as its shelf opens, with the approved drawings' own code
   (assets/js/quarters/art), so the Depot loads no quarters drawing
   until then, and fills the one sheet for every thing
   (social/item-sheet.js) for a quarters thing: Buy, or where it goes.
   The price is always the tables' (engine/quarters.js priceOfKey), and
   the purchase is kept by social/my-quarters.js, or, once the Trading
   Post keeps an account's coins, made by the account service
   (social/trade-sync.js buyQuartersHere). Building a step needs
   practice too, so Build stays in Your quarters. */

import { hasPortrait, portraitSvg } from "../util/shop-portrait.js";
import { getActive } from "../profiles.js";
import { mount as mountDepot } from "./depot.js";
import { THINGS, PLACES, OUTSIDE, KINDS, STYLES, STEPS, PREFIX, GRADE_NAMES, NEED_NAMES, FRAMES, FREE_FRAME, priceOfKey, ownsThing, ownedThings, ownsKind, ownsStyle, ownsFrame, stepOf, placesOf, thingById, kindOf, styleOf, artOf, petOfThing, petLookOf, homeById, PET_PLACE } from "../engine/quarters.js";
import { countryWorn } from "../engine/depot.js";
import { buyQuartersThing, buyQuartersLook, buyQuartersFrame, chooseKind, chooseStyle, chooseArt, placeThing, myKeyboards, clearPlacedKey } from "../social/my-quarters.js";
import { mySellable } from "../social/my-outfit.js";
import { tradable } from "../engine/trading-post.js";
import { sheetCore } from "../social/item-sheet.js";
import { loadPetArt, petThumb, homeThumb } from "../pets/draw.js";
import { parsePicture } from "../og/picture.js";
/* The picture a person shows: the one chosen, or the one their profile draws (social/my-picture.js). */
import { shownPicture } from "../social/my-picture.js";
import { htmlEscape } from "../util/dom.js";

const n = (v) => Number(v).toLocaleString("en-US");
const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const GRADES = { ...GRADE_NAMES, revolutionary: "Revolutionary" };
const withAccounts = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');
const has = (place) => THINGS.some((t) => t.place === place);

/* The shelves, in the group's order (Rooms and Pets are not here yet: a
   group with nothing for sale does not show). A shelf holds the things
   of several places, or the kinds and the styles together. */
const shelf = (slot, head, places, note) => ({ slot, head, places: places.filter(has), note });
export const SECTIONS = [
  shelf("q-furniture", "Furniture", ["shelf", "library", "desk", "wall", "window", "floor", "light"], "Things for the trophy shelf, the library shelf, the desk, the wall, the window, the floor, and the lights. Each says where it goes."),
  shelf("q-walls", "Walls and floors", ["wallpaper", "flooring"], "Wallpaper for the walls and flooring for the floor."),
  shelf("q-outside", "Outside", ["door", "roof", "yard"], "What visitors see with your room: the door, the roof, and the yard."),
  shelf("q-pets", "Pets", ["pet", "home"], "Pets for your room, and beds and homes for them. A pet is yours to name, and sleeps at night. Three pets are earned, never sold."),
  { slot: "q-kinds", head: "Kinds and styles", note: "A kind changes how your room looks, inside and out, at all five steps, and keeps every step and every thing in its place. A style changes only the outside of one step of the field quarters." },
  { slot: "q-art", head: "Art frames", note: "A frame holds the art on your room's wall. The plain wood frame is yours already." },
].filter((s) => s.places === undefined || s.places.length);
/* The old section ids, as a link from Your quarters or an old address
   names them (#depot-sec-q-kind, #depot-sec-q-shelf): the shelf now
   holding them. */
export function shelfOf(legacy) {
  const k = String(legacy).replace(/^q-/, "");
  if (k === "kind" || k === "style" || k === "kinds") return "q-kinds";
  if (k === "art") return "q-art";
  if (k === "pet" || k === "pets" || k === "home") return "q-pets";
  const s = SECTIONS.find((x) => x.places && (x.places.includes(k) || x.slot === `q-${k}`));
  return s ? s.slot : String(legacy);
}

/* What a shelf holds for this profile: { key, id, name, grade, mine,
   earn, what, step, line }. `key` is what depot.bought keeps after q:. */
export function entriesOf(slot, p, things = new Set(ownedThings(p))) {
  const step = Math.max(1, stepOf(p));
  if (slot === "q-kinds") {
    return [
      ...KINDS.filter((k) => k.grade !== "free").map((k) => ({ key: `kind-${k.id}`, id: k.id, name: k.name, grade: k.grade, earn: k.earn, mine: ownsKind(p, k.id), what: "kind", step, line: `A kind of room: the ${k.steps[step - 1]} at your step.` })),
      ...STYLES.map((s) => ({ key: s.id, id: s.id, name: s.name, grade: s.grade, earn: s.earn, mine: ownsStyle(p, s.id), what: "style", step: s.step, line: `A style for the outside of the ${STEPS[s.step - 1].name}.` })),
    ];
  }
  if (slot === "q-art") return FRAMES.filter((f) => f.grade !== "free").map((f) => ({ key: f.id, id: f.id, name: f.name, grade: f.grade, mine: ownsFrame(p, f.id), what: "frame", line: "Holds the art on your wall, in the Art place." }));
  const sec = SECTIONS.find((s) => s.slot === slot);
  if (!sec || !sec.places) return [];
  const out = [];
  for (const place of sec.places) {
    const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === place) || { name: "Pet's bed" };
    for (const t of THINGS.filter((x) => x.place === place)) {
      const a = petOfThing(t.id);
      out.push({ key: t.id, id: t.id, name: t.name, grade: t.grade, ...(t.earn ? { earn: t.earn } : {}), mine: things.has(t.id), what: t.kind === "home" ? "home" : "thing", place,
        line: a ? `${a.line} Lives in ${low(a.lives)}.` : t.kind === "home" ? `A bed or home for ${t.home === "bamboo" || t.home === "ring" ? "a parrot" : "a dog, a cat, a tortoise, a panther cub, or a gorilla pup"}. Choose it under Your pet.` : `For the ${low(pl.name)} place.` });
    }
  }
  return out;
}
/* Everything, for a link to one card. */
export const allEntries = (p) => { const things = new Set(ownedThings(p)); return SECTIONS.flatMap((s) => entriesOf(s.slot, p, things).map((e) => ({ ...e, slot: s.slot }))); };
export function findEntry(key, p = getActive()) { return allEntries(p).find((e) => e.key === key) || null; }
/* A quarters thing or frame by its key ("q:desk-mug", release 302, WQ5),
   for the Trading Post: its entry (name, grade, where it goes, the shelf
   it sits on) or null. */
export function infoOfKey(key, p = getActive()) {
  return typeof key === "string" && key.startsWith(PREFIX) ? findEntry(key.slice(PREFIX.length), p) : null;
}
/* A thing and a frame are drawn square; a kind and a style as a scene. */
/* A portrait is square: the thing alone, a house among them (plans/shop-items.md). Only a pet, a character, keeps its own drawing. */
export const square = (e) => hasPortrait(PREFIX + e.key) || e.what === "thing" || e.what === "frame" || e.what === "home";
export const priceOf = (e) => (e.earn ? null : priceOfKey(PREFIX + e.key));

/* ---- where a thing is, in words ---- */
const PLACE_TEXT = { shelf: "On your trophy shelf", library: "On your library shelf", desk: "On your desk", wall: "On your wall", wallpaper: "On your walls", window: "In your window", floor: "On your floor", flooring: "On your floor", light: "Lighting your room", pet: "At your pet's bed", door: "On your door", roof: "On your roof", yard: "In your yard" };
/* { placed, text } for a thing you own: "On your desk", or "Not placed". */
export function stateOf(e, p = getActive()) {
  let placed = false, text = "";
  if (e.what === "thing") { placed = placesOf(p, myKeyboards(p), countryWorn(p))[e.place] === e.id; text = e.place === PET_PLACE && petOfThing(e.id) ? "In your pet's bed place" : PLACE_TEXT[e.place] || "Placed"; }
  else if (e.what === "home") { const t = thingById(e.id), look = (id) => petLookOf(p, id).home; placed = !!t && ownedPetUses(p, t.home, look); text = "Your pet lives in it"; }
  else if (e.what === "kind") { placed = kindOf(p) === e.id; text = "Your room wears this"; }
  else if (e.what === "style") { placed = styleOf(p, e.step) === e.id; text = `Outside the ${low(STEPS[e.step - 1].name)}`; }
  else if (e.what === "frame") { placed = artOf(p).frame === e.id; text = "Holds your art"; }
  return { placed, text: placed ? text : "Not placed" };
}
/* Does a pet of yours live in this bed or home? */
function ownedPetUses(p, home, look) {
  const h = homeById(home);
  return !!h && h.pets.some((id) => ownsThing(p, `animal-${id}`) && look(id) === home);
}
/* Place it, or put it away: true when kept. A kind is never put away. */
function placeIt(e, on) {
  if (e.what === "thing") return placeThing(e.place, on ? e.id : null);
  if (e.what === "kind") return on ? chooseKind(e.id) : true;
  if (e.what === "style") return chooseStyle(e.step, on ? e.id : null);
  return chooseArt({ frame: on ? e.id : FREE_FRAME });
}
function placedLine(e, on) {
  if (e.what === "thing") { const pl = [...PLACES, ...OUTSIDE].find((x) => x.id === e.place); return on ? `${e.name} stands in the ${low(pl.name)} place.` : `The ${low(pl.name)} place is empty.`; }
  if (e.what === "kind") return `Your room is the ${e.name} now, every step kept.`;
  if (e.what === "style") return on ? `Outside: ${e.name}.` : "Outside: the look it came with.";
  return on ? `${e.name} holds your art now.` : "The plain wood frame holds your art.";
}

/* ---- the drawings, loaded with the first one asked for ---- */
let art = null;
const bandOf = (p) => {
  const pic = parsePicture(shownPicture(p));
  return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal";
};
const loadArt = () => (art ||= Promise.all([import("../quarters/art/items.js"), import("../quarters/art/kit.js"), import("../quarters/art/kinds.js"), import("../quarters/art/frames.js"), import("../quarters/art/room.js")]).then(([I, K, S, F, R]) => {
  const things = new Map(I.ITEMS.map((it) => [it.id, it]));
  const scenes = new Map([...S.KINDS, ...S.STYLES].map((k) => [k.id, k]));
  return (e, px = 112) => {
    const band = bandOf(getActive());
    if (e.what === "frame") return `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false">${K.keyed(() => F.framePreview(e.id))}</svg>`;
    if (e.what === "thing") {
      const it = things.get(e.id);
      const fin = it ? "" : R.finishThumb(e.id);
      if (fin) return `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false">${K.keyed(() => R.finishThumb(e.id))}</svg>`;
      return it ? `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true" focusable="false">${K.keyed(() => it.draw({ ctx: true, band }))}</svg>` : "";
    }
    const sc = scenes.get(e.id);
    return sc ? `<svg viewBox="0 0 ${S.W} ${S.H}" width="${px}" height="${Math.round(px * S.H / S.W)}" aria-hidden="true" focusable="false">${K.atTier(1, () => S.sceneBody(sc, e.step, { band }))}</svg>` : "";
  };
}));
/* A drawing carries the quarters' colors on its own root (the class qart,
   quarters-art.css): a pet's paper, the room's materials, both themes. A
   card's box has the class too, but the item sheet's picture box and the
   Trading Post's do not, and there a pet was drawn as a black shape. */
const ownColors = (svg) => (!svg ? "" : /^<svg\b[^>]*\bclass="/.test(svg) ? svg.replace(/^(<svg\b[^>]*\bclass=")/, "$1qart ") : svg.replace(/^<svg\b/, '<svg class="qart"'));
/* A pet is drawn at its own size on the 48 square, so a small one (the
   owl, the parrot) floated small in a card and a sheet. Alone, it is
   brought up to fill the box, as a portrait does (art/STANDARD.md, section
   11: the long side at least 36 of 48): its drawn box is measured once,
   off screen, and the view is cut to it. A pet that already fills the box
   keeps the whole square. */
const fitted = new Map();
function petView(id, inner) {
  if (fitted.has(id)) return fitted.get(id);
  let view = "0 0 48 48";
  try {
    const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    box.setAttribute("viewBox", view);
    box.setAttribute("class", "qart");
    box.style.cssText = "position:absolute;left:-9999px;top:0;width:48px;height:48px;visibility:hidden";
    box.innerHTML = inner;
    document.body.append(box);
    const b = box.getBBox();
    box.remove();
    const pad = 2, side = Math.max(b.width, b.height) + pad * 2;
    if (b.width > 0 && side < 44) {
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      view = `${(cx - side / 2).toFixed(2)} ${(cy - side / 2).toFixed(2)} ${side.toFixed(2)} ${side.toFixed(2)}`;
    }
  } catch { /* no layout here: the whole square */ }
  fitted.set(id, view);
  return view;
}
export async function drawEntry(e, px = 112) {
  try {
    if (hasPortrait(PREFIX + e.key)) { const svg = await portraitSvg(PREFIX + e.key, px); if (svg) return svg; }
    /* A pet and a home are drawn by the pets' own code, loaded only here. */
    const pet = e.what === "thing" ? petOfThing(e.id) : null, home = e.what === "home" ? thingById(e.id) : null;
    if (pet || home) {
      await loadPetArt();
      const inner = pet ? petThumb(pet.id, {}) : homeThumb(home.home, "teal");
      return ownColors(`<svg viewBox="${pet ? petView(pet.id, inner) : "0 0 48 48"}" width="${px}" height="${px}" aria-hidden="true" focusable="false">${inner}</svg>`);
    }
    return ownColors((await loadArt())(e, px));
  } catch { return ""; }
}

/* ---- the one sheet, for a quarters thing ----
   ctx: { balanceNow, say, changed(), onClose, buy(e), sell(key) } where buy
   is given only on the Supply Depot, the one place a quarters thing is
   bought, and sell(key) (a key is "q:<id>") sells one back: { ok, coins,
   reason, text }. */
export function openQuarters(e, ctx, said = "") {
  const core = sheetCore();
  const fresh = e && findEntry(e.key);
  if (!core || !fresh) return;
  e = fresh;
  const p = getActive();
  const balance = ctx.balanceNow(), price = priceOf(e);
  const spec = {
    name: e.name, grade: GRADES[e.grade] || "", price: e.earn ? null : price,
    priceText: e.earn ? `Earned with ${NEED_NAMES[e.earn] || "an achievement"}` : "",
    about: [e.line || ""], wide: !square(e), pic: () => drawEntry(e, square(e) ? 200 : 240),
    line: said, buttons: [], onClose: ctx.onClose,
  };
  const key = PREFIX + e.key;
  let sale = null;
  if (e.mine) {
    const st = stateOf(e, p);
    spec.state = e.what === "home" ? (st.placed ? st.text : "Yours") : st.text;
    if (e.what === "home") spec.buttons.push({ label: "Choose it for your pet", href: "/you/room/" });
    else if (st.placed) {
      spec.buttons.push({ label: "Move in your room", href: "/you/room/" });
      if (e.what !== "kind") spec.buttons.push({ label: "Put away", act: "away" });
    } else spec.buttons.push({ label: "Place in your room", act: "place" });
    /* Sell back, and list on the Trading Post: a bought thing or frame.
       A kind, a style and anything earned says why not, in one line. */
    sale = mySellable(key);
    if (sale.ok && ctx.sell) {
      spec.buttons.push({ label: `Sell for ${n(sale.coins)}`, act: "sell" });
      if (withAccounts() && tradable(key)) spec.buttons.push({ label: "List in Trades", href: `/you/trades/#list-${key}` });
    } else if (!sale.ok) {
      spec.about.push(e.earn ? "Earned things are never sold back."
        : e.what === "home" && sale.reason !== "cooldown" ? "A bed or home that came with your pet is never sold back."
        : petOfThing(e.id) && sale.reason !== "cooldown" ? "Your first pet is free and yours to keep, so it is never sold back."
        : e.what === "kind" ? "A kind shapes every step of your room, so it is never sold back."
        : e.what === "style" ? "A style shapes the outside of a step, so it is never sold back."
        : sale.reason === "cooldown" ? `Just received in a trade. It can be sold back ${new Date(sale.ready).toDateString() === new Date().toDateString() ? "later today" : `on ${new Date(sale.ready).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}.` : "");
    }
  } else {
    spec.state = "Not yours yet";
    if (e.earn) spec.buttons.push({ label: "See achievements", href: "/stats/#achievements" });
    else if (!ctx.buy) spec.buttons.push({ label: "Get it in the Shop", href: `/you/shop/#item-q-${e.key}` });
    else if (balance < price) {
      spec.line = `You have ${n(balance)}. Missions, achievements, and supply drops earn more.`;
      spec.buttons.push({ label: "Missions", href: "/you/missions/" });
    } else spec.buttons.push({ label: "Buy", act: "buy" });
  }
  let busy = false;
  spec.onAct = async (act) => {
    if (busy) return;
    if (act === "keep") { openQuarters(e, ctx); return; }
    if (act === "sell" && sale && sale.ok) {
      const placed = stateOf(e, getActive()).placed;
      const again = priceOf(e) != null ? ` Buying it again costs ${n(priceOf(e))}.` : "";
      core.show({
        ...spec, state: "Sell it back?", price: null, priceText: "",
        line: `Sell back the ${low(e.name)} for ${n(sale.coins)} GuerillaCoin? It leaves your items${placed ? " and your room" : ""}.${again}`,
        buttons: [{ label: "Sell back", act: "sold" }, { label: "Keep it", act: "keep" }], focus: "[data-act=sold]",
      });
      return;
    }
    if (act === "sold" && ctx.sell) {
      busy = true;
      let r;
      try { r = await ctx.sell(key); } finally { busy = false; }
      if (r.ok) clearPlacedKey(key);
      const line = r.ok ? `Sold back the ${low(e.name)} for ${n(r.coins)} GuerillaCoin.`
        : r.reason === "service" ? `${r.text} Nothing changed.` : r.reason === "cooldown" ? "Just received in a trade. It can be sold back a day after it came." : "That could not be sold back, so nothing changed. Try again.";
      if (r.ok) ctx.say(line);
      core.show({ ...spec, state: r.ok ? "Sold back" : "Not sold back", price: null, priceText: "", line, buttons: [{ label: "Done", act: "done" }] });
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act === "place" || act === "away") {
      const ok = placeIt(e, act === "place");
      ctx.say(ok ? placedLine(e, act === "place") : "This browser could not save that. Try again.");
      core.close();
      if (ctx.changed) await ctx.changed();
      return;
    }
    if (act !== "buy" || !ctx.buy) return;
    busy = true;
    let r;
    try { r = await ctx.buy(e, { waiting: (t) => core.set({ line: t, focus: "[data-act=buy]" }) }); } finally { busy = false; }
    if (r.ok) {
      /* A kind bought is lived in at once, every step kept. */
      if (e.what === "kind") chooseKind(e.id);
      /* In the Depot a thing bought leaves the shelf: say where it is. */
      /* A thing's name is said in lower case; a kind or a style of quarters keeps its capital, though its card is now square too. */
      ctx.say(`Bought ${e.what === "thing" || e.what === "frame" || e.what === "home" ? low(e.name) : e.name}. It is in Your items.`, true);
      if (ctx.changed) await ctx.changed();
      core.show({
        ...spec, state: "Bought", price: null, priceText: "", line: "It is in Your items.",
        buttons: [{ label: "Your items", href: `/you/items/#q-${e.key}` }, { label: "Done", act: "done" }],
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

/* ctx: { balanceNow, purse(), loadSync, say, mark, onBought } */
export function mountQuarters(ctx) {
  if (!sheetCore()) return null;
  /* The shelves, for panels/depot.js to draw as it draws the gear's. */
  function sections(p) {
    const things = new Set(ownedThings(p));
    return SECTIONS.map((s) => {
      const all = entriesOf(s.slot, p, things);
      const sale = all.filter((e) => !e.earn);
      const fresh = sale.filter((e) => !e.mine);
      const later = all.filter((e) => !e.mine && e.earn);
      /* Only what is for sale and not yours: what you own is in Your cache. */
      return { ...s, shown: fresh, later, state: !sale.length ? "Nothing on sale today" : !fresh.length ? "Nothing left to buy" : `${n(fresh.length)} on sale`, sig: sale.map((e) => e.key).join(",") };
    });
  }
  /* A card, of the gear's own look: the picture, the name, the price, and
     Buy. */
  function cardHtml(e) {
    const price = priceOf(e);
    const state = `${ctx.mark("coin")}<span>${n(price)}</span>`;
    const buy = `<button type="button" class="btn btn--small depot-item__buy" data-buy-q="${htmlEscape(e.key)}" aria-label="Buy ${htmlEscape(e.name)} for ${n(price)} GuerillaCoin">Buy</button>`;
    return `<li class="shelf__item depot-item" id="item-q-${htmlEscape(e.key)}">`
      + `<button type="button" class="depot-item__btn" data-see-q="${htmlEscape(e.key)}">`
      + `<span class="depot-item__art qart${square(e) ? "" : " depot-item__art--scene"}" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
      + `<span class="depot-item__name">${htmlEscape(e.name)}</span>`
      + `<span class="depot-item__price">${state}</span></button>${buy}</li>`;
  }
  /* Pressed, it opens the item sheet, as a card does (release 531). */
  const laterHtml = (e) => `<li class="depot-later__item"><button type="button" class="depot-later__btn" data-see-q="${htmlEscape(e.key)}"><span class="depot-item__art qart depot-item__art--scene" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape(e.name)}</span><span class="depot-later__when">Earned with ${htmlEscape(NEED_NAMES[e.earn] || "an achievement")}</span></button></li>`;

  const drawn = new Map();
  async function fill(d) {
    const spans = [...d.querySelectorAll("[data-qart]")].filter((s) => !s.closest("[hidden]"));
    if (!spans.length) return;
    const p = getActive(), all = entriesOf(d.dataset.slot, p);
    for (const s of spans) {
      const e = all.find((x) => x.key === s.dataset.qart);
      if (!e) continue;
      const k = `${bandOf(p)}|${e.key}|${e.step || 0}`;
      /* A portrait is drawn once for each place it stands, so no two on a page share an id. */
      if (hasPortrait(PREFIX + e.key)) { if (!s.querySelector("svg.shop-art")) { const one = await drawEntry(e); if (s.isConnected) s.innerHTML = one; } continue; }
      if (!drawn.has(k)) drawn.set(k, drawEntry(e));
      const svg = await drawn.get(k);
      if (s.isConnected) s.innerHTML = svg;
    }
  }

  const buy = async (e, o = {}) => {
    const no = ctx.knowPurse ? await ctx.knowPurse(o.waiting) : null;
    if (no) return no;
    if (ctx.purse()) return (await ctx.loadSync()).buyQuartersHere(PREFIX + e.key);
    return e.what === "thing" || e.what === "home" ? buyQuartersThing(e.key) : e.what === "frame" ? buyQuartersFrame(e.key) : buyQuartersLook(e.key);
  };
  const sheetCtx = { balanceNow: ctx.balanceNow, say: ctx.say, buy, sell: ctx.sell, changed: () => ctx.onBought(), onClose: () => ctx.onClose?.() };
  /* A card pressed: the one sheet. */
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-buy-q], [data-see-q]");
    if (!b || !b.closest("[data-depot-quarters]")) return;
    const e = findEntry(b.dataset.buyQ || b.dataset.seeQ);
    /* Something you own is not shown in the Depot: it is in Your cache. */
    if (e && e.mine) { location.assign(`/you/items/#q-${e.key}`); return; }
    if (e) openQuarters(e, sheetCtx);
  }, ctx.signal ? { signal: ctx.signal } : undefined);
  return { sections, cardHtml, laterHtml, fill };
}

/* The Depot panel opened on this part (panels/host.js). */
export function mount(el, opts = {}) { return mountDepot(el, { ...opts, part: "quarters" }); }
