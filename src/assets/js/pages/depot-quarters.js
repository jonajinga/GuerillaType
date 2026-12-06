/* Things for your quarters in the Supply Depot (plans/quarters.md, Q1,
   Q2a and Q2b), in both builds, sold beside the gear (the owner,
   November 29, 2026: "Your quarters items for sale should be in the
   supply depot store along with the Gear"). Under the heading Quarters,
   one section of the Gear's own look for the kinds, one for the styles
   of the field quarters' steps, and one a place, each a shelf that
   starts closed, with its count on sale. Standard 50, Rare 150 and
   Unique 400, all sold at once (the owner's answer D1); the Airship, the
   Submarine and the Lighthouse headquarters are earned, never sold, and
   wait under See all with the achievement that earns them.

   pages/depot-page.js draws the sections and opens and closes them as
   it does the Gear's; this file says what is in them and draws each
   card's picture only as its section opens, with the approved drawings'
   own code (assets/js/quarters/art), so the Depot loads no quarters
   drawing until then. A card shows its thing larger and asks once more;
   the price is always the tables' (engine/quarters.js priceOfKey), and
   the purchase is kept by social/my-quarters.js, or, once the Trading
   Post keeps an account's coins, made by the account service
   (social/trade-sync.js buyQuartersHere). Building a step needs
   practice too, so Build stays in Your quarters. */

import { getActive } from "../profiles.js";
import { THINGS, PLACES, OUTSIDE, KINDS, STYLES, STEPS, PREFIX, GRADE_NAMES, NEED_NAMES, FRAMES, priceOfKey, ownsThing, ownsKind, ownsStyle, ownsFrame, stepOf } from "../engine/quarters.js";
import { buyQuartersThing, buyQuartersLook, buyQuartersFrame, chooseKind } from "../social/my-quarters.js";
import { parsePicture } from "../og/picture.js";
import { htmlEscape } from "../util/dom.js";

const n = (v) => Number(v).toLocaleString("en-US");
const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const GRADES = { ...GRADE_NAMES, revolutionary: "Revolutionary" };

/* The sections, in the order of the room: the kind and the outside
   first, then each place inside, then Door, Roof and Yard. */
export const SECTIONS = [
  { slot: "q-kind", head: "Kinds", note: "How your quarters look, inside and out, at all five steps. Changing kind keeps every step and every thing in its place." },
  { slot: "q-style", head: "Styles", note: "A style changes only the outside of one step of the field quarters." },
  ...PLACES.filter((pl) => THINGS.some((t) => t.place === pl.id)).map((pl) => ({ slot: `q-${pl.id}`, head: pl.name })),
  /* the Art place's frames (release 253), after the room's own places */
  { slot: "q-art", head: "Frames for art", note: "A frame holds the art on your quarters' wall. The plain wood frame is yours already." },
  ...OUTSIDE.filter((pl) => THINGS.some((t) => t.place === pl.id)).map((pl) => ({ slot: `q-${pl.id}`, head: pl.name })),
];

/* What a section holds for this profile: { key, id, name, grade, mine,
   earn, what, step, line }. `key` is what depot.bought keeps after q:. */
