/* The Cache, /you/cache/ (src/you-cache.njk; plans/guerrilla-theme.md,
   "Outfitting, kits and holidays"). Both builds.

   Your picture large, wearing what you chose, with the gear counted
   ("Gear 2 of 4"); then every item you own, filtered by slot (a quiet
   row with one list, since family F), each a
   toggle button (aria-pressed) that puts it on or takes it off; then
   your kits. A fifth piece of gear is refused with a line that says
   what to do, rather than taking one off unasked. Saved at once
   (social/my-outfit.js): there is nothing to save. */

import { getActive } from "../profiles.js";
import { itemById, ownedIds, SLOTS, MAX_GEAR, gearCount, GRADE_NAMES, SEASON_NAMES } from "../engine/depot.js";
import { myWorn, myKits, toggleItem, saveKit, deleteKit, wearKit, onMyOutfit, codenameFlagOn, setCodenameFlag, myLedger } from "../social/my-outfit.js";
import { mountItemSheet, sellBackWhereKept } from "../social/item-sheet.js";
import { myPicture } from "../social/my-picture.js";
import { parsePicture } from "../og/picture.js";
import { itemArtSvg, outfitSvg } from "../og/outfit.js";
import { fillDisc } from "../social/person.js";
import { readSessionCache } from "../util/session-cache.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { wireOpens } from "../util/opens.js";

wireOpens();

const root = document.querySelector("[data-cache]");
const q = (sel) => root.querySelector(sel);
const marks = document.getElementById("cache-marks");
const mark = (name) => { const el = marks && marks.content.querySelector(`[data-mark="${name}"]`); return el ? el.innerHTML : ""; };
const status = document.getElementById("cache-status");
const say = (t) => { status.textContent = t; status.hidden = !t; };
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and "));
const KEY = "tt:cache-slot";
let slot = "all";
try { slot = sessionStorage.getItem(KEY) || "all"; } catch {}

function wearer() {
  const pic = parsePicture(myPicture());
  return pic && pic.kind === "mark" && pic.cut === "head" ? pic : null;
}

