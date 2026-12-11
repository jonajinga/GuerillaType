// Tabs: with scripts off every panel shows, one under another, each
// under its own name. With scripts on, one shows at a time.
for (const root of document.querySelectorAll("[data-gw-tabs]")) {
  const tabs = [...root.querySelectorAll("[role=tab]")];
  const show = (i, focus) => tabs.forEach((t, k) => {
    t.setAttribute("aria-selected", k === i ? "true" : "false");
    t.tabIndex = k === i ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = k !== i;
    if (k === i && focus) t.focus();
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    t.addEventListener("keydown", (e) => {
      const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (n >= 0) { e.preventDefault(); show(n, true); }
    });
  });
  root.setAttribute("data-ready", "");
  show(matchMedia("(min-width: 768px)").matches && tabs.length > 1 && /computer/i.test(tabs[1].textContent) ? 1 : 0);
}
