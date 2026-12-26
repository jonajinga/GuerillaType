/* localStorage facade with namespaced keys, JSON encoding, and simple
   versioning. All app keys are tt:* so we don't collide with anything
   else on the same origin. */

import { upgradeCollections } from "./engine/collection-items.js";
import { ensureWorks } from "./engine/work-stats.js";
import { ensureTextStats } from "./engine/text-stats.js";
import { backfillKept } from "./engine/kept-rank.js";
import { ensureZenBests } from "./engine/zen-bests.js";
import { freshQuarters } from "./engine/pref-depth.js";
import { nowIso } from "./util/clock.js";
import { adultsOnly } from "./room.js";

const NS = "tt:";
export const KEY_PROFILES = NS + "profiles";
export const KEY_ACTIVE = NS + "active-profile";
// The profile a run is typing into right now, with a time it was last seen
// going. Other tabs read it so a sync does not drop that profile mid-run.
export const KEY_RUNNING = NS + "running";
// NB: there is deliberately no KEY_SETTINGS. "tt:settings" was declared
// and included in the old wipe list but never read or written by anything
// -- settings live in profile.settings / profile.preferences.
export const KEY_CUSTOM = NS + "custom-texts";
// Set to "dismissed" once the user deletes the bundled sample text, so
// it is not seeded again. See engine/custom-sample.js.
export const KEY_CUSTOM_SAMPLE = NS + "custom-sample";
/* When each body that no saved text owns was first seen that way
   (engine/custom-text.js, sweepOwnerless). */
export const KEY_CUSTOM_OWNERLESS = NS + "custom-ownerless";
/* Each text's record as it was before it moved to the new database
   (engine/texts-move.js): the way back, kept until a later release
   confirms the move. */
export const KEY_CUSTOM_V1 = NS + "custom-texts-v1";
/* The texts a person has removed and may put back (release 488,
   engine/custom-text.js, removeSaved): a list of the same records as
   KEY_CUSTOM, each with `removedAt` and `removedFrom` (its place on the
   list). Their words stay where they are, in the databases. Every text
   there is kept REMOVED_KEEP_DAYS days (engine/limits.js). */
export const KEY_CUSTOM_REMOVED = NS + "custom-removed";
/* The folders of Your texts (release 7 of plans/your-texts.md,
   engine/text-folders.js): a list of names, so a folder with no text in
   it exists. A text is in one folder or none: its record carries
   `folder`. Kept on this device; the account does not take it yet. */
export const KEY_CUSTOM_FOLDERS = NS + "custom-folders";
/* The order Your texts shows its list in (Recent, Title, Added,
   Progress or Length), kept on this device for every profile
   (pages/texts-find.js). */
export const KEY_CUSTOM_ORDER = NS + "custom-order";
export const KEY_META = NS + "meta";
export const KEY_THEME = NS + "theme";
export const KEY_DEVICE = NS + "device-id";
/* The profiles as they were stored when they could not be read
   (release 245): a damaged value is copied here, whole, before anything
   is written over it, and the page offers it as a download
   (damaged-copy.js). KEY_DAMAGED_AT holds when it was kept. */
export const KEY_DAMAGED = NS + "profiles-damaged";
export const KEY_DAMAGED_AT = NS + "profiles-damaged-at";
export function hasDamagedCopy() {
  try { return !!localStorage.getItem(KEY_DAMAGED); } catch { return false; }
}
/* Keep `raw` as the damaged copy. True when it is kept (now or already),
   false when the browser refused it. */
export function keepDamaged(raw) {
  try {
    if (localStorage.getItem(KEY_DAMAGED) === raw) return true;
    /* An older damaged copy that was never downloaded is not replaced
       by a newer one: the first is the person's data, the second most
       likely the empty profile written after it. */
    if (localStorage.getItem(KEY_DAMAGED)) return true;
    localStorage.setItem(KEY_DAMAGED, raw);
    localStorage.setItem(KEY_DAMAGED_AT, new Date().toISOString());
    return true;
  } catch { return false; }
}

export const SCHEMA_VERSION = 10;

