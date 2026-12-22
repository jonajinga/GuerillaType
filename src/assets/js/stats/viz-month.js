/* Activity as a month of days (plans/quiet.md, T2): seven columns from
   Monday, each day a button 44 px tall, darker the more was typed on it.
   A press opens the day's runs (pages/stats-boot.js, openDay). The
   arrows above move a month; the last month shown is the one with today
   in it, and the first is the month of the first day the profile holds.

   One tab stop for the grid: the arrow keys move a day (left and right)
   or a week (up and down), Home and End go to the month's first and last
   day, Enter or Space opens the day. Each button is named in full (the
   date, the runs and the characters), so a screen reader hears each day.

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

export function renderMonth(host, daily, { onDay, onMonth, now = new Date() } = {}) {
  if (!host) return;
  const map = daily && typeof daily === "object" ? daily : {};
  const days = Object.keys(map).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && map[k] && Number(map[k].sessions) > 0).sort();
  const max = Math.max(1, ...days.map((k) => Number(map[k].chars) || 0));
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const firstKey = days.length ? days[0].slice(0, 7) : today.slice(0, 7);
  const lastKey = today.slice(0, 7);
  let y = now.getFullYear(), m = now.getMonth();
  let chosen = null;

  function draw(focusDay) {
    const key = `${y}-${pad(m + 1)}`;
    const title = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const count = new Date(y, m + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < lead; i++) cells += `<span class="month__blank"></span>`;
    for (let d = 1; d <= count; d++) {
      const k = iso(y, m, d);
      const b = map[k];
      const runs = b ? Number(b.sessions) || 0 : 0;
      const chars = b ? Number(b.chars) || 0 : 0;
      const name = new Date(y, m, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
      const what = runs ? `${runs} ${runs === 1 ? "run" : "runs"}, ${chars.toLocaleString("en-US")} characters` : "no runs";
      cells += `<button type="button" class="month__day" data-day="${k}" data-level="${dayLevel(chars, max)}" tabindex="-1" aria-label="${name}: ${what}"${k === today ? ' aria-current="date"' : ""}${k === chosen ? ' aria-pressed="true"' : ""}${k > today ? " disabled" : ""}>${d}</button>`;
    }
    host.innerHTML = `
      <div class="month__head">
        <button type="button" class="btn btn--icon btn--quiet month__nav" data-step="-1" aria-label="The month before"${key <= firstKey ? " disabled" : ""}>${statsIcon("chevron-left")}</button>
        <p class="month__title" aria-live="polite">${title}</p>
        <button type="button" class="btn btn--icon btn--quiet month__nav" data-step="1" aria-label="The month after"${key >= lastKey ? " disabled" : ""}>${statsIcon("chevron-right")}</button>
      </div>
      <div class="month__week" aria-hidden="true">${WEEKDAYS.map((w) => `<span>${w}</span>`).join("")}</div>
      <div class="month__grid" role="group" aria-label="${title}">${cells}</div>
      <p class="month__legend" aria-hidden="true">Less ${[0, 1, 2, 3, 4].map((l) => `<span class="month__swatch" data-level="${l}"></span>`).join("")} More</p>`;
    /* The days with a run in the month shown (release 242), for the
       note beside it. */
    if (onMonth) onMonth({ key, title, current: key === lastKey, days: days.filter((k) => k.startsWith(key + "-")).length });
    const btns = [...host.querySelectorAll(".month__day:not(:disabled)")];
    const stop = btns.find((b) => b.dataset.day === (focusDay || chosen)) || btns.find((b) => b.dataset.day === today) || btns[btns.length - 1];
    if (stop) { stop.tabIndex = 0; if (focusDay) stop.focus(); }
  }

  host.addEventListener("click", (e) => {
    const nav = e.target.closest(".month__nav");
    if (nav) {
      const step = Number(nav.dataset.step);
      const d = new Date(y, m + step, 1);
      y = d.getFullYear(); m = d.getMonth();
      draw();
      const again = host.querySelector(`.month__nav[data-step="${step}"]:not(:disabled)`) || host.querySelector(".month__nav:not(:disabled)");
      if (again) again.focus();
      return;
    }
    const day = e.target.closest(".month__day");
    if (!day) return;
    chosen = day.dataset.day;
    for (const b of host.querySelectorAll(".month__day")) {
      b.tabIndex = b === day ? 0 : -1;
      if (b === day) b.setAttribute("aria-pressed", "true"); else b.removeAttribute("aria-pressed");
    }
    if (onDay) onDay(chosen);
  });
  host.addEventListener("keydown", (e) => {
    const day = e.target.closest && e.target.closest(".month__day");
    if (!day || e.altKey || e.ctrlKey || e.metaKey) return;
    const btns = [...host.querySelectorAll(".month__day:not(:disabled)")];
    const at = btns.indexOf(day);
    const to = e.key === "ArrowLeft" ? at - 1 : e.key === "ArrowRight" ? at + 1 : e.key === "ArrowUp" ? at - 7 : e.key === "ArrowDown" ? at + 7 : e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : null;
    if (to == null) return;
    e.preventDefault();
    if (to < 0 || to >= btns.length) return;
    day.tabIndex = -1;
    btns[to].tabIndex = 0;
    btns[to].focus();
  });

  draw();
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
