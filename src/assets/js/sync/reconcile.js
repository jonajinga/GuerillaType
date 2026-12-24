/* Deciding what should happen to each profile, before anything happens.

   Sync has a browser's profiles on one side and an account's on the
   other, and most of the ways it could go wrong are decisions rather than
   arithmetic: uploading somebody's practice history into the wrong
   account, quietly fusing two people's work, bringing back a profile that
   was deleted on purpose, or deleting one that was not. So the decisions
   are made here, as a plan, by a pure function that touches nothing. The
   engine carries the plan out; the tests in scripts/check-sync-reconcile
   read it.

   The rules, and the reason for each:

   - EACH PROFILE JOINS THE ACCOUNT ON SIGN-IN, UNLESS IT IS KEPT HERE.
     The owner's decision of 15 November 2026 (release 41c, 41c.1): a
     profile that has never been in this account joins it when its owner
     signs in, and the Account page has one switch per profile, off for
     "On this device only" (sync.mode "local"). It used to be asked about
     first ("ask"). A profile in ANOTHER account is still never touched.

   - NOTHING IS DESTROYED BY INFERENCE. A profile that used to be in the
     account and is no longer listed is uploaded again, not removed: the
     server might have lost it. The only thing that removes a local
     profile is an explicit record that it was DELETED (a tombstone) that
     is newer than everything in the local copy. A profile switched to
     "On this device only" on another device leaves a tombstone marked
     `kept`, and that removes nothing: the copy here stays, on this
     device only ("leave").

   - AN UNTOUCHED DEFAULT GIVES WAY. Every browser makes a "Default"
     profile on its first visit. On a second device that profile is empty
     and the account already has the person's real one; keeping both would
     leave them with two profiles and their first session in the wrong
     one. An empty local profile that was never in the account is
     discarded when the account has profiles to offer. Empty is checked
     against everything a person could have done, not just sessions.

   - A DEFAULT WITH WORK IN IT IS OFFERED A JOIN, NOT UPLOADED AS A
     SECOND PROFILE. The Default of a new device is not empty if the
     person typed one run in it before signing in, and it would then
     join the account beside the profile they already have, with their
     work split in two. When such a profile (never in this account,
     never declined, still named "Default" and never renamed) meets an
     account that has another profile, the plan is "offer-join": ask
     whether to fold it into the profile used last. Nothing is uploaded
     or removed until the person answers; the profile stays as it is.
     "Keep both" is recorded on the profile (sync.joinDeclined) and it
     then joins the account as it always did. A renamed one is the
     person's own profile and is never asked about.

   - THE SAME ID IS THE SAME PROFILE. Ids are UUIDs minted once. A local
     profile whose id is in the account is that profile, however it got
     here (a restored backup, a second sign-in), and it syncs. */

const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const str = (v) => (typeof v === "string" ? v : "");

/* Has anyone done anything in this profile? Deliberately broad: it is
   what decides whether a profile may be thrown away. */
