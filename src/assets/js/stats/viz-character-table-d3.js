/* D3-powered character report.
   For every character the user has typed: samples, errors, error
   rate %, average keystroke ms. Rendered as a dense sortable grid
   where each row has inline bar visualisations for error rate and
   speed so the user can scan the worst offenders at a glance.

   Since release 255 it is the keyboard's "Show as a table" (C2), so it
   carries what the keyboard's colors show: each letter's mastery
   (`opts.mastery`, the letter key's, both cases; key-numbers.js) in a
   column of its own. Its sort buttons say which is pressed, its box
   takes focus so the arrow keys scroll it, and its headers are column
   headers. */

import { loadD3 } from "./d3-loader.js";
import { inkRamp } from "./ink-ramp.js";
import { shiftOf } from "./key-numbers.js";

let _sortBy = "errorRate";   // errorRate | n | avgMs | char

/* `keys` is stats/key-numbers.js's map: every number in a row comes
   from the same lifetime store, rounded. `opts.typed(ch)` gives the keys
   typed in a key's place, as words ("r 12, w 3"; release 256). */
export async function renderCharacterTableD3(host, keys, opts = {}) {
  const mastery = opts.mastery || {};
  const statusOf = (ch) => mastery[shiftOf(ch) || ch] || "";
  const typed = typeof opts.typed === "function" ? opts.typed : () => "";
  const d3 = await loadD3();
  if (!d3) return false;

  const rows = Object.keys(keys || {}).map((ch) => {
    const k = keys[ch];
    return { ch, n: k.n, errors: k.errors, errorRate: k.errorRate * 100, avgMs: k.avgMs, typed: typed(ch) };
  }).filter((r) => r.n >= 3);

  if (!rows.length) {
    host.innerHTML = `<p class="muted">Type a few tests and the stats for each character appear here.</p>`;
    return true;
  }

  rows.sort((a, b) => {
    if (_sortBy === "n") return b.n - a.n;
    if (_sortBy === "avgMs") return b.avgMs - a.avgMs;
    if (_sortBy === "char") return a.ch.localeCompare(b.ch);
    return b.errorRate - a.errorRate;
  });

  const maxN = d3.max(rows, (r) => r.n) || 1;
  const maxMs = d3.max(rows, (r) => r.avgMs) || 1;
  const maxErr = Math.max(5, d3.max(rows, (r) => r.errorRate) || 0);
  // Ink washes: darker = more errors / slower. See ink-ramp.js.
  const errColor = inkRamp(0, maxErr, 8, 82);
  const msColor = inkRamp(0, maxMs, 8, 82);

  host.innerHTML = `
    <div class="chart-table__toolbar" role="group" aria-label="Sort the characters by">
      <button type="button" class="chart-table__sort" data-sort="errorRate" data-tip="Hardest first.">By error rate</button>
      <button type="button" class="chart-table__sort" data-sort="avgMs" data-tip="Slowest first.">By speed</button>
      <button type="button" class="chart-table__sort" data-sort="n" data-tip="Most-typed first.">By samples</button>
      <button type="button" class="chart-table__sort" data-sort="char" data-tip="Alphabetical.">A to Z</button>
    </div>
    <div class="chart-table__scroll" tabindex="0" role="region" aria-label="Every character typed">
      <table class="chart-table">
        <caption class="visually-hidden">Every character you have typed, with its samples, errors, error rate, average key time and, for a letter, its key's mastery, and the keys typed in its place</caption>
        <thead>
          <tr>
            <th scope="col">Char</th>
            <th scope="col">Samples</th>
            <th scope="col">Errors</th>
            <th scope="col" class="chart-table__bar-col">Error rate</th>
            <th scope="col" class="chart-table__bar-col">Avg keystroke</th>
            <th scope="col">Mastery</th>
            <th scope="col">Typed instead</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => {
            const errPct = Math.max(2, Math.min(100, (r.errorRate / maxErr) * 100));
            const msPct = Math.max(2, Math.min(100, (r.avgMs / maxMs) * 100));
            /* A capital is typed with Shift: "Shift Z", as Slowest keys
               names it, so it is not read as the z key (release 238). */
            const display = r.ch === " " ? "␣" : shiftOf(r.ch) ? `<span class="key-shift__mod">Shift</span> ${escape(r.ch)}` : escape(r.ch);
            return `
              <tr>
                <th scope="row" class="chart-table__char">${display}</th>
                <td class="chart-table__num">${r.n.toLocaleString()}</td>
                <td class="chart-table__num" style="color:var(--bad)">${r.errors.toLocaleString()}</td>
                <td class="chart-table__bar-cell">
                  <div class="chart-table__bar-row">
                    <span class="chart-table__bar">
                      <span class="chart-table__bar-fill" style="width:${errPct}%;background:${errColor(r.errorRate)}"></span>
                    </span>
                    <span class="chart-table__bar-val">${r.errorRate.toFixed(1)}%</span>
                  </div>
                </td>
                <td class="chart-table__bar-cell">
                  <div class="chart-table__bar-row">
                    <span class="chart-table__bar">
                      <span class="chart-table__bar-fill" style="width:${msPct}%;background:${msColor(r.avgMs)}"></span>
                    </span>
                    <span class="chart-table__bar-val">${r.avgMs}ms</span>
                  </div>
                </td>
                <td>${statusOf(r.ch)}</td>
                <td class="chart-table__typed">${escape(r.typed)}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
  host.querySelectorAll(".chart-table__sort").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.sort === _sortBy);
    btn.setAttribute("aria-pressed", String(btn.dataset.sort === _sortBy));
    btn.addEventListener("click", async () => {
      _sortBy = btn.dataset.sort;
      await renderCharacterTableD3(host, keys, opts);
      const again = host.querySelector(`.chart-table__sort[data-sort="${_sortBy}"]`);
      if (again) again.focus();
    });
  });
  return true;
}

function escape(s) {
  return String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c]));
}
