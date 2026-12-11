(() => {
  const [animate, spring] = window.a;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = () => document.documentElement;
  if (root()) root().classList.add("m-enter"); else new MutationObserver((_, o) => { if (root()) { root().classList.add("m-enter"); o.disconnect(); } }).observe(document, { childList: true });
  const sp = { type: spring, bounce: 0.2, duration: 0.35 };
  addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main");
    if (main) animate(main, { opacity: [0, 1] }, { duration: 0.18 }).finished.then(() => document.documentElement.classList.remove("m-enter"), () => {});
    else document.documentElement.classList.remove("m-enter");
    const watchOpen = (sel, from) => { const el = document.querySelector(sel); if (!el) return;
      new MutationObserver(() => { if (el.open && !el.dataset.closing) animate(el, { opacity: [0, 1], transform: [from, "none"] }, sp); }).observe(el, { attributes: true, attributeFilter: ["open"] }); };
    watchOpen(".site-search", "translateY(-8px) scale(.98)");
    watchOpen(".picture-menu", innerWidth < 768 ? "translateY(32px)" : "translateY(-8px) scale(.98)");
    const res = document.getElementById("tt-results");
    if (res) new MutationObserver(() => { if (!res.hidden) animate(res, { opacity: [0, 1], transform: ["translateY(16px)", "none"] }, sp); }).observe(res, { attributes: true, attributeFilter: ["hidden"] });
  });
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.target === "_blank") return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault();
    const main = document.querySelector("main");
    const go = () => { location.href = u.href; };
    if (!main) return go();
    animate(main, { opacity: 0 }, { duration: 0.12 }).finished.then(go, go);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) { const m = document.querySelector("main"); if (m) m.style.opacity = ""; } });
})();
