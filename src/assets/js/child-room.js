/* A child's place on this computer (room.js): making one, and taking one
   out. Both are done from the adult's own room, on the child's things put
   aside, and nothing here is sent anywhere: the account service is never
   told that a child's place exists. */

import { deleteProfile, getActive, getProfiles, newProfile, runningProfileId } from "./profiles.js";
import { adultsOnly, readRoom } from "./room.js";
import { forget, forgetChild } from "./key-weeks.js";
import { dropAside, forgetRooms, readAside, writeAside, writeRoom } from "./room-move.js";

const PROFILES = "tt:profiles", ACTIVE = "tt:active-profile", META = "tt:meta";
const DBS = ["tt-texts", "tt-custom", "tt-replays", "gt-highlights", "gt-own-picture", "gt-own-font", "gt-wikipedia"];

/* The list as it was kept, less anything in it that is not a profile. */
export const listOf = (aside) => { try { const l = JSON.parse(aside.keys[PROFILES]); return Array.isArray(l) ? l.filter((p) => p && typeof p === "object") : []; } catch { return []; } };

/* Profiles that could already be a child's: kept in this browser alone,
   and not the one that is open. */
export const couldMove = () => {
  const now = getActive().id;
  return getProfiles().filter((p) => p.id !== now && !(p.sync && p.sync.mode === "account"));
};

/* A new place, for a name or for a profile already here. Returns its id. */
export async function addChild({ name, from = null }) {
  adultsOnly();
  if (runningProfileId()) throw new Error("A run is going on in another tab. Finish it first.");
  /* Things of the adult's that were never put back (room-recover.js) keep a
     name of their own, or the first move would be written over them. */
  if (!readRoom()) {
    const old = await readAside("own");
    if (old && !(await readAside("stray"))) await writeAside("stray", old);
    if (old) await dropAside("own");
  }
  const me = getActive();
  let child = from ? getProfiles().find((p) => p.id === from) : null;
  if (!child) {
    child = newProfile(name);
    /* The keyboard is the computer's, whoever sits at it. */
    child.settings.layout = me.settings.layout;
    for (const k of ["layoutEmulate", "physicalKeyboard", "keyboardLayout"]) child.preferences[k] = me.preferences[k];
  }
  child = { ...child, name: name || child.name, nameAt: new Date().toISOString(), sync: { mode: "local" } };
  const aside = (await readAside("child")) || { keys: {} };
  aside.keys[PROFILES] = JSON.stringify([...listOf(aside).filter((p) => p.id !== child.id), child]);
  aside.keys[ACTIVE] = JSON.stringify(child.id);
  aside.keys[META] ||= localStorage.getItem(META) || undefined;
  if (!aside.keys[META]) delete aside.keys[META];
  if (from) {
    const marks = await (await import("./highlights/store.js")).exportAll([from]).catch(() => ({}));
    if (Object.keys(marks).length) aside.highlights = { ...aside.highlights, ...marks };
  }
  await writeAside("child", aside);
  const back = await readAside("child");
  if (!back || !listOf(back).some((p) => p.id === child.id)) throw new Error("This browser could not keep a place. It may be in a private window.");
  const r = readRoom();
  writeRoom({ at: "own", kids: [...((r && r.kids) || []).filter((k) => k.id !== child.id), { id: child.id, name: child.name }] });
  /* Only once it is kept there, and can be found, does it leave here. */
  if (from) deleteProfile(from);
  return child.id;
}

/* The child whose place opens next. */
export async function choose(id) {
  const aside = await readAside("child");
  if (!aside) return;
  aside.keys[ACTIVE] = JSON.stringify(id);
  await writeAside("child", aside);
}

const drop = (name) => new Promise((done) => { try { const r = indexedDB.deleteDatabase(name); r.onsuccess = r.onerror = r.onblocked = () => done(); } catch { done(); } });

/* Deletes a child's place for good. With the last one, all that was kept
   for children goes, and the lock with it. */
export async function removeChild(id) {
  adultsOnly();
  const r = readRoom(), kids = ((r && r.kids) || []).filter((k) => k.id !== id);
  if (!kids.length) { await wipeChildren(); return; }
  const aside = await readAside("child");
  if (aside) {
    aside.keys[PROFILES] = JSON.stringify(listOf(aside).filter((p) => p.id !== id));
    if (JSON.parse(aside.keys[ACTIVE] || "null") === id) aside.keys[ACTIVE] = JSON.stringify(kids[0].id);
    await writeAside("child", aside);
  }
  writeRoom({ kids });
  forgetChild(id);
}
export async function wipeChildren() {
  adultsOnly();
  await forgetRooms();
  forget();
  for (const n of DBS) await drop(`${n}-child`);
}
