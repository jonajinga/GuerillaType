/* The ribbons you wear, on You (/menu/you/; partials/you/header.njk),
   under your picture, rank and codename (the board "Ribbons on You",
   decided December 9, 2026). Up to twelve at wear size, 36 by 13.5 px
   with their devices, in rows of three, a short last row centered. The
   whole rack is one link, to Stats, Achievements, Ribbons, where what
   is worn is chosen. Pointing at a ribbon names it and its devices;
   focus on the link names them all, as its accessible name does; a tap
   follows the link. With nothing worn the rack is not there.

   What is worn is worked out as the Achievements page works it out
   (engine/ribbons.js, wearOf): every ribbon held unless taken off, in
   the person's order, or rarest first with accounts (by the count the
   Achievements page or a profile last brought, else the site's order),
   or the site's order without. The family ribbons come from what
   honors/rack-cache.js keeps; only when that is out of date is the
   catalog loaded, and what it gives is kept for next time. */

import { ribbonOf, familyRibbons, wearOf, cleanHonors, medalsWorn, WEAR_MAX, WEAR_ROW } from "../engine/ribbons.js";
import { miniSvg, medalSaid } from "./medal-art.js";
import { campaignsFor } from "../engine/ribbons-held.js";
import { ribbonSvg, ribbonSaid } from "./ribbon-art.js";
import { readRack, writeRack, readRarity, writeRows } from "./rack-cache.js";
import { htmlEscape } from "../util/dom.js";

async function families(p) {
  const kept = readRack(p);
  if (kept) return kept.filter(([id]) => ribbonOf(id)).map(([id, n, m]) => ({ ...ribbonOf(id), held: true, devices: n, medal: m === 1 }));
  const { ACHIEVEMENTS } = await import("../engine/achievements.js");
  const catalog = [...new Map(ACHIEVEMENTS.map((a) => [a.id, a])).values()];
  const fams = familyRibbons(catalog, p.achievements || [], p.achievementDates || {});
  writeRack(p, fams);
  return fams.filter((r) => r.held);
}

/* The ribbons worn, in order, at most twelve. */
export async function wornOf(p, { accounts = false, now = new Date() } = {}) {
  if (!p || !Array.isArray(p.achievements) || !p.achievements.length) return [];
  const fams = await families(p);
  const held = [...fams, ...campaignsFor(p, now).filter((r) => r.held)];
  const pref = cleanHonors(p.preferences && p.preferences.honors);
  return wearOf(held, pref, { accounts, rarity: accounts ? readRarity() : null }).worn.slice(0, WEAR_MAX);
}

/* Whether the person wears Dress (engine/ribbons.js, setDress). */
export const dressOf = (p) => cleanHonors(p && p.preferences && p.preferences.honors).dress;

/* Draw the rack into `box` (the link), or hide it. Returns the rows.
   With Dress chosen and a medal among the ribbons worn, the miniatures
   of those medals stand in one row in place of the ribbons, in the same
   order (the board, section 3a); the link stays the same link. */
export function drawRack(box, worn, { dress = false } = {}) {
  const minis = dress ? medalsWorn(worn) : [];
  if (minis.length) {
    const room = box.parentElement && box.parentElement.querySelector("[data-you-rack-room]");
    if (room) room.hidden = true;
    const said = minis.map(medalSaid);
    box.innerHTML = `<span class="you-rack__grid you-rack__grid--dress">${minis.map((r, i) => `<span class="you-rack__mini" data-tip="${htmlEscape(said[i])}">${miniSvg(r.id)}</span>`).join("")}</span>`;
    box.setAttribute("aria-label", `Medals worn: ${said.join("; ")}`);
    box.setAttribute("data-tip", said.join("; "));
    box.setAttribute("data-tip-quiet", "");
    box.hidden = false;
    writeRows(1);
    return 1;
  }
  const room = box.parentElement && box.parentElement.querySelector("[data-you-rack-room]");
  if (room) room.hidden = true;
  if (!worn.length) { box.hidden = true; box.textContent = ""; box.removeAttribute("aria-label"); box.removeAttribute("data-tip"); writeRows(0); return 0; }
  const said = worn.map(ribbonSaid);
  box.innerHTML = `<span class="you-rack__grid">${worn.map((r, i) => `<span class="you-rack__rib" data-tip="${htmlEscape(said[i])}">${ribbonSvg(r.id, r.devices, { cls: "rib--wear", wear: true })}</span>`).join("")}</span>`;
  box.setAttribute("aria-label", `Ribbons worn: ${said.join("; ")}`);
  box.setAttribute("data-tip", said.join("; "));
  box.setAttribute("data-tip-quiet", "");
  box.hidden = false;
  const rows = Math.ceil(worn.length / WEAR_ROW);
  writeRows(rows);
  return rows;
}
