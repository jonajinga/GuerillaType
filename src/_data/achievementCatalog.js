/* The achievements of this build, counted for the guide (partials/guide/
   stats.md) and What's new: how many there are, in how many groups, and
   how many each release added (scripts/lib/achievement-ids.json), from
   the catalog itself (engine/achievements.js), so no sentence goes
   stale. An achievement about a part of the site only the build with
   accounts has is counted in that build alone (catalogFor). A default
   export only (see wordlistGroups.js for why). */
import { readFileSync } from "node:fs";
import site from "./site.js";
import { catalogFor, offered } from "../assets/js/engine/achievements.js";
import { familyOfGroup } from "../assets/js/engine/achievement-families.js";

/* What a profile can still earn: the achievements of a retired game
   (release 127) are kept for the profiles that hold them and are not
   counted here. */
const list = offered(catalogFor(site.accounts.enabled));
const here = new Set(catalogFor(site.accounts.enabled).map((a) => a.id));
const shipped = JSON.parse(readFileSync(new URL("../../scripts/lib/achievement-ids.json", import.meta.url), "utf8"));
const added = (key) => (shipped[key] || []).filter((id) => here.has(id)).length;

export default {
  count: list.length,
  groups: new Set(list.map((a) => a.group)).size,
  /* The families Stats shows (engine/achievement-families.js): those with
     an achievement in this build, so Duels and races (release 545) only
     with accounts. */
  families: new Set(list.map((a) => familyOfGroup(a.group)).filter(Boolean)).size,
  /* How many of the ids the newest release added are in this build. */
  latest: added(Object.keys(shipped).filter((k) => !k.startsWith("_")).pop()),
  /* How many the catalog of November 22, 2026 added (release 124). */
  nov22: added("2026-11-22"),
};
