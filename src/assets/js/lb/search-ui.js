/* The leaderboards page's box that finds a board by words (release 275;
   the owner's design of December 1, 2026): each word typed narrows the
   boards (lb/picker.js findBoards); a result shows its board, or leads
   to a game's page; Enter takes the first, Escape empties the box. How
   many were found is said to a screen reader.

   Mounted by pages/leaderboards-boot.js, which shows the board in place,
   and pages/leaderboards-time-skill.js, which opens it by its address. */

import { findBoards } from "./picker.js";
import { links } from "./picker-ui.js";

const $ = (id) => document.getElementById(id);

export function mountSearch({ lang, onPick }) {
  const box = $("lb-search"), results = $("lb-search-results"), said = $("lb-search-said");
  if (!box || !results) return;
  const paint = () => {
    const q = box.value;
    const found = findBoards(q, { lang: lang(), links: links() });
    results.replaceChildren(...found.map((x) => {
      const li = document.createElement("li");
      const node = document.createElement(x.href ? "a" : "button");
      node.className = "lb-search__hit";
      node.textContent = x.name;
      if (x.href) node.href = x.href;
      else {
        node.type = "button";
        node.addEventListener("click", () => { box.value = ""; paint(); onPick(x.board); });
      }
      li.appendChild(node);
      return li;
    }));
    const typed = q.trim().length > 0;
    results.hidden = !typed || !found.length;
    if (said) said.textContent = !typed ? "" : found.length ? `${found.length} ${found.length === 1 ? "board" : "boards"} found.` : "No board has those words.";
  };
  box.addEventListener("input", paint);
  box.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      const first = results.querySelector(".lb-search__hit");
      if (first) { ev.preventDefault(); first.click(); }
    } else if (ev.key === "Escape" && box.value) {
      ev.preventDefault();
      box.value = "";
      paint();
    }
  });
}