/* What follows a person and what stays with a browser.

   Everything that belongs to the PERSON lives inside a profile, in
   tt:profiles: settings, sessions, bests, the adaptive model, lesson
   bests, quote collections. That is the unit sync uploads, one profile
   at a time (sync/merge.js), and the unit Export writes.

   Everything else under tt:* belongs to the BROWSER: which profile is
   open, the device id, the person's own texts and their bookmarks, word
   lists, short links' keys, the light/dark choice, form drafts,
   dismissed prompts, and sync's own queue below. Three of those, the
   texts (their words and titles, not where the reader stopped), the
   word lists and the short links' keys, also go to the account of
   somebody signed in, for the account as a whole as they are for the
   browser as a whole (release 41c; sync/keep.js, with its bookkeeping
   in tt:sync-keep). A new key is device-local unless it is put inside
   the profile, or into sync/keep.js, on purpose. */

// Profiles with changes sync has not uploaded yet, as { id: stamp }.
// Kept in storage, not in memory, so a page that is closed before the
// upload still has its work queued when the next page opens. The stamp
// is how an upload that has just finished can tell whether the profile
// changed again while it was in flight (sync/engine.js).
export const KEY_SYNC_DIRTY = NS + "sync-dirty";
// Synced profiles deleted on this device whose deletion has not reached
// the account yet: [{ id, account }]. Written by profiles.js, which is
// on every page, because a profile can be deleted while signed out and
// the account still has to hear about it at the next sign-in.
export const KEY_SYNC_DELETES = NS + "sync-deletes";
// When this browser last compared itself with the account. Every page
// load asks since release 248; coming back to a page asks once the last
// look is ten seconds old. With it, the last cycle's news for the Account
// card, kept for ten minutes (sync/engine.js, NEWS_MS).
export const KEY_SYNC_AT = NS + "sync-at";
// The accounts whose profiles this browser has sent once more since
// release 248 (sync/engine.js, pushOnce): [account id].
export const KEY_SYNC_PUSHED_248 = NS + "sync-pushed-248";
// The last manifest this browser read from the account, with the
// account's revision at that moment: { account, rev, manifest }. Sent
// back as GET /sync?rev=, so a server with nothing new answers
// "unchanged" for one database read and the cycle plans from this copy,
// which is exactly what the server would have sent. One value, so the
// revision and the manifest can never be from different moments.
export const KEY_SYNC_MANIFEST = NS + "sync-manifest";
// Which profiles a tab of this browser is uploading at this moment:
// { profileId: ms }. A tab that is closing sends its newest copy at once,
// and keeps it queued if another tab's older copy may still land after
// it (sync/engine.js, flushOnHide).
export const KEY_SYNC_SENDING = NS + "sync-sending";
// The public profile switch as this browser last knew it, per account:
// { account, on, profileId, sent }. A hint for the publisher
// (sync/publish.js), which runs on every page while somebody is signed
// in; the server's answer to GET /me/public, read by the Account card,
// always overrides it. `sent` is the last summary this browser
// published, so an unchanged one is not sent again.
export const KEY_PUBLIC = NS + "public-profile";
// The account's picture as this browser last sent it (release 41b,
// social/picture-account.js): { account, pic }, so an unchanged picture
// is not sent again. A hint only: the account service keeps the picture.
export const KEY_PICTURE_SENT = NS + "picture-sent";
// The country flag beside the codename as this browser last sent it
// (release flags, social/picture-account.js): { account, flag }, the
// same hint for the flag.
export const KEY_FLAG_SENT = NS + "flag-sent";
export const KEY_WORN_SENT = NS + "worn-sent";
/* The body last sent to the account service (social/picture-account.js). */
export const KEY_BODY_SENT = NS + "body-sent";
// The You button's picture, drawn once and kept so the first paint of
// every page can show it (release 41b; social/you-button.js writes it,
// partials/nav/you-early.njk reads it), by profile: { "<profile id>":
// { id: the picture's id, t: "svg" or "css", v: the drawing or its CSS } }.
// Nothing in it is not already in the profile.
export const KEY_YOU_PICTURE = NS + "you-picture";
// Share without my name, on the share sheet (release 41b, share.js):
// "1" while it is on. Remembered in this browser only.
export const KEY_SHARE_UNNAMED = NS + "share-unnamed";
// The facts this browser last sent for the totals from synced profiles
// (release 61, social/profile-facts.js): { account, sent: { "<profile
// id>": { json, at } } }, so unchanged facts are not sent again, and so
// it knows which to delete when Count my visits is turned off. A hint
// only: the account service keeps the facts.
export const KEY_FACTS_SENT = NS + "facts-sent";
// Show my line, on People like you in Stats (release 61): "0" while it
// is off. Remembered in this browser only.
export const KEY_PEOPLE_MINE = NS + "people-mine";

