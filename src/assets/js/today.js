/* Today (src/today.njk; plans/todays-picks.md): the day's set, six
   picks, the same for everyone on a date, which is the reader's own:
   the day changes at the reader's midnight (the owner, December 12,
   2026, decision 1). One small file for the month,
   /data/daily/<YYYY>-<MM>.json (src/_data/dailyPicks.js), holds a pick
   for each dealt slot of each day; the sixth pick, the daily text, is a
   plain link in the page.

   Each row names its slot and opens a list of the Library until the
   day's pick is known. Then it takes the pick's kind and its icon,
   opens the pick ready to type, names it, gives its reason, and shows
   its typing time at the row's end. The lines held their room from the
   first paint (pages/section-page.css), so filling them moves nothing.

   The typing time is util/time-text.js's, as on a book's page: written
   at 40 wpm, then by util/time-fill.js at the person's recent speed,
   which the page's information window names. */

import { typeTime, typeShort, typeTip, DEFAULT_WPM } from "./util/time-text.js";
import { KINDS, SLOTS, dayKey, monthFileOf, dayOfMonth } from "./today/set.js";
import { marksOf, countText, countSpoken, nextSlot, withPick } from "./today/marks.js";

/* The day's entry in a month's list, by the reader's own date. */
export function pickOf(days, date) {
  return Array.isArray(days) ? days[dayOfMonth(dayKey(date)) - 1] || null : null;
}
export const monthFile = (date) => monthFileOf(dayKey(date));