function entriesOf(slot, p) {
  const step = Math.max(1, stepOf(p));
  if (slot === "q-kind") return KINDS.filter((k) => k.grade !== "free").map((k) => ({ key: `kind-${k.id}`, id: k.id, name: k.name, grade: k.grade, earn: k.earn, mine: ownsKind(p, k.id), what: "kind", step, line: `The ${k.steps[step - 1]} at your step.` }));
  if (slot === "q-style") return STYLES.map((s) => ({ key: s.id, id: s.id, name: s.name, grade: s.grade, earn: s.earn, mine: ownsStyle(p, s.id), what: "style", step: s.step, line: `The outside of the ${STEPS[s.step - 1].name}.` }));
  if (slot === "q-art") return FRAMES.filter((f) => f.grade !== "free").map((f) => ({ key: f.id, id: f.id, name: f.name, grade: f.grade, mine: ownsFrame(p, f.id), what: "frame", line: "For the Art place." }));
  const place = slot.slice(2), pl = [...PLACES, ...OUTSIDE].find((x) => x.id === place);
  return THINGS.filter((t) => t.place === place).map((t) => ({ key: t.id, id: t.id, name: t.name, grade: t.grade, mine: ownsThing(p, t.id), what: "thing", line: `For the ${low(pl.name)} place.` }));
}
/* A thing and a frame are drawn square; a kind and a style as a scene. */
const square = (e) => e.what === "thing" || e.what === "frame";
const priceOf = (e) => (e.earn ? null : priceOfKey(PREFIX + e.key));
function findEntry(key) {
  const p = getActive();
  for (const s of SECTIONS) { const e = entriesOf(s.slot, p).find((x) => x.key === key); if (e) return e; }
  return null;
}