/* A stable per-browser id. Needed because the adaptive model merges as
   a per-device counter (see sync/merge.js) -- two devices each keep
   their own slot and the totals are summed, which is what makes a
   repeated push idempotent instead of inflating someone's stats.

   Minted before sign-in and never rotated, so pre-account writes keep
   their attribution when the local data is later claimed. */
export function getDeviceId() {
  let id = null;
  try { id = localStorage.getItem(KEY_DEVICE); } catch {}
  if (id) return id;
  id = (crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    // Pre-2021 Safari has crypto but not randomUUID.
    : "d-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  try { localStorage.setItem(KEY_DEVICE, id); } catch {}
  return id;
}

/* Wipe every tt:* key. The old danger-zone handler removed five named
   keys, which left tt:theme, ~500 tt:lesson-best-* entries, collections,
   drafts and flags behind -- so a "wiped" browser still showed mastered
   lessons and could re-unlock lesson achievements. Tolerable as a local
   quirk; not tolerable once we promise account deletion. */
export function clearAllAppData({ keepDeviceId = false } = {}) {
  adultsOnly();
  const doomed = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(NS)) continue;
      if (keepDeviceId && k === KEY_DEVICE) continue;
      doomed.push(k);
    }
    // Collect first, delete second -- removing during the index walk
    // reshuffles localStorage and silently skips keys.
    for (const k of doomed) localStorage.removeItem(k);
  } catch {}
  return doomed.length;
}

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch { return fallback; }
}
export function write(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; }
  catch (e) { console.warn("[storage] quota?", e); return false; }
}
/* write() for a value the caller has already turned into JSON, because
   it needed the string anyway (profiles.js measures the profile list
   before it saves it). Same answer: true when the browser took it. */
export function writeText(key, json) {
  try { localStorage.setItem(key, json); return true; }
  catch (e) { console.warn("[storage] quota?", e); return false; }
}
export function remove(key) { try { localStorage.removeItem(key); } catch {} }

/* The schema version this browser's data is at, or null when it has
   never been written down. */
export function getMeta() {
  const m = read(KEY_META, null);
  return m && typeof m.version === "number" ? m : null;
}
export function setMeta(m) { write(KEY_META, m); }

/* The version to migrate FROM when there is no marker.

   The marker used to be written only at the end of a migration, and a
   missing one was read as "already current". Those two together meant
   that a browser which first visited on schema N never had a marker,
   was called current at N+1, and so never ran a migration at all: not
   that one, and not any later one. That was harmless while every
   migration only added fields the code also created lazily. It stops
   being harmless the moment a migration MOVES data, which v6 does:
   lesson bests leave their own keys for the profile, and a browser
   that skipped the move would show every lesson as never cleared.

   So: no marker and no profiles is a brand-new browser, with nothing
   to migrate. No marker WITH profiles is a browser that has been
   silently treated as current through schema 4, and it is taken at
   exactly that: version 4. Running the older steps on it now would
   change settings it has had for months (v3 -> v4 switches the
   on-screen keyboard back on for anyone who turned it off). From here
   the marker is always written, so the question cannot come up twice. */
function versionWithoutMarker() {
  let hasProfiles = false;
  try { hasProfiles = !!localStorage.getItem(KEY_PROFILES); } catch {}
  return hasProfiles ? Math.min(4, SCHEMA_VERSION) : SCHEMA_VERSION;
}

/* The marker moves after EACH step, not once at the end. A step that
   throws (schema 6 on a full disk) leaves it at the last step that did
   its work, so the next load resumes there. It used to stay where the
   whole run began, and the next load ran the earlier steps again; those
   are not all safe to repeat (3 -> 4 turns the on-screen keyboard back
   on for anybody who had turned it off in the meantime). */
