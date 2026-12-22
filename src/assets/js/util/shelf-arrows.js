/* A shelf's arrows (partials/shelf.njk): with a mouse, Back and More
   beside See all move the row a screen of cards at a time, and hide when
   the row fits. Shared by the Library's shelves (pages/library-shelves.js)
   and the shelf at the top of a kind's list (pages/kind-front.js), which
   had none until the owner saw the short stories' shelf without them
   (November 29, 2026). */
const FINE = typeof matchMedia === "function" ? matchMedia("(hover: hover) and (pointer: fine)") : null;
export function arrowsFor(section) {
  if (!section || !(FINE && FINE.matches)) return;
  const box = section.querySelector("[data-shelf-arrows]");
  const row = section.querySelector("[data-shelf-row]");
  if (!box || !row) return;
  const [back, more] = box.querySelectorAll("[data-shelf-step]");
  const set = () => {
    const room = row.scrollWidth - row.clientWidth;
    back.disabled = row.scrollLeft <= 1;
    more.disabled = row.scrollLeft >= room - 1;
    box.hidden = room <= 1;
  };
  if (!box.dataset.wired) {
    box.dataset.wired = "";
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-shelf-step]");
      if (!b || b.disabled) return;
      const card = row.querySelector(".shelf__item");
      const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || "0") : 160;
      const cs = getComputedStyle(row);
      const room = row.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
      const n = Math.max(1, Math.round((room + parseFloat(cs.columnGap || "0")) / step));
      row.scrollBy({ left: Number(b.dataset.shelfStep) * n * step });
    });
    row.addEventListener("scroll", () => requestAnimationFrame(set), { passive: true });
    addEventListener("resize", set, { passive: true });
  }
  set();
}

