/* Your quarters (plans/quarters.md; quarters board 1, decisions 1 to 12,
   and board 2, decisions 49 to 66, approved by the owner on November 28,
   2026). A place of your own that grows in five steps, furnished with
   things bought with GuerillaCoin. A picture, not a game: nothing here
   changes how the site works.

   Kept in the open profile, in both builds:
     depot.bought["q:step-<n>"]    a step built: { at, price }
     depot.bought["q:<thing id>"]  a thing bought: { at, price }
     preferences.quarters          { places: { <place>: <thing id> } }
     depot.bought["q:frame-<id>"]  a frame for the Art place: { at, price }
     preferences.quarters.places.art
                                   { pieces: [<background id>], frame,
                                     every: "never|visit|hour|day" }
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

import { THINGS as BASE_THINGS, KINDS, STYLES, FRAMES, FREE_FRAME } from "./quarters-catalog.js";
import { PET_ANIMALS, PET_HOMES, PET_SOLIDS, PET_PRINTS, PET_COLLARS } from "./pet-catalog.js";
import { PET_NAMES } from "./pet-names.js";

/* The pets and the beds and homes for sale are quarters things too (release
   307, WQ9): a pet is a thing of the Pet's bed place, "animal-<id>"; a bed
   or home that is sold is a thing of no place of its own, "home-<id>". They
   are bought, sold back and traded as any thing is, by their grade; the
   owl, panther and pup are earned (earn: an achievement's id) and so are
   never sold, and the first pet, chosen free at the Hut, is kept as a
   preference, never as a purchase (see "Pets" below). */
const PET_THINGS = PET_ANIMALS.map((a) => ({ id: `animal-${a.id}`, name: a.name, place: "pet", grade: a.grade, kind: "pet", animal: a.id, ...(a.earn ? { earn: a.earn } : {}) }));
const HOME_THINGS = PET_HOMES.filter((h) => h.sold).map((h) => ({ id: `home-${h.id}`, name: h.name, place: "home", grade: h.grade, kind: "home", home: h.id }));
const THINGS = Object.freeze([...BASE_THINGS, ...PET_THINGS, ...HOME_THINGS].map((t) => Object.freeze(t)));

export { THINGS, KINDS, STYLES, FRAMES, FREE_FRAME };
export { PET_ANIMALS, PET_HOMES, PET_SOLIDS, PET_PRINTS, PET_COLLARS, PET_NAMES };
export const PREFIX = "q:";
/* Before raising one, read the note at engine/depot.js PRICES. */
export const PRICES = Object.freeze({ standard: 50, rare: 150, unique: 400 });
/* Selling back (release 302, WQ5; the owner's answer 5 of December 5,
   2026): a bought thing or frame sells back for half its price, rounded
   down, exactly as gear does (engine/depot.js, which uses these two
   numbers too). A thing just received in a trade waits a day. */
export const SELL_SHARE = 0.5;
export const COOLDOWN_MS = 24 * 3600 * 1000;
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
  "lesson-500": "Curriculum master", "streak-100": "Hundred-day streak",
});

/* The places of the room (decisions 6 and 60), in the page's order. */
export const PLACES = Object.freeze([
  { id: "shelf", name: "Trophy shelf" }, { id: "library", name: "Library shelf" }, { id: "desk", name: "Desk" }, { id: "keyboard", name: "Keyboard" },
  { id: "wall", name: "Wall" }, { id: "wallpaper", name: "Wallpaper" }, { id: "art", name: "Art" }, { id: "window", name: "Window" }, { id: "floor", name: "Floor" },
  { id: "flooring", name: "Flooring" }, { id: "light", name: "Lighting" }, { id: "pet", name: "Pet's bed" },
].map((p) => Object.freeze(p)));
/* The places outside (decision 60): visitors see them with your quarters. */
/* The Country flag (release 240; the owner, November 30, 2026: "add a
   place for the users chosen flag"): the country flag you wear in your
   picture, on a pole of its own beside your quarters. Free, and on from
   the moment you wear one; Nothing takes it down, kept as "" in places. */
