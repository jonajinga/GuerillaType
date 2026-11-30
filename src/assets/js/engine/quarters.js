/* Your quarters (plans/quarters.md; quarters board 1, decisions 1 to 12,
   and board 2, decisions 49 to 66, approved by the owner on November 28,
   2026). A place of your own that grows in five steps, furnished with
   things bought with GuerillaCoin. A picture, not a game: nothing here
   changes how the site works.

   Kept in the open profile, in both builds:
     depot.bought["q:step-<n>"]    a step built: { at, price }
     depot.bought["q:<thing id>"]  a thing bought: { at, price }
     preferences.quarters          { places: { <place>: <thing id> } }
   The purchases sit in the depot record beside the gear, so they follow
   the profile through sync as the Depot's do (a union, engine/depot.js
   mergeDepot), and the Depot's ledger counts their price (spentOf below,
   always from these tables, never from the profile). Where things stand
   is a preference, synced place by place and step by step, each with
   its own time (engine/pref-depth.js; sync/merge.js mergeDeep, release
   248), so things placed on two devices while apart all stay.

   The steps (decision 2): coins and practice together, so coins alone
   cannot rush one. Days and hours are the site's own achievements, which
   count different days, not a streak. Coins are spent when you build;
   no step is ever lost (decision 3).

   Pure: no DOM, no storage. scripts/check-quarters.mjs tests it in node. */

import { THINGS, KINDS, STYLES } from "./quarters-catalog.js";

export { THINGS, KINDS, STYLES };
export const PREFIX = "q:";
export const PRICES = Object.freeze({ standard: 50, rare: 150, unique: 400 });
export const GRADE_NAMES = Object.freeze({ standard: "Standard", rare: "Rare", unique: "Unique" });

export const STEPS = Object.freeze([
  { n: 1, name: "Tent", coins: 0, needs: [], trophies: 1, books: 3 },
  { n: 2, name: "Hut", coins: 250, needs: ["days-10"], trophies: 3, books: 8 },
  { n: 3, name: "Bungalow", coins: 1000, needs: ["days-30", "time-5h"], trophies: 4, books: 14 },
  { n: 4, name: "Lodge", coins: 3000, needs: ["days-100", "time-25h"], trophies: 6, books: 22 },
  { n: 5, name: "Field headquarters", coins: 8000, needs: ["days-250", "time-100h"], trophies: 8, books: 30 },
].map((s) => Object.freeze(s)));
/* The achievements a step asks for, by their names in the catalog
   (engine/achievements.js), so this file loads no catalog. */
export const NEED_NAMES = Object.freeze({
  "days-10": "Ten days of practice", "days-30": "Thirty days of practice", "days-100": "A hundred days of practice", "days-250": "250 days of practice",
  "time-5h": "Five hours", "time-25h": "Twenty-five hours in all", "time-100h": "One hundred hours",
  "wpm-100": "Triple digits", "streak-365": "Year of practice",
});

/* The places of the room (decisions 6 and 60), in the page's order. */
export const PLACES = Object.freeze([
  { id: "shelf", name: "Trophy shelf" }, { id: "library", name: "Library shelf" }, { id: "desk", name: "Desk" }, { id: "keyboard", name: "Keyboard" },
  { id: "wall", name: "Wall" }, { id: "window", name: "Window" }, { id: "floor", name: "Floor" },
  { id: "light", name: "Lighting" }, { id: "pet", name: "Pet's bed" },
].map((p) => Object.freeze(p)));
/* The places outside (decision 60): visitors see them with your quarters. */
export const OUTSIDE = Object.freeze([{ id: "door", name: "Door" }, { id: "roof", name: "Roof" }, { id: "yard", name: "Yard" }].map((p) => Object.freeze(p)));
const ALL_PLACES = [...PLACES, ...OUTSIDE];

export const thingById = (id) => THINGS.find((t) => t.id === id) || null;
export const priceOfThing = (t) => (t && PRICES[t.grade] != null ? PRICES[t.grade] : null);

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const bought = (profile) => obj(obj(profile && profile.depot).bought);

/* The price of a quarters purchase kept in depot.bought, from the
   tables: a step's coins or a thing's grade. Anything else is not one. */
