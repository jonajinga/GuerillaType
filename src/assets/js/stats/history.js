/* History: every stored session in one table, with filters, saved
   filter presets, a CSV export and a histogram of the rows that are
   showing. Mounted by pages/stats-boot.js on the stats page.

   The table pages rather than scrolls through the whole list. A
   thousand rows of eleven cells is eleven thousand table cells, which
   a phone paints slowly and nobody reads top to bottom; fifty at a
   time, over an array that is filtered and sorted once per change, is
   instant at the cap and would be at ten times it. Filtering,
   sorting and the CSV all work on the same `rows` array, so what is
   exported is exactly what is on screen, every page of it.

   What is NOT here, on purpose: failed runs. A run that fell under a
   minimum or broke a difficulty rule is shown once on its card and
   then dropped (engine/session-recorder.js refuses to record one), so
   there is nothing to list, and the section says so rather than
   offering a filter that could never match.

   Presets live in preferences.historyPresets, inside the profile, as
   one plain JSON value: a list of at most eight { name, f } objects.
   One preference, because the whole list is one choice (the set you
   keep), and sync merges preferences last-writer-wins per field. */

import { htmlEscape } from "../util/dom.js";
import { localDayIso } from "../util/format.js";
import { loadD3 } from "./d3-loader.js";

export const PAGE_SIZE = 50;
export const PRESETS_MAX = 8;

const EMPTY_FILTER = { mode: "", lang: "", len: "", from: "", to: "", pb: false };

const COLUMNS = [
  ["at", "When", "l"],
  ["mode", "Mode", "l"],
  ["lang", "List", "l"],
  ["len", "Length", "l"],
  ["wpm", "wpm", "r"],
  ["raw", "raw", "r"],
  ["acc", "acc", "r"],
  ["cons", "cons", "r"],
  ["chars", "chars", "r"],
  ["cs", "c / i / e / m", "r"],
  ["pb", "best", "l"],
];

/* One row per stored session, with the derived fields the table sorts
   and filters on worked out once. `len` is the length setting of the
   run as a string a select can hold: "d:30" for a thirty-second test,
   "w:50" for fifty words, "" when the mode has no length of its own. */
export function buildRows(sessions) {
  const list = Array.isArray(sessions) ? sessions : [];
  const rows = list.filter((s) => s && s.at).map((s) => {
    const link = s.link || {};
    const words = link.words != null ? Number(link.words) : null;
    const len = s.mode === "time" && s.duration ? `d:${s.duration}` : words ? `w:${words}` : "";
    const cs = Array.isArray(s.cs) && s.cs.length === 4 ? s.cs.map((n) => Number(n) || 0) : null;
    return {
      id: s.id || "",
      at: s.at,
      day: localDayIso(new Date(s.at)),
      ts: Date.parse(s.at) || 0,
      mode: s.mode || "",
      lang: s.lang || "",
      layout: s.layout || "",
      len,
      lenLabel: len.startsWith("d:") ? `${s.duration}s` : len.startsWith("w:") ? `${words} words` : "",
      wpm: Number(s.wpm) || 0,
      raw: Number(s.raw) || 0,
      acc: Number(s.acc) || 0,
      cons: Number(s.cons) || 0,
      chars: Number(s.chars) || 0,
      correctChars: Number(s.correctChars) || 0,
      errors: Number(s.errors) || 0,
      ms: Number(s.ms) || 0,
      cs,
      suspect: !!s.suspect,
      pb: false,
    };
  });
  markBests(rows);
  return rows;
}

/* A personal best is the fastest clean run of its kind, where "kind"
   is mode, length and word list together: a 30-second English test
   and a 60-second one are different records, as they are in the
   mode-bests panel. A flagged run (over 250 wpm) never holds one. */
function markBests(rows) {
  const best = new Map();
  for (const r of rows) {
    if (r.suspect) continue;
    const key = `${r.mode}|${r.len}|${r.lang}`;
    const cur = best.get(key);
    if (!cur || r.wpm > cur.wpm) best.set(key, r);
  }
  for (const r of best.values()) r.pb = true;
}

