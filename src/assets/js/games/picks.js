/* The row of pictures on a game's start screen (partials/game-shell.njk, from
   `picks` in src/_data/games.js): the hour of a city, or a ship. One is drawn by
   chance when the page opens and before each new round, until a person presses
   one; that one then holds for as long as the page is open. */
export function gamePicks(root = globalThis.document) {
  const all = !root ? [] : [...root.querySelectorAll("[data-gx-pick]")], ids = all.map((b) => b.dataset.gxPick);
  let now = "", held = false, used = false;
  const set = (id) => { now = id; for (const b of all) b.setAttribute("aria-pressed", b.dataset.gxPick === id ? "true" : "false"); };
  const draw = () => { const rest = ids.filter((id) => id !== now); set(rest[Math.floor(Math.random() * rest.length)] || ids[0] || ""); };
  for (const b of all) b.addEventListener("click", () => { held = true; set(b.dataset.gxPick); });
  /* The page may have drawn one already, before this code came. */
  const shown = all.find((b) => b.getAttribute("aria-pressed") === "true");
  if (shown) now = shown.dataset.gxPick; else draw();
  return {
    get now() { return now; },
    /* For a round: the one shown, then another after it. */
    take() { if (used && !held) draw(); used = true; return now || undefined; },
  };
}