const STEPS = [
  [2, () => migrateV1ToV2()],
  [3, () => migrateV2ToV3()],
  [4, () => migrateV3ToV4()],
  [5, () => migrateV4ToV5()],
  [6, () => migrateV5ToV6()],
  [7, () => migrateV6ToV7()],
  [8, () => migrateV7ToV8()],
  [9, () => migrateV8ToV9()],
  [10, () => migrateV9ToV10()],
];
/* Fields of things the site no longer has, taken out of every profile
   quietly on load, whatever the schema version, so no bump is needed and
   nothing is said: they are read by nothing, and leaving them would only
   carry them into backups and sync.

     inboxReadAt  the inbox's read mark; the inbox was removed on
                  8 November 2026, with its page and its unread count.

   Shared with an imported backup (profiles.js upgradeProfile), so a file
   from before cannot bring one back; the sync fold drops it as well
   (sync/merge.js). Also taken out of sync's stored base, which is a copy
   of the profile as last uploaded. */
export const RETIRED_FIELDS = ["inboxReadAt"];
export function dropRetiredFields(p) {
  if (!p || typeof p !== "object") return false;
  let changed = false;
  const strip = (o) => {
    if (!o || typeof o !== "object") return;
    for (const k of RETIRED_FIELDS) if (k in o) { delete o[k]; changed = true; }
  };
  strip(p);
  if (p.sync && typeof p.sync === "object") strip(p.sync.base);
  return changed;
}
/* The same, for the profiles as stored. Only a browser that has one of
   the fields pays for a parse, and only one that had one writes. A
   refused write is left for the next load: nothing reads the field. */
function dropRetired() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch { return; }
  if (!raw || !RETIRED_FIELDS.some((k) => raw.includes(`"${k}"`))) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  let changed = false;
  for (const p of ps) if (dropRetiredFields(p)) changed = true;
  if (changed) writeText(KEY_PROFILES, JSON.stringify(ps));
}

/* The typing totals per work (engine/work-stats.js) are taken once from
   the runs each profile kept before they existed, on the first load
   that has them, so trimming the oldest runs later (the cap, or a sync
   that brings newer ones) takes nothing from them. Only a browser with
   a profile that has runs and no such totals pays for a parse, and it
   writes once. No schema step: a profile that arrives later without
   them (a backup, a copy from another device) takes them at its next
   run, and Stats reads the runs kept until then. */
function backfillWorks() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch { return; }
  if (!raw || !raw.includes('"link"')) return;
  const count = (needle) => raw.split(needle).length - 1;
  const withRuns = count('"sessions":[{');
  if (count('"worksPast"') >= withRuns && count('"textPast"') >= withRuns) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  let changed = false;
  for (const p of ps) {
    if (p && Array.isArray(p.sessions) && p.sessions.length) {
      if (ensureWorks(p)) changed = true;
      /* The same for the texts of your own (engine/text-stats.js). */
      if (ensureTextStats(p)) changed = true;
    }
  }
  if (changed) writeText(KEY_PROFILES, JSON.stringify(ps));
}

/* The kept rank (engine/rank.js; release 316, phase 2 of plans/ranks-and-
   honors.md) is worked out once for a profile that has readings and no
   kept rank, from the days' readings and the runs it still lists, so
   nobody loses a rank in the change: everyone keeps at least the rank
   they showed. Only a browser that has a reading and some profile
   without a kept rank pays for a parse, and it writes once, and only if
   it changed something. A browser with no saved profile stores nothing
   (the release-191 rule). No schema step: a profile that arrives later
   without one (a backup, a device on an older build) takes it at the next
   load, and a device that folds it in keeps the higher. */
function backfillKeptRanks() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch { return; }
  if (!raw || !raw.includes('"cur":{')) return;
  const count = (needle) => raw.split(needle).length - 1;
  if (count('"peak":') <= count('"kept":{"n":')) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  let changed = false;
  for (const p of ps) {
    const k = p && typeof p === "object" ? backfillKept(p) : null;
    if (k) { p.skill.kept = k; changed = true; }
  }
  if (changed) writeText(KEY_PROFILES, JSON.stringify(ps));
}

