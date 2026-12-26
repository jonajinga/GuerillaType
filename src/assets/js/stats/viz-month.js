/* Activity as a month of days (plans/quiet.md, T2): seven columns from
   Monday, each day a button 44 px tall, darker the more was typed on it.
   A press opens the day's runs (pages/stats-boot.js, openDay). The
   arrows above move a month; the last month shown is the one with today
   in it, and the first is the month of the first day the profile holds.

   One tab stop for the grid: the arrow keys move a day (left and right)
   or a week (up and down), Home and End go to the month's first and last
   day, Enter or Space opens the day. Each button is named in full (the
   date, the runs and the characters), so a screen reader hears each day.

   What's new has the same calendar (pages/changelog-page.js), drawn by
   the build, with links for days.

   `daily` is profile.daily: { "YYYY-MM-DD": { sessions, timeMs, chars } }. */

import { statsIcon } from "./icons.js";

const pad = (n) => String(n).padStart(2, "0");
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* 0 to 4, by the characters typed against the profile's busiest day. */
export function dayLevel(chars, max) {
  if (!(chars > 0)) return 0;
  return Math.min(4, 1 + Math.floor((chars / Math.max(1, max)) * 3.999));
}

/* One month's markup: what the page draws, and what the build draws for
   What's new (eleventy.config.js), where each day is a link (`href`) and
   the calendar works with scripts off. `say(b)` is a day's words after
   its date, `none` a day with nothing. */
export const runsIn = (b) => `${Number(b.sessions) || 0} ${Number(b.sessions) === 1 ? "run" : "runs"}, ${(Number(b.chars) || 0).toLocaleString("en-US")} characters`;
export function monthHtml(map, y, m, { max, today, firstKey, lastKey, chosen = null, icon = statsIcon, say = runsIn, none = "no runs", href = null, monthHref = null, legend = true }) {
  const key = `${y}-${pad(m + 1)}`;
  const title = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  let cells = "";
  for (let i = 0; i < lead; i++) cells += `<span class="month__blank"></span>`;
  for (let d = 1; d <= count; d++) {
    const k = iso(y, m, d);
    const b = map[k];
    const has = !!b && Number(b.sessions) > 0;
    const chars = b ? Number(b.chars) || 0 : 0;
    const name = new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    const said = `aria-label="${name}: ${has ? say(b) : none}"${k === today ? ' aria-current="date"' : ""}`;
    const mark = `data-day="${k}" data-level="${dayLevel(chars, max)}"`;
    cells += href
      ? has ? `<a class="month__day" href="${href(k)}" ${mark} ${said}${k === chosen ? ' data-chosen=""' : ""}>${d}</a>` : `<span class="month__day">${d}</span>`
      : `<button type="button" class="month__day" ${mark} tabindex="-1" ${said}${k === chosen ? ' aria-pressed="true"' : ""}${k > today ? " disabled" : ""}>${d}</button>`;
  }
  const nav = (step, name, off) => {
    const say2 = `aria-label="${name}"`, to = monthHref && !off ? monthHref(new Date(y, m + step, 1)) : "";
    return to ? `<a class="btn btn--icon btn--quiet month__nav" data-step="${step}" href="${to}" ${say2}>${icon(step < 0 ? "chevron-left" : "chevron-right")}</a>`
      : `<button type="button" class="btn btn--icon btn--quiet month__nav" data-step="${step}" ${say2}${off ? " disabled" : ""}>${icon(step < 0 ? "chevron-left" : "chevron-right")}</button>`;
  };
  return `
      <div class="month__head">
        ${nav(-1, "The month before", key <= firstKey)}
        <p class="month__title" aria-live="polite">${title}</p>
        ${nav(1, "The month after", key >= lastKey)}
      </div>
      <div class="month__week" aria-hidden="true">${WEEKDAYS.map((w) => `<span>${w}</span>`).join("")}</div>
      <div class="month__grid" role="group" data-calm-grid aria-label="${title}">${cells}</div>
      ${legend ? `<p class="month__legend" aria-hidden="true">Less ${[0, 1, 2, 3, 4].map((l) => `<span class="month__swatch" data-level="${l}"></span>`).join("")} More</p>` : ""}`;
}

/* What's new's calendar, for the build and for the page: the Monday of a
   day's week, which names the page that week's entries are on, and how
   its days are said and linked. `days` are the days with a change. */
