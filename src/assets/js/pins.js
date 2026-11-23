/* The writers for Pinned (release 43), and Recent. The rules are in
   engine/pins.js, which is pure; this file is the one that saves.

   A pin lives in the profile (profile.pins) and goes through
   updateActive(), like every other write of the profile, so sync hears
   about it; each write stamps what it changed with the time, because a
   pin can be added, moved or unpinned on two devices while they are
   apart (sync/merge.js, foldSocial). Recent is kept in this browser
   only, under tt:recent:<profile id>, and whether it shows under
   tt:recent-off: Delete everything clears both with every tt: key.

   Each writer returns what updateActive returns: the saved profile, or
   null when the browser refused the write, so a caller can say so. */

import { getActive, updateActive } from "./profiles.js";
import { deletePreset } from "./personal.js";
import {
  PINS_CAP, cleanAddress, kindOfUrl, pinIdFor, pinsOf, pinFor, nextOrder, recordOf, cleanLabel,
  cleanRecent, addRecent,
} from "./engine/pins.js";

const nowIso = () => new Date().toISOString();
const pinMap = (p) => (p && p.pins && typeof p.pins === "object" && !Array.isArray(p.pins) ? { ...p.pins } : {});

export { PINS_CAP };
export const pinsNow = () => pinsOf(getActive());
export const pinnedAt = (url) => pinFor(getActive(), url);

/* Pin an address. "full" when there are twelve already, "bad" when the
   address is nothing a pin can hold, the pin when it was already
   pinned, else the saved profile (or null when the write failed). */
export function addPin(url, label) {
  const a = cleanAddress(url);
  if (!a) return "bad";
  const p0 = getActive();
  const had = pinFor(p0, a);
  if (had) return had;
  if (pinsOf(p0).length >= PINS_CAP) return "full";
  const id = pinIdFor(a);
  const saved = updateActive((p) => {
    const rec = recordOf({ kind: kindOfUrl(a), url: a, label: cleanLabel(label), order: nextOrder(p) }, nowIso());
    p.pins = { ...pinMap(p), [id]: rec };
    return p;
  });
  if (saved && kindOfUrl(a) === "board") starsChanged();
  return saved;
}

/* A starred leaderboard added or taken away (release 95): the account
   service's copy follows, when it keeps one (lb/stars.js). Loaded only
   then. */
function starsChanged() {
  import("./lb/stars.js").then((m) => m.syncStars()).catch(() => {});
}

/* Unpin. A preset's pin also deletes the preset, so a device on an
   older build drops it too. */
export function removePin(id) {
  const pin = pinsOf(getActive()).find((x) => x.id === id);
  if (!pin) return null;
  const at = nowIso();
  const saved = updateActive((p) => {
    p.pins = { ...pinMap(p), [id]: { at, deleted: true } };
    return p;
  });
  if (saved && pin.preset) deletePreset(pin.preset);
  if (saved && pin.kind === "board") starsChanged();
  return saved;
}

/* Undo an unpin (the toast's Undo; plans/boards.md, "The Apple way,
   family B"): the pin as it showed, written back with the time, in its
   old place. A preset's pin comes back as a plain pin that keeps the
   preset's values, since the preset itself was deleted with it. */
export function restorePin(pin) {
  if (!pin || !pin.id || !cleanAddress(pin.url)) return null;
  if (pinsOf(getActive()).some((x) => x.id === pin.id)) return true;
  const rec = recordOf(pin, nowIso());
  if (!rec) return null;
  const saved = updateActive((p) => {
    p.pins = { ...pinMap(p), [pin.id]: rec };
    return p;
  });
  if (saved && pin.kind === "board") starsChanged();
  return saved;
}

/* Recent, put back as it was (the toast's Undo after Clear recent). */
export function restoreRecent(list) {
  try { localStorage.setItem(recentKey(), JSON.stringify(cleanRecent(list || []))); } catch {}
  try { window.dispatchEvent(new CustomEvent("gt:recent-changed")); } catch {}
}

/* Move a pin one place up (-1) or down (+1): the two that swap places
   are both written, each with its new order and the time. */
export function movePin(id, step) {
  const list = pinsOf(getActive());
  const i = list.findIndex((x) => x.id === id);
  const j = i + (step < 0 ? -1 : 1);
  if (i < 0 || j < 0 || j >= list.length) return null;
  return movePinTo(id, j);
}

/* Put a pin at a place in the list (dragging): every pin is written in
   its new order. */
export function movePinTo(id, to) {
  const list = pinsOf(getActive());
  const i = list.findIndex((x) => x.id === id);
  if (i < 0 || to < 0 || to >= list.length || to === i) return null;
  const [moved] = list.splice(i, 1);
  list.splice(to, 0, moved);
  const at = nowIso();
  return updateActive((p) => {
    const map = pinMap(p);
    list.forEach((pin, k) => {
      if (pin.order === k + 1 && pin.id !== id && !pin.preset) return;
      map[pin.id] = recordOf({ ...pin, order: k + 1 }, at);
    });
    p.pins = map;
    return p;
  });
}

/* Before a pin opens: a preset's pin puts its values back first, as
   Apply did, through updateActive, so each value is an ordinary change
   of that setting. Returns false when that write failed. */
export function applyPinValues(id) {
  const pin = pinsOf(getActive()).find((x) => x.id === id);
  if (!pin || !pin.values) return true;
  return !!updateActive((p) => {
    p.settings = { ...(p.settings || {}), ...pin.values.settings };
    p.preferences = { ...(p.preferences || {}), ...pin.values.preferences };
    return p;
  });
}

/* ---- Recent ---- */

const recentKey = () => "tt:recent:" + ((getActive() || {}).id || "default");
const OFF_KEY = "tt:recent-off";
export function recentList() {
  try { return cleanRecent(JSON.parse(localStorage.getItem(recentKey()) || "[]")); } catch { return []; }
}
/* Something was started here: it goes to the top of Recent. */
export function noteStarted(target) {
  if (!target || !cleanAddress(target.url)) return;
  try { localStorage.setItem(recentKey(), JSON.stringify(addRecent(recentList(), { url: target.url, label: target.label, at: nowIso() }))); } catch {}
  try { window.dispatchEvent(new CustomEvent("gt:recent-changed")); } catch {}
}
export function clearRecent() {
  try { localStorage.removeItem(recentKey()); } catch {}
  try { window.dispatchEvent(new CustomEvent("gt:recent-changed")); } catch {}
}
export function recentShown() {
  try { return localStorage.getItem(OFF_KEY) !== "1"; } catch { return true; }
}
export function setRecentShown(on) {
  try { if (on) localStorage.removeItem(OFF_KEY); else localStorage.setItem(OFF_KEY, "1"); } catch {}
  try { window.dispatchEvent(new CustomEvent("gt:recent-changed")); } catch {}
}
/* Recent as shown: what is not pinned already. */
export function recentShownList() {
  if (!recentShown()) return [];
  const pinned = new Set(pinsNow().map((p) => p.url));
  return recentList().filter((e) => !pinned.has(e.url));
}
