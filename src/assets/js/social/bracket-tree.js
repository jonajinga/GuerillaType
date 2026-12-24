/* A camp's bracket drawn as a tree (plans/plain-to-seen.md, the second
   sweep, direction A): the first round's names at the left, a picture for
   each person who goes through, and the trophy at the end. Your own line is
   heavy, a line not decided yet is dashed, and who went out is set lighter.

   The tree is out of a screen reader's sight; the rows of pages/
   bracket-page.js (drawRounds) stand beside it and say the same in words. */

import { iconNode } from "../util/icons.js";
import { discNode } from "./person.js";
import { nameOf, roundName, treeOf } from "./bracket.js";

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

/* The tree as an element. `people` maps a codename to { pic, rankNo }. */
export function drawTree(b, people = new Map()) {
  const t = treeOf(b), at = (c) => ((c + 0.5) / t.cols) * 100, row = (y) => ((y + 0.5) / t.rows) * 100;
  const box = el("div", "tree");
  box.setAttribute("aria-hidden", "true");
  box.style.setProperty("--rows", t.rows);
  const heads = el("div", "tree__heads");
  for (let r = 1; r <= b.rounds; r++) {
    const h = el("span", !b.ended && r === b.round ? "is-now" : "", roundName(r, b.rounds));
    /* The first stands over the names; each later one over its people. */
    if (r > 1) h.style.left = `${at(r - 2)}%`;
    (r > 1 ? heads : box).append(h);
    if (r === 1) h.classList.add("tree__first");
  }
  const names = el("ol", "tree__names");
  for (const n of t.names) names.append(el("li", n.p.me ? "is-me" : n.out ? "is-out" : "", nameOf(n.p)));
  const field = el("div", "tree__field");
  const paths = t.lines.map((l) => {
    const turn = l.to === 0 ? at(0) * 0.4 : at(l.to) - (at(1) - at(0)) * 0.42;
    const d = l.stem ? `M${turn} ${row(l.mid)}H${at(l.to)}` : `M${l.x == null ? 0 : at(l.x)} ${row(l.y)}H${turn}V${row(l.mid)}`;
    return [l.kind, d];
  });
  /* Yours last, over the rest. */
  paths.sort((p, q) => (p[0] === "mine") - (q[0] === "mine"));
  field.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">${paths.map(([k, d]) => `<path class="tree__${k}" d="${d}"/>`).join("")}</svg>`;
  for (const n of t.nodes) {
    const s = el("span", `tree__node${n.end ? " tree__end" : ""}${n.p && n.p.me ? " is-me" : ""}${n.p ? "" : " is-open"}`);
    s.style.left = `${at(n.x)}%`;
    s.style.top = `${row(n.y)}%`;
    if (n.p) {
      const who = people.get(n.p.handle) || {};
      s.append(discNode(n.p.handle || "", "disc--small", who.pic, who.rankNo, { patch: false }), el("span", "tree__name", nameOf(n.p)));
    } else if (n.end) s.append(iconNode("trophy"));
    field.append(s);
  }
  field.append(heads);
  box.append(names, field);
  return box;
}

export default { drawTree };
