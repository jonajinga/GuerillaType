/* Whether the founder is here, on the help button (plans/live-help.md,
   L2; the owner's answer of December 8, 2026, 3).

   Nothing is asked of the account service before the first press (the
   same rule as L1; the coordinator's decision of December 9, 2026, after
   every page asked once it was idle, which the account card's gate
   refuses). When the panel opens, it asks (GET /help/presence, with no
   cookie, kept by the service's edge for 20 seconds), and again once a
   minute while it stays open and the tab shows; the Founder tab's live
   connection (help/chat.js) says so at once, through setFounder. When
   the panel closes, the asking stops and the button is the head again.

   While the panel is open and the founder is here, the button shows the
   founder's own picture with a small dot, and its name says so;
   otherwise it is the gorilla head. The picture is drawn as every person's is (social/person.js),
   and the mark keeps its theme's ink and paper. */
import { getPresence } from "../net/help-api.js";

const MINUTE = 60_000;
let button = null, hooks = {}, founder = null, timer = 0, last = 0, guide = true, open = false;
const listeners = new Set();

const NAME = "Ask the guide or talk with the founder";

/* Tell the panel too, when it is open. */
export function onFounder(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export const currentFounder = () => founder;

async function paint() {
  if (!button) return;
  const face = button.querySelector("[data-help-face]");
  const dot = button.querySelector("[data-help-dot]");
  const mark = button.querySelector("[data-brand-mark]");
  if (founder) {
    if (face) {
      try {
        const { fillDisc } = await import("../social/person.js");
        fillDisc(face, founder.name, founder.picture, null, undefined, { patch: false });
      } catch { /* the letter stays */ }
      face.hidden = false;
    }
    if (mark) mark.hidden = true;
    if (dot) dot.hidden = false;
    button.setAttribute("aria-label", `${NAME} (the founder is online)`);
    button.setAttribute("data-tip", "Ask the guide or talk with the founder");
    button.dataset.founder = "here";
  } else {
    if (face) face.hidden = true;
    if (mark) mark.hidden = false;
    if (dot) dot.hidden = true;
    button.setAttribute("aria-label", NAME);
    button.setAttribute("data-tip", "Ask the guide");
    delete button.dataset.founder;
  }
}

const same = (a, b) => (!a && !b) || (!!a && !!b && a.name === b.name && a.picture === b.picture);

/* A new state, from the read or from the panel's live connection. */
export function setFounder(next) {
  const f = next && typeof next.name === "string" ? { name: next.name, picture: typeof next.picture === "string" ? next.picture : null } : null;
  if (same(f, founder)) return;
  founder = f;
  if (hooks.markReady) hooks.markReady(guide || !!founder);
  paint();
  for (const fn of listeners) { try { fn(founder); } catch { /* one listener's fault */ } }
}

async function read() {
  last = Date.now();
  if (document.body && document.body.hasAttribute("data-running")) return;
  try {
    const p = await getPresence();
    if (p && typeof p.guide === "boolean") guide = p.guide;
    setFounder(p ? p.founder : null);
    if (hooks.markReady) hooks.markReady(guide || !!founder);
  } catch { /* unreachable: the button stays as it is */ }
}

function schedule() {
  clearTimeout(timer);
  if (!open || document.visibilityState !== "visible") return;
  timer = setTimeout(() => { read().finally(schedule); }, Math.max(0, MINUTE - (Date.now() - last)));
}

/* Whether the guide can answer, as the last read said. */
export const guideReady = () => guide;

/* The button and the switch's hooks, from help/switch.js. Asks nothing. */
export function attachPresence(b, h = {}) {
  button = b;
  hooks = h;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { if (open) schedule(); }
    else clearTimeout(timer);
  });
}

/* The panel opened: ask now, then once a minute while it stays open. */
export function panelOpened() {
  open = true;
  return read().finally(schedule);
}

/* The panel closed: no more asking, and the head again on the button. */
export function panelClosed() {
  open = false;
  clearTimeout(timer);
  founder = null;
  paint();
}
