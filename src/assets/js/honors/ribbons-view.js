/* Ribbons on the Achievements page (plans/ranks-and-honors.md; the
   ribbons and medals board approved December 9, 2026; the owner's card
   rules of the same day).

   One section, after the families, shown once a first ribbon is held:
     - the ribbons worn, in rows of three (up to twelve);
     - All ribbons, a row with the count ("3/11") that opens every
       family's ribbon and the campaign years, one cell each, the ribbon
       and a short name on one line. A ribbon held is in full color; one
       not held is faded in a dashed frame. Whether it is held is said in
       words only to a screen reader; the date, the share of the family
       and the next device are in the tooltip;
     - Choose, a row that opens the order, the count worn ("3/12") and a
       switch for each ribbon, with Move up and Move down on the worn.
   The family rows below keep a slot at their right end; a family whose
   ribbon is held shows it there at wear size.

   The rules are engine/ribbons.js; what a profile holds is
   engine/ribbons-held.js; the drawing is honors/ribbon-art.js. The
   choice is saved as preferences.honors, through util/pref-write.js,
   so it syncs as every setting does. */

import { htmlEscape } from "../util/dom.js";
import { ribbonsFor } from "../engine/ribbons-held.js";
import { wearOf, cleanHonors, moveRibbon, setWorn, setOrder, setDress, medalsWorn, nextDeviceAt, MEDAL_AT, WEAR_MAX } from "../engine/ribbons.js";
import { medalSvg, dressHtml } from "./medal-art.js";
import { ribbonSvg, rackHtml } from "./ribbon-art.js";
import { statsIcon } from "../stats/icons.js";
import { writeRack, writeRarity, readRarity } from "./rack-cache.js";
import { signedInAccount } from "../sync/keep-marks.js";

const when = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
const pct = (share) => `${Math.floor(share * 100)}%`;

/* The name drawn under a ribbon, and the words a tooltip and a screen
   reader share. A hidden family not held is "Hidden" and says nothing
   of what earns it. */
const nameOf = (r) => (r.secret ? "Hidden" : r.name);
function words(r) {
  if (r.year) {
    if (!r.held) return { state: "Not earned yet.", tip: `Meet the month's goal in any month of ${r.year}.` };
    return { state: "Earned.", tip: `The month's goal met in ${r.months === 1 ? "1 month" : `${r.months} months`} of ${r.year}.` };
  }
  if (!r.held) return { state: "Not earned yet.", tip: r.secret ? "" : `Earn any ${r.family} achievement.` };
  const date = r.at ? `Earned ${when(r.at)}.` : "Earned earlier.";
  const next = nextDeviceAt(r.share);
  const dev = r.devices === 1 ? "1 device" : `${r.devices} devices`;
  return {
    state: r.devices ? `Earned, ${dev}.` : "Earned.",
    tip: `${date} You hold ${pct(r.share)} of ${r.family}${next != null ? `. The next device comes at ${pct(next)}.` : r.medal ? ", with all four devices and its medal." : `, with all four devices. Its medal comes at ${pct(MEDAL_AT)}.`}`,
  };
}

/* One cell of Medals: the medal and the family's short name, in full
   color once held, faded in a dashed frame until then; the share and
   the rule in the tooltip. A hidden family not held stays Hidden. */
function medalCell(r) {
  const state = r.medal ? "Earned." : "Not earned yet.";
  const tip = r.secret ? "" : r.medal ? `You hold ${pct(r.share)} of ${r.family}.` : `Comes at ${pct(MEDAL_AT)} of ${r.family}. You hold ${pct(r.share)}.`;
  const all = [r.secret ? "" : `${r.family} medal.`, state, tip].filter(Boolean).join(" ");
  return `<li class="rib-cell medal-cell${r.medal ? "" : " rib-cell--off"}" tabindex="0" data-tip="${htmlEscape(all)}" data-medal="${htmlEscape(r.id)}">${medalSvg(r.id)}<span class="rib-cell__name">${htmlEscape(nameOf(r))}</span><span class="visually-hidden">. ${htmlEscape(state)} ${htmlEscape(tip)}</span></li>`;
}