export const FLAG_PLACE = "flag";
export const OUTSIDE = Object.freeze([{ id: "door", name: "Door" }, { id: "roof", name: "Roof" }, { id: "yard", name: "Yard" }, { id: FLAG_PLACE, name: "Country flag" }].map((p) => Object.freeze(p)));
/* A country flag's id in the Supply Depot (lib/og/flags.js). */
const FLAG_ID = (cc) => (/^[a-z]{2}$/.test(String(cc || "")) ? `flag-cc-${cc}` : "");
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
  if (/^frame-/.test(id)) { const f = frameById(id); return f && PRICES[f.grade] != null ? PRICES[f.grade] : null; }
  return priceOfThing(thingById(id));
}
/* ---- what can be sold back, and what is held ------------------------
   A thing or a frame sells back for half its price (release 302, WQ5).
   Steps, kinds and styles never do (a kind or a style shapes the whole
   of your quarters), nor does anything earned, nor a room. A sale and a
   later purchase are records of their own, as the Depot keeps them for
   gear: the first purchase of a key stays depot.bought["q:<id>"], a
   later one is depot.buys["q:<id>@<time>"] = { item, at, price }, a sale
   is depot.sold[<purchase's key>] = { item, at } (or t:<trade>:<key> for
   a copy a trade brought), and the latest event of a key decides whether
   it is held, so an older record from another device cannot bring a sold
   thing back. */
export function sellPriceOfKey(key) {
  if (typeof key !== "string" || !key.startsWith(PREFIX)) return null;
  const id = key.slice(PREFIX.length);
  if (/^(step|kind|style)-/.test(id)) return null;
  return /^frame-/.test(id) ? priceOfKey(key) : priceOfThing(thingById(id));
}
export const isSellableKey = (key) => sellPriceOfKey(key) != null;
export const refundOfKey = (key) => { const p = sellPriceOfKey(key); return p == null ? 0 : Math.floor(p * SELL_SHARE); };
const depOf = (profile) => obj(profile && profile.depot);
const atOf = (r) => (typeof obj(r).at === "string" ? r.at : "");
const TRADE_ID = /^[A-Za-z0-9_-]{4,64}$/;
/* What a purchase cost when it was made, as its record keeps it, or
   today's price where none was kept (release 612b; engine/depot.js uses
   the same). */
export const paidOf = (r, fallback) => { const n = Math.round(Number(obj(r).price)); return n > 0 && n <= 1e6 ? n : fallback; };

/* Each purchase of a sellable key: { key (its record), id, at, price }. */
export function purchasesQ(profile) {
  const d = depOf(profile), out = [];
  for (const [k, r] of Object.entries(obj(d.bought))) if (isSellableKey(k)) out.push({ key: k, id: k, at: atOf(r), price: paidOf(r, sellPriceOfKey(k)) });
  for (const [k, r] of Object.entries(obj(d.buys))) {
    const id = obj(r).item;
    if (typeof id === "string" && isSellableKey(id) && k === `${id}@${atOf(r)}`) out.push({ key: k, id, at: atOf(r), price: paidOf(r, sellPriceOfKey(id)) });
  }
  return out;
}
/* Each trade, with the sellable keys that came in and went out. */
export function tradesQ(profile) {
  const out = [];
  for (const [tid, t] of Object.entries(obj(depOf(profile).trades))) {
    const r = obj(t);
    if (!TRADE_ID.test(tid) || typeof r.at !== "string" || !r.at) continue;
    const ids = (v) => (Array.isArray(v) ? v.filter(isSellableKey) : []);
    const inn = ids(r.in), outt = ids(r.out);
    if (inn.length || outt.length) out.push({ tid, at: r.at, in: inn, out: outt });
  }
  return out;
}
/* The sales back that stand: each names a purchase, or a trade's copy, of
   its own key, and is no earlier than it. */
export function salesQ(profile) {
  const d = depOf(profile);
  const buys = new Map(purchasesQ(profile).map((b) => [b.key, b]));
  const trades = new Map(tradesQ(profile).map((t) => [t.tid, t]));
  const out = [];
  for (const [key, r] of Object.entries(obj(d.sold))) {
    const at = atOf(r), item = obj(r).item;
    if (!at || typeof item !== "string" || !isSellableKey(item)) continue;
    const b = buys.get(key);
    if (b) { if (b.id === item && at >= b.at) out.push({ key, id: item, at, coins: Math.floor(b.price * SELL_SHARE) }); continue; }
    const m = /^t:([A-Za-z0-9_-]{4,64}):(q:[a-z0-9-]+)$/.exec(key);
    const t = m && trades.get(m[1]);
    if (t && m[2] === item && t.in.includes(item) && at >= t.at) out.push({ key, id: item, at, coins: refundOfKey(item) });
  }
  return out;
}
/* The sellable keys held now (things and frames): the latest event of
   each decides, as engine/depot.js heldOf decides for gear. */
