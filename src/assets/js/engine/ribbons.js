/* Ribbons and devices (plans/ranks-and-honors.md, "Ribbons and medals,
   the board approved"; the owner's decisions of December 9, 2026).

   Eleven ribbons, one for each achievement family
   (engine/achievement-families.js), and one campaign ribbon for each
   year. A family's ribbon comes with its first achievement. A brass
   keycap device is added on it at 10, 25, 50 and 75 percent of the
   family's achievements, so a ribbon carries one to four. At 90 percent
   comes the family's medal (MEDAL_AT; honors/medal-art.js draws it),
   worn as a miniature in place of the ribbons while Dress is chosen. A
   hidden achievement counts toward the share only once
   it is found, so a family's total grows when one is found, and never
   counts against a person before.

   A year's campaign ribbon comes with the month's goal met in any month
   of that year (engine/periodic.js): the dated achievements of the year
   (the twelve monthly goals) are what a campaign is.

   Ribbons are honors: earned, never sold, traded or given (the owner,
   December 5, 2026). Up to twelve are worn, in rows of three, in one of
   three orders: rarest first (with accounts, from the account service's
   count of people who hold each), the site's order (without), or the
   person's own. A person may take any ribbon off.

   Pure: ids and numbers in, objects out. Nothing here draws (see
   honors/ribbon-art.js) or decides what is earned (engine/achievements.js
   does). The account service reads RIBBON_IDS and heldFamilies to count
   holders, and check-ribbons tests the rest in node. */

import { FAMILIES, familyOfGroup } from "./achievement-family-list.js";

/* The shares of a family that add a device, and the one that will give
   the medal. */
export const DEVICE_AT = Object.freeze([0.10, 0.25, 0.50, 0.75]);
export const MEDAL_AT = 0.90;
/* Four rows of three. */
export const WEAR_MAX = 12;
export const WEAR_ROW = 3;

/* The ribbon of each family: a short name that fits one line at 390 px
   (the family's full name is in the tooltip), the material of its
   ground, and its bars (honors/ribbon-art.js draws them). The order is
   the families' order, which is the site's order. Materials, by the
   board: olive for skill, canvas for practice, leather for reading and
   exploring, steel for play. */
const SHORT = { streaks: "Streaks", lessons: "Lessons", duels: "Duels" };
const MATERIAL = {
  speed: "olive", accuracy: "olive", endurance: "olive",
  streaks: "canvas", volume: "canvas", lessons: "canvas",
  library: "leather", exploration: "leather", special: "leather",
  challenges: "steel", games: "steel", duels: "steel",
};
export const RIBBONS = Object.freeze(FAMILIES.map((f) => Object.freeze({
  id: f.id, name: SHORT[f.id] || f.name, family: f.name, material: MATERIAL[f.id], icon: f.icon,
})));
const RIBBON_OF = new Map(RIBBONS.map((r) => [r.id, r]));
export const ribbonOf = (id) => RIBBON_OF.get(id) || (isCampaignId(id) ? campaign(Number(id.slice(1))) : null);

/* A campaign ribbon's id is "y" and the year. The first campaign is
   2026, the year ribbons began; a year's material follows the four in
   turn, so neighboring years are told apart. */
export const FIRST_YEAR = 2026;
const YEAR_MATERIALS = ["olive", "canvas", "leather", "steel"];
export const campaignId = (year) => `y${year}`;
export const isCampaignId = (id) => typeof id === "string" && /^y\d{4}$/.test(id) && Number(id.slice(1)) >= FIRST_YEAR && Number(id.slice(1)) <= 2999;
export function campaign(year) {
  const y = Number(year);
  return { id: campaignId(y), name: String(y), family: `${y} campaign`, material: YEAR_MATERIALS[(((y - FIRST_YEAR) % 4) + 4) % 4], year: y };
}
/* Every id a worn list may hold: a family's, or a campaign year's. */
export const isRibbonId = (id) => RIBBON_OF.has(id) || isCampaignId(id);

/* How many devices a share of a family earns: 0 to 4. */
export const devicesFor = (share) => DEVICE_AT.filter((s) => share + 1e-9 >= s).length;
/* The share the next device comes at, or null with all four. */
export const nextDeviceAt = (share) => DEVICE_AT.find((s) => share + 1e-9 < s) ?? null;

/* What each family's ribbon stands at for one person. `catalog` is what
   the person is shown (stats/achievements-view.js, shownTo), or the
   whole catalog, whose retired achievements count only when held; `earned` the ids they hold (an array or a
   Set); `dates` their achievementDates, if known. Each ribbon is
     { id, name, family, material, held, earned, total, share, devices,
       at, secret }
   `at` the date of the family's first achievement ("" when not kept),
   `secret` true for a family whose ribbon is not held and whose
   achievements are all hidden or mostly hidden (Special), which is drawn
   as Hidden and says nothing of what earns it. */
