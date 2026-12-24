/* What lies over a painted stage takes the theme's own colors: a plate's paper
   and ink, the quieter ink of what is typed, the font, and the edge of the word
   in hand, which is gold on a dark paper and rust on a pale one. Read from the
   stage's CSS, and read again when the theme changes.

     const look = lookOf(box, changed);  look.now  { paper, ink, soft, on, font } */
export function lookOf(box, changed = () => {}) {
  const pen = document.createElement("canvas").getContext("2d"), look = { now: null };
  function read() {
    const cs = getComputedStyle(box), v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d, paper = v("--bg-0", "#fff");
    pen.fillStyle = "#ffffff"; pen.fillStyle = paper;
    const m = /^#(..)(..)(..)/.exec(String(pen.fillStyle)), pale = !m || 0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16) > 140;
    look.now = { paper, ink: v("--fg-0", "#111"), soft: v("--fg-2", "#555"), on: pale ? "#b3451c" : "#ffc766", font: v("--font-typing", "monospace") };
  }
  read();
  const again = () => { read(); changed(look.now); };
  const watch = new MutationObserver(again), mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  if (mq && mq.addEventListener) mq.addEventListener("change", again);
  look.stop = () => { watch.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener("change", again); };
  return look;
}
