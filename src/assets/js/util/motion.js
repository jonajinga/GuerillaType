/* One question, asked one way: is motion allowed? (release 431)

   Motion is allowed unless the person turned the Motion switch off in
   Settings (the head of every page copies it to data-motion="off" on
   <html> before first paint, from gt:motion) or the device asks for
   reduced motion. Every script that used to ask matchMedia in its own
   words asks here, and the CSS has a twin rule under
   :root[data-motion="off"] for each reduced-motion rule. */

const QUERY = "(prefers-reduced-motion: reduce)";

/* Both answers are read once and then kept fresh by the browser's own
   change events, so asking costs a comparison and nothing more. The
   on-screen keyboard asks on every key, and a key must never wait
   (scripts/check-typing-perf.mjs). */
let ready = false;
let deviceOff = false;
let switchOff = false;
const listeners = new Set();
const tell = () => { const ok = !(deviceOff || switchOff); for (const cb of listeners) { try { cb(ok); } catch {} } };
const readSwitch = () => { try { return document.documentElement.getAttribute("data-motion") === "off"; } catch { return false; } };
const start = () => {
  ready = true;
  switchOff = readSwitch();
  try {
    if (typeof matchMedia === "function") {
      const mq = matchMedia(QUERY);
      deviceOff = !!mq.matches;
      const on = (e) => { const was = deviceOff; deviceOff = !!e.matches; if (was !== deviceOff) tell(); };
      if (mq.addEventListener) mq.addEventListener("change", on);
      else if (mq.addListener) mq.addListener(on);
    }
  } catch {}
  try {
    if (typeof MutationObserver === "function") {
      new MutationObserver(() => { const was = switchOff; switchOff = readSwitch(); if (was !== switchOff) tell(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    }
  } catch {}
};

export const motionAllowed = () => {
  if (!ready) start();
  return !(deviceOff || switchOff);
};

export const reducedMotion = () => !motionAllowed();

/* A token of the set (partials/tokens.css) for a motion a script starts:
   element.animate() takes no var(). The value is the one this browser
   can read, since the stylesheet asks before it uses linear(). */
export const motionToken = (name, fallback = "ease") => {
  try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch { return fallback; }
};

/* cb(allowed) runs whenever either source changes. Returns the way to stop. */
export const onMotionChange = (cb) => {
  if (!ready) start();
  listeners.add(cb);
  return () => { listeners.delete(cb); };
};

/* The switch: on removes the key and the attribute, off writes both. */
export const setMotionPref = (on) => {
  if (!ready) start();
  try { if (on) localStorage.removeItem("gt:motion"); else localStorage.setItem("gt:motion", "off"); } catch {}
  try {
    if (on) document.documentElement.removeAttribute("data-motion");
    else document.documentElement.setAttribute("data-motion", "off");
  } catch {}
  /* The page change's rule (the head of every page, release 451) goes with the switch. */
  try { const pc = document.getElementById("gt-page-change"); if (pc) pc.media = on ? "(prefers-reduced-motion: no-preference)" : "not all"; } catch {}
  const was = switchOff;
  switchOff = !on;
  if (was !== switchOff) tell();
};
