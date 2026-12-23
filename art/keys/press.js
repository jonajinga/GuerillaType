/* The boards' own press: nothing is opened or saved, but a key answers, and a choice is made. */
{ const KEYS = ".mode-bar__opt,.seg__opt,.tabs__btn,.test-bar__btn,.tt-live-end,.btn"; let key = null, at = 0, t = 0, id = null;
const up = () => { clearTimeout(t); if (key) delete key.dataset.down; key = null; id = null; }, go = () => { clearTimeout(t); t = setTimeout(up, Math.max(0, 80 - (performance.now() - at))); };
addEventListener("pointerdown", (e) => { document.documentElement.dataset.pointer = ""; const k = e.target.closest(KEYS); if (!k || k.disabled || e.button) return; up(); key = k; at = performance.now(); k.dataset.down = ""; id = e.pointerId; }, true);
addEventListener("pointermove", (e) => { if (!key || e.pointerId !== id) return; const r = key.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) up(); });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, go);
addEventListener("keydown", (e) => { document.documentElement.removeAttribute("data-pointer"); const k = e.target.closest?.(KEYS); if (k && !e.repeat && (e.key === "Enter" || e.key === " ")) { up(); key = k; at = performance.now(); k.dataset.down = ""; } });
addEventListener("keyup", go);
addEventListener("click", (e) => { if (e.target.closest("a, summary, form, button, label")) e.preventDefault(); const o = e.target.closest(".mode-bar__opt,.seg__opt,.tabs__btn"); if (!o) return;
  for (const a of ["aria-checked", "aria-pressed", "aria-selected"]) if (o.hasAttribute(a) && o.parentElement) { o.parentElement.querySelectorAll(`:scope > [${a}]`).forEach((x) => x.setAttribute(a, String(x === o))); }
  const r = o.querySelector(":scope > input"); if (r) r.checked = true; }, true);
document.querySelectorAll("dialog[data-was-modal]").forEach((d) => { d.addEventListener("cancel", (e) => e.preventDefault()); d.showModal(); }); scrollTo(0, START);
addEventListener("message", (e) => { const m = e.data || {}; if (m.kind !== "keys") return; if (m.theme) { document.documentElement.dataset.theme = m.theme; const b = document.querySelector(".site-brand__mark"); if (b) { b.dataset.light ??= b.src; b.src = m.theme === "dark" ? b.dataset.dark : b.dataset.light; } } if ("after" in m) document.querySelector("[data-after]").media = m.after ? "all" : "not all"; });
parent.postMessage({ kind: "keys", ready: 1 }, "*"); }
