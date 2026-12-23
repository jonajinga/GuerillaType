/* A figure's second line, as a tooltip on its row (the declutter,
   December 9, 2026: "a tip on the row for a figure's detail").

   A row of Stats may hold a `data-tip-sub` line under its label: last
   month's figure, what a figure needs before it shows. The line stays in
   the row as visually hidden text, so a screen reader still hears it
   after the label, and its words open as the row's tooltip on hover and
   on a tap. A line the page leaves empty leaves no tooltip. Kept in step
   as the page writes the lines, since the reports draw after the page
   loads. */
export function quietSubs(root) {
  if (!root) return () => {};
  const run = () => {
    for (const sub of root.querySelectorAll("[data-tip-sub]")) {
      const text = sub.textContent.replace(/ /g, " ").trim();
      const row = sub.closest(".glist__row, .fig-row, .fig-col, .fig-lead__note, .fig-note");
      sub.classList.add("visually-hidden");
      if (!row) continue;
      if (text) {
        if (row.getAttribute("data-tip") !== text) {
          row.setAttribute("data-tip", text);
          if (row._tippy) row._tippy.setContent(text);
        }
      } else if (row.hasAttribute("data-tip")) {
        row.removeAttribute("data-tip");
        if (row._tippy) row._tippy.destroy();
      }
    }
  };
  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; run(); }); };
  run();
  try { new MutationObserver(later).observe(root, { childList: true, characterData: true, subtree: true }); } catch {}
  return run;
}

/* The heading of the section that holds `el`. */
export function headingOf(el) {
  const sec = el && el.closest ? el.closest(".stats-section") : null;
  const own = sec ? sec.querySelector(".stats-section__title h3, h3") : null;
  if (own) return own;
  /* A report's sections have no heading of their own: the report's. */
  const view = el && el.closest ? el.closest("[data-stats-view]") : null;
  return view ? view.querySelector(".page-title__heading") : null;
}

/* Say `text` as the tooltip of `target` (a heading or a row), or take
   it away when there is none. Kept in step with a tooltip already
   built, and a tooltip open on a phone stays up until it is closed. */
export function tipOn(target, text) {
  if (!target) return;
  if (text) {
    if (target.getAttribute("data-tip") !== text) {
      target.setAttribute("data-tip", text);
      if (target._tippy) target._tippy.setContent(text);
    }
  } else if (target.hasAttribute("data-tip")) {
    target.removeAttribute("data-tip");
    if (target._tippy) target._tippy.destroy();
  }
}
