/* The quiet lines: `list` is [importance, html] in the order they stand
   in, 1 the most important; `most` of them show, still in that order, and
   the rest are for Details. */
export function quietLines(list, most) {
  const said = list.map(([n, html], i) => ({ n, html, i })).filter((x) => x.html);
  const keep = new Set([...said].sort((a, b) => a.n - b.n || a.i - b.i).slice(0, most));
  return { shown: said.filter((x) => keep.has(x)).map((x) => x.html).join(""), rest: said.filter((x) => !keep.has(x)).map((x) => x.html).join("") };
}
