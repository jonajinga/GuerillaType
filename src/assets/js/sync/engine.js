/* Sync: the part that talks to the network.

   Loaded only for somebody who is signed in (account.js imports it then,
   and never otherwise), so a signed-out visitor downloads none of this
   and makes none of these requests.

   The rules it keeps, and the files that keep the rest:

   - TYPING NEVER WAITS. Nothing here is on the keystroke path or the
     save path. A finished run is written to this browser exactly as it
     always was; this module finds out afterwards, from an event, and
     uploads on a quiet moment.

   - THE BROWSER IS THE WORKING COPY. The server holds one object per
     device per profile and never merges anything. Catching up means
     downloading the other devices' objects and folding them in here
     (merge.js). Uploading means sending what THIS device contributed.

   - DECISIONS ARE MADE BEFORE ANYTHING IS DONE. Each cycle asks
     reconcile.js for a plan and then carries it out. Each profile on the
     device joins the account when its owner signs in, unless the person
     keeps it on this device only, with its switch on the Account page
     (release 41c, 41c.1).

   - NOTHING IS WRITTEN ACROSS AN AWAIT. Downloading takes seconds, and
     somebody can finish a typing test in those seconds. If a cycle read
     the profiles, waited for the network, and then saved what it had
     read, that test would be overwritten. So a cycle downloads first and
     touches nothing; then, in one uninterrupted step, it reads the
     profiles as they are NOW, folds the downloads in, and saves. The
     upload afterwards reads them fresh again.

   - A FAILURE COSTS A RETRY, NOT DATA. What needs uploading is kept in
     localStorage, not in memory, so closing the tab mid-upload loses
     nothing: the next page picks the list up. An upload that is sent
     twice is harmless, because a device only ever replaces its own
     object. A download that fails leaves the local profile exactly as it
     was -- in particular, one unreadable device aborts that profile for
     this cycle instead of being left out of the fold, because leaving a
     device out would subtract its work from the totals. */

import { getDeviceId, KEY_SYNC_DIRTY, KEY_SYNC_DELETES, KEY_SYNC_AT, KEY_SYNC_MANIFEST, KEY_SYNC_SENDING, KEY_SYNC_PUSHED_248 } from "../storage.js";
import { getProfiles, saveProfiles, getActiveId, setActiveId, newProfile, upgradeProfile, runningProfileId, deleteProfile } from "../profiles.js";
import { apiFetch, apiRaw, ApiError } from "../net/api.js";
import { mergeRemote, toBlob } from "./merge.js";
import { planSync, describeSync, lastActivity } from "./reconcile.js";
import { joinProfiles, runsOf } from "./join.js";
import { readSession } from "../auth/session.js";
import { pack, unpack } from "./bytes.js";
import { nowMs as clockNowMs } from "../util/clock.js";
/* What the account keeps beside its profiles: word lists, the keys that
   delete short links, a person's own texts and the replays of personal
   bests (release 41c). */
import { keepCycle } from "./keep.js";
import { readKeep, textsInAccount, forgetKeepAccount, clearKeepDirty, CHANGED_EVENT as KEEP_CHANGED } from "./keep-marks.js";
/* Highlights and notes live in IndexedDB, not in the profile
   (highlights/store.js). They travel in the same blob, as `highlights`,
   folded per highlight with deletion records (highlights/fold.js); those
   on a person's own texts only while the text is in the account. */
import { forAccount as highlightsForAccount, foldIn as foldHighlights } from "../highlights/store.js";

/* After a change, upload this much later, with whatever else has changed
   by then. Long enough that a run of quick restarts is one upload and
   not ten; the upload is not what keeps the work safe (the browser
   already has it), so nothing is at risk while it waits. Leaving the
   page sends it at once: see flushOnHide. */
const UPLOAD_DELAY_MS = 20000;
/* Coming back to a page looks at the account again once the last look
   is this old. A page load always looks (release 248): with the old
   five minutes, a phone opened soon after an earlier look showed the
   day's time and the quarters as they were, though the desktop had sent
   newer ones. A look that finds nothing new costs one small request
   (the revision, readManifest). */
const LOOK_AGAIN_MS = 10 * 1000;
// Browsers cap the body of a request that is allowed to outlive its page.
const KEEPALIVE_MAX = 60 * 1024;
// One cycle at a time across every tab of this browser.
const LOCK_NAME = "gt-sync";

let user = null;          // the signed-in user while sync is running
let onSignedOut = null;   // told when the server says the session is gone
let inFlight = null;      // the cycle in progress in this tab, if any
let runAgain = false;     // something changed while a cycle was in progress
let timer = null;
let selfSaving = false;   // true while THIS module writes the profiles
let wired = false;

/* `offers`: Defaults with work in them that the person is asked about
   (reconcile.js, "offer-join"), as { id, into, intoName, runs }. */
let state = { status: "off", at: null, message: "", failed: [], offers: [] };
/* How long a cycle's news (a profile brought here, removed or now on
   this device only) stays on the card through the quiet cycles after it. */
const NEWS_MS = 10 * 60 * 1000;
const listeners = new Set();

