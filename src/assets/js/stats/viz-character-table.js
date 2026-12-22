/* Character report — sortable per-character table, drawn when d3
   cannot load. `keys` is stats/key-numbers.js's map of lifetime
   numbers, the one the d3 table reads. Rows show samples, errors,
   error %, avg ms, last error time. Click any column header to sort by
   that column; click again to reverse. */

import { shiftOf } from "./key-numbers.js";

const SORTS = {
  char:    (a, b) => a.ch.localeCompare(b.ch),
  samples: (a, b) => b.n - a.n,
  errors:  (a, b) => b.errors - a.errors,
  errRate: (a, b) => b.errRate - a.errRate,
  avgMs:   (a, b) => b.avgMs - a.avgMs,
  lastErr: (a, b) => (b.lastError || 0) - (a.lastError || 0),
};

export function renderCharacterTable(host, keys, { typed = () => "" } = {}) {
  if (!host) return;
  const rows = Object.keys(keys || {}).map((ch) => {
    const e = keys[ch];
    return { ch, n: e.n, errors: e.errors, errRate: e.errorRate, avgMs: e.avgMs, lastError: e.lastError, typed: typed(ch) };
  }).filter((r) => r.n > 0);

  if (!rows.length) {
    host.innerHTML = `<p class="muted" style="padding:var(--space-3) 0">Type a few tests to see every character you press, with its samples, error rate and average press time.</p>`;
    return;
  }

  const total = rows.reduce((n, r) => n + r.n, 0);
  const totalErr = rows.reduce((n, r) => n + r.errors, 0);
  const overall = total > 0 ? (totalErr / total) * 100 : 0;

  // Build the static skeleton ONCE, then re-paint just the <tbody>
  // on resort so column-header listeners survive.
  host.innerHTML = `
    <p class="muted" style="margin:0 0 var(--space-3);font-size:var(--fs-200)">
      ${rows.length} characters · ${total.toLocaleString()} total samples · ${totalErr.toLocaleString()} errors (${overall.toFixed(2)}% overall)
    </p>
    <div class="char-table__wrap">
      <table class="char-table">
        <thead>
          <tr>
            <th data-sort="char">Char</th>
            <th data-sort="samples" class="num">Samples</th>
            <th data-sort="errors" class="num">Errors</th>
            <th data-sort="errRate" class="num is-desc">Error %</th>
            <th data-sort="avgMs" class="num">Avg ms</th>
            <th data-sort="lastErr">Last error</th>
            <th>Typed instead</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
  `;
  const tbody = host.querySelector("tbody");
  let sortKey = "errRate";
  let sortDesc = true;

  function paintBody() {
    const sorted = [...rows].sort(SORTS[sortKey] || SORTS.errRate);
    if (!sortDesc) sorted.reverse();
    tbody.innerHTML = sorted.map((r) => `
      <tr>
        <td class="char-table__char">${r.ch !== " " && shiftOf(r.ch) ? `<span class="key-shift__mod">Shift</span> ` : ""}${escapeHtml(r.ch === " " ? "␣" : r.ch)}</td>
        <td class="num tabular">${r.n.toLocaleString()}</td>
        <td class="num tabular">${r.errors.toLocaleString()}</td>
        <td class="num tabular">${(r.errRate * 100).toFixed(1)}%</td>
        <td class="num tabular">${r.avgMs > 0 ? Math.round(r.avgMs) : '<span class="muted">not timed</span>'}</td>
        <td class="char-table__when">${r.lastError ? relativeTime(r.lastError) : '<span class="muted">never</span>'}</td>
        <td>${escapeHtml(r.typed)}</td>
      </tr>
    `).join("");
    host.querySelectorAll("th[data-sort]").forEach((th) => {
      th.classList.remove("is-asc", "is-desc");
      if (th.dataset.sort === sortKey) th.classList.add(sortDesc ? "is-desc" : "is-asc");
    });
  }

  host.querySelectorAll("th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (k === sortKey) sortDesc = !sortDesc;
      else { sortKey = k; sortDesc = true; }
      paintBody();
    });
  });
  paintBody();
}

function relativeTime(ms) {
  const d = Date.now() - ms;
  if (d < 60_000) return "just now";
  if (d < 3_600_000) return `${Math.round(d / 60_000)}m ago`;
  if (d < 86_400_000) return `${Math.round(d / 3_600_000)}h ago`;
  return `${Math.round(d / 86_400_000)}d ago`;
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
}
