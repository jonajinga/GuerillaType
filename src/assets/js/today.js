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
import { KINDS, SLOTS, EPOCH, dayKey, dayNumber, parseDay, monthFileOf, dayOfMonth } from "./today/set.js";
import { storyOfDay, nameOf as pictureName } from "./games/light-day.js";
import { marksOf, countOf, countText, countSpoken, nextSlot, withPick } from "./today/marks.js";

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

/* A day has an address (T4): /today/?day=2026-12-12 opens that day's
   set for anyone, and a past day can still be typed. A day that is not
   real, is before the first day of the deal, or has not come yet for
   this reader opens today. */
export function shownDay(search, now = new Date()) {
  const today = dayKey(now);
  let asked = null;
  try { asked = new URLSearchParams(search || "").get("day"); } catch {}
  if (!asked || !parseDay(asked)) return today;
  return dayNumber(asked) > dayNumber(today) || dayNumber(asked) < dayNumber(EPOCH) ? today : asked;
}
/* The address of a day: today's is the page itself. */
export const dayHref = (day, now = new Date()) => (day === dayKey(now) ? "/today/" : `/today/?day=${day}`);
/* The last seven days, oldest first, ending today. */
export function weekDays(now = new Date()) {
  const out = [];
  for (let i = 6; i >= 0; i--) out.push(dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  return out;
}
/* "Monday, December 7: 2 of 6 typed", a ring's name. */
export const ringName = (day, n) => `${dateLine(parseDay(day))}: ${countSpoken(n)}`;
const DAY = el ? shownDay(location.search, NOW) : dayKey(NOW);
const SHOWN = parseDay(DAY) || NOW;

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
async function showMarks(day, picks) {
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
    /* The day filling, as a slim bar under the date and the count, once
       a pick is typed; green with all of them typed (the owner, December
       12, 2026). The count's own text gives the total, so the bar never
       falls out of step with it. */
    const head = count.closest(".today-page__head"), of = Number(countText(n).split("/")[1]) || 0;
    if (head && of > 0) {
      head.style.setProperty("--p", `${Math.min(100, Math.round((n / of) * 1000) / 10)}%`);
      head.classList.toggle("is-begun", n > 0);
      head.classList.toggle("is-done", n >= of);
    }
  }
  const start = document.getElementById("today-start");
  if (start) {
    const row = next && document.getElementById(`today-${next}`);
    if (row) start.href = row.getAttribute("href");
    start.hidden = !row;
  }
  /* How the next pick opens, beside the list on a wide screen. */
  const open = document.getElementById("today-open");
  if (open) {
    const pick = next && picks.find((x) => x.s === next);
    open.textContent = pick && pick.o ? pick.o : "";
    open.hidden = !(pick && pick.o);
  }
  /* Share today: once a pick is typed; the primary button once all are. */
  const share = document.getElementById("today-share");
  if (share) {
    share.hidden = n === 0;
    share.classList.toggle("btn--primary", !next);
    if (!share.dataset.bound) {
      share.dataset.bound = "1";
      share.addEventListener("click", () => {
        import("./share/today-share.js").then((m) => m.shareToday({ day, marks: marksOf(getActive() || {}, day), picks, unit: unit.speedUnit(getActive() || {}), returnTo: share })).catch(() => {});
      });
    }
  }
  showWeek(profile, day);
  el.dataset.marks = String(n);
}

/* The week (T4): a ring for each of the last seven days, filled by the
   share of that day's set typed; a ring opens its day. The day shown is
   marked. One group for the Tab key; the arrow keys move among the
   rings. There is no streak: a day missed costs nothing. */
function showWeek(profile, shown) {
  const box = document.getElementById("today-week");
  if (!box) return;
  const R = 13, C = 2 * Math.PI * R;
  const days = weekDays(NOW).filter((d) => dayNumber(d) >= dayNumber(EPOCH));
  const at = Math.max(0, days.indexOf(shown));
  box.replaceChildren(...days.map((d, i) => {
    const n = countOf(profile, d), a = document.createElement("a");
    a.className = "today-week__day";
    a.href = dayHref(d, NOW);
    a.dataset.day = d;
    a.dataset.count = String(n);
    a.setAttribute("aria-label", ringName(d, n));
    a.setAttribute("data-tip", ringName(d, n));
    a.tabIndex = i === at ? 0 : -1;
    if (d === shown) a.setAttribute("aria-current", "date");
    a.innerHTML = `<svg class="today-week__ring" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false"><circle class="today-week__track" cx="16" cy="16" r="${R}" fill="none" stroke-width="3"/><circle class="today-week__fill" cx="16" cy="16" r="${R}" fill="none" stroke-width="3" stroke-linecap="${n ? "round" : "butt"}" stroke-dasharray="${((n / SLOTS.length) * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 16 16)"/></svg>`;
    return a;
  }));
  if (!box.dataset.bound) {
    box.dataset.bound = "1";
    box.addEventListener("keydown", (e) => {
      const all = [...box.querySelectorAll("a")], i = all.indexOf(document.activeElement);
      const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? i + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : null;
      if (i < 0 || to == null || !all[to]) return;
      e.preventDefault();
      all.forEach((a, j) => { a.tabIndex = j === to ? 0 : -1; });
      all[to].focus();
    });
  }
  box.hidden = false;
}

if (el) {
  const dateEl = document.getElementById("today-date");
  if (dateEl) dateEl.textContent = dateLine(SHOWN);
  const load = async () => {
    try {
      const res = await fetch(monthFile(SHOWN), { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      const day = pickOf(await res.json(), SHOWN);
      if (!day || !Array.isArray(day.p)) throw new Error("no day");
      /* A themed day: its one line, under the date. */
      const themeEl = document.getElementById("today-theme");
      if (themeEl && day.theme && typeof day.theme.line === "string") {
        const seen = document.createElement("span"), said = document.createElement("span");
        seen.textContent = day.theme.line;
        said.className = "visually-hidden";
        said.textContent = `. ${day.theme.tip || ""}`;
        themeEl.replaceChildren(seen, said);
        if (day.theme.tip) themeEl.setAttribute("data-tip", day.theme.tip);
        el.dataset.theme = day.theme.who || "";
      }
      const icons = document.getElementById("today-icons");
      for (const pick of day.p) {
        const a = pick && el.querySelector(`[data-today-slot="${pick.s}"]`);
        if (a) fill(a, pick, icons && icons.content);
      }
      el.dataset.day = DAY;
      await showMarks(DAY, day.p.filter(Boolean)).catch(() => {});
      /* From the results card of the last pick: Share today, in view. */
      if (new URLSearchParams(location.search).get("share") === "1") { const b = document.getElementById("today-share"); if (b && !b.hidden) b.focus(); }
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
    } catch {
      /* Each row keeps its slot's list; the line says why it names no pick. */
      const say = document.getElementById("today-theme");
      if (say && !el.dataset.day) { say.setAttribute("role", "status"); say.textContent = "This did not load. Check your connection and try again."; }
    }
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

/* The day's picture in Coming to Light, beside the six: the game's own day,
   which is the same for everyone and changes at midnight UTC. */
const pictureRow = typeof document !== "undefined" ? document.getElementById("today-picture-name") : null;
if (pictureRow) pictureRow.textContent = pictureName(storyOfDay(new Date().toISOString().slice(0, 10)));