export function familyRibbons(catalog, earned, dates = {}) {
  const have = earned instanceof Set ? earned : new Set(earned || []);
  const by = new Map(RIBBONS.map((r) => [r.id, { n: 0, total: 0, secret: 0, all: 0, at: "" }]));
  for (const a of catalog || []) {
    const fam = familyOfGroup(a && a.group);
    const row = fam && by.get(fam);
    if (!row) continue;
    const got = have.has(a.id);
    /* A retired achievement (engine/achievements.js, `retired`) is in no
       one's total unless they hold it, as the Achievements page shows it:
       the page and You pass the whole catalog, and four retired Endurance
       ids kept its share below what a person had earned. */
    if (a.retired && !got) continue;
    row.all++;
    if (a.secret) row.secret++;
    /* A hidden achievement counts once found. */
    if (a.secret && !got) continue;
    row.total++;
    if (got) {
      row.n++;
      const d = dates && typeof dates[a.id] === "string" ? dates[a.id] : "";
      if (d && (!row.at || d < row.at)) row.at = d;
    }
  }
  return RIBBONS.map((r) => {
    const row = by.get(r.id);
    const share = row.total ? row.n / row.total : 0;
    const held = row.n > 0;
    return { ...r, held, earned: row.n, total: row.total, share, devices: held ? devicesFor(share) : 0, medal: held && share + 1e-9 >= MEDAL_AT, at: row.at, secret: !held && row.all > 0 && row.secret * 2 > row.all };
  }).filter((r) => r.total > 0 || r.secret);
}

/* The campaign ribbons: each year in `years` (an array of
   { year, months } or of years), held when a month's goal was met in it.
   `thisYear` is always listed, so the year still open shows, held or
   not. Newest first. */
export function campaignRibbons(years, thisYear) {
  const map = new Map();
  for (const y of years || []) {
    const year = Number(typeof y === "object" && y ? y.year : y);
    if (!Number.isInteger(year) || year < FIRST_YEAR) continue;
    const months = typeof y === "object" && y && Number.isFinite(Number(y.months)) ? Number(y.months) : 1;
    if (months > 0) map.set(year, Math.max(map.get(year) || 0, months));
  }
  const now = Number(thisYear);
  if (Number.isInteger(now) && now >= FIRST_YEAR && !map.has(now)) map.set(now, 0);
  return [...map.entries()].sort((a, b) => b[0] - a[0]).map(([year, months]) => ({ ...campaign(year), held: months > 0, months, devices: 0 }));
}

/* The families a person holds a ribbon of, from their achievement ids
   alone: the account service counts holders with this. `groupOf` maps
   an id to its group (the catalog's). */
export function heldFamilies(ids, groupOf) {
  const out = new Set();
  for (const id of ids || []) {
    const f = familyOfGroup(groupOf(id));
    if (f) out.add(f);
  }
  return out;
}

/* The person's choice, as stored in preferences.honors:
     { order: "rarest" | "site" | "mine", mine: [ids], off: [ids] }
   `mine` is their own order, kept once they move a ribbon; `off` the
   ribbons they took off. Anything else is dropped. Unset means every
   ribbon held is worn, in the default order (every feature starts on). */
export const ORDERS = ["rarest", "site", "mine"];
export function cleanHonors(v) {
  const o = v && typeof v === "object" ? v : {};
  const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter(isRibbonId))].slice(0, 64) : []);
  return { order: ORDERS.includes(o.order) ? o.order : null, mine: ids(o.mine), off: ids(o.off), dress: o.dress === true };
}
/* The order in force: the person's, else rarest first with accounts and
   the site's order without. Rarest first falls back to the site's order
   in a build without accounts. */
export function orderOf(pref, accounts) {
  const p = cleanHonors(pref);
  if (p.order === "mine" || p.order === "site") return p.order;
  return accounts ? "rarest" : "site";
}

/* The ribbons held, in the order in force, and the twelve worn. `held`
   is a list of ribbons in the site's order (families, then campaigns
   newest first); `rarity` the account service's { held: { id: count } }
   or null. Returns { order, list, worn, spare }: `list` every ribbon held
   in order, `worn` the first twelve not taken off, `spare` the rest. */
export function wearOf(held, pref, { accounts = false, rarity = null } = {}) {
  const p = cleanHonors(pref);
  const order = orderOf(p, accounts);
  const site = new Map(held.map((r, i) => [r.id, i]));
  let list = [...held];
  if (order === "rarest" && rarity && rarity.held && typeof rarity.held === "object") {
    const n = (id) => { const v = Number(rarity.held[id]); return Number.isFinite(v) && v >= 0 ? v : Infinity; };
    list.sort((a, b) => n(a.id) - n(b.id) || site.get(a.id) - site.get(b.id));
  } else if (order === "mine") {
    const at = new Map(p.mine.map((id, i) => [id, i]));
    const pos = (r) => (at.has(r.id) ? at.get(r.id) : p.mine.length + site.get(r.id));
    list.sort((a, b) => pos(a) - pos(b));
  }
  const off = new Set(p.off);
  const on = list.filter((r) => !off.has(r.id));
  return { order, list, worn: on.slice(0, WEAR_MAX), spare: [...on.slice(WEAR_MAX), ...list.filter((r) => off.has(r.id))] };
}