/* One cell of the rack: the ribbon and its name, the tooltip and the
   hidden state on the cell. */
function cell(r) {
  const w = words(r);
  const tip = [r.secret ? "" : `${r.year ? `${r.year} campaign` : r.family} ribbon.`, w.state, w.tip].filter(Boolean).join(" ");
  return `<li class="rib-cell${r.held ? "" : " rib-cell--off"}" tabindex="0" data-tip="${htmlEscape(tip)}" data-ribbon="${htmlEscape(r.id)}">${ribbonSvg(r.id, r.devices)}<span class="rib-cell__name">${htmlEscape(nameOf(r))}</span><span class="visually-hidden">. ${htmlEscape(w.state)} ${htmlEscape(w.tip)}</span></li>`;
}

const countHtml = (n, m, said) => `<span class="ach__count"><span aria-hidden="true">${n}/${m}</span><span class="visually-hidden">${htmlEscape(said)}</span></span>`;

/* The chooser: the order, then one row for each ribbon held, worn
   first in their order. */
function chooserHtml(wear, pref, accounts) {
  const order = wear.order === "mine" ? "mine" : "default";
  const first = accounts ? "Rarest first" : "Site order";
  const worn = new Set(wear.worn.map((r) => r.id));
  const row = (r, i, n) => `<li class="rib-row" data-ribbon="${htmlEscape(r.id)}">
      ${ribbonSvg(r.id, r.devices, { cls: "rib--row" })}<span class="rib-row__name">${htmlEscape(r.name)}</span>
      ${worn.has(r.id) ? `<button type="button" class="rib-row__move" data-move="-1" aria-label="Move ${htmlEscape(r.name)} up"${i === 0 ? " disabled" : ""}>${statsIcon("chevron-up")}</button><button type="button" class="rib-row__move" data-move="1" aria-label="Move ${htmlEscape(r.name)} down"${i === n - 1 ? " disabled" : ""}>${statsIcon("chevron-down")}</button>` : ""}
      <label class="switch"><input type="checkbox" data-wear${worn.has(r.id) ? " checked" : ""} aria-label="Wear ${htmlEscape(r.name)}"><span class="switch__track"></span></label>
    </li>`;
  const on = wear.worn, off = wear.spare;
  const n = on.length;
  return `<div class="seg seg--full rib-order" role="group" aria-label="Order">
      <button type="button" class="seg__opt" data-order="default" aria-pressed="${order === "default"}">${first}</button>
      <button type="button" class="seg__opt" data-order="mine" aria-pressed="${order === "mine"}">My order</button>
    </div>
    ${n ? `<h4 class="glist__title rib-rows__title">Worn${countHtml(n, WEAR_MAX, `${n} of ${WEAR_MAX} worn`)}</h4><ul class="rib-rows">${on.map((r, i) => row(r, i, n)).join("")}</ul>` : ""}
    ${off.length ? `<h4 class="glist__title rib-rows__title">Not worn</h4><ul class="rib-rows">${off.map((r) => row(r, 0, 0)).join("")}</ul>` : ""}`;
}

/* The account service's count, asked once a page, only with accounts,
   only for rarest first, and only signed in: signed out, nothing goes to
   the service, so the count kept from the last time signed in is used,
   and without one the site's order stands. */
let rarity = null, asking = null;
function askRarity(then) {
  if (rarity || asking) return;
  if (!signedInAccount()) { const kept = readRarity(); if (kept) { rarity = kept; then(); } return; }
  asking = import("../net/api.js").then((m) => m.getRibbonRarity()).then((r) => { if (r && r.held) { rarity = r; writeRarity(r); then(); } }).catch(() => {}).finally(() => { asking = null; });
}

/* Draw the section, and the ribbons in the family rows. `els` are
   { ribbons, ribbonsGrid, ribbonsCount, wornRack, choose, families }; `save(pref)` stores the choice and returns
   whether it was kept. */