function paint() {
  const p = getActive();
  if (!p) return;
  const owned = ownedIds(p);
  const worn = myWorn(p);
  const s = readSessionCache();
  const handle = (s && s.user && s.user.handle) || "";
  const pic = myPicture();
  fillDisc(q("[data-cache-preview]"), handle, pic, 0, worn);
  const g = gearCount(worn);
  q("[data-cache-count]").textContent = `Gear ${g} of ${MAX_GEAR}`;
  q("[data-cache-worn]").textContent = worn.length ? `Wearing ${list(worn.map((id) => itemById(id).name.replace(/^./, (c) => c.toLowerCase())))}.` : "Nothing worn.";
  q("[data-cache-nopic]").hidden = !!wearer() || !owned.length;
  /* Show my flag beside my codename (accounts only): once a country
     flag is yours. */
  const flagRow = q("[data-cache-flag]");
  if (flagRow) {
    flagRow.hidden = !owned.some((id) => itemById(id).country);
    q("[data-cache-flag-toggle]").checked = codenameFlagOn(p);
  }

  /* The slots you own something in, and All. */
  const slots = SLOTS.filter((x) => owned.some((id) => itemById(id).slot === x.id));
  if (slot !== "all" && !slots.some((x) => x.id === slot)) slot = "all";
  const filter = q("[data-cache-filter]");
  filter.hidden = slots.length < 2;
  const choices = [{ id: "all", name: "All" }, ...slots];
  const pick = q("[data-cache-slot]");
  pick.innerHTML = choices.map((c) => `<option value="${c.id}"${c.id === slot ? " selected" : ""}>${htmlEscape(c.name)}</option>`).join("");
  pick.value = slot;

  /* The items. */
  const w = wearer() || { who: "gorilla", face: "original", band: "own" };
  const shown = owned.filter((id) => slot === "all" || itemById(id).slot === slot);
  const groups = SLOTS.filter((x) => shown.some((id) => itemById(id).slot === x.id));
  const itemsEl = q("[data-cache-items]");
  const focusId = document.activeElement && itemsEl.contains(document.activeElement) ? document.activeElement.dataset.wear : "";
  itemsEl.innerHTML = groups.map((grp) => {
    const tiles = shown.filter((id) => itemById(id).slot === grp.id).map((id) => {
      const it = itemById(id);
      const on = worn.includes(id);
      const art = itemArtSvg(id, { who: w.who, face: w.face, band: w.band, cut: "head", size: 96, seed: `ca${id}`, tight: true });
      const season = it.season ? `, ${SEASON_NAMES[it.season]}` : "";
      return `<li class="cache-tile" id="${htmlEscape(id)}"><button type="button" class="cache-tile__btn" data-wear="${htmlEscape(id)}" aria-pressed="${on}">`
        + `<span class="cache-tile__art" aria-hidden="true">${art}</span>`
        + `<span class="cache-tile__name">${htmlEscape(it.name)}</span>`
        + `<span class="cache-tile__grade">${mark(it.grade)}<span>${GRADE_NAMES[it.grade]}${htmlEscape(season)}</span></span>`
        + `<span class="cache-tile__state">${on ? `${icon("check")}<span>Worn</span>` : "<span>Wear</span>"}</span>`
        + `</button><button type="button" class="cache-tile__more" data-more="${htmlEscape(id)}" aria-label="More about ${htmlEscape(it.name)}">${icon("ellipsis")}</button></li>`;
    }).join("");
    return `<section class="cache-group" aria-labelledby="cache-${grp.id}-h"><h2 class="glist__title" id="cache-${grp.id}-h">${htmlEscape(grp.name)}</h2><ul class="cache-grid">${tiles}</ul></section>`;
  }).join("");
  if (focusId) { const b = itemsEl.querySelector(`[data-wear="${CSS.escape(focusId)}"]`); if (b) b.focus(); }
  q("[data-cache-empty]").hidden = owned.length > 0;

  /* Kits. */
  const kitsEl = q("[data-cache-kits]");
  kitsEl.hidden = !owned.length;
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

root.addEventListener("change", (e) => {
  const f = e.target.closest("[data-cache-flag-toggle]");
  if (f) {
    if (!setCodenameFlag(f.checked)) { say("This browser could not save that. Try again."); f.checked = !f.checked; return; }
    const worn = myWorn().some((id) => itemById(id).country);
    say(f.checked ? (worn ? "Your codename shows the flag you wear." : "Your codename will show a country flag while you wear one.") : "Your codename shows no flag.");
    return;
  }
  const r = e.target.closest("[data-cache-slot]");
  if (!r) return;
  slot = r.value;
  try { sessionStorage.setItem(KEY, slot); } catch {}
  paint();
});
/* More on a tile (release 196; the owner's answer B16): the item sheet,
   "In your Cache", with Wear or Take off, and Sell back. A tile's own
   press still wears it. */
const ACCOUNTS = !!document.querySelector('meta[name="gt-api"]');
let purseCoins = null;
if (ACCOUNTS) import("../social/trade-sync.js").then((m) => { const v = m.keptPurse(); purseCoins = v ? v.coins : null; }).catch(() => {});
const sheetWho = () => { const w = wearer() || { who: "gorilla", face: "original", band: "own" }; return { who: w.who, face: w.face, band: w.band, cut: "head" }; };
const sheet = mountItemSheet({
  art: async (id, o) => itemArtSvg(id, { ...sheetWho(), tight: true, ...o }),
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
root.addEventListener("click", (e) => {
  const more = e.target.closest("[data-more]");
  if (more && sheet) { sheet.ownIt(more.dataset.more); return; }
  const b = e.target.closest("[data-wear]");
  if (b) {
    const id = b.dataset.wear;
    const it = itemById(id);
    const r = toggleItem(id);
    if (r.full) say(`Four pieces of gear are worn already. Take one off to wear ${it.name.replace(/^./, (c) => c.toLowerCase())}.`);
    else if (!r.ok) say("This browser could not save that. Try again.");
    else {
      const off = (r.removed || []).map((x) => itemById(x).name.replace(/^./, (c) => c.toLowerCase()));
      const on = r.worn.includes(id);
      say(on ? `Wearing ${it.name.replace(/^./, (c) => c.toLowerCase())}${off.length ? `, in place of ${list(off)}` : ""}.` : `Took off ${it.name.replace(/^./, (c) => c.toLowerCase())}.`);
    }
    paint();
    return;
  }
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
q("[data-cache-kit-form]").addEventListener("submit", (e) => {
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

/* Arrived from a card in the Depot ("#<item id>"): show every slot and
   bring that item into view. */
if (location.hash) slot = "all";
onMyOutfit(paint);
window.addEventListener("gt:account", paint);
/* With accounts, the items the service holds for you, so a purchase or
   a trade made on another device is here at once (social/trade-sync.js:
   it saves them into the profile, which repaints this page). */
if (document.querySelector('meta[name="gt-api"]')) {
  const refresh = () => import("../social/trade-sync.js").then((m) => m.refreshFromService()).catch(() => {});
  refresh();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
}
if (location.hash) {
  const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el) { el.scrollIntoView({ block: "center" }); const b = el.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
}