export function isEmptyProfile(p) {
  if (!p || typeof p !== "object") return true;
  const lt = obj(p.lifetime);
  if ((lt.sessions || 0) > 0 || arr(p.sessions).length) return false;
  if (Object.keys(obj(p.storiesDone)).length || Object.keys(obj(p.courseUnits)).length) return false;
  if (Object.keys(obj(p.lessonBests)).length || arr(p.lessonResults).length) return false;
  if (Object.keys(obj(p.testBests)).length || Object.keys(obj(p.challengeBests)).length) return false;
  if (Object.keys(obj(p.missedWords)).length || Object.keys(obj(p.perKey)).length) return false;
  if (arr(p.collections).length || arr(obj(p.preferences).customThemes).length) return false;
  /* Social-lite (M9): a favourite quote, a rating, a saved preset or a
     choice of result tags is something a person did. */
  if (arr(p.favorites).length || Object.keys(obj(p.ratings)).length || arr(p.itemFavorites).length || Object.keys(obj(p.itemRatings)).length || Object.keys(obj(p.presets)).length || Object.keys(obj(p.tagDefs)).length) return false;
  /* A pin (release 43) is something a person did too. */
  if (Object.keys(obj(p.pins)).length) return false;
  for (const bp of Object.values(obj(p.bookProgress))) if (bp && Object.keys(obj(bp.typed)).length) return false;
  for (const kind of Object.values(obj(p.corpusProgress))) if (Object.keys(obj(kind)).length) return false;
  /* A place kept in a text, or a read mark (engine/reading.js): reading
     is something a person did, as typing is. */
  if (Object.keys(obj(p.reading)).length) return false;
  /* A Wikipedia article opened (wikipedia/store.js). */
  if (Object.keys(obj(p.wikipedia)).length) return false;
  /* Games. game-boot.js writes the top-level counters; the other nine
     game pages (snake, tetris, hangman, memory, race, storm, boss,
     bigrams, story) write only gameStats.byMode[mode]. Reading only
     the top level called a profile with a Snake high score 'empty',
     and sign-in on a second device threw it away. */
  const gs = obj(p.gameStats);
  if ((gs.rounds || 0) > 0 || (gs.highScore || 0) > 0 || (gs.totalCaught || 0) > 0 || (gs.bestStreak || 0) > 0) return false;
  for (const m of Object.values(obj(gs.byMode))) {
    if (m && ((m.rounds || 0) > 0 || (m.highScore || 0) > 0 || (m.totalCaught || 0) > 0 || m.lastPlayedAt)) return false;
  }
  // Anything recorded at all: achievements, and the activity and
  // timing maps a run or a game leaves behind.
  if (arr(p.achievements).length) return false;
  for (const f of ["daily", "hourly", "perBigram", "perTrigram", "perFinger", "perCharDetail"]) {
    if (Object.keys(obj(p[f])).length) return false;
  }
  // Renaming it or changing a setting is something a person did.
  if (p.nameAt || Object.keys(obj(p.settingsAt)).length || Object.keys(obj(p.preferencesAt)).length) return false;
  return true;
}

/* The latest moment anything happened in this profile, as an ISO time.
   Compared against a deletion to decide whether the local copy holds
   work the deletion did not know about. */
export function lastActivity(p) {
  let t = "";
  const later = (v) => { if (str(v) > t) t = str(v); };
  for (const s of arr(p && p.sessions)) later(s && s.at);
  later(p && p.modelAt);
  later(p && p.nameAt);
  later(p && p.collectionsAt);
  for (const m of [obj(p && p.settingsAt), obj(p && p.preferencesAt), obj(p && p.resets)]) for (const v of Object.values(m)) later(v);
  for (const m of [obj(p && p.lessonBests), obj(p && p.testBests), obj(p && p.challengeBests)]) for (const v of Object.values(m)) later(v && v.at);
  for (const bp of Object.values(obj(p && p.bookProgress))) for (const v of Object.values(obj(bp && bp.typed))) later(v && v.at);
  for (const kind of Object.values(obj(p && p.corpusProgress))) for (const v of Object.values(obj(kind))) later(v && v.at);
  for (const v of Object.values(obj(p && p.reading))) later(v && v.at);
  for (const v of Object.values(obj(p && p.wikipedia))) later(v && v.at);
  // A game played after a deletion is newer work too.
  for (const m of Object.values(obj(obj(p && p.gameStats).byMode))) later(m && m.lastPlayedAt);
  for (const r of arr(p && p.lessonResults)) later(r && r.at);
  // Social-lite (M9): each of these carries the time it was chosen.
  for (const s of arr(p && p.sessions)) { later(s && s.tagsAt); later(s && s.noteAt); }
  for (const f of [...arr(p && p.favorites), ...arr(p && p.itemFavorites)]) later(f && f.at);
  for (const m of [obj(p && p.ratings), obj(p && p.itemRatings), obj(p && p.presets), obj(p && p.tagDefs), obj(p && p.pins)]) for (const v of Object.values(m)) later(v && v.at);
  return t || str(p && p.createdAt);
}

/* Does this local profile belong to THIS account already? */
const inThisAccount = (p, userId) => {
  const s = obj(p && p.sync);
  return s.mode === "account" && s.account === userId;
};

