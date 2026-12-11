/* One question, asked one way: is motion allowed? (release 431)

   Motion is allowed unless the person turned the Motion switch off in
   Settings (the head of every page copies it to data-motion="off" on
   <html> before first paint, from gt:motion) or the device asks for
   reduced motion. Every script that used to ask matchMedia in its own
   words asks here, and the CSS has a twin rule under
   :root[data-motion="off"] for each reduced-motion rule. */

const QUERY = "(prefers-reduced-motion: reduce)";

const deviceReduces = () => {
  try { return typeof matchMedia === "function" && matchMedia(QUERY).matches; } catch { return false; }
};

export const motionAllowed = () => {
  try { if (document.documentElement.getAttribute("data-motion") === "off") return false; } catch {}
  return !deviceReduces();
};

export const reducedMotion = () => !motionAllowed();

/* cb(allowed) runs whenever either source changes. Returns the way to stop. */
export const onMotionChange = (cb) => {
  let mq = null;
  let mo = null;
  const fire = () => { try { cb(motionAllowed()); } catch {} };
  try {
    if (typeof matchMedia === "function") {
      mq = matchMedia(QUERY);
      if (mq.addEventListener) mq.addEventListener("change", fire);
      else if (mq.addListener) mq.addListener(fire);
    }
  } catch {}
  try {
    if (typeof MutationObserver === "function") {
      mo = new MutationObserver(fire);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    }
  } catch {}
  return () => {
    try { if (mq) { if (mq.removeEventListener) mq.removeEventListener("change", fire); else if (mq.removeListener) mq.removeListener(fire); } } catch {}
    try { if (mo) mo.disconnect(); } catch {}
  };
};

/* The switch: on removes the key and the attribute, off writes both. */
export const setMotionPref = (on) => {
  try { if (on) localStorage.removeItem("gt:motion"); else localStorage.setItem("gt:motion", "off"); } catch {}
  try {
    if (on) document.documentElement.removeAttribute("data-motion");
    else document.documentElement.setAttribute("data-motion", "off");
  } catch {}
};
