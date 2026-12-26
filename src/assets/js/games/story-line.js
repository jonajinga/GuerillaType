/* The line under the sky of a game that tells a story (Star by Star, World by
   World): the line being typed with the next one under it, and in their place,
   when the story is told, its name, its last word, and the way on.

   `game` is a telling (constellations-rules.js). The letters are changed in
   place, so a key touches one or two of them. The line and the next one are given the
   room of the longest there is, so that the sky keeps one size through a
   round. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The letters of a line as they stand (running-line.js): each cell's class
   is changed only where it differs. */
export function paintRow(cells, row) {
  const at = row.cursor;
  for (let i = 0; i < cells.length; i++) {
    const look = row.look(i), c = cells[i], base = c.dataset.gap ? "is-gap " : c.dataset.base ? `${c.dataset.base} ` : "", name = base + (i === at ? "is-cur" : look ? "is-done" : "") + (look === "wrong" ? " is-wrong" : "");
    if (c.className !== name) c.className = name;
  }
}

export function storyLine(line, leave) {
  const typed = document.getElementById("gx-typed"); line.classList.add("gx-sbs-line");
  typed.innerHTML = `<div class="gx-sbs__now" data-sky="now"></div><div class="gx-sbs__next" data-sky="next"></div>`;
  const now = typed.querySelector("[data-sky=now]"), next = typed.querySelector("[data-sky=next]");
  /* The end's own words, and the way on, outside the hidden line. */
  const tale = document.createElement("div"); tale.className = "gx-sbs__tale"; tale.hidden = true; tale.innerHTML = `<p class="gx-sbs__name"></p><p class="gx-sbs__after"></p><button type="button" class="btn gx-sbs__on" tabindex="-1">Go on <kbd>Enter</kbd></button>`;
  const on = tale.querySelector("button"); for (const e of ["pointerdown", "mousedown"]) on.addEventListener(e, (ev) => ev.preventDefault()); on.addEventListener("click", () => leave()); line.append(tale);
  let drawn = -1, cells = [], roomFor = 0;
  return {
    paint(game) {
      const s = game.state;
      if (drawn !== s.line) {
        drawn = s.line; now.innerHTML = game.text.split(" ").map((w) => `<span class="gx-sbs__w">${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}<i class="is-gap" data-gap="1"> </i></span>`).join("");
        cells = [...now.querySelectorAll("i")]; if (cells.length) cells.pop().remove(); next.textContent = game.next;
      }
      paintRow(cells, game.row);
      line.toggleAttribute("data-bad", s.bad);
    },
    /* The lines there may be, and those that may stand second. */
    room(firsts, seconds) {
      const wide = typed.clientWidth; if (!wide || wide === roomFor) return; roomFor = wide;
      for (const [el, all] of [[now, firsts], [next, seconds]]) { const was = [...el.childNodes]; el.style.minHeight = "0"; let tall = 0; for (const text of all) { el.textContent = text; tall = Math.max(tall, el.offsetHeight); } el.replaceChildren(...was); el.style.minHeight = `${tall}px`; }
    },
    /* The story told, and another begun. */
    end(name, after) { tale.firstElementChild.textContent = name; tale.children[1].innerHTML = after; typed.hidden = true; tale.hidden = false; },
    /* Every letter of the line done, and the next not yet begun. */
    done() { for (const c of cells) c.className = c.dataset.gap ? "is-gap is-done" : "is-done"; },
    again() { typed.hidden = false; tale.hidden = true; drawn = -1; },
    remove() { line.classList.remove("gx-sbs-line"); line.removeAttribute("data-bad"); tale.remove(); typed.hidden = false; typed.innerHTML = ""; },
  };
}
