/* The account service's count of the signed-in account's coins, as this
   browser last saw it (tt:trade-purse): { uid, coins, at, listed?,
   coming? }, with the things in an open listing and the coins still on
   their way (engine/trading-post.js comingOf). Small,
   so the typing page can read it without the rest of Trades
   (trade-sync.js, which keeps it). */
import { readSessionCache } from "../util/session-cache.js";
import { comingText, earnedPace } from "../engine/trading-post.js";
import { speaksNot } from "./speaks.js";

export const PURSE_KEY = "tt:trade-purse";
export const PURSE_EVENT = "gt:purse";
/* The account whose coins these are: none for a profile that does not
   speak for it (social/speaks.js), whose Shop then works as it does
   signed out, on its own coins. */
export const uid = () => { const s = readSessionCache(); return (s && s.user && s.user.id && !speaksNot() && s.user.id) || null; };

/* The service's coins for the signed-in account, as last seen, or null
   while it has not started (or nobody is signed in). */
export function keptPurse() {
  const id = uid();
  if (!id) return null;
  try {
    const v = JSON.parse(localStorage.getItem(PURSE_KEY) || "null");
    return v && v.uid === id && Number.isInteger(v.coins) ? v : null;
  } catch { return null; }
}
/* With the coins, those still on their way (comingOf), so that every
   place that shows the balance can say so under it (comingLine). */
export const comingLine = (purse, o) => comingText(purse && purse.coming, o);
/* `listed` is the ids of the things in an open listing, and `coming` the
   coins on their way, or null; one left out stands as it was kept. `at` is
   when the service said it. */
export function keepPurse(coins, { listed, coming, at = new Date().toISOString() } = {}) {
  const id = uid();
  if (!id || !Number.isInteger(coins)) return;
  const was = keptPurse(), l = listed || (was && was.listed), c = coming === undefined ? was && was.coming : coming;
  try { localStorage.setItem(PURSE_KEY, JSON.stringify({ uid: id, coins, at, ...(l ? { listed: l } : {}), ...(c ? { coming: c } : {}) })); } catch { /* storage full or off */ }
  /* Whatever shows the balance draws it again. */
  if (typeof window !== "undefined") { try { window.dispatchEvent(new CustomEvent(PURSE_EVENT)); } catch { /* no window */ } }
}
/* Whether the kept count is worth asking for again: the service last said
   it over ten minutes ago, or coins that were on their way have come. */
const STALE_MS = 10 * 60_000;
export function purseStale(p, now = Date.now()) {
  if (!p) return false;
  const at = Date.parse(p.at), due = p.coming ? Date.parse(p.coming.due) : NaN;
  return !(at > now - STALE_MS) || due <= now;
}
export function forgetPurse() { try { localStorage.removeItem(PURSE_KEY); } catch { /* storage off */ } }

/* Is this thing of yours in an open listing in Trades, as last seen? */
export function listedHere(id) {
  const v = keptPurse();
  return !!(v && Array.isArray(v.listed) && v.listed.includes(id));
}

/* What a run earned, added to the kept count until the service next says
   its own, for the results card: { before, after, later }, or null while
   this browser alone counts. While coins are on their way to a new
   account, an achievement or a long mission joins them (`later`);
   everything else can be spent at once. `credits` is [{ id, coins }]. */
export function earnedHere(credits) {
  const p = keptPurse();
  if (!p) return null;
  const waits = !!comingLine(p);
  let now = 0, later = 0;
  for (const c of credits) if (waits && earnedPace(c.id) === "age") later += c.coins; else now += c.coins;
  keepPurse(p.coins + now, { at: p.at, ...(p.coming ? { coming: { ...p.coming, coins: p.coming.coins + later } } : {}) });
  return { before: p.coins, after: p.coins + now, later };
}
