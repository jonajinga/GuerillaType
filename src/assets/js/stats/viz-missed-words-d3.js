/* Missed words: one row a word, the most missed first by a score that
   weighs how often and how recently, with a bar for its count. A sort
   above the list (score, count, recency or A to Z), and a box that
   scrolls so every tracked word stays reachable.

   Until release 255 the rows were SVG text inside an <ol>, beside a
   toolbar <div>: a list a screen reader read as empty or odd, sort
   buttons whose state was a class alone, and a scroll box no key could
   reach (the gaps audit, part A). Now the rows are a real list of HTML
   text, each sort button says whether it is pressed, and the box is a
   named region that takes focus, so the arrow keys scroll it. The file
   keeps its name, since the page loads it by name (pages/stats-boot.js),
   but it needs no d3. */

import { inkRamp } from "./ink-ramp.js";

let _sortBy = "score";   // score | n | recent | alpha

const SORTS = [["score", "Score"], ["n", "Count"], ["recent", "Recent"], ["alpha", "A to Z"]];
const HALF_LIFE = 14 * 24 * 60 * 60 * 1000;

/* The rows, sorted as asked: { word, n, last, ageMs, score }. */
export function missedRows(missedWordsMap, sortBy = "score", now = Date.now()) {
  const rows = Object.entries(missedWordsMap || {})
    .map(([w, e]) => {
      const last = (e && e.last) || 0;
      const ageMs = Math.max(0, now - last);
      const n = (e && e.n) || 0;
      return { word: w, n, last, ageMs, score: n * Math.pow(0.5, ageMs / HALF_LIFE) };
    })
    .filter((r) => r.n > 0);
  rows.sort((a, b) => {
    if (sortBy === "n") return b.n - a.n;
    if (sortBy === "recent") return b.last - a.last;
    if (sortBy === "alpha") return a.word.localeCompare(b.word);
    return b.score - a.score;
  });
  return rows;
}

export async function renderMissedWordsD3(host, missedWordsMap) {
  const rows = missedRows(missedWordsMap, _sortBy);
  /* Nothing yet: the box stays empty, and the summary line above it
     says so (stats-boot.js). */
  if (!rows.length) {
    host.innerHTML = "";
    return true;
  }
  const top = rows.slice(0, 500);
  const maxN = Math.max(1, ...top.map((r) => r.n));
  const maxAge = Math.max(1, ...top.map((r) => r.ageMs));
  // Recency: a word missed recently is ink, an old one fades toward
  // the paper tone. See ink-ramp.js.
  const ageColor = inkRamp(0, maxAge, 90, 20);

  host.innerHTML = `
    <div class="missed-d3__toolbar" role="group" aria-label="Sort the missed words by">
      ${SORTS.map(([k, label]) => `<button type="button" class="missed-d3__sort${k === _sortBy ? " is-active" : ""}" data-sort="${k}" aria-pressed="${k === _sortBy}">${label}</button>`).join("")}
    </div>
    <div class="missed-d3__scroll" tabindex="0" role="region" aria-label="Missed words, ${top.length.toLocaleString("en-US")} ${top.length === 1 ? "word" : "words"}">
      <ol class="missed-list">
        ${top.map((r) => `<li class="missed-word">
          <span class="missed-word__text">${escape(r.word)}</span>
          <span class="missed-word__bar" aria-hidden="true"><span class="missed-word__bar-fill" style="width:${Math.max(4, Math.round((r.n / maxN) * 100))}%;background:${ageColor(r.ageMs)}"></span></span>
          <span class="missed-word__count"><strong>${r.n.toLocaleString("en-US")}</strong> ${r.n === 1 ? "miss" : "misses"}</span>
          <span class="missed-word__age">${agoText(r.ageMs)}</span>
        </li>`).join("")}
      </ol>
    </div>
  `;
  host.querySelectorAll("[data-sort]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      _sortBy = btn.dataset.sort;
      await renderMissedWordsD3(host, missedWordsMap);
      /* The pressed button is drawn again; focus stays on it. */
      const again = host.querySelector(`[data-sort="${_sortBy}"]`);
      if (again) again.focus();
    });
  });
  return true;
}

/* "just now", "5 minutes ago", "3 days ago": words a screen reader
   reads as they are. */
export function agoText(ms) {
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"} ago`;
  if (ms < 60 * 1000) return "just now";
  if (ms < 60 * 60 * 1000) return plural(Math.floor(ms / 60000), "minute");
  if (ms < 24 * 60 * 60 * 1000) return plural(Math.floor(ms / 3600000), "hour");
  if (ms < 30 * 24 * 60 * 60 * 1000) return plural(Math.floor(ms / 86400000), "day");
  return plural(Math.floor(ms / (30 * 86400000)), "month");
}

function escape(s) {
  return String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c]));
}