/* ctx: { balanceNow, purse(), loadSync, say, mark, onBought } */
export function mountQuarters(ctx) {
  const dlg = document.getElementById("depot-q-confirm");
  if (!dlg) return null;

  /* The sections, for depot-page.js to draw as it draws the Gear's. */
  function sections(p) {
    return SECTIONS.map((s) => {
      const all = entriesOf(s.slot, p);
      const fresh = all.filter((e) => !e.mine && !e.earn);
      const later = all.filter((e) => !e.mine && e.earn);
      return { ...s, shown: [...fresh, ...all.filter((e) => e.mine)], later, state: fresh.length ? `${n(fresh.length)} on sale` : "All owned", sig: all.filter((e) => !e.earn).map((e) => e.key).join(",") };
    });
  }
  /* A card, of the Gear's own look: the picture, the name, the price or
     Owned, and Buy. */
  function cardHtml(e) {
    const price = priceOf(e);
    const state = e.mine ? `<span>Owned</span>` : `${ctx.mark("coin")}<span>${n(price)}</span>`;
    const buy = e.mine ? "" : `<button type="button" class="btn btn--small depot-item__buy" data-buy-q="${htmlEscape(e.key)}" aria-label="Buy ${htmlEscape(e.name)} for ${n(price)} GuerillaCoin">Buy</button>`;
    return `<li class="shelf__item depot-item" id="item-q-${htmlEscape(e.key)}"${e.mine ? " data-owned" : ""}>`
      + `<button type="button" class="depot-item__btn" data-see-q="${htmlEscape(e.key)}">`
      + `<span class="depot-item__art qart${square(e) ? "" : " depot-item__art--scene"}" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
      + `<span class="depot-item__name">${htmlEscape(e.name)}</span>`
      + `<span class="depot-item__price">${state}</span></button>${buy}</li>`;
  }
  const laterHtml = (e) => `<li class="depot-later__item"><span class="depot-item__art qart depot-item__art--scene" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
    + `<span class="depot-item__name">${htmlEscape(e.name)}</span><span class="depot-later__when">Earned with ${htmlEscape(NEED_NAMES[e.earn] || "an achievement")}</span></li>`;

  /* The drawings, loaded with the first section opened. */
  let art = null;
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
  const drawn = new Map();
  async function fill(d) {
    const spans = [...d.querySelectorAll("[data-qart]")].filter((s) => !s.closest("[hidden]"));
    if (!spans.length) return;
    let draw;
    try { draw = await loadArt(); } catch { return; }
    const p = getActive(), all = entriesOf(d.dataset.slot, p);
    for (const s of spans) {
      const e = all.find((x) => x.key === s.dataset.qart);
      if (!e) continue;
      const k = `${bandOf(p)}|${e.key}|${e.step || 0}`;
      if (!drawn.has(k)) drawn.set(k, draw(e));
      if (s.isConnected) s.innerHTML = drawn.get(k);
    }
  }

  /* A card pressed: the thing larger, its grade and its price, and Buy;
     or, owned, where it goes. */
  let pending = null, opener = "", busy = false;
  async function show(key) {
    const e = findEntry(key);
    if (!e) return;
    const balance = ctx.balanceNow(), price = priceOf(e), short = !e.mine && balance < price;
    pending = e;
    document.getElementById("depot-q-confirm-title").textContent = e.mine ? e.name : short ? "Not enough coins yet" : `Buy ${square(e) ? `the ${low(e.name)}` : e.name}?`;
    document.getElementById("depot-q-confirm-meta").textContent = `${GRADES[e.grade]}. ${e.line}`;
    document.getElementById("depot-q-confirm-text").textContent = e.mine
      ? (e.what === "thing" ? "You own it. Place it in your quarters." : e.what === "frame" ? "You own it. Choose it under Art in your quarters." : `You own it. Choose it under ${e.what === "kind" ? "Kind" : "Outside"} in your quarters.`)
      : short ? `${e.name} costs ${n(price)} GuerillaCoin, and you have ${n(balance)}. Missions, achievements, and supply drops earn more.`
      : `${e.name} costs ${n(price)} GuerillaCoin. You have ${n(balance)}, and will have ${n(balance - price)} left.`;
    document.getElementById("depot-q-confirm-buy").hidden = e.mine || short;
    document.getElementById("depot-q-confirm-place").hidden = !e.mine;
    const box = dlg.querySelector("[data-depot-q-confirm-art]");
    box.classList.toggle("quarters-confirm__art--scene", !square(e));
    box.innerHTML = "";
    dlg.showModal();
    document.getElementById(e.mine || short ? "depot-q-confirm-title" : "depot-q-confirm-buy").focus();
    try { const draw = await loadArt(); if (pending === e) box.innerHTML = draw(e, square(e) ? 120 : 240); } catch { /* the words are enough */ }
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-buy-q], [data-see-q]");
    if (!b) return;
    opener = b.closest(".depot-item").id;
    show(b.dataset.buyQ || b.dataset.seeQ);
  });
  for (const b of dlg.querySelectorAll("[data-depot-q-cancel]")) b.addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => { const back = opener && document.getElementById(opener); const f = back && back.querySelector("button"); if (f) f.focus(); pending = null; });
  document.getElementById("depot-q-confirm-buy").addEventListener("click", async () => {
    if (!pending || busy) return;
    const e = pending;
    let r;
    busy = true;
    try {
      if (ctx.purse()) r = await (await ctx.loadSync()).buyQuartersHere(PREFIX + e.key);
      else r = e.what === "thing" ? buyQuartersThing(e.key) : e.what === "frame" ? buyQuartersFrame(e.key) : buyQuartersLook(e.key);
    } finally { busy = false; }
    /* A kind bought is lived in at once, every step kept. */
    if (r.ok && e.what === "kind") chooseKind(e.id);
    const left = `${n(r.balance != null ? r.balance : ctx.balanceNow())} GuerillaCoin left.`;
    const next = e.what === "thing" ? "Place it in your quarters." : e.what === "frame" ? "Choose it under Art in your quarters." : e.what === "kind" ? "Your quarters wear it now." : "Choose it under Outside in your quarters.";
    const msg = r.ok ? `Bought: ${square(e) ? low(e.name) : e.name}. ${left} ${next}`
      : r.reason === "short" ? "Not enough coins for that yet. Missions, achievements, and supply drops earn more."
      : r.reason === "service" ? `${r.text} Nothing was spent.`
      : "This browser could not save that, so nothing was spent. Try again.";
    dlg.close();
    await ctx.onBought();
    ctx.say(msg);
  });
  return { sections, cardHtml, laterHtml, fill };
}

/* The bandana of your picture colors the drawings, as in your quarters. */
function bandOf(p) {
  const pic = parsePicture(p && p.preferences && p.preferences.picture);
  return pic && pic.kind === "mark" && pic.band && pic.band !== "own" ? pic.band : "teal";
}
