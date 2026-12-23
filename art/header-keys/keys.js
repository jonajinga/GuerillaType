/* The press, for the header's buttons: the phone bar's own rules (wireKeys in
   nav.js) with the row as the argument. On the site this would be one shared
   function called twice, not a copy. A key goes down at pointerdown, stays
   down 80 ms at the least, and comes up if the pointer slides off it. */
export function wireKeys(row, keys) {
  const DOWN_MS = 80, keyOf = (e) => e.target.closest?.(keys) || null;
  let key = null, at = 0, timer = 0, id = null;
  const up = () => { clearTimeout(timer); if (key) delete key.dataset.down; key = null; id = null; };
  const down = (k) => { up(); key = k; at = performance.now(); k.dataset.down = ""; };
  const letGo = () => { clearTimeout(timer); timer = setTimeout(up, Math.max(0, DOWN_MS - (performance.now() - at))); };
  row.addEventListener("pointerdown", (e) => { const k = keyOf(e); if (k && e.isPrimary && e.button === 0) { down(k); id = e.pointerId; } }, { passive: true });
  addEventListener("pointermove", (e) => { if (!key || e.pointerId !== id) return; const r = key.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) up(); }, { passive: true });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => { if (e.pointerId === id) letGo(); }, { passive: true });
  row.addEventListener("keydown", (e) => { const k = keyOf(e); if (k && !e.repeat && (e.key === "Enter" || e.key === " ")) down(k); });
  row.addEventListener("keyup", (e) => { if (key && (e.key === "Enter" || e.key === " ")) letGo(); });
  row.addEventListener("focusout", () => { if (key && id === null) letGo(); });
}
