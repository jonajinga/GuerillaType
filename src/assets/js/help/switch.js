/* Ask the guide (plans/live-help.md, L1): the button's few lines that run
   on every page of the build with accounts, from main.js. Nothing else
   loads before the button is pressed.

   - The Settings switch, "Ask the guide button" (helpButton, on by
     default). Its value is copied to localStorage gt:help, which the head
     of every page reads before the first paint (base.njk), so a button
     turned off never flashes on.
   - Whether the guide can answer. Asked once a tab, after the page is
     idle (GET /help/presence, no cookie), and kept for the tab in
     sessionStorage gt:help:ready. While the account service has no
     model key, or the founder has switched the guide off, the button
     hides itself.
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

async function checkReady() {
  let known = null;
  try { known = sessionStorage.getItem("gt:help:ready"); } catch {}
  if (known === "yes" || known === "no") return;
  try {
    const { getPresence } = await import("../net/help-api.js");
    const p = await getPresence();
    markReady(!!(p && p.guide));
  } catch {
    /* Offline or the service is down: leave the button, which says so
       plainly when pressed. Nothing is kept, so the next page asks again. */
  }
}

export function initHelpButton(prefs) {
  const button = document.getElementById("help-fab-button");
  if (!button) return;
  syncHelpSwitch(prefs);
  let loading = null;
  button.addEventListener("click", () => {
    loading = loading || import("./panel.js");
    loading.then((m) => m.openHelpPanel(button, { markReady })).catch(() => { loading = null; });
  });
  if (root.getAttribute("data-help") === "off") return;
  const later = () => { checkReady(); };
  if ("requestIdleCallback" in window) requestIdleCallback(later, { timeout: 5000 });
  else setTimeout(later, 2000);
}