/* Could this profile be offered a join? Still the Default a browser
   makes (never renamed), never in this account, and not already
   answered with "Keep both". The caller has checked it is not empty. */
function isJoinable(p) {
  const s = obj(p.sync);
  return p.name === "Default" && !p.nameAt && !s.joinDeclined && !s.joinedAt;
}

/* The account's profile with the latest activity, other than `p`: for a
   profile not here, the latest time any device listed for it; for one
   already here, lastActivity(). "" when the account has none. */
function latestAccountProfile(p, locals, remoteById, adoptable, userId) {
  const cands = [];
  for (const r of adoptable) cands.push({ id: r.id, at: arr(r.devices).reduce((t, d) => (d && str(d.updatedAt) > t ? str(d.updatedAt) : t), "") });
  for (const q of arr(locals)) {
    if (q && q !== p && q.id && inThisAccount(q, userId) && remoteById.has(q.id)) cands.push({ id: q.id, at: lastActivity(q) });
  }
  cands.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : a.id < b.id ? -1 : 1));
  return cands.length ? cands[0].id : "";
}

/* Has another device changed since this device last folded it in? */
function othersChanged(local, remote, deviceId) {
  const seen = obj(obj(local.sync).seen);
  const others = arr(remote.devices).filter((d) => d && d.deviceId !== deviceId);
  if (others.length !== Object.keys(seen).length) return true;
  return others.some((d) => seen[d.deviceId] !== d.updatedAt);
}

