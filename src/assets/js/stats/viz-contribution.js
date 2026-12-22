/* Contribution grid — GitHub-style. Phase 2.3 upgrade:
   - Cells are now interactive (click to drill down).
   - The view selects how many weeks the grid draws: a year, 12 weeks or
     2 weeks, the same spans as the d3 grid and the page's buttons.
   - Hourly heatmap (24×1) shown when a single day is drilled into.

   Public API:
     renderContribution(svg, dailyMap, { onSelect, view, anchorIso, hourlyMap })
       - svg          target <svg>
       - dailyMap     profile.daily         { "YYYY-MM-DD": {sessions,timeMs,chars} }
       - onSelect     callback(iso) when a cell is clicked (used to open the
                      drill-down panel below)
       - view         "year" | "month" (12 weeks) | "week" (2 weeks),
                      default "year"
       - anchorIso    optional anchor date for month/week views; defaults to
                      today
       - hourlyMap    profile.hourly        { "YYYY-MM-DDTHH": {…} }   used
                      by the per-day strip rendered separately. */

const NS = "http://www.w3.org/2000/svg";

/* The calendar from the keyboard, for both renderers (this one and
   viz-contribution-d3.js). `cells` are the day squares in date order,
   oldest first; `isoOf(cell)` gives a square's "YYYY-MM-DD".

   One tab stop for the whole grid, not one per day: the square holding
   the tab stop has tabindex 0 and every other -1, and the arrow keys
   move it, Left and Right by a day, Up and Down by a week (staying put
   at the edge of the grid), Home and End to the first and last day
   drawn. Enter or Space opens the day, as a
   click does, and a click moves the tab stop to the square clicked, so
   the keyboard carries on from there. The grid starts on its last
   square, today. Each square is a button whose name the caller has set
   (the date, the runs and the characters), so a screen reader reading
   the page square by square hears each day, and opens one with Enter. */
export function wireDayKeys(cells, open, isoOf = (el) => el.getAttribute("data-day")) {
  const list = Array.from(cells || []);
  if (!list.length || typeof open !== "function") return;
  let at = list.length - 1;
  const move = (i, focus) => {
    if (i < 0 || i >= list.length) return;
    if (list[at]) list[at].setAttribute("tabindex", "-1");
    at = i;
    list[at].setAttribute("tabindex", "0");
    if (focus) list[at].focus();
  };
  list.forEach((el, i) => {
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", i === at ? "0" : "-1");
    el.addEventListener("click", () => { move(i, false); open(isoOf(el)); });
    el.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      let to = null;
      /* As the grid is drawn: each column is a week, Monday at the top,
         so up and down move a day and left and right a week. */
      if (e.key === "ArrowUp") to = at - 1;
      else if (e.key === "ArrowDown") to = at + 1;
      else if (e.key === "ArrowLeft") to = at - 7;
      else if (e.key === "ArrowRight") to = at + 7;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = list.length - 1;
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(isoOf(el)); return; }
      else return;
      e.preventDefault();
      move(to, true);
    });
  });
}

export function renderContribution(svg, dailyMap, opts = {}) {
  const view = opts.view || "year";
  // Build anchor from a YYYY-MM-DD string with LOCAL midnight so the
  // grid alignment matches the local-tz keys in dailyMap. Using
  // "T00:00:00Z" before would shift a Dec-31 anchor to a Jan-1 row in
  // east-of-UTC zones.
  const anchor = opts.anchorIso
    ? (() => { const [y, m, d] = opts.anchorIso.split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); })()
    : new Date();
  const onSelect = opts.onSelect || null;

  /* The page's buttons say "12 weeks" and "2 weeks" for these two, so
     they draw twelve and two week columns. They drew a calendar month
     and a calendar week, while the d3 grid drew twelve weeks and the
     last fourteen days, under buttons that said Month and Week. */
  const weeks = view === "month" ? 12 : view === "week" ? 2 : 53;
  renderYear(svg, dailyMap, onSelect, anchor, { ...opts, weeks });
  /* A grid that opens a day (the stats page, when d3 could not load)
     works from the keyboard as the d3 one does. One with nothing to
     open (the public profile) is left as it was. */
  if (onSelect) {
    const cells = Array.from(svg.querySelectorAll("rect[data-iso]"));
    for (const c of cells) c.setAttribute("aria-label", dayName(c.getAttribute("data-iso"), (dailyMap || {})[c.getAttribute("data-iso")]));
    wireDayKeys(cells, onSelect, (el) => el.getAttribute("data-iso"));
  }
}

/* A day square's name: its date, its runs and its characters, and its
   minutes when there is at least one. */
let _nameFmt = null;
export function dayName(iso, day) {
  const [y, m, d] = String(iso).split("-").map(Number);
  const fmt = (_nameFmt ||= new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }));
  const date = fmt.format(new Date(y, (m || 1) - 1, d || 1));
  const runs = Math.round(Number(day && day.sessions) || 0);
  if (!runs) return `${date}: no runs`;
  const chars = Math.round(Number(day.chars) || 0);
  const mins = Math.round((Number(day.timeMs) || 0) / 60000);
  return `${date}: ${runs} ${runs === 1 ? "run" : "runs"}, ${chars.toLocaleString()} ${chars === 1 ? "character" : "characters"}`
    + (mins >= 1 ? `, ${mins} ${mins === 1 ? "minute" : "minutes"}` : "");
}

const bucket = (ms) => {
  if (!ms) return 0;
  if (ms < 3 * 60_000) return 1;
  if (ms < 10 * 60_000) return 2;
  if (ms < 25 * 60_000) return 3;
  return 4;
};

