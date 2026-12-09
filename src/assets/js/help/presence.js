/* Whether the founder is here, on the help button (plans/live-help.md,
   L2; the owner's answer of December 8, 2026, 3).

   While the panel is closed, the button asks the account service once
   the page is idle (GET /help/presence, with no cookie, kept by the
   service's edge for 20 seconds), then once a minute while the tab is
   visible, and not at all while it is hidden or a run is going. With the
   panel open, its live connection (help/chat.js) says so at once, through
   setFounder.

   While the founder is here, the button shows the founder's own picture
   with a small dot, and its name says so; otherwise it is the gorilla
   head. The picture is drawn as every person's is (social/person.js),
   and the mark keeps its theme's ink and paper. */
import { getPresence } from "../net/help-api.js";

const MINUTE = 60_000;
let button = null, hooks = {}, founder = null, timer = 0, last = 0, guide = true;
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
  if (document.visibilityState !== "visible") return;
  timer = setTimeout(() => { read().finally(schedule); }, Math.max(0, MINUTE - (Date.now() - last)));
}

/* Whether the guide can answer, as the last read said. */
export const guideReady = () => guide;

export function startPresence(b, h = {}) {
  button = b;
  hooks = h;
  if (document.documentElement.getAttribute("data-help") === "off") return;
  const first = () => { read().finally(schedule); };
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  if (document.readyState === "complete") idle(first, { timeout: 5000 });
  else window.addEventListener("load", () => idle(first, { timeout: 5000 }), { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { if (last) schedule(); }
    else clearTimeout(timer);
  });
}

/* The panel opened: ask now, rather than wait for the minute. */
export function readNow() { return read().finally(schedule); }
