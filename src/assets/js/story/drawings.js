/* The small pictures of the picture stories and of the units of Subjects
   (partials/drawing.njk). The browser asks for one when it is about to be
   seen. Two things are added here: `soon` asks for those of a folded card
   as somebody reaches for it, so that they stand there when it opens, and
   `keep` puts the rest by for a page opened with no connection, once it is
   quiet, where this site is already kept in this browser. */

/* Those of the theme in use. */
const shown = (host) => [...host.querySelectorAll("img.drawing")].filter((e) => getComputedStyle(e).display !== "none");

export function soon(card, host) {
  const ask = () => { for (const e of shown(host)) e.loading = "eager"; };
  for (const on of ["pointerenter", "pointerdown", "focusin"]) card.addEventListener(on, ask, { once: true, passive: true });
}

export function keep(host = document) {
  const line = navigator.connection;
  if (!navigator.serviceWorker || !navigator.serviceWorker.controller || (line && line.saveData)) return;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
  const next = async () => {
    for (const e of shown(host)) if (!e.complete || !e.naturalWidth) await fetch(e.src, { priority: "low" }).then((r) => r.blob()).catch(() => null);
  };
  const begin = () => setTimeout(() => idle(next), 1500);
  if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
}