export function renderRibbons(els, catalog, profile, { accounts = false, save = null, now = new Date() } = {}) {
  const { families, campaigns, held } = ribbonsFor(catalog, profile, now);
  /* Kept for the You page, which wears them without the catalog. */
  if (profile) writeRack(profile, families);
  let pref = cleanHonors(profile && profile.preferences && profile.preferences.honors);
  if (els.ribbons) els.ribbons.hidden = !held.length;
  /* The family rows' slots: the ribbon held, at wear size. */
  if (els.families) {
    for (const r of families) {
      const slot = els.families.querySelector(`[data-family="${r.id}"] .fam__ribbon`);
      if (slot) slot.innerHTML = r.held ? ribbonSvg(r.id, r.devices, { cls: "rib--wear" }) : "";
    }
  }
  if (!held.length) return { held: 0 };

  const famHeld = families.filter((r) => r.held).length;
  els.ribbonsCount.innerHTML = countHtml(famHeld, families.length, `${famHeld} of ${families.length} family ribbons earned`);
  els.ribbonsGrid.innerHTML = [...families, ...campaigns].map(cell).join("");

  /* Medals, and the choice of Everyday or Dress, once one is held. */
  const fams = families.filter((r) => !r.year);
  const medals = fams.filter((r) => r.medal).length;
  if (els.medals) {
    els.medals.hidden = !medals;
    if (medals) {
      els.medalsCount.innerHTML = countHtml(medals, fams.length, `${medals} of ${fams.length} medals earned`);
      els.medalsGrid.innerHTML = fams.map(medalCell).join("");
    }
  }
  const drawWorn = () => {
    const wear = wearOf(held, pref, { accounts, rarity });
    if (wear.order === "rarest" && !rarity) askRarity(drawWorn);
    const minis = pref.dress ? medalsWorn(wear.worn) : [];
    if (els.dress) {
      els.dress.hidden = !medals;
      els.dress.querySelectorAll("[data-dress]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.dress === "1") === !!pref.dress)));
    }
    els.wornRack.innerHTML = minis.length ? dressHtml(minis, { big: true }) : wear.worn.length ? rackHtml(wear.worn) : "";
    els.wornRack.hidden = !wear.worn.length;
    const focus = document.activeElement && els.choose.contains(document.activeElement) ? document.activeElement : null;
    const keep = focus ? { id: focus.closest("[data-ribbon]")?.dataset.ribbon, move: focus.dataset.move, order: focus.dataset.order, wear: focus.hasAttribute("data-wear") } : null;
    els.choose.innerHTML = chooserHtml(wear, pref, accounts);
    /* Focus stays on the control just used, as it was redrawn. */
    if (keep) {
      const sel = keep.order ? `[data-order="${keep.order}"]` : `[data-ribbon="${keep.id}"] ${keep.move ? `[data-move="${keep.move}"]` : "[data-wear]"}`;
      const el = els.choose.querySelector(sel);
      (el && !el.disabled ? el : els.choose.querySelector(`[data-ribbon="${keep.id}"] [data-wear]`))?.focus();
    }
    return wear;
  };
  let wear = drawWorn();
  const store = (next) => { pref = cleanHonors(next); if (save) save(pref); wear = drawWorn(); };
  if (els.dress) els.dress.onclick = (e) => {
    const b = e.target.closest("[data-dress]");
    if (b) store(setDress(pref, b.dataset.dress === "1"));
  };
  els.choose.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.order) store(setOrder(pref, b.dataset.order === "mine" ? "mine" : null, wear.list));
    else if (b.dataset.move) store(moveRibbon(pref, wear.list, b.closest("[data-ribbon]").dataset.ribbon, Number(b.dataset.move)));
  };
  els.choose.onchange = (e) => {
    const t = e.target;
    if (!t.matches("[data-wear]")) return;
    store(setWorn(pref, t.closest("[data-ribbon]").dataset.ribbon, t.checked));
  };
  return { held: held.length };
}