export const getSyncState = () => state;
export function onSyncState(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function setState(patch) {
  state = { ...state, ...patch };
  for (const fn of listeners) { try { fn(state); } catch {} }
}

/* ---------------- what is waiting, kept in storage ---------------- */

function readJson(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fallback : v; }
  catch { return fallback; }
}
function writeJson(key, v, empty) {
  try { if (empty) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

/* Profiles with changes not uploaded yet: { profileId: stamp }.

   The stamp is what makes clearing it safe. An upload takes a moment,
   and a change can land during that moment, in this tab or another one.
   Whoever finishes an upload clears the mark only if the stamp is still
   the one it saw when it read the profile; a newer stamp means there is
   newer work, and the mark stays for the next upload. */
const ANY = Symbol("any stamp");
function readDirty() {
  const v = readJson(KEY_SYNC_DIRTY, {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function markDirty(ids) {
  if (!ids.length) return;
  const m = readDirty();
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  for (const id of ids) m[id] = stamp;
  writeJson(KEY_SYNC_DIRTY, m, false);
}
function clearDirty(id, seenStamp) {
  const m = readDirty();
  if (!(id in m)) return;
  if (seenStamp !== ANY && m[id] !== seenStamp) return;
  delete m[id];
  writeJson(KEY_SYNC_DIRTY, m, !Object.keys(m).length);
}

/* Which profiles a tab of this browser is uploading right now:
   { profileId: ms }. Written before the cycle reads the profile it will
   send and removed when the send has landed, so a note that is present
   covers every copy that could still be on its way. A tab that is
   closing reads it (flushOnHide): its own send goes at once, but if
   another tab's older copy may land after it, the profile stays queued
   so the newest copy is sent again. A note older than two minutes is
   from a tab that died mid-upload and is ignored. */
const SENDING_STALE_MS = 2 * 60 * 1000;
function readSending() {
  const v = readJson(KEY_SYNC_SENDING, {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function markSending(id) {
  const m = readSending();
  m[id] = Date.now();
  writeJson(KEY_SYNC_SENDING, m, false);
}
function clearSending(id) {
  const m = readSending();
  if (!(id in m)) return;
  delete m[id];
  writeJson(KEY_SYNC_SENDING, m, !Object.keys(m).length);
}
function sendingElsewhere(id) {
  const at = Number(readSending()[id]);
  return at > 0 && Date.now() - at < SENDING_STALE_MS;
}

/* Deletions that have not reached the account yet: [{ id, account }].
   Written by profiles.js at the moment a synced profile is deleted, so a
   deletion made while signed out, or offline, is still delivered. */
/* `kept`: not a delete but Keep on this device only (41c.1). The
   profile leaves the account and the other devices keep their copies,
   on their device only. */
function readDeletes() {
  const v = readJson(KEY_SYNC_DELETES, []);
  return Array.isArray(v) ? v.filter((d) => d && typeof d.id === "string" && typeof d.account === "string") : [];
}
const myDeletes = () => (user ? readDeletes().filter((d) => d.account === user.id) : []);
function dropDelete(id, account) {
  const rest = readDeletes().filter((d) => !(d.id === id && d.account === account));
  writeJson(KEY_SYNC_DELETES, rest, !rest.length);
}

/* When this browser last looked at this account, so that not every page
   load has to. */
function lastLook() {
  const v = readJson(KEY_SYNC_AT, null);
  return v && user && v.account === user.id && typeof v.at === "number" ? v.at : 0;
}
/* The account's own things changed here (sync/keep-marks.js, touched). */
const keepDirty = () => readKeep().dirty > 0;
const hasWork = () => Object.keys(readDirty()).length > 0 || myDeletes().length > 0 || keepDirty();

/* The manifest, and what it costs to ask for it again.

   Most looks at the account find nothing new: the page was opened, or
   this device has just uploaded and nobody else has done anything. The
   server keeps a revision per account that changes whenever anything the
   manifest lists changes (workers/api migration 0009), and every manifest
   says which revision it is. This browser keeps the last one it read,
   with its revision, and sends the revision back. If the account is
   still there, the answer is "unchanged" (one database read on the
   server, nothing listed), and the cycle plans from the copy held here,
   which is exactly what the server would have sent. Everything else in
   the cycle runs as usual: queued deletions are delivered first, dirty
   profiles are uploaded, and a download that failed last time is tried
   again, because the plan is made from the profiles as they are now.

   Kept as the fields planning reads and nothing else, whichever way the
   manifest arrived, so a cycle plans identically from a fresh manifest
   and from the held copy of it. One storage value holds both the
   revision and the manifest, so they can never be from different
   moments; a write the browser refuses leaves the previous pair, which
   is still a true pair, and costs nothing but a full read next time. */
const list = (v) => (Array.isArray(v) ? v : []);
const compactManifest = (m) => {
  const out = {
    profiles: list(m && m.profiles).filter((r) => r && typeof r.id === "string").map((r) => ({
      id: r.id, name: typeof r.name === "string" ? r.name : "",
      devices: list(r.devices).filter((d) => d && typeof d.deviceId === "string")
        .map((d) => ({ deviceId: d.deviceId, updatedAt: d.updatedAt })),
    })),
    deleted: list(m && m.deleted).filter((d) => d && typeof d.id === "string")
      .map((d) => ({ id: d.id, deletedAt: d.deletedAt, ...(d.kept === true ? { kept: true } : {}) })),
  };
  /* Only a Worker that keeps the account's own things sends `keep`
     (workers/api/src/sync/keep.ts); without it they stay on the device. */
  const k = m && m.keep;
  if (k && typeof k === "object" && !Array.isArray(k)) {
    out.keep = {
      /* The caps the Worker holds for the texts (release 493); none from a
         Worker before it, and the page then takes the old ones. */
      ...(k.caps && typeof k.caps === "object" && !Array.isArray(k.caps) ? { caps: { text: Number(k.caps.text) || 0, account: Number(k.caps.account) || 0 } } : {}),
      devices: list(k.devices).filter((d) => d && typeof d.deviceId === "string").map((d) => ({ deviceId: d.deviceId, updatedAt: d.updatedAt })),
      texts: list(k.texts).filter((t) => t && typeof t.id === "string").map((t) => ({ id: t.id, chars: Number(t.chars) || 0 })),
      replays: list(k.replays).filter((r) => r && typeof r.id === "string" && typeof r.profileId === "string").map((r) => ({ profileId: r.profileId, id: r.id })),
    };
  }
  return out;
};
function heldManifest(account) {
  const v = readJson(KEY_SYNC_MANIFEST, null);
  if (!v || v.account !== account || typeof v.rev !== "string" || !v.rev) return null;
  const m = v.manifest;
  if (!m || !Array.isArray(m.profiles) || !Array.isArray(m.deleted)) return null;
  return v;
}
function holdManifest(account, rev, manifest) {
  if (typeof rev === "string" && rev) writeJson(KEY_SYNC_MANIFEST, { account, rev, manifest }, false);
  // A server that sent no revision: nothing to hold it against.
  else writeJson(KEY_SYNC_MANIFEST, null, true);
}
async function readManifest(account) {
  const held = heldManifest(account);
  let got = await apiFetch(held ? `/sync?rev=${enc(held.rev)}` : "/sync", { quiet: true });
  if (got && got.unchanged === true) {
    if (held && got.rev === held.rev) return { manifest: held.manifest, unchanged: true };
    // "Unchanged" from something this browser does not hold: ask in full.
    got = await apiFetch("/sync", { quiet: true });
  }
  const manifest = compactManifest(got);
  // Somebody else signed in while this was being asked: the answer is
  // theirs, and is not kept under this account's name. (The cycle stops
  // before using it; see the check after the downloads.)
  if (sessionIsStill(account)) holdManifest(account, got && got.rev, manifest);
  return { manifest, unchanged: false };
}

/* ---------------- bytes ---------------- */

/* Blobs travel gzipped (sync/bytes.js, pack and unpack). */
const enc = encodeURIComponent;

/* The current blob of each listed device for one profile.

   All or nothing. If any one of them cannot be fetched or read, this
   throws and the caller leaves the profile alone for this cycle: the
   fold recomputes "what everyone else contributed" from the list it is
   given, so a device missing from the list would have its work
   subtracted from the totals until the next successful pull. The one
   exception is a 404 -- that blob is really gone (the profile was
   deleted between the manifest and now), and gone is the truth. */
async function fetchBlobs(profileId, devices) {
  const blobs = [];
  for (const d of devices) {
    let res;
    try {
      res = await apiRaw(`/sync/${enc(profileId)}/${enc(d.deviceId)}`, { quiet: true });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) continue;
      throw e;
    }
    const blob = JSON.parse(await unpack(await res.arrayBuffer()));
    if (!blob || typeof blob !== "object" || Array.isArray(blob)) throw new Error("unreadable sync blob");
    // The address is the authority on whose blob this is, not the body.
    blob.deviceId = d.deviceId;
    /* When the account service took it, by its own clock: no change in
       it can be later (sync/merge.js, clampStamps; release 245). */
    if (typeof d.updatedAt === "string" && d.updatedAt) blob.serverAt = d.updatedAt; else delete blob.serverAt;
    blobs.push(blob);
  }
  return blobs;
}

/* The last list of highlights read for each profile, so a closing tab,
   which cannot wait for IndexedDB, can still send them. */
const highlightsHeld = new Map();
async function blobOf(profile, deviceId) {
  const blob = toBlob(profile, deviceId);
  const hs = await highlightsForAccount(profile.id, textsInAccount(user ? user.id : ""));
  if (hs) { highlightsHeld.set(profile.id, hs); blob.highlights = hs; }
  return blob;
}
async function upload(profile, deviceId, resurrect, keepalive) {
  const body = await pack(JSON.stringify(await blobOf(profile, deviceId)));
  if (keepalive && body.byteLength > KEEPALIVE_MAX) return false;
  await send(profile.id, profile.name, deviceId, body, resurrect, keepalive);
  return true;
}
/* The request itself. apiRaw reaches fetch() in the same task it is
   called in, with nothing awaited first, which is what lets a closing
   tab's send leave the browser (flushOnHide). */
function send(profileId, name, deviceId, body, resurrect, keepalive) {
  const q = new URLSearchParams({ device: deviceId, name: String(name || "").slice(0, 120) });
  if (resurrect) q.set("resurrect", "1");
  const gz = body[0] === 0x1f && body[1] === 0x8b;
  return apiRaw(`/sync/${enc(profileId)}?${q}`, {
    method: "PUT", body, quiet: true, keepalive: !!keepalive,
    headers: { "Content-Type": gz ? "application/gzip" : "application/json" },
  });
}

/* ---------------- ready for a closing tab ---------------- */

/* Each queued profile, already packed: { profileId: { stamp, body, name } }.

   A tab that is closing runs nothing that waits for a later task, and
   compressing a profile does (CompressionStream answers in a later
   task). Packed at the moment of closing, 0 of 6 sends left the browser
   in Chromium on 31 October. So the bytes are made ready shortly after
   each change, while the page is open, and the flush only sends them.
   They are used only if their stamp is still the queued one: older
   bytes could replace a newer copy this tab already uploaded. */
const ready = new Map();
let readyTimer = null;
const READY_DELAY_MS = 1000;
function prepareSoon() {
  clearTimeout(readyTimer);
  readyTimer = setTimeout(() => { void prepareNow(); }, READY_DELAY_MS);
}
async function prepareNow() {
  if (!user) { ready.clear(); return; }
  const dirty = readDirty();
  for (const id of [...ready.keys()]) if (!(id in dirty)) ready.delete(id);
  const deviceId = getDeviceId();
  const list = getProfiles();
  for (const [id, stamp] of Object.entries(dirty)) {
    const have = ready.get(id);
    if (have && have.stamp === stamp) continue;
    const p = list.find((x) => x.id === id);
    if (!p || !isMine(p)) { ready.delete(id); continue; }
    try {
      const body = await pack(JSON.stringify(await blobOf(p, deviceId)));
      // Changed again while it was being packed: the next pass packs that.
      if (readDirty()[id] === stamp) ready.set(id, { stamp, body, name: p.name });
    } catch {}
  }
}

/* ---------------- one cycle ---------------- */

/* Is the session this browser holds still the one sync is running for?
   A tab can miss a sign-out, or a different person signing in, made in
   another tab; account.js hears of it through a storage event, but
   nothing is sent on the strength of that alone. Every cycle and every
   send on page hide checks first. */
const sessionIsStill = (id) => {
  try { const s = readSession(); return !!(s && s.user && s.user.id === id); } catch { return false; }
};

const seenOf = (devices) => Object.fromEntries(devices.map((d) => [d.deviceId, d.updatedAt]));
const isMine = (p) => !!(user && p && p.sync && p.sync.mode === "account" && p.sync.account === user.id);
/* The bookkeeping of a profile that has just become part of this
   account. `joinedAt` is read by reconcile.js: a profile added after a
   deletion of the same id is newer than that deletion. */
/* `joining` marks a profile that the person has just added to the
   account and that this device has not yet folded against the
   account's other copies. If the account turns out to hold the same id
   already (a backup restored on two devices, both answering yes), the
   first fold must use the joining rule, or this device's totals would
   be counted on top of theirs. It is cleared by that fold, or as soon
   as an upload shows that no other device holds the id. */
const joinedSync = (joining) => ({ mode: "account", account: user.id, base: {}, seen: {}, joinedAt: new Date().toISOString(), ...(joining ? { joining: true } : {}) });
const isJoining = (p) => !!(p && p.sync && p.sync.joining);
const errText = (e) => String((e && e.message) || e);

async function cycle() {
  const deviceId = getDeviceId();
  const account = user.id;
  const result = { adopted: 0, uploaded: 0, merged: 0, dropped: 0, left: 0, failed: [] };
  if (!sessionIsStill(account)) { stopSync(); return result; }
  setState({ status: "syncing" });

  // 1. Deletions made on this device, first, so the manifest reflects them.
  for (const d of myDeletes()) {
    try {
      const q = new URLSearchParams();
      if (d.at) q.set("madeAt", d.at);
      if (d.kept) q.set("kept", "1");
      const qs = q.toString();
      await apiFetch(`/sync/${enc(d.id)}${qs ? "?" + qs : ""}`, { method: "DELETE", quiet: true });
      dropDelete(d.id, d.account);
    } catch (e) {
      if (stopsEverything(e)) return give(e, result);
      // A malformed id will never succeed; do not carry it forever.
      if (e instanceof ApiError && e.status === 400) dropDelete(d.id, d.account);
    }
  }

  // 2. What the account has: the copy held here when nothing has changed.
  let manifest;
  try { ({ manifest } = await readManifest(account)); }
  catch (e) { return give(e, result); }
  const remote = new Map((manifest.profiles || []).filter((r) => r && r.id).map((r) => [r.id, r]));
  const devicesOf = (id) => ((remote.get(id) || {}).devices || []).filter((d) => d && d.deviceId);

  // 3. Download what a first look says is needed. Nothing local is touched.
  const fetched = new Map();
  const failedIds = new Set();
  const firstLook = planSync(getProfiles(), manifest, { userId: account, deviceId, dirty: Object.keys(readDirty()) });
  for (const step of firstLook) {
    if (!(step.action === "adopt" || (step.action === "sync" && step.pull))) continue;
    try {
      const all = devicesOf(step.id);
      const others = all.filter((d) => d.deviceId !== deviceId);
      const blobs = await fetchBlobs(step.id, others);
      /* This device has a blob in the account for a profile it no longer
         holds (its copy was damaged and dropped, say). That blob is this
         device's own earlier work, and the next upload will replace it,
         so it has to be brought back in as OURS or it is lost for every
         device. */
      let own = null;
      if (step.action === "adopt") own = (await fetchBlobs(step.id, all.filter((d) => d.deviceId === deviceId)))[0] || null;
      fetched.set(step.id, { blobs, own, seen: seenOf(others) });
    } catch (e) {
      if (stopsEverything(e)) return give(e, result);
      failedIds.add(step.id);
      result.failed.push({ id: step.id, error: errText(e) });
    }
  }
  // Signed out while downloading, here or in another tab.
  if (!user || user.id !== account || !sessionIsStill(account)) return result;

  // 4. Fold in and save: one step, no awaits. See the note at the top.
  const applied = apply(manifest, fetched, failedIds, deviceId, result);
  result.offers = applied.offers || [];
  if (applied.noRoom) {
    setState({
      status: "error",
      message: "This browser has no room left to store the profiles in your account, so nothing was brought in or sent. Everything already on this device is unchanged.",
      failed: result.failed,
    });
    return result;
  }

  /* 4b. Highlights: folded into this device's store, per profile that is
     here and in the account now, in one IndexedDB transaction each (so a
     highlight made meanwhile is kept). Before the upload, so it carries
     what was folded. */
  for (const [id, got] of fetched) {
    const p = getProfiles().find((x) => x.id === id);
    if (!p || !isMine(p)) continue;
    const lists = [...got.blobs, got.own].filter((b) => b && Array.isArray(b.highlights)).map((b) => b.highlights);
    if (!lists.length) continue;
    try { await foldHighlights(id, lists); } catch {}
  }

  // 5. Upload this device's contribution, read fresh. The note that
  // this tab is sending goes first, then the stamp, then the profile, so
  // anything the note does not cover was saved after the read and is in
  // the stamp.
  for (const u of applied.uploads) {
    if (!user || user.id !== account) return result;
    markSending(u.id);
    try {
      const stamp = readDirty()[u.id];
      const p = getProfiles().find((x) => x.id === u.id);
      if (!p || !isMine(p)) continue;
      await upload(p, deviceId, u.resurrect, false);
      clearDirty(u.id, stamp);
      // Saved again while this copy was on its way, in this tab or a
      // closing one: send the newer copy shortly, not on the next page.
      if (u.id in readDirty()) runAgain = true;
      result.uploaded++;
    } catch (e) {
      if (stopsEverything(e)) return give(e, result);
      // Deleted on another device since the manifest was read. The next
      // cycle sees the record of that and decides properly.
      if (e instanceof ApiError && e.status === 409) { runAgain = true; continue; }
      result.failed.push({ id: u.id, error: errText(e) });
    } finally {
      clearSending(u.id);
    }
  }

  /* 6. What the account keeps beside its profiles (sync/keep.js): word
     lists, short links' keys, a person's own texts and the replays of
     personal bests. After the profiles, so a replay's best is in the
     account before its replay is. A failure here fails only this part. */
  if (manifest.keep) {
    try {
      const k = await keepCycle({
        account, deviceId, manifest, failedIds,
        profiles: () => getProfiles(), isMine,
        still: () => !!user && user.id === account && sessionIsStill(account),
      });
      if (k && k.more) runAgain = true;
    } catch (e) {
      if (stopsEverything(e)) return give(e, result);
      result.failed.push({ id: "keep", error: errText(e) });
    }
    if (!user || user.id !== account) return result;
  } else {
    /* An account service from before release 41c keeps none of it: the
       things stay on the device, and nothing waits for it. */
    clearKeepDirty();
  }

  const now = Date.now(), prev = readJson(KEY_SYNC_AT, null);
  /* A cycle that changed nothing keeps the card's last sentence that
     said something, such as a profile now "on this device only, as
     chosen on another device": the cycle after it (the page's own look
     at the account, release 248) would otherwise replace it with
     "Everything is up to date" before anyone could read it. */
  const said = describeSync(result);
  const quiet = !result.failed.length && said === describeSync({});
  /* A cycle that only sent something is routine: "1 uploaded" does not
     take the place of a profile removed or brought here, whose own cycle
     often makes the upload that follows it. `plain` marks such a line,
     so that a later one replaces it. */
  const routine = !result.failed.length && describeSync({ ...result, uploaded: 0 }) === describeSync({});
  /* Kept with the time of the last look (KEY_SYNC_AT), so the news
     outlives the page it came on: the next page's own look is quiet. It
     is kept for NEWS_MS, for this account only, and a failure clears it. */
  const held = prev && prev.account === account && typeof prev.news === "string" && now - (Number(prev.newsAt) || 0) < NEWS_MS ? prev : null;
  const keeps = quiet || (routine && held && !held.plain);
  const news = keeps ? (held ? held.news : "") : (result.failed.length ? "" : said);
  const newsAt = keeps ? (held ? held.newsAt : 0) : now;
  const plain = keeps ? !!(held && held.plain) : routine;
  writeJson(KEY_SYNC_AT, { at: now, account, ...(news ? { news, newsAt, ...(plain ? { plain } : {}) } : {}) }, false);
  setState({
    status: result.failed.length ? "partial" : "ok",
    at: new Date(now).toISOString(),
    message: keeps && news ? news : said,
    failed: result.failed,
    offers: result.offers,
  });
  try { window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: applied.changed, result } })); } catch {}
  return result;
}

/* Step 4. Synchronous on purpose: between the read at the top and the
   save at the bottom nothing else can run, so nothing can be lost. The
   plan is made again here, from the profiles as they are now, because
   the first one was made before the downloads and may be seconds old. */
function apply(manifest, fetched, failedIds, deviceId, result) {
  const before = getProfiles();
  const activeBefore = before.find((p) => p.id === getActiveId()) || null;
  const plan = planSync(before, manifest, { userId: user.id, deviceId, dirty: Object.keys(readDirty()) });
  const byId = new Map(before.map((p) => [p.id, p]));
  const order = before.map((p) => p.id);
  const uploads = [];
  const offers = [];
  let changed = false;
  // A step that needs a download this cycle did not make: next time.
  const later = (id) => { if (!failedIds.has(id)) runAgain = true; };

  for (const step of plan) {
    const got = fetched.get(step.id);

    if (step.action === "keep-local") continue;

    /* A Default with work in it, and the account has a profile: ask.
       Nothing here is changed, uploaded or removed until the person
       answers (joinOffer, keepBoth). The profile it would join is
       adopted by its own step, so it is here to join into. */
    if (step.action === "offer-join") {
      const p = byId.get(step.id);
      if (p) offers.push({ id: step.id, into: step.into, runs: runsOf(p) });
      continue;
    }

    /* Taken out of the account on another device with Keep on this
       device only (41c.1): the copy here stays, on this device only. */
    if (step.action === "leave") {
      const p = byId.get(step.id);
      if (!p) continue;
      byId.set(step.id, { ...p, sync: { mode: "local" } });
      clearDirty(step.id, ANY);
      changed = true;
      result.left++;
      continue;
    }

    if (step.action === "discard-empty" || step.action === "drop-deleted") {
      /* A run is typing into this profile right now, in this tab or
         another. Dropping it would move that run's progress to whatever
         profile is opened next. It is left alone; the next cycle after
         the run ends decides again. */
      if (step.id === runningProfileId()) continue;
      byId.delete(step.id);
      clearDirty(step.id, ANY);
      changed = true;
      if (step.action === "drop-deleted") result.dropped++;
      continue;
    }

    if (step.action === "adopt") {
      if (!got) { later(step.id); continue; }
      if (!got.blobs.length && !got.own) continue;   // listed a moment ago, gone now
      /* Fold into a profile with NO settings of its own, then fill the
         gaps with defaults. Folding into a fresh default profile would
         let its defaults beat any setting the other device never
         stamped with a time, and a new laptop would come up in factory
         settings. */
      let seed = { id: step.id, name: step.name || "Default", settings: {}, preferences: {} };
      if (got.own) {
        seed = mergeRemote(seed, [{ ...got.own, deviceId: "(this device, earlier)" }], { deviceId, now: clockNowMs() });
        // With no base, everything it now shows counts as this device's.
        seed.sync = {};
      }
      const folded = mergeRemote(seed, got.blobs, { deviceId, now: clockNowMs() });
      const fresh = upgradeProfile(folded);
      fresh.sync = { ...folded.sync, mode: "account", account: user.id, seen: got.seen };
      byId.set(step.id, fresh);
      order.push(step.id);
      changed = true; result.adopted++;
      continue;
    }

    if (step.action === "sync") {
      let p = byId.get(step.id);
      /* JOINING: this copy has the same id as a profile in the account
         but has never synced with it -- a restored backup, usually. Its
         totals are a snapshot that already contains most of what the
         other devices uploaded, so it must not be counted as new work
         on top of theirs. merge.js takes the larger of the two for each
         counter instead. And it must not upload before that has
         happened. */
      const joining = !isMine(p) || isJoining(p);
      let ready = !joining;
      if (step.pull) {
        if (got) {
          p = mergeRemote(joining ? { ...p, sync: undefined } : p, got.blobs, { deviceId, joining, now: clockNowMs() });
          p.sync = { ...p.sync, mode: "account", account: user.id, seen: got.seen };
          byId.set(step.id, p);
          changed = true; ready = true; result.merged++;
        } else {
          later(step.id);
        }
      } else if (joining) {
        // In the account, and no other device has anything to fold in.
        p = { ...p, sync: joinedSync() };
        byId.set(step.id, p);
        changed = true; ready = true;
      }
      if (step.push && ready) uploads.push({ id: step.id });
      continue;
    }

    if (step.action === "upload") {
      const p = byId.get(step.id);
      // Not listed anywhere in the account: nobody else holds it, so
      // everything it shows is this device's own, and joining is over.
      if (!isMine(p) || isJoining(p)) { byId.set(step.id, { ...p, sync: joinedSync() }); changed = true; }
      uploads.push({ id: step.id, resurrect: !!step.resurrect });
      continue;
    }
  }

  if (changed) {
    let list = order.filter((id) => byId.has(id)).map((id) => byId.get(id));
    // A browser always has a profile to type into.
    if (!list.length) list = [newProfile("Default")];
    selfSaving = true;
    let saved = false;
    try { saved = saveProfiles(list); } finally { selfSaving = false; }
    /* The browser refused the write: the account's profiles do not fit
       in what this origin has left (WebKit allows about 5 MB at two
       bytes a character, and a profile with a thousand runs and its
       models is over half a million characters). Nothing was folded
       in, so nothing may be reported as adopted or merged, the open
       profile must stay the one that is actually stored, and nothing
       is uploaded from a fold that never happened. This used to carry
       on regardless: the card said "five profiles brought to this
       device", the active id was moved to a profile that was never
       stored, and every run typed afterwards was dropped. */
    if (!saved) {
      result.adopted = 0;
      result.merged = 0;
      result.dropped = 0;
      result.left = 0;
      return { uploads: [], changed: false, noRoom: true };
    }
    if (!list.some((p) => p.id === getActiveId())) {
      // The open profile is gone (an untouched Default gave way, or it
      // was deleted elsewhere). Open the one used most recently.
      const next = list.slice().sort((a, b) => (lastActivity(a) < lastActivity(b) ? 1 : -1))[0];
      setActiveId(next.id);
    }
    refreshTheme(activeBefore, list.find((p) => p.id === getActiveId()));
  }
  const named = new Map((manifest.profiles || []).filter((r) => r && r.id).map((r) => [r.id, r.name]));
  const now = getProfiles();
  for (const o of offers) {
    const t = now.find((x) => x.id === o.into);
    o.intoName = (t && t.name) || named.get(o.into) || "your profile";
  }
  return { uploads, changed, offers };
}

/* Errors after which there is no point trying the next profile: the
   network is gone, the server is down or busy, or the session ended. */
function stopsEverything(e) {
  return e instanceof ApiError && (e.offline || e.status === 401 || e.status === 429 || e.status >= 500);
}
function give(e, result) {
  if (e instanceof ApiError && e.status === 401) {
    // Not a failure of sync: the session is over. Say so to whoever
    // owns the sign-in state, and stop.
    const tell = onSignedOut;
    stopSync();
    if (tell) { try { tell(); } catch {} }
    return result;
  }
  const offline = !!(e && e.offline);
  setState({
    status: offline ? "offline" : "error",
    message: offline
      ? "The server could not be reached. Your work is saved on this device and will sync when it can."
      : "Sync did not finish. Your work is saved on this device and will be tried again.",
    failed: result.failed,
  });
  return result;
}

/* The theme is read before first paint from its own key, so a theme that
   arrived from another device has to be copied there or the next page
   would flash the old one. Only a named preset travels; the plain
   light/dark choice belongs to the device. */
function refreshTheme(before, after) {
  const was = (before && before.preferences && before.preferences.themePreset) || "";
  const now = (after && after.preferences && after.preferences.themePreset) || "";
  if (now === was) return;
  try {
    if (now) {
      if (typeof window.setTheme === "function") window.setTheme(now);
      else { localStorage.setItem("tt:theme", now); document.documentElement.setAttribute("data-theme", now); }
    } else {
      localStorage.removeItem("tt:theme");
      const sys = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", sys);
    }
  } catch {}
}

/* ---------------- running it ---------------- */

/* One cycle at a time in this browser, not just in this tab: two tabs
   folding and saving at once would each be working from a copy the
   other is about to replace. Web Locks queues the second behind the
   first; a browser without it runs unguarded, which is still correct
   (every step is safe to repeat), only less tidy. */
function exclusive(fn) {
  try {
    if (navigator.locks && typeof navigator.locks.request === "function") return navigator.locks.request(LOCK_NAME, fn);
  } catch {}
  return fn();
}

/* Run a cycle now, or join the one in progress. Never rejects. */
export function syncNow() {
  if (!user) return Promise.resolve(null);
  if (inFlight) { runAgain = true; return inFlight; }
  if (timer) { clearTimeout(timer); timer = null; }
  inFlight = Promise.resolve()
    .then(() => exclusive(() => (user ? cycle() : null)))
    .catch(() => {
      setState({ status: "error", message: "Sync did not finish. Your work is saved on this device and will be tried again." });
      return null;
    })
    .finally(() => {
      inFlight = null;
      if (runAgain && user) { runAgain = false; schedule(true); }
    });
  return inFlight;
}

/* `must` is for a cycle that has to happen whatever the queue says by
   then; otherwise the timer only acts if something is still waiting
   (leaving the page may already have sent it). */
let mustRun = false;
function schedule(must) {
  if (!user) return;
  if (must) mustRun = true;
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    const go = mustRun || hasWork();
    mustRun = false;
    if (go) void syncNow();
  }, UPLOAD_DELAY_MS);
}

/* A profile's switch on the Account page, "Profiles in your account"
   (41c.1). "account" (on) puts it in the account; "local" (off) keeps it
   on this device only: the profile leaves the account, and the other
   devices that hold a copy keep theirs, on that device only. */
export function decide(profileId, choice) {
  if (!user || (choice !== "account" && choice !== "local")) return Promise.resolve(null);
  const list = getProfiles();
  const i = list.findIndex((p) => p.id === profileId);
  if (i < 0) return Promise.resolve(null);
  const was = list[i].sync;
  const inAccount = !!(was && was.mode === "account" && was.account === user.id);
  // Another person's profile on this browser is never switched into this account.
  if (was && was.mode === "account" && was.account && was.account !== user.id) return Promise.resolve(null);
  // Already so: nothing to do.
  if (choice === "account" ? inAccount : !!(was && was.mode === "local")) return Promise.resolve(null);
  list[i] = { ...list[i], sync: choice === "account" ? joinedSync(true) : { mode: "local" } };
  selfSaving = true;
  let saved = false;
  try { saved = saveProfiles(list); } finally { selfSaving = false; }
  /* The browser refused the write. Nothing changed, and nothing is
     marked for upload: the switch can be tried again once there is room. */
  if (!saved) {
    setState({ status: "error", message: "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need." });
    return Promise.resolve(null);
  }
  const rest = readDeletes().filter((d) => !(d.id === profileId && d.account === user.id && d.kept));
  if (choice === "local") {
    clearDirty(profileId, ANY);
    if (inAccount) rest.push({ id: profileId, account: user.id, at: new Date().toISOString(), kept: true });
  } else {
    markDirty([profileId]);
  }
  writeJson(KEY_SYNC_DELETES, rest, !rest.length);
  try { window.dispatchEvent(new CustomEvent("gt:sync-profile-switched", { detail: { id: profileId, choice } })); } catch {}
  return syncNow();
}

/* The answers to an offer (reconcile.js, "offer-join"), from the
   Account page.

   JOIN: the Default's work is folded into the profile used last (join.js)
   and the Default is removed from this device in the same write, by the
   path a deletion takes (deleteProfile). It was never in the account, so
   nothing is queued to delete there. The profile joined becomes the open
   one, is marked for upload, and a sync follows. Resolves to { ok } or
   { ok: false, message }. A run that is typing now, or a profile that has
   not come down yet, waits: nothing is changed. */
export function joinOffer(id, into) {
  if (!user) return Promise.resolve({ ok: false, message: "Sign in first." });
  const list = getProfiles();
  const from = list.find((p) => p.id === id);
  const to = list.find((p) => p.id === into);
  if (!from) return Promise.resolve({ ok: true });
  if (!to || !isMine(to)) return Promise.resolve({ ok: false, message: "That profile has not come to this device yet. Try again in a moment." });
  if (id === runningProfileId()) return Promise.resolve({ ok: false, message: "A test is running in that profile. Finish it, then try again." });
  const merged = joinProfiles(to, from, { deviceId: getDeviceId(), now: clockNowMs() });
  const before = list.find((p) => p.id === getActiveId()) || null;
  selfSaving = true;
  let saved = false;
  try { saved = saveProfiles(list.filter((p) => p.id !== id).map((p) => (p.id === into ? merged : p))); } finally { selfSaving = false; }
  if (!saved) return Promise.resolve({ ok: false, message: "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need." });
  /* For what counts a profile as it was before it was folded
     (social/late-addition.js). */
  try { window.dispatchEvent(new CustomEvent("gt:profile-joined", { detail: { id, into, profile: from } })); } catch {}
  clearDirty(id, ANY);
  deleteProfile(id);
  setActiveId(into);
  refreshTheme(before, merged);
  markDirty([into]);
  return syncNow().then(() => ({ ok: true }), () => ({ ok: true }));
}

/* KEEP BOTH: the Default is not asked about again, and joins the account
   as a profile of its own, as it did before the offer. */
export function keepBoth(id) {
  if (!user) return Promise.resolve({ ok: false, message: "Sign in first." });
  const list = getProfiles();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return Promise.resolve({ ok: true });
  list[i] = { ...list[i], sync: { ...(list[i].sync || {}), joinDeclined: true } };
  selfSaving = true;
  let saved = false;
  try { saved = saveProfiles(list); } finally { selfSaving = false; }
  if (!saved) return Promise.resolve({ ok: false, message: "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need." });
  setState({ offers: (state.offers || []).filter((o) => o.id !== id) });
  return syncNow().then(() => ({ ok: true }), () => ({ ok: true }));
}

function onProfilesSaved(ev) {
  if (!user || selfSaving) return;
  const id = ev && ev.detail && ev.detail.id;
  const mine = getProfiles().filter(isMine).map((p) => p.id);
  markDirty(id ? mine.filter((x) => x === id) : mine);
  schedule(false);
  prepareSoon();
}

/* A profile made while signed in belongs to the account from the start;
   asking "add it to your account?" about something the person created a
   second ago, signed in, would be a silly question. */
function onProfileAdded(ev) {
  const id = ev && ev.detail && ev.detail.id;
  if (!user || !id) return;
  const list = getProfiles();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0 || list[i].sync) return;
  list[i] = { ...list[i], sync: joinedSync() };
  selfSaving = true;
  let saved = false;
  try { saved = saveProfiles(list); } finally { selfSaving = false; }
  // A refused write leaves the profile as it was: not joined, nothing to upload.
  if (!saved) {
    setState({ status: "error", message: "This browser has no room left to add that profile to your account. It stays on this device only until there is room." });
    return;
  }
  markDirty([id]);
  schedule(false);
  prepareSoon();
}