export function heldKeys(profile) {
  const last = new Map();
  const see = (id, at, inn) => {
    const cur = last.get(id);
    if (!cur || at > cur.at || (at === cur.at && !inn)) last.set(id, { at, inn });
  };
  for (const b of purchasesQ(profile)) see(b.id, b.at, true);
  for (const t of tradesQ(profile)) { for (const id of t.in) see(id, t.at, true); for (const id of t.out) see(id, t.at, false); }
  for (const x of salesQ(profile)) see(x.id, x.at, false);
  return new Set([...last].filter(([, e]) => e.inn).map(([id]) => id));
}
/* A purchase into the record: a key's first stays in depot.bought, any
   later one (after a sale back) goes in depot.buys. `dep` is a depot
   record; returns it. */
export function withKey(dep, key, at, price) {
  const bought = obj(dep.bought);
  if (!bought[key]) dep.bought = { ...bought, [key]: { at, price } };
  else dep.buys = { ...obj(dep.buys), [`${key}@${at}`]: { item: key, at, price } };
  return dep;
}
/* What every quarters purchase cost (engine/depot.js ledgerOf), a later
   purchase of a thing sold back included. */
export function spentOf(profile) {
  let n = 0;
  for (const [key, r] of Object.entries(bought(profile))) { const p = priceOfKey(key); if (p) n += paidOf(r, p); }
  for (const b of purchasesQ(profile)) if (b.key !== b.id) n += b.price;
  return n;
}
/* What every sale back of a thing or a frame gave. */
export const refundedOf = (profile) => salesQ(profile).reduce((a, x) => a + x.coins, 0);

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

/* Things owned: the ids bought; a pet also the first one chosen free and
   one earned; a home also the first home of a pet owned (Pets, below). */
const ownedBy = (profile, t, held) => {
  if (t.kind === "pet") return held.has(PREFIX + t.id) || (t.earn ? achieved(profile, t.earn) : firstPetOf(profile) === t.animal);
  if (t.kind === "home") return held.has(PREFIX + t.id) || ownsHome(profile, t.home, held);
  return held.has(PREFIX + t.id);
};
export const ownsThing = (profile, id) => { const t = thingById(id); return !!t && ownedBy(profile, t, heldKeys(profile)); };
export const ownedThings = (profile) => { const h = heldKeys(profile); return THINGS.filter((t) => ownedBy(profile, t, h)).map((t) => t.id); };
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
  const dep = withKey({ ...obj(profile.depot) }, PREFIX + id, new Date(now).toISOString(), price);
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

/* ---- the Art place (release 253) ------------------------------------
   The owner, November 30, 2026: "an 'art' section inside quarters where
   people can choose background pictures from the site that is already
   there and display it in a frame (customizable in the supply depot)",
   and "automatically transition to different art/background pieces".
   Its value is one object, settled whole when two devices differ (a
   place value, engine/pref-depth.js): the pieces chosen, in the order
   chosen, by their ids in engine/backgrounds.js; the frame; and how
   often the art changes. Which pieces are the site's is checked by
   engine/quarters-art.js, which reads the pictures' list; this file
   checks the shape alone, so the summary and the ledger never load it. */
export const ART_PLACE = "art";
export const ART_MAX = 50;
export const ART_EVERY = Object.freeze(["never", "visit", "hour", "day"]);
/* Every feature starts on: with several pieces chosen, the art changes
   once a day until the person says otherwise. */
