/* D3-powered recent-sessions list.
   Each session is a row with: date stamp, mode label and length, final
   WPM (big number), final accuracy. Sortable by date / WPM / accuracy /
   duration. Scrollable.

   There used to be a sparkline of each word's speed between the mode
   and the speed. The recorder has never stored per-word speeds with a
   run (they live only in the keystroke replay of the last few runs), so
   every row said "no per-word data"; it went on 1 November 2026. */

import { loadD3 } from "./d3-loader.js";
import { inkRamp } from "./ink-ramp.js";
import { fmtDuration } from "../util/format.js";
import { modeName } from "./mode-names.js";
import { speedUnit, speedText, speedValue, toUnit, unitValueText, runWpm } from "../util/speed-unit.js";

import { wholeAccuracy } from "../util/number-look.js";
/* How long a run was, for its row. `duration` is the timer setting,
   and the engine stores it for every mode (a words run typed in five
   seconds was listed as "30s"), so it is shown only for a timed test,
   where it is the length chosen. Any other run shows the time it took
   (`ms`), and a record without one shows nothing. */
export function runLength(s) {
  if (!s) return "";
  if (s.mode === "time" && Number(s.duration) > 0) return fmtDuration(Number(s.duration));
  const ms = Number(s.ms);
  return ms > 0 ? fmtDuration(ms / 1000) : "";
}
/* What "By duration" sorts on: the time the run took. A timed record
   from before `ms` was kept falls back to its setting. */
export function runMs(s) {
  const ms = Number(s && s.ms);
  if (ms > 0) return ms;
  return s && s.mode === "time" && Number(s.duration) > 0 ? Number(s.duration) * 1000 : 0;
}

// Made once: toLocale*String with options builds a formatter per call.
const DATE_FMT = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const TIME_FMT = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

let _sortBy = "date";    // date | wpm | acc | duration

/* `opts.onRows(scrollEl)` is called after every paint, re-sorts
   included. The rows carry a session id and nothing else new; who
   decides what may be done with one -- /stats/'s Share button reads it
   back through share/session-link.js -- is not this file's business,
   and a callback is how it stays that way. */
export async function renderSessionsD3(host, sessions, opts = {}) {
  const d3 = await loadD3();
  if (!d3) return false;

  if (!sessions || !sessions.length) {
    host.innerHTML = `<p class="muted">No runs yet. Your finished tests will be listed here.</p>`;
    return true;
  }

  const all = sessions.slice(0, 60).map((s, i) => ({
    i,
    id: s.id || "",
    at: new Date(s.at),
    mode: s.mode || "?",
    length: runLength(s),
    ms: runMs(s),
    wpm: s.wpm || 0,
    nc: s.nc, ms_: s.ms,
    acc: s.acc || 0,
    cons: s.cons || 0,
    chars: s.chars || 0,
  }));

  all.sort((a, b) => {
    if (_sortBy === "wpm") return b.wpm - a.wpm;
    if (_sortBy === "acc") return b.acc - a.acc;
    if (_sortBy === "duration") return b.ms - a.ms;
    return b.at - a.at;  // date desc
  });

  // Accuracy, as ink: a sloppier session is darker. See ink-ramp.js.
  const accColor = inkRamp(60, 100, 88, 18);

  host.innerHTML = `
    <div class="sessions-d3__toolbar">
      <button type="button" class="sessions-d3__sort" data-sort="date" data-tip="Most recent first.">By date</button>
      <button type="button" class="sessions-d3__sort" data-sort="wpm" data-tip="Fastest first.">By speed</button>
      <button type="button" class="sessions-d3__sort" data-sort="acc" data-tip="Most accurate first.">By accuracy</button>
      <button type="button" class="sessions-d3__sort" data-sort="duration" data-tip="Longest first.">By duration</button>
    </div>
    <div class="sessions-d3__scroll" id="sessions-d3-scroll"></div>
  `;
  host.querySelectorAll(".sessions-d3__sort").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.sort === _sortBy);
    btn.addEventListener("click", async () => {
      _sortBy = btn.dataset.sort;
      await renderSessionsD3(host, sessions, opts);
    });
  });

  const scrollEl = host.querySelector("#sessions-d3-scroll");
  const unit = speedUnit();
  scrollEl.innerHTML = all.map((s, idx) => `
    <article class="session-row" data-idx="${idx}" data-session-id="${escape(s.id)}">
      <div class="session-row__head">
        <div class="session-row__when">
          <div class="session-row__date">${DATE_FMT.format(s.at)}</div>
          <div class="session-row__time">${TIME_FMT.format(s.at)}</div>
        </div>
        <div class="session-row__mode">${escape(modeName(s.mode))}${s.length ? ` · ${escape(s.length)}` : ""}</div>
        <div class="session-row__metric">
          <span class="session-row__wpm" style="color:var(--accent)">${speedValue(runWpm({ wpm: s.wpm, nc: s.nc, ms: s.ms_ }, unit), unit)}</span>
          <span class="session-row__wpm-label">${unit}</span>
        </div>
        <div class="session-row__acc" style="color:${accColor(s.acc)}">${wholeAccuracy(s.acc)}%</div>
      </div>
    </article>
  `).join("");

  if (typeof opts.onRows === "function") {
    try { opts.onRows(scrollEl); } catch (err) { console.warn("[stats] onRows", err); }
  }

  return true;
}

function escape(s) {
  return String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c]));
}
