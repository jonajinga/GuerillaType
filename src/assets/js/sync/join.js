/* Folding one profile's work into another, for "Join" (release 298).

   A browser's first visit makes a Default profile. If somebody types in
   it before signing in on a new device, it holds work that the account
   does not have, and the account already has the profile they use. This
   brings that work into the account's profile so nothing is split.

   It is mergeRemote's job done once more: the Default is treated as one
   more device's contribution to the target, so every rule of the fold
   applies as it does for any device (runs by id, bests the better,
   totals added, per-key and per-word evidence combined, achievements,
   books and favorites joined). Three things are decided here.

   - THE TARGET'S NAME, SETTINGS AND PREFERENCES WIN. They are taken out
     of the Default's contribution, and so are its resets, so a Default
     cannot change how the target looks or clear what it holds.
   - THE WORK IS THIS DEVICE'S OWN. The target's stored base (what the
     other devices contributed) is put back after the fold, so the
     Default's totals count as what this device added, and the next
     upload sends them. Counting them as another device's would leave
     them out of this device's upload.
   - A RUN IS NEVER LOST OR DOUBLED. A run with no id gets one made from
     its time and speed; a run the target has already, by id or by time
     and speed, is not added again.

   Pure: nothing is read or written. The caller saves the result and
   removes the Default in one write. */
import { mergeRemote, toBlob } from "./merge.js";

const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

const sessionKey = (s) => `${s && s.at}|${s && s.wpm}`;

/* How many runs a profile shows: the larger of its count and its list. */
export function runsOf(p) {
  const lt = obj(p && p.lifetime);
  return Math.max(Number(lt.sessions) || 0, arr(p && p.sessions).length);
}

/* `target` and `source` are whole profiles. Returns the target with the
   source's work folded in. */
export function joinProfiles(target, source, opts = {}) {
  const now = opts.now || Date.now();
  const deviceId = opts.deviceId || "";
  const have = new Set(arr(target.sessions).map(sessionKey));
  const haveIds = new Set(arr(target.sessions).map((s) => s && s.id));
  const sessions = [];
  for (const s of arr(source.sessions)) {
    if (!s || typeof s !== "object") continue;
    const id = s.id != null ? s.id : `joined-${s.at}-${s.wpm}`;
    if (haveIds.has(id) || have.has(sessionKey(s))) continue;
    sessions.push({ ...s, id });
  }
  /* The source's totals count every run it has. A run the target holds
     already is not new work, so the totals are not counted for it
     either: the sum is taken from the runs added, not the source's own
     total, only where the two lists overlap. */
  const dropped = arr(source.sessions).length - sessions.length;
  const clean = { ...source, sync: undefined, sessions };
  const blob = toBlob(clean, `join:${source.id}`, new Date(now).toISOString());
  blob.name = null; blob.nameAt = null;
  blob.settings = {}; blob.settingsAt = {};
  blob.preferences = {}; blob.preferencesAt = {};
  blob.resets = {};
  if (dropped > 0) {
    const lt = obj(blob.own && blob.own.lifetime);
    for (const k of ["sessions"]) if (lt[k]) lt[k] = Math.max(0, lt[k] - dropped);
  }
  const base = obj(obj(target.sync).base);
  const asLocal = { ...target, sync: { ...obj(target.sync), base: {} } };
  const out = mergeRemote(asLocal, [blob], { deviceId, now });
  out.sync = { ...obj(target.sync), ...(target.sync ? { base } : {}) };
  if (!target.sync) delete out.sync;
  // The target's own name and settings, as they were.
  out.name = target.name;
  if (target.nameAt) out.nameAt = target.nameAt; else delete out.nameAt;
  return out;
}