function onProfileDeleted() {
  if (user && myDeletes().length) void syncNow();
}

/* The tab is going away. The ordinary upload may not get to finish, so
   send what is waiting in requests the browser is allowed to complete
   after the page is gone. Those have a small size limit; a profile over
   it simply stays queued and goes on the next page load.

   Sent at once, from the event itself. A closing tab runs nothing that
   waits for a later task: sent from inside a Web Lock (granted later,
   never at once), the request did not leave the browser at all when
   the tab was closed or navigated away. Tested on 31 October.

   Another tab may be uploading an older copy of the same profile at
   this moment. If that copy landed after this one it would replace it,
   so this send must not clear the queue: the profile stays queued, the
   other tab sees the newer stamp when its own upload lands and sends
   the newest copy again (cycle, step 5), and if that tab is gone too,
   the next page load sends it. */
function flushOnHide() {
  if (!user || document.visibilityState !== "hidden" || inFlight) return;
  if (!sessionIsStill(user.id)) return;
  const dirty = readDirty();
  const ids = Object.keys(dirty);
  if (!ids.length) return;
  const deviceId = getDeviceId();
  const list = getProfiles();
  for (const id of ids) {
    const p = list.find((x) => x.id === id);
    if (!p || !isMine(p)) continue;
    const stamp = dirty[id];
    const keep = sendingElsewhere(id);
    /* The bytes packed for this very stamp if there are any; if not
       (a change in the last second), the profile as plain JSON, which
       needs no later task and which every reader accepts. Either way
       the request is made here, in the event itself. */
    const r = ready.get(id);
    let body = r && r.stamp === stamp ? r.body : null;
    if (!body) {
      try {
        const blob = toBlob(p, deviceId);
        /* No highlights read yet: the blob goes without the field, which
           the fold reads as nothing new, never as everything deleted. */
        if (highlightsHeld.has(id)) blob.highlights = highlightsHeld.get(id);
        body = new TextEncoder().encode(JSON.stringify(blob));
      } catch { continue; }
    }
    /* Too large for a request that outlives the page: sent as an
       ordinary one (release 248). A tab that is only hidden, switched
       away from or put in the background, finishes it; a tab that is
       closing drops it, and the profile stays queued as before. Until
       release 248 it was not sent at all, and a large profile's changes
       waited for that device's next page. */
    const big = body.byteLength > KEEPALIVE_MAX;
    send(id, p.name, deviceId, body, false, !big).then(() => { if (!keep) clearDirty(id, stamp); }, () => {});
  }
}
function lookOnReturn() {
  if (!user || document.visibilityState !== "visible") return;
  if (hasWork() || Date.now() - lastLook() > LOOK_AGAIN_MS) void syncNow();
}

