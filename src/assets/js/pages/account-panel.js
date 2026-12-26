/* The account's pages under You: /you/account/, its Passkeys page,
   /you/friends/people/ and /you/page/ (plans/quiet.md, the profiles
   board; the lists of Friends are on People since release 39).
   Until the quiet redesign all of it was one Account card on Settings;
   every control kept its id, and this file wires whichever of them the
   page holds, so each page mounts the parts it has and nothing else.

   Sign-in is optional here and always will be. Anonymous typing is the
   whole product, not a trial of it, so these pages never block anything:
   they reflect state and offer the choice.

   pages/you-boot.js mounts this on the You pages. settings-boot.js
   still imports it when the short Account group is in Settings: there
   it only sends an address to a control that moved (MOVED, below) on
   to the control's new page. The markup is only in builds that were
   given an API origin.

   Nothing in this file calls Analytics, on purpose. The privacy page says
   signing in does not change what analytics sees, and the simplest way to
   keep an account and a page view from ever being joined up is for the
   account code to emit no events at all. */

import { speaks } from "../social/speaks.js";
import { personCheck } from "../util/person-check.js";
import { bootAccount, getAccount, onAccountChange, adopt, forgetLocally, loadSync, loadPublisher } from "../account.js";
import { getProfiles, getActiveId, getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { showOf, MAX_PINNED, MAX_FAV_MODS } from "../engine/public-summary.js";
import { showWornOn } from "../social/worn.js";
import { KEY_PUBLIC } from "../storage.js";
import {
  beginLogin, logout as apiLogout, logoutAll as apiLogoutAll,
  requestEmailLink, rerollHandle, deleteAccount, getMyPublic,
} from "../net/api.js";
import { $, toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { setProfileShare } from "../share/profile-share.js";
import { passkeysSupported, signInWithPasskey, addPasskey, listPasskeys, removePasskey } from "../auth/passkey.js";
import { getMe } from "../net/api.js";
import { icon } from "../util/icons.js";
import { discNode, fillDisc } from "../social/person.js";
import { setCodename } from "../social/rank-tag.js";

/* Where each id of the old Account card lives now. An address such as
   /settings/#sync-now is in bookmarks, in the search and in other pages;
   on /settings/ it is sent on to the same id on its new page
   (scripts/lib/anchors/settings-ids.json lists each as an alias). */
const MOVED = [
  [/^(account-passkeys|passkeys-(status|list|about)|passkey-add)$/, "/you/account/passkeys/"],
  [/^(account-public|account-public-.+)$/, "/you/page/"],
  /* The lists moved one level down, to People, in release 39 (F1). */
  [/^(account-friends|friends-(add-form|add-handle|add|status|following|followers|blocked)(-h|-count)?)$/, "/you/friends/people/"],
  [/^(account-(error|status|signed-out|signed-in|devlink|handle|email|providers|reroll|delete|offline|sync)|signin-.+|signout|signout-all|sync-(status|asks|now|profiles))$/, "/you/account/"],
];
function sendOn() {
  if (!location.pathname.startsWith("/settings/")) return;
  const params = new URLSearchParams(location.search);
  /* The account service sends a failed sign-in back to /settings/ with
     the reason; the sign-in page is the one that explains it. */
  if (params.get("auth_error")) { location.replace("/you/account/?auth_error=" + encodeURIComponent(params.get("auth_error"))); return; }
  const id = decodeURIComponent(location.hash.slice(1));
  const to = id && MOVED.find(([re]) => re.test(id));
  if (to) location.replace(to[1] + "#" + id);
}

/* Back where you were (release 106). The header's Sign in, and every
   other way into this page, may carry ?from=<a path of this site>; each
   way of signing in then ends there instead of here. Only a path of this
   site is taken: one slash, no scheme, no host, no control character,
   and never this page or a page of the account service. */
export function returnPath(search = location.search) {
  let raw = "";
  try { raw = new URLSearchParams(search).get("from") || ""; } catch { return ""; }
  if (!raw || raw.length > 512 || !raw.startsWith("/") || raw.startsWith("//")) return "";
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return "";
  let u;
  try { u = new URL(raw, "https://x.invalid"); } catch { return ""; }
  if (u.origin !== "https://x.invalid") return "";
  if (/^\/(you\/account\/|api\/|auth\/)/.test(u.pathname)) return "";
  return u.pathname + u.search + u.hash;
}

/* Called by pages/you-boot.js on a You page, and by settings-boot.js
   each time the settings markup is wired: once on /settings/, and each
   time the Settings dialog opens; `signal` ends what this listens to
   when the dialog closes. A You page is mounted once. */
const mounted = new WeakSet();
export function mountAccountPanel({ signal } = {}) {
const card = $("[data-account-root]");
if (!card) { if ($("#account-card")) sendOn(); return; }
if (mounted.has(card)) return;
mounted.add(card);
{
  const signedOut = $("#account-signed-out");
  const signedIn = $("#account-signed-in");
  const errBox = $("#account-error");
  const statusBox = $("#account-status");
  /* Listen on a control this page may not hold. */
  const listen = (sel, ev, fn) => { const el = typeof sel === "string" ? $(sel) : sel; if (el) el.addEventListener(ev, fn, { signal }); return el; };

  const showError = (msg) => { errBox.textContent = msg; errBox.hidden = !msg; if (msg) statusBox.hidden = true; };
  const showStatus = (msg) => { statusBox.textContent = msg; statusBox.hidden = !msg; if (msg) errBox.hidden = true; };

  /* The ways this account signs in: a row for each, In use or Not in use. */
  function paintProviders(list) {
    const used = new Set(list || []);
    for (const row of card.querySelectorAll("[data-provider]")) {
      const st = row.querySelector("[data-provider-state]");
      if (st) st.textContent = used.has(row.dataset.provider) ? "In use" : "Not in use";
    }
  }

  let offline = false;

  /* ---- passkeys (release 28; auth/passkey.js) ----
     Offered only where the browser supports them. Signing in asks for
     no name; adding one needs a session. */
  const canPasskey = passkeysSupported();
  if (canPasskey) for (const el of card.querySelectorAll("[data-needs-passkey]")) el.hidden = false;
  const pkStatus = $("#passkeys-status");
  const pkList = $("#passkeys-list");
  const pkAdd = $("#passkey-add");
  const pkSignIn = $("#signin-passkey");
  const day = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); };
  const pkCount = card.querySelector("[data-passkey-count]");
  let pkFor = null;
  function paintPasskeys(reply) {
    const list = (reply && reply.passkeys) || [];
    const max = (reply && reply.max) || 0;
    /* On Account, the row to the Passkeys page says how many there are. */
    if (pkCount) pkCount.textContent = String(list.length);
    if (!pkList) return;
    pkList.textContent = "";
    for (const p of list) {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "glist__row";
      const what = document.createElement("span");
      what.className = "glist__label";
      const name = document.createElement("strong");
      name.textContent = p.name;
      const used = p.lastUsedAt ? `last used ${day(p.lastUsedAt)}` : "not used yet";
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.textContent = `Added ${day(p.createdAt)} · ${used}`;
      what.append(name, sub);
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn--small";
      rm.textContent = "Remove";
      rm.dataset.passkeyRemove = p.id;
      rm.setAttribute("aria-label", `Remove the passkey ${p.name}, added ${day(p.createdAt)}`);
      row.append(what, rm);
      li.append(row);
      pkList.append(li);
    }
    pkList.hidden = !list.length;
    pkStatus.textContent = !list.length
      ? (canPasskey ? "No passkeys yet." : "No passkeys yet. This browser cannot add one.")
      : `${list.length} of ${max} ${max === 1 ? "passkey" : "passkeys"}.`;
    if (pkAdd) pkAdd.disabled = max > 0 && list.length >= max;
  }
  async function loadPasskeys(session) {
    const id = session && session.user && session.user.id;
    if (!id || pkFor === id || !(pkList || pkCount)) return;
    pkFor = id;
    if (pkStatus) pkStatus.textContent = "Checking your passkeys\u2026";
    try { paintPasskeys(await listPasskeys()); } catch (e) {
      pkFor = null;
      if (pkStatus) pkStatus.textContent = e && e.offline ? "The service could not be reached. Check your connection and try again." : "This did not load. Check your connection and try again.";
    }
  }
  if (pkAdd) pkAdd.addEventListener("click", async () => {
    pkAdd.disabled = true;
    try {
      paintPasskeys(await addPasskey());
      showStatus("The passkey is added.");
    } catch (e) {
      if (!(e && e.cancelled)) showError(explain(e, "That did not work. Try again."));
    } finally {
      pkAdd.disabled = false;
      if (pkFor) listPasskeys().then(paintPasskeys).catch(() => {});
    }
  }, { signal });
  if (pkList) pkList.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-passkey-remove]");
    if (!btn) return;
    const name = btn.parentNode.querySelector("strong").textContent;
    const ok = await confirmModal({
      title: "Remove this passkey?",
      message: `Removes the passkey ${name} from your account for good. It will no longer sign you in. Your device may still list it; delete it there too. Your other ways of signing in are not affected.`,
      confirmLabel: "Remove passkey",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    try {
      paintPasskeys(await removePasskey(btn.dataset.passkeyRemove));
      showStatus("The passkey is removed.");
      pkStatus.focus();
    } catch (e) {
      showError(explain(e, "That did not work. Try again."));
    }
  }, { signal });
  if (pkSignIn) pkSignIn.addEventListener("click", async () => {
    pkSignIn.disabled = true;
    try {
      await signInWithPasskey();
      const me = await getMe({ quiet: true });
      offline = false;
      adopt(me.user, me.expiresAt, { fresh: true });
      const back = returnPath();
      if (back) { location.assign(back); return; }
      paint(getAccount());
      showStatus("You are signed in.");
    } catch (e) {
      if (!(e && e.cancelled)) showError(explain(e, "The passkey could not sign you in. Try again."));
    } finally {
      pkSignIn.disabled = false;
    }
  }, { signal });


  let placesAsked = false;
  function paint(session) {
    const on = !!(session && session.user);
    signedIn.hidden = !on;
    signedOut.hidden = on;
    if (!on) { pkFor = null; return; }
    paintHandle(session);
    loadPasskeys(session);
    if (!placesAsked && $("#places-away")) { placesAsked = true; import("./places-away.js").then((m) => m.paintPlacesAway()).catch(() => {}); }
    paintProviders(session.user.providers);
    // Be honest when this is a cached session the server has not just
    // confirmed.
    const note = $("#account-offline");
    if (!note) return;
    note.hidden = !offline;
    note.textContent = offline ? "The service could not be reached. Check your connection and try again." : "";
  }

  /* The API bounces a failed sign-in back as ?auth_error=<reason> rather
     than drawing its own error page, so the message is in this site's
     voice and on the page the person was already using. */
  const AUTH_ERRORS = {
    email_unverified: "That account has no verified email address. Verify it with the provider, then try again.",
    expired_state: "That sign-in took too long, or was started in a different browser. Try again.",
    state_mismatch: "That sign-in took too long, or was started in a different browser. Try again.",
    missing_code: "The provider did not complete the sign-in. Try again.",
    no_account: "No account uses that way of signing in. Try another, or press Create an account.",
    expired_link: "That sign-in link has expired or was already used. Ask for a new one below.",
  };
  {
    const params = new URLSearchParams(location.search);
    const reason = params.get("auth_error");
    if (reason) {
      showError(AUTH_ERRORS[reason] || "Sign-in did not complete. Try again.");
      // Strip it so a refresh does not replay the error.
      params.delete("auth_error");
      const q = params.toString();
      try { history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash); } catch {}
    }
  }

  /* What a failed request means to the person looking at this card. */
  function explain(e, fallback) {
    if (e && e.offline) return "The service could not be reached. Check your connection and try again.";
    if (e && e.status === 429) return "Too many attempts. Wait a minute, then try again.";
    return (e && e.message) || fallback;
  }

  /* ---- sync ----
     The engine is loaded by account.js the moment somebody is signed in;
     this card reflects what it says and relays Sync now. Under it,
     "Profiles in your account": one switch per profile on this device,
     the one place a profile is kept on this device only (release 41c,
     41c.1). Each profile joins the account when its owner signs in; off
     takes it out of the account, and its copy here stays. */
  const syncStatus = $("#sync-status");
  const syncProfiles = $("#sync-profiles");
  const syncProfilesGroup = $("#sync-profiles-group");
  const syncNowBtn = $("#sync-now");
  let engine = null;

  function timeOf(iso) {
    try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch { return ""; }
  }
  function paintSync(st) {
    if (!st || !syncStatus) return;
    syncNowBtn.disabled = st.status === "syncing";
    const lines = {
      idle: "Checking your account\u2026",
      syncing: "Syncing\u2026",
      ok: st.at ? `Synced at ${timeOf(st.at)}. ${st.message}` : st.message,
      partial: st.message,
      offline: st.message,
      error: st.message,
      off: "",
    };
    syncStatus.textContent = lines[st.status] || st.message || "";
    paintOffers(st);
    paintProfiles();
  }
  /* Release 298: a Default with work in it, on a device where the account
     already has profiles. One plain question per profile, with real
     buttons; the answer is the engine's (joinOffer, keepBoth). Rebuilt
     only when the questions change, so a sync underneath never takes a
     button from a keyboard user. */
  const syncOffers = $("#sync-offers");
  const syncOffersGroup = $("#sync-offers-group");
  let offersDrawn = null;
  const runsWord = (n) => `${n} ${n === 1 ? "run" : "runs"}`;
  function paintOffers(st) {
    if (!syncOffers) return;
    const offers = engine && st && Array.isArray(st.offers) ? st.offers : [];
    const drawn = JSON.stringify(offers);
    if (drawn === offersDrawn) return;
    offersDrawn = drawn;
    if (syncOffersGroup) syncOffersGroup.hidden = !offers.length;
    const active = document.activeElement;
    const hadFocus = syncOffers.contains(active);
    syncOffers.textContent = "";
    for (const o of offers) {
      const li = document.createElement("li");
      const row = document.createElement("div");
      row.className = "glist__row glist__row--offer";
      const lab = document.createElement("span");
      lab.className = "glist__label";
      lab.textContent = `This device has a profile named Default with ${runsWord(o.runs)}. Join them into ${o.intoName === "Default" ? "your account's profile named Default" : o.intoName}?`;
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.setAttribute("role", "status");
      lab.append(sub);
      const btns = document.createElement("span");
      btns.className = "glist__actions";
      const join = document.createElement("button");
      join.type = "button";
      join.className = "btn btn--small btn--primary";
      join.textContent = "Join";
      const keep = document.createElement("button");
      keep.type = "button";
      keep.className = "btn btn--small";
      keep.textContent = "Keep both";
      btns.append(join, keep);
      row.append(lab, btns);
      li.append(row);
      syncOffers.append(li);
      const busy = (on) => { join.disabled = on; keep.disabled = on; };
      join.addEventListener("click", () => {
        if (!engine) return;
        busy(true);
        engine.joinOffer(o.id, o.into).then((r) => {
          if (r && r.ok) { sub.textContent = ""; paintProfiles(); }
          else { busy(false); sub.textContent = (r && r.message) || "That did not work. Try again."; }
        });
      });
      keep.addEventListener("click", () => {
        if (!engine) return;
        busy(true);
        engine.keepBoth(o.id).then((r) => {
          if (r && r.ok) { sub.textContent = ""; paintProfiles(); }
          else { busy(false); sub.textContent = (r && r.message) || "That did not work. Try again."; }
        });
      });
    }
    /* When the question goes away, focus must not fall to the page. */
    if (hadFocus && !syncOffers.contains(document.activeElement) && syncStatus) syncStatus.focus();
  }
  /* One row per profile on this device, but not one that is in another
     person's account on this browser: it can never be switched into this
     one (sync/reconcile.js, "other-account").

     Rebuilt only when what it lists has changed, so a sync running
     underneath never takes the switch from under a keyboard user's
     focus; when a rebuild does (a profile was deleted on this page),
     focus goes to the same profile's switch if it is still listed, then
     to the row that took its place, then to the sync status line. */
  let rowsDrawn = null;
  function paintProfiles() {
    if (!syncProfiles) return;
    const me = getAccount();
    const uid = me && me.user && me.user.id;
    const rows = getProfiles()
      .filter((p) => p && p.id && !(p.sync && p.sync.mode === "account" && p.sync.account && p.sync.account !== uid))
      .map((p) => ({ id: p.id, name: p.name || "Default", on: !(p.sync && p.sync.mode === "local") }));
    if (syncProfilesGroup) syncProfilesGroup.hidden = !uid || !rows.length;
    const drawn = JSON.stringify(rows) + "|" + !!engine;
    if (drawn === rowsDrawn) return;
    rowsDrawn = drawn;
    const active = document.activeElement;
    const focused = syncProfiles.contains(active) && active.closest("li");
    const want = focused ? { id: focused.dataset.id, index: [...syncProfiles.children].indexOf(focused) } : null;

    syncProfiles.textContent = "";
    for (const r of rows) {
      const li = document.createElement("li");
      li.dataset.id = r.id;
      const row = document.createElement("label");
      row.className = "glist__row";
      const lab = document.createElement("span");
      lab.className = "glist__label";
      lab.textContent = r.name;
      if (!r.on) {
        const sub = document.createElement("span");
        sub.className = "glist__sub";
        sub.textContent = "On this device only";
        lab.append(sub);
      }
      const sw = document.createElement("span");
      sw.className = "switch";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = r.on;
      input.disabled = !engine;
      input.setAttribute("aria-label", `${r.name} in your account`);
      const track = document.createElement("span");
      track.className = "switch__track";
      sw.append(input, track);
      row.append(lab, sw);
      li.append(row);
      input.addEventListener("change", () => {
        if (!engine) { input.checked = !input.checked; return; }
        engine.decide(r.id, input.checked ? "account" : "local").then(() => paintProfiles());
        // Drawn now, so the row says where the profile is at once.
        rowsDrawn = null;
        paintProfiles();
      });
      syncProfiles.append(li);
    }

    if (!want) return;
    const lis = [...syncProfiles.children];
    const target = lis.find((li) => li.dataset.id === want.id) || lis[Math.min(want.index, lis.length - 1)];
    const input = target && target.querySelector("input");
    if (input) input.focus();
    else if (syncStatus) syncStatus.focus();
  }
  /* Which profiles speak for the account (social/speaks.js), with two or
     more here. Rebuilt only when what it lists has changed, and focus
     stays with the switch that was pressed. */
  let speaksDrawn = "";
  async function paintSpeaks() {
    const box = $("#speaks"), ul = $("#speaks-profiles");
    if (!box || !ul) return;
    const m = await import("../social/speaks-notice.js");
    const list = m.rows(), drawn = JSON.stringify(list);
    if (drawn === speaksDrawn) return;
    speaksDrawn = drawn;
    const at = ul.contains(document.activeElement) && document.activeElement.closest("li").dataset.id;
    ul.replaceChildren(...list.map((r) => m.switchRow(r)));
    box.hidden = !list.length;
    if (at) { const li = [...ul.children].find((x) => x.dataset.id === at); if (li) li.querySelector("input").focus(); }
    if (list.length && location.hash === "#speaks" && !paintSpeaks.went) { paintSpeaks.went = true; box.scrollIntoView(); }
  }
  for (const ev of ["gt:profiles-saved", "gt:profile-deleted", "gt:profile-added", "gt:speaks", "gt:account"]) window.addEventListener(ev, () => paintSpeaks(), { signal });
  paintSpeaks();
  window.addEventListener("gt:profiles-saved", () => paintProfiles(), { signal });
  window.addEventListener("gt:profile-deleted", () => paintProfiles(), { signal });
  window.addEventListener("gt:profile-added", () => paintProfiles(), { signal });

  /* The sync code is a separate module, fetched the first time somebody
     is signed in. If it cannot be fetched (offline, with this build's
     copy not yet kept), the card used to say "Checking your account..."
     for as long as the page was open, and Sync now did nothing at all.
     It says what happened, and Sync now reloads the page: a module that
     failed to load is remembered as failed by the page that asked for
     it, so asking again from the same page cannot work. */
  const SYNC_UNAVAILABLE = "Sync could not start. Your work is saved on this device. Press Sync now to try again.";
  let syncUnavailable = false;
  function followSync(session) {
    if (!syncStatus) return;
    if (!session) { engine = null; paintSync({ status: "off" }); return; }
    loadSync().then((e) => {
      if (getAccount() !== session || (signal && signal.aborted)) return;
      if (!e) {
        if (!engine) { syncUnavailable = true; paintSync({ status: "error", message: SYNC_UNAVAILABLE }); }
        return;
      }
      if (engine === e) return;
      engine = e;
      /* Opening this page is a reason to look. account.js starts the engine from
         its own import of the same module, and which of the two gets
         there first depends on module load order, so the look happens
         as soon as the engine reports it is running, whenever that is. */
      let looked = false;
      const look = () => {
        if (looked || e.getSyncState().status === "off") return;
        looked = true;
        e.syncNow();
      };
      const off = e.onSyncState((st) => { paintSync(st); look(); });
      if (signal) signal.addEventListener("abort", off);
      paintSync(e.getSyncState());
      look();
    });
  }
  listen(syncNowBtn, "click", () => {
    if (engine) { engine.syncNow(); return; }
    if (syncUnavailable) { syncStatus.textContent = "Reloading…"; location.reload(); }
  });

  /* ---- public profile (M4) ----
     Off unless the person turns it on, here. The switch shows what the
     SERVER says (GET /me/public, asked each time this card is shown
     signed in), not what this browser last remembered: it may have been
     turned off on another device. Until the server has answered, the
     switch is disabled rather than guessed.

     Turning it on publishes the profile that is open now; the
     publisher (sync/publish.js, loaded only once it is on) then
     republishes it after each sync cycle when it changed. Turning it
     off deletes the page on the server. Both wait for the server before
     the switch moves, so it never shows a state that is not true. */
  const pub = {
    toggle: $("#account-public-toggle"),
    status: $("#account-public-status"),
    link: $("#account-public-link"),
    href: $("#account-public-href"),
    actions: $("#account-public-actions"),
    switchBtn: $("#account-public-switch"),
    shareRow: $("#account-public-share-row"),
    share: $("#account-public-share"),
    path: card.querySelector("[data-public-path]"),
    profile: $("#account-public-profile"),
    profileName: card.querySelector("[data-public-profile]"),
  };
  let pubServer = null;      // the last answer from GET /me/public, or null
  /* What the page shows (release 23): the fieldset, filled once. */
  const parts = $("#account-public-parts");
  let partsFilled = false;
  let pubFor = null;         // the session that answer belongs to
  let pubSeq = 0;            // which call to followPublic is the latest
  const pubSay = (msg) => { pub.status.textContent = msg; pub.status.hidden = !msg; };
  const profileName = (id) => {
    const p = getProfiles().find((x) => x && x.id === id);
    return p ? (p.name || "Default") : null;
  };

  /* The handle, on Account. The way to the public page is View your
     page, on Your public page. */
  function paintHandle(session) {
    const el = $("#account-handle");
    if (el) el.textContent = (session && session.user && session.user.handle) || "";
  }

  function paintPublic(session) {
    if (!pub.toggle) return;
    const on = !!(pubServer && pubServer.public);
    /* Kept for the line in you-page.njk that shows the page's rows from
       the first frame next time (release 435). */
    if (pubServer) { try { localStorage.setItem("tt:pub-on", on ? "1" : "0"); } catch {} }
    pub.toggle.checked = on;
    pub.toggle.disabled = !session || !pubServer;
    const handle = (session && session.user && session.user.handle) || (pubServer && pubServer.handle) || "";
    if (on && handle) {
      const path = "/u/" + encodeURIComponent(handle);
      pub.href.href = path;
      pub.path.textContent = path;
      pub.link.hidden = false;
      setProfileShare(pub.share, handle, location.origin + path);
      pub.shareRow.hidden = false;
    } else if (pubServer || !session) {
      /* Before the service has answered, the rows stay as the line in
         you-page.njk left them (release 435). */
      pub.link.hidden = true;
      pub.shareRow.hidden = true;
    }
    const active = getActiveId();
    const shown = on ? pubServer.profileId : null;
    pub.actions.hidden = !(on && shown !== active && profileName(active) && speaks(active) !== "no");
    if (!pub.actions.hidden) pub.switchBtn.querySelector(".glist__label").textContent = `Show “${profileName(active)}” instead`;
    /* Before the service has answered, the parts stay as the line in
       you-page.njk left them, as the two rows above do. */
    let kept = false;
    if (session && !pubServer) { try { kept = localStorage.getItem("tt:pub-on") !== "0"; } catch {} }
    paintParts(on || kept);
    pub.profile.hidden = !on;
    if (on) {
      const name = profileName(shown);
      pub.profileName.textContent = name || "On another device";
      pubSay(name
        ? `Showing the profile “${name}”.`
        : "Showing a profile that is not in this browser.");
    } else if (pubServer) {
      pubSay("");
    }
  }

  /* What the page shows (release 23): a switch for each part, the pins
     and the favorites. Each choice is a preference of the profile, saved
     as Settings saves any, and the page is republished at once. */
  async function fillParts() {
    if (partsFilled) return;
    partsFilled = true;
    const opt = (v, t) => `<option value="${String(v).replace(/"/g, "&quot;")}">${String(t).replace(/[&<]/g, (c) => (c === "&" ? "&amp;" : "&lt;"))}</option>`;
    const [{ ACHIEVEMENTS }, { MODIFIERS }, { REGISTRY }] = await Promise.all([import("../engine/achievements.js"), import("../engine/modifiers.js"), import("../engine/layout-registry.js")]);
    const earned = new Set(((getActive() || {}).achievements) || []);
    const achOpts = opt("", "None") + ACHIEVEMENTS.filter((a) => earned.has(a.id)).map((a) => opt(a.id, a.name)).join("");
    card.querySelectorAll("[data-pub-pin]").forEach((s) => { s.innerHTML = achOpts; });
    for (const s of card.querySelectorAll('[data-pub-fav^="mod"]')) s.innerHTML = opt("", "None") + MODIFIERS.map((m) => opt(m.id, m.name)).join("");
    card.querySelector('[data-pub-fav="layout"]').innerHTML = opt("", "None") + REGISTRY.map((l) => opt(l.id, l.name)).join("");
    let langs = {};
    try { langs = JSON.parse($("#account-public-langs").textContent); } catch {}
    card.querySelector('[data-pub-fav="lang"]').innerHTML = opt("", "None") + Object.entries(langs).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => opt(c, n)).join("");
    try {
      const j = await (await fetch("/data/library-list.json")).json();
      card.querySelector('[data-pub-fav="book"]').innerHTML = opt("", "None") + (j.books || []).slice().sort((a, b) => String(a[1]).localeCompare(String(b[1]))).map((b) => opt(b[0], `${b[1]}, ${b[2]}`)).join("");
    } catch {}
    paintParts(true);
  }
  function paintParts(on) {
    if (!parts) return;
    /* The page's own parts show while it is on; the four switches that
       reach past it always do. */
    for (const li of parts.querySelectorAll("[data-page-only]")) li.hidden = !on;
    const flag = parts.querySelector("[data-page-flag]"), wear = parts.querySelector("[data-page-wear]");
    if (flag) flag.checked = ((getActive() || {}).preferences || {}).codenameFlag !== false;
    if (wear) wear.checked = showWornOn();
    if (!on) { $("#account-public-pins").hidden = $("#account-public-favs").hidden = true; return; }
    if (!partsFilled) { fillParts(); }
    const pr = (getActive() || {}).preferences || {};
    const show = showOf(pr);
    for (const b of parts.querySelectorAll("[data-pub-part]")) b.checked = !!show[b.dataset.pubPart];
    $("#account-public-pins").hidden = !show.achievements;
    $("#account-public-favs").hidden = !show.favorites;
    const pins = Array.isArray(pr.publicPinned) ? pr.publicPinned : [];
    card.querySelectorAll("[data-pub-pin]").forEach((s, i) => { s.value = pins[i] || ""; });
    const f = pr.publicFav && typeof pr.publicFav === "object" ? pr.publicFav : {};
    for (const s of card.querySelectorAll("[data-pub-fav]")) {
      const k = s.dataset.pubFav;
      s.value = /^mod\d$/.test(k) ? ((Array.isArray(f.mods) ? f.mods : [])[Number(k.slice(3))] || "") : (f[k] || "");
    }
    /* The rows that open the pickers say how many are chosen. */
    const chosen = (sel) => [...card.querySelectorAll(sel)].filter((s) => s.value).length;
    const pinsN = card.querySelector("[data-pins-count]"), favsN = card.querySelector("[data-favs-count]");
    if (pinsN) pinsN.textContent = partsFilled ? String(chosen("[data-pub-pin]")) : String(Math.min(pins.length, MAX_PINNED));
    if (favsN) { const n = chosen("[data-pub-fav]"); favsN.textContent = n ? `${n} chosen` : "None"; }
  }
  async function saveParts(e) {
    /* The flag and what the picture wears are the profile's own switches,
       the same as in Your items, sent on their own (social/picture-
       account.js) and no part of the summary. The rating and the season
       honors have scripts of their own. */
    const t = e && e.target;
    if (t && t.matches("#account-rating-toggle, #account-honors-toggle")) return;
    if (t && t.matches("[data-page-wear], [data-page-flag]")) {
      const wear = t.matches("[data-page-wear]");
      const m = await import("../social/my-outfit.js");
      if (!(wear ? m.setShowWorn : m.setCodenameFlag)(t.checked)) { t.checked = !t.checked; showError("Not saved: this browser has no room left for it."); return; }
      pubSay(wear ? (t.checked ? "Others see your picture as you dressed it." : "Others see your picture without what you wear.")
        : t.checked ? "Your codename shows a country flag while you wear one." : "Your codename shows no flag.");
      return;
    }
    const show = {};
    /* Show my room has no switch while Your room is put away
       (site.quarters.shown false; December 20, 2026): keep what the person
       chose, so it is there when the room comes back. */
    if (!parts.querySelector('[data-pub-part="quarters"]')) show.quarters = showOf((getActive() || {}).preferences || {}).quarters;
    for (const b of parts.querySelectorAll("[data-pub-part]")) show[b.dataset.pubPart] = b.checked;
    const pins = [...new Set([...card.querySelectorAll("[data-pub-pin]")].map((s) => s.value).filter(Boolean))].slice(0, MAX_PINNED);
    const fav = {};
    for (const s of card.querySelectorAll("[data-pub-fav]")) if (s.value && !/^mod/.test(s.dataset.pubFav)) fav[s.dataset.pubFav] = s.value;
    fav.mods = [...new Set([...card.querySelectorAll('[data-pub-fav^="mod"]')].map((s) => s.value).filter(Boolean))].slice(0, MAX_FAV_MODS);
    const ok = writePreference("publicShow", show) && writePreference("publicPinned", pins) && writePreference("publicFav", fav);
    if (!ok) { showError("Not saved: this browser has no room left for it."); return; }
    paintParts(true);
    const session = getAccount();
    if (!session) return;
    try {
      const m = await loadPublisher();
      if (m) await m.publishIfChanged(session.user);
      pubSay("Your page now shows what you chose.");
    } catch (e) {
      showError(explain(e, "Your choice is saved, but the page could not be updated yet. It will be at the next sync."));
    }
  }
  /* The switches are in the group; the pins and the favorites are in
     their pickers, which are dialogs beside it. */
  if (parts) for (const el of [parts, $("#page-pins"), $("#page-favs")]) listen(el, "change", saveParts);

  /* The server says it is off (perhaps turned off on another device):
     drop this browser's note that it was on, so no page loads the
     publisher for it. The same record sync/publish.js writePublic()
     keeps, written here so that learning "off" costs no download. */
  function clearPublicHint(accountId) {
    try {
      const cur = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
      const was = !!(cur && cur.account === accountId && cur.on);
      if (!(cur && cur.account === accountId && !cur.on && cur.off)) {
        localStorage.setItem(KEY_PUBLIC, JSON.stringify({ account: accountId, on: false, off: true, profileId: null, sent: null, at: Date.now() }));
      }
      return was;
    } catch { /* a hint, nothing more */ }
    return false;
  }

  async function followPublic(session) {
    if (!pub.toggle) return;
    pubServer = null;
    pubFor = session || null;
    const seq = ++pubSeq;
    paintPublic(session);
    if (!session) { pubSay(""); return; }
    try {
      const server = await getMyPublic();
      if (seq !== pubSeq) return;
      pubServer = server;
      /* On: fetch the publisher, record what the server said, and keep
         the summary current. Turned off: record it without fetching
         anything. Neither, a page never published: it starts on (the
         owner, 23 November 2026), so publish it now, as the switch
         would, unless the person has turned it off meanwhile. */
      if (server.public) {
        const m = await loadPublisher();
        if (m) { m.adoptServerState(session.user, server); m.startPublisher(session.user); }
      } else if (server.off) {
        // It was on here, so account.js has the publisher running on
        // this page already: stop it. (Loading it again costs nothing.)
        if (clearPublicHint(session.user.id)) loadPublisher().then((m) => { if (m) m.stopPublisher(); });
      } else {
        const m = await loadPublisher();
        const now = m ? await m.startByDefault(session.user, server) : null;
        if (seq !== pubSeq) return;
        if (now) pubServer = { ...server, ...now };
        if (m && now && now.public) m.startPublisher(session.user);
      }
    } catch (e) {
      if (seq !== pubSeq) return;
      pubSay(e && e.offline ? "The service could not be reached. Check your connection and try again." : "This did not load. Check your connection and try again.");
    }
    paintPublic(pubFor);
  }

  listen(pub.toggle, "change", async () => {
    const session = getAccount();
    if (!session) return;
    const want = pub.toggle.checked;
    pub.toggle.disabled = true;
    pubSay(want ? "Publishing…" : "Removing your public page…");
    try {
      const m = await loadPublisher();
      if (!m) throw new Error("The page could not load what it needs. Reload and try again.");
      if (want) {
        const active = getActiveId();
        const res = await m.turnOn(session.user, active);
        pubServer = { public: true, handle: res && res.handle, profileId: active };
        showStatus("Your public profile is on.");
      } else {
        await m.turnOff(session.user);
        pubServer = { public: false, handle: pubServer && pubServer.handle };
        showStatus("Your public profile is off. Its page is gone.");
      }
    } catch (e) {
      pub.toggle.checked = !want;
      showError(explain(e, want ? "That did not work. Try again." : "Your public profile could not be turned off. Try again."));
    }
    paintPublic(getAccount());
  });

  listen(pub.switchBtn, "click", async () => {
    const session = getAccount();
    if (!session) return;
    pub.switchBtn.disabled = true;
    try {
      const m = await loadPublisher();
      const active = getActiveId();
      await m.turnOn(session.user, active);
      pubServer = { ...(pubServer || {}), public: true, profileId: active };
      showStatus("Your public profile now shows this profile.");
    } catch (e) {
      showError(explain(e, "That did not work. Try again."));
    } finally {
      pub.switchBtn.disabled = false;
    }
    paintPublic(getAccount());
  });

  /* ---- friends (M9) ----
     Follows and blocks are the only social things the server keeps
     (workers/api/src/social/routes.ts); tags, presets and favourites
     are in the profile. A friend is a mutual follow, which is
     what the leaderboards' friends filter shows.

     The three lists are asked for when this card is shown signed in,
     and again after every change made here, because the server is the
     only one who knows whether someone followed back. Nothing is asked
     signed out: the module that knows these routes (net/social-api.js)
     is not even loaded until there is a session.

     Handles are typed exactly. The input is a lookup and nothing more:
     it is sent once, to the route for that handle, and never stored or
     shown to anybody else. Anything that cannot be a handle (the
     Worker's HANDLE_RE) is refused here, before a request. */
  const fr = {
    form: $("#friends-add-form"),
    input: $("#friends-add-handle"),
    addBtn: $("#friends-add"),
    status: $("#friends-status"),
    following: $("#friends-following"),
    followers: $("#friends-followers"),
    blocked: $("#friends-blocked"),
    counts: { following: $("#friends-following-count"), followers: $("#friends-followers-count"), blocked: $("#friends-blocked-count") },
    more: $("#friends-more"),
  };
  const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
  let frSeq = 0;
  let social = null;
  const loadSocial = () => (social ||= import("../net/social-api.js"));
  /* People holds a status line of its own; Friends has one too, under
     its segmented control (release 203). A page with neither says it as
     a notice. */
  const frSay = (msg) => {
    const el = fr.status || $("#friends-status");
    if (el) { el.textContent = msg; el.hidden = !msg; } else showStatus(msg);
  };

  const FR_ERRORS = {
    not_found: "No account has that codename. Codenames are matched exactly, capitals included.",
    self: "That is your own codename.",
    too_many: "You already follow 100 people, which is the most. Unfollow someone first.",
  };
  const frExplain = (e, fallback) => (e && FR_ERRORS[e.code]) || explain(e, fallback);

  /* The three lists sit behind one segmented control: one shows at a time. */
  const frTabs = [...card.querySelectorAll("[data-friends-tab]")];
  function showList(which) {
    for (const t of frTabs) t.setAttribute("aria-pressed", String(t.dataset.friendsTab === which));
    for (const ul of card.querySelectorAll("[data-friends-list]")) ul.hidden = ul.dataset.friendsList !== which;
  }
  for (const t of frTabs) listen(t, "click", () => showList(t.dataset.friendsTab));

  /* One row (P4): a disc with the handle's first letter, the handle (a
     link to their public page when they have one), "Friend" under it
     for a follow returned, one button, and, where the person can be
     blocked, three dots that open Block and Report. Built with DOM
     calls, never innerHTML: a handle is generated and safe, but this
     page should not have to rely on that. `button` is [label, action,
     fn]; the action names the button for the gates. */
  function frRow(handle, { mutual = false, pub = false, more = false, pic = "", rankNo } = {}, button) {
    const li = document.createElement("li");
    li.className = "friends__row glist__row person";
    li.dataset.handle = handle;
    const what = document.createElement("span");
    what.className = "glist__label";
    let name;
    if (pub) {
      /* The link's target is the whole row; the buttons sit over it. */
      name = document.createElement("a");
      name.href = "/u/" + encodeURIComponent(handle);
      name.classList.add("glist__hit");
    } else {
      name = document.createElement("span");
    }
    name.classList.add("friends__handle");
    /* The rank before the codename, when the service knows it. */
    setCodename(name, handle, rankNo);
    what.append(name);
    what.classList.add("friends__who");
    if (mutual) {
      const tag = document.createElement("span");
      tag.className = "friends__mutual glist__sub";
      tag.textContent = "Friend";
      what.append(tag);
    }
    /* The picture: a friend's always, anyone else's only while their
       public page is on (release 41b; the account service decides). */
    /* The rank and its insignia are before the codename: no patch (release 252). */
    li.append(discNode(handle, "", pic, rankNo, { patch: false }), what);
    const [label, action, fn] = button;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn--small";
    b.textContent = label;
    b.dataset.action = action;
    if (action === "unfollow") { b.setAttribute("aria-pressed", "true"); b.setAttribute("aria-label", `Following ${handle}. Press to unfollow.`); }
    b.addEventListener("click", async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } });
    /* The buttons keep together: where the codename and they do not fit on
       one line, they go under it, whole. */
    const acts = document.createElement("span");
    acts.className = "friends__acts";
    acts.append(b);
    li.append(acts);
    if (more) {
      const m = document.createElement("button");
      m.type = "button";
      m.className = "btn btn--icon friends__more";
      m.dataset.action = "more";
      m.setAttribute("aria-label", `More for ${handle}`);
      m.setAttribute("aria-haspopup", "dialog");
      m.innerHTML = icon("ellipsis");
      m.addEventListener("click", () => openMore(handle, mutual, pic, rankNo));
      acts.append(m);
    }
    return li;
  }
  function frEmpty(ul, text) {
    const li = document.createElement("li");
    li.className = "friends__empty glist__row";
    li.textContent = text;
    ul.append(li);
  }

  /* Behind the three dots: Block, and Report (the contact form). One
     dialog serves every row, so it is told whose it is as it opens. */
  let moreFor = "";
  function openMore(handle, mutual = false, pic = "", rankNo) {
    if (!fr.more) return;
    moreFor = handle;
    /* Duel (release 35, R8) is for a friend, a follow returned. */
    const duel = fr.more.querySelector('[data-action="duel"]');
    if (duel) duel.hidden = !mutual;
    /* Send a phrase (release 39, F4) is for a friend too. */
    const phrase = fr.more.querySelector('[data-action="phrase"]');
    if (phrase) phrase.hidden = !mutual;
    /* Suggest something (release 57, 57.4) is for a friend too. */
    const suggest = fr.more.querySelector('[data-action="suggest"]');
    if (suggest) suggest.hidden = !mutual;
    /* Study partner (release 39, F9) is for a friend too. */
    const partner = fr.more.querySelector('[data-action="partner"]');
    if (partner) partner.hidden = !mutual;
    setCodename(fr.more.querySelector("[data-person-handle]"), handle, rankNo);
    fillDisc(fr.more.querySelector("[data-person-disc]"), handle, pic, rankNo, undefined, { patch: false });
    fr.more.showModal();
  }
  /* Friends (release 203) asks for the sheet of a friend's row by this
     event; People's own rows call openMore directly. */
  listen(document, "gt:friend-more", (ev) => { const d = ev.detail || {}; if (d.handle) openMore(d.handle, !!d.mutual, d.pic || "", d.rankNo); });
  if (fr.more) listen(fr.more.querySelector('[data-action="block"]'), "click", async () => {
    const h = moreFor;
    /* The confirmation is a dialog too, and one never opens over
       another (plans/quiet.md, standard 6): this one closes first. */
    fr.more.close();
    if (h) await block(h);
  });

  /* Duel: the new-duel sheet (release 58), once friends-more has
     closed, with the friend and the Handicap switch, off to begin with;
     Send duel has the account service pick the text and ask the friend,
     and the duel opens here at once, so the one who asked types it
     first. The switch shows only when the service answers for averages
     (GET /duels/average), so an older one offers a plain duel alone. */
  const duelNew = $("#duel-new");
  let duelFor = "";
  async function openDuelSheet(h) {
    if (!h || !duelNew) return;
    duelFor = h;
    const row = $("#duel-new-handicap-row"), sw = $("#duel-new-handicap"), note = $("#duel-new-note");
    $("#duel-new-friend").textContent = h;
    $("#duel-new-who").textContent = h;
    sw.checked = false;
    sw.disabled = false;
    row.hidden = true;
    note.hidden = true;
    $("#duel-new-best").checked = false;
    $("#duel-new-best-row").hidden = true;
    duelNew.showModal();
    try {
      const m = await import("../net/inbox-api.js");
      m.duelsPartTwo().then((ok) => { if (ok && duelFor === h && duelNew.open) $("#duel-new-best-row").hidden = false; });
      await m.getDuelAverage();
      if (duelFor === h && duelNew.open) row.hidden = false;
    } catch { /* an older service: a plain duel only */ }
  }
  if (fr.more) listen(fr.more.querySelector('[data-action="duel"]'), "click", () => {
    const h = moreFor;
    fr.more.close();
    return openDuelSheet(h);
  });
  /* Duel on a friend's row on Friends (release 203): the same sheet. */
  listen(document, "gt:friend-duel", (ev) => { const d = ev.detail || {}; if (d.handle) openDuelSheet(d.handle); });
  if (duelNew) {
    /* A best of three is plain duels (open duels, part two): either
       switch turns the other off. */
    listen($("#duel-new-handicap"), "change", () => {
      const on = $("#duel-new-handicap").checked;
      $("#duel-new-note").hidden = !on;
      if (on) { $("#duel-new-best").checked = false; }
    });
    listen($("#duel-new-best"), "change", () => {
      const on = $("#duel-new-best").checked;
      if (on) { $("#duel-new-handicap").checked = false; $("#duel-new-note").hidden = true; }
    });
    listen($("#duel-new-send"), "click", async () => {
      const h = duelFor;
      const handicap = !$("#duel-new-handicap-row").hidden && $("#duel-new-handicap").checked;
      const best = !$("#duel-new-best-row").hidden && $("#duel-new-best").checked;
      duelNew.close();
      if (!h) return;
      const m = await import("../net/inbox-api.js");
      try {
        let d;
        if (best) d = await m.startBestOfThree(h);
        else if (handicap) {
          const { browserAverage } = await import("../social/my-average.js");
          d = await m.startHandicapDuel(h, browserAverage());
        } else d = await m.startDuel(h);
        location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
      } catch (e) {
        frSay(e && e.code === "open" ? `You already have a duel open with ${h}.`
          : e && e.code === "off" ? `${h} has duels turned off.`
          : m.inboxErrorText(e));
      }
    });
  }

  /* Send a phrase (release 39, F4 and F5): the site's phrases in a
     sheet of their own, opened once friends-more has closed. The list
     is the one the account service checks (social/phrases.js). */
  const phraseSheet = $("#friends-phrase");
  const phraseRows = $("#friends-phrases");
  let phraseFor = "";
  if (phraseSheet && phraseRows && !phraseRows.childElementCount) {
    import("../social/phrases.js").then(({ PHRASES }) => {
      if (phraseRows.childElementCount) return;
      PHRASES.forEach((p, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "glist__row";
        b.dataset.phrase = String(i);
        const label = document.createElement("span");
        label.className = "glist__label";
        label.textContent = p;
        b.append(label);
        listen(b, "click", async () => {
          const h = phraseFor;
          phraseSheet.close();
          if (!h) return;
          const m = await import("../net/inbox-api.js");
          try {
            await m.sendPhrase(h, i);
            frSay(`Sent to ${h}.`);
          } catch (e) {
            frSay(e && e.code === "off" ? `${h} has reactions turned off.` : m.inboxErrorText(e));
          }
        });
        phraseRows.append(b);
      });
    });
  }
  if (fr.more && phraseSheet) listen(fr.more.querySelector('[data-action="phrase"]'), "click", () => {
    phraseFor = moreFor;
    fr.more.close();
    if (phraseFor) phraseSheet.showModal();
  });
  /* Send a phrase on a friend's row on Friends (release 203). */
  listen(document, "gt:friend-phrase", (ev) => {
    const d = ev.detail || {};
    if (!d.handle || !phraseSheet) return;
    phraseFor = d.handle;
    phraseSheet.showModal();
  });

  /* Suggest something (release 57, 57.4): the Library opens, choosing
     for this friend (social/suggest.js); a press on a book sends it. */
  if (fr.more) listen(fr.more.querySelector('[data-action="suggest"]'), "click", async () => {
    const h = moreFor;
    fr.more.close();
    if (!h) return;
    const m = await import("../social/suggest.js");
    if (!m.startChoosing(h)) frSay("This browser could not keep who you are choosing for. Use Suggest to a friend on a book's page instead.");
  });

  /* Study partner (release 39, F9): ask a friend, say yes to one who
     asked, or end it with the one who is yours. The account service
     says which. */
  if (fr.more) listen(fr.more.querySelector('[data-action="partner"]'), "click", async () => {
    const h = moreFor;
    fr.more.close();
    if (!h) return;
    const m = await import("../net/groups-api.js");
    try {
      const now = await m.getPartner();
      if (now && now.partner && now.partner.handle === h) {
        const ok = await confirmModal({
          title: `End study partners with ${h}?`,
          message: "Neither of you sees the other's day any more. They are not told.",
          confirmLabel: "End",
        });
        if (!ok) return;
        await m.endPartner(h);
        frSay(`You and ${h} are no longer study partners.`);
        return;
      }
      const r = await m.askPartner(h);
      frSay(r && r.joined ? `You and ${h} are study partners. Each of you sees on You whether the other typed today.`
        : `You asked ${h} to be your study partner. It begins when they ask you back.`);
    } catch (e) {
      frSay(m.groupErrorText(e));
    }
  });

  async function act(fn, done, fallback) {
    try {
      const api = await loadSocial();
      await fn(api);
      frSay(done);
    } catch (e) {
      frSay(frExplain(e, fallback));
    }
    await followFriends(getAccount(), { keepStatus: true });
    document.dispatchEvent(new CustomEvent("gt:friends-changed"));
  }
  const unfollow = (h) => act((api) => api.unfollowHandle(h), `You no longer follow ${h}.`, "That could not be changed. Try again.");
  const follow = (h) => act((api) => api.followHandle(h), `You follow ${h}.`, "That could not be changed. Try again.");
  const unblock = (h) => act((api) => api.unblockHandle(h), `${h} is unblocked. Following again is up to each of you.`, "That could not be changed. Try again.");
  async function block(h) {
    const ok = await confirmModal({
      title: `Block ${h}?`,
      message: "Their leaderboard entries are hidden from you, any follow between you ends, both ways, and neither of you can follow the other while the block stands. They are not told.",
      confirmLabel: "Block",
      danger: true,
    });
    if (!ok) return;
    await act((api) => api.blockHandle(h), `${h} is blocked.`, "That could not be changed. Try again.");
  }

  async function followFriends(session, { keepStatus = false } = {}) {
    if (!fr.following) return;
    const seq = ++frSeq;
    if (!keepStatus) frSay("");
    if (!session) {
      for (const ul of [fr.following, fr.followers, fr.blocked]) ul.textContent = "";
      for (const c of Object.values(fr.counts)) c.textContent = "";
      return;
    }
    let friends, blocks;
    try {
      const api = await loadSocial();
      [friends, blocks] = await Promise.all([api.getFriends(), api.getBlocks()]);
    } catch (e) {
      if (seq !== frSeq) return;
      frSay(e && e.offline ? "The service could not be reached. Check your connection and try again." : "Your friends could not be listed. Try again later.");
      return;
    }
    if (seq !== frSeq) return;
    const following = Array.isArray(friends && friends.following) ? friends.following : [];
    const followers = Array.isArray(friends && friends.followers) ? friends.followers : [];
    const blocked = Array.isArray(blocks && blocks.blocked) ? blocks.blocked : [];
    /* The lists are replaced only now, with the answer in hand, so a
       press on a row does not blank the page while the server is asked. */
    for (const ul of [fr.following, fr.followers, fr.blocked]) ul.textContent = "";
    // Friends first, then the rest, each in the order they were followed.
    const sorted = [...following.filter((f) => f.mutual), ...following.filter((f) => !f.mutual)];
    for (const f of sorted) {
      fr.following.append(frRow(f.handle, { mutual: !!f.mutual, pub: !!f.public, pic: f.pic, rankNo: f.rankNo, more: true }, ["Following", "unfollow", () => unfollow(f.handle)]));
    }
    /* A follower is { handle, public }; a Worker from before release 5
       sent the handle alone, which stays plain text. */
    for (const f of followers) {
      const h = typeof f === "string" ? f : (f && f.handle) || "";
      if (!h) continue;
      fr.followers.append(frRow(h, { pub: typeof f === "object" && !!f.public, pic: typeof f === "object" ? f.pic : "", rankNo: typeof f === "object" ? f.rankNo : undefined, more: true }, ["Follow", "follow-back", () => follow(h)]));
    }
    /* A friend follows you too: the service names them in `following`
       alone, and with one friend this list read "Followers 0". */
    const friendsToo = sorted.filter((f) => f.mutual);
    for (const f of friendsToo) fr.followers.append(frRow(f.handle, { mutual: true, pub: !!f.public, pic: f.pic, rankNo: f.rankNo, more: true }, ["Following", "unfollow", () => unfollow(f.handle)]));
    for (const h of blocked) fr.blocked.append(frRow(h, {}, ["Unblock", "unblock", () => unblock(h)]));
    if (!sorted.length) frEmpty(fr.following, "Nobody yet.");
    if (!followers.length && !friendsToo.length) frEmpty(fr.followers, "Nobody yet.");
    if (!blocked.length) frEmpty(fr.blocked, "Nobody.");
    fr.counts.following.textContent = String(sorted.length);
    fr.counts.followers.textContent = String(followers.length + friendsToo.length);
    fr.counts.blocked.textContent = String(blocked.length);
  }

  listen(fr.form, "submit", async (ev) => {
    ev.preventDefault();
    const handle = fr.input.value.trim();
    if (!HANDLE_RE.test(handle)) {
      frSay("A codename is letters, digits, and hyphens, like BrassKestrel482. Type it exactly as it is shown.");
      fr.input.focus();
      return;
    }
    fr.addBtn.disabled = true;
    try {
      const api = await loadSocial();
      /* Add friend (release 83): a request, which reaches their inbox. */
      const res = await api.askFriend(handle);
      fr.input.value = "";
      frSay(res && res.state === "friends" ? `You and ${res.handle} are friends.` : `Request sent. You follow ${handle}, and become friends when ${handle} accepts it in their inbox.`);
      showList("following");
    } catch (e) {
      frSay(frExplain(e, "That could not be sent. Try again."));
    } finally {
      fr.addBtn.disabled = false;
    }
    await followFriends(getAccount(), { keepStatus: true });
  });

  /* Friends' rows (release 203) open a list on People by its hash:
     #following, #followers or #blocked; Add goes to #friends-add-handle. */
  {
    const want = decodeURIComponent(location.hash.slice(1));
    if (["following", "followers", "blocked"].includes(want)) showList(want);
    if (want === "friends-add-handle" && fr.input) setTimeout(() => fr.input.focus({ preventScroll: false }), 0);
  }
  paint(getAccount());
  followSync(getAccount());
  followPublic(getAccount());
  followFriends(getAccount());
  const stopFollowing = onAccountChange((s) => {
    paint(s);
    followSync(s);
    followFriends(s);
    // A new handle is the same account: repaint the link, do not ask again.
    if (s && pubFor && pubFor.user && s.user.id === pubFor.user.id) { pubFor = s; paintPublic(s); }
    else followPublic(s);
  });
  if (signal) signal.addEventListener("abort", stopFollowing);
  bootAccount().then((r) => {
    offline = !!(r && r.offline && r.state === "signed-in");
    paint(getAccount());
    if (r && r.fresh) showStatus("You are signed in.");
  });

  /* A sign-in comes back to the sign-in page, which says "You are
     signed in" and shows the account. */
  /* Sign in, or Create an account (release 953): one at a time. */
  const signingIn = () => document.documentElement.getAttribute("data-signin") !== "new";
  for (const b of card.querySelectorAll("#signin-which button")) listen(b, "click", () => {
    document.documentElement.setAttribute("data-signin", b.dataset.signin);
    for (const o of card.querySelectorAll("#signin-which button")) o.setAttribute("aria-pressed", String(o === b));
  });

  /* The age question (release 75, S.1 A): asked once in this browser,
     before an account is made, and only the answer is kept. Yes shows
     the ways; No says accounts are for people 13 or older, and that a
     class's code needs none. The line in src/you-account.njk reads the
     answer before the first paint (html[data-age13]). */
  const answerAge = (yes) => {
    const v = yes ? "yes" : "no";
    try { localStorage.setItem("tt:age13", v); } catch {}
    document.documentElement.setAttribute("data-age13", v);
    const next = yes ? $("#signin-google") : $("#signin-under a");
    if (next) next.focus();
  };
  listen("#signin-age-yes", "click", () => answerAge(true));
  listen("#signin-age-no", "click", () => answerAge(false));
  listen("#signin-google", "click", () => beginLogin("google", returnPath() || "/you/account/", signingIn()));
  listen("#signin-github", "click", () => beginLogin("github", returnPath() || "/you/account/", signingIn()));

  /* A Worker running locally (its APP_ORIGIN on http://) sends no mail
     and hands the link back in its reply instead: that is how sign-in
     can be tried, and gated, with no mail service. A production Worker
     never returns one. The page also refuses to show one unless the API
     it was built against is itself on plain http, so a misconfigured
     production Worker still could not put a sign-in link on screen. */
  const devBox = $("#account-devlink");
  const apiIsLocal = (() => {
    const m = document.querySelector('meta[name="gt-api"]');
    return /^http:\/\//.test((m && m.getAttribute("content")) || "");
  })();
  function showDevLink(url) {
    if (!devBox) return;
    devBox.textContent = "";
    devBox.hidden = true;
    if (!url || !apiIsLocal) return;
    let href = null;
    try { const u = new URL(url); if (u.protocol === "http:" || u.protocol === "https:") href = u.href; } catch {}
    if (!href) return;
    const a = document.createElement("a");
    a.href = href;
    a.textContent = "Open the sign-in link";
    devBox.append("Local test server: nothing was emailed. ", a, ".");
    devBox.hidden = false;
  }

  const form = $("#signin-email-form");
  const input = $("#signin-email");
  const send = $("#signin-email-send");
  /* The check that a person is asking (util/person-check.js), loaded once
     the field is opened, so nobody who signs in another way loads it. */
  const check = personCheck($("#signin-check"), (form && form.dataset.turnstile) || "");
  listen(input, "focus", () => { check.load(); });
  /* The field can be pressed before this code has come. */
  if (input && document.activeElement === input) check.load();
  listen(form, "submit", async (ev) => {
    ev.preventDefault();
    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      showError("Enter the email address to send the sign-in link to.");
      input.focus();
      return;
    }
    send.disabled = true;
    const waiting = check.on ? setTimeout(() => showStatus("Checking that you are a person."), 800) : 0;
    try {
      const token = await check.token();
      clearTimeout(waiting);
      /* Asked, and not yet answered. With no check at all (blocked, or
         none in this build) the service decides, and says what to do. */
      if (!token && check.asking) {
        showError("Answer the check under your email address, then press Email me a link again.");
        return;
      }
      const reply = await requestEmailLink(email, returnPath() || "/you/account/", token, signingIn());
      // Said the same way whether or not the address has an account:
      // the API does not tell us, and neither should this. When little of
      // the day's mail is left it goes only to accounts, and everyone is
      // told so alike.
      showStatus(reply && reply.limited
        ? `New accounts cannot be made by email for the rest of today. If ${email} already has an account, a sign-in link is on its way. If not, sign in with Google or GitHub, or try again tomorrow.`
        : `If ${email} can receive mail, a sign-in link is on its way. It works once and expires in 15 minutes.`);
      check.reset();
      showDevLink(reply && reply.devLink);
      input.value = "";
    } catch (e) {
      check.reset();
      showError(explain(e, "The sign-in link could not be sent. Try again."));
    } finally {
      clearTimeout(waiting);
      send.disabled = false;
    }
  });

  listen("#account-reroll", "click", async (ev) => {
    const btn = ev.currentTarget;
    btn.disabled = true;
    try {
      const { handle } = await rerollHandle();
      const s = getAccount();
      if (s) adopt({ ...s.user, handle }, s.expiresAt);
      showStatus(`Your codename is now ${handle}.`);
    } catch (e) {
      showError(explain(e, "That did not work. Try again."));
    } finally {
      btn.disabled = false;
    }
  });

  /* Signing out and deleting hide the part of the card the button was
     in, and the browser then drops focus to the page itself: a keyboard
     or screen reader user had to find their way back from the top. Focus
     goes to the page's heading instead, just above what is now shown. */
  const focusCard = () => {
    const a = document.activeElement;
    if (!a || a === document.body || signedIn.contains(a)) $("#you-title").focus();
  };

  listen("#signout", "click", async () => {
    // Revoking is best effort: if the server cannot be reached the session
    // still ends on this device, and expires on its own on the server.
    try { await apiLogout(); } catch { /* see above */ }
    forgetLocally();
    focusCard();
    showStatus("");
    toast("Signed out. Your progress stays on this device.");
  });

  listen("#signout-all", "click", async () => {
    const ok = await confirmModal({
      title: "Sign out everywhere?",
      message: "Ends your session on every device you have signed in from. Your progress is not affected.",
      confirmLabel: "Sign out everywhere",
      danger: true,
    });
    if (!ok) return;
    try {
      await apiLogoutAll();
    } catch (e) {
      // Unlike a plain sign-out, this one is only worth claiming if it
      // happened: the point is the OTHER devices.
      if (!e || e.status !== 401) { showError(explain(e, "Could not sign out everywhere. Try again.")); return; }
    }
    forgetLocally();
    focusCard();
    showStatus("");
    toast("Signed out on every device.");
  });

  listen("#account-delete", "click", async () => {
    /* The handle is the word to type: it names the account that goes. */
    const s = getAccount();
    const handle = (s && s.user && s.user.handle) || "delete";
    const ok = await confirmModal({
      title: "Delete your account?",
      message: "Erases your account and everything stored for it on the server, on every device. A camp you made passes to another member. This is immediate and cannot be undone. The copy of your progress in this browser is not touched.",
      confirmLabel: "Delete account",
      danger: true,
      typed: handle,
    });
    if (!ok) return;
    try {
      await deleteAccount();
      /* Its families went with it, and so do the counts of a child's
         letters, which only a family's page shows (key-weeks.js). */
      try { localStorage.removeItem("gt:key-weeks"); } catch { /* nothing kept */ }
    } catch (e) {
      // Never pretend. If the server did not confirm, the account is
      // still there and the card must keep saying so.
      showError(explain(e, "Your account could not be deleted. Try again."));
      return;
    }
    /* Whose it was is `s`, read before the account went: the page's own
       check of who is signed in may have come back refused meanwhile and
       cleared it, and the profiles would then keep a dead account's name. */
    const gone = s;
    forgetLocally();
    focusCard();
    // The profiles here are nobody's now: drop the bookkeeping that says
    // they belong to an account that no longer exists.
    if (gone && gone.user) loadSync().then((e) => { if (e) e.forgetAccount(gone.user.id); });
    // The server deleted the public page with the account; the hint that
    // it was on goes too, so nothing tries to publish to an account that
    // is gone.
    loadPublisher().then((m) => { if (m) { m.stopPublisher(); m.writePublic(null); } });
    showStatus("Your account has been deleted. Your progress is still in this browser.");
  });
}
}
