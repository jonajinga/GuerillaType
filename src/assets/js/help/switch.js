/* Ask the guide (plans/live-help.md, L1): the button's few lines that run
   on every page of the build with accounts, from main.js. Nothing else
   loads before the button is pressed.

   - The Settings switch, "Ask the guide button" (helpButton, on by
     default). Its value is copied to localStorage gt:help, which the head
     of every page reads before the first paint (base.njk), so a button
     turned off never flashes on.
   - Whether the guide can answer. Nothing is asked of the account
     service before the first press (plans/live-help.md, L1, page
     weight). The panel asks (GET /help/presence) when it opens; while
     the service has no model key, or the founder has switched the guide
     off, the panel says so. The button stays: the Founder tab and the
     contact form still work (the owner, December 10, 2026).
   - The first press loads the panel (help/panel.js).
   - L2: whether the founder is here (help/presence.js), asked only
     while the panel is open, never before the first press. */

const root = document.documentElement;

export function syncHelpSwitch(prefs) {
  const off = !!prefs && prefs.helpButton === false;
  try { off ? localStorage.setItem("gt:help", "off") : localStorage.removeItem("gt:help"); } catch {}
  off ? root.setAttribute("data-help", "off") : root.removeAttribute("data-help");
}

export function initHelpButton(prefs) {
  const button = document.getElementById("help-fab-button");
  if (!button) return;
  syncHelpSwitch(prefs);
  let loading = null;
  const open = (opts = {}) => {
    loading = loading || import("./presence.js").then((m) => { m.attachPresence(button); return import("./panel.js"); });
    loading.then((m) => m.openHelpPanel(button, opts)).catch(() => { loading = null; });
  };
  button.addEventListener("click", () => open());
  /* Search's no-results row, Ask the guide (search.js): opens the box
     with the person's words in its field. They are sent only if the
     person presses Ask there. */
  window.gtAskTheGuide = (question) => open({ question });
  /* A notice of my reply in a live chat links here with ?chat=<id>
     (push-rules.js, urlFor; the Field Post): the box opens on that
     conversation's Founder tab, and the address loses the id. Pressing
     the notice is the first press, so nothing is asked before it. */
  const chat = new URLSearchParams(location.search).get("chat");
  if (chat && /^[A-Za-z0-9_-]{8,40}$/.test(chat)) {
    try { sessionStorage.setItem("gt:help:chat-id", chat); } catch {}
    const u = new URL(location.href);
    u.searchParams.delete("chat");
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    open({ tab: "founder" });
  }
}