/* Start syncing for this user. Safe to call again with the same user.
   opts.now: look at the account straight away (somebody just signed in).
   opts.onSignedOut: called if the server says the session has ended. */
export function startSync(account, opts = {}) {
  if (!account || !account.id) return;
  const same = !!user && user.id === account.id;
  user = account;
  if (opts.onSignedOut) onSignedOut = opts.onSignedOut;
  if (!wired) {
    wired = true;
    window.addEventListener("gt:profiles-saved", onProfilesSaved);
    /* A highlight on a text that syncs is a change to its profile. */
    window.addEventListener("gt:highlights-saved", (ev) => { if (ev && ev.detail && ev.detail.synced) onProfilesSaved(ev); });
    window.addEventListener("gt:profile-added", onProfileAdded);
    window.addEventListener("gt:profile-deleted", onProfileDeleted);
    /* A word list, a text or a short link changed (sync/keep-marks.js). */
    window.addEventListener(KEEP_CHANGED, () => { if (user) schedule(true); });
    window.addEventListener("online", () => { if (user) void syncNow(); });
    document.addEventListener("visibilitychange", () => { flushOnHide(); lookOnReturn(); });
  }
  // Anything queued from an earlier visit is made ready for a closing tab too.
  if (hasWork()) prepareSoon();
  if (same && !opts.now) return;
  if (!same) setState({ status: "idle", at: null, message: "", failed: [] });
  /* Every page load looks at the account (release 248), so what another
     device sent is here when the page is read; somebody who has just
     signed in is looked for at once. Release 248 also sends every
     profile in the account once from each device (pushOnce). */
  pushOnce();
  if (opts.now) { void syncNow(); return; }
  // Off the first-paint path: the page is already usable before this runs.
  setTimeout(() => { void syncNow(); }, 1200);
}