/* The zen bests (release 520; engine/zen-bests.js) are taken once for a
   profile that has zen runs and no zen bests, from the runs it still
   lists. Only a browser with a zen run and some profile without them
   pays for a parse, and it writes once. No schema step: a profile that
   arrives later without them (a backup, a device on an older build)
   takes them at its next run, and the sync fold fills a side that has
   none from that side's runs. */
function backfillZenBests() {
  let raw = null;
  try { raw = localStorage.getItem(KEY_PROFILES); } catch { return; }
  if (!raw || !raw.includes('"mode":"zen"')) return;
  const count = (needle) => raw.split(needle).length - 1;
  if (count('"zenBests":') >= count('"sessions":[')) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  let changed = false;
  for (const p of ps) if (p && typeof p === "object" && Array.isArray(p.sessions) && ensureZenBests(p)) changed = true;
  if (changed) writeText(KEY_PROFILES, JSON.stringify(ps));
}

export function migrate() {
  dropRetired();
  backfillWorks();
  backfillZenBests();
  backfillKeptRanks();
  const meta = getMeta();
  const from = meta ? meta.version : versionWithoutMarker();
  if (meta && from === SCHEMA_VERSION) return;
  /* Data a newer build has already moved on: an older page (a tab left
     open, a cached copy) has nothing to do to it, and must never lower
     the marker, or the newer build would run its steps again on data
     that already has them (release 245). */
  if (meta && Number(from) > SCHEMA_VERSION) return;
  /* A brand-new browser (no marker, no profiles) has nothing to migrate,
     and a visit stores nothing until the first save, which writes the
     marker together with the profiles (profiles.js, persistProfiles). */
  if (!meta && from === SCHEMA_VERSION) return;
  for (const [to, step] of STEPS) {
    if (from >= to) continue;
    step();
    if (to < SCHEMA_VERSION) setMeta({ version: to, migratedAt: new Date().toISOString() });
  }
  setMeta({ version: SCHEMA_VERSION, migratedAt: new Date().toISOString() });
}

/* v9 -> v10: your quarters start fresh.

   The owner's decision of December 11, 2026 (plans/back-to-2d.md, section
   4): the quarters went back to a flat picture, and "whatever quarters
   people had" is removed. The saved arrangement
   (preferences.quarters.layout) is deleted and every place is cleared
   (preferences.quarters.places becomes empty). Kept: everything owned
   (depot.bought, the steps built, the kinds, styles, frames and things),
   the kind and the style chosen, the pets and their looks, and the first
   pet.

   Each place is stamped with the time of this step, so a device that
   still holds an older arrangement loses to it when the two sync (the
   reasoning is with freshQuarters in engine/pref-depth.js; sync/merge.js
   drops a layout it meets). The same time is used for every profile in
   the browser, so the step is one moment.

   Written with setItem, not write(), so a refused write throws and the
   marker stays at 9 for the next load to try again. Run twice it gives
   the same profile but a later stamp, which only moves the clearing
   forward. */
function migrateV9ToV10() {
  const raw = localStorage.getItem(KEY_PROFILES);
  if (!raw) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  const at = nowIso();
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    freshQuarters(p, at);
    p.version = 10;
  }
  localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
}

/* v8 -> v9: a collection holds any of the site's texts.

   Release 44 (TODO.md, item 44; plans/boards.md, releases 42 to 45). A
   collection held quotes only, as `ids: [quoteId, ...]`; it now holds
   `items: [{ kind, id }]`, a quote, a poem, an idiom, or a parable
   (engine/collection-items.js). Every quote collection moves over
   unchanged: each quote it held becomes { kind: "quote", id } in the same
   place, and its id, name and createdAt stay. sync's stored base, a copy
   of the profile as last uploaded, moves the same way, so the move is not
   taken for a change to upload. collectionsAt is not stamped: the lists
   hold what they held.

   Nothing else is touched. Written with setItem, not write(), so a
   refused write throws and the marker stays at 8 for the next load. A
   list in the old shape that arrives later (from a backup, a device on
   an older build, or a tab still on one) is read in the new one
   (profiles.js getCollections and upgradeProfile, sync/merge.js). */
