/* The Account card on the settings page.

   Sign-in is optional here and always will be. Anonymous typing is the
   whole product, not a trial of it, so this card never blocks anything:
   it reflects state and offers the choice.

   settings-boot.js imports this only when the card is in the page, and
   the card is only in builds that were given an API origin.

   Nothing in this file calls Analytics, on purpose. The privacy page says
   signing in does not change what analytics sees, and the simplest way to
   keep an account and a page view from ever being joined up is for the
   account code to emit no events at all. */

import { bootAccount, getAccount, onAccountChange, adopt, forgetLocally, loadSync, loadPublisher } from "../account.js";
import { getProfiles, getActiveId, getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { showOf, MAX_PINNED, MAX_FAV_MODS } from "../engine/public-summary.js";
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

/* Called by settings-boot.js each time the settings markup is wired:
   once on /settings/, and each time the Settings dialog opens; `signal`
   ends what this listens to when the dialog closes. */
export function mountAccountPanel({ signal } = {}) {
const card = $("#account-card");
if (card) {
  const signedOut = $("#account-signed-out");
  const signedIn = $("#account-signed-in");
  const errBox = $("#account-error");
  const statusBox = $("#account-status");

  const showError = (msg) => { errBox.textContent = msg; errBox.hidden = !msg; if (msg) statusBox.hidden = true; };
  const showStatus = (msg) => { statusBox.textContent = msg; statusBox.hidden = !msg; if (msg) errBox.hidden = true; };

  const PROVIDER_NAMES = { google: "Google", github: "GitHub", email: "an emailed link" };
  function providersText(list) {
    const names = (list || []).map((p) => PROVIDER_NAMES[p] || p);
    if (!names.length) return "";
    if (names.length === 1) return `Signs in with ${names[0]}.`;
    return `Signs in with ${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}.`;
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
  let pkFor = null;
  function paintPasskeys(reply) {
    const list = (reply && reply.passkeys) || [];
    const max = (reply && reply.max) || 0;
    pkList.textContent = "";
    for (const p of list) {
      const li = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = p.name;
      const used = p.lastUsedAt ? `last used ${day(p.lastUsedAt)}` : "not used yet";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn--small";
      rm.textContent = "Remove";
      rm.dataset.passkeyRemove = p.id;
      rm.setAttribute("aria-label", `Remove the passkey ${p.name}, added ${day(p.createdAt)}`);
      const what = document.createElement("span");
      what.append(name, ` · added ${day(p.createdAt)} · ${used}`);
      li.append(what, " ", rm);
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
    if (!id || pkFor === id) return;
    pkFor = id;
    pkStatus.textContent = "Checking your passkeys\u2026";
    try { paintPasskeys(await listPasskeys()); } catch (e) {
      pkFor = null;
      pkStatus.textContent = e && e.offline ? "Your passkeys could not be checked: the sign-in service could not be reached." : "Your passkeys could not be checked. Reload the page to try again.";
    }
  }
  if (pkAdd) pkAdd.addEventListener("click", async () => {
    pkAdd.disabled = true;
    try {
      paintPasskeys(await addPasskey());
      showStatus("The passkey is added. Next time, choose Sign in with a passkey.");
    } catch (e) {
      if (!(e && e.cancelled)) showError(explain(e, "The passkey could not be added. Please try again."));
    } finally {
      pkAdd.disabled = false;
      if (pkFor) listPasskeys().then(paintPasskeys).catch(() => {});
    }
  }, { signal });
  pkList.addEventListener("click", async (ev) => {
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
      showError(explain(e, "The passkey could not be removed. Please try again."));
    }
  }, { signal });
  if (pkSignIn) pkSignIn.addEventListener("click", async () => {
    pkSignIn.disabled = true;
    try {
      await signInWithPasskey();
      const me = await getMe({ quiet: true });
      offline = false;
      adopt(me.user, me.expiresAt, { fresh: true });
      paint(getAccount());
      showStatus("You are signed in.");
    } catch (e) {
      if (!(e && e.cancelled)) showError(explain(e, "The passkey could not sign you in. Please try again."));
    } finally {
      pkSignIn.disabled = false;
    }
  }, { signal });


  function paint(session) {
    const on = !!(session && session.user);
    signedIn.hidden = !on;
    signedOut.hidden = on;
    if (!on) { pkFor = null; return; }
    paintHandle(session);
    loadPasskeys(session);
    $("#account-email").textContent = session.user.email || "";
    $("#account-providers").textContent = providersText(session.user.providers);
    // Be honest when this is a cached session the server has not just
    // confirmed.
    const note = $("#account-offline");
    note.hidden = !offline;
    note.textContent = offline ? "The server could not be reached to confirm this session. It will be checked again next time." : "";
  }

  /* The API bounces a failed sign-in back as ?auth_error=<reason> rather
     than drawing its own error page, so the message is in this site's
     voice and on the page the person was already using. */
  const AUTH_ERRORS = {
    email_unverified: "That account has no verified email address. Verify it with the provider, then try again.",
    expired_state: "That sign-in took too long, or was started in a different browser. Please try again.",
    state_mismatch: "That sign-in could not be matched to this browser. Please try again.",
    missing_code: "The provider did not complete the sign-in. Please try again.",
    expired_link: "That sign-in link has expired or was already used. Ask for a new one below.",
  };
  {
    const params = new URLSearchParams(location.search);
    const reason = params.get("auth_error");
    if (reason) {
      showError(AUTH_ERRORS[reason] || "Sign-in did not complete. Please try again.");
      // Strip it so a refresh does not replay the error.
      params.delete("auth_error");
      const q = params.toString();
      try { history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash); } catch {}
    }
  }

  /* What a failed request means to the person looking at this card. */
  function explain(e, fallback) {
    if (e && e.offline) return "The sign-in service could not be reached. Check your connection and try again.";
    if (e && e.status === 429) return "Too many attempts. Wait a minute, then try again.";
    return (e && e.message) || fallback;
  }

  /* ---- sync ----
     The engine is loaded by account.js the moment somebody is signed in;
     this card only reflects what it says and relays two buttons. The
     question it can ask -- "this profile has progress that is not in
     your account" -- is answered here and nowhere else, because
     uploading somebody's practice history is not something to decide
     for them (sync/reconcile.js). */
  const syncStatus = $("#sync-status");
  const syncAsks = $("#sync-asks");
  const syncNowBtn = $("#sync-now");
  let engine = null;

  function timeOf(iso) {
    try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch { return ""; }
  }
  function paintSync(st) {
    if (!st) return;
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
    lastPending = st.pending || [];
    paintAsks();
  }
  /* The pending questions, and the profiles kept local on an earlier
     answer, which can change their mind here.

     Rebuilt only when what it lists has changed. It used to be rebuilt
     on every change of the sync state ("Syncing...", "Synced at..."),
     which threw away the button under a keyboard user's focus several
     times a minute and left focus on the page itself. When a rebuild
     does take the focused row away (the question was just answered),
     focus goes to the same profile's row if it is still listed, then to
     the row that took its place, then to the sync status line.

     A question about a profile that is no longer on this device (it was
     deleted in the Profiles card on this page) is not shown: its buttons
     could do nothing. */
  let lastPending = [];
  let asksDrawn = null;
  let refocus = null;     // { id, index } of the row whose button was pressed
  function paintAsks() {
    const all = getProfiles();
    const here = new Set(all.map((p) => p && p.id));
    const pending = lastPending.filter((q) => q && here.has(q.id));
    const kept = all.filter((p) => p && p.sync && p.sync.mode === "local");
    const rows = [
      ...pending.map((q) => ({ kind: "ask", id: q.id, name: q.name })),
      ...kept.map((p) => ({ kind: "kept", id: p.id, name: p.name })),
    ];
    const drawn = JSON.stringify(rows);
    syncAsks.hidden = !rows.length;
    if (drawn === asksDrawn) {
      // Nothing to rebuild; a press that changed nothing (the browser
      // refused to save the answer) can be tried again.
      for (const b of syncAsks.querySelectorAll("button")) b.disabled = false;
      return;
    }
    asksDrawn = drawn;
    const active = document.activeElement;
    const focused = syncAsks.contains(active) && active.closest("li");
    const want = refocus || (focused ? { id: focused.dataset.id, index: [...syncAsks.children].indexOf(focused) } : null);
    refocus = null;

    syncAsks.textContent = "";
    rows.forEach((r, index) => {
      const li = document.createElement("li");
      li.dataset.id = r.id;
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = r.name || "Default";
      p.append(strong, document.createTextNode(r.kind === "ask" ? " on this device has progress that is not in your account." : " is kept on this device only."));
      const acts = document.createElement("div");
      acts.className = "settings-card__actions";
      const buttons = r.kind === "ask"
        ? [["Add it to my account", "account"], ["Keep it on this device only", "local"]]
        : [["Add it to my account", "account"]];
      for (const [label, choice] of buttons) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn btn--small"; b.textContent = label;
        b.addEventListener("click", () => {
          if (!engine) return;
          b.disabled = true;
          refocus = { id: r.id, index };
          engine.decide(r.id, choice);
        });
        acts.append(b);
      }
      li.append(p, acts);
      syncAsks.append(li);
    });

    if (!want) return;
    const lis = [...syncAsks.children];
    const target = lis.find((li) => li.dataset.id === want.id) || lis[Math.min(want.index, lis.length - 1)];
    const btn = target && target.querySelector("button");
    if (btn) btn.focus();
    else syncStatus.focus();
  }
  window.addEventListener("gt:profiles-saved", () => paintAsks(), { signal });
  window.addEventListener("gt:profile-deleted", () => paintAsks(), { signal });

  /* The sync code is a separate module, fetched the first time somebody
     is signed in. If it cannot be fetched (offline, with this build's
     copy not yet kept), the card used to say "Checking your account..."
     for as long as the page was open, and Sync now did nothing at all.
     It says what happened, and Sync now reloads the page: a module that
     failed to load is remembered as failed by the page that asked for
     it, so asking again from the same page cannot work. */
  const SYNC_UNAVAILABLE = "Sync could not start on this page: part of the site could not be loaded. Your work is saved on this device. Press Sync now to reload the page and try again.";
  let syncUnavailable = false;
  function followSync(session) {
    if (!session) { engine = null; paintSync({ status: "off", pending: [] }); return; }
    loadSync().then((e) => {
      if (getAccount() !== session || (signal && signal.aborted)) return;
      if (!e) {
        if (!engine) { syncUnavailable = true; paintSync({ status: "error", message: SYNC_UNAVAILABLE, pending: [] }); }
        return;
      }
      if (engine === e) return;
      engine = e;
      /* Opening this page is a reason to look: the questions above are
         only ever found by looking. account.js starts the engine from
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
  syncNowBtn.addEventListener("click", () => {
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

  /* The handle on the card links to the public profile only while it
     is on (TODO 5a); off, it is plain text. Built with DOM calls. */
  function paintHandle(session) {
    const el = $("#account-handle");
    const handle = (session && session.user && session.user.handle) || "";
    el.textContent = "";
    if (handle && pubServer && pubServer.public) {
      const a = document.createElement("a");
      a.href = "/u/" + encodeURIComponent(handle);
      a.textContent = handle;
      el.append(a);
    } else {
      el.textContent = handle;
    }
  }

  function paintPublic(session) {
    const on = !!(pubServer && pubServer.public);
    paintHandle(session);
    pub.toggle.checked = on;
    pub.toggle.disabled = !session || !pubServer;
    const handle = (session && session.user && session.user.handle) || (pubServer && pubServer.handle) || "";
    if (on && handle) {
      const path = "/u/" + encodeURIComponent(handle);
      pub.href.href = path;
      pub.href.textContent = location.origin + path;
      pub.link.hidden = false;
      setProfileShare(pub.share, handle, location.origin + path);
      pub.shareRow.hidden = false;
    } else {
      pub.link.hidden = true;
      pub.shareRow.hidden = true;
    }
    const active = getActiveId();
    const shown = on ? pubServer.profileId : null;
    pub.actions.hidden = !(on && shown !== active && profileName(active));
    if (!pub.actions.hidden) pub.switchBtn.textContent = `Show “${profileName(active)}” instead`;
    paintParts(on);
    if (on) {
      const name = profileName(shown);
      pubSay(name
        ? `Showing the profile “${name}”. It is republished after each sync when it changes.`
        : "Showing a profile that is not in this browser. The device that holds it keeps it up to date.");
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
    parts.querySelectorAll("[data-pub-pin]").forEach((s) => { s.innerHTML = achOpts; });
    for (const s of parts.querySelectorAll('[data-pub-fav^="mod"]')) s.innerHTML = opt("", "None") + MODIFIERS.map((m) => opt(m.id, m.name)).join("");
    parts.querySelector('[data-pub-fav="layout"]').innerHTML = opt("", "None") + REGISTRY.map((l) => opt(l.id, l.name)).join("");
    let langs = {};
    try { langs = JSON.parse($("#account-public-langs").textContent); } catch {}
    parts.querySelector('[data-pub-fav="lang"]').innerHTML = opt("", "None") + Object.entries(langs).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => opt(c, n)).join("");
    try {
      const j = await (await fetch("/data/library-list.json")).json();
      parts.querySelector('[data-pub-fav="book"]').innerHTML = opt("", "None") + (j.books || []).slice().sort((a, b) => String(a[1]).localeCompare(String(b[1]))).map((b) => opt(b[0], `${b[1]}, ${b[2]}`)).join("");
    } catch {}
    paintParts(true);
  }
  function paintParts(on) {
    if (!parts) return;
    parts.hidden = !on;
    if (!on) return;
    if (!partsFilled) { fillParts(); }
    const pr = (getActive() || {}).preferences || {};
    const show = showOf(pr);
    for (const b of parts.querySelectorAll("[data-pub-part]")) b.checked = !!show[b.dataset.pubPart];
    $("#account-public-pins").hidden = !show.achievements;
    $("#account-public-favs").hidden = !show.favorites;
    const pins = Array.isArray(pr.publicPinned) ? pr.publicPinned : [];
    parts.querySelectorAll("[data-pub-pin]").forEach((s, i) => { s.value = pins[i] || ""; });
    const f = pr.publicFav && typeof pr.publicFav === "object" ? pr.publicFav : {};
    for (const s of parts.querySelectorAll("[data-pub-fav]")) {
      const k = s.dataset.pubFav;
      s.value = /^mod\d$/.test(k) ? ((Array.isArray(f.mods) ? f.mods : [])[Number(k.slice(3))] || "") : (f[k] || "");
    }
  }
  async function saveParts() {
    const show = {};
    for (const b of parts.querySelectorAll("[data-pub-part]")) show[b.dataset.pubPart] = b.checked;
    const pins = [...new Set([...parts.querySelectorAll("[data-pub-pin]")].map((s) => s.value).filter(Boolean))].slice(0, MAX_PINNED);
    const fav = {};
    for (const s of parts.querySelectorAll("[data-pub-fav]")) if (s.value && !/^mod/.test(s.dataset.pubFav)) fav[s.dataset.pubFav] = s.value;
    fav.mods = [...new Set([...parts.querySelectorAll('[data-pub-fav^="mod"]')].map((s) => s.value).filter(Boolean))].slice(0, MAX_FAV_MODS);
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
  if (parts) parts.addEventListener("change", saveParts);

  /* The server says it is off (perhaps turned off on another device):
     drop this browser's note that it was on, so no page loads the
     publisher for it. The same record sync/publish.js writePublic()
     keeps, written here so that learning "off" costs no download. */
  function clearPublicHint(accountId) {
    try {
      const cur = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
      if (cur && cur.account === accountId && cur.on) {
        localStorage.setItem(KEY_PUBLIC, JSON.stringify({ account: accountId, on: false, profileId: null, sent: null, at: Date.now() }));
        return true;
      }
    } catch { /* a hint, nothing more */ }
    return false;
  }

  async function followPublic(session) {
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
         the summary current. Off: record it without fetching anything,
         so somebody who has never turned it on never downloads the
         publisher (the promise at the top of sync/publish.js). */
      if (server.public) {
        const m = await loadPublisher();
        if (m) { m.adoptServerState(session.user, server); m.startPublisher(session.user); }
      } else {
        // It was on here, so account.js has the publisher running on
        // this page already: stop it. (Loading it again costs nothing.)
        if (clearPublicHint(session.user.id)) loadPublisher().then((m) => { if (m) m.stopPublisher(); });
      }
    } catch (e) {
      if (seq !== pubSeq) return;
      pubSay(e && e.offline ? "Whether your public profile is on could not be checked: the server could not be reached." : "Whether your public profile is on could not be checked. Try again later.");
    }
    paintPublic(pubFor);
  }

  pub.toggle.addEventListener("change", async () => {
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
      showError(explain(e, want ? "Your public profile could not be turned on. Please try again." : "Your public profile could not be turned off. Please try again."));
    }
    paintPublic(getAccount());
  });

  pub.switchBtn.addEventListener("click", async () => {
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
      showError(explain(e, "The public profile could not be changed. Please try again."));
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
  };
  const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
  let frSeq = 0;
  let social = null;
  const loadSocial = () => (social ||= import("../net/social-api.js"));
  const frSay = (msg) => { fr.status.textContent = msg; fr.status.hidden = !msg; };

  const FR_ERRORS = {
    not_found: "No account has that handle. Handles are matched exactly, capitals included.",
    self: "That is your own handle.",
    too_many: "You already follow 100 people, which is the most. Unfollow someone first.",
  };
  const frExplain = (e, fallback) => (e && FR_ERRORS[e.code]) || explain(e, fallback);

  /* One row: the handle (a link to their public page when they have
     one), a "friend" mark for a mutual follow, and its buttons. Built
     with DOM calls, never innerHTML: a handle is generated and safe,
     but this card should not have to rely on that. */
  function frRow(handle, { mutual = false, pub = false } = {}, buttons = []) {
    const li = document.createElement("li");
    li.className = "friends__row";
    li.dataset.handle = handle;
    let name;
    if (pub) {
      name = document.createElement("a");
      name.href = "/u/" + encodeURIComponent(handle);
    } else {
      name = document.createElement("span");
    }
    name.className = "friends__handle";
    name.textContent = handle;
    li.append(name);
    if (mutual) {
      const tag = document.createElement("span");
      tag.className = "friends__mutual";
      tag.textContent = "friend";
      tag.title = "You follow each other.";
      li.append(tag);
    }
    const acts = document.createElement("span");
    acts.className = "friends__acts";
    for (const [label, fn, kind] of buttons) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn--small" + (kind ? " " + kind : "");
      b.textContent = label;
      b.dataset.action = label.toLowerCase().replace(/\s+/g, "-");
      b.addEventListener("click", async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } });
      acts.append(b);
    }
    li.append(acts);
    return li;
  }
  function frEmpty(ul, text) {
    const li = document.createElement("li");
    li.className = "friends__empty";
    li.textContent = text;
    ul.append(li);
  }

  async function act(fn, done, fallback) {
    try {
      const api = await loadSocial();
      await fn(api);
      frSay(done);
    } catch (e) {
      frSay(frExplain(e, fallback));
    }
    await followFriends(getAccount(), { keepStatus: true });
  }
  const unfollow = (h) => act((api) => api.unfollowHandle(h), `You no longer follow ${h}.`, "That could not be changed. Please try again.");
  const follow = (h) => act((api) => api.followHandle(h), `You follow ${h}.`, "That could not be changed. Please try again.");
  const unblock = (h) => act((api) => api.unblockHandle(h), `${h} is unblocked. Following again is up to each of you.`, "That could not be changed. Please try again.");
  async function block(h) {
    const ok = await confirmModal({
      title: `Block ${h}?`,
      message: "Their leaderboard entries are hidden from you, any follow between you ends, both ways, and neither of you can follow the other while the block stands. They are not told.",
      confirmLabel: "Block",
      danger: true,
    });
    if (!ok) return;
    await act((api) => api.blockHandle(h), `${h} is blocked.`, "That could not be changed. Please try again.");
  }

  async function followFriends(session, { keepStatus = false } = {}) {
    const seq = ++frSeq;
    if (!keepStatus) frSay("");
    for (const ul of [fr.following, fr.followers, fr.blocked]) ul.textContent = "";
    for (const c of Object.values(fr.counts)) c.textContent = "";
    if (!session) return;
    let friends, blocks;
    try {
      const api = await loadSocial();
      [friends, blocks] = await Promise.all([api.getFriends(), api.getBlocks()]);
    } catch (e) {
      if (seq !== frSeq) return;
      frSay(e && e.offline ? "Your friends could not be listed: the server could not be reached." : "Your friends could not be listed. Try again later.");
      return;
    }
    if (seq !== frSeq) return;
    const following = Array.isArray(friends && friends.following) ? friends.following : [];
    const followers = Array.isArray(friends && friends.followers) ? friends.followers : [];
    const blocked = Array.isArray(blocks && blocks.blocked) ? blocks.blocked : [];
    for (const ul of [fr.following, fr.followers, fr.blocked]) ul.textContent = "";
    // Friends first, then the rest, each in the order they were followed.
    const sorted = [...following.filter((f) => f.mutual), ...following.filter((f) => !f.mutual)];
    for (const f of sorted) {
      fr.following.append(frRow(f.handle, { mutual: !!f.mutual, pub: !!f.public }, [
        ["Unfollow", () => unfollow(f.handle)],
        ["Block", () => block(f.handle), "btn--ghost"],
      ]));
    }
    /* A follower is { handle, public }; a Worker from before release 5
       sent the handle alone, which stays plain text. */
    for (const f of followers) {
      const h = typeof f === "string" ? f : (f && f.handle) || "";
      if (!h) continue;
      fr.followers.append(frRow(h, { pub: typeof f === "object" && !!f.public }, [
        ["Follow back", () => follow(h)],
        ["Block", () => block(h), "btn--ghost"],
      ]));
    }
    for (const h of blocked) fr.blocked.append(frRow(h, {}, [["Unblock", () => unblock(h)]]));
    if (!sorted.length) frEmpty(fr.following, "Nobody yet.");
    if (!followers.length) frEmpty(fr.followers, "Nobody you do not already follow.");
    if (!blocked.length) frEmpty(fr.blocked, "Nobody.");
    const mutual = sorted.filter((f) => f.mutual).length;
    fr.counts.following.textContent = sorted.length ? `(${sorted.length}${mutual ? `, ${mutual} ${mutual === 1 ? "friend" : "friends"}` : ""})` : "";
    fr.counts.followers.textContent = followers.length ? `(${followers.length})` : "";
    fr.counts.blocked.textContent = blocked.length ? `(${blocked.length})` : "";
  }

  fr.form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const handle = fr.input.value.trim();
    if (!HANDLE_RE.test(handle)) {
      frSay("A handle is letters, digits and hyphens, like BrassKestrel482. Type it exactly as it is shown.");
      fr.input.focus();
      return;
    }
    fr.addBtn.disabled = true;
    try {
      const api = await loadSocial();
      const res = await api.followHandle(handle);
      fr.input.value = "";
      frSay(res && res.mutual ? `You and ${res.handle} follow each other: you are friends.` : `You follow ${handle}. You become friends when they follow you back.`);
    } catch (e) {
      frSay(frExplain(e, "That handle could not be followed. Please try again."));
    } finally {
      fr.addBtn.disabled = false;
    }
    await followFriends(getAccount(), { keepStatus: true });
  });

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

  $("#signin-google").addEventListener("click", () => beginLogin("google", "/settings/"));
  $("#signin-github").addEventListener("click", () => beginLogin("github", "/settings/"));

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
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      showError("Enter the email address to send the sign-in link to.");
      input.focus();
      return;
    }
    send.disabled = true;
    try {
      const reply = await requestEmailLink(email, "/settings/");
      // Said the same way whether or not the address has an account:
      // the API does not tell us, and neither should this.
      showStatus(`If ${email} can receive mail, a sign-in link is on its way. It works once and expires in 15 minutes.`);
      showDevLink(reply && reply.devLink);
      input.value = "";
    } catch (e) {
      showError(explain(e, "The sign-in link could not be sent. Please try again."));
    } finally {
      send.disabled = false;
    }
  });

  $("#account-reroll").addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    btn.disabled = true;
    try {
      const { handle } = await rerollHandle();
      const s = getAccount();
      if (s) adopt({ ...s.user, handle }, s.expiresAt);
      showStatus(`Your handle is now ${handle}.`);
    } catch (e) {
      showError(explain(e, "A new handle could not be made. Please try again."));
    } finally {
      btn.disabled = false;
    }
  });

  /* Signing out and deleting hide the part of the card the button was
     in, and the browser then drops focus to the page itself: a keyboard
     or screen reader user had to find their way back from the top. Focus
     goes to the card's heading instead, just above what is now shown. */
  const focusCard = () => {
    const a = document.activeElement;
    if (!a || a === document.body || signedIn.contains(a)) $("#account-title").focus();
  };

  $("#signout").addEventListener("click", async () => {
    // Revoking is best effort: if the server cannot be reached the session
    // still ends on this device, and expires on its own on the server.
    try { await apiLogout(); } catch { /* see above */ }
    forgetLocally();
    focusCard();
    showStatus("");
    toast("Signed out. Your progress stays on this device.");
  });

  $("#signout-all").addEventListener("click", async () => {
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
      if (!e || e.status !== 401) { showError(explain(e, "Could not sign out everywhere. Please try again.")); return; }
    }
    forgetLocally();
    focusCard();
    showStatus("");
    toast("Signed out on every device.");
  });

  $("#account-delete").addEventListener("click", async () => {
    /* The handle is the word to type: it names the account that goes. */
    const s = getAccount();
    const handle = (s && s.user && s.user.handle) || "delete";
    const ok = await confirmModal({
      title: "Delete your account?",
      message: "Erases your account and everything stored for it on the server, on every device. This is immediate and cannot be undone. The copy of your progress in this browser is not touched.",
      confirmLabel: "Delete account",
      danger: true,
      typed: handle,
    });
    if (!ok) return;
    try {
      await deleteAccount();
    } catch (e) {
      // Never pretend. If the server did not confirm, the account is
      // still there and the card must keep saying so.
      showError(explain(e, "Your account could not be deleted. Please try again."));
      return;
    }
    const gone = getAccount();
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