/* Once per account on each device, the first time release 248 runs:
   every profile of this account here is queued to be sent again. Before
   it, a profile too large for a closing tab's request (flushOnHide)
   could stay unsent until the device's next page, and a desktop's
   quarters with it; sending each once makes sure the account holds what
   each device shows. Costs one upload per profile, once. */
const PUSH_ONCE_KEY = KEY_SYNC_PUSHED_248;
function pushOnce() {
  if (!user) return;
  const done = readJson(PUSH_ONCE_KEY, []);
  const list = Array.isArray(done) ? done : [];
  if (list.includes(user.id)) return;
  const mine = getProfiles().filter(isMine).map((p) => p.id);
  if (mine.length) markDirty(mine);
  writeJson(PUSH_ONCE_KEY, [...list, user.id].slice(-20), false);
}

/* Signed out. The profiles stay exactly as they are: signing out is not
   leaving, and signing back in resumes where it stopped. */
export function stopSync() {
  user = null;
  if (timer) { clearTimeout(timer); timer = null; }
  clearTimeout(readyTimer);
  ready.clear();
  runAgain = false;
  mustRun = false;
  setState({ status: "off", at: null, message: "", failed: [], offers: [] });
}

/* The account was deleted. Nothing on this device is in an account any
   more, so the bookkeeping that says otherwise goes. The base goes with
   it, which makes every total this device shows its own: if the person
   signs up again, all of it is there to add. */
