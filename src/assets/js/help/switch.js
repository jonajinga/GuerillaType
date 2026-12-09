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
     off, the panel says so and the button hides itself for the tab
     (sessionStorage gt:help:ready, read by the head of every page).
   - The first press loads the panel (help/panel.js). */

const root = document.documentElement;

export function syncHelpSwitch(prefs) {
  const off = !!prefs && prefs.helpButton === false;
  try { off ? localStorage.setItem("gt:help", "off") : localStorage.removeItem("gt:help"); } catch {}
  off ? root.setAttribute("data-help", "off") : root.removeAttribute("data-help");
}

function markReady(ok) {
  try { sessionStorage.setItem("gt:help:ready", ok ? "yes" : "no"); } catch {}
  ok ? root.removeAttribute("data-help-ready") : root.setAttribute("data-help-ready", "no");
}

/* While the typing area has focus, the button steps aside, so it never
   sits over the words or the keyboard: html[data-help-typing]. Two
   listeners, on focus changes only, never on a key. */
function followTyping() {
  const typing = (el) => !!el && el.id === "tt-input";
  const set = (on) => (on ? root.setAttribute("data-help-typing", "") : root.removeAttribute("data-help-typing"));
  document.addEventListener("focusin", (e) => set(typing(e.target)));
  document.addEventListener("focusout", (e) => { if (typing(e.target)) set(typing(e.relatedTarget)); });
  set(typing(document.activeElement));
}

export function initHelpButton(prefs) {
  const button = document.getElementById("help-fab-button");
  if (!button) return;
  syncHelpSwitch(prefs);
  followTyping();
  let loading = null;
  button.addEventListener("click", () => {
    loading = loading || import("./panel.js");
    loading.then((m) => m.openHelpPanel(button, { markReady })).catch(() => { loading = null; });
  });
}
