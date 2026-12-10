/* The ribbons one profile holds, and the part of its public summary
   that shows them (engine/ribbons.js has the rules).

   ribbonsFor() reads a profile: its achievements and their dates for the
   family ribbons, and the months' goals met (engine/periodic.js) for the
   campaign ribbons. withRibbons() adds the public part:

     rib: { o: "rarest" | "site" | "mine",
            w: [[<id>, <devices>], ...]   the ribbons worn, in order
            h: [<id>, ...]                every ribbon held
            m: [<family id>, ...]         the medals held, if any
            d: true }                     while Dress is worn

   Ids from the site's own lists and small numbers, never words. Sent
   only while Show my achievements is on, since ribbons are made of
   achievements (the Settings list says so). The account service checks
   the shape again (workers/api/src/profile/routes.ts, cleanSummary) and
   counts `h` to rank ribbons by how rare they are. With the order
   "rarest", `w` holds every ribbon worn, in the site's order; the public
   page sorts them by the account service's count and wears twelve.

   Pure: a catalog and a profile in, objects out. Kept apart from
   public-summary.js, which every page loads, since it needs the catalog;
   sync/publish.js loads it only when it publishes. */

import { familyRibbons, campaignRibbons, wearOf, cleanHonors, WEAR_MAX } from "./ribbons.js";
import { monthsMet, yearsPracticed, yearKey } from "./periodic.js";

/* Every ribbon for one profile: { families, campaigns, held }, `held`
   the ribbons held in the site's order (families, then campaigns,
   newest first). `catalog` is what the profile is shown. */
export function ribbonsFor(catalog, profile, now = new Date()) {
  const p = profile || {};
  const families = familyRibbons(catalog, p.achievements || [], p.achievementDates || {});
  const campaigns = campaignsFor(p, now);
  return { families, campaigns, held: [...families, ...campaigns].filter((r) => r.held) };
}

/* The campaign ribbons alone, which need no catalog: the You page draws
   them from the profile as it stands (honors/you-rack.js). */
export function campaignsFor(profile, now = new Date()) {
  const p = profile || {};
  const years = yearsPracticed(p).map((y) => ({ year: Number(y), months: monthsMet(p, y).length }));
  return campaignRibbons(years, Number(yearKey(now)));
}

export function withRibbons(summary, profile, catalog, now = new Date()) {
  if (!summary || !summary.show || !summary.show.achievements) return summary;
  const { held } = ribbonsFor(catalog, profile, now);
  if (!held.length) return summary;
  const pref = cleanHonors(profile && profile.preferences && profile.preferences.honors);
  const wear = wearOf(held, pref, { accounts: true, rarity: null });
  const on = wear.order === "rarest" ? wear.list.filter((r) => !pref.off.includes(r.id)) : wear.worn;
  /* The medals held, and Dress while it is worn (both only with a
     medal held), so a public page can wear them as You does. */
  const m = held.filter((r) => r.medal && !r.year).map((r) => r.id);
  return { ...summary, rib: { o: wear.order, w: on.slice(0, wear.order === "rarest" ? 24 : WEAR_MAX).map((r) => [r.id, r.devices]), h: held.map((r) => r.id), ...(m.length ? { m, ...(pref.dress ? { d: true } : {}) } : {}) } };
}
