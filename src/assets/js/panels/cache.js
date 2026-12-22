/* The Cache, /you/items/ (src/you-cache.njk; plans/guerrilla-theme.md,
   "Outfitting, kits and holidays"). Both builds.

   Your picture large, wearing what you chose, with the gear counted
   ("Gear 2 of 4"); then a switch of three parts, You, Keyboards and
   Quarters (release 301, WQ4, and Keyboards in 303, WQ6;
   plans/wave-quarters.md), the one shown kept for the
   visit and shared with the Supply Depot; then what you own as quiet
   rows by group (the groups in the one order every place uses), each
   row its picture, its name and where it is at the right ("Worn", "On
   your desk", "Not placed"). A row opens the one sheet for every thing
   (social/item-sheet.js), which wears it or takes it off, places it or
   puts it away, sells it back, or lists it on the Trading Post; then
   your kits. A fifth piece of gear is refused with a line that says
   what to do, rather than taking one off unasked. Saved at once
   (social/my-outfit.js): there is nothing to save. */

import { getActive } from "../profiles.js";
import { itemById, ownedIds, MAX_GEAR, gearCount, SLOTS, setsOf, setText } from "../engine/depot.js";
import { myWorn, myKits, toggleItem, saveKit, deleteKit, wearKit, onMyOutfit, codenameFlagOn, setCodenameFlag, setShowWorn, myLedger } from "../social/my-outfit.js";
import { showWornOn } from "../social/worn.js";
import { mountItemSheet, sellBackWhereKept, isUsed } from "../social/item-sheet.js";
import { quartersShown } from "../util/quarters-switch.js";
import { room } from "./quarters-part.js";
import { allEntries as keyboardEntries, SECTIONS as KEYBOARD_SECTIONS, stateOf as keyboardState, openKeyboard } from "./depot-keyboards.js";
import { fillKeyboards, knowPartnerKeyboards } from "../keyboards/draw.js";
import { myPicture } from "../social/my-picture.js";
import { parsePicture } from "../og/picture.js";
import { itemArtSvg, outfitSvg } from "../og/outfit.js";
import { hasPortrait, portraitSvg, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { fillDisc } from "../social/person.js";
import { readSessionCache } from "../util/session-cache.js";

/* site.quarters.shown (put away on December 20, 2026): the room's list is
   code of its own, loaded only while the room is shown (panels/quarters-part.js). With it off, this
   page has two parts, You and Keyboards, and no "q:" thing is listed. */
const QUARTERS = quartersShown();
const allEntries = (p) => room.mod.allEntries(p);
const stateOf = (e, p) => room.mod.stateOf(e, p);
const drawEntry = (e, n) => room.mod.drawEntry(e, n);
const openQuarters = (e, c) => room.mod.openQuarters(e, c);
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { definePanel } from "./host.js";

/* Set in start(): the panel's own element, and its status line. */
let root, status;
const q = (sel) => root.querySelector(sel);
const say = (t) => { status.textContent = t; status.hidden = !t; };
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and "));
/* The groups, in the order every place shows them. */
const GROUPS = [
  { title: "You", slots: ["head", "face", "neck", "back", "flag", "look"] },
  { title: "Your picture", slots: ["frame", "bandana", "background", "nameplate"] },
  { title: "Typing", slots: ["cursor", "effect"] },
];
/* Each kind's name, as the Shop's shelves have it. */
const SLOT_NAMES = { ...Object.fromEntries(SLOTS.map((s) => [s.id, s.name])), look: "Looks", effect: "Effects" };
/* The switch: shared with the Supply Depot, and named by an address. */
const PART_KEY = "tt:thing-part";
const PARTS = QUARTERS ? ["you", "keyboards", "quarters"] : ["you", "keyboards"];
let part = "you";

function wearer() {
  const pic = parsePicture(myPicture());
  return pic && pic.kind === "mark" && pic.cut === "head" ? pic : null;
}

function paint() {
  const p = getActive();
  if (!p) return;
  /* The links at the foot show from the first drawing, in their place
     under what you own (profile.css; release 435). */
  root.setAttribute("data-painted", "");
  const owned = ownedIds(p);
  /* Gear is what the picture can wear; a keyboard sits on the desk. */
  const gearOwned = owned.filter((id) => itemById(id).slot !== "keyboard");
  const worn = myWorn(p);
  const s = readSessionCache();
  const handle = (s && s.user && s.user.handle) || "";
  const pic = myPicture();
  fillDisc(q("[data-cache-preview]"), handle, pic, 0, worn);
  const g = gearCount(worn);
  q("[data-cache-count]").textContent = `Gear ${g} of ${MAX_GEAR}`;
  /* Gear is worn; a cursor, an effect, a nameplate and a background are used. */
  const said = (verb, ids) => (ids.length ? `${verb} ${list(ids.map((id) => itemById(id).name.replace(/^./, (c) => c.toLowerCase())))}.` : "");
  const on = worn.filter((id) => !isUsed(itemById(id))), using = worn.filter((id) => isUsed(itemById(id)));
  q("[data-cache-worn]").textContent = [said("Wearing", on) || "Nothing worn.", said("Using", using)].filter(Boolean).join(" ");
  q("[data-cache-nopic]").hidden = !!wearer() || !gearOwned.length;
  /* Show my flag beside my codename (accounts only): once a country
     flag is yours. */
  const flagRow = q("[data-cache-flag]");
  if (flagRow) {
    flagRow.hidden = !owned.some((id) => itemById(id).country);
    q("[data-cache-flag-toggle]").checked = codenameFlagOn(p);
  }
  /* Show what I wear (accounts only): once you own something to wear. */
  const showRow = q("[data-cache-show]");
  if (showRow) {
    showRow.hidden = !gearOwned.length;
    q("[data-cache-show-toggle]").checked = showWornOn(p);
  }

  /* The switch. */
  for (const b of root.querySelectorAll("[data-part]")) b.setAttribute("aria-pressed", String(b.dataset.part === part));
  for (const pnl of root.querySelectorAll("[data-cache-panel]")) pnl.hidden = pnl.dataset.cachePanel !== part;

  /* What you own, by group, a quiet row each (the You part). */
  const w = wearer() || { who: "gorilla", face: "original", band: "own" };
  const itemsEl = q("[data-cache-items]");
  const focusId = document.activeElement && itemsEl.contains(document.activeElement) ? document.activeElement.dataset.more : "";
  /* A set held whole is said under its group, and nothing is said of one
     that is not. */
  const sets = new Map(setsOf(p).map((s) => [s.id, s]));
  const setsDone = (kinds) => { const t = kinds.filter(([id]) => sets.has(id) && sets.get(id).done).map(([id, name]) => setText(name, sets.get(id))).join(" "); return t ? `<p class="glist__footnote">${htmlEscape(t)}</p>` : ""; };
  itemsEl.innerHTML = GROUPS.map((grp) => {
    const ids = grp.slots.flatMap((slot) => owned.filter((id) => itemById(id).slot === slot));
    if (!ids.length) return "";
    const rows = ids.map((id) => {
      const it = itemById(id);
      const on = worn.includes(id);
      const art = hasPortrait(id) ? portraitMark(id, 48) : itemArtSvg(id, { who: w.who, face: w.face, band: w.band, cut: "head", size: 96, seed: `ca${id}`, tight: true });
      return `<li id="${htmlEscape(id)}"><button type="button" class="glist__row cache-row" data-more="${htmlEscape(id)}" aria-haspopup="dialog">`
        + `<span class="cache-row__art" aria-hidden="true">${art}</span>`
        + `<span class="glist__label cache-row__name">${htmlEscape(it.name)}</span>`
        + `<span class="glist__value cache-row__state">${on ? (isUsed(it) ? "In use" : "Worn") : `<span class="visually-hidden">${isUsed(it) ? "Not in use" : "Not worn"}</span>`}</span></button></li>`;
    }).join("");
    const gid = `cache-${grp.title.toLowerCase().replace(/[^a-z]+/g, "-")}-h`;
    return `<section class="glist ap-rows cache-group" aria-labelledby="${gid}"><div class="glist__group"><h2 class="glist__title" id="${gid}">${htmlEscape(grp.title)}</h2><ul class="glist__rows">${rows}</ul>${setsDone(grp.slots.map((slot) => [slot, SLOT_NAMES[slot]]).concat(grp.slots.includes("flag") ? [["country", "Country flags"]] : []))}</div></section>`;
  }).join("");
  if (focusId) { const b = itemsEl.querySelector(`[data-more="${CSS.escape(focusId)}"]`); if (b) b.focus(); }
  q("[data-cache-empty]").hidden = gearOwned.length > 0 || part !== "you";

  /* What you own as keyboards (the Keyboards part): by their groups, each
     with its drawing and whether it is on your desk. */
  const mineK = keyboardEntries(p).filter((e) => e.mine);
  const kEl = q("[data-cache-keyboards]");
  const kFocus = document.activeElement && kEl.contains(document.activeElement) ? document.activeElement.dataset.keyboard : "";
  kEl.innerHTML = KEYBOARD_SECTIONS.map((sec) => {
    const mine = mineK.filter((e) => e.slot === sec.slot);
    if (!mine.length) return "";
    const gid = `cache-${sec.slot}-h`;
    return `<section class="glist ap-rows cache-group" aria-labelledby="${gid}"><div class="glist__group"><h2 class="glist__title" id="${gid}">${htmlEscape(sec.head)}</h2><ul class="glist__rows">`
      + mine.map((e) => { const st = keyboardState(e, p); return `<li id="${htmlEscape(e.key)}"><button type="button" class="glist__row cache-row" data-keyboard="${htmlEscape(e.key)}" aria-haspopup="dialog">`
        + `<span class="cache-row__art cache-row__art--kb kb-art" data-kb="${htmlEscape(e.key)}" data-kb-view="portrait" data-kb-width="48" aria-hidden="true"></span>`
        + `<span class="glist__label cache-row__name">${htmlEscape(e.name)}</span>`
        + `<span class="glist__value cache-row__state">${st.placed ? (QUARTERS ? "On your desk" : "In use") : `<span class="visually-hidden">${QUARTERS ? "Not on your desk" : "Not in use"}</span>`}</span></button></li>`; }).join("")
      + `</ul>${setsDone([[sec.group, sec.head]])}</div></section>`;
  }).join("");
  q("[data-cache-keyboards-empty]").hidden = mineK.length > 0 || part !== "keyboards";
  if (kFocus) { const b = kEl.querySelector(`[data-keyboard="${CSS.escape(kFocus)}"]`); if (b) b.focus(); }
  fillKeyboards(kEl);
  fillPortraits(itemsEl);

  /* What you own for your quarters (the Quarters part): the things, the
     kinds, the styles and the frames, each with where it is. */
  const qEl = QUARTERS ? q("[data-cache-quarters]") : null;
  if (qEl) {
  const mineQ = allEntries(p).filter((e) => e.mine);
  const qFocus = document.activeElement && qEl.contains(document.activeElement) ? document.activeElement.dataset.thing : "";
  /* By the Quarters groups, in their one order (Furniture, Walls and
     floors, Outside, Kinds and styles, Art frames): a group you own
     nothing in does not show. */
  qEl.innerHTML = room.mod.SECTIONS.map((sec) => {
    const mine = mineQ.filter((e) => e.slot === sec.slot);
    if (!mine.length) return "";
    const gid = `cache-${sec.slot}-h`;
    return `<section class="glist ap-rows cache-group" aria-labelledby="${gid}"><div class="glist__group"><h2 class="glist__title" id="${gid}">${htmlEscape(sec.head)}</h2><ul class="glist__rows">`
      + mine.map((e) => `<li id="q-${htmlEscape(e.key)}"><button type="button" class="glist__row cache-row" data-thing="${htmlEscape(e.key)}" aria-haspopup="dialog">`
        + `<span class="cache-row__art qart" data-qart="${htmlEscape(e.key)}" aria-hidden="true"></span>`
        + `<span class="glist__label cache-row__name">${htmlEscape(e.name)}</span>`
        + `<span class="glist__value cache-row__state">${htmlEscape(stateOf(e, p).text)}</span></button></li>`).join("")
      + `</ul></div></section>`;
  }).join("");
  q("[data-cache-quarters-empty]").hidden = mineQ.length > 0 || part !== "quarters";
  if (qFocus) { const b = qEl.querySelector(`[data-thing="${CSS.escape(qFocus)}"]`); if (b) b.focus(); }
  for (const span of qEl.querySelectorAll("[data-qart]")) {
    const e = mineQ.find((x) => x.key === span.dataset.qart);
    if (e) drawEntry(e, 48).then((svg) => { if (span.isConnected) span.innerHTML = svg; });
  }
  }

  /* Kits. */
  const kitsEl = q("[data-cache-kits]");
  kitsEl.hidden = !gearOwned.length;
  const kits = myKits(p);
  const rows = q("[data-cache-kit-rows]");
  const kitFocus = document.activeElement && rows.contains(document.activeElement) ? document.activeElement.dataset.kit : "";
  rows.innerHTML = kits.map((k) => {
    const same = k.worn.length === worn.length && k.worn.every((id) => worn.includes(id));
    const what = k.worn.length ? list(k.worn.map((id) => itemById(id).name.replace(/^./, (c) => c.toLowerCase()))) : "nothing";
    return `<li class="cache-kit"><button type="button" class="glist__row cache-kit__wear" data-kit="${htmlEscape(k.name)}" aria-pressed="${same}">`
      + `<span class="glist__label">${htmlEscape(k.name)}<span class="glist__sub">${htmlEscape(what.replace(/^./, (c) => c.toUpperCase()))}</span></span>`
      + `<span class="glist__value">${same ? "Worn" : "Wear"}</span></button>`
      + `<button type="button" class="btn btn--icon cache-kit__delete" data-kit-delete="${htmlEscape(k.name)}" aria-label="Delete the kit ${htmlEscape(k.name)}">${icon("trash-2")}</button></li>`;
  }).join("");
  if (kitFocus) { const b = rows.querySelector(`[data-kit="${CSS.escape(kitFocus)}"]`); if (b) b.focus(); }
}

/* The panel. opts.part (you, keyboards or quarters) is the part the page's
   address names; it beats the one kept for the visit. opts.focusId is the
   id of a row to bring into view and focus. */
export const mount = definePanel({ root: "[data-cache]", start });

function start(el, opts, scope) {
  root = el;
  status = document.getElementById("cache-status");
  part = "you";
  try { const was = sessionStorage.getItem(PART_KEY); part = PARTS.includes(was) ? was : "you"; } catch {}
  part = PARTS.includes(opts.part) ? opts.part : part;
  scope.on(root, "change", (e) => {
    const w = e.target.closest("[data-cache-show-toggle]");
    if (w) {
      if (!setShowWorn(w.checked)) { say("This browser could not save that. Try again."); w.checked = !w.checked; return; }
      say(w.checked ? "Others see your picture as you dressed it." : "Others see your picture without what you wear.");
      return;
    }
    const f = e.target.closest("[data-cache-flag-toggle]");
    if (f) {
      if (!setCodenameFlag(f.checked)) { say("This browser could not save that. Try again."); f.checked = !f.checked; return; }
      const worn = myWorn().some((id) => itemById(id).country);
      say(f.checked ? (worn ? "Your codename shows the flag you wear." : "Your codename will show a country flag while you wear one.") : "Your codename shows no flag.");
      return;
    }
  });
  /* More on a tile (release 196; the owner's answer B16): the item sheet,
     "In your Cache", with Wear or Take off, and Sell back. A tile's own
     press still wears it. */
  const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
  let purseCoins = null;
  if (ACCOUNTS) import("../social/trade-sync.js").then((m) => { const v = m.keptPurse(); purseCoins = v ? v.coins : null; }).catch(() => {});
  const sheetWho = () => { const w = wearer() || { who: "gorilla", face: "original", band: "own" }; return { who: w.who, face: w.face, band: w.band, cut: "head" }; };
  const sheet = mountItemSheet({
    art: async (id, o) => (hasPortrait(id) ? portraitSvg(id, (o && o.size) || 112) : itemArtSvg(id, { ...sheetWho(), tight: true, ...o })),
    picture: async (worn, o) => outfitSvg({ ...sheetWho(), worn, ...o }),
    balanceNow: () => (purseCoins != null ? purseCoins : (myLedger() || { balance: 0 }).balance),
    buyVia: async () => ({ ok: false, reason: "not-sold" }),
    sellVia: async (it) => {
      const r = await sellBackWhereKept(it);
      if (ACCOUNTS) { const m = await import("../social/trade-sync.js"); const v = m.keptPurse(); purseCoins = v ? v.coins : null; }
      return r;
    },
    say,
    onChange: () => paint(),
  });
  /* A quarters thing sold back goes by the same road as gear: the account
     service once it keeps your coins, else this browser. */
  const sellQuarters = async (key) => {
    const r = await sellBackWhereKept({ id: key });
    if (ACCOUNTS) { const m = await import("../social/trade-sync.js"); const v = m.keptPurse(); purseCoins = v ? v.coins : null; }
    return r;
  };
  /* A keyboard is a Depot item, sold back by gear's road (an item, not a key). */
  const sellKeyboard = async (it) => {
    const r = await sellBackWhereKept(it);
    if (ACCOUNTS) { const m = await import("../social/trade-sync.js"); const v = m.keptPurse(); purseCoins = v ? v.coins : null; }
    return r;
  };
  const keyboardCtx = { balanceNow: () => (purseCoins != null ? purseCoins : (myLedger() || { balance: 0 }).balance), say, changed: () => paint(), onClose: () => {}, sell: sellKeyboard };
  const quartersCtx = { balanceNow: () => (purseCoins != null ? purseCoins : (myLedger() || { balance: 0 }).balance), say, changed: () => paint(), onClose: () => {}, sell: sellQuarters };
  scope.on(root, "click", (e) => {
    const sw = e.target.closest("[data-part]");
    if (sw) {
      part = PARTS.includes(sw.dataset.part) ? sw.dataset.part : "you";
      try { sessionStorage.setItem(PART_KEY, part); } catch {}
      paint();
      return;
    }
    /* A row opens the one sheet for every thing: wear it, put it away,
       sell it back. */
    const more = e.target.closest("[data-more]");
    if (more && sheet) { sheet.ownIt(more.dataset.more); return; }
    const kb = e.target.closest("[data-keyboard]");
    if (kb) { const en = keyboardEntries(getActive()).find((x) => x.key === kb.dataset.keyboard); if (en) openKeyboard(en, keyboardCtx); return; }
    const thing = e.target.closest("[data-thing]");
    if (thing && QUARTERS) { const en = allEntries(getActive()).find((x) => x.key === thing.dataset.thing); if (en) openQuarters(en, quartersCtx); return; }
    const k = e.target.closest("[data-kit]");
    if (k) { if (wearKit(k.dataset.kit)) say(`Wearing the kit ${k.dataset.kit}.`); paint(); return; }
    const d = e.target.closest("[data-kit-delete]");
    if (d) {
      const name = d.dataset.kitDelete;
      if (deleteKit(name)) say(`Deleted the kit ${name}.`);
      paint();
      const first = root.querySelector("[data-kit]") || document.getElementById("cache-kit-name");
      if (first) first.focus();
    }
  });
  scope.on(q("[data-cache-kit-form]"), "submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("cache-kit-name");
    const name = input.value.replace(/\s+/g, " ").trim();
    if (!name) { say("Give the kit a name first."); input.focus(); return; }
    const had = myKits().some((k) => k.name.toLowerCase() === name.toLowerCase());
    if (!had && myKits().length >= 6) { say("Six kits are saved already. Delete one to save another."); return; }
    if (saveKit(name)) { say(had ? `Saved the kit ${name} again with what you wear now.` : `Saved the kit ${name}.`); input.value = ""; }
    else say("This browser could not save that. Try again.");
    paint();
  });

  onMyOutfit(paint, { signal: scope.signal });
  /* Keyboards made with partners (release 307): known once the service has told this page of them. */
  knowPartnerKeyboards().then((count) => { if (count && scope.alive) paint(); });
  scope.on(window, "gt:account", paint);
  /* With accounts, the items the service holds for you, so a purchase or
     a trade made on another device is here at once (social/trade-sync.js:
     it saves them into the profile, which repaints this page). */
  if (document.querySelector('meta[name="gt-api"]')) {
    const refresh = () => import("../social/trade-sync.js").then((m) => m.refreshFromService()).catch(() => {});
    refresh();
    scope.on(document, "visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  }
  /* Arrived at a row ("#<item id>", or "#q-<key>" for a quarters thing):
     its part is shown, and the row comes into view. */
  if (opts.focusId) {
    const el = document.getElementById(opts.focusId);
    if (el) { el.scrollIntoView({ block: "center" }); const b = el.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
  }
}