function migrateV8ToV9() {
  const raw = localStorage.getItem(KEY_PROFILES);
  if (!raw) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    upgradeCollections(p);
    p.version = 9;
  }
  localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
}

/* v7 -> v8: the old XP is removed, and XP measures skill.

   The owner's decisions of 7 November 2026 (notes/xp-model.md). XP used
   to count practice: every saved run added points and nothing took them
   away, so it said how much somebody had typed, not how well. XP and
   levels now come from engine/skill.js, which measures speed and
   accuracy key by key and can go down as well as up. The old totals
   cannot be turned into the new measure, and the owner chose to remove
   them rather than keep them under another name: lifetime.xp, every
   day's xp, and the same two in sync's stored base. Every profile gains
   an empty `skill`, filled by the next runs.

   Nothing else is touched. Written with setItem, not write(), so a
   refused write throws and the marker stays at 7 for the next load. */
function migrateV7ToV8() {
  const raw = localStorage.getItem(KEY_PROFILES);
  if (!raw) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    clearOldXp(p);
    p.version = 8;
  }
  localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
}

/* The removal itself, for one profile, shared with an imported backup
   (profiles.js upgradeProfile) and the sync fold (sync/merge.js), so a
   file or a device still on an older build cannot bring the old XP
   back. Also gives the profile its `skill` object if it has none. */
export function clearOldXp(p) {
  if (!p || typeof p !== "object") return p;
  const strip = (lt) => { if (lt && typeof lt === "object") delete lt.xp; };
  const stripDays = (d) => {
    if (!d || typeof d !== "object") return;
    for (const k of Object.keys(d)) if (d[k] && typeof d[k] === "object") delete d[k].xp;
  };
  strip(p.lifetime);
  stripDays(p.daily);
  if (p.sync && typeof p.sync === "object" && p.sync.base && typeof p.sync.base === "object") {
    strip(p.sync.base.lifetime);
    stripDays(p.sync.base.daily);
  }
  if (!p.skill || typeof p.skill !== "object" || Array.isArray(p.skill)) p.skill = { tracks: {}, days: {}, peak: 0 };
  return p;
}

/* v6 -> v7: old personal bests are removed, and bests start fresh.

   The owner's decision of 1 November 2026 (plans/options.md, section 7).
   The old bests were kept by mode and length only (profile.modeBests,
   "time:60"), and runs that were not tests could set them: a test ended
   after six seconds, a repeat, a challenge, a link. The lifetime best
   speed and best accuracy (lifetime.bestWpm, bestAccuracy) came from
   any run at all. None of them can be sorted into the new bests, which
   are kept per setup (engine/test-rules.js), because their word list,
   extras and rules were never stored. So all three go, for every
   profile, and testBests starts empty, to be filled by counted tests
   from here on; lifetime.bestTestWpm and bestTestAcc start at 0.

   Nothing else is touched: the runs themselves stay, and so do the
   bests that belong to practice (lessonBests, challengeBests), every
   achievement already earned, XP and streaks. Written with setItem, not
   write(), so a refused write throws and the marker stays at 6 for the
   next load to try again. */
function migrateV6ToV7() {
  const raw = localStorage.getItem(KEY_PROFILES);
  if (!raw) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    clearOldBests(p);
    p.version = 7;
  }
  localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
}

/* The removal itself, for one profile, shared with an imported backup
   (profiles.js upgradeProfile) and the sync fold (sync/merge.js), so a
   file or a device that still has the old bests cannot bring them back. */
export function clearOldBests(p) {
  if (!p || typeof p !== "object") return p;
  delete p.modeBests;
  if (p.lifetime && typeof p.lifetime === "object") {
    delete p.lifetime.bestWpm;
    delete p.lifetime.bestAccuracy;
    if (typeof p.lifetime.bestTestWpm !== "number") p.lifetime.bestTestWpm = 0;
    if (typeof p.lifetime.bestTestAcc !== "number") p.lifetime.bestTestAcc = 0;
  }
  if (!p.testBests || typeof p.testBests !== "object" || Array.isArray(p.testBests)) p.testBests = {};
  return p;
}

