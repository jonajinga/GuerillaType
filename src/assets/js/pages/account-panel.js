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

import { bootAccount, getAccount, onAccountChange, adopt, forgetLocally } from "../account.js";
import {
  beginLogin, logout as apiLogout, logoutAll as apiLogoutAll,
  requestEmailLink, rerollHandle, deleteAccount,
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

  paint(getAccount());
  onAccountChange((s) => paint(s));
  bootAccount().then((r) => {
    offline = !!(r && r.offline && r.state === "signed-in");
    paint(getAccount());
    if (r && r.fresh) showStatus("You are signed in.");
  });

  $("#signin-google").addEventListener("click", () => beginLogin("google", "/settings/"));
  $("#signin-github").addEventListener("click", () => beginLogin("github", "/settings/"));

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
      await requestEmailLink(email, "/settings/");
      // Said the same way whether or not the address has an account:
      // the API does not tell us, and neither should this.
      showStatus(`If ${email} can receive mail, a sign-in link is on its way. It works once and expires in 15 minutes.`);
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
    forgetLocally();
    showStatus("Your account has been deleted. Your progress is still in this browser.");
  });
}
