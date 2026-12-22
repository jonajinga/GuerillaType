/* The results card's Missions section (release 350;
   plans/missions-on-card.md): the rows for the tasks a run moved, from
   engine/missions.js `moves`. Each row is the task's name and figures in
   the Missions page's words, "+N" for this run's part, a slim bar, a
   "N to go" tag when it is close (left out when the link shows, which
   says how much is left) and, on one row only, the link that
   starts the run that finishes it. Progress is whole units, "12/15". The bar reads as one picture for a
   screen reader (its label says the same as the row). Pure: HTML in a
   string, no DOM. `arrow` is the card's own Lucide arrow-right. */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const pct = (a, n) => (n > 0 ? Math.max(0, Math.min(100, (a / n) * 100)) : 0);

export function missionRowsHtml({ rows, arrow = "" }) {
  const body = rows.map((r) => {
    const before = pct(r.before, r.n);
    const gain = r.gain > 0 ? Math.min(100 - before, Math.max(pct(r.gain, r.n), 0)) : 0;
    return `<div class="results__row results__mission" data-mission="${esc(r.id)}">`
      + `<div class="results__mission-head"><span class="results__mission-name">${esc(r.name)}</span>`
      + `<span class="results__mission-figs"><span class="results__mission-fig">${r.met ? esc(r.figure) : `${fmt(Math.floor(r.count))}/${fmt(r.n)}`}</span>${r.gain > 0 ? `<span class="results__mission-gain" aria-hidden="true">+${fmt(r.gain)}</span>` : ""}</span></div>`
      + `<span class="results__mission-bar" role="img" aria-label="${esc(r.said)}"><span class="results__mission-bar-before" style="width:${before.toFixed(1)}%"></span>${gain > 0 ? `<span class="results__mission-bar-gain" style="width:${gain.toFixed(1)}%"></span>` : ""}</span>`
      + (r.near || r.finish ? `<div class="results__mission-meta">${r.near && !r.finish ? `<span class="results__mission-tag">${fmt(r.left)} to go</span>` : ""}${r.finish ? `<a class="btn btn--small results__more-btn results__mission-finish" href="${esc(r.finish.href)}">${arrow}<span>${esc(r.finish.text)}</span></a>` : ""}</div>` : "")
      + `</div>`;
  }).join("");
  return body + `<div class="results__row results__mission-foot"><a class="btn btn--small results__more-btn" href="/you/missions/">See all missions</a></div>`;
}
