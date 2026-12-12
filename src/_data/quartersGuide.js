/* What the guide says about your quarters, from the quarters' own tables
   (engine/quarters.js and its catalogs), never written by hand, as
   quartersFrames.js does for the frames: the steps with their coins and
   what each asks for, how many places a room and its outside hold, the
   grades and prices of things, how many kinds and styles there are, and
   the pets. A default export only (see wordlistGroups.js for why). */
import {
  STEPS, NEED_NAMES, PLACES, OUTSIDE, THINGS, KINDS, STYLES, PRICES,
  PET_ANIMALS, PET_NAMES, ART_MAX, FRAMES, FREE_FRAME,
} from "../assets/js/engine/quarters.js";

const n = (v) => Number(v).toLocaleString("en-US");
const low = (s) => s.replace(/^./, (c) => c.toLowerCase());
const and = (xs) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
const GRADE = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" };
const sold = (x) => PRICES[x.grade] != null;

const kindsOther = KINDS.filter((k) => k.grade !== "free");
const kindsSold = kindsOther.filter(sold);
const kindsEarned = kindsOther.filter((k) => !sold(k));
const stylesSold = STYLES.filter(sold);
const stylesEarned = STYLES.filter((s) => !sold(s));
const pets = PET_ANIMALS;
const firstPets = pets.filter((a) => a.grade === "standard");
const petsSold = pets.filter((a) => !a.earn);
const petsEarned = pets.filter((a) => a.earn);
const gradeOf = (list) => [...new Set(list.map((x) => x.grade))].map((g) => ({ grade: GRADE[g], price: PRICES[g] }));

export default {
  prices: { standard: PRICES.standard, rare: PRICES.rare, unique: PRICES.unique },
  /* One row for each step: its name, the coins and what it asks for (in the
     catalog's names), how many trophies its shelf holds. */
  steps: STEPS.map((s) => ({
    n: s.n, name: s.name, coins: s.coins, coinsText: s.coins ? n(s.coins) : "Yours from your first run",
    needs: s.needs.map((id) => NEED_NAMES[id]), needsText: s.needs.length ? and(s.needs.map((id, i) => (i ? NEED_NAMES[id].charAt(0).toLowerCase() + NEED_NAMES[id].slice(1) : NEED_NAMES[id]))) : "A first run",
    trophies: s.trophies,
  })),
  stepCount: STEPS.length,
  /* The steps as chart rows: what each costs in coins. */
  stepCoins: STEPS.slice(1).map((s) => ({ name: s.name, coins: s.coins })),
  trophyCounts: and(STEPS.map((s) => s.trophies)),
  /* The room: the places inside and outside, by name. */
  places: PLACES.length,
  placeNames: and(PLACES.map((p) => low(p.name))),
  outside: OUTSIDE.length,
  outsideNames: and(OUTSIDE.map((p) => low(p.name))),
  /* Things for sale, and how many of them there are. */
  things: THINGS.filter(sold).length,
  /* Kinds and styles. */
  kinds: { others: kindsOther.length, sold: kindsSold.length, earned: kindsEarned.length, prices: and(gradeOf(kindsSold).map((g) => `${g.grade} ${n(g.price)}`)),
    earnedLines: kindsEarned.map((k) => ({ name: k.name, how: NEED_NAMES[k.earn] })), fieldSteps: KINDS[0].steps },
  styles: { count: STYLES.length, sold: stylesSold.length, earned: stylesEarned.length, earnedLines: stylesEarned.map((s) => ({ name: s.name, how: NEED_NAMES[s.earn] || s.earn })) },
  /* Pets. */
  pets: {
    count: pets.length, firstNames: and(firstPets.map((a) => low(a.name))), firstCount: firstPets.length,
    soldCount: petsSold.length - firstPets.length, soldNames: and(petsSold.filter((a) => a.grade !== "standard").map((a) => low(a.name))),
    earned: petsEarned.map((a) => ({ name: a.name, how: NEED_NAMES[a.earn] })),
    namesCount: PET_NAMES.length,
    nightNames: and(pets.filter((a) => a.night).map((a) => low(a.name))),
  },
  art: { max: ART_MAX, frames: FRAMES.length, free: low(FRAMES.find((f) => f.id === FREE_FRAME).name) },
};
