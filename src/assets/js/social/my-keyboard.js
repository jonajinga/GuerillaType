/* Your keyboard, kept in the open profile (keyboards/parts.js says what it
   is), in both builds: the one place that writes preferences.keyboard. The
   workbench, a whole keyboard's sheet in the Shop and in Your items, and the
   desk of a room all change it through here, so the active build's board is
   always copied to where a page from before boards looks for it
   (mirrorBoard), and Undo puts back both. */

import { getActive, updateActive } from "../profiles.js";
import { settledKeyboard, mirrorBoard, boardIn, withBoard, wornFor } from "../keyboards/parts.js";
import { myLedger, buyItem, recordBought } from "./my-outfit.js";
import { priceOf } from "../engine/depot.js";
import { withToday } from "../keyboards/life.js";
import { isFreeId, readPlaces, cleanFree, know, FREE_MAX } from "../viz/free-board.js";
import { BUILDS_MAX, buildsOf, defaultBuild, nextName, withActive, withNewBuild } from "../keyboards/build.js";

/* The event the desk of a room listens for (social/my-quarters.js). */
const announce = () => { try { window.dispatchEvent(new CustomEvent("gt:quarters")); } catch { /* no window */ } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/* The builds as they stand, the one default build where there are none. */
export const buildsNow = (p = getActive()) => settledKeyboard(p) || buildsOf({});
/* The board of the build you type on: an id you own, or "". */
export const boardNow = (p = getActive()) => wornFor(p).ids.board || "";

/* What Undo needs to put things back: the builds and the old place. */
export function keyboardMark(p = getActive()) {
  const prefs = (p && p.preferences) || {};
  return { keyboard: copy(prefs.keyboard), free: copy(prefs.freeBoards), place: ((prefs.quarters || {}).places || {}).keyboard };
}
export function restoreKeyboard(mark) {
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    if (mark.keyboard === undefined) delete p.preferences.keyboard; else p.preferences.keyboard = copy(mark.keyboard);
    if (mark.free === undefined) delete p.preferences.freeBoards; else p.preferences.freeBoards = copy(mark.free);
    const q = p.preferences.quarters || {}, places = { ...(q.places || {}) };
    if (places.keyboard !== mark.place) {
      if (mark.place === undefined) delete places.keyboard; else places.keyboard = mark.place;
      p.preferences.quarters = { ...q, places };
    }
    return p;
  });
  if (saved) announce();
  return !!saved;
}

/* Keep a map of builds (from the pure changes of build.js and parts.js).
   `also` may change the preferences in the same write. true when kept. */
export function saveKeyboard(next, also) {
  if (!next) return false;
  const saved = updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences.keyboard = next;
    mirrorBoard(p.preferences);
    /* What it looks like today, for the keyboard's life (keyboards/life.js). */
    p.preferences.keyboardLife = withToday(p.preferences.keyboardLife, next, (p.settings || {}).layout, today());
    if (also) also(p.preferences);
    return p;
  });
  if (saved) announce();
  return !!saved;
}

const untouched = (b) => !b.parts.length && !Object.keys(b.settings).length;
/* A build of its own for a board: { kb, id }, or null when six are kept.
   Everything but the board is as it came. */
function buildFor(k, id) {
  const made = withNewBuild(k, k.active);
  if (!made) return null;
  const builds = made.kb.builds.map((b) => (b.id === made.id ? { ...defaultBuild(), id: made.id, name: nextName(k.builds), parts: [id] } : b));
  return { kb: { active: k.active, builds }, id: made.id };
}

/* Type on a whole keyboard, or on the plain one (null). The build that has
   it becomes the one in use; with none, it gets a build of its own, or, when
   six are kept, it goes on the build in use. Choosing one puts Use the plain
   keyboard aside, since a person who asks for it wants to see it. */