/* Move a worn ribbon up (-1) or down (+1) among the worn: the new order
   is the person's own. Returns the preference to store. */
export function moveRibbon(pref, list, id, step) {
  const p = cleanHonors(pref);
  const ids = list.map((r) => r.id);
  const off = new Set(p.off);
  const worn = ids.filter((x) => !off.has(x));
  const i = worn.indexOf(id), j = i + step;
  if (i < 0 || j < 0 || j >= worn.length) return { ...p, order: p.order || null };
  [worn[i], worn[j]] = [worn[j], worn[i]];
  /* The ribbons taken off keep their place after the worn. */
  return { order: "mine", mine: [...worn, ...ids.filter((x) => off.has(x))], off: p.off };
}
/* Put a ribbon on or take it off. */
export function setWorn(pref, id, on) {
  const p = cleanHonors(pref);
  const off = new Set(p.off);
  if (on) off.delete(id); else off.add(id);
  return { ...p, off: [...off] };
}
/* Choose the order: "rarest" or "site" (whichever the build offers) or
   "mine". */
/* Everyday (the ribbons) or Dress (the miniature medals, in the same
   order, where a family's medal is held). Everyday unless chosen. */
export function setDress(pref, on) {
  return { ...cleanHonors(pref), dress: !!on };
}
/* The ribbons worn that carry a medal, in their order: what Dress
   shows. */
export const medalsWorn = (worn) => (worn || []).filter((r) => r && r.medal && !r.year);

export function setOrder(pref, order, list) {
  const p = cleanHonors(pref);
  if (order === "mine" && !p.mine.length) return { ...p, order, mine: list.map((r) => r.id) };
  return { ...p, order: ORDERS.includes(order) ? order : null };
}

/* The public part (engine/ribbons-held.js, withRibbons), checked: the
   account service keeps only this, and a public page reads only this.
     { o: an order, w: [[id, devices 0 to 4], ...] at most 24, each id
       once and each one held, h: [id, ...] at most 64, each once,
       m: [family id, ...] the medals held, d: true while Dress is worn }
   A campaign carries no devices. Anything else is dropped; with nothing
   held there is no part. */
export function cleanPublicRibbons(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const h = Array.isArray(v.h) ? [...new Set(v.h.filter(isRibbonId))].slice(0, 64) : [];
  if (!h.length) return null;
  const seen = new Set();
  const w = [];
  for (const x of Array.isArray(v.w) ? v.w : []) {
    if (w.length >= 24) break;
    if (!Array.isArray(x) || !isRibbonId(x[0]) || !h.includes(x[0]) || seen.has(x[0])) continue;
    const n = Number(x[1]);
    seen.add(x[0]);
    w.push([x[0], isCampaignId(x[0]) || !Number.isInteger(n) ? 0 : Math.max(0, Math.min(4, n))]);
  }
  /* The medals held (family ids among those held) and whether Dress is
     worn; both only when some medal is held. */
  const m = Array.isArray(v.m) ? [...new Set(v.m.filter((id) => RIBBON_OF.has(id) && h.includes(id)))] : [];
  return { o: ORDERS.includes(v.o) ? v.o : "site", w, h, ...(m.length ? { m, ...(v.d === true ? { d: true } : {}) } : {}) };
}

/* What one run added to the ribbons (the results card, board section
   3d): each family whose ribbon is new, and each whose devices rose.
   `catalog` is what the person is shown, `after` every id held now and
   `added` the ids this run earned. Each gain is
     { id, name, family, devices, kind: "ribbon" | "device" | "medal" }
   in the families' order. The campaign ribbon comes with the month's
   goal, which the challenges page shows; the card leaves it out. */
export function ribbonGains(catalog, after, added) {
  const now = new Set(after || []);
  const was = new Set([...now].filter((id) => !(added || []).includes(id)));
  const before = new Map(familyRibbons(catalog, was).map((r) => [r.id, r]));
  const out = [];
  for (const r of familyRibbons(catalog, now)) {
    const b = before.get(r.id);
    if (!r.held) continue;
    if (!b || !b.held) out.push({ id: r.id, name: r.name, family: r.family, devices: r.devices, kind: "ribbon" });
    /* A medal says more than the device that came with it. */
    else if (r.medal && !b.medal) out.push({ id: r.id, name: r.name, family: r.family, devices: r.devices, kind: "medal" });
    else if (r.devices > b.devices) out.push({ id: r.id, name: r.name, family: r.family, devices: r.devices, kind: "device" });
  }
  return out;
}
