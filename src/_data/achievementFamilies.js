/* What the guide says about achievement families and ribbons, from the
   catalog and the ribbon rules themselves, so no sentence goes stale
   (partials/guide/achievement-families.md and its neighbors): how many
   achievements each family holds in this build, the share of a family
   that adds each brass device and the share that gives its medal, how many
   ribbons are worn, and how many achievements two friends earn together.
   An achievement about a part of the site only the build with accounts has
   counts in that build alone (catalogFor). A default export only (see
   wordlistGroups.js for why). */
import site from "./site.js";
import { catalogFor, offered } from "../assets/js/engine/achievements.js";
import { FAMILIES, familyOfGroup } from "../assets/js/engine/achievement-families.js";
import { DEVICE_AT, MEDAL_AT, WEAR_MAX, WEAR_ROW } from "../assets/js/engine/ribbons.js";
import { MIN_SECONDS, MIN_WORDS } from "../assets/js/engine/run-counts.js";
import { SHARED_ACHIEVEMENTS } from "../assets/js/social/shared-achievements.js";

const list = offered(catalogFor(site.accounts.enabled));
const pct = (x) => `${Math.round(x * 100)}%`;
const and = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
/* Games the site has retired keep their achievements, but the guide does not name them. */
const RETIRED_GAMES = ["Word Stack", "Word Snake"];
const cardinal = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

export default {
  /* One row for each family, in the order Achievements shows them. */
  /* A family with no achievement in this build (Duels and races, release
     545, without accounts) is left out. */
  list: FAMILIES.map((f) => ({ id: f.id, name: f.name, groups: and(f.groups.filter((g) => !RETIRED_GAMES.includes(g))), count: list.filter((a) => familyOfGroup(a.group) === f.id).length })).filter((f) => f.count > 0),
  /* A hidden achievement is one you find; how many each build holds. */
  hidden: list.filter((a) => a.secret).length,
  /* "10%, 25%, 50% and 75%" and "90%". */
  devices: and(DEVICE_AT.map(pct)),
  deviceCount: DEVICE_AT.length,
  medalAt: pct(MEDAL_AT),
  wearMax: WEAR_MAX,
  wearMaxWord: cardinal[WEAR_MAX] || String(WEAR_MAX),
  wearRow: WEAR_ROW,
  wearRows: Math.ceil(WEAR_MAX / WEAR_ROW),
  /* The shortest run that counts toward an achievement (engine/run-counts.js). */
  minSeconds: MIN_SECONDS,
  minWords: MIN_WORDS,
  /* The achievements two friends earn together (not in the count of a
     profile's own). */
  shared: SHARED_ACHIEVEMENTS.length,
  sharedNames: SHARED_ACHIEVEMENTS.map((a) => a.name),
};
