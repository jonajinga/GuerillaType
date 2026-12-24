/* A game's choices on its start screen, each shown as one picture that opens the others
   (partials/game-shell.njk, from `folds` in src/_data/games.js), such as Typing Race's
   car to race, and its place. A picture is what is pressed in its row, however
   that came to be pressed: by a person, by chance, or by the address. A choice
   closes its row again. */
export function gameFolds(root = globalThis.document) {
  const all = !root ? [] : [...root.querySelectorAll("[data-gx-fold]")];
  const rowOf = (b) => root.getElementById(b.dataset.gxFold);
  const open = (b, on) => { b.setAttribute("aria-expanded", String(on)); rowOf(b).hidden = !on; };
  for (const b of all) {
    const row = rowOf(b), img = b.querySelector("img"), name = b.querySelector(".gx-fold__name");
    const show = () => {
      const now = row.querySelector('[aria-pressed="true"]'); if (!now) return;
      const src = now.querySelector("img").getAttribute("src"); if (img.getAttribute("src") !== src) img.src = src;
      const label = now.querySelector(".gx-mode__label") || now.querySelector("span"); if (name.textContent !== label.textContent) name.textContent = label.textContent;
    };
    new MutationObserver(show).observe(row, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-pressed"] });
    show();
    b.addEventListener("click", () => { const on = b.getAttribute("aria-expanded") !== "true"; for (const x of all) open(x, x === b && on); });
    row.addEventListener("click", (e) => { if (!e.target.closest("[aria-pressed]")) return; open(b, false); b.focus({ preventScroll: true }); });
  }
}