/* locals:   the browser's profiles
   manifest: { profiles: [{ id, name, devices: [{ deviceId, updatedAt }] }], deleted: [{ id, deletedAt }] }
   ctx:      { userId, deviceId, dirty: [profile ids with changes not uploaded] }

   Returns one step per profile:
     { action: "sync",          id, pull, push }      in the account and here
     { action: "adopt",         id, name }            in the account, not here
     { action: "upload",        id, resurrect? }      here, belongs in the account, not there yet
     { action: "keep-local",    id }                  the person said to keep it on this device
     { action: "leave",         id, deletedAt }       kept on another device only: the copy here stays, here only
     { action: "discard-empty", id }                  an untouched Default giving way
     { action: "offer-join",    id, into }            a Default with work in it, asked about: join it into profile `into`
     { action: "drop-deleted",  id, deletedAt }       deleted elsewhere, nothing newer here
     { action: "other-account", id }                  bound to another account: left alone
*/
export function planSync(locals, manifest, ctx) {
  const userId = ctx.userId, deviceId = ctx.deviceId;
  const dirty = new Set(arr(ctx.dirty));
  const remoteById = new Map(arr(manifest && manifest.profiles).filter((r) => r && r.id).map((r) => [r.id, r]));
  const deletedAt = new Map(arr(manifest && manifest.deleted).filter((d) => d && d.id).map((d) => [d.id, str(d.deletedAt)]));
  const keptElsewhere = new Set(arr(manifest && manifest.deleted).filter((d) => d && d.id && d.kept === true).map((d) => d.id));
  const localIds = new Set(arr(locals).filter((p) => p && p.id).map((p) => p.id));
  // What the account can offer this browser that it does not have.
  const adoptable = [...remoteById.values()].filter((r) => !localIds.has(r.id));

  const steps = [];
  for (const p of arr(locals)) {
    if (!p || typeof p !== "object" || !p.id) continue;
    const mode = obj(p.sync).mode;
    const mine = inThisAccount(p, userId);
    const remote = remoteById.get(p.id);

    if (mode === "local") { steps.push({ action: "keep-local", id: p.id }); continue; }

    /* Bound to a different account: another person's profile on a
       shared browser. It is never uploaded here, never folded, never
       rebound, never offered and never discarded, even if this account
       happens to list the same id. Treating it as unbound let two
       accounts swap it back and forth, each upload carrying the other
       person's runs. */
    if (mode === "account" && typeof obj(p.sync).account === "string" && obj(p.sync).account !== userId) {
      steps.push({ action: "other-account", id: p.id });
      continue;
    }

    if (remote) {
      const ownListed = arr(remote.devices).some((d) => d && d.deviceId === deviceId);
      steps.push({
        action: "sync", id: p.id,
        pull: othersChanged(p, remote, deviceId),
        push: dirty.has(p.id) || !ownListed || !mine,
      });
      continue;
    }

    const tomb = deletedAt.get(p.id);
    if (tomb && mine && keptElsewhere.has(p.id)) {
      /* Kept on another device only. Switched on again here AFTER that
         (joinedAt), it goes back into the account; otherwise the copy
         here stays, on this device only. Typing in it is not a reason to
         put it back: somebody chose to take it out. */
      const joinedAt = str(obj(p.sync).joinedAt);
      if (joinedAt > tomb) steps.push({ action: "upload", id: p.id, resurrect: true });
      else steps.push({ action: "leave", id: p.id, deletedAt: tomb });
      continue;
    }
    if (tomb && mine) {
      // Deleted on another device. Whatever was typed here AFTER that is
      // newer than the decision to delete, so it wins; otherwise the
      // deletion does. Being ADDED to the account after the deletion is
      // newer too: somebody restored a backup of a profile they once
      // deleted and said yes to adding it, and that yes must not be
      // answered by deleting it again.
      const joinedAt = str(obj(p.sync).joinedAt);
      if (lastActivity(p) > tomb || joinedAt > tomb) steps.push({ action: "upload", id: p.id, resurrect: true });
      else steps.push({ action: "drop-deleted", id: p.id, deletedAt: tomb });
      continue;
    }

    if (mine) {
      // Was in the account, is not listed, and nobody deleted it. Put it
      // back: an account that lost a profile must not cost the copy here.
      steps.push({ action: "upload", id: p.id });
      continue;
    }

    if (isEmptyProfile(p)) {
      /* Gives way when the account has profiles this browser is about to
         adopt, or already holds. Without the second case, a Default made
         after the account's profiles had arrived (the last profile
         deleted, say) lingered as an extra empty profile on the device. */
      const accountHere = arr(locals).some((q) => q && q !== p && inThisAccount(q, userId) && remoteById.has(q.id));
      if (adoptable.length || accountHere) steps.push({ action: "discard-empty", id: p.id });
      // An empty profile and an empty account: it becomes the account's
      // first profile, so the next device has something to adopt.
      else steps.push({ action: "upload", id: p.id, ...(tomb ? { resurrect: true } : {}) });
      continue;
    }

    /* A Default with work in it, on an account that has profiles: ask. */
    if (!tomb && isJoinable(p)) {
      const into = latestAccountProfile(p, locals, remoteById, adoptable, userId);
      if (into) { steps.push({ action: "offer-join", id: p.id, into }); continue; }
    }

    /* Work that has never been in this account joins it (41c.1). */
    steps.push({ action: "upload", id: p.id, ...(tomb ? { resurrect: true } : {}) });
  }

  for (const r of adoptable) steps.push({ action: "adopt", id: r.id, name: str(r.name) });
  return steps;
}

/* A sentence for the Account card. Says what did NOT happen when
   something failed, because "synced" with one profile silently left
   behind is worse than no message. "Everything is up to date" only when
   it is: not when something could not be synced. */
export function describeSync(result) {
  const r = obj(result);
  const failed = arr(r.failed).length;
  const parts = [];
  if (r.adopted) parts.push(`${r.adopted} profile${r.adopted === 1 ? "" : "s"} brought to this device`);
  if (r.uploaded) parts.push(`${r.uploaded} uploaded`);
  if (r.merged) parts.push(`${r.merged} updated from your other devices`);
  if (r.dropped) parts.push(`${r.dropped} removed because ${r.dropped === 1 ? "it was" : "they were"} deleted on another device`);
  if (r.left) parts.push(`${r.left} now on this device only, as chosen on another device`);
  const said = [];
  if (parts.length) said.push(parts.join(", ") + ".");
  else if (!failed) said.push("Everything is up to date.");
  if (failed) said.push(`${failed} could not be synced and will be tried again; nothing was lost.`);
  const msg = said.join(" ");
  return msg.charAt(0).toUpperCase() + msg.slice(1);
}