/* v5 -> v6: what belongs to the person moves into the profile.

   Lesson bests lived in one localStorage key per lesson
   (tt:lesson-best-<n>) and quote collections in tt:collections. Both
   were shared by every profile on the device, neither was in an export,
   and neither could be synced, because sync and export work a profile
   at a time.

   Every profile gets them. They were shared, so each profile has been
   looking at the same list all along; giving it to one and not the
   others would take lessons away from whoever was not picked. Each
   profile then keeps its own copy and they diverge from here, which is
   what "per profile" means everywhere else.

   The old keys are removed only after the profiles have been written
   back successfully. A full disk must not cost anyone their lesson
   history, so if the write fails the old keys stay and the next page
   load tries again (the marker is not advanced past a failed step: see
   the throw). */
function migrateV5ToV6() {
  const BEST = NS + "lesson-best-";
  const COLLS = NS + "collections";
  const raw = localStorage.getItem(KEY_PROFILES);
  if (!raw) return;
  let ps;
  try { ps = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(ps)) return;

  const bests = {};
  const oldKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(BEST)) continue;
    oldKeys.push(k);
    try {
      const v = JSON.parse(localStorage.getItem(k));
      if (v && typeof v === "object") bests[k.slice(BEST.length)] = v;
    } catch { /* an unreadable best is not worth stopping for */ }
  }
  let colls = [];
  try {
    const c = JSON.parse(localStorage.getItem(COLLS) || "[]");
    if (Array.isArray(c)) colls = c;
  } catch {}

  const now = new Date().toISOString();
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    if (!p.lessonBests || typeof p.lessonBests !== "object" || Array.isArray(p.lessonBests)) p.lessonBests = {};
    for (const k of Object.keys(bests)) {
      const cur = p.lessonBests[k];
      if (!cur || (bests[k].wpm || 0) > (cur.wpm || 0)) p.lessonBests[k] = bests[k];
    }
    /* A profile can already have a list of its own: this step was
       refused once (a full disk), the page went on without it, and the
       person made a collection, which wrote one. The old collections are
       added to it rather than skipped: the old key is removed below, and
       skipping them here used to lose them. Matched by id, so a run of
       this step that is repeated adds nothing twice. */
    if (!Array.isArray(p.collections)) p.collections = [];
    const have = new Set(p.collections.map((c) => c && c.id));
    // A copy each: two profiles must not share one array.
    const add = colls.filter((c) => c && !have.has(c.id)).map((c) => JSON.parse(JSON.stringify(c)));
    if (add.length) { p.collections.push(...add); p.collectionsAt = now; }
    p.version = 6;
  }

  // Not write(): that helper swallows a quota error, and this step must
  // know whether the profiles were saved before it deletes anything.
  localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
  for (const k of oldKeys) localStorage.removeItem(k);
  localStorage.removeItem(COLLS);
}

/* v4 → v5: prepare the local shape for cross-device sync.
   - Mint a device id (see getDeviceId).
   - Declare the three subtrees that were only ever created lazily at
     their write sites -- modeBests (session-recorder), missedWordsPeak
     (session-recorder), gameStats (the nine game boots). They were
     absent from newProfile(), so every reader had to defend with
     `|| {}`. Merging can't reason about a field that may or may not
     exist, so they get declared here and in newProfile().
   Non-destructive: existing values are left exactly as they are. */
function migrateV4ToV5() {
  try {
    getDeviceId();
    const raw = localStorage.getItem(KEY_PROFILES);
    if (!raw) return;
    const ps = JSON.parse(raw);
    if (!Array.isArray(ps)) return;
    let dirty = false;
    for (const p of ps) {
      if (!p || typeof p !== "object") continue;
      if (!p.modeBests) { p.modeBests = {}; dirty = true; }
      if (typeof p.missedWordsPeak !== "number") {
        p.missedWordsPeak = Object.keys(p.missedWords || {}).length;
        dirty = true;
      }
      if (!p.gameStats) {
        p.gameStats = { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} };
        dirty = true;
      }
      p.version = 5;
    }
    if (dirty) localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
  } catch (e) {
    console.warn("[storage] v4->v5 migration soft-failed:", e);
  }
}

