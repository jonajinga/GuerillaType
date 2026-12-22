/* Lessons in Stats: one row a lesson, the lessons practiced most
   recently first. Each row gives the lesson's latest result (speed and
   accuracy), its best speed, whether it is passed, and an arrow for the
   way its speed is going. A "Show as a table" under the list gives the
   same in columns (stats.njk).

   Until release 255 this was a grid of small charts, one a lesson, with
   each attempt's numbers only in the tooltip of a dot no key could
   reach, capped at 24 panels and drawn at 168 px a panel (the gaps
   audit, parts A and C4). A list reads at any width, a title wraps
   onto a second line rather than being cut (the owner, November 29,
   2026), and nothing is in a tooltip alone.

   The arrow compares the latest run with the average of up to three
   runs before it: up or down when the two differ by 1 wpm or more,
   level otherwise, and none for a lesson typed once. Passed is a pass
   in any run kept, or a best kept for the lesson (a best is kept only
   for a pass, engine/achievements.js). */

import { speedUnit, speedText } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
import { statsIcon } from "./icons.js";

/* How many rows show before "Show all". */
export const FIRST_LESSONS = 8;
const BEFORE = 3;
const STEADY_WPM = 1;

/* One entry a lesson, most recently practiced first: { id, label, runs,
   latest: { wpm, acc, at }, best, passed, trend: "up" | "down" | "level"
   | null, change }. `opts.labels` names a lesson, `opts.bests` is
   profile.lessonBests. */
export function lessonSummary(lessonResults, opts = {}) {
  const labels = opts.labels || {};
  const bests = opts.bests || {};
  const groups = new Map();
  for (const r of Array.isArray(lessonResults) ? lessonResults : []) {
    if (!r || r.lessonId == null) continue;
    const id = String(r.lessonId);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(r);
  }
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const out = [];
  for (const [id, arr] of groups) {
    arr.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const last = arr[arr.length - 1];
    const before = arr.slice(Math.max(0, arr.length - 1 - BEFORE), arr.length - 1);
    const kept = bests[id] && Number.isFinite(Number(bests[id].wpm)) ? Number(bests[id].wpm) : 0;
    let trend = null, change = 0;
    if (before.length) {
      change = num(last.wpm) - before.reduce((t, r) => t + num(r.wpm), 0) / before.length;
      trend = change >= STEADY_WPM ? "up" : change <= -STEADY_WPM ? "down" : "level";
    }
    out.push({
      id,
      label: labels[id] || `Lesson ${id}`,
      runs: arr.length,
      latest: { wpm: num(last.wpm), acc: num(last.acc), at: String(last.at || "") },
      best: Math.max(kept, ...arr.map((r) => num(r.wpm))),
      passed: !!bests[id] || arr.some((r) => r && r.passed),
      trend,
      change,
    });
  }
  return out.sort((a, b) => b.latest.at.localeCompare(a.latest.at) || a.label.localeCompare(b.label));
}

const TREND_WORDS = { up: "Speed going up", down: "Speed going down", level: "Speed level" };
const TREND_ICON = { up: "arrow-up", down: "arrow-down", level: "minus" };

/* `host`: { list, rows, box, table, empty, section } (stats.njk, the Lessons
   section). With no lessons the section stays out, with no sentence in
   its place (the quiet redesign, December 9, 2026). */
export function renderLessonTrends(host, lessonResults, opts = {}) {
  const lessons = lessonSummary(lessonResults, opts);
  const unit = speedUnit();
  const has = lessons.length > 0;
  if (host.section) host.section.hidden = !has;
  if (host.empty) host.empty.hidden = has;
  if (host.box) host.box.hidden = !has;
  if (host.table) host.table.hidden = !has;
  if (!has) {
    if (host.list) host.list.innerHTML = "";
    if (host.rows) host.rows.innerHTML = "";
    return lessons;
  }
  const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const latest = (l) => `${speedText(l.latest.wpm, unit)} at ${wholeAccuracy(l.latest.acc)}%`;
  const trend = (l) => (l.trend ? `<span class="lesson-row__trend">${statsIcon(TREND_ICON[l.trend])}<span class="visually-hidden">${TREND_WORDS[l.trend]}</span></span>` : "");
  const sub = (l) => `Latest ${latest(l)}. Best ${speedText(l.best, unit)}. ${l.passed ? "Passed." : "Not passed yet."}`;
  if (host.list) {
    host.list.innerHTML = lessons.map((l, i) => `<li${i >= FIRST_LESSONS ? " data-more hidden" : ""}><div class="glist__row lesson-row" data-lesson="${esc(l.id)}"><span class="glist__label"><bdi>${esc(l.label)}</bdi><span class="glist__sub">${esc(sub(l))}</span></span>${trend(l)}</div></li>`).join("")
      + (lessons.length > FIRST_LESSONS ? `<li><button type="button" class="glist__row lesson-rows__all" aria-expanded="false"><span class="glist__label">Show all ${lessons.length}</span><span class="glist__chevron">${statsIcon("chevron-down")}</span></button></li>` : "");
    const all = host.list.querySelector(".lesson-rows__all");
    if (all) all.addEventListener("click", () => {
      host.list.querySelectorAll("[data-more]").forEach((li) => { li.hidden = false; });
      const first = host.list.querySelector("[data-more] .lesson-row");
      all.closest("li").remove();
      if (first) { first.tabIndex = -1; first.focus(); }
    });
  }
  if (host.rows) {
    host.rows.innerHTML = lessons.map((l) => `<tr><th scope="row" dir="auto">${esc(l.label)}</th><td>${l.runs.toLocaleString("en-US")}</td><td>${esc(latest(l))}</td><td>${esc(speedText(l.best, unit))}</td><td>${l.passed ? "Yes" : "No"}</td><td>${l.trend ? { up: "Up", down: "Down", level: "Level" }[l.trend] : "None yet"}</td></tr>`).join("");
  }
  return lessons;
}