export function forgetAccount(accountId) {
  const list = getProfiles();
  const gone = new Set();
  for (let i = 0; i < list.length; i++) {
    const s = list[i] && list[i].sync;
    if (s && s.account === accountId) { gone.add(list[i].id); const { sync, ...rest } = list[i]; list[i] = rest; }
  }
  if (gone.size) {
    selfSaving = true;
    let saved = false;
    try { saved = saveProfiles(list); } finally { selfSaving = false; }
    /* The account is already gone on the server, so its link comes off
       the bookkeeping below either way. A refused write means the profile
       still names the deleted account on disk; say so. */
    if (!saved) setState({ status: "error", message: "The account was deleted, but this browser has no room left to clear its link from your profiles. The link is still stored on this device." });
  }
  // Only this account's pending uploads go; another account signed in
  // on this browser keeps its own.
  const dirty = readDirty();
  for (const id of Object.keys(dirty)) if (gone.has(id)) delete dirty[id];
  writeJson(KEY_SYNC_DIRTY, dirty, !Object.keys(dirty).length);
  const rest = readDeletes().filter((d) => d.account !== accountId);
  writeJson(KEY_SYNC_DELETES, rest, !rest.length);
  writeJson(KEY_SYNC_AT, null, true);
  if (heldManifest(accountId)) writeJson(KEY_SYNC_MANIFEST, null, true);
  /* The account's own things stay on the device, in no account. */
  forgetKeepAccount(accountId);
  stopSync();
}