export function applyFilter(rows, f) {
  const q = { ...EMPTY_FILTER, ...(f || {}) };
  return rows.filter((r) => {
    if (q.mode && r.mode !== q.mode) return false;
    if (q.lang && r.lang !== q.lang) return false;
    if (q.len && r.len !== q.len) return false;
    if (q.from && r.day < q.from) return false;
    if (q.to && r.day > q.to) return false;
    if (q.pb && !r.pb) return false;
    return true;
  });
}

export function sortRows(rows, key, dir) {
  const sign = dir === "asc" ? 1 : -1;
  const k = key === "at" ? "ts" : key === "cs" ? "csSum" : key;
  const val = (r) => {
    if (k === "csSum") return r.cs ? r.cs[1] + r.cs[2] + r.cs[3] : -1;
    if (k === "pb") return r.pb ? 1 : 0;
    if (k === "len") return r.len;
    return r[k];
  };
  return rows.slice().sort((a, b) => {
    const x = val(a), y = val(b);
    if (x === y) return (b.ts - a.ts);
    if (typeof x === "string" || typeof y === "string") return sign * String(x).localeCompare(String(y));
    return sign * (x - y);
  });
}

/* RFC 4180, by hand: a field with a comma, a quote or a line break is
   quoted, and a quote inside it is doubled. There is nothing in a
   session that is not a number, a date or a short id, but the word
   list name is a string and a rule is cheaper than an assumption. */
