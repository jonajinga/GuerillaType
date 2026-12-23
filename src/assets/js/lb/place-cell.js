/* A place on a board of people, set in a column of its own
   (plans/small-details.md, number 1; the family's "place"): the first
   three on a medal's color (P5, November 14, 2026), the rest a plain
   number, and the name beside it. The number is drawn from data-n by
   leaderboards.css, for the eye alone; a screen reader, a search in the
   page and a gate read "4th " before the name, as they always have.

   placeLabel(label, rank, words, ...who)  fills a row's label.
     words   what is read for the place ("4th ")
     who     the name: text, or nodes (social/codename.js codenameBits) */
export function placeLabel(label, rank, words, ...who) {
  const n = Math.max(1, Math.floor(Number(rank)) || 1);
  const num = document.createElement("span");
  num.className = n <= 3 ? `place__n lb__medal lb__medal--${n}` : "place__n";
  num.dataset.n = String(n);
  num.setAttribute("aria-hidden", "true");
  const said = document.createElement("span");
  said.className = "visually-hidden";
  said.textContent = words;
  const name = document.createElement("span");
  name.className = "place__who";
  name.append(...who);
  label.classList.add("place");
  label.append(num, said, name);
}
