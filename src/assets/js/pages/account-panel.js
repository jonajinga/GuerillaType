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
import { getProfiles, getActiveId } from "../profiles.js";
import { KEY_PUBLIC } from "../storage.js";
import {
  beginLogin, logout as apiLogout, logoutAll as apiLogoutAll,
  requestEmailLink, rerollHandle, deleteAccount, getMyPublic,
} from "../net/api.js";
import { $, toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";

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

  function paint(session) {
    const on = !!(session && session.user);
    signedIn.hidden = !on;
    signedOut.hidden = on;
    if (!on) return;
    $("#account-handle").textContent = session.user.handle || "";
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
    paintAsks(st.pending || []);
  }
  /* The pending questions, and the profiles kept local on an earlier
     answer, which can change their mind here. */
  function paintAsks(pending) {
    const kept = getProfiles().filter((p) => p && p.sync && p.sync.mode === "local");
    syncAsks.textContent = "";
    syncAsks.hidden = !pending.length && !kept.length;
    const row = (name, text, buttons) => {
      const li = document.createElement("li");
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = name || "Default";
      p.append(strong, document.createTextNode(text));
      const acts = document.createElement("div");
      acts.className = "settings-card__actions";
      for (const [label, fn] of buttons) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn btn--small"; b.textContent = label;
        b.addEventListener("click", () => { b.disabled = true; fn(); });
        acts.append(b);
      }
      li.append(p, acts);
      syncAsks.append(li);
    };
    for (const q of pending) {
      row(q.name, " on this device has progress that is not in your account.", [
        ["Add it to my account", () => engine && engine.decide(q.id, "account")],
        ["Keep it on this device only", () => engine && engine.decide(q.id, "local")],
      ]);
    }
    for (const p of kept) {
      row(p.name, " is kept on this device only.", [
        ["Add it to my account", () => engine && engine.decide(p.id, "account")],
      ]);
    }
  }
  function followSync(session) {
    if (!session) { engine = null; paintSync({ status: "off", pending: [] }); return; }
    loadSync().then((e) => {
      if (!e || engine === e) return;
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
      e.onSyncState((st) => { paintSync(st); look(); });
      paintSync(e.getSyncState());
      look();
    });
  }
  syncNowBtn.addEventListener("click", () => { if (engine) engine.syncNow(); });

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
  };
  let pubServer = null;      // the last answer from GET /me/public, or null
  let pubFor = null;         // the session that answer belongs to
  let pubSeq = 0;            // which call to followPublic is the latest
  const pubSay = (msg) => { pub.status.textContent = msg; pub.status.hidden = !msg; };
  const profileName = (id) => {
    const p = getProfiles().find((x) => x && x.id === id);
    return p ? (p.name || "Default") : null;
  };

  function paintPublic(session) {
    const on = !!(pubServer && pubServer.public);
    pub.toggle.checked = on;
    pub.toggle.disabled = !session || !pubServer;
    const handle = (session && session.user && session.user.handle) || (pubServer && pubServer.handle) || "";
    if (on && handle) {
      const path = "/u/" + encodeURIComponent(handle);
      pub.href.href = path;
      pub.href.textContent = location.origin + path;
      pub.link.hidden = false;
    } else {
      pub.link.hidden = true;
    }
    const active = getActiveId();
    const shown = on ? pubServer.profileId : null;
    pub.actions.hidden = !(on && shown !== active && profileName(active));
    if (!pub.actions.hidden) pub.switchBtn.textContent = `Show “${profileName(active)}” instead`;
    if (on) {
      const name = profileName(shown);
      pubSay(name
        ? `Showing the profile “${name}”. It is republished after each sync when it changes.`
        : "Showing a profile that is not in this browser. The device that holds it keeps it up to date.");
    } else if (pubServer) {
      pubSay("");
    }
  }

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

  paint(getAccount());
  followSync(getAccount());
  followPublic(getAccount());
  onAccountChange((s) => {
    paint(s);
    followSync(s);
    // A new handle is the same account: repaint the link, do not ask again.
    if (s && pubFor && pubFor.user && s.user.id === pubFor.user.id) { pubFor = s; paintPublic(s); }
    else followPublic(s);
  });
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

  $("#signout").addEventListener("click", async () => {
    // Revoking is best effort: if the server cannot be reached the session
    // still ends on this device, and expires on its own on the server.
    try { await apiLogout(); } catch { /* see above */ }
    forgetLocally();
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
    showStatus("");
    toast("Signed out on every device.");
  });

  $("#account-delete").addEventListener("click", async () => {
    const ok = await confirmModal({
      title: "Delete your account?",
      message: "Erases your account and everything stored for it on the server, on every device. This is immediate and cannot be undone. The copy of your progress in this browser is not touched.",
      confirmLabel: "Delete account",
      danger: true,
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