export const ART_EVERY_DEFAULT = "day";
const PIECE_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const frameById = (id) => FRAMES.find((f) => f.id === id) || null;
/* Yours: the plain wood frame always; any other once bought. */
export function ownsFrame(profile, id) {
  const f = frameById(id);
  if (!f) return false;
  if (f.grade === "free") return true;
  return heldKeys(profile).has(PREFIX + id);
}
export const ownedFrames = (profile) => FRAMES.filter((f) => ownsFrame(profile, f.id)).map((f) => f.id);
/* Buy a frame: { ok, profile, reason } as buyThing. */
export function buyFrame(profile, id, balance, now = new Date()) {
  const f = frameById(id);
  if (!f) return { ok: false, reason: "unknown", profile };
  if (ownsFrame(profile, id)) return { ok: true, reason: "owned", profile };
  const price = priceOfKey(PREFIX + id);
  if (price == null) return { ok: false, reason: "not-sold", profile };
  if (balance < price) return { ok: false, reason: "short", profile, price };
  const dep = withKey({ ...obj(profile.depot) }, PREFIX + id, new Date(now).toISOString(), price);
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, price, balance: balance - price };
}
/* An Art value made whole: the pieces as ids (each once, at most
   ART_MAX, and only those `isPiece` knows when it is given), a frame
   from the list (owned, when `owns` is given, else the free one), and
   one of the four choices of how often. */
export function artShape(v, { isPiece = null, owns = null } = {}) {
  const raw = obj(v);
  const pieces = [];
  for (const id of Array.isArray(raw.pieces) ? raw.pieces : []) {
    if (pieces.length >= ART_MAX) break;
    if (typeof id === "string" && PIECE_RE.test(id) && !pieces.includes(id) && (!isPiece || isPiece(id))) pieces.push(id);
  }
  const f = typeof raw.frame === "string" ? frameById(raw.frame) : null;
  const frame = f && (!owns || owns(f.id)) ? f.id : FREE_FRAME;
  const every = ART_EVERY.includes(raw.every) ? raw.every : ART_EVERY_DEFAULT;
  return { pieces, frame, every };
}
/* The Art place of a profile, made whole; its frame one it owns. */
export const artOf = (profile, isPiece = null) => artShape(obj(obj(obj(obj(profile).preferences).quarters).places).art, { isPiece, owns: (id) => ownsFrame(profile, id) });
/* Change the Art place (any of pieces, frame, every): the new
   preferences.quarters, or null for a frame not owned. */
export function setArt(profile, patch, isPiece = null) {
  const now = artOf(profile, isPiece);
  const p = obj(patch);
  if (p.frame != null && !ownsFrame(profile, p.frame)) return null;
  const next = artShape({ ...now, ...p }, { isPiece, owns: (id) => ownsFrame(profile, id) });
  const q = obj(obj(obj(profile).preferences).quarters);
  return { ...q, places: { ...obj(q.places), [ART_PLACE]: next } };
}
/* Which piece is up at `now`, as an index into the pieces (-1 for
   none). Chosen from the time and the list alone, so two tabs agree:
   Never, the first chosen; Every hour, by the hour; Every day, by the
   day of this clock; Each visit, by the minute the visit began
   (`visit`, a time; `now` when not given). */
export function artIndex(art, now = new Date(), visit = null) {
  const n = Array.isArray(obj(art).pieces) ? art.pieces.length : 0;
  if (!n) return -1;
  const t = new Date(now), every = obj(art).every;
  let k = 0;
  if (every === "hour") k = Math.floor(t.getTime() / 3600000);
  else if (every === "day") k = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000);
  else if (every === "visit") k = Math.floor(new Date(visit == null ? t : visit).getTime() / 60000);
  else return 0;
  return ((k % n) + n) % n;
}
/* How long until the piece up at `now` changes by itself, in ms, or
   null when it does not while the page is open (Never, Each visit, or
   one piece). */
export function artChangesIn(art, now = new Date()) {
  const n = Array.isArray(obj(art).pieces) ? art.pieces.length : 0, t = new Date(now);
  if (n < 2) return null;
  if (art.every === "hour") return 3600000 - (t.getTime() % 3600000);
  if (art.every === "day") return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1).getTime() - t.getTime();
  return null;
}

/* Where things stand, made whole: each place holds one thing you own and
   that belongs there (decision 65: a room never crowds). */
