/* Stats' People like you (release 61; src/stats.njk, #people-like-you;
   plans/boards.md, "Release 61, people like you"): how typists who
   started at a speed went on over their first five weeks.

   The groups come from the account service (GET /totals/profiles,
   workers/api/src/totals/people.ts), worked out once a day from the
   facts of synced profiles (engine/profile-totals.js): for each band of
   10 wpm a first week fell in (61.2 A), the middle speed of the group in
   each week. Every group shows, from one person up (the owner,
   22 November 2026, ended the floor of 10 people); a band nobody began
   in has no group, and the page says so in plain words and draws
   nothing (61.5). Anyone can open it and choose "Started at" (61.4 A).

   Your own line is drawn here, from this browser's profile, dashed, and
   on until you turn off Show my line (61.3 A); it is never sent. The two
   lines differ by weight and by dash, not by color alone, and the chart
   is a table for a screen reader. */

import { firstWeeks, bandOf, BANDS, BAND, TOP_BAND, WEEKS, groupOf } from "../engine/profile-totals.js";
import { niceScale } from "./line-chart.js";
import { speedValue, speedText, unitValueText, unitDecimals, toUnit } from "../util/speed-unit.js";
import { KEY_PEOPLE_MINE } from "../storage.js";
import { htmlEscape as esc } from "../util/dom.js";