/* `opts.levelOf(day)` and `opts.tipOf(iso, day)` let a caller whose day
   buckets hold less than the profile's own draw the same grid. The
   public profile page (pages/u-boot.js) is that caller: what a person
   publishes is sessions per day and nothing else, so the shade there
   comes from the session count, where the stats page shades by time. */
function renderYear(svg, dailyMap, onSelect, today, opts = {}) {
  const levelOf = typeof opts.levelOf === "function" ? opts.levelOf : (day) => bucket(day?.timeMs);
  const tipOf = typeof opts.tipOf === "function" ? opts.tipOf : null;
  const cols = Math.max(1, Math.min(53, Math.round(Number(opts.weeks) || 53))), rows = 7;
  /* Fewer weeks, bigger squares, drawn at their own size rather than
     stretched across the box (the d3 grid does the same). */
  const cell = cols >= 53 ? 11 : cols >= 12 ? 28 : 40;
  const gap = cols >= 53 ? 2 : 4;
  const W = cols * (cell + gap) + 30;
  const H = rows * (cell + gap) + 18;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "contrib__svg");
  svg.innerHTML = "";
  if (cols < 53) {
    svg.style.width = W + "px";
    svg.style.height = H + "px";
    svg.style.maxWidth = "100%";
  } else {
    svg.style.width = svg.style.height = svg.style.maxWidth = "";
  }

  // Walk the grid in LOCAL time so cells align with the local calendar
  // and lookup keys match the local-tz dailyMap keys produced by the
  // session recorder. A column is a week from Monday to Sunday, as the
  // missions, campaigns, field reports and leaderboards count a week
  // (release 243).
  const dow = (today.getDay() + 6) % 7;
  const start = new Date(today);
  start.setDate(start.getDate() - (cols - 1) * 7 - dow);

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const d = new Date(start);
      d.setDate(d.getDate() + c * 7 + r);
      if (d > today) continue;
      const iso = ymdLocal(d);
      const day = dailyMap[iso];
      const lvl = levelOf(day);
      const x = c * (cell + gap) + 18;
      const y = r * (cell + gap);
      const rect = el("rect", { x, y, width: cell, height: cell, class: "contrib__cell", "data-level": String(lvl), "data-iso": iso, role: "button", tabindex: 0 });
      rect.setAttribute("data-tip", tipOf ? tipOf(iso, day) : day
        ? `<strong>${iso}</strong><br>${day.sessions} ${day.sessions === 1 ? "run" : "runs"} · ${(day.timeMs / 60_000).toFixed(0)} min · ${day.chars.toLocaleString()} characters`
        : `<strong>${iso}</strong><br>No activity`);
      svg.appendChild(rect);
    }
  }

  /* The rows, Monday to Sunday: each named where the squares are big
     enough for it, every other one in the year's small squares. */
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  (cell >= 20 ? names : names.map((n, i) => (i % 2 ? "" : n))).forEach((label, r) => {
    if (!label) return;
    const t = el("text", { x: 0, y: r * (cell + gap) + cell - 1, class: "chart__tick" });
    t.textContent = label;
    svg.appendChild(t);
  });
}

/* Per-day hourly strip — 24 columns, rendered into a separate <svg>
   when a day cell is selected. */
export function renderDayStrip(svg, hourlyMap, iso) {
  /* Sized to its box, so the hours' numbers are 12 px on a phone as on a
     computer; a narrow strip names every sixth hour, a wide one every
     third. */
  const gap = 2;
  const avail = svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 576;
  const cell = Math.max(8, Math.min(22, Math.floor(avail / 24) - gap));
  const every = cell < 16 ? 6 : 3;
  const W = 24 * (cell + gap);
  svg.style.width = `${W}px`;
  const H = cell + 18;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "contrib__svg");
  svg.innerHTML = "";
  /* The strip is one picture, and its name carries its values (release
     255; the gaps audit, part A): each hour typed, with its runs and
     minutes. */
  const typed = [];
  for (let h = 0; h < 24; h++) {
    const e = hourlyMap[`${iso}T${String(h).padStart(2, "0")}`];
    if (e && (e.sessions > 0 || e.timeMs > 0)) {
      const n = Number(e.sessions) || 0, min = Math.round((Number(e.timeMs) || 0) / 60_000);
      typed.push(`${h}:00, ${n} ${n === 1 ? "run" : "runs"}, ${min} ${min === 1 ? "minute" : "minutes"}`);
    }
  }
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", typed.length ? `The day by hour: ${typed.join("; ")}.` : "The day by hour: no hours recorded.");

  for (let h = 0; h < 24; h++) {
    const key = `${iso}T${String(h).padStart(2, "0")}`;
    const e = hourlyMap[key];
    const lvl = bucket(e?.timeMs);
    const x = h * (cell + gap);
    const rect = el("rect", { x, y: 0, width: cell, height: cell, class: "contrib__cell", "data-level": String(lvl) });
    rect.setAttribute("data-tip", e
      ? `<strong>${h}:00</strong><br>${e.sessions} ${e.sessions === 1 ? "run" : "runs"} · ${(e.timeMs / 60_000).toFixed(0)} min`
      : `<strong>${h}:00</strong><br>No activity`);
    svg.appendChild(rect);
    if (h % every === 0) {
      const lbl = el("text", { x: x + cell / 2, y: cell + 13, class: "chart__tick", "text-anchor": "middle" });
      lbl.textContent = `${h}`;
      svg.appendChild(lbl);
    }
  }
}

function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

/* Local-tz "YYYY-MM-DD" -- avoids the UTC drift of toISOString() so
   a 9 PM Dec 31 EST session shows up under Dec 31, not Jan 1. Must
   match the key shape produced by util/format.js's todayIso(). */
function ymdLocal(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