/* v2 → v3:
   - Reset preferences.whitespaceMark to "none" for everyone. The
     v2 default was "bullet" which produced a visible · between every
     word — most users found it noisy. Keeping v3 as opt-in only.
   - This is non-destructive: only flips the one pref. Other prefs
     stay as the user has them. */
/* v3 → v4:
   - Turn on the virtual keyboard + finger-color overlay by default.
     They're the signature visual aid; the v2 default of "off" hid
     them from most users. Existing profiles get them flipped to true
     unless they've already been explicitly set true (no-op then).
   - Users who don't want the overlay can turn it off in Settings. */
function migrateV3ToV4() {
  try {
    const raw = localStorage.getItem(KEY_PROFILES);
    if (!raw) return;
    const ps = JSON.parse(raw);
    if (!Array.isArray(ps)) return;
    let dirty = false;
    for (const p of ps) {
      if (!p || typeof p !== "object") continue;
      p.preferences = p.preferences || {};
      if (!p.preferences.showVirtualKeyboard)   { p.preferences.showVirtualKeyboard = true; dirty = true; }
      if (!p.preferences.keyboardFingerColors)  { p.preferences.keyboardFingerColors = true; dirty = true; }
      p.version = 4;
    }
    if (dirty) localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
  } catch (e) {
    console.warn("[storage] v3->v4 migration soft-failed:", e);
  }
}

function migrateV2ToV3() {
  try {
    const raw = localStorage.getItem(KEY_PROFILES);
    if (!raw) return;
    const ps = JSON.parse(raw);
    if (!Array.isArray(ps)) return;
    let dirty = false;
    for (const p of ps) {
      if (!p || typeof p !== "object") continue;
      if (p.preferences && p.preferences.whitespaceMark === "bullet") {
        p.preferences.whitespaceMark = "none";
        dirty = true;
      }
      p.version = 3;
    }
    if (dirty) localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
  } catch (e) {
    console.warn("[storage] v2->v3 migration soft-failed:", e);
  }
}

/* v1 → v2:
   - Adds perFinger, perCharDetail, lessonResults, sessionsByLesson,
     hourly buckets, bookProgress, and a preferences subtree.
   - All existing keys (perKey, perBigram, sessions, daily, etc.) are
     preserved untouched. Reads are best-effort: if KEY_PROFILES is
     missing or malformed we leave it alone and the defaults will be
     written when profiles.js next creates a profile. */
function migrateV1ToV2() {
  try {
    const raw = localStorage.getItem(KEY_PROFILES);
    if (!raw) return;
    const ps = JSON.parse(raw);
    if (!Array.isArray(ps)) return;
    let dirty = false;
    for (const p of ps) {
      if (!p || typeof p !== "object") continue;
      if (!p.perFinger) { p.perFinger = {}; dirty = true; }
      if (!p.perCharDetail) { p.perCharDetail = {}; dirty = true; }
      if (!p.missedWords) { p.missedWords = {}; dirty = true; }
      if (!p.lessonResults) { p.lessonResults = []; dirty = true; }
      if (!p.sessionsByLesson) { p.sessionsByLesson = {}; dirty = true; }
      if (!p.hourly) { p.hourly = {}; dirty = true; }
      if (!p.bookProgress) { p.bookProgress = {}; dirty = true; }
      if (!p.preferences) {
        p.preferences = {
          stopOnError: false, forgiveErrors: false, spaceSkipsWords: false,
          whitespaceMark: "none", soundTheme: "off", soundVolume: 0.5,
          showVirtualKeyboard: false, showTicker: false,
          reportFrequency: "word",
          hideUI: false, hideToolbar: false, autoScroll: true, ignoreCapitalization: false,
          skipPunctuation: false,
          cursorStyle: p.settings && p.settings.caret ? p.settings.caret : "line",
          typingFont: "jetbrains-mono",
          customThemes: [],
        };
        dirty = true;
      }
      p.version = 2;
    }
    if (dirty) localStorage.setItem(KEY_PROFILES, JSON.stringify(ps));
  } catch (e) {
    console.warn("[storage] v1->v2 migration soft-failed:", e);
  }
}

export function quotaUsed() {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(NS)) continue;
    total += (localStorage.getItem(k) || "").length + k.length;
  }
  return total; // bytes (approx; UTF-16 doubles in some browsers)
}
