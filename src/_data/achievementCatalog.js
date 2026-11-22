/* The achievements of this build, counted for the guide (partials/guide/
   stats.md) and What's new: how many there are, in how many groups, and
   how many each release added (scripts/lib/achievement-ids.json), from
   the catalog itself (engine/achievements.js), so no sentence goes
   stale. An achievement about a part of the site only the build with
   accounts has is counted in that build alone (catalogFor). A default
   export only (see wordlistGroups.js for why). */
import { readFileSync } from "node:fs";
import site from "./site.js";
import { catalogFor } from "../assets/js/engine/achievements.js";

const list = catalogFor(site.accounts.enabled);
const here = new Set(list.map((a) => a.id));
const shipped = JSON.parse(readFileSync(new URL("../../scripts/lib/achievement-ids.json", import.meta.url), "utf8"));

export default {
  count: list.length,
  groups: new Set(list.map((a) => a.group)).size,
  /* How many of the ids the newest release added are in this build. */
  latest: Object.entries(shipped).filter(([k]) => !k.startsWith("_")).pop()[1].filter((id) => here.has(id)).length,
};
