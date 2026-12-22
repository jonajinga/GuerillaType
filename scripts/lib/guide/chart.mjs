/* A bar chart for the guide, drawn as SVG when the site is built from the
   numbers the page's own data gives (never typed by hand): horizontal
   bars, the label at the left, the value at the end of the bar. 340 units
   wide, written at that size and never scaled down, text 13 px.
   plans/guide-wiki.md, 3.3.

     bars(title, rows, unit, firstHeader = "Item")
       rows: [[label, value], ...]
   Returns the figure, then the table that says the same (details.gw-alt),
   one after the other. A label that would not fit throws. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const num = (n) => Number(n).toLocaleString("en-US");
const W = 340, ROW = 34, CHAR = 7.2, VCHAR = 7.8, MIN_BAR = 40;

export function bars(title, rows, unit, firstHeader = "Item") {
  if (!Array.isArray(rows) || !rows.length) throw new Error(`guideChart "${title}": no rows`);
  for (const r of rows) if (!Array.isArray(r) || r.length !== 2 || !Number.isFinite(Number(r[1]))) throw new Error(`guideChart "${title}": a row is not [label, number]: ${JSON.stringify(r)}`);
  const longest = Math.max(...rows.map((r) => String(r[0]).length));
  const need = Math.ceil(longest * CHAR);
  if (need > 170) throw new Error(`guideChart "${title}": the longest label (${longest} characters) would not fit in 170 units; shorten it`);
  const labelW = Math.max(90, need + 10);
  const shown = rows.map(([l, v]) => [String(l), Number(v), num(v)]);
  const valueW = Math.ceil(Math.max(...shown.map((r) => r[2].length)) * VCHAR) + 8;
  const room = W - labelW - valueW;
  if (room < MIN_BAR) throw new Error(`guideChart "${title}": labels and values leave only ${room} units for the bars`);
  const max = Math.max(...shown.map((r) => r[1]), 1);
  const H = shown.length * ROW + 8;
  const body = shown.map(([l, v, s], i) => {
    const y = i * ROW + 6, w = Math.max(3, Math.round(room * v / max));
    return `<text class="gw-chart__label" x="0" y="${y + 16}">${esc(l)}</text><rect class="gw-chart__bar" x="${labelW}" y="${y + 2}" width="${w}" height="20" rx="3"/><text class="gw-chart__value" x="${labelW + w + 8}" y="${y + 16}">${esc(s)}</text>`;
  }).join("");
  const cap = unit.charAt(0).toUpperCase() + unit.slice(1);
  return `<figure class="gw-chart"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">${body}</svg><figcaption>${esc(title)}, in ${esc(unit)}.</figcaption></figure>`
    + `\n\n<details class="gw-alt"><summary>Read this chart as a table</summary><div class="gw-table"><table><thead><tr><th scope="col">${esc(firstHeader)}</th><th scope="col">${esc(cap)}</th></tr></thead><tbody>${shown.map(([l, , s]) => `<tr><td>${esc(l)}</td><td>${s}</td></tr>`).join("")}</tbody></table></div></details>`;
}
