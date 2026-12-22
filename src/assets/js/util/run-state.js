/* The one mark of a run in progress: data-running on <body>, from the
   first key of a test or game until it ends, paused or not.

   The typing engine (practice page, home page) and every game set it
   through here, and the navigation reads it (plans/navigation.md,
   sections 5 and 7): a computer's test bar and the phone's bottom bar
   step aside. The header stays (the owner's request of 1 November 2026). Nothing else about a run lives
   here; the engine and the games keep their own state. */
export function setRunning(on) {
  const b = typeof document !== "undefined" && document.body;
  if (!b) return;
  if (on) { if (!b.hasAttribute("data-running")) b.setAttribute("data-running", ""); }
  else {
    if (b.hasAttribute("data-running")) b.removeAttribute("data-running");
    if (b.hasAttribute("data-paused")) b.removeAttribute("data-paused");
  }
}

/* data-paused on <body>, beside data-running, while a run is paused by
   the person (Pause in More, a game's Pause): "/" opens search then, as
   it does when no run is going (shortcuts.js). */
export function setPaused(on) {
  const b = typeof document !== "undefined" && document.body;
  if (!b) return;
  b.toggleAttribute("data-paused", !!on && b.hasAttribute("data-running"));
}