export function useBoard(id) {
  const k = buildsNow(), now = k.builds.find((b) => b.id === k.active);
  if (!id) return saveKeyboard(withBoard(k, k.active, null));
  let next;
  const has = boardIn(now) === id ? now : k.builds.find((b) => boardIn(b) === id);
  if (has) next = withActive(k, has.id);
  else if (untouched(now)) next = withBoard(k, now.id, id);
  else { const made = buildFor(k, id); next = made ? withActive(made.kb, made.id) : withBoard(k, now.id, id); }
  return saveKeyboard(next, (prefs) => { if (prefs.plainKeyboard === true) prefs.plainKeyboard = false; });
}

/* A whole keyboard just bought arrives as a build of its own, ready to type
   on; the build in use is not changed. Nothing when a build has it already,
   or when six are kept: it is then among the boards of every build. */
export function boardArrived(id) {
  const k = buildsNow();
  if (k.builds.some((b) => boardIn(b) === id) || k.builds.length >= BUILDS_MAX) return false;
  const made = buildFor(k, id);
  return made ? saveKeyboard(made.kb) : false;
}

/* ---- coins, for buying on the workbench ----
   The same road as the Shop's: the account service once it keeps a person's
   coins (social/trade-sync.js, loaded only for someone signed in), else this
   browser's own count. */
let sync = null;
export async function readyCoins() {
  if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]') || !document.documentElement.hasAttribute("data-signed-in")) return false;
  try { sync = await import("./trade-sync.js"); } catch { sync = null; }
  return !!(sync && sync.keptPurse());
}
const purseNow = () => (sync ? sync.keptPurse() : null);
export const coinsNow = () => { const v = purseNow(); return v ? v.coins : (myLedger() || { balance: 0 }).balance; };
/* { ok, reason, text }: reason "short", "not-sold", "service" or "not-saved". */
export async function buyForKeyboard(it) {
  if (!it) return { ok: false, reason: "not-sold" };
  if (!purseNow()) { const r = buyItem(it.id); return { ok: r.ok, reason: r.reason }; }
  try {
    const api = await import("../net/trade-api.js");
    try {
      sync.fold(await api.buyTrade(it.id));
      recordBought(it.id, priceOf(it));
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e && e.code === "short" ? "short" : e && e.code === "not_sold" ? "not-sold" : "service", text: api.tradeErrorText(e) };
    }
  } catch { return { ok: false, reason: "service", text: "The account service could not be reached. Check the connection and try again." }; }
}

/* The boards a person made (viz/free-board.js), in preferences.freeBoards.
   A new one is worn by the build in the same write; one deleted is taken off
   every build, which goes back to the plain keyboard. */
export const freeNow = (p = getActive()) => cleanFree(((p && p.preferences) || {}).freeBoards);
export function saveFree(id, line, buildId) {
  if (!isFreeId(id) || !readPlaces(line)) return false;
  const have = freeNow();
  if (!have[id] && Object.keys(have).length >= FREE_MAX) return false;
  know(id, line);
  const put = (prefs) => { prefs.freeBoards = { ...cleanFree(prefs.freeBoards), [id]: line }; };
  if (buildId) return saveKeyboard(withBoard(buildsNow(), buildId, id), (prefs) => { put(prefs); if (prefs.plainKeyboard === true) prefs.plainKeyboard = false; });
  const saved = updateActive((p) => { p.preferences = p.preferences || {}; put(p.preferences); return p; });
  if (saved) announce();
  return !!saved;
}
export function dropFree(id) {
  const k = buildsNow();
  let next = k;
  for (const b of k.builds) if (boardIn(b) === id) next = withBoard(next, b.id, null);
  const ok = saveKeyboard(next, (prefs) => { const all = cleanFree(prefs.freeBoards); delete all[id]; prefs.freeBoards = all; });
  if (ok) know(id, null);
  return ok;
}
export const newFreeId = () => { const have = freeNow(); for (let i = 0; i < 40; i++) { const id = `free-${Math.random().toString(36).slice(2, 8).padEnd(4, "0")}`; if (!have[id]) return id; } return `free-${Date.now().toString(36)}`; };