export function placesOf(profile, keyboards = [], country = "") {
  const raw = obj(obj(obj(obj(profile).preferences).quarters).places);
  const out = {};
  if (typeof raw.keyboard === "string" && keyboards.includes(raw.keyboard)) out.keyboard = raw.keyboard;
  /* the country flag: the one worn (engine/depot.js countryWorn, handed
     in), unless the place was set to Nothing */
  if (FLAG_ID(country) && raw[FLAG_PLACE] !== "") out[FLAG_PLACE] = FLAG_ID(country);
  for (const pl of ALL_PLACES) {
    /* the Art place holds an object of its own: artOf above */
    if (pl.id === KEYBOARD_PLACE || pl.id === FLAG_PLACE || pl.id === ART_PLACE) continue;
    const id = raw[pl.id];
    const t = typeof id === "string" ? thingById(id) : null;
    if (t && t.place === pl.id && ownsThing(profile, id)) out[pl.id] = id;
  }
  return out;
}
/* Put a thing in its place, or clear the place (id null): the new
   preferences.quarters. */
export function setPlace(profile, place, id, keyboards = [], country = "") {
  const places = placesOf(profile, keyboards, country);
  if (!ALL_PLACES.some((p) => p.id === place) || place === ART_PLACE) return null;
  /* the Art place stays as it is (setArt changes it) */
  const art = obj(obj(obj(obj(profile).preferences).quarters).places)[ART_PLACE];
  if (art !== undefined) places[ART_PLACE] = art;
  /* the flag taken down stays down until it is put up again */
  if (obj(obj(obj(obj(profile).preferences).quarters).places)[FLAG_PLACE] === "") places[FLAG_PLACE] = "";
  if (place === FLAG_PLACE) {
    if (id == null) places[FLAG_PLACE] = "";
    else if (id === FLAG_ID(country)) places[FLAG_PLACE] = id;
    else return null;
  } else if (id == null) delete places[place];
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

/* ---- Pets (release 308, WQ9; plans/wave-quarters.md; the owner's answers
   3 and 4 and 27 of December 5, 2026) -----------------------------------
   The first pet is chosen free, once, when the Hut is built (or at once by
   anyone at the Hut or above), from the five Standard pets: kept as
   preferences.quarters.firstPet, never as a purchase, so it is never sold
   back. The others are bought at their grade's price ("q:animal-<id>") and
   sell back at half and trade like any thing; the owl, panther and pup are
   earned by a feat the profile already records and are worked out from it
   each time, never stored. A pet's looks are chosen and kept per pet, each
   whole, in preferences.quarters.pets[<id>]: { name, coat, home, cloth,
   collar }, the name from the site's list (engine/pet-names.js), never
   typed. The pet lives in the Pet's bed place, and sleeps by night and
   wakes by day (the owl and the bat the other way round). */
export const PET_PLACE = "pet";
export const petById = (id) => PET_ANIMALS.find((a) => a.id === id) || null;
export const petOfThing = (thingId) => { const t = typeof thingId === "string" ? thingById(thingId) : null; return t && t.kind === "pet" ? petById(t.animal) : null; };
export const homeById = (id) => PET_HOMES.find((h) => h.id === id) || null;
export const FIRST_PET_STEP = 2;
const quartersOf = (profile) => obj(obj(obj(profile).preferences).quarters);
/* The first pet chosen, or "" (before the Hut, or not chosen yet). */
export function firstPetOf(profile) {
  const a = petById(quartersOf(profile).firstPet);
  return a && a.grade === "standard" && stepOf(profile) >= FIRST_PET_STEP ? a.id : "";
}
/* The Standard pets a person may choose from, while the choice is theirs:
   the Hut is built and no first pet is chosen yet. */
export const firstPetDue = (profile) => stepOf(profile) >= FIRST_PET_STEP && !firstPetOf(profile);
export const FIRST_PETS = Object.freeze(PET_ANIMALS.filter((a) => a.grade === "standard").map((a) => a.id));
/* A home is yours when bought, or when it is the first home of a pet you
   own (the pet comes with it). */
function ownsHome(profile, id, held = heldKeys(profile)) {
  const h = homeById(id);
  if (!h) return false;
  if (held.has(`${PREFIX}home-${id}`)) return true;
  return h.first.some((pid) => { const t = thingById(`animal-${pid}`); return !!t && (held.has(PREFIX + t.id) || (t.earn ? achieved(profile, t.earn) : firstPetOf(profile) === pid)); });
}
export const ownsHomeOf = (profile, id) => ownsHome(profile, id);
/* The homes a pet can live in that you own: its first always. */
export const homesOf = (profile, animal) => { const a = petById(animal); const held = heldKeys(profile); return a ? a.homes.filter((id, i) => i === 0 || ownsHome(profile, id, held)) : []; };
/* The pets you have, in the catalog's order. */
export const petsOwned = (profile) => { const o = new Set(ownedThings(profile)); return PET_ANIMALS.filter((a) => o.has(`animal-${a.id}`)).map((a) => a.id); };
/* The name a pet has until one is chosen: from the list, the same each
   time. */
const defaultName = (animal) => PET_NAMES[[...animal].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % PET_NAMES.length];
const CLOTHS = [...PET_SOLIDS, ...PET_PRINTS].map((c) => c.id);
const COLLAR_IDS = PET_COLLARS.map((c) => c.id);
export const DEFAULT_CLOTH = "teal";
/* A pet's looks made whole: each part from its list, else the default.
   `homes` (the ids you may use) is the pet's own homes when not given, as
   the account service checks a visitor's view, which cannot know what you
   own. */
export function petLook(raw, animal, homes = null) {
  const a = petById(animal), r = obj(raw);
  if (!a) return null;
  const ok = homes || a.homes;
  return {
    name: typeof r.name === "string" && PET_NAMES.includes(r.name) ? r.name : defaultName(a.id),
    coat: typeof r.coat === "string" && a.coats.some((c) => c[0] === r.coat) ? r.coat : a.coats[0][0],
    home: typeof r.home === "string" && a.homes.includes(r.home) && ok.includes(r.home) ? r.home : a.homes[0],
    cloth: typeof r.cloth === "string" && CLOTHS.includes(r.cloth) ? r.cloth : DEFAULT_CLOTH,
    collar: typeof r.collar === "string" && COLLAR_IDS.includes(r.collar) ? r.collar : (a.band ? "teal" : "red"),
  };
}
/* The looks of a pet you own, from the profile. */
export const petLookOf = (profile, animal) => petLook(obj(quartersOf(profile).pets)[animal], animal, homesOf(profile, animal));
/* The pet in the Pet's bed place: { id (the thing's), animal, look } or
   null. */
export function petInPlace(profile, keyboards = [], country = "") {
  const id = placesOf(profile, keyboards, country)[PET_PLACE];
  const a = id ? petOfThing(id) : null;
  return a ? { id, animal: a.id, look: petLookOf(profile, a.id) } : null;
}
/* Is the pet asleep at `now`? By night (9 in the evening to 7 in the
   morning) all but the owl and the bat, which sleep by day. */
export function petAsleep(animal, now = new Date()) {
  const a = typeof animal === "string" ? petById(animal) : animal;
  const h = new Date(now).getHours(), night = h >= 21 || h < 7;
  return !!a && (a.night ? !night : night);
}
/* Choose the first pet and its name: the new preferences.quarters, or null
   when it is not yours to choose (no Hut yet, already chosen, not a
   Standard pet, a name not on the list). The pet goes to the Pet's bed
   place when that is empty. */
export function chooseFirstPet(profile, animal, name, keyboards = [], country = "") {
  if (!firstPetDue(profile) || !FIRST_PETS.includes(animal) || !PET_NAMES.includes(name)) return null;
  const q = quartersOf(profile);
  const places = { ...obj(q.places) };
  if (!placesOf(profile, keyboards, country)[PET_PLACE]) places[PET_PLACE] = `animal-${animal}`;
  return { ...q, firstPet: animal, pets: { ...obj(q.pets), [animal]: petLook({ name }, animal) }, places };
}
/* Change a pet's looks (any of name, coat, home, cloth, collar): the new
   preferences.quarters, or null for a pet you do not have or a home you
   do not own. */
export function setPetLook(profile, animal, patch) {
  const t = thingById(`animal-${animal}`);
  if (!t || !ownsThing(profile, t.id)) return null;
  const p = obj(patch), cur = petLookOf(profile, animal);
  if (p.home != null && !homesOf(profile, animal).includes(p.home)) return null;
  const next = petLook({ ...cur, ...p }, animal, homesOf(profile, animal));
  for (const k of ["name", "coat", "home", "cloth", "collar"]) if (p[k] != null && next[k] !== p[k]) return null;
  const q = quartersOf(profile);
  return { ...q, pets: { ...obj(q.pets), [animal]: next } };
}