export function priceOfKey(key) {
  if (typeof key !== "string" || !key.startsWith(PREFIX)) return null;
  const id = key.slice(PREFIX.length);
  const st = /^step-([2-5])$/.exec(id);
  if (st) return STEPS[Number(st[1]) - 1].coins;
  const k = /^kind-(.+)$/.exec(id);
  if (k) { const kd = kindById(k[1]); return kd && PRICES[kd.grade] != null ? PRICES[kd.grade] : null; }
  if (/^style-/.test(id)) { const sd = styleById(id); return sd && PRICES[sd.grade] != null ? PRICES[sd.grade] : null; }
  return priceOfThing(thingById(id));
}
/* What every quarters purchase cost (engine/depot.js ledgerOf). */
export function spentOf(profile) {
  let n = 0;
  for (const key of Object.keys(bought(profile))) { const p = priceOfKey(key); if (p) n += p; }
  return n;
}

/* ---- kinds and styles (decisions 49 to 58) ---------------------------- */
export const kindById = (id) => KINDS.find((k) => k.id === id) || null;
export const styleById = (id) => STYLES.find((s) => s.id === id) || null;
const achieved = (profile, id) => (Array.isArray(obj(profile).achievements) ? profile.achievements : []).includes(id);
/* Yours: the field quarters always; a Revolutionary kind or style once
   its achievement is earned (never sold); any other once bought. */
export function ownsKind(profile, id) {
  const k = kindById(id);
  if (!k) return false;
  if (k.grade === "free") return true;
  if (k.earn) return achieved(profile, k.earn);
  return !!bought(profile)[`${PREFIX}kind-${id}`];
}
export function ownsStyle(profile, id) {
  const s = styleById(id);
  if (!s) return false;
  if (s.earn) return achieved(profile, s.earn);
  return !!bought(profile)[PREFIX + id];
}
/* The kind you live in (decision 50: changing kind keeps every step). */
export function kindOf(profile) {
  const id = obj(obj(obj(profile).preferences).quarters).kind;
  return typeof id === "string" && ownsKind(profile, id) ? kindById(id) : kindById("field");
}
/* The style of the field quarters' step, or null for the look the step
   came with. */
export function styleOf(profile, step) {
  if (kindOf(profile).id !== "field") return null;
  const id = obj(obj(obj(obj(profile).preferences).quarters).style)[step];
  const s = typeof id === "string" ? styleById(id) : null;
  return s && s.step === step && ownsStyle(profile, s.id) ? s : null;
}
/* Buy a kind or a style: { ok, profile, reason } as buyThing. */
export function buyLook(profile, key, balance, now = new Date()) {
  const isKind = key.startsWith("kind-"), id = isKind ? key.slice(5) : key;
  const item = isKind ? kindById(id) : styleById(id);
  if (!item) return { ok: false, reason: "unknown", profile };
  if (isKind ? ownsKind(profile, id) : ownsStyle(profile, id)) return { ok: true, reason: "owned", profile };
  const price = priceOfKey(PREFIX + key);
  if (price == null) return { ok: false, reason: "not-sold", profile };
  if (balance < price) return { ok: false, reason: "short", profile, price };
  const dep = { ...obj(profile.depot) };
  dep.bought = { ...obj(dep.bought), [PREFIX + key]: { at: new Date(now).toISOString(), price } };
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, price, balance: balance - price };
}
/* Choose the kind, or a step's style (null for the step's own look). */
export function setKind(profile, id) {
  if (!ownsKind(profile, id)) return null;
  return { ...obj(obj(obj(profile).preferences).quarters), kind: id };
}
export function setStyle(profile, step, id) {
  const q = obj(obj(obj(profile).preferences).quarters);
  const style = { ...obj(q.style) };
  if (id == null) delete style[step];
  else { const s = styleById(id); if (!s || s.step !== step || !ownsStyle(profile, id)) return null; style[step] = id; }
  return { ...q, style };
}

/* Has the profile run at least once? The tent is yours from the first
   run (decision 2). */
export function hasRun(profile) {
  const p = obj(profile);
  if (Number(obj(p.lifetime).sessions) > 0) return true;
  return Object.values(obj(p.daily)).some((b) => Number(obj(b).sessions) > 0 || Number(obj(b).games) > 0);
}
/* Did the profile type on `day` (YYYY-MM-DD)? The desk lamp is lit on a
   day you typed (decision 45). */
export const typedOn = (profile, day) => { const b = obj(obj(obj(profile).daily)[day]); return Number(b.sessions) > 0 || Number(b.games) > 0; };

/* The step built: 0 before the first run, then the highest step bought
   in order (a step needs the one before it). */
export function stepOf(profile) {
  if (!hasRun(profile)) return 0;
  const b = bought(profile);
  let n = 1;
  while (n < 5 && b[`${PREFIX}step-${n + 1}`]) n++;
  return n;
}
/* The next step and what it still needs: { step, needs: [{ id, name,
   done }], coins, ready } or null at the last step. `balance` is the
   GuerillaCoin to spend (engine/depot.js ledgerOf). */
