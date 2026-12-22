/* The guide's tabs (plans/guide-wiki.md, 2.5): the tabs pattern on the
   segmented control the page already holds. With scripts off every panel
   shows, one under another, each under its own name; this script marks
   the root ready, which hides the names and shows the tab list, and
   hides all but one panel. Arrow keys move and select, Home and End go
   to the ends, only the chosen tab is in the tab order, and a panel is
   in the order too. A set of tabs whose second tab is named for a
   computer opens on it at 768 px and wider.

   The choice is kept for the visit (sessionStorage, by the tab list's
   label): choosing On a computer once moves every Device list on the page
   and opens the next guide page on it. A browser with no storage keeps
   the choice for the page alone. */
const KEY = "gt:guide-tab:";
const read = (label) => { try { return sessionStorage.getItem(KEY + label); } catch (e) { return null; } };
const write = (label, name) => { try { sessionStorage.setItem(KEY + label, name); } catch (e) { /* no storage: the page alone */ } };

const sets = [];
for (const root of document.querySelectorAll("[data-gw-tabs]")) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  if (tabs.length < 2) continue;
  const label = (root.querySelector('[role="tablist"]') || root).getAttribute("aria-label") || "";
  const set = { label, tabs, show(i, focus) {
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i ? "true" : "false");
      t.tabIndex = k === i ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = k !== i;
      if (k === i && focus) t.focus();
    });
  } };
  /* A choice made here, kept and carried to the other lists of the label. */
  const choose = (i, focus) => {
    set.show(i, focus);
    const name = tabs[i].textContent.trim();
    write(label, name);
    for (const o of sets) if (o !== set && o.label === label) {
      const k = o.tabs.findIndex((t) => t.textContent.trim() === name);
      if (k >= 0) o.show(k);
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => choose(i));
    t.addEventListener("keydown", (e) => {
      const n = e.key === "ArrowRight" ? (i + 1) % tabs.length
        : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length
        : e.key === "Home" ? 0
        : e.key === "End" ? tabs.length - 1 : -1;
      if (n >= 0) { e.preventDefault(); choose(n, true); }
    });
  });
  root.setAttribute("data-ready", "");
  const kept = read(label), at = kept ? tabs.findIndex((t) => t.textContent.trim() === kept) : -1;
  set.show(at >= 0 ? at : matchMedia("(min-width: 768px)").matches && /computer/i.test(tabs[1].textContent) ? 1 : 0);
  sets.push(set);
}