export function toCsv(rows) {
  const head = ["id", "at", "day", "mode", "list", "layout", "length", "elapsed_ms", "wpm", "raw", "accuracy", "consistency", "keystrokes", "correct_keystrokes", "errors", "correct", "incorrect", "extra", "missed", "personal_best", "flagged"];
  const cell = (v) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
  };
  const lines = [head.join(",")];
  for (const r of rows) {
    lines.push([
      r.id, r.at, r.day, r.mode, r.lang, r.layout, r.lenLabel, r.ms || "",
      r.wpm, r.raw, r.acc, r.cons, r.chars, r.correctChars, r.errors,
      r.cs ? r.cs[0] : "", r.cs ? r.cs[1] : "", r.cs ? r.cs[2] : "", r.cs ? r.cs[3] : "",
      r.pb ? 1 : 0, r.suspect ? 1 : 0,
    ].map(cell).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

/* Buckets of a width that gives the histogram between six and
   fifteen bars: 5 wpm for a narrow spread, 10 for most people, 20 for
   a profile that ranges from 20 to 200. */
export function histogram(rows) {
  if (!rows.length) return { width: 10, bins: [] };
  let lo = Infinity, hi = -Infinity;
  for (const r of rows) { if (r.wpm < lo) lo = r.wpm; if (r.wpm > hi) hi = r.wpm; }
  const span = Math.max(1, hi - lo);
  const width = span <= 40 ? 5 : span <= 150 ? 10 : 20;
  let start = Math.floor(lo / width) * width;
  let end = Math.floor(hi / width) * width;
  /* A profile with one run, or a filter that leaves a tight cluster,
     would otherwise be one bar the full width of the chart. Six bars
     at least, the data in the middle, so a single run reads as a
     single run. */
  while ((end - start) / width + 1 < 6) {
    if (start >= width) start -= width;
    if ((end - start) / width + 1 < 6) end += width;
  }
  const bins = [];
  for (let b = start; b <= end; b += width) bins.push({ from: b, to: b + width, n: 0 });
  for (const r of rows) {
    const i = Math.min(bins.length - 1, Math.floor((r.wpm - start) / width));
    bins[i].n++;
  }
  return { width, bins };
}

export function mountHistory(root, sessions, opts = {}) {
  if (!root) return null;
  const rows = buildRows(sessions);
  const state = {
    filter: { ...EMPTY_FILTER },
    sort: { key: "at", dir: "desc" },
    page: 0,
    presets: normalisePresets(opts.presets),
  };
  const distinct = (k) => [...new Set(rows.map((r) => r[k]).filter(Boolean))].sort();
  const modes = distinct("mode");
  const langs = distinct("lang");
  const lens = [...new Set(rows.map((r) => r.len).filter(Boolean))].sort(lenOrder);

  root.innerHTML = `
    <form class="history__filters" data-history-filters aria-label="Filter history">
      <label class="history__field"><span>Mode</span><select name="mode" data-filter="mode"><option value="">all</option>${modes.map((m) => `<option value="${htmlEscape(m)}">${htmlEscape(m)}</option>`).join("")}</select></label>
      <label class="history__field"><span>List</span><select name="lang" data-filter="lang"><option value="">all</option>${langs.map((m) => `<option value="${htmlEscape(m)}">${htmlEscape(m)}</option>`).join("")}</select></label>
      <label class="history__field"><span>Length</span><select name="len" data-filter="len"><option value="">any</option>${lens.map((l) => `<option value="${htmlEscape(l)}">${htmlEscape(lenLabel(l))}</option>`).join("")}</select></label>
      <label class="history__field"><span>From</span><input type="date" name="from" data-filter="from"></label>
      <label class="history__field"><span>To</span><input type="date" name="to" data-filter="to"></label>
      <label class="history__field history__field--check"><input type="checkbox" name="pb" data-filter="pb"><span>Personal bests only</span></label>
      <button type="button" class="btn btn--small btn--ghost" data-history-clear>Clear</button>
    </form>
    <div class="history__presets" data-history-presets>
      <label class="history__field"><span>Preset</span><select data-preset-pick aria-label="Saved filter presets"><option value="">none</option></select></label>
      <label class="history__field"><span>Save as</span><input type="text" data-preset-name maxlength="40" placeholder="name this filter" aria-label="Name for the new preset"></label>
      <button type="button" class="btn btn--small" data-preset-save>Save preset</button>
      <button type="button" class="btn btn--small btn--ghost" data-preset-delete disabled>Delete preset</button>
      <span class="muted" data-preset-note></span>
    </div>
    <div class="history__summary">
      <span data-history-count aria-live="polite"></span>
      <button type="button" class="btn btn--small" data-history-csv data-tip="Download the rows that match the current filter, every page of them, as a CSV file. Built in your browser; nothing is sent anywhere.">Export CSV</button>
    </div>
    <figure class="history__histogram">
      <figcaption class="chart__title"><span>wpm distribution</span><span data-histogram-note></span></figcaption>
      <svg class="chart__svg" data-histogram role="img" aria-label="Histogram of wpm across the filtered sessions"></svg>
    </figure>
    <div class="history__table-wrap">
      <table class="sessions-table history__table" data-history-table>
        <thead><tr>${COLUMNS.map(([k, label, align]) => `<th class="${align}" aria-sort="${k === "at" ? "descending" : "none"}" data-col="${k}"><button type="button" class="history__sort" data-sort="${k}">${htmlEscape(label)}</button></th>`).join("")}</tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <nav class="history__pager" aria-label="History pages">
      <button type="button" class="btn btn--small" data-page-prev>Previous</button>
      <span data-page-info></span>
      <button type="button" class="btn btn--small" data-page-next>Next</button>
    </nav>
  `;

  const $ = (sel) => root.querySelector(sel);
  const tbody = $("tbody");
  let shown = [];

  const readFilter = () => {
    const f = { ...EMPTY_FILTER };
    for (const el of root.querySelectorAll("[data-filter]")) {
      const k = el.dataset.filter;
      f[k] = el.type === "checkbox" ? el.checked : el.value;
    }
    return f;
  };
  const writeFilter = (f) => {
    for (const el of root.querySelectorAll("[data-filter]")) {
      const k = el.dataset.filter;
      if (el.type === "checkbox") el.checked = !!f[k];
      else el.value = f[k] || "";
    }
  };

  function render() {
    shown = sortRows(applyFilter(rows, state.filter), state.sort.key, state.sort.dir);
    const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    if (state.page >= pages) state.page = pages - 1;
    if (state.page < 0) state.page = 0;
    const start = state.page * PAGE_SIZE;
    const page = shown.slice(start, start + PAGE_SIZE);
    tbody.innerHTML = page.length
      ? page.map(rowHtml).join("")
      : `<tr><td colspan="${COLUMNS.length}" class="muted">No sessions match this filter.</td></tr>`;
    $("[data-history-count]").textContent = shown.length === rows.length
      ? `${rows.length} ${rows.length === 1 ? "session" : "sessions"}`
      : `${shown.length} of ${rows.length} sessions`;
    $("[data-page-info]").textContent = shown.length
      ? `${start + 1}–${Math.min(shown.length, start + PAGE_SIZE)} of ${shown.length}`
      : "0 of 0";
    $("[data-page-prev]").disabled = state.page <= 0;
    $("[data-page-next]").disabled = state.page >= pages - 1;
    for (const th of root.querySelectorAll("th[data-col]")) {
      th.setAttribute("aria-sort", th.dataset.col === state.sort.key ? (state.sort.dir === "asc" ? "ascending" : "descending") : "none");
    }
    drawHistogram($("[data-histogram]"), $("[data-histogram-note]"), shown);
  }

  function rowHtml(r) {
    const when = new Date(r.at);
    const csText = r.cs ? r.cs.join(" / ") : "—";
    return `<tr data-session-id="${htmlEscape(r.id)}"${r.pb ? " data-pb" : ""}>
      <td><time datetime="${htmlEscape(r.at)}">${htmlEscape(when.toLocaleDateString())} ${htmlEscape(when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</time></td>
      <td>${htmlEscape(r.mode)}</td>
      <td>${htmlEscape(r.lang) || "—"}</td>
      <td>${htmlEscape(r.lenLabel) || "—"}</td>
      <td class="r history__wpm">${Math.round(r.wpm)}${r.suspect ? ' <span title="flagged: over 250 wpm">⚠</span>' : ""}</td>
      <td class="r">${Math.round(r.raw)}</td>
      <td class="r">${Math.round(r.acc)}%</td>
      <td class="r">${Math.round(r.cons)}%</td>
      <td class="r">${r.chars}</td>
      <td class="r history__cs" data-tip="correct / incorrect / extra / missed, as the text stood when the run ended. A dash means the run was recorded before these were kept.">${csText}</td>
      <td>${r.pb ? '<span class="history__pb" data-tip="Your fastest clean run of this mode, length and list.">best</span>' : ""}</td>
    </tr>`;
  }

  // Filters
  root.addEventListener("change", (ev) => {
    if (!ev.target.matches("[data-filter]")) return;
    state.filter = readFilter();
    state.page = 0;
    render();
  });
  $("[data-history-clear]").addEventListener("click", () => {
    state.filter = { ...EMPTY_FILTER };
    writeFilter(state.filter);
    state.page = 0;
    $("[data-preset-pick]").value = "";
    $("[data-preset-delete]").disabled = true;
    render();
  });

  // Sorting
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sort]");
    if (!b) return;
    const key = b.dataset.sort;
    if (state.sort.key === key) state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    else state.sort = { key, dir: key === "at" || key === "wpm" || key === "raw" || key === "acc" || key === "cons" || key === "chars" || key === "pb" ? "desc" : "asc" };
    state.page = 0;
    render();
  });

  // Paging
  $("[data-page-prev]").addEventListener("click", () => { state.page--; render(); });
  $("[data-page-next]").addEventListener("click", () => { state.page++; render(); });

  // CSV
  $("[data-history-csv]").addEventListener("click", () => {
    const csv = toCsv(shown);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guerillatype-history-${localDayIso()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Presets
  const pick = $("[data-preset-pick]");
  const note = $("[data-preset-note]");
  const delBtn = $("[data-preset-delete]");
  function paintPresets() {
    pick.innerHTML = `<option value="">none</option>` + state.presets.map((p, i) => `<option value="${i}">${htmlEscape(p.name)}</option>`).join("");
    note.textContent = state.presets.length ? `${state.presets.length} of ${PRESETS_MAX} saved` : "";
  }
  function persist() {
    if (typeof opts.onPresets === "function") opts.onPresets(state.presets.map((p) => ({ name: p.name, f: { ...p.f } })));
  }
  pick.addEventListener("change", () => {
    const p = state.presets[Number(pick.value)];
    delBtn.disabled = !p;
    if (!p) return;
    state.filter = { ...EMPTY_FILTER, ...p.f };
    writeFilter(state.filter);
    state.page = 0;
    render();
  });
  $("[data-preset-save]").addEventListener("click", () => {
    const input = $("[data-preset-name]");
    const name = String(input.value || "").trim().slice(0, 40);
    if (!name) { input.focus(); return; }
    const f = readFilter();
    const existing = state.presets.findIndex((p) => p.name === name);
    if (existing >= 0) state.presets[existing] = { name, f };
    else if (state.presets.length >= PRESETS_MAX) { note.textContent = `Up to ${PRESETS_MAX} presets; delete one first.`; return; }
    else state.presets.push({ name, f });
    input.value = "";
    paintPresets();
    pick.value = String(state.presets.findIndex((p) => p.name === name));
    delBtn.disabled = false;
    persist();
  });
  delBtn.addEventListener("click", () => {
    const i = Number(pick.value);
    if (!state.presets[i]) return;
    state.presets.splice(i, 1);
    paintPresets();
    pick.value = "";
    delBtn.disabled = true;
    persist();
  });

  paintPresets();
  render();
  return { rows, render, state };
}

function normalisePresets(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && typeof p.name === "string" && p.name.trim())
    .slice(0, PRESETS_MAX)
    .map((p) => ({ name: p.name.trim().slice(0, 40), f: { ...EMPTY_FILTER, ...(p.f && typeof p.f === "object" ? p.f : {}) } }));
}

function lenLabel(l) {
  if (l.startsWith("d:")) return `${l.slice(2)} seconds`;
  if (l.startsWith("w:")) return `${l.slice(2)} words`;
  return l;
}
function lenOrder(a, b) {
  const kind = (s) => (s.startsWith("d:") ? 0 : 1);
  return kind(a) - kind(b) || Number(a.slice(2)) - Number(b.slice(2));
}

/* The histogram. d3 when it is there, for the scales and the ticks;
   the same bars from a two-line scale when it is not. Drawn at the
   width the box has when it is drawn, so the labels are never
   stretched; a filter change redraws it anyway, and a resize is rare
   enough on this page to leave alone. */
async function drawHistogram(svg, noteEl, rows) {
  if (!svg) return;
  const { width, bins } = histogram(rows);
  if (noteEl) noteEl.textContent = bins.length ? `${width} wpm per bar` : "";
  if (!bins.length) { svg.innerHTML = ""; return; }
  const d3 = await loadD3();
  const box = svg.getBoundingClientRect();
  const W = Math.max(300, Math.round(box.width) || 640), H = Math.max(120, Math.round(box.height) || 160);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const PL = 34, PR = 10, PT = 10, PB = 24;
  const maxN = Math.max(1, ...bins.map((b) => b.n));
  const y = d3 ? d3.scaleLinear().domain([0, maxN]).range([H - PB, PT]) : (v) => (H - PB) - (v / maxN) * (H - PB - PT);
  const ticks = d3 ? y.ticks(3).filter(Number.isInteger) : [0, Math.ceil(maxN / 2), maxN];
  const slot = (W - PL - PR) / bins.length;
  const parts = [];
  for (const t of ticks) {
    parts.push(`<line class="chart__axis" x1="${PL}" x2="${W - PR}" y1="${y(t)}" y2="${y(t)}" stroke-dasharray="2,4" stroke-opacity=".3"></line>`);
    parts.push(`<text class="chart__tick" x="${PL - 6}" y="${y(t) + 3}" text-anchor="end">${t}</text>`);
  }
  bins.forEach((b, i) => {
    const x0 = PL + i * slot + 2;
    const h = (H - PB) - y(b.n);
    parts.push(`<rect class="chart__bar" x="${x0}" y="${y(b.n)}" width="${Math.max(1, slot - 4)}" height="${h}"><title>${b.from}–${b.to} wpm: ${b.n}</title></rect>`);
    if (slot >= 34 || i % 2 === 0) parts.push(`<text class="chart__tick" x="${x0 + (slot - 4) / 2}" y="${H - 8}" text-anchor="middle">${b.from}</text>`);
  });
  parts.push(`<line class="chart__axis" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"></line>`);
  svg.innerHTML = parts.join("");
}