export function nextOf(profile, balance) {
  const now = stepOf(profile);
  if (now === 0 || now >= 5) return null;
  const st = STEPS[now];
  const have = new Set((Array.isArray(obj(profile).achievements) ? profile.achievements : []).filter((x) => typeof x === "string"));
  const needs = st.needs.map((id) => ({ id, name: NEED_NAMES[id], done: have.has(id) }));
  return { step: st, needs, coins: st.coins, enoughCoins: balance >= st.coins, ready: balance >= st.coins && needs.every((x) => x.done) };
}

/* Build the next step: { ok, profile, reason } with reason "none" (no
   next step, or no first run), "needs" (an achievement missing), or
   "short" (not enough coins). Asking twice builds once. */
export function build(profile, balance, now = new Date()) {
  const nx = nextOf(profile, balance);
  if (!nx) return { ok: false, reason: "none", profile };
  if (!nx.needs.every((x) => x.done)) return { ok: false, reason: "needs", profile };
  if (balance < nx.coins) return { ok: false, reason: "short", profile };
  const dep = { ...obj(profile.depot) };
  dep.bought = { ...obj(dep.bought), [`${PREFIX}step-${nx.step.n}`]: { at: new Date(now).toISOString(), price: nx.coins } };
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, step: nx.step, balance: balance - nx.coins };
}

/* Things owned: the ids bought. */
export const ownsThing = (profile, id) => !!bought(profile)[PREFIX + id] && !!thingById(id);
export const ownedThings = (profile) => THINGS.filter((t) => !!bought(profile)[PREFIX + t.id]).map((t) => t.id);
/* Things are sold all at once, Standard, Rare and Unique (the owner's
   answer D1); Revolutionary things are earned and never sold. */
export const forSaleThing = (t) => !!t && PRICES[t.grade] != null;

/* Buy a thing: { ok, profile, reason } with "owned" (ok: asking twice
   buys once), "unknown", "not-sold" or "short". */
export function buyThing(profile, id, balance, now = new Date()) {
  const t = thingById(id);
  if (!t) return { ok: false, reason: "unknown", profile };
  if (ownsThing(profile, id)) return { ok: true, reason: "owned", profile };
  if (!forSaleThing(t)) return { ok: false, reason: "not-sold", profile };
  const price = priceOfThing(t);
  if (balance < price) return { ok: false, reason: "short", profile, price };
  const dep = { ...obj(profile.depot) };
  dep.bought = { ...obj(dep.bought), [PREFIX + id]: { at: new Date(now).toISOString(), price } };
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, price, balance: balance - price };
}

/* The keyboard on the desk (the owner, November 28, 2026): a keyboard
   bought in the Supply Depot is one purchase, worn in your picture and
   placed on the desk. So the Keyboard place reads the Depot's own items,
   not quarters things: `keyboards` is the ids of the keyboards the
   profile owns (engine/depot.js ownedIds, those whose slot is
   "keyboard"), handed in by the caller so this file never loads the
   gear catalog. Until desk keyboards are in the Depot the list is empty
   and the place stays empty. */
export const KEYBOARD_PLACE = "keyboard";

/* Where things stand, made whole: each place holds one thing you own and
   that belongs there (decision 65: a room never crowds). */
export function placesOf(profile, keyboards = []) {
  const raw = obj(obj(obj(obj(profile).preferences).quarters).places);
  const out = {};
  if (typeof raw.keyboard === "string" && keyboards.includes(raw.keyboard)) out.keyboard = raw.keyboard;
  for (const pl of ALL_PLACES) {
    if (pl.id === KEYBOARD_PLACE) continue;
    const id = raw[pl.id];
    const t = typeof id === "string" ? thingById(id) : null;
    if (t && t.place === pl.id && ownsThing(profile, id)) out[pl.id] = id;
  }
  return out;
}
/* Put a thing in its place, or clear the place (id null): the new
   preferences.quarters. */
export function setPlace(profile, place, id, keyboards = []) {
  const places = placesOf(profile, keyboards);
  if (!ALL_PLACES.some((p) => p.id === place)) return null;
  if (id == null) delete places[place];
  else if (place === KEYBOARD_PLACE) {
    if (!keyboards.includes(id)) return null;
    places[place] = id;
  } else {
    const t = thingById(id);
    if (!t || t.place !== place || !ownsThing(profile, id)) return null;
    places[place] = id;
  }
  return { ...obj(obj(obj(profile).preferences).quarters), places };
}
