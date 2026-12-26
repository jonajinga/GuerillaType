/* The end card of a round played together (plans/games-together.md, T4):
   one frame for every game in the room, so a new game brings its own
   figures and nothing else.

   A game's `result` gives
     { caption, head: ["Seat", ...], rows: [{ n, name, game, cells, group? }], line? }
   `head` names the columns, the seat first. `rows` are the seats, each
   with its number `n`, its name, whether the game played it, and one cell
   for each column after the first: its part in the round. `group` names a
   side, where the game has sides. `line` is the round's own line, if it
   has one.

   The frame adds to each seat its mark, its pace, and who typed it, under
   the name, so that eight seats and a long name wrap and nothing is cut.

     endCard(card, { mark(n), pace(n), typed(n) })  ->  HTML

   `mark(n)` is the seat's mark as HTML; `pace(n)` its pace as text, or ""
   where the game has none; `typed(n)` one of TYPED, as the room says. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* A codename may break between its parts, never inside its number. */
const parts = (name) => esc(name).replace(/([a-z])(?=[A-Z0-9])/g, "$1<wbr>");

/* Who typed a seat. The room's proof (T1) says "person"; until it has, a
   seat a person held says nothing, which claims nothing. */
export const TYPED = Object.freeze({ none: 0, person: 1, game: 2, unproved: 3 });
export const TYPED_TEXT = Object.freeze({ [TYPED.person]: "Typed by a person", [TYPED.game]: "Played by the game", [TYPED.unproved]: "Played by the game" });
export const NO_BOARD = "A round played here is on no board.";

export function endCard(card, { mark = () => "", pace = () => "", typed = () => TYPED.none } = {}) {
  if (!card || !card.rows || !card.rows.length) return "";
  const span = card.head.length;
  let group = "";
  const rows = card.rows.map((x) => {
    const top = x.group && x.group !== group ? `<tr><th scope="rowgroup" colspan="${span}" class="tg-side">${esc(x.group)}</th></tr>` : "";
    group = x.group;
    const how = x.game ? TYPED.game : typed(x.n), went = pace(x.n), by = TYPED_TEXT[how] || "";
    return `${top}<tr><th scope="row"><span class="tg-end__who">${mark(x.n)}<span class="tg-end__name">${parts(x.name)}</span></span>${went ? `<span class="tg-end__pace">${esc(went)}</span>` : ""}${by ? `<span class="tg-played" data-typed="${how}">${by}</span>` : ""}</th>${x.cells.map((c) => `<td class="gx-end__num">${esc(c)}</td>`).join("")}</tr>`;
  }).join("");
  return `<table class="gx-end__table tg-end__table"><caption>${esc(card.caption)}</caption><thead><tr>${card.head.map((h, i) => `<th scope="col"${i ? ' class="gx-end__num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`
    + (card.line ? `<p class="tg-end__line">${esc(card.line)}</p>` : "")
    + `<p class="tg-end__board">${NO_BOARD}</p>`;
}