const GET = { method: "GET", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer" };

/* A band's name in the person's unit: "30 to 39 wpm", "150 to 199 cpm",
   "0.5 to under 0.7 wps", "150 wpm and faster". */
export function bandText(from, unit = "wpm") {
  if (from >= TOP_BAND) return `${speedText(TOP_BAND, unit)} and faster`;
  if (unitDecimals(unit)) return `${speedValue(from, unit)} to under ${speedText(from + BAND, unit)}`;
  const hi = Math.round(toUnit(from + BAND, unit)) - 1;
  return `${speedValue(from, unit)} to ${unitValueText(hi, unit)} ${unit}`;
}

/* The lines of the page for one band. */
export function peopleLines({ answer, band, own, unit = "wpm" }) {
  const name = bandText(band, unit);
  if (!answer || answer.day == null) return { line: "Nothing has been counted yet. I work the groups out once a day." };
  const g = groupOf(answer, band);
  if (!g) {
    const whose = own != null && bandOf(own) === band ? "your starting speed" : "this starting speed";
    return { line: `I have no chart for ${whose} yet. No typist had begun at ${name} when I last counted.` };
  }
  /* A later week's middle speed is of those who reached it, so it may
     stand on fewer typists than the first (release 242): the line says
     "up to" unless every week has them all. */
  const n = Array.isArray(g.n) && g.n.length ? g.n.map((x) => Number(x) || 0) : null;
  const whole = n && n.every((x) => x === g.people);
  const from = g.people === 1 ? "1 typist" : `${whole ? "" : "up to "}${g.people.toLocaleString("en-US")} typists`;
  return { line: `Typists who began at ${name}, and the middle speed of their group in each of their first five weeks. From ${from}, with no names.` };
}

function readMine() { try { return localStorage.getItem(KEY_PEOPLE_MINE) !== "0"; } catch { return true; } }
function writeMine(on) { try { if (on) localStorage.removeItem(KEY_PEOPLE_MINE); else localStorage.setItem(KEY_PEOPLE_MINE, "0"); } catch {} }

/* The chart: the group's line, solid and heavier, and yours, dashed.
   `group` and `mine` are WEEKS values in the person's unit, or null. */
export function drawPeople(svg, group, mine, { unit = "wpm", fromZero = true } = {}) {
  if (!svg) return;
  const W = Math.round(Math.max(260, Math.min(1200, svg.clientWidth || (svg.parentElement && svg.parentElement.clientWidth) || 640)));
  const H = 236, L = 40, R = 14, T = 10, B = 50;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("lc");
  const vals = [...group, ...(mine || [])].filter((v) => v != null);
  if (!vals.length) { svg.innerHTML = ""; return; }
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals), fromZero);
  const f = (n) => n.toFixed(1);
  const x = (i) => L + (i * (W - L - R)) / (WEEKS - 1);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = ticks.map((t) => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="lc-tick" x="${L - 8}" y="${f(y(t) + 4)}" text-anchor="end">${esc(unitValueText(t, unit))}</text>`).join("");
  const path = (pts) => {
    let d = "", prev = false;
    pts.forEach((v, i) => { if (v == null) { prev = false; return; } d += `${prev ? "L" : "M"}${f(x(i))},${f(y(v))}`; prev = true; });
    return d;
  };
  const dots = (pts, cls) => pts.map((v, i) => (v == null ? "" : `<circle class="${cls}" cx="${f(x(i))}" cy="${f(y(v))}" r="3.5"/>`)).join("");
  const weeks = Array.from({ length: WEEKS }, (_, i) => `<text class="lc-tick" x="${f(x(i))}" y="${H - 28}" text-anchor="${i === 0 ? "start" : i === WEEKS - 1 ? "end" : "middle"}">Week ${i + 1}</text>`).join("");
  const axis = `<text class="lc-tick" x="0" y="${H - 6}">Speed in ${esc(unit)}</text>`;
  const own = mine ? `<path class="people-mine" d="${path(mine)}"/>${dots(mine, "people-mine__dot")}` : "";
  svg.innerHTML = `${grid}<path class="people-group" d="${path(group)}"/>${dots(group, "people-group__dot")}${own}${weeks}${axis}`;
}

export async function mountPeople({ root = document, profile, unit = "wpm", fromZero = true, signal, onPreview, fetchImpl } = {}) {
  const $ = (id) => root.querySelector(`#${id}`);
  const lineEl = $("people-line");
  if (!lineEl) return null;
  const meta = document.querySelector('meta[name="gt-api"]');
  const api = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "");
  const ownWeeks = firstWeeks(profile || {}, Date.now(), { open: true });
  const own = ownWeeks[0];
  const hasOwn = ownWeeks.some((v) => v != null);
  if (onPreview) onPreview("people-like-you", own != null ? bandText(bandOf(own), unit) : "");

  const sel = $("people-band");
  const mineBox = $("people-mine");
  const mineRow = mineBox && mineBox.closest("li");
  if (mineRow) mineRow.hidden = !hasOwn;
  if (mineBox) mineBox.checked = readMine();

  /* The service is asked only once the report is shown, so opening
     Stats asks nothing of it. */
  const view = lineEl.closest("[data-stats-view]");
  if (view && view.hasAttribute("data-off")) {
    await new Promise((resolve) => {
      const mo = new MutationObserver(() => { if (!view.hasAttribute("data-off")) { mo.disconnect(); resolve(); } });
      mo.observe(view, { attributes: true, attributeFilter: ["data-off"] });
      if (signal) signal.addEventListener("abort", () => mo.disconnect(), { once: true });
    });
  }
  if (signal && signal.aborted) return null;

  let answer = null;
  try {
    if (!api) throw new Error("no service");
    const r = await (fetchImpl || fetch)(`${api}/totals/profiles`, GET);
    if (r.status === 404) { lineEl.textContent = "People like you is not ready yet. Try again later."; return null; }
    if (!r.ok) throw new Error(String(r.status));
    answer = await r.json();
  } catch {
    lineEl.textContent = "The groups could not be loaded. Try again in a few minutes.";
    return null;
  }

  const has = new Set((answer.groups || []).map((g) => g.from));
  let band = own != null ? bandOf(own) : (answer.groups && answer.groups[0] ? answer.groups[0].from : BANDS[0]);
  if (sel) {
    sel.innerHTML = BANDS.map((b) => `<option value="${b}"${b === band ? " selected" : ""}>${esc(bandText(b, unit))}</option>`).join("");
  }

  function paint() {
    const words = peopleLines({ answer, band, own, unit });
    lineEl.textContent = words.line;
    const g = has.has(band) ? groupOf(answer, band) : null;
    const showMine = hasOwn && (!mineBox || mineBox.checked);
    const chart = $("people-chart"), key = $("people-key"), keyMine = $("people-key-mine");
    if (chart) chart.hidden = !g;
    if (key) key.hidden = !g;
    if (keyMine) keyMine.hidden = !showMine;
    const conv = (v) => (v == null ? null : Number(speedValue(v, unit).replace(/,/g, "")));
    const group = g ? g.weeks.map(conv) : [];
    const mine = showMine ? ownWeeks.map(conv) : null;
    if (g) drawPeople($("people-svg"), group, mine, { unit, fromZero });
    const body = $("people-rows");
    if (body) {
      const typists = (i) => (Array.isArray(g.n) && Number.isFinite(Number(g.n[i])) ? Number(g.n[i]).toLocaleString("en-US") : "Not counted");
      body.innerHTML = g ? g.weeks.map((v, i) => `<tr><th scope="row">Week ${i + 1}</th><td>${v == null ? "None yet" : esc(speedText(v, unit))}</td><td>${typists(i)}</td><td>${!showMine || ownWeeks[i] == null ? "None" : esc(speedText(ownWeeks[i], unit))}</td></tr>`).join("") : "";
    }
  }
  paint();
  if (sel) sel.addEventListener("change", () => { band = Number(sel.value); paint(); }, { signal });
  if (mineBox) mineBox.addEventListener("change", () => { writeMine(mineBox.checked); paint(); }, { signal });
  return { answer, band };
}