export const weekOf = (day) => {
  const t = Date.parse(`${day}T12:00:00Z`);
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
};
const weekHref = (day) => `/changelog/${weekOf(day)}/#day-${day}`;
export const changesLook = (days) => ({
  none: "no changes",
  legend: false,   // each day is named with its count, and the day chosen shows it
  say: (b) => `${b.sessions.toLocaleString("en-US")} ${b.sessions === 1 ? "change" : "changes"}`,
  href: weekHref,
  /* An arrow, with scripts off: that month's newest day with a change. */
  monthHref: (at) => { const k = `${at.getFullYear()}-${pad(at.getMonth() + 1)}`, d = days.filter((x) => x.startsWith(k)).sort().pop(); return d ? weekHref(d) : ""; },
});

/* `drawn`: the page's HTML has the calendar already (What's new), so the
   first draw leaves it. `look` goes to monthHtml. */
export function renderMonth(host, daily, { onDay, onMonth, now = new Date(), look = {}, drawn = false, chosen: first = null } = {}) {
  if (!host) return;
  const map = daily && typeof daily === "object" ? daily : {};
  const days = Object.keys(map).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && map[k] && Number(map[k].sessions) > 0).sort();
  const max = Math.max(1, ...days.map((k) => Number(map[k].chars) || 0));
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const firstKey = days.length ? days[0].slice(0, 7) : today.slice(0, 7);
  const lastKey = today.slice(0, 7);
  let y = now.getFullYear(), m = now.getMonth();
  let chosen = first;
  const DAY = "button.month__day:not(:disabled), a.month__day";

  function draw(focusDay, kept) {
    if (!kept) host.innerHTML = monthHtml(map, y, m, { max, today, firstKey, lastKey, chosen, ...look });
    /* The days with a run in the month shown (release 242), for the
       note beside it. */
    const key = `${y}-${pad(m + 1)}`;
    if (onMonth) onMonth({ key, title: host.querySelector(".month__title").textContent, current: key === lastKey, days: days.filter((k) => k.startsWith(key + "-")).length });
    const btns = [...host.querySelectorAll(DAY)];
    const stop = btns.find((b) => b.dataset.day === (focusDay || chosen)) || btns.find((b) => b.dataset.day === today) || btns[btns.length - 1];
    for (const b of btns) b.tabIndex = b === stop ? 0 : -1;
    if (stop && focusDay) stop.focus();
  }

  host.addEventListener("click", (e) => {
    /* A link opened in a new tab is the browser's. */
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const nav = e.target.closest(".month__nav");
    if (nav) {
      e.preventDefault();
      const step = Number(nav.dataset.step);
      const d = new Date(y, m + step, 1);
      y = d.getFullYear(); m = d.getMonth();
      draw();
      const again = host.querySelector(`.month__nav[data-step="${step}"]:not(:disabled)`) || host.querySelector(".month__nav:not(:disabled)");
      if (again) again.focus();
      return;
    }
    const day = e.target.closest(DAY);
    if (!day) return;
    e.preventDefault();
    chosen = day.dataset.day;
    for (const b of host.querySelectorAll(DAY)) {
      b.tabIndex = b === day ? 0 : -1;
      if (b.matches("a")) b.toggleAttribute("data-chosen", b === day);
      else if (b === day) b.setAttribute("aria-pressed", "true"); else b.removeAttribute("aria-pressed");
    }
    if (onDay) onDay(chosen);
  });
  host.addEventListener("keydown", (e) => {
    const day = e.target.closest && e.target.closest(DAY);
    if (!day || e.altKey || e.ctrlKey || e.metaKey) return;
    const btns = [...host.querySelectorAll(DAY)];
    const at = btns.indexOf(day);
    const to = e.key === "ArrowLeft" ? at - 1 : e.key === "ArrowRight" ? at + 1 : e.key === "ArrowUp" ? at - 7 : e.key === "ArrowDown" ? at + 7 : e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : null;
    if (to == null) return;
    e.preventDefault();
    if (to < 0 || to >= btns.length) return;
    day.tabIndex = -1;
    btns[to].tabIndex = 0;
    btns[to].focus();
  });

  draw(null, drawn);
  return {
    days: days.length,
    /* Show the month a day is in, and mark the day. */
    go(k) {
      const [yy, mm] = k.split("-").map(Number);
      y = yy; m = mm - 1; chosen = k;
      draw();
    },
  };
}