/* The date under the title, in the reader's own day: "Saturday,
   December 12" (plans/copy.md: the month's name, then the day). */
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dateLine = (date) => `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;

const el = typeof document !== "undefined" ? document.getElementById("today") : null;
/* One moment for the whole page, so the date and the picks are one day
   even when the page is opened at midnight. */
const NOW = new Date();

/* A pick's name on its line: its parts, a comma between them, and the
   title of a book in italics (plans/copy.md). */
function nameInto(line, parts) {
  line.textContent = "";
  for (const p of parts || []) {
    if (!p) continue;
    if (line.childNodes.length) line.append(", ");
    if (typeof p === "string") line.append(p);
    else { const c = document.createElement("cite"); c.textContent = p.title; line.append(c); }
  }
}

/* One row, filled from its pick. */
function fill(a, pick, icons) {
  const kind = KINDS[pick.k];
  const line = a.querySelector("[data-today-pick]"), why = a.querySelector("[data-today-why]"), len = a.querySelector("[data-today-length]");
  if (!kind || !line || !why || !len) return;
  a.href = pick.href;
  a.dataset.todayKind = pick.k;
  a.querySelector("[data-today-kind]").textContent = kind.label;
  const icon = icons && icons.querySelector(`[data-kind="${pick.k}"] svg`), holder = a.querySelector("[data-today-icon]");
  if (icon && holder) holder.replaceChildren(icon.cloneNode(true));
  nameInto(line, pick.t);
  why.textContent = pick.why || "";
  /* "89 words · about 2 minutes to type", for a screen reader. */
  const words = `${pick.w} word${pick.w === 1 ? "" : "s"}`;
  const time = document.createElement("span");
  time.setAttribute("data-time-type", "");
  time.setAttribute("data-time-chars", String(pick.c));
  time.textContent = typeTime(pick.c);
  len.replaceChildren(`${words} · `, time);
  /* "2 min" to see, at the row's end, with the sentence in a tooltip
     (the declutter, December 9, 2026). */
  const short = a.querySelector("[data-today-time]");
  if (short) {
    short.dataset.chars = String(pick.c);
    short.dataset.words = String(pick.w);
    short.textContent = typeShort(pick.c, DEFAULT_WPM);
    short.setAttribute("data-tip", `${words}. ${typeTip(pick.c, DEFAULT_WPM, null, `${DEFAULT_WPM} wpm`)}`);
    short.hidden = false;
  }
}

/* The marks (plans/todays-picks.md, T3; today/marks.js): each row's
   address names its pick, so the practice page can mark it; a typed row
   shows the speed of its run in place of the time, in the person's
   unit, and a check in place of the chevron, and can be typed again;
   the first row not yet typed carries a rule at its edge; the count
   stands beside the date, "2/6"; and the button opens the next pick.
   Read from the open profile in this browser; nothing is asked of the
   account service. */
async function showMarks(day) {
  const [{ getActive }, unit] = await Promise.all([import("./profiles.js"), import("./util/speed-unit.js")]);
  const profile = getActive() || {};
  const marks = marksOf(profile, day), next = nextSlot(marks);
  const check = document.getElementById("today-check");
  for (const slot of SLOTS) {
    const a = document.getElementById(`today-${slot.id}`);
    if (!a) continue;
    if (!a.dataset.pick) { a.href = withPick(a.getAttribute("href"), day, slot.id); a.dataset.pick = slot.id; }
    const m = marks[slot.id];
    a.toggleAttribute("data-typed", !!m);
    a.toggleAttribute("data-next", slot.id === next);
    if (!m) continue;
    const speed = unit.speedText(m.wpm, unit.speedUnit(profile));
    const t = a.querySelector("[data-today-time]");
    if (t) { t.textContent = speed; t.setAttribute("data-tip", `Typed at ${speed}. Press the row to type it again.`); t.hidden = false; }
    const said = a.querySelector("[data-today-typed]");
    if (said) said.textContent = `Typed at ${speed}.`;
    const go = a.querySelector("[data-today-go]");
    if (go && check && !go.querySelector(".icon--check")) go.replaceChildren(check.content.cloneNode(true));
  }
  const n = Object.keys(marks).length;
  const count = document.getElementById("today-count");
  if (count) {
    const seen = document.createElement("span"), said = document.createElement("span");
    seen.setAttribute("aria-hidden", "true");
    seen.textContent = countText(n);
    said.className = "visually-hidden";
    said.textContent = countSpoken(n);
    count.replaceChildren(seen, said);
    count.hidden = false;
  }
  const start = document.getElementById("today-start");
  if (start) {
    const row = next && document.getElementById(`today-${next}`);
    if (row) start.href = row.getAttribute("href");
    start.hidden = !row;
  }
  el.dataset.marks = String(n);
}

if (el) {
  const dateEl = document.getElementById("today-date");
  if (dateEl) dateEl.textContent = dateLine(NOW);
  const load = async () => {
    try {
      const res = await fetch(monthFile(NOW), { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const day = pickOf(await res.json(), NOW);
      if (!day || !Array.isArray(day.p)) return;
      const icons = document.getElementById("today-icons");
      for (const pick of day.p) {
        const a = pick && el.querySelector(`[data-today-slot="${pick.s}"]`);
        if (a) fill(a, pick, icons && icons.content);
      }
      el.dataset.day = dayKey(NOW);
      await showMarks(dayKey(NOW)).catch(() => {});
      el.dataset.ready = "";
      /* The person's own speed, where they have one. */
      import("./util/time-fill.js").then((m) => {
        m.fillTimes(el);
        const sp = m.speedNow();
        el.querySelectorAll("a:not([data-typed]) [data-today-time]:not([hidden])").forEach((t) => {
          const chars = Number(t.dataset.chars) || 0;
          t.textContent = typeShort(chars, sp.wpm);
          const w = Number(t.dataset.words) || 0;
          t.setAttribute("data-tip", `${w} word${w === 1 ? "" : "s"}. ${typeTip(chars, sp.wpm, null, sp.speed)}`);
        });
      }).catch(() => {});
    } catch { /* each row keeps its slot's list */ }
  };
  load();

  /* The hardest word of the day (release 53; engine/missed-words.js):
     in the build with accounts only, once the account service answers
     for the language of the person's word list. With no answer the row
     stays hidden. */
  const hardest = document.getElementById("today-hardest");
  if (hardest && document.querySelector('meta[name="gt-api"]')) {
    Promise.all([import("./engine/missed-words.js"), import("./profiles.js")])
      .then(async ([m, profiles]) => {
        const p = profiles.getActive() || {};
        const line = m.hardestLine(await m.everyoneWords(m.personLanguage(p.settings)));
        if (!line) return;
        hardest.querySelector("[data-hardest-label]").textContent = line[0];
        hardest.querySelector("[data-hardest-word]").textContent = line[1];
        hardest.hidden = false;
      })
      .catch(() => {});
  }
}
